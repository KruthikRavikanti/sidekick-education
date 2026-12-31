import pytest


def test_readiness_is_public_and_does_not_expose_job_details(raw_client):
    response = raw_client.get('/api/ready')
    assert response.status_code == 200
    assert response.json() == {'status': 'ready'}
    assert response.headers['cache-control'] == 'no-store'


@pytest.mark.asyncio
async def test_worker_readiness_requires_a_recent_heartbeat(raw_client, security_context, monkeypatch, clock):
    from backend.processing import run_once
    monkeypatch.setenv('SIDEKICK_PROCESSING_MODE', 'worker')
    response = raw_client.get('/api/ready')
    assert response.status_code == 503 and response.json() == {'status': 'not_ready'}
    await run_once(security_context, worker_id='readiness-test')
    assert raw_client.get('/api/ready').status_code == 200
    clock.advance(301)
    assert raw_client.get('/api/ready').status_code == 503


def test_a_live_server_says_what_needs_attention_and_stays_ready(raw_client, monkeypatch):
    from dataclasses import replace
    from backend import main
    security = main.app.state.security
    monkeypatch.setenv('SIDEKICK_PROCESSING_MODE', 'inline')
    monkeypatch.setattr(security, 'settings', replace(security.settings, app_env='production', cookie_secure=True, trusted_origins=('https://app.example',), password_policy='strict'))
    monkeypatch.setattr(main, 'needs_attention', lambda security: ['disk'])
    response = raw_client.get('/api/ready')
    assert response.status_code == 200 and response.json() == {'status': 'ready', 'attention': ['disk']}
