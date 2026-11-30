# Business English trên Oracle (MacBook)

Bộ script dựng cơ sở dữ liệu Business English trên Oracle, schema riêng `BIZEN`, mọi bảng có tiền tố `BE_`. Chạy được trên Oracle 19c, 21c, 23ai và 26ai. Trên MacBook, cách nhẹ nhất là **Oracle Database Free** trong Docker. Đã có container của PMP Tự học (`pmp-oracle`) hoặc Bé học tiếng Anh (`behoc-oracle`) thì script dùng chung container đó.

| File | Chạy bằng | Nội dung |
|---|---|---|
| `chay_tu_dong.sh` | Terminal | **Chạy tự động** mọi bước: tạo hoặc bật container, chờ Oracle sẵn sàng, tạo user, dựng bảng, nạp dữ liệu, đếm số dòng |
| `00_tao_user.sql` | SYSTEM | Tạo schema `BIZEN`; đã có thì chỉ đặt lại mật khẩu |
| `01_bang.sql` | BIZEN | 30 bảng `BE_…`, khoá chính, khoá ngoại, ràng buộc, chú thích tiếng Việt |
| `02_du_lieu.sql` | BIZEN | Dữ liệu: 6 Unit, 60 bài, 360 cụm từ, 360 từ vựng, 78 hội thoại, 784 câu thoại, phiên âm, phân quyền, tài khoản, kế hoạch, tiến độ |
| `03_view.sql` | BIZEN | 9 view `BE_…_V` |
| `chay_tat_ca.sql` | BIZEN | Chạy 99 → 01 → 02 → 03: xoá bảng cũ rồi dựng lại, chạy lại bao nhiêu lần cũng được |
| `99_xoa_tat_ca.sql` | BIZEN | Xoá toàn bộ bảng, view `BE_` |
| `kiem_tra.sql` | BIZEN | Đếm số dòng từng bảng, so với số dòng đúng ra phải có |

## 1. Chạy tự động (khuyên dùng)

1. Cài **Docker Desktop for Mac**, mở Docker lên (Settings → Resources: RAM ít nhất 4 GB).
2. Mở **Terminal** trong thư mục này:
   ```bash
   bash chay_tu_dong.sh
   ```

Đổi mật khẩu bằng biến môi trường (chỉ chữ, số, dấu `_`): `ORACLE_PWD=MatKhauSys_123 BIZEN_PWD=Bizen_2026 bash chay_tu_dong.sh`. `ORACLE_PWD` là mật khẩu SYSTEM của container (dùng chung `pmp-oracle` thì là mật khẩu đã đặt cho PMP). Máy chip Apple báo lỗi kiến trúc thì thêm `IMAGE=container-registry.oracle.com/database/free:23.26.0.0-lite-arm64`.

## 2. Kết nối bằng SQL Developer, DBeaver hoặc VS Code

Host `localhost` · Port `1521` · Service name `FREEPDB1` · User `BIZEN` · Password đặt ở bước trên (mặc định `DoiMatKhau_123`).

## Truy vấn mẫu

```sql
-- Quyền của tài khoản admin
SELECT PERMISSION_CODE, PERMISSION_NAME FROM BE_USER_PERMISSIONS_V WHERE USERNAME = 'admin';

-- Tiến độ từng người
SELECT DISPLAY_NAME, ROLE_CODE, LESSONS_DONE, VOCAB_KNOWN, LISTENING_PCT, STUDY_MINUTES, LAST_STUDY_DATE FROM BE_USER_PROGRESS_V ORDER BY LESSONS_DONE DESC;

-- Lịch học 7 ngày tới
SELECT USERNAME, SESSION_DATE, SESSION_KIND, LESSON_CODE, TITLE_EN, DONE FROM BE_PLAN_SCHEDULE_V
 WHERE SESSION_DATE BETWEEN TRUNC(SYSDATE) AND TRUNC(SYSDATE) + 7 ORDER BY USERNAME, SESSION_DATE;

-- Kịch bản hội thoại bài 3.5
SELECT LINE_NO, SPEAKER_NAME, TEXT_EN, TEXT_VI FROM BE_DIALOG_SCRIPT_V WHERE LESSON_CODE = '3.5' ORDER BY LINE_NO;
```

Bản trong repo GitHub (`db/oracle`) không có dữ liệu cá nhân, không có hash mật khẩu. Bản đầy đủ (từ `data/sao-luu.json`) nằm trong `dist_db/oracle`, chỉ trên máy của bạn.
