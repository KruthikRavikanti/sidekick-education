"""Practice puzzles for the child, and practice tests for the parent (the same thing: kid screens never say test).

A set is always 10 puzzles. The app saves after every answer, never says right or wrong before the end, and counts
nothing until the set is finished. The browser gets one question at a time, without its answer.
"""
import json
import uuid

from backend.accounts.security import AccountError
from backend.gap.names import shown
from backend.gap.service import authorize, refresh_after_play, skill_state

from . import answers as shapes, bank, check, checkup, followup
from .followup import decode

SIZE = bank.SET_SIZE
STEPS_BACK = 4      # Find my spot goes back to an easier topic at most this many times
SENT_WAITING = 5    # sets a parent may have waiting at once


def encode(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def _missing():
    return AccountError('not_found', 'Those puzzles were not found.', 404)


def _owned(conn, kid_id, test_id):
    test = conn.execute('SELECT * FROM practice_tests WHERE id=? AND kid_id=?', (test_id, kid_id)).fetchone()
    if not test:
        raise _missing()
    return test


def _count(conn, kid_id, kind, topic_id=None, unit_id=None):
    """How many sets of this kind the child has finished, which decides the set they get next."""
    return conn.execute("""SELECT COUNT(*) FROM practice_tests WHERE kid_id=? AND kind=? AND state='finished'
        AND topic_id IS ? AND unit_id IS ?""", (kid_id, kind, topic_id, unit_id)).fetchone()[0]


def _title(test, parent=False):
    if test['kind'] == 'spot':
        return 'Find my spot'
    if test['kind'] == 'grade':
        return checkup.title(test['grade']) if parent else checkup.TITLE
    if test['kind'] == 'unit':
        return bank.units()[test['unit_id']]['name']
    return bank.topics()[test['topic_id']]['teacherName' if parent else 'name']


def _open(conn, kid_id):
    return conn.execute("SELECT * FROM practice_tests WHERE kid_id=? AND state='open' AND sent_by_parent=0", (kid_id,)).fetchone()


def _answered(conn, test_id):
    return conn.execute('SELECT COUNT(*) FROM practice_answers WHERE test_id=?', (test_id,)).fetchone()[0]


# ------------------------------------------------------------------ the child

def home(security, kid_id, active):
    """The practice card on the child's home, and a card for each set a parent sent."""
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'kid')
        grade = conn.execute('SELECT grade FROM kid_profiles WHERE id=?', (kid_id,)).fetchone()['grade']
        now = security.clock.now()
        sent = [dict(id=row['id'], unit=_title(row), left=SIZE - _answered(conn, row['id'])) for row in conn.execute(
            "SELECT * FROM practice_tests WHERE kid_id=? AND sent_by_parent=1 AND checkup_id IS NULL AND state IN ('waiting','open') ORDER BY created_at DESC,rowid DESC", (kid_id,)).fetchall()]
        # A check-up a parent sent comes first. It is started like any other, by its grade.
        sent = [dict(id=row['id'], unit=checkup.label(row['grade']), grade=row['grade'], **{key: value for key, value in checkup.status(conn, kid_id, row['grade'], now).items() if key in ('left', 'part', 'parts')})
                for row in checkup.sent(conn, kid_id, now)] + sent
        offer = dict(grade=grade, label=checkup.label(grade)) if checkup.offered(conn, kid_id, grade, now) else None
        unfinished = _open(conn, kid_id)
        if unfinished:
            part = dict(part=unfinished['part'], parts=checkup.PARTS) if unfinished['checkup_id'] else {}
            return dict(card=dict(kind='resume', testId=unfinished['id'], topic=_title(unfinished), left=SIZE - _answered(conn, unfinished['id']), **part), sent=sent, checkUp=None)
        between = checkup.between_parts(conn, kid_id, now)
        if between:
            return dict(card=dict(kind='checkup', grade=between['grade'], topic=checkup.TITLE, part=checkup.parts_done(conn, between['id']) + 1, parts=checkup.PARTS), sent=sent, checkUp=None)
        if grade not in bank.GRADES:
            return dict(card=None, sent=sent, checkUp=None)   # no questions for grades 8 to 12 yet, but half done ones can be finished
        again = followup.try_again(conn, security, kid_id)
        if again:
            return dict(card=dict(kind='again', topicId=again['id'], topic=again['name']), sent=sent, checkUp=offer)
        return dict(card=dict(kind='start'), sent=sent, checkUp=offer)


def _unfinished(conn, kid_id):
    test = _open(conn, kid_id)
    return dict(id=test['id'], kind=test['kind'], topicId=test['topic_id'], topic=_title(test)) if test else None


def topics(security, kid_id, active, grade):
    """One grade's units and topics, with the latest score on each topic, or just the child's own grade when none is asked for."""
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'kid')
        own = conn.execute('SELECT grade FROM kid_profiles WHERE id=?', (kid_id,)).fetchone()['grade']
        if grade is None:
            return dict(yourGrade=own, grades=[dict(key=g['key'], label=g['label']) for g in bank.grades()])
        found = next((g for g in bank.grades() if g['key'] == grade), None)
        if not found:
            raise _missing()
        latest = {row['topic_id']: row['score'] for row in conn.execute(
            "SELECT topic_id,score FROM practice_tests WHERE kid_id=? AND kind='topic' AND state='finished' ORDER BY finished_at", (kid_id,))}
        return dict(yourGrade=own, grade=found['key'], label=found['label'], unfinished=_unfinished(conn, kid_id),
                    checkUp=checkup.status(conn, kid_id, found['key'], security.clock.now()),
                    units=[dict(id=unit['id'], name=unit['name'], topics=[dict(id=topic['id'], name=topic['name'], example=topic.get('example') or None, score=latest.get(topic['id']))
                                                                         for topic in unit['topics']]) for unit in found['units']])


def _plan(conn, kid_id, kind, topic_id=None, unit_id=None, grade=None):
    """The set to give: (grade, set number, question ids). Find my spot plans topics, and may change them as it goes."""
    if kind == 'topic':
        number = _count(conn, kid_id, 'topic', topic_id=topic_id) % bank.practice_sets(topic_id) + 1
        return bank.topics()[topic_id]['grade'], number, dict(questions=[q['id'] for q in bank.practice_set(topic_id, number)])
    if kind == 'unit':
        number = _count(conn, kid_id, 'unit', unit_id=unit_id) % bank.unit_sets(unit_id) + 1
        return bank.units()[unit_id]['grade'], number, dict(questions=[q['id'] for q in bank.unit_set(unit_id, number)])
    done = conn.execute("SELECT COUNT(*) FROM practice_tests WHERE kid_id=? AND kind='spot' AND state='finished'", (kid_id,)).fetchone()[0]
    row = bank.spot_rows()['fromTopic'][topic_id] if topic_id else bank.spot_rows()['notSure'][grade]
    return grade or bank.topics()[topic_id]['grade'], done % 2 + 1, dict(topics=list(row), back=0)


def _insert(conn, kid_id, kind, now, *, state, sent=False, topic_id=None, unit_id=None, grade=None):
    grade, number, plan = _plan(conn, kid_id, kind, topic_id, unit_id, grade)
    test_id = uuid.uuid4().hex
    conn.execute("""INSERT INTO practice_tests(id,kid_id,kind,grade,topic_id,unit_id,set_number,sent_by_parent,state,plan_json,created_at,started_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?)""", (test_id, kid_id, kind, grade, topic_id, unit_id, number, int(sent), state, encode(plan), now, now if state == 'open' else None))
    return test_id


def start(security, kid_id, body, active):
    """Start 10 puzzles. The same ones left half done are opened again. Others left half done are only dropped when the
    child chose to (`replace`), and dropped ones count for nothing. For a check-up these are the 10 of its next part."""
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'kid')
        if body.topicId is not None and body.topicId not in bank.topics() or (body.topicId is None) == (body.grade is None) or body.kind == 'topic' and body.topicId is None:
            raise _missing()
        now, going = security.clock.now(), None
        if body.kind == 'grade':
            if body.topicId is not None:
                raise _missing()
            going = checkup.current(conn, kid_id, body.grade, now)
            half = checkup.open_part(conn, going['id']) if going else None
            if half:
                return dict(id=half['id'])
        unfinished = None if going and going['sent_by_parent'] else _open(conn, kid_id)   # what a parent sent waits beside the child's own
        if unfinished:
            same = unfinished['kind'] == body.kind and unfinished['topic_id'] == body.topicId and (body.topicId is not None or unfinished['grade'] == body.grade)
            if same:
                return dict(id=unfinished['id'])
            if not body.replace:
                raise AccountError('practice_unfinished', f'Finish {_title(unfinished)} first, or start this one?', 409)
            conn.execute("UPDATE practice_tests SET state='dropped' WHERE id=?", (unfinished['id'],))
        if body.kind == 'grade':
            return dict(id=checkup.next_part(conn, going or checkup.begin(conn, kid_id, body.grade, now), now))
        return dict(id=_insert(conn, kid_id, body.kind, security.clock.now(), state='open', topic_id=body.topicId, grade=body.grade))


def _question(test, plan, position):
    """The full question at one place in the set, answers and all. Never sent as it is."""
    if test['kind'] == 'spot':
        topic_id = plan['topics'][position - 1]
        # A second look at a topic is a different puzzle: the one the other set would have asked.
        second = topic_id in plan['topics'][:position - 1]
        return bank.spot_question(topic_id, 3 - test['set_number'] if second else test['set_number'])
    found = bank.question(plan['questions'][position - 1])
    if found:
        return found
    # The question left the bank while this set was open: carry on with another from the same place.
    if test['kind'] == 'grade':
        topic_id = plan['topics'][position - 1]
        return next(q for q in [bank.spot_question(topic_id, test['set_number']), bank.spot_question(topic_id, 3 - test['set_number']), *bank.practice_set(topic_id, 1)] if q['id'] not in plan['questions'])
    spare = bank.unit_set(test['unit_id'], test['set_number']) if test['unit_id'] else bank.practice_set(test['topic_id'], test['set_number'])
    return next((q for q in spare if q['id'] not in plan['questions']), spare[0])


def _check_live(test):
    if test['state'] == 'taken_back':
        raise AccountError('practice_taken_back', 'These puzzles were taken back.', 409)
    if test['state'] == 'dropped':
        raise AccountError('practice_dropped', 'You started other puzzles.', 409)


def _puzzle(conn, test):
    """The next unanswered puzzle, or `finished` once all 10 are in."""
    if test['state'] == 'finished':
        return dict(id=test['id'], finished=True, position=SIZE, total=SIZE)
    position = _answered(conn, test['id']) + 1
    question = _question(test, decode(test['plan_json']), position)
    part = dict(part=test['part'], parts=checkup.PARTS) if test['checkup_id'] else {}
    return dict(id=test['id'], finished=False, position=position, total=SIZE, grade=question['grade'], question=bank.public(question), **part)


def puzzle(security, kid_id, test_id, active):
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'kid')
        test = _owned(conn, kid_id, test_id)
        _check_live(test)
        if test['state'] == 'waiting':
            conn.execute("UPDATE practice_tests SET state='open',started_at=? WHERE id=?", (security.clock.now(), test_id))
            test = _owned(conn, kid_id, test_id)
        return _puzzle(conn, test)


def _after_miss(plan, position, result):
    """What Find my spot asks after a miss: first another puzzle on the same topic, because anyone can slip, and only
    then an easier topic. A child who says they haven't learned it is not asked twice. The set stays at 10."""
    asked, waiting = plan['topics'][:position], plan['topics'][position:]
    if result == 'wrong' and position < SIZE and asked.count(asked[-1]) == 1:
        return dict(plan, topics=[*asked, asked[-1], *waiting[:-1]])
    return _go_back(plan, position)


def _go_back(plan, position):
    """The next puzzle comes from the topic to go back to."""
    if plan['back'] >= STEPS_BACK or position >= SIZE:
        return plan
    asked, waiting = plan['topics'][:position], plan['topics'][position:]
    step, seen = bank.topics()[asked[-1]].get('stepBack'), set()
    while step and step in asked and step not in seen:
        seen.add(step)
        step = bank.topics()[step].get('stepBack')
    if not step or step in asked or step not in bank.topics():
        return plan
    # One already on its way just moves up. A new one takes the place of the last.
    waiting = [topic for topic in waiting if topic != step] if step in waiting else waiting[:-1]
    return dict(topics=[*asked, step, *waiting], back=plan['back'] + 1)


def answer(security, kid_id, test_id, body, active):
    """Save one answer and give the next puzzle. The first answer to a puzzle wins: sent twice, or from a second device,
    it changes nothing and the next unanswered puzzle comes back. The reply never says whether it was right.

    Returns (view, whether a lesson was queued)."""
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'kid')
        test = _owned(conn, kid_id, test_id)
        _check_live(test)
        if test['state'] == 'finished' or body.position != _answered(conn, test_id) + 1:
            return _puzzle(conn, test), False
        plan, now = decode(test['plan_json']), security.clock.now()
        question = _question(test, plan, body.position)
        kept = None
        if body.notLearned:
            result = 'not_learned'
        else:
            try:
                if len(encode(body.answer)) > 6000:
                    raise ValueError('too long')
                kept = shapes.accept(question, body.answer)
                right = check.is_right(question, kept)
            except shapes.Unreadable:
                right = None
            except (ValueError, TypeError, KeyError, RecursionError):
                raise AccountError('invalid_request', 'Check the information and try again.', 400) from None
            if right is None:
                raise AccountError('check_number', 'Check your number.', 422)
            result = 'right' if right else 'wrong'
        conn.execute('INSERT INTO practice_answers VALUES (?,?,?,?,?,?,?,?,?)', (test_id, body.position, question['id'], encode(question), question['topic'], question['skill'],
                     None if kept is None else encode(kept), result, now))
        if test['kind'] == 'spot' and result != 'right':
            plan = _after_miss(plan, body.position, result)
        conn.execute("UPDATE practice_tests SET plan_json=?,state='open',started_at=COALESCE(started_at,?) WHERE id=?", (encode(plan), now, test_id))
        queued = _finish(conn, security, active.account_id, kid_id, test_id, now) if body.position == SIZE else False
        return _puzzle(conn, _owned(conn, kid_id, test_id)), queued


def _finish(conn, security, account_id, kid_id, test_id, now):
    rows, test = followup.answers(conn, test_id), _owned(conn, kid_id, test_id)
    if test['checkup_id']:
        queued = checkup.finish(conn, security, account_id, test, now)
        for skill in dict.fromkeys(row['skill_id'] for row in rows):
            refresh_after_play(conn, kid_id, skill, now)
        return queued
    result = followup.outcome(test, rows)
    conn.execute("UPDATE practice_tests SET state='finished',finished_at=?,score=?,focus_skill_id=?,result_json=? WHERE id=?",
                 (now, sum(row['result'] == 'right' for row in rows), result['focus'], encode(result), test_id))
    for skill in dict.fromkeys(row['skill_id'] for row in rows):
        refresh_after_play(conn, kid_id, skill, now)
    plan = followup.plan_lesson(conn, security, account_id, kid_id, test_id, result['missed'])
    if plan:
        conn.execute('UPDATE practice_tests SET result_json=? WHERE id=?', (encode({**result, **plan}), test_id))
    return bool(plan) and 'lessonId' not in plan


def _finished(conn, kid_id, test_id):
    test = _owned(conn, kid_id, test_id)
    if test['state'] != 'finished':
        raise AccountError('practice_open', 'These puzzles are not finished yet.', 409)
    return test


def results(security, kid_id, test_id, active):
    """What the child sees at the end. Returns (view, whether a queued lesson could use a push)."""
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'kid')
        test = _finished(conn, kid_id, test_id)
        if test['checkup_id']:
            return checkup.results(conn, security, test)
        result, topics_by_id = decode(test['result_json'], {}), bank.topics()
        made = followup.lesson(conn, security, test, retry=True)
        easier = topics_by_id[test['topic_id']].get('stepBack') if test['kind'] == 'topic' else None
        more = None
        if test['kind'] == 'topic':
            pick = topics_by_id[easier] if easier and test['score'] < 5 else topics_by_id[test['topic_id']]
            more = dict(topicId=pick['id'], topic=pick['name'], easier=pick['id'] != test['topic_id'])
        elif test['kind'] == 'spot':
            pick = followup.topic_to_practice(conn, kid_id, test)
            more = dict(topicId=pick['id'], topic=pick['name'], easier=False) if pick else None
        return dict(id=test['id'], kind=test['kind'], score=test['score'], total=SIZE, topic=_title(test),
                    knows=[topics_by_id[topic]['name'] for topic in result.get('knows') or []],
                    learnNext=topics_by_id[result['learnNext']]['name'] if result.get('learnNext') else None,
                    lesson=dict(state=made['state'], topic=made['topic'], id=made['row']['id'] if made['row'] else None) if made and made['state'] != 'failed' else None,
                    game=followup.game(conn, test, security.clock.now()), more=more), bool(made and made.get('queued'))


def _answer_rows(rows):
    out = []
    for position, row in enumerate(rows, 1):
        question = decode(row['question_json'], {})
        kept = decode(row['answer_json'])
        out.append(dict(position=position, prompt=question['prompt'], picture=question.get('picture'), pictureAlt=question.get('pictureNote') or question.get('pictureAlt'),
                        result=row['result'], said=check.in_words(question, kept) if kept is not None else None, answer=question['answerShown']))
    return out


def my_answers(security, kid_id, test_id, active):
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'kid')
        test = _finished(conn, kid_id, test_id)
        if test['checkup_id'] and checkup.owned(conn, kid_id, test['checkup_id'])['state'] != 'finished':
            raise AccountError('practice_open', 'These puzzles are not finished yet.', 409)   # nothing says right or wrong before the end
        return dict(id=test_id, topic=_title(test), answers=_answer_rows(checkup.rows_of(conn, test['checkup_id']) if test['checkup_id'] else followup.answers(conn, test_id)))


# ------------------------------------------------------------------ the parent

def parent_tests(security, kid_id, active, grade=None, limit=60):
    """The Tests page: one grade's units to send, and the child's finished practice tests, newest first."""
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'parent')
        kid = conn.execute('SELECT first_name,grade FROM kid_profiles WHERE id=?', (kid_id,)).fetchone()
        picked = grade or (kid['grade'] if kid['grade'] in bank.GRADES else bank.GRADES[-1])
        found = next((g for g in bank.grades() if g['key'] == picked), None)
        if not found:
            raise AccountError('not_found', 'That grade was not found.', 404)
        waiting = {row['unit_id']: row['id'] for row in _sent_sets(conn, kid_id)}
        sent = len(waiting) + len(checkup.sent(conn, kid_id, security.clock.now()))
        # A check-up is one line, from its first finished part on.
        each = f"""SELECT id,finished_at AS at,0 AS whole FROM practice_tests WHERE kid_id=:kid AND state='finished' AND checkup_id IS NULL
            UNION ALL SELECT c.id,(SELECT MAX(t.finished_at) FROM practice_tests t WHERE t.checkup_id=c.id AND t.state='finished') AS at,1 FROM practice_checkups c
            WHERE c.kid_id=:kid AND EXISTS(SELECT 1 FROM practice_tests t WHERE t.checkup_id=c.id AND t.state='finished')"""
        finished = conn.execute(each + ' ORDER BY at DESC,id LIMIT :most', dict(kid=kid_id, most=limit)).fetchall()
        total = conn.execute(f'SELECT COUNT(*) FROM ({each})', dict(kid=kid_id)).fetchone()[0]
        return dict(name=kid['first_name'], grade=picked, ownGrade=kid['grade'] in bank.GRADES, finishedTotal=total, grades=[dict(key=g['key'], label=g['label']) for g in bank.grades()], waiting=sent, mostWaiting=SENT_WAITING,
                    checkUp=_checkup_row(conn, kid_id, found, security.clock.now()),
                    units=[dict(id=unit['id'], name=unit['name'], topics=[topic['teacherName'] for topic in unit['topics']], sentTestId=waiting.get(unit['id']), answered=_answered(conn, waiting[unit['id']]) if unit['id'] in waiting else 0) for unit in found['units']],
                    finished=[_finished_line(conn, kid_id, row['id'], row['at'], row['whole']) for row in finished])


def _sent_sets(conn, kid_id):
    return conn.execute("SELECT id,unit_id FROM practice_tests WHERE kid_id=? AND sent_by_parent=1 AND checkup_id IS NULL AND state IN ('waiting','open')", (kid_id,)).fetchall()


def _checkup_row(conn, kid_id, grade, now):
    """The whole grade's line above its units: whether its check-up was sent or started, and how many of its puzzles are done."""
    found = checkup.current(conn, kid_id, grade['key'], now)
    half = checkup.open_part(conn, found['id']) if found else None
    done = checkup.parts_done(conn, found['id']) if found else 0
    return dict(title=checkup.title(grade['key']), topics=sum(len(unit['topics']) for unit in grade['units']), parts=checkup.PARTS, total=checkup.PARTS * SIZE,
                id=found['id'] if found else None, sentByParent=bool(found and found['sent_by_parent']), answered=done * SIZE + (_answered(conn, half['id']) if half else 0))


def _finished_line(conn, kid_id, item, at, whole):
    if not whole:
        row = _owned(conn, kid_id, item)
        return dict(id=item, title=_title(row, True), score=row['score'], total=SIZE, finishedAt=at, sentByParent=bool(row['sent_by_parent']), parts=None)
    row = checkup.owned(conn, kid_id, item)
    known, asked = checkup.known(checkup.picture(row['grade'], checkup.rows_of(conn, item))[0])
    return dict(id=item, title=checkup.title(row['grade']), score=known, total=asked, finishedAt=at, sentByParent=bool(row['sent_by_parent']),
                parts=dict(done=checkup.parts_done(conn, item), of=checkup.PARTS, over=row['state'] not in ('open', 'waiting')))


def send(security, kid_id, body, active):
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'parent')
        if (body.unitId is None) == (body.grade is None) or body.unitId is not None and body.unitId not in bank.units():
            raise AccountError('not_found', 'That unit was not found.', 404)
        now = security.clock.now()
        waiting, whole = _sent_sets(conn, kid_id), checkup.sent(conn, kid_id, now)
        # One the child started by themselves is the same check-up, so there is nothing to send.
        going = checkup.current(conn, kid_id, body.grade, now) if body.grade else None
        already = going['id'] if going else next((row['id'] for row in waiting if row['unit_id'] == body.unitId), None)
        if already:
            return dict(id=already)
        if len(waiting) + len(whole) >= SENT_WAITING:
            name = conn.execute('SELECT first_name FROM kid_profiles WHERE id=?', (kid_id,)).fetchone()['first_name']
            raise AccountError('practice_waiting_limit', f'{name} has {SENT_WAITING} tests waiting.', 409)
        if body.grade:
            return dict(id=checkup.begin(conn, kid_id, body.grade, now, sent=True)['id'])
        return dict(id=_insert(conn, kid_id, 'unit', security.clock.now(), state='waiting', sent=True, unit_id=body.unitId))


def take_back(security, kid_id, test_id, active):
    """Allowed until the child finishes it. What they already answered counts for nothing, except the finished parts of a check-up."""
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'parent')
        whole = checkup.owned(conn, kid_id, test_id)
        test = whole or _owned(conn, kid_id, test_id)
        if not test['sent_by_parent'] or test['state'] not in ('waiting', 'open', 'taken_back'):
            raise AccountError('practice_finished', 'This practice test is already finished.', 409)
        if whole:
            conn.execute("UPDATE practice_checkups SET state='taken_back' WHERE id=?", (test_id,))
            conn.execute("UPDATE practice_tests SET state='taken_back' WHERE checkup_id=? AND state='open'", (test_id,))
        else:
            conn.execute("UPDATE practice_tests SET state='taken_back' WHERE id=?", (test_id,))
        return dict(ok=True)


def parent_test(security, kid_id, test_id, active):
    """One finished practice test: the score, what Sidekick is doing about it, and every question."""
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'parent')
        whole = checkup.owned(conn, kid_id, test_id)
        if not whole:
            test = _finished(conn, kid_id, test_id)
            whole = checkup.owned(conn, kid_id, test['checkup_id']) if test['checkup_id'] else None
        if whole:
            return _parent_checkup(conn, security, kid_id, whole)
        rows, result = followup.answers(conn, test_id), decode(test['result_json'], {})
        name = conn.execute('SELECT first_name FROM kid_profiles WHERE id=?', (kid_id,)).fetchone()['first_name']
        lines = []
        for topic in sorted({row['topic_id'] for row in rows}, key=lambda item: bank.topics()[item]['order']):
            mine = [row for row in rows if row['topic_id'] == topic]
            lines.append(dict(topic=bank.topics()[topic]['teacherName'], right=sum(row['result'] == 'right' for row in mine), asked=len(mine)))
        doing = None
        if result.get('missed'):
            states = {skill: skill_state(conn, kid_id, skill)['status'] for skill in result['missed']}
            focus = result['missed'][0]
            made = followup.lesson(conn, security, test)
            watched = conn.execute('SELECT MAX(created_at) FROM lesson_views WHERE lesson_id=? AND kid_id=?', (made['row']['id'], kid_id)).fetchone()[0] if made and made['row'] else None
            play = followup.game(conn, test, security.clock.now())
            played = conn.execute("SELECT MAX(completed_at) FROM game_runs WHERE kid_id=? AND subskill_id=? AND status='completed' AND started_at>=?",
                                  (kid_id, play['skillId'], test['finished_at'])).fetchone()[0] if play else None
            doing = dict(skills=[dict(id=skill, name=shown(skill, bank.skills()[skill]['name']), status=states[skill]) for skill in result['missed'] if skill == focus or states[skill] in ('needs_support', 'check_again', 'new_to_them')],
                         lesson=dict(state=made['state'], id=made['row']['id'] if made['row'] else None, watchedAt=watched) if made else None,
                         game=dict(title=play['title'], playedAt=played) if play else None,
                         checkAgainAt=test['finished_at'] + followup.DAY if states[focus] in ('needs_support', 'check_again') else None)
        return dict(id=test_id, name=name, title=_title(test, True), kind=test['kind'], score=test['score'], total=SIZE, finishedAt=test['finished_at'],
                    sentByParent=bool(test['sent_by_parent']), topics=lines if test['kind'] != 'topic' else [], doing=doing, answers=_answer_rows(rows), checkUp=None)


def _parent_checkup(conn, security, kid_id, whole):
    """A check-up, from its first finished part on: what the child knows of the grade, topic by topic, and what Sidekick is doing about the rest."""
    rows, now = checkup.rows_of(conn, whole['id']), security.clock.now()
    if not rows:
        raise AccountError('practice_open', 'These puzzles are not finished yet.', 409)
    name = conn.execute('SELECT first_name FROM kid_profiles WHERE id=?', (kid_id,)).fetchone()['first_name']
    units, earlier = checkup.picture(whole['grade'], rows)
    (known, asked), wanted = checkup.known(units), checkup.needs(rows)
    lessons = {lesson['skill']: lesson for lesson in checkup.lessons(conn, security, whole['id'])}
    marked = {need['skill']: skill_state(conn, kid_id, need['skill'])['status'] for need in wanted}

    def one(need):
        skill, lesson = need['skill'], lessons.get(need['skill'])
        watched = conn.execute('SELECT MAX(created_at) FROM lesson_views WHERE lesson_id=? AND kid_id=?', (lesson['row']['id'], kid_id)).fetchone()[0] if lesson and lesson['row'] else None
        return dict(id=skill, name=shown(skill, bank.skills()[skill]['name']), status=marked[skill],
                    lesson=dict(state=lesson['state'], id=lesson['row']['id'] if lesson['row'] else None, watchedAt=watched) if lesson else None)

    doing = None
    if wanted:
        play = followup.game(conn, {'kid_id': kid_id, 'focus_skill_id': wanted[0]['skill'], 'result_json': encode({'missed': [need['skill'] for need in wanted]})}, now)
        last = max(row['finished_at'] for row in rows)
        played = conn.execute("SELECT MAX(completed_at) FROM game_runs WHERE kid_id=? AND subskill_id=? AND status='completed' AND started_at>=?", (kid_id, play['skillId'], last)).fetchone()[0] if play else None
        still = [need for index, need in enumerate(wanted) if index == 0 or marked[need['skill']] in ('needs_support', 'check_again', 'new_to_them')]
        doing = dict(skills=[one(need) for need in still], lesson=None, game=dict(title=play['title'], playedAt=played) if play else None,
                     checkAgainAt=last + followup.DAY if marked[wanted[0]['skill']] in ('needs_support', 'check_again') else None)
    line = lambda topic: dict(topic=topic['teacherName'], right=topic['right'], asked=topic['asked'], state=topic['state'], **({'grade': topic['grade']} if 'grade' in topic else {}))
    return dict(id=whole['id'], name=name, title=checkup.title(whole['grade']), kind='grade', score=known, total=asked, finishedAt=max(row['finished_at'] for row in rows), sentByParent=bool(whole['sent_by_parent']),
                topics=[], doing=doing, answers=_answer_rows(rows),
                checkUp=dict(part=checkup.parts_done(conn, whole['id']), parts=checkup.PARTS, over=whole['state'] not in ('open', 'waiting'),
                             units=[dict(name=unit['name'], topics=[line(topic) for topic in unit['topics']]) for unit in units], earlier=[line(topic) for topic in earlier]))
