"""Pure rules for a skill's status: the latest uploaded work, and play done well."""
from copy import deepcopy

from .config import CONFIG, LearningConfig


def initial_state():
    return dict(status='unassessed', last_event_seq=0, observations={}, correct_count=0,
                incorrect_count=0, basis=None, closed_gap=False, strong_plays=0)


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


def reduce_state(current, events, completed_assignments=None,
                 config: LearningConfig = CONFIG, now: float = 0, plays=()):
    """Work out one skill's status from uploaded work and from play. Nothing is scheduled.

    Uploaded work, one upload at a time, oldest first. The latest work wins:
    - an upload with eligible incorrect work at the configured threshold marks needs_support;
    - a later upload with enough correct answers and none incorrect closes that gap (on_track);
    - with no gap open, any correct answer supports on_track.

    Play. `plays` are the times of finished games on this skill that were done well without
    hints (see strong_play). Done well on enough different days after the latest incorrect
    work, they move the skill to on_track too. Play never marks needs_support.

    The same question counts once, the first time it is seen, so re-uploading a page changes
    nothing. Each event may carry `group` (its upload) and `created_at`; an event without a
    group stands alone. Historical check/practice/recheck events are ignored. This is an
    observation of recent work, not a diagnostic confirmation or a mastery judgment.
    """
    state = initial_state() | deepcopy(current or {})
    observations = dict(state.get('observations') or {})
    groups = {}
    for event in sorted(events, key=lambda value: value['seq']):
        if event['seq'] <= state['last_event_seq']:
            continue
        state['last_event_seq'] = event['seq']
        if event.get('source') != 'homework' or not event.get('eligible'):
            continue
        if event.get('correctness') not in ('correct', 'incorrect'):
            continue
        identity = event.get('fingerprint') or event.get('source_ref')
        if identity:
            if identity in observations:
                continue
            observations[identity] = event['correctness']
        key = event.get('group') or f"event:{event['seq']}"
        group = groups.setdefault(key, dict(seq=event['seq'], at=0, correct=0, incorrect=0))
        group[event['correctness']] += 1
        group['at'] = max(group['at'], float(event.get('created_at') or 0))
    state['observations'] = observations
    state['correct_count'] = list(observations.values()).count('correct')
    state['incorrect_count'] = list(observations.values()).count('incorrect')

    # One timeline: uploads (kind 0) and games done well (kind 1), oldest first.
    timeline = [(group['at'], 0, group['seq'], group) for group in groups.values()]
    timeline += [(float(play['at']), 1, index, play) for index, play in enumerate(plays)]
    status, basis, closed, days = state['status'], state.get('basis'), bool(state.get('closed_gap')), set()
    for _, kind, _, item in sorted(timeline, key=lambda value: value[:3]):
        if kind == 0:
            if item['incorrect'] >= config.homework_errors_for_support:
                status, basis, closed = 'needs_support', 'work', False
                days.clear()
            elif status == 'needs_support':
                if item['correct'] >= config.correct_to_close_gap:
                    status, basis, closed = 'on_track', 'work', True
            elif item['correct']:
                status, basis = 'on_track', 'work'
        else:
            days.add(item.get('day') or config.date(float(item['at'])))
            if status != 'on_track' and len(days) >= config.strong_plays_for_on_track:
                closed = status == 'needs_support'
                status, basis = 'on_track', 'play'
    state.update(status=status, basis=basis if status != 'unassessed' else None, closed_gap=closed, strong_plays=len(days))
    return state, []
