"""How a skill's status moves: a pattern marks a gap, a slip does not, and play done well counts too."""
import json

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


WRONG_PAGE = [work(1, 'u1', 'incorrect', T0), work(2, 'u1', 'incorrect', T0), work(3, 'u1', 'correct', T0)]
GOOD_RESULT = {'rounds': [{'id': 'a', 'phase': 'guided', 'attempts': 2, 'hints': 1, 'solved': True, 'firstTry': False, 'mistakes': []},
                          {'id': 'b', 'phase': 'solo', 'attempts': 1, 'hints': 0, 'solved': True, 'firstTry': True, 'mistakes': []}],
               'solo': {'solved': True, 'firstTry': True, 'attempts': 1, 'mistakes': []}, 'ms': 61000}


def page(upload_id, day, right=0, wrong=0, new=0, source='homework'):
    """One page, or one practice set, with this many answers of each kind. Every question is a new one."""
    marks = ['correct'] * right + ['incorrect'] * wrong + ['not_learned'] * new
    return [work(0, upload_id, mark, T0 + day * DAY) | dict(source=source, fingerprint=f'{upload_id}-{index}') for index, mark in enumerate(marks)]


def after(*pages, plays=()):
    events = [event | dict(seq=index) for index, event in enumerate([event for one in pages for event in one], 1)]
    return status(events, plays)


# ------------------------------------------------------------------ what marks a skill

def test_one_slip_is_check_again_and_never_needs_support():
    state = after(page('a', 0, right=3, wrong=1))
    assert state['status'] == 'check_again' and state['basis'] == 'work' and (state['incorrect_count'], state['correct_count']) == (1, 3)
    # A question on its own is the same: one miss is not a pattern.
    assert after(page('a', 0, wrong=1))['status'] == 'check_again'
    # The next right work clears it, and it was never a gap.
    cleared = after(page('a', 0, right=3, wrong=1), page('b', 1, right=1))
    assert cleared['status'] == 'on_track' and cleared['closed_gap'] is False
    # So does one game done well.
    assert after(page('a', 0, wrong=1), plays=[play(T0 + DAY)])['status'] == 'on_track'


def test_two_misses_together_or_two_pages_running_need_support():
    assert after(page('a', 0, right=2, wrong=2))['status'] == 'needs_support'
    assert after(page('a', 0, right=3, wrong=1), page('b', 1, right=3, wrong=1))['status'] == 'needs_support'
    # A clean page in between breaks the run.
    assert after(page('a', 0, right=3, wrong=1), page('b', 1, right=3), page('c', 2, right=3, wrong=1))['status'] == 'check_again'


def test_a_few_slips_on_a_long_page_are_right_work():
    assert after(page('a', 0, right=9, wrong=1))['status'] == 'on_track'
    assert after(page('a', 0, right=18, wrong=2))['status'] == 'on_track'
    assert after(page('a', 0, right=8, wrong=2))['status'] == 'needs_support'


def test_one_right_answer_alone_is_not_on_track():
    assert after(page('a', 0, right=1))['status'] == 'unassessed' and after(page('a', 0, right=1))['basis'] is None
    assert after(page('a', 0, right=2))['status'] == 'on_track'
    assert after(page('a', 0, right=1), page('b', 1, right=1))['status'] == 'on_track'
    # After a miss with nothing right beside it, one right answer is not enough either.
    assert after(page('a', 0, wrong=1), page('b', 1, right=1))['status'] == 'check_again'
    assert after(page('a', 0, wrong=1), page('b', 1, right=1), page('c', 2, right=1))['status'] == 'on_track'


def test_saying_i_have_not_learned_this_is_its_own_state_and_never_a_wrong_answer():
    state = after(page('a', 0, right=2, new=8, source='practice_test'))
    assert state['status'] == 'new_to_them' and state['incorrect_count'] == 0
    assert after(page('a', 0, new=10, source='practice_test'))['status'] == 'new_to_them'
    # Mostly right with one skipped is still right work.
    assert after(page('a', 0, right=3, new=1, source='practice_test'))['status'] == 'on_track'
    # Learning it moves the skill like any other right work.
    assert after(page('a', 0, new=4, source='practice_test'), page('b', 1, right=3, source='practice_test'))['status'] == 'on_track'
    # It does not hide a gap, does not close one, and one skipped puzzle does not undo a skill already shown.
    assert after(page('a', 0, wrong=2, source='practice_test'), page('b', 1, new=4, source='practice_test'))['status'] == 'needs_support'
    assert after(page('a', 0, right=4, source='practice_test'), page('b', 1, new=1, source='practice_test'))['status'] == 'on_track'


def tried(*sets):
    """Practice sets on later and later days, each (right, wrong, haven't learned) on the skill."""
    return after(*[page(f's{day}', day, *marks, source='practice_test') for day, marks in enumerate(sets)])


def test_a_set_half_said_to_be_new_is_never_on_track_and_closes_no_gap():
    # The issue's own steps on one skill, a tie, one of three, and the same for a month.
    for marks in ((2, 0, 2), (1, 0, 1), (2, 0, 1), (4, 0, 2)):
        assert tried(marks)['status'] == 'new_to_them', marks
        assert tried(*[marks] * 30)['status'] == 'new_to_them', marks
    # One of four is mostly right.
    assert tried((3, 0, 1))['status'] == 'on_track'
    # A real gap stays open however many such days follow, with no day counted, and nothing new is counted as wrong.
    state = tried((0, 4, 0), *[(2, 0, 2)] * 10)
    assert state['status'] == 'needs_support' and state['shown_days'] == 0 and state['incorrect_count'] == 4
    assert tried((0, 4, 0), (2, 0, 2), (4, 0, 0), (4, 0, 0))['closed_gap'] is True
    # One wrong among many "haven't learned" is not a slip on something they know. A second set like it is a pattern.
    assert tried((0, 1, 3))['status'] == 'new_to_them'
    assert tried((0, 1, 3), (0, 1, 3))['status'] == 'needs_support'


def test_a_skill_on_track_comes_off_it_when_the_child_keeps_saying_it_is_new():
    # Asked once in each set: the first lone tap changes nothing, the second one does, and it stays off.
    shown, tap, right = [(1, 0, 0), (1, 0, 0)], (0, 0, 1), (1, 0, 0)
    assert tried(*shown, tap)['status'] == 'on_track'
    for days in (2, 3, 30):
        assert tried(*shown, *[tap] * days)['status'] == 'new_to_them'
        assert tried(*shown, *[tap] * days)['incorrect_count'] == 0
    # One right answer in between is not enough to forget the first tap. Two are.
    assert tried(*shown, tap, right, tap)['status'] == 'new_to_them'
    assert tried(*shown, tap, right, right, tap)['status'] == 'on_track'
    # More than a lone tap takes it off at once.
    assert tried((4, 0, 0), (2, 0, 2))['status'] == 'new_to_them'
    # Two right answers bring it back.
    assert tried(*shown, tap, tap, right, right)['status'] == 'on_track'


# ------------------------------------------------------------------ what clears a gap

def test_right_answers_on_the_same_page_as_the_wrong_ones_do_not_close_the_gap():
    state = status(WRONG_PAGE)
    assert state['status'] == 'needs_support' and state['basis'] == 'work' and state['closed_gap'] is False
    assert (state['incorrect_count'], state['correct_count']) == (2, 1)


def test_a_gap_closes_only_after_right_work_on_two_different_days():
    gap = page('a', 0, right=1, wrong=2)
    assert after(gap, page('b', 1, right=1))['status'] == 'needs_support'
    # One page with two right answers is one day of mastery, not repeated mastery.
    state = after(gap, page('b', 1, right=2))
    assert state['status'] == 'needs_support' and state['shown_days'] == 1
    # Another page the same day is still the same day.
    assert after(gap, page('b', 1, right=2), page('c', 1, right=2))['shown_days'] == 1
    # A second page on another day closes it.
    state = after(gap, page('b', 1, right=2), page('c', 2, right=2))
    assert state['status'] == 'on_track' and state['basis'] == 'work' and state['closed_gap'] is True and state['shown_days'] == 2


def test_a_skill_asked_once_in_each_set_can_still_be_cleared():
    # Some skills come up once in a set. Two right answers, with no miss between them, make a day.
    gap, ones = page('a', 0, wrong=2), [page(f'b{day}', day, right=1) for day in (1, 2, 3, 4)]
    assert after(gap, *ones[:1])['shown_days'] == 0
    assert after(gap, *ones[:2])['shown_days'] == 1
    assert after(gap, *ones)['status'] == 'on_track'


def test_a_lone_slip_on_the_way_back_does_not_start_the_count_over():
    gap, good, slip = page('a', 0, wrong=2), page('b', 1, right=3), page('c', 2, right=3, wrong=1)
    halfway = after(gap, good, slip)
    assert halfway['status'] == 'needs_support' and halfway['shown_days'] == 1
    assert after(gap, good, slip, page('d', 3, right=3))['status'] == 'on_track'
    # Two misses together do start it over.
    assert after(gap, good, page('c', 2, right=1, wrong=2))['shown_days'] == 0


def test_a_closed_gap_opens_again_with_a_pattern_and_not_with_a_slip():
    closed = [page('a', 0, wrong=2), page('b', 1, right=2), page('c', 2, right=2)]
    assert after(*closed, page('d', 3, right=2, wrong=1))['status'] == 'check_again'
    state = after(*closed, page('d', 3, right=1, wrong=2))
    assert state['status'] == 'needs_support' and state['closed_gap'] is False


def test_the_same_question_counts_once_a_day_on_a_page_and_in_a_practice_set():
    gap = page('a', 0, right=2, wrong=2)
    # A page with the same questions later that day adds nothing. On two later days it closes the gap.
    same = [[event | dict(group=f'copy{turn}') for event in page('a', 1, right=4)] for turn in (1, 2)]
    assert after(gap, *same)['shown_days'] == 1
    assert after(gap, *[[event | dict(group=f'copy{day}') for event in page('a', day, right=4)] for day in (1, 2)])['status'] == 'on_track'
    # The bank has a few sets for each topic, so their puzzles come round again.
    gap = page('a', 0, right=2, wrong=2, source='practice_test')
    again = [[event | dict(group=f'set{day}') for event in page('a', day, right=4, source='practice_test')] for day in (1, 2)]
    assert after(gap, *again)['status'] == 'on_track'
    # Twice on one day is still once.
    same = [[event | dict(group=f'set{turn}') for event in page('a', 1, right=4, source='practice_test')] for turn in (1, 2)]
    assert after(gap, *same)['shown_days'] == 1


def test_events_without_an_upload_stand_alone_so_old_callers_keep_their_meaning():
    events = [dict(seq=1, source='homework', correctness='incorrect', eligible=True, source_ref='p1'),
              dict(seq=2, source='homework', correctness='incorrect', eligible=True, source_ref='p2'),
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
    state = after(page('a', 2, wrong=2), plays=[play(T0 + DAY), play(T0 + 3 * DAY)])
    assert state['status'] == 'needs_support' and state['strong_plays'] == 1
    # A gap closed by play opens again when newer uploaded work shows it wrong.
    events = WRONG_PAGE + [work(4, 'u2', 'incorrect', T0 + 5 * DAY), work(5, 'u2', 'incorrect', T0 + 5 * DAY)]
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
    add_upload(security_context, child, ['correct', 'correct', 'incorrect'])  # one slip
    slip = skill(client, child)
    assert slip['status'] == 'check_again' and stored(security_context, child) == 'unassessed'
    assert (slip['missed'], slip['gotRight']) == (1, 2)   # the parent is told "missed one" only when it was one
    add_upload(security_context, child, ['incorrect'])  # and again on the next page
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
    add_upload(security_context, child, ['incorrect', 'incorrect'])
    again = skill(client, child)
    assert again['status'] == 'needs_support' and again['closedGap'] is False
    assert stored(security_context, child) == 'needs_support'
    assert (again['missed'], again['gotRight']) == (4, 7)


def test_games_done_well_on_two_days_move_the_skill_and_a_weak_game_does_not(family, security_context, games_on):
    child, client = family
    upload_id = upload(security_context, child)
    add_upload(security_context, child, ['incorrect'])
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
    assert [item['correctness'] for item in moved['evidence']] == ['incorrect', 'incorrect']
    with security_context.db.transaction() as conn:
        assert conn.execute("SELECT COUNT(*) FROM learning_evidence WHERE source!='homework'").fetchone()[0] == 0

    # Newer uploaded work that shows it wrong wins over the earlier play.
    security_context.clock.advance(DAY)
    add_upload(security_context, child, ['incorrect', 'incorrect'])
    back = skill(client, child)
    assert back['status'] == 'needs_support' and back['basis'] == 'work' and back['strongPlays'] == 0


def test_state_helper_matches_the_dashboard(family, security_context, games_on):
    child, _ = family
    add_upload(security_context, child, ['incorrect', 'incorrect'])
    with security_context.db.transaction() as conn:
        assert service._homework_state(conn, child['id'], SKILL)['status'] == 'needs_support'
        assert service._strong_plays(conn, child['id']) == {}


def grade(security, upload_id, slip=None, signature=None):
    """Set what was kept with an upload's one wrong answer."""
    with security.db.transaction() as conn:
        conn.execute('UPDATE homework_problems SET grading_json=? WHERE upload_id=?', (json.dumps({'correctness': 'incorrect', 'work': {'slip': slip} if slip else None}), upload_id))
        conn.execute("UPDATE learning_evidence SET signature_json=? WHERE source_ref IN (SELECT id FROM homework_problems WHERE upload_id=?)", (json.dumps(signature), upload_id))


def test_what_we_noticed_is_always_a_sentence_written_for_a_parent(family, security_context):
    child, client = family
    upload_id = add_upload(security_context, child, ['incorrect'])
    note = 'The answer 2 does not show the specified quarter-valued error.'
    for state in ('other', 'uncertain'):
        grade(security_context, upload_id, signature={'status': state, 'explanation': note})
        assert skill(client, child)['observedPattern'] is None, state
        grade(security_context, upload_id, signature={'status': state, 'explanation': ''})
        assert skill(client, child)['observedPattern'] is None, state
        grade(security_context, upload_id, 'Counted the shaded parts only.', {'status': state, 'explanation': note})
        assert skill(client, child)['observedPattern'] == 'Counted the shaded parts only.'
    for state in ('matched', 'possible_slip'):
        grade(security_context, upload_id, signature={'status': state, 'explanation': 'Added the bottom numbers too.'})
        assert skill(client, child)['observedPattern'] == 'Added the bottom numbers too.', state
        grade(security_context, upload_id, 'Counted the shaded parts only.', {'status': state, 'explanation': 'Added the bottom numbers too.'})
        assert skill(client, child)['observedPattern'] == 'Counted the shaded parts only.', state
