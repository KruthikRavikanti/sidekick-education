"""One-use email ownership and password recovery; no account/token enumeration responses."""
import secrets

from fastapi import APIRouter, BackgroundTasks, Request
from pydantic import Field

from . import mail
from .models import Model, OkView
from .security import AccountError, digest, get_security, require_session

router = APIRouter()


class EmailRequest(Model):
    email: str = Field(min_length=1, max_length=254)


class TokenRequest(Model):
    token: str = Field(min_length=20, max_length=200)


class ResetRequest(TokenRequest):
    newPassword: str = Field(min_length=1, max_length=128)


def issue_token(connection, security, account, purpose):
    token = secrets.token_urlsafe(32)
    now = security.clock.now()
    connection.execute('DELETE FROM account_email_tokens WHERE expires_at<=?', (now,))
    connection.execute('UPDATE account_email_tokens SET consumed_at=? WHERE account_id=? AND purpose=? AND consumed_at IS NULL',
                       (now, account['id'], purpose))
    connection.execute('INSERT INTO account_email_tokens VALUES (?,?,?,?,?,NULL,?)',
                       (digest(token), account['id'], purpose, account['email'], now + (3600 if purpose == 'verify' else 1800), now))
    return token


def token_account(connection, security, token, purpose):
    if not token.isascii():
        raise AccountError('invalid_email_link', 'This link is invalid or expired. Request a new email.', 400)
    row = connection.execute('''SELECT t.*, a.password_auth_enabled, a.email AS current_email
        FROM account_email_tokens t JOIN accounts a ON a.id=t.account_id
        WHERE t.token_digest=? AND t.purpose=? AND t.consumed_at IS NULL AND t.expires_at>?''',
        (digest(token), purpose, security.clock.now())).fetchone()
    if not row or row['email'] != row['current_email']:
        raise AccountError('invalid_email_link', 'This link is invalid or expired. Request a new email.', 400)
    return row


def _request_limit(request, security, namespace):
    with security.db.transaction() as connection:
        security.rate_limit(connection, namespace, request.client.host if request.client else 'local', 10)


@router.get('/auth/capabilities')
def capabilities(request: Request):
    security = get_security(request)
    delivery = mail.available(request, security)
    return {'passwordSignup': security.settings.password_signups_enabled and
            (not security.settings.email_verification_required or delivery),
            'passwordRecovery': delivery, 'emailVerification': security.settings.email_verification_required}


@router.post('/auth/recovery')
def recovery(body: EmailRequest, request: Request, background_tasks: BackgroundTasks):
    security = get_security(request)
    _request_limit(request, security, 'email-recovery-ip')
    sender = mail.sender_for(request, security)
    try:
        email = security.normalize_email(body.email)
    except AccountError:
        email = ''
    with security.db.transaction() as connection:
        # Same response for missing, Google-only and password accounts. Delivery is
        # after the response, so an SMTP round trip does not reveal account existence.
        security.rate_limit(connection, 'email-recovery-address', email or body.email.casefold(), 3, window=3600)
        account = connection.execute('SELECT * FROM accounts WHERE email=? AND password_auth_enabled=1', (email,)).fetchone()
        token = issue_token(connection, security, account, 'reset') if account else None
    if token:
        mail.queue_action(request, security, background_tasks, sender, account['email'], 'reset', token)
    return {'message': 'If this email has a password account, a reset link is on its way. You can also sign in with Google if it is connected.'}


@router.post('/auth/password/reset', response_model=OkView)
def reset_password(body: ResetRequest, request: Request):
    security = get_security(request)
    _request_limit(request, security, 'email-reset-ip')
    security.validate_password(body.newPassword)
    with security.db.transaction() as connection:
        row = token_account(connection, security, body.token, 'reset')
        if not row['password_auth_enabled']:
            raise AccountError('invalid_email_link', 'This link is invalid or expired. Request a new email.', 400)
    encoded = security.hash_secret(body.newPassword)
    with security.db.transaction() as connection:
        row = token_account(connection, security, body.token, 'reset')
        now = security.clock.now()
        connection.execute('UPDATE accounts SET password_hash=?,email_verified_at=COALESCE(email_verified_at,?) WHERE id=?',
                           (encoded, now, row['account_id']))
        connection.execute('UPDATE account_email_tokens SET consumed_at=? WHERE account_id=? AND consumed_at IS NULL', (now, row['account_id']))
        connection.execute('UPDATE sessions SET revoked_at=?,google_verified_at=NULL WHERE account_id=? AND revoked_at IS NULL', (now, row['account_id']))
        connection.execute('DELETE FROM csrf_tokens WHERE session_digest IN (SELECT token_digest FROM sessions WHERE account_id=?)', (row['account_id'],))
    return OkView()


@router.get('/auth/email/status')
def email_status(request: Request):
    security = get_security(request)
    active = require_session(request)
    if active.mode == 'kid':
        raise AccountError('parent_required', 'Switch to the parent profile to manage account email.', 403)
    with security.db.transaction() as connection:
        security.assert_active(connection, active)
        account = connection.execute('SELECT email,email_verified_at FROM accounts WHERE id=?', (active.account_id,)).fetchone()
    return {'email': account['email'], 'verified': account['email_verified_at'] is not None,
            'required': security.settings.email_verification_required, 'mailAvailable': mail.available(request, security)}


@router.post('/auth/email/resend', response_model=OkView)
def resend_verification(request: Request, background_tasks: BackgroundTasks):
    security = get_security(request)
    active = require_session(request)
    if active.mode == 'kid':
        raise AccountError('parent_required', 'Switch to the parent profile to manage account email.', 403)
    _request_limit(request, security, 'email-verify-ip')
    sender = mail.sender_for(request, security)
    with security.db.transaction() as connection:
        security.assert_active(connection, active)
        security.rate_limit(connection, 'email-verify-account', active.account_id, 3, window=3600)
        account = connection.execute('SELECT * FROM accounts WHERE id=?', (active.account_id,)).fetchone()
        token = issue_token(connection, security, account, 'verify') if account['email_verified_at'] is None else None
    if token:
        mail.queue_action(request, security, background_tasks, sender, account['email'], 'verify', token)
    return OkView()


@router.post('/auth/email/verify', response_model=OkView)
def verify_email(body: TokenRequest, request: Request):
    security = get_security(request)
    _request_limit(request, security, 'email-verify-token-ip')
    with security.db.transaction() as connection:
        row = token_account(connection, security, body.token, 'verify')
        now = security.clock.now()
        connection.execute('UPDATE accounts SET email_verified_at=COALESCE(email_verified_at,?) WHERE id=?', (now, row['account_id']))
        connection.execute('UPDATE account_email_tokens SET consumed_at=? WHERE account_id=? AND purpose=\'verify\' AND consumed_at IS NULL', (now, row['account_id']))
        # Pending sessions must re-read the verified state; no parent mode is granted.
        connection.execute('UPDATE sessions SET version=version+1 WHERE account_id=? AND revoked_at IS NULL', (row['account_id'],))
    return OkView()
