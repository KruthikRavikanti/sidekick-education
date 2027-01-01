"""What Sidekick already read from an upload, in the shape the lesson engine takes.

Nothing here calls a model. It turns the stored problems of one upload into the lesson engine's "findings",
and decides which problems a lesson may be taught from. A lesson shows a child their own answer beside the
right one, so it is only ever built on a problem where two separate checks agree: the gap engine marked the
answer incorrect, and (later, in build.py) an answer key that code re-worked differs from what the child wrote.
Everything else on the page is kept as context or held back.

A page with no such miss can still get a lesson that takes a problem the child got right one step further
(use_right_answers). Then the two checks must agree the other way: the gap engine marked the answer correct, and
an answer key that code re-worked matches what the child wrote. A lesson never tells a child they got right
something the page shows as a miss, or the other way round.

A page with neither (nothing answered that Sidekick could read) can still get a lesson that works one of its problems
out from the start (use_unanswered). It shows no answer of the child's, and its own answer key must still hold when
code re-works it.
"""
import re

from backend.gap.catalog import get_subskill
from backend.gap.config import CONFIG
from backend.gap.grading import extract_math_answer
from backend.gap.homework import WORTH
from backend.gap.targets import subject_for
from backend.gap.vision import redact

from . import method
from .engine.intake import bare, num, rounding_answer, same, with_directions


def _decode(value, default=None):
    import json
    try:
        return json.loads(value) if value else default
    except (TypeError, ValueError):
        return default


def _text(field):
    return str((field or {}).get('text') or '').strip() if isinstance(field, dict) else ''


def private_values(conn, kid_id):
    """The child's first name and the family's email: never sent to a model, never put in a lesson."""
    row = conn.execute('SELECT k.first_name,a.email FROM kid_profiles k JOIN accounts a ON a.id=k.account_id WHERE k.id=?', (kid_id,)).fetchone()
    return [row['first_name'], row['email']] if row else []


def item_from_row(conn, row, index, private, subjects):
    """One stored problem as a lesson reads it, or None when it is not part of a lesson (another subject, or no skill
    was reliably matched to it). Used for a whole page here, and for one problem at a time by earlykey.py."""
    problem = _decode(row['extraction_json'], {}) or {}
    question, work = problem.get('question') or {}, problem.get('student_work') or {}
    mapping, grading = _decode(row['mapping_json'], None) or {}, _decode(row['grading_json'], None) or {}
    sure_skill = isinstance(mapping.get('confidence'), (int, float)) and mapping['confidence'] >= CONFIG.mapping_confidence
    subskill = get_subskill(conn, mapping.get('subskill_id')) if sure_skill and mapping.get('subskill_id') else None
    if not subskill or not subskill['active'] or subject_for(subskill) not in subjects:
        return None   # another subject, or a problem no skill was reliably matched to: not part of a lesson
    final, choice = work.get('final_answer') or {}, work.get('selected_choice') or {}
    answer = _text(final) or _text(choice)
    unsure = []
    if question.get('uncertain') or not _text(question):
        unsure.append('the problem')
    if work.get('status') == 'unclear' or final.get('uncertain') or choice.get('uncertain'):
        unsure.append("the child's answer")
    choices = [f"{_text(c.get('label'))} {_text(c.get('text'))}".strip() for c in problem.get('answer_choices') or []]
    context = [_text((entry or {}).get('content')) for entry in _decode(row['context_json'], []) or []]
    graded = grading.get('correctness')
    marked = 'right' if graded == 'correct' else 'not right' if graded == 'incorrect' else ''
    steps = [_text(step) for step in work.get('steps') or [] if _text(step) and not step.get('uncertain')]
    item = {
        'n': _text(problem.get('label')) or str(row['printed_id'] or index), 'ref': row['id'],
        'problem': with_directions(_text(question), context)[:600], 'choices': [c[:200] for c in choices if c][:8], 'context': [c[:600] for c in context if c][:3],
        'kid_answer': '' if work.get('status') == 'blank' else answer[:200], 'kid_work': ' ; '.join(steps)[:600],
        'answer': '', 'check': '', 'slip': '', 'subskill_id': subskill['subskill_id'], 'marked': marked,
        'confidence': 'clear' if not unsure else 'partial', 'unsure': ' and '.join(unsure),
    }
    # Only a readable, answered problem that the gap engine marked incorrect (and no teacher's mark disputes) can be taught from.
    item['ask'] = bool(marked == 'not right' and not unsure and item['kid_answer'] and not row['teacher_conflict'])
    if item['ask'] and redact([item['problem'], item['kid_answer'], item['kid_work']], private) != [item['problem'], item['kid_answer'], item['kid_work']]:
        item['ask'] = False   # the problem itself holds the child's name or an email: it cannot go to the writer as written, so it is not taught from
    # A problem the gap engine marked correct, read clearly and answered, that a "one step further" lesson may start from.
    item['right_ok'] = bool(marked == 'right' and not unsure and item['kid_answer'] and not row['teacher_conflict']
                            and redact([item['problem'], item['kid_answer'], item['kid_work']], private) == [item['problem'], item['kid_answer'], item['kid_work']])
    # A clearly read problem with no answer Sidekick could read (left blank, or the writing was unclear) and no mark either
    # way, that a "from the start" lesson may work out with the child.
    item['open_ok'] = bool(not marked and 'the problem' not in unsure and (not item['kid_answer'] or "the child's answer" in unsure)
                           and not row['teacher_conflict'] and redact([item['problem']], private) == [item['problem']])
    item['hold'] = not item['ask']
    # What the page check says the answer is. Plain arithmetic is worked out by code, which can't slip.
    exact, work = extract_math_answer(_text(question)), grading.get('work') or {}
    item['example'] = _example(conn, row)
    item['page_says'] = str(exact) if exact is not None else str(work.get('own_answer') or '') if work.get('one_answer', True) else ''
    return item


def _example(conn, row):
    """A problem the page worked out itself, as the class is taught to do it: on the same page first, then on any page of the same
    upload that has been read (a photo of class notes sent with the homework). Empty when there is none."""
    try:
        pages = conn.execute('SELECT page_number,extraction_json FROM homework_pages WHERE upload_id=?', (row['upload_id'],)).fetchall()
    except Exception:   # a problem stored without pages (tests, old rows)
        return ''
    found = []
    for page in sorted(pages, key=lambda one: (one['page_number'] != row['page_number'], one['page_number'])):
        for entry in ((_decode(page['extraction_json'], {}) or {}).get('worksheet') or {}).get('shared_context') or []:
            if entry.get('type') == 'example' and not (entry.get('content') or {}).get('uncertain') and _text(entry.get('content')):
                found.append('\n'.join(part for part in (_text(entry.get('title')), _text(entry.get('content'))) if part))
    return '\n\n'.join(found[:2])[:1200]


RIGHT_ANSWERS_ASKED = 8   # at most this many right answers get an answer key; one of them is picked


def use_right_answers(found):
    """When a page has no miss a lesson can be built on, let it start from what the child got right instead.

    Marks up to RIGHT_ANSWERS_ASKED of the right answers (mode "got_it") so an answer key is asked for them, and the
    page's mode as "got_it". Returns the refs newly asked about (none: there is nothing to start from, or the page
    already has misses to teach from or is already in this mode)."""
    if found.get('mode') == 'got_it':
        return []
    picked = [entry for entry in found['items'] if entry.get('right_ok') and not entry['ask']][:RIGHT_ANSWERS_ASKED]
    if not picked:
        return []
    for entry in picked:
        entry['ask'], entry['hold'], entry['mode'] = True, False, 'got_it'
    found['mode'] = 'got_it'
    return [entry['ref'] for entry in picked]


UNANSWERED_ASKED = 8   # at most this many problems with no answer get an answer key; one of them is picked


def use_unanswered(found):
    """When a page has nothing a lesson can start from as a miss or as a right answer, work one of its problems out from the start.

    Marks up to UNANSWERED_ASKED of the problems with no readable answer (mode "from_start"), those of the page's most
    common skill first and then in page order, so an answer key is asked for them. Whatever the child may have written is
    left out: the lesson never shows or judges it. Returns the refs newly asked about."""
    if found.get('mode') == 'from_start':
        return []
    parent = lambda entry: str(entry.get('subskill_id') or '').rsplit('-', 1)[0]
    count = {}
    for entry in found['items']:
        count[parent(entry)] = count.get(parent(entry), 0) + 1
    open_items = [entry for entry in found['items'] if entry.get('open_ok') and not entry['ask']]
    picked = sorted(open_items, key=lambda entry: -count[parent(entry)])[:UNANSWERED_ASKED]   # a stable sort keeps page order
    if not picked:
        return []
    for entry in picked:
        entry['ask'], entry['hold'], entry['mode'] = True, False, 'from_start'
        entry['kid_answer'], entry['kid_work'], entry['unsure'] = '', '', ''
    found['mode'] = 'from_start'
    return [entry['ref'] for entry in picked]


def page_findings(conn, kid_id, upload_id, subjects=frozenset({'math'}), when_all_right=False, when_unanswered=False):
    """Findings for one finished upload, or None when the upload is not this child's or is not read yet.

    Returns {'kid': {'grade'}, 'page': {'title', 'subject'}, 'items': [...], 'private': [...]}. Each item carries
    `ref` (the stored problem's id), `ask` (whether an answer key is wanted for it) and `hold` (it may not be taught from).
    With `when_all_right`, a page where no problem can be taught from as a miss asks about its right answers instead.
    With `when_unanswered`, a page with neither asks about its problems that have no answer, to work one out from the start.
    """
    upload = conn.execute("SELECT * FROM homework_uploads WHERE id=? AND kid_id=? AND state='completed'", (upload_id, kid_id)).fetchone()
    if not upload:
        return None
    kid = conn.execute('SELECT grade FROM kid_profiles WHERE id=?', (kid_id,)).fetchone()
    private = private_values(conn, kid_id)
    worksheet = (_decode(upload['extraction_json'], {}) or {}).get('worksheet') or {}
    items, keys, pending = [], {}, {}
    rows = conn.execute('SELECT * FROM homework_problems WHERE upload_id=? AND kid_id=? ORDER BY page_number,problem_order,id', (upload_id, kid_id)).fetchall()
    for index, row in enumerate(rows, 1):
        item = item_from_row(conn, row, index, private, subjects)
        if item is None:
            continue
        items.append(item)
        # An answer key worked out while the upload was being checked (earlykey.py), or one still being worked out.
        early = _decode(row['lesson_key_json'], None) if 'lesson_key_json' in row.keys() else None
        if isinstance(early, dict) and isinstance(early.get('item'), dict):
            keys[row['id']] = early['item']
        elif isinstance(early, dict) and isinstance(early.get('pending'), (int, float)):
            pending[row['id']] = early['pending']
    subject = 'Math' if str(worksheet.get('subject')) == 'math' else 'Reading/ELA' if str(worksheet.get('subject')) == 'ela' else ''
    found = {'kid': {'grade': str(kid['grade']) if kid else ''}, 'page': {'title': _text(worksheet.get('title'))[:120], 'subject': subject},
             'items': items, 'private': private, 'keys': keys, 'pending': pending}
    if when_all_right and not any(entry['ask'] for entry in items):
        use_right_answers(found)
    if when_unanswered and not any(entry['ask'] for entry in items):
        use_unanswered(found)
    return found


def scrub(value, private):
    """Take the child's name and the family's email out of anything headed for a model. Where a word problem
    happened to use the child's own name, it reads "someone" instead of a gap."""
    def named(item):
        if isinstance(item, dict):
            return {key: named(inner) for key, inner in item.items()}
        if isinstance(item, list):
            return [named(inner) for inner in item]
        return item.replace('[redacted]', 'someone') if isinstance(item, str) else item
    return named(redact(value, private or ()))


def key_request(findings, refs=None):
    """The problems an answer key is wanted for (only those in `refs`, when given), with nothing about who the child is."""
    return scrub([{'id': item['ref'], 'problem': item['problem'], 'choices': item['choices'], 'directions': item['context'],
                   'child_wrote': item['kid_answer'], 'child_steps': item['kid_work'], 'worked_example': item.get('example') or '', 'ways': method.offered(item)} for item in findings['items']
                  if item['ask'] and (refs is None or item['ref'] in refs)], findings.get('private'))


_NUMBER = r'-?\d+(?:\.\d+)?(?:\s+\d+/\d+|/\d+)?'


def _agrees(answer, expected):
    """The same answer, where one may carry a unit or a word round its number ("30 cm" and "30")."""
    if same(answer, expected):
        return True
    found = re.findall(_NUMBER, str(answer).replace(',', '').replace('−', '-'))
    return num(expected) is not None and len(found) == 1 and same(found[0], expected)


def _differ(answer, page_says):
    """Whether two answers to the same problem are surely different: one number in each, not the same one, and no two different
    words that could make up for it ("90 minutes" and "1.5 hours"). Anything else is not for code to say."""
    parts = []
    for text in (answer, page_says):
        text = str(text).replace(',', '').replace('−', '-')
        found = re.findall(_NUMBER, text)
        if len(found) != 1:
            return False
        parts.append((found[0], ' '.join(re.sub(_NUMBER, ' ', text).casefold().split())))
    (value, words), (other, other_words) = parts
    if words != other_words and (words and other_words or any(WORTH.fullmatch(word) for word in f'{words} {other_words}'.split())):
        return False
    return not same(value, other)


def apply_key(findings, key_items, refs=None):
    """Put the answer key on the problems it was asked for (only those in `refs`, when given). Returns notes on anything that did not fit.

    A problem with no key, or no arithmetic to re-work, is held back: in math a lesson needs a miss that code confirmed.
    When the child's answer is a number with a unit or a word round it ("15 cm", "x = 15"), the number is what gets compared.
    A right answer (mode "got_it") is kept only when the key agrees with what the child wrote. A problem worked out from
    the start (mode "from_start") has no answer of the child's to compare: its key only has to hold up by itself.
    """
    notes, by_ref = [], {item['ref']: item for item in findings['items'] if item['ask'] and (refs is None or item['ref'] in refs)}
    for entry in key_items:
        item = by_ref.pop(getattr(entry, 'id', None) if not isinstance(entry, dict) else entry.get('id'), None)
        if item is None:
            continue
        get = (lambda name: str(entry.get(name) or '')) if isinstance(entry, dict) else (lambda name: str(getattr(entry, name, '') or ''))
        item['answer'], item['check'], item['slip'] = get('answer').strip()[:300], bare(get('check')).strip()[:300], get('slip').strip()[:300]
        item['way'], item['way_from'] = get('way').strip()[:60], get('way_from').strip()[:20]   # which way the page or the child's steps show (method.py)
        rounded = rounding_answer(item['problem'])
        if rounded is not None:
            # "Round 347 to the nearest hundred" cannot be written as arithmetic, so code works it out from the problem
            # itself. The key must agree with it, or the problem is not what it looks like and is held back.
            if item['answer'] and not same(item['answer'], rounded):
                item['hold'] = True
                notes.append(f"item {item['n']}: the answer key and the rounding worked by code disagree; held back")
                continue
            item['answer'], item['check'], item['worked'] = rounded, '', True
        elif not item['answer'] or not item['check']:
            item['hold'] = True
            notes.append(f"item {item['n']}: no answer key that code can re-work; held back")
            continue
        if item.get('expected'):
            # A practice puzzle comes with the question bank's own right answer. The lesson's key has to say the same.
            if not _agrees(item['answer'], item['expected']):
                item['hold'] = True
                findings.setdefault('mismatch', []).append(item['ref'])
                notes.append(f"item {item['n']}: the answer key and the question bank disagree; held back")
                continue
            item['answer'] = item['expected']
        elif rounded is None and _differ(item['answer'], item.get('page_says') or ''):
            item['hold'] = True
            findings['page_mismatch'] = findings.get('page_mismatch', 0) + 1
            notes.append(f"item {item['n']}: the answer key and the page check disagree; held back")
            continue
        if item.get('mode') == 'from_start':
            continue   # nothing of the child's to compare; intake.brief re-works the key's own arithmetic
        if item.get('mode') == 'got_it':
            # The page marked it right: code must agree, or this problem is not one a lesson may call right.
            found = re.findall(_NUMBER, item['kid_answer'].replace(',', '')) if num(item['answer']) is not None and num(item['kid_answer']) is None else []
            if same(item['kid_answer'], item['answer']):
                continue
            if len(found) == 1 and same(found[0], item['answer']) and len(re.sub(_NUMBER, '', item['kid_answer'].replace(',', '')).split()) <= 3:
                item['kid_answer_as_written'], item['kid_answer'] = item['kid_answer'], found[0].strip()
                continue
            item['hold'] = True
            notes.append(f"item {item['n']}: marked right on the page, but the answer key does not agree; held back")
            continue
        if num(item['answer']) is not None and num(item['kid_answer']) is None:
            found = re.findall(_NUMBER, item['kid_answer'].replace(',', ''))
            if any(same(value, item['answer']) for value in found):
                item['hold'] = True
                notes.append(f"item {item['n']}: the child's answer holds the right number; held back")
            elif len(found) == 1 and len(re.sub(_NUMBER, '', item['kid_answer'].replace(',', '')).split()) <= 3:
                item['kid_answer_as_written'], item['kid_answer'] = item['kid_answer'], found[0].strip()
    for item in by_ref.values():
        item['hold'] = True
        notes.append(f"item {item['n']}: the answer key left it out; held back")
    return notes


def engine_findings(findings):
    """The findings as the lesson engine reads them: no private values, no bookkeeping fields."""
    items = [{key: value for key, value in item.items() if key not in {'ask', 'choices', 'context', 'kid_answer_as_written', 'right_ok', 'open_ok', 'expected', 'page_says', 'example', 'way', 'way_from'}} for item in findings['items']]
    out = {'kid': findings['kid'], 'page': findings['page'], 'items': items, 'lesson_id': findings.get('lesson_id')}
    if findings.get('mode'):
        out['mode'] = findings['mode']
    return scrub(out, findings.get('private'))
