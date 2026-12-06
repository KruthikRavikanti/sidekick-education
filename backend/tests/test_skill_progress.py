"""How a skill's status moves: the latest uploaded work wins, and play done well counts too."""
from backend.gap import service
from backend.gap.reducer import reduce_state, strong_play
from backend.gap.service import record_homework_evidence
from backend.tests.account_helpers import mutate, picker, select_child, unlock
from backend.tests.test_games import family, games_on, key, store, upload  # noqa: F401  (fixtures and helpers)

SKILL = '3.NF.A.1-2'
DAY = 86_400
T0 = 1_900_000_000


def work(seq, upload_id, correctness, at):
    return dict(seq=seq, source='homework', correctness=correctness, eligible=True, source_ref=f'p{seq}',
                fingerprint=f'f{seq}', group=upload_id, created_at=at)


def play(at):
    return dict(at=at)


def status(events, plays=()):
    return reduce_state(None, events, plays=plays)[0]


WRONG_PAGE = [work(1, 'u1', 'incorrect', T0), work(2, 'u1', 'correct', T0), work(3, 'u1', 'correct', T0)]
GOOD_RESULT = {'rounds': [{'id': 'a', 'phase': 'guided', 'attempts': 2, 'hints': 1, 'solved': True, 'firstTry': False, 'mistakes': []},
                          {'id': 'b', 'phase': 'solo', 'attempts': 1, 'hints': 0, 'solved': True, 'firstTry': True, 'mistakes': []}],
               'solo': {'solved': True, 'firstTry': True, 'attempts': 1, 'mistakes': []}, 'ms': 61000}


# ------------------------------------------------------------------ uploaded work: the latest wins

def test_right_answers_on_the_same_page_as_a_wrong_one_do_not_close_the_gap():
    state = status(WRONG_PAGE)
    assert state['status'] == 'needs_support' and state['basis'] == 'work' and state['closed_gap'] is False
    assert (state['incorrect_count'], state['correct_count']) == (1, 2)


def test_a_gap_closes_only_after_clean_pages_on_two_different_days():
    one_right = WRONG_PAGE + [work(4, 'u2', 'correct', T0 + DAY)]
    assert status(one_right)['status'] == 'needs_support'
    # One clean page with two right answers is one day of mastery, not repeated mastery.
    two_right = one_right + [work(5, 'u2', 'correct', T0 + DAY)]
    state = status(two_right)
    assert state['status'] == 'needs_support' and state['shown_days'] == 1
    # Another clean page the same day is still the same day.
    same_day = two_right + [work(6, 'u3', 'correct', T0 + DAY + 3600), work(7, 'u3', 'correct', T0 + DAY + 3600)]
    assert status(same_day)['status'] == 'needs_support' and status(same_day)['shown_days'] == 1
    # A second clean page on another day closes it.
    closed = two_right + [work(6, 'u3', 'correct', T0 + 2 * DAY), work(7, 'u3', 'correct', T0 + 2 * DAY)]
    state = status(closed)
    assert state['status'] == 'on_track' and state['basis'] == 'work' and state['closed_gap'] is True and state['shown_days'] == 2
    # One right answer in each of two later uploads is not the same as two in one.
    spread = WRONG_PAGE + [work(4, 'u2', 'correct', T0 + DAY), work(5, 'u3', 'correct', T0 + 2 * DAY)]
    assert status(spread)['status'] == 'needs_support' and status(spread)['shown_days'] == 0


def test_a_later_upload_with_a_wrong_answer_keeps_or_reopens_the_gap():
    mixed = WRONG_PAGE + [work(4, 'u2', 'correct', T0 + DAY), work(5, 'u2', 'correct', T0 + DAY), work(6, 'u2', 'incorrect', T0 + DAY)]
    assert status(mixed)['status'] == 'needs_support'
    closed = WRONG_PAGE + [work(4, 'u2', 'correct', T0 + DAY), work(5, 'u2', 'correct', T0 + DAY),
                           work(8, 'u4', 'correct', T0 + 1.5 * DAY), work(9, 'u4', 'correct', T0 + 1.5 * DAY)]
    assert status(closed)['status'] == 'on_track'
    reopened = closed + [work(6, 'u3', 'incorrect', T0 + 2 * DAY)]
    state = status(reopened)
    assert state['status'] == 'needs_support' and state['closed_gap'] is False


def test_with_no_gap_open_one_right_answer_is_on_track_and_the_same_question_counts_once():
    state = status([work(1, 'u1', 'correct', T0)])
    assert state['status'] == 'on_track' and state['basis'] == 'work' and state['closed_gap'] is False
    # The same two questions sent in again later are not new work, so they close nothing.
    again = WRONG_PAGE + [work(7, 'u2', 'correct', T0 + DAY) | {'fingerprint': 'f2'}, work(8, 'u2', 'correct', T0 + DAY) | {'fingerprint': 'f3'}]
    assert status(again)['status'] == 'needs_support'


def test_events_without_an_upload_stand_alone_so_old_callers_keep_their_meaning():
    events = [dict(seq=1, source='homework', correctness='incorrect', eligible=True, source_ref='p1'),
              dict(seq=2, source='homework', correctness='correct', eligible=True, source_ref='p2'),
              dict(seq=3, source='homework', correctness='correct', eligible=True, source_ref='p3')]
    assert status(events)['status'] == 'needs_support'


# ------------------------------------------------------------------ play done well

def test_what_counts_as_a_game_done_well_without_hints():
    assert strong_play(GOOD_RESULT) is True  # a hint in a guided round is the game coaching, and is fine
    assert strong_play({**GOOD_RESULT, 'solo': {**GOOD_RESULT['solo'], 'firstTry': False}}) is False
    assert strong_play({**GOOD_RESULT, 'solo': {**GOOD_RESULT['solo'], 'solved': False}}) is False
    assert strong_play({**GOOD_RESULT, 'solo': None}) is False
    hinted = {**GOOD_RESULT, 'rounds': [GOOD_RESULT['rounds'][0], {**GOOD_RESULT['rounds'][1], 'hints': 1}]}
    assert strong_play(hinted) is False
    assert strong_play(None) is False and strong_play({}) is False and strong_play('x') is False


def test_one_game_done_well_never_closes_a_gap():
    # The case that started this: wrong answers, then one game done perfectly. Still needs support.
    state = status(WRONG_PAGE, [play(T0 + 3600)])
    assert state['status'] == 'needs_support' and state['shown_days'] == 1 and state['closed_gap'] is False
    # Nor does a game played well many times in one sitting.
    assert status(WRONG_PAGE, [play(T0 + 3600 + minute * 60) for minute in range(5)])['status'] == 'needs_support'


def test_a_game_one_day_and_a_clean_page_another_day_close_a_gap():
    events = WRONG_PAGE + [work(4, 'u2', 'correct', T0 + 2 * DAY), work(5, 'u2', 'correct', T0 + 2 * DAY)]
    state = status(events, [play(T0 + DAY)])
    assert state['status'] == 'on_track' and state['basis'] == 'mixed' and state['closed_gap'] is True and state['shown_days'] == 2
    # The page and the game on the same day are one day.
    same_day = WRONG_PAGE + [work(4, 'u2', 'correct', T0 + DAY + 60), work(5, 'u2', 'correct', T0 + DAY + 60)]
    assert status(same_day, [play(T0 + DAY)])['status'] == 'needs_support'


def test_two_games_done_well_on_different_days_close_a_gap():
    assert status(WRONG_PAGE, [play(T0 + DAY)])['status'] == 'needs_support'
    assert status(WRONG_PAGE, [play(T0 + DAY), play(T0 + DAY + 3600)])['status'] == 'needs_support'  # same day
    state = status(WRONG_PAGE, [play(T0 + DAY), play(T0 + 2 * DAY)])
    assert state['status'] == 'on_track' and state['basis'] == 'play' and state['closed_gap'] is True and state['strong_plays'] == 2


def test_play_from_before_the_latest_wrong_work_does_not_count_and_new_wrong_work_reopens():
    # One good game, then a wrong answer at school, then one more good game: only the last one counts.
    state = status([work(1, 'u1', 'incorrect', T0 + 2 * DAY)], [play(T0 + DAY), play(T0 + 3 * DAY)])
    assert state['status'] == 'needs_support' and state['strong_plays'] == 1
    # A gap closed by play opens again when newer uploaded work shows it wrong.
    events = WRONG_PAGE + [work(4, 'u2', 'incorrect', T0 + 5 * DAY)]
    state = status(events, [play(T0 + DAY), play(T0 + 2 * DAY)])
    assert state['status'] == 'needs_support' and state['basis'] == 'work' and state['strong_plays'] == 0


def test_play_alone_can_show_a_skill_on_track_and_never_marks_needs_support():
    seen = [dict(seq=1, source='homework', correctness='ungraded', eligible=False, source_ref='p1', group='u1', created_at=T0)]
    assert status(seen)['status'] == 'unassessed' and status(seen)['basis'] is None
    state = status(seen, [play(T0 + DAY), play(T0 + 2 * DAY)])
    assert state['status'] == 'on_track' and state['basis'] == 'play' and state['closed_gap'] is False
    # Right work that follows confirms it from work. Play is never a reason for needs_support.
    confirmed = status(seen + [work(2, 'u2', 'correct', T0 + 3 * DAY)], [play(T0 + DAY), play(T0 + 2 * DAY)])
    assert confirmed['status'] == 'on_track' and confirmed['basis'] == 'work'
    assert status([], [])['status'] == 'unassessed'


# ------------------------------------------------------------------ through the app

def add_upload(security, child, marks, skill=SKILL):
    """A later page of work on the skill, one question per mark."""
    upload_id, now = key(), security.clock.now()
    with security.db.transaction() as conn:
        conn.execute("INSERT INTO homework_uploads(id,kid_id,content_hash,file_ref,mime,pages_json,source,state,stage,created_at,updated_at) VALUES(?,?,?,'opaque','image/png','[]','fixture','completed','completed',?,?)",
                     (upload_id, child['id'], key(), now, now))
        problems = [key() for _ in marks]
        for order, problem_id in enumerate(problems):
            conn.execute("INSERT INTO homework_problems(id,upload_id,kid_id,page_number,problem_order,printed_id,extraction_json,context_json,fingerprint,teacher_conflict,created_at) VALUES(?,?,?,1,?,?,'{}','[]',?,0,?)",
                         (problem_id, upload_id, child['id'], order, str(order + 1), key(), now))
    for problem_id, mark in zip(problems, marks):
        record_homework_evidence(security, child['id'], problem_id, skill, mark, True, .99, question=f'Question {problem_id}', fingerprint=key())
    return upload_id


def play_well(client, upload_id, result=GOOD_RESULT):
    run = mutate(client, 'POST', '/api/games/kid/start', json={'uploadId': upload_id, 'idempotencyKey': key()}).json()
    done = mutate(client, 'POST', f"/api/games/kid/runs/{run['id']}/finish", json={'token': run['messageToken'], 'result': result})
    assert done.status_code == 200 and done.json()['status'] == 'completed'


def skill(client, child):
    """The skill as the parent's portal gets it, then back to the child."""
    picker(client); unlock(client)
    found = next(item for item in client.get(f"/api/parent/dashboard/{child['id']}").json()['skills'] if item['id'] == SKILL)
    picker(client); select_child(client, child['id'])
    return found


def stored(security, child):
    with security.db.transaction() as conn:
        row = conn.execute('SELECT status FROM skill_states WHERE kid_id=? AND subskill_id=?', (child['id'], SKILL)).fetchone()
    return row['status'] if row else None


def test_later_uploaded_work_closes_and_reopens_a_gap_in_the_parent_portal(family, security_context):
    child, client = family
    upload(security_context, child)  # one wrong answer
    first = skill(client, child)
    assert first['status'] == 'needs_support' and first['basis'] == 'work' and first['closedGap'] is False

    security_context.clock.advance(DAY)
    add_upload(security_context, child, ['correct'])
    assert skill(client, child)['status'] == 'needs_support'
    security_context.clock.advance(DAY)
    add_upload(security_context, child, ['correct', 'correct'])
    halfway = skill(client, child)
    assert halfway['status'] == 'needs_support' and halfway['shownDays'] == 1 and halfway['shownDaysNeeded'] == 2
    security_context.clock.advance(DAY)
    add_upload(security_context, child, ['correct', 'correct'])
    closed = skill(client, child)
    assert closed['status'] == 'on_track' and closed['basis'] == 'work' and closed['closedGap'] is True and closed['shownDays'] == 2
    assert stored(security_context, child) == 'on_track'

    security_context.clock.advance(DAY)
    add_upload(security_context, child, ['correct', 'incorrect'])
    again = skill(client, child)
    assert again['status'] == 'needs_support' and again['closedGap'] is False
    assert stored(security_context, child) == 'needs_support'


def test_games_done_well_on_two_days_move_the_skill_and_a_weak_game_does_not(family, security_context, games_on):
    child, client = family
    upload_id = upload(security_context, child)
    store(security_context, status='approved')

    # A game that needed a second try on the last round is practice and changes nothing.
    security_context.clock.advance(3600)
    play_well(client, upload_id, {**GOOD_RESULT, 'solo': {**GOOD_RESULT['solo'], 'firstTry': False, 'attempts': 2}})
    assert stored(security_context, child) == 'needs_support' and skill(client, child)['strongPlays'] == 0

    # Done well twice on the same day is still one day.
    play_well(client, upload_id)
    play_well(client, upload_id)
    once = skill(client, child)
    assert once['status'] == 'needs_support' and once['strongPlays'] == 1

    security_context.clock.advance(DAY)
    play_well(client, upload_id)
    moved = skill(client, child)
    assert moved['status'] == 'on_track' and moved['basis'] == 'play' and moved['closedGap'] is True and moved['strongPlays'] == 2
    assert stored(security_context, child) == 'on_track'
    # Play adds no evidence of its own. The uploaded answer is still there, still marked as it was.
    assert [item['correctness'] for item in moved['evidence']] == ['incorrect']
    with security_context.db.transaction() as conn:
        assert conn.execute("SELECT COUNT(*) FROM learning_evidence WHERE source!='homework'").fetchone()[0] == 0

    # Newer uploaded work that shows it wrong wins over the earlier play.
    security_context.clock.advance(DAY)
    add_upload(security_context, child, ['incorrect'])
    back = skill(client, child)
    assert back['status'] == 'needs_support' and back['basis'] == 'work' and back['strongPlays'] == 0


def test_state_helper_matches_the_dashboard(family, security_context, games_on):
    child, _ = family
    upload(security_context, child)
    with security_context.db.transaction() as conn:
        assert service._homework_state(conn, child['id'], SKILL)['status'] == 'needs_support'
        assert service._strong_plays(conn, child['id']) == {}
