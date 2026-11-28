# Cơ sở dữ liệu Bé học tiếng Anh (SQLite và Oracle)

Bản Oracle (script tạo bảng + dữ liệu, chạy tự động trên MacBook bằng Docker) nằm trong thư mục [`oracle/`](oracle/README.md).

File `be-hoc-tieng-anh.db` là một database SQLite, gồm một file duy nhất, không cần cài máy chủ. Cấu trúc bảng xem trong `schema.sql`.

> Bản trong repo này **không có dữ liệu cá nhân của các bé**: chỉ có nội dung học, phân quyền và tài khoản `admin` (không có hash mật khẩu). Bản đầy đủ (tài khoản, tiến độ, lịch sử đăng nhập) dựng trên máy từ file sao lưu tải từ web, nằm trong `dist_db/`, không đưa lên GitHub.

## Mở trên MacBook

- **Terminal** (macOS có sẵn sqlite3):
  ```bash
  sqlite3 be-hoc-tieng-anh.db
  .tables
  .mode box
  SELECT * FROM v_words WHERE topic = 'Con vật' LIMIT 5;
  ```
- **Có giao diện:** DB Browser for SQLite (miễn phí, https://sqlitebrowser.org) hoặc TablePlus. Mở app rồi chọn File → Open, trỏ tới `be-hoc-tieng-anh.db`.

## Các bảng

| # | Nhóm | Bảng |
|---|---|---|
| 1 | Người dùng | `users`: tên đăng nhập, tên hiển thị, hình đại diện, hash + salt mật khẩu (PBKDF2-SHA256), `is_system` (admin mặc định), lần đăng nhập gần nhất |
| 2 | Phân quyền | `roles`, `permissions`, `role_permissions`, `user_roles` (vai trò: admin, parent, kid; 10 quyền) |
| 3 | Nội dung học | `topics` (18 chủ đề + chủ đề ẩn + Từ của nhà mình), `words` (1.102 từ: nghĩa, hình, phiên âm, câu ví dụ), `letters` (A–Z), `ipa_dictionary` (từ điển phiên âm) |
| 4 | Hội thoại | `dialogs`, `dialog_speakers` (vai A/B), `dialog_lines` (câu thoại, nghĩa, phiên âm) |
| 5 | Tiến độ học | `user_settings` (tuỳ chọn, tổng sao), `learned_words` (từ đã thuộc), `listening_progress`, `speaking_progress` (số sao 0–3), `dialog_progress` (đã đóng vai) |
| 6 | Hoạt động | `daily_activity` (mỗi ngày học), `practice_sessions` (mỗi lượt luyện nghe/nói), `login_events` (lịch sử đăng nhập) |

View có sẵn: `v_words` (từ + chủ đề + phiên âm), `v_letter_words` (giống trang Bảng chữ cái), `v_dialog_script` (kịch bản hội thoại), `v_user_permissions` (quyền của từng người), `v_user_progress` (tiến độ từng tài khoản), `v_user_topic_progress` (tiến độ theo chủ đề).

## Truy vấn mẫu

```sql
-- Quyền của tài khoản admin
SELECT permission_code, permission_name FROM v_user_permissions WHERE username = 'admin';

-- Bé nào học nhiều nhất
SELECT display_name, total_stars, learned_words, listening_pct, active_days, last_study_date
  FROM v_user_progress WHERE role_code = 'kid' ORDER BY total_stars DESC;

-- Từ bé hay nghe sai
SELECT u.display_name, w.word_en, w.meaning_vi, p.attempts, p.correct_count
  FROM listening_progress p JOIN users u USING (user_id) JOIN words w USING (word_id)
 WHERE p.correct_count < p.attempts ORDER BY p.attempts - p.correct_count DESC;

-- Số từ mỗi chủ đề
SELECT topic, COUNT(*) FROM v_words GROUP BY topic, topic_order ORDER BY topic_order;
```

## Dựng lại

```bash
bash tools/chay_tat_ca.sh                                                   # tự động: web + SQLite + Oracle + kiểm thử
python3 tools/build_db.py db/be-hoc-tieng-anh.db --public                   # bản đưa lên GitHub
python3 tools/build_db.py dist_db/be-hoc-tieng-anh.db --backup data/sao-luu.json   # bản đầy đủ (có hash mật khẩu)
python3 tools/build_db.py dist_db/be-hoc-tieng-anh.db --backup data/sao-luu.json --no-password
```

File sao lưu lấy trên web: đăng nhập tài khoản quản lý › Quản lý › Sao lưu và khôi phục › **Tải file sao lưu**.
