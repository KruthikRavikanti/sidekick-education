-- sidekick: foreign keys off
-- Practice puzzles: 10 puzzles from the question bank, for a child with no homework to upload.
-- A finished set counts for the child's skills like one upload, and a lesson can now come from one.
CREATE TABLE practice_tests (
    id TEXT PRIMARY KEY,
    kid_id TEXT NOT NULL REFERENCES kid_profiles(id) ON DELETE CASCADE,
    kind TEXT NOT NULL CHECK (kind IN ('topic','spot','unit')),
    grade TEXT NOT NULL,
    topic_id TEXT,
    unit_id TEXT,
    set_number INTEGER NOT NULL,
    sent_by_parent INTEGER NOT NULL DEFAULT 0,
    state TEXT NOT NULL CHECK (state IN ('waiting','open','finished','dropped','taken_back')),
    plan_json TEXT NOT NULL,
    score INTEGER,
    result_json TEXT,
    focus_skill_id TEXT,
    created_at REAL NOT NULL,
    started_at REAL,
    finished_at REAL
);
CREATE INDEX practice_tests_owner ON practice_tests(kid_id,state,created_at);
-- One unfinished set of the child's own at a time, and one waiting set for each unit a parent sent.
CREATE UNIQUE INDEX practice_tests_one_open ON practice_tests(kid_id) WHERE sent_by_parent=0 AND state='open';
CREATE UNIQUE INDEX practice_tests_one_sent ON practice_tests(kid_id,unit_id) WHERE sent_by_parent=1 AND state IN ('waiting','open');
CREATE TABLE practice_answers (
    test_id TEXT NOT NULL REFERENCES practice_tests(id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    question_id TEXT NOT NULL,
    question_json TEXT NOT NULL,
    topic_id TEXT NOT NULL,
    skill_id TEXT NOT NULL,
    answer_json TEXT,
    result TEXT NOT NULL CHECK (result IN ('right','wrong','not_learned')),
    answered_at REAL NOT NULL,
    PRIMARY KEY (test_id,position)
);
CREATE INDEX practice_answers_skill ON practice_answers(skill_id,test_id);
-- A lesson, its build and its kit request come from an upload or from a finished practice set, never both.
-- SQLite cannot drop NOT NULL in place, so the three tables are copied. lesson_audio and lesson_views point at
-- lessons by name, so they follow the renamed copy.
CREATE TABLE lessons_new (
    id TEXT PRIMARY KEY,
    kid_id TEXT NOT NULL REFERENCES kid_profiles(id) ON DELETE CASCADE,
    upload_id TEXT REFERENCES homework_uploads(id) ON DELETE CASCADE,
    practice_test_id TEXT REFERENCES practice_tests(id) ON DELETE CASCADE,
    problem_id TEXT NOT NULL,
    subskill_id TEXT NOT NULL,
    title TEXT NOT NULL,
    lesson_json TEXT NOT NULL,
    kit_js TEXT NOT NULL,
    frame_version TEXT NOT NULL,
    message_token TEXT NOT NULL,
    model TEXT NOT NULL,
    prompt_version TEXT NOT NULL,
    voice TEXT NOT NULL,
    report_json TEXT NOT NULL,
    review_json TEXT,
    created_at REAL NOT NULL,
    CHECK ((upload_id IS NULL) <> (practice_test_id IS NULL))
);
INSERT INTO lessons_new (id,kid_id,upload_id,problem_id,subskill_id,title,lesson_json,kit_js,frame_version,message_token,model,prompt_version,voice,report_json,review_json,created_at)
    SELECT id,kid_id,upload_id,problem_id,subskill_id,title,lesson_json,kit_js,frame_version,message_token,model,prompt_version,voice,report_json,review_json,created_at FROM lessons;
DROP TABLE lessons;
ALTER TABLE lessons_new RENAME TO lessons;
CREATE INDEX lessons_owner ON lessons(kid_id,upload_id,created_at);
CREATE INDEX lessons_practice ON lessons(kid_id,practice_test_id);
CREATE TABLE lesson_jobs_new (
    id TEXT PRIMARY KEY,
    kid_id TEXT NOT NULL REFERENCES kid_profiles(id) ON DELETE CASCADE,
    upload_id TEXT UNIQUE REFERENCES homework_uploads(id) ON DELETE CASCADE,
    practice_test_id TEXT UNIQUE REFERENCES practice_tests(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('queued','running','done','none','failed')),
    lesson_id TEXT REFERENCES lessons(id) ON DELETE SET NULL,
    outcome_json TEXT,
    attempts INTEGER NOT NULL DEFAULT 0,
    lease_until REAL,
    created_at REAL NOT NULL,
    updated_at REAL NOT NULL,
    CHECK ((upload_id IS NULL) <> (practice_test_id IS NULL))
);
INSERT INTO lesson_jobs_new (id,kid_id,upload_id,status,lesson_id,outcome_json,attempts,lease_until,created_at,updated_at)
    SELECT id,kid_id,upload_id,status,lesson_id,outcome_json,attempts,lease_until,created_at,updated_at FROM lesson_jobs;
DROP TABLE lesson_jobs;
ALTER TABLE lesson_jobs_new RENAME TO lesson_jobs;
CREATE INDEX lesson_jobs_ready ON lesson_jobs(status,created_at);
CREATE INDEX lesson_jobs_owner ON lesson_jobs(kid_id,created_at);
CREATE TABLE lesson_kit_requests_new (
    id TEXT PRIMARY KEY,
    upload_id TEXT REFERENCES homework_uploads(id) ON DELETE CASCADE,
    practice_test_id TEXT REFERENCES practice_tests(id) ON DELETE CASCADE,
    subskill_id TEXT NOT NULL,
    request_json TEXT NOT NULL,
    created_at REAL NOT NULL,
    CHECK ((upload_id IS NULL) <> (practice_test_id IS NULL))
);
INSERT INTO lesson_kit_requests_new (id,upload_id,subskill_id,request_json,created_at)
    SELECT id,upload_id,subskill_id,request_json,created_at FROM lesson_kit_requests;
DROP TABLE lesson_kit_requests;
ALTER TABLE lesson_kit_requests_new RENAME TO lesson_kit_requests;
