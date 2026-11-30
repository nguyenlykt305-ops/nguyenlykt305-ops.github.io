/* ======================= plan.js · kế hoạch học theo ngày, tuần; nhắc học bằng Lịch (.ics), Google Calendar, thông báo trên máy ======================= */
/* Kế hoạch: {start, days:[thứ học 0–6], per: số bài mỗi ngày, review: thứ ôn tập (-1 không có), time: giờ nhắc, min: phút mỗi ngày, list: thứ tự bài} */
const PLAN_DEF = () => ({start:today(), days:[1, 2, 3, 4, 5], per:1, review:6, time:'20:00', min:30, made:Date.now(), list:LESSONS.filter(l => !lesDone(D, l.id)).map(l => l.id)});
const SCH_CACHE = {};
function schedule(p){
  const key = JSON.stringify([p.start, p.days, p.per, p.review, p.list]);
  if(SCH_CACHE[key]) return SCH_CACHE[key];
  const list = (Array.isArray(p.list) && p.list.length ? p.list : LESSONS.map(l => l.id)).filter(id => LMAP[id]);
  const days = (p.days || []).filter(x => x >= 0 && x <= 6), per = Math.max(1, Math.min(3, +p.per || 1)), out = [];
  if(!days.length || !/^\d{4}-\d\d-\d\d$/.test(p.start || '')) return [];
  let d = p.start, i = 0, week = [], guard = 0;
  while(guard++ < 800){
    const w = dow(d);
    if(w === p.review && week.length){ out.push({date:d, kind:'review', ids:week.slice()}); week = []; }
    else if(days.includes(w) && i < list.length){ const ids = list.slice(i, i + per); i += ids.length; out.push({date:d, kind:'learn', ids}); week = week.concat(ids); }
    if(i >= list.length && (p.review < 0 || !week.length)) break;
    d = addDays(d, 1);
  }
  SCH_CACHE[key] = out;
  return out;
}
const entryDone = (d, e) => e.kind === 'learn' ? e.ids.every(id => lesDone(d, id)) : !!(d.rv && d.rv[e.date]);
/* Tình trạng kế hoạch: việc hôm nay, việc tiếp theo, số bài đang chậm, tuần hiện tại */
function planState(d){
  d = d || D;
  if(!d.plan) return null;
  const sch = schedule(d.plan), t = today();
  const late = sch.filter(e => e.kind === 'learn' && e.date < t).reduce((n, e) => n + e.ids.filter(id => !lesDone(d, id)).length, 0);
  const todayE = sch.filter(e => e.date === t);
  const next = sch.find(e => e.date > t && !entryDone(d, e)) || null;
  const pending = LESSONS.find(l => !lesDone(d, l.id) && (d.plan.list || []).includes(l.id)) || LESSONS.find(l => !lesDone(d, l.id)) || null;
  const end = sch.length ? sch[sch.length - 1].date : d.plan.start;
  return {sch, t, late, todayE, next, pending, end, total:(d.plan.list || []).length};
}
/* Tuần bắt đầu từ thứ Hai */
const weekStart = s => addDays(s, -((dow(s) + 6) % 7));
function entryTitle(e){
  if(e.kind === 'review') return 'Ôn tập tuần · ' + e.ids.length + ' bài';
  return e.ids.map(id => 'Bài ' + LMAP[id].no + ' ' + LMAP[id].en).join(' + ');
}
/* Gợi ý một buổi học theo số phút */
function routine(min){
  const m = +min || 30, f = x => Math.max(2, Math.round(m * x));
  return [['Cụm từ', f(.2), 'Nghe từng cụm, đọc theo, bấm micro nói từng câu.'], ['Từ vựng', f(.2), 'Nghe từ và câu ví dụ, đánh dấu từ đã thuộc.'],
    ['Hội thoại', f(.3), 'Nghe cả bài, rồi đóng vai một người, nói phần của mình.'], ['Luyện nói', f(.2), 'Làm bài nói, so với câu mẫu, nói lại câu mẫu.'],
    ['Ôn nhanh', f(.1), 'Luyện nghe 10 câu của bài hôm nay.']];
}
const REVIEW_STEPS = ['Luyện nghe các mục cần ôn (10 câu).', 'Nghe chép chính tả 10 câu của tuần.', 'Luyện nói lại các bài nói của tuần.', 'Đóng vai lại một hội thoại bạn thấy khó nhất.'];

/* ---------- File lịch .ics: mỗi buổi học là một sự kiện có báo trước 5 phút ---------- */
const CAL_TZ = 'Asia/Ho_Chi_Minh';
function icsEsc(s){ return String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
function icsFold(line){
  const enc = new TextEncoder();
  if(enc.encode(line).length <= 75) return line;
  const out = []; let cur = '', n = 0;
  for(const ch of line){ const b = enc.encode(ch).length; if(n + b > 75){ out.push(cur); cur = ' ' + ch; n = 1 + b; } else { cur += ch; n += b; } }
  out.push(cur); return out.join('\r\n');
}
const icsD = s => String(s).replace(/-/g, '');
function hmRange(time, min){
  const [hh, mm] = String(time || '20:00').split(':').map(Number), m = Math.max(10, +min || 30), end = Math.min(hh * 60 + mm + m, 1439);
  return {st:pad2(hh) + pad2(mm) + '00', et:pad2(Math.floor(end / 60)) + pad2(end % 60) + '00'};
}
const calURL = () => IN_CLAUDE ? '' : /^https:/.test(location.protocol) ? location.origin + location.pathname : '';
function calICS(d, url){
  const p = d.plan, ps = planState(d), r = hmRange(p.time, p.min), stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Business English ERP//VI', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Business English', 'X-WR-TIMEZONE:' + CAL_TZ,
    'BEGIN:VTIMEZONE', 'TZID:' + CAL_TZ, 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0700', 'TZOFFSETTO:+0700', 'TZNAME:+07', 'END:STANDARD', 'END:VTIMEZONE'];
  const link = url ? '\n' + url : '';
  let n = 0;
  ps.sch.filter(e => e.date >= ps.t && !entryDone(d, e)).forEach(e => {
    n++;
    const desc = e.kind === 'learn'
      ? e.ids.map(id => 'Bài ' + LMAP[id].no + ': ' + LMAP[id].en + ' (' + LMAP[id].vi + ')').join('\n') + '\nCụm từ › Từ vựng › Hội thoại › Luyện nói.'
      : 'Ôn tập tuần:\n' + REVIEW_STEPS.map(x => '• ' + x).join('\n');
    L.push('BEGIN:VEVENT', 'UID:bizen-' + e.kind + '-' + icsD(e.date) + '@business-english', 'DTSTAMP:' + stamp,
      'DTSTART;TZID=' + CAL_TZ + ':' + icsD(e.date) + 'T' + r.st, 'DTEND;TZID=' + CAL_TZ + ':' + icsD(e.date) + 'T' + r.et,
      'SUMMARY:' + icsEsc((e.kind === 'learn' ? '📘 ' : '🔁 ') + entryTitle(e)), 'DESCRIPTION:' + icsEsc(desc + link), url ? 'URL:' + url : '',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc('Đến giờ học Business English'), 'TRIGGER:-PT5M', 'END:VALARM', 'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return {text:L.filter(Boolean).map(icsFold).join('\r\n') + '\r\n', n};
}
/* Google Calendar: một chuỗi nhắc lặp lại vào các ngày học, đến ngày học cuối */
function calGoogle(d, url){
  const p = d.plan, ps = planState(d), r = hmRange(p.time, p.min), BY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  const days = p.days.concat(p.review >= 0 && !p.days.includes(p.review) ? [p.review] : []).sort();
  const first = (ps.sch.find(e => e.date >= ps.t) || {date:ps.t}).date;
  const rule = days.length < 7 ? 'FREQ=WEEKLY;BYDAY=' + days.map(w => BY[w]).join(',') : 'FREQ=DAILY';
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('📘 Học Business English · ' + p.min + ' phút') +
    '&dates=' + icsD(first) + 'T' + r.st + '/' + icsD(first) + 'T' + r.et + '&ctz=' + encodeURIComponent(CAL_TZ) +
    '&recur=' + encodeURIComponent('RRULE:' + rule + ';UNTIL=' + icsD(ps.end) + 'T165959Z') +
    '&details=' + encodeURIComponent('Mở Business English › Hôm nay để xem bài của ngày.' + (url ? '\n' + url : ''));
}
/* Nén một file (kiểu "store", không nén) để lưu được trong Claude, nơi chỉ cho tải một số đuôi file */
function zipOne(name, text){
  const enc = new TextEncoder(), data = enc.encode(text), nm = enc.encode(name);
  let c = ~0; for(let i = 0; i < data.length; i++){ c ^= data[i]; for(let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); } c = ~c >>> 0;
  const head = central => { const b = new DataView(new ArrayBuffer(central ? 46 : 30)); let p = 0;
    const u32 = v => { b.setUint32(p, v, true); p += 4; }, u16 = v => { b.setUint16(p, v, true); p += 2; };
    u32(central ? 0x02014b50 : 0x04034b50); if(central) u16(20); u16(20); u16(0x0800); u16(0); u16(0); u16(0x5A21); u32(c); u32(data.length); u32(data.length); u16(nm.length); u16(0);
    if(central){ u16(0); u16(0); u16(0); u32(0); u32(0); }
    return new Uint8Array(b.buffer); };
  const loc = head(false), cen = head(true), off = loc.length + nm.length + data.length;
  const end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, 1, true); end.setUint16(10, 1, true);
  end.setUint32(12, cen.length + nm.length, true); end.setUint32(16, off, true);
  const out = new Uint8Array(off + cen.length + nm.length + 22); let p = 0;
  [loc, nm, data, cen, nm, new Uint8Array(end.buffer)].forEach(a => { out.set(a, p); p += a.length; });
  return new Blob([out], {type:'application/zip'});
}

/* ---------- Thông báo trên máy: chỉ nhắc được khi trang (hoặc ứng dụng đã cài) đang mở ---------- */
const NOTI_OK = () => 'Notification' in window && !IN_CLAUDE && window.isSecureContext;
let SWREG = null;
function swInit(){
  if(IN_CLAUDE || !('serviceWorker' in navigator) || !/^https?:/.test(location.protocol)) return;
  navigator.serviceWorker.register('sw.js').then(r => { SWREG = r; }, () => {});
}
async function notify(title, body){
  try {
    if(Notification.permission !== 'granted') return false;
    const o = {body, tag:'bizen-' + today(), icon:'icon-192.png', badge:'icon-192.png'};
    if(SWREG && SWREG.showNotification){ await SWREG.showNotification(title, o); return true; }
    new Notification(title, o); return true;
  } catch(e){ return false; }
}
/* Đến giờ học mà việc hôm nay chưa xong: nhắc một lần mỗi ngày */
function dueNow(){
  if(!S.acc || !D.plan) return null;
  const ps = planState(D), open = ps.todayE.filter(e => !entryDone(D, e));
  return open.length && nowHM() >= (D.plan.time || '20:00') ? open[0] : null;
}
function notiTick(){
  if(!D.notify || !NOTI_OK() || D.notiDay === today()) return;
  const e = dueNow(); if(!e) return;
  D.notiDay = today(); save();
  notify('Đến giờ học Business English', entryTitle(e) + '. Khoảng ' + (D.plan.min || 30) + ' phút.');
}
setInterval(() => { notiTick(); if(S.view === 'hom-nay' && S.acc && !REC && !S.playing && !document.querySelector('.modal')) { const b = document.getElementById('duebar'); if(!!dueNow() !== !!b) render(); } }, 60000);
