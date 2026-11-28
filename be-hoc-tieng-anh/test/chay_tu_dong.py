"""Kiểm tra db/oracle/chay_tu_dong.sh bằng một lệnh docker giả (không cần Docker, không cần Oracle).

python3 test/chay_tu_dong.py

Giả lập: máy chưa có container, đã có container PMP (pmp-oracle) đang tắt, sai mật khẩu SYSTEM,
và một lỗi SQL giữa chừng. Mỗi trường hợp kiểm tra script gọi đúng các bước và dừng đúng lúc.
"""
import os, pathlib, subprocess, tempfile
from chung import ROOT, check, done

SCRIPT = ROOT / 'db' / 'oracle' / 'chay_tu_dong.sh'
FAKE = r'''#!/usr/bin/env bash
# docker giả: ghi lại lệnh, trả kết quả theo tình huống trong $SCEN
echo "docker $*" >> "$LOG"
st="$STATE"
case "$1" in
  info) exit 0 ;;
  ps) cat "$st/names" 2>/dev/null; exit 0 ;;
  run) echo "behoc-oracle" >> "$st/names"; echo true > "$st/running"; echo id; exit 0 ;;
  inspect) cat "$st/running" 2>/dev/null || echo false; exit 0 ;;
  start) echo true > "$st/running"; exit 0 ;;
  cp) exit 0 ;;
  exec)
    cmd="${*: -1}"
    case "$cmd" in
      *"7*6"*)
        if [ "$SCEN" = badpwd ]; then echo "ORA-01017: invalid username/password; logon denied"; exit 1; fi
        n=$(cat "$st/tries" 2>/dev/null || echo 0); n=$((n+1)); echo $n > "$st/tries"
        if [ $n -lt 3 ]; then echo "ORA-12514: TNS:listener does not currently know of service"; exit 1; fi
        printf "\n         X\n----------\n        42\n"; exit 0 ;;
      *chay_tat_ca.sql*) if [ "$SCEN" = sqlerr ]; then echo "ORA-00942: table or view does not exist"; exit 3; fi; echo "Xong: đã tạo bảng"; exit 0 ;;
      *) exit 0 ;;
    esac ;;
esac
exit 0
'''

def scenario(name, names='', running='false', env=None):
    tmp = pathlib.Path(tempfile.mkdtemp())
    (tmp / 'bin').mkdir(); (tmp / 'state').mkdir()
    (tmp / 'bin' / 'docker').write_text(FAKE); (tmp / 'bin' / 'docker').chmod(0o755)
    (tmp / 'bin' / 'sleep').write_text('#!/bin/sh\nexit 0\n'); (tmp / 'bin' / 'sleep').chmod(0o755)
    if names: (tmp / 'state' / 'names').write_text(names + '\n')
    (tmp / 'state' / 'running').write_text(running + '\n')
    e = dict(os.environ, PATH=str(tmp / 'bin') + ':' + os.environ['PATH'], LOG=str(tmp / 'log'), STATE=str(tmp / 'state'), SCEN=name, **(env or {}))
    r = subprocess.run(['bash', str(SCRIPT)], env=e, capture_output=True, text=True, timeout=60)
    log = (tmp / 'log').read_text() if (tmp / 'log').exists() else ''
    return r.returncode, r.stdout + r.stderr, log

check(subprocess.run(['bash', '-n', str(SCRIPT)]).returncode == 0, 'chay_tu_dong.sh đúng cú pháp bash')

code, out, log = scenario('fresh')
steps = [l for l in log.splitlines() if l.startswith('docker exec') or l.startswith('docker run') or l.startswith('docker cp')]
check(code == 0, 'máy chưa có Oracle: chạy hết, báo Xong')
check('docker run -d --name behoc-oracle -p 1521:1521 -e ORACLE_PWD=MatKhauSys_123' in log, '  tự tạo container behoc-oracle')
check(out.count('.') >= 2 and 'xong.' in out, '  chờ đến khi Oracle sẵn sàng')
order = [i for i, l in enumerate(steps) if 'sqlplus' in l and any(k in l for k in ['00_tao_user.sql', 'chay_tat_ca.sql', 'kiem_tra.sql'])]
check(len(order) == 3 and 'system/MatKhauSys_123' in steps[order[0]] and 'BEHOC/DoiMatKhau_123' in steps[order[1]],
      '  tạo user BEHOC bằng SYSTEM, rồi dựng bảng bằng BEHOC, rồi đếm số dòng')
check(all('NLS_LANG=AMERICAN_AMERICA.AL32UTF8' in steps[i] for i in order), '  giữ đúng tiếng Việt (NLS_LANG UTF-8)')
check("sed -i s/DoiMatKhau_123/DoiMatKhau_123/g" in log, '  thay mật khẩu BEHOC vào bản sao script trong container')

code, out, log = scenario('pmp', names='pmp-oracle', running='false', env={'ORACLE_PWD': 'MatKhau_PMP', 'BEHOC_PWD': 'BeHoc_2026'})
check(code == 0 and 'docker start pmp-oracle' in log and 'docker run' not in log, 'đã có container PMP đang tắt: bật lại và dùng chung, không tạo mới')
check('system/MatKhau_PMP' in log and 'BEHOC/BeHoc_2026' in log and 's/DoiMatKhau_123/BeHoc_2026/g' in log, '  dùng mật khẩu đặt qua ORACLE_PWD, BEHOC_PWD')

code, out, log = scenario('badpwd', names='behoc-oracle', running='true')
check(code != 0 and 'Sai mật khẩu SYSTEM' in out and 'chay_tat_ca.sql' not in log, 'sai mật khẩu SYSTEM: dừng ngay, hướng dẫn chạy lại')

code, out, log = scenario('sqlerr', names='behoc-oracle', running='true')
check(code != 0 and 'Dừng vì có lỗi' in out and 'kiem_tra.sql' not in log, 'lỗi SQL giữa chừng: dừng lại, không báo Xong')
check('Xong. Kết nối' not in out, '  không in thông tin kết nối khi lỗi')
done()
