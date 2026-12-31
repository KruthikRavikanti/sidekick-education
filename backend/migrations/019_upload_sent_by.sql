-- Who sent a page in: 'kid' or 'parent'. Empty for pages from before this, and nobody is ever told about those.
-- The child's home screen uses it to say "Your grown-up added a page" only when that is true (backend/lessons/after_upload.py).
ALTER TABLE homework_uploads ADD COLUMN sent_by TEXT;
