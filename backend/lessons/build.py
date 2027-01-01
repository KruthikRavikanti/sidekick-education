"""One lesson, start to finish: answer key -> what to teach -> script -> checks -> robot -> second reader -> voice.

Nothing a model writes is trusted until code has checked it:
  - the answer key's arithmetic is re-worked exactly, and the child's answer must differ from it
  - the script must pass the lesson checker (every fact, every turn's proof, every piece and action)
  - a robot plays the built page twice in a real browser, once the right way and once slipping first
  - a second model reads the finished lesson, with pictures of it, for what code cannot judge. Only something
    untrue, a wrong answer key, a discouraging word or (when code knows the child's mistake) a lesson or trick about
    something else stops a lesson, and so does a piece built for this very lesson that is not clear; polish notes get one rewrite, and a rewrite that comes back worse leaves the lesson
    as it was before it
  - every spoken line is listened back to and compared with its script
A lesson that fails any of these is not shown. The child's page then simply has no lesson card.

When no kit piece can picture the idea, the writer sends a kit request. A new piece is then built for it, tested by
the new-piece gate and added to the kit (newpiece.py), and the writer is asked again with it. Everything above
still applies to the lesson that uses it, and more: nobody has seen this piece yet, so the lesson also has to be clear
(what to tap, words for this grade, steps like the homework), and someone who sees only the picture has to be able to say what
to do. A piece whose first lesson never passes is taken out of the kit again.

The writer is told how the class does it when the page shows that (method.py), and the child's own grade (level.py).
"""
import asyncio
import copy
import re
import tempfile
from dataclasses import dataclass, field
from pathlib import Path

from backend.games.robot import RobotUnavailable

from . import findings as page, level, method, need, newpiece
from .config import FRESH_STARTS, MAX_ENTRY_ROUNDS, MAX_FIXES, MAX_REPAIRS, MAX_REWRITES
from .engine import checks, intake
from .engine.say import aloud
from .engine.kit import catalog, coverage
from .frame import kit_bundle, pieces_used
from .robot import failures, run_robot
from .voice import VoiceError, listen_back, voice_lesson


@dataclass
class LessonResult:
    outcome: str = 'not_verified'    # built | nothing_to_teach | kit_request | not_verified | voice_failed
    lesson: dict | None = None       # the checked script, with its clips and their timing
    bundle: str | None = None        # the kit pieces this lesson uses, frozen with it
    audio: dict | None = None        # {clip: mp3}; {} for a silent voice; None until recorded
    brief: dict | None = None
    report: dict | None = None
    review: dict | None = None
    kit_request: dict | None = None
    new_piece: str | None = None     # a piece built for this lesson and added to the kit
    doubted: set = field(default_factory=set)   # pieces built on the server that were found unclear in a try of this lesson
    shipped: dict | None = None      # the lesson handed to `ship` before its polish; result.lesson is it, or the polished one that replaces it
    notes: list = field(default_factory=list)
    history: list = field(default_factory=list)   # what went off on each try, for people looking into a failed build
    model_calls: int = 0
    robot_runs: int = 0
    voice: str = ''

    @property
    def ok(self):
        return self.outcome == 'built'


END_LETTERS = 50   # the line on a lesson's last card, beside its two buttons

# Goes in the brief of a lesson made from practice puzzles, so the writer and the second reader know where the problem is from.
PRACTICE_NOTE = ('This problem comes from a set of practice puzzles the child did on the screen, not from a page of schoolwork. Everything in the instructions '
                 'holds, but say "your puzzle" where they say "your page". Never mention a page, a worksheet, homework or paper.')
PRACTICE_START = ' The child has not seen this problem before: it is a new one on the same skill, to work out together. Never say it is one they did.'


def prepare(script, brief):
    """The writer's script with the parts code owns put in: its id, the child's own answer and the right answer
    (copied from the brief, so they cannot be changed), and the answer key's arithmetic among the facts."""
    lesson = copy.deepcopy(script)
    lesson['id'] = brief['lesson_id']
    for key in ('kid', 'next', 'clips', 'voiced'):
        lesson.pop(key, None)
    source = lesson.get('source') if isinstance(lesson.get('source'), dict) else {}
    source['kid_answer'], source['answer'] = str(brief['item'].get('kid_answer', '')), str(brief['item'].get('answer', ''))
    if brief.get('mode') == 'got_it':
        source['right'] = True   # the player shows the child's answer as right from the start, never in the miss colour
    else:
        source.pop('right', None)
    if brief.get('mode') == 'from_start':
        source['open'] = True    # no answer of the child's: the player shows a "?" to work out, never an empty miss
    else:
        source.pop('open', None)
    source.setdefault('problem', str(brief['item'].get('problem', ''))[:120])
    if brief.get('practice'):
        # Made from practice puzzles on the screen: there is no page of the child's to point at.
        number = re.fullmatch(r'puzzle (\d+)', str(brief['item'].get('n') or ''))
        source['label'] = f'Puzzle {number[1]} from your practice' if number else 'From your practice'
        for part in lesson['parts']:
            if isinstance(part, dict) and part.get('name') == 'Your page':
                part['name'] = 'Your puzzle'
    lesson['source'] = source
    if brief.get('need'):
        lesson['need'] = brief['need']   # what the lesson is about, for its card: the mistake when it is known (need.py)
    else:
        lesson.pop('need', None)
    facts = [str(fact) for fact in lesson.get('facts') or [] if isinstance(fact, (str, int, float))]
    if brief['item'].get('check') and brief['item']['check'] not in facts:
        facts.insert(0, brief['item']['check'])
    lesson['facts'] = facts
    # The last card has room for one short line. A long one is cut to its first sentence, or left to the player's own words.
    end = str(lesson.get('end') or '').strip()
    if len(end) > END_LETTERS:
        first = re.match(r'[^.!?]+[.!?]', end)
        lesson['end'] = first[0] if first and len(first[0]) <= END_LETTERS else ''
    lesson.pop('way', None)
    if brief.get('way'):
        lesson['way'] = method.kept(brief['way'])   # which way this lesson teaches and where that was found
    lesson.pop('shape', None)
    if brief.get('shape'):
        lesson['shape'] = brief['shape']['name']   # so the next lesson for this child can be told what the last ones were like
    return lesson


def check(script, brief, alone=True, clear=True):
    """Returns (lesson, problems). The lesson is the normalised script when there are no problems. `alone`: whether a lesson has to
    end with a new problem the child does alone. `clear`: whether one direction at a time and short sentences for this grade are
    asked for too. Both are let go after two tries, because a lesson that is right without them is better than none."""
    if not isinstance(script, dict) or not isinstance(script.get('parts'), list) or not script['parts']:
        return None, ['the script must be one JSON object with a "parts" list, as the shape in the instructions shows']
    try:
        lesson = checks.normalise(prepare(script, brief))
        errors, _ = checks.validate(lesson)
        errors += checks.intro_errors(lesson)
        errors += checks.structure_errors(lesson)
        errors += checks.shown_errors(lesson)
        errors += checks.way_errors(lesson, brief.get('way'))
        errors += checks.alone_errors(lesson) if alone else []
        errors += checks.clear_errors(lesson) + checks.level_errors(lesson, brief.get('level')) if clear else []
    except Exception as error:   # a script in the wrong shape can trip the checker anywhere
        return None, [f'the script is not in the shape the instructions show ({type(error).__name__}: {str(error)[:160]})']
    return (lesson if not errors else None), [str(item)[:400] for item in errors][:20]


def _shots(folder):
    """The pictures the second reader gets: the first and last kid turn and the end screen on a wide screen, and one turn on a phone."""
    folder = Path(folder)
    wide = sorted(folder.glob('turn*.png'), key=lambda file: (len(file.name), file.name))
    phone = sorted(folder.glob('phone-turn*.png'), key=lambda file: (len(file.name), file.name))
    picked = wide[:1] + (wide[-1:] if len(wide) > 1 else []) + [file for file in (folder / 'end.png',) if file.exists()] + phone[len(phone) // 2:len(phone) // 2 + 1]
    return [file.read_bytes() for file in picked if file.stat().st_size < 3_000_000]


async def _cold_look(adapter, result, folder, most=3):
    """Show someone who knows nothing about the lesson only the pictures of its kid turns, and ask what the child is supposed to do and
    how that helps. Returns [{picture, what_to_do, how_it_helps, problem}]; `problem` is there when they could not tell.
    What they said also goes to the second reader, who knows what the turn is really for."""
    look = getattr(adapter, 'look', None)
    pictures = sorted(Path(folder).glob('turn*.png'), key=lambda file: (len(file.name), file.name))[:-1] or sorted(Path(folder).glob('turn*.png'))   # the last turn has no picture on the board
    if look is None or not pictures:
        return []
    out = []
    for answer in await asyncio.gather(*(look(file.read_bytes()) for file in pictures[:most])):
        result.model_calls += 1
        out.append({'turn': len(out) + 1, 'what_to_do': answer.what_to_do, 'how_it_helps': answer.how_it_helps})
        if not answer.clear:
            out[-1]['problem'] = f'kid turn {len(out)}: someone who saw only the screen could not tell what to do ({answer.why_not or "no reason given"}). Make it plain from the picture and the card alone, or use a simpler piece'
    return out


def _keep(result, lesson, bundle, report, verdict, audio=None):
    result.lesson, result.bundle, result.audio = lesson, bundle, audio
    result.report = {'passed': True, 'checks': report.get('checks', []), 'runs': report.get('runs', [])}
    result.review = verdict.model_dump() if verdict is not None else None


async def build_lesson(found, adapter, voice, *, robot=run_robot, review=True, lesson_id=None,
                       max_repairs=MAX_REPAIRS, max_rewrites=MAX_REWRITES, max_fixes=MAX_FIXES, fresh_starts=FRESH_STARTS, new_pieces=False, ship=None,
                       when_all_right=False, when_unanswered=False):
    """Build one lesson from page findings (backend/lessons/findings.py). Returns a LessonResult.

    `adapter` is the model (key, write, repair, review, piece), `voice` records and listens back, `robot` plays the page.
    `new_pieces` lets a kit request be answered with a new piece built on the spot; off, a kit request ends the build.
    A script gets `max_repairs` rewrites for the checks and the robot, `max_fixes` for the second reader's must-fix notes
    and `max_rewrites` for its polish notes. When one of those runs out, the writer starts once more from a blank page
    (`fresh_starts`), told what went off the first time, before the page goes without a lesson.
    `ship` (an async function) gets a lesson that passed everything but polish as soon as it has its sound, so the child
    can have it while the polish is written; the returned result then says whether the polished one replaces it.
    `when_all_right`: when no miss holds up, the lesson takes a problem the child got right one step further (mode "got_it").
    `when_unanswered`: when neither holds up, the lesson works a problem with no answer out from the start (mode "from_start").
    All three can be stand-ins, which is how the tests run this without a model, a browser or sound.
    """
    result = LessonResult(voice=getattr(voice, 'name', ''))
    catalog.refresh()   # pieces another process built since this one started
    wanted = page.key_request(found)
    if not wanted and when_all_right and page.use_right_answers(found):
        wanted = page.key_request(found)
    if not wanted and when_unanswered and page.use_unanswered(found):
        wanted = page.key_request(found)
    if not wanted:
        result.outcome, result.notes = 'nothing_to_teach', ['nothing on this page was marked incorrect with a readable answer']
        return result
    # Keys worked out while the upload was being checked (earlykey.py) are used as they are; only the rest are asked for.
    kept = found.get('keys') or {}
    items = [kept[want['id']] for want in wanted if want['id'] in kept]
    missing = [want for want in wanted if want['id'] not in kept]
    if missing:
        key = await adapter.key(missing)
        result.model_calls += 1
        items += list(getattr(key, 'items', None) or (key.get('items') if isinstance(key, dict) else []) or [])
    result.notes += page.apply_key(found, items)
    found['lesson_id'] = lesson_id or 'lesson'
    picked = intake.brief(page.engine_findings(found))
    result.notes += picked['notes']
    async def another(more):
        """Ask for the answer keys of the problems just added (`more`) and pick again."""
        key = await adapter.key(page.key_request(found, refs=set(more)))
        result.model_calls += 1
        result.notes += page.apply_key(found, list(getattr(key, 'items', None) or (key.get('items') if isinstance(key, dict) else []) or []), refs=set(more))
        again = intake.brief(page.engine_findings(found))
        result.notes += again['notes']
        return again
    if not picked['target'] and when_all_right:
        # No miss held up once its answer was re-worked: take a problem the child got right one step further instead.
        more = page.use_right_answers(found)
        if more:
            picked = await another(more)
    if not picked['target'] and when_unanswered:
        # Nothing held up as a miss or as a right answer: work a problem with no answer out from the start instead.
        more = page.use_unanswered(found)
        if more:
            picked = await another(more)
    if not picked['target']:
        result.outcome = 'nothing_to_teach'
        return result
    brief, kit_md = picked['target'], picked['kit_md']
    source = next((one for one in found['items'] if one['ref'] == brief['item'].get('ref')), {})
    brief['kid'] = {'grade': str(found['kid'].get('grade') or '')}   # the child's grade, and nothing else about the child
    brief['level'] = level.level(found['kid'].get('grade'), brief['skill'].get('grade'))
    if not brief['level']:
        brief.pop('level')
    # How the class does it, when the page shows it, else the usual way for the skill. The page's own words go along.
    way = page.scrub(method.settle(source), found.get('private')) if source else None
    shown_there = page.scrub({'directions': source.get('context') or [], 'worked_example': source.get('example') or '', 'choices': source.get('choices') or []}, found.get('private'))
    brief['on_the_page'] = {name: value for name, value in shown_there.items() if value}
    if way:
        brief['way'] = way
        front = [name for name in method.pieces(way) if catalog.PIECES.get(name, {}).get('status') == 'ready']
        if re.search(r'\d+/\d+\s*[×x*]\s*\d+/\d+', str(brief['item'].get('problem') or '')) and 'fracarea' not in front:
            front.append('fracarea')   # one fraction of another, for a look at why
        pieces = list(dict.fromkeys([*front, *brief['pieces']['suggested']]))[:7]
        brief['pieces']['suggested'] = {name: catalog.PIECES[name]['what'] for name in pieces}
        kit_md = catalog.kit_md(['write'] + pieces, brief['skill'].get('subject'))
    if found.get('practice'):
        brief['practice'] = PRACTICE_NOTE + (PRACTICE_START if brief.get('mode') == 'from_start' else '')
    about = need.of_brief(brief)
    if about:
        brief['need'] = about
        slips = need.slips_in(brief['item'].get('problem') or '', brief['item'].get('kid_answer') or '', brief['item'].get('answer') or '', brief['item'].get('check') or '')
        if slips and (shape := need.shape_for(slips[0])):
            brief['shape'] = shape
        if about['skillId'] != brief['skill']['subskill_id']:
            # The mistake belongs to another skill than the question: its pieces are offered first, beside the question's own.
            ready, _ = coverage.suggest(intake.skill_rows()[about['skillId']])
            pieces = list(dict.fromkeys([*ready, *brief['pieces']['suggested']]))[:6]
            brief['pieces']['suggested'] = {name: catalog.PIECES[name]['what'] for name in pieces}
            kit_md = catalog.kit_md(['write'] + pieces, brief['skill'].get('subject'))
    if found.get('recent'):
        brief['recent'] = found['recent']
    result.brief = brief
    shown = ['write'] + list(brief['pieces']['suggested'])

    async def ask(call):
        """One writer call. Follows up to a few "show me these pieces in full" answers, then returns the script or request."""
        nonlocal kit_md
        answer = await call(kit_md)
        result.model_calls += 1
        rounds = 0
        while isinstance(answer, dict) and answer.get('need_entries') and 'parts' not in answer and rounds < MAX_ENTRY_ROUNDS:
            more = [name for name in answer['need_entries'] if isinstance(name, str) and name in catalog.PIECES and catalog.PIECES[name].get('status') == 'ready' and name not in shown]
            if not more:
                break
            shown.extend(more[:6])
            kit_md = catalog.kit_md(shown, brief['skill'].get('subject'))
            answer = await call(kit_md)
            result.model_calls += 1
            rounds += 1
        return answer

    script = await ask(lambda kit: adapter.write(brief, kit))
    repairs = rewrites = fixes = fresh = 0
    piece_tried = False   # at most one new piece per lesson
    asked_without = False   # asked once to write it with the pieces this kind of problem is usually taught with
    # A lesson the second reader found true, right and kind, kept (with its sound) while one rewrite polishes it. When
    # `ship` is given, it goes out at once and the polished one replaces it only if it passes everything too. If that
    # rewrite comes back worse in any way, this one is the lesson.
    good_enough = None
    # The voice runs while the second reader reads. Sentences already recorded and clips already heard right are kept
    # across rewrites, so a rewrite records only the lines that changed.
    voiced, heard, background = {}, set(), []

    def speak(lesson):
        """Start recording a lesson and listening back, after any earlier recording has finished filling the cache.
        The task gives {clip: mp3} ({} for a silent voice), or None when a line still came back as other words after
        one more try (history says which). It raises VoiceError when the voice is unavailable."""
        earlier = list(background)
        background.clear()
        return asyncio.ensure_future(_speak(lesson, earlier))

    async def _speak(lesson, earlier):
        if earlier:
            await asyncio.gather(*earlier, return_exceptions=True)
        try:
            return await _record_and_hear(lesson)
        except VoiceError as error:
            # A voice with a second one behind it (ElevenLabs, then OpenAI) that stopped partway: the whole lesson is
            # recorded again by the second, so a lesson is never half one voice and half the other.
            switch = getattr(voice, 'switch', None)
            if error.code != 'voice_unavailable' or switch is None or not switch(error.detail):
                raise
            voiced.clear()
            heard.clear()
            return await _record_and_hear(lesson)

    async def _record_and_hear(lesson):
        audio = await voice_lesson(lesson, voice, cache=voiced)
        if not audio:
            return audio
        clips = lesson['clips']
        sign = lambda clip: (clips[clip]['who'], tuple(sentence['t'] for sentence in clips[clip]['s']))
        off = await listen_back(lesson, {clip: mp3 for clip, mp3 in audio.items() if sign(clip) not in heard}, voice)
        if off:
            for clip, _, _ in off:   # record those lines again, not from the cache
                voiced.pop(('passage', clips[clip]['who'], tuple(aloud(sentence['t']) for sentence in clips[clip]['s'])), None)
                for sentence in clips[clip]['s']:
                    voiced.pop((clips[clip]['who'], aloud(sentence['t'])), None)
            audio.update(await voice_lesson(lesson, voice, only={clip for clip, _, _ in off}, cache=voiced))
            off = await listen_back(lesson, {clip: audio[clip] for clip, _, _ in off}, voice)
        if off:
            result.history.append({'stage': 'voice', 'problems': [f'{clip}: heard {score} of the script' for clip, score, _ in off][:10]})
            return None
        heard.update(sign(clip) for clip in audio)
        return audio

    async def spoken(task):
        """The sound of a lesson that is going out. A voice that is not there at all ends the build, as it always has."""
        try:
            return await task
        except VoiceError as error:
            result.history.append({'stage': 'voice', 'problems': [f'{error.code}: {error.detail}'.rstrip(': ')]})
            result.outcome = 'voice_failed'
            error.result = result   # what was done before the voice gave out, for the log
            raise

    finished = False   # every try was used up on the lesson itself, not stopped by a service that was away
    try:
        while True:
            if isinstance(script, dict) and script.get('kit_request') and 'parts' not in script:
                if good_enough is not None:
                    # Asked to polish, the writer wanted a new piece instead. The lesson it already has is the lesson.
                    result.history.append({'stage': 'polish', 'problems': ['the writer asked for a new kit piece instead of polishing']})
                    _keep(result, *good_enough)
                    break
                request = script['kit_request'] if isinstance(script['kit_request'], dict) else {'need': str(script['kit_request'])}
                request = {str(k)[:40]: str(v)[:600] for k, v in list(request.items())[:8]}
                ready = [name for name in method.pieces(brief.get('way')) if catalog.PIECES.get(name, {}).get('status') == 'ready']
                if ready and not asked_without and not piece_tried:
                    # The book names tested pieces for this very kind of problem. A new one is only built when the writer still can't do
                    # without: the grid that confused a child (issue #182) was built for a problem that needed two written lines.
                    asked_without = True
                    result.history.append({'stage': 'kit_request', 'problems': [request.get('need', '')[:300]]})
                    told = {**brief, 'use_what_is_there': f'You asked for a new piece ("{request.get("need", "")[:300]}"). This kind of problem is taught with {", ".join(ready)}: they are in the kit reference, tested, and children know them. Write the lesson with those. '
                                                          'What they cannot show, say in one short sentence or write as a line. Ask again only when the idea itself cannot be taught without it.'}
                    script = await ask(lambda kit: adapter.write(told, kit))
                    continue
                if new_pieces and not piece_tried:
                    # Build the piece the writer asked for, test it, add it to the kit, and ask the writer again with it.
                    piece_tried = True
                    made = await newpiece.make(request, brief, adapter)
                    result.model_calls += made.model_calls
                    result.history += made.history
                    if made.name:
                        result.new_piece = made.name
                        result.notes.append(f'built a new kit piece "{made.name}" in {made.rounds} round(s) and {made.seconds:.0f} seconds')
                        shown.insert(1, made.name)
                        kit_md = catalog.kit_md(shown, brief['skill'].get('subject'))
                        brief['new_piece'] = {'name': made.name, 'built_for': request.get('need', '')}
                        script = await ask(lambda kit: adapter.write(brief, kit))
                        continue
                result.outcome, result.kit_request = 'kit_request', request
                return result
            # The new problem at the end is asked for twice. A lesson that is right without it is better than no lesson.
            early = repairs < 2 and not fresh
            lesson, problems = check(script, brief, alone=early, clear=early)
            stage, report, verdict, voicing = 'checks', None, None, None
            if lesson:
                checks.silent_timing(lesson)
                bundle = kit_bundle(lesson)
                with tempfile.TemporaryDirectory(prefix='sidekick-lesson-shots-') as folder:
                    # The robot drives a real browser, so it must not block the server's event loop.
                    report = await asyncio.to_thread(robot, lesson, bundle, shots_dir=folder if review else None)
                    result.robot_runs += 1
                    stage, problems = 'robot', failures(report) if not report.get('passed') else []
                    if not problems and review:
                        # Most lessons pass the second reader, so the voice starts now, not after it.
                        voicing = speak(lesson)
                        unseen = bool(newpiece.unseen(pieces_used(lesson)))   # it uses a piece that no lesson has been found clear with yet
                        cold = await _cold_look(adapter, result, folder) if unseen else []
                        verdict = await adapter.review({**brief, 'cold_look': cold} if cold else brief, script, _shots(folder))
                        result.model_calls += 1
                        mistake_known = bool(brief['slip']['confirmed_by_code'])
                        must, polish = verdict.must_fix(mistake_known, unseen), verdict.polish(mistake_known, unseen)
                        must = [look['problem'] for look in cold if look.get('problem')] + must
                        if must:
                            # Untrue, a wrong answer key, discouraging, or beside the child's known mistake: this never reaches a child.
                            stage, problems = 'review', ['must fix: ' + item for item in must]
                            if unseen and len(verdict.must_fix(mistake_known)) < len(must):   # some of it is only asked of a new piece
                                result.doubted.update(newpiece.unseen(pieces_used(lesson)))
                        elif polish and good_enough is None and rewrites + fixes < max_rewrites:   # polish gets a rewrite only while none has been spent
                            stage, problems = 'polish', ['polish: ' + item for item in polish]
                            audio = await spoken(voicing)
                            good_enough = (lesson, bundle, report, verdict, audio)
                            if ship is not None and audio is not None:
                                # This lesson is true, right and kind already: the child gets it now, and the polish
                                # replaces it later only if it passes everything too.
                                first = copy.copy(result)
                                first.history, first.notes = list(result.history), list(result.notes)
                                _keep(first, lesson, bundle, report, verdict, audio)
                                first.voice, first.outcome = getattr(voice, 'name', '') or first.voice, 'built'
                                await ship(first)
                                result.shipped = lesson
                        else:
                            # Polish notes left after the one rewrite do not hold a true, right and kind lesson back.
                            stage, problems = 'review', []
                if not problems:
                    audio = await spoken(voicing) if voicing is not None else None
                    _keep(result, lesson, bundle, report, verdict, audio)
                    if voicing is not None and audio is None:
                        result.outcome = 'voice_failed'   # a line still came back as other words: no lesson
                        return result
                    break
                if voicing is not None and stage != 'polish':
                    background.append(voicing)   # its sentences still fill the cache for the rewrite
            result.history.append({'stage': stage, 'problems': problems[:20]})
            if good_enough is not None and stage != 'polish':
                # The polishing rewrite went worse somewhere. The lesson from before it goes out instead.
                _keep(result, *good_enough)
                break
            used, most = {'review': (fixes, max_fixes), 'polish': (rewrites, max_rewrites)}.get(stage, (repairs, max_repairs))
            if used >= most:
                if fresh >= fresh_starts:
                    finished = True
                    return result
                # Rewriting the same script has run its course. Start again from a blank page, told what went off.
                fresh += 1
                repairs = fixes = 0
                result.history.append({'stage': 'fresh', 'problems': []})
                again = {**brief, 'last_try_problems': [str(item)[:300] for item in problems[:10]]}
                script = await ask(lambda kit: adapter.write(again, kit))
                continue
            fixes += stage == 'review'
            rewrites += stage == 'polish'
            repairs += stage not in {'review', 'polish'}
            previous = script
            script = await ask(lambda kit: adapter.repair(brief, kit, previous, problems, stage))

        # The voice, for a lesson that has not been recorded yet (no second reader, or a polish that went worse).
        # A line that comes back as different words is recorded again once; if it is still off, there is no lesson.
        if result.audio is None:
            result.audio = await spoken(speak(result.lesson))
        if result.audio is None:
            result.outcome = 'voice_failed'
            return result
        result.voice = getattr(voice, 'name', '') or result.voice   # the voices that were really used, once they have spoken
        result.outcome = 'built'
        return result
    finally:
        used = pieces_used(result.lesson) if result.lesson and result.outcome in {'built', 'voice_failed'} else []
        if used and review:
            await asyncio.to_thread(newpiece.passed, used)
        if used or (finished and result.outcome == 'not_verified'):
            # A piece built for this lesson that the lesson never passed with, or one from before that was found unclear here and left
            # out: no other family gets it. When the build stopped for another reason (no voice, no model), the piece stays, and the next
            # lesson that uses it is looked at just as hard.
            for name in sorted((result.doubted | ({result.new_piece} if result.new_piece else set())) - set(used)):
                await asyncio.to_thread(newpiece.retire, name, 'the lesson it was built for did not pass with it' if name == result.new_piece else 'a lesson was found unclear with it')
        for task in background:
            task.cancel()
        if background:
            await asyncio.gather(*background, return_exceptions=True)


__all__ = ['LessonResult', 'RobotUnavailable', 'VoiceError', 'build_lesson', 'check', 'prepare']
