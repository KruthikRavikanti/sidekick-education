"""What a lesson is about, in a child's words.

A problem is sorted by its question: "8 pounds shared among 5 shelters, then 1 1/4 more" is an adding and taking away
word problem. What the child needs can be something else: this one took 5 away where the problem shares. When code has
confirmed the mistake (engine/intake.py: the child's answer is exactly what that mistake gives), the lesson, its label
and its trick are about the mistake. The question's own skill still counts what the child got right.

Nothing here calls a model. A mistake code does not know leaves the question's skill as it is.
"""
import re

from .engine import intake

# "added instead of multiplying", "subtracted where the problem needs dividing": the operation used, then the one needed.
_SWAP = re.compile(r'^(added|subtracted|multiplied|divided)\b.*?\b(?:instead of|where the problem needs) (adding|subtracting|multiplying|dividing)\b')
_USED = {'added': 'not adding', 'subtracted': 'not taking away', 'multiplied': 'not multiplying', 'divided': 'not dividing'}
_NEEDED = {'adding': 'Adding', 'subtracting': 'Taking away', 'multiplying': 'Multiplying', 'dividing': 'Dividing'}
# Sharing out ("how much does each one get?"), as against finding how many groups ("how many bags of 5?").
# "Split between 4 friends" and "split into 4 equal parts" share out. "Split into 3 foot pieces" asks how many fit.
_SHARING = re.compile(r'\b(shar(e|es|ed|ing)|equally|evenly|among|split\b(?=[^.?!]*\bbetween\b|\s+(up\s+)?into\s+\w+\s+equal\b|\s+\w+\s+ways\b)|how (much|many)\b[^.?!]*\beach)\b', re.I)

# The rest by the slip's name. Each says what to do, never what the child did badly.
_LABELS = {
    'rounded_down': 'Rounding to the closest number', 'rounded_up': 'Rounding to the closest number',
    'rounded_to_another_place': 'Rounding to the place it asks for',
    'median_for_mean': 'Finding the mean, not the middle', 'did_not_share_out': 'Add them up, then share equally',
    'range_for_mean': 'Finding the mean, not the range', 'mode_for_mean': 'Finding the mean, not the mode',
    'did_not_sort': 'Put the numbers in order first', 'mean_for_median': 'Finding the middle, not the mean',
    'biggest_for_range': 'Range: biggest take away smallest', 'added_for_range': 'Range: biggest take away smallest',
    'median_for_mode': 'Finding the number that comes up most', 'mean_for_mode': 'Finding the number that comes up most',
    'percent_as_whole_number': 'Percent means out of a hundred', 'divided_by_the_percent': 'Percent means out of a hundred',
    'took_the_percent_away': 'A percent is a part, not an amount', 'divided_by_ten': 'Percent means out of a hundred',
    'same_operation': 'Undo it to find the letter', 'subtracted_the_number_in_front': 'A number next to a letter means times',
    'times_the_small_number': 'What the small raised number means', 'added_the_small_number': 'What the small raised number means',
    'added_tops_and_bottoms': 'Make the pieces the same size first', 'subtracted_tops_and_bottoms': 'Make the pieces the same size first',
    'cross_multiplied': 'Multiply tops, then bottoms', 'kept_the_bottom_number': 'Multiply the bottoms too',
    'did_not_flip': 'Dividing by a fraction',
    'longer_is_bigger': 'Comparing decimals place by place', 'shorter_is_bigger': 'Comparing decimals place by place',
    'skipped_the_brackets': 'Do the brackets first', 'left_to_right': 'Times and divide come first',
    'zeros_on_the_end': 'Multiplying by ten moves the digits', 'slid_the_other_way': 'Which way the digits move',
    'one_place_short': 'How many places the digits move', 'one_place_too_far': 'How many places the digits move',
    'lined_up_on_the_right': 'Line up the decimal points',
    'minus_a_negative': 'Taking away a negative adds', 'sign_the_other_way': 'Which side of zero it lands on',
    'added_the_sizes': 'Which way to move from zero',
    'did_not_halve': 'A triangle is half of the box', 'added_the_sides': 'Area is the space inside',
    'bigger_denominator': 'More pieces means smaller pieces', 'smaller_numerator': 'Which fraction is bigger',
    'perimeter_instead': 'The space inside, not the edge', 'added_two_sides': 'Area: multiply the sides',
    'area_instead': 'The edge around, not the space inside',
    'smaller_fraction_first': 'Break open a whole when you need pieces',
    'smaller_from_larger': 'Trade a ten when you need more ones', 'tens_not_reduced': 'After a trade, one less ten',
    'no_carry': 'Carry the ten', 'wrote_both_digits': 'Carry the ten', 'wrote_each_product': 'Carry the ten',
    'one_group_off': 'Counting every group', 'place_value_dropped': 'The tens digit means tens',
    'left_an_amount_out': 'Use every number in the problem',
}


def label_for(slip, problem=''):
    """The mistake as what to learn, in a few plain words, or None when code has no words for it. `slip` is (name, words)."""
    name, words = slip
    bottoms = re.findall(r'\d+\s*/\s*(\d+)', problem)
    if name in {'added_tops_and_bottoms', 'subtracted_tops_and_bottoms'} and len(bottoms) > 1 and len(set(bottoms)) == 1:
        return 'Count the pieces, keep their size'   # 1/5 + 2/5: the pieces are the same size already
    if name in _LABELS:
        return _LABELS[name]
    if name == 'two_sides_only':
        return 'Use all three sides' if 'three' in words else 'Add all four sides'
    swap = _SWAP.match(words)
    if not swap:
        return None
    used, needed = swap.groups()
    first = 'Sharing equally' if needed == 'dividing' and _SHARING.search(problem) else _NEEDED[needed]
    return f'{first}, {_USED[used]}'


_COVERS = {'dividing': r'divid|division|quotient|shar(e|ing)|four operations', 'multiplying': r'multipl|product|equal.groups|times as many|four operations'}


def skill_for(row, slip, problem='', check=''):
    """The skill the mistake is about. The question's own skill, except when the child chose another operation in a word
    problem and the question's skill does not teach the one it needed: then the skill where that operation is learned."""
    own = row['subskill_id']
    swap = _SWAP.match(slip[1]) if slip else None
    if not swap or 'where the problem needs' not in slip[1] or swap[2] not in _COVERS:
        return own
    if re.search(_COVERS[swap[2]], f"{row.get('skill', '')} {row.get('subskill', '')}".lower()):
        return own
    sign = '÷' if swap[2] == 'dividing' else '×'
    amount = r'(\d+ \d+/\d+|\d+/\d+|\d+(?:\.\d+)?)'
    # "8 / 5" with spaces is a division, "8/5" is one number
    found = re.search(amount + r'\s*' + (r'(?:÷|(?<=\s)/(?=\s))' if sign == '÷' else '[×x*]') + r'\s*' + amount, re.split('[=≈]', check)[0])
    if not found:
        return own
    a, b = found.groups()
    decimal, fraction, sharing = '.' in a + b, '/' in a + b, bool(_SHARING.search(problem))
    if swap[2] == 'dividing':
        if fraction:
            picked = '5.NF.B.7-3' if all(re.fullmatch(r'1/\d+|\d+', part) for part in (a, b)) else '6.NS.A.1-3'
        elif decimal:
            picked = '5.NBT.B.7-3'
        elif intake.num(b) and (intake.num(a) / intake.num(b)).denominator != 1:
            picked = '5.NF.B.3-2'
        else:
            picked = '3.OA.A.2-1' if sharing else '3.OA.A.2-2'
    else:
        picked = '5.NF.B.6-1' if fraction else '5.NBT.B.7-2' if decimal else '3.OA.A.3-1'
    return picked if picked in intake.skill_rows() else own


def slips_in(problem, kid_answer, answer='', check=''):
    """The mistakes that give exactly what the child wrote, as [(name, words)]: the same two looks a lesson takes."""
    return intake.slips(str(problem), str(kid_answer)) or (intake.check_slips(str(check), str(kid_answer), str(answer)) if check else [])


def describe(row, slips, problem='', check=''):
    """{skillId, label, slip} for one missed problem on the skill `row`: `slips` is what code confirmed, maybe nothing.
    `slip` is None when the mistake is not known, and the label is then the question's own skill."""
    slip = slips[0] if slips else None
    label = label_for(slip, problem) if slip else None
    if not label:
        return {'skillId': row['subskill_id'], 'label': str(row.get('subskill') or ''), 'slip': slip[1] if slip else None}
    return {'skillId': skill_for(row, slip, problem, check), 'label': label, 'slip': slip[1]}


def of_brief(brief):
    """The need a lesson's brief was picked for, or None when the lesson is not built on something the child missed."""
    if brief.get('mode'):
        return None
    item = brief.get('item') or {}
    problem, check = str(item.get('problem') or ''), str(item.get('check') or '')
    row = intake.skill_rows().get((brief.get('skill') or {}).get('subskill_id'))
    return describe(row, slips_in(problem, item.get('kid_answer') or '', item.get('answer') or '', check), problem, check) if row else None
