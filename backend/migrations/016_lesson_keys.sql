-- The answer key a lesson needs for a problem the child missed, worked out while the upload is still being checked
-- (backend/lessons/earlykey.py), so the lesson can start straight at the writing step.
ALTER TABLE homework_problems ADD COLUMN lesson_key_json TEXT;
