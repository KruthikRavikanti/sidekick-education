"""Practice routes. They reuse the app's cookie, profile version, parent PIN and CSRF boundary."""
from fastapi import APIRouter, BackgroundTasks, Query, Request

from backend.accounts.security import AccountError, get_security, require_parent, require_session
from backend.processing import processing_mode

from . import service
from .models import AnswerRequest, SendRequest, StartRequest

router = APIRouter(prefix='/api/practice')


def kid_context(request):
    active = require_session(request)
    if active.mode != 'kid' or not active.active_kid_profile_id:
        raise AccountError('kid_required', 'Choose a child profile to continue.', 403)
    return get_security(request), active.active_kid_profile_id, active


def push_lessons(request, background, wanted):
    """Build a queued lesson after the reply. With a separate worker, the worker picks it up by itself."""
    if wanted and processing_mode(get_security(request)) != 'worker':
        from backend.lessons import jobs
        security, state = get_security(request), request.app.state
        background.add_task(jobs.drain, security.db, security.clock, getattr(state, 'lesson_adapter', None), getattr(state, 'lesson_voice', None), getattr(state, 'lesson_robot', None))


@router.get('/kid/home')
def home(request: Request):
    return service.home(*kid_context(request))


@router.get('/kid/topics')
def topics(request: Request, grade: str | None = None):
    return service.topics(*kid_context(request), grade)


@router.post('/kid/tests')
def start(body: StartRequest, request: Request):
    security, kid_id, active = kid_context(request)
    return service.start(security, kid_id, body, active)


@router.get('/kid/tests/{test_id}')
def puzzle(test_id: str, request: Request):
    security, kid_id, active = kid_context(request)
    return service.puzzle(security, kid_id, test_id, active)


@router.post('/kid/tests/{test_id}/answers')
def answer(test_id: str, body: AnswerRequest, request: Request, background: BackgroundTasks):
    security, kid_id, active = kid_context(request)
    view, queued = service.answer(security, kid_id, test_id, body, active)
    push_lessons(request, background, queued)
    return view


@router.get('/kid/tests/{test_id}/results')
def results(test_id: str, request: Request, background: BackgroundTasks):
    security, kid_id, active = kid_context(request)
    view, queued = service.results(security, kid_id, test_id, active)
    push_lessons(request, background, queued)   # a queued lesson nothing is working on (the server restarted) starts again
    return view


@router.get('/kid/tests/{test_id}/answers')
def my_answers(test_id: str, request: Request):
    security, kid_id, active = kid_context(request)
    return service.my_answers(security, kid_id, test_id, active)


@router.get('/parent/{kid_id}/tests')
def parent_tests(kid_id: str, request: Request, grade: str | None = None, limit: int = Query(60, ge=1, le=2000)):
    return service.parent_tests(get_security(request), kid_id, require_parent(request), grade, limit)


@router.post('/parent/{kid_id}/tests')
def send(kid_id: str, body: SendRequest, request: Request):
    return service.send(get_security(request), kid_id, body, require_parent(request))


@router.post('/parent/{kid_id}/tests/{test_id}/take-back')
def take_back(kid_id: str, test_id: str, request: Request):
    return service.take_back(get_security(request), kid_id, test_id, require_parent(request))


@router.get('/parent/{kid_id}/tests/{test_id}')
def parent_test(kid_id: str, test_id: str, request: Request):
    return service.parent_test(get_security(request), kid_id, test_id, require_parent(request))
