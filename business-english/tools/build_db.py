"""Dựng cơ sở dữ liệu SQLite của Business English.

python3 tools/build_db.py <out.db> [--backup <file sao lưu.json>] [--public] [--no-password]

Nguồn:
  tools/db_schema.py              cấu trúc bảng (ghi ra db/schema.sql)
  src/content/*.js, src/ipa.js    nội dung học, phiên âm (qua tools/dump_content.js)
  file sao lưu tải từ web         tài khoản, phân quyền, tiến độ, kế hoạch, từ riêng, lịch sử đăng nhập
                                  (Quản lý › Sao lưu và khôi phục › Tải file sao lưu). Mặc định: data/sao-luu.json nếu có.
--public       bản đưa lên GitHub: không có dữ liệu cá nhân, chỉ có tài khoản admin (không hash mật khẩu)
--no-password  bỏ hash và salt mật khẩu
"""
import json, re, sqlite3, subprocess, sys, pathlib, datetime, tempfile
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from db_schema import sqlite_ddl

ROOT = pathlib.Path(__file__).resolve().parent.parent
args = sys.argv[1:]
if not args or args[0].startswith('-'): sys.exit(__doc__)
out = pathlib.Path(args[0])
public = '--public' in args
with_pw = not public and '--no-password' not in args
backup_file = args[args.index('--backup') + 1] if '--backup' in args else (None if public else (ROOT / 'data' / 'sao-luu.json'))
backup_file = pathlib.Path(backup_file) if backup_file and pathlib.Path(backup_file).exists() else None

VN = datetime.timezone(datetime.timedelta(hours=7))
ts = lambda ms: datetime.datetime.fromtimestamp(ms / 1000, VN).strftime('%Y-%m-%d %H:%M:%S') if isinstance(ms, (int, float)) and ms > 1e11 else None
ADMIN = 'admin'
SYSTEM_DAY = '2026-11-30 00:00:00'   # ngày có tài khoản admin mặc định (dùng khi file sao lưu chưa có admin)
tmpd = pathlib.Path(tempfile.gettempdir())

# ---- nội dung học
subprocess.run(['node', str(ROOT / 'tools' / 'dump_content.js'), str(tmpd / 'bizen_content.json')], check=True, stdout=subprocess.DEVNULL)
C = json.loads((tmpd / 'bizen_content.json').read_text(encoding='utf8'))
IPA = {r['token']: r['ipa'] for r in C['ipa'] if r['word_form'] == 'base'}

def ipa_of(text):
    """Phiên âm từ riêng của nhóm (gần đúng như web: từ không có trong từ điển thì để trống)."""
    if not text: return None
    toks = re.findall(r"[A-Za-z]+(?:['-][A-Za-z]+)*|[^A-Za-z]+", str(text).replace('’', "'"))
    words = [t for t in toks if re.match('[A-Za-z]', t)]
    def one(w):
        k = w.lower()
        if k in IPA: return IPA[k]
        if '-' in k and all(p in IPA for p in k.split('-')): return '-'.join(IPA[p] for p in k.split('-'))
        return None
    if not words or any(not one(w) for w in words): return None
    return re.sub(r'\s+', ' ', ''.join(one(t) if re.match('[A-Za-z]', t) else t for t in toks)).strip()

bk = json.loads(backup_file.read_text(encoding='utf8')) if backup_file else {}
if bk and bk.get('format') != 'business-english':
    sys.exit('File sao lưu không đúng định dạng của Business English: ' + str(backup_file))

if out.exists(): out.unlink()
out.parent.mkdir(parents=True, exist_ok=True)
db = sqlite3.connect(out)
db.executescript(sqlite_ddl())
cur = db.cursor()
ins = lambda table, row: cur.execute(f"INSERT INTO {table} ({', '.join(row)}) VALUES ({', '.join('?' * len(row))})", list(row.values()))

# ---- 1. nghề, phân quyền
for j in C['jobs']: ins('jobs', j)
ROLE_DESC = {'admin': 'Tài khoản quản trị mặc định: tạo tài khoản, phân quyền; không xoá, không khoá được',
             'manager': 'Quản lý, trưởng nhóm: theo dõi báo cáo, tạo tài khoản học viên (theo quyền admin cấp)',
             'learner': 'Học bài, luyện tập, lập kế hoạch, xem báo cáo của mình'}
for r in C['roles']: ins('roles', {'code': r['code'], 'name': r['name'], 'description': ROLE_DESC.get(r['code'])})
for p in C['perms']: ins('permissions', p)
rid = dict(cur.execute('SELECT code, role_id FROM roles'))
pid = dict(cur.execute('SELECT code, permission_id FROM permissions'))
kind = {p['code']: p['kind'] for p in C['perms']}
rp = C['def_rp']
saved = (bk.get('roles') or {}).get('rp') if not public else None
if isinstance(saved, dict): rp = {r: [p for p in (saved.get(r) or []) if kind.get(p) == 'grant'] for r in ('manager', 'learner')}
for r in ('admin', 'manager', 'learner'):
    for p in C['perms']:
        if r == 'admin' or p['kind'] == 'base' or (p['kind'] == 'grant' and p['code'] in rp.get(r, [])):
            cur.execute('INSERT INTO role_permissions VALUES (?, ?)', (rid[r], pid[p['code']]))

# ---- 2. tài khoản
accs = [] if public else [a for a in (bk.get('users') or []) if a and a.get('u')]
if not any(a['u'] == ADMIN for a in accs):
    accs.insert(0, {'u': ADMIN, 'name': 'Quản trị', 'role': 'admin', 'job': 'erp', 'sys': 1, 'created': None, 'logins': 0})
uid = {}
for a in sorted(accs, key=lambda a: (a['u'] != ADMIN, a.get('created') or 0)):
    sysacc = a['u'] == ADMIN
    ins('users', {'username': a['u'], 'display_name': a.get('name') or a['u'], 'job_code': a.get('job') if a.get('job') in {j['job_code'] for j in C['jobs']} else 'all',
                  'password_hash': a.get('hash') if with_pw else None, 'password_salt': a.get('salt') if with_pw else None,
                  'password_iter': int(a.get('it') or 120000), 'is_system': 1 if sysacc else 0, 'status': 'locked' if a.get('status') == 'locked' and not sysacc else 'active',
                  'created_at': ts(a.get('created')) or SYSTEM_DAY, 'last_login_at': ts(a.get('last')), 'login_count': int(a.get('logins') or 0)})
    uid[a['u']] = cur.lastrowid
    role = 'admin' if sysacc else ('manager' if a.get('role') == 'manager' else 'learner')
    cur.execute('INSERT INTO user_roles VALUES (?, ?, ?)', (uid[a['u']], rid[role], ts(a.get('created')) or SYSTEM_DAY))

# ---- 3. nội dung học
for u in C['units']: ins('units', u)
for l in C['lessons']: ins('lessons', l)
for p in C['phrases']: ins('phrases', p)
for v in C['vocab']: ins('vocabulary', dict(v, source='builtin'))
custom = [] if public else [w for w in (bk.get('words') or []) if w and w.get('id') and w.get('en')]
for i, w in enumerate(sorted(custom, key=lambda w: w.get('at') or 0)):
    own = (w.get('ipa') or '').strip().strip('/') or None
    ins('vocabulary', {'vocab_id': 'c:' + str(w['id']), 'lesson_id': None, 'sort_order': i + 1, 'term_en': w['en'], 'meaning_vi': w.get('vi') or '',
                       'job_code': w.get('job') if w.get('job') in {j['job_code'] for j in C['jobs']} else 'all', 'ipa': own or ipa_of(w['en']),
                       'example_en': w.get('ex') or None, 'example_vi': w.get('exv') or None, 'example_ipa': ipa_of(w.get('ex')),
                       'source': 'custom', 'created_by': uid.get(w.get('by')), 'created_at': ts(w.get('at'))})
for g in C['dialogs']: ins('dialogs', g)
for x in C['dialog_lessons']: ins('dialog_lessons', x)
for s in C['speakers']: ins('dialog_speakers', s)
for l in C['lines']: ins('dialog_lines', l)
for s in C['sounds']: ins('pronunciation_sounds', s)
for e in C['examples']: ins('sound_examples', e)
cur.executemany('INSERT INTO ipa_dictionary VALUES (?, ?, ?)', [(r['token'], r['word_form'], r['ipa']) for r in C['ipa']])

# ---- 4. kế hoạch, tiến độ
lessons = {r[0] for r in cur.execute('SELECT lesson_id FROM lessons')}
dialogs = {r[0] for r in cur.execute('SELECT dialog_id FROM dialogs')}
dlg_les = dict(cur.execute('SELECT dialog_id, lesson_id FROM dialogs'))
vocab = {r[0] for r in cur.execute('SELECT vocab_id FROM vocabulary')}
items = {r[0] for r in cur.execute('SELECT item_key FROM phrases UNION SELECT item_key FROM dialog_lines')} | vocab | {'t:' + l for l in lessons}
KIND = {'p': 'phrase', 'v': 'vocab', 'c': 'vocab', 'l': 'line', 't': 'task', 'sh': 'task'}
skipped = 0
def item(k):
    """Khoá trên web -> (loại, bài, hội thoại) hoặc None nếu mục không còn. Câu của hội thoại chủ đề không thuộc bài nào."""
    pre = k.split(':', 1)[0]
    if pre == 'sh': return ('task', k[3:], None) if k[3:] in lessons else None
    if k not in items: return None
    if pre == 'l': g = k.split(':')[1]; return 'line', dlg_les.get(g), g
    les = k.split(':')[1] if pre in ('p', 'v', 't') else None
    return KIND[pre], les, None

prog = {} if public else (bk.get('progress') or {})
plans = {u: d['plan'] for u, d in prog.items() if u in uid and isinstance(d, dict) and isinstance(d.get('plan'), dict)}
(tmpd / 'bizen_plans.json').write_text(json.dumps(plans), encoding='utf8')
subprocess.run(['node', str(ROOT / 'tools' / 'lich.js'), str(tmpd / 'bizen_plans.json'), str(tmpd / 'bizen_sch.json')], check=True)
SCH = json.loads((tmpd / 'bizen_sch.json').read_text(encoding='utf8'))
MODE = {'w': 'vocab', 's': 'sentence', 'c': 'dictation', 't': 'model'}
for u, d in prog.items():
    if u not in uid or not isinstance(d, dict): continue
    i = uid[u]
    ins('user_settings', {'user_id': i, 'show_ipa': 1 if d.get('ipa', 1) else 0, 'show_vi': 1 if d.get('vi', 1) else 0, 'slow_speech': 1 if d.get('slow') else 0})
    p = d.get('plan')
    if isinstance(p, dict) and re.fullmatch(r'\d{4}-\d\d-\d\d', str(p.get('start') or '')):
        rv = int(p['review']) if str(p.get('review', '')).lstrip('-').isdigit() and int(p['review']) >= 0 else None
        ins('study_plans', {'user_id': i, 'start_date': p['start'], 'lessons_per_day': int(p.get('per') or 1), 'review_weekday': rv,
                            'reminder_time': p.get('time') if re.fullmatch(r'\d\d:\d\d', str(p.get('time') or '')) else '20:00',
                            'minutes_per_day': int(p.get('min') or 30), 'notify_enabled': 1 if d.get('notify') else 0, 'created_at': ts(p.get('made'))})
        for w in sorted({int(x) for x in p.get('days') or [] if 0 <= int(x) <= 6}): cur.execute('INSERT INTO study_plan_days VALUES (?, ?)', (i, w))
        for e in SCH.get(u, []):
            for k, les in enumerate(e['ids']):
                if les in lessons: ins('plan_sessions', {'user_id': i, 'session_date': e['date'], 'session_kind': e['kind'], 'seq': k + 1, 'lesson_id': les})
    for day, t in sorted((d.get('rv') or {}).items()):
        if re.fullmatch(r'\d{4}-\d\d-\d\d', day): ins('review_sessions', {'user_id': i, 'review_date': day, 'done_at': ts(t)})
    for les, s in (d.get('les') or {}).items():
        if les not in lessons or not isinstance(s, dict): skipped += 1; continue
        ins('lesson_progress', {'user_id': i, 'lesson_id': les, 'phrases_done_at': ts(s.get('p')), 'vocab_done_at': ts(s.get('w')), 'dialog_done_at': ts(s.get('d')),
                                'speaking_done_at': ts(s.get('s')), 'completed_at': ts(s.get('done'))})
    for k, t in (d.get('known') or {}).items():
        if k in vocab: ins('known_vocabulary', {'user_id': i, 'vocab_id': k, 'known_at': ts(t)})
        else: skipped += 1
    for k, s in (d.get('lw') or {}).items():
        it = item(k)
        if not it: skipped += 1; continue
        ins('listening_progress', {'user_id': i, 'item_key': k, 'item_kind': it[0], 'lesson_id': it[1], 'dialog_id': it[2], 'attempts': int(s.get('n') or 0), 'correct_count': int(s.get('c') or 0), 'last_attempt_at': ts(s.get('t'))})
    for k, s in (d.get('sp') or {}).items():
        it = item(k)
        if not it: skipped += 1; continue
        ins('speaking_progress', {'user_id': i, 'item_key': k, 'item_kind': it[0], 'lesson_id': it[1], 'dialog_id': it[2], 'attempts': int(s.get('n') or 0),
                                  'best_stars': max(0, min(3, int(s.get('b') or 0))), 'last_stars': None if s.get('l') is None else max(0, min(3, int(s['l']))), 'last_attempt_at': ts(s.get('t'))})
    for g, s in (d.get('dl') or {}).items():
        if g in dialogs and isinstance(s, dict): ins('dialog_progress', {'user_id': i, 'dialog_id': g, 'play_count': int(s.get('p') or 0), 'roleplay_count': int(s.get('r') or 0), 'last_at': ts(s.get('t'))})
        else: skipped += 1
    for day, s in sorted((d.get('log') or {}).items()):
        if re.fullmatch(r'\d{4}-\d\d-\d\d', day):
            ins('daily_activity', {'user_id': i, 'activity_date': day, 'actions': int(s.get('a') or 0), 'study_seconds': int(round(s.get('sec') or 0))})
    for h in sorted(d.get('hist') or [], key=lambda h: h.get('t') or 0):
        if not ts(h.get('t')) or h.get('k') not in ('nghe', 'noi'): continue
        n, sc = int(h.get('n') or 0), int(h.get('sc') or 0)
        ins('practice_sessions', {'user_id': i, 'kind': 'listening' if h['k'] == 'nghe' else 'speaking', 'practice_mode': MODE.get(h.get('m'), 'sentence'),
                                  'source': h.get('s') or None, 'correct_count': sc, 'question_count': n, 'score_pct': round(100 * sc / n) if n else None, 'finished_at': ts(h['t'])})
EVN = {'in': 'login', 'out': 'logout', 'fail': 'fail', 'locked': 'locked'}
for e in sorted([] if public else (bk.get('logins') or []), key=lambda e: e.get('at') or 0):
    if e.get('ev') in EVN and ts(e.get('at')):
        ins('login_events', {'user_id': uid.get(e.get('u')), 'username': e.get('u') or '?', 'event_type': EVN[e['ev']], 'event_at': ts(e['at']), 'source_id': e.get('id')})

db.commit()
bad = list(db.execute('PRAGMA foreign_key_check'))
if bad: sys.exit('Lỗi khoá ngoại: ' + repr(bad[:5]))
db.execute('VACUUM'); db.close()
(ROOT / 'db' / 'schema.sql').write_text(sqlite_ddl(), encoding='utf8')
db = sqlite3.connect(out)
tables = [r[0] for r in db.execute("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid")]
print('  ' + str(out) + (' (bản GitHub: không dữ liệu cá nhân)' if public else ' (từ ' + backup_file.name + ')' if backup_file else ' (chưa có file sao lưu)') +
      ('' if with_pw else ', không hash mật khẩu') + (', bỏ qua ' + str(skipped) + ' mục tiến độ không còn trong bài' if skipped else ''))
print('  ' + ', '.join(f'{t} {db.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]}' for t in tables))
