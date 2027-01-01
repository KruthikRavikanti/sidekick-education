"""The earlier skill first.

A skill often won't stick because an earlier one never did: a child who can't add fractions may never have got equal fractions. Homework
rarely shows that, since it is about this year's work. So when a skill needs support, the earlier skill it builds on is checked with a
game before more practice on the skill itself:

- the game is done well (see `strong_play`): the earlier skill is fine, and the child goes on to the skill itself;
- the game is finished but not done well: the earlier skill needs support too. What it builds on is checked the same way, and then the
  child works back up, each skill on track before the next one;
- the game is left half played: it is offered again.

Only links the skill map is sure of are followed, at most `levels_back` of them (backend/gap/config.json), and only to a skill there is a
game for. The child is only ever shown the next game, never a status or that anything was checked.
"""
from dataclasses import dataclass

from .catalog import get_roots
from .config import CONFIG


@dataclass(frozen=True)
class Step:
    skill: str
    check: bool = False   # nothing says yet whether the child has this one: the game finds out


def standing(state):
    """What is known of a skill: 'fine', 'weak' or 'unknown'. Done well once in a game since its last miss is fine."""
    if state['status'] == 'needs_support':
        return 'weak'
    return 'fine' if state['status'] == 'on_track' or state.get('strong_plays') else 'unknown'


def steps(conn, skill_id, state_of, has_game, marks):
    """The way up to a skill: the one to play now first, the skill itself last. Just the skill itself when it doesn't need support or
    nothing it builds on stands in the way. `state_of` and `has_game` take a skill id, and `marks` is what `marked` found: a skill that
    only a check says is weak is already some steps back from the child's own work."""
    path, now, state = [Step(skill_id)], skill_id, state_of(skill_id)
    if state['status'] != 'needs_support':
        return path
    for _ in range(CONFIG.levels_back - (marks.get(skill_id, 0) if state.get('basis') == 'play' else 0)):
        root = next((edge['target_id'] for edge in get_roots(conn, now, usable_only=True)), None)
        if root is None or any(step.skill == root for step in path) or not has_game(root):
            break
        known = standing(state_of(root))
        if known == 'fine':
            break
        path.insert(0, Step(root, check=known == 'unknown'))
        if known == 'unknown':
            break
        now = root
    return path


def failed_checks(conn, kid_id, skill_id):
    """When a game on this skill was played as a check and not done well, oldest first."""
    return [dict(at=row['completed_at'], day=CONFIG.date(row['completed_at'])) for row in conn.execute(
        'SELECT r.completed_at FROM root_checks c JOIN game_runs r ON r.id=c.run_id WHERE c.kid_id=? AND c.subskill_id=? ORDER BY r.completed_at,r.id', (kid_id, skill_id))]


def marked(conn, kid_id):
    """{skill: how many steps back from the child's own work} for the earlier skills a check has marked, newest first."""
    return {row['subskill_id']: row['level'] for row in conn.execute(
        'SELECT subskill_id,MIN(level) AS level,MAX(created_at) AS at FROM root_checks WHERE kid_id=? GROUP BY subskill_id ORDER BY at DESC,subskill_id', (kid_id,))}


def builds_up_to(conn, kid_id, skill_id):
    """The skill an earlier one was last checked for, or None."""
    row = conn.execute('SELECT for_skill_id FROM root_checks WHERE kid_id=? AND subskill_id=? ORDER BY created_at DESC LIMIT 1', (kid_id, skill_id)).fetchone()
    return row['for_skill_id'] if row else None


def mark(conn, kid_id, run_id, skill_id, for_skill_id, level, now):
    conn.execute('INSERT OR IGNORE INTO root_checks VALUES (?,?,?,?,?,?)', (run_id, kid_id, skill_id, for_skill_id, level, now))
