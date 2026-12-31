-- The same homework question may count again on a later day, when it comes back on a new copy of the sheet (backend/gap/service.py,
-- _counted_before). This index allowed one count for good. The rule is kept in code, in the transaction that saves the answer.
DROP INDEX homework_first_question;
CREATE INDEX homework_question ON learning_evidence(kid_id,fingerprint) WHERE source='homework' AND fingerprint IS NOT NULL;
