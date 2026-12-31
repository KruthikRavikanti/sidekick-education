"""Background lesson builds. One at a time in a process, never while a child's request waits."""
import asyncio
import sqlite3

from backend.provider import ExtractionError

from . import earlykey, findings, library
from .build import RobotUnavailable, VoiceError, build_lesson
from .config import LessonSettings
from .robot import run_robot

_drain_lock = asyncio.Lock()


def log(event, **fields):
    """One line for the server log. Ids, counts and reason codes only: never homework wording, a name or a prompt."""
    print('lesson ' + event + ' ' + ' '.join(f'{key}={value}' for key, value in fields.items()), flush=True)


def where(error):
    """Where in Sidekick's own code an error was raised: file, line and function, never its message (a build's text
    is never logged)."""
    import traceback
    from pathlib import Path
    frames = traceback.extract_tb(error.__traceback__)
    ours = [frame for frame in frames if '/backend/' in frame.filename.replace('\\', '/')] or frames
    return f'{Path(ours[-1].filename).name}:{ours[-1].lineno}:{ours[-1].name}' if ours else ''


def question_of(db, ref):
    """The question bank id behind a practice puzzle's ref ("{set}:{position}"), or the ref itself for a plain starter problem."""
    test_id, _, position = str(ref).partition(':')
    with db.transaction() as conn:
        row = conn.execute('SELECT question_id FROM practice_answers WHERE test_id=? AND position=?', (test_id, position if position.isdigit() else -1)).fetchone()
        skill = conn.execute('SELECT result_json FROM practice_tests WHERE id=?', (test_id,)).fetchone()
    return row['question_id'] if row else f"starter:{(library.decode(skill['result_json'], {}) if skill else {}).get('lessonSkill')}:{position}"


async def build_one(db, clock, job, adapter=None, voice=None, robot=None, settings=None):
    """Run one claimed job to the end and record what happened. Returns (lesson id or None, outcome)."""
    settings = settings or LessonSettings.from_env()
    lesson_id, status, outcome, result = None, 'failed', {'code': 'processing_failed'}, None
    shipped = {}   # the lesson that went out before its polish, if one did
    test_id = job['practice_test_id']   # set when the lesson comes from finished practice puzzles instead of an upload

    def read(conn):
        if test_id:
            from backend.practice.followup import findings as practice_findings
            return practice_findings(conn, job['kid_id'], test_id)
        return findings.page_findings(conn, job['kid_id'], job['upload_id'], settings.subjects, settings.when_all_right, settings.when_unanswered)

    try:
        with db.transaction() as conn:
            found = read(conn)
        # An answer key still being worked out from the upload (earlykey.py) is waited for a little, not asked for twice.
        waited = 0
        while found and any(clock.now() - at < earlykey.PENDING_SECONDS for at in (found.get('pending') or {}).values()) and waited < earlykey.WAIT_SECONDS:
            await asyncio.sleep(1)
            waited += 1
            with db.transaction() as conn:
                found = read(conn)
        if found is None:
            status, outcome = 'none', {'code': 'upload_gone'}
        else:
            with db.transaction() as conn:
                found['recent'] = library.recent(conn, job['kid_id'])
            if adapter is None:
                from .writer import ModelLessonAdapter
                adapter = ModelLessonAdapter(settings)
            if voice is None:
                from .voice import make_voice
                voice = make_voice(settings)
            lesson_id = library.uid()

            async def ship(first):
                # The lesson passed everything but polish: the child gets it now, and the polish replaces it if it passes too.
                with db.transaction() as conn:
                    now = clock.now()
                    library.save_lesson(conn, now, job['kid_id'], job['upload_id'], first, lesson_id=lesson_id, model=getattr(adapter, 'model', '') or 'unknown', practice_test_id=test_id)
                    library.close_job(conn, job['id'], now, 'done', lesson_id=lesson_id, outcome={'code': 'built', 'early': True, 'modelCalls': first.model_calls, 'robotRuns': first.robot_runs,
                                                                                                'stages': [str(entry.get('stage', ''))[:12] for entry in first.history][:12]})
                shipped['lesson'] = first.lesson
                log('ready', job=job['id'][:8], before='polish', model_calls=first.model_calls, robot_runs=first.robot_runs)
            result = await build_lesson(found, adapter, voice, robot=robot or run_robot, review=settings.review, lesson_id=lesson_id, new_pieces=settings.new_pieces, ship=ship,
                                       when_all_right=settings.when_all_right and not test_id, when_unanswered=settings.when_unanswered or bool(test_id))
            for ref in found.get('mismatch') or []:   # the bank's answer and the lesson's own key differ: a person should look at this puzzle
                log('answer_mismatch', question=question_of(db, ref))
            if found.get('page_mismatch'):   # how often the page check and the lesson's key differ on homework: a count, nothing from the page
                log('page_mismatch', problems=found['page_mismatch'])
            # The steps that sent the script back, in order (checks, robot, review, polish, voice): names only, never the reasons.
            outcome = {'code': result.outcome, 'modelCalls': result.model_calls, 'robotRuns': result.robot_runs,
                       'stages': [str(entry.get('stage', ''))[:12] for entry in result.history][:12]}
            if (result.brief or {}).get('mode') == 'got_it':
                outcome['fromRightAnswer'] = True
            if (result.brief or {}).get('mode') == 'from_start':
                outcome['fromUnanswered'] = True
            if result.new_piece:
                outcome['newPiece'] = result.new_piece   # a piece name, chosen by the builder; never its file
            if result.ok:
                status = 'done'
            elif result.outcome in {'nothing_to_teach', 'kit_request'}:
                status, outcome['notes'] = 'none', [str(note)[:300] for note in result.notes][:12]
            else:
                outcome['history'] = result.history[-6:]
    except ExtractionError as error:
        # The provider code is safe to keep; provider bodies and prompts are never stored.
        outcome = {'code': error.code}
    except RobotUnavailable:
        outcome = {'code': 'robot_unavailable'}
    except VoiceError as error:
        done = error.result
        outcome = {'code': error.code, 'detail': error.detail, 'modelCalls': done.model_calls if done else 0, 'robotRuns': done.robot_runs if done else 0}
    except Exception as error:   # a build must never take the server down, and its text is never logged
        outcome = {'code': 'processing_failed', 'kind': type(error).__name__, 'at': where(error)}
    if shipped:
        # A lesson already went out. The polish either replaces it (it passed everything too) or it stays as it is.
        outcome['early'] = True
        outcome['polished'] = bool(status == 'done' and result is not None and result.lesson is not shipped['lesson'])
        if status != 'done':
            outcome = {**outcome, 'code': 'built', 'polish': outcome.get('code')}
        status = 'done'
    try:
        with db.transaction() as conn:
            now = clock.now()
            if shipped:
                if outcome['polished']:
                    library.replace_lesson(conn, lesson_id, result, model=getattr(adapter, 'model', '') or 'unknown')
            elif status == 'done':
                library.save_lesson(conn, now, job['kid_id'], job['upload_id'], result, lesson_id=lesson_id, model=getattr(adapter, 'model', '') or 'unknown', practice_test_id=test_id)
            elif result is not None and result.outcome == 'kit_request' and result.kit_request:
                library.save_kit_request(conn, now, job['upload_id'], str((result.brief or {}).get('skill', {}).get('subskill_id') or ''), result.kit_request, practice_test_id=test_id)
            library.close_job(conn, job['id'], now, status, lesson_id=lesson_id if status == 'done' else None, outcome=outcome)
    except sqlite3.IntegrityError:
        # The upload (or the child) was deleted while the lesson was being built. There is nothing to keep.
        status, outcome, lesson_id = 'none', {'code': 'upload_gone'}, None
    log('build', job=job['id'][:8], status=status, code=outcome.get('code'), model_calls=outcome.get('modelCalls', 0), robot_runs=outcome.get('robotRuns', 0),
        stages=','.join(outcome.get('stages') or []) or '-', **({'new_piece': outcome['newPiece']} if outcome.get('newPiece') else {}),
        **({'from': 'right_answer'} if outcome.get('fromRightAnswer') else {'from': 'unanswered'} if outcome.get('fromUnanswered') else {}),
        **({'early': 'yes', 'polished': 'yes' if outcome.get('polished') else 'no'} if outcome.get('early') else {}),
        **({'detail': '"' + outcome['detail'] + '"'} if outcome.get('detail') else {}),
        **({'kind': outcome['kind'], 'at': outcome.get('at') or '-'} if outcome.get('kind') else {}))
    return (lesson_id if status == 'done' else None), outcome


async def drain(db, clock, adapter=None, voice=None, robot=None, limit=10):
    """Work through queued builds. Safe to call often: only one drain runs at a time."""
    if _drain_lock.locked():
        return 0
    done = 0
    async with _drain_lock:
        while done < limit:
            with db.transaction() as conn:
                job = library.claim_next(conn, clock.now())
            if not job:
                break
            await build_one(db, clock, job, adapter, voice, robot)
            done += 1
    return done
