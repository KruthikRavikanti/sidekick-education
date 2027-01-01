"""Keep practicing: a child can go straight to a game from earlier uploads, with no new upload."""
import json

from backend.tests.account_helpers import create_child, mutate, picker, select_child, unlock
from backend.tests.test_games import FROG, family, games_on, key, store, upload  # noqa: F401  (fixtures and helpers)
from backend.tests.test_skill_progress import DAY, GOOD_RESULT, add_upload

FRACTIONS = '3.NF.A.1-2'
OTHERS = ['3.OA.A.1-1', '3.NBT.A.1-1', '3.MD.C.5-1']   # none of them builds on another


def store_for(security, skill):
    """An approved game for another skill. Stored games are told apart by their source, so each needs its own."""
    return store(security, status='approved', subskill=skill, code=FROG + f'\n// {skill}')


def practice(client):
    response = client.get('/api/games/kid/practice')
    assert response.status_code == 200
    return response.json()


def start(client, skill):
    return mutate(client, 'POST', '/api/games/kid/start', json={'subskillId': skill, 'idempotencyKey': key()})


def finish(client, run, result=GOOD_RESULT):
    done = mutate(client, 'POST', f"/api/games/kid/runs/{run['id']}/finish", json={'token': run['messageToken'], 'result': result})
    assert done.status_code == 200 and done.json()['status'] == 'completed'


def seen_only(security, child, skill):
    """An upload that reliably points at a skill but could not be graded: seen, not enough to say."""
    upload_id, problem_id, now = key(), key(), security.clock.now()
    with security.db.transaction() as conn:
        conn.execute("INSERT INTO homework_uploads(id,kid_id,content_hash,file_ref,mime,pages_json,source,state,stage,created_at,updated_at) VALUES(?,?,?,'opaque','image/png','[]','fixture','completed','completed',?,?)",
                     (upload_id, child['id'], key(), now, now))
        conn.execute("INSERT INTO homework_problems(id,upload_id,kid_id,page_number,problem_order,printed_id,extraction_json,context_json,fingerprint,teacher_conflict,mapping_json,created_at) VALUES(?,?,?,1,0,'1',?,'[]',?,0,?,?)",
                     (problem_id, upload_id, child['id'], json.dumps({'question': {'text': 'Explain how you know.'}}), key(), json.dumps({'subskill_id': skill, 'confidence': .95}), now))
    return upload_id


def test_the_list_is_empty_until_work_is_uploaded_and_a_person_has_approved_a_game(family, security_context, games_on):
    child, client = family
    assert practice(client) == {'enabled': True, 'items': [], 'next': False}
    upload(security_context, child)
    version_id = store(security_context)  # written and checked, but not approved by a person
    assert practice(client)['items'] == []
    assert start(client, FRACTIONS).status_code == 409
    with security_context.db.transaction() as conn:
        conn.execute("UPDATE game_versions SET status='approved' WHERE id=?", (version_id,))
    items = practice(client)['items']
    assert [item['game']['title'] for item in items] == ["Froggy's Bridge"] and items[0]['targetSkill']['id'] == FRACTIONS
    # The child is told the game. Nothing about a status goes to their screen.
    assert set(items[0]) == {'targetSkill', 'game'} and 'needs' not in json.dumps(items).lower() and 'status' not in json.dumps(items).lower()


def test_a_game_starts_straight_from_the_list_and_counts_like_any_other(family, security_context, games_on):
    child, client = family
    upload(security_context, child)
    store(security_context, status='approved')
    response = start(client, FRACTIONS)
    assert response.status_code == 200
    run = response.json()
    assert run['uploadId'] is None and run['status'] == 'in_progress' and run['targetSkill']['id'] == FRACTIONS
    assert client.get(f"/api/games/kid/runs/{run['id']}/frame").status_code == 200
    finish(client, run)
    # Play again: a new run of the same game, dealt afresh.
    again = start(client, FRACTIONS).json()
    assert again['id'] != run['id'] and again['game']['id'] == run['game']['id']
    # Left half played, it is picked up again instead of starting a third.
    assert start(client, FRACTIONS).json()['id'] == again['id']
    with security_context.db.transaction() as conn:
        seeds = [row[0] for row in conn.execute('SELECT seed FROM game_runs WHERE kid_id=?', (child['id'],))]
        assert len(seeds) == 2 and conn.execute('SELECT COUNT(*) FROM game_runs WHERE upload_id IS NULL').fetchone()[0] == 2
    picker(client); unlock(client)
    history = client.get(f"/api/games/parent/{child['id']}/history").json()['runs']
    assert len(history) == 2 and {item['status'] for item in history} == {'completed', 'in_progress'}


def test_a_start_names_an_upload_or_a_skill_from_the_childs_own_work(family, security_context, games_on):
    child, client = family
    upload_id = upload(security_context, child)
    store(security_context, status='approved')
    store_for(security_context, OTHERS[0])  # a game exists, but this child's work never pointed at the skill
    with security_context.db.transaction() as conn:
        assert conn.execute("SELECT COUNT(*) FROM game_versions WHERE subskill_id=? AND status='approved'", (OTHERS[0],)).fetchone()[0] == 1
    assert start(client, OTHERS[0]).status_code == 404
    assert start(client, 'not-a-skill').status_code == 404
    assert mutate(client, 'POST', '/api/games/kid/start', json={'idempotencyKey': key()}).status_code == 400
    assert mutate(client, 'POST', '/api/games/kid/start', json={'uploadId': upload_id, 'subskillId': FRACTIONS, 'idempotencyKey': key()}).status_code == 400
    assert mutate(client, 'POST', '/api/games/kid/start', json={'uploadId': upload_id, 'idempotencyKey': key()}).status_code == 200
    # Parent mode is not a child's session, and a request from elsewhere is refused.
    assert client.post('/api/games/kid/start', json={'subskillId': FRACTIONS, 'idempotencyKey': key()}, headers={'Origin': 'http://testserver'}).status_code == 403
    picker(client); unlock(client)
    assert client.get('/api/games/kid/practice').status_code == 403
    assert start(client, FRACTIONS).status_code == 403


def test_a_sibling_gets_their_own_list(family, security_context, games_on):
    child, client = family
    upload(security_context, child)
    store(security_context, status='approved')
    picker(client); unlock(client)
    sibling = create_child(client, name='Maya', grade='1', avatar='owl').json()
    picker(client); select_child(client, sibling['id'])
    assert practice(client)['items'] == []
    assert start(client, FRACTIONS).status_code == 404
    picker(client); select_child(client, child['id'])
    assert len(practice(client)['items']) == 1


def test_needs_support_comes_first_then_least_practiced_then_newest_and_only_three_show(family, security_context, games_on):
    child, client = family
    for skill in [FRACTIONS, *OTHERS]:
        store_for(security_context, skill)
    seen_only(security_context, child, OTHERS[2])           # oldest: seen, could not be graded
    for skill in (FRACTIONS, OTHERS[0], OTHERS[1]):          # need support, the last one newest
        for _ in range(2):
            security_context.clock.advance(30)
            upload(security_context, child, skill)
    order = [item['targetSkill']['id'] for item in practice(client)['items']]
    assert order == [OTHERS[1], OTHERS[0], FRACTIONS]        # newest first; the seen-only skill waits for a place

    # A skill played well today drops behind the ones not practiced yet.
    security_context.clock.advance(60)
    finish(client, start(client, OTHERS[1]).json())
    order = [item['targetSkill']['id'] for item in practice(client)['items']]
    assert order == [OTHERS[0], FRACTIONS, OTHERS[1]]

    # Played well again on another day, it is on track and leaves the list, which makes room for the next one.
    security_context.clock.advance(DAY)
    finish(client, start(client, OTHERS[1]).json())
    order = [item['targetSkill']['id'] for item in practice(client)['items']]
    assert order == [OTHERS[0], FRACTIONS, OTHERS[2]]
    # It can still be played. It is just no longer suggested.
    assert start(client, OTHERS[1]).status_code == 200


def test_a_gap_closed_by_newer_work_leaves_the_list_and_switching_games_off_empties_it(family, security_context, games_on, monkeypatch):
    child, client = family
    upload(security_context, child)
    upload(security_context, child)
    store(security_context, status='approved')
    assert len(practice(client)['items']) == 1
    security_context.clock.advance(DAY)
    add_upload(security_context, child, ['correct', 'correct'])
    # One clean page is a start, not mastery: the skill stays on the list until a second day shows it.
    assert len(practice(client)['items']) == 1
    security_context.clock.advance(DAY)
    add_upload(security_context, child, ['correct', 'correct'])
    assert practice(client)['items'] == []
    security_context.clock.advance(DAY)
    add_upload(security_context, child, ['incorrect'])
    assert len(practice(client)['items']) == 1
    monkeypatch.setenv('SIDEKICK_GAMES_ENABLED', 'false')
    assert practice(client) == {'enabled': False, 'items': [], 'next': False}
    assert start(client, FRACTIONS).status_code == 404


def test_a_game_left_half_played_stays_on_the_list_until_it_is_finished(family, security_context, games_on):
    child, client = family
    upload(security_context, child)
    store(security_context, status='approved')
    run = start(client, FRACTIONS).json()
    # Newer work puts the skill on track while the game is still open.
    for _ in range(2):
        security_context.clock.advance(DAY)
        add_upload(security_context, child, ['correct', 'correct'], skill=FRACTIONS)
    assert [item['game']['id'] for item in practice(client)['items']] == [run['game']['id']]
    assert start(client, FRACTIONS).json()['id'] == run['id']
    finish(client, run)
    assert practice(client)['items'] == []


def test_a_half_played_game_is_not_kept_for_good(family, security_context, games_on):
    child, client = family
    upload(security_context, child)
    store(security_context, status='approved')
    start(client, FRACTIONS)
    for _ in range(4):
        security_context.clock.advance(DAY)
        add_upload(security_context, child, ['correct', 'correct'], skill=FRACTIONS)
    assert practice(client)['items'] == []
