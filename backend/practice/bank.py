"""The question bank, read from data/ when it is asked for.

Each topic and each unit has its own file, and only the few in use are kept in memory. Question ids never change:
a finished set keeps its own copy of every question as it was asked, so a question can be corrected or taken out of
its file at any time. `"off": true` on a question takes it out of new sets.
"""
import functools
import json
from pathlib import Path

DATA = Path(__file__).with_name('data')
GRADES = ('K', '1', '2', '3', '4', '5', '6', '7')
SET_SIZE = 10
# What a child's browser may see of a question before the set is finished. The right answer, how it is checked, the
# answer in words and the note on what the picture shows all stay here.
PUBLIC = ('prompt', 'say', 'sayCards', 'element', 'setup', 'accept', 'picture', 'pictureAlt')


def _read(name):
    return json.loads((DATA / name).read_text(encoding='utf-8'))


@functools.lru_cache(maxsize=1)
def grades():
    return _read('topics.json')


@functools.lru_cache(maxsize=1)
def topics():
    """Every topic by id, in teaching order, with its grade, unit and place in that order."""
    found = {}
    for grade in grades():
        for unit in grade['units']:
            for topic in unit['topics']:
                found[topic['id']] = {**topic, 'grade': grade['key'], 'unit': unit['id'], 'order': len(found)}
    return found


@functools.lru_cache(maxsize=1)
def units():
    found = {}
    for grade in grades():
        for unit in grade['units']:
            found[unit['id']] = {**unit, 'grade': grade['key'], 'order': len(found)}
    return found


@functools.lru_cache(maxsize=1)
def skills():
    """Every skill by id: its place in teaching order, its topic, and its name in the skill map."""
    found = {}
    for topic in topics().values():
        for skill in topic['skills']:
            found[skill['id']] = {**skill, 'topic': topic['id'], 'order': len(found)}
    return found


@functools.lru_cache(maxsize=1)
def starters():
    return _read('lesson-starters.json')


@functools.lru_cache(maxsize=1)
def spot_rows():
    return _read('find-my-spot.json')


@functools.lru_cache(maxsize=24)
def _topic_file(topic_id):
    return _read(f'questions/{topic_id}.json')


@functools.lru_cache(maxsize=8)
def _unit_file(unit_id):
    return _read(f'units/{unit_id}.json')


def _live(questions):
    return [question for question in questions if not question.get('off')]


def _full(questions, number):
    """The 10 questions of one set, in order. A set left short because a question was taken out is filled from the last set."""
    live = _live(questions)
    picked = sorted((q for q in live if q['set'] == number), key=lambda q: q['order'])
    for spare in sorted((q for q in live if q['set'] != number), key=lambda q: (-q['set'], q['order'])):
        if len(picked) >= SET_SIZE:
            break
        picked.append(spare)
    return picked[:SET_SIZE]


def practice_sets(topic_id):
    return max(question['set'] for question in _topic_file(topic_id)['practice'])


def practice_set(topic_id, number):
    return _full(_topic_file(topic_id)['practice'], number)


def unit_sets(unit_id):
    return max(question['set'] for question in _unit_file(unit_id))


def unit_set(unit_id, number):
    return _full(_unit_file(unit_id), number)


def spot_question(topic_id, number):
    found = _live(_topic_file(topic_id)['spot']) or practice_set(topic_id, 1)
    return next((question for question in found if question['set'] == number), found[0])


def question(question_id):
    """One question by id. The id says which file it is in: "3.OA.A.1_set2_q04" is a topic's, "unit3-4_test1_q02" a unit's."""
    home = question_id.partition('_')[0]
    if home.startswith('unit') and home[4:] in units():
        pool = _unit_file(home[4:])
    elif home in topics():
        pool = [*_topic_file(home)['practice'], *_topic_file(home)['spot']]
    else:
        return None
    return next((entry for entry in pool if entry['id'] == question_id), None)


def public(entry):
    return {key: entry[key] for key in PUBLIC if entry.get(key) is not None}


def next_topic(topic_id):
    order = list(topics())
    index = order.index(topic_id) + 1
    return topics()[order[index]] if index < len(order) else None


def next_unit(unit_id):
    order = list(units())
    index = order.index(unit_id) + 1
    return units()[order[index]] if index < len(order) else None
