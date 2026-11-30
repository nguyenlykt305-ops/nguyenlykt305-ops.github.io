/* ======================= core.js · tiện ích, trạng thái, lưu trữ, đăng nhập, phân quyền, giọng đọc, micro, chấm điểm ======================= */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clone = o => JSON.parse(JSON.stringify(o));
const svg = (d, extra) => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"' + (extra || '') + '>' + d + '</svg>';
const ST = ' fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const I = {
  spk:svg('<path d="M3.5 9.2v5.6h4l5.2 4.2V5L7.5 9.2h-4z" fill="currentColor"/><path d="M16 8.6a4.6 4.6 0 0 1 0 6.8M18.6 6a8.2 8.2 0 0 1 0 12"' + ST + ' stroke-width="2.2"/>'),
  mic:svg('<rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5v3.5M8.5 21h7"' + ST + ' stroke-width="2.2"/>'),
  star:svg('<path d="M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17l-5.6 3 1.1-6.2L2.9 9.4l6.3-.9z" fill="currentColor"/>'),
  check:svg('<path d="M5 12.5l4.5 4.5L19 7.5"' + ST + ' stroke-width="3"/>'),
  prev:svg('<path d="M15 5l-7 7 7 7"' + ST + ' stroke-width="2.4"/>'),
  next:svg('<path d="M9 5l7 7-7 7"' + ST + ' stroke-width="2.4"/>'),
  copy:svg('<rect x="8.5" y="8.5" width="11" height="12" rx="2.5"' + ST + '/><path d="M15.5 5.5v-.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h.5"' + ST + '/>'),
  sun:svg('<circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"' + ST + '/>'),
  book:svg('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"' + ST + '/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"' + ST + '/><path d="M8 7.5h8M8 11h6"' + ST + '/>'),
  abc:svg('<path d="M3 18L7 6l4 12M4.4 14h5.2"' + ST + ' stroke-width="2.2"/><path d="M14 9.6c1-.9 4.6-1.3 5 .9V18M19 13.4c-2.4-.4-5 .2-5 2.2 0 2.1 3.3 2.4 5 .2"' + ST + '/>'),
  wave:svg('<path d="M3 12h2M7 8v8M11 4v16M15 7v10M19 10v4M21 12h0"' + ST + ' stroke-width="2.2"/>'),
  ear:svg('<path d="M4 15v-3a8 8 0 0 1 16 0v3"' + ST + ' stroke-width="2.2"/><rect x="2.5" y="13.5" width="5.5" height="7.5" rx="2.4" fill="currentColor"/><rect x="16" y="13.5" width="5.5" height="7.5" rx="2.4" fill="currentColor"/>'),
  cal:svg('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"' + ST + '/><path d="M3.5 10h17M8 3v4M16 3v4"' + ST + '/><path d="M8 14h2M12 14h2M8 17h2"' + ST + '/>'),
  chart:svg('<path d="M3 21h18"' + ST + '/><rect x="4.5" y="12" width="4" height="7" rx="1.2" fill="currentColor"/><rect x="10" y="7" width="4" height="12" rx="1.2" fill="currentColor"/><rect x="15.5" y="3.5" width="4" height="15.5" rx="1.2" fill="currentColor"/>'),
  user:svg('<circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 21c1.5-4.2 4.6-6.2 8-6.2s6.5 2 8 6.2z" fill="currentColor"/>'),
  team:svg('<circle cx="9" cy="8" r="3.4" fill="currentColor"/><path d="M2.5 20c1.2-3.6 3.8-5.4 6.5-5.4s5.3 1.8 6.5 5.4z" fill="currentColor"/><circle cx="17" cy="9" r="2.6" fill="currentColor" opacity=".6"/><path d="M15.5 14.4c2.4-.4 4.8.9 6 4.6h-4" fill="currentColor" opacity=".6"/>'),
  bell:svg('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"' + ST + '/><path d="M10 20.5a2 2 0 0 0 4 0"' + ST + '/>'),
  flame:svg('<path d="M12 2.5c1 3.5 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2.6 1.3-4.3 2.6-5.6.2 1.9 1 3 2.2 3.4C11 8.6 10.6 5.6 12 2.5z" fill="currentColor"/>'),
  play:svg('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>'),
  lock:svg('<rect x="5" y="10.5" width="14" height="10" rx="2.2"' + ST + '/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"' + ST + '/>'),
  plus:svg('<path d="M12 5v14M5 12h14"' + ST + ' stroke-width="2.4"/>'),
  out:svg('<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 8l-4 4 4 4M6 12h10"' + ST + ' stroke-width="2.2"/>'),
  chat:svg('<path d="M3.5 6.5A2.5 2.5 0 0 1 6 4h8a2.5 2.5 0 0 1 2.5 2.5v5A2.5 2.5 0 0 1 14 14H9l-3.5 3v-3H6a2.5 2.5 0 0 1-2.5-2.5z" fill="currentColor"/><path d="M18.5 8.5h.5A2 2 0 0 1 21 10.5v5a2 2 0 0 1-2 2h-.5v2.5l-3-2.5H12a2 2 0 0 1-1.7-1"' + ST + '/>')
};

/* ---------- Nội dung: bài học, mục luyện tập ---------- */
const JOB = {erp:{s:'ERP', vi:'Tư vấn ERP', en:'ERP Consultant'}, pm:{s:'PM', vi:'Quản lý dự án', en:'Project Manager'}, acc:{s:'Kế toán', vi:'Kế toán', en:'Accountant'}, all:{s:'Chung', vi:'Dùng chung', en:'General'}};
const JOBS = ['erp', 'pm', 'acc'];
const STEPS = [['p', 'Cụm từ'], ['w', 'Từ vựng'], ['d', 'Hội thoại'], ['s', 'Luyện nói']];
const LESSONS = [], LMAP = {}, UMAP = {};
UNITS.forEach((u, ui) => {
  u.n = ui + 1; u.tint = ui % 6; UMAP[u.id] = u;
  u.L.forEach((l, li) => { l.u = u; l.n = li + 1; l.no = u.n + '.' + l.n; l.i = LESSONS.length; LESSONS.push(l); LMAP[l.id] = l; });
});
/* Hội thoại: của từng bài (mã trùng mã bài, u1-l01) và hội thoại chủ đề (u1-c1): mỗi Unit 3 hội thoại tổng hợp theo nghề ERP, PM, Kế toán */
const DLGS = [], DMAP = {}, TOPICS = [];
UNITS.forEach(u => {
  u.C = (typeof TOPIC_DIALOGS !== 'undefined' && TOPIC_DIALOGS[u.id]) || [];
  u.C.forEach((c, ci) => { Object.assign(c, {u, kind:'topic', n:ci + 1, no:'Unit ' + u.n + ' · ' + JOB[c.r].s, les:null}); c.ls = (c.ls || []).filter(id => LMAP[id]); TOPICS.push(c); });
  u.L.forEach(l => { const g = {id:l.id, kind:'lesson', u, les:l, en:l.en, vi:l.vi, r:l.r, sc:l.sc, d:l.d, no:l.no, ls:[l.id]}; l.g = g; DLGS.push(g); DMAP[g.id] = g; });
  u.C.forEach(c => { DLGS.push(c); DMAP[c.id] = c; });
});
/* Mỗi mục luyện tập có một khoá cố định: p:<bài>:<số> cụm từ, v:<bài>:<số> từ vựng, l:<hội thoại>:<số> câu thoại, t:<bài> bài nói, c:<mã> từ riêng */
const ITEM = {};
let VOCAB = [];
LESSONS.forEach(l => {
  l.p.forEach((p, i) => { ITEM['p:' + l.id + ':' + i] = {k:'p:' + l.id + ':' + i, kind:'p', en:p[0], vi:p[1], l}; });
  l.w.forEach((w, i) => { ITEM['v:' + l.id + ':' + i] = {k:'v:' + l.id + ':' + i, kind:'v', en:w[0], vi:w[1], job:w[2], ex:w[3], exv:w[4], l}; });
  ITEM['t:' + l.id] = {k:'t:' + l.id, kind:'t', en:l.s.a, vi:l.s.v, l};
});
DLGS.forEach(g => g.d.l.forEach((x, i) => { ITEM['l:' + g.id + ':' + i] = {k:'l:' + g.id + ':' + i, kind:'l', en:x[1], vi:x[2], who:x[0], l:g.les, g}; }));
function rebuild(){
  Object.keys(ITEM).forEach(k => { if(k.startsWith('c:')) delete ITEM[k]; });
  S.words.forEach(c => { ITEM['c:' + c.id] = {k:'c:' + c.id, kind:'v', en:c.en, vi:c.vi, job:c.job || 'all', ex:c.ex || '', exv:c.exv || '', ipa:c.ipa || '', l:null, custom:1, by:c.by}; });
  VOCAB = Object.values(ITEM).filter(x => x.kind === 'v');
}
const kindName = k => ({p:'cụm từ', v:'từ vựng', l:'câu thoại', t:'bài nói'})[k] || '';

/* ---------- Trạng thái của phiên ---------- */
const S = {booting:true, notice:'', acc:null, first:false, view:'hom-nay', les:null, dlg:null, tab:'p', role:null, res:null, playing:null, plKey:null,
  LQ:null, SP:null, lmode:'w', lsrc:'today', smode:'s', ssrc:'today', vq:'', vjob:'', vunit:'', vnew:0, ljob:'', djob:'', show:{}, ipaq:'',
  fail:0, lockUntil:0, lastU:'', adm:null, admBusy:false, rep:null, repD:null, words:[], defPw:false, edit:null, lastAct:0};
const newDat = () => ({v:1, ipa:1, vi:1, slow:0, les:{}, known:{}, lw:{}, sp:{}, dl:{}, rv:{}, log:{}, hist:[], plan:null, notify:0, notiDay:''});
function fixDat(d){
  d = Object.assign(newDat(), d && typeof d === 'object' ? d : {});
  ['les', 'known', 'lw', 'sp', 'dl', 'rv', 'log'].forEach(k => { if(!d[k] || typeof d[k] !== 'object' || Array.isArray(d[k])) d[k] = {}; });
  if(!Array.isArray(d.hist)) d.hist = [];
  if(d.plan && (typeof d.plan !== 'object' || !Array.isArray(d.plan.days))) d.plan = null;
  return d;
}
let D = newDat();

/* ---------- Lưu trữ: database của trang (bản Claude, dùng chung) hoặc trình duyệt (bản GitHub Pages) ---------- */
const T = {users:'bz_users', prog:'bz_progress', words:'bz_words', logins:'bz_logins', meta:'bz_meta'};
const PFX = 'bizen:';
async function retry(fn){
  try { return await fn(); }
  catch(e){ if(e && e.code === 'unavailable'){ await sleep(400 + Math.random() * 600); return await fn(); } throw e; }
}
const Store = {
  mode:'local', db:null, uid:null, owner:false, mem:{},
  async init(){
    try {
      if(!window.claude || typeof window.claude.use !== 'function') return;
      const late = new Promise(r => setTimeout(() => r(null), 11000));
      const db = await Promise.race([window.claude.use('db'), late]);
      if(!db) return;
      const user = await Promise.race([window.claude.use('user'), late]);
      const id = user ? await user.id() : null;
      if(!id) return;
      this.db = db; this.uid = id; this.mode = 'cloud';
      try { this.owner = !!(await user.isOwner()); } catch(e){ this.owner = false; }
    } catch(e){ this.mode = 'local'; }
  },
  lk:(c, id) => PFX + c + '/' + id,
  lget(c, id){ const k = this.lk(c, id); try { const v = localStorage.getItem(k); if(v) return JSON.parse(v); } catch(e){} return this.mem[k] ? JSON.parse(this.mem[k]) : null; },
  lset(c, id, o){ const k = this.lk(c, id), s = JSON.stringify(o); this.mem[k] = s; try { localStorage.setItem(k, s); } catch(e){} },
  ldel(c, id){ const k = this.lk(c, id); delete this.mem[k]; try { localStorage.removeItem(k); } catch(e){} },
  llist(c){
    const p = PFX + c + '/', out = {}, add = (k, v) => { try { out[k.slice(p.length)] = JSON.parse(v); } catch(e){} };
    Object.keys(this.mem).forEach(k => { if(k.startsWith(p)) add(k, this.mem[k]); });
    try { for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(k && k.startsWith(p)) add(k, localStorage.getItem(k)); } } catch(e){}
    return Object.keys(out).map(id => ({id, data:out[id]}));
  },
  async get(c, id){
    if(this.mode === 'cloud'){ try { const s = await retry(() => this.db.collection(c).doc(id).get()); return s.exists ? clone(s.data()) : null; } catch(e){ this.fallback(e); } }
    return this.lget(c, id);
  },
  async set(c, id, o){
    if(this.mode === 'cloud'){ try { await retry(() => this.db.collection(c).doc(id).set(o)); return; } catch(e){ this.fallback(e); } }
    this.lset(c, id, o);
  },
  async del(c, id){
    if(this.mode === 'cloud'){ try { await retry(() => this.db.collection(c).doc(id).delete()); return; } catch(e){ this.fallback(e); } }
    this.ldel(c, id);
  },
  async list(c){
    if(this.mode === 'cloud'){
      try {
        const snap = await retry(() => this.db.collection(c).get());
        return (snap && Array.isArray(snap.docs) ? snap.docs : []).map(d => ({id:String(d.id), data:clone(typeof d.data === 'function' ? d.data() : d.data)}));
      } catch(e){ this.fallback(e); }
    }
    return this.llist(c);
  },
  fallback(e){
    this.mode = 'local';
    S.notice = e && e.code === 'quota_exceeded' ? 'Kho lưu trữ đã đầy, dữ liệu mới đang được lưu tạm trên máy này.' : 'Chưa lưu được vào dữ liệu chung (tài khoản Claude này có thể chỉ có quyền xem). Dữ liệu đang được lưu tạm trên máy này.';
    const n = document.getElementById('notice'); if(n){ n.textContent = S.notice; n.hidden = false; }
  }
};
const WQ = {};
function persist(c, id, obj, delay){
  const name = c + '/' + id, q = WQ[name] || (WQ[name] = {c, id, t:null, busy:false, next:null});
  q.next = clone(obj); clearTimeout(q.t);
  q.t = setTimeout(() => drain(name), delay == null ? 800 : delay);
}
async function drain(name){
  const q = WQ[name]; if(!q || q.busy || !q.next) return;
  const o = q.next; q.next = null; q.busy = true;
  try { await Store.set(q.c, q.id, o); } catch(e){} finally { q.busy = false; if(q.next) drain(name); }
}
const flushAll = () => Promise.all(Object.keys(WQ).map(n => { clearTimeout(WQ[n].t); return drain(n); }));
window.addEventListener('pagehide', () => { flushAll(); });
document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'hidden') flushAll(); });
const save = d => { if(S.acc) persist(T.prog, S.acc.u, D, d); };
const saveAcc = () => { if(S.acc) persist(T.users, S.acc.u, S.acc, 0); };
const logEv = (u, ev) => { Store.set(T.logins, u + '_' + Date.now().toString(36), {u, ev, at:Date.now()}).catch(() => {}); };

/* ---------- Phân quyền: vai trò và quyền. Quyền cơ bản ai cũng có; quyền admin chỉ tài khoản quản trị có ---------- */
const PERMS = [
  ['learn.view', 'Học bài', 'Bài học, từ vựng, phát âm', 'base'],
  ['practice.do', 'Luyện nghe, luyện nói', 'Luyện tập, đóng vai hội thoại', 'base'],
  ['plan.own', 'Kế hoạch và nhắc học', 'Lập kế hoạch của mình, tải lịch nhắc học', 'base'],
  ['report.own', 'Xem báo cáo của mình', 'Tiến độ, lịch sử luyện tập của mình', 'base'],
  ['report.all', 'Xem báo cáo của mọi người', 'Báo cáo từng người, bảng tài khoản, lịch sử đăng nhập', ''],
  ['user.create', 'Tạo tài khoản', 'Tạo tài khoản học viên', ''],
  ['user.reset_password', 'Đặt lại mật khẩu', 'Đặt lại mật khẩu của học viên', ''],
  ['user.lock', 'Khoá, mở khoá tài khoản', 'Tạm khoá tài khoản học viên', ''],
  ['user.delete', 'Xoá tài khoản', 'Xoá tài khoản học viên cùng tiến độ', ''],
  ['content.manage', 'Thêm từ vựng riêng', 'Thuật ngữ riêng của công ty, dự án', ''],
  ['data.backup', 'Sao lưu và khôi phục', 'Tải file sao lưu, khôi phục từ file', ''],
  ['role.assign', 'Phân quyền', 'Đổi vai trò người dùng, sửa quyền của từng vai trò', 'admin'],
  ['system.admin', 'Quản trị hệ thống', 'Tài khoản hệ thống, không xoá, không khoá được', 'admin']];
const PMAP = Object.fromEntries(PERMS.map(p => [p[0], p]));
const ROLE = {admin:'Quản trị', manager:'Quản lý', learner:'Học viên'};
const DEF_RP = {manager:['report.all', 'user.create', 'user.reset_password', 'user.lock', 'content.manage', 'data.backup'], learner:[]};
let RP = clone(DEF_RP);
const ADMIN_U = 'admin', ADMIN_PW = '133456';
const isSys = a => !!a && a.u === ADMIN_U;
const roleOf = a => !a ? 'learner' : a.role === 'admin' || isSys(a) ? 'admin' : a.role === 'manager' ? 'manager' : 'learner';
function canRole(role, p){
  const P = PMAP[p]; if(!P) return false;
  if(role === 'admin') return true;
  if(P[3] === 'base') return true;
  if(P[3] === 'admin') return false;
  return (RP[role] || []).includes(p);
}
const can = p => !!S.acc && canRole(roleOf(S.acc), p);
/* Người có quyền quản lý tài khoản chỉ tác động lên học viên; admin tác động lên mọi người trừ tài khoản hệ thống của chính mình */
const canActOn = (p, a) => can(p) && !!a && !isSys(a) && a.u !== S.acc.u && (roleOf(S.acc) === 'admin' || roleOf(a) === 'learner');
const anyAdmin = () => ['report.all', 'user.create', 'user.reset_password', 'user.lock', 'user.delete', 'data.backup', 'role.assign'].some(can);

/* ---------- Đăng nhập: mật khẩu băm PBKDF2, phiên nhớ trên máy ---------- */
const SESS = PFX + 'session';
const sessGet = () => { try { return JSON.parse(localStorage.getItem(SESS) || 'null'); } catch(e){ return null; } };
const sessSet = u => { try { if(u) localStorage.setItem(SESS, JSON.stringify({u, at:Date.now()})); else localStorage.removeItem(SESS); } catch(e){} };
const b64 = a => btoa(String.fromCharCode.apply(null, Array.from(a)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function pwHash(pw, salt, it){
  if(!(window.crypto && crypto.subtle)) throw new Error('nocrypto');
  const sb = salt ? unb64(salt) : crypto.getRandomValues(new Uint8Array(16)), n = it || 120000;
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({name:'PBKDF2', salt:sb, iterations:n, hash:'SHA-256'}, k, 256);
  return {salt:b64(sb), hash:b64(new Uint8Array(bits)), it:n};
}
async function pwCheck(pw, acc){ try { if(!acc || !acc.salt) return false; return (await pwHash(pw, acc.salt, acc.it)).hash === acc.hash; } catch(e){ return false; } }
const cleanName = s => String(s || '').normalize('NFC').trim().replace(/\s+/g, ' ');
const normU = s => cleanName(s).toLowerCase();
const validU = u => /^[a-z0-9._-]{2,30}$/.test(u);
const MSG_U = 'Tên đăng nhập 2 đến 30 ký tự: chữ không dấu, số, dấu chấm, gạch (ví dụ: ly.nguyen).';
const pubAcc = a => ({u:a.u, name:a.name, role:a.role, job:a.job, status:a.status, created:a.created, last:a.last, logins:a.logins});
const initials = n => { const p = cleanName(n).split(' ').filter(Boolean); return ((p.length > 1 ? p[0][0] + p[p.length - 1][0] : (p[0] || '?').slice(0, 2))).toUpperCase(); };
const avTint = u => { let h = 0; for(const c of String(u)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 6; };
const avatar = (a, cls) => '<span class="av ' + (cls || '') + '" style="--tint:var(--t' + avTint(a.u) + ')" aria-hidden="true">' + esc(initials(a.name || a.u)) + '</span>';

/* ---------- Ngày ---------- */
const pad2 = n => ('0' + n).slice(-2);
const ymd = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const today = () => ymd(new Date());
const addDays = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
const dow = s => new Date(s + 'T00:00:00').getDay();
const vnDate = s => s.slice(8, 10) + '/' + s.slice(5, 7);
const vnFull = s => s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4);
const WD = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const WDS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const dateVN = () => { const n = new Date(); return WD[n.getDay()] + ', ngày ' + n.getDate() + ' tháng ' + (n.getMonth() + 1); };
const nowHM = () => { const n = new Date(); return pad2(n.getHours()) + ':' + pad2(n.getMinutes()); };
const fmtT = t => { const x = new Date(t); return pad2(x.getDate()) + '/' + pad2(x.getMonth() + 1) + ' ' + pad2(x.getHours()) + ':' + pad2(x.getMinutes()); };
const mins = sec => Math.round((sec || 0) / 60);
function shuffle(a, r){ r = r || Math.random; a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- Ghi tiến độ ---------- */
/* act: một hoạt động học; cộng thời gian học nếu hoạt động trước cách chưa quá 5 phút */
function act(n){
  const d = today(), L = D.log[d] || (D.log[d] = {a:0, sec:0}), t = Date.now();
  L.a += n || 1;
  const gap = t - (S.lastAct || 0);
  L.sec = (L.sec || 0) + (gap > 0 && gap < 300000 ? gap / 1000 : 20);
  S.lastAct = t; save();
}
function tally(k, ok){ const s = D.lw[k] || (D.lw[k] = {n:0, c:0}); s.n++; if(ok) s.c++; s.t = Date.now(); }
function spRec(k, st){ const s = D.sp[k] || (D.sp[k] = {n:0, b:0}); s.n++; s.b = Math.max(s.b, st); s.l = st; s.t = Date.now(); act(); }
function hist(k, m, s, sc, n){ D.hist.unshift({t:Date.now(), k, m, s, sc, n}); if(D.hist.length > 60) D.hist.length = 60; save(); }
function streak(d){
  d = d || D;
  let x = today(), n = 0;
  if(!(d.log[x] && d.log[x].a > 0)) x = addDays(x, -1);
  while(d.log[x] && d.log[x].a > 0){ n++; x = addDays(x, -1); }
  return n;
}
function lastDay(d){ const ks = Object.keys(d.log || {}).filter(k => d.log[k] && d.log[k].a > 0).sort(); return ks.length ? ks[ks.length - 1] : ''; }
const lesDone = (d, id) => !!(d.les[id] && d.les[id].done);
const stepDone = (d, id, k) => !!(d.les[id] && d.les[id][k]);
const doneCount = d => LESSONS.filter(l => lesDone(d, l.id)).length;
function markStep(id, k, quiet){
  const L = D.les[id] || (D.les[id] = {});
  if(L[k]) return false;
  L[k] = Date.now();
  if(!L.done && STEPS.every(s => L[s[0]])){ L.done = Date.now(); act(3); if(!quiet) toast('Hoàn thành bài ' + LMAP[id].no + '. Giỏi lắm!'); }
  save(); return true;
}
/* Mục cần ôn: nghe sai nhiều hoặc nói chưa đạt 2 sao */
function reviewItems(d){
  d = d || D;
  const out = [];
  Object.keys(ITEM).forEach(k => {
    const it = ITEM[k], l = d.lw[k], s = d.sp[k];
    let bad = 0;
    if(l && l.n && l.c / l.n < 0.67) bad += l.n - l.c;
    if(s && s.n && s.b < 2) bad += 1;
    if(bad) out.push({it, bad, l, s});
  });
  return out.sort((a, b) => b.bad - a.bad);
}

/* ---------- Giọng đọc: giọng Claude khi có, không thì giọng của trình duyệt ---------- */
let TTS = null, TTS_OFF = false, DICT = null, DICT_OFF = false, REC = null;
const SS = window.speechSynthesis || null;
let VOICES = [];
const loadV = () => { try { VOICES = SS ? SS.getVoices() : []; } catch(e){ VOICES = []; } };
if(SS){ loadV(); try { SS.addEventListener('voiceschanged', loadV); } catch(e){} }
const BADV = /\b(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Deranged|Hysterical|Junior|Ralph|Grandma|Grandpa|Rocko|Shelley)\b|eloquence|novelty/i;
/* v = 0 giọng chính; v = 1 giọng thứ hai cho vai A trong hội thoại (khác giọng chính nếu máy có) */
function pickVoice(v){
  const en = VOICES.filter(x => /^en[-_]/i.test(x.lang) && !BADV.test(x.name + ' ' + (x.voiceURI || ''))), us = en.filter(x => /en[-_]US/i.test(x.lang));
  const pref = us.find(x => /Samantha|Google US|Aria|Jenny|Ava|Allison|Natural|Zira/i.test(x.name)) || us.find(x => /Enhanced|Premium|Siri/i.test(x.name + ' ' + (x.voiceURI || ''))) || us[0] ||
    en.find(x => /Daniel|Karen|Moira|Tessa|Serena|Kate|Google UK/i.test(x.name)) || en[0] || null;
  if(v !== 1 || !pref) return pref;
  const alt = us.find(x => x !== pref && /Alex|Fred|Guy|Davis|Tom|Aaron|Daniel|Male|Google UK English Male|Andrew|Brian|Christopher|Eric/i.test(x.name)) || us.find(x => x !== pref) || en.find(x => x !== pref);
  return alt || pref;
}
const canSay = () => !!((TTS && !TTS_OFF) || SS);
const VNAME = ['airy', 'buttery', 'rounded'];
let playTok = 0;
function markPl(k){
  S.plKey = k || null;
  document.querySelectorAll('.on[data-pl]').forEach(x => x.classList.remove('on'));
  if(k) document.querySelectorAll('[data-pl="' + (window.CSS && CSS.escape ? CSS.escape(k) : k) + '"]').forEach(x => x.classList.add('on'));
}
function stopSay(){
  playTok++;
  try { if(SS) SS.cancel(); } catch(e){}
  try { if(TTS) TTS.stop(); } catch(e){}
  const was = S.playing; S.playing = null; markPl(null);
  if(was) paintAgain();
}
function sayOne(text, v, slow){
  const rate = slow || D.slow ? 0.75 : 0.95;
  if(TTS && !TTS_OFF){
    return TTS.speak(text, {language:'en', rate, voice:VNAME[v || 0]}).then(() => true, e => {
      const c = e && e.code;
      if(c === 'not_granted') TTS_OFF = true;
      if(c === 'viewer_stopped' || c === 'cancelled') return false;
      if(c === 'busy') return sleep(600).then(() => TTS.speak(text, {language:'en', rate, voice:VNAME[v || 0]})).then(() => true, () => SS ? ssSay(text, v, rate) : false);
      return SS ? ssSay(text, v, rate) : false;
    });
  }
  return SS ? ssSay(text, v, rate) : Promise.resolve(false);
}
/* Sau khi dùng micro, giọng đọc trên điện thoại hay bị kẹt: giữ tham chiếu câu đang đọc, đọc lại một lần nếu không bắt đầu, luôn có hạn chờ */
let ssU = null, needKick = false, recEndAt = 0, silentURL = '';
const AS = navigator.audioSession || null;
const asSet = t => { try { if(AS && AS.type !== t) AS.type = t; } catch(e){} };
function silentWav(){
  if(silentURL) return silentURL;
  const n = 1600, b = new Uint8Array(44 + n), dv = new DataView(b.buffer), w = (o, x) => { for(let i = 0; i < x.length; i++) b[o + i] = x.charCodeAt(i); };
  w(0, 'RIFF'); dv.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
  dv.setUint32(24, 8000, true); dv.setUint32(28, 8000, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true); w(36, 'data'); dv.setUint32(40, n, true); b.fill(128, 44);
  try { silentURL = URL.createObjectURL(new Blob([b], {type:'audio/wav'})); } catch(e){ silentURL = ''; }
  return silentURL;
}
function kickAudio(){
  if(!needKick) return;
  needKick = false; asSet('playback');
  try { const u = silentWav(); if(u){ const a = new Audio(u); a.volume = 0.01; const p = a.play(); if(p && p.catch) p.catch(() => {}); } } catch(e){}
}
function ssSay(text, v, rate){
  return new Promise(res => {
    let done = false, started = false, tries = 0, wd1 = 0, wd2 = 0, cur = null;
    const fin = ok => { if(done) return; done = true; clearTimeout(wd1); clearTimeout(wd2); res(ok); };
    const go = () => {
      if(done) return;
      try {
        if(!VOICES.length) loadV();
        try { if(SS.paused) SS.resume(); } catch(e){}
        const u = new SpeechSynthesisUtterance(text), vo = pickVoice(v);
        if(vo){ u.voice = vo; u.lang = vo.lang; } else u.lang = 'en-US';
        u.rate = rate; u.pitch = v === 1 && (!vo || vo === pickVoice(0)) ? 0.85 : 1; u.volume = 1;
        u.onstart = () => { if(u !== cur) return; started = true; clearTimeout(wd1); };
        u.onend = () => { if(u === cur) fin(true); };
        u.onerror = e => { if(u !== cur) return; const c = e && e.error; if(c === 'interrupted' || c === 'canceled') return fin(false); if(!started && tries < 1){ tries++; cur = null; clearTimeout(wd1); setTimeout(go, 250); } else fin(false); };
        cur = u; ssU = u;
        SS.speak(u);
        clearTimeout(wd1); clearTimeout(wd2);
        wd1 = setTimeout(() => { if(started || done) return; cur = null; try { SS.cancel(); } catch(e){} if(tries < 1){ tries++; setTimeout(go, 300); } else fin(false); }, 2500);
        wd2 = setTimeout(() => { try { if(ssU === u) SS.cancel(); } catch(e){} fin(true); }, 6000 + text.length * 110);
      } catch(e){ fin(false); }
    };
    let busy = false; try { busy = SS.speaking || SS.pending; } catch(e){}
    if(busy || Date.now() - recEndAt < 1500){ try { SS.cancel(); } catch(e){} setTimeout(go, 220); } else go();
  });
}
/* true: đã đọc xong; false: máy không đọc được; null: bị dừng giữa chừng */
async function sayList(lines, tag){
  stopSay(); kickAudio();
  const tok = playTok;
  if(tag){ S.playing = tag; paintAgain(); }
  let any = false;
  for(let i = 0; i < lines.length; i++){
    if(tok !== playTok) return null;
    markPl(lines[i].k);
    const r = await sayOne(lines[i].t, lines[i].v, lines[i].slow);
    if(tok !== playTok) return null;
    if(r) any = true; else if(!canSay()) break;
    if(i < lines.length - 1) await sleep(lines[i].gap || 380);
  }
  if(tok === playTok){ markPl(null); if(S.playing){ S.playing = null; paintAgain(); } }
  return any;
}
const say = (t, k, v, slow) => sayList([{t, k, v, slow}]);

/* ---------- Nói: chuyển giọng nói thành chữ rồi so với câu mẫu ---------- */
const dictOK = () => !!DICT && !DICT_OFF;
const IN_CLAUDE = !!(window.claude && typeof window.claude.use === 'function');
const UA = navigator.userAgent || '';
const IOS = /iPad|iPhone|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
const IOS_OTHER = IOS && /CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\/|YaBrowser|DuckDuckGo|Zalo|FBAN|FBAV|FB_IAB|Instagram|Line\/|Messenger|TikTok|MicroMessenger/i.test(UA);
const STANDALONE = (() => { try { return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; } catch(e){ return false; } })();
let DICT_WHY = '';
const PAGES_URL = 'https://nguyenlykt305-ops.github.io/business-english/';
function webDict(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!SR || !window.isSecureContext) return null;
  const h = {p:null, f:null, s:null};
  let rec = null;
  return {
    onPartial(fn){ h.p = fn; }, onFinal(fn){ h.f = fn; }, onState(fn){ h.s = fn; },
    start(){
      return new Promise((res, rej) => {
        let started = false, err = '';
        try { rec = new SR(); } catch(e){ return rej({code:'unavailable'}); }
        rec.lang = 'en-US'; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
        asSet('play-and-record');
        rec.onstart = () => { started = true; if(h.s) h.s({state:'listening'}); res(); };
        rec.onresult = e => {
          let fin = '', part = '';
          for(let i = e.resultIndex; i < e.results.length; i++){ const r = e.results[i]; if(r.isFinal) fin += r[0].transcript; else part += r[0].transcript; }
          if(part && h.p) h.p({text:part});
          if(fin && h.f) h.f({text:fin});
        };
        rec.onerror = e => { err = e.error === 'not-allowed' ? 'not_granted' : e.error === 'service-not-allowed' ? 'no_service' : (e.error || 'error'); if(!started) rej({code:err}); };
        rec.onend = () => { const r = rec; rec = null; if(r){ r.onresult = r.onerror = r.onend = r.onstart = null; } recEndAt = Date.now(); needKick = true; asSet('playback'); if(started && h.s) h.s({state:'idle', reason:err || 'stopped'}); };
        try { rec.start(); } catch(e){ rej({code:'unavailable'}); }
      });
    },
    stop(){ try { if(rec) rec.stop(); } catch(e){ try { rec.abort(); } catch(x){} } return Promise.resolve(); }
  };
}
function bindDict(){
  try {
    DICT.onPartial(({text}) => { if(REC){ REC.partial = text || ''; recPaint(); } });
    DICT.onFinal(({text}) => { if(REC){ REC.final += (REC.final ? ' ' : '') + (text || ''); REC.partial = ''; recPaint(); clearTimeout(REC.t2); REC.t2 = setTimeout(recStop, 900); } });
    DICT.onState(({state, reason}) => { if(reason === 'not_granted' || reason === 'no_service') micOff(reason); if(state === 'idle'){ recEndAt = Date.now(); needKick = true; } if(!REC) return; if(state === 'listening') recOn(REC); else if(state === 'idle'){ if(REC.on && !DICT_OFF) recDone(); else { REC = null; render(); } } });
  } catch(e){ DICT = null; }
}
function recStop(){ try { const p = DICT && DICT.stop(); if(p && p.catch) p.catch(() => {}); } catch(e){} }
function recStart(text, key, free){
  if(!dictOK()) return;
  if(REC){ if(REC.key === key){ recStop(); return; } recStop(); }
  stopSay();
  REC = {text, key, free:!!free, final:'', partial:'', on:false};
  let p;
  try { p = DICT.start(); } catch(e){ REC = null; toast('Chưa bật được micro. Thử lại nhé.'); return; }
  const r0 = REC;
  Promise.resolve(p).then(() => { if(REC === r0) recOn(r0); }, e => {
    const c = e && e.code;
    if(REC === r0){ clearTimeout(r0.t1); REC = null; }
    if(c === 'not_granted' || c === 'no_service') micOff(c);
    else if(c !== 'dismissed') toast('Chưa bật được micro. Thử lại nhé.');
    render();
  });
  REC.t1 = setTimeout(() => { if(REC !== r0 || r0.on) return; recStop(); REC = null; micOff('timeout'); render(); }, 12000);
  S.res = null; render();
}
function recOn(r){
  if(r.on) return;
  r.on = true; clearTimeout(r.t1);
  const lim = Math.min(30000, 6000 + String(r.text || '').split(' ').length * 700);
  r.t1 = setTimeout(() => { recStop(); setTimeout(() => { if(REC === r) recDone(); }, 1500); }, lim);
}
function micOff(why){
  DICT_OFF = true; DICT_WHY = why;
  toast((why === 'not_granted' ? 'Micro chưa được cho phép. ' : 'Micro chưa dùng được ở đây. ') + 'Xem cách bật ngay dưới nút nói.');
}
function micHint(){
  const url = IN_CLAUDE ? PAGES_URL : location.href.split('#')[0];
  const copy = '<button type="button" class="btn sm" data-act="copy-url" data-u="' + esc(url) + '">' + I.copy + 'Chép đường dẫn</button>';
  const retry = DICT && DICT_OFF ? '<button type="button" class="btn sm" data-act="mic-retry">' + I.mic + 'Thử lại micro</button>' : '';
  let t, b = '';
  if(IN_CLAUDE) t = 'Trong Claude, micro chỉ dùng được trên máy tính (Chrome, Edge hoặc ứng dụng Claude). Trên điện thoại, mở <a href="' + PAGES_URL + '" target="_blank" rel="noopener">bản trên GitHub</a> để luyện nói (iPhone, iPad mở bằng Safari).';
  else if(DICT_WHY === 'other'){ t = 'Trên iPhone, iPad, micro chỉ nghe được khi mở trang bằng Safari. Chép đường dẫn rồi dán vào Safari.'; b = copy; }
  else if(IOS && STANDALONE && (DICT_WHY === 'no_service' || DICT_WHY === 'timeout')){ t = 'Khi mở từ biểu tượng ngoài màn hình chính, iPhone, iPad chưa cho dùng micro. Mở trang bằng Safari để luyện nói.'; b = copy + retry; }
  else if(DICT_WHY === 'no_service'){ t = IOS ? 'Máy chưa bật Đọc chính tả: Cài đặt › Cài đặt chung › Bàn phím › Đọc chính tả, rồi bấm Thử lại micro.' : 'Máy chưa bật dịch vụ nhận giọng nói. Thử lại sau.'; b = retry; }
  else if(DICT_WHY === 'not_granted'){ t = IOS ? 'Safari chưa được dùng micro: Cài đặt › Safari › Micrô (máy mới: Cài đặt › Ứng dụng › Safari › Micrô), chọn Hỏi hoặc Cho phép, rồi bấm Thử lại micro.' : 'Trình duyệt chưa được dùng micro. Bấm biểu tượng cạnh địa chỉ trang, cho phép Micro, rồi bấm Thử lại micro.'; b = retry; }
  else if(DICT_WHY === 'timeout'){ t = IOS ? 'Micro chưa bật được. Kiểm tra Safari đã được dùng micro và máy đã bật Đọc chính tả, rồi bấm Thử lại micro.' : 'Micro chưa chạy được trên trình duyệt này. Thử Chrome hoặc Edge.'; b = (IOS ? copy : '') + retry; }
  else t = IOS ? 'Safari trên máy này chưa nghe được giọng nói (cần iOS 14.5 trở lên).' : 'Trình duyệt này chưa nghe được giọng nói. Dùng Chrome hoặc Edge trên máy tính, Chrome trên Android, Safari trên iPhone, iPad.';
  return '<p class="hint">' + t + ' Bạn vẫn nói theo mẫu rồi tự chấm:</p>' + (b ? '<div class="row">' + b + '</div>' : '');
}
function recPaint(){ const el = document.getElementById('rec-live'); if(el && REC) el.textContent = (REC.final + ' ' + REC.partial).trim() || 'Đang nghe… nói to, rõ từng từ.'; }
function recDone(){
  const r = REC; REC = null; clearTimeout(r.t1); clearTimeout(r.t2);
  const heard = (r.final + ' ' + r.partial).trim(), st = score(r.text, heard);
  S.res = {key:r.key, st, heard, cov:coverage(r.text, heard), free:r.free};
  spRec(r.key, st);
  render();
  onSpoken(r.key, st);
}
/* Chuẩn hoá để so: chữ thường, số 0–100 thành chữ, % thành percent, chữ cái rời (u a t) gộp lại, bỏ dấu */
const NUMW = (() => {
  const a = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),
    t = ',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(','), m = {};
  for(let n = 0; n <= 100; n++) m[n] = n < 20 ? a[n] : n === 100 ? 'one hundred' : t[Math.floor(n / 10)] + (n % 10 ? ' ' + a[n % 10] : '');
  return m;
})();
const normT = s => String(s || '').replace(/’/g, "'").replace(/%/g, ' percent').replace(/\b(\d+)(st|nd|rd|th)\b/g, '$1').toLowerCase()
  .replace(/\b\d+\b/g, m => NUMW[m] || m).replace(/\bok\b/g, 'okay').replace(/-/g, ' ').replace(/[^a-z0-9' ]+/g, ' ').replace(/'/g, '')
  .replace(/\b(?:[a-z] ){1,5}[a-z]\b/g, m => m.replace(/ /g, '')).replace(/\s+/g, ' ').trim();
function lev(a, b){ const m = a.length, n = b.length; if(!m || !n) return m || n; let p = Array.from({length:n + 1}, (x, j) => j); for(let i = 1; i <= m; i++){ const c = [i]; for(let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }
const sim = (a, b) => 1 - lev(a, b) / Math.max(a.length, b.length, 1);
function score(target, heard){
  const Tg = normT(target).split(' ').filter(Boolean), H = normT(heard).split(' ').filter(Boolean);
  if(!H.length || !Tg.length) return 0;
  let r;
  if(Tg.length <= 2){
    const t = Tg.join(' '); r = sim(t, H.join(' '));
    for(let i = 0; i + Tg.length <= H.length; i++) r = Math.max(r, sim(t, H.slice(i, i + Tg.length).join(' ')));
  } else r = Tg.filter(w => H.some(h => sim(w, h) >= 0.75)).length / Tg.length;
  return r >= 0.85 ? 3 : r >= 0.6 ? 2 : r >= 0.35 ? 1 : 0;
}
/* Từng từ của câu mẫu: đã nghe thấy hay chưa (để tô màu chỗ cần luyện thêm) */
function coverage(target, heard){
  const H = normT(heard).split(' ').filter(Boolean);
  return String(target).split(/\s+/).filter(Boolean).map(w => { const n = normT(w); return {w, ok:!n || n.split(' ').every(x => H.some(h => sim(x, h) >= 0.75))}; });
}
const MSG = ['Chưa nghe rõ. Nghe mẫu rồi nói lại chậm và to hơn.', 'Gần được rồi. Chú ý các từ tô xám rồi nói lại.', 'Tốt lắm! Nói lại một lần nữa cho trôi chảy.', 'Xuất sắc! Phát âm rất rõ.'];
let tT = 0;
function toast(m){ const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 3600); }
function ask(o){
  return new Promise(res => {
    const m = document.createElement('div'); m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="panel mbox"><h2>' + esc(o.title) + '</h2>' + (o.text ? '<p>' + esc(o.text) + '</p>' : '') +
      (o.input ? '<label class="fld" for="m-in">' + esc(o.input) + '<input id="m-in" type="' + (o.pw ? 'password' : 'text') + '" autocomplete="new-password" maxlength="60"></label><p class="err" role="alert"></p>' : '') +
      (o.area ? '<textarea readonly>' + esc(o.area) + '</textarea>' : '') +
      '<div class="row end"><button type="button" class="btn ghost" data-m="0">' + esc(o.cancel || 'Thôi') + '</button>' + (o.copy ? '<button type="button" class="btn" data-m="c">Sao chép</button>' : '') +
      '<button type="button" class="btn ' + (o.danger ? 'danger' : 'pri') + '" data-m="1">' + esc(o.ok || 'Đồng ý') + '</button></div></div>';
    document.body.appendChild(m);
    const inp = m.querySelector('#m-in');
    (inp || m.querySelector('[data-m="1"]')).focus();
    const close = v => { m.remove(); document.removeEventListener('keydown', kd, true); res(v); };
    const okv = () => {
      if(!inp) return close(true);
      if(o.check){ const e = o.check(inp.value); if(e){ m.querySelector('.err').textContent = e; return; } }
      close(inp.value);
    };
    const kd = e => { if(e.key === 'Escape'){ e.stopPropagation(); close(false); } else if(e.key === 'Enter' && inp && e.target === inp){ e.preventDefault(); okv(); } };
    document.addEventListener('keydown', kd, true);
    m.addEventListener('click', async e => {
      if(e.target === m) return close(false);
      const b = e.target.closest('[data-m]'); if(!b) return;
      if(b.dataset.m === 'c'){ try { await navigator.clipboard.writeText(o.copy); b.textContent = 'Đã sao chép'; } catch(x){ b.textContent = 'Hãy tự chép'; } return; }
      if(b.dataset.m === '1') okv(); else close(false);
    });
  });
}
async function saveFile(name, data, mime){
  if(IN_CLAUDE){
    let dl = null; try { dl = await window.claude.use('downloads'); } catch(e){ dl = null; }
    if(!dl) return 'fail';
    try { await dl.save({filename:name, data:data instanceof Blob ? data : new Blob([data], {type:mime})}); return 'saved'; }
    catch(e){ const c = e && e.code; return c === 'declined' ? 'declined' : c === 'rate_limited' ? 'busy' : 'fail'; }
  }
  try {
    const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], {type:mime}));
    const l = document.createElement('a'); l.href = u; l.download = name; document.body.appendChild(l); l.click(); l.remove();
    setTimeout(() => URL.revokeObjectURL(u), 15000); return 'saved';
  } catch(e){ return 'fail'; }
}
const SAVE_MSG = {declined:'Bạn đã huỷ lưu file.', busy:'Đang lưu file khác, thử lại sau vài giây.', fail:'Chưa lưu được file trên máy này.'};
