// Ghép src/ thành một trang web duy nhất.
//   node tools/build.js          -> cả hai bản
//   node tools/build.js claude   -> dist/index.html  (artifact trên Claude, lưu trong database của artifact)
//   node tools/build.js pages    -> index.html       (bản GitHub Pages, lưu trên từng máy, kèm manifest để cài lên máy)
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = f => fs.readFileSync(path.join(ROOT, 'src', f), 'utf8');
const PAGES_HEAD = [
  '<link rel="manifest" href="manifest.webmanifest">',
  '<link rel="apple-touch-icon" href="apple-touch-icon.png">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-title" content="Bé học">'
].join('\n');

function page(pages){
  let h = rd('shell.html');
  for(const [k, f] of [['/*DATA*/', 'data.js'], ['/*IPA*/', 'ipa.js'], ['/*APP*/', 'app.js']]){
    if(!h.includes(k)) throw new Error('shell.html thiếu chỗ ghép ' + k);
    h = h.replace(k, () => rd(f));
  }
  if(pages) h = h.replace('<title>Bé học tiếng Anh</title>', '<title>Bé học tiếng Anh</title>\n' + PAGES_HEAD);
  return h;
}
function write(rel, h){
  const p = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(p), {recursive:true});
  fs.writeFileSync(p, h);
  console.log('  ' + rel.padEnd(18) + (h.length / 1024).toFixed(0) + ' KB');
}
const mode = process.argv[2] || 'all';
if(!['all', 'claude', 'pages'].includes(mode)) { console.error('Dùng: node tools/build.js [all|claude|pages]'); process.exit(2); }
if(mode !== 'pages') write('dist/index.html', page(false));
if(mode !== 'claude') write('index.html', page(true));
