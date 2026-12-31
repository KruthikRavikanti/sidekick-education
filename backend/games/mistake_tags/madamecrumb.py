"""Rules for Madame Crumb (7.SP.A.1): is a sample good, and what makes it random. These answers are words, so each rule asks for the child's own reason or a pick that says it."""
import re

from backend.games.mistakes import rule

_NO, _YES = re.compile(r"^\s*(?:no|not|nope)\b", re.I), re.compile(r'^\s*(?:yes|yep|true)\b', re.I)
_NUMBER = r'\d[\d,]*'


def _numbers(text): return {v.replace(',', '').rstrip() for v in re.findall(_NUMBER, text)}


@rule('big_group_is_enough')
def _(w):
    if re.search(r'\bfalse\b', w.text) and re.search(r'\b(?:a lot of|many|large|big|enough) (?:people|students|sample)|\bbig(?:ger)? sample|\blarge(?:r)? sample', w.text) and re.search(r'\balways\b', w.text) and re.match(r'\s*false\b', w.answer, re.I): return w.yes   # a big sample is always a good one
    if not _NO.search(w.answer) or not w.yes or re.search(r'\brandom', w.text) or not re.search(r'\b(?:only|just)\b', w.text): return False
    reason = re.sub(r'^\s*(?:yes|yep|true)\b', '', w.words)
    return bool(re.search(r'\b(?:a lot|lots|many|enough|big|large|plenty|so much)\b', reason)) and not re.search(r"\bnot\b|n't\b", reason)


def _letter(w):
    """The words of the choice the child took by its letter: `A` for "A: ask all 1,200. B: ask 60"."""
    letter = re.fullmatch(r'\(?([a-d])[.):]?', w.words.strip())
    found = dict(re.findall(r'(?:^|[\s(])([a-d])[.):] (.+?)(?=[\s(]+[a-d][.):] |$)', w.text)) if letter else {}
    return found.get(letter[1], '') if len(found) > 1 else ''


@rule('everyone_must_be_asked')
def _(w):
    everybody = r"\b(?:all(?: of)?(?: the)? \d[\d,]*|every(?:one|body| (?:single )?\w+)|all of (?:them|the people))\b"
    if re.search(r'\bfalse\b', w.text) and re.search(r'\b(?:have|has|need|needs|must)\b.*' + everybody, w.text) and re.search(r'\b(?:ask|survey|test|check|poll)', w.text) and re.match(r'\s*false\b', w.answer, re.I) and not re.search(r"\bnot\b|n't\b|\bexact", w.text):
        return w.yes   # true or false: you have to ask all 12,000 people
    took = _letter(w)
    if took and re.search(r'\brandom', w.text): return bool(re.search(r'\b(?:nothing|not|until|only)\b', took) and re.search(everybody, took))
    if re.search(r'\brandom', w.text) and re.search(r'\babout how many\b', w.text) and re.search(r'\d', w.answer) and not re.search(r'\d', w.words):   # about how many of the 700? you can't know
        return bool(re.search(r"\b(?:can'?t|cannot|can not|don'?t|do not|no way to|impossible)\b.*\b(?:know|tell|say)\b|\bnobody knows\b|\bimpossible\b", w.words))
    every = r'(?:every(?:one|body| single| student| person| bulb| \w+)?|all(?: of)?(?: the| them)?|the rest|the whole|the entire|the others)'
    if _YES.search(w.answer) and re.search(r'\brandom', w.text + ' ' + w.answer.casefold()) and not re.search(r'\b(?:only|just)\b', w.text):
        reason = re.sub(r'^\s*(?:no|nope|not)\b', '', w.words)
        # every one has to be asked, not: every one needs the same chance
        return w.no and bool(re.search(rf'\b{every}\b', reason)) and bool(re.search(r'\b(?:ask|survey|test|check|count|include|poll)', reason)) and not re.search(r'\b(?:chance|different|like)\b', reason)
    if re.search(r'^\s*(?:how|what)\b.*\bfind out\b|\bhow (?:could|can|would|should)\b', w.text) and re.search(r'\bsample\b|\brandom', w.answer.casefold()) and not re.search(r'\bsample\b|\brandom|\bfrom (?:every|each)\b|\b(?:some|few)\b', w.words):
        return bool(re.search(r'^\s*(?:you |they |i |we |she |he )?(?:could |can |would |should |have to |must |need to )?(?:ask|survey|test|check|poll) (?:every(?:one|body|(?: single)?(?: student| person| kid| one)?\b(?! \w*(?:th|nd|rd|other|class|grade)\b))|each (?:student|person|one)\b|all\b)', w.words)) and not re.search(r'\bevery (?:other|second|third|\w*(?:th|\dnd|\drd))\b', w.words)
    return False


@rule('trusts_convenience_sample')
def _(w):
    if not re.search(r'\bwhich\b', w.text) or not re.search(r'\brandom|\b\d', w.answer.casefold()): return False
    parts = [p for p in re.split(r'[.:,;?](?!\d)| or | and ', w.text) if re.search(r'\d', p)]
    drawn = [p for p in parts if re.search(r'\brandom', p)]
    own = [p for p in parts if re.search(r'\bonline\b|\bpoll\b|\bcalls?\b|\bvolunteer|\bchose to\b|\bwebsite\b|\bsigned up\b|\bwho (?:answer|reply|respond)', p) and not re.search(r'\brandom', p)]
    if len(drawn) != 1 or len(own) != 1: return False
    small, big = _numbers(drawn[0]), _numbers(own[0])
    if len(small) != 1 or len(big) != 1 or int(min(big)) <= int(min(small)) or not (small & _numbers(w.answer) or re.search(r'\brandom', w.answer.casefold())): return False
    return _numbers(w.words) == big and not re.search(r"\brandom|\bnot\b|n't\b|\bbias", w.words)


@rule('blind_pick_is_random')
def _(w):
    asks = re.search(r'\brandom sample\b[^.?]*\?|\brandomly (?:chosen|picked|selected)\?|\brandom or (?:biased|not)\b|\bbiased or random\b|\b(?:is|was) (?:this|that|it|the sample) random\b', w.text)
    claim = None if asks else re.search(r'\b(?:this|that|it) is a random sample\b', w.text) if re.search(r'\btrue\b', w.text) else re.search(r'\bthe same chance\b[^.?]*\?|\ban? equal chance\b[^.?]*\?', w.text)
    asks = asks or claim
    if not asks or not re.search(r'^\s*(?:no\b|not\b|false\b|biased\b|it is (?:not|biased))', w.answer.casefold()): return False
    story = re.sub(r'\brandom or not random\b', ' ', w.text) if 'random or not' in asks[0] else w.text[:asks.start()] + ' ' + w.text[asks.end():]
    if re.search(r'\brandom|\blottery\b|\bout of a hat\b', story): return False
    near = r'\bfirst (?:\d+|ten|twenty|few|five|fifty)\b|\bwalk(?:s|ing|ed)? (?:by|past|in|into)\b|\bpass(?:es|ing)? by\b|\b(?:near|clos)est\b|\bon top\b|\bwithout looking\b|\beyes closed\b|\bwho (?:happen|come|came)\b'
    return bool(re.search(near, story)) and (bool(_YES.search(w.words)) or bool(re.search(r'^\s*(?:it is |it\'s )?random\b', w.words))) and not re.search(r"\bbias", w.words)
