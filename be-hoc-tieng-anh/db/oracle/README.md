# Bé học tiếng Anh trên Oracle (MacBook)

Bộ script dựng cơ sở dữ liệu Bé học tiếng Anh trên Oracle. Chạy được trên Oracle 19c, 21c, 23ai và 26ai. Trên MacBook, cách nhẹ nhất là dùng **Oracle AI Database 26ai Free** chạy trong Docker. Đã cài Oracle cho PMP Tự học (container `pmp-oracle`) thì dùng chung container đó, schema riêng là `BEHOC`.

| File | Chạy bằng | Nội dung |
|---|---|---|
| `chay_tu_dong.sh` | Terminal | **Chạy tự động** mọi bước dưới đây: tạo hoặc bật container, chờ Oracle sẵn sàng, tạo user, dựng bảng, nạp dữ liệu, đếm số dòng |
| `00_tao_user.sql` | SYSTEM | Tạo schema `BEHOC`; đã có thì chỉ đặt lại mật khẩu |
| `01_bang.sql` | BEHOC | 20 bảng `BH_…`, khoá chính/ngoại, ràng buộc, chú thích tiếng Việt |
| `02_du_lieu.sql` | BEHOC | Dữ liệu: 1.102 từ, 20 chủ đề, 17 hội thoại, 92 câu thoại, 1.395 mục phiên âm, phân quyền, tài khoản, tiến độ |
| `03_view.sql` | BEHOC | 6 view `BH_…_V` |
| `chay_tat_ca.sql` | BEHOC | Chạy lần lượt 99 → 01 → 02 → 03: xoá bảng cũ rồi dựng lại, chạy lại bao nhiêu lần cũng được |
| `99_xoa_tat_ca.sql` | BEHOC | Xoá toàn bộ bảng/view `BH_` |
| `kiem_tra.sql` | BEHOC | Đếm số dòng từng bảng, so với số dòng đúng ra phải có |

## 1. Chạy tự động (khuyên dùng)

1. Cài **Docker Desktop for Mac** (chọn bản Apple chip nếu máy dùng M1–M4), mở Docker lên. Vào Settings → Resources, đặt RAM cho Docker ít nhất 4 GB.
2. Mở **Terminal** trong thư mục này rồi chạy:
   ```bash
   bash chay_tu_dong.sh
   ```
   Lần đầu phải tải ảnh Oracle vài GB nên mất một lúc. Các lần sau (khi có từ mới hoặc dữ liệu mới), chạy lại đúng lệnh đó: script xoá bảng cũ và nạp lại.

Đổi mật khẩu bằng biến môi trường (chỉ dùng chữ, số, dấu `_`):

```bash
ORACLE_PWD=MatKhauSys_123 BEHOC_PWD=BeHoc_2026 bash chay_tu_dong.sh
```

`ORACLE_PWD` là mật khẩu SYSTEM của container (nếu dùng chung `pmp-oracle` thì là mật khẩu đã đặt khi tạo container PMP). Máy chip Apple báo lỗi kiến trúc thì thêm `IMAGE=container-registry.oracle.com/database/free:23.26.0.0-lite-arm64`.

## 2. Chạy từng bước bằng tay

```bash
docker cp ~/Downloads/oracle pmp-oracle:/tmp/behoc
docker exec -i pmp-oracle bash -c "echo exit | sqlplus -s system/MatKhauSys_123@FREEPDB1 @/tmp/behoc/00_tao_user.sql"
docker exec -i -e NLS_LANG=AMERICAN_AMERICA.AL32UTF8 pmp-oracle \
  bash -c "echo exit | sqlplus -s BEHOC/DoiMatKhau_123@FREEPDB1 @/tmp/behoc/chay_tat_ca.sql"
```

`NLS_LANG=...AL32UTF8` giúp giữ đúng tiếng Việt và emoji. Thiếu nó, chữ có dấu sẽ thành dấu `?`.

## 3. Kết nối bằng SQL Developer (hoặc DBeaver, VS Code + SQL Developer extension)

- Host: `localhost` · Port: `1521` · Service name: `FREEPDB1`
- User: `BEHOC` · Password: mật khẩu đặt ở bước trên (mặc định `DoiMatKhau_123`)

## Truy vấn mẫu

```sql
-- Quyền của tài khoản admin
SELECT PERMISSION_CODE, PERMISSION_NAME FROM BH_USER_PERMISSIONS_V WHERE USERNAME = 'admin';

-- Tiến độ từng bé
SELECT DISPLAY_NAME, TOTAL_STARS, LEARNED_WORDS, LISTENING_PCT, ACTIVE_DAYS FROM BH_USER_PROGRESS_V WHERE ROLE_CODE = 'KID';

-- Từ của chủ đề Con vật, kèm phiên âm
SELECT WORD_EN, IPA, MEANING_VI FROM BH_WORDS_V WHERE TOPIC = 'Con vật' ORDER BY SORT_ORDER FETCH FIRST 10 ROWS ONLY;

-- Kịch bản một bài hội thoại
SELECT LINE_NO, SPEAKER, TEXT_EN, TEXT_VI FROM BH_DIALOG_SCRIPT_V WHERE DIALOG_ID = 'xin-chao' ORDER BY LINE_NO;
```

## Dựng lại script từ dữ liệu mới

```bash
bash tools/chay_tat_ca.sh --oracle     # từ thư mục be-hoc-tieng-anh: dựng lại mọi thứ rồi nạp luôn vào Oracle
```

Bản trong repo GitHub (`db/oracle`) không có dữ liệu cá nhân, không có hash mật khẩu. Bản đầy đủ (từ `data/sao-luu.json`) nằm trong `dist_db/oracle`, chỉ trên máy của bạn.
