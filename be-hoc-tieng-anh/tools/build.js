// Ghép src/ thành một trang web duy nhất.
//   node tools/build.js          -> cả hai bản
//   node tools/build.js claude   -> dist/index.html  (artifact trên Claude, lưu trong database của artifact)
//   node tools/build.js pages    -> index.html       (bản GitHub Pages; có src/firebase-config.json thì đồng bộ nhiều máy qua Firebase)
// Tuỳ chọn (dùng khi kiểm thử): --config <file cấu hình Firebase .json> --out <file ra>
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = f => fs.readFileSync(path.join(ROOT, 'src', f), 'utf8');
const argv = process.argv.slice(2), opt = k => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
const mode = argv.find(a => !a.startsWith('--') && !argv.includes('--' + a) && argv[argv.indexOf(a) - 1] !== '--config' && argv[argv.indexOf(a) - 1] !== '--out') || 'all';
const FBV = '12.11.0';
const PAGES_HEAD = [
  '<link rel="manifest" href="manifest.webmanifest">',
  '<link rel="apple-touch-icon" href="apple-touch-icon.png">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-title" content="Bé học">'
].join('\n');
const LOADER = `<script type="module">
(async () => {
  if (window.__FBSDK_MOCK) window.FBSDK = window.__FBSDK_MOCK;
  else {
    const B = 'https://www.gstatic.com/firebasejs/${FBV}/';
    try { const m = await Promise.all(['firebase-app.js', 'firebase-auth.js', 'firebase-firestore.js'].map(f => import(B + f))); window.FBSDK = {app: m[0], auth: m[1], fs: m[2]}; }
    catch (e) { window.FBSDK_ERR = String(e && e.message || e); }
  }
  dispatchEvent(new Event('fbsdk'));
})();
</script>`;

function fbConfig(){
  const f = opt('--config') || path.join(ROOT, 'src', 'firebase-config.json');
  if(!fs.existsSync(f)) return null;
  let t = fs.readFileSync(f, 'utf8').trim();
  // chấp nhận cả đoạn "const firebaseConfig = {...};" chép thẳng từ Firebase
  const m = t.match(/\{[\s\S]*\}/); if(!m) return null;
  let c; try { c = JSON.parse(m[0]); } catch(e){ c = new Function('return (' + m[0] + ')')(); }
  if(!c || !c.apiKey || !c.projectId) throw new Error('Cấu hình Firebase thiếu apiKey hoặc projectId: ' + f);
  return {apiKey:c.apiKey, authDomain:c.authDomain, projectId:c.projectId, storageBucket:c.storageBucket, messagingSenderId:c.messagingSenderId, appId:c.appId};
}
function page(pages){
  let h = rd('shell.html');
  const cfg = pages ? fbConfig() : null;
  h = h.replace('/*FBCFG*/', () => 'const FIREBASE_CONFIG = ' + JSON.stringify(cfg) + ';');
  for(const [k, f] of [['/*DATA*/', 'data.js'], ['/*IPA*/', 'ipa.js'], ['/*APP*/', 'app.js']]){
    if(!h.includes(k)) throw new Error('shell.html thiếu chỗ ghép ' + k);
    h = h.replace(k, () => rd(f));
  }
  if(pages) h = h.replace('<title>Bé học tiếng Anh</title>', () => '<title>Bé học tiếng Anh</title>\n' + PAGES_HEAD + (cfg ? '\n' + LOADER : ''));
  return {h, cfg};
}
function write(rel, r){
  const p = path.isAbsolute(rel) ? rel : path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(p), {recursive:true});
  fs.writeFileSync(p, r.h);
  console.log('  ' + rel.padEnd(18) + (r.h.length / 1024).toFixed(0) + ' KB' + (r.cfg ? ', đồng bộ Firebase: ' + r.cfg.projectId : ''));
}
if(!['all', 'claude', 'pages'].includes(mode)) { console.error('Dùng: node tools/build.js [all|claude|pages] [--config file] [--out file]'); process.exit(2); }
if(mode !== 'pages') write(mode === 'claude' && opt('--out') || 'dist/index.html', page(false));
if(mode !== 'claude') write(mode === 'pages' && opt('--out') || 'index.html', page(true));
