ALTER TABLE accounts ADD COLUMN email_verified_at REAL;
CREATE TABLE account_email_tokens (
    token_digest TEXT PRIMARY KEY,
    account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    purpose TEXT NOT NULL CHECK (purpose IN ('verify','reset')),
    email TEXT NOT NULL,
    expires_at REAL NOT NULL,
    consumed_at REAL,
    created_at REAL NOT NULL
);
CREATE INDEX account_email_tokens_account ON account_email_tokens(account_id,purpose);
CREATE INDEX account_email_tokens_expiry ON account_email_tokens(expires_at);
