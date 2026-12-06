-- sidekick: foreign keys off
-- A child can be in any grade from kindergarten through grade 12. SQLite cannot change a CHECK in place,
-- so kid_profiles is copied into a table with the wider rule, the old table is dropped and the copy renamed.
-- Every other table refers to kid_profiles by name, so their references follow the renamed copy.
CREATE TABLE kid_profiles_k12 (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    first_name TEXT NOT NULL,
    grade TEXT NOT NULL CHECK (grade IN ('K','1','2','3','4','5','6','7','8','9','10','11','12')),
    avatar_key TEXT NOT NULL CHECK (avatar_key IN ('fox','owl','bear','bunny','cat','panda')),
    created_at REAL NOT NULL
);
INSERT INTO kid_profiles_k12 (id,account_id,first_name,grade,avatar_key,created_at)
    SELECT id,account_id,first_name,grade,avatar_key,created_at FROM kid_profiles;
DROP TABLE kid_profiles;
ALTER TABLE kid_profiles_k12 RENAME TO kid_profiles;
CREATE INDEX kids_account ON kid_profiles(account_id);
