"""One-tap play uses this child's work, then playable curriculum for their grade."""
import json

import pytest

from backend.games import service
from backend.gap.catalog import DEFAULT_CATALOG
from backend.gap.service import skill_state
from backend.tests.account_helpers import create_child, mutate, picker, select_child, unlock
from backend.tests.test_games import FROG, family, games_on, key, store, upload  # noqa: F401
from backend.tests.test_games_practice import finish, seen_only, start, store_for
from backend.tests.test_skill_progress import DAY, GOOD_RESULT, add_upload

FRACTIONS = '3.NF.A.1-2'
ROWS = json.loads(DEFAULT_CATALOG.read_text())
MATH = [row['subskill_id'] for row in ROWS if row['grade'] == '3' and row['subject'] == 'Math']
ELA = [row['subskill_id'] for row in ROWS if row['grade'] == '3' and row['subject'] == 'Reading/ELA']


def next_game(client, request_key=None, **extra):
    return mutate(client, 'POST', '/api/games/kid/next', json=dict(idempotencyKey=request_key or key(), **extra))


def picked(client, request_key=None):
    response = next_game(client, request_key)
    assert response.status_code == 200, response.text
    return response.json()


def test_picks_first_keep_practicing_skill_before_any_grade_fallback(family, security_context, games_on):
    child, client = family
    store_for(security_context, MATH[0])
    store_for(security_context, FRACTIONS)
    store_for(security_context, MATH[1])
    upload(security_context, child, FRACTIONS)
    security_context.clock.advance(60)
    seen_only(security_context, child, MATH[1])
    practice = client.get('/api/games/kid/practice').json()['items']
    assert [item['targetSkill']['id'] for item in practice] == [FRACTIONS, MATH[1]]
    run = picked(client)
    assert run['targetSkill']['id'] == practice[0]['targetSkill']['id']
    assert run['uploadId'] is None


def test_resumes_an_unfinished_practice_run_and_keeps_retry_idempotent(family, security_context, games_on):
    child, client = family
    upload(security_context, child)
    store(security_context, status='approved')
    existing = start(client, FRACTIONS).json()
    request_key = key()
    assert picked(client, request_key) == existing
    assert picked(client, request_key) == existing
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM game_runs').fetchone()[0] == 1


def test_a_game_finished_today_goes_to_the_back_of_the_line(family, security_context, games_on, clock):
    child, client = family
    for skill in MATH[:2]:
        store_for(security_context, skill)

    def play():
        run = picked(client)
        finish(client, run)
        return run['targetSkill']['id']
    assert [play(), play(), play()] == [MATH[0], MATH[1], MATH[0]]   # with nothing else left, the first one again
    half = picked(client)
    assert half['targetSkill']['id'] == MATH[0] and picked(client)['id'] == half['id']   # left half played, it is picked up again
    clock.advance(DAY)
    finish(client, half)
    # The child's own work comes first, then the grade, and only then the same game again.
    store_for(security_context, FRACTIONS)
    upload(security_context, child, FRACTIONS)
    assert [play(), play()] == [FRACTIONS, MATH[1]]


def test_without_uploads_uses_authored_grade_order_with_math_before_ela(family, security_context, games_on):
    child, client = family
    # Insert in a different order from the file. Alphabetical ids would put NF
    # before OA, and the most recent game belongs to another grade.
    store_for(security_context, ELA[0])
    store_for(security_context, FRACTIONS)
    store_for(security_context, MATH[0])
    store_for(security_context, '1.OA.A.1-1')
    assert client.get('/api/games/kid/practice').json()['items'] == []
    run = picked(client)
    assert run['targetSkill']['id'] == MATH[0]
    assert run['uploadId'] is None and run['status'] == 'in_progress'
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM homework_uploads').fetchone()[0] == 0
        assert conn.execute('SELECT COUNT(*) FROM learning_evidence').fetchone()[0] == 0


def test_a_high_schooler_gets_their_grades_usual_course_then_reading_band(parent_client, security_context, games_on):
    from backend.gap.catalog import seed_catalog
    seed_catalog(security_context.db)
    child = create_child(parent_client, grade='10').json()
    assert child['grade'] == '10'
    select_child(parent_client, child['id'])
    algebra = next(row['subskill_id'] for row in ROWS if row['grade'] == 'Algebra 1')
    geometry = next(row['subskill_id'] for row in ROWS if row['grade'] == 'Geometry')
    band = next(row['subskill_id'] for row in ROWS if row['grade'] == '9-10' and row['subject'] == 'Reading/ELA')
    for skill in (algebra, band):
        store_for(security_context, skill)
    # Algebra 1 is not a 10th grader's usual course, so their reading band comes first.
    assert picked(parent_client)['targetSkill']['id'] == band
    store_for(security_context, geometry)
    assert picked(parent_client)['targetSkill']['id'] == geometry   # math before reading, as for every grade


def test_file_order_wins_within_subject_even_if_reading_rows_appear_first(family, security_context, games_on, tmp_path, monkeypatch):
    _, client = family
    for skill in (MATH[0], MATH[1], ELA[0]):
        store_for(security_context, skill)
    by_id = {row['subskill_id']: row for row in ROWS}
    path = tmp_path / 'ordered-skill-map.json'
    path.write_text(json.dumps([by_id[ELA[0]], by_id[MATH[1]], by_id[MATH[0]]]))
    monkeypatch.setattr(service, 'DEFAULT_CATALOG', path)
    assert picked(client)['targetSkill']['id'] == MATH[1]


def test_skips_on_track_work_and_uses_existing_gap_status(family, security_context, games_on):
    child, client = family
    for skill in MATH[:2]:
        store_for(security_context, skill)
    add_upload(security_context, child, ['correct', 'correct'], skill=MATH[0])
    with security_context.db.transaction() as conn:
        assert skill_state(conn, child['id'], MATH[0])['status'] == 'on_track'
        # A stale persisted projection cannot override the current reducer.
        conn.execute("UPDATE skill_states SET status='needs_support',state_json=? WHERE kid_id=? AND subskill_id=?",
                     (json.dumps({'status': 'needs_support'}), child['id'], MATH[0]))
    assert picked(client)['targetSkill']['id'] == MATH[1]


def test_can_pick_reading_when_no_math_game_is_playable(family, security_context, games_on):
    _, client = family
    store_for(security_context, ELA[1])
    store_for(security_context, ELA[0])
    store(security_context, subskill=MATH[0], code=FROG + '\n// waiting math')
    assert picked(client)['targetSkill']['id'] == ELA[0]


def test_skips_unapproved_games_when_approval_required(family, security_context, games_on, monkeypatch):
    _, client = family
    waiting = store(security_context, subskill=MATH[0], code=FROG + '\n// waiting')
    approved = store_for(security_context, MATH[1])
    assert picked(client)['game']['id'] == approved
    monkeypatch.setenv('SIDEKICK_GAMES_REQUIRE_APPROVAL', 'false')
    assert picked(client)['game']['id'] == waiting


def test_respects_premade_switch_and_never_uses_retired_games(family, security_context, games_on, monkeypatch):
    _, client = family
    store_for(security_context, MATH[0])
    store(security_context, status='retired', subskill=MATH[1], code=FROG + '\n// retired')
    generated = store(security_context, status='approved', subskill=ELA[0], origin='model_generated', code=FROG + '\n// generated')
    monkeypatch.setenv('SIDEKICK_GAMES_PREMADE', 'false')
    assert picked(client)['game']['id'] == generated


@pytest.mark.parametrize('excluded', ['none', 'wrong-grade', 'unapproved', 'inactive', 'on-track'])
def test_returns_ready_false_when_nothing_qualifies(family, security_context, games_on, excluded):
    child, client = family
    if excluded == 'wrong-grade':
        store_for(security_context, '1.OA.A.1-1')
    elif excluded == 'unapproved':
        store(security_context, subskill=MATH[0])
    elif excluded in {'inactive', 'on-track'}:
        store_for(security_context, MATH[0])
        if excluded == 'inactive':
            with security_context.db.transaction() as conn:
                conn.execute('UPDATE catalog_subskills SET active=0 WHERE id=?', (MATH[0],))
        else:
            add_upload(security_context, child, ['correct', 'correct'], skill=MATH[0])
    assert picked(client) == {'ready': False}
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM game_runs').fetchone()[0] == 0
        assert conn.execute('SELECT COUNT(*) FROM game_start_requests').fetchone()[0] == 0


def test_grade_run_resumes_and_finishes_through_existing_status_and_parent_history(family, security_context, games_on):
    child, client = family
    store_for(security_context, MATH[0])
    store_for(security_context, MATH[1])
    first = picked(client)
    assert picked(client)['id'] == first['id']
    assert client.get(f"/api/games/kid/runs/{first['id']}").json() == first
    frame = client.get(f"/api/games/kid/runs/{first['id']}/frame")
    assert frame.status_code == 200
    for private in (child['id'], child['firstName'], 'parent@example.com', first['id']):
        assert private not in frame.text
    finish(client, first)
    security_context.clock.advance(DAY)
    second = picked(client)
    assert second['id'] != first['id'] and second['targetSkill']['id'] == MATH[0]
    finish(client, second)
    with security_context.db.transaction() as conn:
        assert skill_state(conn, child['id'], MATH[0])['status'] == 'on_track'
        assert conn.execute('SELECT COUNT(*) FROM learning_evidence').fetchone()[0] == 0
    assert picked(client)['targetSkill']['id'] == MATH[1]
    assert client.get(f"/api/games/parent/{child['id']}/history").status_code == 403
    picker(client); unlock(client)
    history = client.get(f"/api/games/parent/{child['id']}/history").json()['runs']
    assert len(history) == 3
    assert sum(item['status'] == 'completed' and item['solo'] == GOOD_RESULT['solo'] for item in history) == 2


def test_play_one_more_works_after_a_game_the_childs_grade_gave_them(family, security_context, games_on):
    child, client = family
    store_for(security_context, MATH[0])
    store_for(security_context, MATH[1])
    first = picked(client)   # no uploads and no puzzles yet
    assert start(client, MATH[0]).status_code == 404   # not finished: nothing to play again
    finish(client, first)
    again = start(client, MATH[0])
    assert again.status_code == 200 and again.json()['id'] != first['id'] and again.json()['targetSkill']['id'] == MATH[0]
    assert start(client, MATH[1]).status_code == 404   # a game they have never played is still not theirs to pick
    # Finished by one child is not finished by another.
    picker(client); unlock(client)
    sibling = create_child(client, name='Maya', grade='3', avatar='owl').json()
    picker(client); select_child(client, sibling['id'])
    assert start(client, MATH[0]).status_code == 404


def test_next_and_start_request_keys_cannot_bypass_upload_derived_pool(family, security_context, games_on):
    child, client = family
    store_for(security_context, MATH[0])
    request_key = key()
    run = picked(client, request_key)
    denied = mutate(client, 'POST', '/api/games/kid/start', json={'subskillId': MATH[0], 'idempotencyKey': request_key})
    assert denied.status_code == 404
    assert mutate(client, 'POST', '/api/games/kid/start', json={'subskillId': MATH[0], 'idempotencyKey': 'next:' + request_key}).status_code == 400
    assert next_game(client, subskillId=MATH[0]).status_code == 400
    assert next_game(client, kidId=child['id']).status_code == 400
    assert picked(client, request_key)['id'] == run['id']

    # The reverse direction must choose for /next rather than replaying a raw
    # /start reservation. The existing run becomes on track and is not eligible.
    upload(security_context, child, FRACTIONS)
    store_for(security_context, FRACTIONS)
    other_key = key()
    started = mutate(client, 'POST', '/api/games/kid/start', json={'subskillId': FRACTIONS, 'idempotencyKey': other_key}).json()
    # Clean work on two different days closes the gap: one clean page alone never does.
    for _ in range(2):
        security_context.clock.advance(DAY)
        add_upload(security_context, child, ['correct', 'correct'], skill=FRACTIONS)
    selected = picked(client, other_key)
    assert selected['id'] != started['id'] and selected['targetSkill']['id'] == MATH[0]


def test_sibling_uses_own_grade_work_run_and_idempotency_record(family, security_context, games_on):
    child, client = family
    upload(security_context, child, FRACTIONS)
    store_for(security_context, FRACTIONS)
    request_key = key()
    first = picked(client, request_key)
    picker(client); unlock(client)
    sibling = create_child(client, name='Maya', grade='1', avatar='owl').json()
    picker(client); select_child(client, sibling['id'])
    assert picked(client, request_key) == {'ready': False}
    assert client.get(f"/api/games/kid/runs/{first['id']}").status_code == 404
    assert client.get(f"/api/games/kid/runs/{first['id']}/frame").status_code == 404
    assert start(client, FRACTIONS).status_code == 404
    own_version = store_for(security_context, '1.OA.A.1-1')
    own = picked(client, request_key)
    assert own['id'] != first['id'] and own['game']['id'] == own_version
    picker(client); select_child(client, child['id'])
    assert picked(client, request_key)['id'] == first['id']


def test_requires_csrf_kid_session_and_enabled_games(family, security_context, games_on, client_factory, monkeypatch):
    _, client = family
    store_for(security_context, MATH[0])
    assert client_factory().post('/api/games/kid/next', json={'idempotencyKey': key()}).status_code in (401, 403)
    assert client.post('/api/games/kid/next', json={'idempotencyKey': key()}, headers={'Origin': 'http://testserver'}).status_code == 403
    assert mutate(client, 'POST', '/api/games/kid/next', json={}).status_code == 400
    monkeypatch.setenv('SIDEKICK_GAMES_ENABLED', 'false')
    assert next_game(client).status_code == 404
    monkeypatch.setenv('SIDEKICK_GAMES_ENABLED', 'true')
    picker(client); unlock(client)
    assert next_game(client).status_code == 403


@pytest.mark.parametrize('change', ['retired', 'approval', 'premade'])
def test_retry_never_offers_a_game_excluded_by_current_settings(family, security_context, games_on, monkeypatch, change):
    _, client = family
    version = store_for(security_context, MATH[0])
    request_key = key()
    picked(client, request_key)
    if change == 'premade':
        monkeypatch.setenv('SIDEKICK_GAMES_PREMADE', 'false')
    else:
        with security_context.db.transaction() as conn:
            conn.execute('UPDATE game_versions SET status=? WHERE id=?', ('retired' if change == 'retired' else 'verified', version))
    assert picked(client, request_key) == {'ready': False}


def test_the_button_is_offered_only_with_a_game_behind_it(family, security_context, games_on):
    _, client = family
    assert client.get('/api/games/kid/practice').json() == {'enabled': True, 'items': [], 'next': False}
    store_for(security_context, MATH[0])
    assert client.get('/api/games/kid/practice').json()['next'] is True
