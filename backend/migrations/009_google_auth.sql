ALTER TABLE accounts ADD COLUMN password_auth_enabled INTEGER NOT NULL DEFAULT 1 CHECK (password_auth_enabled IN (0,1));
ALTER TABLE sessions ADD COLUMN google_verified_at REAL;
CREATE TABLE account_google_identities (
    subject TEXT PRIMARY KEY,
    account_id TEXT NOT NULL UNIQUE REFERENCES accounts(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    created_at REAL NOT NULL
);
CREATE TABLE google_auth_flows (
    state_digest TEXT PRIMARY KEY,
    browser_digest TEXT NOT NULL,
    nonce TEXT NOT NULL,
    code_verifier TEXT NOT NULL,
    intent TEXT NOT NULL CHECK (intent IN ('signin','link','pin')),
    session_digest TEXT REFERENCES sessions(token_digest) ON DELETE CASCADE,
    session_version INTEGER,
    account_id TEXT REFERENCES accounts(id) ON DELETE CASCADE,
    expires_at REAL NOT NULL
);
CREATE INDEX google_auth_flows_expiry ON google_auth_flows(expires_at);
CREATE INDEX google_auth_flows_browser ON google_auth_flows(browser_digest);
