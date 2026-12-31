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
from backend.practice import bank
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


def page(security, child, problems, directions='Solve each proportion. Round the answers to the nearest tenth as needed.', topics=None):
    """A completed upload whose problems are already mapped: (subskill, question, answer) for each.

    `topics` is what the page step decided, such as {'math': ['6.RP.A.3-1']}, or None for an upload without one.
    """
    upload_id, now = key(), security.clock.now()
    context = [{'id': 'sidekick:worksheet-directions', 'type': 'other', 'title': field('Worksheet directions'), 'content': field(directions)}]
    with security.db.transaction() as conn:
        conn.execute("INSERT INTO homework_uploads(id,kid_id,content_hash,file_ref,mime,pages_json,source,state,stage,created_at,updated_at,topic_json) VALUES(?,?,?,'opaque','image/png','[]','live','completed','completed',?,?,?)",
                     (upload_id, child['id'], key(), now, now, None if topics is None else json.dumps(topics)))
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
    assert all(item['grade'] in {'K', *map(str, range(1, 9))} for item in menu)   # without a grade, K-8 as before
    ratio = next(item for item in menu if item['skill_id'] == '6.RP.A.3')
    assert ratio['subskills'][0] == {'id': '6.RP.A.3-1', 'name': 'Make tables of equivalent ratios and find missing values'}
    # The page step sees the menu as one line per skill; it must stay small enough to send once per upload.
    size = lambda menu: sum(len(item['skill']) + sum(len(sub['id']) + len(sub['name']) + 2 for sub in item['subskills']) for item in menu)  # noqa: E731
    assert size(menu) < 60_000


def test_older_children_also_see_the_high_school_courses_their_homework_could_reach(security_context):
    seed_catalog(security_context.db)
    grades = lambda subject, grade: {item['grade'] for item in skill_menu(security_context, subject, grade)}  # noqa: E731
    k8 = {'K', *map(str, range(1, 9))}
    assert grades('math', '5') == k8 and grades('math', '6') == k8          # younger children keep the full K-8 menu
    assert grades('math', '7') == k8 | {'Algebra 1'}                          # courses join two grades before they start
    assert grades('math', '9') == k8 | {'Algebra 1', 'Geometry', 'Algebra 2'}
    assert grades('math', '10') == k8 | {'Algebra 1', 'Geometry', 'Algebra 2', 'Precalculus / advanced (+)'}
    assert grades('ela', '9') == k8 | {'9-10', '11-12'}
    whole = skill_menu(security_context, 'math', '12')
    assert [item['grade'] for item in whole][-1] == 'Precalculus / advanced (+)'   # lowest grades first, courses after grade 8
    assert sum(len(item['skill']) + sum(len(sub['id']) + len(sub['name']) + 2 for sub in item['subskills']) for item in whole) < 80_000
    assert vision.grade_tag('6') == 'grade 6' and vision.grade_tag('K') == 'grade K'
    assert vision.grade_tag('9-10') == 'grades 9-10' and vision.grade_tag('Algebra 1') == 'Algebra 1'


def test_the_page_step_is_given_the_childs_grade(homework_context):
    security, kid_id, active = homework_context
    with security.db.transaction() as conn:
        conn.execute("UPDATE kid_profiles SET grade='10' WHERE id=?", (kid_id,))
    adapter = TopicAdapter(['6.RP.A.3-1'])

    async def extractor(_):
        return proportion_page()

    asyncio.run(persist_ingest(security, kid_id, image_bytes(), 'image/png', extractor=extractor, adapter=adapter, expected_session=active, idempotency_key='topic-grade-10'))
    menu = next(item for item in adapter.payloads if 'menu' in item)['menu']
    assert {'Geometry', 'Precalculus / advanced (+)'} <= {item['grade'] for item in menu}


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
    # With or without the page step, a fraction bar is never read as a division sign.
    assert all(vision.FRACTION_EQUATIONS in call['system'] and 'never a division fact' in call['system'] for call in seen)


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


def suggestion(client, upload_id):
    return client.get('/api/games/kid/suggestion', params={'uploadId': upload_id}).json()


def request(client, upload_id):
    return mutate(client, 'POST', '/api/games/kid/request', json={'uploadId': upload_id}).json()


def start(client, upload_id):
    return mutate(client, 'POST', '/api/games/kid/start', json={'uploadId': upload_id, 'idempotencyKey': key()}).json()


def mark_wrong(security, child, upload_id, *orders):
    """Record the problems at these positions as reliably graded wrong."""
    from backend.gap.service import record_homework_evidence
    with security.db.transaction() as conn:
        rows = conn.execute('SELECT id,problem_order,mapping_json FROM homework_problems WHERE upload_id=?', (upload_id,)).fetchall()
    for row in rows:
        if row['problem_order'] in orders:
            record_homework_evidence(security, child['id'], row['id'], json.loads(row['mapping_json'])['subskill_id'], 'incorrect', True, .99, question='x', fingerprint=key())


def test_a_skill_the_whole_page_practices_outranks_wrong_answers_matched_elsewhere(family, security_context, writer_on):
    child, client = family
    # Two proportions matched to a division fact and graded wrong, one matched to proportions: a page like the one that got a division game.
    problems = [('3.OA.A.4-2', '7.2/x = 4/5', '9'), ('3.OA.A.4-2', '3/y = 6/14', '7'), ('6.RP.A.3-1', PROPORTION, '217.1')]
    for topics, expected in ((None, '3.OA.A.4-2'),                       # no page step: the wrong answers decide, as before
                             ({'math': ['6.RP.A.3-1']}, '6.RP.A.3-1'),    # the page step's skill comes first
                             ({'math': ['6.RP.A.3']}, '6.RP.A.3-1')):     # a topic saved as a whole skill by an older upload counts too
        upload_id = page(security_context, child, problems, topics=topics)
        mark_wrong(security_context, child, upload_id, 0, 1)
        assert suggestion(client, upload_id)['targetSkill']['id'] == expected
    # Among the page's own skills, the one with a wrong answer still comes first.
    upload_id = page(security_context, child, [('6.RP.A.3-1', PROPORTION, ''), ('6.RP.A.3-1', '29/9 = y/60', ''), ('6.RP.A.3-3', '6 pens cost 4.50 dollars. What do 10 cost?', '8')],
                     topics={'math': ['6.RP.A.3-1', '6.RP.A.3-3']})
    mark_wrong(security_context, child, upload_id, 2)
    assert suggestion(client, upload_id)['targetSkill']['id'] == '6.RP.A.3-3'


# ------------------------------------------------------------------ a game written for each upload

@pytest.fixture
def homework_games(writer_on, monkeypatch):
    monkeypatch.setenv('SIDEKICK_GAMES_NEW_EVERY_UPLOAD', 'true')


def test_each_upload_gets_a_game_written_from_its_questions_even_when_the_skill_has_one(family, security_context, homework_games, monkeypatch):
    child, client = family
    shipped = store(security_context, status='approved', subskill='6.RP.A.3-1', code=FROG + '\n// shipped')   # unlike any draft
    security_context.clock.advance(60)
    upload_id = page(security_context, child, [('6.RP.A.3-1', PROPORTION, '217.1'), ('6.RP.A.3-1', '29/9 = y/60', '193.3')], topics={'math': ['6.RP.A.3-1']})
    # A game shipped with the app that was loaded after the upload came in was not written for it.
    security_context.clock.advance(5)
    store(security_context, status='approved', subskill='6.RP.A.3-1', code=FROG + '\n// loaded later')
    view = suggestion(client, upload_id)
    assert view['state'] == 'none' and view['game'] is None and view['canRequest'] is True and view['forHomework'] is True
    writer = Writer()
    monkeypatch.setitem(main.app.state._state, 'game_adapter', writer)
    monkeypatch.setitem(main.app.state._state, 'game_robot', lambda code, css: PASSING)
    assert request(client, upload_id) == {'queued': True, 'state': 'building'}
    assert writer.told[0]['homework']['questions'] == [PROPORTION, '29/9 = y/60']
    view = suggestion(client, upload_id)
    assert view['state'] == 'ready' and view['forHomework'] is True and view['game']['id'] != shipped
    assert start(client, upload_id)['game']['id'] == view['game']['id']


def test_when_no_game_can_be_written_for_an_upload_the_skills_usual_game_is_offered(family, security_context, homework_games, monkeypatch):
    from backend.tests.test_games import failing
    monkeypatch.setenv('SIDEKICK_GAME_BUILDS_PER_DAY', '2')
    child, client = family
    shipped = store(security_context, status='approved', subskill='6.RP.A.3-1', code=FROG + '\n// shipped')   # unlike any draft
    problems = [('6.RP.A.3-1', PROPORTION, '217.1')]
    monkeypatch.setitem(main.app.state._state, 'game_adapter', Writer())
    # The build for this upload is turned down. The card offers the skill's usual game, not "no game this time".
    security_context.clock.advance(60)
    first = page(security_context, child, problems)
    monkeypatch.setitem(main.app.state._state, 'game_robot', lambda code, css: failing('fits_phone'))
    assert request(client, first)['queued'] is True
    view = suggestion(client, first)
    assert view['state'] == 'ready' and view['game']['id'] == shipped and view['forHomework'] is False and view['reason'] is None
    assert start(client, first)['game']['id'] == shipped
    # The next upload's build passes: it gets its own game. That was the family's second build today.
    security_context.clock.advance(60)
    second = page(security_context, child, problems)
    monkeypatch.setitem(main.app.state._state, 'game_robot', lambda code, css: PASSING)
    assert request(client, second)['queued'] is True
    assert suggestion(client, second)['forHomework'] is True
    # With today's builds used up, nothing is asked for and nothing fails: the usual game is offered.
    security_context.clock.advance(60)
    third = page(security_context, child, problems)
    view = suggestion(client, third)
    assert view['state'] == 'ready' and view['game']['id'] == shipped and view['canRequest'] is False and view['forHomework'] is False
    assert request(client, third) == {'queued': False, 'state': 'ready'}


def test_with_the_fallback_off_an_upload_only_ever_gets_its_own_game(family, security_context, homework_games, monkeypatch):
    from backend.tests.test_games import failing
    monkeypatch.setenv('SIDEKICK_GAMES_FALLBACK', 'false')
    child, client = family
    store(security_context, status='approved', subskill='6.RP.A.3-1', code=FROG + '\n// shipped')
    problems = [('6.RP.A.3-1', PROPORTION, '217.1')]
    monkeypatch.setitem(main.app.state._state, 'game_adapter', Writer())
    # The build is turned down: no stored game is offered in its place.
    security_context.clock.advance(60)
    first = page(security_context, child, problems)
    monkeypatch.setitem(main.app.state._state, 'game_robot', lambda code, css: failing('fits_phone'))
    assert request(client, first)['queued'] is True
    view = suggestion(client, first)
    assert view['state'] == 'none' and view['game'] is None and view['reason'] is None
    # Puzzles on the skill take its place, so there is always something to do next.
    assert view['puzzles'] == {'topicId': '6.RP.A.3', 'topic': bank.topics()['6.RP.A.3']['name']}
    # The next upload's build passes: it gets the game written for it.
    security_context.clock.advance(60)
    second = page(security_context, child, problems)
    monkeypatch.setitem(main.app.state._state, 'game_robot', lambda code, css: PASSING)
    assert request(client, second)['queued'] is True
    view = suggestion(client, second)
    assert view['state'] == 'ready' and view['forHomework'] is True


def test_with_builds_used_up_a_skill_without_any_game_is_not_asked_for(family, security_context, writer_on, monkeypatch):
    monkeypatch.setenv('SIDEKICK_GAME_BUILDS_PER_DAY', '1')
    child, client = family
    monkeypatch.setitem(main.app.state._state, 'game_adapter', Writer())
    monkeypatch.setitem(main.app.state._state, 'game_robot', lambda code, css: PASSING)
    assert request(client, page(security_context, child, [('6.RP.A.3-1', PROPORTION, '217.1')]))['queued'] is True
    other = page(security_context, child, [('6.RP.A.3-3', '6 pens cost 4.50 dollars. What do 10 cost?', '7.5')])
    view = suggestion(client, other)
    assert view['state'] == 'none' and view['canRequest'] is False
    assert request(client, other) == {'queued': False, 'state': 'none'}   # not a 429 the card cannot show


def test_a_homework_game_that_is_turned_down_is_tried_once_more_and_only_once(family, security_context, homework_games, monkeypatch, capsys):
    from backend.tests.test_games import failing
    child, client = family
    writer, reports = Writer(), []
    monkeypatch.setitem(main.app.state._state, 'game_adapter', writer)
    # The first build never passes, the second does: the child just waits a little longer.
    monkeypatch.setitem(main.app.state._state, 'game_robot', lambda code, css: reports.append(1) or (PASSING if len(reports) > first_runs[0] else failing('fits_phone')))
    first_runs = [10 ** 6]
    upload_id = page(security_context, child, [('6.RP.A.3-1', PROPORTION, '217.1')])
    assert request(client, upload_id)['queued'] is True
    with security_context.db.transaction() as conn:
        assert [row[0] for row in conn.execute('SELECT status FROM game_jobs')] == ['failed', 'failed']   # two builds, not a loop
    assert 'game build skill=6.RP.A.3-1 result=not_verified homework=True again=True' in capsys.readouterr().out
    first_runs[0], reports[:] = len(reports) // 2, []
    security_context.clock.advance(60 * 60 * 3)
    second = page(security_context, child, [('6.RP.A.3-1', '29/9 = y/60', '193.3')])
    assert request(client, second)['queued'] is True
    assert suggestion(client, second)['state'] == 'ready' and suggestion(client, second)['forHomework'] is True


def test_a_skill_without_puzzles_gets_its_stored_game_even_with_the_fallback_off(family, security_context, homework_games, monkeypatch):
    from backend.tests.test_games import failing
    monkeypatch.setenv('SIDEKICK_GAMES_FALLBACK', 'false')
    child, client = family
    shipped = store(security_context, status='approved', subskill='L.3.1-2', code=FROG + '\n// shipped')
    monkeypatch.setitem(main.app.state._state, 'game_adapter', Writer())
    monkeypatch.setitem(main.app.state._state, 'game_robot', lambda code, css: failing('fits_phone'))
    security_context.clock.advance(60)
    upload_id = page(security_context, child, [('L.3.1-2', 'One mouse, two ___.', 'mouses')])
    assert request(client, upload_id)['queued'] is True
    view = suggestion(client, upload_id)
    assert view['state'] == 'ready' and view['game']['id'] == shipped and view['puzzles'] is None


def cut_off(client, upload_id, monkeypatch):
    """Ask for a game, with the server stopping right after its building began: the job is started and nobody is on it."""
    from backend.games import jobs

    async def stopped(db, clock, *_):
        with db.transaction() as conn:
            library.claim_next(conn, clock.now())
    monkeypatch.setattr(jobs, 'drain', stopped)
    assert request(client, upload_id) == {'queued': True, 'state': 'building'}


def test_a_game_cut_off_by_a_restart_never_leaves_a_child_waiting(family, security_context, homework_games, clock, monkeypatch):
    from backend.lessons import after_upload
    child, client = family
    shipped = store(security_context, status='approved', subskill='6.RP.A.3-1', code=FROG + '\n// shipped')
    clock.advance(60)
    problems = [('6.RP.A.3-1', PROPORTION, '217.1')]
    upload_id = page(security_context, child, problems)
    with monkeypatch.context() as patch:
        cut_off(client, upload_id, patch)
    clock.advance(2 * 24 * 3600)
    assert suggestion(client, upload_id)['state'] == 'building'   # nothing here ends it: two days later it is still "on the way"
    # The server starts again: the usual game is there at once, for this child and for the next one on the skill.
    after_upload.close_games(security_context, starting=True)
    view = suggestion(client, upload_id)
    assert view['state'] == 'ready' and view['game']['id'] == shipped and view['canRequest'] is False
    assert suggestion(client, page(security_context, child, problems))['state'] != 'building'
    # A few minutes later a page may ask for its own game again, and gets it.
    clock.advance(library.UNAVAILABLE_RETRY_SECONDS + 1)
    assert suggestion(client, upload_id)['canRequest'] is True
    monkeypatch.setitem(main.app.state._state, 'game_adapter', Writer())
    monkeypatch.setitem(main.app.state._state, 'game_robot', lambda code, css: PASSING)
    assert request(client, upload_id)['queued'] is True
    assert suggestion(client, upload_id)['state'] == 'ready' and suggestion(client, upload_id)['forHomework'] is True
    # What is finished stays as it is.
    after_upload.close_games(security_context, starting=True)
    with security_context.db.transaction() as conn:
        assert [row[0] for row in conn.execute('SELECT status FROM game_jobs ORDER BY created_at')] == ['failed', 'done']


def test_only_games_nobody_is_building_are_closed_while_the_server_runs(security_context, clock, monkeypatch):
    from backend.games import jobs
    from backend.lessons import after_upload
    seed_catalog(security_context.db)

    def states():
        with security_context.db.transaction() as conn:
            return dict(conn.execute('SELECT subskill_id,status FROM game_jobs').fetchall())
    with security_context.db.transaction() as conn:
        library.enqueue(conn, '6.RP.A.3-1', clock.now())
        library.claim_next(conn, clock.now())
        clock.advance(library.JOB_LEASE_SECONDS - 10)
        library.enqueue(conn, '3.OA.A.3-2', clock.now())
    after_upload.close_games(security_context)
    assert states() == {'6.RP.A.3-1': 'running', '3.OA.A.3-2': 'queued'}   # one still has time, one was only just asked for
    clock.advance(11)

    async def while_building():
        async with jobs._drain_lock:
            after_upload.close_games(security_context)
    asyncio.run(while_building())
    assert states() == {'6.RP.A.3-1': 'running', '3.OA.A.3-2': 'queued'}   # this server is still at it
    after_upload.close_games(security_context)
    assert states() == {'6.RP.A.3-1': 'failed', '3.OA.A.3-2': 'queued'}
    clock.advance(library.JOB_LEASE_SECONDS)
    monkeypatch.setattr(after_upload, 'LOOK_SECONDS', .01)
    monkeypatch.setattr(after_upload, 'FIRST_LOOK_SECONDS', .01)

    async def a_while():   # the server looks by itself
        task = asyncio.create_task(after_upload.tend(security_context))
        await asyncio.sleep(.3)
        task.cancel()
    asyncio.run(a_while())
    assert states() == {'6.RP.A.3-1': 'failed', '3.OA.A.3-2': 'failed'}


# ------------------------------------------------------------------ the game follows what the child needs

SOUP = 'Maya shares 8 cups of soup equally into 5 bowls. Then she adds 1 1/4 cups to her bowl. How much soup is in her bowl?'
ADDING = [('5.NF.A.1-3', f'1/{n} + 1/{n + 1} = ___', 'x') for n in range(2, 9)]
FRACTION_TEST = {'math': ['5.NF.A.1-3', '5.NF.A.2-1']}


def mark(security, child, upload_id, right=(), wrong=()):
    from backend.gap.service import record_homework_evidence
    with security.db.transaction() as conn:
        rows = conn.execute('SELECT id,problem_order,mapping_json FROM homework_problems WHERE upload_id=?', (upload_id,)).fetchall()
    for row in rows:
        said = 'correct' if row['problem_order'] in right else 'incorrect' if row['problem_order'] in wrong else None
        if said:
            record_homework_evidence(security, child['id'], row['id'], json.loads(row['mapping_json'])['subskill_id'], said, True, .99, question='x', fingerprint=key())
            with security.db.transaction() as conn:
                conn.execute('UPDATE homework_problems SET grading_json=? WHERE id=?', (json.dumps({'correctness': said, 'source': 'model', 'confidence': .95, 'explanation': ''}), row['id']))


def test_a_test_with_the_adding_right_and_the_sharing_wrong_gets_a_sharing_game(family, security_context, writer_on):
    child, client = family
    # Two sharing problems sorted under a skill the page is not "about", both missed, with every page topic right.
    sharing = [('5.NF.B.3-2', '3 pies are shared by 4 friends. How much does each get?', '4/3'), ('5.NF.B.3-2', '5 yards of ribbon are cut into 8 equal parts. How long is each?', '8/5')]
    upload_id = page(security_context, child, [*ADDING, *sharing], directions='', topics=FRACTION_TEST)
    mark(security_context, child, upload_id, right=range(7), wrong=(7, 8))
    assert suggestion(client, upload_id)['targetSkill']['id'] == '5.NF.B.3-2'
    # With everything right, the game is still on the page's own topic.
    upload_id = page(security_context, child, [*ADDING, *sharing], directions='', topics=FRACTION_TEST)
    mark(security_context, child, upload_id, right=range(9))
    assert suggestion(client, upload_id)['targetSkill']['id'] == '5.NF.A.1-3'
    # One miss among mostly right answers on the skill is a slip, and not enough to pull the game away.
    upload_id = page(security_context, child, [*ADDING, *sharing, ('5.NF.B.3-1', '7 pies are shared by 9 friends. How much does each get?', '7/9')], directions='', topics=FRACTION_TEST)
    mark(security_context, child, upload_id, right=(*range(8), 9), wrong=(8,))
    assert suggestion(client, upload_id)['targetSkill']['id'] == '5.NF.A.1-3'


@pytest.mark.parametrize('sharing,wrong', [
    ([('5.NF.B.3-2', 1)], (7,)), ([('5.NF.B.3-1', 1), ('5.NF.B.3-2', 1)], (7, 8)), ([('5.NF.B.3-2', 2)], (0, 7, 8))],
    ids=['one sharing problem, wrong', 'two sister skills, both wrong', 'one adding slip as well'])
def test_what_the_child_missed_decides_the_game_not_what_most_of_the_page_is(family, security_context, writer_on, sharing, wrong):
    from backend.lessons.service import need_for_upload
    child, client = family
    problems = [(skill, f'{n + 3} pies are shared by {n + 8} friends. How much does each get?', '2') for skill, count in sharing for n in range(count)]
    upload_id = page(security_context, child, [*ADDING, *problems], directions='', topics=FRACTION_TEST)
    mark(security_context, child, upload_id, right=set(range(7)) - set(wrong), wrong=wrong)
    with security_context.db.transaction() as conn:
        need = need_for_upload(conn, upload_id, security_context.clock.now())
    assert suggestion(client, upload_id)['targetSkill']['id'] == need['skillId'] and need['skillId'].startswith('5.NF.B.3')


def test_a_known_mistake_decides_the_game_and_the_lesson_together(family, security_context, writer_on, monkeypatch):
    from backend.lessons.service import need_for_upload
    child, client = family
    # The question is sorted under adding and subtracting. The child took 5 away where the problem shares.
    upload_id = page(security_context, child, [*ADDING, ('5.NF.A.2-1', SOUP, '4 1/4')], directions='', topics=FRACTION_TEST)
    mark(security_context, child, upload_id, right=range(7), wrong=(7,))
    with security_context.db.transaction() as conn:   # the answer key kept while the page was checked
        ref = conn.execute('SELECT id FROM homework_problems WHERE upload_id=? AND problem_order=7', (upload_id,)).fetchone()['id']
        conn.execute('UPDATE homework_problems SET lesson_key_json=? WHERE id=?', (json.dumps({'pending': security_context.clock.now()}), ref))
    # While it is still being worked out the card waits, because the mistake may turn out to be known.
    assert suggestion(client, upload_id)['reason'] == 'analysis_pending'
    with security_context.db.transaction() as conn:
        conn.execute('UPDATE homework_problems SET lesson_key_json=? WHERE id=?',
                     (json.dumps({'item': {'id': ref, 'answer': '2 17/20', 'check': '8 ÷ 5 + 1 1/4 = 2 17/20', 'slip': ''}, 'at': 0}), ref))
        need = need_for_upload(conn, upload_id, security_context.clock.now())
    view = suggestion(client, upload_id)
    assert need['slip'] and view['targetSkill']['id'] == need['skillId'] == '5.NF.B.3-2'
    # The game writer is told the question the mistake was made on, though it was sorted under another skill.
    writer = Writer()
    monkeypatch.setitem(main.app.state._state, 'game_adapter', writer)
    monkeypatch.setitem(main.app.state._state, 'game_robot', lambda code, css: PASSING)
    # It is told what to learn, in our own words, and nothing of what the child wrote. The world of the last game is not offered again.
    from backend.games import service as games
    from backend.gap.catalog import get_subskill
    with security_context.db.transaction() as conn:
        best = prompts.worlds_for(get_subskill(conn, '5.NF.B.3-2'), {'questions': [SOUP], 'directions': []})[0]['shell']
    monkeypatch.setattr(games, '_recent_worlds', lambda conn, kid_id: [best])
    assert request(client, upload_id)['queued'] is True
    assert writer.told[0]['homework']['questions'] == [SOUP]
    assert writer.told[0]['idea'] == need['label'] == 'Sharing equally, not taking away' and '4 1/4' not in json.dumps(writer.told)
    assert best not in {world['shell'] for world in writer.told[0]['worlds']}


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
