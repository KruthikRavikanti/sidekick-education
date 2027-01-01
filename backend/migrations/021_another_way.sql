-- "Show me another way": one step of a lesson explained differently, made only when a child asks for it (backend/lessons/another.py).
-- `kind` is the sort of explanation (picture, written, smaller, method), so a step has one of each at most and a second ask is free.
CREATE TABLE lesson_another (
    id TEXT PRIMARY KEY,
    lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    kid_id TEXT NOT NULL REFERENCES kid_profiles(id) ON DELETE CASCADE,
    part INTEGER NOT NULL,
    step INTEGER NOT NULL,
    kind TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('queued','running','ready','failed')),
    script_json TEXT,
    kit_js TEXT,
    message_token TEXT NOT NULL,
    outcome_json TEXT,
    attempts INTEGER NOT NULL DEFAULT 0,
    lease_until REAL,
    created_at REAL NOT NULL,
    updated_at REAL NOT NULL,
    UNIQUE (lesson_id,part,step,kind)
);
CREATE INDEX lesson_another_ready ON lesson_another(status,created_at);
CREATE INDEX lesson_another_owner ON lesson_another(kid_id,created_at);
CREATE TABLE lesson_another_audio (
    another_id TEXT NOT NULL REFERENCES lesson_another(id) ON DELETE CASCADE,
    clip TEXT NOT NULL,
    mp3 BLOB NOT NULL,
    PRIMARY KEY (another_id,clip)
);
-- Every tap on the button, with the skill and the picture that was on the board. Many taps on one picture means the first version needs work.
CREATE TABLE lesson_another_taps (
    id TEXT PRIMARY KEY,
    lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    kid_id TEXT NOT NULL REFERENCES kid_profiles(id) ON DELETE CASCADE,
    part INTEGER NOT NULL,
    step INTEGER NOT NULL,
    subskill_id TEXT NOT NULL,
    piece TEXT NOT NULL,
    way TEXT NOT NULL,
    created_at REAL NOT NULL
);
CREATE INDEX lesson_another_taps_picture ON lesson_another_taps(piece,subskill_id);
