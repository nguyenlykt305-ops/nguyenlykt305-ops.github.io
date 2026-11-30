"""Kiểm tra cơ sở dữ liệu SQLite và bộ script Oracle.

python3 test/db_check.py [<file .db>] [<thư mục oracle>]      mặc định: db/business-english.db và db/oracle

Không cần cài Oracle: script Oracle được đổi sang cú pháp SQLite rồi chạy thử, để chắc chắn đủ bảng, đủ cột,
dữ liệu nạp vào khớp từng dòng với bản SQLite, và các view chạy được, ra cùng kết quả.
"""
import json, re, sqlite3, subprocess, sys, pathlib, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
DB = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'db' / 'business-english.db'
ORA = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / 'db' / 'oracle'
sys.path.insert(0, str(ROOT / 'tools'))
from db_schema import TABLES, VIEWS
fails = []
def check(ok, msg):
    print(('  ok   ' if ok else '  LỖI  ') + msg)
    if not ok: fails.append(msg)

# ---------- 1. SQLite
db = sqlite3.connect(DB)
db.execute('PRAGMA foreign_keys = ON')
tmp = pathlib.Path(tempfile.gettempdir()) / 'bizen_check_content.json'
subprocess.run(['node', str(ROOT / 'tools' / 'dump_content.js'), str(tmp)], check=True, stdout=subprocess.DEVNULL)
C = json.loads(tmp.read_text(encoding='utf8'))
n = lambda q: db.execute(q).fetchone()[0]
print('SQLite: ' + str(DB))
check(n('SELECT COUNT(*) FROM units') == 6 and n('SELECT COUNT(*) FROM lessons') == 60, 'đủ 6 Unit, 60 bài')
check(n("SELECT COUNT(*) FROM vocabulary WHERE source = 'builtin'") == len(C['vocab']) and n('SELECT COUNT(*) FROM phrases') == len(C['phrases']), f"đủ {len(C['phrases'])} cụm từ, {len(C['vocab'])} từ vựng")
check(n("SELECT COUNT(*) FROM dialogs WHERE dialog_kind = 'lesson'") == 60 and n("SELECT COUNT(*) FROM dialogs WHERE dialog_kind = 'topic'") == 18 and len(C['dialogs']) == 78, 'đủ 78 hội thoại: 60 của bài, 18 hội thoại chủ đề')
check(n('SELECT COUNT(*) FROM dialog_lines') == len(C['lines']) and n('SELECT COUNT(*) FROM dialog_speakers') == 156, f"đủ {len(C['lines'])} câu thoại, 2 vai mỗi hội thoại")
check([tuple(r) for r in db.execute("SELECT unit_id, GROUP_CONCAT(job_code) FROM (SELECT unit_id, job_code FROM dialogs WHERE dialog_kind = 'topic' ORDER BY unit_id, sort_order) GROUP BY unit_id")] ==
      [(f'u{i}', 'erp,pm,acc') for i in range(1, 7)], 'mỗi Unit có 3 hội thoại chủ đề: ERP, PM, Kế toán')
check(n("SELECT COUNT(*) FROM dialog_lessons x JOIN dialogs g ON g.dialog_id = x.dialog_id JOIN lessons l ON l.lesson_id = x.lesson_id WHERE g.dialog_kind <> 'topic' OR l.unit_id <> g.unit_id") == 0 and
      n("SELECT COUNT(*) FROM dialogs g WHERE g.dialog_kind = 'topic' AND NOT EXISTS (SELECT 1 FROM dialog_lessons x WHERE x.dialog_id = g.dialog_id)") == 0, 'hội thoại chủ đề nào cũng gắn với các bài của chính Unit đó')
check(n("SELECT COUNT(*) FROM dialogs WHERE (dialog_kind = 'lesson') <> (lesson_id IS NOT NULL) OR (dialog_kind = 'lesson' AND dialog_id <> lesson_id)") == 0, 'hội thoại của bài trùng mã bài, hội thoại chủ đề không thuộc bài nào')
check(n('SELECT COUNT(*) FROM ipa_dictionary') == len(C['ipa']), f"đủ {len(C['ipa'])} mục từ điển phiên âm")
check(n("SELECT COUNT(*) FROM phrases WHERE ipa IS NULL") + n("SELECT COUNT(*) FROM dialog_lines WHERE ipa IS NULL") + n("SELECT COUNT(*) FROM vocabulary WHERE source = 'builtin' AND (ipa IS NULL OR example_ipa IS NULL)") + n('SELECT COUNT(*) FROM lessons WHERE sample_answer_ipa IS NULL') == 0,
      'mọi cụm từ, câu thoại, từ vựng, câu mẫu đều có phiên âm')
web = {v['vocab_id']: v for v in C['vocab']}
check(all(web[r[0]]['term_en'] == r[1] and web[r[0]]['meaning_vi'] == r[2] and web[r[0]]['ipa'] == r[3] for r in db.execute("SELECT vocab_id, term_en, meaning_vi, ipa FROM vocabulary WHERE source = 'builtin'")),
      'từ vựng, nghĩa, phiên âm khớp từng dòng với web')
check({r[0]: r[1] for r in db.execute('SELECT job_code, COUNT(*) FROM lessons GROUP BY job_code')} == {'erp': 18, 'pm': 22, 'acc': 18, 'all': 2}, 'bài chia theo nghề: ERP 18, PM 22, Kế toán 18, chung 2')
check(list(db.execute('PRAGMA foreign_key_check')) == [], 'không lỗi khoá ngoại')
admin = db.execute("SELECT u.is_system, r.code FROM users u JOIN user_roles ur ON ur.user_id = u.user_id JOIN roles r ON r.role_id = ur.role_id WHERE u.username = 'admin'").fetchall()
check(admin == [(1, 'admin')], 'có tài khoản admin hệ thống, vai trò admin')
check(n("SELECT COUNT(*) FROM v_user_permissions WHERE username = 'admin'") == n('SELECT COUNT(*) FROM permissions'), 'admin có đủ mọi quyền (tạo tài khoản, phân quyền…)')
rp = lambda r: {x[0] for x in db.execute("SELECT p.code FROM role_permissions rp JOIN roles r ON r.role_id = rp.role_id JOIN permissions p ON p.permission_id = rp.permission_id WHERE r.code = ?", (r,))}
check('role.assign' not in rp('manager') | rp('learner') and 'system.admin' not in rp('manager') | rp('learner'), 'chỉ admin có quyền phân quyền và quản trị hệ thống')
check('user.create' not in rp('learner') and {'learn.view', 'practice.do', 'plan.own', 'report.own'} <= rp('learner'), 'học viên có quyền cơ bản, không tạo được tài khoản')
public = DB.resolve() == (ROOT / 'db' / 'business-english.db').resolve()
if public:
    check(n('SELECT COUNT(*) FROM users') == 1 and n('SELECT COUNT(*) FROM users WHERE password_hash IS NOT NULL') == 0, 'bản GitHub: chỉ có admin, không có hash mật khẩu')
    check(sum(n(f'SELECT COUNT(*) FROM {t}') for t in ['user_settings', 'study_plans', 'plan_sessions', 'lesson_progress', 'listening_progress', 'speaking_progress', 'daily_activity', 'practice_sessions', 'login_events']) == 0,
          'bản GitHub: không có dữ liệu học cá nhân')
else:
    plans = n('SELECT COUNT(*) FROM study_plans')
    if plans:
        check(n('SELECT COUNT(*) FROM study_plans p WHERE NOT EXISTS (SELECT 1 FROM plan_sessions s WHERE s.user_id = p.user_id)') == 0, f'{plans} kế hoạch đều có lịch từng buổi')
views = [r[0] for r in db.execute("SELECT name FROM sqlite_master WHERE type = 'view'")]
for v in views:
    try: db.execute(f'SELECT * FROM {v} LIMIT 1').fetchall(); ok = True
    except Exception as e: ok = False
    check(ok, 'view ' + v + ' chạy được')

# ---------- 2. Oracle: đổi sang SQLite rồi chạy thử
print('Oracle: ' + str(ORA))
need = ['00_tao_user.sql', '01_bang.sql', '02_du_lieu.sql', '03_view.sql', '99_xoa_tat_ca.sql', 'chay_tat_ca.sql', 'kiem_tra.sql', 'chay_tu_dong.sh']
check(all((ORA / f).exists() for f in need), 'đủ 8 file script')
run = (ORA / 'chay_tat_ca.sql').read_text(encoding='utf8')
check(re.findall(r'^@@(\S+)', run, re.M) == ['99_xoa_tat_ca.sql', '01_bang.sql', '02_du_lieu.sql', '03_view.sql'], 'chay_tat_ca.sql: xoá rồi dựng lại theo thứ tự 99 → 01 → 02 → 03')
ddl = (ORA / '01_bang.sql').read_text(encoding='utf8')
RESERVED = set('ACCESS ADD ALL ALTER AND ANY AS ASC AUDIT BETWEEN BY CHAR CHECK CLUSTER COLUMN COMMENT COMPRESS CONNECT CREATE CURRENT DATE DECIMAL DEFAULT DELETE DESC DISTINCT DROP ELSE EXCLUSIVE EXISTS FILE FLOAT FOR FROM GRANT GROUP HAVING IDENTIFIED IMMEDIATE IN INCREMENT INDEX INITIAL INSERT INTEGER INTERSECT INTO IS LEVEL LIKE LOCK LONG MAXEXTENTS MINUS MLSLABEL MODE MODIFY NOAUDIT NOCOMPRESS NOT NOWAIT NULL NUMBER OF OFFLINE ON ONLINE OPTION OR ORDER PCTFREE PRIOR PRIVILEGES PUBLIC RAW RENAME RESOURCE REVOKE ROW ROWID ROWNUM ROWS SELECT SESSION SET SHARE SIZE SMALLINT START SUCCESSFUL SYNONYM SYSDATE TABLE THEN TO TRIGGER UID UNION UNIQUE UPDATE USER VALIDATE VALUES VARCHAR VARCHAR2 VIEW WHENEVER WHERE WITH'.split())
tables, created, cons, problems = {}, [], [], []
for m in re.finditer(r'CREATE TABLE (\w+) \((.*?)\n\);', ddl, re.S):
    name, body = m.group(1), m.group(2)
    if body.count('(') != body.count(')'): problems.append(name + ': ngoặc không cân')
    cs = []
    for line in body.split('\n'):
        line = line.strip()
        if not line or line.startswith('CONSTRAINT'): continue
        c = line.split()[0]; cs.append(c)
        if c in RESERVED: problems.append(f'{name}.{c} là từ khoá của Oracle')
    for ref in re.findall(r'REFERENCES (\w+)', body):
        if ref not in created and ref != name: problems.append(f'{name} tham chiếu {ref} chưa tạo')
    cons += re.findall(r'CONSTRAINT (\w+)', body)
    tables[name] = cs; created.append(name)
for t, c in re.findall(r'COMMENT ON COLUMN (\w+)\.(\w+)', ddl):
    if c not in tables.get(t, []): problems.append(f'chú thích cột {t}.{c} không có')
dup = {c for c in cons if cons.count(c) > 1}
long_ = [c for c in cons if len(c) > 30]
check(not problems and not dup and not long_, f'01_bang.sql: {len(tables)} bảng, tên ràng buộc không trùng, không quá 30 ký tự, khoá ngoại trỏ đúng bảng đã tạo' + (': ' + '; '.join(problems + sorted(dup) + long_) if problems or dup or long_ else ''))
check(len(tables) == len(TABLES) == n("SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'"), f'số bảng Oracle bằng số bảng SQLite ({len(TABLES)})')
ora = sqlite3.connect(':memory:')
for t, cs in tables.items(): ora.execute(f'CREATE TABLE {t} ({", ".join(cs)})')
data = (ORA / '02_du_lieu.sql').read_text(encoding='utf8')
to_sqlite = lambda s: re.sub(r"TO_DATE\('([^']*)','[^']*'\)", r"'\1'", s).replace('CHR(10)', 'char(10)')
bad_cols, n_rows = [], 0
for m in re.finditer(r'^  INTO (\w+) \(([^)]*)\)\n    VALUES \((.*)\)$', data, re.M):
    t, cs = m.group(1), [c.strip() for c in m.group(2).split(',')]
    miss = [c for c in cs if c not in tables.get(t, [])]
    if miss: bad_cols.append(f'{t}: {miss}'); continue
    ora.execute(f'INSERT INTO {t} ({", ".join(cs)}) VALUES ({to_sqlite(m.group(3))})'); n_rows += 1
check(not bad_cols, f'02_du_lieu.sql: {n_rows} dòng, mọi cột đều có trong bảng' + (': ' + '; '.join(bad_cols[:3]) if bad_cols else ''))
check(data.count('INSERT ALL') == data.count('SELECT 1 FROM DUAL;'), 'mọi khối INSERT ALL đều đóng đúng')
mismatch = [t for t in tables if ora.execute(f'SELECT COUNT(*) FROM {t}').fetchone()[0] != n(f'SELECT COUNT(*) FROM {t[3:].lower()}')]
check(not mismatch, 'số dòng từng bảng Oracle khớp bản SQLite' + (': ' + ', '.join(mismatch) if mismatch else ''))
cmp = lambda q1, q2: [tuple(r) for r in ora.execute(q1)] == [tuple(r) for r in db.execute(q2)]
check(cmp('SELECT VOCAB_ID, TERM_EN, MEANING_VI, IPA, EXAMPLE_EN, EXAMPLE_VI, EXAMPLE_IPA FROM BE_VOCABULARY ORDER BY 1', 'SELECT vocab_id, term_en, meaning_vi, ipa, example_en, example_vi, example_ipa FROM vocabulary ORDER BY 1'),
      'từ vựng (chữ có dấu, dấu nháy, phiên âm) giữ nguyên')
check(cmp('SELECT DIALOG_ID, LINE_NO, TEXT_EN, TEXT_VI, IPA FROM BE_DIALOG_LINES ORDER BY 1, 2', 'SELECT dialog_id, line_no, text_en, text_vi, ipa FROM dialog_lines ORDER BY 1, 2'), 'câu thoại giữ nguyên')
check(cmp('SELECT DIALOG_ID, DIALOG_KIND, LESSON_ID, TITLE_EN, TITLE_VI, SCENARIO_VI FROM BE_DIALOGS ORDER BY 1', 'SELECT dialog_id, dialog_kind, lesson_id, title_en, title_vi, scenario_vi FROM dialogs ORDER BY 1'), 'hội thoại giữ nguyên')
check(cmp('SELECT LESSON_ID, SCENARIO_VI, TIP_VI, SAMPLE_ANSWER_EN, SAMPLE_ANSWER_IPA FROM BE_LESSONS ORDER BY 1', 'SELECT lesson_id, scenario_vi, tip_vi, sample_answer_en, sample_answer_ipa FROM lessons ORDER BY 1'), 'bài học giữ nguyên')
check(cmp('SELECT USER_ID, USERNAME, DISPLAY_NAME, PASSWORD_HASH, IS_SYSTEM, STATUS FROM BE_USERS ORDER BY 1', 'SELECT user_id, username, display_name, password_hash, is_system, status FROM users ORDER BY 1'), 'tài khoản giữ nguyên')
vs = re.findall(r'CREATE OR REPLACE VIEW (\w+) AS\n(.*?);', (ORA / '03_view.sql').read_text(encoding='utf8'), re.S)
okv = []
for name, body in vs:
    try: ora.execute(f'CREATE VIEW {name} AS ' + body); okv.append(name)
    except Exception as e: check(False, f'view {name}: {e}')
check(len(okv) == len(vs) == len(views) == len(VIEWS), f'03_view.sql: {len(vs)} view tạo được, đủ như bản SQLite')
for name, _, _ in VIEWS:
    a = sorted(tuple(r) for r in ora.execute(f'SELECT * FROM BE_{name.upper()}_V'))
    b = sorted(tuple(r) for r in db.execute(f'SELECT * FROM v_{name}'))
    check(a == b, f'BE_{name.upper()}_V ra cùng kết quả với v_{name} ({len(a)} dòng)')
user = (ORA / '00_tao_user.sql').read_text(encoding='utf8')
check('dba_users' in user and 'ALTER USER BIZEN' in user, '00_tao_user.sql: chạy lại được (đã có user thì chỉ đặt lại mật khẩu)')
check(subprocess.run(['bash', '-n', str(ORA / 'chay_tu_dong.sh')]).returncode == 0, 'chay_tu_dong.sh đúng cú pháp bash')
print(('\nTẤT CẢ ĐẠT' if not fails else f'\n{len(fails)} LỖI'))
sys.exit(1 if fails else 0)
