-- =====================================================================
--  Bé học tiếng Anh · Cơ sở dữ liệu SQLite
--  Mở trên MacBook:  sqlite3 be-hoc-tieng-anh.db   (hoặc DB Browser for SQLite, TablePlus)
--  Thời gian lưu dạng 'YYYY-MM-DD HH:MM:SS' theo giờ Việt Nam (UTC+7).
--  Dựng lại: bash tools/chay_tat_ca.sh   (hoặc python3 tools/build_db.py <out.db>)
-- =====================================================================
PRAGMA foreign_keys = ON;

-- ---------------------------------------------------------------------
-- 1. NGƯỜI DÙNG: tài khoản đăng nhập (bé, bố mẹ/cô giáo, quản trị)
--    Mật khẩu KHÔNG lưu dạng chữ: chỉ lưu hash PBKDF2-SHA256 (256 bit) + salt, dạng base64,
--    giống cách web kiểm tra mật khẩu. Tài khoản hệ thống 'admin' có is_system = 1.
-- ---------------------------------------------------------------------
CREATE TABLE users (
  user_id        INTEGER PRIMARY KEY AUTOINCREMENT,
  username       TEXT    NOT NULL UNIQUE,              -- tên đăng nhập đã chuẩn hoá (chữ thường)
  display_name   TEXT    NOT NULL,                     -- tên như lúc tạo (giữ chữ hoa, dấu)
  avatar         TEXT,                                 -- hình đại diện (emoji)
  password_hash  TEXT,                                 -- base64(PBKDF2-SHA256); để trống ở bản đưa lên GitHub
  password_salt  TEXT,                                 -- salt base64
  password_algo  TEXT    NOT NULL DEFAULT 'pbkdf2-sha256',
  password_iter  INTEGER NOT NULL DEFAULT 120000,      -- số vòng lặp PBKDF2
  is_system      INTEGER NOT NULL DEFAULT 0 CHECK (is_system IN (0, 1)),   -- 1: tài khoản admin mặc định, không xoá được
  status         TEXT    NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'locked', 'disabled')),
  created_at     TEXT    NOT NULL,
  last_login_at  TEXT,
  login_count    INTEGER NOT NULL DEFAULT 0
);

-- ---------------------------------------------------------------------
-- 2. PHÂN QUYỀN: vai trò, quyền, quyền của vai trò, vai trò của người dùng
--    admin: quản trị hệ thống · parent: quản lý (bố mẹ, cô giáo) · kid: bé học bài
-- ---------------------------------------------------------------------
CREATE TABLE roles (
  role_id      INTEGER PRIMARY KEY AUTOINCREMENT,
  code         TEXT NOT NULL UNIQUE,                   -- admin, parent, kid
  name         TEXT NOT NULL,
  description  TEXT
);
CREATE TABLE permissions (
  permission_id  INTEGER PRIMARY KEY AUTOINCREMENT,
  code           TEXT NOT NULL UNIQUE,                 -- vd: account.create
  name           TEXT NOT NULL,
  description    TEXT
);
CREATE TABLE role_permissions (
  role_id        INTEGER NOT NULL REFERENCES roles(role_id) ON DELETE CASCADE,
  permission_id  INTEGER NOT NULL REFERENCES permissions(permission_id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);
CREATE TABLE user_roles (
  user_id     INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  role_id     INTEGER NOT NULL REFERENCES roles(role_id) ON DELETE CASCADE,
  granted_at  TEXT NOT NULL,
  PRIMARY KEY (user_id, role_id)
);

-- ---------------------------------------------------------------------
-- 3. NỘI DUNG HỌC: chủ đề, từ vựng (kèm phiên âm toPhonetics/CMU), chữ cái, từ điển phiên âm
-- ---------------------------------------------------------------------
CREATE TABLE topics (
  topic_id     TEXT    PRIMARY KEY,                    -- vd: con-vat (cũng là đường dẫn #chu-de-con-vat)
  name_en      TEXT    NOT NULL,
  name_vi      TEXT    NOT NULL,
  emoji        TEXT,
  image_query  TEXT,                                   -- gợi ý tìm ảnh thật trên Google
  sort_order   INTEGER NOT NULL,
  is_hidden    INTEGER NOT NULL DEFAULT 0 CHECK (is_hidden IN (0, 1)),     -- 1: chỉ dùng cho Bảng chữ cái
  is_custom    INTEGER NOT NULL DEFAULT 0 CHECK (is_custom IN (0, 1))      -- 1: "Từ của nhà mình" do bố mẹ thêm
);
CREATE TABLE words (
  word_id       TEXT    PRIMARY KEY,                   -- '<chủ đề>-<số thứ tự từ 0>', từ riêng: 'c-<mã>'
  topic_id      TEXT    NOT NULL REFERENCES topics(topic_id),
  sort_order    INTEGER NOT NULL,
  word_en       TEXT    NOT NULL,
  meaning_vi    TEXT    NOT NULL,
  picture       TEXT,                                  -- emoji, mã màu '#rrggbb' hoặc chữ số; trống: hiện chữ cái đầu
  picture_kind  TEXT    NOT NULL CHECK (picture_kind IN ('emoji', 'color', 'number', 'letter')),
  first_letter  TEXT    NOT NULL,
  ipa           TEXT,                                  -- phiên âm Anh-Mỹ, ký hiệu toPhonetics
  example_en    TEXT,
  example_vi    TEXT,
  example_ipa   TEXT,
  source        TEXT    NOT NULL DEFAULT 'builtin' CHECK (source IN ('builtin', 'custom')),
  created_by    INTEGER REFERENCES users(user_id) ON DELETE SET NULL,     -- từ riêng: ai thêm
  created_at    TEXT,
  UNIQUE (topic_id, sort_order)
);
CREATE INDEX words_letter_ix ON words(first_letter);
CREATE TABLE letters (
  letter      TEXT    PRIMARY KEY,                     -- A..Z
  name_ipa    TEXT    NOT NULL,                        -- phiên âm tên chữ cái
  sort_order  INTEGER NOT NULL
);
CREATE TABLE ipa_dictionary (
  token  TEXT PRIMARY KEY,                             -- từ viết thường, vd: don't, twenty-one
  ipa    TEXT NOT NULL                                 -- ký hiệu toPhonetics (từ điển CMU)
);

-- ---------------------------------------------------------------------
-- 4. HỘI THOẠI: bài hội thoại, hai vai A/B, từng câu thoại
-- ---------------------------------------------------------------------
CREATE TABLE dialogs (
  dialog_id   TEXT    PRIMARY KEY,                     -- vd: xin-chao
  title_en    TEXT    NOT NULL,
  title_vi    TEXT    NOT NULL,
  sort_order  INTEGER NOT NULL,
  line_count  INTEGER NOT NULL
);
CREATE TABLE dialog_speakers (
  dialog_id  TEXT NOT NULL REFERENCES dialogs(dialog_id) ON DELETE CASCADE,
  speaker_role  TEXT NOT NULL CHECK (speaker_role IN ('A', 'B')),
  name_en       TEXT NOT NULL,
  name_vi       TEXT NOT NULL,
  emoji         TEXT,
  PRIMARY KEY (dialog_id, speaker_role)
);
CREATE TABLE dialog_lines (
  dialog_id  TEXT    NOT NULL,
  line_no    INTEGER NOT NULL,                         -- từ 1
  speaker_role  TEXT NOT NULL,
  text_en    TEXT    NOT NULL,
  text_vi    TEXT    NOT NULL,
  ipa        TEXT,
  PRIMARY KEY (dialog_id, line_no),
  FOREIGN KEY (dialog_id, speaker_role) REFERENCES dialog_speakers(dialog_id, speaker_role) ON DELETE CASCADE
);

-- ---------------------------------------------------------------------
-- 5. TIẾN ĐỘ HỌC CỦA TỪNG TÀI KHOẢN
-- ---------------------------------------------------------------------
CREATE TABLE user_settings (                           -- tuỳ chọn và tổng sao
  user_id      INTEGER PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
  show_ipa     INTEGER NOT NULL DEFAULT 1 CHECK (show_ipa IN (0, 1)),
  show_vi      INTEGER NOT NULL DEFAULT 1 CHECK (show_vi IN (0, 1)),
  slow_speech  INTEGER NOT NULL DEFAULT 0 CHECK (slow_speech IN (0, 1)),
  total_stars  INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE learned_words (                           -- từ bé bấm "Bé thuộc rồi"
  user_id     INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  word_id     TEXT    NOT NULL REFERENCES words(word_id) ON DELETE CASCADE,
  learned_at  TEXT,
  PRIMARY KEY (user_id, word_id)
);
CREATE TABLE listening_progress (                      -- luyện nghe: mỗi từ / câu thoại đã nghe
  user_id          INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  item_kind        TEXT    NOT NULL CHECK (item_kind IN ('word', 'line')),
  item_key         TEXT    NOT NULL,                   -- khoá trên web: '<word_id>' hoặc 'l:<dialog_id>:<số câu từ 0>'
  word_id          TEXT    REFERENCES words(word_id) ON DELETE CASCADE,
  dialog_id        TEXT,
  line_no          INTEGER,
  attempts         INTEGER NOT NULL,
  correct_count    INTEGER NOT NULL,
  last_attempt_at  TEXT,
  PRIMARY KEY (user_id, item_key),
  FOREIGN KEY (dialog_id, line_no) REFERENCES dialog_lines(dialog_id, line_no) ON DELETE CASCADE
);
CREATE TABLE speaking_progress (                       -- luyện nói: số sao 0–3 cho mỗi từ / câu thoại
  user_id          INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  item_kind        TEXT    NOT NULL CHECK (item_kind IN ('word', 'line')),
  item_key         TEXT    NOT NULL,                   -- 'w:<word_id>' hoặc 'l:<dialog_id>:<số câu từ 0>'
  word_id          TEXT    REFERENCES words(word_id) ON DELETE CASCADE,
  dialog_id        TEXT,
  line_no          INTEGER,
  attempts         INTEGER NOT NULL,
  best_stars       INTEGER NOT NULL CHECK (best_stars BETWEEN 0 AND 3),
  last_stars       INTEGER CHECK (last_stars BETWEEN 0 AND 3),
  last_attempt_at  TEXT,
  PRIMARY KEY (user_id, item_key),
  FOREIGN KEY (dialog_id, line_no) REFERENCES dialog_lines(dialog_id, line_no) ON DELETE CASCADE
);
CREATE TABLE dialog_progress (                         -- hội thoại đã đóng vai
  user_id         INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  dialog_id       TEXT    NOT NULL REFERENCES dialogs(dialog_id) ON DELETE CASCADE,
  roleplay_count  INTEGER NOT NULL DEFAULT 0,
  last_at         TEXT,
  PRIMARY KEY (user_id, dialog_id)
);
CREATE TABLE daily_activity (                          -- mỗi ngày học: số lượt và số sao
  user_id        INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  activity_date  TEXT    NOT NULL,                     -- 'YYYY-MM-DD'
  actions        INTEGER NOT NULL DEFAULT 0,
  stars          INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, activity_date)
);
CREATE TABLE practice_sessions (                       -- mỗi lượt Luyện nghe / Luyện nói (10 câu)
  session_id      INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id         INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  kind            TEXT    NOT NULL CHECK (kind IN ('listening', 'speaking')),
  practice_mode   TEXT    NOT NULL CHECK (practice_mode IN ('word', 'sentence')),
  source          TEXT,                                -- chủ đề / hội thoại đã chọn, 'all', 'today', 'review'
  correct_count   INTEGER NOT NULL,
  question_count  INTEGER NOT NULL,
  score_pct       INTEGER,
  finished_at     TEXT    NOT NULL
);
CREATE TABLE login_events (                            -- lịch sử đăng nhập
  event_id   INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
  username   TEXT    NOT NULL,
  event      TEXT    NOT NULL CHECK (event IN ('login', 'logout', 'fail')),
  event_at   TEXT    NOT NULL,
  source_id  TEXT                                      -- mã bản ghi trên web
);

-- ---------------------------------------------------------------------
-- 6. VIEW tra cứu
-- ---------------------------------------------------------------------
CREATE VIEW v_words AS
SELECT w.word_id, t.name_vi AS topic, w.word_en, w.ipa, w.meaning_vi, w.example_en, w.example_ipa, w.example_vi,
       w.picture, w.picture_kind, w.first_letter, w.source, t.sort_order AS topic_order, w.sort_order
  FROM words w JOIN topics t USING (topic_id);

CREATE VIEW v_letter_words AS                          -- giống trang Bảng chữ cái: bỏ các số có gạch nối (twenty-one…)
SELECT l.letter, l.name_ipa, w.word_en, w.ipa, w.meaning_vi, t.name_vi AS topic
  FROM letters l
  JOIN words w ON w.first_letter = l.letter AND NOT (w.topic_id = 'so-dem' AND w.word_en LIKE '%-%')
  JOIN topics t USING (topic_id);

CREATE VIEW v_dialog_script AS
SELECT d.dialog_id, d.title_vi, l.line_no, s.name_vi AS speaker, l.text_en, l.ipa, l.text_vi
  FROM dialogs d JOIN dialog_lines l USING (dialog_id) JOIN dialog_speakers s ON s.dialog_id = l.dialog_id AND s.speaker_role = l.speaker_role;

CREATE VIEW v_user_permissions AS
SELECT u.user_id, u.username, r.code AS role_code, p.code AS permission_code, p.name AS permission_name
  FROM users u
  JOIN user_roles ur ON ur.user_id = u.user_id
  JOIN roles r ON r.role_id = ur.role_id
  JOIN role_permissions rp ON rp.role_id = r.role_id
  JOIN permissions p ON p.permission_id = rp.permission_id;

CREATE VIEW v_user_progress AS
SELECT u.user_id, u.username, u.display_name, r.code AS role_code,
       COALESCE(s.total_stars, 0) AS total_stars,
       (SELECT COUNT(*) FROM learned_words x JOIN words w USING (word_id) WHERE x.user_id = u.user_id AND w.source = 'builtin') AS learned_words,
       (SELECT COALESCE(SUM(attempts), 0) FROM listening_progress x WHERE x.user_id = u.user_id) AS listening_attempts,
       (SELECT CASE WHEN SUM(attempts) > 0 THEN ROUND(100.0 * SUM(correct_count) / SUM(attempts)) END FROM listening_progress x WHERE x.user_id = u.user_id) AS listening_pct,
       (SELECT COUNT(*) FROM speaking_progress x WHERE x.user_id = u.user_id AND x.best_stars >= 2) AS speaking_ok_items,
       (SELECT COUNT(*) FROM dialog_progress x WHERE x.user_id = u.user_id AND x.roleplay_count > 0) AS dialogs_done,
       (SELECT COUNT(*) FROM daily_activity x WHERE x.user_id = u.user_id AND x.actions > 0) AS active_days,
       (SELECT MAX(activity_date) FROM daily_activity x WHERE x.user_id = u.user_id AND x.actions > 0) AS last_study_date,
       u.last_login_at
  FROM users u
  LEFT JOIN user_settings s ON s.user_id = u.user_id
  LEFT JOIN user_roles ur ON ur.user_id = u.user_id
  LEFT JOIN roles r ON r.role_id = ur.role_id;

CREATE VIEW v_user_topic_progress AS
SELECT u.user_id, u.username, t.topic_id, t.name_vi AS topic, t.sort_order,
       COUNT(w.word_id) AS total_words,
       COUNT(lw.word_id) AS learned_words,
       COUNT(lp.word_id) AS listened_words,
       COUNT(sp.word_id) AS spoken_words
  FROM users u
 CROSS JOIN topics t
  JOIN words w ON w.topic_id = t.topic_id
  LEFT JOIN learned_words lw ON lw.user_id = u.user_id AND lw.word_id = w.word_id
  LEFT JOIN listening_progress lp ON lp.user_id = u.user_id AND lp.word_id = w.word_id
  LEFT JOIN speaking_progress sp ON sp.user_id = u.user_id AND sp.word_id = w.word_id
 WHERE t.is_hidden = 0
 GROUP BY u.user_id, u.username, t.topic_id, t.name_vi, t.sort_order;
