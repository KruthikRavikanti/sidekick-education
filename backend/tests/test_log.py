"""What the server writes to its log, and how serious Railway takes it to be."""
import io
import json
import logging
import sys

from backend import log, main


def test_a_running_server_says_how_serious_a_line_is_and_a_script_keeps_its_stdout_clean(monkeypatch, capsys):
    monkeypatch.setattr(log, '_serving', False)
    log.note('answer check page=1')
    assert capsys.readouterr() == ('', 'answer check page=1\n')
    log.serve()
    log.note('answer check page=1'); log.note('upload paused code=processing_failed', 'error')
    out, err = capsys.readouterr()
    assert err == '' and [json.loads(line) for line in out.splitlines()] == [
        {'level': 'info', 'message': 'answer check page=1'}, {'level': 'error', 'message': 'upload paused code=processing_failed'}]


def test_uvicorns_ordinary_lines_are_no_errors_and_its_errors_still_are(monkeypatch):
    out, err, logger = io.StringIO(), io.StringIO(), logging.getLogger('uvicorn')
    monkeypatch.setattr(sys, 'stdout', out); monkeypatch.setattr(sys, 'stderr', err)
    monkeypatch.setattr(logger, 'handlers', [logging.StreamHandler(err)]); monkeypatch.setattr(logger, 'level', logging.INFO); monkeypatch.setattr(logger, 'propagate', False)
    log.calm_uvicorn()
    logger.info('Application startup complete.'); logger.error('Exception in ASGI application')
    assert out.getvalue() == 'Application startup complete.\n' and err.getvalue() == 'Exception in ASGI application\n'


def test_three_pages_that_stopped_on_our_side_are_worth_an_alert(security_context, parent_client, clock):
    from backend.tests.account_helpers import create_child
    kid = create_child(parent_client).json()['id']

    def stopped(name, code):
        with security_context.db.transaction() as conn:
            conn.execute("INSERT INTO homework_uploads(id,kid_id,content_hash,file_ref,mime,pages_json,source,state,stage,error_code,created_at,updated_at) VALUES(?,?,?,'ref','image/png','[]','live','failed','extraction',?,?,?)", (name, kid, name, code, clock.now(), clock.now()))
    for name in 'abc':
        stopped(name, 'unreadable_page')   # a blurry photo is not ours to fix
    stopped('d', 'provider_unavailable'); stopped('e', 'processing_failed')
    assert 'uploads' not in main.needs_attention(security_context)
    stopped('f', 'provider_timeout')
    assert 'uploads' in main.needs_attention(security_context)
    clock.advance(3601)
    assert 'uploads' not in main.needs_attention(security_context)
