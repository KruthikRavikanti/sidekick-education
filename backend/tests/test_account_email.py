"""Email ownership and recovery use real session/CSRF/storage checks and a local sender stub."""
from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
from urllib.parse import urlsplit, parse_qs

import pytest

from backend import main
from backend.accounts import mail
from backend.accounts.security import AccountError, digest
from backend.tests.account_helpers import PASSWORD, PIN, csrf, login, mutate, setup_pin, signup, unlock


@pytest.fixture
def delivery(security_context, monkeypatch):
    security_context.settings = replace(security_context.settings, require_email_verification=True,
                                        password_signup_enabled=True)
    monkeypatch.setenv('APP_PUBLIC_URL', 'http://localhost:3000')
    messages = []
    monkeypatch.setitem(main.app.state._state, 'account_email_sender',
                        lambda recipient, subject, body: messages.append((recipient, subject, body)))
    return messages


def message_token(messages, index=-1):
    body = messages[index][2]
    link = next(line for line in body.splitlines() if line.startswith('http'))
    parsed = urlsplit(link)
    assert not parsed.query
    return parse_qs(parsed.fragment)['token'][0]


def verify(client, token):
    return mutate(client, 'POST', '/api/auth/email/verify', json={'token': token})


def recovery(client, email='parent@example.com'):
    return mutate(client, 'POST', '/api/auth/recovery', json={'email': email})


def reset(client, token, password='a-new-parent-password'):
    return mutate(client, 'POST', '/api/auth/password/reset', json={'token': token, 'newPassword': password})


def test_signup_waits_for_email_before_family_actions(raw_client, delivery, security_context):
    response = signup(raw_client)
    assert response.status_code == 201 and response.json()['verificationRequired'] is True
    assert raw_client.get('/api/auth/session').status_code == 200
    assert raw_client.get('/api/profiles').status_code == 403
    assert setup_pin(raw_client).status_code == 403
    assert len(delivery) == 1
    token = message_token(delivery)
    assert token not in response.text
    with security_context.db.transaction() as conn:
        row = conn.execute('SELECT * FROM account_email_tokens').fetchone()
        assert row['token_digest'] == digest(token) and token not in str(dict(row))
    assert verify(raw_client, token).status_code == 200
    assert raw_client.get('/api/auth/session').json()['verificationRequired'] is False
    assert raw_client.get('/api/profiles').status_code == 200
    assert setup_pin(raw_client).status_code == 200


def test_email_link_is_one_use_and_bound_to_exact_current_email(raw_client, delivery, security_context):
    signup(raw_client)
    token = message_token(delivery)
    with security_context.db.transaction() as conn:
        conn.execute("UPDATE accounts SET email='changed@example.com'")
    assert verify(raw_client, token).status_code == 400
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT email_verified_at FROM accounts').fetchone()[0] is None
        conn.execute("UPDATE accounts SET email='parent@example.com'")
    assert verify(raw_client, token).status_code == 200
    assert verify(raw_client, token).status_code == 400


def test_resending_replaces_old_token_and_expired_link_cannot_verify(raw_client, delivery, clock):
    signup(raw_client)
    first = message_token(delivery)
    assert mutate(raw_client, 'POST', '/api/auth/email/resend').status_code == 200
    second = message_token(delivery)
    assert first != second and verify(raw_client, first).status_code == 400
    clock.advance(3601)
    assert verify(raw_client, second).status_code == 400
    assert raw_client.get('/api/auth/session').json()['verificationRequired'] is True


def test_verification_may_complete_in_another_browser_without_unlocking_parent(raw_client, delivery, client_factory):
    signup(raw_client)
    other = client_factory()
    assert verify(other, message_token(delivery)).status_code == 200
    assert other.get('/api/auth/session').status_code == 401
    assert raw_client.get('/api/auth/session').json()['mode'] == 'picker'
    assert raw_client.get('/api/parent/settings').status_code == 403


def test_recovery_response_does_not_enumerate_accounts_or_expose_tokens(raw_client, delivery, client_factory):
    signup(raw_client)
    known = recovery(client_factory())
    missing = recovery(client_factory(), 'missing@example.com')
    malformed = recovery(client_factory(), 'not-an-email')
    assert known.status_code == missing.status_code == malformed.status_code == 200
    assert known.json() == missing.json() == malformed.json()
    assert len(delivery) == 2
    assert message_token(delivery) not in known.text


def test_reset_proves_ownership_and_revokes_all_old_sessions_without_changing_pin(raw_client, delivery, client_factory, security_context):
    signup(raw_client)
    verify(raw_client, message_token(delivery))
    setup_pin(raw_client)
    unlock(raw_client)
    other = client_factory()
    assert login(other).status_code == 200
    with security_context.db.transaction() as conn:
        pin_hash = conn.execute('SELECT parent_pin_hash FROM accounts').fetchone()[0]
    visitor = client_factory()
    assert recovery(visitor).status_code == 200
    token = message_token(delivery)
    assert reset(visitor, token).status_code == 200
    assert raw_client.get('/api/auth/session').status_code == 401
    assert other.get('/api/auth/session').status_code == 401
    assert visitor.get('/api/auth/session').status_code == 401
    assert reset(visitor, token).status_code == 400
    assert login(client_factory()).status_code == 401
    fresh = client_factory()
    assert login(fresh, password='a-new-parent-password').status_code == 200
    assert fresh.get('/api/auth/session').json()['mode'] == 'picker'
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT parent_pin_hash FROM accounts').fetchone()[0] == pin_hash


def test_reset_link_expires_and_wrong_purpose_cannot_reset(raw_client, delivery, client_factory, clock):
    signup(raw_client)
    verification = message_token(delivery)
    visitor = client_factory()
    assert reset(visitor, verification).status_code == 400
    recovery(visitor)
    token = message_token(delivery)
    clock.advance(1801)
    assert reset(visitor, token).status_code == 400
    assert login(client_factory()).status_code == 200


def test_concurrent_reset_claims_cannot_reuse_a_link(raw_client, delivery, client_factory):
    signup(raw_client)
    recovery(client_factory())
    token = message_token(delivery)
    clients = [client_factory(), client_factory()]
    for client in clients:
        csrf(client)
    with ThreadPoolExecutor(max_workers=2) as pool:
        responses = list(pool.map(lambda client: reset(client, token), clients))
    assert sorted(response.status_code for response in responses) == [200, 400]


def test_google_only_accounts_do_not_get_password_reset_links(raw_client, delivery, security_context, client_factory):
    signup(raw_client)
    with security_context.db.transaction() as conn:
        conn.execute('UPDATE accounts SET password_auth_enabled=0')
    count = len(delivery)
    assert recovery(client_factory()).status_code == 200
    assert len(delivery) == count


def test_mail_missing_blocks_required_signup_without_creating_an_account(raw_client, security_context, monkeypatch):
    security_context.settings = replace(security_context.settings, require_email_verification=True,
                                        password_signup_enabled=True)
    for key in ('SMTP_HOST', 'SMTP_FROM'):
        monkeypatch.delenv(key, raising=False)
    response = signup(raw_client)
    assert response.status_code == 503 and response.json()['error']['code'] == 'mail_not_configured'
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM accounts').fetchone()[0] == 0


def test_smtp_failure_does_not_leak_link_or_provider_body_and_resend_remains_possible(raw_client, delivery, monkeypatch, caplog):
    def fail(*_args):
        raise RuntimeError('private SMTP provider error with secret')
    monkeypatch.setitem(main.app.state._state, 'account_email_sender', fail)
    response = signup(raw_client)
    assert response.status_code == 201 and response.json()['verificationRequired'] is True
    assert 'private SMTP provider' not in caplog.text + response.text
    monkeypatch.setitem(main.app.state._state, 'account_email_sender', lambda *args: delivery.append(args))
    assert mutate(raw_client, 'POST', '/api/auth/email/resend').status_code == 200
    assert verify(raw_client, message_token(delivery)).status_code == 200


def test_every_email_mutation_requires_csrf(raw_client, delivery):
    for path, body in [('/api/auth/recovery', {'email':'parent@example.com'}),
                       ('/api/auth/email/verify', {'token':'x' * 43}),
                       ('/api/auth/password/reset', {'token':'x' * 43, 'newPassword':'a-new-parent-password'})]:
        assert raw_client.post(path, json=body, headers={'Origin':'http://testserver'}).status_code == 403


def test_signup_limit_precedes_hashing_and_duplicate_email_attempts_are_counted(raw_client, security_context, monkeypatch):
    assert signup(raw_client).status_code == 201
    for _ in range(19):
        assert signup(raw_client).status_code == 409
    def forbidden(_password):
        raise AssertionError('Argon2 must not run beyond the signup limit')
    monkeypatch.setattr(security_context, 'hash_secret', forbidden)
    assert signup(raw_client).status_code == 429


@pytest.mark.parametrize('origin', ['https://evil.example', 'https://www.sidekickedu.com/path', 'http://www.sidekickedu.com'])
def test_email_links_reject_untrusted_or_non_https_production_origin(security_context, monkeypatch, origin):
    security_context.settings = replace(security_context.settings, app_env='production', password_policy='strict',
                                        cookie_secure=True, trusted_origins=('https://www.sidekickedu.com',))
    monkeypatch.setenv('APP_PUBLIC_URL', origin)
    with pytest.raises(AccountError):
        mail.public_origin(security_context)


def test_production_cannot_disable_email_verification(security_context):
    with pytest.raises(ValueError):
        replace(security_context.settings, app_env='production', password_policy='strict', cookie_secure=True,
                require_email_verification=False)


def test_verified_google_email_can_unlock_ownership_but_renamed_identity_cannot_verify_another_address(raw_client, security_context, monkeypatch):
    from backend.accounts import google
    from urllib.parse import urlencode
    assert signup(raw_client, email='parent@example.com').status_code == 201
    setup_pin(raw_client)
    unlock(raw_client)
    for key, value in {'GOOGLE_CLIENT_ID':'test-client.apps.googleusercontent.com',
                       'GOOGLE_CLIENT_SECRET':'test-client-secret',
                       'GOOGLE_REDIRECT_URI':'http://localhost:3000/api/auth/google/callback'}.items():
        monkeypatch.setenv(key, value)
    identity = {'sub':'email-proof-google', 'email':'parent@example.com'}
    async def exchange(*_args):
        return dict(identity)
    monkeypatch.setattr(google, 'exchange_identity', exchange)
    def flow(intent):
        started = mutate(raw_client, 'POST', '/api/auth/google/start', json={'intent':intent}, headers={'Origin':'http://localhost:3000'})
        assert started.status_code == 200
        state = parse_qs(urlsplit(started.json()['authorizationUrl']).query)['state'][0]
        response = raw_client.get('/api/auth/google/callback?' + urlencode({'state':state, 'code':'test-code'}), follow_redirects=False)
        assert response.status_code == 303
    flow('link')
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT email_verified_at FROM accounts').fetchone()[0] is not None
        # Simulate an unverified stored address predating the migration. An identity
        # with a new Google address must not attest to ownership of that old address.
        conn.execute('UPDATE accounts SET email_verified_at=NULL')
    identity['email'] = 'renamed@example.com'
    flow('signin')
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT email_verified_at FROM accounts').fetchone()[0] is None


def test_password_signup_can_be_disabled_without_disabling_existing_password_login(raw_client, security_context):
    assert signup(raw_client).status_code == 201
    security_context.settings = replace(security_context.settings, password_signup_enabled=False)
    assert signup(raw_client, email='new@example.com').status_code == 503
    assert login(raw_client).status_code == 200
    assert raw_client.get('/api/auth/capabilities').json()['passwordSignup'] is False


def test_production_password_signup_is_off_until_explicitly_enabled(monkeypatch):
    from backend.accounts.settings import Settings
    monkeypatch.setenv('APP_ENV', 'production')
    monkeypatch.setenv('PASSWORD_POLICY', 'strict')
    monkeypatch.setenv('COOKIE_SECURE', 'true')
    monkeypatch.setenv('TRUSTED_ORIGINS', 'https://www.sidekickedu.com')
    monkeypatch.delenv('PASSWORD_SIGNUP_ENABLED', raising=False)
    monkeypatch.delenv('REQUIRE_EMAIL_VERIFICATION', raising=False)
    settings = Settings.from_env()
    assert settings.email_verification_required is True
    assert settings.password_signups_enabled is False


def test_smtp_requires_tls_for_hosted_delivery_and_bounds_timeout(security_context, monkeypatch):
    for key, value in {'SMTP_HOST':'mail.example.com', 'SMTP_FROM':'Sidekick <support@example.com>',
                       'SMTP_SECURITY':'none', 'SMTP_PORT':'587', 'SMTP_TIMEOUT_SECONDS':'10'}.items():
        monkeypatch.setenv(key, value)
    with pytest.raises(AccountError):
        mail.SMTPSettings.from_env(security_context)
    monkeypatch.setenv('SMTP_SECURITY', 'starttls')
    settings = mail.SMTPSettings.from_env(security_context)
    assert settings.security == 'starttls' and settings.timeout == 10
    monkeypatch.setenv('SMTP_TIMEOUT_SECONDS', '120')
    with pytest.raises(AccountError):
        mail.SMTPSettings.from_env(security_context)


def test_smtp_sender_uses_validated_tls_and_bounded_network_without_logging_message(security_context, monkeypatch):
    events = []
    for key, value in {'SMTP_HOST':'mail.example.com', 'SMTP_FROM':'Sidekick <support@example.com>',
                       'SMTP_SECURITY':'starttls', 'SMTP_PORT':'587', 'SMTP_TIMEOUT_SECONDS':'7',
                       'SMTP_USERNAME':'test-user', 'SMTP_PASSWORD':'test-password'}.items():
        monkeypatch.setenv(key, value)
    class SMTP:
        def __init__(self, host, port, **options):
            events.append(('connect', host, port, options['timeout']))
        def __enter__(self):
            return self
        def __exit__(self, *_args):
            events.append(('close',))
        def starttls(self, context):
            assert context.check_hostname and context.verify_mode
            events.append(('tls',))
        def login(self, username, password):
            events.append(('login',))
        def send_message(self, message):
            assert message['To'] == 'parent@example.com'
            assert 'private-link' in message.get_content()
            events.append(('send',))
    monkeypatch.setattr(mail.smtplib, 'SMTP', SMTP)
    mail.smtp_sender(security_context)('parent@example.com', 'Verify your Sidekick email', 'private-link')
    assert events == [('connect', 'mail.example.com', 587, 7), ('tls',), ('login',), ('send',), ('close',)]
