"""Games follow the homework: the page decides its skills, the main skill gets the game, and the writer builds toward the page."""
import asyncio
import json
import uuid

import pytest

from backend import main
from backend.games import library, prompts
from backend.games.models import GameDraft
from backend.games.pipeline import build_game
from backend.gap import vision
from backend.gap.catalog import seed_catalog, skill_menu, subskills_of
from backend.gap.homework import persist_ingest, retrieve_candidates
from backend.gap.homework_models import MappingDecision, TopicDecision
from backend.models import Extraction
from backend.tests.account_helpers import create_child, mutate, select_child
from backend.tests.test_games import FROG, PASSING, draft, review, store
from backend.tests.test_gap_homework import FakeAdapter as HomeworkAdapter, field, homework_context, image_bytes, session  # noqa: F401  (fixture)

PROPORTION = '7.5/1.9 = x/5.5'


def key():
    return uuid.uuid4().hex


@pytest.fixture
def writer_on(monkeypatch):
    monkeypatch.setenv('SIDEKICK_GAMES_ENABLED', 'true')
    monkeypatch.setenv('SIDEKICK_GAMES_REQUIRE_APPROVAL', 'false')
    monkeypatch.setenv('SIDEKICK_GAMES_AUTOGENERATE', 'true')
    monkeypatch.setenv('SIDEKICK_GAMES_PREMADE', 'true')
    monkeypatch.setenv('VISION_API_KEY', 'test-key')
    monkeypatch.setenv('VISION_MODEL', 'test-model')


@pytest.fixture
def family(parent_client, security_context):
    seed_catalog(security_context.db)
    child = create_child(parent_client).json()
    select_child(parent_client, child['id'])
    return child, parent_client


def page(security, child, problems, directions='Solve each proportion. Round the answers to the nearest tenth as needed.'):
    """A completed upload whose problems are already mapped: (subskill, question, answer) for each."""
    upload_id, now = key(), security.clock.now()
    context = [{'id': 'sidekick:worksheet-directions', 'type': 'other', 'title': field('Worksheet directions'), 'content': field(directions)}]
    with security.db.transaction() as conn:
        conn.execute("INSERT INTO homework_uploads(id,kid_id,content_hash,file_ref,mime,pages_json,source,state,stage,created_at,updated_at) VALUES(?,?,?,'opaque','image/png','[]','live','completed','completed',?,?)",
                     (upload_id, child['id'], key(), now, now))
        for order, (subskill, question, answer) in enumerate(problems):
            extracted = {'question': field(question), 'student_work': {'final_answer': field(answer), 'status': 'answered'}}
            mapping = {'subskill_id': subskill, 'confidence': .95, 'explanation': 'test'}
            conn.execute("INSERT INTO homework_problems(id,upload_id,kid_id,page_number,problem_order,printed_id,extraction_json,context_json,mapping_json,fingerprint,teacher_conflict,created_at) VALUES(?,?,?,1,?,?,?,?,?,?,0,?)",
                         (key(), upload_id, child['id'], order, str(order + 1), json.dumps(extracted), json.dumps(context), json.dumps(mapping), key(), now))
    return upload_id


class Writer:
    """A game writer that records what it is told, homework included."""
    model = 'fake-model'

    def __init__(self):
        self.told = []

    async def draft(self, subskill, examples, context=None, homework=None):
        self.told.append(prompts.draft_user(subskill, context, homework))
        return draft()

    async def repair(self, subskill, examples, current, problems, stage='robot', homework=None):
        self.told.append(prompts.repair_user(subskill, current, problems, homework))
        return draft()

    async def review(self, subskill, current, manifest, earlier=None, homework=None):
        self.told.append(prompts.review_user(subskill, current, manifest, earlier, homework))
        return review()


# ------------------------------------------------------------------ matching the page to skills

def test_skill_menu_lists_each_k8_skill_once_with_its_subskills(security_context):
    seed_catalog(security_context.db)
    menu = skill_menu(security_context, 'math')
    ids = [item['skill_id'] for item in menu]
    assert len(ids) == len(set(ids)) and {'6.RP.A.3', '7.RP.A.2', 'K.CC.A.1'} <= set(ids)
    assert all(item['grade'] in {'K', *map(str, range(1, 9))} for item in menu)   # high-school courses stay out
    ratio = next(item for item in menu if item['skill_id'] == '6.RP.A.3')
    assert ratio['subskills'][0] == {'id': '6.RP.A.3-1', 'name': 'Make tables of equivalent ratios and find missing values'}
    # The page step sees the menu as one line per skill; it must stay small enough to send once per upload.
    assert sum(len(item['skill']) + sum(len(sub['id']) + len(sub['name']) + 2 for sub in item['subskills']) for item in menu) < 60_000


def test_subskills_follow_the_given_order_and_skill_ids_expand(security_context):
    seed_catalog(security_context.db)
    found = subskills_of(security_context, 'math', ['6.RP.A.3-3', '6.RP.A.3-1', '7.RP.A.2'], limit=10)
    assert [item['id'] for item in found[:2]] == ['6.RP.A.3-3', '6.RP.A.3-1']
    assert [item['id'] for item in found[2:6]] == ['7.RP.A.2-1', '7.RP.A.2-2', '7.RP.A.2-3', '7.RP.A.2-4']   # a topic saved as a whole skill


def test_the_page_skills_come_first_even_when_no_word_matches(security_context):
    seed_catalog(security_context.db)
    question = {'question': field(PROPORTION)}
    plain = retrieve_candidates(security_context, 'math', '5', question)
    assert not any(item['id'].startswith(('6.RP', '7.RP')) for item in plain)   # keywords alone never reach proportions
    topical = retrieve_candidates(security_context, 'math', '5', question, ['6.RP.A.3-1', '6.RP.A.3-3'])
    assert [item['id'] for item in topical[:2]] == ['6.RP.A.3-1', '6.RP.A.3-3'] and len(topical) <= 10
    assert [item.get('page_skill') for item in topical[:2]] == [True, True] and not any(item.get('page_skill') for item in topical[2:])
    assert len({item['id'] for item in topical}) == len(topical)


def test_identify_skills_keeps_only_menu_ids_in_order_and_at_most_six(monkeypatch):
    seen = {}

    async def fake_call(response_model, **kwargs):
        seen.update(kwargs)
        return TopicDecision(subskill_ids=['6.RP.A.3-1', 'MADE.UP-1', '6.RP.A.3-1', '6.RP.A.3-3', '7.RP.A.2', '5.NBT.B.7-3', '4.NF.A.1-1', '6.EE.C.9-2', '3.OA.A.4-2'],
                             explanation='Proportions with decimals.')

    monkeypatch.setattr(vision, 'structured_call', fake_call)
    menu = [{'skill_id': skill, 'grade': skill[0], 'skill': f'Skill {skill}', 'subskills': [{'id': f'{skill}-{n}', 'name': f'Part {n}'} for n in (1, 2, 3)]}
            for skill in ('3.OA.A.4', '4.NF.A.1', '5.NBT.B.7', '6.EE.C.9', '6.RP.A.3', '7.RP.A.2')]
    adapter = vision.VisionAdapter(private_values=['Mia'])
    result = asyncio.run(adapter.identify_skills({'title': 'Mia proportions', 'directions': []}, [PROPORTION], menu))
    assert result.subskill_ids == ['6.RP.A.3-1', '6.RP.A.3-3', '7.RP.A.2', '5.NBT.B.7-3', '4.NF.A.1-1', '6.EE.C.9-2']
    assert 'Mia' not in str(seen['user']) and 'proportion' in seen['system'].lower()
    assert '6.RP.A.3 [grade 6] Skill 6.RP.A.3: 6.RP.A.3-1 Part 1; 6.RP.A.3-2 Part 2; 6.RP.A.3-3 Part 3' in str(seen['user'])


def test_the_matcher_is_told_which_candidates_came_from_the_whole_page(monkeypatch):
    seen = []

    async def fake_call(response_model, **kwargs):
        seen.append(kwargs)
        return MappingDecision(subskill_id='6.RP.A.3-1', confidence=.9, explanation='Missing value in equal ratios.')

    monkeypatch.setattr(vision, 'structured_call', fake_call)
    adapter = vision.VisionAdapter()
    problem = {'id': '1', 'label': field('1'), 'question': field(PROPORTION), 'answer_choices': [], 'context_refs': [], 'student_work': {'final_answer': field('217.1'), 'status': 'answered'}}
    page = [{'subskill_id': '6.RP.A.3-1', 'skill': 'Ratios', 'subskill': 'Missing values', 'grade': '6', 'page_skill': True}, {'subskill_id': '3.OA.A.4-2', 'skill': 'Unknowns', 'subskill': '? / 3 = 5', 'grade': '3'}]
    asyncio.run(adapter.map_problem(problem, '5', page, []))
    assert 'page_skill true' in seen[0]['system'] and '"page_skill": true' in json.dumps(seen[0]['user'])
    assert '217.1' not in json.dumps(seen[0]['user'])
    asyncio.run(adapter.map_problem(problem, '5', [{key: value for key, value in item.items() if key != 'page_skill'} for item in page], []))
    assert 'page_skill' not in seen[1]['system'] and 'page_skill' not in json.dumps(seen[1]['user'])


class TopicAdapter(HomeworkAdapter):
    """Names the page's skills once, then maps every problem to the first candidate it is offered."""

    def __init__(self, skills, **kwargs):
        super().__init__(**kwargs)
        self.skills = skills

    async def identify_skills(self, worksheet, problems, menu):
        self.call('topic', {'worksheet': worksheet, 'problems': problems, 'menu': menu})
        return TopicDecision(subskill_ids=self.skills, explanation='Proportions.')


def proportion_page():
    def item(identifier, question, answer):
        return {'id': identifier, 'label': field(identifier), 'question': field(question), 'answer_choices': [], 'context_refs': [],
                'student_work': {'steps': [], 'final_answer': field(answer), 'selected_choice': field(), 'status': 'answered'}}
    return Extraction.model_validate({'worksheet': {'title': field('Proportions & Word Problem Review'), 'subject': 'math', 'subject_uncertain': False, 'printed_grade': field(),
                                                    'directions': [field('Solve each proportion. Round the answers to the nearest tenth as needed.')], 'shared_context': []},
                                      'problems': [item('1', PROPORTION, '217.1'), item('2', '8/37 = 0.4/y', '1.9')]})


def test_an_upload_names_its_skills_once_and_maps_problems_to_them(homework_context):
    security, kid_id, active = homework_context
    adapter = TopicAdapter(['6.RP.A.3-1', '6.RP.A.3-3'])

    async def extractor(_):
        return proportion_page()

    result = asyncio.run(persist_ingest(security, kid_id, image_bytes(), 'image/png', extractor=extractor, adapter=adapter, expected_session=active, idempotency_key='topic-1'))
    assert result['state'] == 'completed' and adapter.calls['topic'] == 1 and adapter.calls['map'] == 2
    topic_payload = next(item for item in adapter.payloads if 'menu' in item)
    assert topic_payload['worksheet']['directions'] == ['Solve each proportion. Round the answers to the nearest tenth as needed.']
    assert topic_payload['problems'] == [PROPORTION, '8/37 = 0.4/y'] and '217.1' not in json.dumps(topic_payload)   # questions only, no answers
    with security.db.transaction() as conn:
        saved = json.loads(conn.execute('SELECT topic_json FROM homework_uploads WHERE id=?', (result['id'],)).fetchone()[0])
        mapped = [json.loads(row['mapping_json'])['subskill_id'] for row in conn.execute('SELECT mapping_json FROM homework_problems WHERE upload_id=? ORDER BY problem_order', (result['id'],))]
    assert saved == {'math': ['6.RP.A.3-1', '6.RP.A.3-3']} and mapped == ['6.RP.A.3-1', '6.RP.A.3-1']
    first_map = next(item for item in adapter.payloads if 'candidates' in item)
    assert [item['id'] for item in first_map['candidates'][:2]] == ['6.RP.A.3-1', '6.RP.A.3-3'] and first_map['candidates'][0]['page_skill'] is True


def test_an_adapter_without_the_page_step_still_maps_by_keywords(homework_context):
    security, kid_id, active = homework_context
    adapter = HomeworkAdapter()

    async def extractor(_):
        return proportion_page()

    result = asyncio.run(persist_ingest(security, kid_id, image_bytes(), 'image/png', extractor=extractor, adapter=adapter, expected_session=active, idempotency_key='topic-2'))
    assert result['state'] == 'completed' and 'topic' not in adapter.calls and adapter.calls['map'] == 2


# ------------------------------------------------------------------ choosing the game

def test_the_main_skill_gets_the_game_not_whichever_skill_already_has_one(family, security_context, writer_on, monkeypatch):
    child, client = family
    store(security_context, status='approved', subskill='3.OA.A.4-2')
    upload_id = page(security_context, child, [('6.RP.A.3-1', PROPORTION, '217.1'), ('6.RP.A.3-1', '29/9 = y/60', ''), ('3.OA.A.4-2', '? / 3 = 5', '15')])
    view = client.get('/api/games/kid/suggestion', params={'uploadId': upload_id}).json()
    assert view['targetSkill']['id'] == '6.RP.A.3-1' and view['state'] == 'none' and view['canRequest'] is True
    # With nothing able to write a game, the most central skill that has one is offered instead.
    monkeypatch.setenv('SIDEKICK_GAMES_AUTOGENERATE', 'false')
    view = client.get('/api/games/kid/suggestion', params={'uploadId': upload_id}).json()
    assert view['targetSkill']['id'] == '3.OA.A.4-2' and view['state'] == 'ready'


def test_a_wrong_answer_still_outranks_how_many_problems_share_a_skill(family, security_context, writer_on):
    from backend.gap.service import record_homework_evidence
    child, client = family
    upload_id = page(security_context, child, [('6.RP.A.3-1', PROPORTION, ''), ('6.RP.A.3-1', '29/9 = y/60', ''), ('5.NBT.B.7-3', '20.93 / 4 = ?', '5.3')])
    with security_context.db.transaction() as conn:
        problem_id = conn.execute("SELECT id FROM homework_problems WHERE upload_id=? AND problem_order=2", (upload_id,)).fetchone()[0]
    record_homework_evidence(security_context, child['id'], problem_id, '5.NBT.B.7-3', 'incorrect', True, .99, question='20.93 / 4 = ?', fingerprint=key())
    assert client.get('/api/games/kid/suggestion', params={'uploadId': upload_id}).json()['targetSkill']['id'] == '5.NBT.B.7-3'


# ------------------------------------------------------------------ building toward the page

def test_a_build_carries_the_page_questions_but_no_answers_names_or_emails(family, security_context, writer_on, monkeypatch):
    child, client = family
    first = child['firstName']
    upload_id = page(security_context, child, [('6.RP.A.3-1', f'{first} mixes paint. {PROPORTION}', '217.1'), ('6.RP.A.3-1', '29/9 = y/60', '193.3'), ('3.OA.A.4-2', '? / 3 = 5', '15')],
                     directions='Solve each proportion. Ask parent@example.com if stuck.')
    writer = Writer()
    monkeypatch.setitem(main.app.state._state, 'game_adapter', writer)
    monkeypatch.setitem(main.app.state._state, 'game_robot', lambda code, css: PASSING)
    assert mutate(client, 'POST', '/api/games/kid/request', json={'uploadId': upload_id}).json() == {'queued': True, 'state': 'building'}
    with security_context.db.transaction() as conn:
        job = conn.execute('SELECT subskill_id,homework_json FROM game_jobs').fetchone()
    homework = json.loads(job['homework_json'])
    assert job['subskill_id'] == '6.RP.A.3-1'
    assert homework['questions'] == ['[redacted] mixes paint. ' + PROPORTION, '29/9 = y/60']   # only the main skill's questions
    assert homework['directions'] == ['Solve each proportion. Ask [redacted] if stuck.']
    told = json.dumps(writer.told)
    assert writer.told[0]['homework'] == homework and 'same kind of problem' in writer.told[0]['task']
    for private in (first, 'parent@example.com', '217.1', '193.3', child['id'], upload_id, '? / 3 = 5'):
        assert private not in told
    assert view_state(client, upload_id) == 'ready'


def view_state(client, upload_id):
    return client.get('/api/games/kid/suggestion', params={'uploadId': upload_id}).json()['state']


def test_build_game_hands_homework_to_every_step_only_when_there_is_some():
    writer = Writer()
    reports = iter([{'passed': False, 'kit': 'kit-1', 'stats': {}, 'manifest': None, 'checks': [{'name': 'boots', 'ok': False, 'detail': 'x'}]}, PASSING])
    homework = {'directions': ['Solve each proportion.'], 'questions': [PROPORTION]}
    result = asyncio.run(build_game({'subskill_id': '6.RP.A.3-1', 'subject': 'Math', 'grade': '6'}, writer, homework=homework, robot=lambda code, css: next(reports)))
    assert result.ok and [step.get('homework') for step in writer.told] == [homework] * 3
    plain = Writer()
    asyncio.run(build_game({'subskill_id': '6.RP.A.3-1', 'subject': 'Math', 'grade': '6'}, plain, robot=lambda code, css: PASSING))
    assert all('homework' not in step for step in plain.told) and 'homework' not in plain.told[0]['task']


def test_the_brief_asks_for_climbing_rounds_and_a_last_round_like_the_homework():
    assert 'The rounds climb' in prompts.BRIEF and 'same kind, form and difficulty as the homework' in prompts.BRIEF
    assert 'never mention the homework' in prompts.BRIEF
    assert 'last round is a different kind of problem from the homework' in prompts.REVIEW
