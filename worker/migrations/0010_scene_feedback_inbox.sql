ALTER TABLE scene_feedback ADD COLUMN animation TEXT NOT NULL DEFAULT '';
ALTER TABLE scene_feedback ADD COLUMN act INTEGER;
ALTER TABLE scene_feedback ADD COLUMN line TEXT NOT NULL DEFAULT '';
ALTER TABLE scene_feedback ADD COLUMN read_at TEXT;

CREATE INDEX scene_feedback_animation_inbox ON scene_feedback(scene, version, animation, id);
