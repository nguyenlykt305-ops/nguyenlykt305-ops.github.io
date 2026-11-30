// Kiểm tra mọi câu, từ trên web đều có phiên âm (thoát mã 1 nếu còn thiếu). In thêm các câu có từ đọc theo ngữ cảnh để soát.
//   node tools/ipa/kiem_tra.js [--soat]
const N = require('../noi_dung'), C = N(), all = N.texts(C);
const miss = all.filter(s => !C.ipaOf(s));
console.log('  phiên âm: ' + all.length + ' câu và từ, thiếu ' + miss.length + (miss.length ? ':\n    ' + miss.slice(0, 30).join('\n    ') : ''));
if(process.argv.includes('--soat')){
  const het = new RegExp('\\b(' + Object.keys(C.IPA_V).concat(['close', 'present', 'use', 'lead', 'read', 'record']).join('|') + ')\\b', 'i');
  [...new Set(all)].filter(s => het.test(s)).forEach(s => console.log('  ' + s + '\n    ' + C.ipaOf(s)));
}
process.exit(miss.length ? 1 : 0);
