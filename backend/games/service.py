"""Owned game play, parent history and the review gate.

A game run records what happened for the parent. Strong unaided play can move a
skill's status under the reducer's rules; it creates no student-work evidence rows.
"""
import hmac
import json
import secrets

from backend import provider
from backend.accounts.security import AccountError
from backend.gap import foundation, targets
from backend.gap.catalog import DEFAULT_CATALOG, get_subskill, grade_labels
from backend.gap.config import CONFIG
from backend.gap.names import shown
from backend.gap.reducer import strong_play
from backend.gap.service import authorize, refresh_after_play, skill_state

from backend.gap.vision import redact
from backend.log import note

from . import library
from .config import GameSettings
from .frame import build_document, frame_headers


def model_configured():
    return provider.model_configured('games')


def skill_view(subskill):
    return dict(id=subskill['subskill_id'], name=shown(subskill['subskill_id'], subskill['subskill']), subject=targets.subject_for(subskill))


def game_view(version):
    return dict(id=version['id'], title=version['title'], premise=version['premise'], emoji=version['emoji'])


def _new_every_upload(settings):
    """Homework games: every upload gets a game written for its own questions. It needs a model that can write one."""
    return settings.new_every_upload and settings.autogenerate and model_configured()


def _can_write(conn, security, active, settings):
    """Whether a new game can be written for this family now: the writer is on, a model is set and today's builds are not used up."""
    if not (settings.autogenerate and model_configured()):
        return False
    from backend.usage import Limits, allows
    return allows(conn, security, active.account_id, 'game_builds', Limits.from_env(security).game_builds)


def _fresh(conn, kid_id, version, settings, since=None):
    """The game to give: one written for this very upload stays, any other makes room for one the child has not finished yet."""
    return version if _for_homework(version, since) else library.fresh_for(conn, kid_id, version, settings.require_approval, settings.premade)


def _page_skills(conn, upload_id):
    """The ids the page step said the whole page practices, any subject. Subskill ids, or whole skill ids for older uploads."""
    row = conn.execute('SELECT topic_json FROM homework_uploads WHERE id=?', (upload_id,)).fetchone()
    topics = library.decode(row['topic_json'], {}) if row else {}
    if not isinstance(topics, dict):
        return set()
    return {value for ids in topics.values() if isinstance(ids, list) for value in ids if isinstance(value, str)}


def puzzles_for(subskill_id):
    """The practice puzzles on a skill, as {topicId, topic}, or None when the question bank does not cover it."""
    from backend.practice import bank
    skill = bank.skills().get(subskill_id)
    return dict(topicId=skill['topic'], topic=bank.topics()[skill['topic']]['name']) if skill else None


def _follow_need(conn, skills, need):
    """Put the skill the child needs at the front, when the page shows it clearly. The lesson on this upload is about
    the same need (backend/lessons/service.py), so the two point the same way.

    A mistake code has confirmed is clear on its own ("shared the soup by taking away"), even when the question was
    sorted under another skill. Otherwise the skill is followed when the child missed half or more of what the page has on
    it, sister skills of the same standard counted together. A child who got ten sums right and the one sharing problem
    wrong needs sharing. One slip among many right answers on a skill is not worth leaving the page's topic for."""
    if not need:
        return None
    entry = skills.get(need['skillId'])
    if need['slip']:
        if entry is None:
            target = get_subskill(conn, need['skillId'])
            if not target or not target['active'] or library.grade_number(target) is None:
                return None
            entry = {'priority': 0, 'count': 1, 'missed': 1, 'order': -1, 'target': target, 'page': False}
        return entry
    if entry is None:
        return None
    sisters = [item for item in skills.values() if item['target']['skill_id'] == entry['target']['skill_id']]
    return entry if 2 * sum(item['missed'] for item in sisters) >= sum(item['count'] for item in sisters) else None


def _pick(conn, security, kid_id, upload_id, active, settings):
    """The skill this upload is mostly about, and its game if one is playable.

    Returns (skill, game, reason, since). What the child clearly needs comes first (`_follow_need`). Otherwise skills
    are ranked by what the work shows: a skill the whole page was found to practice first, then a skill with a wrong
    answer, then the skill the most problems practice. A few problems matched to a stray skill therefore cannot pull
    the game away from what the page is about. Whether a game already exists only decides when nothing can write one,
    so a page about proportions is never answered with a game for some other skill that happened to be ready.

    `since` is None except for homework games (new-every-upload mode), where it is the time the upload was
    sent in: only a game written from then on counts for it. When none can be written for the upload (its
    build was turned down, or the family's builds for today are used up), the skill's usual game is offered
    instead of nothing. With SIDEKICK_GAMES_FALLBACK off the card offers puzzles on the skill instead, and a stored
    game only where the question bank has no puzzles for it, so there is always something to do next.
    """
    # Games exist for every grade in the skill map, high school included.
    candidates, reason = targets.candidates(conn, security, kid_id, upload_id, active, grade_of=library.grade_number)
    if not candidates:
        return None, None, reason or 'no_supported_skill', None
    from backend.lessons.service import need_for_upload
    need = need_for_upload(conn, upload_id, security.clock.now())
    if need and not need['settled']:
        return None, None, 'analysis_pending', None   # the answer key is still being worked out: a moment longer
    since = library.submitted_at(conn, kid_id, upload_id) if _new_every_upload(settings) else None
    page = _page_skills(conn, upload_id)
    skills = {}
    for priority, target, _ in candidates:
        entry = skills.setdefault(target['subskill_id'], {'priority': priority, 'count': 0, 'missed': 0, 'order': len(skills), 'target': target,
                                                          'page': target['subskill_id'] in page or target['skill_id'] in page})
        entry['priority'] = min(entry['priority'], priority)
        entry['count'] += 1
        entry['missed'] += priority == 0
    first = _follow_need(conn, skills, need)
    ranked = sorted(skills.values(), key=lambda entry: (not entry['page'], entry['priority'], -entry['count'], entry['order']))
    if first:
        ranked = [first, *(entry for entry in ranked if entry is not first)]
    for entry in ranked:
        entry['version'] = library.playable(conn, entry['target']['subskill_id'], settings.require_approval, settings.premade, since)
    main = ranked[0]
    if main['version']:
        return main['target'], main['version'], None, since
    skill, now = main['target']['subskill_id'], security.clock.now()
    if since is not None:
        stuck = not library.open_job(conn, skill, now) and (library.recently_failed(conn, skill, now, since) or not _can_write(conn, security, active, settings))
        if stuck and (settings.fallback or not puzzles_for(skill)):
            usual = [(entry, library.playable(conn, entry['target']['subskill_id'], settings.require_approval, settings.premade)) for entry in ranked]
            main, main['version'] = next(((entry, version) for entry, version in usual if version), (main, None))
    elif not _can_write(conn, security, active, settings):
        # Nothing can write the main skill's game, so offer the most central skill that has one.
        main = next((entry for entry in ranked if entry['version']), main)
    return main['target'], main['version'], None, since


def _for_homework(version, since):
    """Whether this game was written for the upload sent in at `since`, rather than being the skill's usual game."""
    return since is not None and version is not None and version['origin'] != library.PREMADE_ORIGIN and version['created_at'] >= since


WORLDS_REMEMBERED = 5


def _recent_worlds(conn, kid_id):
    """The worlds of the last games this child played, so the next one written for them is somewhere else."""
    from . import shelf
    rows = conn.execute('SELECT v.code FROM game_runs r JOIN game_versions v ON v.id=r.game_version_id WHERE r.kid_id=? ORDER BY r.started_at DESC,r.id LIMIT ?', (kid_id, WORLDS_REMEMBERED)).fetchall()
    return list(dict.fromkeys(world for world in (shelf.world_of(row['code']) for row in rows) if world))


def homework_examples(conn, kid_id, upload_id, subskill_id, limit=4, problem_id=None):
    """The questions on this upload that practice the skill, for the game writer to build toward. `problem_id` is one to
    include whatever skill it was sorted under: the one the child's mistake was seen on.

    Question text and worksheet directions only: no answers, no student work, and the child's
    name, the family email and any other email address are removed.
    """
    profile = conn.execute('SELECT k.first_name,a.email FROM kid_profiles k JOIN accounts a ON a.id=k.account_id WHERE k.id=?', (kid_id,)).fetchone()
    private = [profile['first_name'], profile['email']] if profile else []
    questions, directions = [], []
    for row in conn.execute('SELECT id,extraction_json,context_json,mapping_json FROM homework_problems WHERE upload_id=? AND kid_id=? ORDER BY page_number,problem_order,id', (upload_id, kid_id)).fetchall():
        mapping = library.decode(row['mapping_json'], None) or {}
        if mapping.get('subskill_id') != subskill_id and row['id'] != problem_id:
            continue
        question = (library.decode(row['extraction_json'], {}) or {}).get('question', {})
        text = str(question.get('text') or '').strip()
        if text and not question.get('uncertain') and text not in questions:
            questions.append(text[:300])
        for context in library.decode(row['context_json'], []) or []:
            if context.get('id') == 'sidekick:worksheet-directions':
                note = str((context.get('content') or {}).get('text') or '').strip()[:300]
                if note and note not in directions:
                    directions.append(note)
    if not questions:
        return None
    return redact({'directions': directions[:2], 'questions': questions[:limit]}, private)


# How many games the child's home screen offers at once. A short row, not a to-do list.
PRACTICE_LIMIT = 3
HALF_PLAYED_DAYS = 3   # how long a game left half played stays on the child's home when its skill is on track


def _own_skills(conn, security, kid_id, active):
    """Every skill the child's own uploads and finished practice puzzles reliably point at, newest first, as {skill id: skill}.

    It uses the same rules as the game offered after an upload, so nothing can be played that their work did not lead to.
    """
    authorize(security, conn, kid_id, active, 'kid')
    from backend.practice.followup import skill_pool
    practiced, found = skill_pool(conn, kid_id), {}

    def add_practice(since):
        while practiced and practiced[0][0] >= since:
            for skill in practiced.pop(0)[1]:
                target = None if skill in found else get_subskill(conn, skill)
                if target and target['active'] and library.grade_number(target) is not None:
                    found[skill] = target

    for upload in conn.execute("SELECT id,created_at FROM homework_uploads WHERE kid_id=? AND state='completed' ORDER BY created_at DESC, id", (kid_id,)).fetchall():
        add_practice(upload['created_at'])
        candidates, _ = targets.candidates(conn, security, kid_id, upload['id'], active, grade_of=library.grade_number)
        for _, target, _ in sorted(candidates, key=lambda item: item[0]):
            found.setdefault(target['subskill_id'], target)
    add_practice(float('-inf'))
    return found


class _Practice:
    """What a child may practice without a new upload, and in what order: the skills their own work points at, and under each one that
    needs support the earlier skills it builds on (backend/gap/foundation.py)."""

    def __init__(self, conn, security, kid_id, active):
        self.conn, self.kid_id, self._states, self.has_game = conn, kid_id, {}, library.offered(conn)
        self.skills = _own_skills(conn, security, kid_id, active)
        self.marks = foundation.marked(conn, kid_id)
        for skill in self.marks:
            # Marked by a check, and still to be worked on after the skill it was checked for is on track.
            if skill not in self.skills and self.state(skill)['status'] == 'needs_support':
                self.skills[skill] = get_subskill(conn, skill)
        self.paths = {skill: foundation.steps(conn, skill, self.state, self.has_game, self.marks) for skill in self.skills}

    def state(self, skill):
        if skill not in self._states:
            self._states[skill] = skill_state(self.conn, self.kid_id, skill)
        return self._states[skill]

    def waiting(self):
        """Skills that come back once an earlier one is on track."""
        return {step.skill for path in self.paths.values() for step in path[1:]}

    def target(self, skill):
        """The skill, when this child may start a game for it: their own work led to it, or to a skill that builds on it."""
        if skill in self.skills:
            return self.skills[skill]
        return get_subskill(self.conn, skill) if any(step.skill == skill for path in self.paths.values() for step in path) else None

    def check(self, skill):
        """(the skill it is a check for, how many steps back it is) when a game on this skill is a check right now, or None."""
        for start, path in self.paths.items():
            if path[0] == foundation.Step(skill, check=True):
                before = self.marks.get(start, 0) if self.state(start).get('basis') == 'play' else 0
                return path[1].skill, before + len(path) - 1
        return None


def _played(conn, kid_id, subskill_id):
    """A skill whose game this child has finished, so "Play one more" works too after a game their grade gave them."""
    finished = conn.execute("SELECT 1 FROM game_runs WHERE kid_id=? AND subskill_id=? AND status='completed'", (kid_id, subskill_id)).fetchone()
    target = get_subskill(conn, subskill_id) if finished else None
    return target if target and target['active'] else None


def practice(security, kid_id, active):
    """Up to three games to keep practicing, from earlier uploads, with no new upload needed.

    Skills that need support come first, then ones with a lone miss, the least practiced first, then the most recent work. A skill
    that builds on one the child hasn't got yet waits, and the earlier one takes its place.
    A skill that is on track drops off the list, once a game left half played on it is finished. The child is told the game, never the status.
    """
    settings = GameSettings.from_env()
    if not settings.enabled:
        return dict(enabled=False, items=[], next=False)
    with security.db.transaction() as conn:
        mine = _Practice(conn, security, kid_id, active)
        return dict(enabled=True, items=_practice_items(conn, mine, settings, security.clock.now(), half_played=True), next=_next(conn, security, mine, active, settings) is not None)


def _half_played(conn, kid_id, version, now):
    """Whether the child left this very game half played in the last days. It stays on the row, so they can finish it."""
    return conn.execute("SELECT 1 FROM game_runs WHERE kid_id=? AND game_version_id=? AND status='in_progress' AND started_at>=?",
                        (kid_id, version['id'], now - HALF_PLAYED_DAYS * 24 * 3600)).fetchone() is not None


def _practice_items(conn, mine, settings, now, half_played=False, limit=PRACTICE_LIMIT):
    """Share the existing ranking within a caller's authorized transaction. `half_played`: also a game the child is in the
    middle of, on a skill that has got on track since or waits for an earlier one. The "next game" button always goes on to
    something new."""
    ranked = {}
    for order, (skill, path) in enumerate(mine.paths.items()):
        state = mine.state(skill)
        for step in dict.fromkeys((path[0].skill, skill)):
            version = _fresh(conn, mine.kid_id, library.playable(conn, step, settings.require_approval, settings.premade), settings)
            if not version or (step != path[0].skill or state['status'] == 'on_track') and not (half_played and _half_played(conn, mine.kid_id, version, now)):
                continue
            # An earlier skill takes the place of the one that needs it.
            place = ({'needs_support': 0, 'check_again': 1}.get(state['status'], 2), int(mine.state(step).get('strong_plays') or 0), order)
            if step not in ranked or place < ranked[step][0]:
                ranked[step] = (place, mine.target(step), version)
    return [dict(targetSkill=skill_view(target), game=game_view(version)) for _, target, version in sorted(ranked.values(), key=lambda item: item[0])[:limit]]


def first_today(conn, kid_id, skill, settings, now):
    """The earlier (skill, game) to play today before a game on this one, or None. Once it is finished for the day the child goes on, so
    the game about today's homework is never kept from them."""
    path = foundation.steps(conn, skill, lambda each: skill_state(conn, kid_id, each), library.offered(conn), foundation.marked(conn, kid_id))
    earlier = path[0].skill
    if earlier == skill or earlier in _finished_today(conn, kid_id, now):
        return None
    return get_subskill(conn, earlier), _fresh(conn, kid_id, library.playable(conn, earlier, settings.require_approval, settings.premade), settings)


def suggestion(security, kid_id, upload_id, active):
    settings = GameSettings.from_env()
    # `approval` tells the card whether a person still has to look before a new game appears.
    off = dict(enabled=False, state='off', reason=None, targetSkill=None, game=None, canRequest=False, runId=None, approval=settings.require_approval, forHomework=False, puzzles=None)
    if not settings.enabled:
        with security.db.transaction() as conn:
            authorize(security, conn, kid_id, active, 'kid')
        return off
    with security.db.transaction() as conn:
        target, version, reason, since = _pick(conn, security, kid_id, upload_id, active, settings)
        version = _fresh(conn, kid_id, version, settings, since)
        if not target:
            if reason == 'no_supported_skill':
                note('page matched no skill')   # how often a child gets nothing made from their page
            return {**off, 'enabled': True, 'state': 'none', 'reason': reason}
        now, skill = security.clock.now(), target['subskill_id']
        run = _open_run(conn, kid_id, upload_id, version)
        if version:
            state = 'ready'
        elif library.open_job(conn, skill, now):
            state = 'building'
        elif library.waiting_for_review(conn, skill, settings.premade, since):
            state = 'in_review'
        else:
            state = 'none'
        failed = state == 'none' and settings.autogenerate and model_configured() and library.recently_failed(conn, skill, now, since)
        if failed:
            note(f'game not_offered skill={skill} reason=build_failed')
        can_request = state == 'none' and not failed and _can_write(conn, security, active, settings)
        # `forHomework` tells the card the game on offer, or on its way, is written from this upload's own questions.
        for_homework = _for_homework(version, since) if version else since is not None and (state != 'none' or can_request)
        # With no game now or on its way, the card offers puzzles on the same skill. A child is never told a build failed.
        puzzles = puzzles_for(skill) if state == 'none' and not can_request else None
        # The earlier skill comes first, unless the child is in the middle of this one. `canRequest` stays as it is: the page's own
        # game is written while they play.
        if not run and (earlier := first_today(conn, kid_id, skill, settings, now)):
            (target, version), state, for_homework, puzzles = earlier, 'ready', False, None
            run = _open_run(conn, kid_id, upload_id, version)
        return dict(enabled=True, state=state, reason=None, puzzles=puzzles, targetSkill=skill_view(target), game=game_view(version) if version else None,
                    canRequest=can_request, runId=run['id'] if run else None, approval=settings.require_approval, forHomework=for_homework)


def _open_run(conn, kid_id, upload_id, version):
    """A game from this upload the child left half played. Only a run of the game on offer can be picked up again."""
    return conn.execute("SELECT id FROM game_runs WHERE kid_id=? AND upload_id=? AND game_version_id=? AND status='in_progress' ORDER BY started_at DESC LIMIT 1",
                        (kid_id, upload_id, version['id'])).fetchone() if version else None


def request_build(security, kid_id, upload_id, active):
    """Ask for a game to be invented for the skill on this upload. Returns whether a build was queued."""
    settings = GameSettings.from_env()
    if not settings.enabled or not settings.autogenerate or not model_configured():
        with security.db.transaction() as conn:
            authorize(security, conn, kid_id, active, 'kid')
        return dict(queued=False, state='off')
    with security.db.transaction() as conn:
        target, version, _, since = _pick(conn, security, kid_id, upload_id, active, settings)
        if not target:
            return dict(queued=False, state='none')
        if version:
            return dict(queued=False, state='ready')
        if library.waiting_for_review(conn, target['subskill_id'], settings.premade, since):
            return dict(queued=False, state='in_review')
        if not _can_write(conn, security, active, settings):
            # Today's builds are used up. Queueing would only fail, so ask for nothing.
            return dict(queued=False, state='none')
        from backend.lessons.service import need_for_upload
        need = need_for_upload(conn, upload_id, security.clock.now())
        # The job names the skill and carries the page's question wording (no answers, names or emails), so the
        # game builds toward the kind of problem the child actually brought. Nothing else about the child goes to the model.
        needed = need if need and need['skillId'] == target['subskill_id'] else None
        homework = homework_examples(conn, kid_id, upload_id, target['subskill_id'], problem_id=needed['problemId'] if needed else None)
        if homework:
            # What to learn, in one of our own set phrases ("Carry the ten"), when code is sure of the mistake. Never the child's answer.
            homework |= {'idea': needed['label']} if needed and needed['slip'] else {}
            homework |= {'worlds': worlds} if (worlds := _recent_worlds(conn, kid_id)) else {}
        job_id = library.enqueue(conn, target['subskill_id'], security.clock.now(), since, homework=homework)
        if job_id:
            from backend.usage import Limits, consume
            consume(conn, security, active.account_id, 'game_builds', Limits.from_env(security).game_builds)
        building = bool(job_id or library.open_job(conn, target['subskill_id'], security.clock.now()))
        return dict(queued=bool(job_id), state='building' if building else 'none')


def _run_view(conn, run):
    version = conn.execute('SELECT * FROM game_versions WHERE id=?', (run['game_version_id'],)).fetchone()
    subskill = get_subskill(conn, run['subskill_id'])
    return dict(id=run['id'], status=run['status'], uploadId=run['upload_id'], game=game_view(version), targetSkill=skill_view(subskill),
                messageToken=run['message_token'], kitVersion=version['kit_version'], result=library.decode(run['result_json']))


def _owned_run(conn, security, kid_id, run_id, active):
    authorize(security, conn, kid_id, active, 'kid')
    run = conn.execute('SELECT * FROM game_runs WHERE id=? AND kid_id=?', (run_id, kid_id)).fetchone()
    if not run:
        raise AccountError('not_found', 'That game was not found.', 404)
    return run


def _start_selected(conn, security, kid_id, target, version, request_key, *, upload_id=None, resume=False):
    """Persist a selected, playable game using the shared run and history flow."""
    unfinished = conn.execute("SELECT * FROM game_runs WHERE kid_id=? AND subskill_id=? AND game_version_id=? AND status='in_progress' ORDER BY started_at DESC LIMIT 1",
                              (kid_id, target['subskill_id'], version['id'])).fetchone() if resume else None
    now = security.clock.now()
    if unfinished:
        run_id = unfinished['id']
    else:
        run_id = library.uid()
        conn.execute('INSERT INTO game_runs VALUES (?,?,?,?,?,?,?,?,?,?,?)', (run_id, kid_id, upload_id, version['id'], target['subskill_id'],
                     secrets.randbelow(2_000_000_000) + 1, secrets.token_urlsafe(24), 'in_progress', None, now, None))
    conn.execute('INSERT INTO game_start_requests VALUES (?,?,?,?)', (kid_id, request_key, run_id, now))
    return _run_view(conn, conn.execute('SELECT * FROM game_runs WHERE id=?', (run_id,)).fetchone())


def start(security, kid_id, body, active):
    settings = GameSettings.from_env()
    if not settings.enabled:
        raise AccountError('not_found', 'Games are not turned on.', 404)
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'kid')
        earlier = conn.execute('SELECT run_id FROM game_start_requests WHERE kid_id=? AND request_key=?', (kid_id, body.idempotencyKey)).fetchone()
        if earlier:
            return _run_view(conn, conn.execute('SELECT * FROM game_runs WHERE id=?', (earlier['run_id'],)).fetchone())
        if body.subskillId:
            # Straight from the practice list or "play again": the skill must come from this child's own uploads, practice
            # puzzles or finished games, or be one that such a skill builds on.
            target = _Practice(conn, security, kid_id, active).target(body.subskillId) or _played(conn, kid_id, body.subskillId)
            if not target:
                raise AccountError('not_found', 'That game was not found.', 404)
            version, since = library.playable(conn, body.subskillId, settings.require_approval, settings.premade), None
        else:
            target, version, _, since = _pick(conn, security, kid_id, body.uploadId, active, settings)
            if target and (earlier := first_today(conn, kid_id, target['subskill_id'], settings, security.clock.now())):
                (target, version), since = earlier, None
        version = _fresh(conn, kid_id, version, settings, since)
        if not target or not version:
            raise AccountError('no_game_ready', 'No game is ready for this skill yet.', 409)
        return _start_selected(conn, security, kid_id, target, version, body.idempotencyKey,
                               upload_id=body.uploadId, resume=body.subskillId is not None)


def _finished_today(conn, kid_id, now):
    """Skills whose game the child finished today. One they are in the middle of again is not: that game is picked up first."""
    today, done = CONFIG.date(now), set()
    for row in conn.execute("SELECT subskill_id,status,completed_at FROM game_runs WHERE kid_id=? AND (completed_at>=? OR status='in_progress') ORDER BY started_at,rowid", (kid_id, now - 24 * 3600)):
        if row['status'] == 'in_progress':
            done.discard(row['subskill_id'])
        elif CONFIG.date(row['completed_at']) == today:
            done.add(row['subskill_id'])
    return done


def _next(conn, security, mine, active, settings):
    """The (skill, game) "Play my next game" opens, or None: the child's practice ranking, then their grade's catalog order.
    What was finished today waits until everything else is. Each new day starts at the front again, because a skill gets on
    track by games done well on two different days. A skill that builds on one the child hasn't got yet waits for it."""
    kid_id, now = mine.kid_id, security.clock.now()
    done, again, waiting = _finished_today(conn, kid_id, now), None, mine.waiting()
    for item in _practice_items(conn, mine, settings, now, limit=None):
        target = get_subskill(conn, item['targetSkill']['id'])
        version = _fresh(conn, kid_id, library.playable(conn, target['subskill_id'], settings.require_approval, settings.premade), settings)
        if target['subskill_id'] not in done:
            return target, version
        again = again or (target, version)

    profile = security.owned_kid(conn, active.account_id, kid_id)
    # The child's grade, and in high school its usual course and reading band (Geometry and 9-10 in grade 10).
    labels = {subject: grade_labels(subject, profile['grade']) for subject in ('Math', 'Reading/ELA')}
    if any(labels.values()):
        # SQL ordering by ids would change the authored curriculum order.
        rows = json.loads(DEFAULT_CATALOG.read_text())
        for subject in ('Math', 'Reading/ELA'):
            for row in rows:
                if row['subject'] != subject or str(row['grade']) not in labels[subject]:
                    continue
                target = get_subskill(conn, row['subskill_id'])
                if not target or not target['active'] or target['subject'] != subject or str(target['grade']) not in labels[subject]:
                    continue
                if target['subskill_id'] in waiting or mine.state(target['subskill_id'])['status'] == 'on_track':
                    continue
                version = _fresh(conn, kid_id, library.playable(conn, target['subskill_id'], settings.require_approval, settings.premade), settings)
                if version and target['subskill_id'] not in done:
                    return target, version
                again = again or (version and (target, version))
    return again or None   # everything there is has been played today


def next_game(security, kid_id, body, active):
    """Start the game `_next` picks."""
    settings = GameSettings.from_env()
    if not settings.enabled:
        raise AccountError('not_found', 'Games are not turned on.', 404)
    # A colon is forbidden in public request keys. An idempotent /next request
    # can therefore never bypass /start's upload-derived skill restriction.
    request_key = 'next:' + body.idempotencyKey
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'kid')
        earlier = conn.execute('SELECT r.* FROM game_start_requests q JOIN game_runs r ON r.id=q.run_id WHERE q.kid_id=? AND q.request_key=? AND r.kid_id=?',
                               (kid_id, request_key, kid_id)).fetchone()
        if earlier:
            version = conn.execute('SELECT * FROM game_versions WHERE id=?', (earlier['game_version_id'],)).fetchone()
            # A retry cannot offer a game retired or excluded since its start.
            allowed = version and version['status'] in (('approved',) if settings.require_approval else ('approved', 'verified'))
            if allowed and (settings.premade or version['origin'] != library.PREMADE_ORIGIN):
                return _run_view(conn, earlier)
            return dict(ready=False)

        picked = _next(conn, security, _Practice(conn, security, kid_id, active), active, settings)
        return _start_selected(conn, security, kid_id, *picked, request_key, resume=True) if picked else dict(ready=False)


def run_view(security, kid_id, run_id, active):
    with security.db.transaction() as conn:
        return _run_view(conn, _owned_run(conn, security, kid_id, run_id, active))


def run_frame(security, kid_id, run_id, active):
    """The locked document for one run: (html, headers). Carries no information about the child."""
    with security.db.transaction() as conn:
        run = _owned_run(conn, security, kid_id, run_id, active)
        version = conn.execute('SELECT * FROM game_versions WHERE id=?', (run['game_version_id'],)).fetchone()
        if version['status'] == 'retired':
            raise AccountError('game_retired', 'This game is no longer available.', 410)
        before = library.earlier_plays(conn, run)
    # Played before? Then the game deals other puzzles this time.
    html, nonce = build_document(version['code'], version['css'], seed=run['seed'], title=version['title'], kit_version=version['kit_version'], token=run['message_token'],
                                 play=len(before), first_seed=before[0] if before else None)
    return html, frame_headers(nonce)


def finish(security, kid_id, run_id, body, active):
    with security.db.transaction() as conn:
        run = _owned_run(conn, security, kid_id, run_id, active)
        if not hmac.compare_digest(run['message_token'], body.token):
            raise AccountError('invalid_request', 'Check the information and try again.', 400)
        if run['status'] == 'in_progress':
            check = _Practice(conn, security, kid_id, active).check(run['subskill_id'])   # before this game counts
            # First finish wins. A replay or a second tab cannot rewrite the record.
            conn.execute("UPDATE game_runs SET status='completed',result_json=?,completed_at=? WHERE id=? AND status='in_progress'",
                         (library.encode(body.result.model_dump()), security.clock.now(), run_id))
            run = conn.execute('SELECT * FROM game_runs WHERE id=?', (run_id,)).fetchone()
            if check and not strong_play(body.result.model_dump()):
                foundation.mark(conn, kid_id, run_id, run['subskill_id'], *check, security.clock.now())
            # A game done well without hints counts toward the skill's status, so bring it up to date.
            refresh_after_play(conn, kid_id, run['subskill_id'], security.clock.now())
        return _run_view(conn, run)


def history(security, kid_id, active, limit=50):
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'parent')
        rows = conn.execute("""SELECT r.*, v.title, v.emoji FROM game_runs r JOIN game_versions v ON v.id=r.game_version_id
            WHERE r.kid_id=? ORDER BY r.started_at DESC,r.id LIMIT ?""", (kid_id, limit)).fetchall()
        # Of every game, not only the ones listed.
        totals = conn.execute("""SELECT COUNT(*) AS total, COALESCE(SUM(status='completed'),0) AS finished,
            COALESCE(SUM(json_extract(result_json,'$.solo.firstTry')=1),0) AS firstTry FROM game_runs WHERE kid_id=?""", (kid_id,)).fetchone()
        out = []
        for row in rows:
            subskill = get_subskill(conn, row['subskill_id'])
            result = library.decode(row['result_json'], {}) or {}
            solo = result.get('solo') or None
            out.append(dict(id=row['id'], title=row['title'], emoji=row['emoji'], status=row['status'], startedAt=row['started_at'], completedAt=row['completed_at'],
                            targetSkill=skill_view(subskill) if subskill else None,
                            solo=dict(solved=bool(solo.get('solved')), firstTry=bool(solo.get('firstTry')), attempts=int(solo.get('attempts') or 0), mistakes=list(solo.get('mistakes') or [])[:6]) if solo else None,
                            hints=sum(int(item.get('hints') or 0) for item in result.get('rounds', []))))
        return dict(enabled=GameSettings.from_env().enabled, runs=out, **dict(totals))


# ------------------------------------------------------------------ review gate

def _reviewer(security, conn, active):
    security.assert_active(conn, active, 'parent')
    account = conn.execute('SELECT email,email_verified_at FROM accounts WHERE id=?', (active.account_id,)).fetchone()
    settings = GameSettings.from_env()
    verified = security.settings.app_env in {'development', 'test'} or (account and account['email_verified_at'] is not None)
    listed = bool(account) and verified and account['email'].casefold() in settings.reviewers
    # With no reviewer list, local development and tests let any parent review. Production never does.
    local = not settings.reviewers and security.settings.app_env in {'development', 'test'}
    if not (listed or local):
        raise AccountError('reviewer_required', 'Game review is limited to the Sidekick team.', 403)
    return settings


def is_reviewer(security, active):
    with security.db.transaction() as conn:
        try:
            settings = _reviewer(security, conn, active)
        except AccountError as error:
            if error.code != 'reviewer_required':
                raise
            return dict(reviewer=False, enabled=GameSettings.from_env().enabled)
        waiting = conn.execute("SELECT COUNT(*) FROM game_versions WHERE status='verified'" + library.origin_filter(settings.premade)).fetchone()[0]
        return dict(reviewer=True, enabled=settings.enabled, waiting=waiting, requireApproval=settings.require_approval, playground=settings.playground)


def _review_row(conn, row, full=False):
    subskill = get_subskill(conn, row['subskill_id'])
    report = library.decode(row['robot_report_json'], {}) or {}
    plays = conn.execute('SELECT COUNT(*) FROM game_runs WHERE game_version_id=?', (row['id'],)).fetchone()[0]
    view = dict(id=row['id'], title=row['title'], emoji=row['emoji'], premise=row['premise'], idea=row['idea'], status=row['status'], origin=row['origin'],
                model=row['model'], grade=row['grade'], gradeLabel=str((subskill or {}).get('grade', row['grade'])), subject=row['subject'],
                createdAt=row['created_at'], decidedAt=row['decided_at'], plays=plays,
                targetSkill=dict(id=row['subskill_id'], name=subskill['subskill'] if subskill else row['subskill_id'],
                                 misconception=(subskill or {}).get('common_misconception', '')),
                robot=dict(passed=bool(report.get('passed')), checks=len(report.get('checks', [])), stats=report.get('stats', {})))
    if full:
        manifest = library.decode(row['manifest_json'], {}) or {}
        view.update(code=row['code'], css=row['css'], kitVersion=row['kit_version'], promptVersion=row['prompt_version'], decisionNote=row['decision_note'],
                    robotChecks=report.get('checks', []), modelReview=library.decode(row['review_json']),
                    rounds=[dict(id=r.get('id'), phase=r.get('phase'), say=r.get('say'), hints=r.get('hints', []), win=r.get('win', ''),
                                 mistakes=[dict(tag=m.get('tag'), say=m.get('say', '')) for m in r.get('mistakes', [])]) for r in manifest.get('rounds', [])])
    return view


REVIEW_PAGE = 50
_REVIEW_STATUS = {'waiting': 'verified', 'verified': 'verified', 'approved': 'approved', 'retired': 'retired'}


def review_list(security, active, *, status='waiting', subject=None, grade=None, q=None, limit=REVIEW_PAGE, offset=0):
    """One page of games for reviewers, with counts for every filter.

    The library holds a game for every skill, so the list is filtered (status, subject, grade, search)
    and paged. Games are ordered by subject, grade and skill so a reviewer can work through a grade.
    """
    limit, offset = max(1, min(int(limit or REVIEW_PAGE), 100)), max(0, int(offset or 0))
    where, values = [], []
    if status in _REVIEW_STATUS:
        where.append('v.status=?')
        values.append(_REVIEW_STATUS[status])
    if subject in library.SUBJECT_LABELS:
        where.append('v.subject=?')
        values.append(subject)
    if grade not in (None, ''):
        # The skill map's own label ('K', '5', 'Algebra 1', '9-10'), so bands that share a number stay apart.
        where.append('s.grade=?')
        values.append(str(grade))
    text = ' '.join(str(q or '').split())[:80]
    if text:
        like = '%' + text.replace('\\', '\\\\').replace('%', '\\%').replace('_', '\\_') + '%'
        where.append("(v.title LIKE ? ESCAPE '\\' OR v.subskill_id LIKE ? ESCAPE '\\' OR s.name LIKE ? ESCAPE '\\')")
        values += [like, like, like]
    source = 'FROM game_versions v JOIN catalog_subskills s ON s.id=v.subskill_id'
    with security.db.transaction() as conn:
        settings = _reviewer(security, conn, active)
        # With the shipped games switched off, reviewers see only what the model wrote, in every list and count.
        scope = library.origin_filter(settings.premade, 'v.origin')
        clause = ' WHERE 1=1' + scope + ''.join(' AND ' + item for item in where)
        total = conn.execute(f'SELECT COUNT(*) {source}{clause}', values).fetchone()[0]
        rows = conn.execute(f"""SELECT v.* {source}{clause}
            ORDER BY CASE v.status WHEN 'verified' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END, v.subject DESC, v.grade, s.grade, v.subskill_id, v.created_at DESC
            LIMIT ? OFFSET ?""", (*values, limit, offset)).fetchall()
        counts = {row[0]: row[1] for row in conn.execute(f'SELECT v.status,COUNT(*) FROM game_versions v WHERE 1=1{scope} GROUP BY v.status')}
        grades = [dict(subject=row['subject'], grade=row['label'], waiting=row['waiting'], total=row['total']) for row in conn.execute(
            f"""SELECT v.subject AS subject, s.grade AS label, MIN(v.grade) AS number, SUM(v.status='verified') AS waiting, COUNT(*) AS total
                {source} WHERE 1=1{scope} GROUP BY v.subject, s.grade ORDER BY v.subject DESC, number, s.grade""")]
        jobs = conn.execute("SELECT j.*, s.name AS skill_name FROM game_jobs j JOIN catalog_subskills s ON s.id=j.subskill_id WHERE j.status!='done' ORDER BY j.updated_at DESC LIMIT 30").fetchall()
        return dict(enabled=settings.enabled, requireApproval=settings.require_approval, autogenerate=settings.autogenerate, premade=settings.premade, modelConfigured=model_configured(),
                    games=[_review_row(conn, row) for row in rows], total=total, offset=offset, limit=limit,
                    counts=dict(verified=counts.get('verified', 0), approved=counts.get('approved', 0), retired=counts.get('retired', 0)), grades=grades,
                    jobs=[dict(id=j['id'], status=j['status'], skill=dict(id=j['subskill_id'], name=j['skill_name']), updatedAt=j['updated_at'],
                               failure=_failure_view(library.decode(j['failure_json']))) for j in jobs])


_STAGE_NAMES = {'static': 'the safety check', 'robot': 'the robot player', 'review': 'the model reviewer'}


def _failure_view(failure):
    """Why a build stopped: the last thing that turned the game down, in words a reviewer can read."""
    if not failure:
        return None
    history = failure.get('history') or []
    last = history[-1] if history else {}
    return dict(code=str(failure.get('code'))[:60], stoppedBy=_STAGE_NAMES.get(last.get('stage')), tries=len(history),
                problems=[str(p)[:300] for p in last.get('problems', [])][:8])


def _version(conn, version_id):
    row = conn.execute('SELECT * FROM game_versions WHERE id=?', (version_id,)).fetchone()
    if not row:
        raise AccountError('not_found', 'That game was not found.', 404)
    return row


def review_detail(security, version_id, active):
    with security.db.transaction() as conn:
        _reviewer(security, conn, active)
        return _review_row(conn, _version(conn, version_id), full=True)


def review_frame(security, version_id, active, seed=None):
    with security.db.transaction() as conn:
        _reviewer(security, conn, active)
        row = _version(conn, version_id)
    html, nonce = build_document(row['code'], row['css'], seed=seed, title=row['title'], kit_version=row['kit_version'])
    return html, frame_headers(nonce)


def decide(security, version_id, body, active):
    with security.db.transaction() as conn:
        _reviewer(security, conn, active)
        row = _version(conn, version_id)
        status = 'approved' if body.decision == 'approve' else 'retired'
        if row['status'] == 'retired' and status == 'approved':
            raise AccountError('game_retired', 'A retired game stays retired. Build a new one instead.', 409)
        conn.execute('UPDATE game_versions SET status=?,decided_at=?,decided_by=?,decision_note=? WHERE id=?',
                     (status, security.clock.now(), active.account_id, body.note.strip()[:300] or None, version_id))
        return _review_row(conn, _version(conn, version_id), full=True)
