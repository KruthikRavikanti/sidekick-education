"""A problem that is only two whole numbers and a sign gets its skill from code when the reply has none, or one for another sign."""
import asyncio
from types import SimpleNamespace

import pytest

from backend.gap import facts
from backend.gap.catalog import seed_catalog
from backend.gap.homework import map_content, retrieve_candidates
from backend.gap.homework_models import MappingDecision
from backend.lessons.engine.intake import skill_rows


def problem(text, uncertain=False):
    return {'question': {'text': text, 'uncertain': uncertain}}


def directions(text):
    return [{'id': 'sidekick:worksheet-directions', 'content': {'text': text}}]


@pytest.mark.parametrize('text,grade,skill', [
    ('45 ÷ 5 =', '3', '3.OA.C.7-4'), ('84 ÷ 6', '4', '4.NBT.B.6-1'), ('3) 85 ÷ 6 = ___', '4', '4.NBT.B.6-3'), ('45 / 5', '3', '3.OA.C.7-4'), ('1,248 ÷ 24 =', '5', '5.NBT.B.6-1'),
    ('7 × 8 =', '3', '3.OA.C.7-3'), ('6 x 7 =', '3', '3.OA.C.7-2'), ('5 * 9', '3', '3.OA.C.7-1'), ('4 × 60 =', '3', '3.NBT.A.3-1'), ('23 × 14 =', '4', '4.NBT.B.5-2'),
    ('2 + 3 =', 'K', 'K.OA.A.5-1'), ('8 + 6 =', '1', '1.OA.C.6-2'), ('8 + 6 =', '2', '2.OA.B.2-1'), ('403 - 187 =', '3', '3.NBT.A.2-2'), ('34 + 28 =', '2', '2.NBT.B.5-1'), ('12,040 − 3,875', '4', '4.NBT.B.4-2'),
])
def test_the_sign_and_the_size_settle_the_skill(text, grade, skill):
    assert facts.skill_for(problem(text), grade=grade) == skill and skill in skill_rows()


@pytest.mark.parametrize('text', ['3/4', '45 ÷ 5 = 9 R 0', '12 shared by 4', '3 + 4 + 5 =', '1/2 + 1/4 =', '4.5 ÷ 5 =', '? ÷ 5 = 9', '8 ÷ 0 =', 'Round 45 to the nearest ten'])
def test_anything_more_than_two_numbers_and_a_sign_is_left_to_the_match(text):
    assert facts.skill_for(problem(text), grade='4') is None


def test_directions_that_ask_for_something_else_leave_it_to_the_match_too():
    assert facts.skill_for(problem('48 ÷ 6 ='), directions('Estimate each answer.'), '4') is None
    assert facts.skill_for(problem('48 ÷ 6 ='), directions('Solve.'), '4') == '3.OA.C.7-4'
    assert facts.skill_for(problem('48 ÷ 6 =', uncertain=True), grade='4') is None


def pick(security, text, reply, grade='4', confidence=.95):
    """What a problem is filed under when the model answers `reply`."""
    async def map_problem(*_):
        return MappingDecision(subskill_id=reply, confidence=confidence, explanation='')
    seen = problem(text)
    return asyncio.run(map_content(seen, [], grade, retrieve_candidates(security, 'math', grade, seen), SimpleNamespace(map_problem=map_problem))).subskill_id


def test_no_skill_or_a_skill_for_another_sign_is_put_right_and_a_fitting_one_stays(security_context):
    seed_catalog(security_context.db)
    assert pick(security_context, '45 ÷ 5 =', None) == '3.OA.C.7-4'
    assert pick(security_context, '84 ÷ 6 =', '3.OA.C.7-1') == '4.NBT.B.6-1'
    assert pick(security_context, '84 ÷ 6 =', '4.NBT.B.6-2') in {'4.NBT.B.6-2', '4.NBT.B.6-1'}
    assert pick(security_context, 'What is a prime number?', None) is None
    rows = skill_rows()
    fits = lambda text, skill: not facts.about_another_sign(problem(text), {**rows[skill], 'id': skill})
    assert fits('48 ÷ 6 =', '3.OA.B.6-1') and fits('48 ÷ 6 =', '3.OA.A.2-2') and fits('48 ÷ 6 =', '4.NBT.B.6-2') and not fits('48 ÷ 6 =', '3.OA.C.7-3')
    assert fits('6 × 7 =', '3.OA.C.7-2') and fits('6 × 7 =', '3.OA.B.5-3') and not fits('6 × 7 =', '3.OA.C.7-4') and not fits('6 × 7 =', '2.NBT.B.5-1')
    assert fits('8 + 6 =', '1.OA.C.6-3')   # adding and taking away: the reply is left alone
