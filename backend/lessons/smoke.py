"""A whole lesson build on a made-up page, with the real model, robot and voice, saving nothing.

This is how the people running Sidekick check that lessons work where the app is deployed, without using
any family's homework: `python -m backend.lessons smoke`, or set SIDEKICK_LESSONS_SMOKE and the server runs
it once when it starts ("true" for one page, "all" for every made-up page). The result is a log line for
each page and is shown at /api/lessons/health.
"""
import copy
import time

from backend.provider import ExtractionError

from .build import RobotUnavailable, VoiceError, build_lesson
from .config import LessonSettings
from .frame import pieces_used


def _item(n, problem, kid_answer, skill, marked, directions='Show your work.', example='', work=''):
    ask = marked == 'not right'
    return {'n': n, 'ref': f'smoke-{n}', 'problem': problem, 'choices': [], 'context': [directions], 'kid_answer': kid_answer, 'kid_work': work, 'example': example,
            'answer': '', 'check': '', 'slip': '', 'subskill_id': skill, 'marked': marked, 'confidence': 'clear', 'unsure': '', 'ask': ask, 'hold': not ask}


def _page(grade, title, *items):
    return {'kid': {'grade': grade}, 'page': {'title': title, 'subject': 'Math'}, 'private': [], 'items': list(items)}


# Nobody's homework: made-up pages, each with one answer that shows a slip children really make.
PAGES = {
    'subtraction': _page('2', 'Subtraction practice',
                         _item('1', '58 - 23 =', '35', '2.NBT.B.5-2', 'right'), _item('2', '47 - 19 =', '32', '2.NBT.B.5-2', 'not right'), _item('3', '64 - 31 =', '33', '2.NBT.B.5-2', 'right')),
    'area': _page('3', 'Area practice',
                  _item('3', 'Area of a 2 by 4 rectangle =', '8', '3.MD.C.7-1', 'right', 'Find the area.'), _item('4', 'Area of a 5 by 3 rectangle =', '16', '3.MD.C.7-1', 'not right', 'Find the area.')),
    'rounding': _page('3', 'Rounding',
                      _item('1', 'Round 682 to the nearest hundred.', '700', '3.NBT.A.1-1', 'right'), _item('2', 'Round 347 to the nearest hundred.', '400', '3.NBT.A.1-1', 'not right')),
    'fractions': _page('5', 'Adding fractions',
                       _item('5', '1/4 + 2/4 =', '3/4', '5.NF.A.1-2', 'right', 'Add.'), _item('6', '1/2 + 1/3 =', '2/5', '5.NF.A.1-2', 'not right', 'Add.')),
    'decimals': _page('5', 'Decimals times ten',
                      _item('3', '5 × 10 =', '50', '5.NBT.A.2-2', 'right', 'Multiply.'), _item('4', '3.6 × 10 =', '3.60', '5.NBT.A.2-2', 'not right', 'Multiply.')),
    'order': _page('6', 'Order of operations',
                   _item('1', '(3 + 4) × 2 =', '14', '6.EE.A.2-4', 'right', 'Find the value.'), _item('2', '3 + 4 × 2 =', '14', '6.EE.A.2-4', 'not right', 'Find the value.')),
    'percent': _page('6', 'Percent of a number',
                     _item('1', 'What is 50% of 80?', '40', '6.RP.A.3-4', 'right'), _item('2', 'What is 25% of 80?', '2000', '6.RP.A.3-4', 'not right')),
    'rates': _page('6', 'Ratio word problems',
                   _item('1', 'A 2-month gym membership costs $125. At the same rate, how much do 8 months cost?', '7.8', '6.RP.A.3-1', 'not right', 'Solve.')),
}
# The problem that confused a real child (issue #182), kept as a test for good: at two grades, with a method named in the directions,
# with an example worked out on the page, and with no clue at all. Each should get its own lesson.
_HOMEWORK = '3/7 × 1/5 + 2/7 × 1/5 ='
PAGES |= {
    'homework': _page('7', 'Order of operations with fractions', _item('4', _HOMEWORK, '5/70', '7.NS.A.3-1', 'not right', 'Find the value.')),
    'homework-grade-4': _page('4', 'Order of operations with fractions', _item('4', _HOMEWORK, '5/70', '7.NS.A.3-1', 'not right', 'Find the value.')),
    'homework-named': _page('7', 'Order of operations with fractions', _item('4', _HOMEWORK, '5/70', '7.NS.A.3-1', 'not right', 'Use the distributive property to find each value.')),
    'homework-example': _page('7', 'Fractions', _item('4', _HOMEWORK, '5/70', '7.NS.A.3-1', 'not right', 'Find the value.',
                                                    example='Example\n1/3 × 1/4 + 1/3 × 2/4\n= 1/3 × (1/4 + 2/4)\n= 1/3 × 3/4\n= 3/12\n= 1/4')),
}
PAGE = PAGES['subtraction']


def outline(lesson):
    """A lesson in plain words, for a person to read: its way, its steps, what is said, and what the child is asked to do."""
    out = [f"{lesson.get('title')} | way: {(lesson.get('way') or {}).get('name', '-')} (from: {(lesson.get('way') or {}).get('from', '-')})", f"steps: {' > '.join(lesson.get('steps') or [])}", f"find: {(lesson.get('source') or {}).get('find')}"]
    from .engine.checks import _events
    for part in lesson.get('parts') or []:
        out.append(f"[{part.get('name')}]")
        for kind, item, _ in _events(lesson, part):
            if kind == 'say':
                out.append('  ' + item)
            elif kind == 'turn':
                choices = ' / '.join(str(option.get('t')) for option in item.get('options') or []) or ' / '.join(str(tile) for tile in item.get('tiles') or [])
                out.append(f"  >> {item.get('type')}{' (alone)' if item.get('alone') else ''}: {item.get('ask')}" + (f' [{choices}]' if choices else '') + f" right: {item.get('right', item.get('value', item.get('count')))}")
            else:
                out.append('    . ' + ' '.join(f'{key}={value}' for key, value in item.items() if key != 'when'))
    out.append(f"trick: {lesson.get('trick')}")
    return '\n'.join(out)


def packed(lesson, name, size=3000):
    """The whole script as short lines of text, so it can be taken from a log and played somewhere else."""
    import base64
    import json
    import zlib
    text = base64.b64encode(zlib.compress(json.dumps(lesson, ensure_ascii=False, separators=(',', ':')).encode('utf-8'), 9)).decode('ascii')
    parts = [text[at:at + size] for at in range(0, len(text), size)]
    return [f'lesson smoke-script {name} {index}/{len(parts)} {part}' for index, part in enumerate(parts, 1)]


async def run(settings=None, adapter=None, voice=None, robot=None, page='subtraction', keep=None):
    """Build one made-up page. Returns a small summary dict. Never raises. `keep`, a dict, is given the built lesson."""
    settings = settings or LessonSettings.from_env()
    started, out = time.time(), {'page': page, 'status': 'failed'}
    try:
        if adapter is None:
            from .writer import ModelLessonAdapter
            adapter = ModelLessonAdapter(settings)
        if voice is None:
            from .voice import make_voice
            voice = make_voice(settings)
        kwargs = {'robot': robot} if robot else {}
        result = await build_lesson(copy.deepcopy(PAGES[page]), adapter, voice, review=settings.review, lesson_id=f'smoke-{page}', **kwargs)
        if keep is not None and result.lesson:
            keep['lesson'] = result.lesson
        out = {'page': page, 'status': result.outcome, 'modelCalls': result.model_calls, 'robotRuns': result.robot_runs, 'voice': result.voice, 'model': str(getattr(adapter, 'model', ''))[:60],
               'clips': len(result.audio or {}), 'audioKb': round(sum(len(data) for data in (result.audio or {}).values()) / 1024),
               'spokenSeconds': round(sum(clip.get('d', 0) for clip in (result.lesson or {}).get('clips', {}).values())),
               'pieces': pieces_used(result.lesson or {})[:8], 'way': (result.lesson or {}).get('way'),
               'tries': [{'stage': entry['stage'], 'problems': [str(problem)[:200] for problem in entry['problems'][:4]]} for entry in result.history[-4:]]}
        if result.kit_request:
            out['kitRequest'] = {key: str(value)[:200] for key, value in result.kit_request.items()}
    except ExtractionError as error:
        out['code'] = error.code
    except RobotUnavailable as error:
        out['code'], out['detail'] = 'robot_unavailable', str(error)[-200:]
    except VoiceError as error:
        out['code'], out['detail'] = error.code, error.detail
        if error.result is not None:
            out['modelCalls'], out['robotRuns'] = error.result.model_calls, error.result.robot_runs
            out['tries'] = [{'stage': entry['stage'], 'problems': [str(problem)[:200] for problem in entry['problems'][:4]]} for entry in error.result.history[-4:]]
    except Exception as error:
        from .jobs import where
        out['code'], out['kind'], out['at'] = 'processing_failed', type(error).__name__, where(error)
    out['seconds'] = round(time.time() - started)
    return out


async def another(lesson, page, settings=None, adapter=None, voice=None, turns=2):
    """Write "Show me another way" for the first turns of a built lesson, every kind there is. Yields (summary, explanation or None)."""
    from . import another as ways
    settings = settings or LessonSettings.from_env()
    if adapter is None:
        from .writer import ModelLessonAdapter
        adapter = ModelLessonAdapter(settings)
    if voice is None:
        from .voice import make_voice
        voice = make_voice(settings)
    places = [(part, step) for part, one in enumerate(lesson['parts']) for step, item in enumerate(one.get('steps') or [])
              if 'turn' in item and not item['turn'].get('alone') and (item['turn'].get('type') != 'choose' or item['turn'].get('must'))]   # the steps that have the button
    skill, grade = lesson['skill']['id'], PAGES[page]['kid']['grade']
    for part, step in places[:turns]:
        for kind in ways.kinds_for(lesson, part, step, skill):
            started, row = time.time(), {'id': f'{page}-{part}-{step}-{kind}', 'part': part, 'step': step, 'kind': kind}
            made, _, _, history = await ways.make(lesson, {'subskill_id': skill}, row, grade, adapter, voice)
            yield {'page': page, 'turn': lesson['parts'][part]['steps'][step]['turn'].get('ask'), 'kind': kind, 'made': made is not None, 'seconds': round(time.time() - started),
                   'pieces': pieces_used(made or {}), 'tries': [{'stage': entry['stage'], 'problems': [str(problem)[:200] for problem in entry['problems'][:3]]} for entry in history]}, made


async def run_and_log(option='true'):
    """The check the server runs at start when SIDEKICK_LESSONS_SMOKE is set.

    "true" builds one made-up page. "all" builds every made-up page, one after another. Adding ":show" (as in
    "all:show") also writes each built lesson's script to the log, packed, so it can be played back elsewhere.
    Every line is about a made-up page; nothing here touches a family's work.
    """
    import json
    from . import service
    choice, _, extra = str(option).strip().casefold().partition(':')
    names = list(PAGES) if choice == 'all' else [choice] if choice in PAGES else ['subtraction']
    started, done = time.time(), {}
    service.set_smoke({'status': 'running', 'pages': {}})
    for name in names:
        keep = {}
        result = await run(page=name, keep=keep)
        done[name] = result['status'] if result['status'] != 'failed' else result.get('code', 'failed')
        service.set_smoke({'status': 'running', 'pages': dict(done)})
        print('lesson smoke ' + json.dumps(result, ensure_ascii=False, separators=(',', ':')), flush=True)
        if extra == 'show' and keep.get('lesson'):
            for line in packed(keep['lesson'], name):
                print(line, flush=True)
    summary = {'status': 'done', 'built': sum(1 for state in done.values() if state == 'built'), 'of': len(done), 'pages': done, 'seconds': round(time.time() - started)}
    service.set_smoke(summary)
    print('lesson smoke-done ' + json.dumps(summary, separators=(',', ':')), flush=True)
    return summary
