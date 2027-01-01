"""How to talk to this child: words, sentence length, steps and pictures by the child's own grade, not the grade of the skill.

The same problem can be on a fourth grader's page and on a seventh grader's. The math stays the same and the telling does not. The
child's grade is the only thing about the child that goes to the writer.
"""
GRADES = ['K'] + [str(n) for n in range(1, 13)]

# (up to this grade, words in a sentence, never over, steps in the plan, how to talk)
_BANDS = [
    (1, 9, 12, '2', 'Words a five or six year old says out loud. One tiny idea in a sentence. A picture leads, also when the way is written work: the written line stands beside it. Count things, do not name rules.'),
    (3, 11, 14, '2 or 3', 'Everyday words. Say "top" and "bottom", "times", "share", "how many are left". A math word from the page is said once with what it means ("the product, the answer when you multiply").'),
    (5, 13, 16, '3', 'Plain words with the math words of the page. Say "top" and "bottom" beside numerator and denominator when the page uses those. One reason in a short sentence.'),
    (8, 16, 19, '3 or 4', 'The math words the page uses, with short sentences. Talk to them like someone who can do this, never like a little child.'),
    (12, 18, 22, '3 or 4', 'The usual math words. Short and direct, with no cheering and no baby talk.'),
]


def rank(grade):
    grade = str(grade or '').strip().upper()
    return GRADES.index(grade) if grade in GRADES else None


def level(kid_grade, skill_grade=''):
    """{kid_grade, words, never_over, plan_steps, how, problem_is}, or None when neither grade is known."""
    kid, skill = rank(kid_grade), rank(skill_grade)
    at = kid if kid is not None else skill
    if at is None:
        return None
    _, words, never, steps, how = next(band for band in _BANDS if at <= band[0])
    out = {'kid_grade': GRADES[at], 'words': words, 'never_over': never, 'plan_steps': steps, 'how': how}
    if kid is not None and skill is not None and skill != kid:
        out['problem_is'] = ('above their grade: keep their problem, and make each step smaller. Do the first move with tiny numbers in one sentence before theirs if it helps'
                             if skill > kid else 'below their grade: keep it short, and never talk down to them')
    return out
