"""A whole lesson build on a made-up page, with the real model, robot and voice, saving nothing.

This is how the people running Sidekick check that lessons work where the app is deployed, without using
any family's homework: `python -m backend.lessons smoke`, or set SIDEKICK_LESSONS_SMOKE=1 and the server runs
it once when it starts. The result is one log line and is shown at /api/lessons/health.
"""
import copy
import time

from backend.provider import ExtractionError

from .build import RobotUnavailable, VoiceError, build_lesson
from .config import LessonSettings


def _item(n, problem, kid_answer, skill, marked):
    ask = marked == 'not right'
    return {'n': n, 'ref': f'smoke-{n}', 'problem': problem, 'choices': [], 'context': ['Subtract. Show your work.'], 'kid_answer': kid_answer, 'kid_work': '',
            'answer': '', 'check': '', 'slip': '', 'subskill_id': skill, 'marked': marked, 'confidence': 'clear', 'unsure': '', 'ask': ask, 'hold': not ask}


# Nobody's homework: a made-up subtraction page with one answer that took the smaller digit from the larger.
PAGE = {'kid': {'grade': '2'}, 'page': {'title': 'Subtraction practice', 'subject': 'Math'}, 'private': [], 'items': [
    _item('1', '58 - 23 =', '35', '2.NBT.B.5-2', 'right'),
    _item('2', '47 - 19 =', '32', '2.NBT.B.5-2', 'not right'),
    _item('3', '64 - 31 =', '33', '2.NBT.B.5-2', 'right'),
]}


async def run(settings=None, adapter=None, voice=None, robot=None):
    """Returns a small summary dict. Never raises."""
    settings = settings or LessonSettings.from_env()
    started, out = time.time(), {'status': 'failed'}
    try:
        if adapter is None:
            from .writer import ModelLessonAdapter
            adapter = ModelLessonAdapter(settings)
        if voice is None:
            from .voice import make_voice
            voice = make_voice(settings)
        kwargs = {'robot': robot} if robot else {}
        result = await build_lesson(copy.deepcopy(PAGE), adapter, voice, review=settings.review, lesson_id='smoke', **kwargs)
        out = {'status': result.outcome, 'modelCalls': result.model_calls, 'robotRuns': result.robot_runs, 'voice': result.voice, 'model': str(getattr(adapter, 'model', ''))[:60],
               'clips': len(result.audio), 'audioKb': round(sum(len(data) for data in result.audio.values()) / 1024),
               'spokenSeconds': round(sum(clip.get('d', 0) for clip in (result.lesson or {}).get('clips', {}).values())),
               'pieces': sorted({action.get('piece') for part in (result.lesson or {}).get('parts', []) for step in part.get('steps', []) for action in step.get('do', []) if action.get('piece')})[:8],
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
        out['code'], out['kind'] = 'processing_failed', type(error).__name__
    out['seconds'] = round(time.time() - started)
    return out


async def run_and_log():
    import json
    from . import service
    service.set_smoke({'status': 'running'})
    result = await run()
    service.set_smoke(result)
    print('lesson smoke ' + json.dumps(result, ensure_ascii=False, separators=(',', ':')), flush=True)
    return result
