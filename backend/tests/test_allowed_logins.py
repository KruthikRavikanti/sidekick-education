"""ALLOWED_LOGIN_EMAILS closes sign-in to everyone else and records who tried."""
from dataclasses import replace

import pytest

from backend.accounts import Settings
from backend.tests.account_helpers import PASSWORD, login, signup
from backend.tests.test_google_auth import begin, destination, finish, google, google_account  # noqa: F401


@pytest.fixture
def closed(security_context):
    def close(*emails):
        security_context.settings = replace(security_context.settings, allowed_login_emails=emails)
    return close


def blocked(security):
    with security.db.transaction() as conn:
        return [tuple(row) for row in conn.execute('SELECT email,method,attempts FROM blocked_logins ORDER BY email,method')]


def test_google_sign_in_outside_the_list_is_a_404_and_is_recorded(raw_client, google, closed, security_context, clock):
    closed('team@example.com')
    first = clock.now()
    for _ in range(2):
        response = finish(raw_client, begin(raw_client))
        assert response.status_code == 404
        assert 'open to this account yet' in response.text and 'google-parent' not in response.text and '404' not in response.text
        assert response.headers['cache-control'] == 'no-store'
        clock.advance(60)
    assert raw_client.get('/api/auth/session').status_code == 401
    assert google_account(security_context) is None
    assert blocked(security_context) == [('google-parent@example.com', 'google', 2)]
    with security_context.db.transaction() as conn:
        assert tuple(conn.execute('SELECT first_at,last_at FROM blocked_logins').fetchone()) == (first, first + 60)


def test_an_existing_google_account_is_blocked_once_it_is_off_the_list(raw_client, client_factory, google, closed, security_context):
    assert destination(finish(raw_client, begin(raw_client)))[0] == '/profiles'
    closed('team@example.com')
    other = client_factory()
    assert finish(other, begin(other)).status_code == 404
    assert other.get('/api/auth/session').status_code == 401


def test_google_sign_in_on_the_list_still_works(raw_client, google, closed, security_context):
    closed('team@example.com', 'google-parent@example.com')
    google.identity['email'] = 'Google-Parent@Example.com'
    assert destination(finish(raw_client, begin(raw_client)))[0] == '/profiles'
    assert raw_client.get('/api/auth/session').status_code == 200
    assert blocked(security_context) == []


def test_password_sign_in_and_sign_up_follow_the_same_list(raw_client, client_factory, closed, security_context):
    assert signup(raw_client).status_code == 201
    closed('team@example.com')
    other = client_factory()
    for response in (login(other), login(other, email='stranger@example.com', password='wrong'), signup(other, email='new@example.com')):
        assert response.status_code == 404
        assert response.json()['error'] == {'code': 'not_found', 'message': 'Sidekick isn’t open to this email yet. Try another email, or check back soon.'}
    assert other.get('/api/auth/session').status_code == 401
    assert blocked(security_context) == [('new@example.com', 'password', 1), ('parent@example.com', 'password', 1), ('stranger@example.com', 'password', 1)]
    closed('parent@example.com')
    assert login(other, password='wrong').status_code == 401
    assert login(other, password=PASSWORD).status_code == 200


def test_the_list_is_read_from_the_environment(monkeypatch):
    monkeypatch.setenv('APP_ENV', 'test')
    monkeypatch.delenv('ALLOWED_LOGIN_EMAILS', raising=False)
    assert Settings.from_env().allowed_login_emails == ()
    monkeypatch.setenv('ALLOWED_LOGIN_EMAILS', ' One@example.com, two@example.com ,')
    assert Settings.from_env().allowed_login_emails == ('one@example.com', 'two@example.com')
