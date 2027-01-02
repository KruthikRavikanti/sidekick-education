-- sidekick: foreign keys off
-- "Show what you know": a check-up over a whole grade, in parts of 10 puzzles (backend/practice/checkup.py).
-- Each part is an ordinary set in practice_tests, so it counts for the skill map, lessons and games the moment it is finished.
CREATE TABLE practice_checkups (
    id TEXT PRIMARY KEY,
    kid_id TEXT NOT NULL REFERENCES kid_profiles(id) ON DELETE CASCADE,
    grade TEXT NOT NULL,
    set_number INTEGER NOT NULL,
    sent_by_parent INTEGER NOT NULL DEFAULT 0,
    state TEXT NOT NULL CHECK (state IN ('waiting','open','finished','dropped','taken_back')),
    score INTEGER,
    result_json TEXT,
    focus_skill_id TEXT,
    created_at REAL NOT NULL,
    updated_at REAL NOT NULL,
    finished_at REAL
);
CREATE INDEX practice_checkups_owner ON practice_checkups(kid_id,state,updated_at);
-- One at a time for each grade, whoever started it.
CREATE UNIQUE INDEX practice_checkups_one ON practice_checkups(kid_id,grade) WHERE state IN ('waiting','open');
-- SQLite cannot add a kind to a CHECK in place, so the table is copied. The tables that point at it do so by name.
CREATE TABLE practice_tests_new (
    id TEXT PRIMARY KEY,
    kid_id TEXT NOT NULL REFERENCES kid_profiles(id) ON DELETE CASCADE,
    kind TEXT NOT NULL CHECK (kind IN ('topic','spot','unit','grade')),
    grade TEXT NOT NULL,
    topic_id TEXT,
    unit_id TEXT,
    checkup_id TEXT REFERENCES practice_checkups(id) ON DELETE CASCADE,
    part INTEGER,
    set_number INTEGER NOT NULL,
    sent_by_parent INTEGER NOT NULL DEFAULT 0,
    state TEXT NOT NULL CHECK (state IN ('waiting','open','finished','dropped','taken_back')),
    plan_json TEXT NOT NULL,
    score INTEGER,
    result_json TEXT,
    focus_skill_id TEXT,
    created_at REAL NOT NULL,
    started_at REAL,
    finished_at REAL,
    CHECK ((kind='grade') = (checkup_id IS NOT NULL)),
    CHECK ((checkup_id IS NULL) = (part IS NULL))
);
INSERT INTO practice_tests_new (id,kid_id,kind,grade,topic_id,unit_id,set_number,sent_by_parent,state,plan_json,score,result_json,focus_skill_id,created_at,started_at,finished_at)
    SELECT id,kid_id,kind,grade,topic_id,unit_id,set_number,sent_by_parent,state,plan_json,score,result_json,focus_skill_id,created_at,started_at,finished_at FROM practice_tests ORDER BY rowid;
DROP TABLE practice_tests;
ALTER TABLE practice_tests_new RENAME TO practice_tests;
CREATE INDEX practice_tests_owner ON practice_tests(kid_id,state,created_at);
CREATE UNIQUE INDEX practice_tests_one_open ON practice_tests(kid_id) WHERE sent_by_parent=0 AND state='open';
CREATE UNIQUE INDEX practice_tests_one_sent ON practice_tests(kid_id,unit_id) WHERE sent_by_parent=1 AND state IN ('waiting','open');
-- A part is done once. One left for other puzzles is dropped, and planned again when the child comes back.
CREATE UNIQUE INDEX practice_tests_one_part ON practice_tests(checkup_id,part) WHERE state IN ('open','finished');
