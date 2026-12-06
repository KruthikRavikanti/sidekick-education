-- What a whole worksheet practices, decided once per upload, so each problem is matched against the right skills.
ALTER TABLE homework_uploads ADD COLUMN topic_json TEXT;
-- The homework wording a game is built toward: question text only, private values removed.
ALTER TABLE game_jobs ADD COLUMN homework_json TEXT;
