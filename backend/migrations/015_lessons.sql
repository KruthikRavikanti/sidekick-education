CREATE TABLE lessons (
    id TEXT PRIMARY KEY,
    kid_id TEXT NOT NULL REFERENCES kid_profiles(id) ON DELETE CASCADE,
    upload_id TEXT NOT NULL REFERENCES homework_uploads(id) ON DELETE CASCADE,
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
    created_at REAL NOT NULL
);
CREATE INDEX lessons_owner ON lessons(kid_id,upload_id,created_at);
CREATE TABLE lesson_audio (
    lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    clip TEXT NOT NULL,
    mp3 BLOB NOT NULL,
    PRIMARY KEY (lesson_id,clip)
);
CREATE TABLE lesson_jobs (
    id TEXT PRIMARY KEY,
    kid_id TEXT NOT NULL REFERENCES kid_profiles(id) ON DELETE CASCADE,
    upload_id TEXT NOT NULL UNIQUE REFERENCES homework_uploads(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('queued','running','done','none','failed')),
    lesson_id TEXT REFERENCES lessons(id) ON DELETE SET NULL,
    outcome_json TEXT,
    attempts INTEGER NOT NULL DEFAULT 0,
    lease_until REAL,
    created_at REAL NOT NULL,
    updated_at REAL NOT NULL
);
CREATE INDEX lesson_jobs_ready ON lesson_jobs(status,created_at);
CREATE INDEX lesson_jobs_owner ON lesson_jobs(kid_id,created_at);
CREATE TABLE lesson_views (
    id TEXT PRIMARY KEY,
    lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    kid_id TEXT NOT NULL REFERENCES kid_profiles(id) ON DELETE CASCADE,
    request_key TEXT NOT NULL,
    whole INTEGER NOT NULL,
    ms INTEGER NOT NULL,
    turns_json TEXT NOT NULL,
    created_at REAL NOT NULL,
    UNIQUE (kid_id,request_key)
);
CREATE INDEX lesson_views_owner ON lesson_views(kid_id,lesson_id,created_at);
CREATE TABLE lesson_kit_requests (
    id TEXT PRIMARY KEY,
    upload_id TEXT NOT NULL REFERENCES homework_uploads(id) ON DELETE CASCADE,
    subskill_id TEXT NOT NULL,
    request_json TEXT NOT NULL,
    created_at REAL NOT NULL
)
