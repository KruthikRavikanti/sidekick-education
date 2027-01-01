"""The earlier skill first: when a skill needs support, the skill it builds on is checked and practiced before it."""
from backend.gap import foundation
from backend.gap.catalog import get_roots
from backend.gap.config import CONFIG
from backend.gap.reducer import reduce_state
from backend.tests.account_helpers import create_child, mutate, picker, select_child, unlock
from backend.tests.test_games import family, games_on, key, upload  # noqa: F401  (fixtures and helpers)
from backend.tests.test_games_practice import finish, practice, start, store_for
from backend.tests.test_skill_progress import DAY, GOOD_RESULT, T0, play, work

# Sharing builds on equal groups, which builds on adding rows, which builds on adding three numbers.
SHARING, GROUPS, ROWS = '3.OA.A.2-1', '3.OA.A.1-1', '2.OA.C.3-1'
WEAK_RESULT = {**GOOD_RESULT, 'solo': {**GOOD_RESULT['solo'], 'firstTry': False, 'attempts': 2}}


def needs_support(security, child, skill=SHARING):
    """Two pages running with a miss on the skill. Returns the newest upload."""
    for _ in range(2):
        security.clock.advance(30)
        upload_id = upload(security, child, skill)
    return upload_id


def listed(client):
    return [item['targetSkill']['id'] for item in practice(client)['items']]


def next_skill(client):
    """What "Play my next game" opens. Asking starts it."""
    return mutate(client, 'POST', '/api/games/kid/next', json={'idempotencyKey': key()}).json()


def card(client, upload_id):
    return client.get(f'/api/games/kid/suggestion?uploadId={upload_id}').json()


def play_it(client, skill, result=GOOD_RESULT):
    response = start(client, skill)
    assert response.status_code == 200
    finish(client, response.json(), result)


def dashboard(client, child):
    """{skill id: the skill as the parent's portal gets it}, then back to the child."""
    picker(client); unlock(client)
    found = {item['id']: item for item in client.get(f"/api/parent/dashboard/{child['id']}").json()['skills']}
    picker(client); select_child(client, child['id'])
    return found


def third_step(security):
    with security.db.transaction() as conn:
        return get_roots(conn, ROWS, usable_only=True)[0]['target_id']


# ------------------------------------------------------------------ the rule itself

def test_a_failed_check_marks_a_gap_and_it_closes_like_any_other():
    weak = reduce_state(None, [], checks=[play(T0)])[0]
    assert (weak['status'], weak['basis'], weak['closed_gap']) == ('needs_support', 'play', False)
    one = reduce_state(None, [], checks=[play(T0)], plays=[play(T0 + DAY)])[0]
    assert one['status'] == 'needs_support' and one['shown_days'] == 1
    two = reduce_state(None, [], checks=[play(T0)], plays=[play(T0 + DAY), play(T0 + 2 * DAY)])[0]
    assert two['status'] == 'on_track' and two['closed_gap'] is True
    # Right schoolwork on it counts toward closing it too.
    assert reduce_state(None, [work(1, 'a', 'correct', T0 + DAY), work(2, 'a', 'correct', T0 + DAY)], checks=[play(T0)], plays=[play(T0 + 2 * DAY)])[0]['status'] == 'on_track'
    # A game done well before the check no longer counts.
    assert reduce_state(None, [], checks=[play(T0 + DAY)], plays=[play(T0), play(T0 + 2 * DAY)])[0]['status'] == 'needs_support'


# ------------------------------------------------------------------ done well: straight to the skill itself

def test_an_earlier_skill_is_offered_first_and_done_well_goes_straight_to_the_original(family, security_context, games_on):
    child, client = family
    for skill in (SHARING, GROUPS, ROWS):
        store_for(security_context, skill)
    upload_id = needs_support(security_context, child)
    # Everywhere a game is offered, it is the earlier skill's.
    assert listed(client) == [GROUPS]
    shown = card(client, upload_id)
    assert shown['state'] == 'ready' and shown['targetSkill']['id'] == GROUPS and shown['forHomework'] is False
    # The child is told the game and what it practices. Nothing says it is a check.
    assert set(practice(client)['items'][0]) == {'targetSkill', 'game'} and 'check' not in str(practice(client)).lower() and 'support' not in str(shown).lower()

    # Left half played, it is offered again and picked up where it was.
    run = mutate(client, 'POST', '/api/games/kid/start', json={'uploadId': upload_id, 'idempotencyKey': key()}).json()
    assert run['targetSkill']['id'] == GROUPS
    assert card(client, upload_id)['runId'] == run['id'] and listed(client) == [GROUPS] and next_skill(client)['id'] == run['id']

    finish(client, run)
    assert listed(client) == [SHARING] and card(client, upload_id)['targetSkill']['id'] == SHARING
    # The parent is told about the page's own game, and it has not been played yet.
    picker(client); unlock(client)
    made = client.get(f"/api/lessons/parent/{child['id']}/made/{upload_id}").json()
    assert made['game']['state'] == 'ready' and made['game']['played'] is False
    picker(client); select_child(client, child['id'])
    assert next_skill(client)['targetSkill']['id'] == SHARING
    # One game done well says it is fine. It marks nothing and is not on the parent's map as a gap.
    found = dashboard(client, child)
    assert found[GROUPS]['status'] == 'unassessed' and found[SHARING]['workingOnFirst'] is None
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM root_checks').fetchone()[0] == 0


# ------------------------------------------------------------------ not done well: the earlier skill, then back up

def test_a_weak_earlier_skill_comes_first_until_it_is_on_track_then_the_original_comes_back(family, security_context, games_on):
    child, client = family
    for skill in (SHARING, GROUPS, ROWS):
        store_for(security_context, skill)
    upload_id = needs_support(security_context, child)
    assert dashboard(client, child)[SHARING]['workingOnFirst']['id'] == GROUPS

    play_it(client, GROUPS, WEAK_RESULT)
    found = dashboard(client, child)
    assert found[GROUPS]['status'] == 'needs_support' and found[GROUPS]['basis'] == 'play' and found[GROUPS]['checkedFor']['id'] == SHARING
    # What that one builds on is checked the same way, right away. Both cards name what is being worked on now.
    assert listed(client) == [ROWS] and found[SHARING]['workingOnFirst']['id'] == found[GROUPS]['workingOnFirst']['id'] == ROWS
    play_it(client, ROWS)

    # That one is fine, so it is back up to equal groups: today it was played already, so other games come first, and never sharing.
    assert listed(client) == [GROUPS]
    found = dashboard(client, child)
    assert found[GROUPS]['workingOnFirst'] is None and found[SHARING]['workingOnFirst']['id'] == GROUPS
    # The card about today's page still gets to its own game: the earlier one is finished for the day.
    assert card(client, upload_id)['targetSkill']['id'] == SHARING
    # Sharing is in this child's grade too, and waits there as well. With nothing else to play, equal groups comes round again.
    assert next_skill(client)['targetSkill']['id'] == GROUPS

    for day in (1, 2):
        security_context.clock.advance(DAY)
        assert listed(client) == [GROUPS] and next_skill(client)['targetSkill']['id'] == GROUPS
        play_it(client, GROUPS)
    found = dashboard(client, child)
    assert found[GROUPS]['status'] == 'on_track' and found[GROUPS]['closedGap'] is True
    assert found[SHARING]['status'] == 'needs_support' and found[SHARING]['workingOnFirst'] is None
    assert listed(client) == [SHARING] and next_skill(client)['targetSkill']['id'] == SHARING


def test_at_most_two_steps_back(family, security_context, games_on):
    child, client = family
    third = third_step(security_context)
    for skill in (SHARING, GROUPS, ROWS, third):
        store_for(security_context, skill)
    assert CONFIG.levels_back == 2
    needs_support(security_context, child)
    play_it(client, GROUPS, WEAK_RESULT)
    play_it(client, ROWS, WEAK_RESULT)
    found = dashboard(client, child)
    assert found[ROWS]['status'] == 'needs_support' and found[ROWS]['checkedFor']['id'] == GROUPS and found[ROWS]['workingOnFirst'] is None
    assert listed(client) == [ROWS] and third not in found
    # A third step is never opened, not even by asking for it.
    assert start(client, third).status_code == 404
    with security_context.db.transaction() as conn:
        assert foundation.marked(conn, child['id']) == {ROWS: 2, GROUPS: 1}
    # The limit still holds once the work it started from is on track.
    with security_context.db.transaction() as conn:
        conn.execute("DELETE FROM learning_evidence WHERE kid_id=?", (child['id'],))
        conn.execute("DELETE FROM homework_uploads WHERE kid_id=?", (child['id'],))
    assert listed(client) == [ROWS] and start(client, third).status_code == 404


def test_a_link_the_map_is_not_sure_of_is_never_followed(family, security_context, games_on):
    child, client = family
    area, length = '3.MD.C.5-1', '2.MD.A.1-1'
    for skill in (area, length):
        store_for(security_context, skill)
    with security_context.db.transaction() as conn:
        link = next(edge for edge in get_roots(conn, area) if edge['target_id'] == length)
        assert link['confidence'] == 'low' and get_roots(conn, area, usable_only=True) == []
    upload_id = needs_support(security_context, child, area)
    assert listed(client) == [area] and card(client, upload_id)['targetSkill']['id'] == area
    assert dashboard(client, child)[area]['workingOnFirst'] is None and start(client, length).status_code == 404


# ------------------------------------------------------------------ what it leaves alone

def test_nothing_is_checked_for_a_slip_or_when_there_is_no_game_for_it(family, security_context, games_on):
    child, client = family
    store_for(security_context, SHARING)
    store_for(security_context, GROUPS)
    upload(security_context, child, SHARING)   # one miss: could be a slip
    assert listed(client) == [SHARING] and dashboard(client, child)[SHARING]['workingOnFirst'] is None
    assert start(client, GROUPS).status_code == 404   # nothing it builds on is opened by a slip either
    upload(security_context, child, SHARING)
    assert listed(client) == [GROUPS]
    with security_context.db.transaction() as conn:
        conn.execute("UPDATE game_versions SET status='retired' WHERE subskill_id=?", (GROUPS,))
    assert listed(client) == [SHARING] and dashboard(client, child)[SHARING]['workingOnFirst'] is None


def test_a_weak_game_that_was_no_check_marks_nothing(family, security_context, games_on):
    child, client = family
    store_for(security_context, SHARING)
    store_for(security_context, GROUPS)
    upload(security_context, child, SHARING)
    play_it(client, SHARING, WEAK_RESULT)
    found = dashboard(client, child)
    assert found[SHARING]['status'] == 'check_again'
    # Already practicing the earlier skill: a weak game on it is practice, and does not start its count again.
    upload(security_context, child, SHARING)
    play_it(client, GROUPS, WEAK_RESULT)
    security_context.clock.advance(DAY)
    play_it(client, GROUPS)
    play_it(client, GROUPS, WEAK_RESULT)
    found = dashboard(client, child)
    assert found[GROUPS]['status'] == 'needs_support' and found[GROUPS]['shownDays'] == 1
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM root_checks').fetchone()[0] == 1


def test_other_children_and_unrelated_skills_stay_apart(family, security_context, games_on):
    child, client = family
    for skill in (SHARING, GROUPS, '3.NBT.A.1-1'):
        store_for(security_context, skill)
    needs_support(security_context, child)
    assert start(client, '3.NBT.A.1-1').status_code == 404
    picker(client); unlock(client)
    sibling = create_child(client, 'Sib', grade='3').json()
    picker(client); select_child(client, sibling['id'])
    assert listed(client) == [] and start(client, GROUPS).status_code == 404


def test_deleting_the_child_deletes_the_checks(family, security_context, games_on):
    child, client = family
    for skill in (SHARING, GROUPS):
        store_for(security_context, skill)
    needs_support(security_context, child)
    play_it(client, GROUPS, WEAK_RESULT)
    picker(client)
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM root_checks').fetchone()[0] == 1
        conn.execute('DELETE FROM kid_profiles WHERE id=?', (child['id'],))
        assert conn.execute('SELECT COUNT(*) FROM root_checks').fetchone()[0] == 0
