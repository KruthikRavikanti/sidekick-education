"""Numbers as a child reads them and as the voice says them.

A script writes numbers and fractions in digits ("3/7 times 1/5 is 3/35"). The child sees the fraction stacked, top over bottom,
and the voice says "three sevenths times one fifth is three thirty-fifths". Both come from the one sentence.

    aloud(text)            what the voice is given to read: every number, fraction and sign in words
    with_fractions(text)   the other way round, for checking: "three thirty-fifths" -> "3/35", however it was written or heard
"""
import re

ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = {word: (index + 2) * 10 for index, word in enumerate('twenty thirty forty fifty sixty seventy eighty ninety'.split())}
_TEN_OF = {value: word for word, value in TENS.items()}
_ORDINAL = {2: 'half', 3: 'third', 4: 'fourth', 5: 'fifth', 8: 'eighth', 9: 'ninth', 12: 'twelfth', 1: 'first'}


def number_words(n):
    """A whole number in words, up to 999,999."""
    n = int(n)
    if n < 20:
        return ONES[n]
    if n < 100:
        return _TEN_OF[n // 10 * 10] + (f'-{ONES[n % 10]}' if n % 10 else '')
    if n < 1000:
        return f'{ONES[n // 100]} hundred' + (f' {number_words(n % 100)}' if n % 100 else '')
    return f'{number_words(n // 1000)} thousand' + (f' {number_words(n % 1000)}' if n % 1000 else '')


def _part_word(d, many):
    """The name of one part of something cut into `d`: third, twentieth, thirty-fifth; "halves" and "fifths" for many."""
    if d in _ORDINAL and d != 1:
        word = _ORDINAL[d]
    elif d < 20:
        word = ONES[d] + 'th'
    elif d == 100:
        word = 'hundredth'
    elif d % 10 == 0:
        word = _TEN_OF[d][:-1] + 'ieth'
    elif d % 10 == 2:
        word = f'{_TEN_OF[d - 2]}-second'
    else:
        word = f'{_TEN_OF[d // 10 * 10]}-{_ORDINAL.get(d % 10) or ONES[d % 10] + "th"}'
    return ('halves' if word == 'half' else word + 's') if many else word


def fraction_words(n, d):
    if 2 <= d <= 100:
        return f'{number_words(n)} {_part_word(d, n != 1)}'
    return f'{number_words(n)} over {number_words(d)}'


_FRACTION = re.compile(r'(?<![\w./])(?:(\d{1,3}) +)?(\d{1,4})/(\d{1,4})(?![\w/]|\.\d)')
_SIGNS = ((re.compile(r'(?<=\S) × (?=\S)'), ' times '), (re.compile(r'(?<=\S) ÷ (?=\S)'), ' divided by '), (re.compile(r'(?<=\S) = (?=\S)'), ' is '),
          (re.compile(r'(?<=\S) \+ (?=\S)'), ' plus '), (re.compile(r'(?<=\S) [−-] (?=\d)'), ' minus '))
# A sign that is talked about, or that is the whole line (an answer button that is just "×"), and not one between two numbers.
SIGN_WORDS = {'×': 'times', '÷': 'divided by', '+': 'plus', '−': 'minus', '=': 'equals'}
_TALKED_ABOUT = re.compile(r'(?i)\b(a|an|the|this|that|next|first|last|second|other|each|every|another|one|two|which) ([×÷+−=])(?!\s*[\d(]|\s+signs?\b)')
_ALONE = re.compile(r'(?:(?<=^)|(?<=[\s(“"]))([×÷+−=])(?=$|[\s.,!?)”":;])')


def aloud(text):
    """The sentence the voice reads. Words stay as they are; digits, fractions and signs become words."""
    def fraction(found):
        whole, top, bottom = found.groups()
        if int(bottom) == 0:
            return found.group()
        return (f'{number_words(whole)} and ' if whole else '') + fraction_words(int(top), int(bottom))
    out = _FRACTION.sub(fraction, str(text))
    out = _TALKED_ABOUT.sub(lambda m: f'{m[1]} {dict(SIGN_WORDS, **{"÷": "division"})[m[2]]} sign', out)
    for sign, word in _SIGNS:
        out = sign.sub(word, out)
    out = _ALONE.sub(lambda m: SIGN_WORDS[m[1]], out)
    # Whole numbers and decimals that stand by themselves. Money, times, dates, percents and big numbers with commas are read well as they are.
    out = re.sub(r'(?<![\w$.,:/−-])(\d{1,3})\.(\d{1,3})(?![\w%:/]|[.,]\d)', lambda m: f'{number_words(m[1])} point ' + ' '.join(ONES[int(c)] for c in m[2]), out)
    return re.sub(r'(?<![\w$.,:/−-])(\d{1,4})(?![\w%:/]|[.,:]\d)', lambda m: number_words(m[1]), out)


_UNITS = '|'.join(ONES[1:])
_NUM = rf'(?:\d+|(?:{"|".join(TENS)})(?:[- ](?:{"|".join(ONES[1:10])}))?|{_UNITS})'
_PARTS = {_part_word(d, many): d for d in range(2, 20) for many in (False, True)}
_PARTS.update({_part_word(d, many): d for d in range(20, 101, 10) for many in (False, True)})
_PARTS.update({'quarter': 4, 'quarters': 4})
_SMALL = {word: d for word, d in _PARTS.items() if d < 10 and d != 2 and not word.startswith('quarter')} | {'first': 1, 'firsts': 1, 'second': 2, 'seconds': 2}
_DEN = rf'(?:(?:{"|".join(TENS)})[- ](?:{"|".join(sorted(_SMALL, key=len, reverse=True))})|{"|".join(sorted(_PARTS, key=len, reverse=True))}|\d+(?:st|nd|rd|th)s?)'
_SPOKEN = re.compile(rf'\b({_NUM})[- ]({_DEN})\b')


def _value(words):
    words = words.replace('-', ' ').split()
    if words[0].isdigit():
        return int(words[0])
    return sum(TENS.get(word, ONES.index(word) if word in ONES else 0) for word in words)


def with_fractions(text):
    """Spoken fractions as digits: "five thirty-fifths" -> "5/35". Text is made small letters. A plain "the third step" is left alone,
    because no number comes before it."""
    def digits(found):
        top, bottom = found.groups()
        if bottom[0].isdigit():
            return f'{_value(top)}/{re.match(r"[0-9]+", bottom).group()}'
        if bottom in _PARTS:
            return f'{_value(top)}/{_PARTS[bottom]}'
        ten, last = re.split('[- ]', bottom)
        return f'{_value(top)}/{TENS[ten] + _SMALL[last]}'
    return _SPOKEN.sub(digits, str(text).lower())
