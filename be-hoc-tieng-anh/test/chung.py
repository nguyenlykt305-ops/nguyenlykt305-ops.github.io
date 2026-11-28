"""Phần dùng chung cho các test giao diện (Playwright + Chrome).

Đường dẫn Chrome: biến môi trường CHROME (mặc định /usr/bin/google-chrome; trên Mac:
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome").
"""
import asyncio, functools, http.server, os, pathlib, socketserver, sys, threading
sys.stdout.reconfigure(line_buffering=True)

ROOT = pathlib.Path(__file__).resolve().parent.parent
CLAUDE = (ROOT / 'dist' / 'index.html').as_uri()          # bản artifact trên Claude (mở thẳng file)
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
ADMIN_U, ADMIN_PW = 'admin', '133456'
IPAD_SAFARI = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Safari/605.1.15'   # iPad mới báo là Mac

FAILS = []
def check(ok, msg):
    print(('  ok   ' if ok else '  LỖI  ') + msg)
    if not ok: FAILS.append(msg)
    return ok

def done():
    print('TẤT CẢ ĐẠT' if not FAILS else f'{len(FAILS)} LỖI')
    sys.exit(1 if FAILS else 0)

def serve():
    """Phục vụ thư mục gốc qua http://127.0.0.1:<cổng>/ (bản GitHub Pages cần http để có manifest, micro)."""
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Quiet, directory=str(ROOT))
    srv = socketserver.TCPServer(('127.0.0.1', 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return 'http://127.0.0.1:%d/' % srv.server_address[1]

async def launch(p):
    return await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])

async def page(b, w=1280, h=900, init=None, **kw):
    ctx = await b.new_context(viewport={'width': w, 'height': h}, **kw)
    for s in ([init] if isinstance(init, str) else init or []): await ctx.add_init_script(s)
    pg = await ctx.new_page()
    pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e)))
    return ctx, pg

async def ready(pg, sel='form[data-form=login], form[data-form=first], #main h1', t=8000):
    await pg.wait_for_selector(sel, timeout=t)
    await pg.wait_for_function("!document.querySelector('#main .loading')", timeout=t)

async def login(pg, u=ADMIN_U, p=ADMIN_PW):
    await pg.fill('form[data-form=login] [name=u]', u)
    await pg.fill('form[data-form=login] [name=p]', p)
    await pg.click('form[data-form=login] [type=submit]')
    await pg.wait_for_function("!document.querySelector('form[data-form=login]') || (document.querySelector('form[data-form=login] .err') || {}).textContent.trim()", timeout=8000)
    await pg.wait_for_timeout(300)

async def go(pg, h, wait=450):
    await pg.evaluate('h => { location.hash = h }', h)
    await pg.wait_for_timeout(wait)

# Database giả của artifact trên Claude (lưu trong sessionStorage để tải lại trang vẫn còn)
MOCK_DB = r"""
(() => {
  const K = 'mockdb';
  let store; try { store = JSON.parse(sessionStorage.getItem(K) || 'null'); } catch(e){}
  if(!store){ store = {'data/users/u1/kid_accs':{v:1, list:[{key:'kold', name:'Cún', av:'🐶', created:Date.now() - 864e5 * 3}]},
                       'data/users/u1/kid_dat_kold':{v:1, stars:7, learned:{'con-vat-0':1}, lw:{}, sp:{}, dl:{}, log:{}, hist:[], ipa:1, vi:1, slow:0}}; }
  const put = () => sessionStorage.setItem(K, JSON.stringify(store));
  const db = {collection(p){ return {
    async get(){ return {docs:Object.keys(store).filter(k => k.startsWith(p + '/') && !k.slice(p.length + 1).includes('/')).map(k => ({id:k.slice(p.length + 1), data:() => JSON.parse(JSON.stringify(store[k]))}))}; },
    doc(n){ const k = p + '/' + n; return {
      async get(){ return {exists:k in store, data:() => JSON.parse(JSON.stringify(store[k]))}; },
      async set(o){ store[k] = JSON.parse(JSON.stringify(o)); put(); },
      async delete(){ delete store[k]; put(); } }; } }; } };
  const user = {async id(){ return 'u1'; }, async isOwner(){ return true; }, async canEdit(){ return true; }};
  const downloads = {async save({filename, data}){ window.__dl = {filename, text:await data.text()}; }};
  window.claude = {use:async n => n === 'db' ? db : n === 'user' ? user : n === 'downloads' ? downloads : null};
  window.__store = () => store;
})();
"""

def run(main):
    asyncio.run(main())
    done()
