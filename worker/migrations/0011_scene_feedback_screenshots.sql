ALTER TABLE scene_feedback ADD COLUMN screenshot_keys TEXT NOT NULL DEFAULT '[]';
CREATE UNIQUE INDEX scene_feedback_screenshots ON scene_feedback(screenshot_keys) WHERE screenshot_keys <> '[]';
