#!/usr/bin/env bash
# Business English · CHẠY TỰ ĐỘNG trên MacBook: dựng (hoặc dựng lại) toàn bộ cơ sở dữ liệu Oracle trong Docker.
#
#   bash chay_tu_dong.sh
#
# Lần đầu: tự tạo container Oracle Free, tạo user BIZEN, tạo bảng, nạp dữ liệu, tạo view.
# Các lần sau: xoá bảng cũ rồi nạp lại dữ liệu mới, chạy lại bao nhiêu lần cũng được.
# Đã có container của PMP Tự học (pmp-oracle) hoặc Bé học tiếng Anh (behoc-oracle) thì dùng chung, schema riêng là BIZEN.
#
# Đổi được bằng biến môi trường (mật khẩu chỉ dùng chữ, số, dấu _):
#   ORACLE_PWD  mật khẩu SYSTEM của container      (mặc định MatKhauSys_123, giống hướng dẫn PMP)
#   BIZEN_PWD   mật khẩu user BIZEN                 (mặc định DoiMatKhau_123)
#   CONTAINER   tên container Docker                (mặc định dùng pmp-oracle hoặc behoc-oracle nếu đã có, không thì tạo bizen-oracle)
#   IMAGE       ảnh Oracle (máy chip Apple báo lỗi kiến trúc: container-registry.oracle.com/database/free:23.26.0.0-lite-arm64)
#   PORT        cổng trên máy                       (mặc định 1521)
set -euo pipefail
cd "$(dirname "$0")"
SYS_PWD="${ORACLE_PWD:-MatKhauSys_123}"
APP_PWD="${BIZEN_PWD:-DoiMatKhau_123}"
IMAGE="${IMAGE:-container-registry.oracle.com/database/free:latest}"
PORT="${PORT:-1521}"
UTF8="NLS_LANG=AMERICAN_AMERICA.AL32UTF8"
trap 'echo; echo "Dừng vì có lỗi ở bước trên (xem dòng ORA- hoặc SP2- phía trên)."' ERR

command -v docker >/dev/null 2>&1 || { echo "Chưa có Docker. Cài Docker Desktop for Mac (https://www.docker.com/products/docker-desktop/) rồi chạy lại."; exit 1; }
docker info >/dev/null 2>&1 || { echo "Docker chưa chạy. Mở ứng dụng Docker Desktop, đợi biểu tượng cá voi đứng yên rồi chạy lại."; exit 1; }
has() { docker ps -a --format '{{.Names}}' | grep -qx "$1"; }
if [ -z "${CONTAINER:-}" ]; then
  if has bizen-oracle; then CONTAINER=bizen-oracle; elif has pmp-oracle; then CONTAINER=pmp-oracle; elif has behoc-oracle; then CONTAINER=behoc-oracle; else CONTAINER=bizen-oracle; fi
fi

if ! has "$CONTAINER"; then
  echo "• Tạo container $CONTAINER (lần đầu phải tải ảnh Oracle vài GB, mất một lúc)..."
  docker run -d --name "$CONTAINER" -p "$PORT":1521 -e ORACLE_PWD="$SYS_PWD" "$IMAGE" >/dev/null
elif [ "$(docker inspect -f '{{.State.Running}}' "$CONTAINER")" != "true" ]; then
  echo "• Bật lại container $CONTAINER..."
  docker start "$CONTAINER" >/dev/null
else
  echo "• Dùng container $CONTAINER đang chạy."
fi

printf "• Chờ Oracle sẵn sàng"
for i in $(seq 1 120); do
  out=$(docker exec "$CONTAINER" bash -c "echo 'SELECT 7*6 AS X FROM DUAL;' | sqlplus -s -L system/$SYS_PWD@FREEPDB1" 2>&1 || true)
  if echo "$out" | grep -q 'ORA-01017'; then
    echo; echo "Sai mật khẩu SYSTEM của container $CONTAINER. Chạy lại với mật khẩu đúng: ORACLE_PWD=<mật khẩu> bash chay_tu_dong.sh"; exit 1
  fi
  if echo "$out" | grep -qE '^[[:space:]]*42[[:space:]]*$'; then echo " xong."; break; fi
  if [ "$i" = 120 ]; then echo; echo "Sau 10 phút Oracle vẫn chưa sẵn sàng. Xem nhật ký: docker logs $CONTAINER"; exit 1; fi
  printf "."; sleep 5
done

echo "• Chép script vào container..."
docker exec "$CONTAINER" rm -rf /tmp/bizen
docker cp . "$CONTAINER":/tmp/bizen
docker exec "$CONTAINER" sed -i "s/DoiMatKhau_123/$APP_PWD/g" /tmp/bizen/00_tao_user.sql

echo "• Tạo user BIZEN (đã có thì đặt lại mật khẩu)..."
docker exec -i -e "$UTF8" "$CONTAINER" bash -c "echo exit | sqlplus -s -L system/$SYS_PWD@FREEPDB1 @/tmp/bizen/00_tao_user.sql"

echo "• Xoá bảng cũ, tạo bảng, nạp dữ liệu, tạo view..."
docker exec -i -e "$UTF8" "$CONTAINER" bash -c "echo exit | sqlplus -s -L BIZEN/$APP_PWD@FREEPDB1 @/tmp/bizen/chay_tat_ca.sql"

echo "• Kiểm tra số dòng:"
docker exec -i -e "$UTF8" "$CONTAINER" bash -c "echo exit | sqlplus -s -L BIZEN/$APP_PWD@FREEPDB1 @/tmp/bizen/kiem_tra.sql"

echo
echo "Xong. Kết nối bằng SQL Developer / DBeaver / VS Code:"
echo "  Host localhost · Port $PORT · Service name FREEPDB1 · User BIZEN · Password $APP_PWD"
