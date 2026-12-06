ALTER TABLE homework_uploads ADD COLUMN stored_bytes INTEGER NOT NULL DEFAULT 0;
CREATE TABLE family_daily_usage (
    account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    day TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('uploads','model_calls','game_builds')),
    amount INTEGER NOT NULL CHECK (amount >= 0),
    PRIMARY KEY (account_id,day,kind)
);
