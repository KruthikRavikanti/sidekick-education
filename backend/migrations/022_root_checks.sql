-- A game on an earlier skill that was played as a check and was not done well (backend/gap/foundation.py). It is the one way play marks a
-- skill "needs support". `for_skill_id` is the skill that builds on it, and `level` how many steps back it is from the child's own work.
CREATE TABLE root_checks (
    run_id TEXT PRIMARY KEY REFERENCES game_runs(id) ON DELETE CASCADE,
    kid_id TEXT NOT NULL REFERENCES kid_profiles(id) ON DELETE CASCADE,
    subskill_id TEXT NOT NULL REFERENCES catalog_subskills(id),
    for_skill_id TEXT NOT NULL REFERENCES catalog_subskills(id),
    level INTEGER NOT NULL,
    created_at REAL NOT NULL
);
CREATE INDEX root_checks_by_kid ON root_checks(kid_id,subskill_id,created_at);
