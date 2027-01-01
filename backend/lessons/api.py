"""Lesson routes. They reuse the app's cookie, profile version and CSRF boundary."""
from fastapi import APIRouter, BackgroundTasks, Query, Request
from fastapi.responses import JSONResponse, Response

from backend.accounts.security import AccountError, get_security, require_parent, require_session
from backend.processing import processing_mode
from . import after_upload, another, jobs, service
from .models import AnotherRequest, FinishRequest, UploadRef

router = APIRouter(prefix='/api/lessons')


def kid_context(request):
    active = require_session(request)
    if active.mode != 'kid' or not active.active_kid_profile_id:
        raise AccountError('kid_required', 'Choose a child profile to continue.', 403)
    return get_security(request), active.active_kid_profile_id, active


def push(request, background, wanted):
    """With a separate worker, the worker picks queued lessons up by itself. Otherwise the build runs here, after the reply."""
    security = get_security(request)
    if wanted and processing_mode(security) != 'worker':
        state = request.app.state
        background.add_task(jobs.drain, security.db, security.clock, getattr(state, 'lesson_adapter', None), getattr(state, 'lesson_voice', None), getattr(state, 'lesson_robot', None))


def make_another(request, background, wanted):
    """The same for one step seen another way, in a line of its own: a child is waiting for it."""
    security = get_security(request)
    if wanted and processing_mode(security) != 'worker':
        state = request.app.state
        background.add_task(another.drain, security.db, security.clock, getattr(state, 'lesson_adapter', None), getattr(state, 'lesson_voice', None), getattr(state, 'another_robot', None))


@router.get('/health')
def health(request: Request):
    return JSONResponse(service.health(get_security(request)), headers={'Cache-Control': 'no-store'})


@router.get('/kid/suggestion')
def suggestion(uploadId: str, request: Request):
    security, kid_id, active = kid_context(request)
    return service.suggestion(security, kid_id, uploadId, active)


@router.post('/kid/request')
def request_build(body: UploadRef, request: Request, background: BackgroundTasks):
    security, kid_id, active = kid_context(request)
    result = service.request_build(security, kid_id, body.uploadId, active)
    push(request, background, result.pop('kick'))
    return result


@router.get('/kid/practice')
def practice(request: Request, background: BackgroundTasks):
    # Declared before /kid/{lesson_id}, so "practice" is never read as a lesson id.
    security, kid_id, active = kid_context(request)
    result = service.practice(security, kid_id, active)
    push(request, background, result.pop('kick'))
    return result


@router.get('/kid/added')
def added(request: Request, background: BackgroundTasks):
    security, kid_id, active = kid_context(request)
    result = after_upload.added(security, kid_id, active)
    push(request, background, bool(result['page']) and result['page']['state'] == 'making')
    return result


@router.get('/kid/own-page')
def own_page(request: Request):
    return after_upload.own_page(*kid_context(request))


@router.get('/kid/{lesson_id}')
def lesson(lesson_id: str, request: Request):
    security, kid_id, active = kid_context(request)
    return service.lesson_view(security, kid_id, lesson_id, active)


@router.get('/kid/{lesson_id}/frame')
def lesson_frame(lesson_id: str, request: Request):
    security, kid_id, active = kid_context(request)
    html, headers = service.lesson_frame(security, kid_id, lesson_id, active)
    return Response(content=html, headers=headers)


@router.post('/kid/{lesson_id}/finish')
def finish(lesson_id: str, body: FinishRequest, request: Request):
    security, kid_id, active = kid_context(request)
    return service.finish(security, kid_id, lesson_id, body, active)


@router.post('/kid/{lesson_id}/another')
def ask_another(lesson_id: str, body: AnotherRequest, request: Request, background: BackgroundTasks):
    """"Show me another way" on one step. The reply says whether it is ready or being made; the page asks again until it is."""
    security, kid_id, active = kid_context(request)
    result, make = another.ask(security, kid_id, lesson_id, body, active)
    make_another(request, background, make)
    return result


@router.get('/kid/{lesson_id}/another/{another_id}')
def another_state(lesson_id: str, another_id: str, request: Request, background: BackgroundTasks):
    security, kid_id, active = kid_context(request)
    result = another.view(security, kid_id, lesson_id, another_id, active)
    make_another(request, background, result['state'] == 'making' and not another.busy())   # the server may have restarted since it was asked for
    return result


@router.get('/kid/{lesson_id}/another/{another_id}/frame')
def another_frame(lesson_id: str, another_id: str, request: Request):
    security, kid_id, active = kid_context(request)
    html, headers = another.frame(security, kid_id, lesson_id, another_id, active)
    return Response(content=html, headers=headers)


@router.get('/parent/{kid_id}/history')
def history(kid_id: str, request: Request, limit: int = Query(50, ge=1, le=2000)):
    return service.history(get_security(request), kid_id, require_parent(request), limit)


@router.get('/parent/{kid_id}/made/{upload_id}')
def made(kid_id: str, upload_id: str, request: Request, background: BackgroundTasks):
    result = after_upload.made(get_security(request), kid_id, upload_id, require_parent(request))
    push(request, background, result['lesson']['state'] == 'making')
    return result


@router.get('/parent/{kid_id}/{lesson_id}')
def parent_lesson(kid_id: str, lesson_id: str, request: Request):
    return service.parent_lesson(get_security(request), kid_id, lesson_id, require_parent(request))


@router.get('/parent/{kid_id}/{lesson_id}/frame')
def parent_frame(kid_id: str, lesson_id: str, request: Request):
    html, headers = service.parent_frame(get_security(request), kid_id, lesson_id, require_parent(request))
    return Response(content=html, headers=headers)
