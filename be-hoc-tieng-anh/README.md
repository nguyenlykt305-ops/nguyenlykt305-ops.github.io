# Bé học tiếng Anh

Web học tiếng Anh cho trẻ: 1.095 từ vựng theo chữ cái và 18 chủ đề (số đếm 0–100), 17 hội thoại ngắn, luyện nghe, luyện nói, phiên âm Anh-Mỹ theo ký hiệu toPhonetics (từ điển CMU), tài khoản riêng cho từng bé và báo cáo cho bố mẹ.

- Bản GitHub Pages: https://nguyenlykt305-ops.github.io/be-hoc-tieng-anh/ (luyện nói bằng micro trên điện thoại, iPad, máy tính). Mặc định lưu trên từng máy; nối Firebase thì mọi máy dùng chung tài khoản và tiến độ, xem [deploy/HUONG-DAN-FIREBASE.md](deploy/HUONG-DAN-FIREBASE.md)
- Bản artifact trên Claude: lưu trong database của artifact, dùng chung giữa các máy (micro chỉ dùng được trên máy tính)

## Tài khoản mặc định

Hệ thống luôn có sẵn tài khoản quản trị **admin**, mật khẩu mặc định **133456**: có quyền quản lý và tạo tài khoản, không xoá được. Lần đầu đăng nhập, web nhắc đổi mật khẩu (Hồ sơ › Đổi mật khẩu). Nên đổi ngay, vì bé nào biết mật khẩu mặc định cũng vào được mục Quản lý.

| Vai trò | Ai dùng | Quyền |
|---|---|---|
| `admin` (Quản trị) | Tài khoản hệ thống | Mọi quyền; không xoá được; chỉ chính admin đổi được mật khẩu admin |
| `parent` (Quản lý) | Bố mẹ, cô giáo | Tạo, xoá tài khoản, đặt lại mật khẩu (trừ admin), xem báo cáo mọi bé, thêm từ riêng, sao lưu |
| `kid` (Bé) | Các bé | Học bài, luyện nghe, luyện nói, xem báo cáo của mình |

## Cấu trúc

| Thư mục / file | Nội dung |
|---|---|
| `index.html`, `manifest.webmanifest`, `icon-*.png` | Bản GitHub Pages đã dựng (đừng sửa tay: dựng lại từ `src/`) |
| `src/` | Mã nguồn web: `shell.html` (khung trang, CSS), `data.js` (chủ đề, từ, hội thoại), `ipa.js` (từ điển phiên âm), `app.js` (lưu trữ, đồng bộ, đăng nhập, phân quyền, giao diện, đọc, nghe, nói, báo cáo), `firebase-config.json` (cấu hình Firebase, khi đã tạo) |
| `tools/` | `chay_tat_ca.sh` (chạy tự động tất cả), `build.js` (dựng web), `dump_content.js`, `build_db.py` (SQLite), `build_oracle.py` (script Oracle), `ipa/` (đổi từ điển CMU sang ký hiệu toPhonetics, kiểm tra phiên âm) |
| `deploy/` | Hướng dẫn nối Firebase để đồng bộ nhiều máy (`HUONG-DAN-FIREBASE.md`) và quy tắc bảo mật Firestore (`firestore.rules`) |
| `db/` | Cơ sở dữ liệu SQLite (`be-hoc-tieng-anh.db`, `schema.sql`) và bộ script Oracle (`oracle/`): 20 bảng, 6 view. Xem [db/README.md](db/README.md) |
| `test/` | Kiểm thử: tài khoản, nghe nói, giao diện iPad/điện thoại, cơ sở dữ liệu, script Oracle tự động |
| `data/` | Chỗ đặt file sao lưu tải từ web (`sao-luu.json`) để đưa dữ liệu các bé vào bảng. Không đưa lên GitHub |
| `dist/`, `dist_db/` | Sinh ra khi dựng: bản artifact Claude, bản cơ sở dữ liệu đầy đủ. Không đưa lên GitHub |

## Chạy tự động

Một lệnh dựng lại web, cơ sở dữ liệu SQLite, script Oracle rồi chạy toàn bộ kiểm thử. Chạy lại bao nhiêu lần cũng được:

```bash
bash tools/chay_tat_ca.sh            # dựng + kiểm thử
bash tools/chay_tat_ca.sh --nhanh    # dựng + kiểm tra cơ sở dữ liệu, bỏ kiểm thử giao diện
bash tools/chay_tat_ca.sh --oracle   # như trên, xong nạp luôn vào Oracle trong Docker
```

Đưa dữ liệu thật của các bé vào bảng: đăng nhập tài khoản quản lý trên web › Quản lý › Sao lưu và khôi phục › **Tải file sao lưu**, đổi tên file thành `data/sao-luu.json`, rồi chạy lệnh trên. Bản đầy đủ (tài khoản, tiến độ, lịch sử đăng nhập) nằm trong `dist_db/`, chỉ trên máy của bạn.

Từng bước riêng:

```bash
node tools/build.js                  # dist/index.html (Claude) + index.html (GitHub Pages)
python3 tools/build_db.py db/be-hoc-tieng-anh.db --public               # bản đưa lên GitHub
python3 tools/build_db.py dist_db/be-hoc-tieng-anh.db --backup data/sao-luu.json   # bản đầy đủ
python3 tools/build_oracle.py dist_db/be-hoc-tieng-anh.db dist_db/oracle
```

Xuất bản: đẩy thư mục này lên repo `nguyenlykt305-ops.github.io` (nhánh `main`) cho bản GitHub Pages; xuất bản `dist/index.html` lên artifact cho bản Claude.

## Kiểm thử

Cần Node, Python 3, Google Chrome và Playwright cho Python (`pip3 install playwright`). Trên Mac, chỉ đường dẫn Chrome:
`export CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`

```bash
python3 test/tai_khoan.py     # admin mặc định, tạo tài khoản, phân quyền, sao lưu (bản Claude giả lập + bản lưu trên máy)
python3 test/hai_may.py       # dùng trên nhiều máy khi chưa nối Firebase: báo lỗi rõ, nhận tài khoản từ máy khác
python3 test/dong_bo.py       # đồng bộ nhiều máy qua Firebase (Firebase giả): tạo, đổi mật khẩu, xoá ở một máy áp dụng mọi máy
python3 test/noi.py           # đọc mẫu sau khi dùng micro, chấm điểm nói, micro trên iPad/iPhone, chọn giọng đọc
python3 test/giao_dien.py     # điện thoại, iPad dọc/ngang/chia đôi, máy tính
python3 test/db_check.py      # SQLite + script Oracle (đổi sang SQLite chạy thử, so từng dòng)
python3 test/chay_tu_dong.py  # db/oracle/chay_tu_dong.sh với Docker giả
```

## Thêm từ mới

1. Thêm dòng vào cuối mảng `w` của chủ đề trong `src/data.js`: `['từ', 'nghĩa', 'emoji', 'Câu ví dụ.', 'Nghĩa câu.']`. Luôn thêm vào **cuối** để mã từ cũ (và tiến độ của các bé) không đổi.
2. `node tools/ipa/kiem_tra.js src/data.js src/ipa.js` liệt kê từ chưa có phiên âm.
3. Lấy phiên âm từ từ điển CMU: `git clone https://github.com/cmusphinx/cmudict` rồi `python3 tools/ipa/arpa.py cmudict/cmudict.dict từ1 từ2 …`, thêm kết quả vào `src/ipa.js`. Từ đọc khác nhau theo nghĩa (live, read, bow…) thì sửa tay cho đúng nghĩa trong câu.
4. `bash tools/chay_tat_ca.sh`.
