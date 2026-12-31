"""Looking back: what a child sees before a lesson starts, so they know which problem it is about.

The problem as it was, what they said, and what went wrong when code knows it, in words for a child:

    {'from': 'Equal groups, Dec 30', 'problem': '…', 'picture': 'data:…', 'said': '45', 'steps': ['9 × 5'], 'what': 'It looks like you added. …'}

Worked out from what is stored each time a lesson is shown, so lessons made before this have it too. No model is asked. What
went wrong is only ever said when the answer is exactly what that mistake gives (engine/intake.py); otherwise it says what
can be seen from the two answers. The right answer is never given away here: finding it is what the lesson is for.
"""
import base64
import re
from datetime import date

from backend.gap.config import CONFIG
from . import need
from .engine.intake import num, same
from .frame import ROOT
from .library import decode

# What the child did, by the mistake's name (engine/intake.py), then what the problem asks for.
_WHAT = {
    'rounded_down': 'It looks like you kept the front digits and dropped the rest. Check which round number is closer.',
    'rounded_up': 'It looks like you went up to the next round number. Check which one is closer.',
    'rounded_to_another_place': 'It looks like you rounded to a different place than the one it asks for.',
    'median_for_mean': 'It looks like you found the middle number. This one asks for the mean.',
    'did_not_share_out': 'It looks like you added them all up. There is one more step: share it out.',
    'range_for_mean': 'It looks like you found the gap from smallest to biggest. This one asks for the mean.',
    'mode_for_mean': 'It looks like you picked the number that comes up most. This one asks for the mean.',
    'did_not_sort': 'It looks like you took the middle number before putting them in order.',
    'mean_for_median': 'It looks like you found the mean. This one asks for the middle number.',
    'biggest_for_range': 'It looks like you gave the biggest number. This one asks for the gap from smallest to biggest.',
    'added_for_range': 'It looks like you added the biggest and the smallest. This one asks for the gap between them.',
    'median_for_mode': 'It looks like you found the middle number. This one asks which number comes up most.',
    'mean_for_mode': 'It looks like you found the mean. This one asks which number comes up most.',
    'percent_as_whole_number': 'It looks like you used the percent as a whole number. Percent means out of a hundred.',
    'divided_by_the_percent': 'It looks like you divided by the percent. Percent means out of a hundred.',
    'took_the_percent_away': 'It looks like you took the percent away as a number. A percent is a part of the amount.',
    'divided_by_ten': 'It looks like you divided by ten. Percent means out of a hundred.',
    'same_operation': 'It looks like you did the same thing again. To find the letter, undo it.',
    'subtracted_the_number_in_front': 'It looks like you took away the number next to the letter. A number next to a letter means times.',
    'times_the_small_number': 'It looks like you multiplied by the small raised number. It tells how many times to use the big number.',
    'added_the_small_number': 'It looks like you added the small raised number. It tells how many times to use the big number.',
    'added_tops_and_bottoms': 'It looks like you added the tops and added the bottoms. The bottom number is the size of the pieces.',
    'subtracted_tops_and_bottoms': 'It looks like you took away the tops and the bottoms. The bottom number is the size of the pieces.',
    'cross_multiplied': 'It looks like you multiplied corner to corner. This one goes straight across.',
    'kept_the_bottom_number': 'It looks like you multiplied the tops and kept the bottom. The bottoms get multiplied too.',
    'did_not_flip': 'It looks like you multiplied. This one needs dividing by a fraction.',
    'longer_is_bigger': 'It looks like you picked the one with more digits. More digits does not always mean bigger.',
    'shorter_is_bigger': 'It looks like you picked the one with fewer digits. Fewer digits does not always mean bigger.',
    'skipped_the_brackets': 'It looks like you went from left to right. The part in brackets comes first.',
    'left_to_right': 'It looks like you went from left to right. Times and divide come first.',
    'zeros_on_the_end': 'It looks like you put a zero on the end. After a decimal point, that does not change the number.',
    'slid_the_other_way': 'It looks like the digits moved the wrong way.',
    'one_place_short': 'It looks like the digits needed to move one more place.',
    'one_place_too_far': 'It looks like the digits moved one place too far.',
    'lined_up_on_the_right': 'It looks like you lined up the last digits. Line up the decimal points.',
    'minus_a_negative': 'It looks like you took the number away. Taking away a negative is different.',
    'sign_the_other_way': 'You have the right size. The sign goes the other way.',
    'added_the_sizes': 'It looks like you added the two sizes. The signs tell which way to move.',
    'did_not_halve': 'It looks like you found the whole box. A triangle is only part of it.',
    'added_the_sides': 'It looks like you added the sides. This one asks for the space inside.',
    'bigger_denominator': 'It looks like you picked the bigger bottom number. More pieces means smaller pieces.',
    'smaller_numerator': 'It looks like you picked the one with fewer pieces. The pieces are the same size.',
    'perimeter_instead': 'It looks like you added up the edge. This one asks for the space inside.',
    'added_two_sides': 'It looks like you added the two sides. This one asks for the space inside.',
    'area_instead': 'It looks like you found the space inside. This one asks for the edge around.',
    'smaller_fraction_first': 'It looks like you took the smaller fraction from the bigger one. The order matters here.',
    'smaller_from_larger': 'It looks like you took the smaller digit from the bigger one each time. The order matters here.',
    'tens_not_reduced': 'It looks like you traded a ten, and still counted it.',
    'no_carry': 'It looks like a ten got left behind when you added.',
    'wrote_both_digits': 'It looks like you wrote every sum in full. The ten moves over to the next place.',
    'wrote_each_product': 'It looks like you wrote every times answer in full. The tens move over to the next place.',
    'one_group_off': 'So close! It looks like you counted one group too many or too few.',
    'place_value_dropped': 'It looks like you used the tens digit as ones. That digit means tens.',
}
_DID = {'added': 'added', 'subtracted': 'took away', 'multiplied': 'multiplied', 'divided': 'divided'}
_ASKS = {'adding': 'adding', 'subtracting': 'taking away', 'multiplying': 'multiplying', 'dividing': 'dividing'}
_SWAP = re.compile(r'^(added|subtracted|multiplied|divided)\b.*?\b(?:instead of|where the problem needs) (adding|subtracting|multiplying|dividing)\b')


def known(slip):
    """What the child did, from a mistake code is sure of: (name, words). None when there are no child's words for it."""
    name, words = slip
    if name in _WHAT:
        return _WHAT[name]
    if name == 'two_sides_only':
        return 'It looks like you used two sides. This one needs all of them.'
    if name == 'left_an_amount_out':
        found = re.match(r'left one amount out of the working: the (.+?) \(', words)
        return f'It looks like you left out the {found[1]}. This one needs every number.' if found else None
    swap = _SWAP.match(words)
    return f'It looks like you {_DID[swap[1]]}. This one needs {_ASKS[swap[2]]}.' if swap else None


def seen(said, answer):
    """What anyone can see from the two answers, when the mistake itself is not known."""
    mine, right = num(said), num(answer)
    if mine is None or right is None or mine == right or mine < 0 or right <= 0:
        return 'That is not it yet. Let’s find out why.'
    if len(str(mine)) > 1 and mine.denominator == right.denominator == 1 and str(mine) == str(right)[::-1]:
        return 'So close! It looks like the digits switched places.'
    size = 'big' if mine > right else 'small'
    if max(mine, right) >= 2 * min(mine, right):
        return f'That is much too {size}. Let’s find out why.'
    return f'That is a little too {size}. Let’s find out why.' if abs(mine - right) * 10 <= right else f'That is too {size}. Let’s find out why.'


def _picked(question, kept):
    """For "tap everything that…": the one card the lesson is about, picked or left out."""
    from backend.practice import check
    right = question['right']
    extra = next((card for card in kept if card not in right), None)
    name = 'this one' if _card(question, kept).get('picture') else f"“{check.plain(_card(question, kept).get('text')).strip(' .')}”"
    return f'You picked {name}, and it does not belong.' if extra else f'You left out {name}, and it belongs.'


def _card(question, kept):
    """The one card a lesson on this puzzle is about, the same one check.missed picks: its words, or its picture."""
    right, kind = question['right'], question['element']
    if kind == 'tap_all':
        picked, side = next((card for card in kept if card not in right), None) or next((card for card in right if card not in kept), None), 'cards'
    elif kind in {'match_pairs', 'sort_bins'}:
        picked, side = next((card for card in right if kept.get(card) != right[card]), None), 'left' if kind == 'match_pairs' else 'cards'
    else:
        return {}
    return next((card for card in question['setup'].get(side) or [] if card['id'] == picked), {})


def _parts(question, kept):
    """For a puzzle with several cards to place: what the missed one needs, and how many the child got right."""
    right, kind = question.get('right'), question.get('element')
    if kind == 'put_in_order' and len(right) == len(kept):
        return f'You put {len(right)} in a row, and {sum(a != b for a, b in zip(right, kept))} of them need to move.'
    if kind not in {'match_pairs', 'sort_bins'} or not isinstance(right, dict) or not isinstance(kept, dict):
        return None
    good = sum(kept.get(card) == place for card, place in right.items())
    first = 'These two do not go together.' if kind == 'match_pairs' else 'This one goes in another group.'
    return f'{first} You got {"the other one" if good == 1 and len(right) == 2 else f"{good} of the {len(right)}"} right.' if good else first


def _picture(name):
    """A puzzle's picture, inside the page: a lesson's page never asks the network for anything."""
    name = str(name or '')
    if not re.fullmatch(r'pictures/[\w-]+\.svg', name):
        return None
    try:
        return 'data:image/svg+xml;base64,' + base64.b64encode((ROOT / 'public/practice' / name).read_bytes()).decode('ascii')
    except OSError:
        return None


def _day(at):
    day = date.fromisoformat(CONFIG.date(at)) if at else None
    return f'{day:%b}\u00a0{day.day}' if day else None


def _short(text, most):
    text = re.sub(r'\s+', ' ', str(text or '')).strip()
    return text if len(text) <= most else text[:most].rsplit(' ', 1)[0].rstrip(' ,;.') + '…'


def recap(conn, lesson, script):
    """What to look back at before this lesson, or None when the lesson says nothing about where it came from."""
    source = script.get('source')
    if not isinstance(source, dict):
        return None
    problem, said, answer = str(source.get('problem') or ''), str(source.get('kid_answer') or ''), str(source.get('answer') or '')
    name, at, steps, choices, question, kept, tapped, shown = None, None, [], [], {}, None, None, None
    if lesson['practice_test_id']:
        from backend.practice import check
        from backend.practice.service import _title
        test = conn.execute('SELECT * FROM practice_tests WHERE id=? AND kid_id=?', (lesson['practice_test_id'], lesson['kid_id'])).fetchone()
        name, at = (_title(test), test['finished_at']) if test else (None, None)
        position = str(lesson['problem_id'] or '').rpartition(':')[2]
        row = conn.execute('SELECT * FROM practice_answers WHERE test_id=? AND position=?', (lesson['practice_test_id'], int(position))).fetchone() if position.isdigit() else None
        if row and row['result'] == 'wrong':
            question, kept = decode(row['question_json'], {}) or {}, decode(row['answer_json'])
            try:
                miss = check.missed(question, kept)
                problem, said, answer = miss['problem'], miss['kid_answer'], miss['answer']
                if question['element'] == 'tap_all':   # no child said "No": they left a card out
                    problem, said, tapped = check.plain(question['prompt']), '', _picked(question, kept)
                shown = _card(question, kept).get('picture')
                if shown and question['element'] != 'tap_all':   # the card itself is shown, not a note on what is on it
                    problem = check.plain(question['prompt']) + (f" {' or '.join(place['text'] for place in question['setup']['bins'])}?" if question['element'] == 'sort_bins' else '')
            except (AttributeError, IndexError, KeyError, StopIteration, TypeError, ValueError):   # an answer kept in an old shape: the lesson's own words do
                question, tapped, shown = {}, None, None
    else:
        upload = conn.execute('SELECT created_at FROM homework_uploads WHERE id=?', (lesson['upload_id'],)).fetchone()
        at = upload['created_at'] if upload else None
        row = conn.execute('SELECT extraction_json FROM homework_problems WHERE id=? AND kid_id=?', (lesson['problem_id'], lesson['kid_id'])).fetchone()
        read = (decode(row['extraction_json'], {}) or {}) if row else {}
        words = lambda part: str((part or {}).get('text') or '').strip() if isinstance(part, dict) else ''
        problem = words(read.get('question')) or problem
        work = read.get('student_work') or {}
        steps = [words(step) for step in work.get('steps') or [] if words(step) and not step.get('uncertain')]
        choices = [f"{words(choice.get('label'))} {words(choice.get('text'))}".strip() for choice in read.get('answer_choices') or [] if isinstance(choice, dict)]
    if source.get('open'):
        what, said, steps = 'This is a new one. Let’s work it out together.' if lesson['practice_test_id'] else 'Let’s work this one out together.', '', []
    elif source.get('right'):
        what = 'You got this one right! Now let’s take it one step further.'
    else:
        fact = next((str(fact) for fact in script.get('facts') or [] if re.search('[=≈]', str(fact)) and same(re.split('[=≈]', str(fact))[-1].strip(), answer)), '')
        slips = need.slips_in(problem, said, answer, fact)
        what = tapped or (known(slips[0]) if slips else None) or (_parts(question, kept) if question else None) or seen(said, answer)
    if len(said) <= 2 and choices:   # a letter alone says nothing without what it stands for
        said = next((choice for choice in choices if re.match(rf'\W*{re.escape(said)}\W', choice + ' ', re.I)), said)
    return {'from': ', '.join(part for part in (name, _day(at)) if part), 'problem': _short(problem, 260), 'picture': _picture(shown or question.get('picture')),
            'choices': [_short(choice, 60) for choice in choices[:6]], 'said': _short(said, 140),
            'steps': [_short(step, 60) for step in steps[:3] if not same(step, said)], 'what': what}
