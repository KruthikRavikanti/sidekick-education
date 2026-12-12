"""Checkpointed private homework pipeline. Model calls are outside SQLite transactions."""
import asyncio
import hashlib
import inspect
import json
import os
import re
import secrets
import sqlite3
import sys
from typing import Callable

from starlette.concurrency import run_in_threadpool

from backend.accounts.security import AccountError
from backend.models import Extraction, ExtractionResponse
from backend.provider import ExtractionError, model_for
from backend.usage import check_upload, metered_upload
from .grading import grade_homework, language_task_supported, split_quantity, ungraded
from .homework_models import GradeDecision, MappingDecision, ReviewedGrade, SignatureDecision, WorkCheck
from .storage import check_picture, cleanup_references, content_hash, mask_header, prepare_pages, read_bytes, save_bytes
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
        raise AccountError("not_found", "That worksheet was not found.", 404)
    return row


def _audit(security, task, reference, outcome, *, confidence=None, revision="", model="",kid_id=None):
    from .service import audit_model
    # The explanation is deliberately a fixed operational label, not copied model text.
    audit_model(security, task, reference, outcome, model=model, prompt_version=PROMPT_VERSION, catalog_revision=revision, confidence=confidence, explanation="Structured decision validated; worksheet content omitted from audit.",kid_id=kid_id)


def _log(line):
    """One short line for the server log: labels and numbers only, never anything from a page. It goes to stderr
    because scripts that run this code print their result on stdout and read it back."""
    print(line, file=sys.stderr, flush=True)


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
    worksheet = json.loads(_json(pages[0]["worksheet"]))
    worksheet["shared_context"] = []
    worksheet["directions"] = []
    problems = []
    subjects = {page["worksheet"]["subject"] for page in pages}
    worksheet["subject"] = next(iter(subjects)) if len(subjects) == 1 else "unknown"
    worksheet["subject_uncertain"] = any(page["worksheet"]["subject_uncertain"] for page in pages) or len(subjects) != 1
    for index, page in enumerate(pages, 1):
        worksheet["directions"].extend(page["worksheet"]["directions"])
        for context in page["worksheet"]["shared_context"]:
            worksheet["shared_context"].append({**context, "id": f"page{index}:{context['id']}"})
        for problem in page["problems"]:
            problems.append({**problem, "id": f"page{index}:{problem['id']}", "context_refs": [f"page{index}:{ref}" for ref in problem["context_refs"]]})
    return ExtractionResponse.model_validate({"worksheet": worksheet, "problems": problems, "source": source}).model_dump()


def _answer(problem) -> str | None:
    """Whether one answer was right, in page order, safe for the child to see: correct, incorrect,
    ungraded (no automatic check), or None while the check is still running. A visible teacher mark
    that disagrees with the check makes it ungraded, so the child never sees two different verdicts."""
    if problem["teacher_conflict"]:
        return "ungraded"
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


def upload_view(security, kid_id, upload_id, *, expected_session=None, include_analysis=True):
    with security.db.transaction() as connection:
        row = _owned_upload(security, connection, kid_id, upload_id, expected_session)
        problems = connection.execute("SELECT * FROM homework_problems WHERE upload_id=? AND kid_id=? ORDER BY page_number,problem_order", (upload_id, kid_id)).fetchall()
        result = {"id": row["id"], "state": row["state"], "stage": row["stage"], "pageCount": len(json.loads(row["pages_json"])), "problemCount": len(problems), "retryCount": row["retry_count"], "createdAt": row["created_at"], "updatedAt": row["updated_at"], "error": {"code": row["error_code"], "message": "Processing paused. Retry this worksheet to continue."} if row["error_code"] else None, "extraction": json.loads(row["extraction_json"]) if row["extraction_json"] else None, "answers": [_answer(problem) for problem in problems], "work": [_work(problem) for problem in problems]}
        if include_analysis:
            result["problems"] = [{"id": problem["id"], "page": problem["page_number"], "order": problem["problem_order"], "extracted": json.loads(problem["extraction_json"]), "context": json.loads(problem["context_json"]), "teacherMarks": json.loads(problem["teacher_marks_json"]), "teacherConflict": bool(problem["teacher_conflict"]), "grading": json.loads(problem["grading_json"]) if problem["grading_json"] else None, "mapping": json.loads(problem["mapping_json"]) if problem["mapping_json"] else None, "signature": json.loads(problem["signature_json"]) if problem["signature_json"] else None} for problem in problems]
    return result


def list_uploads(security, kid_id, expected_session=None):
    with security.db.transaction() as connection:
        assert_scope(security, connection, kid_id, expected_session)
        rows = connection.execute("SELECT id,state,stage,created_at,updated_at,extraction_json,pages_json FROM homework_uploads WHERE kid_id=? ORDER BY created_at DESC,id DESC LIMIT 100", (kid_id,)).fetchall()
        return [{"id": row["id"], "state": row["state"], "stage": row["stage"], "createdAt": row["created_at"], "updatedAt": row["updated_at"], "pageCount": len(json.loads(row["pages_json"])), "title": json.loads(row["extraction_json"])["worksheet"]["title"]["text"] if row["extraction_json"] else None} for row in rows]


def _existing_upload(connection,kid_id,digest,idempotency_key):
    if idempotency_key:
        request=connection.execute("SELECT upload_id,content_hash FROM homework_upload_requests WHERE kid_id=? AND request_key=?",(kid_id,idempotency_key)).fetchone()
        if request:
            if request["content_hash"] != digest:
                raise AccountError("idempotency_conflict","That request key already belongs to another worksheet.",409)
            return connection.execute("SELECT * FROM homework_uploads WHERE id=? AND kid_id=?",(request["upload_id"],kid_id)).fetchone()
    return connection.execute("SELECT * FROM homework_uploads WHERE kid_id=? AND content_hash=?",(kid_id,digest)).fetchone()


def _note_request(connection,kid_id,upload_id,digest,key,now):
    """Record that this work was sent in. The same page sent again is the same upload, and a new request.

    A caller without a request key gets a private one, so "when was this last sent in" always has an answer.
    """
    connection.execute("INSERT OR IGNORE INTO homework_upload_requests VALUES(?,?,?,?,?)",(kid_id,key or "auto-"+secrets.token_hex(16),upload_id,digest,now))


async def persist_ingest(security, kid_id: str, data: bytes, mime: str, *, extractor: Callable, expected_session=None, adapter=None, source="live", filename=None, idempotency_key=None, prepared_image=None, raise_extraction_errors=False, defer_processing=False):
    """Validate/store once, then resume checkpoints. Ownership never follows a changed profile."""
    if idempotency_key is not None and (len(idempotency_key) > 120 or not idempotency_key.strip()):
        raise AccountError("invalid_idempotency_key", "Use a shorter worksheet request key.", 400)
    digest = content_hash(data)
    with security.db.transaction() as connection:
        profile = assert_scope(security, connection, kid_id, expected_session)
        existing = _existing_upload(connection,kid_id,digest,idempotency_key)
        if existing and existing["content_hash"] != digest:
            raise AccountError("idempotency_conflict", "That request key already belongs to another worksheet.", 409)
        if existing and existing["mime"] != mime:
            raise ExtractionError("invalid_image","The file contents do not match the selected file type.",400)
        existing_id = existing["id"] if existing else None
        if existing_id:
            _note_request(connection,kid_id,existing_id,digest,idempotency_key,security.clock.now())
        else:
            check_upload(connection, security, profile['account_id'])
    if existing_id:
        if defer_processing:
            return upload_view(security,kid_id,existing_id,expected_session=expected_session)
        return await resume_upload(security, kid_id, existing_id, extractor=extractor, expected_session=expected_session, adapter=adapter, raise_extraction_errors=raise_extraction_errors)
    pages = [prepared_image] if prepared_image is not None else await run_in_threadpool(prepare_pages, data, mime)
    references = []
    try:
        references.append(await run_in_threadpool(save_bytes, security, data))
        for page in pages:
            references.append(await run_in_threadpool(save_bytes, security, page))
        upload_id = secrets.token_hex(16)
        now = security.clock.now()
        with security.db.transaction() as connection:
            profile = assert_scope(security, connection, kid_id, expected_session)
            existing = _existing_upload(connection,kid_id,digest,idempotency_key)
            if existing:
                if existing["content_hash"] != digest:
                    raise AccountError("idempotency_conflict", "That request key already belongs to another worksheet.", 409)
                upload_id = existing["id"]
            else:
                stored_bytes = len(data) + sum(len(page) for page in pages)
                check_upload(connection, security, profile['account_id'], stored_bytes, reserve=True)
                connection.execute("INSERT INTO homework_uploads(id,kid_id,content_hash,idempotency_key,file_ref,mime,pages_json,source,state,stage,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)", (upload_id,kid_id,digest,idempotency_key,references[0],mime,_json(references[1:]),source,"pending","extraction",now,now))
                connection.execute('UPDATE homework_uploads SET stored_bytes=? WHERE id=?', (stored_bytes, upload_id))
            _note_request(connection,kid_id,upload_id,digest,idempotency_key,now)
        if existing:
            cleanup_references(security, references)
        references = []
    except BaseException:
        cleanup_references(security, references)
        raise
    if defer_processing:
        return upload_view(security,kid_id,upload_id,expected_session=expected_session)
    return await resume_upload(security, kid_id, upload_id, extractor=extractor, expected_session=expected_session, adapter=adapter, raise_extraction_errors=raise_extraction_errors)


async def _extract(extractor, png):
    value = extractor(png)
    if inspect.isawaitable(value):
        value = await value
    if isinstance(value, Extraction):
        return value.model_dump()
    if isinstance(value, dict):
        value = {key: item for key, item in value.items() if key != "source"}
    return Extraction.model_validate(value).model_dump()


@metered_upload
async def resume_upload(security, kid_id, upload_id, *, extractor, expected_session=None, adapter=None, raise_extraction_errors=False):
    lease = secrets.token_hex(16)
    with security.db.transaction() as connection:
        row = _owned_upload(security, connection, kid_id, upload_id, expected_session)
        if row["stage"] == "deleting":
            raise AccountError("not_found","That worksheet is being deleted.",404)
        if row["state"] == "completed":
            completed = True
        else:
            completed = False
            if row["state"] == "processing" and row["lease_until"] and row["lease_until"] > security.clock.now():
                raise AccountError("upload_busy", "This worksheet is already being read. Check it again shortly.", 409)
            connection.execute("UPDATE homework_uploads SET state='processing',lease_token=?,lease_until=?,retry_count=retry_count+?,error_code=NULL,updated_at=? WHERE id=?", (lease,security.clock.now()+600,1 if row["state"] == "failed" else 0,security.clock.now(),upload_id))
        references = [row["file_ref"], *json.loads(row["pages_json"])]
        source = row["source"]
        profile = assert_scope(security, connection, kid_id, expected_session)
        grade = profile["grade"]
        account = connection.execute("SELECT email FROM accounts WHERE id=?", (profile["account_id"],)).fetchone()
        private_values = [profile["first_name"], profile["id"], profile["account_id"], account["email"]]
    if completed:
        return upload_view(security,kid_id,upload_id,expected_session=expected_session)
    # Fixtures are transcription demonstrations, never fabricated evidence. Unit tests inject adapters.
    if adapter is None:
        adapter = False if source == "fixture" else VisionAdapter(private_values=private_values)
    try:
        for page_number, reference in enumerate(references[1:], 1):
            with security.db.transaction() as connection:
                _check_lease(security,connection,kid_id,upload_id,lease,expected_session)
                page = connection.execute("SELECT * FROM homework_pages WHERE upload_id=? AND page_number=?", (upload_id,page_number)).fetchone()
            if page:
                continue
            png = await run_in_threadpool(read_bytes, security, reference)
            # Top header masking and metadata stripping apply only to model input, not stored transcription.
            image_for_model = await run_in_threadpool(mask_header, png) if source == "live" else png
            extracted = await _extract(extractor, image_for_model)
            if not extracted["problems"]:
                raise ExtractionError("unreadable_page", "We couldn't find readable problems. Retake the photo with the whole worksheet in focus.", 422)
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
        with security.db.transaction() as connection:
            _check_lease(security,connection,kid_id,upload_id,lease,expected_session)
            pages = [json.loads(page["extraction_json"]) for page in connection.execute("SELECT extraction_json FROM homework_pages WHERE upload_id=? ORDER BY page_number", (upload_id,))]
            extraction = aggregate_pages(pages,source)
            connection.execute("UPDATE homework_uploads SET extraction_json=?,stage='analysis',updated_at=? WHERE id=?", (_json(extraction),security.clock.now(),upload_id))
            problems = [dict(item) for item in connection.execute("SELECT * FROM homework_problems WHERE upload_id=? AND kid_id=? ORDER BY page_number,problem_order", (upload_id,kid_id))]
        if adapter is False:
            with security.db.transaction() as connection:
                _check_lease(security,connection,kid_id,upload_id,lease,expected_session)
                connection.execute("UPDATE homework_uploads SET state='pending',stage='analysis_pending',lease_token=NULL,lease_until=NULL,updated_at=? WHERE id=?", (security.clock.now(),upload_id))
            return upload_view(security,kid_id,upload_id,expected_session=expected_session)
        # Teacher observations are a separate resumable stage after transcription.
        for page_number, reference in enumerate(references[1:],1):
            with security.db.transaction() as connection:
                _check_lease(security,connection,kid_id,upload_id,lease,expected_session)
                saved = connection.execute("SELECT teacher_marks_json FROM homework_pages WHERE upload_id=? AND page_number=?",(upload_id,page_number)).fetchone()
            if saved[0] is not None:
                continue
            teacher_marks=[]
            if hasattr(adapter,"observe_teacher_marks"):
                png=await run_in_threadpool(read_bytes,security,reference)
                input_image=await run_in_threadpool(mask_header,png) if source == "live" else png
                marks=await adapter.observe_teacher_marks(input_image)
                teacher_marks=[item.model_dump() if hasattr(item,"model_dump") else item for item in getattr(marks,"marks",marks)]
            with security.db.transaction() as connection:
                _check_lease(security,connection,kid_id,upload_id,lease,expected_session)
                connection.execute("UPDATE homework_pages SET teacher_marks_json=? WHERE upload_id=? AND page_number=?",(_json(teacher_marks),upload_id,page_number))
                for stored_problem in connection.execute("SELECT id,extraction_json FROM homework_problems WHERE upload_id=? AND page_number=?",(upload_id,page_number)).fetchall():
                    raw=json.loads(stored_problem["extraction_json"])
                    observations=[mark for mark in teacher_marks if mark.get("problem_id") in {raw["id"],raw["label"]["text"]}]
                    connection.execute("UPDATE homework_problems SET teacher_marks_json=? WHERE id=?",(_json(observations),stored_problem["id"]))
            if hasattr(adapter,"observe_teacher_marks"):
                _audit(security,"teacher_marks",f"{upload_id}:page{page_number}","observed" if teacher_marks else "none",model=getattr(adapter,"model",""),kid_id=kid_id)
        with security.db.transaction() as connection:
            _check_lease(security,connection,kid_id,upload_id,lease,expected_session)
            problems=[dict(item) for item in connection.execute("SELECT * FROM homework_problems WHERE upload_id=? AND kid_id=? ORDER BY page_number,problem_order",(upload_id,kid_id))]
        topics = await decide_topics(security,kid_id,upload_id,lease,extraction,[page["worksheet"]["subject"] for page in pages],adapter,private_values,expected_session,grade)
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
                _log(f"upload paused code={safe_code} during={'checking' if exists['extraction_json'] else 'reading'}" + ("" if isinstance(exc,(ExtractionError,AccountError)) else f" error={type(exc).__name__}"))
        if not exists:
            cleanup_references(security,references)
        if isinstance(exc,AccountError) or not isinstance(exc,Exception) or (raise_extraction_errors and (not exists or not exists["extraction_json"])):
            raise
        if not isinstance(exc,ExtractionError):
            # Unexpected exceptions remain a generic recoverable processing failure.
            pass
    return upload_view(security,kid_id,upload_id,expected_session=expected_session)


def _check_lease(security,connection,kid_id,upload_id,lease,expected_session):
    row = _owned_upload(security,connection,kid_id,upload_id,expected_session)
    if row["lease_token"] != lease:
        raise AccountError("upload_busy", "This worksheet is being read in another request.", 409)
    connection.execute("UPDATE homework_uploads SET lease_until=? WHERE id=?", (security.clock.now()+600,upload_id))


def _save_decision(security,kid_id,upload_id,lease,problem_id,column,value,expected_session):
    if column not in {"grading_json","mapping_json","signature_json"}:
        raise ValueError("Unknown decision column")
    with security.db.transaction() as connection:
        _check_lease(security,connection,kid_id,upload_id,lease,expected_session)
        connection.execute(f"UPDATE homework_problems SET {column}=? WHERE id=? AND kid_id=?", (_json(value.model_dump()),problem_id,kid_id))


def retrieve_candidates(security,subject,grade,problem,topic=None):
    """Up to ten subskills to choose from: those under the page's skills first, then keyword matches."""
    from .catalog import search_candidates, subskills_of
    if subject not in {"math","ela"}:
        return []
    # Ids may be subskills (what the page step now returns) or whole skills (topics saved before it did).
    topical=[{**item,"page_skill":True} for item in subskills_of(security,subject,list(topic or ()),limit=TOPIC_CANDIDATES)]
    seen={item["id"] for item in topical}
    keyword=[item for item in search_candidates(security,subject,grade,problem.get("question",{}).get("text") or "",limit=10) if item["id"] not in seen]
    return (topical+keyword)[:10]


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


# A verdict from reading the work is shown only when the reader says it is at least this sure of it.
WORK_CHECK_CONFIDENCE = 0.7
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


def _contradicts_itself(review: WorkCheck, problem, context) -> bool:
    """The reader's verdict against its own answer, when both answers are plain numbers. Calling two different
    numbers the same is a contradiction. So is calling the same number not right, unless the page asks for a form."""
    own, child = _numbers(review, problem)
    if own is None or child is None:
        return False
    if review.verdict == "correct":
        return own != child
    printed = " ".join([problem.get("question", {}).get("text") or "", *((item.get("content", {}).get("text") or "") for item in context or [])])
    return own == child and not FORM_WORDS.search(printed)


def _numbers(review: WorkCheck, problem):
    """The reader's own answer and the child's answer as plain numbers, when both are (units aside)."""
    work = problem.get("student_work", {})
    if work.get("selected_choice", {}).get("text"):
        return None, None
    return split_quantity(review.own_answer or "")[0], split_quantity(work.get("final_answer", {}).get("text") or "")[0]


def settle(exact: GradeDecision, review: WorkCheck, problem, context=None) -> ReviewedGrade:
    """One verdict from the exact check and the reading of the work. Exact arithmetic decides when it can. The
    reading decides the rest when it is sure. When the two disagree about the answer itself, or the reading
    contradicts itself, no verdict is shown and a grown-up is asked to look, so a child is never told something that
    one check thinks is untrue. The verdict carries a short label of how it was reached, for the log."""
    def result(grade, why):
        grade._why = f"{why} exact={exact.correctness} reading={review.verdict} sure={'yes' if sure else 'no'}"
        return grade
    left = lambda reason, why: result(ReviewedGrade(correctness="ungraded", source="none", confidence=0.0, explanation=reason, work=review), why)
    sure = review.verdict != "cannot_tell" and review.confidence >= WORK_CHECK_CONFIDENCE
    if exact.correctness != "ungraded":
        right = exact.correctness == "correct"
        if sure and review.verdict != exact.correctness:
            # The two checks disagree. If the reader's own number says the same as exact math about the child's
            # number (equal for a right answer, different for one that is not), they agree on the arithmetic and
            # differ only on something exact math has already settled against the printed directions, such as the
            # form of the answer or whether work was shown. Exact math stands. Anything else is a real disagreement.
            own, child = _numbers(review, problem)
            if own is None or child is None or (own == child) != right:
                return left("Two checks of this answer did not agree, so it is left for a grown-up to look at.", "disagree")
        fitted = review.model_copy(update={"reached": "finished" if right else "most" if review.reached == "finished" else review.reached, "slip": None if right else review.slip})
        return result(ReviewedGrade(**exact.model_dump(), work=fitted), "exact" if not sure or review.verdict == exact.correctness else "exact_same_number")
    if not sure:
        return left(review.explanation if review.verdict == "cannot_tell" and review.explanation else "Sidekick was not sure enough about this answer to mark it.", "cannot_tell" if review.verdict == "cannot_tell" else "unsure")
    if _contradicts_itself(review, problem, context):
        return left("Sidekick's own answer and its verdict did not match, so this is left for a grown-up to look at.", "contradicts_itself")
    return result(ReviewedGrade(correctness=review.verdict, source="model", confidence=review.confidence, explanation=review.explanation or "Checked by working the problem out and comparing it with the written answer.", work=review), "reading")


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
    if subject == "math":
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
    from .config import CONFIG
    if candidates and not problem.get("question",{}).get("uncertain"):
        mapping=await _decide(lambda: adapter.map_problem(problem,grade,candidates,context),MappingDecision(subskill_id=None,confidence=0,explanation="The skill match reply could not be read."))
    else:
        mapping=MappingDecision(subskill_id=None,confidence=0,explanation="No supported, readable catalog candidate was available.")
    mapping=MappingDecision.model_validate(mapping.model_dump() if hasattr(mapping,"model_dump") else mapping)
    if mapping.subskill_id not in {item.get("subskill_id",item.get("id")) for item in candidates} or mapping.confidence < CONFIG.mapping_confidence:
        mapping=MappingDecision(subskill_id=None,confidence=mapping.confidence,explanation="The candidate mapping did not meet the routing threshold.")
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
        _log(f"answer check page={stored['page_number']} order={stored['problem_order']+1} shown={grading.correctness} how={getattr(grading,'_why','') or 'no_reading exact='+grading.correctness}")
        _audit(security,"homework_grade",stored["id"],grading.correctness,confidence=grading.confidence,model=getattr(adapter,"model","") if grading.source == "model" else "deterministic",kid_id=kid_id)
    candidates = retrieve_candidates(security,subject,grade,problem,topic)
    revision = candidates[0].get("revision","") if candidates else ""
    if stored["mapping_json"]:
        mapping = MappingDecision.model_validate_json(stored["mapping_json"])
    else:
        mapping = await map_content(safe_problem,safe_context,grade,candidates,adapter)
        _save_decision(security,kid_id,upload_id,lease,stored["id"],"mapping_json",mapping,expected_session)
        _audit(security,"homework_map",stored["id"],mapping.subskill_id or "abstained",confidence=mapping.confidence,revision=revision,model=getattr(adapter,"model",""),kid_id=kid_id)
    if stored["signature_json"]:
        signature = SignatureDecision.model_validate_json(stored["signature_json"])
    else:
        signature = await signature_content(safe_problem,safe_context,grading,mapping,candidates,adapter)
        _save_decision(security,kid_id,upload_id,lease,stored["id"],"signature_json",signature,expected_session)
        _audit(security,"homework_signature",stored["id"],signature.status,confidence=signature.confidence,revision=revision,model=getattr(adapter,"model",""),kid_id=kid_id)
    if decide_only:
        return   # the decisions are saved; what was learned is recorded later, in page order
    teacher_marks = json.loads(stored["teacher_marks_json"])
    conflict = any(not mark.get("uncertain") and mark.get("indicated_correctness") in {"correct","incorrect"} and mark["indicated_correctness"] != grading.correctness for mark in teacher_marks) if grading.correctness != "ungraded" else False
    if conflict:
        _log(f"answer check page={stored['page_number']} order={stored['problem_order']+1} shown=ungraded how=teacher_mark_disagrees verdict_was={grading.correctness}")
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
