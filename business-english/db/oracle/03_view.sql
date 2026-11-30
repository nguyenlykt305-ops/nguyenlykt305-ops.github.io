SET DEFINE OFF
SET SQLBLANKLINES ON
SET FEEDBACK OFF
SET SERVEROUTPUT ON
WHENEVER SQLERROR EXIT FAILURE ROLLBACK
-- Business English · View (Oracle). Chạy bằng user BIZEN sau 01_bang.sql.

-- Bài học kèm Unit, nghề và số câu
CREATE OR REPLACE VIEW BE_LESSONS_V AS
SELECT l.lesson_id, l.lesson_code, u.unit_no, u.title_en AS unit_en, l.title_en, l.title_vi, j.name_vi AS job,
       (SELECT COUNT(*) FROM BE_PHRASES p WHERE p.lesson_id = l.lesson_id) AS phrase_count,
       (SELECT COUNT(*) FROM BE_VOCABULARY v WHERE v.lesson_id = l.lesson_id) AS vocab_count,
       (SELECT COUNT(*) FROM BE_DIALOG_LINES d JOIN BE_DIALOGS g ON g.dialog_id = d.dialog_id WHERE g.lesson_id = l.lesson_id) AS line_count, l.sort_order
  FROM BE_LESSONS l JOIN BE_UNITS u ON u.unit_id = l.unit_id JOIN BE_JOBS j ON j.job_code = l.job_code;

-- Từ vựng kèm bài, Unit, nghề
CREATE OR REPLACE VIEW BE_VOCABULARY_V AS
SELECT v.vocab_id, v.term_en, v.ipa, v.meaning_vi, j.name_vi AS job, v.job_code, l.lesson_code, u.unit_no, v.example_en, v.example_vi, v.source
  FROM BE_VOCABULARY v JOIN BE_JOBS j ON j.job_code = v.job_code
  LEFT JOIN BE_LESSONS l ON l.lesson_id = v.lesson_id LEFT JOIN BE_UNITS u ON u.unit_id = l.unit_id;

-- Hội thoại của bài và hội thoại chủ đề, kèm Unit, nghề, số câu
CREATE OR REPLACE VIEW BE_DIALOGS_V AS
SELECT g.dialog_id, g.dialog_kind, u.unit_no, u.title_en AS unit_en, l.lesson_code, g.title_en, g.title_vi, j.name_vi AS job,
       (SELECT COUNT(*) FROM BE_DIALOG_LINES d WHERE d.dialog_id = g.dialog_id) AS line_count,
       (SELECT COUNT(*) FROM BE_DIALOG_LESSONS x WHERE x.dialog_id = g.dialog_id) AS practiced_lessons, g.sort_order
  FROM BE_DIALOGS g JOIN BE_UNITS u ON u.unit_id = g.unit_id JOIN BE_JOBS j ON j.job_code = g.job_code
  LEFT JOIN BE_LESSONS l ON l.lesson_id = g.lesson_id;

-- Kịch bản từng hội thoại (của bài và chủ đề)
CREATE OR REPLACE VIEW BE_DIALOG_SCRIPT_V AS
SELECT g.dialog_id, g.dialog_kind, u.unit_no, l.lesson_code, g.title_en AS dialog_en, d.line_no, s.speaker_name, s.job_title_vi, d.text_en, d.ipa, d.text_vi
  FROM BE_DIALOG_LINES d JOIN BE_DIALOGS g ON g.dialog_id = d.dialog_id JOIN BE_UNITS u ON u.unit_id = g.unit_id
  LEFT JOIN BE_LESSONS l ON l.lesson_id = g.lesson_id
  JOIN BE_DIALOG_SPEAKERS s ON s.dialog_id = d.dialog_id AND s.speaker_role = d.speaker_role;

-- Quyền của từng người theo vai trò
CREATE OR REPLACE VIEW BE_USER_PERMISSIONS_V AS
SELECT u.user_id, u.username, r.code AS role_code, p.code AS permission_code, p.name AS permission_name
  FROM BE_USERS u JOIN BE_USER_ROLES ur ON ur.user_id = u.user_id JOIN BE_ROLES r ON r.role_id = ur.role_id
  JOIN BE_ROLE_PERMISSIONS rp ON rp.role_id = r.role_id JOIN BE_PERMISSIONS p ON p.permission_id = rp.permission_id;

-- Tiến độ từng người
CREATE OR REPLACE VIEW BE_USER_PROGRESS_V AS
SELECT u.user_id, u.username, u.display_name, r.code AS role_code, u.job_code, u.status,
       (SELECT COUNT(*) FROM BE_LESSON_PROGRESS x WHERE x.user_id = u.user_id AND x.completed_at IS NOT NULL) AS lessons_done,
       (SELECT COUNT(*) FROM BE_KNOWN_VOCABULARY x WHERE x.user_id = u.user_id) AS vocab_known,
       (SELECT COALESCE(SUM(x.attempts), 0) FROM BE_LISTENING_PROGRESS x WHERE x.user_id = u.user_id) AS listening_attempts,
       (SELECT CASE WHEN SUM(x.attempts) > 0 THEN ROUND(100.0 * SUM(x.correct_count) / SUM(x.attempts)) END FROM BE_LISTENING_PROGRESS x WHERE x.user_id = u.user_id) AS listening_pct,
       (SELECT COUNT(*) FROM BE_SPEAKING_PROGRESS x WHERE x.user_id = u.user_id AND x.best_stars >= 2) AS speaking_ok_items,
       (SELECT COUNT(*) FROM BE_DIALOG_PROGRESS x WHERE x.user_id = u.user_id AND x.roleplay_count > 0) AS dialogs_roleplayed,
       (SELECT COUNT(*) FROM BE_DAILY_ACTIVITY x WHERE x.user_id = u.user_id AND x.actions > 0) AS active_days,
       (SELECT ROUND(COALESCE(SUM(x.study_seconds), 0) / 60.0) FROM BE_DAILY_ACTIVITY x WHERE x.user_id = u.user_id) AS study_minutes,
       (SELECT MAX(x.activity_date) FROM BE_DAILY_ACTIVITY x WHERE x.user_id = u.user_id AND x.actions > 0) AS last_study_date,
       u.last_login_at
  FROM BE_USERS u LEFT JOIN BE_USER_ROLES ur ON ur.user_id = u.user_id LEFT JOIN BE_ROLES r ON r.role_id = ur.role_id;

-- Tiến độ từng người theo Unit
CREATE OR REPLACE VIEW BE_UNIT_PROGRESS_V AS
SELECT u.user_id, u.username, n.unit_id, n.unit_no, n.title_en,
       COUNT(l.lesson_id) AS total_lessons,
       COUNT(p.completed_at) AS lessons_done
  FROM BE_USERS u CROSS JOIN BE_UNITS n
  JOIN BE_LESSONS l ON l.unit_id = n.unit_id
  LEFT JOIN BE_LESSON_PROGRESS p ON p.user_id = u.user_id AND p.lesson_id = l.lesson_id
 GROUP BY u.user_id, u.username, n.unit_id, n.unit_no, n.title_en;

-- Lịch học từng buổi kèm tên bài và tình trạng (done: bài đã xong / đã ôn)
CREATE OR REPLACE VIEW BE_PLAN_SCHEDULE_V AS
SELECT s.user_id, u.username, s.session_date, s.session_kind, s.seq, l.lesson_code, l.title_en,
       CASE WHEN s.session_kind = 'learn' THEN CASE WHEN p.completed_at IS NOT NULL THEN 1 ELSE 0 END
            ELSE CASE WHEN rv.done_at IS NOT NULL THEN 1 ELSE 0 END END AS done
  FROM BE_PLAN_SESSIONS s JOIN BE_USERS u ON u.user_id = s.user_id JOIN BE_LESSONS l ON l.lesson_id = s.lesson_id
  LEFT JOIN BE_LESSON_PROGRESS p ON p.user_id = s.user_id AND p.lesson_id = s.lesson_id
  LEFT JOIN BE_REVIEW_SESSIONS rv ON rv.user_id = s.user_id AND rv.review_date = s.session_date;

-- Mục cần ôn: nghe đúng dưới 67% hoặc nói chưa đạt 2 sao
CREATE OR REPLACE VIEW BE_ITEMS_TO_REVIEW_V AS
SELECT x.user_id, x.item_key, x.lesson_id, x.dialog_id, 'listening' AS reason, x.attempts, x.correct_count AS score
  FROM BE_LISTENING_PROGRESS x WHERE x.attempts > 0 AND x.correct_count * 3 < x.attempts * 2
UNION ALL
SELECT y.user_id, y.item_key, y.lesson_id, y.dialog_id, 'speaking', y.attempts, y.best_stars
  FROM BE_SPEAKING_PROGRESS y WHERE y.attempts > 0 AND y.best_stars < 2;
