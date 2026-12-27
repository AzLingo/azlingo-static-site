ALTER TABLE review_activity
  DROP CONSTRAINT IF EXISTS review_activity_event_type_check;

ALTER TABLE review_activity
  ADD CONSTRAINT review_activity_event_type_check
  CHECK (event_type IN ('opened', 'listened', 'verified', 'edited', 'rejected', 'flagged', 'restored'));
