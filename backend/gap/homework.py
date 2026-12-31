"""Checkpointed private homework pipeline. Model calls are outside SQLite transactions."""
import asyncio
import hashlib
import inspect
import json
import os
import re
import secrets
import sqlite3
from typing import Callable

from starlette.concurrency import run_in_threadpool

from backend.accounts.security import AccountError
from backend.log import note
from backend.models import Extraction, ExtractionResponse
from backend.provider import ExtractionError, model_for
from backend.usage import check_upload, metered_upload
from .grading import grade_homework, language_task_supported, split_quantity, ungraded
from .homework_models import GradeDecision, MappingDecision, ReviewedGrade, SignatureDecision, WorkCheck
from .storage import check_picture, cleanup_references, content_hash, mask_header, prepare_pages, read_bytes, reading_copy, save_bytes
from .upload_status import NO_PROBLEMS, OURS_TO_FIX, upload_status
from .vision import PROMPT_VERSION, VisionAdapter, redact


def _json(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), sort_keys=True)


def assert_scope(security, connection, kid_id, expected_session=None):
    if expected_session is not None:
        session = security.assert_active(connection, expected_session, expected_session.mode)
        profile = security.owned_kid(connection, expected_session.account_id, kid_id)
        if session["mode"] == "kid" and session["active_kid_profile_id"] != kid_id:
            raise AccountError("profile_changed", "Your profile changed. Refresh the page and try again.", 409)
        if session["mode"] not in {"kid", "parent"}:
            raise AccountError("kid_required", "Choose a child profile to continue.", 403)
        return profile
    profile = connection.execute("SELECT * FROM kid_profiles WHERE id=?", (kid_id,)).fetchone()
    if not profile:
        raise AccountError("not_found", "That child profile was not found.", 404)
    return profile


def _owned_upload(security, connection, kid_id, upload_id, expected_session=None):
    assert_scope(security, connection, kid_id, expected_session)
    row = connection.execute("SELECT * FROM homework_uploads WHERE id=? AND kid_id=?", (upload_id, kid_id)).fetchone()
    if not row:
        raise AccountError("not_found", "That page was not found.", 404)
    return row


def _audit(security, task, reference, outcome, *, confidence=None, revision="", model="",kid_id=None):
    from .service import audit_model
    # The explanation is deliberately a fixed operational label, not copied model text.
    audit_model(security, task, reference, outcome, model=model, prompt_version=PROMPT_VERSION, catalog_revision=revision, confidence=confidence, explanation="Structured decision validated; worksheet content omitted from audit.",kid_id=kid_id)


def fingerprint(problem, context):
    # Student work and printed page numbering do not create fresh question evidence.
    normalized = {"question": problem.get("question"), "choices": problem.get("answer_choices", []), "context": context}
    def normalize(value):
        if isinstance(value, str):
            return " ".join(value.casefold().split())
        if isinstance(value, dict):
            return {key: normalize(item) for key, item in value.items() if key != "id"}
        if isinstance(value, list):
            return [normalize(item) for item in value]
        return value
    return hashlib.sha256(_json(normalize(normalized)).encode()).hexdigest()


def aggregate_pages(pages, source):
    if len(pages) == 1:
        return {**pages[0], "source": source}
    worked = [page for page in pages if page["problems"]] or pages   # a page without problems says nothing about the subject
    worksheet = json.loads(_json(worked[0]["worksheet"]))
    worksheet["shared_context"] = []
    worksheet["directions"] = []
    problems = []
    subjects = {page["worksheet"]["subject"] for page in worked}
    worksheet["subject"] = next(iter(subjects)) if len(subjects) == 1 else "unknown"
    worksheet["subject_uncertain"] = any(page["worksheet"]["subject_uncertain"] for page in worked) or len(subjects) != 1
    for index, page in enumerate(pages, 1):
        worksheet["directions"].extend(page["worksheet"]["directions"])
        for context in page["worksheet"]["shared_context"]:
            worksheet["shared_context"].append({**context, "id": f"page{index}:{context['id']}"})
        for problem in page["problems"]:
            problems.append({**problem, "id": f"page{index}:{problem['id']}", "context_refs": [f"page{index}:{ref}" for ref in problem["context_refs"]]})
    return ExtractionResponse.model_validate({"worksheet": worksheet, "problems": problems, "source": source}).model_dump()


def _answer(problem) -> str | None:
    """Whether one answer was right, in page order, safe for the child to see: correct, incorrect,
    ungraded (not checked), or None while the check is still running. Marks a teacher made on the paper play
    no part: Sidekick decides from the child's answer alone."""
    if not problem["grading_json"]:
        return None
    correctness = json.loads(problem["grading_json"]).get("correctness")
    return correctness if correctness in ("correct", "incorrect", "ungraded") else "ungraded"


def _work(problem) -> dict | None:
    """How far the child's work got and which written steps hold up, safe for the child to see: marks only, never
    the reader's own words or its answer. Shown only beside a verdict the child also sees."""
    if _answer(problem) not in ("correct", "incorrect"):
        return None
    work = json.loads(problem["grading_json"]).get("work")
    if not isinstance(work, dict):
        return None
    return {"reached": work.get("reached"), "steps": work.get("step_marks") or []}


def _job_status(connection, upload_id):
    """Where the background reader is with this upload, when there is one: queued, running, done or failed."""
    job = connection.execute("SELECT status FROM processing_jobs WHERE upload_id=?", (upload_id,)).fetchone()
    return job["status"] if job else None


def upload_view(security, kid_id, upload_id, *, expected_session=None, include_analysis=True):
    with security.db.transaction() as connection:
        row = _owned_upload(security, connection, kid_id, upload_id, expected_session)
        problems = connection.execute("SELECT * FROM homework_problems WHERE upload_id=? AND kid_id=? ORDER BY page_number,problem_order", (upload_id, kid_id)).fetchall()
        # How many pages have been read so far, for the "Page 3 of 6" on the reading screen.
        pages_read = connection.execute("SELECT COUNT(*) FROM homework_pages WHERE upload_id=?", (upload_id,)).fetchone()[0]
        result = {"id": row["id"], "state": row["state"], "stage": row["stage"], "pageCount": len(json.loads(row["pages_json"])), "pagesRead": pages_read, "problemCount": len(problems), "retryCount": row["retry_count"], "createdAt": row["created_at"], "updatedAt": row["updated_at"], **upload_status(row, _job_status(connection, upload_id)), "extraction": json.loads(row["extraction_json"]) if row["extraction_json"] else None, "answers": [_answer(problem) for problem in problems], "work": [_work(problem) for problem in problems]}
        if include_analysis:
            result["problems"] = [{"id": problem["id"], "page": problem["page_number"], "order": problem["problem_order"], "extracted": json.loads(problem["extraction_json"]), "context": json.loads(problem["context_json"]), "teacherMarks": json.loads(problem["teacher_marks_json"]), "teacherConflict": bool(problem["teacher_conflict"]), "grading": json.loads(problem["grading_json"]) if problem["grading_json"] else None, "mapping": json.loads(problem["mapping_json"]) if problem["mapping_json"] else None, "signature": json.loads(problem["signature_json"]) if problem["signature_json"] else None} for problem in problems]
    return result


def family_space(connection, security, kid_id):
    """How full the family's space for pages is, from 0 to 1, or None when it has no limit."""
    from backend.usage import Limits
    limit = Limits.from_env(security).storage_bytes
    used = connection.execute("""SELECT COALESCE(SUM(u.stored_bytes),0) FROM homework_uploads u JOIN kid_profiles k ON k.id=u.kid_id
        WHERE k.account_id=(SELECT account_id FROM kid_profiles WHERE id=?)""", (kid_id,)).fetchone()[0]
    return min(1, used / limit) if limit else None


def list_uploads(security, kid_id, expected_session=None, limit=100):
    with security.db.transaction() as connection:
        assert_scope(security, connection, kid_id, expected_session)
        rows = connection.execute("SELECT id,state,stage,source,error_code,created_at,updated_at,extraction_json,pages_json FROM homework_uploads WHERE kid_id=? ORDER BY created_at DESC,id DESC LIMIT ?", (kid_id, limit)).fetchall()
        total = connection.execute("SELECT COUNT(*) FROM homework_uploads WHERE kid_id=?", (kid_id,)).fetchone()[0]
        return {"total": total, "space": family_space(connection, security, kid_id), "uploads": [{"id": row["id"], "state": row["state"], "stage": row["stage"], "createdAt": row["created_at"], "updatedAt": row["updated_at"], "pageCount": len(json.loads(row["pages_json"])), "title": json.loads(row["extraction_json"])["worksheet"]["title"]["text"] if row["extraction_json"] else None, **upload_status(row, _job_status(connection, row["id"]))} for row in rows]}


def _existing_upload(connection,kid_id,digest,idempotency_key):
    if idempotency_key:
        request=connection.execute("SELECT upload_id,content_hash FROM homework_upload_requests WHERE kid_id=? AND request_key=?",(kid_id,idempotency_key)).fetchone()
        if request:
            if request["content_hash"] != digest:
                raise AccountError("idempotency_conflict","Something got mixed up. Please choose your page again.",409)
            return connection.execute("SELECT * FROM homework_uploads WHERE id=? AND kid_id=?",(request["upload_id"],kid_id)).fetchone()
    return connection.execute("SELECT * FROM homework_uploads WHERE kid_id=? AND content_hash=?",(kid_id,digest)).fetchone()


def _note_request(connection,kid_id,upload_id,digest,key,now):
    """Record that this work was sent in. The same page sent again is the same upload, and a new request.

    A caller without a request key gets a private one, so "when was this last sent in" always has an answer.
    """
    connection.execute("INSERT OR IGNORE INTO homework_upload_requests VALUES(?,?,?,?,?)",(kid_id,key or "auto-"+secrets.token_hex(16),upload_id,digest,now))


def hand_back(security, kid_id, session, then=None):
    """Look who has the device before anything about a page goes back to it. When it changed hands meanwhile the reply is
    refused, so nobody sees another child's page, and `then`, what is left to do for the page, runs all the same."""
    try:
        with security.db.transaction() as connection:
            assert_scope(security, connection, kid_id, session)
    except AccountError as refused:
        refused.then = then   # main.account_error_handler runs it once the refusal is sent
        raise


async def persist_ingest(security, kid_id: str, data: bytes, mime: str, *, extractor: Callable, expected_session=None, adapter=None, source="live", filename=None, idempotency_key=None, prepared_image=None, raise_extraction_errors=False, defer_processing=False):
    """Validate/store once, then resume checkpoints. Ownership never follows a changed profile.

    The browser that sent the page is checked here, when the page is accepted. From then on the page is kept and read for
    the child it belongs to, whoever has the device by then: handing over the phone does not lose the page. It stops only
    when the page or the child is deleted. So a caller checks the browser again before anything goes back to it."""
    if idempotency_key is not None and (len(idempotency_key) > 120 or not idempotency_key.strip()):
        raise AccountError("invalid_idempotency_key", "Something got mixed up. Please choose your page again.", 400)
    digest = content_hash(data)
    with security.db.transaction() as connection:
        profile = assert_scope(security, connection, kid_id, expected_session)
        existing = _existing_upload(connection,kid_id,digest,idempotency_key)
        if existing and existing["content_hash"] != digest:
            raise AccountError("idempotency_conflict", "Something got mixed up. Please choose your page again.", 409)
        if existing and existing["mime"] != mime:
            raise ExtractionError("invalid_image","This file didn’t open. Try another photo or PDF.",400)
        existing_id = existing["id"] if existing else None
        if existing_id:
            _note_request(connection,kid_id,existing_id,digest,idempotency_key,security.clock.now())
        else:
            check_upload(connection, security, profile['account_id'])
    if existing_id:
        if defer_processing:
            return upload_view(security,kid_id,existing_id,expected_session=None)
        return await resume_upload(security, kid_id, existing_id, extractor=extractor, expected_session=None, adapter=adapter, raise_extraction_errors=raise_extraction_errors)
    pages = [prepared_image] if prepared_image is not None else await run_in_threadpool(prepare_pages, data, mime)
    pages = [await run_in_threadpool(reading_copy, page) for page in pages]
    references = []
    try:
        references.append(await run_in_threadpool(save_bytes, security, data))
        for page in pages:
            references.append(await run_in_threadpool(save_bytes, security, page))
        upload_id = secrets.token_hex(16)
        now = security.clock.now()
        with security.db.transaction() as connection:
            profile = assert_scope(security, connection, kid_id)
            existing = _existing_upload(connection,kid_id,digest,idempotency_key)
            if existing:
                if existing["content_hash"] != digest:
                    raise AccountError("idempotency_conflict", "Something got mixed up. Please choose your page again.", 409)
                upload_id = existing["id"]
            else:
                stored_bytes = len(data) + sum(len(page) for page in pages)
                check_upload(connection, security, profile['account_id'], stored_bytes, reserve=True)
                connection.execute("INSERT INTO homework_uploads(id,kid_id,content_hash,idempotency_key,file_ref,mime,pages_json,source,state,stage,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)", (upload_id,kid_id,digest,idempotency_key,references[0],mime,_json(references[1:]),source,"pending","extraction",now,now))
                connection.execute('UPDATE homework_uploads SET stored_bytes=?,sent_by=? WHERE id=?', (stored_bytes, getattr(expected_session, 'mode', None), upload_id))
            _note_request(connection,kid_id,upload_id,digest,idempotency_key,now)
        if existing:
            cleanup_references(security, references)
        references = []
    except BaseException:
        cleanup_references(security, references)
        raise
    if defer_processing:
        return upload_view(security,kid_id,upload_id,expected_session=None)
    return await resume_upload(security, kid_id, upload_id, extractor=extractor, expected_session=None, adapter=adapter, raise_extraction_errors=raise_extraction_errors)


async def _extract(extractor, png):
    value = extractor(png)
    if inspect.isawaitable(value):
        value = await value
    if isinstance(value, Extraction):
        return value.model_dump()
    if isinstance(value, dict):
        value = {key: item for key, item in value.items() if key != "source"}
    return Extraction.model_validate(value).model_dump()


async def _read_page(security,kid_id,upload_id,lease,expected_session,extractor,source,page_number,reference):
    """Read one page of an upload and save it, with its problems, the moment it is read."""
    png = await run_in_threadpool(read_bytes, security, reference)
    # Top header masking and metadata stripping apply only to model input, not stored transcription.
    image_for_model = await run_in_threadpool(mask_header, png) if source == "live" else png
    extracted = await _extract(extractor, image_for_model)
    with security.db.transaction() as connection:
        _check_lease(security,connection,kid_id,upload_id,lease,expected_session)
        connection.execute("INSERT INTO homework_pages(upload_id,page_number,extraction_json,teacher_marks_json) VALUES(?,?,?,?)", (upload_id,page_number,_json(extracted),None))
        for index, problem in enumerate(extracted["problems"]):
            contexts = [context for context in extracted["worksheet"]["shared_context"] if context["id"] in problem["context_refs"]]
            directions=extracted["worksheet"].get("directions",[])
            if any(item.get("text") or item.get("uncertain") for item in directions):
                contexts.append({"id":"sidekick:worksheet-directions","type":"other","title":{"text":"Worksheet directions","uncertain":False},"content":{"text":"\n".join(item["text"] for item in directions if item.get("text")),"uncertain":any(item.get("uncertain") for item in directions)}})
            marks = []
            connection.execute("INSERT INTO homework_problems(id,upload_id,kid_id,page_number,problem_order,printed_id,extraction_json,context_json,fingerprint,teacher_marks_json,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)", (secrets.token_hex(16),upload_id,kid_id,page_number,index,problem["id"],_json(problem),_json(contexts),fingerprint(problem,contexts),_json(marks),security.clock.now()))
    _audit(security,"worksheet_extract",f"{upload_id}:page{page_number}","extracted",model=model_for("reading") if source == "live" else "fixture",kid_id=kid_id)


@metered_upload
async def resume_upload(security, kid_id, upload_id, *, extractor, expected_session=None, adapter=None, raise_extraction_errors=False):
    """Read what is not read yet, then check it. `expected_session` is looked at when this starts and before the result is
    given back, never in between: the work belongs to the child, not to the browser (see persist_ingest)."""
    lease, asked_by, expected_session = secrets.token_hex(16), expected_session, None
    with security.db.transaction() as connection:
        row = _owned_upload(security, connection, kid_id, upload_id, asked_by)
        if row["stage"] == "deleting":
            raise AccountError("not_found","That page was deleted.",404)
        if row["state"] == "completed":
            completed = True
        else:
            completed = False
            if row["state"] == "processing" and row["lease_until"] and row["lease_until"] > security.clock.now():
                raise AccountError("upload_busy", "This page is already being read. Look again in a minute.", 409)
            connection.execute("UPDATE homework_uploads SET state='processing',lease_token=?,lease_until=?,retry_count=retry_count+?,error_code=NULL,updated_at=? WHERE id=?", (lease,security.clock.now()+600,1 if row["state"] == "failed" else 0,security.clock.now(),upload_id))
        references = [row["file_ref"], *json.loads(row["pages_json"])]
        source = row["source"]
        profile = assert_scope(security, connection, kid_id, expected_session)
        grade = profile["grade"]
        account = connection.execute("SELECT email FROM accounts WHERE id=?", (profile["account_id"],)).fetchone()
        private_values = [profile["first_name"], profile["id"], profile["account_id"], account["email"]]
    if completed:
        return upload_view(security,kid_id,upload_id,expected_session=asked_by)
    # Fixtures are transcription demonstrations, never fabricated evidence. Unit tests inject adapters.
    if adapter is None:
        adapter = False if source == "fixture" else VisionAdapter(private_values=private_values)
    try:
        # Reading one page does not depend on any other page, so an upload's pages are read at the same time (six at
        # once at most) and each is saved the moment it is read. A six-page PDF used to wait for one page after
        # another, about twenty seconds each. A page already saved (an upload picked up again after a pause) is not
        # read again, and if one page fails the others still being read are stopped and that failure pauses the upload.
        with security.db.transaction() as connection:
            _check_lease(security,connection,kid_id,upload_id,lease,expected_session)
            read_already = {row[0] for row in connection.execute("SELECT page_number FROM homework_pages WHERE upload_id=?", (upload_id,))}
        def read_page(page_number, reference):
            return lambda: _read_page(security,kid_id,upload_id,lease,expected_session,extractor,source,page_number,reference)
        await run_together([read_page(page_number, reference) for page_number, reference in enumerate(references[1:], 1) if page_number not in read_already])
        with security.db.transaction() as connection:
            _check_lease(security,connection,kid_id,upload_id,lease,expected_session)
            pages = [json.loads(page["extraction_json"]) for page in connection.execute("SELECT extraction_json FROM homework_pages WHERE upload_id=? ORDER BY page_number", (upload_id,))]
            # A blank back, a cover or a reading passage has no problems, and the other pages count without it. Only when
            # no page has any is there nothing to show. Then the pages are let go, so another try reads them again.
            nothing_found = not any(page["problems"] for page in pages)
            if nothing_found:
                connection.execute("DELETE FROM homework_pages WHERE upload_id=?", (upload_id,))
        if nothing_found:
            if row["mime"] == "application/pdf":
                raise ExtractionError("no_problems_in_pdf", "We couldn’t find any problems in this PDF. Check that it’s the right one, or take a photo of the page.", 422)
            raise ExtractionError("no_questions", NO_PROBLEMS, 422)
        with security.db.transaction() as connection:
            _check_lease(security,connection,kid_id,upload_id,lease,expected_session)
            extraction = aggregate_pages(pages,source)
            connection.execute("UPDATE homework_uploads SET extraction_json=?,stage='analysis',updated_at=? WHERE id=?", (_json(extraction),security.clock.now(),upload_id))
            problems = [dict(item) for item in connection.execute("SELECT * FROM homework_problems WHERE upload_id=? AND kid_id=? ORDER BY page_number,problem_order", (upload_id,kid_id))]
        if adapter is False:
            with security.db.transaction() as connection:
                _check_lease(security,connection,kid_id,upload_id,lease,expected_session)
                connection.execute("UPDATE homework_uploads SET state='pending',stage='analysis_pending',lease_token=NULL,lease_until=NULL,updated_at=? WHERE id=?", (security.clock.now(),upload_id))
            return upload_view(security,kid_id,upload_id,expected_session=asked_by)
        # Marks a teacher made on the paper are not read: Sidekick decides every answer itself.
        with security.db.transaction() as connection:
            _check_lease(security,connection,kid_id,upload_id,lease,expected_session)
            problems=[dict(item) for item in connection.execute("SELECT * FROM homework_problems WHERE upload_id=? AND kid_id=? ORDER BY page_number,problem_order",(upload_id,kid_id))]
        topics = await decide_topics(security,kid_id,upload_id,lease,extraction,[page["worksheet"]["subject"] for page in pages if page["problems"]],adapter,private_values,expected_session,grade)
        # Checking one problem (is it right, which skill is it, what kind of mistake) does not depend on any other
        # problem, so several are checked at once and each decision is saved as it is made. That is where a long
        # page used to spend most of its time: one problem after another. The loop below then goes through the page
        # in order, as before, finds every decision already saved, and records what was learned in page order.
        pictures = {}
        def picture(page_number):
            """The page a problem is on, as a small copy for checking answers, with its header masked as it is for
            reading. Made once, however many of the page's problems ask for it at the same moment. A page that cannot
            be prepared gives None, and its problems are checked from the text alone."""
            if page_number not in pictures:
                async def load():
                    try:
                        png = await run_in_threadpool(read_bytes,security,references[page_number])
                        return await run_in_threadpool(check_picture, await run_in_threadpool(mask_header,png) if source == "live" else png)
                    except Exception:
                        return None
                pictures[page_number] = asyncio.ensure_future(load())
            return pictures[page_number]
        def decide(problem):
            subject = pages[problem["page_number"]-1]["worksheet"]["subject"]
            return lambda: _analyze_problem(security,kid_id,upload_id,lease,problem,subject,grade,adapter,private_values,expected_session,topic=topics.get(subject),decide_only=True,picture=picture)
        await run_together([decide(problem) for problem in problems])
        with security.db.transaction() as connection:
            _check_lease(security,connection,kid_id,upload_id,lease,expected_session)
            problems=[dict(item) for item in connection.execute("SELECT * FROM homework_problems WHERE upload_id=? AND kid_id=? ORDER BY page_number,problem_order",(upload_id,kid_id))]
        for problem in problems:
            page = pages[problem["page_number"]-1]
            subject = page["worksheet"]["subject"]
            await _analyze_problem(security,kid_id,upload_id,lease,problem,subject,grade,adapter,private_values,expected_session,topic=topics.get(subject),picture=picture)
        with security.db.transaction() as connection:
            _check_lease(security,connection,kid_id,upload_id,lease,expected_session)
            connection.execute("UPDATE homework_uploads SET state='completed',stage='completed',lease_token=NULL,lease_until=NULL,error_code=NULL,updated_at=? WHERE id=?", (security.clock.now(),upload_id))
    except BaseException as exc:
        with security.db.transaction() as connection:
            exists = connection.execute("SELECT extraction_json FROM homework_uploads WHERE id=? AND kid_id=?", (upload_id,kid_id)).fetchone()
            if exists:
                safe_code = exc.code if isinstance(exc,(ExtractionError,AccountError)) else "processing_failed"
                connection.execute("UPDATE homework_uploads SET state='failed',error_code=?,lease_token=NULL,lease_until=NULL,updated_at=? WHERE id=? AND lease_token=?", (safe_code,security.clock.now(),upload_id,lease))
                # Why an upload paused, as labels only: without this line the reason exists nowhere outside the database.
                note(f"upload paused code={safe_code} during={'checking' if exists['extraction_json'] else 'reading'}" + ("" if isinstance(exc,(ExtractionError,AccountError)) else f" error={type(exc).__name__}"),
                     "error" if safe_code in OURS_TO_FIX else "info")
        if not exists:
            cleanup_references(security,references)
        if isinstance(exc,AccountError) or not isinstance(exc,Exception) or (raise_extraction_errors and (not exists or not exists["extraction_json"])):
            raise
        if not isinstance(exc,ExtractionError):
            # Unexpected exceptions remain a generic recoverable processing failure.
            pass
    from backend.lessons import after_upload
    after_upload.start(security,kid_id,upload_id)   # once checked: its lesson and its game, whoever sent the page in
    return upload_view(security,kid_id,upload_id,expected_session=asked_by)


def take_up_again(security, kid_id, upload_id, session):
    """Mark a page that stopped as waiting, before the family is told that it is being tried again. Otherwise the next look
    could still find it stopped, a moment before the work begins."""
    with security.db.transaction() as connection:
        _owned_upload(security, connection, kid_id, upload_id, session)
        connection.execute("UPDATE homework_uploads SET state='pending',error_code=NULL,retry_count=retry_count+1,updated_at=? WHERE id=? AND state='failed' AND stage!='deleting'", (security.clock.now(), upload_id))


def release_interrupted(security):
    """Pages that were still being read when the server stopped. A server without a separate worker has nobody to go on with
    them, so when it starts they are marked as stopped, and the family is offered Try again instead of a page that is
    "being read" for good. Returns how many there were."""
    with security.db.transaction() as connection:
        return connection.execute("""UPDATE homework_uploads SET state='failed',error_code='processing_failed',lease_token=NULL,lease_until=NULL,updated_at=?
            WHERE stage!='deleting' AND (state='processing' OR (state='pending' AND source!='fixture'))""", (security.clock.now(),)).rowcount


def _check_lease(security,connection,kid_id,upload_id,lease,expected_session):
    row = _owned_upload(security,connection,kid_id,upload_id,expected_session)
    if row["lease_token"] != lease:
        raise AccountError("upload_busy", "This page is already being read. Look again in a minute.", 409)
    connection.execute("UPDATE homework_uploads SET lease_until=? WHERE id=?", (security.clock.now()+600,upload_id))


def _save_decision(security,kid_id,upload_id,lease,problem_id,column,value,expected_session):
    if column not in {"grading_json","mapping_json","signature_json"}:
        raise ValueError("Unknown decision column")
    with security.db.transaction() as connection:
        _check_lease(security,connection,kid_id,upload_id,lease,expected_session)
        connection.execute(f"UPDATE homework_problems SET {column}=? WHERE id=? AND kid_id=?", (_json(value.model_dump()),problem_id,kid_id))


def retrieve_candidates(security,subject,grade,problem,topic=None,context=()):
    """Up to ten subskills to choose from: those under the page's skills first, then keyword matches. A problem that is only two
    numbers and a sign also brings the skill code would pick for it (facts.py)."""
    from . import facts
    from .catalog import search_candidates, subskills_of
    if subject not in {"math","ela"}:
        return []
    # Ids may be subskills (what the page step now returns) or whole skills (topics saved before it did).
    topical=[{**item,"page_skill":True} for item in subskills_of(security,subject,list(topic or ()),limit=TOPIC_CANDIDATES)]
    seen={item["id"] for item in topical}
    keyword=[item for item in search_candidates(security,subject,grade,problem.get("question",{}).get("text") or "",limit=10) if item["id"] not in seen]
    found=(topical+keyword)[:10]
    fact=facts.skill_for(problem,context,grade) if subject == "math" else None
    if fact and fact not in {item["id"] for item in found}:
        found=found[:9]+subskills_of(security,subject,[fact],limit=1)
    return found


TOPIC_CANDIDATES = 8


def topic_payload(extraction,private_values):
    """What the page-level skill step sees: title, directions and question text only, with private values removed."""
    worksheet=extraction.get("worksheet",{})
    page={"title":(worksheet.get("title") or {}).get("text"),"directions":[item.get("text") for item in worksheet.get("directions",[]) if item.get("text")]}
    questions=[str(problem.get("question",{}).get("text") or "")[:300] for problem in extraction.get("problems",[]) if problem.get("question",{}).get("text")]
    return redact(page,private_values),redact(questions,private_values)


async def decide_topics(security,kid_id,upload_id,lease,extraction,subjects,adapter,private_values,expected_session,grade=None):
    """Once per upload: the skills each subject on the page practices. Saved so a resumed upload does not ask again."""
    from .catalog import skill_menu
    with security.db.transaction() as connection:
        _check_lease(security,connection,kid_id,upload_id,lease,expected_session)
        saved=connection.execute("SELECT topic_json FROM homework_uploads WHERE id=?",(upload_id,)).fetchone()[0]
    if saved is not None:
        return json.loads(saved)
    topics={}
    if hasattr(adapter,"identify_skills"):
        page,questions=topic_payload(extraction,private_values)
        for subject in sorted(set(subjects) & {"math","ela"}):
            menu=skill_menu(security,subject,grade)
            if not menu or not questions:
                continue
            try:
                decision=await adapter.identify_skills(page,questions,menu)
            except ExtractionError:
                # The page step only sharpens matching. Without it each problem still gets keyword candidates.
                return {}
            topics[subject]=list(decision.subskill_ids)
            _audit(security,"homework_topic",upload_id,",".join(decision.subskill_ids) or "none",model=getattr(adapter,"model",""),kid_id=kid_id)
    with security.db.transaction() as connection:
        _check_lease(security,connection,kid_id,upload_id,lease,expected_session)
        connection.execute("UPDATE homework_uploads SET topic_json=? WHERE id=?",(_json(topics),upload_id))
    return topics


def readable_response(problem,context):
    work=problem.get("student_work",{})
    if work.get("status") != "answered" or problem.get("question",{}).get("uncertain") or not problem.get("question",{}).get("text"):
        return False
    if any(work.get(key,{}).get("uncertain") for key in ("final_answer","selected_choice")):
        return False
    if not (work.get("final_answer",{}).get("text") or work.get("selected_choice",{}).get("text")):
        return False
    selected=work.get("selected_choice",{}).get("text")
    if selected:
        matching=[choice for choice in problem.get("answer_choices",[]) if choice.get("label",{}).get("text") == selected]
        if len(matching) != 1 or matching[0].get("text",{}).get("uncertain") or matching[0].get("label",{}).get("uncertain"):
            return False
    return not any(item.get("content",{}).get("uncertain") for item in context)


DECISION_TRIES = 2


async def _decide(call, abstain):
    """One model decision about one problem. A reply that cannot be read is asked for again, and if it still cannot
    be read, this problem abstains instead of pausing the whole upload: about one reply in two hundred came back
    unreadable in live checks, enough to stop one page in twenty-five. Timeouts and outages still pause the upload,
    so it can be retried as a whole once the provider answers."""
    for _ in range(DECISION_TRIES):
        try:
            return await call()
        except ExtractionError as error:
            if error.code != "invalid_extraction":
                raise
    return abstain


# Words in a question or its directions that ask for the answer in one form, so an equal value can still be off.
FORM_WORDS = re.compile(r"simplest|lowest terms|simplif|reduc|\bas an? |\bin the form|mixed number|improper|decimal|percent|round|nearest|estimat|\bunits?\b|\blabel", re.I)


def check_all_work() -> bool:
    """Whether every written answer is checked by working the problem out, not only the ones exact arithmetic can
    decide. On unless SIDEKICK_CHECK_ALL_WORK is set to false."""
    return os.getenv("SIDEKICK_CHECK_ALL_WORK", "true").strip().lower() not in {"false", "0", "off", "no"}


def _tidy(review: WorkCheck, problem) -> WorkCheck:
    """Keep the reading of the work consistent with itself: one mark for each written step or none at all,
    "finished" only for a right answer, and no slip named for a right answer."""
    steps = problem.get("student_work", {}).get("steps", [])
    correct = review.verdict == "correct"
    return review.model_copy(update={
        "step_marks": list(review.step_marks) if len(review.step_marks) == len(steps) else [],
        "reached": "finished" if correct else "most" if review.reached == "finished" else review.reached,
        "slip": None if correct else review.slip,
    })


def _numbers(review: WorkCheck, problem):
    """Three plain numbers, each with the word after it if there is one, or (None, None) for each that is not one: the
    reader's own answer, the child's answer as the page was first read, and the child's answer as the reader sees it on
    the page now."""
    work = problem.get("student_work", {})
    if work.get("selected_choice", {}).get("text"):
        return (None, None), (None, None), (None, None)
    return tuple(split_quantity(text or "") for text in (review.own_answer, work.get("final_answer", {}).get("text"), review.seen_answer))


# Words that change how much the number before them is worth, or which time it is.
WORTH = re.compile(r"ones?|tens?|hundreds?|thousands?|millions?|tenths?|hundredths?|thousandths?|half|halves|thirds?|fourths?|quarters?|fifths?|sixths?|eighths?|dozens?|pairs?|%|percent|am|pm")


def _numbers_can_decide(own, child) -> bool:
    """Whether the two numbers may be compared without the words after them. "7 tens" is not "7 hundreds", and 2 feet is
    24 inches, so with two different words only the reader can tell. A unit the child left off, or added to the same
    number, changes nothing."""
    (value, word), (childs_value, childs_word) = own, child
    if value is None or childs_value is None:
        return False
    if word == childs_word:
        return True
    if any(WORTH.fullmatch(each or "") for each in (word, childs_word)) or (word and childs_word):
        return False
    return childs_word is None or value == childs_value


def _in_doubt(problem) -> bool:
    """Whether the page reader was unsure of the child's answer itself. An answer that is a drawing (a shaded bar, a circled
    picture) is kept as a step, so with nothing written and nothing chosen the steps are the answer."""
    work = problem.get("student_work", {})
    answers = [work.get(key) or {} for key in ("final_answer", "selected_choice")]
    drawn = not any(answer.get("text") for answer in answers)
    return any(answer.get("uncertain") for answer in answers) or drawn and any(step.get("uncertain") for step in work.get("steps") or [])


def _asks_for_form(problem, context) -> bool:
    printed = " ".join([problem.get("question", {}).get("text") or "", *((item.get("content", {}).get("text") or "") for item in context or [])])
    return bool(FORM_WORDS.search(printed))


def _fit(review: WorkCheck, verdict: str) -> WorkCheck:
    """How far the work got, kept in line with the verdict: only a right answer is "finished", and a right answer
    names no place where the work went off."""
    right = verdict == "correct"
    return review.model_copy(update={"verdict": verdict, "reached": "finished" if right else "most" if review.reached == "finished" else review.reached, "slip": None if right else review.slip})


def settle(exact: GradeDecision, review: WorkCheck, problem, context=None) -> ReviewedGrade:
    """Solve the problem, then compare the child's answer with it.

    The answer to compare with is exact math's when the problem is plain arithmetic that code can work out (it cannot
    slip), and otherwise the reader's own. Every answer that can be read gets Correct or Not correct. "Not checked"
    is left only for an answer, or a problem, the reader could not read. An answer that was hard to read is never called
    wrong: it is only right or not checked.

    When the problem has one right answer and both answers are plain numbers, the numbers decide: a different number is
    never called right, and the same number is right unless the page asks for one form of it. Two numbers with different
    words after them ("7 tens" and "7 hundreds") are left to the reader. A problem with many right
    answers ("a number between 3 and 5") is left to the reader. The child's number is what is on the page: when the first
    reading was unsure, the check's own look at the photo settles it, and when two sure readings disagree and the verdict
    hangs on which one is right, nobody is told anything. The verdict carries a short label of how it was reached, for the log."""
    def result(grade, why):
        grade._why = f"{why} exact={exact.correctness} reading={review.verdict}"
        return grade
    if exact.correctness != "ungraded":
        return result(ReviewedGrade(**exact.model_dump(), work=_fit(review, exact.correctness)), "exact")
    def unchecked(explanation, why):
        return result(ReviewedGrade(correctness="ungraded", source="none", confidence=0.0, explanation=explanation, work=review), why)
    if review.verdict == "cannot_tell":
        return unchecked(review.explanation or "The answer could not be read.", "cannot_read")
    verdict, how, doubt = review.verdict, "reading", _in_doubt(problem)
    own, read, seen = _numbers(review, problem)
    child = seen if doubt and seen[0] is not None else read
    if review.one_answer and _numbers_can_decide(own, child):
        if own[0] != child[0] and verdict == "correct":
            if seen[0] == own[0] and not doubt:
                return unchecked("This answer was read two different ways.", "readings_differ")
            verdict, how = "incorrect", "numbers_differ"
        elif own[0] == child[0] and verdict == "incorrect" and not _asks_for_form(problem, context):
            verdict, how = "correct", "numbers_match"
    if doubt and verdict == "incorrect":
        return unchecked("This answer was hard to read.", "hard_to_read")
    return result(ReviewedGrade(correctness=verdict, source="model", confidence=review.confidence, explanation=review.explanation or "Worked out and compared with the written answer.", work=_fit(review, verdict)), how)


async def with_work_check(problem, context, exact, adapter, picture=None):
    """Check a written answer against the child's work: the reader works the problem out, compares, and says how far
    the work got. `picture` gives the page the problem is on, for drawings and boxes the text reading cannot carry."""
    work, question = problem.get("student_work", {}), problem.get("question", {})
    if not (check_all_work() and hasattr(adapter, "check_work")) or work.get("status") != "answered" or not question.get("text"):
        return exact
    image = await picture() if picture else None
    written = work.get("steps") or work.get("final_answer", {}).get("text") or work.get("selected_choice", {}).get("text")
    if image is None and (question.get("uncertain") or not written):
        return exact   # without the page there is nothing sure to compare
    review = await _decide(lambda: adapter.check_work(problem, context, image), None)
    if review is None:
        return exact
    review = _tidy(review if isinstance(review, WorkCheck) else WorkCheck.model_validate(review), problem)
    return settle(exact, review, problem, context)


async def grade_content(problem,context,subject,adapter,picture=None):
    readable = readable_response(problem,context)
    if subject in ("math","unknown"):
        exact = grade_homework(problem,context) if readable else ungraded("The response is blank, unreadable, uncertain, or incomplete.")
        return await with_work_check(problem,context,exact,adapter,picture)
    if not readable:
        return ungraded("The response is blank, unreadable, uncertain, or incomplete.")
    if subject == "ela":
        if not language_task_supported(problem,context):
            return ungraded("A required passage is missing or this task requires adult judgment.")
        result=await _decide(lambda: adapter.grade_problem(problem,context),ungraded("The grader's reply could not be read."))
        return GradeDecision.model_validate(result.model_dump() if hasattr(result,"model_dump") else result)
    return ungraded("The worksheet subject is not supported for automatic grading.")


async def map_content(problem,context,grade,candidates,adapter):
    from . import facts
    from .config import CONFIG
    if candidates and not problem.get("question",{}).get("uncertain"):
        mapping=await _decide(lambda: adapter.map_problem(problem,grade,candidates,context),MappingDecision(subskill_id=None,confidence=0,explanation="The skill match reply could not be read."))
    else:
        mapping=MappingDecision(subskill_id=None,confidence=0,explanation="No supported, readable catalog candidate was available.")
    mapping=MappingDecision.model_validate(mapping.model_dump() if hasattr(mapping,"model_dump") else mapping)
    if mapping.subskill_id not in {item.get("subskill_id",item.get("id")) for item in candidates} or mapping.confidence < CONFIG.mapping_confidence:
        mapping=MappingDecision(subskill_id=None,confidence=mapping.confidence,explanation="The candidate mapping did not meet the routing threshold.")
    offered={item.get("subskill_id",item.get("id")):item for item in candidates}
    fact=facts.skill_for(problem,context,grade)
    if fact in offered and (mapping.subskill_id is None or facts.about_another_sign(problem,offered[mapping.subskill_id])):
        mapping=MappingDecision(subskill_id=fact,confidence=1,explanation="The problem is two numbers and a sign, so code picked its skill.")
    return mapping


async def signature_content(problem,context,grading,mapping,candidates,adapter):
    candidate=next((item for item in candidates if item.get("subskill_id",item.get("id")) == mapping.subskill_id),None)
    if grading.correctness == "incorrect" and candidate:
        signature=await _decide(lambda: adapter.match_signature(problem,candidate,context),SignatureDecision(status="uncertain",confidence=0,explanation="The pattern check reply could not be read."))
    else:
        signature=SignatureDecision(status="uncertain",confidence=0,explanation="No confidently mapped incorrect response was available for pattern comparison.")
    return SignatureDecision.model_validate(signature.model_dump() if hasattr(signature,"model_dump") else signature)


async def analyze_content(security,problem,subject,grade,context,adapter):
    """Evaluation and ingestion use these exact retrieval/grade/map/signature functions."""
    candidates=retrieve_candidates(security,subject,grade,problem)
    grading=await grade_content(problem,context,subject,adapter)
    mapping=await map_content(problem,context,grade,candidates,adapter)
    signature=await signature_content(problem,context,grading,mapping,candidates,adapter)
    return {"grading":grading.model_dump(),"mapping":mapping.model_dump(),"signature":signature.model_dump()}


CHECKED_AT_ONCE = 6


async def run_together(jobs, limit=CHECKED_AT_ONCE):
    """Run the given jobs (functions that return a coroutine) a few at a time and wait for all of them.

    If one fails, the ones still running are stopped and that failure is raised as itself, so a timeout or a lost
    lease is handled exactly as it was when the jobs ran one after another.
    """
    gate = asyncio.Semaphore(limit)

    async def one(job):
        async with gate:
            return await job()
    tasks = [asyncio.ensure_future(one(job)) for job in jobs]
    if not tasks:
        return
    try:
        await asyncio.wait(tasks, return_when=asyncio.FIRST_EXCEPTION)
    finally:
        unfinished = [task for task in tasks if not task.done()]
        for task in unfinished:
            task.cancel()
        if unfinished:
            await asyncio.gather(*unfinished, return_exceptions=True)
    # Every failure is collected, so none is left behind unread when two jobs fail at the same moment; the first is raised.
    failures = [task.exception() for task in tasks if not task.cancelled() and task.exception() is not None]
    if failures:
        raise failures[0]


async def _analyze_problem(security,kid_id,upload_id,lease,stored,subject,grade,adapter,private_values,expected_session,topic=None,decide_only=False,picture=None):
    from .service import record_homework_evidence
    problem = json.loads(stored["extraction_json"])
    context = json.loads(stored["context_json"])
    safe_problem, safe_context = redact(problem,private_values), redact(context,private_values)
    if stored["grading_json"]:
        grading = ReviewedGrade.model_validate_json(stored["grading_json"])
    else:
        grading = await grade_content(safe_problem,safe_context,subject,adapter,picture=(lambda: picture(stored["page_number"])) if picture else None)
        _save_decision(security,kid_id,upload_id,lease,stored["id"],"grading_json",grading,expected_session)
        # How each answer's verdict was reached, as labels only, so "why was this not checked" can be answered from the log.
        note(f"answer check page={stored['page_number']} order={stored['problem_order']+1} shown={grading.correctness} how={getattr(grading,'_why','') or 'no_reading exact='+grading.correctness}")
        _audit(security,"homework_grade",stored["id"],grading.correctness,confidence=grading.confidence,model=getattr(adapter,"model","") if grading.source == "model" else "deterministic",kid_id=kid_id)
    candidates = retrieve_candidates(security,subject,grade,problem,topic,context)
    revision = candidates[0].get("revision","") if candidates else ""
    if stored["mapping_json"]:
        mapping = MappingDecision.model_validate_json(stored["mapping_json"])
    else:
        mapping = await map_content(safe_problem,safe_context,grade,candidates,adapter)
        _save_decision(security,kid_id,upload_id,lease,stored["id"],"mapping_json",mapping,expected_session)
        _audit(security,"homework_map",stored["id"],mapping.subskill_id or "abstained",confidence=mapping.confidence,revision=revision,model=getattr(adapter,"model",""),kid_id=kid_id)
    if decide_only and grading.correctness == "incorrect" and mapping.subskill_id:
        # A missed problem's answer key, for the lesson, is worked out now in the background, beside the rest of this
        # problem's checking, so the lesson can start straight at the writing step (backend/lessons/earlykey.py).
        from backend.lessons import earlykey
        earlykey.start(security, kid_id, upload_id, stored["id"])
    if stored["signature_json"]:
        signature = SignatureDecision.model_validate_json(stored["signature_json"])
    else:
        signature = await signature_content(safe_problem,safe_context,grading,mapping,candidates,adapter)
        _save_decision(security,kid_id,upload_id,lease,stored["id"],"signature_json",signature,expected_session)
        _audit(security,"homework_signature",stored["id"],signature.status,confidence=signature.confidence,revision=revision,model=getattr(adapter,"model",""),kid_id=kid_id)
    if decide_only:
        return   # the decisions are saved; what was learned is recorded later, in page order
    conflict = False   # marks a teacher made on the paper are not read
    with security.db.transaction() as connection:
        _check_lease(security,connection,kid_id,upload_id,lease,expected_session)
        connection.execute("UPDATE homework_problems SET teacher_conflict=? WHERE id=?", (int(conflict),stored["id"]))
    if not stored["evidence_recorded"]:
        eligible = bool(mapping.subskill_id and grading.correctness in {"correct","incorrect"} and not conflict)
        record_homework_evidence(security,kid_id,stored["id"],mapping.subskill_id,grading.correctness,eligible,min(mapping.confidence,grading.confidence),signature.model_dump(),fingerprint=stored["fingerprint"],question=problem["question"].get("text"),expected_session=expected_session,expected_upload_id=upload_id)
        with security.db.transaction() as connection:
            _check_lease(security,connection,kid_id,upload_id,lease,expected_session)
            connection.execute("UPDATE homework_problems SET evidence_recorded=1 WHERE id=?", (stored["id"],))


def authorized_file(security,kid_id,upload_id,expected_session):
    with security.db.transaction() as connection:
        row = _owned_upload(security,connection,kid_id,upload_id,expected_session)
        data,mime = read_bytes(security,row["file_ref"]),row["mime"]
    return data,mime


def delete_upload(security,kid_id,upload_id,expected_session):
    if expected_session.mode != "parent":
        raise AccountError("parent_required","Enter your parent PIN to continue.",403)
    with security.db.transaction() as connection:
        row = _owned_upload(security,connection,kid_id,upload_id,expected_session)
        references = [row["file_ref"],*json.loads(row["pages_json"])]
        connection.execute("UPDATE homework_uploads SET state='failed',stage='deleting',lease_token=NULL,lease_until=NULL WHERE id=?",(upload_id,))
        problem_ids = [row[0] for row in connection.execute("SELECT id FROM homework_problems WHERE upload_id=? AND kid_id=?",(upload_id,kid_id))]
        # Keep learning history independent from the original private image. The learning
        # service removes/recomputes linked homework evidence before the upload is removed.
    from .service import remove_homework_evidence
    remove_homework_evidence(security,kid_id,problem_ids,expected_session=expected_session)
    with security.db.transaction() as connection:
        _owned_upload(security,connection,kid_id,upload_id,expected_session)
        connection.execute("DELETE FROM homework_uploads WHERE id=? AND kid_id=?",(upload_id,kid_id))
    cleanup_references(security,references)
    return {"ok":True}
