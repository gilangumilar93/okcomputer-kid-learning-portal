-- Run only on OK-Computer-Staging, after arsyila-learning.sql.
INSERT INTO ok_computer_staging.lessons (curriculum_key,subject,title,subtitle,emoji,sort_order,questions)
VALUES ('coding-fix-the-robot','coding','Fix the Robot','Change one arrow to repair the robot’s path.','🛠️',23,NULL)
ON DUPLICATE KEY UPDATE curriculum_key = 'coding-fix-the-robot';
