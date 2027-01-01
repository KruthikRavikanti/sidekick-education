"""Pure rules for a skill's status: the latest uploaded work, and play done well."""
from copy import deepcopy

from .config import CONFIG, LearningConfig


def initial_state():
    return dict(status='unassessed', last_event_seq=0, observations={}, correct_count=0,
                incorrect_count=0, basis=None, closed_gap=False, strong_plays=0, shown_days=0)


def strong_play(result):
    """True when a finished game was done well without hints.

    The bar is the game's last, unaided round: solved on the first try, with no hint in any
    unaided round. Guided rounds are where the game coaches, so hints there do not count against it.
    """
    if not isinstance(result, dict):
        return False
    solo = result.get('solo')
    if not isinstance(solo, dict) or not solo.get('solved') or not solo.get('firstTry'):
        return False
    rounds = result.get('rounds') if isinstance(result.get('rounds'), list) else []
    return not any(isinstance(item, dict) and item.get('phase') == 'solo' and int(item.get('hints') or 0) > 0 for item in rounds)


def _under_support_line(group, config):
    """True when enough of one page or set was missed to mean something: at least one miss, and more than a slip in a
    long page. One wrong out of ten on the same skill is a slip. One wrong out of four is worth another look."""
    return group['incorrect'] > 0 and group['incorrect'] >= config.support_share * (group['incorrect'] + group['correct'])


def _mostly_new(group, config):
    """True when the child said "I haven't learned this yet" to enough of a set to mean the skill is new to them."""
    asked = group['correct'] + group['incorrect'] + group['not_learned']
    return group['not_learned'] > 0 and group['not_learned'] >= config.new_share * asked


def reduce_state(current, events, completed_assignments=None,
                 config: LearningConfig = CONFIG, now: float = 0, plays=(), checks=()):
    """Work out one skill's status from uploaded work and from play. Nothing is scheduled.

    Uploaded work, one upload or finished practice set at a time, oldest first:
    - **needs_support** takes a pattern, never one slip: `misses_for_support` wrong answers together, or a wrong answer
      in two pages or sets running;
    - **check_again** is a lone wrong answer. It clears with the next right work, or with one game done well;
    - **on_track** takes `correct_for_on_track` right answers since the latest wrong one. One right answer alone is
      not enough to say;
    - **new_to_them** is a child saying "I haven't learned this yet" to a third or more of a set's puzzles on the skill
      (`new_share`). It is never a wrong answer, and never proof that they know it: such a set shows nothing on track and
      closes no gap. On a skill already on track, one lone tap changes nothing. A second one does, unless
      `correct_for_on_track` right answers came in between.
    A page with one slip among many right answers (see `support_share`) counts as right work.

    Closing a gap takes repeated mastery, never one good sitting. After the latest wrong work that marked it, the skill
    has to be shown on `success_days_to_close_gap` different days. A day counts when it has a game done well without
    hints (see strong_play) or enough right answers. A lone slip along the way neither counts nor starts it over.

    Play. `plays` are the times of finished games on this skill that were done well without hints. With no gap open,
    games done well on enough different days show the skill on_track. Play marks needs_support in one case only. `checks` are the
    times a game on this skill was played to find out whether a later skill fails because of it, and was not done well
    (see foundation.py): homework never shows an earlier grade's skill, so nothing else could. It closes like any other gap.

    The same question counts once a day. On a later day it counts again: a practice puzzle because the bank has only a few sets
    for each topic, and a homework question because the same sheet is handed out again. Whether a page is a new copy or the same
    sheet of paper sent twice is settled before it gets here (`_counted_before` in service.py).
    Each event may carry `group` (its upload) and `created_at`; an event without a group stands alone. Historical
    check/practice/recheck events are ignored. This is an observation of recent work, not a diagnosis.
    """
    state = initial_state() | deepcopy(current or {})
    observations = dict(state.get('observations') or {})
    groups = {}
    for event in sorted(events, key=lambda value: value['seq']):
        if event['seq'] <= state['last_event_seq']:
            continue
        state['last_event_seq'] = event['seq']
        if event.get('source') not in ('homework', 'practice_test') or not event.get('eligible'):
            continue
        said = event.get('correctness')
        if said not in ('correct', 'incorrect') and not (event['source'] == 'practice_test' and said == 'not_learned'):
            continue
        at = float(event.get('created_at') or 0)
        if said != 'not_learned':
            identity = event.get('fingerprint') or event.get('source_ref')
            if identity:
                identity = f'{identity}@{config.date(at)}'
                if identity in observations:
                    continue
                observations[identity] = said
        key = event.get('group') or f"event:{event['seq']}"
        group = groups.setdefault(key, dict(seq=event['seq'], at=0, correct=0, incorrect=0, not_learned=0))
        group[said] += 1
        group['at'] = max(group['at'], at)
    state['observations'] = observations
    state['correct_count'] = list(observations.values()).count('correct')
    state['incorrect_count'] = list(observations.values()).count('incorrect')

    # One timeline: uploads (kind 0), games done well (kind 1) and failed checks (kind 2), oldest first.
    timeline = [(group['at'], 0, group['seq'], group) for group in groups.values()]
    timeline += [(float(play['at']), 1, index, play) for index, play in enumerate(plays)]
    timeline += [(float(check['at']), 2, index, check) for index, check in enumerate(checks)]
    status, basis, closed, days = state['status'], state.get('basis'), bool(state.get('closed_gap')), set()
    # Since the work that marked a gap: each day that showed the skill, and what showed it ('work', 'play').
    shown = {}
    missed_last = False   # the page or set before this one was missed too
    tapped_last = False   # a skill on track got a lone "I haven't learned this yet", and nothing has shown it since
    right_since = 0       # right answers since the latest miss, or since the last day that counted
    last_shown = None     # when it was last shown right
    for _, kind, _, item in sorted(timeline, key=lambda value: value[:3]):
        if kind == 2:
            status, basis, closed, right_since, tapped_last = 'needs_support', 'play', False, 0, False
            days.clear()
            shown.clear()
            continue
        day = item.get('day') or config.date(float(item['at']))
        if kind == 1 or item['correct'] and not _under_support_line(item, config) and not _mostly_new(item, config):
            last_shown = float(item['at'])
        if kind == 0:
            missed = _under_support_line(item, config)
            if missed and (item['incorrect'] >= config.misses_for_support or missed_last):
                status, basis, closed, right_since, tapped_last = 'needs_support', 'work', False, 0, False
                days.clear()
                shown.clear()
            elif _mostly_new(item, config):
                right_since = 0
                if status == 'on_track' and item['not_learned'] == 1 and not missed and not tapped_last:
                    tapped_last = True   # a child who has shown the skill and skips one puzzle has still shown it
                elif status != 'needs_support':
                    status, basis, closed, tapped_last = 'new_to_them', 'work', False, False
                    days.clear()
            elif missed:
                tapped_last = False
                right_since = item['correct']
                if status == 'needs_support':
                    right_since = 0
                else:
                    status, basis, closed = 'check_again', 'work', False
                    days.clear()
            elif item['correct']:
                right_since += item['correct']
                if status == 'needs_support':
                    if right_since >= config.correct_to_close_gap:
                        shown.setdefault(day, set()).add('work')
                        right_since = 0
                elif right_since >= config.correct_for_on_track:
                    status, basis, tapped_last = 'on_track', 'work', False
                elif status == 'on_track':
                    basis = 'work'
            if item['correct'] or item['incorrect']:
                missed_last = missed
        else:
            days.add(day)
            if status == 'needs_support':
                shown.setdefault(day, set()).add('play')
            elif status == 'check_again' or status != 'on_track' and len(days) >= config.strong_plays_for_on_track:
                status, basis = 'on_track', 'play'
        if status == 'needs_support' and len(shown) >= config.success_days_to_close_gap:
            sources = set().union(*shown.values())
            status, closed, missed_last = 'on_track', True, False
            basis = sources.pop() if len(sources) == 1 else 'mixed'
    state.update(status=status, basis=basis if status != 'unassessed' else None, closed_gap=closed, strong_plays=len(days),
                 shown_days=len(shown), last_shown=last_shown)
    return state, []
