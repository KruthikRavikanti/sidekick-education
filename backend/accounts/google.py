"""Google OIDC joins the existing family/session system; provider tokens are never stored."""
import hmac
import os
import secrets
import sqlite3
import uuid
from dataclasses import dataclass
from functools import partial
from typing import Literal
from urllib.parse import urlsplit

from fastapi import APIRouter, Request, Response
from fastapi.responses import HTMLResponse, RedirectResponse
from starlette.concurrency import run_in_threadpool

from .models import Model
from .security import AccountError, digest, get_security, require_parent, require_session

router = APIRouter(prefix='/api/auth')
FLOW_SECONDS = 600
GOOGLE_PROOF_SECONDS = 300
CALLBACK_PATH = '/api/auth/google/callback'


@dataclass(frozen=True)
class GoogleSettings:
    client_id: str
    client_secret: str
    redirect_uri: str
    origin: str

    @classmethod
    def from_env(cls, security):
        client_id = os.getenv('GOOGLE_CLIENT_ID', '').strip()
        secret = os.getenv('GOOGLE_CLIENT_SECRET', '').strip()
        uri = os.getenv('GOOGLE_REDIRECT_URI', '').strip()
        try:
            parsed = urlsplit(uri)
            origin = f'{parsed.scheme}://{parsed.netloc}'
            local = (security.settings.app_env in {'development', 'test'}
                     and parsed.hostname in {'localhost', '127.0.0.1', '::1'})
            if (not client_id or len(client_id) > 512 or not secret or len(secret) > 4096
                    or any(char.isspace() for char in client_id + secret)
                    or not parsed.hostname or parsed.username or parsed.password
                    or parsed.query or parsed.fragment or parsed.path != CALLBACK_PATH
                    or origin not in security.settings.trusted_origins
                    or (parsed.scheme != 'https' and not (parsed.scheme == 'http' and local))):
                raise ValueError
        except ValueError:
            raise AccountError('google_not_configured', 'Google sign-in is not configured yet. Use email and password or ask the app owner to finish setup.', 503) from None
        return cls(client_id, secret, uri, origin)


def configured(security):
    try:
        GoogleSettings.from_env(security)
        return True
    except AccountError:
        return False


def _flow(settings, verifier):
    # Google's library supplies the authorization-code and S256 PKCE machinery.
    from google_auth_oauthlib.flow import Flow
    return Flow.from_client_config({'web': {
        'client_id': settings.client_id, 'client_secret': settings.client_secret,
        'auth_uri': 'https://accounts.google.com/o/oauth2/v2/auth',
        'token_uri': 'https://oauth2.googleapis.com/token',
    }}, scopes=['openid', 'https://www.googleapis.com/auth/userinfo.email'], redirect_uri=settings.redirect_uri,
        code_verifier=verifier, autogenerate_code_verifier=False)


def _exchange_identity(settings, code, verifier, nonce):
    from google.auth.transport.requests import Request as GoogleRequest
    from google.oauth2 import id_token
    import requests

    flow = _flow(settings, verifier)
    try:
        flow.fetch_token(code=code, timeout=15)
        encoded = flow.oauth2session.token.get('id_token')
        if not isinstance(encoded, str) or len(encoded) > 16384:
            raise ValueError('Missing identity')
        with requests.Session() as transport:
            claims = id_token.verify_oauth2_token(
                encoded, partial(GoogleRequest(session=transport), timeout=15), settings.client_id)
        received_nonce = claims.get('nonce')
        subject, email = claims.get('sub'), claims.get('email')
        if (not isinstance(received_nonce, str) or not received_nonce.isascii()
                or not hmac.compare_digest(received_nonce, nonce)
                or claims.get('email_verified') is not True
                or not isinstance(subject, str) or not 1 <= len(subject) <= 255 or not subject.isascii()
                or not isinstance(email, str) or not 1 <= len(email) <= 254
                or claims.get('azp', settings.client_id) != settings.client_id):
            raise ValueError('Invalid identity')
        return {'sub': subject, 'email': email}
    finally:
        flow.oauth2session.close()


async def exchange_identity(settings, code, verifier, nonce):
    # Both token exchange and signature/key verification use bounded blocking transports.
    try:
        return await run_in_threadpool(_exchange_identity, settings, code, verifier, nonce)
    except Exception:
        # OAuth library errors may contain provider bodies, codes or credentials.
        raise AccountError('google_failed', 'Google sign-in could not be completed. Please try again.', 502) from None


def _cookie_name(security):
    return '__Host-sidekick_google' if security.settings.cookie_secure else 'sidekick_google'


def _redirect(settings, path):
    return RedirectResponse(settings.origin + path, status_code=303, headers={
        'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer',
    })


def _check_initiator(security, connection, request, flow):
    """Called before AND after Google work; a profile change or logout cancels the flow."""
    cookie = request.cookies.get(security.settings.session_cookie, '')
    expected = flow['session_digest']
    if (digest(cookie) if cookie else None) != expected:
        raise AccountError('profile_changed', 'Your session changed. Please start again.', 409)
    if expected is None:
        return
    active = connection.execute('SELECT * FROM sessions WHERE token_digest=?', (expected,)).fetchone()
    now = security.clock.now()
    if (not active or active['revoked_at'] is not None or active['expires_at'] <= now
            or active['version'] != flow['session_version'] or active['account_id'] != flow['account_id']
            or (flow['intent'] == 'link' and (active['mode'] != 'parent'
                or active['parent_expires_at'] is None or active['parent_expires_at'] <= now))):
        raise AccountError('profile_changed', 'Your session changed. Please start again.', 409)


class GoogleStart(Model):
    intent: Literal['signin', 'link', 'pin'] = 'signin'


@router.get('/providers')
def providers(request: Request):
    return {'google': configured(get_security(request))}


@router.post('/google/start')
def start(body: GoogleStart, request: Request, response: Response):
    security = get_security(request)
    settings = GoogleSettings.from_env(security)
    if request.headers.get('origin') != settings.origin:
        raise AccountError('google_origin_mismatch', 'Open Sidekick at its configured Google sign-in address and try again.', 400)
    active = (require_parent(request) if body.intent == 'link' else require_session(request)
              if body.intent == 'pin' or request.cookies.get(security.settings.session_cookie) else None)
    state, browser, nonce, verifier = (secrets.token_urlsafe(32) for _ in range(4))
    with security.db.transaction() as connection:
        security.rate_limit(connection, 'google-start', request.client.host if request.client else 'local', 20)
        if active:
            security.assert_active(connection, active, 'parent' if body.intent == 'link' else None)
        if body.intent == 'pin' and not connection.execute(
                'SELECT 1 FROM account_google_identities WHERE account_id=?', (active.account_id,)).fetchone():
            raise AccountError('google_not_connected', 'Connect Google from Family and settings first.', 409)
        connection.execute('DELETE FROM google_auth_flows WHERE expires_at<=?', (security.clock.now(),))
        previous = request.cookies.get(_cookie_name(security), '')
        if previous and len(previous) <= 200:
            connection.execute('DELETE FROM google_auth_flows WHERE browser_digest=?', (digest(previous),))
        connection.execute('INSERT INTO google_auth_flows VALUES (?,?,?,?,?,?,?,?,?)', (
            digest(state), digest(browser), nonce, verifier, body.intent,
            active.token_digest if active else None, active.version if active else None,
            active.account_id if active else None, security.clock.now() + FLOW_SECONDS,
        ))
    flow = _flow(settings, verifier)
    try:
        url, _ = flow.authorization_url(state=state, nonce=nonce, prompt='select_account', access_type='online')
    finally:
        flow.oauth2session.close()
    security._cookie(response, _cookie_name(security), browser, FLOW_SECONDS)
    return {'authorizationUrl': url}


@router.get('/google/callback')
async def callback(request: Request):
    security = get_security(request)
    try:
        settings = GoogleSettings.from_env(security)
    except AccountError:
        return RedirectResponse('/login?googleError=failed', status_code=303,
                                headers={'Referrer-Policy': 'no-referrer'})
    error_path = '/login'
    consumed = False
    try:
        state = request.query_params.get('state', '')
        browser = request.cookies.get(_cookie_name(security), '')
        if (not state or len(state) > 200 or not state.isascii()
                or not browser or len(browser) > 200 or not browser.isascii()
                or len(request.query_params.getlist('state')) != 1):
            raise AccountError('expired', 'Start Google sign-in again.')
        with security.db.transaction() as connection:
            row = connection.execute('SELECT * FROM google_auth_flows WHERE state_digest=?', (digest(state),)).fetchone()
            if not row or not hmac.compare_digest(row['browser_digest'], digest(browser)):
                raise AccountError('expired', 'Start Google sign-in again.')
            flow = dict(row)
            # Commit consumption before any external calls, including on a cancelled/failed flow.
            connection.execute('DELETE FROM google_auth_flows WHERE state_digest=?', (digest(state),))
        consumed = True
        error_path = '/parent/unlock' if flow['intent'] in {'link', 'pin'} else '/login'
        if flow['expires_at'] <= security.clock.now():
            raise AccountError('expired', 'Start Google sign-in again.')
        with security.db.transaction() as connection:
            _check_initiator(security, connection, request, flow)
        if request.query_params.get('error'):
            raise AccountError('cancelled', 'Google sign-in was cancelled.')
        code = request.query_params.get('code', '')
        if not code or len(code) > 4096 or not code.isascii() or len(request.query_params.getlist('code')) != 1:
            raise AccountError('failed', 'Start Google sign-in again.')
        identity = await exchange_identity(settings, code, flow['code_verifier'], flow['nonce'])
        email = security.normalize_email(identity['email'])
        if flow['intent'] == 'signin' and not security.login_allowed(email):
            security.block_login(email, 'google')
        subject = identity['sub']
        token = None
        with security.db.transaction() as connection:
            _check_initiator(security, connection, request, flow)
            linked = connection.execute('SELECT * FROM account_google_identities WHERE subject=?', (subject,)).fetchone()
            if flow['intent'] in {'link', 'pin'}:
                account = connection.execute('SELECT * FROM accounts WHERE id=?', (flow['account_id'],)).fetchone()
                if linked and linked['account_id'] != account['id']:
                    raise AccountError('account_mismatch', 'Choose the Google account for this family.')
                if flow['intent'] == 'link':
                    if email != account['email']:
                        raise AccountError('account_mismatch', 'Choose the Google account with your Sidekick email.')
                    existing = connection.execute('SELECT subject FROM account_google_identities WHERE account_id=?', (account['id'],)).fetchone()
                    if existing and existing['subject'] != subject:
                        raise AccountError('account_mismatch', 'A different Google account is already connected.')
                elif not linked:
                    raise AccountError('account_mismatch', 'Choose the Google account for this family.')
            elif linked:
                account = connection.execute('SELECT * FROM accounts WHERE id=?', (linked['account_id'],)).fetchone()
            else:
                if connection.execute('SELECT 1 FROM accounts WHERE email=?', (email,)).fetchone():
                    raise AccountError('account_exists', 'Log in with your password, then connect Google in Family and settings.')
                account_id = uuid.uuid4().hex
                connection.execute("INSERT INTO accounts(id,email,password_hash,password_auth_enabled,created_at) VALUES (?,?,'!',0,?)",
                                   (account_id, email, security.clock.now()))
                account = connection.execute('SELECT * FROM accounts WHERE id=?', (account_id,)).fetchone()
            if not linked:
                connection.execute('INSERT INTO account_google_identities VALUES (?,?,?,?)',
                                   (subject, account['id'], email, security.clock.now()))
            else:
                connection.execute('UPDATE account_google_identities SET email=? WHERE subject=?', (email, subject))
            # A Google identity proves only the exact email in its verified claim.
            # A renamed Google address must not retroactively verify the stored old address.
            if email == account['email']:
                connection.execute('UPDATE accounts SET email_verified_at=COALESCE(email_verified_at,?) WHERE id=?',
                                   (security.clock.now(), account['id']))
            # Every completed flow rotates the browser's session back to the PIN-protected picker.
            if flow['session_digest']:
                connection.execute('UPDATE sessions SET revoked_at=? WHERE token_digest=?',
                                   (security.clock.now(), flow['session_digest']))
            token = security.new_session(connection, account['id'])
            if (not account['password_auth_enabled'] and
                    (flow['intent'] == 'pin' or account['parent_pin_hash'] is None)):
                connection.execute('UPDATE sessions SET google_verified_at=? WHERE token_digest=?',
                                   (security.clock.now(), digest(token)))
        destination = ('/parent/unlock?google=linked' if flow['intent'] == 'link' else
                       '/parent/unlock?reset=1&google=verified' if flow['intent'] == 'pin' else '/profiles')
        response = _redirect(settings, destination)
        security.install_session(request, response, token)
    except (AccountError, sqlite3.IntegrityError) as exc:
        allowed = {'expired', 'cancelled', 'account_exists', 'account_mismatch', 'profile_changed'}
        code = exc.code if isinstance(exc, AccountError) and exc.code in allowed else 'failed'
        response = _redirect(settings, error_path + '?googleError=' + code)
        if isinstance(exc, AccountError) and exc.code == 'not_found':
            response = HTMLResponse('<!doctype html><title>404 Not Found</title><h1>404 Not Found</h1>', status_code=404,
                                    headers={'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer'})
    if consumed:
        response.delete_cookie(_cookie_name(security), path='/', secure=security.settings.cookie_secure,
                               httponly=True, samesite='lax')
    return response
