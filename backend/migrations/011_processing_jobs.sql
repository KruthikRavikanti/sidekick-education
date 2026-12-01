CREATE TABLE processing_jobs (
    id TEXT PRIMARY KEY,
    kind TEXT NOT NULL CHECK (kind IN ('upload','game')),
    account_id TEXT REFERENCES accounts(id) ON DELETE CASCADE,
    kid_id TEXT REFERENCES kid_profiles(id) ON DELETE CASCADE,
    upload_id TEXT UNIQUE REFERENCES homework_uploads(id) ON DELETE CASCADE,
    game_job_id TEXT UNIQUE REFERENCES game_jobs(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','done','failed')),
    attempts INTEGER NOT NULL DEFAULT 0,
    available_at REAL NOT NULL,
    lease_token TEXT,
    lease_until REAL,
    error_code TEXT,
    created_at REAL NOT NULL,
    updated_at REAL NOT NULL,
    CHECK ((kind='upload' AND account_id IS NOT NULL AND kid_id IS NOT NULL AND upload_id IS NOT NULL AND game_job_id IS NULL)
        OR (kind='game' AND account_id IS NULL AND kid_id IS NULL AND upload_id IS NULL AND game_job_id IS NOT NULL))
);
CREATE INDEX processing_jobs_ready ON processing_jobs(status,available_at,lease_until);
CREATE TABLE processing_workers (
    id TEXT PRIMARY KEY,
    started_at REAL NOT NULL,
    heartbeat_at REAL NOT NULL
);
