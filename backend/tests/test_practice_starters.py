"""The plain problems a practice lesson can work out from the start. Every one is sent through the same code a lesson
is made with, so a skill that has them can really get a lesson, and the answer the lesson teaches is the right one."""
import json
import math
import re
from fractions import Fraction

import pytest

from backend.lessons import findings as lesson_findings
from backend.lessons.engine import intake
from backend.lessons.engine.checks import check_fact
from backend.practice import bank, check, followup
from backend.tests.test_lessons import family, lessons_on, no_stand_ins_left_behind, stand_ins  # noqa: F401
from backend.tests.test_practice import begin, play

# Nothing plain to work out: naming, sorting, drawing, reading a clock, or telling in words. No lesson is promised for these.
NOTHING_TO_COMPUTE = {
    'K.CC.A.3-1', 'K.G.A.1-1', 'K.G.A.1-2', 'K.G.A.2-1', 'K.G.A.2-2', 'K.G.A.3-1', 'K.G.A.3-2', 'K.MD.A.1-1', 'K.MD.A.1-2', 'K.MD.B.3-1',
    'GA-K-NR.1.4-1', 'GA-K-PAR.6.1-1', 'GA-K-PAR.6.2-1',
    '1.G.A.1-1', '1.MD.A.2-3', '1.MD.B.3-1', '1.MD.B.3-2', '1.MD.B.3-3',
    '2.G.A.1-1', '2.MD.A.1-1', '2.MD.C.7-2', '2.NBT.A.3-2', 'GA-2-GSR.7.2-1',
    '3.G.A.1-1', '3.G.A.1-2', 'GA-3-GSR.6.1-1', 'GA-3-GSR.6.1-2', 'GA-3-GSR.6.3-1',
    '4.G.A.1-1', '4.G.A.1-3', '4.G.A.2-1', '4.G.A.3-1', '4.G.A.3-2', '4.MD.C.5-1',
    '5.G.B.3-1', '5.G.B.3-2', '5.G.B.4-1', '5.G.B.4-2',
    '6.EE.A.2-2', '6.EE.C.9-1', '6.NS.C.6-2', '6.SP.A.1-1', '6.SP.A.1-2', '6.SP.B.5-2',
    '7.G.A.3-1', '7.G.A.3-2', '7.SP.A.1-1', '7.SP.A.1-2',
}
EVERY = [(skill, index, starter) for skill, rows in bank.starters().items() for index, starter in enumerate(rows)]


def brief(found, ref, answer, working):
    """What the lesson writer is told, or why there is nothing to teach, when this key comes back for this problem alone."""
    found = {**found, 'items': [dict(item) for item in found['items'] if item['ref'] == ref]}
    lesson_findings.use_unanswered(found)
    notes = lesson_findings.apply_key(found, [{'id': ref, 'answer': answer, 'check': working, 'slip': ''}])
    made = intake.brief(lesson_findings.engine_findings(found))
    return made['target'], notes + made['notes']


def test_every_starter_can_become_a_lesson_with_the_right_answer(family, security_context, lessons_on):
    child, client = family
    stand_ins()
    test_id = begin(client)
    play(client, security_context, test_id, lambda q: 'right')
    wrong = []
    with security_context.db.transaction() as conn:
        for skill, rows in bank.starters().items():
            if not rows:
                continue
            conn.execute('UPDATE practice_tests SET result_json=? WHERE id=?', (json.dumps({'lessonSkill': skill}), test_id))
            found = followup.findings(conn, child['id'], test_id)
            assert len(found['items']) == len(rows), skill
            for starter, item in zip(rows, found['items']):
                target, notes = brief(found, item['ref'], starter['answer'], starter.get('check', ''))
                if not target or target['mode'] != 'from_start' or target['item']['answer'] != starter['answer'] or target['skill']['subskill_id'] != skill:
                    wrong.append((skill, starter['problem'], notes))
                # A key that says something else never becomes a lesson.
                if intake.num(starter['answer']) is not None and brief(found, item['ref'], '987654', '987653 + 1 = 987654')[0]:
                    wrong.append((skill, starter['problem'], 'a wrong key got through'))
    assert not wrong, wrong


def test_the_working_ends_in_the_answer():
    for skill, _, starter in EVERY:
        problem, answer, working = starter['problem'], starter['answer'], starter.get('check')
        if intake.rounding_answer(problem) is not None:
            assert working is None and intake.rounding_answer(problem) == answer, problem
        elif intake.num(answer) is not None:
            assert check_fact(working) is True and working.endswith(f' = {answer}') and working.count('=') == 1, (skill, problem, working)
        else:
            # Put in order: the answer is a list, and the working is the same list with a sign between each two.
            listed = re.split(r'[;,] ', answer)
            assert len(listed) == 3 and check_fact(working) is True, (skill, problem, working)
            if skill != '6.NS.C.7-4':    # how far from 0, so the signs are dropped in the working
                assert re.split(' [<>] ', working) == [part.replace(',', '') for part in listed], (skill, problem, working)
            assert sorted(re.findall(r'-?\d[\d,]*\d(?:\.\d+)?(?:/\d+)?|-?\d+(?:\.\d+)?(?:/\d+)?', ' '.join(listed))) == sorted(listed), (skill, answer)
            assert all(part in problem for part in listed), (skill, problem)


def test_every_skill_with_something_to_work_out_has_three():
    starters = bank.starters()
    assert set(starters) == set(bank.skills())
    assert {skill for skill, rows in starters.items() if not rows} == NOTHING_TO_COMPUTE
    assert {skill: len(rows) for skill, rows in starters.items() if rows and len(rows) != 3} == {}
    for skill in ('3.OA.C.7-3', '4.NF.A.2-1', '4.NF.A.2-2', '4.NF.A.2-3'):
        assert followup.lesson_skill([skill]) == skill


def test_greatest_and_least_are_the_greatest_and_the_least():
    """What the arithmetic alone cannot say."""
    for skill, _, starter in EVERY:
        numbers = [int(n) for n in re.findall(r'\d+', starter['problem'])]
        if 'greatest common factor' in starter['problem']:
            assert int(starter['answer']) == math.gcd(*numbers), starter
        if 'least common multiple' in starter['problem']:
            assert int(starter['answer']) == math.lcm(*numbers), starter
        if 'use on the bottom for both' in starter['problem']:
            assert int(starter['answer']) == math.lcm(numbers[1], numbers[3]), starter
        if starter['problem'].startswith('What is the median of'):
            ordered = sorted(numbers)
            assert Fraction(starter['answer']) == Fraction(ordered[1] + ordered[2], 2) and len(ordered) == 4, starter


def test_starters_read_like_plain_problems():
    seen = {}
    for skill, _, starter in EVERY:
        problem = starter['problem']
        assert set(starter) <= {'problem', 'answer', 'check'}, starter
        assert len(problem) <= 120, (len(problem), problem)    # the lesson shows it whole above the board
        assert problem == problem.strip() and '  ' not in problem and not re.search(r'[{}_—–]|\.\.|\?\?|\?\.|!\.|,\.|,,|;;|undefined|null', problem), problem
        assert check.plain(problem) == problem and check.plain(starter['answer']) == starter['answer'], problem
        assert not re.search(r'\b(?:in square foot|1/\d+s)\b', problem), problem
        assert problem not in seen, (skill, seen[problem], problem)
        seen[problem] = skill


@pytest.mark.parametrize('skill,sign', [('K.OA.A.5-1', '+'), ('K.OA.A.5-2', '-'), ('2.NBT.B.5-1', '+'), ('2.NBT.B.5-2', '-'), ('2.NBT.B.7-1', '+'), ('2.NBT.B.7-2', '-'),
                                        ('3.NBT.A.2-1', '+'), ('3.NBT.A.2-2', '-'), ('4.NBT.B.4-1', '+'), ('4.NBT.B.4-2', '-'), ('6.NS.B.3-3', '÷')])
def test_a_lesson_on_adding_adds_and_one_on_subtracting_subtracts(skill, sign):
    for starter in bank.starters()[skill]:
        assert re.fullmatch(rf'[\d,.]+ {re.escape(sign)} [\d,.]+ = \?', starter['problem']), starter
