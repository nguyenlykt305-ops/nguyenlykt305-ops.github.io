// Xếp lịch học từ kế hoạch, dùng đúng hàm schedule() của web (src/plan.js).
//   node tools/lich.js <ke-hoach.json> <lich.json>     vào: {tên đăng nhập: kế hoạch}; ra: {tên đăng nhập: [{date, kind, ids}]}
const fs = require('fs'), N = require('./noi_dung'), grab = require('./grab');
const C = N();
const LESSONS = [], LMAP = {};
C.UNITS.forEach(u => u.L.forEach(l => { LESSONS.push(l); LMAP[l.id] = l; }));
const pad2 = n => ('0' + n).slice(-2), ymd = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const addDays = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
const dow = s => new Date(s + 'T00:00:00').getDay();
const schedule = new Function('LESSONS', 'LMAP', 'addDays', 'dow', 'const SCH_CACHE = {};\n' + grab('plan.js', 'function schedule(p)') + '\nreturn schedule;')(LESSONS, LMAP, addDays, dow);
const plans = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), out = {};
for(const u of Object.keys(plans)) out[u] = schedule(plans[u]).map(e => ({date:e.date, kind:e.kind, ids:e.ids}));
fs.writeFileSync(process.argv[3], JSON.stringify(out));
