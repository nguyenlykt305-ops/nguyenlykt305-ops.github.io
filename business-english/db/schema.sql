-- =====================================================================
--  Business English (ERP · PM · Kế toán) · Cơ sở dữ liệu SQLite
--  Sinh bằng: python3 tools/db_schema.py (đừng sửa tay file này). Bản Oracle: db/oracle (tiền tố BE_).
--  Thời gian lưu dạng 'YYYY-MM-DD HH:MM:SS' theo giờ Việt Nam (UTC+7); ngày dạng 'YYYY-MM-DD'.
-- =====================================================================
PRAGMA foreign_keys = ON;

-- Công việc (nghề): ERP, PM, kế toán, dùng chung. Dùng để lọc từ vựng, gắn nghề cho bài học và người dùng
CREATE TABLE jobs (
  job_code TEXT PRIMARY KEY,   -- erp, pm, acc, all
  name_vi TEXT NOT NULL,
  name_en TEXT NOT NULL,
  short_name TEXT NOT NULL
);

-- Người dùng: tài khoản quản trị (admin), quản lý, học viên
CREATE TABLE users (
  user_id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,   -- Tên đăng nhập đã chuẩn hoá (chữ thường, không dấu)
  display_name TEXT NOT NULL,   -- Họ tên hiển thị
  job_code TEXT REFERENCES jobs(job_code),   -- Công việc chính
  password_hash TEXT,   -- base64(PBKDF2-SHA256(mật khẩu, salt, PASSWORD_ITER vòng, 256 bit)). Không lưu mật khẩu dạng chữ. Trống ở bản đưa lên GitHub
  password_salt TEXT,   -- Salt dạng base64
  password_algo TEXT NOT NULL DEFAULT 'pbkdf2-sha256',
  password_iter INTEGER NOT NULL DEFAULT 120000,
  is_system INTEGER NOT NULL DEFAULT 0 CHECK (is_system IN (0, 1)),   -- 1: tài khoản admin mặc định, không xoá, không khoá được
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'locked')),   -- locked: bị khoá, không đăng nhập được
  created_at TEXT NOT NULL,
  last_login_at TEXT,
  login_count INTEGER NOT NULL DEFAULT 0
);

-- Vai trò: admin (quản trị), manager (quản lý), learner (học viên)
CREATE TABLE roles (
  role_id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT
);

-- Quyền. kind = base: ai cũng có; admin: chỉ tài khoản quản trị; grant: quản trị cấp cho từng vai trò
CREATE TABLE permissions (
  permission_id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  kind TEXT NOT NULL CHECK (kind IN ('base', 'grant', 'admin')),
  sort_order INTEGER NOT NULL
);

-- Vai trò nào có quyền nào (đúng như ma trận phân quyền trên web)
CREATE TABLE role_permissions (
  role_id INTEGER NOT NULL REFERENCES roles(role_id) ON DELETE CASCADE,
  permission_id INTEGER NOT NULL REFERENCES permissions(permission_id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

-- Người dùng có vai trò nào
CREATE TABLE user_roles (
  user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  role_id INTEGER NOT NULL REFERENCES roles(role_id) ON DELETE CASCADE,
  granted_at TEXT NOT NULL,
  PRIMARY KEY (user_id, role_id)
);

-- Chủ đề lớn (Unit) theo giáo trình QQ English Business English Book 4
CREATE TABLE units (
  unit_id TEXT PRIMARY KEY,   -- u1 … u5
  unit_no INTEGER NOT NULL,
  title_en TEXT NOT NULL,
  title_vi TEXT NOT NULL,
  emoji TEXT
);

-- Bài học: 10 bài mỗi Unit, đặt vào tình huống dự án Oracle EBS
CREATE TABLE lessons (
  lesson_id TEXT PRIMARY KEY,   -- u<unit>-l<số bài>, cũng là đường dẫn #bai-u1-l01 trên web
  unit_id TEXT NOT NULL REFERENCES units(unit_id),
  lesson_no INTEGER NOT NULL,
  lesson_code TEXT NOT NULL,   -- Mã hiển thị, vd 1.3
  sort_order INTEGER NOT NULL,
  title_en TEXT NOT NULL,
  title_vi TEXT NOT NULL,
  job_code TEXT NOT NULL REFERENCES jobs(job_code),   -- Nghề chính của tình huống
  scenario_vi TEXT NOT NULL,
  goal_vi TEXT NOT NULL,
  tip_vi TEXT,   -- Mẹo phát âm hoặc cách dùng
  speaking_task_vi TEXT NOT NULL,   -- Đề bài luyện nói
  sample_answer_en TEXT NOT NULL,
  sample_answer_vi TEXT,
  sample_answer_ipa TEXT,
  UNIQUE (unit_id, lesson_no)
);

-- Cụm từ, mẫu câu chính của bài
CREATE TABLE phrases (
  lesson_id TEXT NOT NULL REFERENCES lessons(lesson_id) ON DELETE CASCADE,
  phrase_no INTEGER NOT NULL,   -- Từ 1
  item_key TEXT NOT NULL UNIQUE,   -- Khoá trên web: p:<bài>:<số từ 0>
  text_en TEXT NOT NULL,
  text_vi TEXT NOT NULL,
  ipa TEXT,
  PRIMARY KEY (lesson_id, phrase_no)
);

-- Từ vựng công việc: từ có sẵn trong bài và từ riêng của nhóm (thuật ngữ công ty)
CREATE TABLE vocabulary (
  vocab_id TEXT PRIMARY KEY,   -- Khoá trên web: v:<bài>:<số> (có sẵn) hoặc c:<mã> (từ riêng)
  lesson_id TEXT REFERENCES lessons(lesson_id) ON DELETE CASCADE,   -- Trống với từ riêng
  sort_order INTEGER NOT NULL,
  term_en TEXT NOT NULL,
  meaning_vi TEXT NOT NULL,
  job_code TEXT NOT NULL REFERENCES jobs(job_code),
  ipa TEXT,
  example_en TEXT,
  example_vi TEXT,
  example_ipa TEXT,
  source TEXT NOT NULL DEFAULT 'builtin' CHECK (source IN ('builtin', 'custom')),
  created_by INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
  created_at TEXT
);

-- Hội thoại: hội thoại của từng bài (lesson) và hội thoại chủ đề tổng hợp theo nghề, 3 hội thoại mỗi Unit (topic)
CREATE TABLE dialogs (
  dialog_id TEXT PRIMARY KEY,   -- Hội thoại của bài: trùng mã bài (u1-l01); hội thoại chủ đề: u<unit>-c<số>, cũng là đường dẫn #hoi-thoai-u1-c1 trên web
  dialog_kind TEXT NOT NULL CHECK (dialog_kind IN ('lesson', 'topic')),   -- lesson: hội thoại trong bài; topic: hội thoại chủ đề của Unit
  unit_id TEXT NOT NULL REFERENCES units(unit_id),
  lesson_id TEXT UNIQUE REFERENCES lessons(lesson_id) ON DELETE CASCADE,   -- Bài chứa hội thoại; trống với hội thoại chủ đề
  sort_order INTEGER NOT NULL,
  title_en TEXT NOT NULL,
  title_vi TEXT NOT NULL,
  job_code TEXT NOT NULL REFERENCES jobs(job_code),   -- Nghề của tình huống
  scenario_vi TEXT NOT NULL
);

-- Hội thoại chủ đề ôn lại mẫu câu của những bài nào trong Unit
CREATE TABLE dialog_lessons (
  dialog_id TEXT NOT NULL REFERENCES dialogs(dialog_id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL REFERENCES lessons(lesson_id) ON DELETE CASCADE,
  PRIMARY KEY (dialog_id, lesson_id)
);

-- Hai vai A, B của từng hội thoại
CREATE TABLE dialog_speakers (
  dialog_id TEXT NOT NULL REFERENCES dialogs(dialog_id) ON DELETE CASCADE,
  speaker_role TEXT NOT NULL CHECK (speaker_role IN ('A', 'B')),
  speaker_name TEXT NOT NULL,
  job_title_en TEXT NOT NULL,
  job_title_vi TEXT NOT NULL,
  PRIMARY KEY (dialog_id, speaker_role)
);

-- Từng câu hội thoại
CREATE TABLE dialog_lines (
  dialog_id TEXT NOT NULL,
  line_no INTEGER NOT NULL,   -- Từ 1
  speaker_role TEXT NOT NULL,
  item_key TEXT NOT NULL UNIQUE,   -- Khoá trên web: l:<mã hội thoại>:<số từ 0>
  text_en TEXT NOT NULL,
  text_vi TEXT NOT NULL,
  ipa TEXT,
  PRIMARY KEY (dialog_id, line_no),
  FOREIGN KEY (dialog_id, speaker_role) REFERENCES dialog_speakers(dialog_id, speaker_role) ON DELETE CASCADE
);

-- Bảng âm Anh-Mỹ (ký hiệu toPhonetics) ở trang Phát âm
CREATE TABLE pronunciation_sounds (
  sound_id INTEGER PRIMARY KEY,
  sound_group TEXT NOT NULL CHECK (sound_group IN ('v', 'd', 'c')),   -- v nguyên âm đơn, d nguyên âm đôi, c phụ âm
  symbol TEXT NOT NULL,
  tip_vi TEXT NOT NULL
);

-- Từ ví dụ cho từng âm
CREATE TABLE sound_examples (
  sound_id INTEGER NOT NULL REFERENCES pronunciation_sounds(sound_id) ON DELETE CASCADE,
  example_no INTEGER NOT NULL,
  word_en TEXT NOT NULL,
  ipa TEXT,
  PRIMARY KEY (sound_id, example_no)
);

-- Từ điển phiên âm dùng trên web (toPhonetics / từ điển CMU). word_form = verb: cách đọc khi là động từ
CREATE TABLE ipa_dictionary (
  token TEXT NOT NULL,   -- Từ viết thường
  word_form TEXT NOT NULL DEFAULT 'base' CHECK (word_form IN ('base', 'verb', 'acronym')),
  ipa TEXT NOT NULL,
  PRIMARY KEY (token, word_form)
);

-- Kế hoạch học của từng người
CREATE TABLE study_plans (
  user_id INTEGER PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
  start_date TEXT NOT NULL,
  lessons_per_day INTEGER NOT NULL,
  review_weekday INTEGER,   -- 0 Chủ nhật … 6 thứ Bảy; trống: không có buổi ôn tập
  reminder_time TEXT NOT NULL,   -- Giờ nhắc học HH:MM
  minutes_per_day INTEGER NOT NULL,
  notify_enabled INTEGER NOT NULL DEFAULT 0 CHECK (notify_enabled IN (0, 1)),   -- 1: bật thông báo trên máy
  created_at TEXT
);

-- Các ngày học trong tuần của kế hoạch
CREATE TABLE study_plan_days (
  user_id INTEGER NOT NULL REFERENCES study_plans(user_id) ON DELETE CASCADE,
  weekday INTEGER NOT NULL,   -- 0 Chủ nhật … 6 thứ Bảy
  PRIMARY KEY (user_id, weekday)
);

-- Lịch học từng buổi do web xếp từ kế hoạch (cùng thuật toán với web)
CREATE TABLE plan_sessions (
  user_id INTEGER NOT NULL REFERENCES study_plans(user_id) ON DELETE CASCADE,
  session_date TEXT NOT NULL,
  session_kind TEXT NOT NULL CHECK (session_kind IN ('learn', 'review')),
  seq INTEGER NOT NULL,   -- Thứ tự bài trong buổi
  lesson_id TEXT NOT NULL REFERENCES lessons(lesson_id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, session_date, seq)
);

-- Buổi ôn tập tuần đã bấm "Đã ôn xong"
CREATE TABLE review_sessions (
  user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  review_date TEXT NOT NULL,
  done_at TEXT,
  PRIMARY KEY (user_id, review_date)
);

-- Tuỳ chọn hiển thị
CREATE TABLE user_settings (
  user_id INTEGER PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
  show_ipa INTEGER NOT NULL DEFAULT 1 CHECK (show_ipa IN (0, 1)),
  show_vi INTEGER NOT NULL DEFAULT 1 CHECK (show_vi IN (0, 1)),
  slow_speech INTEGER NOT NULL DEFAULT 0 CHECK (slow_speech IN (0, 1))
);

-- Tiến độ từng bài: bốn phần cụm từ, từ vựng, hội thoại, luyện nói; xong cả bốn là xong bài
CREATE TABLE lesson_progress (
  user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL REFERENCES lessons(lesson_id) ON DELETE CASCADE,
  phrases_done_at TEXT,
  vocab_done_at TEXT,
  dialog_done_at TEXT,
  speaking_done_at TEXT,
  completed_at TEXT,
  PRIMARY KEY (user_id, lesson_id)
);

-- Từ đã đánh dấu thuộc
CREATE TABLE known_vocabulary (
  user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  vocab_id TEXT NOT NULL REFERENCES vocabulary(vocab_id) ON DELETE CASCADE,
  known_at TEXT,
  PRIMARY KEY (user_id, vocab_id)
);

-- Luyện nghe: số lần nghe, số lần đúng của từng mục
CREATE TABLE listening_progress (
  user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  item_key TEXT NOT NULL,   -- p:… cụm từ, v:… / c:… từ vựng, l:… câu thoại, t:… bài nói
  item_kind TEXT NOT NULL CHECK (item_kind IN ('phrase', 'vocab', 'line', 'task')),
  lesson_id TEXT REFERENCES lessons(lesson_id) ON DELETE CASCADE,   -- Bài của mục; trống với câu của hội thoại chủ đề, từ riêng
  dialog_id TEXT REFERENCES dialogs(dialog_id) ON DELETE CASCADE,   -- Hội thoại của câu thoại (l:…)
  attempts INTEGER NOT NULL,
  correct_count INTEGER NOT NULL,
  last_attempt_at TEXT,
  PRIMARY KEY (user_id, item_key)
);

-- Luyện nói: số sao 0–3 của từng mục (lần tốt nhất, lần gần nhất)
CREATE TABLE speaking_progress (
  user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  item_key TEXT NOT NULL,   -- Như listening_progress, thêm sh:<bài> là nói theo câu mẫu
  item_kind TEXT NOT NULL CHECK (item_kind IN ('phrase', 'vocab', 'line', 'task')),
  lesson_id TEXT REFERENCES lessons(lesson_id) ON DELETE CASCADE,   -- Bài của mục; trống với câu của hội thoại chủ đề, từ riêng
  dialog_id TEXT REFERENCES dialogs(dialog_id) ON DELETE CASCADE,   -- Hội thoại của câu thoại (l:…)
  attempts INTEGER NOT NULL,
  best_stars INTEGER NOT NULL,
  last_stars INTEGER,
  last_attempt_at TEXT,
  PRIMARY KEY (user_id, item_key)
);

-- Hội thoại (của bài và chủ đề): số lần nghe cả bài, số lần đóng vai
CREATE TABLE dialog_progress (
  user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  dialog_id TEXT NOT NULL REFERENCES dialogs(dialog_id) ON DELETE CASCADE,
  play_count INTEGER NOT NULL DEFAULT 0,
  roleplay_count INTEGER NOT NULL DEFAULT 0,
  last_at TEXT,
  PRIMARY KEY (user_id, dialog_id)
);

-- Mỗi ngày học: số hoạt động và thời gian học (giây)
CREATE TABLE daily_activity (
  user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  activity_date TEXT NOT NULL,
  actions INTEGER NOT NULL DEFAULT 0,
  study_seconds INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, activity_date)
);

-- Mỗi lượt Luyện nghe, Luyện nói
CREATE TABLE practice_sessions (
  session_id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('listening', 'speaking')),
  practice_mode TEXT NOT NULL CHECK (practice_mode IN ('vocab', 'sentence', 'dictation', 'model')),   -- vocab từ vựng, sentence câu, dictation chép chính tả, model nói theo câu mẫu
  source TEXT,   -- Nội dung đã chọn: today, review, done, u:<unit>, l:<bài>, j:<nghề>, w:<ngày ôn tập>, g:<hội thoại>, ht (mọi hội thoại chủ đề), trống là tất cả
  correct_count INTEGER NOT NULL,
  question_count INTEGER NOT NULL,
  score_pct INTEGER,
  finished_at TEXT NOT NULL
);

-- Lịch sử đăng nhập
CREATE TABLE login_events (
  event_id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
  username TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('login', 'logout', 'fail', 'locked')),
  event_at TEXT NOT NULL,
  source_id TEXT   -- Mã bản ghi trên web
);

-- Bài học kèm Unit, nghề và số câu
CREATE VIEW v_lessons AS
SELECT l.lesson_id, l.lesson_code, u.unit_no, u.title_en AS unit_en, l.title_en, l.title_vi, j.name_vi AS job,
       (SELECT COUNT(*) FROM phrases p WHERE p.lesson_id = l.lesson_id) AS phrase_count,
       (SELECT COUNT(*) FROM vocabulary v WHERE v.lesson_id = l.lesson_id) AS vocab_count,
       (SELECT COUNT(*) FROM dialog_lines d JOIN dialogs g ON g.dialog_id = d.dialog_id WHERE g.lesson_id = l.lesson_id) AS line_count, l.sort_order
  FROM lessons l JOIN units u ON u.unit_id = l.unit_id JOIN jobs j ON j.job_code = l.job_code;

-- Từ vựng kèm bài, Unit, nghề
CREATE VIEW v_vocabulary AS
SELECT v.vocab_id, v.term_en, v.ipa, v.meaning_vi, j.name_vi AS job, v.job_code, l.lesson_code, u.unit_no, v.example_en, v.example_vi, v.source
  FROM vocabulary v JOIN jobs j ON j.job_code = v.job_code
  LEFT JOIN lessons l ON l.lesson_id = v.lesson_id LEFT JOIN units u ON u.unit_id = l.unit_id;

-- Hội thoại của bài và hội thoại chủ đề, kèm Unit, nghề, số câu
CREATE VIEW v_dialogs AS
SELECT g.dialog_id, g.dialog_kind, u.unit_no, u.title_en AS unit_en, l.lesson_code, g.title_en, g.title_vi, j.name_vi AS job,
       (SELECT COUNT(*) FROM dialog_lines d WHERE d.dialog_id = g.dialog_id) AS line_count,
       (SELECT COUNT(*) FROM dialog_lessons x WHERE x.dialog_id = g.dialog_id) AS practiced_lessons, g.sort_order
  FROM dialogs g JOIN units u ON u.unit_id = g.unit_id JOIN jobs j ON j.job_code = g.job_code
  LEFT JOIN lessons l ON l.lesson_id = g.lesson_id;

-- Kịch bản từng hội thoại (của bài và chủ đề)
CREATE VIEW v_dialog_script AS
SELECT g.dialog_id, g.dialog_kind, u.unit_no, l.lesson_code, g.title_en AS dialog_en, d.line_no, s.speaker_name, s.job_title_vi, d.text_en, d.ipa, d.text_vi
  FROM dialog_lines d JOIN dialogs g ON g.dialog_id = d.dialog_id JOIN units u ON u.unit_id = g.unit_id
  LEFT JOIN lessons l ON l.lesson_id = g.lesson_id
  JOIN dialog_speakers s ON s.dialog_id = d.dialog_id AND s.speaker_role = d.speaker_role;

-- Quyền của từng người theo vai trò
CREATE VIEW v_user_permissions AS
SELECT u.user_id, u.username, r.code AS role_code, p.code AS permission_code, p.name AS permission_name
  FROM users u JOIN user_roles ur ON ur.user_id = u.user_id JOIN roles r ON r.role_id = ur.role_id
  JOIN role_permissions rp ON rp.role_id = r.role_id JOIN permissions p ON p.permission_id = rp.permission_id;

-- Tiến độ từng người
CREATE VIEW v_user_progress AS
SELECT u.user_id, u.username, u.display_name, r.code AS role_code, u.job_code, u.status,
       (SELECT COUNT(*) FROM lesson_progress x WHERE x.user_id = u.user_id AND x.completed_at IS NOT NULL) AS lessons_done,
       (SELECT COUNT(*) FROM known_vocabulary x WHERE x.user_id = u.user_id) AS vocab_known,
       (SELECT COALESCE(SUM(x.attempts), 0) FROM listening_progress x WHERE x.user_id = u.user_id) AS listening_attempts,
       (SELECT CASE WHEN SUM(x.attempts) > 0 THEN ROUND(100.0 * SUM(x.correct_count) / SUM(x.attempts)) END FROM listening_progress x WHERE x.user_id = u.user_id) AS listening_pct,
       (SELECT COUNT(*) FROM speaking_progress x WHERE x.user_id = u.user_id AND x.best_stars >= 2) AS speaking_ok_items,
       (SELECT COUNT(*) FROM dialog_progress x WHERE x.user_id = u.user_id AND x.roleplay_count > 0) AS dialogs_roleplayed,
       (SELECT COUNT(*) FROM daily_activity x WHERE x.user_id = u.user_id AND x.actions > 0) AS active_days,
       (SELECT ROUND(COALESCE(SUM(x.study_seconds), 0) / 60.0) FROM daily_activity x WHERE x.user_id = u.user_id) AS study_minutes,
       (SELECT MAX(x.activity_date) FROM daily_activity x WHERE x.user_id = u.user_id AND x.actions > 0) AS last_study_date,
       u.last_login_at
  FROM users u LEFT JOIN user_roles ur ON ur.user_id = u.user_id LEFT JOIN roles r ON r.role_id = ur.role_id;

-- Tiến độ từng người theo Unit
CREATE VIEW v_unit_progress AS
SELECT u.user_id, u.username, n.unit_id, n.unit_no, n.title_en,
       COUNT(l.lesson_id) AS total_lessons,
       COUNT(p.completed_at) AS lessons_done
  FROM users u CROSS JOIN units n
  JOIN lessons l ON l.unit_id = n.unit_id
  LEFT JOIN lesson_progress p ON p.user_id = u.user_id AND p.lesson_id = l.lesson_id
 GROUP BY u.user_id, u.username, n.unit_id, n.unit_no, n.title_en;

-- Lịch học từng buổi kèm tên bài và tình trạng (done: bài đã xong / đã ôn)
CREATE VIEW v_plan_schedule AS
SELECT s.user_id, u.username, s.session_date, s.session_kind, s.seq, l.lesson_code, l.title_en,
       CASE WHEN s.session_kind = 'learn' THEN CASE WHEN p.completed_at IS NOT NULL THEN 1 ELSE 0 END
            ELSE CASE WHEN rv.done_at IS NOT NULL THEN 1 ELSE 0 END END AS done
  FROM plan_sessions s JOIN users u ON u.user_id = s.user_id JOIN lessons l ON l.lesson_id = s.lesson_id
  LEFT JOIN lesson_progress p ON p.user_id = s.user_id AND p.lesson_id = s.lesson_id
  LEFT JOIN review_sessions rv ON rv.user_id = s.user_id AND rv.review_date = s.session_date;

-- Mục cần ôn: nghe đúng dưới 67% hoặc nói chưa đạt 2 sao
CREATE VIEW v_items_to_review AS
SELECT x.user_id, x.item_key, x.lesson_id, x.dialog_id, 'listening' AS reason, x.attempts, x.correct_count AS score
  FROM listening_progress x WHERE x.attempts > 0 AND x.correct_count * 3 < x.attempts * 2
UNION ALL
SELECT y.user_id, y.item_key, y.lesson_id, y.dialog_id, 'speaking', y.attempts, y.best_stars
  FROM speaking_progress y WHERE y.attempts > 0 AND y.best_stars < 2;
