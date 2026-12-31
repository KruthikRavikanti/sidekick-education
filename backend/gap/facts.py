"""The skill of a problem that is only two whole numbers and a sign: "45 ÷ 5 =", "403 - 187".

The words of such a problem say almost nothing to match a skill by, so the reply is often "no skill" or a skill about
another sign (45 ÷ 5 filed under times facts). The sign and the size of the numbers settle it, so code does. It steps in
only then: a skill the page is clearly about, picked for the same sign, is left alone.
"""
import re

_BARE = re.compile(r'^\s*(?:\(?[0-9a-z]{1,2}[.)]\s+)?(\d[\d,]*)\s*([+\-−–×x*·÷]|(?<=\s)/(?=\s))\s*(\d[\d,]*)\s*(?:=\s*[_?□.\s]*)?$', re.I)
_SIGN = {'+': '+', '-': '-', '−': '-', '–': '-', '×': '×', 'x': '×', '*': '×', '·': '×', '÷': '÷', '/': '÷'}
# Directions that ask for something else than the answer: then the numbers alone do not say which skill it is.
_ANOTHER_JOB = re.compile(r'estimat|round|about how|compar|draw|model|explain|check|regroup\w* or not|remainder|partial|area|property|fact famil|number line', re.I)
_ABOUT = {'×': re.compile(r'multipl|times|product|factor|equal groups|array|skip.count|\bx\b|×', re.I), '÷': re.compile(r'divi|quotient|shar|remainder|how many groups|\d / \d|÷', re.I)}
_TIMES_FACTS = {'3.OA.C.7-1', '3.OA.C.7-2', '3.OA.C.7-3'}   # "Know facts for 7, 8, 9" is about times facts, and does not say so


def read(problem):
    """(a, sign, b) of a problem that is nothing but two whole numbers and a sign, or None."""
    question = problem.get('question') or {}
    found = _BARE.match(str(question.get('text') or '')) if not question.get('uncertain') else None
    return (int(found[1].replace(',', '')), _SIGN[found[2].lower()], int(found[3].replace(',', ''))) if found else None


def skill_for(problem, context=(), grade=''):
    """The skill id, or None when the problem is more than two numbers and a sign, or the page asks for something else."""
    found = read(problem)
    if not found or any(_ANOTHER_JOB.search(str(((entry or {}).get('content') or {}).get('text') or '')) for entry in context or ()):
        return None
    (a, sign, b), low = found, min(found[0], found[2])
    high, young = max(a, b), str(grade) in {'K', '1'}
    if sign == '×':
        if high <= 10:
            return '3.OA.C.7-1' if {a, b} & {0, 1, 2, 5, 10} else '3.OA.C.7-2' if {a, b} & {3, 4, 6} else '3.OA.C.7-3'
        if low <= 9:
            return '3.NBT.A.3-1' if high % 10 == 0 and high <= 90 else '4.NBT.B.5-1'
        return '4.NBT.B.5-2' if high <= 99 else '5.NBT.B.5-1'
    if sign == '÷':
        if not b:
            return None
        if b <= 10 and a <= 10 * b and a % b == 0:
            return '3.OA.C.7-4'
        if b <= 9:
            return '4.NBT.B.6-1' if a % b == 0 else '4.NBT.B.6-3'
        return '5.NBT.B.6-1' if b <= 99 and a <= 9999 else '6.NS.B.2-1'
    top, plus = a + b if sign == '+' else a, sign == '+'
    if top <= 5 and young:
        return 'K.OA.A.5-1' if plus else 'K.OA.A.5-2'
    if top <= 10:
        return '1.OA.C.6-1'
    if top <= 20 and high <= (9 if plus else 20):
        return ('1.OA.C.6-2' if plus else '1.OA.C.6-4') if young else ('2.OA.B.2-1' if plus else '2.OA.B.2-2')
    if top <= 100 and young and plus:
        return '1.NBT.C.4-2' if low % 10 == 0 else '1.NBT.C.4-1' if low <= 9 else '1.NBT.C.4-3'
    if top <= 100:
        return '1.NBT.C.6-1' if young and not a % 10 and not b % 10 else '2.NBT.B.5-1' if plus else '2.NBT.B.5-2'
    if top <= 1000:
        return ('2.NBT.B.7-1' if plus else '2.NBT.B.7-2') if young or str(grade) == '2' else ('3.NBT.A.2-1' if plus else '3.NBT.A.2-2')
    return '4.NBT.B.4-1' if plus else '4.NBT.B.4-2'


def about_another_sign(problem, skill):
    """Whether a picked skill is surely not about this times or divide problem ("45 ÷ 5" under times facts)."""
    found = read(problem)
    if not found or found[1] not in _ABOUT:
        return False
    if skill.get('id') in (_TIMES_FACTS if found[1] == '÷' else {'3.OA.C.7-4'}):
        return True
    mine, other = _ABOUT[found[1]], _ABOUT['÷' if found[1] == '×' else '×']
    name = str(skill.get('subskill') or '')
    return not mine.search(name) and bool(other.search(name) or not mine.search(str(skill.get('skill') or '')))
