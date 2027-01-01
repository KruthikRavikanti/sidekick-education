"""Guided lessons: taught only from a miss code confirmed, checked, played by a robot, voiced, and locked in a frame."""
import asyncio
import copy
import json
import shutil
import subprocess
import uuid
from pathlib import Path

import pytest

from backend import main
from backend.games.robot import RobotUnavailable
from backend.gap.catalog import seed_catalog
from backend.lessons import after_upload, build, findings, frame, jobs, library, method, need, robot as lesson_robot, service, smoke, voice, writer
from backend.lessons.engine import checks, intake
from backend.lessons.engine.kit import assemble, catalog, coverage
from backend.lessons.writer import KeyItem, LessonKey, LessonReview, ReviewNote
from backend.provider import ExtractionError
from backend.tests.account_helpers import create_child, mutate, picker, select_child, setup_pin, signup, unlock

ENGINE = Path(frame.__file__).resolve().parent / 'engine'
SHIPPED = {path.stem: json.loads(path.read_text(encoding='utf-8')) for path in sorted((ENGINE / 'lessons').glob('*.json'))}
AREA = SHIPPED['area-inside']    # number 4 on a made-up page: the area of a 5 by 3 rectangle, answered 16
SKILL = AREA['skill']['id']
PASSING = {'passed': True, 'runs': [{'mode': 'right', 'turns': 3}, {'mode': 'slip', 'turns': 3}], 'checks': [{'name': 'right_path_plays', 'ok': True, 'detail': ''}], 'screenshots': []}


def key():
    return uuid.uuid4().hex


def script(**changes):
    out = copy.deepcopy(AREA)
    out.update(changes)
    return out


def checked(source=None):
    lesson = checks.normalise(source or script())
    assert checks.validate(lesson)[0] == []
    checks.silent_timing(lesson)
    return lesson


class FakeAdapter:
    """Stands in for the model. Scripts, verdicts and the answer key are handed out in order."""
    model = 'fake-model'

    def __init__(self, scripts=None, reviews=None, answer='15', check='5 × 3 = 15'):
        self.scripts, self.reviews = list(scripts or [script()]), list(reviews or [])
        self.answer, self.check, self.calls, self.sent, self.told = answer, check, [], [], []

    async def key(self, problems):
        self.calls.append('key'); self.sent.append(problems)
        return LessonKey(items=[KeyItem(id=problem['id'], answer=self.answer, check=self.check, slip='') for problem in problems])

    async def write(self, brief, kit_md):
        self.calls.append('write'); self.sent.append({'brief': brief, 'kit': kit_md})
        return self.scripts.pop(0)

    async def repair(self, brief, kit_md, current, problems, stage='checks'):
        self.calls.append('repair:' + stage); self.told.append(list(problems))
        return self.scripts.pop(0)

    async def review(self, brief, current, images=None):
        self.calls.append('review')
        return self.reviews.pop(0) if self.reviews else LessonReview(notes=[])


def must(*fixes, question=1):
    """A second reader's answer with notes on a question that stops a lesson (1 true, 2 answer key, 10 discouraging)."""
    return LessonReview(notes=[ReviewNote(question=question, fix=fix) for fix in fixes])


def polish(*fixes, question=8):
    """A second reader's answer with notes on a polish question only (3 to 9)."""
    return LessonReview(notes=[ReviewNote(question=question, fix=fix) for fix in fixes])


class FakeRobot:
    def __init__(self, reports=None):
        self.reports, self.runs = list(reports or []), 0

    def __call__(self, lesson, bundle, shots_dir=None):
        self.runs += 1
        return self.reports.pop(0) if self.reports else PASSING


class ToneVoice:
    """Makes a tone as long as the line, and "hears" whatever it is told to."""
    name = 'tone'

    def __init__(self, hears=None):
        self.spoken, self.hears, self.listened = [], hears, 0

    async def speak(self, text, who):
        import numpy as np
        self.spoken.append((who, text))
        samples = int(voice.SR * max(.4, len(text) / 30))
        return (0.2 * np.sin(2 * np.pi * (220 if who == 'o' else 330) * np.arange(samples) / voice.SR)).astype(np.float32)

    async def hear(self, mp3):
        self.listened += 1
        return None if self.hears is None else self.hears(self.listened)


def item(n, problem, wrote, marked, *, skill=SKILL, ask=None):
    ask = marked == 'not right' if ask is None else ask
    return {'n': n, 'ref': f'p{n}', 'problem': problem, 'choices': [], 'context': [], 'kid_answer': wrote, 'kid_work': '', 'answer': '', 'check': '', 'slip': '',
            'subskill_id': skill, 'marked': marked, 'confidence': 'clear', 'unsure': '', 'ask': ask, 'hold': not ask, 'right_ok': marked == 'right' and bool(wrote),
            'open_ok': not marked and not wrote}


def page(*items):
    return {'kid': {'grade': '3'}, 'page': {'title': 'Area practice', 'subject': 'Math'}, 'private': ['Alex', 'parent@example.com'],
            'items': list(items) or [item('4', 'Area of a 5 by 3 rectangle =', '16', 'not right'), item('5', 'Area of a 2 by 4 rectangle =', '8', 'right')]}


def run(coroutine):
    return asyncio.run(coroutine)


def make(found=None, adapter=None, speaker=None, robot=None, **kwargs):
    adapter = adapter or FakeAdapter()
    return run(build.build_lesson(found or page(), adapter, speaker or voice.SilentVoice(), robot=robot or FakeRobot(), lesson_id='lesson1', **kwargs)), adapter


# ------------------------------------------------------------------ the engine: checker, intake, kit

def test_every_shipped_lesson_passes_the_checker():
    assert len(SHIPPED) >= 16
    for name, source in SHIPPED.items():
        errors, _ = checks.validate(checks.normalise(source))
        assert errors == [], name


def test_a_lesson_for_a_child_opens_with_an_introduction_that_says_what_the_problem_asks():
    # The shipped example has one: part 1, marked intro, the problem shown with a "?", a picture, a few sentences.
    lesson = checks.normalise(script())
    assert lesson['parts'][0]['intro'] is True and checks.intro_errors(lesson) == []

    def problems(change):
        source = script()
        change(source)
        return ' | '.join(checks.intro_errors(checks.normalise(source)))

    assert 'must be the introduction' in problems(lambda s: s['parts'][0].pop('intro'))
    assert 'must be the introduction' in problems(lambda s: s['parts'].pop(0))
    assert 'no kid turn' in problems(lambda s: s['parts'][0]['steps'].append({'turn': s['parts'][2]['steps'][1]['turn']}))
    assert "never shows the child's answer" in problems(lambda s: s['parts'][0]['steps'][0]['do'][0].update(show='big'))
    assert 'slip", "show": "ask"' in problems(lambda s: s['parts'][0]['steps'][0]['do'][0].update(show='pin'))
    assert 'picture' in problems(lambda s: s['parts'][0]['steps'][4]['say'][0]['do'].clear())
    assert 'sentence(s)' in problems(lambda s: s['parts'][0]['steps'].__setitem__(4, {'wait': 300}))
    assert 'only part 1' in problems(lambda s: s['parts'][2].update(intro=True))
    # Lessons written before the introduction (the other shipped examples, the library) still pass the checker.
    assert all(checks.validate(checks.normalise(source))[0] == [] for name, source in SHIPPED.items() if name != 'area-inside')


def test_a_script_without_an_introduction_is_sent_back_for_one():
    without = script()
    intro = without['parts'].pop(0)
    without['parts'][0]['steps'] = intro['steps'][:2] + without['parts'][0]['steps']
    without['parts'][0]['steps'][0] = {'do': [{'op': 'slip', 'show': 'big'}]}
    without['parts'][0]['steps'].insert(3, intro['steps'][4])
    assert checks.validate(checks.normalise(without))[0] == []   # a fine lesson otherwise
    result, adapter = make(adapter=FakeAdapter(scripts=[without, script()]))
    assert result.ok and adapter.calls == ['key', 'write', 'repair:checks', 'review'] and 'must be the introduction' in adapter.told[0][0]
    assert result.lesson['parts'][0]['intro'] is True


def test_a_lesson_keeps_to_one_problem_one_picture_and_one_plan():
    # The shipped example does: it says what we are finding, has a three step plan lit in order, teaches every step on
    # the grid from the introduction, and the answer (15) first comes up in the last part.
    def problems(change=None, answer='15'):
        source = script()
        source['source']['answer'] = answer
        if change: change(source)
        return ' | '.join(checks.structure_errors(checks.normalise(source)))

    assert problems() == ''
    parts = lambda s: s['parts']
    assert 'add "find"' in problems(lambda s: s['source'].pop('find'))
    assert 'end it with "?"' in problems(lambda s: s['source'].update(find='How much space is inside'))
    assert 'keep it to 44' in problems(lambda s: s['source'].update(find='How many little squares fit inside this big rectangle here?'))
    assert 'add "steps"' in problems(lambda s: s.pop('steps'))
    assert 'add "steps"' in problems(lambda s: s.update(steps=['Count them all']))
    assert 'keep each step to 24' in problems(lambda s: s['steps'].__setitem__(0, 'Fill the very first row with squares'))
    # A new picture for the kid's turn, or a Watch part that starts over on a new piece.
    def new_piece_for_turn(s):
        parts(s)[4]['steps'].insert(0, {'do': [{'op': 'put', 'id': 'g2', 'piece': 'grid', 'at': 'right', 'rows': 3, 'cols': 5}]})
        parts(s)[4]['steps'][2]['turn']['on'] = 'g2'
    assert 'only goes up in this part' in problems(new_piece_for_turn)
    def watch_starts_over(s):
        parts(s)[3]['steps'][0]['say'][1]['do'] = [{'op': 'now', 'step': 1}, {'op': 'putaway', 'id': 'g'}, {'op': 'put', 'id': 'g2', 'piece': 'grid', 'at': 'right', 'rows': 2, 'cols': 4}, {'op': 'shade', 'id': 'g2', 'rows': 1}]
    assert 'must teach on the main piece' in problems(watch_starts_over)
    def many_pieces(s):
        parts(s)[3]['steps'].insert(0, {'do': [{'op': 'put', 'id': 'n1', 'piece': 'numberline', 'at': 'full', 'from': 0, 'to': 10}, {'op': 'putaway', 'id': 'n1'}, {'op': 'put', 'id': 'n2', 'piece': 'numberline', 'at': 'full', 'from': 0, 'to': 10}, {'op': 'putaway', 'id': 'n2'}]})
    assert 'puts up 4 pieces' in problems(many_pieces)
    # The Watch part stops short of the answer: not said, not on the board, not found by an earlier turn.
    assert 'says the answer (15)' in problems(lambda s: parts(s)[3]['steps'][0]['say'].append('All fifteen squares are inside.'))
    assert 'shows the answer (15)' in problems(lambda s: parts(s)[3]['steps'].append({'do': [{'op': 'caption', 'id': 'g', 'text': '15 squares'}]}))
    def turn_finds_it(s):
        parts(s)[4]['steps'][1]['turn'] = {'type': 'number', 'ask': 'How many?', 'right': 15, 'proof': '3 × 5 = 15', 'tiles': [8, 15], 'into': {'id': 'w', 'slot': 'a'}}
    assert 'finds the answer (15)' in problems(turn_finds_it)
    assert 'finds the answer (15)' in problems(lambda s: parts(s)[4]['steps'][1]['turn'].update(right=None, count=15) or parts(s)[4]['steps'][1]['turn'].pop('right'))   # a counter that reads "of 15"
    assert problems(lambda s: s['source'].update(right=True)) == ''   # a child who got it right: their answer may be said
    assert problems(answer='4') == ''   # a small answer can be any number on the way, so it is not looked for
    # Marks are few.
    def lit_up(s):
        parts(s)[3]['steps'].append({'do': [{'op': 'mark', 'id': 'w', 'part': f'l0', 'style': 'glow'}]})
        parts(s)[3]['steps'][0]['say'][2] = {'t': 'That row is five squares long.', 'do': [{'op': 'mark', 'id': 'w', 'part': 'l0', 'style': style} for style in ('glow', 'sun', 'ring')]}
    assert 'lights up 4 things' in problems(lit_up) and 'more than two things in one sentence' in problems(lit_up)
    # The plan is lit in order, every step, the last one in the last part.
    assert 'never lit' in problems(lambda s: [step.get('say', [{}])[0].get('do', []).clear() if isinstance(step.get('say'), list) and isinstance(step['say'][0], dict) else None for p in parts(s)[3:] for step in p['steps']])
    assert 'in order' in problems(lambda s: parts(s)[4]['steps'][0]['say'][0]['do'][0].update(step=1) or parts(s)[3]['steps'][0]['say'][1]['do'][0].update(step=2))
    assert 'in the last part' in problems(lambda s: parts(s)[6]['steps'][0]['say'][0]['do'].clear() or parts(s)[4]['steps'][0]['say'][0]['do'][0].update(step=3) or parts(s)[4]['steps'][0]['say'].insert(0, {'t': 'Step two.', 'do': [{'op': 'now', 'step': 2}]}))


def test_the_checker_knows_the_plan_action():
    lesson = script()
    lesson['parts'][3]['steps'][0]['say'][1]['do'][0]['step'] = 4
    assert any('a number from 1 to 3' in error for error in checks.validate(checks.normalise(lesson))[0])
    lesson.pop('steps')
    assert any('has no "steps"' in error for error in checks.validate(checks.normalise(lesson))[0])


def test_a_script_that_jumps_between_problems_is_sent_back():
    jumpy = script()
    jumpy['parts'][4]['steps'].insert(0, {'do': [{'op': 'putaway', 'id': 'g'}, {'op': 'put', 'id': 'g2', 'piece': 'grid', 'at': 'right', 'rows': 2, 'cols': 4}]})
    jumpy['parts'][4]['steps'][2]['turn'].update(on='g2', count=4)
    assert checks.validate(checks.normalise(jumpy))[0] == []   # fine as far as the old checks go
    result, adapter = make(adapter=FakeAdapter(scripts=[jumpy, script()]))
    assert result.ok and adapter.calls == ['key', 'write', 'repair:checks', 'review'] and any('only goes up in this part' in problem for problem in adapter.told[0])


def test_the_writer_and_the_player_know_the_plan():
    told = (Path(writer.__file__).parent / 'engine' / 'prompts' / 'writer.md').read_text()
    assert 'The main piece' in told and '"find"' in told and '"steps"' in told and '{"op": "now", "step": 1}' in told
    assert 'now' in catalog.BOARD['ops'] and 'Watch' in [r['name'] for r in catalog.RECIPE]
    engine = Path(writer.__file__).parent / 'engine' / 'player'
    js, frame, css = (engine / 'player.js').read_text(), (engine / 'frame.template.html').read_text(), (engine / 'app.css').read_text()
    assert "a.op === 'now'" in js and 'function drawPlan' in js and 'function clearLit' in js and 'PART_BEAT' in js
    assert 'id="plan"' in frame and 'id="findtext"' in frame and 'id="plansteps"' in frame and '.plan .steps li.now' in css
    assert checks.pause_after('Two months cost a lot.') == .8 and checks.pause_after('Yes!') == .62
    assert voice.ELEVEN_SETTINGS['speed'] == 0.92


def test_the_writer_and_the_player_know_the_introduction():
    told = (Path(writer.__file__).parent / 'engine' / 'prompts' / 'writer.md').read_text()
    assert 'The introduction (part 1)' in told and '"intro": true' in told and '"show": "ask"' in told
    assert catalog.RECIPE[0]['intro'] is True and catalog.RECIPE[1]['name'] == 'Your page' and 'introduction, skippable' in catalog.kit_md(['shape'])
    player = (ENGINE / 'player' / 'player.js').read_text() + (ENGINE / 'player' / 'frame.template.html').read_text()
    assert 'id="skipintro"' in player and "a.show === 'ask'" in player and 'function skipIntro' in player


def test_checker_stops_a_false_fact_an_unkind_word_and_a_piece_that_is_not_there():
    def errors(change):
        source = script()
        change(source)
        return ' | '.join(checks.validate(checks.normalise(source))[0])

    assert 'false' in errors(lambda s: s['facts'].append('3 × 5 = 16'))
    assert 'wrong' in errors(lambda s: s['parts'][0]['steps'].append({'say': 'That was wrong.'}))
    assert 'no piece called' in errors(lambda s: s['parts'][0]['steps'].insert(0, {'do': [{'op': 'put', 'piece': 'hologram', 'id': 'h'}]}))
    assert 'parts' in errors(lambda s: s.update(parts=s['parts'][:1]))
    assert checks.check_fact('8 ÷ 5 + 1 1/4 = 2 17/20') is True and checks.check_fact('47 - 19 = 32') is False
    # A fraction is one number, so dividing by one half doubles.
    assert checks.check_fact('4 ÷ 1/2 = 8') is True and checks.check_fact('3/4 ÷ 4/5 = 15/16') is True and checks.check_fact('4 ÷ 1/2 = 2') is False


def test_intake_teaches_only_a_miss_that_code_confirmed():
    found = page(item('4', 'Area of a 5 by 3 rectangle =', '16', 'not right'), item('5', '47 - 19 =', '32', 'not right', skill='2.NBT.B.5-2'),
                 item('6', 'Area of a 2 by 4 rectangle =', '8', 'right'), item('7', 'Area of a 6 by 2 rectangle =', '', ''))
    found['items'][0].update(answer='15', check='5 × 3 = 15')
    found['items'][1].update(answer='28', check='47 - 19 = 28', hold=True)   # held: it may not be taught from
    picked = intake.brief(findings.engine_findings(found))
    target = picked['target']
    assert target['item']['n'] == '4' and target['item']['answer'] == '15' and target['item']['key'] == 'worked again by code'
    assert target['slip']['confirmed_by_code'] and 'grid' in target['pieces']['suggested']
    assert [entry['n'] for entry in target['got_right']] == ['6'] and [entry['n'] for entry in target['not_attempted']] == ['7']
    assert any('held back' in note for note in picked['notes'])
    assert picked['kit_md'].count('## ') >= 3
    # An answer key whose arithmetic does not hold throws its problem out, and with it the lesson.
    broken = page(item('4', 'Area of a 5 by 3 rectangle =', '16', 'not right'))
    broken['items'][0].update(answer='16', check='5 × 3 = 16')
    assert intake.brief(findings.engine_findings(broken))['target'] is None
    # So does a key that agrees with the child after all.
    agrees = page(item('4', 'Area of a 5 by 3 rectangle =', '15', 'not right'))
    agrees['items'][0].update(answer='15', check='5 × 3 = 15')
    assert intake.brief(findings.engine_findings(agrees))['target'] is None


def test_kit_bundle_for_one_lesson_is_small_and_frozen():
    lesson = checked()
    used = frame.pieces_used(lesson)
    assert used and all((ENGINE / 'kit' / 'pieces' / f'{name}.js').exists() for name in used)
    bundle = frame.kit_bundle(lesson)
    assert len(bundle) < 120_000 < len(assemble.bundle())
    assert 'Object.freeze' in bundle
    with pytest.raises(KeyError):
        assemble.bundle(['no-such-piece'])
    ready = [name for name, piece in catalog.PIECES.items() if piece['status'] == 'ready']
    assert len(ready) >= 330 and {'grid', 'column', 'write'} <= set(ready)


@pytest.mark.skipif(not shutil.which('node'), reason='Node.js is needed to load the kit')
def test_every_piece_works_with_only_its_own_bundle(tmp_path):
    """A lesson's page carries only the pieces it uses. Each piece must bring everything it needs with it."""
    ready = [name for name, piece in catalog.PIECES.items() if piece['status'] == 'ready']
    for name in ready:
        (tmp_path / f'{name}.js').write_text(assemble.bundle([name]), encoding='utf-8')
    out = subprocess.run(['node', str(ENGINE / 'kit' / 'alone.js'), str(tmp_path)], capture_output=True, text=True, timeout=300)
    assert out.returncode == 0, out.stderr[-400:]
    result = json.loads(out.stdout)
    assert result['tried'] == len(ready) and result['failed'] == {}
    # The picture set is used by the helpers themselves, so every bundle holds it. A piece that uses another piece's names brings that piece.
    assert 'pictures' in assemble.leans_on('picturerow') and 'const ICONS' in assemble.bundle(['grid'])


@pytest.mark.skipif(not shutil.which('node'), reason='Node.js is needed to load the kit')
def test_kit_answer_tests_pass():
    """The kit's own tests: every piece's arithmetic and the answer cases pieces arrived with. They run on the whole kit as one script."""
    data, problems = assemble.assemble(strict=False)
    assert problems == [] and len(data['specs']) >= 330
    for name, summary in (('test_math.js', 'math tests'), ('cases.js', 'answer cases')):
        out = subprocess.run(['node', str(ENGINE / 'kit' / name)], capture_output=True, text=True, timeout=300, cwd=str(ENGINE))
        last = (out.stdout.strip().splitlines() or [''])[-1]
        assert out.returncode == 0 and last.startswith(summary) and last.endswith(' 0 failed'), (name, last, out.stderr[-300:])


@pytest.mark.skipif(not shutil.which('node'), reason='Node.js is needed to load the kit')
def test_generated_kit_description_matches_the_pieces(tmp_path):
    """kit/specs.json is generated from kit/pieces and committed, because the app reads it at start. It must not go stale."""
    built = tmp_path / 'pieces.js'
    built.write_text(assemble.bundle(), encoding='utf-8')
    out = subprocess.run(['node', str(ENGINE / 'kit' / 'dump.js'), str(built)], capture_output=True, text=True, timeout=120)
    assert out.returncode == 0, out.stderr[-400:]
    fresh, stored = json.loads(out.stdout), json.loads((ENGINE / 'kit' / 'specs.json').read_text(encoding='utf-8'))
    fresh.pop('styles', None)
    assert fresh == stored, 'run `python -m backend.lessons kit` and commit backend/lessons/engine/kit/specs.json'


# ------------------------------------------------------------------ the page a child gets

def test_lesson_page_is_self_contained_and_locked_down():
    lesson = checked()
    html, nonce = frame.build_document(lesson, frame.kit_bundle(lesson), {'c01': b'ID3-not-real-sound'}, token='tok_' + 'a' * 20, next_label='Keep going')
    headers = frame.frame_headers(nonce)
    policy = headers['Content-Security-Policy']
    for rule in ("default-src 'none'", f"script-src 'nonce-{nonce}'", "connect-src 'none'", "img-src data: blob:", 'sandbox allow-scripts', "frame-ancestors 'self'", "form-action 'none'"):
        assert rule in policy
    assert 'allow-same-origin' not in policy and headers['Cache-Control'] == 'no-store' and headers['X-Content-Type-Options'] == 'nosniff'
    # Nothing is fetched: no outside script, style, font, image or sound.
    assert '<script src' not in html and '<link' not in html and 'fonts.googleapis' not in html and 'url(http' not in html
    assert html.count('<script nonce="' + nonce + '"') == html.count('<script') >= 3
    assert 'data:audio/mpeg;base64,' in html and 'data:font/woff2;base64,' in html and 'tok_' + 'a' * 20 in html
    assert '/*FRAME*/' not in html and '__NONCE__' not in html and '__CSP__' not in html
    # A lesson cannot break out of its own script block.
    sneaky = copy.deepcopy(lesson)
    sneaky['title'] = '</script><script>alert(1)</script>'
    sneaky['end'] = '<!-- <script>'
    page_html, _ = frame.build_document(sneaky, frame.kit_bundle(sneaky))
    assert '</script><script>alert(1)' not in page_html and '<!-- <script>' not in page_html
    with pytest.raises(ValueError):
        frame.build_document(lesson, frame.kit_bundle(lesson), token='bad token"')


def node_robot_or_skip(*args, **kwargs):
    try:
        return lesson_robot.play(*args, **kwargs)
    except RobotUnavailable as error:
        pytest.skip(f'robot player not available here: {error}')


def test_robot_plays_a_shipped_lesson_every_way_and_stops_a_broken_page(tmp_path):
    lesson = checked()
    html, nonce = frame.build_document(lesson, frame.kit_bundle(lesson), next_label='Keep going')
    report = node_robot_or_skip(html, nonce, shots_dir=tmp_path)
    assert report['passed'], lesson_robot.failures(report)
    # Right answers, a slip first, missing until the lesson shows the answer, and right answers again on a small upright phone.
    assert [run['mode'] for run in report['runs']] == ['right', 'slip', 'help', 'phone'] and all(run['turns'] >= 2 for run in report['runs'])
    assert all(run['smallestText'] >= 9 for run in report['runs'])   # the smallest words on any piece, in real pixels
    assert len(list(tmp_path.glob('turn*.png'))) >= 2 and len(list(tmp_path.glob('phone-turn*.png'))) >= 2 and (tmp_path / 'end.png').exists()
    # A page whose lesson never loads is stopped, with a reason the writer can read.
    broken = node_robot_or_skip(html.replace('window.__SK_LESSON', 'window.__SK_NOTHING', 1), nonce)
    assert not broken['passed'] and lesson_robot.failures(broken)


def area_turn(**turn):
    """The area lesson with its tap turn changed. The first row of five squares is filled before the turn, the other ten are not."""
    source = script()
    step = next(step for part in source['parts'] for step in part['steps'] if step.get('turn', {}).get('type') == 'tap')
    step['turn'] = {key: value for key, value in step['turn'].items() if key != 'right'} | turn
    return source


def tapped(source, *modes):
    lesson = checked(source)
    return node_robot_or_skip(*frame.build_document(lesson, frame.kit_bundle(lesson), next_label='Keep going'), modes=modes)


def test_a_child_who_taps_the_right_squares_is_right_whatever_was_filled_before():
    # Asked for the rest only, and the first row is filled already: "Shade the last rows" with nothing to undo first.
    report = tapped(area_turn(right=list(range(5, 15))), 'right', 'slip', 'help')
    assert report['passed'], lesson_robot.failures(report)
    # A number of taps counts new taps only.
    report = tapped(area_turn(count=10), 'right', 'help')
    assert report['passed'], lesson_robot.failures(report)


@pytest.mark.parametrize('turn, said', [
    ({'right': [0, 1]}, 'it can only be done by tapping things off, which no child would guess'),
    ({'right': [0, 1, 2, 3, 4]}, 'its answer is already picked before the child'),
    ({'right': [5, 99]}, 'there is nothing on the board to tap for part of its answer (99)'),
])
def test_the_robot_stops_a_lesson_a_child_cannot_finish_by_tapping(turn, said):
    report = tapped(area_turn(**turn), 'right')
    assert not report['passed'] and 'a child cannot finish it' in ' '.join(lesson_robot.failures(report)) and said in ' '.join(lesson_robot.failures(report))


def test_every_piece_takes_a_childs_taps_with_something_picked_before(tmp_path):
    # The real player and every kit piece: new taps, the whole board, untap and tap again, counts, and Show me.
    lesson = checked()
    html, _ = frame.build_document(lesson, assemble.bundle())
    # The pieces that can start with something picked, and a few of each other kind. SIDEKICK_LESSONS_VERIFY_ALL=1 plays all of them.
    few = ['bars', 'pie', 'grid', 'blocks', 'counters', 'pictures', 'checklist', 'fractionwall', 'meter', 'pricetags', 'soundboxes', 'text', 'coins', 'numberline', 'roundhill', 'share']
    every = __import__('os').environ.get('SIDEKICK_LESSONS_VERIFY_ALL')
    out = in_browser('lesson_taps.mjs', open_page(html, tmp_path / 'kit.html'), *([] if every else few), timeout=600)
    assert out['off'] == [] and out['errors'] == [] and out['tried']['groups'] >= 16


def test_a_card_over_the_board_goes_away_with_the_next_tap_and_a_double_tap_is_one_hint(tmp_path):
    html, _ = frame.build_document(checked(), assemble.bundle())
    assert in_browser('lesson_panels.mjs', open_page(html, tmp_path / 'panels.html')) == []


def test_every_press_of_hint_does_something_and_a_turn_can_start_over(tmp_path):
    # The real player, pressed the way a stuck child presses it. SIDEKICK_LESSONS_VERIFY_ALL=1 plays every shipped lesson.
    few = ['area-inside', 'clock-fives', 'main-idea', 'verb-match']
    every = __import__('os').environ.get('SIDEKICK_LESSONS_VERIFY_ALL')
    pages = []
    for name in sorted(SHIPPED) if every else few:
        lesson = checked(SHIPPED[name])
        html, _ = frame.build_document(lesson, frame.kit_bundle(lesson), next_label='Keep going')
        pages.append(str(open_page(html, tmp_path / f'{name}.html')))
    assert in_browser('lesson_hints.mjs', *pages, timeout=900) == []


def ribbon(bars=None):
    """A ribbon word problem drawn as a bar, like a real one where "Small 2 3/4" came out as "mall 2 3/" on a narrow piece."""
    bars = bars or [{'label': 'Ribbon', 'segs': [{'w': 2.75, 't': 'Small 2 3/4', 'color': 'orange'}, {'w': 4.375, 't': 'Large 4 3/8', 'color': 'sun'}, {'w': 5.375, 't': '?'}], 'total': '12 1/2'}]
    return {'id': 'ribbon', 'order': 99, 'tag': 'MATH', 'title': 'Number 10, together', 'sub': 'About 2 minutes.', 'kid': {'name': 'Leo'},
            'skill': {'id': '5.NF.A.2', 'name': 'Subtract mixed numbers', 'slip': 'Takes away only one piece'},
            'source': {'label': 'Number 10 from your page', 'title': 'Fractions', 'problem': '10. A ribbon is 12 1/2 feet long. A small piece is 2 3/4 feet and a large piece is 4 3/8 feet. How much is left?', 'kid_answer': '5 1/8', 'answer': '5 3/8'},
            'facts': ['2 3/4 + 4 3/8 = 7 1/8', '12 1/2 - 7 1/8 = 5 3/8'], 'trick': 'Take away every piece.', 'end': '5 3/8 feet is left.', 'next': 'Play the game',
            'parts': [
                {'name': 'Your page', 'kid': False, 'steps': [{'say': [{'t': "Let's look at number ten.", 'do': [{'op': 'slip', 'show': 'pin'}, {'op': 'put', 'id': 't', 'piece': 'tape', 'at': 'full', 'bars': bars}]}]}]},
                {'name': 'You try', 'kid': True, 'steps': [{'say': 'Two pieces get cut off. How much do they make together?'}, {'turn': {'type': 'choose', 'ask': '2 3/4 + 4 3/8 = ?', 'options': [{'id': 'a', 't': '7 1/8'}, {'id': 'b', 't': '6 1/8'}], 'right': 'a', 'hint': 'Change 3/4 into eighths first.'}}]},
                {'name': 'Finish it', 'kid': True, 'steps': [{'say': 'Now take that away from the whole ribbon.'}, {'turn': {'type': 'choose', 'ask': '12 1/2 - 7 1/8 = ?', 'options': [{'id': 'a', 't': '5 3/8'}, {'id': 'b', 't': '5 1/8'}], 'right': 'a', 'must': True, 'hint': 'One half is four eighths.', 'not_yet': 'Not yet. One half is four eighths.', 'then': [{'op': 'seg', 'id': 't', 'bar': 0, 'i': 2, 't': '5 3/8', 'color': 'lime'}]}}]}]}


def test_robot_fits_long_labels_and_stops_words_that_are_cut_off():
    # "Small 2 3/4" is wider than its piece of the bar. The player puts it on two lines, so the lesson passes,
    # on a laptop and on a phone.
    lesson = checked(ribbon())
    report = node_robot_or_skip(*frame.build_document(lesson, frame.kit_bundle(lesson), next_label='Keep going'))
    assert report['passed'], lesson_robot.failures(report)
    # A label with no room anywhere (too long for its sliver of the bar, with the bracket over it and the next bar's
    # total under it) is not let through: the robot names the piece and the words, so the writer can change them.
    crowded = ribbon([{'label': 'Ribbon', 'segs': [{'w': 6.05, 't': ''}, {'w': 0.4, 't': 'Leftovers'}, {'w': 6.05, 't': '?'}], 'total': '12 1/2'},
                      {'label': '', 'segs': [{'w': 12.5, 't': ''}], 'total': '12 1/2'}])
    lesson = checked(crowded)
    report = node_robot_or_skip(*frame.build_document(lesson, frame.kit_bundle(lesson), next_label='Keep going'))
    said = ' '.join(lesson_robot.failures(report))
    assert not report['passed'] and 't (tape): the words "Leftovers" do not fit in their box' in said and 'use fewer words there' in said


@pytest.mark.skipif(not __import__('os').environ.get('SIDEKICK_LESSONS_VERIFY_ALL'), reason='set SIDEKICK_LESSONS_VERIFY_ALL=1 to play every shipped lesson')
@pytest.mark.parametrize('name', sorted(SHIPPED))
def test_robot_plays_every_shipped_lesson(name):
    lesson = checked(SHIPPED[name])
    html, nonce = frame.build_document(lesson, frame.kit_bundle(lesson), next_label='Keep going')
    report = node_robot_or_skip(html, nonce)
    assert report['passed'], lesson_robot.failures(report)


# ------------------------------------------------------------------ the voice

def test_listen_back_counts_numbers_however_they_are_written():
    same = [('Forty-seven take away nineteen is twenty-eight.', '47 take away 19 is 28'), ('One hundred and six is more than ninety.', '106 is more than 90.'),
            ('That makes two thousand.', 'That makes 2,000.'), ('Put one ten with the ones.', 'Put 1 10 with the ones.'), ('Nice.', 'Nice!')]
    for said, heard in same:
        assert voice.heard_right(said, heard) == 1.0, said
    # Decimals: words, digits and a trailing zero are one number. This once cost a decimals lesson its voice:
    # the script said "Three point six zero" and the listener wrote "3.60".
    for said, heard in [('Three point six zero', '3.60'), ('Three point six', '3.6.'), ('Is three point six zero bigger?', 'Is 3.60 bigger?'), ('Point five is a half.', '0.5 is a half.'),
                        ('Zero point two five', '.25'), ('It costs one dollar and twenty-five cents.', 'It costs $1.25.'),
                        ('Eight months cost five hundred dollars.', 'Eight months cost $500.'), ('One dollar and fifty cents', '$1.50')]:
        assert voice.heard_right(said, heard) >= .7, (said, heard, voice._tokens(said), voice._tokens(heard))
    assert voice.heard_right('Three point six', 'Three point five') == 0.0 and voice.heard_right('Three point six.', '36') == 0.0
    # A number never runs on across a full stop. This once cost a percent lesson its voice: "stands for forty. One quarter" read as 41.
    assert voice.heard_right('Now this whole bar stands for forty. One quarter of the bar shows ten.', 'Now this whole bar stands for 40. One quarter of the bar shows 10.') == 1.0
    assert voice._tokens('Twenty, five and thirty-one. Six') == ['20', '5', 'and', '31', '6']
    # A number that came out as another number is never close enough, however alike the rest is.
    assert voice.heard_right('Five times three is fifteen.', 'Five times three is fifty.') == 0.0
    assert voice.heard_right('The area is fifteen squares.', 'The area is squares.') == 0.0
    assert voice.heard_right('It costs five hundred dollars.', 'It costs $50.') == 0.0


def test_voice_records_every_clip_times_it_and_rerecords_only_what_was_off():
    lesson, speaker = checked(), ToneVoice()
    audio = run(voice.voice_lesson(lesson, speaker))
    assert set(audio) == set(lesson['clips']) and lesson['voiced'] is True
    assert all(data[:3] in (b'ID3', b'\xff\xfb', b'\xff\xf3', b'\xff\xe3') or data[0] == 0xFF for data in audio.values())
    clip = lesson['clips']['c01']
    assert clip['d'] > clip['s'][-1]['b'] > clip['s'][0]['a'] >= 0 and set(clip['e']) <= set('0123456789')
    assert sum(len(data) for data in audio.values()) < 900_000
    # Each different line is recorded once, however often it is used.
    assert len(speaker.spoken) == len({(c['who'], s['t']) for c in lesson['clips'].values() for s in c['s']})
    before = len(speaker.spoken)
    again = run(voice.voice_lesson(lesson, speaker, only={'c02'}))
    assert set(again) == {'c02'} and len(speaker.spoken) - before == len(lesson['clips']['c02']['s'])
    # Listening back: a clip heard as other words is named; a voice that cannot listen names none.
    assert run(voice.listen_back(lesson, audio, speaker)) == []
    deaf = ToneVoice(hears=lambda n: 'something else entirely was said here')
    off = run(voice.listen_back(lesson, {'c01': audio['c01']}, deaf))
    assert [entry[0] for entry in off] == ['c01'] and off[0][1] < .7
    silent = checked()
    assert run(voice.voice_lesson(silent, voice.SilentVoice())) == {} and silent['voiced'] is False and silent['clips']['c01']['d'] > 0


def test_a_line_that_comes_back_silent_is_read_again_and_only_a_line_that_stays_silent_stops_the_lesson():
    import numpy as np

    class SometimesSilent(ToneVoice):
        """Sends back silence for the first `quiet` readings of one line."""
        def __init__(self, quiet):
            super().__init__()
            self.quiet, self.line = quiet, None
        async def speak(self, text, who):
            sound = await super().speak(text, who)
            self.line = self.line or (who, text)
            if (who, text) == self.line and self.quiet > 0:
                self.quiet -= 1
                return np.zeros_like(sound)
            return sound

    # Silent twice, then fine: the lesson is recorded whole, and only that line was read again.
    lesson, speaker = checked(), SometimesSilent(2)
    audio = run(voice.voice_lesson(lesson, speaker))
    lines = {(c['who'], s['t']) for c in lesson['clips'].values() for s in c['s']}
    assert set(audio) == set(lesson['clips']) and lesson['voiced'] is True and len(speaker.spoken) == len(lines) + 2
    # Silent every time: the lesson stops, and says why without quoting the line.
    stuck = SometimesSilent(99)
    with pytest.raises(voice.VoiceError) as stopped:
        run(voice.voice_lesson(checked(), stuck))
    assert stopped.value.code == 'voice_unavailable' and stopped.value.detail == '1 spoken line(s) came back silent'
    assert stuck.spoken.count(stuck.line) == voice.SILENT_LINE_TRIES


def test_openai_voice_sends_no_name_and_reads_pcm(monkeypatch):
    import httpx
    import numpy as np
    monkeypatch.setenv('VISION_API_KEY', 'test-key')
    monkeypatch.setenv('VISION_MODEL', 'test-model')
    monkeypatch.setenv('SIDEKICK_LESSON_VOICE', 'openai')
    seen = []

    def handler(request):
        seen.append(request)
        if request.url.path.endswith('/audio/speech'):
            return httpx.Response(200, content=(np.sin(np.arange(24000) / 20) * 9000).astype('<i2').tobytes())
        return httpx.Response(200, json={'text': 'Area is the inside.'})

    speaker = voice.OpenAIVoice(transport=httpx.MockTransport(handler))
    samples = run(speaker.speak('Area is the inside.', 'l'))
    assert len(samples) == 24000 and abs(float(samples.max())) < 1
    body = json.loads(seen[0].content)
    assert body == {'model': 'gpt-4o-mini-tts', 'voice': 'cedar', 'input': 'Area is the inside.', 'response_format': 'pcm', 'instructions': voice.STYLE['l']}
    assert seen[0].headers['authorization'] == 'Bearer test-key'
    assert run(speaker.hear(b'mp3')) == 'Area is the inside.' and b'gpt-transcribe' in seen[1].content
    # Busy or down, however often it is asked: the voice gives up with a reason that is safe to log.
    failing = voice.OpenAIVoice(transport=httpx.MockTransport(lambda request: httpx.Response(500, json={'error': {'type': 'server_error', 'message': 'Hello. was in the prompt'}})), backoff=0)
    with pytest.raises(voice.VoiceError) as stopped:
        run(failing.speak('Hello.', 'o'))
    assert stopped.value.code == 'voice_unavailable' and stopped.value.detail == 'speech http 500 server_error' and 'Hello' not in stopped.value.detail


def test_openai_voice_waits_when_busy_and_steps_down_to_a_plainer_voice_when_turned_down(monkeypatch):
    import httpx
    import numpy as np
    monkeypatch.setenv('VISION_API_KEY', 'test-key')
    monkeypatch.setenv('VISION_MODEL', 'test-model')
    sound = (np.sin(np.arange(24000) / 20) * 9000).astype('<i2').tobytes()
    asked, busy = [], [True]

    def handler(request):
        if request.url.path.endswith('/audio/transcriptions'):
            model = request.content.split(b'name="model"')[1].split(b'--')[0].strip().decode()
            asked.append(('hear', model))
            return httpx.Response(200, json={'text': 'ok'}) if model == 'whisper-1' else httpx.Response(404, json={'error': {'code': 'model_not_found'}})
        body = json.loads(request.content)
        asked.append((body['model'], body['voice'], 'instructions' in body))
        if busy[0]:
            busy[0] = False
            return httpx.Response(429, json={'error': {'type': 'rate_limit'}})
        if body['voice'] in ('marin', 'cedar'):
            return httpx.Response(400, json={'error': {'type': 'invalid_request_error', 'code': 'invalid_value', 'param': 'voice'}})
        return httpx.Response(200, content=sound)

    speaker = voice.OpenAIVoice(transport=httpx.MockTransport(handler), backoff=0)
    assert len(run(speaker.speak('One.', 'o'))) == 24000
    # Busy once, asked again; the chosen voice turned down, a plainer one taken; and that one kept for the next line.
    assert asked == [('gpt-4o-mini-tts', 'marin', True), ('gpt-4o-mini-tts', 'marin', True), ('gpt-4o-mini-tts', 'nova', True)]
    run(speaker.speak('Two.', 'o'))
    run(speaker.speak('Three.', 'l'))
    assert speaker.name == 'openai:gpt-4o-mini-tts/nova+gpt-4o-mini-tts/echo'
    assert asked[3:] == [('gpt-4o-mini-tts', 'nova', True), ('gpt-4o-mini-tts', 'cedar', True), ('gpt-4o-mini-tts', 'echo', True)]
    # The listener steps down the same way, and remembers.
    assert run(speaker.hear(b'mp3')) == 'ok' and run(speaker.hear(b'mp3')) == 'ok'
    assert [entry for entry in asked if entry[0] == 'hear'] == [('hear', 'gpt-transcribe'), ('hear', 'gpt-4o-mini-transcribe'), ('hear', 'whisper-1'), ('hear', 'whisper-1')]
    # A refused key is not worked around.
    refused = voice.OpenAIVoice(transport=httpx.MockTransport(lambda request: httpx.Response(401, json={'error': {'code': 'invalid_api_key'}})), backoff=0)
    with pytest.raises(voice.VoiceError) as stopped:
        run(refused.speak('One.', 'o'))
    assert stopped.value.detail == 'speech http 401 invalid_api_key'


def test_model_steps_use_the_right_model_and_the_second_reader_falls_back_to_no_pictures(monkeypatch):
    from backend.gap import vision
    from backend.lessons.writer import ModelLessonAdapter
    monkeypatch.setenv('VISION_API_KEY', 'test-key')
    monkeypatch.setenv('VISION_MODEL', 'reader-model')
    monkeypatch.setenv('GAMES_MODEL', 'writer-model')
    monkeypatch.delenv('LESSONS_MODEL', raising=False)
    monkeypatch.delenv('LESSONS_REVIEW_MODEL', raising=False)
    calls = []

    async def fake(response_model, *, task, system, user, images=None, settings=None):
        calls.append((task, settings.model, len(images or [])))
        if task == 'lesson_review' and images:
            raise ExtractionError('provider_unavailable', 'this model takes no pictures', 502)
        if response_model is LessonKey:
            return LessonKey(items=[])
        return LessonReview(notes=[])

    monkeypatch.setattr(vision, 'structured_call', fake)
    adapter = ModelLessonAdapter()
    assert adapter.model == 'writer-model'
    run(adapter.key([{'id': 'p1', 'problem': '2 + 2 ='}]))
    assert run(adapter.review({'item': {}}, {'parts': []}, [b'png-one', b'png-two'])).passed()
    # The key comes from the writer's model. The second reader is the photo-reading model, tried with pictures and then without.
    assert calls == [('lesson_answer_key', 'writer-model', 0), ('lesson_review', 'reader-model', 2), ('lesson_review', 'reader-model', 0)]
    # Nothing in what the model steps are told may ask for a child's name.
    for name in ('writer', 'key', 'review'):
        assert '[name]' not in (ENGINE / 'prompts' / f'{name}.md').read_text(encoding='utf-8')


# ------------------------------------------------------------------ building one lesson

def test_build_checks_the_key_writes_plays_reviews_and_voices():
    speaker = ToneVoice()
    result, adapter = make(speaker=speaker)
    assert result.ok and adapter.calls == ['key', 'write', 'review'] and result.model_calls == 3 and result.robot_runs == 1
    # Only the problem marked incorrect went for an answer key, and nothing about the child went with it.
    assert [problem['id'] for problem in adapter.sent[0]] == ['p4'] and 'Alex' not in json.dumps(adapter.sent)
    brief = adapter.sent[1]['brief']
    assert brief['kid'] == {'grade': '3'} and brief['item']['answer'] == '15' and brief['slip']['confirmed_by_code']
    # Code owns the child's answer, the right answer and the lesson's id, whatever the writer returned.
    assert result.lesson['id'] == 'lesson1' and result.lesson['source']['kid_answer'] == '16' and result.lesson['source']['answer'] == '15'
    assert '5 × 3 = 15' in result.lesson['facts'] and 'kid' not in result.lesson and 'next' not in result.lesson
    assert set(result.audio) == set(result.lesson['clips']) and result.lesson['voiced'] and result.voice == 'tone'
    assert result.bundle and result.report['passed'] and result.review == {'notes': []}


def test_build_never_teaches_from_an_unsure_miss():
    # Nothing marked incorrect: no model call at all.
    result, adapter = make(page(item('5', 'Area of a 2 by 4 rectangle =', '8', 'right')))
    assert result.outcome == 'nothing_to_teach' and adapter.calls == []
    # The key agrees with the child after all, or its arithmetic does not hold, or it has none: the writer is never asked.
    for answer, check in (('16', '5 + 3 + 5 + 3 = 16'), ('15', '5 × 3 = 16'), ('15', ''), ('', '')):
        result, adapter = make(adapter=FakeAdapter(answer=answer, check=check))
        assert result.outcome == 'nothing_to_teach' and adapter.calls == ['key'], (answer, check)
    # "15 squares" is the right number with a word after it.
    result, adapter = make(page(item('4', 'Area of a 5 by 3 rectangle =', '15 squares', 'not right')))
    assert result.outcome == 'nothing_to_teach' and adapter.calls == ['key']
    # Rounding cannot be written as arithmetic. Code works it out from the problem itself, and the key has to agree.
    assert [intake.rounding_answer(text) for text in ('Round 347 to the nearest hundred.', '2. Round 3.46 to the nearest tenth', 'Round 650 to the nearest hundred =',
            'Round 347 to the nearest hundred, then add 5.', '347 + 100 =')] == ['300', '3.5', '700', None, None]
    rounding = page(item('2', 'Round 347 to the nearest hundred.', '400', 'not right', skill='3.NBT.A.1-1'))
    result, adapter = make(copy.deepcopy(rounding), adapter=FakeAdapter(answer='300', check='347 ≈ 300'))
    assert result.ok and result.brief['item']['answer'] == '300' and result.brief['item']['key'].startswith('worked again by code') and result.brief['slip']['confirmed_by_code']
    result, adapter = make(copy.deepcopy(rounding), adapter=FakeAdapter(answer='350', check=''))
    assert result.outcome == 'nothing_to_teach' and adapter.calls == ['key']
    # "16 squares" is compared, and shown, as the number.
    result, adapter = make(page(item('4', 'Area of a 5 by 3 rectangle =', '16 squares', 'not right')))
    assert result.ok and result.lesson['source']['kid_answer'] == '16'


def test_build_repairs_then_gives_up_and_keeps_the_reasons():
    bad = script(facts=AREA['facts'] + ['2 + 2 = 5'])
    result, adapter = make(adapter=FakeAdapter([bad, script()]))
    assert result.ok and adapter.calls == ['key', 'write', 'repair:checks', 'review'] and 'false' in adapter.told[0][0]
    # The robot's findings go back to the writer too.
    stopped = {'passed': False, 'runs': [], 'checks': [{'name': 'right_path_fits', 'ok': False, 'detail': 'part 2: the grid is cut off'}]}
    result, adapter = make(adapter=FakeAdapter([script(), script()]), robot=FakeRobot([stopped]))
    assert result.ok and adapter.calls == ['key', 'write', 'repair:robot', 'review'] and 'cut off' in adapter.told[0][0] and result.robot_runs == 2
    # A must-fix note from the second reader gets up to two rewrites.
    fix = must('part 3: the trick is only sometimes true')
    result, adapter = make(adapter=FakeAdapter([script(), script()], [fix]))
    assert result.ok and adapter.calls == ['key', 'write', 'review', 'repair:review', 'review']
    assert adapter.told[0] == ['must fix: part 3: the trick is only sometimes true']
    result, adapter = make(adapter=FakeAdapter([script()] * 3, [fix, fix]))
    assert result.ok and adapter.calls == ['key', 'write'] + ['review', 'repair:review'] * 2 + ['review']
    # Still there after those: the writer starts once more from a blank page, told what went off, and that lesson can go out.
    result, adapter = make(adapter=FakeAdapter([script()] * 4, [fix] * 3))
    assert result.ok and adapter.calls == ['key', 'write'] + ['review', 'repair:review'] * 2 + ['review', 'write', 'review']
    assert [entry['stage'] for entry in result.history] == ['review'] * 3 + ['fresh']
    assert adapter.sent[-1]['brief']['last_try_problems'] == ['must fix: part 3: the trick is only sometimes true'] and 'last_try_problems' not in adapter.sent[1]['brief']
    # Only when the fresh start goes the same way is the lesson dropped.
    result, adapter = make(adapter=FakeAdapter([script()] * 6, [fix] * 6))
    assert result.outcome == 'not_verified' and not result.ok and result.lesson is None
    assert [entry['stage'] for entry in result.history] == ['review'] * 3 + ['fresh'] + ['review'] * 3
    # A script that never passes the checks gets three repairs, a fresh start and three more, then stops.
    result, adapter = make(adapter=FakeAdapter([bad] * 8))
    assert result.outcome == 'not_verified' and adapter.calls == ['key', 'write'] + ['repair:checks'] * 3 + ['write'] + ['repair:checks'] * 3
    assert [entry['stage'] for entry in result.history] == ['checks'] * 4 + ['fresh'] + ['checks'] * 4
    # Something that is not a script at all is told so, not crashed on.
    result, adapter = make(adapter=FakeAdapter([{'hello': 1}, ['x'], script()]))
    assert result.ok and 'parts' in adapter.told[0][0]
    # With the second reader switched off, the checks and the robot still decide.
    result, adapter = make(review=False)
    assert result.ok and adapter.calls == ['key', 'write'] and result.review is None


def test_only_untrue_wrong_or_discouraging_stops_a_lesson():
    # Questions 1 (true), 2 (answer key) and 10 (discouraging) stop a lesson, and so does a number off the list.
    stops = LessonReview(notes=[ReviewNote(question=q, fix=f'q{q}') for q in (1, 2, 10, 0, 15)])
    assert stops.must_fix() == ['q1', 'q2', 'q10', 'q0', 'q15'] and stops.polish() == [] and not stops.passed()
    # 3 to 9, 11 (the introduction), 12 (every step can be followed) and 13 and 14 (clear, and for this child) are polish.
    tidy = LessonReview(notes=[ReviewNote(question=q, fix=f'q{q}') for q in (3, 4, 5, 6, 7, 8, 9, 11, 13)] + [ReviewNote(question=4, fix='  ')])
    assert tidy.must_fix() == [] and tidy.polish() == [f'q{q}' for q in (3, 4, 5, 6, 7, 8, 9, 11, 13)] + ['question 4: no reason given']
    assert LessonReview(notes=[ReviewNote(question=q, fix=f'q{q}') for q in (12, 14)]).polish() == ['q12', 'q14']
    assert LessonReview(notes=[]).passed() and LessonReview.model_validate_json('{"notes": [{"question": 9, "fix": "part 2: tiny"}]}').polish() == ['part 2: tiny']
    # The reviewer is told which questions are which, and code holds the same list.
    told = (Path(writer.__file__).parent / 'engine' / 'prompts' / 'review.md').read_text()
    assert 'Questions 1, 2 and 10' in told and writer.MUST_FIX == {1, 2, 10} and '11. ' in told and '12. ' in told and '14. ' in told and '15. ' not in told


def test_polish_gets_one_rewrite_and_never_costs_the_child_the_lesson():
    tidier = script(facts=AREA['facts'] + ['1 + 1 = 2'])   # the polished rewrite, told apart by one more true fact
    shipped = lambda result: '1 + 1 = 2' in result.lesson['facts']
    # Polish notes alone: one rewrite to tidy, and the tidied lesson goes out.
    result, adapter = make(adapter=FakeAdapter([script(), tidier], [polish('part 2: a shorter line')]))
    assert result.ok and shipped(result) and adapter.calls == ['key', 'write', 'review', 'repair:polish', 'review']
    assert adapter.told == [['polish: part 2: a shorter line']] and [entry['stage'] for entry in result.history] == ['polish']
    # Polish notes still left after that rewrite do not hold the lesson back.
    result, adapter = make(adapter=FakeAdapter([script(), tidier], [polish('part 2: shorter'), polish('part 3: bigger', question=9)]))
    assert result.ok and shipped(result) and result.review == {'notes': [{'question': 9, 'fix': 'part 3: bigger'}]}
    # The rewrite comes back worse in any way: the lesson from before it goes out, with no more repairs spent.
    bad = script(facts=AREA['facts'] + ['2 + 2 = 5'])
    result, adapter = make(adapter=FakeAdapter([script(), bad], [polish('part 2: shorter')]))
    assert result.ok and not shipped(result) and '2 + 2 = 5' not in result.lesson['facts'] and adapter.calls == ['key', 'write', 'review', 'repair:polish']
    assert [entry['stage'] for entry in result.history] == ['polish', 'checks'] and result.review['notes'][0]['fix'] == 'part 2: shorter'
    result, adapter = make(adapter=FakeAdapter([script(), tidier], [polish('part 2: shorter'), must('part 1: not always true')]))
    assert result.ok and not shipped(result) and [entry['stage'] for entry in result.history] == ['polish', 'review']
    stopped = {'passed': False, 'runs': [], 'checks': [{'name': 'right_path_fits', 'ok': False, 'detail': 'part 2: cut off'}]}
    result, adapter = make(adapter=FakeAdapter([script(), tidier], [polish('part 2: shorter')]), robot=FakeRobot([PASSING, stopped]))
    assert result.ok and not shipped(result) and result.robot_runs == 2 and [entry['stage'] for entry in result.history] == ['polish', 'robot']
    wanted = {'kit_request': {'kind': 'new piece', 'piece': 'geoboard', 'need': 'a band', 'why_nothing_fits': 'none'}}
    result, adapter = make(adapter=FakeAdapter([script(), wanted], [polish('part 2: shorter')]))
    assert result.ok and not shipped(result) and result.kit_request is None


def test_a_must_fix_comes_first_and_polish_after_it_does_not_stop_the_lesson():
    tidier = script(facts=AREA['facts'] + ['1 + 1 = 2'])
    # Must-fix and polish together: the rewrite is told only what must change.
    both = LessonReview(notes=[ReviewNote(question=2, fix='part 1: the key is off'), ReviewNote(question=8, fix='part 2: shorter')])
    result, adapter = make(adapter=FakeAdapter([script(), tidier], [both, polish('part 2: shorter')]))
    assert result.ok and '1 + 1 = 2' in result.lesson['facts'] and adapter.told == [['must fix: part 1: the key is off']]
    assert adapter.calls == ['key', 'write', 'review', 'repair:review', 'review'] and [entry['stage'] for entry in result.history] == ['review']
    # Discouraging words are a must-fix too: a lesson that keeps them, through every rewrite and a fresh start, is dropped.
    unkind = must('part 2: "you got it wrong" would sting', question=10)
    result, adapter = make(adapter=FakeAdapter([script()] * 6, [unkind] * 6))
    assert result.outcome == 'not_verified' and result.lesson is None


def test_build_follows_piece_lookups_and_keeps_a_kit_request():
    result, adapter = make(adapter=FakeAdapter([{'need_entries': ['numberline', 'no-such-piece']}, script()]))
    assert result.ok and adapter.calls == ['key', 'write', 'write', 'review']
    first, second = adapter.sent[1]['kit'], adapter.sent[2]['kit']
    assert len(second) > len(first)
    # Asking for a piece that does not exist is answered like any other non-script: the writer is told to send a script.
    result, adapter = make(adapter=FakeAdapter([{'need_entries': ['no-such-piece']}, script()]))
    assert result.ok and adapter.calls == ['key', 'write', 'repair:checks', 'review'] and 'parts' in adapter.told[0][0]
    wanted = {'kit_request': {'kind': 'new piece', 'piece': 'geoboard', 'need': 'stretch a band round pegs', 'why_nothing_fits': 'grid cannot stretch'}}
    result, adapter = make(adapter=FakeAdapter([wanted, wanted]))
    assert result.outcome == 'kit_request' and result.kit_request['piece'] == 'geoboard' and adapter.calls == ['key', 'write', 'write'] and result.robot_runs == 0
    # The book names tested pieces for this kind of problem, so the writer is asked once to teach it with those.
    told = adapter.sent[-1]['brief']['use_what_is_there']
    assert 'stretch a band round pegs' in told and all(name in told for name in ('grid', 'areabuilder') if name in method.pieces(method.settle({'subskill_id': SKILL})))
    result, adapter = make(adapter=FakeAdapter([wanted, script()]))
    assert result.ok and result.kit_request is None and adapter.calls == ['key', 'write', 'write', 'review'] and [entry['stage'] for entry in result.history] == ['kit_request']


def test_build_drops_a_lesson_whose_voice_says_other_words():
    heard = []

    def hears(n):
        heard.append(n)
        return 'completely different words came out of this clip'

    speaker = ToneVoice(hears=hears)
    result, _ = make(speaker=speaker)
    clips = len(checked()['clips'])
    assert result.outcome == 'voice_failed' and not result.ok and result.history[-1]['stage'] == 'voice'
    assert len(heard) == clips * 2   # every clip was listened to, recorded again, and listened to again

    class Broken(ToneVoice):
        async def speak(self, text, who):
            raise voice.VoiceError('voice_unavailable', 'speech http 400 invalid_value voice')

    with pytest.raises(voice.VoiceError) as stopped:
        make(speaker=Broken())
    # What was done before the voice gave out travels with the error, for the log.
    assert stopped.value.result.model_calls == 3 and stopped.value.result.history[-1] == {'stage': 'voice', 'problems': ['voice_unavailable: speech http 400 invalid_value voice']}


def test_smoke_pages_are_made_up_teachable_and_never_raise(capsys):
    # Every made-up page has exactly one answer to teach from, on a skill in the skill map, with pieces to suggest.
    rows = intake.skill_rows()
    for name, made_up in smoke.PAGES.items():
        asked = [entry for entry in made_up['items'] if entry['ask']]
        assert len(asked) == 1 and made_up['private'] == [] and all(entry['subskill_id'] in rows for entry in made_up['items']), name

    class Adapter(FakeAdapter):
        async def key(self, problems):
            self.calls.append('key')
            return LessonKey(items=[KeyItem(id=problem['id'], answer='15', check='5 × 3 = 15', slip='') for problem in problems])

    result = run(smoke.run(adapter=Adapter(), voice=voice.SilentVoice(), robot=FakeRobot(), page='area'))
    assert result['status'] == 'built' and result['page'] == 'area' and result['modelCalls'] == 3 and 'grid' in result['pieces']

    class Down(FakeAdapter):
        async def key(self, problems):
            raise ExtractionError('provider_unavailable', 'no', 503)

    assert run(smoke.run(adapter=Down(), voice=voice.SilentVoice(), robot=FakeRobot()))['code'] == 'provider_unavailable'


def test_smoke_at_start_logs_each_page_and_can_show_the_script(monkeypatch, capsys):
    import base64
    import zlib

    async def one(page='subtraction', keep=None, **_):
        if keep is not None and page == 'area':
            keep['lesson'] = checked()
        return {'page': page, 'status': 'built' if page == 'area' else 'failed', **({} if page == 'area' else {'code': 'not_verified'})}

    monkeypatch.setattr(smoke, 'run', one)
    monkeypatch.setattr(smoke, 'PAGES', {'area': smoke.PAGES['area'], 'rounding': smoke.PAGES['rounding']})
    summary = run(smoke.run_and_log('all:show'))
    assert summary['built'] == 1 and summary['of'] == 2 and summary['pages'] == {'area': 'built', 'rounding': 'not_verified'}
    assert service.health.__module__ and service._smoke['status'] == 'done'
    lines = capsys.readouterr().out.splitlines()
    assert sum(line.startswith('lesson smoke {') for line in lines) == 2 and lines[-1].startswith('lesson smoke-done {')
    parts = [line.split(' ', 4) for line in lines if line.startswith('lesson smoke-script area ')]
    packed = ''.join(part[4] for part in parts)
    assert json.loads(zlib.decompress(base64.b64decode(packed)))['title'] == AREA['title'] and parts[0][3] == f'1/{len(parts)}'
    service.set_smoke({'status': 'not_run'})


# ------------------------------------------------------------------ findings from a stored upload

@pytest.fixture
def lessons_on(monkeypatch):
    monkeypatch.setenv('SIDEKICK_LESSONS_ENABLED', 'true')
    monkeypatch.setenv('SIDEKICK_LESSONS_AUTOBUILD', 'true')
    monkeypatch.setenv('SIDEKICK_LESSON_VOICE', 'silent')
    monkeypatch.setenv('VISION_API_KEY', 'test-key')
    monkeypatch.setenv('VISION_MODEL', 'test-model')
    for name in ('LESSONS_MODEL', 'GAMES_MODEL', 'SIDEKICK_LESSONS_SUBJECTS', 'SIDEKICK_LESSON_BUILDS_PER_DAY', 'SIDEKICK_LESSONS_REVIEW', 'SIDEKICK_PROCESSING_MODE',
                 'DATABASE_URL', 'SIDEKICK_KIT_DIR'):   # a developer's own .env must not give these tests a kit folder to build pieces in
        monkeypatch.delenv(name, raising=False)


@pytest.fixture
def family(parent_client, security_context):
    seed_catalog(security_context.db)
    child = create_child(parent_client).json()
    select_child(parent_client, child['id'])
    return child, parent_client


def field(text, uncertain=False):
    return {'text': text, 'uncertain': uncertain}


def problem_json(question, wrote, *, status='answered', steps=(), unsure=False):
    return json.dumps({'id': key(), 'label': field(None), 'question': field(question, unsure), 'answer_choices': [], 'context_refs': [],
                       'student_work': {'steps': [field(step) for step in steps], 'final_answer': field(wrote), 'selected_choice': field(None), 'status': status}})


def upload(security, child, problems=None, *, state='completed'):
    """Store a read upload. Each problem is (question, what the child wrote, grade, skill id) plus optional settings."""
    problems = problems if problems is not None else [('Area of a 5 by 3 rectangle =', '16', 'incorrect', SKILL), ('Area of a 2 by 4 rectangle =', '8', 'correct', SKILL)]
    upload_id, now = key(), security.clock.now()
    worksheet = {'worksheet': {'title': field('Area practice'), 'subject': 'math'}, 'problems': []}
    with security.db.transaction() as conn:
        conn.execute("INSERT INTO homework_uploads(id,kid_id,content_hash,file_ref,mime,pages_json,source,state,stage,extraction_json,created_at,updated_at) VALUES(?,?,?,'opaque','image/png','[]','fixture',?,?,?,?,?)",
                     (upload_id, child['id'], key(), state, state, json.dumps(worksheet), now, now))
        for order, entry in enumerate(problems):
            question, wrote, grade, skill = entry[:4]
            extra = entry[4] if len(entry) > 4 else {}
            context = json.dumps([{'id': 'sidekick:worksheet-directions', 'type': 'other', 'title': field(None), 'content': field(extra.get('directions', 'Find the area.'))}])
            conn.execute("""INSERT INTO homework_problems(id,upload_id,kid_id,page_number,problem_order,printed_id,extraction_json,context_json,fingerprint,teacher_conflict,grading_json,mapping_json,created_at)
                VALUES(?,?,?,1,?,?,?,?,?,?,?,?,?)""", (key(), upload_id, child['id'], order, str(order + 1),
                problem_json(question, wrote, status=extra.get('status', 'answered' if wrote else 'blank'), steps=extra.get('steps', ()), unsure=extra.get('unsure', False)),
                context, key(), int(extra.get('conflict', 0)),
                json.dumps({'correctness': grade, 'source': 'model', 'confidence': .95, 'explanation': '', 'work': extra.get('work')}) if grade else None,
                json.dumps({'subskill_id': skill, 'confidence': extra.get('match', .95), 'explanation': ''}) if skill else None, now))
    return upload_id


@pytest.mark.parametrize('ours,key,held', [
    ('15', '20', True), ('15 cm', '20', True), ('15 square units', '15', False), ('15', '15 square units', False),
    ('90 minutes', '1 hour 30 minutes', False), ('90 minutes', '1.5 hours', False), ('1 1/2', '3/2', False), ('5 tens', '50', False),
    ('it is bigger', '20', False), ('', '20', False)])
def test_no_lesson_when_its_answer_is_not_the_one_the_page_check_worked_out(family, security_context, ours, key, held):
    child, _ = family
    upload_id = upload(security_context, child, [('How much is left?', '7', 'incorrect', SKILL, {'work': {'own_answer': ours, 'one_answer': True}})])
    with security_context.db.transaction() as conn:
        found = findings.page_findings(conn, child['id'], upload_id)
    findings.apply_key(found, [{'id': found['items'][0]['ref'], 'answer': key, 'check': f'{key} = {key}'}])
    assert (found['items'][0]['hold'], found.get('page_mismatch', 0)) == (held, int(held))


def test_a_plain_sum_is_compared_with_what_code_works_out_and_many_right_answers_are_left_alone(family, security_context):
    child, _ = family
    upload_id = upload(security_context, child, [('3 + 4 = __', '8', 'incorrect', SKILL, {'work': {'own_answer': '9', 'one_answer': True}}),
                                                 ('Write a number between 3 and 5.', '9', 'incorrect', SKILL, {'work': {'own_answer': '4', 'one_answer': False}})])
    with security_context.db.transaction() as conn:
        found = findings.page_findings(conn, child['id'], upload_id)
    findings.apply_key(found, [{'id': item['ref'], 'answer': answer, 'check': check} for item, answer, check in zip(found['items'], ('7', '3.5'), ('3 + 4 = 7', '3 + 0.5 = 3.5'))])
    assert [item['hold'] for item in found['items']] == [False, False]


def test_findings_ask_only_about_readable_incorrect_math_and_carry_no_name(family, security_context):
    child, _ = family
    upload_id = upload(security_context, child, [
        ('Area of a 5 by 3 rectangle =', '16', 'incorrect', SKILL, {'directions': 'Alex, find the area. parent@example.com', 'steps': ['5 + 3 + 5 + 3']}),
        ('Area of a 2 by 4 rectangle =', '8', 'correct', SKILL),
        ('Area of a 6 by 2 rectangle =', None, 'ungraded', SKILL),
        ('Area of a 3 by 3 rectangle =', '12', 'incorrect', SKILL, {'unsure': True}),
        ('Area of a 4 by 4 rectangle =', '8', 'incorrect', SKILL, {'conflict': 1}),
        ('Area of a 7 by 2 rectangle =', '9', 'incorrect', SKILL, {'match': .2}),
        ('Alex has a 4 by 2 garden. What is its area?', '6', 'incorrect', SKILL),
        ('Which word has a long vowel?', 'cat', 'incorrect', 'RF.1.2-1'),
        ('Area of a 9 by 2 rectangle =', '11', 'ungraded', SKILL),
    ])
    with security_context.db.transaction() as conn:
        found = findings.page_findings(conn, child['id'], upload_id)
        assert findings.page_findings(conn, 'someone-else', upload_id) is None
    by_problem = {entry['problem']: entry for entry in found['items']}
    assert len(found['items']) == 7   # the poorly matched problem and the reading one are not part of a math lesson
    assert [entry['problem'] for entry in found['items'] if entry['ask']] == ['Area of a 5 by 3 rectangle =']
    assert by_problem['Area of a 5 by 3 rectangle =']['kid_work'] == '5 + 3 + 5 + 3' and by_problem['Area of a 5 by 3 rectangle =']['marked'] == 'not right'
    assert by_problem['Area of a 6 by 2 rectangle =']['kid_answer'] == '' and by_problem['Area of a 3 by 3 rectangle =']['unsure']
    assert by_problem['Alex has a 4 by 2 garden. What is its area?']['hold']   # it names the child, so it cannot go to the writer as written
    assert found['kid'] == {'grade': '3'} and found['page'] == {'title': 'Area practice', 'subject': 'Math'}
    asked = findings.key_request(found)
    assert [entry['id'] for entry in asked] == [by_problem['Area of a 5 by 3 rectangle =']['ref']]
    sent = json.dumps([asked, findings.engine_findings(found)])
    assert 'Alex' not in sent and 'parent@example.com' not in sent and 'someone, find the area' in sent
    pending = upload(security_context, child, state='processing')
    with security_context.db.transaction() as conn:
        assert [e['problem'] for e in findings.page_findings(conn, child['id'], upload_id, frozenset({'ela'}))['items']] == ['Which word has a long vowel?']
        assert findings.page_findings(conn, child['id'], pending) is None


# ------------------------------------------------------------------ the routes a child's page uses

def stand_ins(adapter=None, speaker=None, robot=None):
    state = main.app.state._state
    state['lesson_adapter'], state['lesson_voice'], state['lesson_robot'] = adapter or FakeAdapter(), speaker or ToneVoice(), robot or FakeRobot()
    return state['lesson_adapter']


@pytest.fixture(autouse=True)
def no_stand_ins_left_behind():
    yield
    for name in ('lesson_adapter', 'lesson_voice', 'lesson_robot'):
        main.app.state._state.pop(name, None)


def suggestion(client, upload_id):
    response = client.get(f'/api/lessons/kid/suggestion?uploadId={upload_id}')
    assert response.status_code == 200, response.text
    return response.json()


def ask(client, upload_id):
    return mutate(client, 'POST', '/api/lessons/kid/request', json={'uploadId': upload_id})


def test_lessons_are_off_unless_switched_on(family, security_context, monkeypatch):
    child, client = family
    upload_id = upload(security_context, child)
    assert suggestion(client, upload_id) == {'enabled': False, 'state': 'off', 'reason': None, 'lesson': None, 'canRequest': False}
    assert ask(client, upload_id).json() == {'queued': False, 'state': 'off'}
    assert client.get('/api/lessons/kid/anything').status_code == 404
    health = client.get('/api/lessons/health').json()
    assert health['enabled'] is False and health['pieces'] >= 330 and health['tables'] is True and health['lessons'] == 0
    # Switched on but with no model set, or with building off, nothing can be asked for.
    monkeypatch.setenv('SIDEKICK_LESSONS_ENABLED', 'true')
    monkeypatch.delenv('VISION_API_KEY', raising=False)
    assert suggestion(client, upload_id) == {'enabled': True, 'state': 'none', 'reason': None, 'lesson': None, 'canRequest': False}
    assert ask(client, upload_id).json() == {'queued': False, 'state': 'none'}


def test_health_is_public_and_says_nothing_about_a_family(raw_client, lessons_on):
    response = raw_client.get('/api/lessons/health')
    assert response.status_code == 200 and response.headers['cache-control'] == 'no-store'
    assert set(response.json()) == {'enabled', 'autobuild', 'review', 'subjects', 'modelSet', 'provider', 'voice', 'pieces', 'robot', 'node', 'tables', 'lessons', 'jobs', 'smoke'}
    # Which model provider is answering, by name only: never a key or a model's reply.
    assert response.json()['provider'] == 'openai'
    assert raw_client.get('/api/lessons/kid/suggestion?uploadId=x').status_code == 401


def test_child_gets_a_lesson_from_their_upload_and_can_watch_and_finish_it(family, security_context, lessons_on):
    child, client = family
    upload_id = upload(security_context, child)
    adapter = stand_ins()
    assert suggestion(client, upload_id) == {'enabled': True, 'state': 'none', 'reason': None, 'lesson': None, 'canRequest': True}
    # Asking queues the build; the test client runs it straight after the reply, the way the server does in the background.
    assert ask(client, upload_id).json() == {'queued': True, 'state': 'building'}
    assert adapter.calls == ['key', 'write', 'review'] and 'Alex' not in json.dumps(adapter.sent)
    ready = suggestion(client, upload_id)
    assert ready['state'] == 'ready' and ready['canRequest'] is False
    card = ready['lesson']
    assert card['title'] == AREA['title'] and card['skill'] and card['minutes'] >= 1 and 'Number 4' in card['problem']
    assert ask(client, upload_id).json() == {'queued': False, 'state': 'ready'} and adapter.calls == ['key', 'write', 'review']

    view = client.get(f"/api/lessons/kid/{card['id']}").json()
    assert view['uploadId'] == upload_id and view['frameVersion'] == 'lesson-1' and len(view['messageToken']) >= 24
    page_response = client.get(f"/api/lessons/kid/{card['id']}/frame")
    assert page_response.status_code == 200 and 'sandbox allow-scripts' in page_response.headers['content-security-policy']
    html = page_response.text
    assert view['messageToken'] in html and 'data:audio/mpeg;base64,' in html and '"kid_answer":"16"' in html and 'Alex' not in html

    body = {'token': view['messageToken'], 'key': key(), 'result': {'turns': [{'type': 'choose', 'tries': 1}, {'type': 'number', 'tries': 2}], 'ms': 95_000, 'whole': True}}
    assert mutate(client, 'POST', f"/api/lessons/kid/{card['id']}/finish", json=body).json() == {'ok': True}
    assert mutate(client, 'POST', f"/api/lessons/kid/{card['id']}/finish", json=body).json() == {'ok': True}
    assert mutate(client, 'POST', f"/api/lessons/kid/{card['id']}/finish", json={**body, 'token': 'x' * 32}).status_code == 400
    assert mutate(client, 'POST', f"/api/lessons/kid/{card['id']}/finish", json={**body, 'result': {**body['result'], 'score': 5}}).status_code == 400
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM lesson_views').fetchone()[0] == 1
        stored = conn.execute('SELECT * FROM lessons').fetchone()
        assert stored['subskill_id'] == SKILL and stored['model'] == 'fake-model' and stored['voice'] == 'tone' and json.loads(stored['report_json'])['passed']
        assert conn.execute('SELECT COUNT(*) FROM lesson_audio WHERE lesson_id=?', (stored['id'],)).fetchone()[0] == len(json.loads(stored['lesson_json'])['clips'])
        # Finishing a lesson is a record for the family. It moves no skill and adds no evidence.
        assert conn.execute('SELECT COUNT(*) FROM learning_evidence').fetchone()[0] == 0 and conn.execute('SELECT COUNT(*) FROM skill_states').fetchone()[0] == 0


def test_a_lesson_belongs_to_one_child_and_goes_when_the_upload_is_deleted(family, security_context, lessons_on):
    child, client = family
    upload_id = upload(security_context, child)
    stand_ins()
    ask(client, upload_id)
    lesson_id = suggestion(client, upload_id)['lesson']['id']
    # A parent session is not a child session.
    picker(client)
    assert client.get(f'/api/lessons/kid/{lesson_id}').status_code == 403
    assert unlock(client).status_code == 200
    sibling = create_child(client, name='Sam').json()
    select_child(client, sibling['id'])
    for path in (f'/api/lessons/kid/{lesson_id}', f'/api/lessons/kid/{lesson_id}/frame'):
        assert client.get(path).status_code == 404
    assert client.get(f'/api/lessons/kid/suggestion?uploadId={upload_id}').status_code == 404
    assert ask(client, upload_id).status_code == 404
    with security_context.db.transaction() as conn:
        conn.execute('DELETE FROM homework_uploads WHERE id=?', (upload_id,))
        for table in ('lessons', 'lesson_audio', 'lesson_jobs', 'lesson_views', 'lesson_kit_requests'):
            assert conn.execute(f'SELECT COUNT(*) FROM {table}').fetchone()[0] == 0, table


def test_pages_with_nothing_sure_to_teach_get_no_lesson_and_cost_nothing(family, security_context, lessons_on, monkeypatch):
    monkeypatch.setenv('SIDEKICK_LESSONS_WHEN_ALL_RIGHT', 'false')   # the old way: a page with every answer right gets no lesson
    child, client = family
    adapter = stand_ins()
    all_right = upload(security_context, child, [('Area of a 2 by 4 rectangle =', '8', 'correct', SKILL)])
    # Settled from what is stored: nothing is queued, so the page never says a lesson is coming.
    assert ask(client, all_right).json() == {'queued': False, 'state': 'none', 'reason': 'nothing_to_teach'}
    assert adapter.calls == [] and suggestion(client, all_right) == {'enabled': True, 'state': 'none', 'reason': 'nothing_to_teach', 'lesson': None, 'canRequest': False}
    # A reading page is not taught yet.
    reading = upload(security_context, child, [('Which word has a long vowel?', 'cat', 'incorrect', 'RF.1.2-1')])
    ask(client, reading)
    assert adapter.calls == [] and suggestion(client, reading)['state'] == 'none'
    # An upload that is still being read cannot be asked about yet.
    pending = upload(security_context, child, state='processing')
    assert suggestion(client, pending) == {'enabled': True, 'state': 'none', 'reason': 'analysis_pending', 'lesson': None, 'canRequest': False}
    assert ask(client, pending).json() == {'queued': False, 'state': 'none'}
    with security_context.db.transaction() as conn:
        outcomes = [json.loads(row['outcome_json'])['code'] for row in conn.execute('SELECT outcome_json FROM lesson_jobs ORDER BY created_at')]
        assert outcomes == ['nothing_to_teach', 'nothing_to_teach'] and conn.execute('SELECT COUNT(*) FROM lessons').fetchone()[0] == 0


def test_a_kit_request_is_kept_and_a_turned_down_lesson_is_not_tried_again(family, security_context, lessons_on, clock, capsys):
    child, client = family
    first = upload(security_context, child)
    stand_ins(FakeAdapter([{'kit_request': {'kind': 'new piece', 'piece': 'geoboard', 'need': 'stretch a band'}}] * 2))
    ask(client, first)
    assert suggestion(client, first) == {'enabled': True, 'state': 'none', 'reason': None, 'lesson': None, 'canRequest': False}
    second = upload(security_context, child)
    bad = script(facts=['2 + 2 = 5'])
    stand_ins(FakeAdapter([bad] * 8))
    ask(client, second)
    clock.advance(3600)
    assert suggestion(client, second)['canRequest'] is False and ask(client, second).json() == {'queued': False, 'state': 'none'}
    with security_context.db.transaction() as conn:
        request = conn.execute('SELECT * FROM lesson_kit_requests').fetchone()
        assert request['subskill_id'] == SKILL and json.loads(request['request_json'])['piece'] == 'geoboard'
        job = conn.execute('SELECT * FROM lesson_jobs WHERE upload_id=?', (second,)).fetchone()
        outcome = json.loads(job['outcome_json'])
        assert job['status'] == 'failed' and outcome['code'] == 'not_verified' and outcome['history'][-1]['stage'] == 'checks'
        # The log and the record say which step sent the script back each time: names only, never the reasons.
        assert outcome['stages'] == ['checks'] * 4 + ['fresh'] + ['checks'] * 4
    lines = [line for line in capsys.readouterr().out.splitlines() if line.startswith('lesson build') and 'status=failed' in line]
    assert lines and lines[-1].endswith('stages=checks,checks,checks,checks,fresh,checks,checks,checks,checks') and '2 + 2' not in lines[-1]


def test_a_build_the_provider_dropped_is_tried_again_later_but_not_forever(family, security_context, lessons_on, clock):
    child, client = family
    upload_id = upload(security_context, child)

    class Down(FakeAdapter):
        async def key(self, problems):
            self.calls.append('key')
            raise ExtractionError('provider_unavailable', 'no', 503)

    stand_ins(Down())
    ask(client, upload_id)
    assert suggestion(client, upload_id) == {'enabled': True, 'state': 'none', 'reason': None, 'lesson': None, 'canRequest': False}   # not straight away
    clock.advance(library.RETRY_SECONDS + 1)
    assert suggestion(client, upload_id)['canRequest'] is True
    ask(client, upload_id)
    clock.advance(library.RETRY_SECONDS + 1)
    ask(client, upload_id)
    clock.advance(library.RETRY_SECONDS + 1)
    assert suggestion(client, upload_id)['canRequest'] is False and ask(client, upload_id).json() == {'queued': False, 'state': 'none'}
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT attempts FROM lesson_jobs').fetchone()[0] == library.MAX_ATTEMPTS
    # The robot being unavailable, or the voice, is the same kind of failure.
    other = upload(security_context, child)

    def no_robot(lesson, bundle, shots_dir=None):
        raise RobotUnavailable('no browser here')

    stand_ins(robot=no_robot)
    ask(client, other)
    with security_context.db.transaction() as conn:
        assert json.loads(conn.execute('SELECT outcome_json FROM lesson_jobs WHERE upload_id=?', (other,)).fetchone()[0])['code'] == 'robot_unavailable'


DAY = 24 * 3600


def history_today(client, child):
    """What the parent's Lessons page says about today, then back to the child."""
    picker(client); unlock(client)
    found = client.get(f"/api/lessons/parent/{child['id']}/history").json()['today']
    select_child(client, child['id'])
    return found


def test_a_family_gets_a_few_lesson_builds_a_day(family, security_context, lessons_on, monkeypatch, clock):
    child, client = family
    monkeypatch.setenv('SIDEKICK_LESSON_BUILDS_PER_DAY', '2')
    monkeypatch.setenv('SIDEKICK_LESSONS_WHEN_ALL_RIGHT', 'false')
    stand_ins(FakeAdapter([script(), script(), script()]))
    uploads = [upload(security_context, child) for _ in range(3)]
    free = upload(security_context, child, [('Area of a 2 by 4 rectangle =', '8', 'correct', SKILL)])
    assert ask(client, free).json() == {'queued': False, 'state': 'none', 'reason': 'nothing_to_teach'}   # it costs nothing and is not counted
    assert ask(client, uploads[0]).json()['queued'] and ask(client, uploads[1]).json()['queued']
    # Two are made. The third is kept for tomorrow, and the child's page can say so: a different reply from "nothing to teach".
    assert suggestion(client, uploads[2])['canRequest'] is True
    assert ask(client, uploads[2]).json() == {'queued': False, 'state': 'none', 'reason': 'daily_limit'}
    assert suggestion(client, uploads[2]) == {'enabled': True, 'state': 'none', 'reason': 'daily_limit', 'lesson': None, 'canRequest': False}
    # A page with nothing to teach still says that, limit or no limit.
    assert ask(client, upload(security_context, child, [('Area of a 2 by 4 rectangle =', '8', 'correct', SKILL)])).json()['reason'] == 'nothing_to_teach'
    with security_context.db.transaction() as conn:
        family_id = conn.execute('SELECT account_id FROM kid_profiles').fetchone()['account_id']
        assert library.today(conn, family_id, clock.now()) == (2, 2) and library.left_today(conn, family_id, clock.now()) == 0
        assert library.claim_next(conn, clock.now()) is None   # nothing is built before its day
    parent = history_today(client, child)
    assert parent == {'limit': 2, 'made': 2, 'left': 0, 'tomorrow': True}
    # The next day it is made by itself, and it counts for that day.
    clock.advance(DAY)
    assert suggestion(client, uploads[2])['state'] == 'building'
    assert run(jobs.drain(security_context.db, clock, *(main.app.state._state[name] for name in ('lesson_adapter', 'lesson_voice', 'lesson_robot')))) == 1
    assert suggestion(client, uploads[2])['state'] == 'ready'
    assert history_today(client, child) == {'limit': 2, 'made': 1, 'left': 1, 'tomorrow': False}


def test_a_build_left_running_by_a_dead_server_is_picked_up_again(family, security_context, lessons_on, clock):
    child, client = family
    upload_id = upload(security_context, child)
    with security_context.db.transaction() as conn:
        library.enqueue(conn, child['id'], upload_id, clock.now())
        assert library.claim_next(conn, clock.now())['upload_id'] == upload_id
    assert suggestion(client, upload_id) == {'enabled': True, 'state': 'building', 'reason': None, 'lesson': None, 'canRequest': False}
    clock.advance(library.JOB_LEASE_SECONDS + 1)
    assert suggestion(client, upload_id) == {'enabled': True, 'state': 'building', 'reason': None, 'lesson': None, 'canRequest': True}
    stand_ins()
    assert ask(client, upload_id).json() == {'queued': False, 'state': 'building'}
    assert suggestion(client, upload_id)['state'] == 'ready'


def test_a_lesson_cut_off_by_a_restart_is_started_again_at_once_a_few_times_at_most(family, security_context, lessons_on, clock):
    child, client = family
    upload_id = upload(security_context, child)
    with security_context.db.transaction() as conn:
        library.enqueue(conn, child['id'], upload_id, clock.now())
    for tries in range(1, library.MAX_ATTEMPTS + 1):
        with security_context.db.transaction() as conn:
            assert library.claim_next(conn, clock.now())['attempts'] == tries - 1
            assert library.claim_next(conn, clock.now()) is None   # it is being made: nobody else starts it
        after_upload.release_lessons(security_context)
        clock.advance(1)
    with security_context.db.transaction() as conn:   # a lesson that stops the server every time does not go on for ever
        assert library.claim_next(conn, clock.now()) is None
        assert conn.execute('SELECT status FROM lesson_jobs').fetchone()[0] == 'failed'


def test_a_lesson_an_outage_stopped_is_tried_again_without_anyone_asking(family, security_context, lessons_on, clock, monkeypatch):
    child, client = family
    monkeypatch.setenv('SIDEKICK_LESSON_BUILDS_PER_DAY', '2')
    upload_id = upload(security_context, child)

    class NoVoice(ToneVoice):
        async def speak(self, text, who):
            raise voice.VoiceError('voice_unavailable', 'down')
    stand_ins(speaker=NoVoice())
    ask(client, upload_id)

    def look(speaker=None):
        return run(jobs.drain(security_context.db, clock, FakeAdapter(), speaker or NoVoice(), FakeRobot()))

    def tries():
        with security_context.db.transaction() as conn:
            return tuple(conn.execute('SELECT status,attempts FROM lesson_jobs').fetchone())
    assert tries() == ('failed', 1) and look() == 0
    clock.advance(library.RETRY_SECONDS)
    assert look() == 1 and tries() == ('failed', 2)
    clock.advance(3600)
    assert look() == 0   # the next try is later, so an outage of an hour does not use them all up
    clock.advance(3600)
    assert look(ToneVoice()) == 1 and tries() == ('done', 3)
    assert suggestion(client, upload_id)['state'] == 'ready'


def test_drain_runs_one_build_at_a_time_and_a_deleted_upload_leaves_nothing(family, security_context, lessons_on, clock):
    child, _ = family
    upload_id = upload(security_context, child)
    with security_context.db.transaction() as conn:
        library.enqueue(conn, child['id'], upload_id, clock.now())

    class Deleting(FakeAdapter):
        async def write(self, brief, kit_md):
            with security_context.db.transaction() as conn:
                conn.execute('DELETE FROM homework_uploads WHERE id=?', (upload_id,))
            return await super().write(brief, kit_md)

    assert run(jobs.drain(security_context.db, clock, Deleting(), ToneVoice(), FakeRobot())) == 1
    assert run(jobs.drain(security_context.db, clock, FakeAdapter(), ToneVoice(), FakeRobot())) == 0
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM lessons').fetchone()[0] == 0 and conn.execute('SELECT COUNT(*) FROM lesson_audio').fetchone()[0] == 0


# ------------------------------------------------------------------ speed: the lesson goes out before its polish, and the voice runs while the reader reads

def test_a_lesson_goes_out_before_its_polish_and_the_polish_replaces_it_only_if_it_passes():
    tidier = script(facts=AREA['facts'] + ['1 + 1 = 2'])
    shipped = []

    async def ship(first):
        shipped.append(first)
    # Polish notes: the lesson that passed everything else goes out at once, with its sound; the polished one replaces it.
    result, adapter = make(adapter=FakeAdapter([script(), tidier], [polish('part 2: shorter')]), speaker=ToneVoice(), ship=ship)
    assert len(shipped) == 1 and shipped[0].ok and shipped[0].audio and '1 + 1 = 2' not in shipped[0].lesson['facts']
    assert result.ok and '1 + 1 = 2' in result.lesson['facts'] and result.lesson is not shipped[0].lesson and result.audio
    # A polish that comes back worse leaves the lesson that already went out as the lesson.
    shipped.clear()
    bad = script(facts=AREA['facts'] + ['2 + 2 = 5'])
    result, adapter = make(adapter=FakeAdapter([script(), bad], [polish('part 2: shorter')]), speaker=ToneVoice(), ship=ship)
    assert len(shipped) == 1 and result.ok and result.lesson is shipped[0].lesson
    # No polish notes: nothing goes out early, the lesson simply goes out.
    shipped.clear()
    result, adapter = make(speaker=ToneVoice(), ship=ship)
    assert result.ok and shipped == []


def test_the_voice_records_while_the_reader_reads_and_a_rewrite_records_only_what_changed():
    speaker = ToneVoice()
    fix = must('part 3: the trick is only sometimes true')
    result, adapter = make(adapter=FakeAdapter([script(), script()], [fix]), speaker=speaker)
    assert result.ok and result.audio and adapter.calls == ['key', 'write', 'review', 'repair:review', 'review']
    # The rewrite said the same lines, so no line was recorded twice, and every clip was listened to only once.
    assert len(speaker.spoken) == len(set(speaker.spoken)) == len({(c['who'], s['t']) for c in result.lesson['clips'].values() for s in c['s']})
    assert speaker.listened == len(result.lesson['clips'])


def test_the_child_gets_the_lesson_before_its_polish_and_then_the_polished_one(family, security_context, lessons_on, capsys):
    child, client = family
    upload_id = upload(security_context, child)
    stand_ins(FakeAdapter([script(), script(facts=AREA['facts'] + ['1 + 1 = 2'])], [polish('part 2: a shorter line')]))
    assert ask(client, upload_id).json() == {'queued': True, 'state': 'building'}
    lesson = suggestion(client, upload_id)['lesson']
    with security_context.db.transaction() as conn:
        row = conn.execute('SELECT * FROM lessons WHERE id=?', (lesson['id'],)).fetchone()
        job = conn.execute('SELECT * FROM lesson_jobs WHERE upload_id=?', (upload_id,)).fetchone()
        assert '1 + 1 = 2' in json.loads(row['lesson_json'])['facts'] and conn.execute('SELECT COUNT(*) FROM lessons').fetchone()[0] == 1
        assert job['status'] == 'done' and job['lesson_id'] == lesson['id'] and json.loads(job['outcome_json'])['polished'] is True
        assert conn.execute('SELECT COUNT(*) FROM lesson_audio WHERE lesson_id=?', (lesson['id'],)).fetchone()[0] == len(json.loads(row['lesson_json'])['clips'])
    out = capsys.readouterr().out
    assert 'lesson ready job=' in out and 'before=polish' in out and [line for line in out.splitlines() if line.startswith('lesson build')][-1].endswith('stages=polish early=yes polished=yes')


# ------------------------------------------------------------------ speed: the answer key is worked out while the upload is checked

def test_a_key_kept_from_the_upload_means_the_lesson_starts_at_the_writing_step():
    found = page()
    found['keys'] = {'p4': {'id': 'p4', 'answer': '15', 'check': '5 × 3 = 15', 'slip': ''}}
    result, adapter = make(found=found)
    assert result.ok and adapter.calls == ['write', 'review'] and result.model_calls == 2
    # Without one, the lesson asks for the key itself, as before.
    result, adapter = make()
    assert result.ok and adapter.calls == ['key', 'write', 'review']


def test_the_key_is_worked_out_in_the_background_kept_on_the_problem_and_used_by_the_lesson(family, security_context, lessons_on, capsys):
    from backend.lessons import earlykey
    child, client = family
    upload_id = upload(security_context, child)
    with security_context.db.transaction() as conn:
        missed, right = [row['id'] for row in conn.execute('SELECT id FROM homework_problems WHERE upload_id=? ORDER BY problem_order', (upload_id,))]
    keyer = FakeAdapter()
    run(earlykey.work(security_context, child['id'], upload_id, missed, make=lambda: keyer))
    run(earlykey.work(security_context, child['id'], upload_id, right, make=lambda: keyer))   # a problem the child got right needs no key
    assert keyer.calls == ['key'] and [item['id'] for item in keyer.sent[0]] == [missed] and 'Alex' not in json.dumps(keyer.sent)
    with security_context.db.transaction() as conn:
        kept = json.loads(conn.execute('SELECT lesson_key_json FROM homework_problems WHERE id=?', (missed,)).fetchone()[0])
        assert kept['item']['answer'] == '15' and kept['model'] == 'fake-model'
        assert conn.execute('SELECT lesson_key_json FROM homework_problems WHERE id=?', (right,)).fetchone()[0] is None
        found = findings.page_findings(conn, child['id'], upload_id)
    assert found['keys'] == {missed: kept['item']} and found['pending'] == {}
    # The lesson uses the kept key: it goes straight to writing.
    adapter = stand_ins()
    assert ask(client, upload_id).json() == {'queued': True, 'state': 'building'}
    assert adapter.calls == ['write', 'review'] and suggestion(client, upload_id)['state'] == 'ready'
    assert 'lesson key problem=' in capsys.readouterr().out


def test_an_early_key_that_fails_leaves_the_problem_as_it_was(family, security_context, lessons_on, monkeypatch):
    from backend.lessons import earlykey
    child, _ = family
    upload_id = upload(security_context, child)
    with security_context.db.transaction() as conn:
        missed = conn.execute('SELECT id FROM homework_problems WHERE upload_id=? ORDER BY problem_order', (upload_id,)).fetchone()['id']

    class Down(FakeAdapter):
        async def key(self, problems):
            raise ExtractionError('provider_unavailable', 'down', 503)
    run(earlykey.work(security_context, child['id'], upload_id, missed, make=Down))
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT lesson_key_json FROM homework_problems WHERE id=?', (missed,)).fetchone()[0] is None
    # Off unless lessons build on their own for math with a model set: nothing is started.
    monkeypatch.setenv('SIDEKICK_LESSONS_AUTOBUILD', 'false')
    assert not earlykey.wanted() and run(_started(earlykey, security_context, child['id'], upload_id, missed)) is None


async def _started(earlykey, *args):
    return earlykey.start(*args)


def test_a_lesson_waits_only_a_little_for_a_key_still_being_worked_out(family, security_context, lessons_on, monkeypatch):
    from backend.lessons import earlykey
    child, client = family
    upload_id = upload(security_context, child)
    with security_context.db.transaction() as conn:
        missed = conn.execute('SELECT id FROM homework_problems WHERE upload_id=? ORDER BY problem_order', (upload_id,)).fetchone()['id']
        conn.execute('UPDATE homework_problems SET lesson_key_json=? WHERE id=?', (json.dumps({'pending': security_context.clock.now()}), missed))
    monkeypatch.setattr(earlykey, 'WAIT_SECONDS', 1)
    adapter = stand_ins()
    assert ask(client, upload_id).json() == {'queued': True, 'state': 'building'}
    # The key never came, so after the short wait the lesson asked for it itself and was still made.
    assert adapter.calls == ['key', 'write', 'review'] and suggestion(client, upload_id)['state'] == 'ready'


# ------------------------------------------------------------------ a piece the kit does not have

CUPSROW = """KIT.piece('cupsrow', {
  spec: { what: 'A row of numbered cups; some cups can be filled to show a count.', use: 'Counting on, how many are filled out of a total, one more or one less.', params: { n: 'how many cups (1 to 10)', full: 'how many are filled' }, ops: { add: 'one more cup', fill: 'n: fill this many cups' }, parts: 'c<i>', group: 'Counting and number', sample: { params: { n: 4, full: 1 }, ops: [{ op: 'add' }, { op: 'fill', n: 3 }] } },
  init(p) { return { n: Math.max(1, Math.min(10, p.n || 3)), full: p.full || 0 }; },
  width(s) { return 40 + s.n * 64; },
  draw(s) { let h = ''; rng(s.n).forEach((i) => { const x = 20 + i * 64, on = i < s.full; h += `<g data-part="c${i}" data-k="c${i}"><rect x="${x}" y="20" width="52" height="60" rx="12" fill="${on ? C.sun : C.soft}"/>${TX(x + 26, 58, String(i + 1), on ? 'dk' : '')}</g>`; }); return SVG(40 + s.n * 64, 110, h + TX(20 + s.n * 32, 104, s.full + ' of ' + s.n + ' filled', 's')); },
  ops: { add(s) { need(s.n < 10, 'cupsrow: at most 10 cups'); s.n += 1; }, fill(s, a) { need(a.n >= 0 && a.n <= s.n, 'cupsrow: fill 0 to n cups'); s.full = a.n; } }
});"""
CUPS_CASES = [{'name': 'five cups, three filled', 'params': {'n': 5}, 'ops': [{'op': 'fill', 'n': 3}], 'has': ['3 of 5 filled']},
              {'name': 'eleven cups is too many', 'params': {'n': 10}, 'ops': [{'op': 'add'}], 'refused': True}]


@pytest.fixture
def server_kit(tmp_path, monkeypatch):
    """The kit folder beside the database, empty, and the catalog as it was afterwards."""
    from backend.lessons.engine.kit import gate
    if not gate.available():
        pytest.skip('the new-piece gate needs Node.js, the acorn parser and the browser check')
    monkeypatch.setenv('SIDEKICK_KIT_DIR', str(tmp_path / 'kit'))
    names, room, stamp = set(catalog.PIECES), dict(catalog.ROOM), catalog._EXTRA['stamp']
    yield tmp_path / 'kit'
    for name in set(catalog.PIECES) - names:
        del catalog.PIECES[name]
    catalog.ROOM.clear(); catalog.ROOM.update(room); catalog._EXTRA['stamp'] = stamp


def with_cups(base=None):
    """The area lesson with the new piece put on the board, then put away, in its second part."""
    lesson = copy.deepcopy(base or AREA)
    lesson['parts'][1]['steps'][:0] = [{'do': [{'op': 'put', 'id': 'cu', 'piece': 'cupsrow', 'at': 'right', 'n': 3}]}, {'wait': 300}, {'do': [{'op': 'putaway', 'id': 'cu'}]}]
    return lesson


def test_a_new_piece_passes_the_gate_joins_the_kit_and_a_lesson_can_use_it(server_kit):
    from backend.lessons import newpiece
    verdict = newpiece.check_and_keep('cupsrow', CUPSROW, CUPS_CASES, server_kit, why='a row of cups to count', rounds=1, model='fake')
    assert verdict.ok, verdict.problems
    assert verdict.room['full'] and verdict.spec['ops'].keys() == {'add', 'fill'}
    # Kept beside the database: the file, its cases, its spec, a photo and a line in the change log.
    assert (server_kit / 'pieces' / 'cupsrow.js').read_text() == CUPSROW and (server_kit / 'photos' / 'cupsrow.png').stat().st_size > 1000
    assert json.loads((server_kit / 'cases' / 'cupsrow.json').read_text())['cases'] == CUPS_CASES
    assert [entry['piece'] for entry in json.loads((server_kit / 'CHANGELOG.json').read_text())] == ['cupsrow']
    # In the kit at once: the writer can read it, the checker knows it, and a lesson's page carries it.
    assert catalog.PIECES['cupsrow']['built_on_server'] and '### cupsrow' in catalog.kit_md(['cupsrow'])
    lesson = checked(with_cups())
    assert "KIT.piece('cupsrow'" in frame.kit_bundle(lesson) and "KIT.piece('cupsrow'" not in frame.kit_bundle(checked())
    # A built piece is always a new piece: its name, or a shipped piece's, is not taken again.
    for name in ('cupsrow', 'tape'):
        again = newpiece.check_and_keep(name, CUPSROW.replace("'cupsrow'", f"'{name}'"), CUPS_CASES, server_kit)
        assert not again.ok and again.step == 'name' and 'already has a piece' in again.problems[0]


@pytest.mark.parametrize('change, step, said', [
    (("draw(s) {", "draw(s) { fetch('x');"), 'safety', 'talks to the network'),
    (("init(p) {", "init(p) { const q = document.body;"), 'safety', 'reaches outside its own drawing'),
    (("' filled'", "' wrong'"), 'safety', 'never says'),
    (("fill: 'n: fill this many cups' }", "fill: 'n', empty: 'x' }"), 'shape', 'disagree on actions'),
    (("s.full + ' of ' + s.n + ' filled'", "'cups: 2 + 2 = 5'"), 'piece', '"2 + 2 = 5", which is not true'),
    (("String(i + 1)", "'Cupnumber' + (i + 1)"), 'piece', 'do not fit in their box'),
])
def test_the_gate_turns_away_unsafe_broken_untrue_or_cut_off_pieces(server_kit, change, step, said):
    from backend.lessons import newpiece
    cases = [{'name': 'draws', 'params': {'n': 2}}]
    verdict = newpiece.check_and_keep('cupsrow', CUPSROW.replace(*change), cases, server_kit)
    assert not verdict.ok and verdict.step == step and said in ' '.join(verdict.problems), verdict.problems
    assert not (server_kit / 'pieces' / 'cupsrow.js').exists() and 'cupsrow' not in catalog.PIECES


class PieceAdapter(FakeAdapter):
    """A fake model that also builds pieces: each try is (name, file, cases), handed out in order."""
    def __init__(self, scripts, pieces):
        super().__init__(scripts)
        self.pieces, self.piece_asks = list(pieces), []

    async def piece(self, context, previous=None, problems=()):
        self.calls.append('piece'); self.piece_asks.append({'context': context, 'previous': previous, 'problems': list(problems)})
        name, text, cases = self.pieces.pop(0)
        return {'name': name, 'file': text, 'cases': cases, 'why': 'cups to count'}

    async def write(self, brief, kit_md):
        self.calls.append('write'); self.sent.append({'brief': copy.deepcopy(brief), 'kit': kit_md})
        return self.scripts.pop(0)


def test_a_kit_request_is_answered_with_a_new_piece_and_then_the_lesson(server_kit):
    wanted = {'kit_request': {'kind': 'new piece', 'piece': 'tape', 'need': 'cups to count', 'why_nothing_fits': 'no cups'}}
    broken = ('cupsrow', CUPSROW.replace("draw(s) {", "draw(s) { fetch('x');"), CUPS_CASES)
    adapter = PieceAdapter([wanted, wanted, with_cups()], [broken, ('cupsrow', CUPSROW, CUPS_CASES)])
    result, adapter = make(adapter=adapter, new_pieces=True)
    assert result.ok and result.new_piece == 'cupsrow' and adapter.calls == ['key', 'write', 'write', 'piece', 'piece', 'write', 'review']
    # The gate's reasons went back to the builder, which was given the request, the helpers and a piece to copy from.
    first, second = adapter.piece_asks
    assert first['context']['request']['need'] == 'cups to count' and 'tape' in first['context']['copy_from'] and 'SVG(' in first['context']['helpers']
    assert 'cupsrow' not in first['context']['taken_names'] and 'tape' in first['context']['taken_names']
    assert second['previous']['name'] == 'cupsrow' and any('talks to the network' in problem for problem in second['problems'])
    assert [entry['stage'] for entry in result.history] == ['kit_request', 'piece']
    # The writer was asked again with the new piece in full and named in the brief.
    assert adapter.sent[-1]['brief']['new_piece']['name'] == 'cupsrow' and '### cupsrow' in adapter.sent[-1]['kit'].split('## Every other piece')[0]
    assert "KIT.piece('cupsrow'" in result.bundle and (server_kit / 'pieces' / 'cupsrow.js').exists()


def test_a_kit_request_ends_the_build_when_the_new_piece_never_passes_or_is_switched_off(server_kit):
    wanted = {'kit_request': {'kind': 'new piece', 'piece': '', 'need': 'cups to count', 'why_nothing_fits': 'no cups'}}
    broken = ('cupsrow', CUPSROW.replace("draw(s) {", "draw(s) { fetch('x');"), CUPS_CASES)
    result, adapter = make(adapter=PieceAdapter([wanted] * 2, [broken] * 3), new_pieces=True)
    assert result.outcome == 'kit_request' and result.kit_request['need'] == 'cups to count' and adapter.calls == ['key', 'write', 'write', 'piece', 'piece', 'piece']
    assert [entry['stage'] for entry in result.history] == ['kit_request'] + ['piece'] * 3 and not (server_kit / 'pieces').exists()
    result, adapter = make(adapter=PieceAdapter([wanted] * 2, [broken]), new_pieces=False)
    assert result.outcome == 'kit_request' and adapter.calls == ['key', 'write', 'write']


def test_words_past_the_edge_of_a_drawing_with_no_viewbox_are_brought_back_in(server_kit):
    # A model may draw its own <svg> without a viewBox. The player gives it one, so the drawing can grow to hold its words.
    from backend.lessons.engine.kit import gate
    text = """KIT.piece('nobox', {
  spec: { what: 'A plain drawing made without a viewBox, with a long label.', use: 'Words past the edge of a drawing are brought back in.', params: { t: 'the label' }, ops: { say: 't: new words' }, group: 'General', sample: { params: { t: 'A label that runs well past the edge of this small drawing' }, ops: [{ op: 'say', t: 'Another label that runs past the right edge' }] } },
  init(p) { return { t: String(p.t || 'hello') }; },
  width(s) { return 200; },
  draw(s) { return `<svg width="200" height="80"><text x="10" y="50" class="kt l">${esc(s.t)}</text></svg>`; },
  ops: { say(s, a) { s.t = String(a.t); } }
});"""
    verdict = gate.check('nobox', text, [{'name': 'draws', 'params': {'t': 'hi'}, 'has': ['hi']}], server_kit / 'work')
    assert verdict.ok, verdict.problems
    assert verdict.room['w'] > 400   # it grew to hold the long label


def test_long_bar_labels_and_a_long_problem_on_the_banner_still_fit(tmp_path):
    # A real lesson put "Small bow" and "Large bow" in the fraction bars' narrow label column, and a long problem on the
    # big banner ran off both sides of the board. Both now fit, the bars still line up, and the robot passes it.
    lesson = ribbon()
    lesson['source']['problem'] = '12 1/2 ft ribbon; small bow 2 3/4 ft; large bow 1 5/8 ft more; how much ribbon is used for the wreath?'
    lesson['parts'][0]['steps'][:0] = [{'do': [{'op': 'slip', 'show': 'big'}]}, {'wait': 700}]
    put = lesson['parts'][0]['steps'][2]['say'][0]['do'][1]
    put.clear(); put.update({'op': 'put', 'id': 'b', 'piece': 'bars', 'at': 'full', 'bars': [{'parts': 1, 'shaded': 0, 'label': 'Small bow'}, {'parts': 1, 'shaded': 1, 'label': 'Large bow'}]})
    lesson['parts'][2]['steps'][1]['turn'].pop('then')
    lesson = checked(lesson)
    report = node_robot_or_skip(*frame.build_document(lesson, frame.kit_bundle(lesson), next_label='Keep going'), shots_dir=tmp_path)
    assert report['passed'], lesson_robot.failures(report)


def test_an_early_key_is_not_counted_against_the_familys_upload_allowance(family, security_context, lessons_on):
    from backend import usage
    from backend.lessons import earlykey
    child, _ = family
    upload_id = upload(security_context, child)
    with security_context.db.transaction() as conn:
        missed = conn.execute('SELECT id FROM homework_problems WHERE upload_id=? ORDER BY problem_order', (upload_id,)).fetchone()['id']
    seen = []

    class Watch(FakeAdapter):
        async def key(self, problems):
            seen.append(usage._family.get())
            return await super().key(problems)

    async def inside_an_upload():
        token = usage._family.set((security_context, 'some-account'))
        try:
            await earlykey.start(security_context, child['id'], upload_id, missed, make=Watch)
        finally:
            usage._family.reset(token)
    run(inside_an_upload())
    assert seen == [None]



# ------------------------------------------------------------------ a page with every answer right: one step further

class ByProblem(FakeAdapter):
    """An answer key per problem: {problem text: (answer, check)}."""
    def __init__(self, keys, **kwargs):
        super().__init__(**kwargs)
        self.keys = keys

    async def key(self, problems):
        self.calls.append('key'); self.sent.append(problems)
        return LessonKey(items=[KeyItem(id=p['id'], answer=self.keys[p['problem']][0], check=self.keys[p['problem']][1], slip='') for p in problems])


def test_a_page_with_every_answer_right_gets_a_lesson_that_takes_one_further():
    right = page(item('5', 'Area of a 5 by 3 rectangle =', '15', 'right'), item('6', 'Area of a 2 by 4 rectangle =', '8', 'right'))
    # Off, the old way: nothing to teach and no model call.
    result, adapter = make(copy.deepcopy(right))
    assert result.outcome == 'nothing_to_teach' and adapter.calls == []
    # On: an answer key is asked for the right answers, and code must re-work each one to what the child wrote.
    adapter = ByProblem({'Area of a 5 by 3 rectangle =': ('15', '5 × 3 = 15'), 'Area of a 2 by 4 rectangle =': ('8', '2 × 4 = 8')})
    result, adapter = make(copy.deepcopy(right), adapter=adapter, when_all_right=True)
    assert result.ok and adapter.calls == ['key', 'write', 'review']
    brief = adapter.sent[1]['brief']
    assert brief['mode'] == 'got_it' and brief['item']['kid_answer'] == brief['item']['answer']
    assert brief['slip']['confirmed_by_code'] == [] and brief['slip']['reader_says'] == '' and brief['same_skill_misses'] == 0
    assert brief['related_misses'] == [] and brief['also_missed'] == [] and brief['item']['n'] not in [entry['n'] for entry in brief['got_right']]
    assert result.lesson['source']['kid_answer'] == result.lesson['source']['answer'] and result.lesson['source']['right'] is True
    assert '.got .slip .q b' in (ENGINE / 'player' / 'app.css').read_text() and "tg(document.body, 'got'" in (ENGINE / 'player' / 'player.js').read_text()
    # The writer and the second reader are told what such a lesson is.
    assert 'When the brief has "mode": "got_it"' in (ENGINE / 'prompts' / 'writer.md').read_text()
    assert 'When the brief has "mode": "got_it"' in (ENGINE / 'prompts' / 'review.md').read_text()


def test_a_right_answer_the_key_does_not_agree_with_is_never_taught_from():
    # Marked right on the page, but the re-worked answer differs: it is not called right, and it is never taught as a miss either.
    result, adapter = make(page(item('5', 'Area of a 5 by 3 rectangle =', '16', 'right')), adapter=FakeAdapter(answer='15', check='5 × 3 = 15'), when_all_right=True)
    assert result.outcome == 'nothing_to_teach' and adapter.calls == ['key']
    assert any('marked right on the page, but the answer key does not agree' in note for note in result.notes)
    # A key with no arithmetic to re-work is not enough to start from.
    result, adapter = make(page(item('5', 'Area of a 5 by 3 rectangle =', '15', 'right')), adapter=FakeAdapter(answer='15', check=''), when_all_right=True)
    assert result.outcome == 'nothing_to_teach' and adapter.calls == ['key']
    # "15 squares" is the right number with a word after it: that counts as right.
    result, adapter = make(page(item('5', 'Area of a 5 by 3 rectangle =', '15 squares', 'right')), when_all_right=True)
    assert result.ok and result.brief['mode'] == 'got_it' and result.brief['item']['kid_answer'] == '15'


def test_when_no_miss_holds_up_the_lesson_starts_from_a_right_answer_instead():
    # Number 4 was marked incorrect, but its re-worked answer matches the child's: it is no miss. Number 5 was right.
    found = page(item('4', 'Area of a 5 by 3 rectangle =', '15', 'not right'), item('5', 'Area of a 2 by 4 rectangle =', '8', 'right'))
    keys = {'Area of a 5 by 3 rectangle =': ('15', '5 × 3 = 15'), 'Area of a 2 by 4 rectangle =': ('8', '2 × 4 = 8')}
    result, adapter = make(copy.deepcopy(found), adapter=ByProblem(keys))
    assert result.outcome == 'nothing_to_teach' and adapter.calls == ['key']
    result, adapter = make(copy.deepcopy(found), adapter=ByProblem(keys), when_all_right=True)
    assert result.ok and adapter.calls == ['key', 'key', 'write', 'review']
    assert [entry['problem'] for entry in adapter.sent[1]] == ['Area of a 2 by 4 rectangle =']   # only the right answers are asked about the second time
    assert result.brief['mode'] == 'got_it' and result.brief['item']['n'] == '5'


def test_findings_ask_about_right_answers_only_when_nothing_was_missed(family, security_context):
    child, _ = family
    all_right = upload(security_context, child, [
        ('Area of a 5 by 3 rectangle =', '15', 'correct', SKILL),
        ('Area of a 2 by 4 rectangle =', '8', 'correct', SKILL, {'unsure': True}),
        ('Area of a 4 by 4 rectangle =', '16', 'correct', SKILL, {'conflict': 1}),
        ('Alex has a 4 by 2 garden. What is its area?', '8', 'correct', SKILL),
        ('Area of a 6 by 2 rectangle =', None, 'ungraded', SKILL),
    ])
    with_a_miss = upload(security_context, child)
    with security_context.db.transaction() as conn:
        off = findings.page_findings(conn, child['id'], all_right)
        on = findings.page_findings(conn, child['id'], all_right, when_all_right=True)
        mixed = findings.page_findings(conn, child['id'], with_a_miss, when_all_right=True)
    assert not any(entry['ask'] for entry in off['items']) and 'mode' not in off
    # Only a clear, answered right answer with no teacher's mark against it and no name in it is asked about.
    assert on['mode'] == 'got_it' and [entry['problem'] for entry in on['items'] if entry['ask']] == ['Area of a 5 by 3 rectangle =']
    assert findings.engine_findings(on)['mode'] == 'got_it' and 'right_ok' not in findings.engine_findings(on)['items'][0]
    # A page with a miss to teach from is taught from the miss, as before.
    assert 'mode' not in mixed and [entry['marked'] for entry in mixed['items'] if entry['ask']] == ['not right']


def test_a_child_whose_answers_were_all_right_still_gets_a_lesson(family, security_context, lessons_on, capsys):
    child, client = family
    adapter = stand_ins()   # its answer key says 15 for 5 × 3
    all_right = upload(security_context, child, [('Area of a 5 by 3 rectangle =', '15', 'correct', SKILL)])
    assert ask(client, all_right).json() == {'queued': True, 'state': 'building'}
    assert adapter.calls == ['key', 'write', 'review'] and suggestion(client, all_right)['state'] == 'ready'
    with security_context.db.transaction() as conn:
        outcome = json.loads(conn.execute('SELECT outcome_json FROM lesson_jobs WHERE upload_id=?', (all_right,)).fetchone()[0])
    assert outcome['code'] == 'built' and outcome['fromRightAnswer'] is True
    assert 'from=right_answer' in capsys.readouterr().out



# ------------------------------------------------------------------ a page with no answers: worked out from the start

def test_a_page_with_no_answers_gets_a_lesson_worked_out_from_the_start():
    empty = page(item('1', 'Area of a 5 by 3 rectangle =', '', ''), item('2', 'Area of a 2 by 4 rectangle =', '', ''))
    keys = {'Area of a 5 by 3 rectangle =': ('15', '5 × 3 = 15'), 'Area of a 2 by 4 rectangle =': ('8', '2 × 4 = 8')}
    # Off, the old way: nothing to teach and no model call.
    result, adapter = make(copy.deepcopy(empty), when_all_right=True)
    assert result.outcome == 'nothing_to_teach' and adapter.calls == []
    # On: an answer key is asked for the problems with no answer, with nothing of the child's in the request.
    result, adapter = make(copy.deepcopy(empty), adapter=ByProblem(keys), when_all_right=True, when_unanswered=True)
    assert result.ok and adapter.calls == ['key', 'write', 'review']
    assert [entry['child_wrote'] for entry in adapter.sent[0]] == ['', ''] and [entry['child_steps'] for entry in adapter.sent[0]] == ['', '']
    brief = adapter.sent[1]['brief']
    assert brief['mode'] == 'from_start' and brief['item']['n'] == '1' and brief['item']['kid_answer'] == '' and brief['item']['answer'] == '15'
    assert brief['item']['key'] == 'worked again by code' and brief['slip']['confirmed_by_code'] == [] and brief['slip']['reader_says'] == ''
    assert brief['same_skill_misses'] == 0 and brief['related_misses'] == [] and brief['also_missed'] == []
    assert [entry['n'] for entry in brief['not_attempted']] == ['2']   # the problem taught is not listed as one left for later
    # The lesson shows no answer of the child's: a "?" to work out, never an empty miss, and never marked right.
    assert result.lesson['source']['kid_answer'] == '' and result.lesson['source']['open'] is True and 'right' not in result.lesson['source']
    css, js = (ENGINE / 'player' / 'app.css').read_text(), (ENGINE / 'player' / 'player.js').read_text()
    assert '.from-start .slip .q b' in css and "tg(document.body, 'from-start'" in js and "source.open ? '?' : ''" in js
    # The writer and the second reader are told what such a lesson is.
    assert 'When the brief has "mode": "from_start"' in (ENGINE / 'prompts' / 'writer.md').read_text()
    assert 'When the brief has "mode": "from_start"' in (ENGINE / 'prompts' / 'review.md').read_text()


def test_an_unanswered_problem_is_taught_only_when_code_re_works_its_answer_key():
    empty = page(item('1', 'Area of a 5 by 3 rectangle =', '', ''))
    # A key with no arithmetic to re-work is not enough.
    result, adapter = make(copy.deepcopy(empty), adapter=FakeAdapter(answer='15', check=''), when_unanswered=True)
    assert result.outcome == 'nothing_to_teach' and adapter.calls == ['key']
    assert any('no answer key that code can re-work' in note for note in result.notes)
    # A key whose arithmetic does not hold, or whose answer is not what its own working gives, is never taught from.
    result, adapter = make(copy.deepcopy(empty), adapter=FakeAdapter(answer='15', check='5 × 3 = 16'), when_unanswered=True)
    assert result.outcome == 'nothing_to_teach' and adapter.calls == ['key']
    result, adapter = make(copy.deepcopy(empty), adapter=FakeAdapter(answer='16', check='5 × 3 = 15'), when_unanswered=True)
    assert result.outcome == 'nothing_to_teach' and adapter.calls == ['key']


def test_a_page_is_taught_from_a_miss_or_a_right_answer_before_a_problem_with_no_answer():
    keys = {'Area of a 5 by 3 rectangle =': ('15', '5 × 3 = 15'), 'Area of a 2 by 4 rectangle =': ('8', '2 × 4 = 8')}
    # A right answer comes first.
    found = page(item('1', 'Area of a 5 by 3 rectangle =', '', ''), item('2', 'Area of a 2 by 4 rectangle =', '8', 'right'))
    result, adapter = make(copy.deepcopy(found), adapter=ByProblem(keys), when_all_right=True, when_unanswered=True)
    assert result.ok and result.brief['mode'] == 'got_it' and result.brief['item']['n'] == '2' and adapter.calls == ['key', 'write', 'review']
    # When the right answer does not hold up (the key says 8, the child wrote 9), the problem with no answer is worked out instead.
    found = page(item('1', 'Area of a 5 by 3 rectangle =', '', ''), item('2', 'Area of a 2 by 4 rectangle =', '9', 'right'))
    result, adapter = make(copy.deepcopy(found), adapter=ByProblem(keys), when_all_right=True, when_unanswered=True)
    assert result.ok and adapter.calls == ['key', 'key', 'write', 'review']
    assert [entry['problem'] for entry in adapter.sent[1]] == ['Area of a 5 by 3 rectangle =']   # only the unanswered one is asked about the second time
    assert result.brief['mode'] == 'from_start' and result.brief['item']['n'] == '1'
    # A miss comes before both, as always.
    found = page(item('1', 'Area of a 5 by 3 rectangle =', '', ''), item('2', 'Area of a 2 by 4 rectangle =', '7', 'not right'))
    result, adapter = make(copy.deepcopy(found), adapter=ByProblem(keys), when_all_right=True, when_unanswered=True)
    assert result.ok and 'mode' not in result.brief and result.brief['item']['n'] == '2'


def test_findings_ask_about_problems_with_no_answer_only_when_nothing_else_can_be_taught(family, security_context):
    child, _ = family
    nothing_answered = upload(security_context, child, [
        ('Area of a 5 by 3 rectangle =', None, 'ungraded', SKILL),
        ('Area of a 2 by 4 rectangle =', '8', 'ungraded', SKILL, {'status': 'unclear'}),
        ('Area of a 3 by 3 rectangle =', None, 'ungraded', SKILL, {'unsure': True}),
        ('Area of a 4 by 4 rectangle =', None, 'ungraded', SKILL, {'conflict': 1}),
        ('Alex has a 4 by 2 garden. What is its area?', None, 'ungraded', SKILL),
        ('Area of a 9 by 2 rectangle =', '11', 'ungraded', SKILL),
    ])
    with_a_right_answer = upload(security_context, child, [('Area of a 5 by 3 rectangle =', None, 'ungraded', SKILL), ('Area of a 2 by 4 rectangle =', '8', 'correct', SKILL)])
    with security_context.db.transaction() as conn:
        off = findings.page_findings(conn, child['id'], nothing_answered, when_all_right=True)
        on = findings.page_findings(conn, child['id'], nothing_answered, when_all_right=True, when_unanswered=True)
        right_first = findings.page_findings(conn, child['id'], with_a_right_answer, when_all_right=True, when_unanswered=True)
    assert not any(entry['ask'] for entry in off['items']) and 'mode' not in off
    # Only a clearly read problem with no answer that could be read, no teacher's mark and no name in it is asked about.
    # Whatever the child may have written on the unclear one is left out of the request.
    assert on['mode'] == 'from_start'
    asked = [entry for entry in on['items'] if entry['ask']]
    assert [entry['problem'] for entry in asked] == ['Area of a 5 by 3 rectangle =', 'Area of a 2 by 4 rectangle =']
    assert all(entry['kid_answer'] == '' and entry['kid_work'] == '' and entry['unsure'] == '' for entry in asked)
    assert [entry['child_wrote'] for entry in findings.key_request(on)] == ['', '']
    assert findings.engine_findings(on)['mode'] == 'from_start' and 'open_ok' not in findings.engine_findings(on)['items'][0]
    # A page with a right answer is taught from it, as before.
    assert right_first['mode'] == 'got_it' and [entry['marked'] for entry in right_first['items'] if entry['ask']] == ['right']


def test_a_child_with_no_answers_on_their_page_still_gets_a_lesson(family, security_context, lessons_on, capsys, monkeypatch):
    child, client = family
    adapter = stand_ins()   # its answer key says 15 for 5 × 3
    nothing_answered = upload(security_context, child, [('Area of a 5 by 3 rectangle =', None, 'ungraded', SKILL)])
    assert ask(client, nothing_answered).json() == {'queued': True, 'state': 'building'}
    assert adapter.calls == ['key', 'write', 'review'] and suggestion(client, nothing_answered)['state'] == 'ready'
    with security_context.db.transaction() as conn:
        outcome = json.loads(conn.execute('SELECT outcome_json FROM lesson_jobs WHERE upload_id=?', (nothing_answered,)).fetchone()[0])
    assert outcome['code'] == 'built' and outcome['fromUnanswered'] is True and 'fromRightAnswer' not in outcome
    assert 'from=unanswered' in capsys.readouterr().out
    # The parent's list says where it came from.
    picker(client); unlock(client)
    history = client.get(f"/api/lessons/parent/{child['id']}/history").json()
    entry = history['lessons'][0]
    assert (history['total'], history['watched']) == (1, 0)
    assert entry['fromUnanswered'] is True and entry['fromRightAnswer'] is False
    # Switched off, such a page gets no lesson and no model call, as before.
    monkeypatch.setenv('SIDEKICK_LESSONS_WHEN_UNANSWERED', 'false')
    select_child(client, child['id'])
    calls = len(adapter.calls)
    another = upload(security_context, child, [('Area of a 2 by 4 rectangle =', None, 'ungraded', SKILL)])
    assert ask(client, another).json() == {'queued': False, 'state': 'none', 'reason': 'nothing_to_teach'} and len(adapter.calls) == calls



# ------------------------------------------------------------------ the child's home screen

def test_a_child_sees_their_own_lessons_on_their_home_screen(family, security_context, lessons_on, monkeypatch):
    child, client = family
    stand_ins(FakeAdapter(scripts=[script() for _ in range(4)]))
    made = []
    for _ in range(4):
        upload_id = upload(security_context, child)
        ask(client, upload_id)
        made.append(suggestion(client, upload_id)['lesson']['id'])
        security_context.clock.advance(5)
    # Watch the newest one to the end.
    view = client.get(f'/api/lessons/kid/{made[-1]}').json()
    body = {'token': view['messageToken'], 'key': key(), 'result': {'turns': [{'type': 'choose', 'tries': 0}], 'ms': 60_000, 'whole': True}}
    assert mutate(client, 'POST', f'/api/lessons/kid/{made[-1]}/finish', json=body).json() == {'ok': True}
    shown = client.get('/api/lessons/kid/practice').json()
    assert shown['enabled'] is True and len(shown['items']) == 3
    # Lessons not watched yet come first; the one watched comes after them, if it fits.
    assert [entry['watched'] for entry in shown['items']] == [False, False, False]
    assert made[-1] not in [entry['id'] for entry in shown['items']]
    assert all(entry['title'] == AREA['title'] and entry['minutes'] >= 1 and 'Number 4' in entry['problem'] for entry in shown['items'])
    # It says which lesson, never how a skill is going.
    assert set(shown['items'][0]) == {'id', 'title', 'skill', 'problem', 'minutes', 'watched'}

    # A parent's session cannot ask as a child, and another child of the family sees none of them.
    picker(client); unlock(client)
    assert client.get('/api/lessons/kid/practice').status_code == 403
    sibling = create_child(client, 'Sam').json()
    select_child(client, sibling['id'])
    assert client.get('/api/lessons/kid/practice').json() == {'enabled': True, 'items': []}

    # Switched off, the home screen shows no lessons.
    select_child(client, child['id'])
    monkeypatch.setenv('SIDEKICK_LESSONS_ENABLED', 'false')
    assert client.get('/api/lessons/kid/practice').json() == {'enabled': False, 'items': []}


def test_a_watched_lesson_is_offered_again_when_there_is_room(family, security_context, lessons_on):
    child, client = family
    stand_ins()
    upload_id = upload(security_context, child)
    ask(client, upload_id)
    lesson_id = suggestion(client, upload_id)['lesson']['id']
    view = client.get(f'/api/lessons/kid/{lesson_id}').json()
    body = {'token': view['messageToken'], 'key': key(), 'result': {'turns': [], 'ms': 30_000, 'whole': True}}
    mutate(client, 'POST', f'/api/lessons/kid/{lesson_id}/finish', json=body)
    items = client.get('/api/lessons/kid/practice').json()['items']
    assert [(entry['id'], entry['watched']) for entry in items] == [(lesson_id, True)]



# ------------------------------------------------------------------ the parent portal

def test_a_parent_sees_each_lesson_and_how_it_was_watched_and_can_watch_it(family, security_context, lessons_on, client_factory):
    child, client = family
    upload_id = upload(security_context, child)
    stand_ins()
    ask(client, upload_id)
    lesson_id = suggestion(client, upload_id)['lesson']['id']
    view = client.get(f'/api/lessons/kid/{lesson_id}').json()
    path = f"/api/lessons/parent/{child['id']}"
    # A child's session cannot read the parent's list.
    assert client.get(path + '/history').status_code == 403 and client.get(f'{path}/{lesson_id}/frame').status_code == 403
    picker(client); unlock(client)
    made = client.get(path + '/history').json()
    assert made['enabled'] is True and len(made['lessons']) == 1
    entry = made['lessons'][0]
    assert entry['id'] == lesson_id and entry['title'] == AREA['title'] and entry['skill'] and 'Number 4' in entry['problem']
    assert entry['uploadId'] == upload_id and entry['watched'] == 0 and entry['lastWatchedAt'] is None and entry['fromRightAnswer'] is False

    # The child watches it to the end: two turns, the first on the first try.
    select_child(client, child['id'])
    body = {'token': view['messageToken'], 'key': key(), 'result': {'turns': [{'type': 'choose', 'tries': 0}, {'type': 'number', 'tries': 2}], 'ms': 125_000, 'whole': True}}
    assert mutate(client, 'POST', f'/api/lessons/kid/{lesson_id}/finish', json=body).json() == {'ok': True}
    picker(client); unlock(client)
    entry = client.get(path + '/history').json()['lessons'][0]
    assert entry['watched'] == 1 and entry['lastWatchedAt'] and entry['fromStart'] is True and entry['minutesWatched'] == 2
    assert entry['turns'] == 2 and entry['firstTry'] == 1

    # The parent can watch it too. Their frame has a token of its own and no button at the end, so their watch is never
    # kept as the child's.
    assert client.get(f'{path}/{lesson_id}').json() == {**{k: entry[k] for k in ('id', 'title', 'skill', 'problem', 'minutes')},
                                                         'uploadId': upload_id, 'practiceTestId': None, 'frameVersion': 'lesson-1'}
    page = client.get(f'{path}/{lesson_id}/frame')
    assert page.status_code == 200 and 'sandbox allow-scripts' in page.headers['content-security-policy']
    assert view['messageToken'] not in page.text and '"next":null' in page.text and 'Alex' not in page.text
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM lesson_views').fetchone()[0] == 1

    # Another family can see none of it, a sibling's id does not reach it, and signed out is signed out.
    sibling = create_child(client, name='Sam').json()
    assert client.get(f"/api/lessons/parent/{sibling['id']}/history").json()['lessons'] == []
    assert client.get(f"/api/lessons/parent/{sibling['id']}/{lesson_id}").status_code == 404
    other = client_factory()
    signup(other, 'other@example.test'); setup_pin(other); unlock(other)
    for url in (path + '/history', f'{path}/{lesson_id}', f'{path}/{lesson_id}/frame'):
        assert other.get(url).status_code == 404
    assert client_factory().get(f'{path}/{lesson_id}/frame').status_code == 401


def test_a_lesson_taken_one_step_further_is_marked_so_for_the_parent(family, security_context, lessons_on):
    child, client = family
    all_right = upload(security_context, child, [('Area of a 5 by 3 rectangle =', '15', 'correct', SKILL)])
    stand_ins()
    ask(client, all_right)
    picker(client); unlock(client)
    entry = client.get(f"/api/lessons/parent/{child['id']}/history").json()['lessons'][0]
    assert entry['fromRightAnswer'] is True


# ------------------------------------------------------------------ what the lesson is about (backend/lessons/need.py)

SOUP = ('Soup is shared equally: 8 pounds among 5 shelters. Then each shelter gets 1 1/4 pounds more. How much does each shelter have?', '4 1/4')
SOUP_KEY = '8 ÷ 5 + 1 1/4 = 2 17/20'
ADDING = '5.NF.A.2-1'    # "Solve add and subtract fraction word problems", what the question is sorted under
SHARING = '5.NF.B.3-2'   # "Solve sharing problems with fraction answers", what the child needs


def test_every_mistake_code_knows_has_words_a_child_can_read():
    source = Path(intake.__file__).read_text(encoding='utf-8')
    import re
    slips = set(re.findall(r"\(?'([a-z]+(?:_[a-z]+)+)', f?'([a-z][^']+)'", source)) - {('', '')}
    slips = {(name, words) for name, words in slips if ' ' in words}
    assert len(slips) > 40
    for name, words in sorted(slips):
        label = need.label_for((name, words), 'How much does each one get?')
        assert label and 5 < len(label) <= 40 and label[0].isupper() and not label.endswith('.'), (name, words, label)
        for bad in [*catalog.RULES['never_say'], '—', '–', '_', '{', 'instead']:
            assert bad not in label.lower(), label
    # An operation swapped for another in a word problem, whichever two they are.
    for used in intake.SIGN.values():
        for needed in intake.SIGN.values():
            if used != needed:
                assert need.label_for((f'{used[0]}_instead', f'{used[0]} where the problem needs {needed[1]} (worked 8 - 5)'), '')
    assert need.label_for(('subtracted_instead', 'subtracted where the problem needs dividing (x)'), 'How many bags of 5 can they fill?') == 'Dividing, not taking away'
    halves = need.slips_in('1/2 + 1/4 =', '2/6')[0], need.slips_in('1/5 + 2/5 =', '3/10')[0]
    assert need.label_for(halves[0], '1/2 + 1/4 =') == 'Make the pieces the same size first' and need.label_for(halves[1], '1/5 + 2/5 =') == 'Count the pieces, keep their size'


def test_a_known_mistake_names_the_need_and_an_unknown_one_leaves_the_question_skill():
    rows = intake.skill_rows()
    slips = need.slips_in(*SOUP, '2 17/20', SOUP_KEY)
    told = need.describe(rows[ADDING], slips, SOUP[0], SOUP_KEY)
    assert told['label'] == 'Sharing equally, not taking away' and told['skillId'] == SHARING and told['slip'].startswith('subtracted where the problem needs dividing')
    # A child who shares right but adds wrong is told about that instead, and an unknown mistake changes nothing.
    assert need.describe(rows[ADDING], [], SOUP[0], SOUP_KEY) == {'skillId': ADDING, 'label': rows[ADDING]['subskill'], 'slip': None}
    # A question already sorted under the operation it needed keeps its own skill.
    whole = need.slips_in('24 stickers are shared by 4 friends. How many does each get?', '20', '6', '24 ÷ 4 = 6')
    assert need.describe(rows['3.OA.A.3-1'], whole, '24 stickers are shared by 4 friends.', '24 ÷ 4 = 6')['skillId'] == '3.OA.A.3-1'
    assert need.describe(rows['2.OA.A.1-1'], whole, '24 stickers are shared by 4 friends.', '24 ÷ 4 = 6')['skillId'] == '3.OA.A.2-1'
    for skill in ('5.NF.B.7-3', '6.NS.A.1-3', '5.NBT.B.7-3', '5.NF.B.3-2', '3.OA.A.2-1', '3.OA.A.2-2', '5.NF.B.6-1', '5.NBT.B.7-2', '3.OA.A.3-1'):
        assert skill in rows


def test_a_lesson_beside_the_known_mistake_is_sent_back_and_one_with_no_known_mistake_is_not():
    # 16 for a 5 by 3 rectangle is its edge, so code knows the mistake, and question 3 stops the lesson.
    off = 'part 6: the trick is about counting, not about the space inside'
    result, adapter = make(adapter=FakeAdapter([script(), script()], [must(off, question=3)]))
    assert result.ok and adapter.calls == ['key', 'write', 'review', 'repair:review', 'review'] and adapter.told == [['must fix: ' + off]]
    assert result.lesson['need'] == {'skillId': SKILL, 'label': 'The space inside, not the edge', 'slip': result.brief['slip']['confirmed_by_code'][0]}
    assert adapter.sent[1]['brief']['need']['label'] == 'The space inside, not the edge'
    # 14 is no mistake code knows: the same note is only polish, as before.
    unknown = page(item('4', 'Area of a 5 by 3 rectangle =', '14', 'not right'))
    result, adapter = make(unknown, adapter=FakeAdapter([script(), script()], [must(off, question=3)]))
    assert result.ok and adapter.calls == ['key', 'write', 'review', 'repair:polish', 'review'] and result.lesson['need']['slip'] is None
    # A lesson that starts from a right answer is about no mistake at all.
    result, _ = make(page(item('5', 'Area of a 5 by 3 rectangle =', '15', 'right')), when_all_right=True)
    assert result.ok and 'need' not in result.lesson


def test_a_mistake_about_another_skill_brings_that_skills_pieces_to_the_writer():
    found = page(item('3', *SOUP, 'not right', skill=ADDING))
    result, adapter = make(found, adapter=FakeAdapter(answer='2 17/20', check=SOUP_KEY))
    brief = adapter.sent[1]['brief']
    assert brief['need'] == {'skillId': SHARING, 'label': 'Sharing equally, not taking away', 'slip': brief['slip']['confirmed_by_code'][0]}
    first = coverage.suggest(intake.skill_rows()[SHARING])[0]
    assert list(brief['pieces']['suggested'])[:len(first)] == first and brief['skill']['subskill_id'] == ADDING


def keep_key(security, upload_id, answer, check, problem=0):
    """Keep an answer key on one problem of an upload, as the background worker does while the page is checked."""
    with security.db.transaction() as conn:
        ref = conn.execute('SELECT id FROM homework_problems WHERE upload_id=? ORDER BY problem_order LIMIT 1 OFFSET ?', (upload_id, problem)).fetchone()['id']
        conn.execute('UPDATE homework_problems SET lesson_key_json=? WHERE id=?', (json.dumps({'item': {'id': ref, 'answer': answer, 'check': check, 'slip': ''}, 'at': 0}), ref))
    return ref


def test_the_one_need_of_an_upload_follows_the_mistake_before_and_after_its_lesson(family, security_context, lessons_on, clock):
    child, client = family

    def asked(upload_id):
        with security_context.db.transaction() as conn:
            return service.need_for_upload(conn, upload_id, clock.now())

    upload_id = upload(security_context, child, [('1/2 + 1/4 =', '3/4', 'correct', '5.NF.A.1-1'), (*SOUP, 'incorrect', ADDING)])
    # Before any answer key: the missed question, and nothing known about why yet.
    before = asked(upload_id)
    assert before['skillId'] == ADDING and before['slip'] is None and before['settled'] is True
    with security_context.db.transaction() as conn:
        conn.execute('UPDATE homework_problems SET lesson_key_json=? WHERE id=?', (json.dumps({'pending': clock.now()}), before['problemId']))
    assert asked(upload_id)['settled'] is False   # a key is on its way: the mistake may still turn out to be known
    ref = keep_key(security_context, upload_id, '2 17/20', SOUP_KEY, problem=1)
    known = asked(upload_id)
    assert known == {'skillId': SHARING, 'label': 'Sharing equally, not taking away', 'slip': known['slip'], 'problemId': ref, 'settled': True}
    # The lesson says the same thing on its card, and the evidence stays on the question's own skill.
    stand_ins(FakeAdapter(answer='2 17/20', check=SOUP_KEY))
    ask(client, upload_id)
    assert suggestion(client, upload_id)['lesson']['skill'] == 'Sharing equally, not taking away' and asked(upload_id) == known
    with security_context.db.transaction() as conn:
        stored = conn.execute('SELECT * FROM lessons').fetchone()
        assert stored['subskill_id'] == ADDING
        # A lesson stored before lessons kept their need is read the same way, from the problem it was made for.
        old = json.loads(stored['lesson_json'])
        old.pop('need')
        conn.execute('UPDATE lessons SET lesson_json=?', (json.dumps(old),))
    assert asked(upload_id) == known and suggestion(client, upload_id)['lesson']['skill'] == 'Sharing equally, not taking away'
    # Nothing missed, not read yet, or not there at all: no need to follow.
    assert asked(upload(security_context, child, [('Area of a 2 by 4 rectangle =', '8', 'correct', SKILL)])) is None
    assert asked(upload(security_context, child, state='processing')) is None and asked('not-an-upload') is None


# ------------------------------------------------------------------ nothing on the screen but words for a child

def test_words_meant_for_a_computer_never_reach_the_screen():
    for lesson in SHIPPED.values():
        assert checks.shown_errors(checks.normalise(copy.deepcopy(lesson))) == []
    for change, said in (({'title': 'Number {n}, together'}, 'never see'), ({'trick': 'Fill it — then count.'}, 'dash'), ({'end': 'You did it!.'}, 'twice'), ({'sub': 'undefined'}, 'never see')):
        assert any(said in line for line in checks.shown_errors(checks.normalise(script(**change)))), change
    # The words on a turn card and on the board are read too, and a word that is really math is fine.
    source = script()
    turn = next(step['turn'] for part in source['parts'] for step in part['steps'] if step.get('turn', {}).get('type') == 'choose')
    turn['ask'], turn['options'][0]['t'] = 'Is the slope undefined?', '${answer}'
    assert [line for line in checks.shown_errors(checks.normalise(source))] == ['part 3: a word on the board has text a child should never see: "${answer}"']
    # A lesson for a child is held to it, and an older title is tidied on its card.
    brief = make()[0].brief
    assert any('"title" has a dash' in line for line in build.check(script(title='Number 4 — together'), brief)[1])


# ------------------------------------------------------------------ the family's lessons for today

def used_today(security, clock):
    with security.db.transaction() as conn:
        account = conn.execute('SELECT account_id FROM kid_profiles').fetchone()['account_id']
        return library.today(conn, account, clock.now()), library.left_today(conn, account, clock.now())


def test_a_lesson_that_did_not_work_out_gives_its_place_back_but_not_without_end(family, security_context, lessons_on, monkeypatch, clock):
    child, client = family
    monkeypatch.setenv('SIDEKICK_LESSON_BUILDS_PER_DAY', '2')
    stand_ins(FakeAdapter([script(facts=['2 + 2 = 5'])] * 40))   # never passes the checks
    for made in range(1, 5):
        assert ask(client, upload(security_context, child)).json()['queued'], made
        assert used_today(security_context, clock)[0] == (0, made)
    # Four tries for two lessons: enough for one day, however many pages come in.
    assert used_today(security_context, clock)[1] == 0
    assert ask(client, upload(security_context, child)).json() == {'queued': False, 'state': 'none', 'reason': 'daily_limit'}
    clock.advance(DAY)
    assert used_today(security_context, clock) == ((0, 0), 2)


def test_one_lesson_waits_for_tomorrow_the_latest_one_asked_for(family, security_context, lessons_on, monkeypatch, clock):
    child, client = family
    monkeypatch.setenv('SIDEKICK_LESSON_BUILDS_PER_DAY', '1')
    stand_ins(FakeAdapter([script(), script()]))
    first, second, third = (upload(security_context, child) for _ in range(3))
    assert ask(client, first).json()['queued']
    for page_id in (second, third, third):   # asked twice: still one
        assert ask(client, page_id).json()['reason'] == 'daily_limit'
    with security_context.db.transaction() as conn:
        assert [row['upload_id'] for row in conn.execute("SELECT * FROM lesson_jobs WHERE status='queued'")] == [third]
    # A lesson that was turned down is not one that waits, and asking about it never costs the waiting one its place.
    turned_down = upload(security_context, child)
    with security_context.db.transaction() as conn:
        library.enqueue(conn, child['id'], turned_down, clock.now())
        library.close_job(conn, library.job_for(conn, turned_down, clock.now())['id'], clock.now(), 'failed', outcome={'code': 'not_verified'})
    assert ask(client, turned_down).json() == {'queued': False, 'state': 'none'} and suggestion(client, turned_down)['reason'] is None
    assert suggestion(client, third)['reason'] == 'daily_limit'
    # On the new day the child's home starts it when no separate worker is there to.
    clock.advance(DAY)
    assert client.get('/api/lessons/kid/practice').status_code == 200
    assert suggestion(client, third)['state'] == 'ready'


def test_the_day_is_the_familys_day_not_the_last_24_hours(family, security_context, lessons_on, monkeypatch, clock):
    from backend.gap.config import CONFIG
    child, client = family
    monkeypatch.setenv('SIDEKICK_LESSON_BUILDS_PER_DAY', '1')
    stand_ins(FakeAdapter([script(), script()]))
    while CONFIG.date(clock.now() + 3600) == CONFIG.date(clock.now()):   # to the last hour of the day
        clock.advance(3600)
    assert ask(client, upload(security_context, child)).json()['queued'] and used_today(security_context, clock)[1] == 0
    clock.advance(3600)
    assert used_today(security_context, clock) == ((0, 0), 1)   # "tomorrow" is true the next morning


def test_no_answer_key_is_made_once_todays_lessons_are_used_up(family, security_context, lessons_on, monkeypatch, clock):
    from backend.lessons import earlykey
    child, client = family
    monkeypatch.setenv('SIDEKICK_LESSON_BUILDS_PER_DAY', '1')
    stand_ins()
    adapter = FakeAdapter()
    page_id = upload(security_context, child)
    with security_context.db.transaction() as conn:
        ref = conn.execute('SELECT id FROM homework_problems WHERE upload_id=? ORDER BY problem_order', (page_id,)).fetchone()['id']
    ask(client, upload(security_context, child))
    run(earlykey.work(security_context, child['id'], page_id, ref, make=lambda: adapter))
    assert adapter.calls == []
    clock.advance(DAY)
    run(earlykey.work(security_context, child['id'], page_id, ref, make=lambda: adapter))
    assert adapter.calls == ['key']


# ------------------------------------------------------------------ a page a grown-up sent in (backend/lessons/after_upload.py)

def sent_by(security, upload_id, who):
    with security.db.transaction() as conn:
        conn.execute('UPDATE homework_uploads SET sent_by=? WHERE id=?', (who, upload_id))
    return upload_id


def as_parent(client, child, path):
    picker(client); unlock(client)
    response = client.get(path)
    select_child(client, child['id'])
    assert response.status_code == 200, response.text
    return response.json()


def test_the_childs_home_leads_back_to_a_page_they_just_sent_in(family, security_context, clock):
    child, client = family
    look = lambda: client.get('/api/lessons/kid/own-page').json()['page']
    assert look() is None
    page_id = sent_by(security_context, upload(security_context, child, state='processing'), 'kid')
    assert look() == {'uploadId': page_id, 'state': 'reading'}
    with security_context.db.transaction() as conn:
        conn.execute("UPDATE homework_uploads SET state='completed',stage='completed',updated_at=? WHERE id=?", (clock.now(), page_id))
    assert look() == {'uploadId': page_id, 'state': 'ready'}
    clock.advance(after_upload.OWN_PAGE_SECONDS + 1)
    assert look() is None
    # A grown-up's page has a card of its own, and one that could not be read has nothing to lead to.
    sent_by(security_context, upload(security_context, child), 'parent')
    assert look() is None
    sent_by(security_context, upload(security_context, child, state='failed'), 'kid')
    assert look() is None


def test_a_page_a_grown_up_sent_gets_its_lesson_and_game_from_the_server_once(family, security_context, lessons_on, monkeypatch, clock):
    child, client = family
    monkeypatch.setenv('SIDEKICK_PROCESSING_MODE', 'worker')
    monkeypatch.setenv('SIDEKICK_GAMES_AUTOGENERATE', 'true')
    monkeypatch.setenv('SIDEKICK_GAMES_REQUIRE_APPROVAL', 'false')
    page_id = sent_by(security_context, upload(security_context, child), 'parent')
    for _ in range(3):   # however often it is started
        after_upload.start(security_context, child['id'], page_id)
    with security_context.db.transaction() as conn:
        assert [row['upload_id'] for row in conn.execute('SELECT * FROM lesson_jobs')] == [page_id]
        assert [row['subskill_id'] for row in conn.execute('SELECT * FROM game_jobs')] == [SKILL]
    path = f"/api/lessons/parent/{child['id']}/made/{page_id}"
    assert client.get('/api/lessons/kid/added').json() == {'page': {'uploadId': page_id, 'state': 'making', 'lesson': None}}
    assert as_parent(client, child, path) == {'name': 'Alex', 'lesson': {'state': 'making', 'id': None, 'title': None, 'watched': False}, 'game': {'state': 'making', 'title': None, 'played': False}}

    run(jobs.drain(security_context.db, clock, FakeAdapter(), voice.SilentVoice(), FakeRobot()))
    waiting = client.get('/api/lessons/kid/added').json()['page']
    assert waiting['state'] == 'lesson' and waiting['lesson']['title'] == AREA['title'] and waiting['uploadId'] == page_id
    # It is on the card, so the row under it does not offer the same lesson again.
    assert client.get('/api/lessons/kid/practice').json()['items'] == []
    parent = as_parent(client, child, path)
    assert parent['lesson'] == {'state': 'ready', 'id': waiting['lesson']['id'], 'title': AREA['title'], 'watched': False}
    # Watched to the end: the card has done its job (the game is still being made, so it says so), and the parent sees it.
    view = client.get(f"/api/lessons/kid/{waiting['lesson']['id']}").json()
    body = {'token': view['messageToken'], 'key': key(), 'result': {'turns': [], 'ms': 1000, 'whole': True}}
    assert mutate(client, 'POST', f"/api/lessons/kid/{view['id']}/finish", json=body).status_code == 200
    assert client.get('/api/lessons/kid/added').json()['page']['state'] == 'making'
    assert [item['id'] for item in client.get('/api/lessons/kid/practice').json()['items']] == [view['id']]
    assert as_parent(client, child, path)['lesson']['watched'] is True


def test_a_server_without_a_worker_makes_the_lesson_and_the_game_itself(family, security_context, lessons_on, monkeypatch, clock):
    """How the live app runs: one server, no separate worker, and nobody at the child's page."""
    from types import SimpleNamespace
    from backend.games import jobs as game_jobs
    child, _ = family
    monkeypatch.setenv('SIDEKICK_PROCESSING_MODE', 'inline')
    monkeypatch.setenv('SIDEKICK_GAMES_AUTOGENERATE', 'true')
    for name in ('SIDEKICK_UPLOADS_PER_DAY', 'SIDEKICK_MODEL_CALLS_PER_DAY', 'SIDEKICK_GAME_BUILDS_PER_DAY', 'SIDEKICK_STORAGE_MB_PER_FAMILY', 'SIDEKICK_PENDING_UPLOADS_PER_FAMILY'):
        monkeypatch.delenv(name, raising=False)   # as they are on a server
    monkeypatch.setenv('SIDEKICK_GAMES_REQUIRE_APPROVAL', 'false')
    lessons, games, real = [], [], jobs.drain

    async def make_lessons(db, clock):
        lessons.append(await real(db, clock, FakeAdapter([script(), script()]), voice.SilentVoice(), FakeRobot()))

    async def make_games(db, clock):
        games.append(1)
    monkeypatch.setattr(jobs, 'drain', make_lessons)
    monkeypatch.setattr(game_jobs, 'drain', make_games)

    async def send(page_id):
        after_upload.start(security_context, child['id'], page_id)
        while after_upload._TASKS:   # one may start another
            await asyncio.gather(*after_upload._TASKS)
    monkeypatch.setattr(after_upload, 'ASK_AGAIN_SECONDS', .01)
    # In development and in tests the child's page starts them, so nothing calls a real model by surprise.
    first = sent_by(security_context, upload(security_context, child), 'parent')
    run(send(first))
    assert not lessons and not games
    monkeypatch.setattr(security_context, 'settings', SimpleNamespace(**{**vars(security_context.settings), 'app_env': 'production'}))
    run(send(sent_by(security_context, upload(security_context, child), 'parent')))
    assert lessons == [2] and games == [1]   # the one that was waiting is made too
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM lessons').fetchone()[0] == 2

    # A lesson kept for the next day is made on the next day, also when no child is there to ask.
    monkeypatch.setenv('SIDEKICK_LESSON_BUILDS_PER_DAY', '2')
    run(send(sent_by(security_context, upload(security_context, child), 'parent')))
    monkeypatch.setattr(after_upload, 'LOOK_SECONDS', .01)
    monkeypatch.setattr(after_upload, 'FIRST_LOOK_SECONDS', .01)

    async def a_while():
        task = asyncio.create_task(after_upload.tend(security_context))
        await asyncio.sleep(.5)
        task.cancel()
    lessons.clear()
    run(a_while())
    assert lessons and not any(lessons)
    clock.advance(DAY)
    run(a_while())
    assert sum(lessons) == 1


def test_the_card_on_the_childs_home_is_only_for_a_grown_ups_page_and_never_stays_for_nothing(family, security_context, lessons_on, clock):
    child, client = family
    own = upload(security_context, child)
    stand_ins()
    ask(client, own)
    assert client.get('/api/lessons/kid/added').json() == {'page': None}   # from before this was kept: nobody knows who sent it
    sent_by(security_context, own, 'kid')
    assert client.get('/api/lessons/kid/added').json() == {'page': None}
    # Still being read: the child hears that it is there.
    reading = sent_by(security_context, upload(security_context, child, state='processing'), 'parent')
    assert client.get('/api/lessons/kid/added').json()['page']['state'] == 'making'
    # Could not be read, or nothing came of it: no card, and never a reason.
    sent_by(security_context, reading, 'kid')
    clock.advance(1)
    sent_by(security_context, upload(security_context, child, state='failed'), 'parent')
    assert client.get('/api/lessons/kid/added').json() == {'page': None}
    nothing = sent_by(security_context, upload(security_context, child, [('Which word has a long vowel?', 'cat', 'incorrect', 'RF.1.2-1')]), 'parent')
    after_upload.start(security_context, child['id'], nothing)
    assert client.get('/api/lessons/kid/added').json() == {'page': None}
    assert as_parent(client, child, f"/api/lessons/parent/{child['id']}/made/{nothing}")['lesson']['state'] == 'none'
    # A week later the page is no longer news.
    clock.advance(1)
    late = sent_by(security_context, upload(security_context, child), 'parent')
    after_upload.start(security_context, child['id'], late)
    assert client.get('/api/lessons/kid/added').json()['page']['uploadId'] == late
    with security_context.db.transaction() as conn:
        assert after_upload._added_page(conn, child['id'], clock.now() + (after_upload.SHOWN_DAYS + 1) * DAY) is None


def test_the_daily_limit_holds_for_a_grown_ups_page_too(family, security_context, lessons_on, monkeypatch, clock):
    child, client = family
    monkeypatch.setenv('SIDEKICK_LESSON_BUILDS_PER_DAY', '1')
    stand_ins(FakeAdapter([script(), script()]))
    ask(client, upload(security_context, child))
    page_id = sent_by(security_context, upload(security_context, child), 'parent')
    after_upload.start(security_context, child['id'], page_id)
    assert client.get('/api/lessons/kid/added').json()['page']['state'] == 'tomorrow'
    assert as_parent(client, child, f"/api/lessons/parent/{child['id']}/made/{page_id}")['lesson']['state'] == 'tomorrow'
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM lessons').fetchone()[0] == 1


def test_another_familys_page_is_never_shown_or_started(family, security_context, lessons_on, client_factory):
    child, client = family
    page_id = sent_by(security_context, upload(security_context, child), 'parent')
    after_upload.start(security_context, 'someone-else', page_id)
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM lesson_jobs').fetchone()[0] == 0
    path = f"/api/lessons/parent/{child['id']}/made/{page_id}"
    assert client.get(path).status_code == 403   # a child's session is not a parent's
    other = client_factory()
    signup(other, email='other@example.com'); setup_pin(other)
    unlock(other)
    sibling = create_child(other, name='Sam').json()
    assert other.get(path).status_code == 404 and other.get(f"/api/lessons/parent/{sibling['id']}/made/{page_id}").status_code == 404


# ------------------------------------------------------------------ the Sound button in the lesson bar

def in_browser(script_name, page_file, *args, timeout=300):
    """Run one of the browser scripts beside this file on a built lesson page, or skip where there is no Node or no browser."""
    if not lesson_robot.available():
        pytest.skip('Node.js is not available here')
    done = subprocess.run(['node', str(Path(__file__).with_name(script_name)), str(page_file), *args], cwd=str(frame.ROOT), capture_output=True, text=True, timeout=timeout)
    if done.returncode and 'Executable doesn' in done.stderr:
        pytest.skip('no browser here')
    assert done.returncode == 0, done.stderr[-800:]
    return json.loads(done.stdout)


def open_page(html, file):
    """A built lesson page without its own policy tag, so a test script can look inside it."""
    import re
    file.write_text(re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>', '', html), encoding='utf-8')
    return file


def test_sound_off_silences_a_lesson_shows_the_words_and_keeps_its_time(tmp_path):
    lesson = checked()
    sound = run(voice.voice_lesson(lesson, ToneVoice()))
    lesson['voiced'] = True
    html, _ = frame.build_document(lesson, frame.kit_bundle(lesson), sound)
    for seen in in_browser('lesson_sound.mjs', open_page(html, tmp_path / 'voiced.html')):
        on, off, later, mid, back = (seen[name] for name in ('on', 'off', 'later', 'mid', 'back'))
        assert seen['errors'] == [] and seen['box']['height'] >= 44 and seen['box']['x'] >= 0, seen['name']
        assert on['playing'] and not on['muted'] and on['button'] == 'true' and on['chimes'] == 3 and on['words'] == 'false'
        # Off: no voice, no chimes, the words are up, the app is told, and the line keeps its place in time.
        assert off['muted'] and off['button'] == 'false' and off['chimes'] == 0 and off['words'] == 'true' and off['shown'] == 'visible' and off['cap'] and later['sent'] == [False]
        assert later['pos'] > off['pos'] or later['clip'] != off['clip']
        assert mid['muted'] and mid['clip'] != off['clip']
        # On again in the middle of a line: heard from there, and the words go back to how the child had them.
        assert not back['muted'] and back['playing'] and back['clip'] == mid['clip'] and back['pos'] >= mid['pos'] and back['words'] == 'false' and seen['silent']['sent'] == [False, True] and back['chimes'] == 3
        # A device that never let the voice start: the words carry the lesson, in plain words, and a tap on Sound tries again.
        assert seen['lost']['sound'] is False and seen['lost']['button'] == 'false' and seen['lost']['words'] == 'true' and 'Tap Sound to try again' in seen['lost']['toast']
        assert seen['silent']['pos'] > seen['lost']['pos'] and seen['again']['sound'] and seen['again']['playing'] and seen['again']['toastHidden']
        # Yesterday's choice comes with the page.
        assert seen['told']['muted'] and seen['told']['button'] == 'false' and seen['told']['sub'].endswith('Sound is off, so the words will show.') and 'Turn your sound on' not in seen['told']['sub']


def test_stored_lessons_are_played_again_without_changing_anything(family, security_context, lessons_on, monkeypatch, capsys, clock):
    from types import SimpleNamespace
    from backend.lessons import __main__ as tools
    child, client = family
    stand_ins(FakeAdapter([script(), script()]))
    for _ in range(2):
        ask(client, upload(security_context, child))
        clock.advance(1)
    with security_context.db.transaction() as conn:
        newest, older = (row['id'] for row in conn.execute('SELECT id FROM lessons ORDER BY created_at DESC'))
        before = list(map(tuple, conn.execute('SELECT * FROM lessons')))
    played = []

    def play(html, nonce, *, modes=None):
        played.append(modes)
        off = [{'name': 'right_path_plays', 'ok': False, 'detail': 'turn 2 (tap): a child cannot finish it: there is nothing to tap'}] if len(played) == 1 else [{'name': 'help_path_fits', 'ok': False, 'detail': 'small words'}]
        return {'passed': False, 'checks': off, 'runs': []}
    monkeypatch.setattr(tools, '_security', lambda: security_context)
    monkeypatch.setattr(lesson_robot, 'play', play)
    assert tools._recheck(SimpleNamespace(only=None, limit=0, all=False)) == 1
    said = capsys.readouterr().out
    assert f'STUCK 1/2 {newest}' in said and 'a child cannot finish it' in said and f'ok    2/2 {older}' in said and '1 that a child cannot finish' in said
    assert 'Alex' not in said and played == [('right', 'help')] * 2   # how a lesson looks is not what this is about
    with security_context.db.transaction() as conn:
        assert list(map(tuple, conn.execute('SELECT * FROM lessons'))) == before


def test_the_server_asks_for_the_game_again_while_the_answer_key_is_being_worked_out(family, security_context, lessons_on, monkeypatch, capsys):
    from backend.games import service as games
    child, _ = family
    monkeypatch.setenv('SIDEKICK_PROCESSING_MODE', 'worker')
    monkeypatch.setattr(after_upload, 'ASK_AGAIN_SECONDS', .01)
    looks, asked = [], []

    def suggestion(security, kid_id, upload_id, active):
        looks.append(active.mode)
        return {'state': 'none', 'reason': 'analysis_pending' if len(looks) < 3 else None, 'canRequest': len(looks) >= 3}
    monkeypatch.setattr(games, 'suggestion', suggestion)
    monkeypatch.setattr(games, 'request_build', lambda *args: asked.append(args[2]) or {'queued': True, 'state': 'building'})
    page_id = upload(security_context, child)

    async def go():
        after_upload.start(security_context, child['id'], page_id)
        await asyncio.gather(*after_upload._TASKS)
    run(go())
    assert looks == ['kid'] * 3 and asked == [page_id]
    # Whatever goes off here is never the page's trouble, and its text is not logged.
    def broken(*args):
        raise RuntimeError('secret words')
    monkeypatch.setattr(games, 'suggestion', broken)
    monkeypatch.setattr(service, 'ask_for_lesson', broken)
    after_upload.start(security_context, child['id'], page_id)
    said = capsys.readouterr().out
    assert 'game=not_asked error=RuntimeError' in said and 'lesson=not_asked' in said and 'secret words' not in said


def test_a_page_cut_off_by_a_restart_offers_try_again_on_a_server_without_a_worker(family, security_context, lessons_on, monkeypatch):
    from backend import main
    child, client = family
    cut_off, fine = upload(security_context, child, state='processing'), upload(security_context, child)
    monkeypatch.setattr(after_upload, 'builds_here', lambda security: True)
    with security_context.db.transaction() as conn:   # and a game that was being built
        conn.execute("INSERT INTO game_jobs(id,subskill_id,status,lease_until,created_at,updated_at) VALUES('g1',?,'running',9e9,1,1)", (SKILL,))

    def game():
        with security_context.db.transaction() as conn:
            return conn.execute('SELECT status FROM game_jobs').fetchone()[0]

    async def start():
        async with main.lifespan(main.app):
            return any('tend' in str(task.get_coro()) for task in asyncio.all_tasks())
    before = getattr(main.app.state, 'security', None)
    main.app.state.security = security_context
    try:
        monkeypatch.setenv('APP_ENV', 'test')
        assert run(start()) is False   # development and tests are left alone
        assert client.get(f'/api/learning/kid/uploads/{cut_off}').json()['state'] == 'processing' and game() == 'running'
        monkeypatch.setenv('APP_ENV', 'production')
        assert run(start()) is True and game() == 'failed'
    finally:
        main.app.state.security = before
    page = client.get(f'/api/learning/kid/uploads/{cut_off}').json()
    assert page['state'] == 'failed' and page['working'] is False and page['error']['canRetry'] is True and 'Try again' in page['error']['message']
    assert client.get(f'/api/learning/kid/uploads/{fine}').json()['state'] == 'completed'


def test_a_keyword_ends_with_its_word_and_the_picks_name_real_pieces():
    def first(words):
        return coverage.suggest({'subject': 'Math', 'subskill': words, 'subskill_id': 'none'})[0][0]
    assert first('Find the center of the data') != 'coins' and first('Count cents and dollars') == 'coins'
    assert first('Order rational numbers') != 'doubleline' and first('Write a ratio') == 'doubleline'
    assert first('Solve 5x - 3 = 2x + 9 for the variable') == 'equation'
    assert not {piece for picks in coverage.PICKS.values() for piece in picks} - set(coverage.BUILT)
    assert coverage.PICKS['8.EE.C.7-2'] == ['equation'] and 'countboard' in coverage.PICKS['K.CC.B.5-1']


def test_behind_is_allowed_only_as_a_position_word():
    lesson = checks.normalise(copy.deepcopy(SHIPPED['area-inside']))

    def says(line):
        changed = copy.deepcopy(lesson)
        changed['parts'][0]['steps'].append({'say': line})
        return [error for error in checks.validate(checks.normalise(changed))[0] if 'behind' in error]
    assert says('The cat hides behind the box.') == [] and says('Now it is behind it.') == []
    assert says('You are behind.') and says('Behind means at the back.') and says('Nobody is behind on this.')


# ------------------------------------------------------------------ one more, alone, and a shape for each kind of mistake

def test_a_lesson_ends_with_one_new_problem_the_child_does_alone():
    whole = checks.normalise(script())
    assert checks.alone_errors(whole) == []

    def off(change):
        lesson = copy.deepcopy(script())
        change(lesson['parts'][-1]['steps'])
        return ' '.join(checks.alone_errors(checks.normalise(lesson)))
    at = next(index for index, step in enumerate(script()['parts'][-1]['steps']) if (step.get('turn') or {}).get('alone'))
    assert 'one new problem the child does alone' in off(lambda steps: steps.pop(at))
    assert 'new numbers' in off(lambda steps: steps[at]['turn'].update(ask='Area of a 5 by 3 rectangle = ?'))
    assert 'clear the board' in off(lambda steps: steps.pop(at - 2))
    assert 'no picture left' in off(lambda steps: steps[at]['turn'].update(type='tap', on='g'))
    taken_further = {**whole, 'source': {**whole['source'], 'right': True}}
    taken_further['parts'] = whole['parts'][:-1]
    assert checks.alone_errors(taken_further) == []   # its last part is a new problem already


def test_the_new_problem_is_asked_for_twice_and_never_costs_the_child_the_lesson():
    without = script()
    without['parts'][-1]['steps'] = [step for step in without['parts'][-1]['steps'] if not (step.get('turn') or {}).get('alone')]
    result, adapter = make(adapter=FakeAdapter([copy.deepcopy(without) for _ in range(4)]))
    assert result.outcome == 'built' and [call for call in adapter.calls if call.startswith('repair')] == ['repair:checks'] * 2
    assert all('one new problem the child does alone' in ' '.join(told) for told in adapter.told)


def test_the_shape_follows_the_kind_of_mistake_and_the_writer_hears_what_the_child_saw_last():
    source = (Path(intake.__file__).read_text() + Path(need.__file__).read_text())
    assert all(f"'{slip}'" in source for slips in need._SHAPE_OF.values() for slip in slips) and set(need._SHAPE_OF) < set(need.SHAPES)
    assert need.shape_for(need.slips_in('403 - 187 =', '384')[0])['name'] == 'blocks and paper'
    assert need.shape_for(need.slips_in('3/8 + 2/8 =', '5/16')[0])['name'] == 'does it fit'
    assert need.shape_for(('swap', 'subtracted where the problem needs dividing'))['name'] == 'what is the story asking'
    assert need.shape_for(('zeros_on_the_end', 'put zeros on the end')) is None
    found = page(item('4', '403 - 187 =', '384', 'not right', skill='3.NBT.A.2-3'))
    result, adapter = make({**found, 'recent': [{'skill': SKILL, 'picture': 'grid'}]}, FakeAdapter(answer='216', check='403 - 187 = 216'))
    brief = adapter.sent[1]['brief']
    assert brief['shape']['name'] == 'blocks and paper' and brief['recent'] == [{'skill': SKILL, 'picture': 'grid'}] and '384' not in json.dumps(brief['recent'])


def test_the_last_lessons_a_child_was_given_are_known_by_skill_picture_and_shape(family, security_context, lessons_on):
    child, client = family
    upload_id = upload(security_context, child)
    with security_context.db.transaction() as conn:
        assert library.recent(conn, child['id']) == []
    stand_ins()
    ask(client, upload_id)
    with security_context.db.transaction() as conn:
        assert library.recent(conn, child['id']) == [{'skill': SKILL, 'picture': 'grid', 'shape': 'does it fit'}]


# ------------------------------------------------------------------ one mistake in several problems of a page

WORDS = [('8 pounds of apples are shared equally among 4 friends. How many pounds does each one get?', '4', '2', '8 ÷ 4 = 2'),
         ('There are 6 bags with 5 pears in each bag. How many pears are there?', '11', '30', '6 × 5 = 30'),
         ('Mia had 20 stickers and gave 6 away. How many are left?', '26', '14', '20 - 6 = 14')]


def with_keys(context, upload_id, keys):
    with context.db.transaction() as conn:
        for row, (answer, check) in zip(conn.execute('SELECT id FROM homework_problems WHERE upload_id=? ORDER BY problem_order', (upload_id,)).fetchall(), keys):
            conn.execute('UPDATE homework_problems SET lesson_key_json=? WHERE id=?', (json.dumps({'item': {'id': row[0], 'answer': answer, 'check': check, 'slip': ''}, 'at': 0}), row[0]))


def shared(context, child, problems, keys=()):
    upload_id = upload(context, child, [(question, wrote, 'incorrect' if missed else 'correct', '3.OA.A.3-1') for question, wrote, missed in problems])
    with_keys(context, upload_id, keys)
    with context.db.transaction() as conn:
        return service.shared_mistake(conn, child['id'], upload_id), upload_id


def test_a_mistake_in_several_problems_is_said_once_to_the_parent(family, security_context):
    child, client = family
    said, upload_id = shared(security_context, child, [(question, wrote, True) for question, wrote, _, _ in WORDS], [(answer, check) for _, _, answer, check in WORDS])
    assert said == 'The math is right in 3 of these. Picking what to do is the tricky part.'
    mixed = [('5 1/4 - 2 3/4 =', '3 2/4', True), ('7 1/8 - 3 5/8 =', '4 4/8', True), ('6 1/3 - 2 2/3 =', '4 1/3', True), ('9 2/6 - 4 5/6 =', '5 3/6', True), ('3 1/4 + 2 1/4 =', '5 2/4', False)]
    said, upload_id = shared(security_context, child, mixed)
    assert said == 'The same thing came up in 4 problems: break open a whole when you need pieces.'
    unlock(client)
    assert client.get(f"/api/learning/parent/{child['id']}/uploads/{upload_id}").json()['sharedMistake'] == said
    assert 'sharedMistake' not in client.get(f'/api/learning/kid/uploads/{upload_id}').json()


def test_misses_that_have_nothing_in_common_get_no_sentence(family, security_context):
    child, _ = family
    assert shared(security_context, child, [('403 - 187 =', '384', True), ('5 1/4 - 2 3/4 =', '3 2/4', True), ('6 × 7 =', '40', True)])[0] is None
    assert shared(security_context, child, [('403 - 187 =', '384', True), ('6 × 7 =', '42', False)])[0] is None   # one miss is not a pattern
    assert shared(security_context, child, [('12 × 4 =', '50', True), ('9 × 3 =', '20', True)])[0] is None   # nothing code can name
    # A key that does not hold proves nothing about the child's answer.
    assert shared(security_context, child, [(question, wrote, True) for question, wrote, _, _ in WORDS], [('3', check) for *_, check in WORDS])[0] is None


def test_a_bare_number_under_round_to_the_nearest_ten_is_that_question(family, security_context):
    assert intake.with_directions('467', ['Round to the nearest ten.']) == 'Round 467 to the nearest ten'
    assert intake.with_directions('3) 1,467 ≈ ___', ['Round each number to the nearest hundred.']) == 'Round 1,467 to the nearest hundred'
    for left_alone, said in (('467', ['Part A: round to the nearest ten. Part B: round to the nearest hundred.']), ('467 + 12', ['Round to the nearest ten.']), ('467', ['Write the number in words.'])):
        assert intake.with_directions(left_alone, said) == left_alone
    child, _ = family
    upload_id = upload(security_context, child, [('467', '460', 'incorrect', '3.NBT.A.1-1', {'directions': 'Round to the nearest ten.'})])
    with security_context.db.transaction() as conn:
        found = findings.page_findings(conn, child['id'], upload_id)
    ref = found['items'][0]['ref']
    assert found['items'][0]['problem'] == 'Round 467 to the nearest ten'
    assert findings.apply_key(found, [{'id': ref, 'answer': '470', 'check': '467 ≈ 470', 'slip': ''}]) == [] and found['items'][0]['answer'] == '470' and not found['items'][0]['hold']
    assert need.slips_in(found['items'][0]['problem'], '460')[0][0] == 'rounded_down'


def test_a_child_can_type_a_fraction_or_a_mixed_number_in_a_lesson():
    typed = script()
    turn = next(step['turn'] for step in typed['parts'][-1]['steps'] if (step.get('turn') or {}).get('alone'))
    turn.update(ask='What is 1 + 1/2 = ?', right='1 1/2', proof='1 + 1/2 = 1 1/2')
    typed['facts'].append('1 + 1/2 = 1 1/2')
    lesson = checked(typed)
    html, nonce = frame.build_document(lesson, frame.kit_bundle(lesson))
    report = node_robot_or_skip(html, nonce)
    assert report['passed'], lesson_robot.failures(report)
