"""Rules for Madame Crumb (7.SP.A.1): is a sample good, and what makes it random. These answers are words, so each rule asks for the child's own reason or a pick that says it."""
import re

from backend.games.mistakes import rule

_NO, _YES = re.compile(r"^\s*(?:no|not|nope)\b", re.I), re.compile(r'^\s*(?:yes|yep|true)\b', re.I)
_NUMBER = r'\d[\d,]*'


def _numbers(text): return {v.replace(',', '').rstrip() for v in re.findall(_NUMBER, text)}


@rule('big_group_is_enough')
def _(w):
    if not _NO.search(w.answer) or not w.yes or re.search(r'\brandom', w.text) or not re.search(r'\b(?:only|just)\b', w.text): return False
    reason = re.sub(r'^\s*(?:yes|yep|true)\b', '', w.words)
    return bool(re.search(r'\b(?:a lot|lots|many|enough|big|large|plenty|so much)\b', reason)) and not re.search(r"\bnot\b|n't\b", reason)


@rule('everyone_must_be_asked')
def _(w):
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
    if not asks or not re.search(r'^\s*(?:no\b|not\b|biased\b|it is (?:not|biased))', w.answer.casefold()): return False
    story = w.text[:asks.start()] + ' ' + w.text[asks.end():]
    if re.search(r'\brandom|\blottery\b|\bout of a hat\b', story): return False
    near = r'\bfirst (?:\d+|ten|twenty|few|five|fifty)\b|\bwalk(?:s|ing|ed)? (?:by|past|in|into)\b|\bpass(?:es|ing)? by\b|\b(?:near|clos)est\b|\bon top\b|\bwithout looking\b|\beyes closed\b|\bwho (?:happen|come|came)\b'
    return bool(re.search(near, story)) and (bool(_YES.search(w.words)) or bool(re.search(r'^\s*(?:it is |it\'s )?random\b', w.words))) and not re.search(r"\bbias", w.words)
