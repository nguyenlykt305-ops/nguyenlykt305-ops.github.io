"""Mô tả cấu trúc cơ sở dữ liệu Business English, một chỗ cho cả SQLite (db/schema.sql) và Oracle (BE_…).

python3 tools/db_schema.py            -> ghi lại db/schema.sql
Kiểu cột: id (khoá tự tăng), int, flag (0/1), (text, n), ts (ngày giờ), date (ngày), time (HH:MM).
Tuỳ chọn: nn (bắt buộc), default, in (danh sách giá trị), unique, pk (khoá chính một cột), ref (bảng, cột, xoá theo), c (chú thích).
Dòng ('PK', [cột]) là khoá chính nhiều cột; ('FK', [cột], bảng, [cột], xoá theo) là khoá ngoại nhiều cột.
"""
import pathlib

T = lambda n: ('text', n)
CASCADE, SETNULL = 'cascade', 'setnull'
TABLES = [
 # ---------------- 1. Người dùng, phân quyền
 ('jobs', 'Công việc (nghề): ERP, PM, kế toán, dùng chung. Dùng để lọc từ vựng, gắn nghề cho bài học và người dùng', [
  ('job_code', T(10), {'pk':1, 'c':'erp, pm, acc, all'}), ('name_vi', T(60), {'nn':1}), ('name_en', T(60), {'nn':1}), ('short_name', T(20), {'nn':1})]),
 ('users', 'Người dùng: tài khoản quản trị (admin), quản lý, học viên', [
  ('user_id', 'id', {}), ('username', T(40), {'nn':1, 'unique':1, 'c':'Tên đăng nhập đã chuẩn hoá (chữ thường, không dấu)'}),
  ('display_name', T(60), {'nn':1, 'c':'Họ tên hiển thị'}), ('job_code', T(10), {'ref':('jobs', 'job_code', None), 'c':'Công việc chính'}),
  ('password_hash', T(200), {'c':'base64(PBKDF2-SHA256(mật khẩu, salt, PASSWORD_ITER vòng, 256 bit)). Không lưu mật khẩu dạng chữ. Trống ở bản đưa lên GitHub'}),
  ('password_salt', T(100), {'c':'Salt dạng base64'}), ('password_algo', T(30), {'nn':1, 'default':"'pbkdf2-sha256'"}), ('password_iter', 'int', {'nn':1, 'default':'120000'}),
  ('is_system', 'flag', {'nn':1, 'default':'0', 'c':'1: tài khoản admin mặc định, không xoá, không khoá được'}),
  ('status', T(20), {'nn':1, 'default':"'active'", 'in':['active', 'locked'], 'c':'locked: bị khoá, không đăng nhập được'}),
  ('created_at', 'ts', {'nn':1}), ('last_login_at', 'ts', {}), ('login_count', 'int', {'nn':1, 'default':'0'})]),
 ('roles', 'Vai trò: admin (quản trị), manager (quản lý), learner (học viên)', [
  ('role_id', 'id', {}), ('code', T(30), {'nn':1, 'unique':1}), ('name', T(100), {'nn':1}), ('description', T(500), {})]),
 ('permissions', 'Quyền. kind = base: ai cũng có; admin: chỉ tài khoản quản trị; grant: quản trị cấp cho từng vai trò', [
  ('permission_id', 'id', {}), ('code', T(60), {'nn':1, 'unique':1}), ('name', T(200), {'nn':1}), ('description', T(500), {}),
  ('kind', T(10), {'nn':1, 'in':['base', 'grant', 'admin']}), ('sort_order', 'int', {'nn':1})]),
 ('role_permissions', 'Vai trò nào có quyền nào (đúng như ma trận phân quyền trên web)', [
  ('role_id', 'int', {'nn':1, 'ref':('roles', 'role_id', CASCADE)}), ('permission_id', 'int', {'nn':1, 'ref':('permissions', 'permission_id', CASCADE)}), ('PK', ['role_id', 'permission_id'])]),
 ('user_roles', 'Người dùng có vai trò nào', [
  ('user_id', 'int', {'nn':1, 'ref':('users', 'user_id', CASCADE)}), ('role_id', 'int', {'nn':1, 'ref':('roles', 'role_id', CASCADE)}), ('granted_at', 'ts', {'nn':1}), ('PK', ['user_id', 'role_id'])]),
 # ---------------- 2. Nội dung học
 ('units', 'Chủ đề lớn (Unit) theo giáo trình QQ English Business English Book 4', [
  ('unit_id', T(10), {'pk':1, 'c':'u1 … u5'}), ('unit_no', 'int', {'nn':1}), ('title_en', T(100), {'nn':1}), ('title_vi', T(200), {'nn':1}), ('emoji', T(16), {})]),
 ('lessons', 'Bài học: 10 bài mỗi Unit, đặt vào tình huống dự án Oracle EBS', [
  ('lesson_id', T(12), {'pk':1, 'c':'u<unit>-l<số bài>, cũng là đường dẫn #bai-u1-l01 trên web'}), ('unit_id', T(10), {'nn':1, 'ref':('units', 'unit_id', None)}),
  ('lesson_no', 'int', {'nn':1}), ('lesson_code', T(10), {'nn':1, 'c':'Mã hiển thị, vd 1.3'}), ('sort_order', 'int', {'nn':1}),
  ('title_en', T(150), {'nn':1}), ('title_vi', T(200), {'nn':1}), ('job_code', T(10), {'nn':1, 'ref':('jobs', 'job_code', None), 'c':'Nghề chính của tình huống'}),
  ('scenario_vi', T(1000), {'nn':1}), ('goal_vi', T(1000), {'nn':1}), ('tip_vi', T(1000), {'c':'Mẹo phát âm hoặc cách dùng'}),
  ('speaking_task_vi', T(1000), {'nn':1, 'c':'Đề bài luyện nói'}), ('sample_answer_en', T(1500), {'nn':1}), ('sample_answer_vi', T(1500), {}), ('sample_answer_ipa', T(2000), {}),
  ('UQ', ['unit_id', 'lesson_no'])]),
 ('phrases', 'Cụm từ, mẫu câu chính của bài', [
  ('lesson_id', T(12), {'nn':1, 'ref':('lessons', 'lesson_id', CASCADE)}), ('phrase_no', 'int', {'nn':1, 'c':'Từ 1'}),
  ('item_key', T(40), {'nn':1, 'unique':1, 'c':'Khoá trên web: p:<bài>:<số từ 0>'}), ('text_en', T(500), {'nn':1}), ('text_vi', T(500), {'nn':1}), ('ipa', T(1000), {}), ('PK', ['lesson_id', 'phrase_no'])]),
 ('vocabulary', 'Từ vựng công việc: từ có sẵn trong bài và từ riêng của nhóm (thuật ngữ công ty)', [
  ('vocab_id', T(40), {'pk':1, 'c':'Khoá trên web: v:<bài>:<số> (có sẵn) hoặc c:<mã> (từ riêng)'}), ('lesson_id', T(12), {'ref':('lessons', 'lesson_id', CASCADE), 'c':'Trống với từ riêng'}),
  ('sort_order', 'int', {'nn':1}), ('term_en', T(150), {'nn':1}), ('meaning_vi', T(300), {'nn':1}), ('job_code', T(10), {'nn':1, 'ref':('jobs', 'job_code', None)}),
  ('ipa', T(300), {}), ('example_en', T(500), {}), ('example_vi', T(500), {}), ('example_ipa', T(1000), {}),
  ('source', T(10), {'nn':1, 'default':"'builtin'", 'in':['builtin', 'custom']}), ('created_by', 'int', {'ref':('users', 'user_id', SETNULL)}), ('created_at', 'ts', {})]),
 ('dialogs', 'Hội thoại: hội thoại của từng bài (lesson) và hội thoại chủ đề tổng hợp theo nghề, 3 hội thoại mỗi Unit (topic)', [
  ('dialog_id', T(12), {'pk':1, 'c':'Hội thoại của bài: trùng mã bài (u1-l01); hội thoại chủ đề: u<unit>-c<số>, cũng là đường dẫn #hoi-thoai-u1-c1 trên web'}),
  ('dialog_kind', T(10), {'nn':1, 'in':['lesson', 'topic'], 'c':'lesson: hội thoại trong bài; topic: hội thoại chủ đề của Unit'}),
  ('unit_id', T(10), {'nn':1, 'ref':('units', 'unit_id', None)}),
  ('lesson_id', T(12), {'unique':1, 'ref':('lessons', 'lesson_id', CASCADE), 'c':'Bài chứa hội thoại; trống với hội thoại chủ đề'}),
  ('sort_order', 'int', {'nn':1}), ('title_en', T(150), {'nn':1}), ('title_vi', T(200), {'nn':1}),
  ('job_code', T(10), {'nn':1, 'ref':('jobs', 'job_code', None), 'c':'Nghề của tình huống'}), ('scenario_vi', T(1000), {'nn':1})]),
 ('dialog_lessons', 'Hội thoại chủ đề ôn lại mẫu câu của những bài nào trong Unit', [
  ('dialog_id', T(12), {'nn':1, 'ref':('dialogs', 'dialog_id', CASCADE)}), ('lesson_id', T(12), {'nn':1, 'ref':('lessons', 'lesson_id', CASCADE)}), ('PK', ['dialog_id', 'lesson_id'])]),
 ('dialog_speakers', 'Hai vai A, B của từng hội thoại', [
  ('dialog_id', T(12), {'nn':1, 'ref':('dialogs', 'dialog_id', CASCADE)}), ('speaker_role', T(1), {'nn':1, 'in':['A', 'B']}),
  ('speaker_name', T(60), {'nn':1}), ('job_title_en', T(100), {'nn':1}), ('job_title_vi', T(100), {'nn':1}), ('PK', ['dialog_id', 'speaker_role'])]),
 ('dialog_lines', 'Từng câu hội thoại', [
  ('dialog_id', T(12), {'nn':1}), ('line_no', 'int', {'nn':1, 'c':'Từ 1'}), ('speaker_role', T(1), {'nn':1}),
  ('item_key', T(40), {'nn':1, 'unique':1, 'c':'Khoá trên web: l:<mã hội thoại>:<số từ 0>'}), ('text_en', T(500), {'nn':1}), ('text_vi', T(500), {'nn':1}), ('ipa', T(1000), {}),
  ('PK', ['dialog_id', 'line_no']), ('FK', ['dialog_id', 'speaker_role'], 'dialog_speakers', ['dialog_id', 'speaker_role'], CASCADE)]),
 ('pronunciation_sounds', 'Bảng âm Anh-Mỹ (ký hiệu toPhonetics) ở trang Phát âm', [
  ('sound_id', 'int', {'pk':1}), ('sound_group', T(1), {'nn':1, 'in':['v', 'd', 'c'], 'c':'v nguyên âm đơn, d nguyên âm đôi, c phụ âm'}),
  ('symbol', T(20), {'nn':1}), ('tip_vi', T(500), {'nn':1})]),
 ('sound_examples', 'Từ ví dụ cho từng âm', [
  ('sound_id', 'int', {'nn':1, 'ref':('pronunciation_sounds', 'sound_id', CASCADE)}), ('example_no', 'int', {'nn':1}), ('word_en', T(60), {'nn':1}), ('ipa', T(100), {}), ('PK', ['sound_id', 'example_no'])]),
 ('ipa_dictionary', 'Từ điển phiên âm dùng trên web (toPhonetics / từ điển CMU). word_form = verb: cách đọc khi là động từ', [
  ('token', T(60), {'nn':1, 'c':'Từ viết thường'}), ('word_form', T(10), {'nn':1, 'default':"'base'", 'in':['base', 'verb', 'acronym']}), ('ipa', T(100), {'nn':1}), ('PK', ['token', 'word_form'])]),
 # ---------------- 3. Kế hoạch học và nhắc học
 ('study_plans', 'Kế hoạch học của từng người', [
  ('user_id', 'int', {'pk':1, 'ref':('users', 'user_id', CASCADE)}), ('start_date', 'date', {'nn':1}), ('lessons_per_day', 'int', {'nn':1}),
  ('review_weekday', 'int', {'c':'0 Chủ nhật … 6 thứ Bảy; trống: không có buổi ôn tập'}), ('reminder_time', 'time', {'nn':1, 'c':'Giờ nhắc học HH:MM'}),
  ('minutes_per_day', 'int', {'nn':1}), ('notify_enabled', 'flag', {'nn':1, 'default':'0', 'c':'1: bật thông báo trên máy'}), ('created_at', 'ts', {})]),
 ('study_plan_days', 'Các ngày học trong tuần của kế hoạch', [
  ('user_id', 'int', {'nn':1, 'ref':('study_plans', 'user_id', CASCADE)}), ('weekday', 'int', {'nn':1, 'c':'0 Chủ nhật … 6 thứ Bảy'}), ('PK', ['user_id', 'weekday'])]),
 ('plan_sessions', 'Lịch học từng buổi do web xếp từ kế hoạch (cùng thuật toán với web)', [
  ('user_id', 'int', {'nn':1, 'ref':('study_plans', 'user_id', CASCADE)}), ('session_date', 'date', {'nn':1}), ('session_kind', T(10), {'nn':1, 'in':['learn', 'review']}),
  ('seq', 'int', {'nn':1, 'c':'Thứ tự bài trong buổi'}), ('lesson_id', T(12), {'nn':1, 'ref':('lessons', 'lesson_id', CASCADE)}), ('PK', ['user_id', 'session_date', 'seq'])]),
 ('review_sessions', 'Buổi ôn tập tuần đã bấm "Đã ôn xong"', [
  ('user_id', 'int', {'nn':1, 'ref':('users', 'user_id', CASCADE)}), ('review_date', 'date', {'nn':1}), ('done_at', 'ts', {}), ('PK', ['user_id', 'review_date'])]),
 # ---------------- 4. Tiến độ học
 ('user_settings', 'Tuỳ chọn hiển thị', [
  ('user_id', 'int', {'pk':1, 'ref':('users', 'user_id', CASCADE)}), ('show_ipa', 'flag', {'nn':1, 'default':'1'}), ('show_vi', 'flag', {'nn':1, 'default':'1'}), ('slow_speech', 'flag', {'nn':1, 'default':'0'})]),
 ('lesson_progress', 'Tiến độ từng bài: bốn phần cụm từ, từ vựng, hội thoại, luyện nói; xong cả bốn là xong bài', [
  ('user_id', 'int', {'nn':1, 'ref':('users', 'user_id', CASCADE)}), ('lesson_id', T(12), {'nn':1, 'ref':('lessons', 'lesson_id', CASCADE)}),
  ('phrases_done_at', 'ts', {}), ('vocab_done_at', 'ts', {}), ('dialog_done_at', 'ts', {}), ('speaking_done_at', 'ts', {}), ('completed_at', 'ts', {}), ('PK', ['user_id', 'lesson_id'])]),
 ('known_vocabulary', 'Từ đã đánh dấu thuộc', [
  ('user_id', 'int', {'nn':1, 'ref':('users', 'user_id', CASCADE)}), ('vocab_id', T(40), {'nn':1, 'ref':('vocabulary', 'vocab_id', CASCADE)}), ('known_at', 'ts', {}), ('PK', ['user_id', 'vocab_id'])]),
 ('listening_progress', 'Luyện nghe: số lần nghe, số lần đúng của từng mục', [
  ('user_id', 'int', {'nn':1, 'ref':('users', 'user_id', CASCADE)}), ('item_key', T(40), {'nn':1, 'c':'p:… cụm từ, v:… / c:… từ vựng, l:… câu thoại, t:… bài nói'}),
  ('item_kind', T(10), {'nn':1, 'in':['phrase', 'vocab', 'line', 'task']}), ('lesson_id', T(12), {'ref':('lessons', 'lesson_id', CASCADE), 'c':'Bài của mục; trống với câu của hội thoại chủ đề, từ riêng'}),
  ('dialog_id', T(12), {'ref':('dialogs', 'dialog_id', CASCADE), 'c':'Hội thoại của câu thoại (l:…)'}),
  ('attempts', 'int', {'nn':1}), ('correct_count', 'int', {'nn':1}), ('last_attempt_at', 'ts', {}), ('PK', ['user_id', 'item_key'])]),
 ('speaking_progress', 'Luyện nói: số sao 0–3 của từng mục (lần tốt nhất, lần gần nhất)', [
  ('user_id', 'int', {'nn':1, 'ref':('users', 'user_id', CASCADE)}), ('item_key', T(40), {'nn':1, 'c':'Như listening_progress, thêm sh:<bài> là nói theo câu mẫu'}),
  ('item_kind', T(10), {'nn':1, 'in':['phrase', 'vocab', 'line', 'task']}), ('lesson_id', T(12), {'ref':('lessons', 'lesson_id', CASCADE), 'c':'Bài của mục; trống với câu của hội thoại chủ đề, từ riêng'}),
  ('dialog_id', T(12), {'ref':('dialogs', 'dialog_id', CASCADE), 'c':'Hội thoại của câu thoại (l:…)'}),
  ('attempts', 'int', {'nn':1}), ('best_stars', 'int', {'nn':1}), ('last_stars', 'int', {}), ('last_attempt_at', 'ts', {}), ('PK', ['user_id', 'item_key'])]),
 ('dialog_progress', 'Hội thoại (của bài và chủ đề): số lần nghe cả bài, số lần đóng vai', [
  ('user_id', 'int', {'nn':1, 'ref':('users', 'user_id', CASCADE)}), ('dialog_id', T(12), {'nn':1, 'ref':('dialogs', 'dialog_id', CASCADE)}),
  ('play_count', 'int', {'nn':1, 'default':'0'}), ('roleplay_count', 'int', {'nn':1, 'default':'0'}), ('last_at', 'ts', {}), ('PK', ['user_id', 'dialog_id'])]),
 ('daily_activity', 'Mỗi ngày học: số hoạt động và thời gian học (giây)', [
  ('user_id', 'int', {'nn':1, 'ref':('users', 'user_id', CASCADE)}), ('activity_date', 'date', {'nn':1}), ('actions', 'int', {'nn':1, 'default':'0'}), ('study_seconds', 'int', {'nn':1, 'default':'0'}),
  ('PK', ['user_id', 'activity_date'])]),
 ('practice_sessions', 'Mỗi lượt Luyện nghe, Luyện nói', [
  ('session_id', 'id', {}), ('user_id', 'int', {'nn':1, 'ref':('users', 'user_id', CASCADE)}), ('kind', T(10), {'nn':1, 'in':['listening', 'speaking']}),
  ('practice_mode', T(10), {'nn':1, 'in':['vocab', 'sentence', 'dictation', 'model'], 'c':'vocab từ vựng, sentence câu, dictation chép chính tả, model nói theo câu mẫu'}),
  ('source', T(40), {'c':'Nội dung đã chọn: today, review, done, u:<unit>, l:<bài>, j:<nghề>, w:<ngày ôn tập>, g:<hội thoại>, ht (mọi hội thoại chủ đề), trống là tất cả'}),
  ('correct_count', 'int', {'nn':1}), ('question_count', 'int', {'nn':1}), ('score_pct', 'int', {}), ('finished_at', 'ts', {'nn':1})]),
 ('login_events', 'Lịch sử đăng nhập', [
  ('event_id', 'id', {}), ('user_id', 'int', {'ref':('users', 'user_id', SETNULL)}), ('username', T(40), {'nn':1}),
  ('event_type', T(10), {'nn':1, 'in':['login', 'logout', 'fail', 'locked']}), ('event_at', 'ts', {'nn':1}), ('source_id', T(60), {'c':'Mã bản ghi trên web'})])]

def cols(t):
    return [c for c in t[2] if c[0] not in ('PK', 'FK', 'UQ')]
def is_id(c): return c[1] == 'id'

# ---------------- View: một bản SQL dùng chung, {bảng} được thay bằng tên bảng của từng loại database
VIEWS = [
 ('lessons', 'Bài học kèm Unit, nghề và số câu', """
SELECT l.lesson_id, l.lesson_code, u.unit_no, u.title_en AS unit_en, l.title_en, l.title_vi, j.name_vi AS job,
       (SELECT COUNT(*) FROM {phrases} p WHERE p.lesson_id = l.lesson_id) AS phrase_count,
       (SELECT COUNT(*) FROM {vocabulary} v WHERE v.lesson_id = l.lesson_id) AS vocab_count,
       (SELECT COUNT(*) FROM {dialog_lines} d JOIN {dialogs} g ON g.dialog_id = d.dialog_id WHERE g.lesson_id = l.lesson_id) AS line_count, l.sort_order
  FROM {lessons} l JOIN {units} u ON u.unit_id = l.unit_id JOIN {jobs} j ON j.job_code = l.job_code"""),
 ('vocabulary', 'Từ vựng kèm bài, Unit, nghề', """
SELECT v.vocab_id, v.term_en, v.ipa, v.meaning_vi, j.name_vi AS job, v.job_code, l.lesson_code, u.unit_no, v.example_en, v.example_vi, v.source
  FROM {vocabulary} v JOIN {jobs} j ON j.job_code = v.job_code
  LEFT JOIN {lessons} l ON l.lesson_id = v.lesson_id LEFT JOIN {units} u ON u.unit_id = l.unit_id"""),
 ('dialogs', 'Hội thoại của bài và hội thoại chủ đề, kèm Unit, nghề, số câu', """
SELECT g.dialog_id, g.dialog_kind, u.unit_no, u.title_en AS unit_en, l.lesson_code, g.title_en, g.title_vi, j.name_vi AS job,
       (SELECT COUNT(*) FROM {dialog_lines} d WHERE d.dialog_id = g.dialog_id) AS line_count,
       (SELECT COUNT(*) FROM {dialog_lessons} x WHERE x.dialog_id = g.dialog_id) AS practiced_lessons, g.sort_order
  FROM {dialogs} g JOIN {units} u ON u.unit_id = g.unit_id JOIN {jobs} j ON j.job_code = g.job_code
  LEFT JOIN {lessons} l ON l.lesson_id = g.lesson_id"""),
 ('dialog_script', 'Kịch bản từng hội thoại (của bài và chủ đề)', """
SELECT g.dialog_id, g.dialog_kind, u.unit_no, l.lesson_code, g.title_en AS dialog_en, d.line_no, s.speaker_name, s.job_title_vi, d.text_en, d.ipa, d.text_vi
  FROM {dialog_lines} d JOIN {dialogs} g ON g.dialog_id = d.dialog_id JOIN {units} u ON u.unit_id = g.unit_id
  LEFT JOIN {lessons} l ON l.lesson_id = g.lesson_id
  JOIN {dialog_speakers} s ON s.dialog_id = d.dialog_id AND s.speaker_role = d.speaker_role"""),
 ('user_permissions', 'Quyền của từng người theo vai trò', """
SELECT u.user_id, u.username, r.code AS role_code, p.code AS permission_code, p.name AS permission_name
  FROM {users} u JOIN {user_roles} ur ON ur.user_id = u.user_id JOIN {roles} r ON r.role_id = ur.role_id
  JOIN {role_permissions} rp ON rp.role_id = r.role_id JOIN {permissions} p ON p.permission_id = rp.permission_id"""),
 ('user_progress', 'Tiến độ từng người', """
SELECT u.user_id, u.username, u.display_name, r.code AS role_code, u.job_code, u.status,
       (SELECT COUNT(*) FROM {lesson_progress} x WHERE x.user_id = u.user_id AND x.completed_at IS NOT NULL) AS lessons_done,
       (SELECT COUNT(*) FROM {known_vocabulary} x WHERE x.user_id = u.user_id) AS vocab_known,
       (SELECT COALESCE(SUM(x.attempts), 0) FROM {listening_progress} x WHERE x.user_id = u.user_id) AS listening_attempts,
       (SELECT CASE WHEN SUM(x.attempts) > 0 THEN ROUND(100.0 * SUM(x.correct_count) / SUM(x.attempts)) END FROM {listening_progress} x WHERE x.user_id = u.user_id) AS listening_pct,
       (SELECT COUNT(*) FROM {speaking_progress} x WHERE x.user_id = u.user_id AND x.best_stars >= 2) AS speaking_ok_items,
       (SELECT COUNT(*) FROM {dialog_progress} x WHERE x.user_id = u.user_id AND x.roleplay_count > 0) AS dialogs_roleplayed,
       (SELECT COUNT(*) FROM {daily_activity} x WHERE x.user_id = u.user_id AND x.actions > 0) AS active_days,
       (SELECT ROUND(COALESCE(SUM(x.study_seconds), 0) / 60.0) FROM {daily_activity} x WHERE x.user_id = u.user_id) AS study_minutes,
       (SELECT MAX(x.activity_date) FROM {daily_activity} x WHERE x.user_id = u.user_id AND x.actions > 0) AS last_study_date,
       u.last_login_at
  FROM {users} u LEFT JOIN {user_roles} ur ON ur.user_id = u.user_id LEFT JOIN {roles} r ON r.role_id = ur.role_id"""),
 ('unit_progress', 'Tiến độ từng người theo Unit', """
SELECT u.user_id, u.username, n.unit_id, n.unit_no, n.title_en,
       COUNT(l.lesson_id) AS total_lessons,
       COUNT(p.completed_at) AS lessons_done
  FROM {users} u CROSS JOIN {units} n
  JOIN {lessons} l ON l.unit_id = n.unit_id
  LEFT JOIN {lesson_progress} p ON p.user_id = u.user_id AND p.lesson_id = l.lesson_id
 GROUP BY u.user_id, u.username, n.unit_id, n.unit_no, n.title_en"""),
 ('plan_schedule', 'Lịch học từng buổi kèm tên bài và tình trạng (done: bài đã xong / đã ôn)', """
SELECT s.user_id, u.username, s.session_date, s.session_kind, s.seq, l.lesson_code, l.title_en,
       CASE WHEN s.session_kind = 'learn' THEN CASE WHEN p.completed_at IS NOT NULL THEN 1 ELSE 0 END
            ELSE CASE WHEN rv.done_at IS NOT NULL THEN 1 ELSE 0 END END AS done
  FROM {plan_sessions} s JOIN {users} u ON u.user_id = s.user_id JOIN {lessons} l ON l.lesson_id = s.lesson_id
  LEFT JOIN {lesson_progress} p ON p.user_id = s.user_id AND p.lesson_id = s.lesson_id
  LEFT JOIN {review_sessions} rv ON rv.user_id = s.user_id AND rv.review_date = s.session_date"""),
 ('items_to_review', 'Mục cần ôn: nghe đúng dưới 67% hoặc nói chưa đạt 2 sao', """
SELECT x.user_id, x.item_key, x.lesson_id, x.dialog_id, 'listening' AS reason, x.attempts, x.correct_count AS score
  FROM {listening_progress} x WHERE x.attempts > 0 AND x.correct_count * 3 < x.attempts * 2
UNION ALL
SELECT y.user_id, y.item_key, y.lesson_id, y.dialog_id, 'speaking', y.attempts, y.best_stars
  FROM {speaking_progress} y WHERE y.attempts > 0 AND y.best_stars < 2""")]

def sqlite_ddl():
    out = []
    for name, comment, spec in TABLES:
        out.append(f'-- {comment}')
        lines, tail = [], []
        for c in spec:
            if c[0] == 'PK': tail.append(f"  PRIMARY KEY ({', '.join(c[1])})"); continue
            if c[0] == 'UQ': tail.append(f"  UNIQUE ({', '.join(c[1])})"); continue
            if c[0] == 'FK':
                od = ' ON DELETE CASCADE' if c[4] == CASCADE else ' ON DELETE SET NULL' if c[4] == SETNULL else ''
                tail.append(f"  FOREIGN KEY ({', '.join(c[1])}) REFERENCES {c[2]}({', '.join(c[3])}){od}"); continue
            n, ty, o = c
            if ty == 'id': s = f'{n} INTEGER PRIMARY KEY AUTOINCREMENT'
            else:
                s = f"{n} {'INTEGER' if ty in ('int', 'flag') else 'TEXT'}"
                if o.get('pk'): s += ' PRIMARY KEY'
                if o.get('nn'): s += ' NOT NULL'
                if 'default' in o: s += ' DEFAULT ' + o['default']
                if o.get('unique'): s += ' UNIQUE'
                if ty == 'flag': s += f' CHECK ({n} IN (0, 1))'
                if o.get('in'): s += f" CHECK ({n} IN ({', '.join(repr(v) for v in o['in'])}))"
                if o.get('ref'):
                    t, rc, od = o['ref']
                    s += f' REFERENCES {t}({rc})' + (' ON DELETE CASCADE' if od == CASCADE else ' ON DELETE SET NULL' if od == SETNULL else '')
            if o.get('c'): s += '   -- ' + o['c']
            lines.append('  ' + s)
        body = lines + tail
        # dấu phẩy đặt trước chú thích
        fixed = []
        for i, l in enumerate(body):
            sep = ',' if i < len(body) - 1 else ''
            if '   -- ' in l: a, b = l.split('   -- ', 1); fixed.append(a + sep + '   -- ' + b)
            else: fixed.append(l + sep)
        out.append(f'CREATE TABLE {name} (\n' + '\n'.join(fixed) + '\n);\n')
    for name, comment, sql in VIEWS:
        out.append(f'-- {comment}\nCREATE VIEW v_{name} AS' + sql.format(**{t[0]: t[0] for t in TABLES}) + ';\n')
    head = ('-- =====================================================================\n'
            '--  Business English (ERP · PM · Kế toán) · Cơ sở dữ liệu SQLite\n'
            '--  Sinh bằng: python3 tools/db_schema.py (đừng sửa tay file này). Bản Oracle: db/oracle (tiền tố BE_).\n'
            '--  Thời gian lưu dạng \'YYYY-MM-DD HH:MM:SS\' theo giờ Việt Nam (UTC+7); ngày dạng \'YYYY-MM-DD\'.\n'
            '-- =====================================================================\nPRAGMA foreign_keys = ON;\n\n')
    return head + '\n'.join(out)

if __name__ == '__main__':
    p = pathlib.Path(__file__).resolve().parent.parent / 'db' / 'schema.sql'
    p.write_text(sqlite_ddl(), encoding='utf8')
    print(f'  {p}: {len(TABLES)} bảng, {len(VIEWS)} view')
