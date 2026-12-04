-- Run only on OK-Computer-Staging. Existing keys, scores and lesson IDs are unchanged.
ALTER TABLE ok_computer_staging.lessons MODIFY COLUMN subject ENUM('math','english','science','coding') NOT NULL;
CREATE TABLE IF NOT EXISTS ok_computer_staging.parent_learning_settings (
  parent_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
  mode ENUM('guided','free') NOT NULL DEFAULT 'guided'
);
INSERT INTO ok_computer_staging.lessons (curriculum_key,subject,title,subtitle,emoji,sort_order,questions)
VALUES ('coding-robot-path','coding','Robot Path','Put arrows in order to guide a robot to a star.','🤖',22,NULL)
ON DUPLICATE KEY UPDATE curriculum_key = 'coding-robot-path';
