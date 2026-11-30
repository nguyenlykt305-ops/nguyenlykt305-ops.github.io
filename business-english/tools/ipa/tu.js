// In ra mọi từ (viết thường) trong nội dung cần có phiên âm, mỗi dòng một từ. Bỏ từ viết tắt viết hoa và chữ cái đánh vần.
const C = require('../noi_dung')({noIpa:1}), set = new Set();
require('../noi_dung').texts(C).forEach(s => C.toks(s).forEach(t => {
  if(!/^[A-Za-z]/.test(t) || /^[A-Z]{2,}s?$/.test(t) || /^[B-HJ-Z]$/.test(t)) return;
  const k = t.toLowerCase();
  (k.includes('-') ? k.split('-') : [k]).forEach(x => x && set.add(x));
}));
console.log([...set].sort().join('\n'));
