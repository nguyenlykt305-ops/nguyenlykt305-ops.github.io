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
IPAD_SAFARI = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Safari/605.1.15'

FAILS = []
def check(ok, msg):
    print(('  ok   ' if ok else '  LỖI  ') + msg)
    if not ok: FAILS.append(msg)
    return ok

def done():
    print('TẤT CẢ ĐẠT' if not FAILS else f'{len(FAILS)} LỖI')
    sys.exit(1 if FAILS else 0)

def serve():
    """Phục vụ thư mục gốc qua http://127.0.0.1:<cổng>/ (bản GitHub Pages cần http để có manifest, micro, service worker)."""
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Quiet, directory=str(ROOT))
    srv = socketserver.TCPServer(('127.0.0.1', 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return 'http://127.0.0.1:%d/' % srv.server_address[1]

async def launch(p):
    return await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])

async def page(b, w=1280, h=900, init=None, **kw):
    ctx = await b.new_context(viewport={'width': w, 'height': h}, accept_downloads=True, **kw)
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
    await pg.wait_for_function("!document.querySelector('form[data-form=login]') || (document.querySelector('form[data-form=login] .err') || {}).textContent.trim()", timeout=15000)
    await pg.wait_for_timeout(300)

async def logout(pg):
    await pg.wait_for_selector('#out:not([hidden])', timeout=10000)
    await pg.click('#out'); await pg.wait_for_selector('form[data-form=login]', timeout=10000); await pg.wait_for_timeout(300)

async def go(pg, h, wait=450):
    await pg.evaluate('h => { location.hash = h }', h)
    await pg.wait_for_timeout(wait)

# Database giả của artifact trên Claude (lưu trong sessionStorage để tải lại trang vẫn còn)
MOCK_DB = r"""
(() => {
  const K = 'mockdb';
  let store; try { store = JSON.parse(sessionStorage.getItem(K) || 'null'); } catch(e){}
  if(!store) store = {};
  const put = () => sessionStorage.setItem(K, JSON.stringify(store));
  const db = {collection(p){ return {
    async get(){ return {docs:Object.keys(store).filter(k => k.startsWith(p + '/') && !k.slice(p.length + 1).includes('/')).map(k => ({id:k.slice(p.length + 1), data:() => JSON.parse(JSON.stringify(store[k]))}))}; },
    doc(n){ const k = p + '/' + n; return {
      async get(){ return {exists:k in store, data:() => JSON.parse(JSON.stringify(store[k]))}; },
      async set(o){ store[k] = JSON.parse(JSON.stringify(o)); put(); },
      async delete(){ delete store[k]; put(); } }; } }; } };
  const user = {async id(){ return 'u1'; }, async isOwner(){ return true; }, async canEdit(){ return true; }};
  const downloads = {async save({filename, data}){ window.__dl = {filename, size:data.size, text:await data.text()}; }};
  window.claude = {use:async n => n === 'db' ? db : n === 'user' ? user : n === 'downloads' ? downloads : null};
  window.__store = () => store;
})();
"""

# Giọng đọc và nhận giọng nói giả: đọc xong ngay; micro "nghe" được câu trong window.__say (mặc định: câu mẫu đang hiện)
SPEECH = r"""
(() => {
  const log = window.__log = [];
  const SS = {speaking:false, pending:false, paused:false,
    getVoices(){ return [{name:'Samantha', lang:'en-US', voiceURI:'Samantha'}, {name:'Alex', lang:'en-US', voiceURI:'Alex'}]; }, addEventListener(){}, resume(){ this.paused = false; },
    cancel(){ const u = this._cur; this.speaking = false; if(u && u.onerror){ const f = u.onerror; this._cur = null; setTimeout(() => f({error:'canceled'}), 0); } },
    speak(u){ log.push('speak:' + (u.voice ? u.voice.name : '') + ':' + u.text); this._cur = u; this.speaking = true;
      setTimeout(() => { u.onstart && u.onstart(); }, 5);
      setTimeout(() => { if(this._cur === u){ this.speaking = false; this._cur = null; u.onend && u.onend(); } }, 60); } };
  Object.defineProperty(window, 'speechSynthesis', {value:SS, configurable:true});
  window.SpeechSynthesisUtterance = function(t){ this.text = t; };
  window.SpeechRecognition = window.webkitSpeechRecognition = function(){ const r = this;
    r.start = () => { setTimeout(() => { r.onstart && r.onstart(); setTimeout(() => {
      const t = window.__say != null ? window.__say : (window.__target || '');
      if(t) r.onresult && r.onresult({resultIndex:0, results:[Object.assign([{transcript:t}], {isFinal:true})]});
      setTimeout(() => { r.onend && r.onend(); }, 40); }, 60); }, 10); };
    r.stop = () => { setTimeout(() => r.onend && r.onend(), 20); }; r.abort = () => {}; };
  document.addEventListener('click', e => { const m = e.target.closest('[data-act=mic]'); if(m) window.__target = m.dataset.t; }, true);
})();
"""

def run(main):
    asyncio.run(main())
    done()
