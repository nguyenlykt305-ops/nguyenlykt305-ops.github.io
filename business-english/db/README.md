# Cơ sở dữ liệu Business English (SQLite và Oracle)

Cấu trúc bảng viết một lần trong [`tools/db_schema.py`](../tools/db_schema.py), từ đó sinh ra cả bản SQLite (`schema.sql`) và bản Oracle ([`oracle/`](oracle/README.md), tiền tố `BE_`, schema `BIZEN`), nên hai bản luôn cùng cột, cùng ràng buộc.

> Bản trong repo này **không có dữ liệu cá nhân**: chỉ có nội dung học, phân quyền và tài khoản `admin` (không có hash mật khẩu). Bản đầy đủ (tài khoản, kế hoạch, tiến độ, lịch sử đăng nhập) dựng trên máy từ file sao lưu tải từ web, nằm trong `dist_db/`, không đưa lên GitHub.

## Mở trên MacBook

- **Terminal**: `sqlite3 business-english.db`, rồi `.tables`, `.mode box`.
- **Có giao diện**: DB Browser for SQLite (https://sqlitebrowser.org) hoặc TablePlus, File → Open, chọn `business-english.db`.

## 30 bảng, 9 view

| Nhóm | Bảng |
|---|---|
| Người dùng, phân quyền | `users` (hash + salt PBKDF2-SHA256, trạng thái khoá), `jobs` (ERP, PM, kế toán), `roles` (admin, manager, learner), `permissions` (13 quyền: base, grant, admin), `role_permissions` (ma trận phân quyền), `user_roles` |
| Nội dung học | `units` (5), `lessons` (50: tình huống, mục tiêu, mẹo, bài nói, câu mẫu), `phrases` (300 cụm từ), `vocabulary` (300 từ có sẵn + từ riêng của nhóm), `dialogs` (65 hội thoại: 50 của bài, 15 hội thoại chủ đề theo nghề), `dialog_lessons` (hội thoại chủ đề ôn lại những bài nào), `dialog_speakers`, `dialog_lines` (643 câu thoại) |
| Phát âm | `pronunciation_sounds` (31 âm), `sound_examples`, `ipa_dictionary` (phiên âm toPhonetics / CMU; dạng `verb` cho từ đọc khác khi là động từ) |
| Kế hoạch, nhắc học | `study_plans` (ngày bắt đầu, số bài mỗi ngày, ngày ôn tập, giờ nhắc, số phút), `study_plan_days`, `plan_sessions` (lịch từng buổi, xếp bằng đúng hàm của web), `review_sessions` |
| Tiến độ | `user_settings`, `lesson_progress` (4 phần mỗi bài), `known_vocabulary`, `listening_progress`, `speaking_progress` (0–3 sao; câu thoại có thêm `dialog_id`), `dialog_progress` (theo từng hội thoại), `daily_activity` (số hoạt động, số giây học), `practice_sessions`, `login_events` |

View: `v_lessons`, `v_vocabulary`, `v_dialogs`, `v_dialog_script` (kịch bản mọi hội thoại), `v_user_permissions`, `v_user_progress`, `v_unit_progress`, `v_plan_schedule` (lịch kèm tình trạng đã xong), `v_items_to_review` (mục cần ôn).

## Truy vấn mẫu

```sql
-- Quyền của từng vai trò
SELECT r.code, p.code, p.name FROM role_permissions rp JOIN roles r ON r.role_id = rp.role_id JOIN permissions p ON p.permission_id = rp.permission_id ORDER BY r.role_id, p.sort_order;

-- Ai học nhiều nhất
SELECT display_name, role_code, lessons_done, vocab_known, listening_pct, study_minutes, last_study_date FROM v_user_progress ORDER BY lessons_done DESC;

-- Lịch học tuần này của một người
SELECT session_date, session_kind, lesson_code, title_en, done FROM v_plan_schedule
 WHERE username = 'admin' AND session_date BETWEEN date('now', 'weekday 1', '-7 days') AND date('now', 'weekday 0') ORDER BY session_date, seq;

-- Kịch bản hội thoại chủ đề Kế toán của Unit 2
SELECT line_no, speaker_name, text_en, ipa, text_vi FROM v_dialog_script WHERE dialog_id = 'u2-c3' ORDER BY line_no;

-- Từ vựng kế toán của Unit 3
SELECT term_en, ipa, meaning_vi, lesson_code FROM v_vocabulary WHERE job_code = 'acc' AND unit_no = 3;
```

## Dựng lại

```bash
bash tools/chay_tat_ca.sh                                                      # tự động: phiên âm, web, SQLite, Oracle, kiểm thử
python3 tools/build_db.py db/business-english.db --public                      # bản đưa lên GitHub
python3 tools/build_db.py dist_db/business-english.db --backup data/sao-luu.json   # bản đầy đủ (có hash mật khẩu)
python3 tools/build_oracle.py dist_db/business-english.db dist_db/oracle
```
