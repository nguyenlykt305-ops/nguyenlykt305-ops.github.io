// Liệt kê các từ trong data.js chưa có phiên âm trong ipa.js (thoát với mã 1 nếu còn thiếu).
//   node tools/ipa/kiem_tra.js src/data.js src/ipa.js
const fs = require('fs');
const ctx = {};
new Function('ctx', fs.readFileSync(process.argv[2], 'utf8').replace(/^const (\w+)/gm, 'ctx.$1'))(ctx);
if(process.argv[3]) new Function('ctx', fs.readFileSync(process.argv[3], 'utf8').replace(/^const (\w+)/gm, 'ctx.$1'))(ctx);
const txt = [];
ctx.TOPICS.forEach(t => t.w.forEach(w => txt.push(w[0], w[3])));
ctx.DIALOGS.forEach(d => { txt.push(d.en); d.l.forEach(l => txt.push(l[1])); Object.values(d.p).forEach(p => txt.push(p[0])); });
const set = new Set();
txt.forEach(s => (String(s).toLowerCase().replace(/’/g, "'").match(/[a-z]+(?:['-][a-z]+)*/g) || []).forEach(x => set.add(x)));
const D = ctx.IPA || {};
const miss = [...set].filter(w => !D[w] && !(w.includes('-') && w.split('-').every(p => D[p]))).sort();
console.log('  phiên âm: ' + set.size + ' từ, thiếu ' + miss.length + (miss.length ? ': ' + miss.join(' ') : ''));
process.exit(miss.length ? 1 : 0);
