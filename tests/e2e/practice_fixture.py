"""Give a test child a set made of chosen questions, and read back how each answer was marked.

    practice_fixture.py <database> <kid id> start <question id> x10
    practice_fixture.py <database> <kid id> marks <set id>
    practice_fixture.py <database> <kid id> plan <set id>
    practice_fixture.py <database> <kid id> question <question id>
    practice_fixture.py <database> <kid id> wrong <question id>
    practice_fixture.py <database> <kid id> age <days>
    practice_fixture.py <database> <kid id> lesson <set id> building|ready
    practice_fixture.py <database> <kid id> checkup <grade> <parts> [topic to miss ...]     finishes that many parts, and prints the last one's id
"""
import json
import sqlite3
import sys
import tempfile
import time
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from backend.practice import bank   # noqa: E402

url, kid_id, action, *rest = sys.argv[1:]
database = Path(url.removeprefix('sqlite:///'))
if not database.name.startswith('sidekick-e2e-') or database.resolve().parent != Path(tempfile.gettempdir()).resolve():
    raise SystemExit('This only works on an isolated browser test database.')
conn = sqlite3.connect(database, timeout=15, isolation_level=None)
conn.execute('PRAGMA foreign_keys=ON')

if action == 'start':
    first = bank.question(rest[0])
    test_id = uuid.uuid4().hex
    conn.execute("UPDATE practice_tests SET state='dropped' WHERE kid_id=? AND state='open' AND sent_by_parent=0", (kid_id,))
    conn.execute("""INSERT INTO practice_tests(id,kid_id,kind,grade,topic_id,set_number,state,plan_json,created_at,started_at)
        VALUES (?,?,'topic',?,?,1,'open',?,?,?)""", (test_id, kid_id, first['grade'], first['topic'], json.dumps({'questions': rest}), time.time(), time.time()))
    print(json.dumps(test_id))
elif action == 'marks':
    print(json.dumps([dict(id=row[0], result=row[1], answer=json.loads(row[2] or 'null')) for row in conn.execute(
        'SELECT question_id,result,answer_json FROM practice_answers WHERE test_id=? ORDER BY position', (rest[0],))]))
elif action == 'plan':
    print(conn.execute('SELECT plan_json FROM practice_tests WHERE id=? AND kid_id=?', (rest[0], kid_id)).fetchone()[0])
elif action == 'question':
    print(json.dumps(bank.question(rest[0])))
elif action == 'wrong':
    # An answer the element could really send, and that is marked wrong.
    from itertools import permutations
    from backend.practice import answers, check
    question = bank.question(rest[0])
    right, setup = question['right'], question['setup']
    tries = [[a, b] for a in range(1, 5) for b in range(1, 5)] + [['987'] * len(setup.get('boxes', [1]))]
    if isinstance(right, dict) and 'each' not in right:
        tries += [dict(zip(right, order)) for order in list(permutations(right.values()))[1:9]]
    if setup.get('cards'):
        ids = [card['id'] for card in setup['cards']]
        tries += [list(order) for size in range(1, len(ids) + 1) for order in list(permutations(ids, size))[:30]]
    if 'holders' in setup:
        tries.append({'each': [setup['total']] + [0] * max(0, setup['holders'] - 1), 'left': 0})
    for answer in tries:
        try:
            if check.is_right(question, answers.accept(question, answer)) is False:
                print(json.dumps({'answer': answer, 'skill': question['skill']}))
                break
        except (ValueError, answers.Unreadable, TypeError):
            continue
    else:
        raise SystemExit(f'No wrong answer found for {rest[0]}')
elif action == 'age':
    back = float(rest[0]) * 86_400
    for column in ('created_at', 'started_at', 'finished_at'):
        conn.execute(f'UPDATE practice_tests SET {column}={column}-? WHERE kid_id=?', (back, kid_id))
    conn.execute('UPDATE practice_answers SET answered_at=answered_at-? WHERE test_id IN (SELECT id FROM practice_tests WHERE kid_id=?)', (back, kid_id))
elif action == 'checkup':
    # What the server does after the tenth answer, without clicking through every puzzle.
    import types
    from backend.gap.service import refresh_after_play
    from backend.practice import checkup
    conn.row_factory = sqlite3.Row
    grade, parts, *missed = rest
    security = types.SimpleNamespace(clock=types.SimpleNamespace(now=time.time))
    for _ in range(int(parts)):
        now = time.time()
        going = checkup.current(conn, kid_id, grade, now) or checkup.begin(conn, kid_id, grade, now)
        half = checkup.open_part(conn, going['id'])
        test_id = half['id'] if half else checkup.next_part(conn, going, now)
        plan = json.loads(conn.execute('SELECT plan_json FROM practice_tests WHERE id=?', (test_id,)).fetchone()[0])
        done = conn.execute('SELECT COUNT(*) FROM practice_answers WHERE test_id=?', (test_id,)).fetchone()[0]
        for position, (topic, name) in list(enumerate(zip(plan['topics'], plan['questions']), 1))[done:]:
            question = bank.question(name)
            conn.execute('INSERT INTO practice_answers VALUES (?,?,?,?,?,?,NULL,?,?)', (test_id, position, name, json.dumps(question), topic, question['skill'], 'wrong' if topic in missed else 'right', now))
        family = conn.execute('SELECT account_id FROM kid_profiles WHERE id=?', (kid_id,)).fetchone()[0]
        checkup.finish(conn, security, family, conn.execute('SELECT * FROM practice_tests WHERE id=?', (test_id,)).fetchone(), now)
        for (skill,) in conn.execute('SELECT DISTINCT skill_id FROM practice_answers WHERE test_id=?', (test_id,)).fetchall():
            refresh_after_play(conn, kid_id, skill, now)
    print(json.dumps(test_id))
elif action == 'lesson':
    # The model's part is synthetic: a hand-written lesson, stored the way a made one is.
    from backend.lessons import library
    from backend.lessons.build import LessonResult
    from backend.lessons.engine import checks
    from backend.lessons.frame import kit_bundle
    conn.row_factory = sqlite3.Row
    test_id, state = rest
    skill = '3.OA.A.3-2'
    result = json.loads(conn.execute('SELECT result_json FROM practice_tests WHERE id=? AND kid_id=?', (test_id, kid_id)).fetchone()[0])
    conn.execute('UPDATE practice_tests SET result_json=? WHERE id=?', (json.dumps({**result, 'lessonSkill': skill}), test_id))
    if state == 'building':
        library.enqueue(conn, kid_id, None, time.time(), practice_test_id=test_id)
        # As if a worker had it: nothing here can call a model to really build one.
        conn.execute("UPDATE lesson_jobs SET status='running',lease_until=? WHERE practice_test_id=?", (time.time() + 600, test_id))
    else:
        lesson = checks.normalise(json.loads((Path(__file__).resolve().parents[2] / 'backend/lessons/engine/lessons/area-inside.json').read_text()))
        checks.silent_timing(lesson)
        lesson['source']['label'] = 'Puzzle 4 from your practice'
        made = LessonResult(outcome='built', lesson=lesson, bundle=kit_bundle(lesson), audio={}, brief={'skill': {'subskill_id': skill}, 'item': {'ref': f'{test_id}:4'}}, report={'passed': True})
        lesson_id = library.save_lesson(conn, time.time(), kid_id, None, made, lesson_id=library.uid(), model='synthetic', practice_test_id=test_id)
        job = library.job_for(conn, None, time.time(), practice_test_id=test_id)
        if job:
            library.close_job(conn, job['id'], time.time(), 'done', lesson_id=lesson_id)
        print(json.dumps(lesson_id))
