# data/

Đặt file sao lưu tải từ web vào đây, đặt tên `sao-luu.json`:
đăng nhập tài khoản quản trị (hoặc người có quyền Sao lưu) › Quản lý › Sao lưu và khôi phục › **Tải file sao lưu**.

Rồi chạy `bash tools/chay_tat_ca.sh`: tài khoản, phân quyền, kế hoạch học, tiến độ, từ riêng và lịch sử đăng nhập được đưa vào bảng,
ra bản SQLite và script Oracle đầy đủ trong `dist_db/`.

File `.json` trong thư mục này có dữ liệu cá nhân nên **không đưa lên GitHub** (đã chặn trong `.gitignore`).
