"""Dựng cơ sở dữ liệu SQLite của Bé học tiếng Anh.

python3 tools/build_db.py <out.db> [--backup <file sao lưu.json>] [--public] [--no-password]

Nguồn:
  db/schema.sql                   cấu trúc bảng
  src/data.js, src/ipa.js         chủ đề, từ, hội thoại, phiên âm (qua tools/dump_content.js)
  file sao lưu tải từ web         tài khoản, tiến độ, từ riêng, lịch sử đăng nhập
                                  (Quản lý › Sao lưu và khôi phục › Tải file sao lưu). Mặc định: data/sao-luu.json nếu có.
--public       bản đưa lên GitHub: không có dữ liệu cá nhân của các bé, chỉ có tài khoản admin (không hash mật khẩu)
--no-password  bỏ hash và salt mật khẩu
"""
import json, re, sqlite3, subprocess, sys, pathlib, datetime, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
args = sys.argv[1:]
if not args or args[0].startswith('-'):
    sys.exit(__doc__)
out = pathlib.Path(args[0])
public = '--public' in args
with_pw = not public and '--no-password' not in args
backup_file = args[args.index('--backup') + 1] if '--backup' in args else (None if public else (ROOT / 'data' / 'sao-luu.json'))
backup_file = pathlib.Path(backup_file) if backup_file and pathlib.Path(backup_file).exists() else None

VN = datetime.timezone(datetime.timedelta(hours=7))
ts = lambda ms: datetime.datetime.fromtimestamp(ms / 1000, VN).strftime('%Y-%m-%d %H:%M:%S') if isinstance(ms, (int, float)) and ms > 1e11 else None
now = datetime.datetime.now(VN).strftime('%Y-%m-%d %H:%M:%S')
ADMIN = 'admin'
SYSTEM_DAY = '2026-11-28 00:00:00'   # ngày có tài khoản admin mặc định (dùng khi file sao lưu chưa có admin)

# ---- nội dung học
tmp = pathlib.Path(tempfile.gettempdir()) / 'behoc_content.json'
subprocess.run(['node', str(ROOT / 'tools' / 'dump_content.js'), str(tmp)], check=True, stdout=subprocess.DEVNULL)
C = json.loads(tmp.read_text(encoding='utf8'))
IPA = {r['token']: r['ipa'] for r in C['ipa']}

def ipa_word(w):
    k = w.lower()
    if k in IPA: return IPA[k]
    if '-' in k:
        p = [IPA.get(x) for x in k.split('-')]
        if all(p): return '-'.join(p)
    return None

def ipa_of(text):
    """Giống ipaOf trên web, nhưng không thêm dấu / ở hai đầu."""
    if not text: return None
    ts_ = re.findall(r"[A-Za-z]+(?:['-][A-Za-z]+)*|[^A-Za-z]+", str(text).replace('’', "'"))
    words = [t for t in ts_ if re.match('[A-Za-z]', t)]
    if not words or any(not ipa_word(t) for t in words): return None
    return re.sub(r'\s+', ' ', ''.join(ipa_word(t) if re.match('[A-Za-z]', t) else t for t in ts_)).strip()

bk = json.loads(backup_file.read_text(encoding='utf8')) if backup_file else {}
if bk and bk.get('format') != 'be-hoc-tieng-anh':
    sys.exit('File sao lưu không đúng định dạng của Bé học tiếng Anh: ' + str(backup_file))

if out.exists(): out.unlink()
out.parent.mkdir(parents=True, exist_ok=True)
db = sqlite3.connect(out)
db.executescript((ROOT / 'db' / 'schema.sql').read_text(encoding='utf8'))
cur = db.cursor()
ins = lambda table, row: cur.execute(f"INSERT INTO {table} ({', '.join(row)}) VALUES ({', '.join('?' * len(row))})", list(row.values()))

# ---- 1. phân quyền
ROLES = [('admin', 'Quản trị', 'Tài khoản hệ thống mặc định: quản lý và tạo tài khoản, không xoá được'),
         ('parent', 'Quản lý', 'Bố mẹ, cô giáo: tạo tài khoản cho bé, xem báo cáo, thêm từ, sao lưu'),
         ('kid', 'Bé', 'Học bài, luyện nghe, luyện nói, xem báo cáo của mình')]
PERMS = [('learn.view', 'Học bài', 'Xem từ theo chữ cái, chủ đề, hội thoại'),
         ('practice.do', 'Luyện tập', 'Luyện nghe, luyện nói, đóng vai hội thoại'),
         ('report.own', 'Xem báo cáo của mình', None),
         ('report.all', 'Xem báo cáo của mọi bé', 'Mục Báo cáo và bảng tài khoản trong Quản lý'),
         ('account.create', 'Tạo tài khoản', 'Tạo tài khoản bé hoặc quản lý'),
         ('account.reset_password', 'Đặt lại mật khẩu', 'Đặt lại mật khẩu tài khoản khác (trừ admin)'),
         ('account.delete', 'Xoá tài khoản', 'Xoá tài khoản khác (trừ admin)'),
         ('word.manage', 'Thêm, sửa từ riêng', 'Chủ đề "Từ của nhà mình"'),
         ('data.backup', 'Sao lưu và khôi phục', 'Tải file sao lưu, khôi phục từ file'),
         ('system.admin', 'Quản trị hệ thống', 'Tài khoản hệ thống: không xoá được, chỉ chính admin đổi được mật khẩu admin')]
GRANTS = {'admin': [p[0] for p in PERMS],
          'parent': [p[0] for p in PERMS if p[0] != 'system.admin'],
          'kid': ['learn.view', 'practice.do', 'report.own']}
for c, n, d in ROLES: ins('roles', {'code': c, 'name': n, 'description': d})
for c, n, d in PERMS: ins('permissions', {'code': c, 'name': n, 'description': d})
rid = dict(cur.execute('SELECT code, role_id FROM roles'))
pid = dict(cur.execute('SELECT code, permission_id FROM permissions'))
for r, ps in GRANTS.items():
    for p in ps: cur.execute('INSERT INTO role_permissions VALUES (?, ?)', (rid[r], pid[p]))

# ---- 2. tài khoản
accs = [] if public else [a for a in (bk.get('users') or []) if a and a.get('u')]
if not any(a['u'] == ADMIN for a in accs):
    accs.insert(0, {'u': ADMIN, 'name': ADMIN, 'av': '🛡️', 'role': 'parent', 'sys': 1, 'created': None, 'logins': 0})
uid = {}
for a in sorted(accs, key=lambda a: (a['u'] != ADMIN, a.get('created') or 0)):
    sysacc = a['u'] == ADMIN
    ins('users', {'username': a['u'], 'display_name': a.get('name') or a['u'], 'avatar': a.get('av'),
                  'password_hash': a.get('hash') if with_pw else None, 'password_salt': a.get('salt') if with_pw else None,
                  'password_iter': int(a.get('it') or 120000), 'is_system': 1 if sysacc else 0, 'status': 'active',
                  'created_at': ts(a.get('created')) or SYSTEM_DAY, 'last_login_at': ts(a.get('last')), 'login_count': int(a.get('logins') or 0)})
    uid[a['u']] = cur.lastrowid
    role = 'admin' if sysacc else ('parent' if a.get('role') == 'parent' else 'kid')
    cur.execute('INSERT INTO user_roles VALUES (?, ?, ?)', (uid[a['u']], rid[role], ts(a.get('created')) or SYSTEM_DAY))

# ---- 3. nội dung học
for t in C['topics']: ins('topics', t)
custom = [] if public else [w for w in (bk.get('words') or []) if w and w.get('id') and w.get('en')]
ins('topics', {'topic_id': 'nha-minh', 'name_en': 'Our words', 'name_vi': 'Từ của nhà mình', 'emoji': '🏡', 'image_query': None,
               'sort_order': len(C['topics']) + 1, 'is_hidden': 0, 'is_custom': 1})
for w in C['words']: ins('words', dict(w, source='builtin'))
by_name = {}
for a in accs: by_name.setdefault((a.get('name') or '').lower(), a['u'])
for i, w in enumerate(sorted(custom, key=lambda w: w.get('at') or 0)):
    pic = w.get('pic') or '⭐'
    own = (w.get('ipa') or '').strip().strip('/') or None
    ins('words', {'word_id': 'c-' + str(w['id']), 'topic_id': 'nha-minh', 'sort_order': i + 1, 'word_en': w['en'], 'meaning_vi': w.get('vi') or '',
                  'picture': pic, 'picture_kind': 'color' if pic[0] == '#' else 'number' if pic.isdigit() else 'emoji', 'first_letter': w['en'][0].upper(),
                  'ipa': own or ipa_of(w['en']), 'example_en': w.get('ex') or None, 'example_vi': w.get('exv') or None, 'example_ipa': ipa_of(w.get('ex')),
                  'source': 'custom', 'created_by': uid.get(w.get('by')) or uid.get(by_name.get(str(w.get('by') or '').lower())), 'created_at': ts(w.get('at'))})
for l in C['letters']: ins('letters', l)
cur.executemany('INSERT INTO ipa_dictionary VALUES (?, ?)', [(r['token'], r['ipa']) for r in C['ipa']])
for d in C['dialogs']: ins('dialogs', d)
for s in C['speakers']: ins('dialog_speakers', {'dialog_id': s['dialog_id'], 'speaker_role': s['role'], 'name_en': s['name_en'], 'name_vi': s['name_vi'], 'emoji': s['emoji']})
for l in C['lines']: ins('dialog_lines', {'dialog_id': l['dialog_id'], 'line_no': l['line_no'], 'speaker_role': l['role'], 'text_en': l['text_en'], 'text_vi': l['text_vi'], 'ipa': l['ipa']})

# ---- 4. tiến độ
words = {r[0] for r in cur.execute('SELECT word_id FROM words')}
lines = {(r[0], r[1]) for r in cur.execute('SELECT dialog_id, line_no FROM dialog_lines')}
dialogs = {r[0] for r in cur.execute('SELECT dialog_id FROM dialogs')}
skipped = 0

def item(key, speak):
    """Khoá trên web -> (loại, word_id, dialog_id, line_no) hoặc None nếu từ/câu không còn."""
    if key.startswith('l:'):
        p = key.split(':')
        if len(p) == 3 and p[2].isdigit() and (p[1], int(p[2]) + 1) in lines: return 'line', None, p[1], int(p[2]) + 1
        return None
    w = key[2:] if speak and key.startswith('w:') else key
    return ('word', w, None, None) if w in words else None

prog = {} if public else (bk.get('progress') or {})
for u, d in prog.items():
    if u not in uid or not isinstance(d, dict): continue
    i = uid[u]
    ins('user_settings', {'user_id': i, 'show_ipa': 1 if d.get('ipa', 1) else 0, 'show_vi': 1 if d.get('vi', 1) else 0,
                          'slow_speech': 1 if d.get('slow') else 0, 'total_stars': int(d.get('stars') or 0)})
    for w, t in (d.get('learned') or {}).items():
        if w in words: ins('learned_words', {'user_id': i, 'word_id': w, 'learned_at': ts(t)})
        else: skipped += 1
    for k, s in (d.get('lw') or {}).items():
        it = item(k, False)
        if not it: skipped += 1; continue
        ins('listening_progress', {'user_id': i, 'item_kind': it[0], 'item_key': k, 'word_id': it[1], 'dialog_id': it[2], 'line_no': it[3],
                                   'attempts': int(s.get('n') or 0), 'correct_count': int(s.get('c') or 0), 'last_attempt_at': ts(s.get('t'))})
    for k, s in (d.get('sp') or {}).items():
        it = item(k, True)
        if not it: skipped += 1; continue
        ins('speaking_progress', {'user_id': i, 'item_kind': it[0], 'item_key': k, 'word_id': it[1], 'dialog_id': it[2], 'line_no': it[3],
                                  'attempts': int(s.get('n') or 0), 'best_stars': max(0, min(3, int(s.get('b') or 0))),
                                  'last_stars': None if s.get('l') is None else max(0, min(3, int(s['l']))), 'last_attempt_at': ts(s.get('t'))})
    for dl, s in (d.get('dl') or {}).items():
        if dl in dialogs: ins('dialog_progress', {'user_id': i, 'dialog_id': dl, 'roleplay_count': int(s.get('r') or 0), 'last_at': ts(s.get('t'))})
        else: skipped += 1
    for day, s in sorted((d.get('log') or {}).items()):
        if re.fullmatch(r'\d{4}-\d{2}-\d{2}', day):
            ins('daily_activity', {'user_id': i, 'activity_date': day, 'actions': int(s.get('a') or 0), 'stars': int(s.get('s') or 0)})
    for h in sorted(d.get('hist') or [], key=lambda h: h.get('t') or 0):
        if not ts(h.get('t')) or h.get('k') not in ('nghe', 'noi'): continue
        n, sc = int(h.get('n') or 0), int(h.get('sc') or 0)
        ins('practice_sessions', {'user_id': i, 'kind': 'listening' if h['k'] == 'nghe' else 'speaking', 'practice_mode': 'word' if h.get('m') == 'w' else 'sentence',
                                  'source': h.get('s'), 'correct_count': sc, 'question_count': n, 'score_pct': round(100 * sc / n) if n else None, 'finished_at': ts(h['t'])})
EVN = {'in': 'login', 'out': 'logout', 'fail': 'fail'}
for e in sorted([] if public else (bk.get('logins') or []), key=lambda e: e.get('at') or 0):
    if e.get('ev') in EVN and ts(e.get('at')):
        ins('login_events', {'user_id': uid.get(e.get('u')), 'username': e.get('u') or '?', 'event': EVN[e['ev']], 'event_at': ts(e['at']), 'source_id': e.get('id')})

db.commit()
bad = list(db.execute('PRAGMA foreign_key_check'))
if bad: sys.exit('Lỗi khoá ngoại: ' + repr(bad[:5]))
db.execute('VACUUM')
db.close()
db = sqlite3.connect(out)
tables = [r[0] for r in db.execute("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid")]
print('  ' + str(out) + (' (bản GitHub: không dữ liệu cá nhân)' if public else ' (từ ' + backup_file.name + ')' if backup_file else ' (chưa có file sao lưu)') +
      ('' if with_pw else ', không hash mật khẩu') + (', bỏ qua ' + str(skipped) + ' mục tiến độ của từ đã xoá' if skipped else ''))
print('  ' + ', '.join(f'{t} {db.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]}' for t in tables))
