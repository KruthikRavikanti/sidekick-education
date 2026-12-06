"""Google identity joins the existing family session; OAuth never unlocks parent mode."""

from types import SimpleNamespace
from urllib.parse import parse_qs, urlencode, urlsplit
from datetime import datetime, timedelta, timezone
from dataclasses import replace
import json
import time

import pytest

from backend.tests.account_helpers import (
    PASSWORD, PIN, create_child, csrf, login, mutate, picker, select_child,
    signup, unlock,
)


@pytest.fixture(autouse=True)
def isolated_google_environment(monkeypatch):
    for name in ('GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_REDIRECT_URI'):
        monkeypatch.delenv(name, raising=False)


@pytest.fixture
def google(monkeypatch):
    from backend.accounts import google as provider

    monkeypatch.setenv('GOOGLE_CLIENT_ID', 'test-client.apps.googleusercontent.com')
    monkeypatch.setenv('GOOGLE_CLIENT_SECRET', 'private-test-client-secret')
    monkeypatch.setenv('GOOGLE_REDIRECT_URI', 'http://localhost:3000/api/auth/google/callback')
    fixture = SimpleNamespace(identity={'sub': 'google-parent-123', 'email': 'google-parent@example.com'}, calls=[])

    async def exchange(settings, code, verifier, nonce):
        fixture.calls.append({'code': code, 'verifier': verifier, 'nonce': nonce})
        return dict(fixture.identity)

    monkeypatch.setattr(provider, 'exchange_identity', exchange)
    return fixture


def begin(client, intent='signin'):
    response = mutate(client, 'POST', '/api/auth/google/start', json={'intent': intent},
                      headers={'Origin': 'http://localhost:3000'})
    assert response.status_code == 200, response.text
    return SimpleNamespace(response=response, params=parse_qs(urlsplit(response.json()['authorizationUrl']).query))


def finish(client, flow, **params):
    query = {'state': flow.params['state'][0], 'code': 'one-use-google-code'} | params
    return client.get('/api/auth/google/callback?' + urlencode(query), follow_redirects=False)


def destination(response):
    assert response.status_code in (302, 303), response.text
    assert response.headers['cache-control'] == 'no-store'
    parsed = urlsplit(response.headers['location'])
    assert not parsed.netloc or parsed.netloc == 'localhost:3000'
    return parsed.path, parse_qs(parsed.query)


def assert_callback_error(response, code=None):
    path, query = destination(response)
    assert path in ('/login', '/parent/unlock')
    assert query.get('googleError')
    if code:
        assert query['googleError'] == [code]


def google_account(security, subject='google-parent-123'):
    with security.db.transaction() as conn:
        return conn.execute('SELECT a.* FROM accounts a JOIN account_google_identities g ON g.account_id=a.id WHERE g.subject=?', (subject,)).fetchone()


def save_google_pin(client, path='setup'):
    return mutate(client, 'POST', f'/api/parent/pin/{path}', json={'pin': PIN, 'confirmPin': PIN})


def test_google_is_optional_and_secrets_are_not_exposed(raw_client):
    response = raw_client.get('/api/auth/providers')
    assert response.status_code == 200
    assert response.json() == {'google': False}
    assert mutate(raw_client, 'POST', '/api/auth/google/start', json={}).status_code == 503


@pytest.mark.parametrize('redirect', [
    'http://evil.example/api/auth/google/callback',
    'https://evil.example/api/auth/google/callback',
    'http://localhost:3000/api/auth/google/callback?next=https://evil.example',
    'http://localhost:3000/api/auth/google/callback#fragment',
])
def test_untrusted_or_ambiguous_callback_configuration_is_disabled(raw_client, google, monkeypatch, redirect):
    monkeypatch.setenv('GOOGLE_REDIRECT_URI', redirect)
    assert raw_client.get('/api/auth/providers').json() == {'google': False}
    assert mutate(raw_client, 'POST', '/api/auth/google/start', json={}).status_code == 503
    assert google.calls == []


def test_start_requires_csrf_and_exact_trusted_origin(raw_client, google):
    assert raw_client.post('/api/auth/google/start', json={}).status_code == 403
    token = csrf(raw_client)
    response = raw_client.post('/api/auth/google/start', json={}, headers={
        'Origin': 'https://evil.example', 'X-CSRF-Token': token,
    })
    assert response.status_code == 403
    assert google.calls == []


def test_authorization_uses_state_nonce_pkce_and_an_http_only_cookie(raw_client, google):
    assert raw_client.get('/api/auth/providers').json() == {'google': True}
    flow = begin(raw_client)
    url = urlsplit(flow.response.json()['authorizationUrl'])
    assert url.scheme == 'https' and url.netloc == 'accounts.google.com'
    assert flow.params['response_type'] == ['code']
    assert flow.params['client_id'] == ['test-client.apps.googleusercontent.com']
    assert flow.params['redirect_uri'] == ['http://localhost:3000/api/auth/google/callback']
    assert set(flow.params['scope'][0].split()) == {'openid', 'https://www.googleapis.com/auth/userinfo.email'}
    assert flow.params['code_challenge_method'] == ['S256']
    assert len(flow.params['code_challenge'][0]) >= 43
    assert len(flow.params['state'][0]) >= 32
    assert len(flow.params['nonce'][0]) >= 32
    assert flow.params['state'] != flow.params['nonce']
    assert 'client_secret' not in flow.response.text and 'private-test-client-secret' not in flow.response.text
    cookies = flow.response.headers.get_list('set-cookie')
    assert any('httponly' in value.lower() and 'samesite=lax' in value.lower() for value in cookies)


def test_google_signup_creates_passwordless_picker_and_rotates_csrf(raw_client, google, security_context):
    old_csrf = csrf(raw_client)
    flow = begin(raw_client)
    assert destination(finish(raw_client, flow))[0] == '/profiles'
    account = google_account(security_context)
    assert account['email'] == 'google-parent@example.com'
    assert account['password_auth_enabled'] == 0
    session = raw_client.get('/api/auth/session').json()
    assert session['mode'] == 'picker' and session['activeKid'] is None
    assert raw_client.get('/api/parent/settings').status_code == 403
    gate = raw_client.get('/api/parent/gate').json()
    assert gate['hasPassword'] is False and gate['googleConnected'] is True
    assert gate['pinSetupRequired'] is True and gate['googleReauthRequired'] is False
    assert csrf(raw_client) != old_csrf
    assert len(google.calls) == 1
    assert google.calls[0]['nonce'] == flow.params['nonce'][0]
    assert len(google.calls[0]['verifier']) >= 43


def test_callback_requires_the_browser_that_started_the_flow(raw_client, client_factory, google, security_context):
    flow = begin(raw_client)
    assert_callback_error(finish(client_factory(), flow))
    assert google.calls == []
    assert google_account(security_context) is None


def test_missing_or_tampered_state_never_calls_google(raw_client, google):
    flow = begin(raw_client)
    assert_callback_error(finish(raw_client, flow, state='attacker-controlled-state'))
    assert_callback_error(raw_client.get('/api/auth/google/callback?code=secret-code', follow_redirects=False))
    assert google.calls == []


def test_successful_callback_cannot_be_replayed(raw_client, google):
    flow = begin(raw_client)
    assert destination(finish(raw_client, flow))[0] == '/profiles'
    first_session = raw_client.cookies.get('sidekick_session')
    assert_callback_error(finish(raw_client, flow))
    assert raw_client.cookies.get('sidekick_session') == first_session
    assert len(google.calls) == 1


def test_expired_flow_is_rejected_before_provider_exchange(raw_client, google, clock):
    flow = begin(raw_client)
    clock.advance(601)
    assert_callback_error(finish(raw_client, flow), 'expired')
    assert google.calls == []


def test_cancelled_callback_is_safe_and_does_not_reflect_provider_input(raw_client, google):
    flow = begin(raw_client)
    response = finish(raw_client, flow, error='access_denied', error_description='secret-provider-message')
    assert_callback_error(response, 'cancelled')
    assert 'secret-provider-message' not in response.text + response.headers['location']
    assert google.calls == []


def test_matching_email_does_not_silently_link_an_existing_account(raw_client, client_factory, google, security_context):
    assert signup(raw_client, email=google.identity['email']).status_code == 201
    other = client_factory()
    assert_callback_error(finish(other, begin(other)), 'account_exists')
    assert other.get('/api/auth/session').status_code == 401
    assert google_account(security_context) is None
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM accounts').fetchone()[0] == 1


def test_explicit_parent_link_preserves_family_and_password_login(parent_client, client_factory, google, security_context):
    google.identity['email'] = 'parent@example.com'
    child = create_child(parent_client).json()
    with security_context.db.transaction() as conn:
        before = conn.execute('SELECT * FROM accounts').fetchone()
        account_id, pin_hash = before['id'], before['parent_pin_hash']
    assert destination(finish(parent_client, begin(parent_client, 'link')))[0] == '/parent/unlock'
    with security_context.db.transaction() as conn:
        account = conn.execute('SELECT * FROM accounts WHERE id=?', (account_id,)).fetchone()
        assert account['parent_pin_hash'] == pin_hash and account['password_auth_enabled'] == 1
    assert google_account(security_context)['id'] == account_id

    fresh = client_factory()
    assert destination(finish(fresh, begin(fresh)))[0] == '/profiles'
    assert fresh.get('/api/auth/session').json()['mode'] == 'picker'
    assert fresh.get('/api/profiles').json()['profiles'][0]['id'] == child['id']
    assert unlock(fresh).status_code == 200
    settings = fresh.get('/api/parent/settings').json()
    assert settings['hasPassword'] is True and settings['googleConnected'] is True
    assert login(client_factory()).status_code == 200


def test_link_requires_parent_mode_not_merely_an_account(raw_client, google):
    headers = {'Origin': 'http://localhost:3000'}
    assert mutate(raw_client, 'POST', '/api/auth/google/start', json={'intent': 'link'}, headers=headers).status_code == 401
    assert signup(raw_client).status_code == 201
    assert mutate(raw_client, 'POST', '/api/auth/google/start', json={'intent': 'link'}, headers=headers).status_code == 403


def test_parent_cannot_link_a_different_google_email(parent_client, google, security_context):
    assert_callback_error(finish(parent_client, begin(parent_client, 'link')), 'account_mismatch')
    assert google_account(security_context) is None


def test_google_subject_remains_the_identity_after_email_changes(raw_client, client_factory, google, security_context):
    assert destination(finish(raw_client, begin(raw_client)))[0] == '/profiles'
    original_id = google_account(security_context)['id']
    google.identity['email'] = 'renamed-google-parent@example.com'
    other = client_factory()
    assert destination(finish(other, begin(other)))[0] == '/profiles'
    assert google_account(security_context)['id'] == original_id
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM accounts').fetchone()[0] == 1


def test_google_only_pin_setup_consumes_fresh_identity_proof(raw_client, google):
    finish(raw_client, begin(raw_client))
    assert save_google_pin(raw_client).status_code == 200
    assert raw_client.get('/api/auth/session').json()['mode'] == 'picker'
    assert save_google_pin(raw_client, 'reset').status_code in (401, 403)
    assert unlock(raw_client).status_code == 200
    settings = raw_client.get('/api/parent/settings').json()
    assert settings['hasPassword'] is False and settings['googleConnected'] is True
    assert login(raw_client, email=google.identity['email'], password=PASSWORD).status_code == 401


def test_expired_google_proof_requires_another_google_flow(raw_client, google, clock):
    finish(raw_client, begin(raw_client))
    clock.advance(301)
    assert raw_client.get('/api/parent/gate').json()['googleReauthRequired'] is True
    assert save_google_pin(raw_client).status_code in (401, 403)
    response = finish(raw_client, begin(raw_client, 'pin'))
    path, query = destination(response)
    assert path == '/parent/unlock' and query['reset'] == ['1']
    assert raw_client.get('/api/auth/session').json()['mode'] == 'picker'
    assert save_google_pin(raw_client).status_code == 200


def test_google_pin_verification_must_match_the_current_parent(raw_client, google):
    finish(raw_client, begin(raw_client))
    assert save_google_pin(raw_client).status_code == 200
    flow = begin(raw_client, 'pin')
    google.identity = {'sub': 'different-google-user', 'email': 'different@example.com'}
    assert_callback_error(finish(raw_client, flow), 'account_mismatch')
    assert save_google_pin(raw_client, 'reset').status_code in (401, 403)


def test_entering_child_mode_clears_google_pin_proof(raw_client, google):
    finish(raw_client, begin(raw_client))
    assert save_google_pin(raw_client).status_code == 200
    assert unlock(raw_client).status_code == 200
    child = create_child(raw_client).json()
    finish(raw_client, begin(raw_client, 'pin'))
    assert raw_client.get('/api/parent/gate').json()['googleReauthRequired'] is False
    assert select_child(raw_client, child['id']).status_code == 200
    assert picker(raw_client).status_code == 200
    assert raw_client.get('/api/parent/gate').json()['googleReauthRequired'] is True
    assert save_google_pin(raw_client, 'reset').status_code in (401, 403)


def test_first_pin_save_consumes_google_proof_in_both_signed_in_browsers(raw_client, client_factory, google):
    finish(raw_client, begin(raw_client))
    second = client_factory()
    finish(second, begin(second))
    for client in (raw_client, second):
        gate = client.get('/api/parent/gate').json()
        assert gate['pinSetupRequired'] is True and gate['googleReauthRequired'] is False

    assert save_google_pin(raw_client).status_code == 200
    for client in (raw_client, second):
        gate = client.get('/api/parent/gate').json()
        assert gate['pinSetupRequired'] is False and gate['googleReauthRequired'] is True
    assert save_google_pin(second, 'reset').status_code == 401
    assert unlock(second).status_code == 200


def test_parent_pin_change_consumes_google_reset_proof_in_another_browser(raw_client, client_factory, google):
    finish(raw_client, begin(raw_client))
    assert save_google_pin(raw_client).status_code == 200
    assert unlock(raw_client).status_code == 200

    second = client_factory()
    finish(second, begin(second))
    assert second.get('/api/parent/gate').json()['googleReauthRequired'] is True
    finish(second, begin(second, 'pin'))
    assert second.get('/api/parent/gate').json()['googleReauthRequired'] is False

    new_pin = '0066'
    response = mutate(raw_client, 'POST', '/api/parent/pin/change',
                      json={'currentPin': PIN, 'pin': new_pin, 'confirmPin': new_pin})
    assert response.status_code == 200, response.text
    assert second.get('/api/parent/gate').json()['googleReauthRequired'] is True
    assert save_google_pin(second, 'reset').status_code == 401
    assert unlock(second, pin=new_pin).status_code == 200


def test_google_only_disabled_password_login_returns_normal_invalid_credentials(raw_client, client_factory, google, security_context):
    finish(raw_client, begin(raw_client))
    account = google_account(security_context)
    # The explicit disabled flag must win even if a valid legacy password hash is present.
    password = 'a-password-that-must-not-enable-local-login'
    with security_context.db.transaction() as conn:
        conn.execute('UPDATE accounts SET password_hash=? WHERE id=?',
                     (security_context.hash_secret(password), account['id']))
    other = client_factory()
    response = login(other, email=google.identity['email'], password=password)
    assert response.status_code == 401
    assert response.json() == {'error': {'code': 'invalid_credentials', 'message': 'Email or password is incorrect.'}}
    assert other.get('/api/auth/session').status_code == 401
    assert google_account(security_context)['password_auth_enabled'] == 0


def test_production_google_flow_uses_secure_host_cookies_and_exact_https_origin(google, security_context, monkeypatch):
    from fastapi.testclient import TestClient
    from backend import main

    origin = 'https://sidekick.example'
    callback_uri = origin + '/api/auth/google/callback'
    security_context.settings = replace(security_context.settings, app_env='production',
                                        password_policy='strict', cookie_secure=True, trusted_origins=(origin,))
    monkeypatch.setenv('GOOGLE_REDIRECT_URI', callback_uri)
    with TestClient(main.app, base_url=origin) as client:
        assert client.get('/api/auth/providers').json() == {'google': True}
        response = mutate(client, 'POST', '/api/auth/google/start', json={'intent': 'signin'},
                          headers={'Origin': origin})
        assert response.status_code == 200, response.text
        params = parse_qs(urlsplit(response.json()['authorizationUrl']).query)
        assert params['redirect_uri'] == [callback_uri]
        cookie = next(value for value in response.headers.get_list('set-cookie')
                      if value.startswith('__Host-sidekick_google='))
        assert all(part in cookie.lower() for part in ('httponly', 'secure', 'samesite=lax', 'path=/'))
        assert 'domain=' not in cookie.lower()

        monkeypatch.setenv('GOOGLE_REDIRECT_URI', origin + ':444/api/auth/google/callback')
        assert client.get('/api/auth/providers').json() == {'google': False}
        monkeypatch.setenv('GOOGLE_REDIRECT_URI', callback_uri)
        callback = client.get('/api/auth/google/callback?' + urlencode({
            'state': params['state'][0], 'code': 'one-use-google-code',
        }), follow_redirects=False)
        assert callback.status_code == 303 and callback.headers['location'] == origin + '/profiles'
        assert client.cookies.get('__Host-sidekick_session')
        assert client.get('/api/auth/session').json()['mode'] == 'picker'
        assert client.get('/api/parent/settings').status_code == 403


@pytest.mark.parametrize('action', ['switch', 'logout'])
def test_profile_change_or_logout_during_provider_work_aborts_link(parent_client, google, security_context, monkeypatch, action):
    from backend.accounts import google as provider

    google.identity['email'] = 'parent@example.com'
    child = create_child(parent_client).json()
    flow = begin(parent_client, 'link')

    async def exchange(settings, code, verifier, nonce):
        if action == 'switch':
            assert select_child(parent_client, child['id']).status_code == 200
        else:
            assert mutate(parent_client, 'POST', '/api/auth/logout').status_code == 200
        return dict(google.identity)

    monkeypatch.setattr(provider, 'exchange_identity', exchange)
    assert_callback_error(finish(parent_client, flow))
    assert google_account(security_context) is None


def test_provider_failure_does_not_leak_tokens_or_create_an_account(raw_client, google, security_context, monkeypatch):
    from backend.accounts import google as provider
    from backend.accounts.security import AccountError

    async def unavailable(settings, code, verifier, nonce):
        raise AccountError('google_failed', 'Google sign-in is unavailable.', 502)

    monkeypatch.setattr(provider, 'exchange_identity', unavailable)
    response = finish(raw_client, begin(raw_client))
    assert_callback_error(response)
    assert 'one-use-google-code' not in response.text + response.headers['location']
    assert google_account(security_context) is None


@pytest.fixture(scope='module')
def signing_material():
    """A private test issuer, used with Google's real signature/claims verifier."""
    from cryptography import x509
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import rsa
    from cryptography.x509.oid import NameOID

    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, 'Sidekick test issuer')])
    now = datetime.now(timezone.utc)
    certificate = (x509.CertificateBuilder().subject_name(name).issuer_name(name)
                   .public_key(key.public_key()).serial_number(x509.random_serial_number())
                   .not_valid_before(now - timedelta(days=1)).not_valid_after(now + timedelta(days=1))
                   .sign(key, hashes.SHA256()))
    private = key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8,
                                serialization.NoEncryption())
    return private, certificate.public_bytes(serialization.Encoding.PEM).decode()


@pytest.fixture
def google_transport(monkeypatch, signing_material):
    """Mock Google HTTP only; exercise OAuthlib and cryptographic ID-token validation."""
    import requests
    from google.auth import crypt, jwt
    from backend.accounts import google as provider

    private, certificate = signing_material
    settings = provider.GoogleSettings('test-client.apps.googleusercontent.com', 'private-test-client-secret',
                                       'http://localhost:3000/api/auth/google/callback', 'http://localhost:3000')
    now = int(time.time())
    fixture = SimpleNamespace(settings=settings, requests=[], claims={
        'iss': 'https://accounts.google.com', 'aud': settings.client_id,
        'sub': 'google-parent-123', 'email': 'google-parent@example.com',
        'email_verified': True, 'nonce': 'expected-test-nonce', 'iat': now, 'exp': now + 300,
    }, token=None)

    def request(_session, method, url, **kwargs):
        fixture.requests.append((method, url, kwargs))
        response = requests.Response()
        response.status_code = 200
        response.url = url
        response.headers['Content-Type'] = 'application/json'
        response.request = requests.Request(method, url, data=kwargs.get('data'),
                                            headers=kwargs.get('headers')).prepare()
        if url == 'https://oauth2.googleapis.com/token':
            token = fixture.token or jwt.encode(crypt.RSASigner.from_string(private, key_id='sidekick-test'),
                                                fixture.claims).decode()
            payload = {'access_token': 'unused-google-access-token', 'token_type': 'Bearer',
                       'expires_in': 3600, 'id_token': token,
                       'scope': 'openid https://www.googleapis.com/auth/userinfo.email'}
        elif url == 'https://www.googleapis.com/oauth2/v1/certs':
            payload = {'sidekick-test': certificate}
        else:
            raise AssertionError(f'Unexpected external request: {url}')
        response._content = json.dumps(payload).encode()
        return response

    monkeypatch.setattr(requests.sessions.Session, 'request', request)
    return fixture


def test_real_google_exchange_verifies_signature_and_accepts_canonical_email_scope(google_transport):
    from backend.accounts import google as provider

    transport = google_transport
    identity = provider._exchange_identity(transport.settings, 'one-use-google-code', 'v' * 64, 'expected-test-nonce')
    assert identity == {'sub': 'google-parent-123', 'email': 'google-parent@example.com'}
    assert [url for _, url, _ in transport.requests] == [
        'https://oauth2.googleapis.com/token', 'https://www.googleapis.com/oauth2/v1/certs',
    ]
    token_request = transport.requests[0][2]
    assert token_request['timeout'] == 15
    data = token_request['data']
    data = parse_qs(data) if isinstance(data, str) else {key: [value] for key, value in data.items()}
    assert data['code_verifier'] == ['v' * 64]
    assert data['code'] == ['one-use-google-code']


@pytest.mark.parametrize('claim,value', [
    ('iss', 'https://attacker.example'),
    ('aud', 'different-client.apps.googleusercontent.com'),
    ('exp', 1),
    ('iat', 4_000_000_000),
    ('nonce', 'wrong-nonce'),
    ('email_verified', False),
    ('email_verified', 'true'),
    ('sub', ''),
    ('sub', 123),
    ('azp', 'different-client.apps.googleusercontent.com'),
])
@pytest.mark.asyncio
async def test_google_exchange_rejects_untrusted_claims_without_leaking_the_token(google_transport, claim, value):
    from backend.accounts import google as provider
    from backend.accounts.security import AccountError

    transport = google_transport
    transport.claims[claim] = value
    with pytest.raises(AccountError) as raised:
        await provider.exchange_identity(transport.settings, 'one-use-google-code', 'v' * 64, 'expected-test-nonce')
    assert raised.value.code == 'google_failed'
    assert 'one-use-google-code' not in raised.value.message
    assert 'private-test-client-secret' not in raised.value.message


@pytest.mark.asyncio
async def test_google_exchange_rejects_forged_signatures(google_transport):
    from backend.accounts import google as provider
    from backend.accounts.security import AccountError

    google_transport.token = 'forged.token.signature'
    with pytest.raises(AccountError) as raised:
        await provider.exchange_identity(google_transport.settings, 'secret-code', 'v' * 64, 'expected-test-nonce')
    assert raised.value.code == 'google_failed'
