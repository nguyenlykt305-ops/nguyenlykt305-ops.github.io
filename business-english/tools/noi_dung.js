// Đọc nội dung học (src/content/*.js), bộ phiên âm (src/ipa.js) và hàm phiên âm (src/phat_am.js) đúng như trên web.
//   const C = require('./noi_dung')();   ->  {UNITS, SOUNDS, SOUND_GROUPS, ENDINGS, STRESS, LETTER_IPA, IPA, IPA_V, IPA_ACR, ipaOf, ipaWord, toks}
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const CONTENT = ['u1.js', 'u2.js', 'u3.js', 'u4.js', 'u5.js', 'sounds.js'];
const rd = f => fs.readFileSync(path.join(ROOT, 'src', f), 'utf8');
function dataJS(){ return 'const UNITS = [];\n' + CONTENT.map(f => rd('content/' + f)).join('\n'); }
function load(opts){
  opts = opts || {};
  const hasIpa = fs.existsSync(path.join(ROOT, 'src', 'ipa.js')) && !opts.noIpa;
  const code = dataJS() + '\n' + (hasIpa ? rd('ipa.js') : 'const IPA = {}, IPA_V = {}, IPA_ACR = {};') + '\n' + rd('phat_am.js') +
    '\n;({UNITS, SOUNDS, SOUND_GROUPS, ENDINGS, STRESS, LETTER_IPA, IPA, IPA_V, IPA_ACR, ipaOf, ipaWord, toks})';
  return vm.runInNewContext(code, {}, {filename:'noi_dung'});
}
/* Mọi câu tiếng Anh trên web (để kiểm tra phiên âm, dựng database) */
function texts(C){
  const out = [];
  C.UNITS.forEach(u => { out.push(u.en); u.L.forEach(l => {
    out.push(l.en); l.p.forEach(p => out.push(p[0])); l.w.forEach(w => out.push(w[0], w[3]));
    l.d.l.forEach(x => out.push(x[1])); out.push(l.d.A[0], l.d.B[0], l.d.A[1], l.d.B[1]); out.push(l.s.a);
  }); });
  C.SOUNDS.forEach(s => s.w.forEach(w => out.push(w)));
  C.ENDINGS.forEach(e => e.rows.forEach(r => r[2].forEach(w => out.push(w))));
  C.STRESS.forEach(s => s[1].forEach(w => out.push(w)));
  return out;
}
module.exports = load; module.exports.texts = texts; module.exports.dataJS = dataJS; module.exports.CONTENT = CONTENT; module.exports.ROOT = ROOT;
