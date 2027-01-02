"""Show what you know: a check-up over a whole grade. The parent's page calls it the Grade 4 check-up.

It is PARTS sets of 10 puzzles, and a child may stop after any of them. Each part is an ordinary set (kind 'grade'), so what
it shows reaches the skill map, the games and the lessons the moment it is finished, and a child who never comes back for
the rest loses nothing.

Each part is planned when it starts, from what the parts before it showed:
1. a topic missed once is asked again, on the same skill with a different puzzle. Anyone can slip, so one miss settles nothing;
2. a topic missed twice sends the next part back to the earlier topic it builds on, also in the grade before;
3. then topics of the grade not asked yet, spread over the whole year, so every part touches most of its units;
4. with room left, a second puzzle on topics that went right, which is what it takes to call a skill on track.
No model is involved: the puzzles come from the question bank, and code checks the answers.
"""
import json
import uuid

from . import bank, followup
from .followup import decode

SIZE = bank.SET_SIZE
PARTS = 4
STEPS_BACK = 2          # topics a part goes back to at most, while most of what is asked goes right
LESSONS = 3             # lessons one check-up leads to at most, under the limits for the day
DAY = 24 * 3600
COMES_BACK = 7 * DAY    # the child's home brings up one left between parts for this long
GOES_STALE = 45 * DAY   # after this long without a part, starting again is a new check-up
OFFERED_AGAIN = 60 * DAY
TITLE = 'Show what you know'


def encode(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def label(grade):
    return next(item['label'] for item in bank.grades() if item['key'] == grade)


def title(grade):
    """Its name on the parent's pages."""
    return f'{label(grade)} check-up'


# ------------------------------------------------------------------ what the answers say

def rows_of(conn, checkup_id, state='finished'):
    """Every answer of the finished parts, in the order they were given."""
    return conn.execute('''SELECT a.*,t.part,t.finished_at FROM practice_answers a JOIN practice_tests t ON t.id=a.test_id
        WHERE t.checkup_id=? AND t.state=? ORDER BY t.part,a.position''', (checkup_id, state)).fetchall()


def by_topic(rows):
    said = {}
    for row in rows:
        said.setdefault(row['topic_id'], []).append(row)
    return said


def verdict(asked):
    """What the puzzles on one topic say: know, almost (one miss), learn (missed twice) or new ("I haven't learned this yet")."""
    how = [row['result'] for row in asked]
    if 'not_learned' in how:
        return 'new'
    return ('know', 'almost')[how.count('wrong')] if how.count('wrong') < 2 else 'learn'


def verdicts(rows):
    """What the whole check-up says about each topic it asked. A single miss is a real one when a topic that builds on it was missed
    twice: then it is not a slip but where the trouble starts."""
    said = {topic: verdict(asked) for topic, asked in by_topic(rows).items()}
    roots = {bank.topics()[topic].get('stepBack') for topic, state in said.items() if state == 'learn'}
    return {topic: 'learn' if state == 'almost' and topic in roots and not any(row['result'] == 'right' for row in rows if row['topic_id'] == topic) else state
            for topic, state in said.items()}


def needs(rows):
    """What to work on, the most important first: topics to learn, then ones with a single miss, then ones that are new to the child.
    Inside each, teaching order, so what other topics build on comes first: [{topic, skill, state}]."""
    found, said = [], verdicts(rows)
    for topic, asked in by_topic(rows).items():
        state = said[topic]
        if state != 'know':
            found.append(dict(topic=topic, state=state, skill=next(row['skill_id'] for row in reversed(asked) if row['result'] != 'right')))
    return sorted(found, key=lambda need: (('learn', 'almost', 'new').index(need['state']), bank.topics()[need['topic']]['order']))


def picture(grade, rows):
    """The grade's units and topics with what was shown on each (`state` is None when it was not asked), and the topics of an earlier
    grade that were asked because something builds on them."""
    said, states, topics = by_topic(rows), verdicts(rows), bank.topics()

    def line(topic):
        asked = said.get(topic, [])
        return dict(id=topic, name=topics[topic]['name'], teacherName=topics[topic]['teacherName'], state=states.get(topic),
                    right=sum(row['result'] == 'right' for row in asked), asked=len(asked))

    units = next(item for item in bank.grades() if item['key'] == grade)['units']
    earlier = sorted((topic for topic in said if topics[topic]['grade'] != grade), key=lambda topic: topics[topic]['order'])
    return ([dict(id=unit['id'], name=unit['name'], topics=[line(topic['id']) for topic in unit['topics']]) for unit in units],
            [dict(line(topic), grade=label(topics[topic]['grade'])) for topic in earlier])


def known(units):
    """(topics of the grade the child knows, topics that were asked)."""
    asked = [topic for unit in units for topic in unit['topics'] if topic['state']]
    return sum(topic['state'] == 'know' for topic in asked), len(asked)


# ------------------------------------------------------------------ the plan for one part

def _spread(items, count):
    """`count` of them, as evenly spaced as they can be, in the order they came."""
    if count >= len(items):
        return list(items)
    return [items[int((index + 0.5) * len(items) / count)] for index in range(count)]


def choose(grade, rows, parts_left):
    """The ten topics of the next part, in teaching order, easiest first. See the top of this file."""
    topics, said = bank.topics(), by_topic(rows)
    mine = [topic for topic in topics if topics[topic]['grade'] == grade]
    unasked = [topic for topic in mine if topic not in said]
    once = {topic for topic, asked in said.items() if len(asked) == 1}
    going_wrong = len(rows) > 0 and sum(row['result'] == 'right' for row in rows) * 2 < len(rows)
    # Enough places are kept for every topic of the grade to get its turn. A child the grade is too hard for gets fewer new
    # topics and more of what those build on.
    kept = -(-len(unasked) // parts_left)
    room = SIZE - (min(kept, SIZE // 3) if going_wrong else kept)
    picked = [topic for topic in said if topic in once and said[topic][0]['result'] == 'wrong'][:room]

    def back(states):
        """The topics that ones in these states build on and that were not asked yet, the earliest first."""
        steps = {topics[topic].get('stepBack') for topic, asked in said.items() if verdict(asked) in states}
        return sorted((step for step in steps if step in topics and step not in said and step not in picked), key=lambda step: topics[step]['order'])

    for step in back(('learn', 'new') if going_wrong else ('learn',))[:room if going_wrong else STEPS_BACK]:
        if len(picked) < room or step in unasked:
            picked.append(step)
    picked += _spread([topic for topic in unasked if topic not in picked], SIZE - len(picked))
    right_once = [topic for topic in said if topic in once and verdict(said[topic]) == 'know' and topic not in picked]
    picked += _spread(right_once, SIZE - len(picked))
    # Hardly ever needed: nothing is left to ask once more, so go further back, or look again at what was asked least.
    for spare in (back(('learn', 'new', 'almost')), sorted((topic for topic in said if topic not in picked), key=lambda topic: (len(said[topic]), topics[topic]['order']))):
        picked += spare[:SIZE - len(picked)]
    return sorted(picked[:SIZE], key=lambda topic: topics[topic]['order'])


def ask(topic, rows, number):
    """A puzzle on this topic that this check-up has not asked. The first look is the bank's own "does this child know it" puzzle. A
    later one stays on the same skill and comes from the topic's practice sets, neither its easiest nor its hardest. `number` is 1 or
    2, so a second check-up asks other puzzles than the first."""
    asked, before = {row['question_id'] for row in rows}, [row for row in rows if row['topic_id'] == topic]
    first = bank.spot_question(topic, number)
    if not before:
        return first
    missed = [row for row in before if row['result'] != 'right']
    skill = (missed or before)[-1]['skill_id']
    for step in range(bank.practice_sets(topic)):
        same = [question for question in bank.practice_set(topic, (number - 1 + step) % bank.practice_sets(topic) + 1) if question['skill'] == skill and question['id'] not in asked]
        if same:
            return same[len(same) // 2]
    return next((question for question in (bank.spot_question(topic, 3 - number), *bank.practice_set(topic, number)) if question['id'] not in asked), first)


def plan(conn, checkup):
    """(part number, its ten puzzles) for the part that comes next."""
    rows = rows_of(conn, checkup['id'])
    part = parts_done(conn, checkup['id']) + 1
    topics = choose(checkup['grade'], rows, PARTS + 1 - part)
    return part, dict(topics=topics, questions=[ask(topic, rows, checkup['set_number'])['id'] for topic in topics])


# ------------------------------------------------------------------ where one stands

def parts_done(conn, checkup_id):
    return conn.execute("SELECT COUNT(*) FROM practice_tests WHERE checkup_id=? AND state='finished'", (checkup_id,)).fetchone()[0]


def open_part(conn, checkup_id):
    return conn.execute("SELECT * FROM practice_tests WHERE checkup_id=? AND state='open'", (checkup_id,)).fetchone()


def owned(conn, kid_id, checkup_id):
    return conn.execute('SELECT * FROM practice_checkups WHERE id=? AND kid_id=?', (checkup_id, kid_id)).fetchone()


def current(conn, kid_id, grade, now):
    """The check-up on this grade that is waiting or under way, or None. One nobody touched for weeks is over: what its parts
    showed still counts."""
    found = conn.execute("SELECT * FROM practice_checkups WHERE kid_id=? AND grade=? AND state IN ('waiting','open')", (kid_id, grade)).fetchone()
    return None if found and found['state'] == 'open' and now - found['updated_at'] > GOES_STALE else found


def sent(conn, kid_id, now):
    """The ones a parent sent that are waiting or under way, newest first."""
    return conn.execute("""SELECT * FROM practice_checkups WHERE kid_id=? AND sent_by_parent=1 AND (state='waiting' OR state='open' AND updated_at>=?)
        ORDER BY created_at DESC,rowid DESC""", (kid_id, now - GOES_STALE)).fetchall()


def latest(conn, kid_id, grade):
    return conn.execute("SELECT * FROM practice_checkups WHERE kid_id=? AND grade=? AND state='finished' ORDER BY finished_at DESC,id LIMIT 1", (kid_id, grade)).fetchone()


def begin(conn, kid_id, grade, now, sent=False):
    """A new check-up. The caller has made sure `current` is None."""
    for old in conn.execute("SELECT id FROM practice_checkups WHERE kid_id=? AND grade=? AND state='open'", (kid_id, grade)).fetchall():
        conn.execute("UPDATE practice_checkups SET state='dropped' WHERE id=?", (old['id'],))
        conn.execute("UPDATE practice_tests SET state='dropped' WHERE checkup_id=? AND state='open'", (old['id'],))
    had = conn.execute("SELECT COUNT(*) FROM practice_checkups c WHERE c.kid_id=? AND c.grade=? AND EXISTS(SELECT 1 FROM practice_tests t WHERE t.checkup_id=c.id AND t.state='finished')",
                       (kid_id, grade)).fetchone()[0]
    checkup_id = uuid.uuid4().hex
    conn.execute('INSERT INTO practice_checkups(id,kid_id,grade,set_number,sent_by_parent,state,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)',
                 (checkup_id, kid_id, grade, had % 2 + 1, int(sent), 'waiting' if sent else 'open', now, now))
    return owned(conn, kid_id, checkup_id)


def next_part(conn, checkup, now):
    """Plan the part that comes next and open it. Returns its id."""
    part, planned = plan(conn, checkup)
    test_id = uuid.uuid4().hex
    conn.execute('''INSERT INTO practice_tests(id,kid_id,kind,grade,checkup_id,part,set_number,sent_by_parent,state,plan_json,created_at,started_at)
        VALUES (?,?,'grade',?,?,?,?,?,'open',?,?,?)''', (test_id, checkup['kid_id'], checkup['grade'], checkup['id'], part, checkup['set_number'], checkup['sent_by_parent'], encode(planned), now, now))
    conn.execute("UPDATE practice_checkups SET state='open',updated_at=? WHERE id=?", (now, checkup['id']))
    return test_id


def status(conn, kid_id, grade, now):
    """For the grade's page: nothing yet, under way (which part is next, and how many puzzles of it are left), or done."""
    found = current(conn, kid_id, grade, now)
    if found:
        half = open_part(conn, found['id'])
        answered = conn.execute('SELECT COUNT(*) FROM practice_answers WHERE test_id=?', (half['id'],)).fetchone()[0] if half else 0
        started = found['state'] == 'open' and (half is not None or parts_done(conn, found['id']) > 0)
        return dict(state='open' if started else 'start', part=parts_done(conn, found['id']) + 1, parts=PARTS, left=SIZE - answered)
    done = latest(conn, kid_id, grade)
    if not done:
        return dict(state='start', part=1, parts=PARTS, left=SIZE)
    return dict(state='done', part=PARTS, parts=PARTS, left=0, known=done['score'], topics=decode(done['result_json'], {}).get('asked'), finishedAt=done['finished_at'],
                testId=conn.execute("SELECT id FROM practice_tests WHERE checkup_id=? AND state='finished' ORDER BY part DESC LIMIT 1", (done['id'],)).fetchone()['id'])


def between_parts(conn, kid_id, now):
    """One of the child's own that has a part to go and none open, for the card on their home."""
    return conn.execute('''SELECT c.* FROM practice_checkups c WHERE c.kid_id=? AND c.state='open' AND c.sent_by_parent=0 AND c.updated_at>=?
        AND EXISTS(SELECT 1 FROM practice_tests t WHERE t.checkup_id=c.id AND t.state='finished')
        AND NOT EXISTS(SELECT 1 FROM practice_tests t WHERE t.checkup_id=c.id AND t.state='open') ORDER BY c.updated_at DESC LIMIT 1''', (kid_id, now - COMES_BACK)).fetchone()


def offered(conn, kid_id, grade, now):
    """Whether the child's home should mention it: their grade has one, none is under way, and they did not just do one."""
    if grade not in bank.GRADES or current(conn, kid_id, grade, now):
        return False
    done = latest(conn, kid_id, grade)
    return not done or now - done['finished_at'] >= OFFERED_AGAIN


# ------------------------------------------------------------------ finishing a part

def finish(conn, security, account_id, test, now):
    """A part is done: keep what it shows, plan lessons, and after the last part close the check-up. The skills themselves are worked
    out by the caller, like those of any set. Returns whether a lesson was queued."""
    answers = followup.answers(conn, test['id'])
    conn.execute("UPDATE practice_tests SET state='finished',finished_at=?,score=? WHERE id=?", (now, sum(row['result'] == 'right' for row in answers), test['id']))
    checkup = owned(conn, test['kid_id'], test['checkup_id'])
    rows = rows_of(conn, checkup['id'])
    wanted = needs(rows)
    missed = {row['skill_id'] for row in answers if row['result'] != 'right'}
    here = [need['skill'] for need in wanted if need['skill'] in missed]
    conn.execute('UPDATE practice_tests SET focus_skill_id=?,result_json=? WHERE id=?', (here[0] if here else None, encode(dict(focus=here[0] if here else None, missed=here)), test['id']))
    done = parts_done(conn, checkup['id']) >= PARTS
    if done:
        units, _ = picture(checkup['grade'], rows)
        score, asked = known(units)
        after = None if wanted else bank.next_topic(units[-1]['topics'][-1]['id'])
        focus = wanted[0]['skill'] if wanted else after['skills'][0]['id'] if after else None
        conn.execute("UPDATE practice_checkups SET state='finished',finished_at=?,score=?,focus_skill_id=?,result_json=? WHERE id=?",
                     (now, score, focus, encode(dict(asked=asked, missed=[need['skill'] for need in wanted])), checkup['id']))
    conn.execute('UPDATE practice_checkups SET updated_at=? WHERE id=?', (now, checkup['id']))
    return _plan_lessons(conn, security, account_id, checkup, wanted, rows, done)


def _plan_lessons(conn, security, account_id, checkup, wanted, rows, done):
    """A lesson for each topic to learn, LESSONS at most. The first is made as soon as one is sure, so a child who stops early gets it
    too. The others wait for the end, when it is known where the trouble starts. A lesson belongs to a part that missed the skill, one
    for each part, because it opens on the puzzle that went wrong. When the whole check-up found nothing that sure, the first thing to
    work on gets one."""
    parts = [dict(row) for row in conn.execute("SELECT * FROM practice_tests WHERE checkup_id=? AND state='finished' ORDER BY part DESC", (checkup['id'],)).fetchall()]
    made = {decode(part['result_json'], {}).get('lessonSkill') for part in parts} - {None}
    free = [part for part in parts if not decode(part['result_json'], {}).get('lessonSkill')]
    sure = [need['skill'] for need in wanted if need['state'] == 'learn']
    queued = False
    for skill in sure or ([need['skill'] for need in wanted] if done and not made else []):
        if len(made) >= (LESSONS if sure and done else 1):
            break
        part = next((part for part in free if any(row['test_id'] == part['id'] and row['skill_id'] == skill and row['result'] != 'right' for row in rows)), None)
        if skill in made or not part:
            continue
        planned = followup.plan_lesson(conn, security, account_id, checkup['kid_id'], part['id'], [skill])
        if not planned:
            continue   # this skill has nothing to work out step by step, or lessons are off
        conn.execute('UPDATE practice_tests SET result_json=? WHERE id=?', (encode({**decode(part['result_json'], {}), **planned}), part['id']))
        made.add(skill)
        free.remove(part)
        queued = queued or 'lessonId' not in planned
    return queued


# ------------------------------------------------------------------ what people see

def lessons(conn, security, checkup_id, retry=False):
    """The lessons it led to, in the order of the parts: [{state, skill, topic, row}]."""
    found = [followup.lesson(conn, security, part, retry=retry) for part in conn.execute("SELECT * FROM practice_tests WHERE checkup_id=? AND state='finished' ORDER BY part", (checkup_id,)).fetchall()]
    return [lesson for lesson in found if lesson and lesson['state'] != 'failed']


def results(conn, security, test):
    """What the child sees after a part: how far along they are, or at the end everything it showed. Returns (view, whether a queued
    lesson could use a push)."""
    checkup, now = owned(conn, test['kid_id'], test['checkup_id']), security.clock.now()
    made = lessons(conn, security, checkup['id'], retry=True)
    queued = any(lesson.get('queued') for lesson in made)
    part, done = parts_done(conn, checkup['id']), checkup['state'] == 'finished'
    # After a lesson that came from this part, the game on the same skill.
    focus = decode(test['result_json'], {}).get('lessonSkill') or test['focus_skill_id']
    view = dict(id=test['id'], kind='grade', score=0, total=0, topic=TITLE, knows=[], learnNext=None, lesson=None, game=None, more=None,
                partGame=followup.game(conn, {**dict(test), 'focus_skill_id': focus}, now) if focus else None,
                checkUp=dict(grade=checkup['grade'], label=label(checkup['grade']), part=part, parts=PARTS, done=done, over=checkup['state'] in ('dropped', 'taken_back'), lessons=[], units=[], earlier=[]))
    if not done:
        return view, queued
    rows, topics = rows_of(conn, checkup['id']), bank.topics()
    units, earlier = picture(checkup['grade'], rows)
    wanted, (score, asked) = needs(rows), known(units)
    after = None if wanted else bank.next_topic(units[-1]['topics'][-1]['id'])
    learn = topics[wanted[0]['topic']] if wanted else after
    slim = lambda topic: {key: topic[key] for key in ('id', 'name', 'state', 'grade') if key in topic}
    view.update(score=score, total=asked, learnNext=learn['name'] if learn else None, game=followup.game(conn, checkup, now),
                more=dict(topicId=learn['id'], topic=learn['name'], easier=False) if learn else None)
    view['checkUp'].update(lessons=[dict(state=lesson['state'], topic=lesson['topic'], id=lesson['row']['id'] if lesson['row'] else None) for lesson in made],
                           units=[dict(unit, topics=[slim(topic) for topic in unit['topics']]) for unit in units], earlier=[slim(topic) for topic in earlier])
    return view, queued

