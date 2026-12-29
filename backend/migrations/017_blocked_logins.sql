-- Who tried to log in while ALLOWED_LOGIN_EMAILS was set and was turned away. One row per email and way of signing in.
CREATE TABLE blocked_logins (
    email TEXT NOT NULL,
    method TEXT NOT NULL CHECK (method IN ('google','password')),
    attempts INTEGER NOT NULL DEFAULT 1,
    first_at REAL NOT NULL,
    last_at REAL NOT NULL,
    PRIMARY KEY (email, method)
);
