-- Preview only. No schema changes or edits to existing lessons.
INSERT INTO ok_computer_staging.lessons
  (curriculum_key, subject, title, subtitle, emoji, sort_order, questions)
VALUES
  ('math-count-the-stars', 'math', 'Count the Stars', 'Tap to count, then pick how many.', '⭐', 9,
   '[{"prompt":"How many stars?","options":["1","2","3"],"answer":1},{"prompt":"How many stars?","options":["4","2","3"],"answer":2},{"prompt":"How many stars?","options":["5","4","3"],"answer":0}]')
ON DUPLICATE KEY UPDATE curriculum_key = 'math-count-the-stars';
