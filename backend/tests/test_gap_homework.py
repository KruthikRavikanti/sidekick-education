"""Private upload checkpoints, conservative grading and scoped model payloads."""
import asyncio
import io
import json
from pathlib import Path

import pytest
from PIL import Image, ImageDraw

from backend.accounts.security import AccountError, SessionRecord
from backend.gap.catalog import seed_catalog
from backend.gap.grading import grade_homework, grade_spec, rational
from backend.gap.homework import authorized_file, delete_upload, persist_ingest, resume_upload, upload_view
from backend.gap.homework_models import GradeDecision, MappingDecision, SignatureDecision, TeacherMark, TeacherMarks
from backend.gap.storage import file_path, mask_header, prepare_pages, private_refs_for_child
from backend.gap.vision import VisionAdapter, redact
from backend.models import Extraction
from backend.provider import ExtractionError
from backend.tests.account_helpers import create_child, mutate, select_child, unlock

ROOT=Path(__file__).resolve().parents[2]


def field(text=None,uncertain=False):
    return {"text":text,"uncertain":uncertain}


def problem(question="Compute 3 + 4.",answer="8",identifier="1",status="answered"):
    return {"id":identifier,"label":field(identifier),"question":field(question),"answer_choices":[],"context_refs":[],"student_work":{"steps":[field("3 + 4 = 8")] if status == "answered" else [],"final_answer":field(answer,status == "unclear"),"selected_choice":field(),"status":status}}


def extraction(problems=None,subject="math",context=None):
    return Extraction.model_validate({"worksheet":{"title":field("Synthetic worksheet"),"subject":subject,"subject_uncertain":False,"printed_grade":field(),"directions":[],"shared_context":context or []},"problems":problems or [problem()]})


def image_bytes(label="worksheet"):
    image=Image.new("RGB",(600,800),"white")
    ImageDraw.Draw(image).text((30,120),label,fill="black")
    target=io.BytesIO(); image.save(target,format="PNG")
    return target.getvalue()


def session(security):
    with security.db.transaction() as conn:
        row=conn.execute("SELECT * FROM sessions WHERE revoked_at IS NULL ORDER BY created_at DESC LIMIT 1").fetchone()
    return SessionRecord(row['token_digest'],row['account_id'],row['mode'],row['active_kid_profile_id'],row['parent_expires_at'],row['version'])


class FakeAdapter:
    model="synthetic-stub"
    def __init__(self,*,fail_task=None,marks=None):
        self.calls={}; self.fail_task=fail_task; self.marks=marks or []; self.payloads=[]
    def call(self,task,payload):
        self.calls[task]=self.calls.get(task,0)+1
        self.payloads.append(payload)
        if self.fail_task == task:
            raise ExtractionError("provider_unavailable","Please retry.",503)
    async def observe_teacher_marks(self,image):
        self.call("marks",{"bytes":len(image)})
        return TeacherMarks(marks=self.marks)
    async def map_problem(self,problem,grade,candidates,context=None):
        self.call("map",{"problem":problem,"grade":grade,"candidates":candidates,"context":context})
        return MappingDecision(subskill_id=candidates[0]['subskill_id'],confidence=.95,explanation="Synthetic matching candidate.")
    async def grade_problem(self,problem,context,rubric=None):
        self.call("grade",{"problem":problem,"context":context})
        return GradeDecision(correctness="correct",source="model",confidence=.95,explanation="Supported by synthetic passage.")
    async def match_signature(self,problem,candidate,context=None):
        self.call("signature",{"problem":problem,"candidate":candidate,"context":context})
        return SignatureDecision(status="possible_slip",confidence=.9,explanation="Visible isolated arithmetic slip.")


@pytest.fixture
def homework_context(kid_client,security_context):
    seed_catalog(security_context.db,ROOT/'data/sidekick_skill_map_v2.json')
    active=session(security_context)
    return security_context,active.active_kid_profile_id,active


def ingest(context,adapter,*,data=None,extracted=None,key=None,extractor_override=None):
    security,kid_id,active=context
    async def extractor(_): return extracted or extraction()
    return asyncio.run(persist_ingest(security,kid_id,data or image_bytes(),"image/png",extractor=extractor_override or extractor,adapter=adapter,expected_session=active,idempotency_key=key))


def test_exact_math_preserves_wrong_blank_unreadable_and_equivalent_fraction():
    wrong=problem("1/2 + 1/3 = __","2/5")
    before=json.dumps(wrong,sort_keys=True)
    assert grade_homework(wrong).correctness == "incorrect"
    assert json.dumps(wrong,sort_keys=True) == before
    assert grade_homework(problem(answer=None,status="blank")).correctness == "ungraded"
    assert grade_homework(problem(answer=None,status="unclear")).correctness == "ungraded"
    assert grade_spec({"kind":"number","exactFraction":"1/2"},"4/8").correctness == "correct"
    assert grade_spec({"kind":"number","exactFraction":"1/2","representation":"decimal"},"4/8").correctness == "incorrect"
    assert grade_spec({"kind":"number","exactFraction":"3","unit":"cm"},"3").correctness == "ungraded"
    assert grade_spec({"kind":"number","exactFraction":"3","unit":"cm"},"3 cm").correctness == "correct"
    assert grade_homework(problem("Explain why the author is brave.","7")).correctness == "ungraded"
    assert rational("__import__('os').getcwd()") is None


def test_upload_is_opaque_verbatim_and_duplicate_reuses_all_calls(homework_context):
    adapter=FakeAdapter(); calls=[]
    async def extractor(_):
        calls.append(1); return extraction()
    first=ingest(homework_context,adapter,extractor_override=extractor,key="request-1")
    second=ingest(homework_context,adapter,extractor_override=extractor,key="request-1")
    assert first['id'] == second['id'] and first['state'] == 'completed'
    assert len(calls) == 1 and adapter.calls['map'] == 1
    assert first['extraction']['problems'][0]['student_work']['final_answer']['text'] == '8'
    assert first['problems'][0]['grading']['correctness'] == 'incorrect'
    security,kid_id,active=homework_context
    with security.db.transaction() as conn:
        row=conn.execute('SELECT * FROM homework_uploads WHERE id=?',(first['id'],)).fetchone()
        assert len(row['file_ref']) == 48 and 'worksheet' not in row['file_ref']
        assert conn.execute("SELECT COUNT(*) FROM learning_evidence WHERE kid_id=? AND eligible=1",(kid_id,)).fetchone()[0] == 1
    assert file_path(security,row['file_ref']).stat().st_mode & 0o777 == 0o600
    assert authorized_file(security,kid_id,first['id'],active)[0] == image_bytes()
    with pytest.raises(AccountError,match='idempotency_conflict'):
        ingest(homework_context,adapter,data=image_bytes('different'),key="request-1")


def test_failure_resume_reuses_extraction_grading_and_mapping(homework_context):
    adapter=FakeAdapter(fail_task='signature')
    calls=[]
    async def extractor(_): calls.append(1); return extraction()
    failed=ingest(homework_context,adapter,extractor_override=extractor)
    assert failed['state'] == 'failed'
    security,kid_id,active=homework_context
    with security.db.transaction() as conn:
        row=conn.execute('SELECT * FROM homework_uploads').fetchone()
        upload_id=row['id']; assert row['state'] == 'failed'
    adapter.fail_task=None
    result=asyncio.run(resume_upload(security,kid_id,upload_id,extractor=extractor,adapter=adapter,expected_session=active))
    assert result['state'] == 'completed' and result['retryCount'] == 1
    assert len(calls) == 1 and adapter.calls['map'] == 1 and adapter.calls['signature'] == 2
    with security.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM learning_evidence').fetchone()[0] == 1


def test_same_question_in_another_upload_cannot_create_two_errors(homework_context):
    adapter=FakeAdapter()
    ingest(homework_context,adapter)
    ingest(homework_context,adapter,data=image_bytes('other photo'),extracted=extraction([problem(answer='9')]))
    security,kid_id,_=homework_context
    with security.db.transaction() as conn:
        rows=conn.execute('SELECT eligible FROM learning_evidence WHERE kid_id=? ORDER BY id',(kid_id,)).fetchall()
        assert [row[0] for row in rows] == [1,0]
        assert conn.execute('SELECT COUNT(*) FROM practice_assignments WHERE kid_id=?',(kid_id,)).fetchone()[0] == 0


def test_blank_and_unclear_are_never_wrong_and_a_teachers_marks_are_not_read(homework_context):
    items=[problem(answer=None,status='blank'),problem(answer=None,status='unclear',identifier='2'),problem(identifier='3')]
    # A tick a teacher put beside a wrong answer: Sidekick does not look at it, and decides from the child's answer.
    adapter=FakeAdapter(marks=[TeacherMark(problem_id='3',text='✓',uncertain=False,indicated_correctness='correct')])
    result=ingest(homework_context,adapter,extracted=extraction(items))
    assert [p['grading']['correctness'] for p in result['problems']] == ['ungraded','ungraded','incorrect']
    assert result['answers'] == ['ungraded','ungraded','incorrect'] and result['problems'][2]['teacherConflict'] is False
    assert 'marks' not in adapter.calls   # one model call less for every page
    security,kid_id,_=homework_context
    with security.db.transaction() as conn:
        # Only the answer that was read and checked counts as evidence; blank and unclear never do.
        assert conn.execute('SELECT COUNT(*) FROM learning_evidence WHERE eligible=1 AND kid_id=?',(kid_id,)).fetchone()[0] == 1


def test_a_page_is_read_to_the_end_when_the_device_changes_hands_and_stops_when_the_child_is_deleted(homework_context,kid_client):
    security,kid_id,active=homework_context
    async def switched(_):
        mutate(kid_client,'POST','/api/session/picker')
        return extraction()
    # The page is the child's, whoever has the device now, so it is read and checked. It is not shown to anyone else.
    result=ingest(homework_context,FakeAdapter(),extractor_override=switched)
    assert result['state'] == 'completed' and result['answers'] == ['incorrect']
    with pytest.raises(AccountError): upload_view(security,kid_id,result['id'],expected_session=active)
    with pytest.raises(AccountError): asyncio.run(resume_upload(security,kid_id,result['id'],extractor=switched,adapter=FakeAdapter(),expected_session=active))
    assert select_child(kid_client,kid_id).status_code == 200
    new_context=(security,kid_id,session(security))
    async def deleted(_):
        from backend.gap.storage import cleanup_references
        with security.db.transaction() as conn:
            refs=private_refs_for_child(conn,kid_id)
            conn.execute("UPDATE sessions SET mode='picker',active_kid_profile_id=NULL,version=version+1 WHERE active_kid_profile_id=?",(kid_id,))
            conn.execute('DELETE FROM kid_profiles WHERE id=?',(kid_id,))
        cleanup_references(security,refs)
        return extraction()
    with pytest.raises(AccountError): ingest(new_context,FakeAdapter(),data=image_bytes('deleted'),extractor_override=deleted)
    assert not list(file_path(security,'0'*48).parent.iterdir())
    with security.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM homework_uploads WHERE kid_id=?',(kid_id,)).fetchone()[0] == 0


def test_handing_over_the_device_refuses_the_reply_and_still_reads_and_checks_the_page(kid_client,homework_context,monkeypatch):
    from backend import main
    from backend.gap import uploads
    security,kid_id,_=homework_context
    adapter=FakeAdapter()
    monkeypatch.setattr(main.app.state,'gap_adapter',adapter,raising=False)
    async def handed_over(_png):
        assert mutate(kid_client,'POST','/api/session/picker').status_code == 200
        return extraction()
    monkeypatch.setattr(main,'extract_with_vision',handed_over); monkeypatch.setattr(uploads,'extract_with_vision',handed_over)
    reply=mutate(kid_client,'POST','/api/extract',files={'file':('page.png',image_bytes('one'),'image/png')})
    assert reply.status_code in (403,409) and 'problems' not in reply.text
    with security.db.transaction() as conn:
        assert [tuple(row) for row in conn.execute('SELECT kid_id,state FROM homework_uploads')] == [(kid_id,'completed')]
    assert adapter.calls['map'] == 1


def test_sibling_file_and_problem_access_is_denied(homework_context,kid_client):
    result=ingest(homework_context,FakeAdapter())
    security,kid_id,active=homework_context
    assert unlock(kid_client).status_code == 200
    sibling=create_child(kid_client,name='Sibling').json()
    assert select_child(kid_client,sibling['id']).status_code == 200
    other=session(security)
    with pytest.raises(AccountError): upload_view(security,kid_id,result['id'],expected_session=other)
    with pytest.raises(AccountError): authorized_file(security,kid_id,result['id'],other)
    with pytest.raises(AccountError): upload_view(security,sibling['id'],result['id'],expected_session=other)


def test_parent_delete_removes_files_problems_evidence(homework_context,kid_client):
    result=ingest(homework_context,FakeAdapter())
    security,kid_id,_=homework_context
    with security.db.transaction() as conn:
        refs=private_refs_for_child(conn,kid_id)
    assert unlock(kid_client).status_code == 200
    assert delete_upload(security,kid_id,result['id'],session(security)) == {'ok':True}
    assert all(not file_path(security,reference).exists() for reference in refs)
    with security.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM homework_problems').fetchone()[0] == 0
        assert conn.execute('SELECT COUNT(*) FROM learning_evidence').fetchone()[0] == 0


def seen(security,kid_id):
    """Which answers count, by upload, and what the map says about the one skill they are on."""
    from backend.gap import service
    with security.db.transaction() as conn:
        rows=conn.execute("SELECT p.upload_id,e.eligible FROM learning_evidence e JOIN homework_problems p ON p.id=e.source_ref ORDER BY e.id").fetchall()
        states=[service._homework_state(conn,kid_id,row[0]) for row in conn.execute('SELECT DISTINCT subskill_id FROM learning_evidence WHERE subskill_id IS NOT NULL')]
    counted={}
    for row in rows: counted.setdefault(row['upload_id'],[]).append(row['eligible'])
    return list(counted.values()),[(state['status'],state['shown_days']) for state in states]


def test_deleting_one_of_two_photos_of_a_page_keeps_what_the_other_shows(homework_context,kid_client):
    security,kid_id,_=homework_context
    page=extraction([problem('Compute 3 + 4.','8','1'),problem('Compute 5 + 6.','10','2')])
    first,second=(ingest(homework_context,FakeAdapter(),data=image_bytes(label),extracted=page) for label in ('blurry','clear'))
    assert seen(security,kid_id) == ([[1,1],[0,0]],[('needs_support',0)])   # two photos of a page count once
    assert unlock(kid_client).status_code == 200
    delete_upload(security,kid_id,first['id'],session(security))
    assert seen(security,kid_id) == ([[1,1]],[('needs_support',0)])   # the gap is still there, and still counts once
    delete_upload(security,kid_id,second['id'],session(security))
    assert seen(security,kid_id) == ([],[])


def test_the_same_sheet_of_facts_counts_again_on_a_later_day_and_the_same_paper_does_not(homework_context,clock):
    security,kid_id,_=homework_context
    def sheet(name,*answers):
        ingest(homework_context,FakeAdapter(),data=image_bytes(name),extracted=extraction([problem(f'Compute {n} + 4.',answer,str(n)) for n,answer in zip((3,4,5),answers)]))
        return seen(security,kid_id)
    assert sheet('monday','8','9','9') == ([[1,1,1]],[('needs_support',0)])   # 3 + 4 and 4 + 4 are wrong
    clock.advance(86_400)
    assert sheet('the same paper, sent again','8','9','9')[0][-1] == [0,0,0]
    assert sheet('a new copy, all right','7','8','9') == ([[1,1,1],[0,0,0],[1,1,1]],[('needs_support',1)])
    assert sheet('and once more that day','7','8','9')[0][-1] == [0,0,0]
    clock.advance(86_400)
    assert sheet('monday, found under the bed','8','9','9')[0][-1] == [0,0,0]
    assert sheet('another copy, all right','7','8','9')[1] == [('on_track',2)]


def test_private_text_redacted_and_header_masked(homework_context):
    adapter=FakeAdapter()
    extracted=extraction([problem('Alex: Compute 3 + 4. Email parent@example.com','8')])
    ingest(homework_context,adapter,extracted=extracted)
    assert 'Alex' not in json.dumps(adapter.payloads) and 'parent@example.com' not in json.dumps(adapter.payloads)
    assert redact({'email':'secret@example.com','question':'Alex knows Ada'},['Alex']) == {'question':'[redacted] knows Ada'}
    image=Image.new('RGB',(100,100),'black'); target=io.BytesIO(); image.save(target,format='PNG')
    with Image.open(io.BytesIO(mask_header(target.getvalue()))) as masked:
        assert masked.getpixel((20,1)) == (255,255,255)
        assert masked.getpixel((20,30)) == (0,0,0)


def test_invalid_images_and_bounded_ordered_pdfs(monkeypatch):
    with pytest.raises(ExtractionError): prepare_pages(b'bad','image/png')
    with pytest.raises(ExtractionError): prepare_pages(b'%PDF-bad','application/pdf')
    import pymupdf
    document=pymupdf.open()
    for text in ['first','second']:
        page=document.new_page(width=200,height=300); page.insert_text((30,90),text)
    data=document.tobytes(); document.close()
    pages=prepare_pages(data,'application/pdf')
    assert len(pages) == 2 and pages[0] != pages[1]
    monkeypatch.setenv('SIDEKICK_MAX_PDF_PAGES','1')
    with pytest.raises(ExtractionError,match='pdf_page_limit'): prepare_pages(data,'application/pdf')
    monkeypatch.setenv('SIDEKICK_MAX_PDF_PAGES','6')
    document=pymupdf.open(); document.new_page()
    encrypted=document.tobytes(encryption=pymupdf.PDF_ENCRYPT_AES_256,owner_pw='owner',user_pw='secret')
    document.close()
    with pytest.raises(ExtractionError,match='encrypted_pdf'): prepare_pages(encrypted,'application/pdf')


def test_no_adapter_stores_transcription_without_fabricated_evidence(homework_context):
    result=ingest(homework_context,False)
    assert result['state'] == 'pending' and result['stage'] == 'analysis_pending'
    assert result['extraction']['problems'][0]['student_work']['final_answer']['text'] == '8'
    security,_,_=homework_context
    with security.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM learning_evidence').fetchone()[0] == 0


def test_pdf_worker_timeout_is_terminated_without_native_execution(monkeypatch):
    import backend.gap.storage as storage
    class Pipe:
        def poll(self,timeout): return False
        def close(self): pass
    class Worker:
        terminated=False
        def start(self): pass
        def is_alive(self): return not self.terminated
        def terminate(self): self.terminated=True
        def join(self,timeout=None): pass
        def kill(self): self.terminated=True
    worker=Worker()
    class Context:
        def Pipe(self,duplex=False): return Pipe(),Pipe()
        def Process(self,**kwargs): return worker
    monkeypatch.setattr(storage.multiprocessing,'get_context',lambda _:Context())
    with pytest.raises(ExtractionError,match='pdf_timeout'):
        storage._render_pdf_isolated(b'%PDF-synthetic',(6,24_000_000,72_000_000,1024,2),2)
    assert worker.terminated


def test_safe_fraction_division_mixed_numbers_and_field_uncertainty():
    assert grade_homework(problem('4 ÷ 1/5 = ?','20')).correctness == 'correct'
    assert rational('-1 1/2') == rational('-3/2')
    assert grade_homework(problem('4/1/5 = ?','0.8')).correctness == 'ungraded'
    work=problem('1/2 + 1/3 = __','5/6')
    work['student_work']['steps']=[field('1/[unreadable]',True)]
    assert grade_homework(work).correctness == 'correct'


def test_multipart_api_parent_child_sibling_csrf_and_provider_retry(homework_context,kid_client,client_factory,monkeypatch):
    from backend import main
    import backend.gap.uploads as uploads
    security,kid_id,_=homework_context
    adapter=FakeAdapter(fail_task='signature')
    monkeypatch.setitem(main.app.state._state,'gap_adapter',adapter)
    monkeypatch.setenv('SIDEKICK_FIXTURE_MODE','false')
    async def reader(_): return extraction()
    monkeypatch.setattr(uploads,'extract_with_vision',reader)
    files={'file':('worksheet.png',image_bytes(),'image/png')}
    posted=mutate(kid_client,'POST','/api/learning/kid/uploads',files=files)
    assert posted.status_code == 200,posted.text
    data=posted.json(); assert data['state'] == 'pending' and data['extraction'] is None and 'problems' not in data
    upload_id=data['id']
    after=kid_client.get(f'/api/learning/kid/uploads/{upload_id}').json()
    assert after['state'] == 'failed' and after['extraction']
    assert kid_client.get(f'/api/learning/kid/uploads/{upload_id}/file').content == image_bytes()
    adapter.fail_task=None
    retried=mutate(kid_client,'POST',f'/api/learning/kid/uploads/{upload_id}/retry')
    assert retried.status_code == 200
    done=kid_client.get(f'/api/learning/kid/uploads/{upload_id}').json()
    # The child sees whether each answer was right, in page order, and nothing else from the analysis.
    assert done['state'] == 'completed' and done['answers'] == ['incorrect'] and 'problems' not in done
    assert adapter.calls['map'] == 1
    # Mutations cannot bypass CSRF even with an existing signed-in session.
    rejected=kid_client.post('/api/learning/kid/uploads',files=files,headers={'X-CSRF-Token':'invalid','Origin':'http://testserver'})
    assert rejected.status_code == 403
    assert mutate(kid_client,'POST','/api/learning/kid/uploads',files={'file':('bad.txt',b'invalid','text/plain')}).status_code == 415
    assert mutate(kid_client,'POST','/api/learning/kid/uploads',files={'file':('bad.png',b'invalid','image/png')}).status_code == 400
    assert unlock(kid_client).status_code == 200
    assert kid_client.get(f'/api/learning/parent/{kid_id}/uploads/{upload_id}').json()['problems'][0]['grading']['correctness'] == 'incorrect'
    sibling=create_child(kid_client,name='Robin').json()['id']
    assert kid_client.get(f'/api/learning/parent/{sibling}/uploads/{upload_id}').status_code == 404
    assert mutate(kid_client,'POST',f'/api/learning/parent/{sibling}/uploads',files={'file':('other.png',image_bytes('sibling'),'image/png')}).status_code == 200
    assert select_child(kid_client,sibling).status_code == 200
    assert kid_client.get(f'/api/learning/kid/uploads/{upload_id}').status_code == 404
    assert kid_client.get(f'/api/learning/parent/{kid_id}/uploads/{upload_id}').status_code == 403
    other=client_factory()
    from backend.tests.account_helpers import signup,setup_pin
    signup(other,email='separate@example.com');setup_pin(other);unlock(other)
    assert other.get(f'/api/learning/parent/{kid_id}/uploads/{upload_id}').status_code == 404


def test_ela_context_blank_unreadable_and_uncertain_never_model_graded(homework_context):
    context=[{'id':'passage','type':'passage','title':field('Synthetic passage'),'content':field('The character carried an umbrella because it was raining.')}]
    items=[problem('Why did the character carry an umbrella?','It was raining.'),problem('Why did the character carry an umbrella?',None,'2','blank'),problem('Why did the character carry an umbrella?',None,'3','unclear')]
    for item in items: item['context_refs']=['passage']
    adapter=FakeAdapter()
    result=ingest(homework_context,adapter,extracted=extraction(items,'ela',context))
    assert [item['grading']['correctness'] for item in result['problems']] == ['correct','ungraded','ungraded']
    assert adapter.calls['grade'] == 1
    assert result['extraction']['worksheet']['shared_context'] == context


def test_upload_limits_authenticated_and_configurable(kid_client,monkeypatch,raw_client):
    monkeypatch.setenv('SIDEKICK_MAX_UPLOAD_MB','7')
    monkeypatch.setenv('SIDEKICK_MAX_PDF_PAGES','3')
    assert kid_client.get('/api/learning/upload-limits').json() == {'maxBytes':7*1024*1024,'maxPages':3}


def test_mapping_outside_candidates_or_below_threshold_abstains(homework_context):
    class InvalidMapper(FakeAdapter):
        async def map_problem(self,problem,grade,candidates,context=None):
            return MappingDecision(subskill_id='foreign-subskill',confidence=1,explanation='Invalid invented identifier.')
    invalid=ingest(homework_context,InvalidMapper())
    assert invalid['problems'][0]['mapping']['subskill_id'] is None
    class LowMapper(FakeAdapter):
        async def map_problem(self,problem,grade,candidates,context=None):
            return MappingDecision(subskill_id=candidates[0]['subskill_id'],confidence=.59,explanation='Weak initial routing score.')
    low=ingest(homework_context,LowMapper(),data=image_bytes('low score'))
    assert low['problems'][0]['mapping']['subskill_id'] is None
    with homework_context[0].db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM learning_evidence WHERE eligible=1').fetchone()[0] == 0


def test_generated_choice_is_complete_and_solver_does_not_receive_answer():
    from backend.gap.homework_models import GeneratedContext,GeneratedItem,GeneratedItems,SolverDecision
    adapter=VisionAdapter()
    payloads=[]
    async def call(model,task,instruction,data):
        payloads.append((task,data))
        if task == 'generate_items':
            return GeneratedItems(items=[GeneratedItem(question='3 + 4 = ?',answer='right',answer_type='choice',options=[{'id':'wrong','text':'6'},{'id':'right','text':'7'}],context=GeneratedContext(passage=None,table=None,graphic_description=None),rubric=None,unit=None,representation='equivalent',adult_required=False)])
        return SolverDecision(answer='7',supported=True,context_grounded=False,aligned_subskill=True,difficulty_match=True,confidence=.99,explanation='Independent arithmetic.')
    adapter._call=call
    async def run():
        generated=await adapter.generate_items({'grade':'3','subject':'Math','check_mode':'Auto-checkable (one right answer)'},1)
        assert generated[0]['responseSpec']['options'] == [{'id':'wrong','label':'6'},{'id':'right','label':'7'}]
        assert generated[0]['gradingSpec']['correctOptionId'] == 'right'
        assert generated[0]['verified'] is False
        return await adapter.verify_item(generated[0] | {'targetSubskill':{'subskill':'Add whole numbers within 10','subject':'Math','grade':'1','p1_q':'2 + 3 = ?','p2_q':'3 + 5 = ?'}})
    verified=asyncio.run(run())
    assert verified.verified is True
    solver_payload=next(payload for task,payload in payloads if task == 'verify_item')
    assert set(solver_payload) == {'question','context','responseSpec','targetSubskill'}
    assert 'answer' not in solver_payload and 'gradingSpec' not in solver_payload


def test_two_model_agreement_cannot_verify_unsupported_or_wrong_math():
    from backend.gap.homework_models import SolverDecision
    adapter=VisionAdapter()
    async def call(*args):
        return SolverDecision(answer='8',supported=True,context_grounded=True,confidence=.99,explanation='Stub agreement is not proof.')
    adapter._call=call
    bad={'question':'3 + 4 = ?','answer':'8','context':{},'responseSpec':{'kind':'number'},'gradingSpec':{'kind':'number','exactFraction':'8'}}
    assert asyncio.run(adapter.verify_item(bad)).verified is False
    unsupported={'question':'Write a story about friendship.','answer':'8','context':{},'responseSpec':{'kind':'adult'},'gradingSpec':{'kind':'adult'}}
    assert asyncio.run(adapter.verify_item(unsupported)).verified is False


def test_evaluation_set_and_missing_credentials_are_actionable(monkeypatch,capsys):
    import backend.gap.evaluation as evaluation
    from backend.models import Worksheet
    cases=json.loads(evaluation.DEFAULT_SET.read_text())
    assert len(cases) >= 20 and {case['subject'] for case in cases} >= {'math','ela'}
    for case in cases:
        Extraction.model_validate({'worksheet':{'title':field(),'subject':case['subject'],'subject_uncertain':case['subject']=='unknown','printed_grade':field(),'directions':[],'shared_context':case['context']},'problems':[case['problem']]})
    monkeypatch.setattr('sys.argv',['evaluation','--live'])
    def missing(): raise ExtractionError('provider_not_configured','Missing credentials.',503)
    monkeypatch.setattr(evaluation.VisionSettings,'from_env',missing)
    with pytest.raises(SystemExit) as caught: evaluation.main()
    assert caught.value.code == 2
    assert 'VISION_API_KEY' in capsys.readouterr().err


def test_required_practice_unit_missing_is_incomplete_not_incorrect():
    from backend.gap.items import grade_response
    item={'gradingSpec':{'kind':'number','exactFraction':'3','unit':'cm','representation':'equivalent'}}
    assert grade_response(item,'3')['correctness'] == 'ungraded'
    assert grade_response(item,'3 cm')['correctness'] == 'correct'
    assert grade_response(item,'3 m')['correctness'] == 'incorrect'


def test_generated_language_substring_and_second_model_agreement_are_insufficient():
    from backend.gap.homework_models import SolverDecision
    adapter=VisionAdapter()
    async def call(*args):
        return SolverDecision(answer='cat',supported=True,context_grounded=True,confidence=.99,explanation='Model agreement alone.')
    adapter._call=call
    candidate={'question':'Who owns the cat?','answer':'cat','context':{'passages':[{'id':'p','text':'The child owns a cat.'}]},'responseSpec':{'kind':'short_text'},'gradingSpec':{'kind':'short_text','acceptedText':['cat']}}
    assert asyncio.run(adapter.verify_item(candidate)).verified is False


def test_stale_processing_retry_schedules_existing_checkpoint(homework_context,kid_client,monkeypatch):
    from backend import main
    import backend.gap.uploads as uploads
    security,kid_id,_=homework_context
    created=ingest(homework_context,False)
    with security.db.transaction() as conn:
        conn.execute("UPDATE homework_uploads SET state='processing',lease_token='interrupted',lease_until=? WHERE id=?",(security.clock.now()-1,created['id']))
    adapter=FakeAdapter()
    monkeypatch.setitem(main.app.state._state,'gap_adapter',adapter)
    async def must_not_read_again(_): raise AssertionError('Successful extraction must be reused.')
    monkeypatch.setattr(uploads,'extract_with_vision',must_not_read_again)
    result=mutate(kid_client,'POST',f"/api/learning/kid/uploads/{created['id']}/retry")
    assert result.status_code == 200
    completed=kid_client.get(f"/api/learning/kid/uploads/{created['id']}").json()
    assert completed['state'] == 'completed' and adapter.calls['map'] == 1


def test_every_submission_is_recorded_even_without_a_request_key(homework_context):
    security = homework_context[0]
    first = ingest(homework_context, False)
    again = ingest(homework_context, False)
    assert again['id'] == first['id']
    with security.db.transaction() as conn:
        rows = conn.execute('SELECT request_key FROM homework_upload_requests WHERE upload_id=?', (first['id'],)).fetchall()
    # The same page sent twice is one upload and two requests, each under its own private key.
    assert len(rows) == 2 and len({row['request_key'] for row in rows}) == 2 and all(row['request_key'].startswith('auto-') for row in rows)


def test_duplicate_upload_reserves_each_idempotency_key(homework_context):
    first=ingest(homework_context,False,key='original')
    aliased=ingest(homework_context,False,key='alias')
    assert aliased['id'] == first['id']
    other=image_bytes('other existing upload')
    ingest(homework_context,False,data=other,key='other')
    with pytest.raises(AccountError,match='idempotency_conflict'):
        ingest(homework_context,False,data=other,key='alias')


@pytest.mark.parametrize('subject',['math','ela'])
def test_original_synthetic_fraction_and_ela_worksheets_pipeline(homework_context,subject):
    worksheet=Extraction.model_validate_json((ROOT/f'fixtures/{subject}.json').read_text())
    class WorksheetAdapter(FakeAdapter):
        async def grade_problem(self,problem,context,rubric=None):
            self.call('grade',{'problem':problem,'context':context})
            wrong='winter' in (problem['student_work']['final_answer'].get('text') or '')
            return GradeDecision(correctness='incorrect' if wrong else 'correct',source='model',confidence=.98,explanation='Synthetic known passage supports the expected season and flower.')
    result=ingest(homework_context,WorksheetAdapter(),extracted=worksheet,data=image_bytes(f'{subject} synthetic worksheet'))
    assert result['state'] == 'completed'
    assert result['extraction']['worksheet'] == worksheet.worksheet.model_dump()
    assert result['extraction']['problems'] == [problem.model_dump() for problem in worksheet.problems]
    assert [problem['grading']['correctness'] for problem in result['problems'][:3]] == ['incorrect','ungraded','ungraded']
    assert result['problems'][0]['extracted']['student_work']['final_answer']['text'] == ('2/5' if subject == 'math' else 'The story happens in winter.')
    assert result['problems'][1]['extracted']['student_work']['status'] == 'blank'
    assert result['problems'][2]['extracted']['student_work']['status'] == 'unclear'


def test_generated_decimal_verification_preserves_proposed_representation():
    from backend.gap.items import compile_practice_item
    from backend.gap.homework_models import SolverDecision
    adapter=VisionAdapter()
    async def call(*args):
        return SolverDecision(answer='0.5',supported=True,context_grounded=False,aligned_subskill=True,difficulty_match=True,confidence=.99,explanation='Independent arithmetic.')
    adapter._call=call
    item=compile_practice_item(question='1/4 + 1/4 = ?',answer='0.5',answer_type='Number',check_mode='Auto-checkable (one right answer)').model_dump()
    item['gradingSpec']['representation']='decimal'
    item['targetSubskill']={'subskill':'Add fractions with like denominators','subject':'Math','grade':'4','p1_q':'1/4 + 2/4 = ?','p2_q':'2/5 + 1/5 = ?'}
    assert asyncio.run(adapter.verify_item(item)).verified is True


@pytest.mark.parametrize('answer,correctness',[('mice; leaves; stories','correct'),('mouses; leafs; stories','incorrect')])
def test_self_contained_plural_noun_task_does_not_require_story_passage(answer,correctness):
    from backend.gap.grading import language_task_supported
    from backend.gap.homework import grade_content
    item=problem('One mouse, two ___. One leaf, two ___. One story, two ___.',answer)
    assert language_task_supported(item,[]) is True
    adapter=VisionAdapter()
    async def call(*args):
        return GradeDecision(correctness=correctness,source='model',confidence=.99,explanation='Self-contained plural noun task.')
    adapter._call=call
    assert asyncio.run(grade_content(item,[],'ela',adapter)).correctness == correctness


@pytest.mark.parametrize('directions,answer,correctness',[
    ('Give answers as decimals.','1/2','incorrect'),
    ('Give answers as decimals.','0.5','correct'),
    ('Give answers as fractions in simplest form.','2/4','incorrect'),
    ('Give answers as fractions in simplest form.','1/2','correct'),
    ('Give answers as integers.','2.0','incorrect'),
    ('Round to the nearest whole number.','1','ungraded'),
])
def test_worksheet_directions_preserve_required_representation(directions,answer,correctness):
    context=[{'id':'sidekick:worksheet-directions','type':'other','title':field('Worksheet directions'),'content':field(directions)}]
    item=problem('1/4 + 1/4 = ?',answer)
    assert grade_homework(item,context).correctness == correctness


def test_pipeline_directions_are_analysis_only_and_uncertain_directions_abstain(homework_context):
    worksheet=extraction([problem('1/4 + 1/4 = ?','1/2')])
    from backend.models import TranscribedField
    worksheet.worksheet.directions=[TranscribedField(text='Give answers as decimals.',uncertain=False)]
    result=ingest(homework_context,FakeAdapter(),extracted=worksheet)
    assert result['problems'][0]['grading']['correctness'] == 'incorrect'
    assert result['extraction'] == worksheet.model_dump() | {'source':'live'}
    assert result['problems'][0]['extracted']['context_refs'] == []
    worksheet.worksheet.directions=[TranscribedField(text='Give answers as [unreadable].',uncertain=True)]
    uncertain=ingest(homework_context,FakeAdapter(),extracted=worksheet,data=image_bytes('uncertain directions'))
    assert uncertain['problems'][0]['grading']['correctness'] == 'ungraded'


def test_multivalue_grader_inherits_required_representation():
    spec={'kind':'number','expectedValues':[{'exactFraction':'1/2','unit':None}],'representation':'decimal'}
    assert grade_spec(spec,'1/2').correctness == 'incorrect'
    assert grade_spec(spec,'0.5').correctness == 'correct'


def test_written_fraction_division_expression_uses_fraction_bar_semantics():
    assert rational('4 ÷ 1/5') == 20
    assert grade_homework(problem('4 ÷ 1/5 = ?','4 ÷ 1/5')).correctness == 'correct'


def test_written_ambiguous_slash_chain_is_ungraded():
    assert rational('4/1/5') is None
    assert grade_homework(problem('4 ÷ 1/5 = ?','4/1/5')).correctness == 'ungraded'


@pytest.mark.parametrize('kind',['number','adult'])
def test_generated_items_cannot_switch_fraction_target_to_whole_number_addition(kind):
    from backend.gap.homework_models import SolverDecision
    adapter=VisionAdapter()
    async def call(*args):
        return SolverDecision(answer='7',supported=kind=='number',context_grounded=False,aligned_subskill=True,difficulty_match=True,confidence=.99,explanation='Stub alignment claim must be checked independently.')
    adapter._call=call
    item={'question':'3 + 4 = ?','answer':'7','responseSpec':{'kind':kind},'gradingSpec':{'kind':kind,'exactFraction':'7'},'context':{},'targetSubskill':{'subskill':'Add fractions with unlike denominators','subject':'Math','grade':'5','p1_q':'2/3 + 1/4 = ?','p2_q':'3/4 + 1/6 = ?'}}
    result=asyncio.run(adapter.verify_item(item))
    assert result.verified is False and result.aligned_subskill is False and result.difficulty_match is False


def test_private_storage_cannot_be_configured_inside_tracked_source(security_context,monkeypatch):
    from backend.gap.storage import private_root
    monkeypatch.setenv('SIDEKICK_PRIVATE_UPLOAD_DIR',str(ROOT/'data'/'private-worksheets'))
    with pytest.raises(ExtractionError,match='configuration_error'):
        private_root(security_context)
    assert not (ROOT/'data'/'private-worksheets').exists()


class UnreadableReplies(FakeAdapter):
    """Sends back a reply that cannot be read for the first `bad[task]` calls of each task."""
    def __init__(self,bad,**kwargs):
        super().__init__(**kwargs)
        self.bad=bad
    def call(self,task,payload):
        super().call(task,payload)
        if self.calls[task] <= self.bad.get(task,0):
            raise ExtractionError("invalid_extraction","We couldn’t read all of that page. Try again, or take a clearer photo.")


def mapped_skills(security,upload_id):
    with security.db.transaction() as conn:
        return [json.loads(row['mapping_json'])['subskill_id'] for row in conn.execute('SELECT mapping_json FROM homework_problems WHERE upload_id=? ORDER BY problem_order',(upload_id,))]


def test_an_unreadable_reply_is_asked_for_again_and_a_second_one_only_makes_that_problem_abstain(homework_context):
    security=homework_context[0]
    # One unreadable reply: asked again, and the page finishes as if nothing happened.
    once=UnreadableReplies({'map':1})
    result=ingest(homework_context,once,key='unreadable-once')
    assert result['state'] == 'completed' and once.calls['map'] == 2 and once.calls['signature'] == 1
    assert mapped_skills(security,result['id'])[0] is not None
    # Two in a row: that problem abstains and the rest of the page still finishes. No pattern check without a skill.
    twice=UnreadableReplies({'map':2})
    result=ingest(homework_context,twice,data=image_bytes('another page'),key='unreadable-twice')
    assert result['state'] == 'completed' and twice.calls['map'] == 2 and 'signature' not in twice.calls
    assert mapped_skills(security,result['id']) == [None]
    # The pattern check gets the same treatment.
    checks=UnreadableReplies({'signature':2})
    assert ingest(homework_context,checks,data=image_bytes('a third page'),key='unreadable-check')['state'] == 'completed' and checks.calls['signature'] == 2


def test_an_outage_still_pauses_the_upload_without_asking_again(homework_context):
    adapter=FakeAdapter(fail_task='map')
    assert ingest(homework_context,adapter,key='outage')['state'] == 'failed' and adapter.calls['map'] == 1


def test_the_child_sees_one_verdict_per_answer():
    from backend.gap.homework import _answer
    graded=lambda correctness,conflict=0: {"teacher_conflict":conflict,"grading_json":json.dumps({"correctness":correctness})}
    assert [_answer(graded(value)) for value in ('correct','incorrect','ungraded')] == ['correct','incorrect','ungraded']
    assert _answer({"teacher_conflict":0,"grading_json":None}) is None
    # A teacher's mark saved on an older upload no longer hides the verdict.
    assert _answer(graded('correct',1)) == 'correct'



def test_problems_are_checked_several_at_a_time_and_one_failure_stops_the_rest_as_itself():
    import asyncio
    from backend.gap.homework import run_together
    from backend.provider import ExtractionError
    running, most, finished = 0, 0, []

    def job(name, fail=False, slow=False):
        async def work():
            nonlocal running, most
            running += 1
            most = max(most, running)
            try:
                await asyncio.sleep(0.05 if slow else 0.01)
                if fail:
                    raise ExtractionError('provider_timeout', 'slow', 504)
                finished.append(name)
            finally:
                running -= 1
        return work

    asyncio.run(run_together([job(n) for n in range(9)], limit=3))
    assert most == 3 and sorted(finished) == list(range(9))   # three at a time, and all of them done
    finished.clear()
    with pytest.raises(ExtractionError) as error:
        asyncio.run(run_together([job('a'), job('b', fail=True), job('c', slow=True), job('d', slow=True)], limit=4))
    # The timeout comes out as a timeout, and the slow ones still running were stopped, not left behind.
    assert error.value.code == 'provider_timeout' and 'c' not in finished and 'd' not in finished and running == 0
    asyncio.run(run_together([]))


def review(verdict,own,*,reached=None,marks=("ok",),slip=None,confidence=.9,explanation="Worked out and compared.",one_answer=True,seen=None):
    from backend.gap.homework_models import WorkCheck
    return WorkCheck(working="Worked out in a few steps.",one_answer=one_answer,seen_answer=seen,own_answer=own,step_marks=list(marks),verdict=verdict,reached=reached or ("finished" if verdict == "correct" else "some"),slip=slip,confidence=confidence,explanation=explanation)


class WorkChecker(UnreadableReplies):
    """A stand-in reader that also works each problem out and compares it with the child's work, as the live one does."""
    def __init__(self,reviews,bad=None,**kwargs):
        super().__init__(bad or {},**kwargs)
        self.reviews=reviews; self.pictures=[]
    async def check_work(self,problem,context,image=None):
        self.call("check",{"problem":problem,"context":context})
        self.pictures.append(image)
        return self.reviews[problem["question"]["text"]]


PAINT="Adesh has 5 7/8 gallons of paint. He uses 1 3/8 gallons and 1 1/2 gallons. How many gallons are left?"
EXPLAIN="Is the sum in Line 2 correct? Explain why."


def test_every_written_answer_gets_a_verdict_from_the_childs_work(homework_context,capsys):
    security,kid_id,active=homework_context
    problems=[problem(PAINT,"3","1"),problem(EXPLAIN,"Yes because the tops were added","2"),problem("1/2 + 1/4 = __","3/4","3"),problem(PAINT+" ",None,"4",status="blank")]
    adapter=WorkChecker({
        PAINT:review("correct","3"),
        EXPLAIN:review("incorrect","No: the denominators were added too.",marks=("off",),slip="Says the sum is right, but the denominators were added."),
        "1/2 + 1/4 = __":review("correct","3/4"),
    })
    result=ingest(homework_context,adapter,extracted=extraction(problems),key="work-check")
    assert result["state"] == "completed" and result["answers"] == ["correct","incorrect","correct","ungraded"]
    assert result["pageCount"] == result["pagesRead"] == 1   # the reading screen counts pages as they are read
    # Three written answers were worked out; the blank one was not sent. Each check got the page as a small JPEG.
    assert adapter.calls["check"] == 3 and all(picture[:3] == b"\xff\xd8\xff" for picture in adapter.pictures)
    grading=[item["grading"] for item in result["problems"]]
    # A word problem and an explanation are decided by the reading of the work; plain arithmetic is still decided by exact math.
    assert [item["source"] for item in grading] == ["model","model","deterministic","none"]
    assert grading[1]["work"]["slip"].startswith("Says the sum is right") and grading[0]["work"]["own_answer"] == "3"
    assert grading[2]["work"]["reached"] == "finished" and grading[3].get("work") is None
    # The child gets marks only: how far the work got and which steps hold up. Never the reader's words or its answer.
    kid=upload_view(security,kid_id,result["id"],expected_session=active,include_analysis=False)
    assert kid["work"] == [{"reached":"finished","steps":["ok"]},{"reached":"some","steps":["off"]},{"reached":"finished","steps":["ok"]},None]
    assert "problems" not in kid and "slip" not in json.dumps(kid) and "own_answer" not in json.dumps(kid)
    # A second look at the same upload asks for nothing again.
    assert ingest(homework_context,adapter,extracted=extraction(problems),key="work-check")["id"] == result["id"] and adapter.calls["check"] == 3
    # The log says how each verdict was reached, in labels only: no question, answer or step from the page.
    printed=capsys.readouterr().err   # on stderr, so a script that prints its result on stdout still reads it back cleanly
    assert "answer check page=1 order=1 shown=correct how=reading exact=ungraded reading=correct" in printed
    assert "answer check page=1 order=3 shown=correct how=exact exact=correct reading=correct" in printed
    assert "answer check page=1 order=4 shown=ungraded how=no_reading exact=ungraded" in printed
    assert "gallons" not in printed and "denominators" not in printed and "3/4" not in printed


def test_every_answer_that_can_be_read_gets_a_verdict_by_solving_and_comparing():
    from backend.gap.grading import ungraded
    from backend.gap.homework import settle, _tidy
    exact=lambda value: GradeDecision(correctness=value,source="deterministic",confidence=1.0,explanation="Checked against the exact required response and representation.")
    none=ungraded("This question needs a supported rubric or adult review.")
    word=problem(PAINT,"3")
    # Plain arithmetic: code works it out and its answer decides, whatever the reading says. The reading adds the steps.
    for said in ("correct","incorrect","cannot_tell"):
        kept=settle(exact("correct"),review(said,"3/4",slip="No thinking is shown."),problem("1/2 + 1/4 = __","3/4"))
        assert (kept.correctness,kept.source,kept.work.reached,kept.work.slip) == ("correct","deterministic","finished",None) and kept._why.startswith("exact")
    agreed=settle(exact("incorrect"),review("correct","2/6",reached="finished"),problem("1/2 + 1/4 = __","2/6"))
    assert (agreed.correctness,agreed.source,agreed.work.reached) == ("incorrect","deterministic","most")
    # Everything else: the reader solves it and its verdict stands, however sure it says it is.
    assert settle(none,review("correct","3"),word).correctness == "correct"
    assert settle(none,review("correct","3",confidence=.2),word).correctness == "correct"
    assert settle(none,review("incorrect","3 1/8",slip="Subtracted only one amount."),problem(PAINT,"4 1/2")).correctness == "incorrect"
    # When both answers are plain numbers, the numbers decide: a different number is never right, and the same
    # number is right unless the page asks for a form of it. Units are set aside to compare.
    flipped=settle(none,review("correct","3 1/8 gallons"),word)
    assert (flipped.correctness,flipped.work.reached,flipped._why.split()[0]) == ("incorrect","most","numbers_differ")
    assert settle(none,review("correct","3 gallons"),word).correctness == "correct"
    same=settle(none,review("incorrect","3",slip="Not simplified."),word)
    assert (same.correctness,same.work.slip,same._why.split()[0]) == ("correct",None,"numbers_match")
    simplest=problem("Write the amount left in simplest form. "+PAINT,"6/2")
    assert settle(none,review("incorrect","3",slip="Not in simplest form."),simplest).correctness == "incorrect"
    # "Not checked" only when the reader could not read the answer or the problem, and it says why.
    unread=settle(none,review("cannot_tell",None,explanation="The answer in the box cannot be read."),word)
    assert (unread.correctness,unread.explanation,unread._why.split()[0]) == ("ungraded","The answer in the box cannot be read.","cannot_read")
    # The label of how a verdict was reached is for the log only: it is never saved with the verdict.
    assert "_why" not in same.model_dump() and "numbers_match" not in same.model_dump_json()
    # Step marks that do not line up with the written steps are dropped, and only a right answer is "finished".
    tidy=_tidy(review("incorrect","3",reached="finished",marks=("ok","off","ok"),slip="x"),word)
    assert tidy.step_marks == [] and tidy.reached == "most"
    assert _tidy(review("correct","3",slip="x"),word).slip is None


def test_a_question_with_many_right_answers_is_not_held_to_the_readers_own_example():
    from backend.gap.grading import ungraded
    from backend.gap.homework import settle
    none=ungraded("This question needs a supported rubric or adult review.")
    for question,answer,own in (("Write a number between 3 and 5.","4.5","4"),("Estimate 38 + 53.","90","100"),("Write a multiple of 6 greater than 20.","30","24")):
        assert settle(none,review("correct",own,one_answer=False),problem(question,answer)).correctness == "correct", question
    # Wrong is still wrong, and a problem with one answer is still never called right for a different number.
    assert settle(none,review("incorrect","4",one_answer=False,slip="6 is past 5."),problem("Write a number between 3 and 5.","6")).correctness == "incorrect"
    assert settle(none,review("correct","4"),problem("What is 9 - 5 apples?","3")).correctness == "incorrect"
    # Checks saved before this was asked still load, and keep the stricter rule.
    from backend.gap.homework_models import WorkCheck
    old={key:value for key,value in review("correct","4").model_dump().items() if key not in ("one_answer","seen_answer")}
    assert WorkCheck.model_validate(old).one_answer is True


def test_a_drawing_that_was_hard_to_see_is_never_marked_wrong_and_an_unsure_step_beside_a_clear_answer_changes_nothing():
    from backend.gap.grading import ungraded
    from backend.gap.homework import settle
    from backend.gap.homework_models import WorkCheck
    def said(answer,unsure):
        page=problem("Shade 3/4 of the bar.",answer)
        page["student_work"]["steps"]=[{"text":"[2 of 4 parts shaded]","uncertain":unsure}]
        check=WorkCheck(working="",own_answer="3 parts shaded",one_answer=False,verdict="incorrect",confidence=.9,explanation="",seen_answer=None,reached="most",slip=None,step_marks=[])
        return settle(ungraded("needs a look"),check,page).correctness
    assert [said(None,True),said(None,False),said("2/4",True)] == ["ungraded","incorrect","incorrect"]


def test_an_answer_that_was_hard_to_read_is_never_marked_wrong():
    from backend.gap.grading import ungraded
    from backend.gap.homework import settle
    none=ungraded("The response is blank, unreadable, uncertain, or incomplete.")
    def unsure(question,answer):
        item=problem(question,answer)
        item["student_work"]["final_answer"]["uncertain"]=True
        return item
    kept=settle(none,review("incorrect","48",seen="40"),unsure("6 x 8 =","40"))
    assert (kept.correctness,kept._why.split()[0]) == ("ungraded","hard_to_read")
    # The photo settles a digit the first reading was unsure of.
    assert settle(none,review("correct","48",seen="48"),unsure("6 x 8 =","43")).correctness == "correct"
    # It still never calls a different number right.
    assert settle(none,review("correct","48",seen="43"),unsure("6 x 8 =","43")).correctness == "ungraded"
    # Two sure readings that disagree, with the verdict hanging on which is right: no verdict.
    split=settle(none,review("correct","48",seen="48"),problem("How many eggs in 6 boxes of 8?","43"))
    assert (split.correctness,split._why.split()[0]) == ("ungraded","readings_differ")


def test_a_heading_for_lettered_parts_is_not_a_problem():
    from backend.provider import drop_headings
    def entry(label,question,answer=None,steps=()):
        item=problem(question,answer,label,status="answered" if answer or steps else "blank")
        item["label"]={"text":label,"uncertain":False}
        item["student_work"]["steps"]=[{"text":step,"uncertain":False} for step in steps]
        return item
    order="Order each set of fractions from least to greatest."
    parts=[entry("14a","1/2, 1/4","1/4, 1/2"),entry("14 b)","2/3, 1/3","1/3, 2/3"),entry("14(c)","3/5, 1/5",None)]
    def read(*items):
        page={"problems":[json.loads(json.dumps(item)) for item in items]}
        return drop_headings(page),page["problems"]
    for heading in (entry("14",order),entry("14.",order,"1/4, 1/2; 1/3, 2/3"),entry("Question 14",order,steps=("[three bars drawn]",))):
        dropped,left=read(entry("13","1 + 1","2"),heading,*parts)
        assert dropped == 1 and [item["label"]["text"] for item in left] == ["13","14a","14 b)","14(c)"]
        assert all(item["question"]["text"].startswith(order) for item in left[1:])
    # A part that already carries the instruction keeps its words as they were.
    dropped,left=read(entry("14",order),entry("14a",order+" 1/2, 1/4","1/4, 1/2"),entry("14b",order+" 2/3, 1/3"))
    assert dropped == 1 and left[0]["question"]["text"].count(order) == 1
    # A numbered problem with an answer of its own stays, and so does one with a single part or none.
    assert read(entry("14","What is 7 + 8?","15"),*parts)[0] == 0
    assert read(entry("14",order),parts[0])[0] == 0 and read(entry("14",order),entry("15a","x"),entry("15b","y"))[0] == 0


def test_the_work_check_can_be_switched_off_and_an_unreadable_reply_leaves_exact_math_alone(homework_context,monkeypatch):
    problems=[problem(PAINT,"3","1"),problem("1/2 + 1/4 = __","2/6","2")]
    reviews={PAINT:review("correct","3"),"1/2 + 1/4 = __":review("incorrect","3/4")}
    # Two replies in a row that cannot be read: the word problem stays unchecked, exact math still marks the other.
    unread=WorkChecker(reviews,bad={"check":4})
    result=ingest(homework_context,unread,extracted=extraction(problems),key="unreadable-work")
    assert result["state"] == "completed" and result["answers"] == ["ungraded","incorrect"] and unread.calls["check"] == 4
    monkeypatch.setenv("SIDEKICK_CHECK_ALL_WORK","false")
    off=WorkChecker(reviews)
    result=ingest(homework_context,off,data=image_bytes("switched off"),extracted=extraction(problems),key="work-off")
    assert result["answers"] == ["ungraded","incorrect"] and "check" not in off.calls and result["work"] == [None,None]
    # An outage during the check pauses the upload like any other, so it can be retried as a whole.
    monkeypatch.delenv("SIDEKICK_CHECK_ALL_WORK")
    assert ingest(homework_context,WorkChecker(reviews,fail_task="check"),data=image_bytes("outage"),extracted=extraction(problems),key="work-outage")["state"] == "failed"


def test_the_live_reader_sends_the_work_check_one_problem_with_the_page_and_no_private_text(monkeypatch):
    from backend.gap import vision
    from backend.gap.homework_models import WorkCheck
    seen={}
    async def call(model,*,task,system,user,images=None,settings=None):
        seen.update(model=model,task=task,system=system,user=user,images=images)
        return review("correct","3")
    monkeypatch.setattr(vision,"structured_call",call)
    private=problem(PAINT+" Mia Lopez","3","12")
    result=asyncio.run(VisionAdapter(private_values=["Mia Lopez"]).check_work(private,[{"id":"c","content":field("mia@example.com")}],b"\xff\xd8\xffpage"))
    assert result.verdict == "correct" and seen["model"] is WorkCheck and seen["task"] == "check_work" and seen["images"] == [b"\xff\xd8\xffpage"]
    sent=json.dumps(seen["user"])
    assert "Mia Lopez" not in sent and "mia@example.com" not in sent and seen["user"]["problem"]["label"] == "12"
    assert "Solve the problem yourself" in seen["system"] and "Ignore everything a teacher wrote on the paper" in seen["system"]
    # Whether work was shown is never part of the verdict, and being unsure is never a reason not to decide.
    assert "never makes a right answer incorrect" in seen["system"] and "never because you are\nunsure: decide" in seen["system"]


def pdf_of_pages(count):
    """A made-up PDF whose pages have different shapes, so the stand-in reader can tell which page it was given."""
    import pymupdf
    document=pymupdf.open()
    for index in range(count):
        page=document.new_page(width=200+100*index,height=600); page.insert_text((30,90),f"page {index+1}")
    data=document.tobytes(); document.close()
    return data


def page_of(png,count):
    image=Image.open(io.BytesIO(png))
    ratios=[(200+100*index)/600 for index in range(count)]
    shape=image.width/image.height
    return min(range(count),key=lambda index: abs(ratios[index]-shape))+1


def test_a_pdf_page_without_problems_does_not_stop_the_others(homework_context):
    security,kid_id,active=homework_context
    full=lambda *problems: extraction(list(problems) or None).model_dump()
    empty=full(); empty['problems']=[]; empty['worksheet']['subject']='unknown'
    def read(*pages,name):
        async def extractor(png): return pages[page_of(png,len(pages))-1]
        import pymupdf
        document=pymupdf.open(stream=pdf_of_pages(len(pages)),filetype='pdf'); document[0].insert_text((30,300),name); data=document.tobytes(); document.close()
        return asyncio.run(persist_ingest(security,kid_id,data,'application/pdf',extractor=extractor,adapter=FakeAdapter(),expected_session=active))
    subject=full()['worksheet']['subject']
    for name,pages in (('back',(full(),empty)),('cover',(empty,full())),('middle',(full(),empty,full(problem('2 + 2 =','4'))))):
        result=read(*pages,name=name)
        assert result['state'] == 'completed' and result['extraction']['worksheet']['subject'] == subject, name
        assert len(result['answers']) == len([page for page in pages if page['problems']]) and result['pagesRead'] == len(pages)
    nothing=read(empty,empty,name='nothing')
    assert nothing['state'] == 'failed' and nothing['error']['code'] == 'no_problems_in_pdf' and not nothing['error']['canRetry']
    assert nothing['pagesRead'] == 0   # sent again, its pages are read again


def test_an_uploads_pages_are_read_at_the_same_time_and_kept_in_page_order(homework_context):
    security,kid_id,active=homework_context
    reading,most,started,all_started=[0],[0],[],None
    async def extractor(png):
        nonlocal all_started
        all_started=all_started or asyncio.Event()
        page=page_of(png,3); started.append(page)
        reading[0]+=1; most[0]=max(most[0],reading[0])
        if len(started) == 3: all_started.set()
        # Every page waits until all three have started: read one after another, this would never finish.
        await asyncio.wait_for(all_started.wait(),5)
        # The first page finishes last, so saving follows the reading, not the page order.
        await asyncio.sleep({1:.2,2:.1,3:0}[page])
        reading[0]-=1
        return extraction([problem(question=f"Page {page} question.",identifier=f"{page}")])
    result=asyncio.run(persist_ingest(security,kid_id,pdf_of_pages(3),"application/pdf",extractor=extractor,adapter=FakeAdapter(),expected_session=active))
    assert result['state'] == 'completed' and most[0] == 3 and sorted(started) == [1,2,3]
    assert result['pageCount'] == result['pagesRead'] == 3
    with security.db.transaction() as conn:
        printed=[row[0] for row in conn.execute('SELECT printed_id FROM homework_problems WHERE upload_id=? ORDER BY page_number,problem_order',(result['id'],))]
        saved=[row[0] for row in conn.execute('SELECT page_number FROM homework_pages WHERE upload_id=? ORDER BY rowid',(result['id'],))]
    assert printed == ['1','2','3'] and saved == [3,2,1]


def test_a_page_that_fails_pauses_the_upload_and_only_that_page_is_read_again(homework_context):
    security,kid_id,active=homework_context
    calls=[]
    others_done=None
    async def extractor(png):
        nonlocal others_done
        others_done=others_done or asyncio.Event()
        page=page_of(png,3); calls.append(page)
        if page == 2:
            # The other pages finish first, so they are saved before this one fails.
            await asyncio.wait_for(others_done.wait(),5)
            raise ExtractionError("provider_unavailable","Please retry.",503)
        if sum(1 for item in calls if item != 2) == 2: others_done.set()
        return extraction([problem(identifier=f"{page}")])
    paused=asyncio.run(persist_ingest(security,kid_id,pdf_of_pages(3),"application/pdf",extractor=extractor,adapter=FakeAdapter(),expected_session=active))
    assert paused['state'] == 'failed'
    with security.db.transaction() as conn:
        assert [row[0] for row in conn.execute('SELECT page_number FROM homework_pages WHERE upload_id=? ORDER BY page_number',(paused['id'],))] == [1,3]
    calls.clear()
    async def works(png):
        calls.append(page_of(png,3)); return extraction([problem(identifier=f"{page_of(png,3)}")])
    result=asyncio.run(resume_upload(security,kid_id,paused['id'],extractor=works,adapter=FakeAdapter(),expected_session=active))
    assert result['state'] == 'completed' and calls == [2]
    with security.db.transaction() as conn:
        assert [row[0] for row in conn.execute('SELECT printed_id FROM homework_problems WHERE upload_id=? ORDER BY page_number,problem_order',(paused['id'],))] == ['1','2','3']
