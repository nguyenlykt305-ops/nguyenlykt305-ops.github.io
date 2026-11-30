#!/usr/bin/env bash
# Business English · CHẠY TỰ ĐỘNG TẤT CẢ: dựng phiên âm, dựng web, dựng cơ sở dữ liệu (SQLite + Oracle) rồi chạy kiểm thử.
#
#   bash tools/chay_tat_ca.sh             dựng lại mọi thứ + chạy toàn bộ kiểm thử
#   bash tools/chay_tat_ca.sh --nhanh     dựng lại + kiểm tra cơ sở dữ liệu (bỏ kiểm thử giao diện)
#   bash tools/chay_tat_ca.sh --oracle    như trên, xong nạp luôn vào Oracle trong Docker (db/oracle/chay_tu_dong.sh)
#
# Có từ điển CMU (biến CMUDICT, mặc định ../cmudict/cmudict.dict) thì dựng lại src/ipa.js từ đầu; không có thì dùng ipa.js sẵn có.
# Có file data/sao-luu.json (tải từ web: Quản lý › Sao lưu và khôi phục › Tải file sao lưu) thì dựng thêm
# bản đầy đủ có tài khoản, tiến độ, kế hoạch vào dist_db/ (thư mục này không đưa lên GitHub).
set -uo pipefail
cd "$(dirname "$0")/.."
NHANH=0; ORACLE=0
for a in "$@"; do case "$a" in --nhanh) NHANH=1 ;; --oracle) ORACLE=1 ;; *) echo "Không hiểu tuỳ chọn $a"; exit 2 ;; esac; done
FAIL=()
step() { printf '\n== %s\n' "$*"; }
run() { "$@" || FAIL+=("$*"); }
need() { "$@" || { echo "Dừng: lệnh \"$*\" lỗi."; exit 1; }; }
CMU="${CMUDICT:-../cmudict/cmudict.dict}"

step "1. Phiên âm"
if [ -f "$CMU" ]; then need python3 tools/ipa/tao_ipa.py "$CMU"; else echo "  Không thấy từ điển CMU ($CMU): dùng src/ipa.js sẵn có."; fi
run node tools/ipa/kiem_tra.js
step "2. Dựng web: dist/index.html (bản trên Claude), index.html (bản GitHub Pages)"
need node tools/build.js
step "3. Cơ sở dữ liệu bản GitHub: db/ (không có dữ liệu cá nhân)"
need python3 tools/build_db.py db/business-english.db --public
need python3 tools/build_oracle.py db/business-english.db db/oracle
FULL=0
if [ -f data/sao-luu.json ]; then
  FULL=1
  step "4. Bản đầy đủ từ data/sao-luu.json: dist_db/"
  need python3 tools/build_db.py dist_db/business-english.db --backup data/sao-luu.json
  need python3 tools/build_oracle.py dist_db/business-english.db dist_db/oracle
else
  step "4. Chưa có data/sao-luu.json: bỏ qua bản đầy đủ"
fi
step "5. Kiểm thử"
run python3 test/db_check.py
[ $FULL = 1 ] && run python3 test/db_check.py dist_db/business-english.db dist_db/oracle
run python3 test/chay_tu_dong.py
if [ $NHANH = 0 ]; then
  run python3 test/tai_khoan.py
  run python3 test/hoc.py
  run python3 test/giao_dien.py
fi
if [ $ORACLE = 1 ]; then
  step "6. Nạp vào Oracle (Docker)"
  if [ $FULL = 1 ]; then run bash dist_db/oracle/chay_tu_dong.sh; else run bash db/oracle/chay_tu_dong.sh; fi
fi
echo
if [ ${#FAIL[@]} = 0 ]; then echo "== TẤT CẢ ĐẠT"; else echo "== CÓ ${#FAIL[@]} BƯỚC LỖI:"; printf '   %s\n' "${FAIL[@]}"; exit 1; fi
