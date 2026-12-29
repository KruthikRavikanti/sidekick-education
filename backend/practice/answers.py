"""Whether an answer has the shape its element saves. The browser is never trusted to send a tidy one.

`accept(q, answer)` gives back the answer to check and keep, raises Unreadable for a number that is not one yet
("3/" or "1..2"), and raises ValueError for anything the element could not have sent.
"""
import re

from .check import NUMBER, value

CLOCK = re.compile(r'(1[0-2]|[1-9]):[0-5]\d')


class Unreadable(Exception):
    """A number tile answer that can't be read as a number."""


def _need(ok):
    if not ok:
        raise ValueError('not an answer this element could save')


def _whole(item, low, high):
    _need(isinstance(item, int) and not isinstance(item, bool) and low <= item <= high)
    return item


def _ids(entries):
    return {entry['id'] for entry in entries}


def _id_list(answer, allowed, count=None, unique=False):
    _need(isinstance(answer, list) and all(isinstance(item, str) and item in allowed for item in answer))
    _need(count is None or len(answer) == count)
    _need(not unique or len(set(answer)) == len(answer))
    return answer


def _numbers(answer, count):
    _need(isinstance(answer, list) and len(answer) == count and all(isinstance(item, str) and 0 < len(item) <= 24 for item in answer))
    if any(value(item) is None for item in answer):
        raise Unreadable()
    return answer


def _counts(answer, names, most=1000):
    _need(isinstance(answer, dict) and set(answer) == set(names))
    return {name: _whole(answer[name], 0, most) for name in names}


def accept(q, answer):
    kind, setup, right = q['element'], q['setup'], q['right']
    if kind == 'number_tiles':
        return _numbers(answer, len(setup['boxes']))
    if kind in NUMBER:
        return _numbers(answer, 1)
    if kind == 'fraction_bar':
        _need(isinstance(answer, dict) and set(answer) == {'cuts', 'colored'})
        cuts = _whole(answer['cuts'], 1, 24)
        return {'cuts': cuts, 'colored': _whole(answer['colored'], 0, cuts * setup['wholes'])}
    if kind in ('card_drop', 'bar_model', 'table_fill', 'number_sentence'):
        holes = {'card_drop': lambda: setup['blanks'], 'number_sentence': lambda: setup['slots'].count('___'),
                 'bar_model': lambda: sum(part['text'] is None for bar in setup['bars'] for part in bar['parts']),
                 'table_fill': lambda: sum(cell is None for row in setup['rows'] for cell in row)}[kind]()
        return _id_list(answer, _ids(setup['cards']), holes, unique=True)
    if kind == 'pattern_row':
        return _id_list(answer, _ids(setup['pieces']), setup['blanks'])
    if kind == 'put_in_order':
        return _id_list(answer, _ids(setup['cards']), len(setup['cards']), unique=True)
    if kind == 'tap_all':
        _need(answer)
        return _id_list(answer, _ids(setup['cards']), unique=True)
    if kind == 'tap_digit':
        _need(answer)
        return _id_list(answer, _ids(setup['digits']), unique=True)
    if kind in ('match_pairs', 'sort_bins'):
        cards, places = _ids(setup['left' if kind == 'match_pairs' else 'cards']), _ids(setup['right' if kind == 'match_pairs' else 'bins'])
        _need(isinstance(answer, dict) and set(answer) == cards and all(isinstance(item, str) and item in places for item in answer.values()))
        return answer
    if kind == 'cards_on_line':
        _need(isinstance(answer, dict) and set(answer) == _ids(setup['cards']))
        low, high = value(setup['from']), value(setup['to'])
        _need(all(isinstance(item, str) and len(item) <= 24 and value(item) is not None and low <= value(item) <= high for item in answer.values()))
        return answer
    if kind == 'hundred_chart':
        _need(isinstance(answer, list) and answer and len(set(map(str, answer))) == len(answer))
        return [_whole(item, setup['first'], setup['last']) for item in answer]
    if kind == 'one_each':
        _need(isinstance(answer, list) and len(answer) == setup['count'])
        return [_whole(item, 0, setup['pile']) for item in answer]
    if kind == 'split':
        _need(isinstance(answer, list) and len(answer) == 2)
        return [_whole(item, 0, setup['total']) for item in answer]
    if kind == 'share':
        _need(isinstance(answer, dict) and set(answer) == {'each', 'left'} and isinstance(answer['each'], list) and len(answer['each']) <= setup['total'])
        each, left = [_whole(item, 0, setup['total']) for item in answer['each']], _whole(answer['left'], 0, setup['total'])
        _need(sum(each) + left == setup['total'])
        # A bag the child added and left empty was never used.
        return {'each': [item for item in each if item] if setup['canAdd'] else each, 'left': left}
    if kind == 'array':
        _need(isinstance(answer, list) and len(answer) == 2)
        return [_whole(answer[0], 1, setup['mostRows']), _whole(answer[1], 1, setup['mostAcross'])]
    if kind == 'cube_box':
        _need(isinstance(answer, list) and len(answer) == 3)
        return [_whole(answer[0], 1, setup['mostLong']), _whole(answer[1], 1, setup['mostWide']), _whole(answer[2], 1, setup['mostTall'])]
    if kind == 'clock':
        _need(isinstance(answer, str) and CLOCK.fullmatch(answer))
        return answer
    if kind == 'fold_line':
        return _whole(answer, 0, 179)
    if kind == 'bar_graph':
        return _counts(answer, setup['bars'], setup['most'])
    if kind == 'dot_plot':
        return _counts(answer, list(right), 20)
    if kind == 'chance':
        return _counts(answer, setup['colors'], 60)
    if kind == 'grid_points':
        _need(isinstance(answer, list) and len(answer) == setup['points'] and all(isinstance(point, list) and len(point) == 2 for point in answer))
        return [[_whole(at, setup['from'], setup['to']) for at in point] for point in answer]
    if kind == 'inequality_line':
        _need(isinstance(answer, dict) and set(answer) == {'at', 'dot', 'side'} and answer['dot'] in ('open', 'filled') and answer['side'] in ('left', 'right'))
        return {**answer, 'at': _whole(answer['at'], setup['from'], setup['to'])}
    if kind == 'sticks':
        _need(isinstance(answer, dict) and set(answer) == set(right) and isinstance(answer['closed'], bool))
        return {**answer, 'sides': _whole(answer['sides'], 0, setup['sticks']), **({'corners': _whole(answer['corners'], 0, setup['balls'])} if 'corners' in answer else {})}
    if kind == 'place_it':
        _need(isinstance(answer, str) and answer in _ids(setup['spots']))
        return answer
    raise ValueError(f'unknown element {kind}')
