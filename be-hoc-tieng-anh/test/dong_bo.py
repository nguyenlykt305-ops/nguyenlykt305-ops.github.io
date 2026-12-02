"""Đồng bộ nhiều máy qua Firebase (bản GitHub Pages có cấu hình): tài khoản tạo ở máy nào cũng đăng nhập được ở mọi máy.
Dùng Firebase giả (cùng một kho dữ liệu cho mọi "máy", có luật bảo mật giống deploy/firestore.rules), không cần mạng.

python3 test/dong_bo.py
"""
import json, re, subprocess
from playwright.async_api import async_playwright
from chung import *

CFG = ROOT / 'dist' / 'test-firebase-config.json'
OUT = ROOT / 'dist' / 'pages-fb' / 'index.html'
CFG.parent.mkdir(parents=True, exist_ok=True)
CFG.write_text('const firebaseConfig = {\n  apiKey: "AIzaTEST", authDomain: "be-hoc-test.firebaseapp.com", projectId: "be-hoc-test",\n  storageBucket: "be-hoc-test.appspot.com", messagingSenderId: "1", appId: "1:1:web:1"\n};', encoding='utf8')
subprocess.run(['node', str(ROOT / 'tools' / 'build.js'), 'pages', '--config', str(CFG), '--out', str(OUT)], check=True, stdout=subprocess.DEVNULL)

STORE = {}
COLS = {'behoc_users', 'behoc_progress', 'behoc_words', 'behoc_logins'}
def rules(op, path, authed):
    """Giống deploy/firestore.rules."""
    p = path.split('/')
    if not authed: return False
    if len(p) in (3, 4) and p[0] == 'fam': return len(p[1]) >= 24 and p[2] in COLS and (op == 'list') == (len(p) == 3)
    if len(p) == 2 and p[0] == 'cap': return len(p[1]) >= 40 and op in ('get', 'set', 'delete')
    return False

def fdb(source, op, path, data, authed):
    if not rules(op, path, authed): return {'err': 'permission-denied'}
    if op == 'get': return {'v': STORE.get(path)}
    if op == 'set': STORE[path] = data; return {}
    if op == 'delete': STORE.pop(path, None); return {}
    if op == 'list':
        pre = path + '/'
        return {'docs': [{'id': k[len(pre):], 'data': v} for k, v in STORE.items() if k.startswith(pre) and '/' not in k[len(pre):]]}

MOCK = r"""
window.__FBSDK_MOCK = (() => {
  const U = () => { try { return JSON.parse(localStorage.getItem('__fbu') || 'null'); } catch(e){ return null; } };
  const call = async (op, path, data) => {
    if(window.__fbOffline) throw Object.assign(new Error('offline'), {code:'unavailable'});
    const r = await window.__fdb(op, path, data == null ? null : JSON.parse(JSON.stringify(data)), !!U());
    if(r && r.err) throw Object.assign(new Error(r.err), {code:r.err});
    return r;
  };
  const snap = (id, v) => ({id, exists: () => v != null, data: () => v == null ? undefined : JSON.parse(JSON.stringify(v))});
  return {
    app: {initializeApp: (cfg, name) => ({cfg, name})},
    auth: {getAuth: () => ({}), onAuthStateChanged: (a, f) => { setTimeout(() => f(U()), 10); return () => {}; },
           signInAnonymously: async () => { const u = {uid:'anon-' + Math.random().toString(36).slice(2), isAnonymous:true}; localStorage.setItem('__fbu', JSON.stringify(u)); window.__anon = (window.__anon || 0) + 1; return {user:u}; }},
    fs: {initializeFirestore: () => ({}), getFirestore: () => ({}), persistentLocalCache: () => ({}), persistentMultipleTabManager: () => ({}),
         doc: (db, ...p) => ({path:p.join('/'), id:p[p.length - 1]}), collection: (db, ...p) => ({path:p.join('/')}),
         getDoc: async r => snap(r.id, (await call('get', r.path)).v),
         getDocs: async r => ({docs:(await call('list', r.path)).docs.map(d => snap(d.id, d.data))}),
         setDoc: async (r, d) => { await call('set', r.path, d); }, deleteDoc: async r => { await call('delete', r.path); }}
  };
})();
"""

async def device(b, w=1280, h=900, **kw):
    ctx, pg = await page(b, w, h, init=MOCK, **kw)
    await ctx.expose_binding('__fdb', fdb)
    await pg.goto(URL); await ready(pg)
    return ctx, pg

async def err(pg): return await pg.inner_text('form[data-form=login] .err')
async def who(pg): return (await pg.text_content('#kid .knm') or '').strip() if await pg.locator('#kid .knm').count() and not await pg.locator('#kid').is_hidden() else ''
async def out(pg): await pg.click('#out'); await pg.wait_for_timeout(500)
async def create(pg, u, pw, parent=False):
    await go(pg, '#quan-ly', 1000)
    await pg.fill('#an-u', u); await pg.fill('#an-p', pw)
    if parent: await pg.select_option('#an-r', 'parent')
    await pg.click('form[data-form=acc-new] [type=submit]'); await pg.wait_for_timeout(1500)
fam_users = lambda: sorted(k.split('/')[3] for k in STORE if re.fullmatch(r'fam/[^/]+/behoc_users/[^/]+', k))
caps = lambda: [k for k in STORE if k.startswith('cap/')]

async def main():
    global URL
    URL = serve() + 'dist/pages-fb/index.html'
    async with async_playwright() as p:
        b = await launch(p)
        print('[máy tính A: có sẵn tài khoản, bật đồng bộ]')
        ca, A = await device(b)
        check(await A.locator('form[data-form=login]').count() == 1, 'bản có cấu hình Firebase mở được, chưa bật đồng bộ thì vẫn như cũ')
        await login(A)
        await create(A, 'Minh Đức', 'md1'); await create(A, 'Mẹ Ly', 'me1', parent=True)
        await go(A, '#quan-ly', 1200)
        check(await A.locator('[data-act=fb-on]').count() == 1, 'Quản lý có nút Bật đồng bộ')
        await A.click('[data-act=fb-on]'); await A.fill('#m-in', ADMIN_PW); await A.click('.modal [data-m="1"]')
        await A.wait_for_selector('#dong-bo .dot.ok', timeout=10000)
        check(fam_users() == ['admin', 'minh đức', 'mẹ ly'] and len(caps()) == 1, 'bật đồng bộ: 3 tài khoản lên dữ liệu chung, admin có hộp chìa khoá')
        check('Minh Đức' in await A.inner_text('#dong-bo') and 'Mẹ Ly' in await A.inner_text('#dong-bo'), 'báo tài khoản nào chưa đăng nhập được ngay ở máy mới')
        fam = next(k for k in STORE if k.startswith('fam/')).split('/')[1]
        check(len(fam) >= 32 and fam not in (await A.content()), 'mã gia đình dài, ngẫu nhiên, không hiện trong trang')

        print('[điện thoại B mới]')
        cb, B = await device(b, 390, 844, is_mobile=True, has_touch=True)
        check('tự lấy tài khoản' in await B.inner_text('#main'), 'màn đăng nhập: dặn đăng nhập bằng tài khoản đã dùng ở máy khác')
        await login(B, 'minh đức', 'md1')
        check('đăng nhập ở máy này bằng tài khoản bố mẹ' in await err(B), 'tài khoản bé chưa có hộp chìa khoá: hướng dẫn đăng nhập tài khoản bố mẹ trước')
        await login(B, 'admin', ADMIN_PW)
        check((await who(B)).endswith("admin"), "máy mới: admin đăng nhập được ngay, máy tự nối vào dữ liệu chung")
        await out(B)
        await login(B, 'Minh Đức', 'md1')
        check((await who(B)).endswith('Minh Đức'), 'sau đó bé Minh Đức (tạo ở máy A) đăng nhập được ở máy B')
        await B.wait_for_timeout(1200)
        check(len(caps()) == 2, '  đăng nhập xong: Minh Đức có hộp chìa khoá')

        print('[iPad C mới: bé đăng nhập thẳng]')
        cc, C = await device(b, 820, 1180, is_mobile=True, has_touch=True, user_agent=IPAD_SAFARI)
        await login(C, 'minh đức', 'md1')
        check((await who(C)).endswith('Minh Đức'), 'máy mới thứ hai: bé đăng nhập thẳng, không cần bố mẹ')
        await go(C, '#luyen-nghe', 500)
        for i in range(10): await C.click('.opt >> nth=0'); await C.click('[data-act=lq-next]')
        await C.wait_for_timeout(1800)
        stars = int(await C.inner_text('#stars b'))
        await out(B); await login(B, 'minh đức', 'md1')
        check(int(await B.inner_text('#stars b')) == stars and stars > 0, f'tiến độ học ở iPad C hiện ở điện thoại B ({stars} sao)')
        await out(B)

        print('[tạo, đổi mật khẩu, xoá ở một máy: áp dụng mọi máy]')
        await login(B, 'mẹ ly', 'me1')
        await create(B, 'Na', 'na1')
        cd, Dd = await device(b, 1180, 820)
        await login(Dd, 'na', 'na1')
        check((await who(Dd)).endswith('Na'), 'tài khoản Na tạo ở B: máy mới D đăng nhập được ngay')
        await out(Dd)
        await go(C, '#ho-so', 500); await C.click('summary:has-text("Đổi mật khẩu")')
        await C.fill('#pc-o', 'md1'); await C.fill('#pc-n', 'md2'); await C.click('form[data-form=pw-change] [type=submit]'); await C.wait_for_timeout(2000)
        await out(A); await login(A, 'minh đức', 'md1')
        check((await err(A)) == 'Mật khẩu chưa đúng.', 'đổi mật khẩu ở C: máy A không nhận mật khẩu cũ')
        await login(A, 'minh đức', 'md2')
        check((await who(A)).endswith('Minh Đức'), '  máy A nhận mật khẩu mới')
        ce, E = await device(b)
        await login(E, 'minh đức', 'md1')
        check('chưa có tài khoản' in await err(E), '  máy mới E: mật khẩu cũ không mở được hộp chìa khoá nữa')
        await login(E, 'minh đức', 'md2')
        check((await who(E)).endswith('Minh Đức'), '  máy mới E: mật khẩu mới đăng nhập được')
        await out(A); await login(A, 'admin', ADMIN_PW); await go(A, '#quan-ly', 1500)
        await A.click('[data-act=adm-del][data-u=na]'); await A.click('.modal [data-m="1"]'); await A.wait_for_timeout(1500)
        await login(Dd, 'na', 'na1')
        check('Chưa có tài khoản “na”' in await err(Dd), 'xoá Na ở A: máy D không đăng nhập Na được nữa')
        check(not any('/behoc_users/na' in k for k in STORE), '  tài khoản Na đã xoá khỏi dữ liệu chung')

        print('[máy đã có tài khoản riêng, rồi nối vào]')
        cf, F = await device(b, 1280, 900)
        await login(F)
        await create(F, 'Bé Bông', 'bong1')
        await out(F)
        await login(F, 'mẹ ly', 'me1')
        await F.wait_for_timeout(800)
        check('bé bông' in fam_users(), 'tài khoản chỉ có trên máy F được gộp lên dữ liệu chung khi máy nối vào')

        print('[mất mạng]')
        await out(C)
        await C.evaluate('window.__fbOffline = true'); await C.reload(); await ready(C)
        await C.evaluate('window.__fbOffline = true')
        await login(C, 'minh đức', 'md2')
        check((await who(C)).endswith('Minh Đức'), 'mất mạng: vẫn đăng nhập được bằng bản sao trên máy')
        check(not await C.locator('#notice').is_hidden(), '  có báo đang dùng dữ liệu trên máy')
        for name, pg in [('A', A), ('B', B), ('C', C), ('D', Dd), ('E', E), ('F', F)]:
            check(not pg.errs, f'máy {name}: không có lỗi JavaScript' + (': ' + pg.errs[0] if pg.errs else ''))
        rules_txt = (ROOT / 'deploy' / 'firestore.rules').read_text(encoding='utf8')
        check("match /fam/{fam}/{col}/{id}" in rules_txt and 'allow get, write' in rules_txt and 'list' not in rules_txt.split('match /cap/')[1], 'deploy/firestore.rules: không cho liệt kê hộp chìa khoá')
        await b.close()

run(main)
