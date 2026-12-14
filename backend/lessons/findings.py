"""What Sidekick already read from an upload, in the shape the lesson engine takes.

Nothing here calls a model. It turns the stored problems of one upload into the lesson engine's "findings",
and decides which problems a lesson may be taught from. A lesson shows a child their own answer beside the
right one, so it is only ever built on a problem where two separate checks agree: the gap engine marked the
answer incorrect, and (later, in build.py) an answer key that code re-worked differs from what the child wrote.
Everything else on the page is kept as context or held back.
"""
import re

from backend.gap.catalog import get_subskill
from backend.gap.config import CONFIG
from backend.gap.targets import subject_for
from backend.gap.vision import redact

from .engine.intake import num, rounding_answer, same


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
        'problem': _text(question)[:600], 'choices': [c[:200] for c in choices if c][:8], 'context': [c[:600] for c in context if c][:3],
        'kid_answer': '' if work.get('status') == 'blank' else answer[:200], 'kid_work': ' ; '.join(steps)[:600],
        'answer': '', 'check': '', 'slip': '', 'subskill_id': subskill['subskill_id'], 'marked': marked,
        'confidence': 'clear' if not unsure else 'partial', 'unsure': ' and '.join(unsure),
    }
    # Only a readable, answered problem that the gap engine marked incorrect (and no teacher's mark disputes) can be taught from.
    item['ask'] = bool(marked == 'not right' and not unsure and item['kid_answer'] and not row['teacher_conflict'])
    if item['ask'] and redact([item['problem'], item['kid_answer'], item['kid_work']], private) != [item['problem'], item['kid_answer'], item['kid_work']]:
        item['ask'] = False   # the problem itself holds the child's name or an email: it cannot go to the writer as written, so it is not taught from
    item['hold'] = not item['ask']
    return item


def page_findings(conn, kid_id, upload_id, subjects=frozenset({'math'})):
    """Findings for one finished upload, or None when the upload is not this child's or is not read yet.

    Returns {'kid': {'grade'}, 'page': {'title', 'subject'}, 'items': [...], 'private': [...]}. Each item carries
    `ref` (the stored problem's id), `ask` (whether an answer key is wanted for it) and `hold` (it may not be taught from).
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
    return {'kid': {'grade': str(kid['grade']) if kid else ''}, 'page': {'title': _text(worksheet.get('title'))[:120], 'subject': subject},
            'items': items, 'private': private, 'keys': keys, 'pending': pending}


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


def key_request(findings):
    """The problems an answer key is wanted for, with nothing about who the child is."""
    return scrub([{'id': item['ref'], 'problem': item['problem'], 'choices': item['choices'], 'directions': item['context'],
                   'child_wrote': item['kid_answer'], 'child_steps': item['kid_work']} for item in findings['items'] if item['ask']], findings.get('private'))


_NUMBER = r'-?\d+(?:\.\d+)?(?:\s+\d+/\d+|/\d+)?'


def apply_key(findings, key_items):
    """Put the answer key on the problems it was asked for. Returns notes on anything that did not fit.

    A problem with no key, or no arithmetic to re-work, is held back: in math a lesson needs a miss that code confirmed.
    When the child's answer is a number with a unit or a word round it ("15 cm", "x = 15"), the number is what gets compared.
    """
    notes, by_ref = [], {item['ref']: item for item in findings['items'] if item['ask']}
    for entry in key_items:
        item = by_ref.pop(getattr(entry, 'id', None) if not isinstance(entry, dict) else entry.get('id'), None)
        if item is None:
            continue
        get = (lambda name: str(entry.get(name) or '')) if isinstance(entry, dict) else (lambda name: str(getattr(entry, name, '') or ''))
        item['answer'], item['check'], item['slip'] = get('answer').strip()[:300], get('check').strip()[:300], get('slip').strip()[:300]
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
    items = [{key: value for key, value in item.items() if key not in {'ask', 'choices', 'context', 'kid_answer_as_written'}} for item in findings['items']]
    return scrub({'kid': findings['kid'], 'page': findings['page'], 'items': items, 'lesson_id': findings.get('lesson_id')}, findings.get('private'))
