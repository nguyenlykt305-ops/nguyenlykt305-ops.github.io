"""Kiểm tra cơ sở dữ liệu SQLite và bộ script Oracle.

python3 test/db_check.py [<file .db>] [<thư mục oracle>]      mặc định: db/be-hoc-tieng-anh.db và db/oracle

Không cần cài Oracle: script Oracle được đổi sang cú pháp SQLite rồi chạy thử, để chắc chắn
đủ bảng, đủ cột, dữ liệu nạp vào khớp từng dòng với bản SQLite, và các view chạy được, ra cùng kết quả.
"""
import json, re, sqlite3, subprocess, sys, pathlib, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
DB = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'db' / 'be-hoc-tieng-anh.db'
ORA = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / 'db' / 'oracle'
fails = []
def check(ok, msg):
    print(('  ok   ' if ok else '  LỖI  ') + msg)
    if not ok: fails.append(msg)

# ---------- 1. SQLite
db = sqlite3.connect(DB)
db.execute('PRAGMA foreign_keys = ON')
tmp = pathlib.Path(tempfile.gettempdir()) / 'behoc_check_content.json'
subprocess.run(['node', str(ROOT / 'tools' / 'dump_content.js'), str(tmp)], check=True, stdout=subprocess.DEVNULL)
C = json.loads(tmp.read_text(encoding='utf8'))
n = lambda q: db.execute(q).fetchone()[0]
print('SQLite: ' + str(DB))
check(n("SELECT COUNT(*) FROM words WHERE source = 'builtin'") == len(C['words']), f"đủ {len(C['words'])} từ có sẵn trên web")
check(n('SELECT COUNT(*) FROM topics WHERE is_custom = 0') == len(C['topics']), f"đủ {len(C['topics'])} chủ đề")
check(n('SELECT COUNT(*) FROM dialog_lines') == len(C['lines']) and n('SELECT COUNT(*) FROM dialogs') == len(C['dialogs']), f"đủ {len(C['dialogs'])} hội thoại, {len(C['lines'])} câu thoại")
check(n('SELECT COUNT(*) FROM ipa_dictionary') == len(C['ipa']), f"đủ {len(C['ipa'])} mục từ điển phiên âm")
check(n('SELECT COUNT(*) FROM letters') == 26, 'đủ 26 chữ cái')
check(n("SELECT COUNT(*) FROM words WHERE ipa IS NULL OR (example_en IS NOT NULL AND example_ipa IS NULL)") == 0, 'mọi từ và câu ví dụ đều có phiên âm')
check(n("SELECT COUNT(*) FROM words WHERE word_id = 'so-dem-100' AND word_en = 'one hundred'") == 1, 'số đếm đến 100')
web = {w['word_id']: w for w in C['words']}
same = all(web[r[0]]['word_en'] == r[1] and web[r[0]]['meaning_vi'] == r[2] and web[r[0]]['ipa'] == r[3]
           for r in db.execute("SELECT word_id, word_en, meaning_vi, ipa FROM words WHERE source = 'builtin'"))
check(same, 'từ, nghĩa, phiên âm khớp từng dòng với web')
check(list(db.execute('PRAGMA foreign_key_check')) == [], 'không lỗi khoá ngoại')
admin = db.execute("SELECT u.is_system, r.code FROM users u JOIN user_roles ur USING (user_id) JOIN roles r USING (role_id) WHERE u.username = 'admin'").fetchall()
check(admin == [(1, 'admin')], 'có tài khoản admin hệ thống, vai trò admin')
check(n("SELECT COUNT(*) FROM v_user_permissions WHERE username = 'admin'") == n('SELECT COUNT(*) FROM permissions'), 'admin có đủ mọi quyền')
check(n("SELECT COUNT(*) FROM v_user_permissions WHERE username = 'admin' AND permission_code IN ('account.create', 'account.reset_password', 'account.delete', 'report.all')") == 4,
      'admin có quyền quản lý và tạo tài khoản')
kid_perm = {r[0] for r in db.execute("SELECT p.code FROM role_permissions rp JOIN roles r USING (role_id) JOIN permissions p USING (permission_id) WHERE r.code = 'kid'")}
check('account.create' not in kid_perm and 'learn.view' in kid_perm, 'bé chỉ có quyền học, không tạo được tài khoản')
public = DB.resolve() == (ROOT / 'db' / 'be-hoc-tieng-anh.db').resolve()
if public:
    check(n('SELECT COUNT(*) FROM users') == 1 and n('SELECT COUNT(*) FROM users WHERE password_hash IS NOT NULL') == 0, 'bản GitHub: chỉ có admin, không có hash mật khẩu')
    check(sum(n(f'SELECT COUNT(*) FROM {t}') for t in ['user_settings', 'learned_words', 'listening_progress', 'speaking_progress', 'daily_activity', 'practice_sessions', 'login_events']) == 0,
          'bản GitHub: không có dữ liệu học của các bé')
views = [r[0] for r in db.execute("SELECT name FROM sqlite_master WHERE type = 'view'")]
for v in views:
    try: db.execute(f'SELECT * FROM {v} LIMIT 1').fetchall(); ok = True
    except Exception as e: ok = False
    check(ok, 'view ' + v + ' chạy được')

# ---------- 2. Oracle: đổi sang SQLite rồi chạy thử
print('Oracle: ' + str(ORA))
need = ['00_tao_user.sql', '01_bang.sql', '02_du_lieu.sql', '03_view.sql', '99_xoa_tat_ca.sql', 'chay_tat_ca.sql']
check(all((ORA / f).exists() for f in need), 'đủ 6 file script')
run = (ORA / 'chay_tat_ca.sql').read_text(encoding='utf8')
check(re.findall(r'^@@(\S+)', run, re.M) == ['99_xoa_tat_ca.sql', '01_bang.sql', '02_du_lieu.sql', '03_view.sql'], 'chay_tat_ca.sql: xoá rồi dựng lại theo thứ tự 99 → 01 → 02 → 03')
ddl = (ORA / '01_bang.sql').read_text(encoding='utf8')
RESERVED = set('ACCESS ADD ALL ALTER AND ANY AS ASC AUDIT BETWEEN BY CHAR CHECK CLUSTER COLUMN COMMENT COMPRESS CONNECT CREATE CURRENT DATE DECIMAL DEFAULT DELETE DESC DISTINCT DROP ELSE EXCLUSIVE EXISTS FILE FLOAT FOR FROM GRANT GROUP HAVING IDENTIFIED IMMEDIATE IN INCREMENT INDEX INITIAL INSERT INTEGER INTERSECT INTO IS LEVEL LIKE LOCK LONG MAXEXTENTS MINUS MLSLABEL MODE MODIFY NOAUDIT NOCOMPRESS NOT NOWAIT NULL NUMBER OF OFFLINE ON ONLINE OPTION OR ORDER PCTFREE PRIOR PRIVILEGES PUBLIC RAW RENAME RESOURCE REVOKE ROW ROWID ROWNUM ROWS SELECT SESSION SET SHARE SIZE SMALLINT START SUCCESSFUL SYNONYM SYSDATE TABLE THEN TO TRIGGER UID UNION UNIQUE UPDATE USER VALIDATE VALUES VARCHAR VARCHAR2 VIEW WHENEVER WHERE WITH'.split())
tables, created, cons, problems = {}, [], [], []
for m in re.finditer(r'CREATE TABLE (\w+) \((.*?)\n\);', ddl, re.S):
    name, body = m.group(1), m.group(2)
    if body.count('(') != body.count(')'): problems.append(name + ': ngoặc không cân')
    cols = []
    for line in body.split('\n'):
        line = line.strip()
        if not line or line.startswith('CONSTRAINT'): continue
        c = line.split()[0]
        cols.append(c)
        if c in RESERVED: problems.append(f'{name}.{c} là từ khoá của Oracle')
    for ref in re.findall(r'REFERENCES (\w+)', body):
        if ref not in created and ref != name: problems.append(f'{name} tham chiếu {ref} chưa tạo')
    cons += re.findall(r'CONSTRAINT (\w+)', body)
    tables[name] = cols; created.append(name)
for t, c in re.findall(r'COMMENT ON COLUMN (\w+)\.(\w+)', ddl):
    if c not in tables.get(t, []): problems.append(f'chú thích cột {t}.{c} không có')
dup = {c for c in cons if cons.count(c) > 1}
check(not problems and not dup, f'01_bang.sql: {len(tables)} bảng, tên ràng buộc không trùng, khoá ngoại trỏ đúng bảng đã tạo' + (': ' + '; '.join(problems + sorted(dup)) if problems or dup else ''))
check(len(tables) == len([r for r in db.execute("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")]), 'số bảng Oracle bằng số bảng SQLite')

ora = sqlite3.connect(':memory:')
for t, cols in tables.items(): ora.execute(f'CREATE TABLE {t} ({", ".join(cols)})')
data = (ORA / '02_du_lieu.sql').read_text(encoding='utf8')
to_sqlite = lambda s: re.sub(r"TO_DATE\('([^']*)','[^']*'\)", r"'\1'", s).replace('CHR(10)', 'char(10)')
bad_cols, n_rows = [], 0
for m in re.finditer(r'^  INTO (\w+) \(([^)]*)\)\n    VALUES \((.*)\)$', data, re.M):
    t, cols = m.group(1), [c.strip() for c in m.group(2).split(',')]
    miss = [c for c in cols if c not in tables.get(t, [])]
    if miss: bad_cols.append(f'{t}: {miss}'); continue
    ora.execute(f'INSERT INTO {t} ({", ".join(cols)}) VALUES ({to_sqlite(m.group(3))})'); n_rows += 1
check(not bad_cols, f'02_du_lieu.sql: {n_rows} dòng, mọi cột đều có trong bảng' + (': ' + '; '.join(bad_cols[:3]) if bad_cols else ''))
check(data.count('INSERT ALL') == data.count('SELECT 1 FROM DUAL;'), 'mọi khối INSERT ALL đều đóng đúng')
mismatch = []
for t in tables:
    s_name = t[3:].lower()
    if ora.execute(f'SELECT COUNT(*) FROM {t}').fetchone()[0] != n(f'SELECT COUNT(*) FROM {s_name}'): mismatch.append(t)
check(not mismatch, 'số dòng từng bảng Oracle khớp bản SQLite' + (': ' + ', '.join(mismatch) if mismatch else ''))
cmp = lambda q1, q2: [tuple(r) for r in ora.execute(q1)] == [tuple(r) for r in db.execute(q2)]
check(cmp('SELECT WORD_ID, WORD_EN, MEANING_VI, IPA, EXAMPLE_EN, EXAMPLE_VI, EXAMPLE_IPA, PICTURE FROM BH_WORDS ORDER BY WORD_ID',
          'SELECT word_id, word_en, meaning_vi, ipa, example_en, example_vi, example_ipa, picture FROM words ORDER BY word_id'), 'nội dung từng từ (chữ có dấu, emoji, dấu nháy) giữ nguyên')
check(cmp('SELECT DIALOG_ID, LINE_NO, TEXT_EN, TEXT_VI, IPA FROM BH_DIALOG_LINES ORDER BY 1, 2', 'SELECT dialog_id, line_no, text_en, text_vi, ipa FROM dialog_lines ORDER BY 1, 2'), 'nội dung câu thoại giữ nguyên')
check(cmp('SELECT USER_ID, USERNAME, DISPLAY_NAME, PASSWORD_HASH, IS_SYSTEM FROM BH_USERS ORDER BY 1', 'SELECT user_id, username, display_name, password_hash, is_system FROM users ORDER BY 1'), 'tài khoản giữ nguyên')
views_sql = (ORA / '03_view.sql').read_text(encoding='utf8')
vs = re.findall(r'CREATE OR REPLACE VIEW (\w+) AS\n(.*?);', views_sql, re.S)
okv = []
for name, body in vs:
    try:
        ora.execute(f'CREATE VIEW {name} AS ' + body.replace('NVL(', 'IFNULL('))
        okv.append(name)
    except Exception as e:
        check(False, f'view {name}: {e}')
check(len(okv) == len(vs) == len(views), f'03_view.sql: {len(vs)} view tạo được, đủ như bản SQLite')
pairs = [('BH_USER_PROGRESS_V', 'v_user_progress', 'USER_ID'), ('BH_USER_PERMISSIONS_V', 'v_user_permissions', 'USER_ID, PERMISSION_CODE'),
         ('BH_LETTER_WORDS_V', 'v_letter_words', 'LETTER, WORD_EN, TOPIC'), ('BH_USER_TOPIC_PROGRESS_V', 'v_user_topic_progress', 'USER_ID, TOPIC_ID')]
for o, s, order in pairs:
    a = [tuple(str(x).upper() if isinstance(x, str) and x.isascii() and '.' in x else x for x in r) for r in ora.execute(f'SELECT * FROM {o} ORDER BY {order}')]
    b = [tuple(str(x).upper() if isinstance(x, str) and x.isascii() and '.' in x else x for x in r) for r in db.execute(f'SELECT * FROM {s} ORDER BY {order.lower()}')]
    norm = lambda rows: [tuple(x.upper() if isinstance(x, str) and x in ('admin', 'parent', 'kid') else x for x in r) for r in rows]
    check(norm(a) == norm(b), f'{o} ra cùng kết quả với {s} ({len(a)} dòng)')
user = (ORA / '00_tao_user.sql').read_text(encoding='utf8')
check('dba_users' in user and 'ALTER USER BEHOC' in user, '00_tao_user.sql: chạy lại được (đã có user thì chỉ đặt lại mật khẩu)')

print(('\nTẤT CẢ ĐẠT' if not fails else f'\n{len(fails)} LỖI'))
sys.exit(1 if fails else 0)
