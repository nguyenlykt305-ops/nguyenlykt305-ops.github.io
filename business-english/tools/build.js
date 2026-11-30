// Ghép src/ thành một trang web duy nhất.
//   node tools/build.js          -> cả hai bản
//   node tools/build.js claude   -> dist/index.html  (artifact trên Claude: lưu trong database của artifact, dùng chung giữa các máy)
//   node tools/build.js pages    -> index.html       (bản GitHub Pages: lưu trên từng máy, có manifest để cài như ứng dụng, có sw.js để thông báo)
const fs = require('fs'), path = require('path'), N = require('./noi_dung');
const ROOT = N.ROOT, rd = f => fs.readFileSync(path.join(ROOT, 'src', f), 'utf8');
const APP = ['core.js', 'plan.js', 'views.js', 'admin.js'];
const PAGES_HEAD = ['<link rel="manifest" href="manifest.webmanifest">', '<link rel="apple-touch-icon" href="apple-touch-icon.png">',
  '<meta name="apple-mobile-web-app-capable" content="yes">', '<meta name="mobile-web-app-capable" content="yes">', '<meta name="apple-mobile-web-app-title" content="Business EN">'].join('\n');
function page(pages){
  let h = rd('shell.html');
  const parts = {'/*DATA*/':N.dataJS(), '/*IPA*/':rd('ipa.js') + '\n' + rd('phat_am.js'), '/*APP*/':'{\n' + APP.map(rd).join('\n') + '\n}'};
  for(const k of Object.keys(parts)){
    if(!h.includes(k)) throw new Error('shell.html thiếu chỗ ghép ' + k);
    if(/<\/script/i.test(parts[k])) throw new Error('Nội dung có chuỗi </script>: ' + k);
    h = h.replace(k, () => parts[k]);
  }
  if(pages) h = h.replace('</title>', '</title>\n' + PAGES_HEAD);
  return h;
}
function write(rel, h){
  const p = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(p), {recursive:true});
  fs.writeFileSync(p, h);
  console.log('  ' + rel.padEnd(18) + (h.length / 1024).toFixed(0) + ' KB');
}
const mode = process.argv[2] || 'all';
if(!['all', 'claude', 'pages'].includes(mode)){ console.error('Dùng: node tools/build.js [all|claude|pages]'); process.exit(2); }
if(mode !== 'pages') write('dist/index.html', page(false));
if(mode !== 'claude') write('index.html', page(true));
