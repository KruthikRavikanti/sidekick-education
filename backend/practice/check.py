"""Checks one answer, and puts it into words. Tried on every question in questions.json.

is_right(q, answer)   True or False. None means the number can't be read: say "Check your number." and stay on the question.
in_words(q, answer)   what the kid answered, for My answers and the parent's page.
missed(q, answer)     the one thing to teach from a wrong answer: problem, kid_answer, answer. For the lesson.

q is one question from questions.json. answer is what the element saves (the "What it saves" column in the Elements tab).
"""
import re
from fractions import Fraction

NUMBER = {'number_tiles', 'move_things', 'ten_frame', 'base_ten', 'balance', 'fill_to', 'double_line', 'number_line', 'ruler', 'coins', 'angle'}   # these save ["9"], one number for each box

def value(text, accept=None):
    """A typed number as an exact fraction, or None. 1/2, 2/4, 0.5 and .5 are all one half."""
    t = str(text).strip().replace('−', '-').replace('–', '-').replace(',', '').replace('$', '').strip()
    if re.fullmatch(r'-?\d+ \d+/\d+', t):
        whole, part = t.split(' '); part = value(part)
        if part is None: return None
        v = abs(int(whole)) + part
        return -v if whole.startswith('-') else v
    if re.fullmatch(r'-?\d+/\d+', t):
        a, b = t.split('/')
        return Fraction(int(a), int(b)) if int(b) else None
    if re.fullmatch(r'-?(\d+\.?\d*|\.\d+)', t): return Fraction(t if t[-1] != '.' else t[:-1])
    return None

def shape_ok(text, accept):
    if accept == 'decimal': return '/' not in str(text)
    if accept == 'fraction': return '/' in str(text)
    return True

def same(a, b):
    """The same answer, whatever way its numbers are written."""
    if isinstance(a, dict) and isinstance(b, dict): return set(a) == set(b) and all(same(a[k], b[k]) for k in a)
    if isinstance(a, list) and isinstance(b, list): return len(a) == len(b) and all(map(same, a, b))
    if isinstance(a, bool) or isinstance(b, bool) or a is None or b is None: return a is b
    x, y = value(a), value(b)
    return x == y if x is not None and y is not None else a == b

def is_right(q, answer):
    check, right = q['check'], q['right']
    if check == 'number':
        if q['element'] == 'fraction_bar': return Fraction(answer['colored'], answer['cuts']) == value(right[0])
        got = [value(t) for t in answer]
        if any(v is None for v in got): return None
        return len(got) == len(right) and all(v == value(r) and shape_ok(t, q.get('accept')) for v, t, r in zip(got, answer, right))
    if check == 'same': return same(answer, right)
    if check == 'any order': return len(answer) == len(right) and all(any(same(a, r) for r in right) for a in answer) and all(any(same(a, r) for a in answer) for r in right)
    if check == 'one of': return any(same(answer, r) for r in right)
    raise ValueError(check)

# ------------------------------------------------ in words
def card(c):
    t = c.get('text') or c.get('pictureNote') or 'picture'
    return t if t.endswith('.m.') else t.rstrip('.')
def cards(q, *lists): return {c['id']: card(c) for k in lists for c in q['setup'].get(k, [])}
def pretty(text, show='plain'):
    """A number the way the questions write it: {3|4} is a stacked fraction, 1{1|2} is one and a half."""
    v = value(text)
    if v is None: return str(text)
    sign, v = '−' if v < 0 else '', abs(v)
    if v.denominator == 1: return f'{sign}{v.numerator:,}'
    if show == 'decimal': return sign + f'{float(v):.3f}'.rstrip('0')
    whole, part = (0, v.numerator) if show == 'top-heavy' else divmod(v.numerator, v.denominator)
    return f"{sign}{whole or ''}{{{part}|{v.denominator}}}"
def filled(line, words):
    for w in words: line = line.replace('___', w, 1)
    return line

def units(count, words):
    """The words after a number: 1 inch and 5 inches, 1 square unit, 1 mile per hour. Less than one keeps the question's own words."""
    each = lambda swap, ending: re.sub(r'(\w+)(?= per |$)', lambda m: swap.get(m[1]) or ending(m[1]), words, count=1)
    if value(count) == 1: return each({'feet': 'foot', 'inches': 'inch', 'sandwiches': 'sandwich'}, lambda w: w.removesuffix('s'))
    return each({'foot': 'feet', 'inch': 'inches', 'mile': 'miles', 'cup': 'cups', 'pizza': 'pizzas'}, str) if (value(count) or 0) > 1 else words

def in_words(q, answer):
    e, s = q['element'], q['setup']
    if e == 'number_tiles': return ', '.join(f"{b['before']}{'' if b['before'] in ('', '$') else ' '}{a}{'' if b['after'] in ('', '%') else ' '}{units(a, b['after'])}".strip() for a, b in zip(answer, s['boxes']))
    if e == 'coins': return f"${int(answer[0]) // 100}.{int(answer[0]) % 100:02d}" if int(answer[0]) >= 100 else f"{answer[0]} {units(answer[0], 'cents')}"
    if e == 'angle': return f'{answer[0]}°'
    if e == 'ruler': return f"{pretty(answer[0])} {s['unit'][:-1] if value(answer[0]) == 1 and s['unit'] != 'inches' else 'inch' if value(answer[0]) == 1 else s['unit']}"
    if e == 'fill_to': return f"{pretty(answer[0], 'decimal' if s['look'] == 'hundred square' else 'plain')} {units(answer[0], s['unit'])}".strip()
    if e in NUMBER: return pretty(answer[0], s.get('show', 'plain'))
    if e == 'fraction_bar': return f"{answer['colored']} colored, " + (f"cut into {answer['cuts']} equal parts" if answer['cuts'] > 1 else 'not cut')
    if e in ('card_drop', 'table_fill', 'bar_model'):
        by = cards(q, 'cards'); got = [by[i] for i in answer]
        if not s.get('line') or s.get('drawAs'): return ', '.join(got)
        head, sign, end = filled(s['line'], got).rpartition(' = ')
        return head + sign + (end.replace(' ', '') if sign and re.fullmatch(r'\d[\d ,]*', end) else end)   # digits put in one by one are one number: 56,961
    if e == 'number_sentence':
        by, line = cards(q, 'cards'), ' '.join(s['slots']); return filled(line, [by[i] for i in answer])
    if e == 'pattern_row': by = cards(q, 'pieces'); return ', '.join(by[i] for i in answer)
    if e == 'match_pairs': L, R = cards(q, 'left'), cards(q, 'right'); return '; '.join(f'{L[k]} → {R[v]}' for k, v in answer.items())
    if e == 'sort_bins':
        by, lines = cards(q, 'cards'), []
        for b in s['bins']:
            inside = [by[k] for k, v in answer.items() if v == b['id']]
            # "5,425 ___ 9,716" in the bin "<" is read as "5,425 < 9,716", not as "<: 5,425 ___ 9,716".
            compared = b['text'] in {'<', '>', '='} and inside and all('___' in one for one in inside)
            lines.append('; '.join(one.replace('___', b['text']) for one in inside) if compared else f"{b['text']}: " + ('; '.join(inside) or 'nothing'))
        return '. '.join(lines).replace('?. ', '? ')
    if e in ('put_in_order', 'tap_all'): by = cards(q, 'cards'); return '; '.join(by[i] for i in answer)
    if e == 'tap_digit':                                             # the 3, or the first 3 when the number has more than one
        t = s['number']; spots = [int(i[1:]) for i in answer]
        return ' and '.join('the ' + ('' if t.count(t[i]) == 1 else ['first ', 'second ', 'third ', 'fourth '][t[:i].count(t[i])]) + t[i] for i in spots) + f' in {t}'
    if e == 'hundred_chart': return ', '.join(map(str, sorted(answer)))
    if e == 'one_each': return ', '.join(map(str, answer)) + f" for the {len(answer)} {'mice' if s['who'] == 'mouse' else s['who'] + 's'}" if not same(answer, [1] * len(answer)) else f"1 {s['thing']} for each {s['who']}"
    if e == 'split': return f"{answer[0]} on the {s['groups'][0].lower()}, {answer[1]} on the {s['groups'][1].lower()}"
    if e == 'share':
        n, left = answer['each'], answer['left']; who = s['holder'] + ('' if len(n) == 1 else 's')
        return (f'{len(n)} {who} with {n[0]} each' if len(set(n)) == 1 else f'{len(n)} {who} with ' + ', '.join(map(str, n))) + (f', {left} left over' if left else '') if n else f'0 {who}'
    if e == 'array': return f"{answer[0]} row{'' if answer[0] == 1 else 's'} of {answer[1]}"
    if e == 'cube_box': return f'{answer[0]} long, {answer[1]} wide, {answer[2]} tall'
    if e == 'cards_on_line': by = cards(q, 'cards'); return 'Left to right: ' + '; '.join(by[k] for k, v in sorted(answer.items(), key=lambda kv: value(kv[1])))
    if e == 'clock': return answer
    if e == 'fold_line': return {90: 'Straight up and down', 0: 'Straight across'}.get(answer, 'A slanted line')
    if e == 'bar_graph': return ', '.join(f'{k} {v}' for k, v in answer.items())
    if e == 'dot_plot': return ', '.join(f'{v} at {pretty(k)}' for k, v in answer.items() if v) or 'No dots'
    if e == 'grid_points': return ', '.join(f'({a}, {b})'.replace('-', '−') for a, b in answer)
    if e == 'inequality_line': return 'x ' + {('open', 'left'): '<', ('open', 'right'): '>', ('filled', 'left'): '≤', ('filled', 'right'): '≥'}[answer['dot'], answer['side']] + f" {answer['at']}".replace('-', '−')
    if e == 'chance': return ', '.join(f'{v} {k}' for k, v in answer.items() if v)
    if e == 'sticks': return f"{answer['sides']} {units(answer['sides'], 'sticks')}" + (', all joined up' if answer['closed'] else ', with a gap')
    if e == 'place_it': return next(x['where'] for x in s['spots'] if x['id'] == answer).capitalize()
    raise ValueError(e)

# ------------------------------------------------ what to teach from a miss
def plain(t):
    """{3|4} as 3/4 and 1{1|2} as 1 1/2, with a plain minus sign: how the lesson engine reads numbers."""
    return re.sub(r'(\d*)\{([^{}|]+)\|([^{}|]+)\}', lambda m: (m[1] + ' ' if m[1] else '') + f'{m[2]}/{m[3]}', str(t)).replace('___', '?').replace('−', '-')

def missed(q, answer):
    """One mark is enough where a card or a blank already ends in "?"."""
    return {k: re.sub(r'\?[.?]+', '?', plain(v)) for k, v in _missed(q, answer).items()}

def _missed(q, answer):
    e, s, right = q['element'], q['setup'], q['right']
    ask = q['prompt']
    if e == 'match_pairs':
        k = next(k for k in right if answer.get(k) != right[k]); L, R = cards(q, 'left'), cards(q, 'right')
        return dict(problem=f'{ask} {L[k]}', kid_answer=R[answer[k]] if k in answer else '', answer=R[right[k]])
    if e == 'sort_bins':
        k = next(k for k in right if answer.get(k) != right[k]); by, bins = cards(q, 'cards'), {b['id']: b['text'] for b in s['bins']}
        return dict(problem=f"{ask} {by[k]}. {' or '.join(bins.values())}?", kid_answer=bins[answer[k]] if k in answer else '', answer=bins[right[k]])
    if e == 'tap_all':
        by = cards(q, 'cards'); k = next((k for k in answer if k not in right), None)
        if k: return dict(problem=f'{ask} {by[k]}?', kid_answer='Yes', answer='No')
        k = next(k for k in right if k not in answer); return dict(problem=f'{ask} {by[k]}?', kid_answer='No', answer='Yes')
    if e == 'card_drop' and s['blanks'] == 1 and q['check'] == 'same':
        by = cards(q, 'cards'); return dict(problem=f"{ask} {s['line']}" if s.get('line') else ask, kid_answer=by[answer[0]], answer=by[right[0]])
    if e == 'fraction_bar':
        r = f"{right['colored']}/{right['cuts']}" if q['check'] == 'same' else pretty(right[0]); return dict(problem=ask, kid_answer=f"{answer['colored']}/{answer['cuts']}", answer=r)
    if q['check'] == 'number' and len(right) == 1: return dict(problem=ask, kid_answer=pretty(answer[0], s.get('show', 'plain')), answer=pretty(right[0], s.get('show', 'plain')))
    return dict(problem=ask, kid_answer=in_words(q, answer), answer=q['answerShown'])
