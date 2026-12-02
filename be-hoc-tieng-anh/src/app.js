{
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const I = {
  copy:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 5.5v-.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  spk:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 9.2v5.6h4l5.2 4.2V5L7.5 9.2h-4z" fill="currentColor"/><path d="M16 8.6a4.6 4.6 0 0 1 0 6.8M18.6 6a8.2 8.2 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  mic:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5v3.5M8.5 21h7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  star:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17l-5.6 3 1.1-6.2L2.9 9.4l6.3-.9z" fill="currentColor"/></svg>',
  check:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  prev:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  next:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  ear:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="2.5" y="13.5" width="5.5" height="7.5" rx="2.4" fill="currentColor"/><rect x="16" y="13.5" width="5.5" height="7.5" rx="2.4" fill="currentColor"/></svg>',
  img:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4.5" width="18" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="10" r="2" fill="currentColor"/><path d="M4 18l5.5-5 4 3.5 2.5-2 4 3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  sun:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  abc:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 19L7.5 5 12 19M4.6 14.5h5.8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 10.5c1.2-1 4.5-1.3 5 .9V19M20 14.6c-2.6-.5-5.4.2-5.4 2.3 0 2.3 3.6 2.6 5.4.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  grid:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="2.5" fill="currentColor"/><rect x="13" y="3" width="8" height="8" rx="4" fill="currentColor"/><rect x="3" y="13" width="8" height="8" rx="4" fill="currentColor"/><rect x="13" y="13" width="8" height="8" rx="2.5" fill="currentColor"/></svg>',
  chat:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h11a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3H9l-4 3.5V15H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" fill="currentColor"/><path d="M20 9.5a1 1 0 0 1 1 1V17h-1.5v2.5L16.5 17H12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  chart:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><rect x="4.5" y="12" width="4" height="7" rx="1.5" fill="currentColor"/><rect x="10" y="7" width="4" height="12" rx="1.5" fill="currentColor"/><rect x="15.5" y="3.5" width="4" height="15.5" rx="1.5" fill="currentColor"/></svg>',
  user:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.2" fill="currentColor"/><path d="M4 21c1.5-4.2 4.6-6.2 8-6.2s6.5 2 8 6.2z" fill="currentColor"/></svg>'
};

/* ---------- Trạng thái của phiên ---------- */
const S = {booting:true, notice:'', acc:null, words:[], first:false, view:'hom-nay', letter:'a', topic:null, dlg:null, hi:0, ctx:[], fc:null, role:null,
  LQ:null, SP:null, lmode:'w', lsrc:'', smode:'w', ssrc:'', res:null, playing:null, plKey:null, edit:null,
  fail:0, lockUntil:0, lastU:'', adm:null, admBusy:false, rep:null, repD:null, old:[]};
const newDat = () => ({v:1, stars:0, learned:{}, ipa:1, vi:1, slow:0, lw:{}, sp:{}, dl:{}, log:{}, hist:[]});
function fixDat(d){
  d = Object.assign(newDat(), d && typeof d === 'object' ? d : {});
  ['learned', 'lw', 'sp', 'dl', 'log'].forEach(k => { if(!d[k] || typeof d[k] !== 'object' || Array.isArray(d[k])) d[k] = {}; });
  if(!Array.isArray(d.hist)) d.hist = [];
  return d;
}
let D = newDat();
const isParent = () => !!S.acc && S.acc.role === 'parent';

/* ---------- Nội dung: bài có sẵn + từ của nhà mình ---------- */
const BASE = TOPICS.slice();
const CUSTOM = {id:'nha-minh', en:'Our words', vi:'Từ của nhà mình', e:'🏡', q:'', custom:1, w:[]};
let WORDS = [], WMAP = {}, TMAP = {}, SHOWN = [];
function rebuild(){
  CUSTOM.w = S.words.map(c => [c.en, c.vi, c.pic || '⭐', c.ex || '', c.exv || '', c.id, c.ipa || '']);
  const all = BASE.concat([CUSTOM]);
  WORDS = []; WMAP = {};
  all.forEach((t, ti) => {
    t.tint = ti % 8;
    t.words = t.w.map((r, i) => { const w = {id:t.custom ? 'c-' + r[5] : t.id + '-' + i, en:r[0], vi:r[1], pic:r[2], ex:r[3], exv:r[4], ipa:r[6] || '', t}; WORDS.push(w); WMAP[w.id] = w; return w; });
  });
  TMAP = Object.fromEntries(all.map(t => [t.id, t]));
  SHOWN = all.filter(t => !t.hide);
}
rebuild();
const DMAP = Object.fromEntries(DIALOGS.map(d => [d.id, d]));
const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');
const BUILTIN = WORDS.filter(w => !w.t.hide && !w.t.custom);
const NUMX = w => w.t.id === 'so-dem' && w.en.includes('-');   // twenty-one…: chỉ hiện trong chủ đề Số đếm

/* ---------- Phiên âm (ký hiệu toPhonetics, giống PMP Tự học) ---------- */
const toks = s => String(s).replace(/’/g, "'").match(/[A-Za-z]+(?:['-][A-Za-z]+)*|[^A-Za-z]+/g) || [];
function ipaWord(w){
  const k = w.toLowerCase();
  if(IPA[k]) return IPA[k];
  if(k.includes('-')){ const p = k.split('-').map(x => IPA[x]); if(p.every(Boolean)) return p.join('-'); }
  return null;
}
function ipaOf(text){
  const ts = toks(text), words = ts.filter(t => /^[A-Za-z]/.test(t));
  if(!words.length || words.some(t => !ipaWord(t))) return null;
  const out = ts.map(t => /^[A-Za-z]/.test(t) ? ipaWord(t) : t).join('').replace(/\s+/g, ' ').trim();
  return /[.!?,]/.test(text) || words.length > 3 ? out : '/' + out + '/';
}
function ipaA(text, own){
  const p = own ? '/' + String(own).replace(/^\/|\/$/g, '') + '/' : ipaOf(text);
  return '<a class="ipa' + (p ? '' : ' none') + '" lang="en" href="https://tophonetics.com/" target="_blank" rel="noopener" data-copy="' + esc(text) + '" title="Mở toPhonetics, chữ đã chép sẵn để dán">' + (p ? esc(p) : 'Xem phiên âm') + '</a>';
}

/* ---------- Lưu trữ: database của trang (các bảng dùng chung) hoặc trình duyệt ---------- */
const T = {users:'behoc_users', prog:'behoc_progress', words:'behoc_words', logins:'behoc_logins', meta:'behoc_meta'};
const clone = o => JSON.parse(JSON.stringify(o));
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
  lk:(c, id) => 'behoc2:' + c + '/' + id,
  lget(c, id){ const k = this.lk(c, id); try { const v = localStorage.getItem(k); if(v) return JSON.parse(v); } catch(e){} return this.mem[k] ? JSON.parse(this.mem[k]) : null; },
  lset(c, id, o){ const k = this.lk(c, id), s = JSON.stringify(o); this.mem[k] = s; try { localStorage.setItem(k, s); } catch(e){} },
  ldel(c, id){ const k = this.lk(c, id); delete this.mem[k]; try { localStorage.removeItem(k); } catch(e){} },
  llist(c){
    const p = 'behoc2:' + c + '/', out = {}, add = (k, v) => { try { out[k.slice(p.length)] = JSON.parse(v); } catch(e){} };
    Object.keys(this.mem).forEach(k => { if(k.startsWith(p)) add(k, this.mem[k]); });
    try { for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(k && k.startsWith(p)) add(k, localStorage.getItem(k)); } } catch(e){}
    return Object.keys(out).map(id => ({id, data:out[id]}));
  },
  async get(c, id){
    if(this.mode === 'fb' && FB.db){
      try { const s = await withTO(FB.D.getDoc(fref(c, id)), 8000); const v = s.exists() ? clone(s.data()) : null; if(v) this.lset(c, id, v); else this.ldel(c, id); return v; }
      catch(e){ fbWarn(e); }
    }
    if(this.mode === 'cloud'){ try { const s = await retry(() => this.db.collection(c).doc(id).get()); return s.exists ? clone(s.data()) : null; } catch(e){ this.fallback(e); } }
    return this.lget(c, id);
  },
  async set(c, id, o){
    if(this.mode === 'fb' && FB.db){
      this.lset(c, id, o);
      try { await withTO(FB.D.setDoc(fref(c, id), clone(o)), 6000); } catch(e){ fbWarn(e); }   // mất mạng: Firebase tự gửi lại khi có mạng
      return;
    }
    if(this.mode === 'cloud'){ try { await retry(() => this.db.collection(c).doc(id).set(o)); return; } catch(e){ this.fallback(e); } }
    this.lset(c, id, o);
  },
  async del(c, id){
    if(this.mode === 'fb' && FB.db){
      this.ldel(c, id);
      try { await withTO(FB.D.deleteDoc(fref(c, id)), 6000); } catch(e){ fbWarn(e); }
      return;
    }
    if(this.mode === 'cloud'){ try { await retry(() => this.db.collection(c).doc(id).delete()); return; } catch(e){ this.fallback(e); } }
    this.ldel(c, id);
  },
  async list(c){
    if(this.mode === 'fb' && FB.db){
      try {
        const snap = await withTO(FB.D.getDocs(fcol(c)), 8000), out = snap.docs.map(d => ({id:String(d.id), data:clone(d.data())}));
        const ids = new Set(out.map(x => x.id));
        this.llist(c).forEach(x => { if(!ids.has(x.id)) this.ldel(c, x.id); });
        out.forEach(x => this.lset(c, x.id, x.data));
        return out;
      } catch(e){ fbWarn(e); }
    }
    if(this.mode === 'cloud'){
      try {
        const snap = await retry(() => this.db.collection(c).get());
        return (snap && Array.isArray(snap.docs) ? snap.docs : []).map(d => ({id:String(d.id), data:clone(typeof d.data === 'function' ? d.data() : d.data)}));
      } catch(e){ this.fallback(e); }
    }
    return this.llist(c);
  },
  /* Hồ sơ bé của bản trước (lưu riêng theo tài khoản Claude), để chuyển sang tài khoản đăng nhập */
  async oldGet(n){
    if(this.mode === 'cloud'){ try { const s = await this.db.collection('data/users/' + this.uid).doc(n).get(); return s.exists ? clone(s.data()) : null; } catch(e){ return null; } }
    try { const v = localStorage.getItem('behoc:' + n); return v ? JSON.parse(v) : null; } catch(e){ return null; }
  },
  async oldSet(n, o){
    if(this.mode === 'cloud'){ try { await this.db.collection('data/users/' + this.uid).doc(n).set(o); } catch(e){} return; }
    try { localStorage.setItem('behoc:' + n, JSON.stringify(o)); } catch(e){}
  },
  fallback(e){
    this.mode = 'local';
    S.notice = e && e.code === 'quota_exceeded' ? 'Kho lưu trữ đã đầy, dữ liệu mới đang được lưu tạm trên máy này.' : 'Chưa lưu được lên tài khoản chung (tài khoản Claude này có thể chỉ có quyền xem). Dữ liệu đang được lưu tạm trên máy này.';
    const n = document.getElementById('notice'); if(n){ n.textContent = S.notice; n.hidden = false; }
  }
};
/* ---------- Đồng bộ nhiều máy (bản GitHub Pages, khi có cấu hình Firebase) ----------
   Dữ liệu của gia đình nằm ở fam/<mã gia đình>/<bảng>/<mã>. Mã gia đình là chuỗi ngẫu nhiên 32 ký tự, không hiện trong trang.
   Máy mới lấy mã gia đình từ "hộp chìa khoá" cap/<mã hộp>: mã hộp và khoá giải mã đều tính từ tên đăng nhập + mật khẩu,
   nên chỉ ai đăng nhập đúng mới mở được. Mỗi tài khoản có một hộp, ghi khi tạo tài khoản, đổi mật khẩu hoặc đăng nhập. */
const FB_CFG = typeof FIREBASE_CONFIG === 'object' && FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId ? FIREBASE_CONFIG : null;
const FB = {fam:null, db:null, A:null, D:null, err:'', warned:false};
const FAMK = 'behoc2:fam';
const famGet = () => { try { return localStorage.getItem(FAMK) || null; } catch(e){ return null; } };
const famSet = v => { try { if(v) localStorage.setItem(FAMK, v); else localStorage.removeItem(FAMK); } catch(e){} };
const fref = (c, id) => FB.D.doc(FB.db, 'fam', FB.fam, c, id);
const fcol = c => FB.D.collection(FB.db, 'fam', FB.fam, c);
function withTO(p, ms){ let t; return Promise.race([p, new Promise((_, rej) => { t = setTimeout(() => rej(Object.assign(new Error('timeout'), {code:'timeout'})), ms); })]).finally(() => clearTimeout(t)); }
function fbWarn(e){
  FB.err = (e && e.code) || 'error';
  if(FB.warned) return; FB.warned = true;
  S.notice = 'Chưa kết nối được dữ liệu chung, đang dùng dữ liệu trên máy này. Có mạng lại thì tải lại trang.';
  const n = document.getElementById('notice'); if(n){ n.textContent = S.notice; n.hidden = false; }
}
const fbMsg = () => FB.err === 'auth/operation-not-allowed' || FB.err === 'auth/admin-restricted-operation' ? 'Firebase chưa bật đăng nhập ẩn danh (Authentication › Sign-in method › Anonymous).'
  : FB.err === 'permission-denied' ? 'Firebase từ chối: kiểm tra lại quy tắc bảo mật (Firestore › Rules).'
  : FB.err === 'sdk' ? 'Chưa tải được thư viện Firebase. Kiểm tra mạng rồi thử lại.' : 'Chưa kết nối được Firebase. Kiểm tra mạng rồi thử lại.';
function fbSdk(){
  return new Promise(res => {
    if(window.FBSDK || window.FBSDK_ERR) return res(window.FBSDK || null);
    addEventListener('fbsdk', () => res(window.FBSDK || null), {once:true});
    setTimeout(() => res(window.FBSDK || null), 15000);
  });
}
async function fbConnect(){
  if(FB.db) return true;
  if(!FB_CFG) return false;
  const sdk = await fbSdk(); if(!sdk){ FB.err = 'sdk'; return false; }
  try {
    FB.A = sdk.auth; FB.D = sdk.fs;
    const app = FB.app || (FB.app = sdk.app.initializeApp(FB_CFG, 'behoc'));
    const auth = FB.A.getAuth(app);
    const user = await withTO(new Promise(res => { let off = null, done = false; off = FB.A.onAuthStateChanged(auth, u => { if(done) return; done = true; if(off) off(); res(u); }); if(done && off) off(); }), 8000).catch(() => null);
    if(!user) await withTO(FB.A.signInAnonymously(auth), 10000);
    try { FB.db = FB.D.initializeFirestore(app, {ignoreUndefinedProperties:true, localCache:FB.D.persistentLocalCache({tabManager:FB.D.persistentMultipleTabManager()})}); }
    catch(e){ FB.db = FB.D.getFirestore(app); }
    FB.err = ''; return true;
  } catch(e){ FB.err = (e && e.code) || 'connect'; FB.db = null; return false; }
}
const b64u = a => b64(a).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function capKeys(u, p){
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(normU(u) + '\n' + String(p).normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2', salt:new TextEncoder().encode('be-hoc-tieng-anh/hop-chia-khoa/v1'), iterations:150000, hash:'SHA-256'}, base, 512));
  return {id:b64u(bits.slice(0, 32)), key:await crypto.subtle.importKey('raw', bits.slice(32), 'AES-GCM', false, ['encrypt', 'decrypt'])};
}
async function capWrite(u, p){
  if(!FB.db || !FB.fam) return null;
  try {
    const {id, key} = await capKeys(u, p), iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM', iv}, key, new TextEncoder().encode(FB.fam)));
    await withTO(FB.D.setDoc(FB.D.doc(FB.db, 'cap', id), {v:1, iv:b64(iv), ct:b64(ct), t:Date.now()}), 6000);
    return id;
  } catch(e){ fbWarn(e); return null; }
}
// null: chưa có hộp; undefined: không đọc được (mất mạng, bị từ chối)
async function capRead(u, p){
  const {id, key} = await capKeys(u, p);
  let s; try { s = await withTO(FB.D.getDoc(FB.D.doc(FB.db, 'cap', id)), 8000); } catch(e){ FB.err = (e && e.code) || 'error'; return undefined; }
  if(!s.exists()) return null;
  try { const d = s.data(), pt = await crypto.subtle.decrypt({name:'AES-GCM', iv:unb64(d.iv)}, key, unb64(d.ct)); return {fam:new TextDecoder().decode(pt), id}; }
  catch(e){ return null; }
}
async function capDel(id){ if(id && FB.db) try { await withTO(FB.D.deleteDoc(FB.D.doc(FB.db, 'cap', id)), 6000); } catch(e){} }
// Hộp chìa khoá của tài khoản phải khớp mật khẩu hiện tại: ghi hộp mới, xoá hộp cũ
async function capSync(acc, p){
  if(Store.mode !== 'fb' || !FB.db || !acc) return;
  const id = (await capKeys(acc.u, p)).id;
  if(acc.cap === id) return;
  if(acc.cap) capDel(acc.cap);
  if(await capWrite(acc.u, p)){ acc.cap = id; await Store.set(T.users, acc.u, acc); if(S.acc && S.acc.u === acc.u) S.acc.cap = id; }
}
// Nối máy này vào dữ liệu chung; tài khoản, từ riêng chỉ có trên máy này được gộp lên
async function fbJoin(fam){
  const mine = {}; [T.users, T.prog, T.words, T.logins].forEach(c => { mine[c] = Store.llist(c); });
  FB.fam = fam; famSet(fam); Store.mode = 'fb';
  const remote = new Set((await Store.list(T.users)).map(x => x.id)), rw = new Set((await Store.list(T.words)).map(x => x.id));
  for(const x of mine[T.users]){
    if(remote.has(x.id) || !x.data || !x.data.hash) continue;
    await Store.set(T.users, x.id, x.data);
    const pr = mine[T.prog].find(y => y.id === x.id); if(pr) await Store.set(T.prog, x.id, pr.data);
  }
  for(const x of mine[T.words]) if(!rw.has(x.id)) await Store.set(T.words, x.id, x.data);
  for(const x of mine[T.logins]) await Store.set(T.logins, x.id, x.data);
  const ws = await Store.list(T.words);
  S.words = ws.map(x => x.data).filter(w => w && w.id && w.en).sort((a, b) => (a.at || 0) - (b.at || 0)); rebuild();
  S.fresh = false; S.adm = null;
}
async function fbStatus(){
  if(!FB.fam) return null;
  const us = (await Store.list(T.users)).map(x => x.data).filter(a => a && a.u);
  return {n:us.length, nocap:us.filter(a => !a.cap).map(a => a.name)};
}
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

/* ---------- Đăng nhập: mật khẩu băm PBKDF2, phiên nhớ trên máy ---------- */
const SESS = 'behoc2:session';
const sessGet = () => { try { return JSON.parse(localStorage.getItem(SESS) || 'null'); } catch(e){ return null; } };
const sessSet = u => { try { if(u) localStorage.setItem(SESS, JSON.stringify({u, at:Date.now()})); else localStorage.removeItem(SESS); } catch(e){} };
const b64 = a => btoa(String.fromCharCode.apply(null, Array.from(a)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function pwHash(pw, salt, it){ return pwHashRaw(String(pw).normalize('NFC'), salt, it); }
async function pwHashRaw(pw, salt, it){
  if(!(window.crypto && crypto.subtle)) throw new Error('nocrypto');
  const sb = salt ? unb64(salt) : crypto.getRandomValues(new Uint8Array(16)), n = it || 120000;
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({name:'PBKDF2', salt:sb, iterations:n, hash:'SHA-256'}, k, 256);
  return {salt:b64(sb), hash:b64(new Uint8Array(bits)), it:n};
}
async function pwCheck(pw, acc){
  try {
    if(!acc || !acc.salt) return false;
    if((await pwHash(pw, acc.salt, acc.it)).hash === acc.hash) return true;
    return String(pw).normalize('NFC') !== pw && (await pwHashRaw(pw, acc.salt, acc.it)).hash === acc.hash;   // mật khẩu đặt từ bản cũ
  } catch(e){ return false; }
}
const cleanName = s => String(s || '').normalize('NFC').trim().replace(/\s+/g, ' ');
const normU = s => cleanName(s).toLowerCase();
const validU = u => /^[\p{L}\p{N} ._-]{2,20}$/u.test(u);
const MSG_U = 'Tên đăng nhập từ 2 đến 20 ký tự, gồm chữ, số, dấu cách, dấu chấm hoặc gạch.';
const pubAcc = a => ({u:a.u, name:a.name, av:a.av, role:a.role, created:a.created, last:a.last, logins:a.logins});

/* ---------- Ngày ---------- */
const pad2 = n => ('0' + n).slice(-2);
const ymd = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const today = () => ymd(new Date());
const addDays = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
const vnDate = s => s.slice(8, 10) + '/' + s.slice(5, 7);
function rng(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function shuffle(a, r){ r = r || Math.random; a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const now = new Date();
const DAY = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
const DAYORDER = shuffle(BUILTIN.filter(w => !NUMX(w)), rng(2026));
const today5 = () => { const n = DAYORDER.length, s = (DAY * 5) % n; return [0, 1, 2, 3, 4].map(k => DAYORDER[(s + k) % n]); };
const todayDlg = () => DIALOGS[DAY % DIALOGS.length];
const WD = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const dateVN = () => WD[now.getDay()] + ', ngày ' + now.getDate() + ' tháng ' + (now.getMonth() + 1);

/* ---------- Ghi tiến độ ---------- */
function act(n){ const d = today(), L = D.log[d] || (D.log[d] = {a:0, s:0}); L.a += n || 1; save(); }
function addStars(n){
  D.stars = Math.max(0, (D.stars || 0) + n);
  if(n > 0){ const d = today(), L = D.log[d] || (D.log[d] = {a:0, s:0}); L.s += n; }
  save();
  const p = $('#stars'); if(!p) return;
  p.querySelector('b').textContent = D.stars;
  if(n > 0){ p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); }
}
function tally(id, ok){ const s = D.lw[id] || (D.lw[id] = {n:0, c:0}); s.n++; if(ok) s.c++; s.t = Date.now(); }
function spRec(id, st){ const s = D.sp[id] || (D.sp[id] = {n:0, b:0}); s.n++; s.b = Math.max(s.b, st); s.l = st; s.t = Date.now(); act(); }
function hist(k, m, s, sc, n){ D.hist.unshift({t:Date.now(), k, m, s, sc, n}); if(D.hist.length > 40) D.hist.length = 40; save(); }
function streak(d){
  d = d || D;
  let x = today(), n = 0;
  if(!d.log[x]) x = addDays(x, -1);
  while(d.log[x] && d.log[x].a > 0){ n++; x = addDays(x, -1); }
  return n;
}
function lastDay(d){ const ks = Object.keys(d.log || {}).filter(k => d.log[k] && d.log[k].a > 0).sort(); return ks.length ? ks[ks.length - 1] : ''; }
function reviewWords(d){
  d = d || D;
  return WORDS.filter(w => !w.t.hide).map(w => {
    const l = d.lw[w.id], s = d.sp['w:' + w.id];
    let bad = 0;
    if(l && l.n && l.c / l.n < 0.67) bad += l.n - l.c;
    if(s && s.n && s.b < 2) bad += 1;
    return {w, bad, l, s};
  }).filter(x => x.bad > 0).sort((a, b) => b.bad - a.bad);
}

/* ---------- Giọng đọc: giọng Claude khi có, không thì giọng của trình duyệt ---------- */
let TTS = null, TTS_OFF = false, DICT = null, DICT_OFF = false, REC = null;
const SS = window.speechSynthesis || null;
let VOICES = [];
const loadV = () => { try { VOICES = SS ? SS.getVoices() : []; } catch(e){ VOICES = []; } };
if(SS){ loadV(); try { SS.addEventListener('voiceschanged', loadV); } catch(e){} }
// iPad, iPhone, Mac có sẵn nhiều giọng "vui" (Albert, Bubbles, Zarvox…) và giọng máy Eloquence: không dùng cho bé
const BADV = /\b(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Deranged|Hysterical|Fred|Junior|Kathy|Ralph|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b|eloquence|novelty/i;
function pickVoice(){
  const en = VOICES.filter(v => /^en[-_]/i.test(v.lang) && !BADV.test(v.name + ' ' + (v.voiceURI || ''))), us = en.filter(v => /en[-_]US/i.test(v.lang));
  return us.find(v => /Samantha|Google US|Aria|Jenny|Ava|Allison|Natural|Zira/i.test(v.name)) || us.find(v => /Enhanced|Premium|Siri/i.test(v.name + ' ' + (v.voiceURI || ''))) || us[0] ||
    en.find(v => /Daniel|Karen|Moira|Tessa|Serena|Kate|Google UK/i.test(v.name)) || en[0] || null;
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
function sayOne(text, v){
  const rate = D.slow ? 0.72 : 0.92;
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
/* Sau khi dùng micro, giọng đọc của trình duyệt trên điện thoại hay bị kẹt: câu mới không phát và không báo xong.
   Nên: giữ tham chiếu câu đang đọc, chờ một nhịp sau khi huỷ, đọc lại một lần nếu không bắt đầu, và luôn có hạn chờ. */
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
/* Trả loa ngoài cho giọng đọc sau khi micro đã dùng xong (iPhone chuyển sang loa nghe gọi khi ghi âm) */
function kickAudio(){
  if(!needKick) return;
  needKick = false;
  asSet('playback');
  try { const u = silentWav(); if(u){ const a = new Audio(u); a.volume = 0.01; const p = a.play(); if(p && p.catch) p.catch(() => {}); } } catch(e){}
}
function ssSay(text, v, rate){
  return new Promise(res => {
    let done = false, started = false, tries = 0, wd1 = 0, wd2 = 0, act = null;
    const fin = ok => { if(done) return; done = true; clearTimeout(wd1); clearTimeout(wd2); res(ok); };
    const go = () => {
      if(done) return;
      try {
        if(!VOICES.length) loadV();
        try { if(SS.paused) SS.resume(); } catch(e){}
        const u = new SpeechSynthesisUtterance(text), vo = pickVoice();
        if(vo){ u.voice = vo; u.lang = vo.lang; } else u.lang = 'en-US';
        u.rate = rate; u.pitch = v === 1 ? 1.25 : v === 2 ? 0.9 : 1.1; u.volume = 1;
        u.onstart = () => { if(u !== act) return; started = true; clearTimeout(wd1); };
        u.onend = () => { if(u === act) fin(true); };
        u.onerror = e => { if(u !== act) return; const c = e && e.error; if(c === 'interrupted' || c === 'canceled') return fin(false); if(!started && tries < 1){ tries++; act = null; clearTimeout(wd1); setTimeout(go, 250); } else fin(false); };
        act = u; ssU = u;
        SS.speak(u);
        clearTimeout(wd1); clearTimeout(wd2);
        wd1 = setTimeout(() => { if(started || done) return; act = null; try { SS.cancel(); } catch(e){} if(tries < 1){ tries++; setTimeout(go, 300); } else fin(false); }, 2500);
        wd2 = setTimeout(() => { try { if(ssU === u) SS.cancel(); } catch(e){} fin(true); }, 5000 + text.length * 140);
      } catch(e){ fin(false); }
    };
    let busy = false; try { busy = SS.speaking || SS.pending; } catch(e){}
    if(busy || Date.now() - recEndAt < 1500){ try { SS.cancel(); } catch(e){} setTimeout(go, 220); } else go();
  });
}
/* true: đã đọc xong; false: máy không đọc được; null: bị dừng giữa chừng */
async function sayList(lines, tag){
  stopSay();
  kickAudio();
  const tok = playTok;
  if(tag){ S.playing = tag; paintAgain(); }
  let any = false;
  for(let i = 0; i < lines.length; i++){
    if(tok !== playTok) return null;
    markPl(lines[i].k);
    const r = await sayOne(lines[i].t, lines[i].v);
    if(tok !== playTok) return null;
    if(r) any = true; else if(!canSay()) break;
    if(i < lines.length - 1) await sleep(lines.length > 6 ? 200 : 350);
  }
  if(tok === playTok){ markPl(null); if(S.playing){ S.playing = null; paintAgain(); } }
  return any;
}
const say = (t, k, v) => sayList([{t, k, v}]);

/* ---------- Nói: chuyển giọng nói của bé thành chữ rồi so với câu mẫu ---------- */
const dictOK = () => !!DICT && !DICT_OFF;
const IN_CLAUDE = !!(window.claude && typeof window.claude.use === 'function');
const UA = navigator.userAgent || '';
const IOS = /iPad|iPhone|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);   // iPad mới báo là Mac
const IOS_OTHER = IOS && /CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\/|YaBrowser|DuckDuckGo|Zalo|FBAN|FBAV|FB_IAB|Instagram|Line\/|Messenger|TikTok|MicroMessenger/i.test(UA);
const STANDALONE = (() => { try { return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; } catch(e){ return false; } })();
let DICT_WHY = '';   // vì sao micro không dùng được: other | none | not_granted | no_service | timeout
const PAGES_URL = 'https://nguyenlykt305-ops.github.io/be-hoc-tieng-anh/';
/* Ngoài Claude (GitHub Pages): dùng nhận giọng nói của trình duyệt, cùng cách gọi với dictation của Claude */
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
    DICT.onFinal(({text}) => { if(REC){ REC.final += (REC.final ? ' ' : '') + (text || ''); REC.partial = ''; recPaint(); clearTimeout(REC.t2); REC.t2 = setTimeout(recStop, 600); } });
    DICT.onState(({state, reason}) => { if(reason === 'not_granted' || reason === 'no_service'){ micOff(reason); } if(state === 'idle'){ recEndAt = Date.now(); needKick = true; } if(!REC) return; if(state === 'listening'){ recOn(REC); } else if(state === 'idle'){ if(REC.on && !DICT_OFF) recDone(); else { REC = null; render(); } } });
  } catch(e){ DICT = null; }
}
function recStop(){ try { const p = DICT && DICT.stop(); if(p && p.catch) p.catch(() => {}); } catch(e){} }
function recStart(text, key){
  if(!dictOK()) return;
  if(REC){ if(REC.key === key){ recStop(); return; } recStop(); }
  stopSay();
  REC = {text, key, final:'', partial:'', on:false};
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
  // iPad/iPhone trong trình duyệt khác Safari: micro có thể không bao giờ bật, cũng không báo lỗi
  REC.t1 = setTimeout(() => { if(REC !== r0 || r0.on) return; recStop(); REC = null; micOff('timeout'); render(); }, 12000);
  S.res = null; render();
}
function recOn(r){
  if(r.on) return;
  r.on = true; clearTimeout(r.t1);
  r.t1 = setTimeout(() => { recStop(); setTimeout(() => { if(REC === r) recDone(); }, 1500); }, 9000);
}
function micOff(why){
  DICT_OFF = true; DICT_WHY = why;
  toast((why === 'not_granted' ? 'Micro chưa được cho phép. ' : 'Micro chưa dùng được ở đây. ') + (S.view === 'luyen-noi' && !S.fc ? 'Xem cách bật ngay bên dưới nhé.' : 'Vào trang Luyện nói để xem cách bật nhé.'));
}
function micHint(){
  const url = IN_CLAUDE ? PAGES_URL : location.href.split('#')[0];
  const copy = '<button type="button" class="btn sm" data-act="copy-url" data-u="' + esc(url) + '">' + I.copy + 'Chép đường dẫn</button>';
  const retry = DICT && DICT_OFF ? '<button type="button" class="btn sm" data-act="mic-retry">' + I.mic + 'Thử lại micro</button>' : '';
  let t, b = '';
  if(IN_CLAUDE){ t = 'Trong Claude, micro chỉ dùng được trên máy tính (Chrome, Edge hoặc ứng dụng Claude). Trên iPad và điện thoại, mở <a href="' + PAGES_URL + '" target="_blank" rel="noopener">bản trên GitHub</a> để luyện nói bằng micro (iPad, iPhone thì mở bằng Safari).'; }
  else if(DICT_WHY === 'other'){ t = 'Trên iPad và iPhone, micro chỉ nghe được khi mở trang bằng Safari. Bấm chép đường dẫn rồi dán vào Safari nhé.'; b = copy; }
  else if(IOS && STANDALONE && (DICT_WHY === 'no_service' || DICT_WHY === 'timeout')){ t = 'Khi mở từ biểu tượng trên màn hình chính, iPad chưa cho dùng micro. Mở trang bằng Safari để luyện nói nhé.'; b = copy + retry; }
  else if(DICT_WHY === 'no_service'){ t = IOS ? 'iPad chưa bật Đọc chính tả. Vào Cài đặt › Cài đặt chung › Bàn phím, bật Đọc chính tả, rồi bấm Thử lại micro.' : 'Máy chưa bật dịch vụ nhận giọng nói. Thử lại sau nhé.'; b = retry; }
  else if(DICT_WHY === 'not_granted'){ t = IOS ? 'Safari chưa được dùng micro. Vào Cài đặt › Safari › Micrô (máy mới: Cài đặt › Ứng dụng › Safari › Micrô), chọn Hỏi hoặc Cho phép, rồi bấm Thử lại micro.' : 'Trình duyệt chưa được dùng micro. Bấm biểu tượng cạnh địa chỉ trang, cho phép Micro, rồi bấm Thử lại micro.'; b = retry; }
  else if(DICT_WHY === 'timeout'){ t = IOS ? 'Micro chưa bật được. Kiểm tra Safari đã được dùng micro và iPad đã bật Đọc chính tả (Cài đặt › Cài đặt chung › Bàn phím), rồi bấm Thử lại micro. Nếu đang mở trang trong ứng dụng khác, hãy mở bằng Safari.' : 'Micro chưa chạy được trên trình duyệt này. Thử Chrome hoặc Edge nhé.'; b = (IOS ? copy : '') + retry; }
  else { t = IOS ? 'Safari trên máy này chưa nghe được giọng nói (cần iPadOS hoặc iOS 14.5 trở lên).' : 'Trình duyệt này chưa nghe được giọng nói. Dùng Chrome hoặc Edge trên máy tính, Chrome trên Android, Safari trên iPad và iPhone.'; }
  return '<p class="hint">' + t + ' Bé nói to theo mẫu, bố mẹ chấm giúp:</p>' + (b ? '<div class="row">' + b + '</div>' : '');
}
function recPaint(){ const el = document.getElementById('rec-live'); if(el && REC) el.textContent = (REC.final + ' ' + REC.partial).trim() || 'Bé nói to và rõ nhé…'; }
function recDone(){
  const r = REC; REC = null; clearTimeout(r.t1); clearTimeout(r.t2);
  const heard = (r.final + ' ' + r.partial).trim(), st = score(r.text, heard);
  S.res = {key:r.key, st, heard};
  spRec(r.key, st);
  if(st >= 2) addStars(1);
  render();
  onSpoken(r.key, st);
}
const NUMW = (() => {
  const a = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),
    t = ',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(','), m = {};
  for(let n = 0; n <= 100; n++) m[n] = n < 20 ? a[n] : n === 100 ? 'one hundred' : t[Math.floor(n / 10)] + (n % 10 ? ' ' + a[n % 10] : '');
  return m;
})();
const normT = s => String(s || '').toLowerCase().replace(/’/g, "'").replace(/\b\d+\b/g, m => NUMW[m] || m).replace(/\bok\b/g, 'okay').replace(/t\.v\./g, 'tv').replace(/\bp\.\s?e\b\.?/g, 'pe').replace(/[^a-z' ]+/g, ' ').replace(/'/g, '').replace(/\s+/g, ' ').trim();
function lev(a, b){ const m = a.length, n = b.length; if(!m || !n) return m || n; let p = Array.from({length:n + 1}, (x, j) => j); for(let i = 1; i <= m; i++){ const c = [i]; for(let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }
const sim = (a, b) => 1 - lev(a, b) / Math.max(a.length, b.length, 1);
function score(target, heard){
  const T = normT(target).split(' ').filter(Boolean), H = normT(heard).split(' ').filter(Boolean);
  if(!H.length || !T.length) return 0;
  let r;
  if(T.length <= 2){
    const t = T.join(' '); r = sim(t, H.join(' '));
    for(let i = 0; i + T.length <= H.length; i++) r = Math.max(r, sim(t, H.slice(i, i + T.length).join(' ')));
  } else r = T.filter(w => H.some(h => sim(w, h) >= 0.75)).length / T.length;
  return r >= 0.85 ? 3 : r >= 0.6 ? 2 : r >= 0.35 ? 1 : 0;
}
const MSG = ['Bé thử lại nhé! Nghe mẫu rồi nói to hơn.', 'Gần đúng rồi! Nói lại một lần nữa nhé.', 'Giỏi lắm!', 'Tuyệt vời!'];
function micBtn(text, key, label){
  if(!dictOK()) return '';
  const on = REC && REC.key === key;
  return '<button type="button" class="btn mic' + (on ? ' rec' : '') + '" data-act="mic" data-t="' + esc(text) + '" data-k="' + esc(key) + '">' + I.mic + (on ? 'Đang nghe… bấm để dừng' : (label || 'Bé nói thử')) + '</button>';
}
const starRow = (n, lab) => '<span class="st" aria-label="' + (lab || n + ' trên 3 sao') + '">' + [1, 2, 3].map(k => '<span class="' + (k <= n ? '' : 'off') + '">' + I.star + '</span>').join('') + '</span>';
function resBox(key){
  if(REC && REC.key === key) return '<p class="live" id="rec-live" aria-live="polite">Bé nói to và rõ nhé…</p>';
  const r = S.res; if(!r || r.key !== key) return '';
  return '<div class="res ' + (r.st >= 2 ? 'g' : 'b') + '" role="status">' + starRow(r.st) + MSG[r.st] +
    (r.heard ? '<small>Bé nói: “<span lang="en">' + esc(r.heard) + '</span>”</small>' : r.self ? '' : '<small>Chưa nghe thấy tiếng. Bé bấm nút rồi nói nhé.</small>') + '</div>';
}

let tT = 0;
function toast(m){ const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 3400); }
function ask(o){
  return new Promise(res => {
    const m = document.createElement('div'); m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="panel mbox"><h2>' + esc(o.title) + '</h2>' + (o.text ? '<p>' + esc(o.text) + '</p>' : '') +
      (o.input ? '<label class="fld" for="m-in">' + esc(o.input) + '<input id="m-in" type="' + (o.pw ? 'password' : 'text') + '" autocomplete="new-password" maxlength="40"></label><p class="err" role="alert"></p>' : '') +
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

/* ---------- Mảnh giao diện ---------- */
function pic(w){
  const p = w.pic;
  if(!p) return '<span class="num lt" aria-hidden="true">' + esc(w.en[0].toUpperCase()) + '</span>';
  if(p[0] === '#') return '<span class="sw" style="background:' + esc(p) + '" aria-hidden="true"></span>';
  if(/^\d+$/.test(p)) return '<span class="num" aria-hidden="true">' + esc(p) + '</span>';
  return '<span class="emo" aria-hidden="true">' + esc(p) + '</span>';
}
const imgURL = w => 'https://www.google.com/search?tbm=isch&safe=active&q=' + encodeURIComponent((w.en + ' ' + (w.t.q || '')).trim());
function spk(text, key, label, v, small){
  if(!canSay()) return '';
  return '<button type="button" class="spk' + (small ? ' s' : '') + '" data-act="say" data-t="' + esc(text) + '" data-pl="' + esc(key) + '"' + (v ? ' data-v="' + v + '"' : '') + ' aria-label="' + esc(label || 'Nghe') + '">' + I.spk + '</button>';
}
const tgl = (k, l) => '<button type="button" class="tg" data-act="tog" data-k="' + k + '" aria-pressed="' + !!D[k] + '">' + l + '</button>';
function head(t, sub, tog){
  return '<div class="vh"><div><h1>' + t + '</h1>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div>' +
    (tog ? '<div class="tgs" role="group" aria-label="Hiển thị">' + tgl('ipa', 'Phiên âm') + tgl('vi', 'Nghĩa<span class="lg"> tiếng Việt</span>') + tgl('slow', 'Đọc chậm') + '</div>' : '') + '</div>';
}
const longCls = t => { const m = Math.max(...t.split(' ').map(x => x.length)); return m > 10 ? ' xl' : m > 7 ? ' l' : ''; };
function card(w, extra){
  return '<article class="wc" style="--tint:var(--t' + w.t.tint + ')" data-pl="' + w.id + '">' +
    '<button type="button" class="wpic" data-act="open" data-w="' + w.id + '" aria-label="Mở thẻ ' + esc(w.en) + '">' + pic(w) + (D.learned[w.id] ? '<span class="done" title="Đã thuộc">' + I.check + '</span>' : '') + '</button>' +
    '<div class="wb"><div class="wr"><b class="en' + longCls(w.en) + '" lang="en">' + esc(w.en) + '</b>' + spk(w.en, w.id, 'Nghe ' + w.en) + '</div>' +
    (D.ipa ? ipaA(w.en, w.ipa) : '') + (D.vi ? '<p class="vi">' + esc(w.vi) + '</p>' : '') + (extra || '') + '</div></article>';
}
function flash(w, n, i, inline){
  const t = w.t, L = D.learned[w.id];
  return '<div class="fc" style="--tint:var(--t' + t.tint + ')">' +
    '<div class="fpic">' + pic(w) + '<a class="real" href="' + esc(imgURL(w)) + '" target="_blank" rel="noopener">' + I.img + 'Ảnh thật</a></div>' +
    '<div class="fbody"><div class="ftop"><span class="chip"><span class="emo">' + t.e + '</span>' + esc(t.vi) + '</span><span class="cnt">' + (i + 1) + '/' + n + '</span>' +
    (inline ? '' : '<button type="button" class="x" data-act="close" aria-label="Đóng">×</button>') + '</div>' +
    '<div class="fw"><b class="en big" lang="en">' + esc(w.en) + '</b>' + spk(w.en, 'f' + w.id, 'Nghe ' + w.en) + '</div>' +
    (D.ipa ? '<p>' + ipaA(w.en, w.ipa) + '</p>' : '') + (D.vi ? '<p class="fvi">' + esc(w.vi) + '</p>' : '') +
    (w.ex ? '<div class="ex"><p class="exen"><span lang="en">' + esc(w.ex) + '</span>' + spk(w.ex, 'x' + w.id, 'Nghe câu ví dụ', 0, 1) + '</p>' +
      (D.ipa && !w.t.custom ? '<p class="exipa">' + ipaA(w.ex) + '</p>' : '') + (D.vi && w.exv ? '<p class="exvi">' + esc(w.exv) + '</p>' : '') + '</div>' : '') +
    '<div class="facts">' + (canSay() ? '<button type="button" class="btn pri" data-act="say" data-t="' + esc(w.en) + '" data-pl="f' + w.id + '">' + I.spk + 'Nghe</button>' : '') +
    micBtn(w.en, 'w:' + w.id) +
    '<button type="button" class="btn" data-act="learn" data-w="' + w.id + '" aria-pressed="' + !!L + '">' + I.star + (L ? 'Đã thuộc' : 'Bé thuộc rồi') + '</button></div>' +
    resBox('w:' + w.id) +
    (n > 1 ? '<div class="fnav"><button type="button" class="btn ghost" data-act="fc-go" data-d="-1" data-in="' + (inline ? 1 : 0) + '">' + I.prev + 'Trước</button><button type="button" class="btn ghost" data-act="fc-go" data-d="1" data-in="' + (inline ? 1 : 0) + '">Sau' + I.next + '</button></div>' : '') +
    '</div></div>';
}
const letterLinks = cur => LETTERS.map((l, i) => '<a href="#chu-cai-' + l + '" style="--tint:var(--t' + (i % 8) + ')"' + (cur === l ? ' aria-current="true"' : '') + ' aria-label="Chữ ' + l.toUpperCase() + '">' + l.toUpperCase() + l + '</a>').join('');
const topicTile = t => '<a class="ttl" href="#chu-de-' + t.id + '" style="--tint:var(--t' + t.tint + ')"><span class="te emo" aria-hidden="true">' + t.e + '</span><b>' + esc(t.vi) + '</b><small>' + (t.custom ? (t.words.length ? t.words.length + ' từ bố mẹ thêm' : 'Bố mẹ thêm từ riêng') : '<span lang="en">' + esc(t.en) + '</span> · ' + t.words.length + ' từ') + '</small></a>';

/* ---------- Trang: Hôm nay ---------- */
function vHome(){
  const t5 = today5(), i = S.hi % 5, w = t5[i], dl = todayDlg(), done = t5.filter(x => D.learned[x.id]).length;
  const L = D.log[today()] || {a:0, s:0}, sk = streak();
  S.ctx = t5.map(x => x.id);
  return head('Chào ' + esc(S.acc.name) + '! Hôm nay học gì nào?', dateVN() + '. Hôm nay bé được <b>' + L.s + '</b> sao' + (sk > 1 ? ', học liền <b>' + sk + '</b> ngày rồi' : '') + '.', true) +
    '<div class="home"><section aria-label="Từ của hôm nay">' + flash(w, 5, i, true) + '</section><div class="hside">' +
    '<section class="panel"><div class="ph"><h2>5 từ hôm nay</h2><span class="muted"><b>' + done + '</b>/5 đã thuộc</span></div><div class="meter"><i style="width:' + done * 20 + '%"></i></div>' +
    '<ul class="tl">' + t5.map((x, k) => '<li><button type="button" class="trow' + (k === i ? ' cur' : '') + '" data-act="hi" data-i="' + k + '" style="--tint:var(--t' + x.t.tint + ')"><span class="tp">' + pic(x) + '</span><span class="tt"><b lang="en">' + esc(x.en) + '</b><small>' + esc(x.vi) + '</small></span>' + (D.learned[x.id] ? '<span class="okc" title="Đã thuộc">' + I.check + '</span>' : '') + '</button></li>').join('') + '</ul>' +
    '<button type="button" class="btn" data-act="go-listen" data-t="today">' + I.ear + 'Luyện nghe 5 từ này</button></section>' +
    '<section class="panel"><div class="ph"><h2>Hội thoại hôm nay</h2><span class="muted">' + dl.l.length + ' câu</span></div><p class="dt" lang="en">' + esc(dl.en) + '</p><p class="muted">' + esc(dl.vi) + '</p>' +
    '<div class="mini">' + dl.l.slice(0, 2).map(l => '<p><span class="av emo" aria-hidden="true">' + dl.p[l[0]][2] + '</span><span lang="en">' + esc(l[1]) + '</span></p>').join('') + '</div>' +
    '<a class="btn pri" href="#hoi-thoai-' + dl.id + '">' + I.chat + 'Học hội thoại này</a></section></div></div>' +
    '<h2 class="sec">Bảng chữ cái</h2><div class="abc">' + letterLinks('') + '</div>' +
    '<h2 class="sec">Chủ đề hằng ngày</h2><div class="tgrid">' + SHOWN.map(topicTile).join('') + '</div>';
}

/* ---------- Trang: Bảng chữ cái ---------- */
function letterWords(l){
  const seen = new Set(), uniq = w => { const k = w.en.toLowerCase(); if(seen.has(k)) return false; seen.add(k); return true; };
  const start = WORDS.filter(w => !NUMX(w) && w.en.toLowerCase().startsWith(l) && uniq(w));
  const more = start.length >= 3 ? [] : WORDS.filter(w => !w.en.includes(' ') && w.en.toLowerCase().includes(l) && !seen.has(w.en.toLowerCase()))
    .sort((a, b) => b.en.toLowerCase().endsWith(l) - a.en.toLowerCase().endsWith(l)).filter(uniq).slice(0, 4);
  return {start, more};
}
function vAbc(){
  const l = S.letter, U = l.toUpperCase(), r = letterWords(l), all = r.start.concat(r.more), idx = LETTERS.indexOf(l), f = all[0];
  const pv = LETTERS[(idx + 25) % 26], nx = LETTERS[(idx + 1) % 26];
  S.ctx = all.map(w => w.id);
  return head('Bảng chữ cái', 'Chọn một chữ cái để xem các từ bắt đầu bằng chữ đó.', true) + '<div class="abc">' + letterLinks(l) + '</div>' +
    '<section class="lp" style="--tint:var(--t' + (idx % 8) + ')"><div class="lbig" lang="en" aria-hidden="true"><span>' + U + '</span><span>' + l + '</span></div><div class="linfo">' +
    '<p class="lname"><b lang="en">' + U + '</b>' + (D.ipa ? '<span class="ipa-s">/' + LETTER_IPA[l] + '/</span>' : '') + spk(U + '.', 'L' + l, 'Nghe chữ ' + U) + '</p>' +
    (f ? '<p class="lfor"><span lang="en">' + U + ' is for ' + esc(f.en) + '.</span>' + spk(U + ' is for ' + f.en + '.', 'Lf' + l, 'Nghe', 0, 1) + '</p>' : '') +
    '<p class="muted">' + r.start.length + ' từ bắt đầu bằng chữ ' + U + (r.more.length ? ', thêm ' + r.more.length + ' từ có chữ ' + U + ' ở giữa hoặc cuối' : '') + '.</p>' +
    '<div class="row">' + (canSay() ? '<button type="button" class="btn pri" data-act="playall">' + I.spk + (S.playing === 'all' ? 'Dừng' : 'Nghe tất cả') + '</button>' : '') +
    '<a class="btn ghost" href="#chu-cai-' + pv + '">' + I.prev + pv.toUpperCase() + '</a><a class="btn ghost" href="#chu-cai-' + nx + '">' + nx.toUpperCase() + I.next + '</a></div></div></section>' +
    '<div class="grid">' + r.start.map(w => card(w)).join('') + r.more.map(w => card(w, '<p class="note">Chữ ' + U + ' ở ' + (w.en.toLowerCase().endsWith(l) ? 'cuối' : 'giữa') + ' từ</p>')).join('') + '</div>';
}

/* ---------- Trang: Chủ đề (kèm quản lý từ của nhà mình) ---------- */
function wordForm(){
  const e = S.edit ? S.words.find(x => x.id === S.edit) : null, v = k => e ? esc(e[k] || '') : '';
  return '<form class="panel wform" data-form="word" novalidate><h2>' + (e ? 'Sửa từ “' + esc(e.en) + '”' : 'Thêm từ mới') + '</h2>' +
    '<p class="muted">Các bé đều thấy từ này. Phiên âm có thể để trống, hoặc tra trên <a href="https://tophonetics.com/" target="_blank" rel="noopener">toPhonetics</a> rồi dán vào.</p><div class="fg">' +
    '<label for="wf-en">Tiếng Anh<input id="wf-en" name="en" maxlength="40" autocomplete="off" lang="en" value="' + v('en') + '" placeholder="Ví dụ: grandma"></label>' +
    '<label for="wf-vi">Nghĩa tiếng Việt<input id="wf-vi" name="vi" maxlength="60" autocomplete="off" value="' + v('vi') + '" placeholder="Ví dụ: bà nội"></label>' +
    '<label for="wf-pic">Hình (một biểu tượng)<input id="wf-pic" name="pic" maxlength="12" autocomplete="off" value="' + v('pic') + '" placeholder="👵"></label>' +
    '<label for="wf-ipa">Phiên âm (không bắt buộc)<input id="wf-ipa" name="ipa" maxlength="60" autocomplete="off" value="' + v('ipa') + '" placeholder="ˈɡrænˌmɑ"></label>' +
    '<label for="wf-ex" class="w2">Câu ví dụ (không bắt buộc)<input id="wf-ex" name="ex" maxlength="100" autocomplete="off" lang="en" value="' + v('ex') + '" placeholder="I love my grandma."></label>' +
    '<label for="wf-exv" class="w2">Nghĩa câu ví dụ<input id="wf-exv" name="exv" maxlength="120" autocomplete="off" value="' + v('exv') + '" placeholder="Con yêu bà."></label></div>' +
    '<p class="err" role="alert"></p><div class="row"><button type="submit" class="btn pri">' + (e ? 'Lưu thay đổi' : 'Thêm từ') + '</button>' + (e ? '<button type="button" class="btn ghost" data-act="w-cancel">Thôi sửa</button>' : '') + '</div></form>';
}
function vTopics(){
  const t = TMAP[S.topic];
  if(!t || t.hide && !t.words.length) return head('Học theo chủ đề', 'Những chủ đề quen thuộc hằng ngày: ở nhà, ở trường, khi đi chơi.', false) + '<div class="tgrid">' + SHOWN.map(topicTile).join('') + '</div>';
  S.ctx = t.words.map(w => w.id);
  const has = t.words.length > 0, adm = t.custom && isParent();
  return '<a class="back" href="#chu-de">' + I.prev + 'Tất cả chủ đề</a>' + head('<span class="hemo emo">' + t.e + '</span> ' + esc(t.vi), t.custom ? 'Những từ bố mẹ thêm cho bé: tên người thân, đồ vật trong nhà, món bé thích.' : '<span lang="en">' + esc(t.en) + '</span> · ' + t.words.length + ' từ. Bấm vào hình để mở thẻ to và nghe câu ví dụ.', has) +
    (has ? '<div class="row acts">' + (canSay() ? '<button type="button" class="btn pri" data-act="playall">' + I.spk + (S.playing === 'all' ? 'Dừng' : 'Nghe tất cả') + '</button>' : '') +
      '<button type="button" class="btn" data-act="go-listen" data-t="' + t.id + '">' + I.ear + 'Luyện nghe chủ đề này</button><button type="button" class="btn" data-act="go-speak" data-t="' + t.id + '">' + I.mic + 'Luyện nói chủ đề này</button></div>' : '') +
    (has ? '<div class="grid">' + t.words.map(w => card(w, adm ? '<div class="row cw"><button type="button" class="btn sm ghost" data-act="w-edit" data-id="' + esc(w.id.slice(2)) + '">Sửa</button><button type="button" class="btn sm ghost dz" data-act="w-del" data-id="' + esc(w.id.slice(2)) + '">Xóa</button></div>' : '')).join('') + '</div>'
      : t.custom && !adm ? '<p class="empty">Bố mẹ chưa thêm từ nào. Đăng nhập bằng tài khoản quản lý để thêm từ.</p>' : '') +
    (adm ? '<div style="margin-top:20px">' + wordForm() + '</div>' : '');
}

/* ---------- Trang: Hội thoại ---------- */
function vDlg(){
  const d = DMAP[S.dlg], td = todayDlg();
  if(!d) return head('Hội thoại ngắn', 'Những câu nói hằng ngày ở nhà, ở trường và khi đi chơi. Nghe cả bài hoặc đóng vai một bạn.', false) +
    '<div class="dgrid">' + DIALOGS.map(x => { const st = D.dl[x.id]; return '<a class="dcard" href="#hoi-thoai-' + x.id + '"><span class="avs emo" aria-hidden="true">' + x.p.A[2] + x.p.B[2] + '</span><b lang="en">' + esc(x.en) + '</b><span>' + esc(x.vi) + '</span><small>' + x.l.length + ' câu · ' + esc(x.p.A[1]) + ' và ' + esc(x.p.B[1]) + (x === td ? ' · <span class="today">Hôm nay</span>' : '') + (st && st.r ? ' · <span class="okt">Đã đóng vai ' + st.r + ' lần</span>' : '') + '</small></a>'; }).join('') + '</div>';
  const R = S.role && S.role.d === d.id ? S.role : null, nx = DIALOGS[(DIALOGS.indexOf(d) + 1) % DIALOGS.length];
  return '<a class="back" href="#hoi-thoai">' + I.prev + 'Tất cả hội thoại</a>' + head('<span lang="en">' + esc(d.en) + '</span>', esc(d.vi), true) +
    '<div class="row acts">' + (canSay() ? '<button type="button" class="btn pri" data-act="dlg-play">' + I.spk + (S.playing === 'dlg' ? 'Dừng' : 'Nghe cả bài') + '</button>' : '') +
    ['A', 'B'].map(k => '<button type="button" class="btn" data-act="role" data-k="' + k + '" aria-pressed="' + !!(R && R.me === k) + '"><span class="emo" aria-hidden="true">' + d.p[k][2] + '</span>Bé đóng vai ' + esc(d.p[k][1]) + '</button>').join('') + '</div>' +
    (R ? '<p class="rolebar"><span>Bé là <b>' + esc(d.p[R.me][1]) + '</b>. ' + (R.done ? 'Xong rồi, bé giỏi quá!' : 'Nghe bạn nói. Đến lượt bé thì nói câu đang tô sáng.') + '</span>' + (R.done ? '' : '<button type="button" class="btn sm" data-act="role-next">Câu tiếp</button>') + '<button type="button" class="btn ghost sm" data-act="role-stop">Thôi đóng vai</button></p>' : '') +
    '<div class="chat">' + d.l.map((l, i) => bubble(d, l, i, R)).join('') + '</div>' +
    '<a class="btn" href="#hoi-thoai-' + nx.id + '">Bài tiếp: <span lang="en">' + esc(nx.en) + '</span>' + I.next + '</a>';
}
function bubble(d, l, i, R){
  const who = l[0], p = d.p[who], key = d.id + ':' + i, ik = 'l:' + key, cur = R && !R.done && R.i === i, mine = cur && R.me === who;
  return '<div class="msg' + (who === 'B' ? ' r' : '') + (cur ? ' cur' : '') + '" data-pl="' + key + '" id="m' + i + '"><span class="av emo" aria-hidden="true">' + p[2] + '</span><div class="bub">' +
    '<span class="nm">' + esc(p[0]) + (p[1] !== p[0] ? ' (' + esc(p[1]) + ')' : '') + '</span>' +
    '<p class="men"><span lang="en">' + esc(l[1]) + '</span>' + spk(l[1], key, 'Nghe câu này', who === 'A' ? 1 : 0, 1) + '</p>' +
    (D.ipa ? '<p class="mipa">' + ipaA(l[1]) + '</p>' : '') + (D.vi ? '<p class="mvi">' + esc(l[2]) + '</p>' : '') +
    (mine ? '<div class="turn"><b>Đến lượt bé!</b>' + (canSay() ? '<button type="button" class="btn sm" data-act="say" data-t="' + esc(l[1]) + '" data-pl="' + key + '">' + I.spk + 'Nghe mẫu</button>' : '') + micBtn(l[1], ik, 'Nói') + '<button type="button" class="btn sm pri" data-act="role-next">Tiếp' + I.next + '</button></div>' + resBox(ik) : '') +
    '</div></div>';
}
async function roleStep(){
  const R = S.role; if(!R) return;
  const d = DMAP[R.d];
  if(R.i >= d.l.length){
    R.done = true; const st = D.dl[d.id] || (D.dl[d.id] = {}); st.r = (st.r || 0) + 1; st.t = Date.now(); act(2);
    addStars(2); toast('Xong hội thoại! Bé được thêm 2 sao.'); render(); return;
  }
  S.res = null; render();
  const el = document.getElementById('m' + R.i); if(el) el.scrollIntoView({block:'center', behavior:'smooth'});
  const l = d.l[R.i];
  if(l[0] === R.me) return;
  const r = await say(l[1], R.d + ':' + R.i, l[0] === 'A' ? 1 : 0);
  if(r === null || S.role !== R) return;
  if(r === false) await sleep(1800);
  if(S.role !== R) return;
  R.i++; roleStep();
}

/* ---------- Trang: Luyện nghe ---------- */
function wordPool(src){
  if(src === 'today') return today5();
  if(src === 'review'){ const r = reviewWords().map(x => x.w); return r.length ? r.slice(0, 10) : []; }
  if(TMAP[src] && TMAP[src].words.length) return TMAP[src].words;
  return WORDS.filter(w => !w.t.hide && w.t.id !== 'chao-hoi');
}
function mkListen(mode, src){
  let items = [];
  const PICN = {};
  WORDS.forEach(w => { if(w.pic && !w.t.hide) PICN[w.pic] = (PICN[w.pic] || 0) + 1; });
  if(mode === 'w'){
    let pool = wordPool(src); if(!pool.length) pool = wordPool('');
    items = shuffle(pool).slice(0, 10).map(a => {
      const ok = x => x !== a && x.pic !== a.pic && x.en.toLowerCase() !== a.en.toLowerCase();
      let ds = shuffle(WORDS.filter(x => x.t === a.t && ok(x))).slice(0, 3);
      if(ds.length < 3) ds = ds.concat(shuffle(WORDS.filter(x => ok(x) && !x.t.hide && !ds.includes(x))).slice(0, 3 - ds.length));
      const o = shuffle([a].concat(ds));
      return {en:a.en, vi:a.vi, k:a.id, o, lab:o.some(x => !x.pic || (PICN[x.pic] || 0) > 1)};
    });
  } else {
    const seen = new Set(), lines = [];
    (DMAP[src] ? [DMAP[src]] : DIALOGS).forEach(d => d.l.forEach((l, i) => { if(!seen.has(l[1])){ seen.add(l[1]); lines.push({en:l[1], vi:l[2], k:'l:' + d.id + ':' + i}); } }));
    const all = [];
    DIALOGS.forEach(d => d.l.forEach(l => all.push({en:l[1], vi:l[2]})));
    items = shuffle(lines).slice(0, 10).map(a => {
      const ds = shuffle(all.filter(x => x.vi !== a.vi && x.en !== a.en)).filter((x, i, arr) => arr.findIndex(y => y.vi === x.vi) === i).slice(0, 2);
      return {en:a.en, vi:a.vi, k:a.k, o:shuffle([a].concat(ds))};
    });
  }
  return {mode, src, items, i:0, pick:null, score:0, wrong:[]};
}
function srcLabel(m, s){
  if(s === 'today') return '5 từ hôm nay';
  if(s === 'review') return 'Từ cần ôn';
  if(TMAP[s]) return TMAP[s].vi;
  if(DMAP[s]) return DMAP[s].en;
  return m === 'w' ? 'Tất cả chủ đề' : 'Tất cả hội thoại';
}
function srcSelect(id, mode, val){
  const o = (v, l) => '<option value="' + v + '"' + (val === v ? ' selected' : '') + '>' + esc(l) + '</option>';
  const opts = mode === 'w'
    ? o('', 'Tất cả chủ đề') + o('today', '5 từ hôm nay') + (reviewWords().length ? o('review', 'Từ cần ôn (' + Math.min(10, reviewWords().length) + ')') : '') + SHOWN.filter(t => t.words.length).map(t => o(t.id, t.vi)).join('')
    : o('', 'Tất cả hội thoại') + DIALOGS.map(d => o(d.id, d.en + ' (' + d.vi + ')')).join('');
  return '<label class="fld" for="' + id + '">' + (mode === 'w' ? 'Chủ đề' : 'Hội thoại') + '<select id="' + id + '">' + opts + '</select></label>';
}
const segBtn = (act, v, cur, l) => '<button type="button" data-act="' + act + '" data-v="' + v + '" aria-pressed="' + (v === cur) + '">' + l + '</button>';
function vListen(){
  if(!S.LQ || S.LQ.mode !== S.lmode || S.LQ.src !== S.lsrc) S.LQ = mkListen(S.lmode, S.lsrc);
  const Q = S.LQ, n = Q.items.length;
  const bar = '<div class="pbar"><div class="seg" role="group" aria-label="Cách luyện">' + segBtn('lq-mode', 'w', S.lmode, 'Nghe từ, chọn hình') + segBtn('lq-mode', 's', S.lmode, 'Nghe câu, chọn nghĩa') + '</div>' + srcSelect('lsrc', S.lmode, S.lsrc) + '</div>';
  const top = head('Luyện nghe', 'Bấm loa để nghe, rồi chọn ' + (S.lmode === 'w' ? 'hình' : 'nghĩa tiếng Việt') + ' đúng. Mỗi câu đúng được 1 sao.', false) + bar;
  if(Q.i >= n){
    if(!Q.saved){ Q.saved = 1; hist('nghe', Q.mode, Q.src, Q.score, n); }
    return top + '<section class="panel qcard"><div class="bigres"><span class="n">' + Q.score + '/' + n + '</span><div><h2>' + (Q.score === n ? 'Đúng hết, tuyệt vời!' : Q.score >= n * 0.7 ? 'Bé nghe giỏi lắm!' : 'Cố lên, chơi lại nhé!') + '</h2><p class="muted">Bé được thêm ' + Q.score + ' sao. Kết quả đã lưu vào báo cáo.</p></div></div>' +
      (Q.wrong.length ? '<h3>Nghe lại các từ bé chưa đúng</h3><ul class="miss">' + Q.wrong.map((x, k) => '<li>' + spk(x.en, 'mw' + k, 'Nghe ' + x.en, 0, 1) + '<span lang="en">' + esc(x.en) + '</span><span class="muted">' + esc(x.vi) + '</span></li>').join('') + '</ul>' : '') +
      '<div class="row"><button type="button" class="btn pri" data-act="lq-again">Chơi lại</button><a class="btn ghost" href="#bao-cao">' + I.chart + 'Xem báo cáo</a></div></section>';
  }
  const it = Q.items[Q.i], ans = Q.pick != null, right = ans && it.o[Q.pick].en === it.en;
  const opts = it.o.map((o, k) => {
    const cls = ans ? (o.en === it.en ? ' right' : k === Q.pick ? ' wrong' : '') : '';
    return S.lmode === 'w'
      ? '<button type="button" class="opt' + cls + '" data-act="lq-pick" data-i="' + k + '" style="--tint:var(--t' + o.t.tint + ')"' + (ans ? ' disabled' : '') + ' aria-label="' + esc(o.vi) + '">' + pic(o) + (ans ? '<span class="ol"><b lang="en">' + esc(o.en) + '</b>' + esc(o.vi) + '</span>' : it.lab ? '<span class="ol">' + esc(o.vi) + '</span>' : '') + '</button>'
      : '<button type="button" class="opt' + cls + '" data-act="lq-pick" data-i="' + k + '"' + (ans ? ' disabled' : '') + '>' + esc(o.vi) + '</button>';
  }).join('');
  return top + '<section class="panel qcard"><div class="qhead"><b>Câu ' + (Q.i + 1) + '/' + n + '</b><div class="meter"><i style="width:' + Q.i * 100 / n + '%"></i></div><b class="qs">' + I.star + ' ' + Q.score + '</b></div>' +
    '<div class="qplay"><button type="button" class="play" data-act="lq-say" data-pl="lq" aria-label="Nghe">' + I.spk + '</button><div><h2>' + (S.lmode === 'w' ? 'Từ này là hình nào?' : 'Câu này nghĩa là gì?') + '</h2>' +
    (canSay() ? '<button type="button" class="btn sm" data-act="lq-say" data-slow="1">Nghe chậm</button>' : '<p class="hint">Máy này chưa có giọng đọc tiếng Anh, bé đọc chữ nhé: <b lang="en">' + esc(it.en) + '</b></p>') +
    (ans ? '<p class="muted" style="margin-top:6px" lang="en">' + esc(it.en) + '</p>' : '') + '</div></div>' +
    '<div class="opts ' + S.lmode + '">' + opts + '</div>' +
    (ans ? '<div class="fb ' + (right ? 'g' : 'b') + '"><div><b>' + (right ? 'Đúng rồi!' : 'Chưa đúng rồi.') + '</b><span lang="en">' + esc(it.en) + '</span>: ' + esc(it.vi) + '</div><button type="button" class="btn pri" data-act="lq-next">' + (Q.i + 1 < n ? 'Câu tiếp' : 'Xem kết quả') + I.next + '</button></div>' : '') +
    '</section>';
}
function lqSay(slow){
  const Q = S.LQ; if(!Q || Q.i >= Q.items.length) return;
  const it = Q.items[Q.i];
  if(slow){ const s = D.slow; D.slow = 1; say(it.en, 'lq'); D.slow = s; } else say(it.en, 'lq');
}

/* ---------- Trang: Luyện nói ---------- */
function mkSpeak(mode, src){
  let items;
  if(mode === 'w'){
    let pool = src === 'review' ? reviewWords().map(x => x.w).slice(0, 10) : src === 'today' ? today5() : TMAP[src] && TMAP[src].words.length ? TMAP[src].words : WORDS.filter(w => !w.t.hide);
    if(!pool.length) pool = WORDS.filter(w => !w.t.hide);
    items = shuffle(pool).slice(0, 10).map(w => ({en:w.en, vi:w.vi, w, k:'w:' + w.id}));
  } else {
    const seen = new Set(), lines = [];
    (DMAP[src] ? [DMAP[src]] : DIALOGS).forEach(d => d.l.forEach((l, i) => { if(!seen.has(l[1])){ seen.add(l[1]); lines.push({en:l[1], vi:l[2], av:d.p[l[0]][2], k:'l:' + d.id + ':' + i}); } }));
    items = DMAP[src] ? lines : shuffle(lines).slice(0, 10);
  }
  return {mode, src, items, i:0, ok:0, okSet:{}};
}
function vSpeak(){
  if(!S.SP || S.SP.mode !== S.smode || S.SP.src !== S.ssrc) S.SP = mkSpeak(S.smode, S.ssrc);
  const P = S.SP, n = P.items.length;
  const bar = '<div class="pbar"><div class="seg" role="group" aria-label="Cách luyện">' + segBtn('sp-mode', 'w', S.smode, 'Nói từ') + segBtn('sp-mode', 's', S.smode, 'Nói câu') + '</div>' + srcSelect('ssrc', S.smode, S.ssrc) + '</div>';
  const top = head('Luyện nói', 'Nghe mẫu, rồi bấm micro và nói to. Nói đúng được thêm sao.', true) + bar;
  if(P.i >= n){
    if(!P.saved){ P.saved = 1; hist('noi', P.mode, P.src, P.ok, n); }
    return top + '<section class="panel qcard"><div class="bigres"><span class="n">' + P.ok + '/' + n + '</span><div><h2>' + (P.ok >= n * 0.7 ? 'Bé nói giỏi quá!' : 'Luyện thêm chút nữa nhé!') + '</h2><p class="muted">Số ' + (P.mode === 'w' ? 'từ' : 'câu') + ' bé nói đúng. Kết quả đã lưu vào báo cáo.</p></div></div><div class="row" style="margin-top:14px"><button type="button" class="btn pri" data-act="sp-again">Luyện lượt mới</button><a class="btn ghost" href="#bao-cao">' + I.chart + 'Xem báo cáo</a></div></section>';
  }
  const it = P.items[P.i], key = it.k, w = it.w, tint = w ? w.t.tint : (P.i % 8), best = D.sp[key];
  return top + '<div class="qhead" style="max-width:900px"><b>' + (P.i + 1) + '/' + n + '</b><div class="meter"><i style="width:' + P.i * 100 / n + '%"></i></div><b>Đúng ' + P.ok + '</b></div>' +
    '<section class="panel spc" style="--tint:var(--t' + tint + ')"><div class="sppic">' + (w ? pic(w) : '<span class="emo" aria-hidden="true">' + (it.av || '💬') + '</span>') + '</div>' +
    '<div class="spt"><b class="en' + (w ? '' : ' sent') + '" lang="en">' + esc(it.en) + '</b>' + (D.ipa ? '<p>' + ipaA(it.en, w && w.ipa) + '</p>' : '') + (D.vi ? '<p class="fvi">' + esc(it.vi) + '</p>' : '') +
    (best ? '<p class="muted best">Lần tốt nhất: ' + starRow(best.b) + '</p>' : '') +
    '<div class="row">' + (canSay() ? '<button type="button" class="btn" data-act="say" data-t="' + esc(it.en) + '" data-pl="spm">' + I.spk + 'Nghe mẫu</button>' : '') + '</div>' +
    (dictOK() ? '<button type="button" class="micbig' + (REC && REC.key === key ? ' rec' : '') + '" data-act="mic" data-t="' + esc(it.en) + '" data-k="' + esc(key) + '"><i>' + I.mic + '</i>' + (REC && REC.key === key ? 'Đang nghe… bấm để dừng' : 'Bấm rồi nói') + '</button>'
      : micHint() + '<div class="row"><button type="button" class="btn pri" data-act="sp-self" data-v="3" data-k="' + esc(key) + '">' + I.star + 'Bé nói đúng rồi</button><button type="button" class="btn" data-act="sp-self" data-v="1" data-k="' + esc(key) + '">Chưa đúng, nói lại</button></div>') +
    resBox(key) +
    '<div class="fnav"><button type="button" class="btn ghost" data-act="sp-go" data-d="-1"' + (P.i ? '' : ' disabled') + '>' + I.prev + 'Trước</button><button type="button" class="btn pri" data-act="sp-go" data-d="1">' + (P.i + 1 < n ? 'Tiếp' : 'Xong') + I.next + '</button></div></div></section>';
}
function onSpoken(key, st){
  if(S.view === 'luyen-noi' && S.SP && st >= 2){ const it = S.SP.items[S.SP.i]; if(it && it.k === key && !S.SP.okSet[key]){ S.SP.okSet[key] = 1; S.SP.ok++; render(); } }
  if(S.view === 'hoi-thoai' && S.role && st >= 2){ const R = S.role, i = R.i; if('l:' + R.d + ':' + i !== key) return; setTimeout(() => { if(S.role === R && R.i === i && !REC){ R.i++; roleStep(); } }, 1500); }
}

/* ---------- Trang: Báo cáo cho bố mẹ ---------- */
const fmtT = t => { const x = new Date(t); return pad2(x.getDate()) + '/' + pad2(x.getMonth() + 1) + ' ' + pad2(x.getHours()) + ':' + pad2(x.getMinutes()); };
function repPicker(){
  if(!isParent()) return '';
  if(!S.adm){ loadAdmin(); return ''; }
  const cur = S.rep ? S.rep.u : S.acc.u;
  return '<div class="pbar"><label class="fld" for="rep-u">Xem báo cáo của<select id="rep-u">' +
    S.adm.users.slice().sort((a, b) => (a.role === 'parent') - (b.role === 'parent') || a.name.localeCompare(b.name)).map(a => '<option value="' + esc(a.u) + '"' + (a.u === cur ? ' selected' : '') + '>' + esc(a.name) + (a.u === S.acc.u ? ' (tài khoản này)' : '') + '</option>').join('') +
    '</select></label></div>';
}
function vReport(){
  const own = !(isParent() && S.rep && S.repD), who = own ? S.acc : S.rep, d = own ? D : S.repD;
  const nm = esc(who.name), lc = BUILTIN.filter(w => d.learned[w.id]).length, sk = streak(d);
  let heard = 0, right = 0; Object.keys(d.lw).forEach(k => { heard += d.lw[k].n; right += d.lw[k].c; });
  const sps = Object.values(d.sp), spOk = sps.filter(s => s.b >= 2).length;
  let days28 = 0; for(let i = 0; i < 28; i++){ const L = d.log[addDays(today(), -i)]; if(L && L.a) days28++; }
  const kpi = (b, s, sm) => '<div class="panel kpi"><b>' + b + '</b><span>' + s + '</span>' + (sm ? '<small>' + sm + '</small>' : '') + '</div>';
  const ws = (() => { const x = new Date(); const dow = (x.getDay() + 6) % 7; return addDays(today(), -dow - 77); })();
  let cells = '';
  for(let i = 0; i < 84; i++){ const day = addDays(ws, i), L = d.log[day], a = L ? L.a : 0;
    const lv = !a ? '' : a < 5 ? 'h1' : a < 15 ? 'h2' : a < 30 ? 'h3' : 'h4';
    cells += '<i class="' + lv + (day > today() ? ' fut' : '') + (day === today() ? ' now' : '') + '" title="' + vnDate(day) + ': ' + a + ' hoạt động' + (L && L.s ? ', ' + L.s + ' sao' : '') + '"></i>'; }
  const allRv = reviewWords(d), rv = allRv.slice(0, 8);
  const topics = SHOWN.filter(t => t.words.length).map(t => {
    const n = t.words.length, l = t.words.filter(w => d.learned[w.id]).length; let h = 0, c = 0;
    t.words.forEach(w => { const s = d.lw[w.id]; if(s){ h += s.n; c += s.c; } });
    return {t, n, l, h, acc:h ? Math.round(c * 100 / h) : null};
  });
  const dd = DIALOGS.filter(x => d.dl[x.id] && d.dl[x.id].r).length;
  return repPicker() + head(nm + ' đã thuộc ' + lc + '/' + BUILTIN.length + ' từ', 'Báo cáo để bố mẹ theo dõi. Từ đã thuộc là từ bé bấm “Bé thuộc rồi”.', false) +
    '<div class="kpis">' + kpi(d.stars || 0, 'sao', 'Hôm nay ' + ((d.log[today()] || {}).s || 0) + ' sao') + kpi(sk, 'ngày học liền', days28 + ' ngày học trong 4 tuần') +
    kpi(heard ? Math.round(right * 100 / heard) + '%' : '–', 'nghe đúng', heard ? right + '/' + heard + ' câu' : 'Chưa luyện nghe') +
    kpi(sps.length ? spOk + '/' + sps.length : '–', 'nói đạt 2 sao trở lên', sps.length ? 'tính theo lần tốt nhất' : 'Chưa luyện nói') +
    kpi(dd + '/' + DIALOGS.length, 'hội thoại đã đóng vai', '') + '</div>' +
    '<div class="rgrid"><section class="panel"><h2>12 tuần gần đây</h2><p class="muted" style="margin:2px 0 12px">Mỗi ô là một ngày, màu càng đậm bé học càng nhiều.</p><div class="heatwrap"><div class="heatdays"><span>T2</span><span></span><span>T4</span><span></span><span>T6</span><span></span><span>CN</span></div><div class="heat" role="img" aria-label="Hoạt động mỗi ngày trong 12 tuần">' + cells + '</div></div>' +
    '<div class="hkey"><span>Ít</span><i></i><i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i><span>Nhiều</span></div></section>' +
    '<section class="panel"><div class="ph"><h2>Từ cần ôn</h2><span class="muted">' + allRv.length + ' từ</span></div>' +
    (rv.length ? '<ul class="rvl">' + rv.map(x => '<li><span class="tp" style="--tint:var(--t' + x.w.t.tint + ')">' + pic(x.w) + '</span><span class="tt"><b lang="en">' + esc(x.w.en) + '</b><small>' + esc(x.w.vi) + (x.l ? ' · nghe đúng ' + x.l.c + '/' + x.l.n : '') + (x.s ? ' · nói tốt nhất ' + x.s.b + ' sao' : '') + '</small></span>' + spk(x.w.en, 'rv' + x.w.id, 'Nghe ' + x.w.en, 0, 1) + '</li>').join('') + '</ul>' +
      (own ? '<div class="row"><button type="button" class="btn pri" data-act="go-listen" data-t="review">' + I.ear + 'Luyện nghe các từ này</button><button type="button" class="btn" data-act="go-speak" data-t="review">' + I.mic + 'Luyện nói</button></div>' : '<p class="muted" style="font-size:14px">Bé đăng nhập tài khoản của mình rồi vào Báo cáo để luyện lại các từ này.</p>')
      : '<p class="empty">Chưa có từ nào cần ôn. Từ bé nghe sai hoặc nói chưa đạt sẽ hiện ở đây.</p>') + '</section></div>' +
    '<section class="panel" style="margin-top:20px"><h2>Tiến độ theo chủ đề</h2><div class="trows">' + topics.map(x => '<div class="tr"><span class="tn"><span class="emo">' + x.t.e + '</span>' + esc(x.t.vi) + '</span><span class="meter"><i style="width:' + Math.round(x.l * 100 / x.n) + '%"></i></span><span class="tv">' + x.l + '/' + x.n + '</span><span class="ta">' + (x.acc == null ? '–' : x.acc + '%') + '</span></div>').join('') + '</div>' +
    '<p class="muted" style="margin-top:8px;font-size:14px">Cột số: từ đã thuộc trên tổng số từ. Cột cuối: tỷ lệ nghe đúng của chủ đề.</p></section>' +
    '<section class="panel" style="margin-top:20px"><h2>Lịch sử luyện tập</h2>' + (d.hist.length ? '<div class="scroll"><table class="htab"><thead><tr><th>Thời gian</th><th>Bài</th><th>Nội dung</th><th class="n">Kết quả</th></tr></thead><tbody>' +
      d.hist.slice(0, 15).map(h => '<tr><td class="nw">' + fmtT(h.t) + '</td><td>' + (h.k === 'nghe' ? 'Luyện nghe' : 'Luyện nói') + ' · ' + (h.m === 'w' ? 'từ' : 'câu') + '</td><td>' + esc(srcLabel(h.m, h.s)) + '</td><td class="n">' + (+h.sc || 0) + '/' + (+h.n || 0) + '</td></tr>').join('') + '</tbody></table></div>'
      : '<p class="empty">Chưa có lượt luyện nào. Làm một lượt <a href="#luyen-nghe">Luyện nghe</a> hoặc <a href="#luyen-noi">Luyện nói</a> để có dữ liệu.</p>') + '</section>';
}

/* ---------- Trang: Đăng nhập, Hồ sơ, Quản lý ---------- */
const AVS = ['🐱', '🐶', '🐰', '🐼', '🦊', '🐸', '🦁', '🐵', '🐻', '🐧', '👩', '👨'];
const ROLE = {kid:'Bé', parent:'Quản lý'};
// Tài khoản quản trị mặc định của hệ thống: tự tạo khi chưa có, có quyền quản lý và tạo tài khoản, không xoá được
const ADMIN_U = 'admin', ADMIN_PW = '133456';
const isSys = a => !!a && a.u === ADMIN_U;
const roleName = a => isSys(a) ? 'Quản trị' : ROLE[a.role] || ROLE.kid;
const defPwNote = () => S.defPw ? '<p class="warn" role="note"><span>Tài khoản <b>admin</b> đang dùng mật khẩu mặc định. Bé nào biết mật khẩu này cũng vào được mục Quản lý, nên <a href="#ho-so">đổi mật khẩu</a> ngay nhé.</span></p>' : '';
async function ensureAdmin(users){
  if(users.some(isSys)) return;
  try {
    const acc = await makeAccount({name:ADMIN_U, u:ADMIN_U, p:ADMIN_PW, role:'parent', av:'🛡️', sys:1});
    users.push(acc);
  } catch(e){ /* không ghi được (trình duyệt cũ hoặc chỉ có quyền xem): dùng màn tạo tài khoản đầu tiên */ }
}
const avPick = (name, cur) => '<fieldset class="avp"><legend>Hình đại diện</legend>' + AVS.map((a, i) => '<label><input type="radio" name="' + name + '" value="' + a + '"' + ((cur ? cur === a : i === 0) ? ' checked' : '') + '><span class="emo">' + a + '</span></label>').join('') + '</fieldset>';
const pwField = (id, name, label, ac) => '<label for="' + id + '">' + label + '</label><div class="pw"><input id="' + id + '" name="' + name + '" type="password" autocomplete="' + ac + '" maxlength="40"><button type="button" class="btn ghost sm" data-act="pw-eye" data-for="' + id + '" aria-label="Hiện mật khẩu">Hiện</button></div>';
const uField = (id, val, ac) => '<label for="' + id + '">Tên đăng nhập</label><input id="' + id + '" name="u" autocomplete="' + (ac || 'username') + '" autocorrect="off" spellcheck="false" maxlength="20" value="' + esc(val || '') + '" placeholder="Ví dụ: Bin">';
function deck(){
  return '<div class="deck" aria-hidden="true">' + today5().slice(0, 3).map((w, i) => '<div class="dk d' + i + '" style="--tint:var(--t' + w.t.tint + ')"><span class="dkp">' + pic(w) + '</span><b lang="en">' + esc(w.en) + '</b><small>' + esc(w.vi) + '</small></div>').join('') + '</div>';
}
function authShell(card){
  return '<div class="wel"><div class="welt"><h1>Bé học tiếng Anh mỗi ngày</h1><p class="sub">Từ vựng theo chữ cái và chủ đề, hội thoại ngắn, luyện nghe, luyện nói. Mỗi bé một tài khoản riêng, bố mẹ xem tiến bộ trong Báo cáo.</p>' + deck() + '</div>' +
    '<section class="panel wf">' + card + '</section></div>';
}
function vLogin(){
  const locked = Date.now() < S.lockUntil;
  return authShell('<h2>Đăng nhập</h2><form class="kform" data-form="login" novalidate>' + uField('lg-u', S.lastU) + pwField('lg-p', 'p', 'Mật khẩu', 'current-password') +
    '<p class="err" role="alert">' + (locked ? 'Sai nhiều lần, chờ 30 giây rồi thử lại.' : '') + '</p><button type="submit" class="btn pri">Đăng nhập</button></form>' +
    '<p class="muted note2">Chưa có tài khoản? Nhờ bố mẹ hoặc cô giáo tạo trong mục Quản lý.</p>' + moveNote() +
    (Store.owner ? '<details class="det"><summary>Quên mật khẩu? Chủ trang đặt lại tại đây</summary><form class="kform" data-form="owner-reset" novalidate>' + uField('or-u', '', 'off') + pwField('or-p', 'p', 'Mật khẩu mới', 'new-password') + '<p class="err" role="alert"></p><button type="submit" class="btn">Đặt lại mật khẩu</button></form></details>' : ''));
}
function moveNote(){
  if(FB_CFG && !IN_CLAUDE) return FB.fam ? '' : '<p class="muted note2">Đã dùng ở máy khác? Đăng nhập bằng đúng tài khoản đó, máy này tự lấy tài khoản và tiến độ chung.</p>';
  if(Store.mode !== 'local') return '';
  if(IN_CLAUDE) return '<p class="warn">Chưa kết nối được dữ liệu chung trên Claude, nên máy này chỉ thấy tài khoản lưu trên chính máy này. Tải lại trang; nếu vẫn vậy, hãy mở trên máy tính hoặc dùng <a href="' + PAGES_URL + '" target="_blank" rel="noopener">bản GitHub</a>.</p>';
  return '<details class="det move"' + (S.fresh ? ' open' : '') + '><summary>Đăng nhập ở máy khác được, máy này báo sai?</summary>' +
    '<p class="muted">Bản này lưu tài khoản riêng trên từng máy: tài khoản tạo (hoặc mật khẩu đổi) ở máy khác chưa có ở máy này. Chuyển sang:</p>' +
    '<ol class="steps"><li>Trên máy cũ: đăng nhập tài khoản quản lý › <b>Quản lý</b> › <b>Tải file sao lưu</b>.</li><li>Gửi file sang máy này (AirDrop, Zalo, email…).</li>' +
    (S.fresh ? '<li>Bấm nút dưới đây, chọn file vừa nhận.</li></ol><label class="btn pri" for="bk-file">Nhận tài khoản từ máy khác</label><input type="file" id="bk-file" class="vh" accept=".json,application/json">'
             : '<li>Trên máy này: đăng nhập tài khoản quản lý › <b>Quản lý</b> › <b>Khôi phục từ file sao lưu</b>, chọn file vừa nhận.</li></ol>') + '</details>';
}
function vFirst(){
  return authShell('<h2>Tạo tài khoản quản lý</h2><p class="muted" style="margin-bottom:8px">Trang chưa có tài khoản nào. Tài khoản đầu tiên dành cho bố mẹ hoặc cô giáo: tạo tài khoản cho các bé, xem bảng tài khoản và báo cáo.</p>' +
    '<form class="kform" data-form="first" novalidate>' + uField('fs-u', '', 'username') + pwField('fs-p', 'p', 'Mật khẩu', 'new-password') +
    '<p class="err" role="alert"></p><button type="submit" class="btn pri">Tạo tài khoản và vào trang</button></form>');
}
function vProfile(){
  const a = S.acc, lc = BUILTIN.filter(w => D.learned[w.id]).length;
  return head('Hồ sơ của ' + esc(a.name), '', false) + defPwNote() + '<div class="pgrid">' +
    '<section class="panel"><div class="me"><span class="bigav emo" aria-hidden="true">' + esc(a.av) + '</span><div><h2>' + esc(a.name) + '</h2><p class="muted">' + roleName(a) + '</p><p class="muted">Tạo ngày ' + vnDate(ymd(new Date(a.created))) + ' · ' + (D.stars || 0) + ' sao · ' + lc + ' từ đã thuộc</p></div></div>' +
    '<details class="det"><summary>Đổi hình đại diện</summary><form class="kform" data-form="me-edit" novalidate>' + avPick('av', a.av) + '<p class="err" role="alert"></p><button type="submit" class="btn pri">Lưu</button></form></details>' +
    '<details class="det"><summary>Đổi mật khẩu</summary><form class="kform" data-form="pw-change" novalidate>' + pwField('pc-o', 'o', 'Mật khẩu hiện tại', 'current-password') + pwField('pc-n', 'n', 'Mật khẩu mới', 'new-password') + '<p class="err" role="alert"></p><button type="submit" class="btn pri">Đổi mật khẩu</button></form></details></section>' +
    '<section class="panel"><h2>Đăng xuất</h2><p class="muted">Đăng xuất để bé khác đăng nhập trên máy này. Tiến độ đã được lưu.</p><div class="row" style="margin-top:10px"><button type="button" class="btn pri" data-act="logout">Đăng xuất</button>' + (isParent() ? '<a class="btn" href="#quan-ly">Mở trang Quản lý</a>' : '') + '</div></section></div>';
}
async function oldProfiles(){
  const a = await Store.oldGet('kid_accs');
  return a && Array.isArray(a.list) ? a.list.filter(x => x && x.key && x.name) : [];
}
async function loadAdmin(){
  if(S.admBusy || !isParent()) return;
  S.admBusy = true;
  try {
    const [us, pr, lg, old] = await Promise.all([Store.list(T.users), Store.list(T.prog), Store.list(T.logins), oldProfiles()]);
    S.adm = {users:us.map(x => x.data).filter(a => a && a.u && a.name), prog:Object.fromEntries(pr.map(x => [x.id, fixDat(x.data)])),
      logins:lg.map(x => x.data).filter(x => x && x.u).sort((a, b) => b.at - a.at), n:{users:us.length, prog:pr.length, logins:lg.length}};
    S.old = old; S.admAt = Date.now();
  } catch(e){ S.adm = {users:[], prog:{}, logins:[], n:{users:0, prog:0, logins:0}}; }
  S.admBusy = false;
  if(['quan-ly', 'bao-cao'].includes(S.view)) render();
}
const EV = {in:'Đăng nhập', out:'Đăng xuất', fail:'Nhập sai mật khẩu'};
function syncPanel(users){
  if(IN_CLAUDE) return '';
  let b;
  if(!FB_CFG) b = '<p class="muted">Bản này đang lưu riêng trên từng máy. Để mọi điện thoại, iPad, máy tính dùng chung tài khoản và tiến độ, cần nối cơ sở dữ liệu Firebase (miễn phí): làm theo hướng dẫn trong <a href="https://github.com/nguyenlykt305-ops/nguyenlykt305-ops.github.io/blob/main/be-hoc-tieng-anh/deploy/HUONG-DAN-FIREBASE.md" target="_blank" rel="noopener">HUONG-DAN-FIREBASE</a>. Trong lúc chờ, chuyển tài khoản bằng file sao lưu bên dưới.</p>';
  else if(!FB.fam) b = '<p class="muted">Chưa bật. Bật đồng bộ thì tài khoản tạo ở máy nào cũng đăng nhập được ở mọi máy (điện thoại, iPad, máy tính), tiến độ của bé tự cộng chung. Tài khoản đang có trên máy này được đưa lên dữ liệu chung.</p><div class="row" style="margin-top:10px"><button type="button" class="btn pri" data-act="fb-on">Bật đồng bộ</button></div>';
  else {
    const nocap = users.filter(a => !a.cap).map(a => '<b>' + esc(a.name) + '</b>');
    b = '<p><span class="dot ' + (FB.db ? 'ok' : 'off') + '"></span><b>' + (FB.db ? 'Đang đồng bộ' : 'Chưa kết nối được, đang dùng dữ liệu trên máy') + '</b> · ' + users.length + ' tài khoản dùng chung.</p>' +
      '<p class="muted">Ở máy mới: mở trang, đăng nhập bằng tài khoản của mình là xong. Tạo, xoá, đổi mật khẩu ở máy nào cũng áp dụng cho mọi máy.</p>' +
      (nocap.length ? '<p class="muted">' + nocap.join(', ') + ' chưa từng đăng nhập từ khi bật đồng bộ, nên ở máy mới cần đăng nhập tài khoản bố mẹ trước (hoặc đặt lại mật khẩu cho bé ở đây).</p>' : '') +
      '<div class="row" style="margin-top:10px"><button type="button" class="btn ghost sm" data-act="fb-off">Ngừng đồng bộ trên máy này</button></div>';
  }
  return '<section class="panel" style="margin-top:20px" id="dong-bo"><h2>Đồng bộ nhiều máy</h2>' + b + '</section>';
}
function vConsole(){
  if(!isParent()) return head('Quản lý', 'Chỉ tài khoản quản lý (bố mẹ hoặc cô giáo) mới vào được mục này.', false);
  const A = S.adm;
  if(!A){ loadAdmin(); return head('Quản lý tài khoản', '', false) + '<div class="loading">Đang tải bảng tài khoản…</div>'; }
  const td = today(), users = A.users.slice().sort((a, b) => (a.role === 'parent') - (b.role === 'parent') || (b.last || 0) - (a.last || 0));
  const kids = users.filter(u => u.role !== 'parent'), pg = u => u.u === S.acc.u ? D : (A.prog[u.u] || newDat());
  const learnedToday = kids.filter(u => { const L = pg(u).log[td]; return L && L.a > 0; }).length;
  const kpi = (b, s) => '<div class="panel kpi"><b>' + b + '</b><span>' + s + '</span></div>';
  const rows = users.map(u => { const d = pg(u), ld = lastDay(d), me = u.u === S.acc.u;
    return '<tr><td data-l="Tên đăng nhập"><span class="who"><span class="kav2 emo" aria-hidden="true">' + esc(u.av) + '</span><b>' + esc(u.name) + '</b></span></td><td data-l="Vai trò"><span class="rl r-' + u.role + (isSys(u) ? ' r-sys' : '') + '">' + roleName(u) + '</span></td>' +
      '<td data-l="Sao" class="n">' + (d.stars || 0) + '</td><td data-l="Từ đã thuộc" class="n">' + BUILTIN.filter(w => d.learned[w.id]).length + '</td><td data-l="Học gần nhất" class="nw">' + (ld ? vnDate(ld) : '–') + '</td><td data-l="Đăng nhập gần nhất" class="nw">' + (u.last ? fmtT(u.last) : 'Chưa') + '</td>' +
      '<td data-l="" class="ac"><button type="button" class="btn sm" data-act="adm-rep" data-u="' + esc(u.u) + '">Báo cáo</button>' + (isSys(u) && !me ? '' : '<button type="button" class="btn sm ghost" data-act="adm-reset" data-u="' + esc(u.u) + '">Đặt lại mật khẩu</button>') + (me || isSys(u) ? '' : '<button type="button" class="btn sm ghost dz" data-act="adm-del" data-u="' + esc(u.u) + '">Xóa</button>') + '</td></tr>'; }).join('');
  const logs = A.logins.slice(0, 15).map(x => { const u = A.users.find(y => y.u === x.u); return '<tr><td data-l="Thời gian" class="nw">' + fmtT(x.at) + '</td><td data-l="Tài khoản">' + esc(u ? u.name : x.u) + '</td><td data-l="Sự kiện"><span class="ev ' + esc(x.ev) + '">' + (EV[x.ev] || esc(x.ev)) + '</span></td></tr>'; }).join('');
  return head('Quản lý tài khoản', '', false) + defPwNote() +
    '<div class="kpis">' + kpi(kids.length, 'tài khoản bé') + kpi(users.length - kids.length, 'tài khoản quản lý') + kpi(learnedToday + '/' + kids.length, 'bé học hôm nay') + kpi(kids.reduce((s, u) => s + (pg(u).stars || 0), 0), 'sao của các bé') + '</div>' +
    '<section class="panel"><div class="ph"><h2>Bảng tài khoản</h2><button type="button" class="btn sm ghost" data-act="adm-reload">Tải lại</button></div>' +
    '<div class="scroll"><table class="atab stack"><thead><tr><th>Tên đăng nhập</th><th>Vai trò</th><th class="n">Sao</th><th class="n">Từ đã thuộc</th><th>Học gần nhất</th><th>Đăng nhập gần nhất</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></section>' +
    '<div class="pgrid" style="margin-top:20px"><section class="panel"><h2>Tạo tài khoản</h2><form class="kform" data-form="acc-new" novalidate>' + uField('an-u', '', 'off') +
      pwField('an-p', 'p', 'Mật khẩu', 'new-password') + '<label for="an-r">Vai trò</label><select id="an-r" name="role"><option value="kid">Bé (học bài)</option><option value="parent">Quản lý (bố mẹ, cô giáo)</option></select>' + avPick('av') +
      '<p class="err" role="alert"></p><button type="submit" class="btn pri">Tạo tài khoản</button></form></section>' +
    '<section class="panel"><h2>Lịch sử đăng nhập</h2>' + (logs ? '<div class="scroll"><table class="atab stack"><thead><tr><th>Thời gian</th><th>Tài khoản</th><th>Sự kiện</th></tr></thead><tbody>' + logs + '</tbody></table></div>' : '<p class="empty">Chưa có lượt đăng nhập nào.</p>') + '</section></div>' +
    (S.old.length ? '<section class="panel" style="margin-top:20px"><h2>Hồ sơ từ bản trước</h2><p class="muted">Bản trước lưu hồ sơ bé không có mật khẩu. Đặt tên đăng nhập và mật khẩu để chuyển sang tài khoản mới, giữ nguyên tiến độ.</p>' +
      S.old.map(k => '<form class="oldc" data-form="old-conv" novalidate><input type="hidden" name="key" value="' + esc(k.key) + '"><span class="who"><span class="kav2 emo" aria-hidden="true">' + esc(k.av) + '</span><b>' + esc(k.name) + '</b></span>' +
        '<label class="fld">Tên đăng nhập<input name="u" spellcheck="false" maxlength="20" autocomplete="off" value="' + esc(k.name) + '"></label><label class="fld">Mật khẩu<input name="p" type="password" maxlength="40" autocomplete="new-password"></label><button type="submit" class="btn pri sm">Chuyển</button><p class="err" role="alert"></p></form>').join('') + '</section>' : '') +
    syncPanel(A.users) + '<div class="pgrid" style="margin-top:20px"><section class="panel"><h2>Từ của nhà mình</h2><p class="muted">' + S.words.length + ' từ, các bé đều thấy.</p><a class="btn" href="#chu-de-nha-minh" style="margin-top:10px">Thêm hoặc sửa từ</a></section>' +
    '<section class="panel"><h2>Sao lưu và khôi phục</h2><p class="muted">Gồm tài khoản, tiến độ của các bé, từ riêng và lịch sử đăng nhập. File này cũng dùng để đưa dữ liệu vào bảng (thư mục db).' + (Store.mode === 'local' ? ' Bản này lưu trên từng máy: muốn dùng tài khoản ở máy khác, tải file này rồi khôi phục trên máy kia.' : '') + '</p><div class="row" style="margin-top:10px"><button type="button" class="btn pri" data-act="bk-save">Tải file sao lưu</button><button type="button" class="btn" data-act="bk-copy">Sao chép dữ liệu</button></div>' +
      '<label class="fld" for="bk-file" style="margin-top:12px">Khôi phục từ file sao lưu<input type="file" id="bk-file" accept=".json,application/json"></label></section></div>';
}

/* ---------- Thẻ từ to (cửa sổ) ---------- */
function renderOv(){
  const ov = $('#ov');
  if(!S.fc || !S.acc){ if(!ov.hidden){ ov.hidden = true; ov.innerHTML = ''; document.body.classList.remove('lock'); } return; }
  const list = S.fc.list, w = WMAP[list[S.fc.i]];
  if(!w){ S.fc = null; return renderOv(); }
  const had = !ov.hidden;
  ov.innerHTML = '<div class="ovb" data-act="close"></div>' + flash(w, list.length, S.fc.i, false);
  ov.hidden = false; document.body.classList.add('lock');
  if(!had){ const x = ov.querySelector('.x'); if(x) x.focus({preventScroll:true}); }
}

/* ---------- Điều hướng ---------- */
const NAV = [['hom-nay', 'Hôm nay', I.sun], ['chu-cai', 'Chữ cái', I.abc], ['chu-de', 'Chủ đề', I.grid], ['hoi-thoai', 'Hội thoại', I.chat], ['luyen-nghe', 'Luyện nghe', I.ear], ['luyen-noi', 'Luyện nói', I.mic], ['bao-cao', 'Báo cáo', I.chart], ['quan-ly', 'Quản lý', I.user, 1]];
function route(){
  const h = (location.hash || '').slice(1);
  let v = 'hom-nay';
  if(h.startsWith('chu-cai')){ v = 'chu-cai'; const l = h.slice(8); S.letter = LETTERS.includes(l) ? l : (S.letter || 'a'); }
  else if(h.startsWith('chu-de')){ v = 'chu-de'; S.topic = TMAP[h.slice(7)] ? h.slice(7) : null; }
  else if(h.startsWith('hoi-thoai')){ v = 'hoi-thoai'; const id = h.slice(10); if(S.dlg !== id) S.role = null; S.dlg = DMAP[id] ? id : null; }
  else if(['luyen-nghe', 'luyen-noi', 'bao-cao', 'ho-so', 'quan-ly'].includes(h)) v = h;
  if(v !== S.view) S.res = null;
  S.view = v;
}
const VIEWS = {'hom-nay':vHome, 'chu-cai':vAbc, 'chu-de':vTopics, 'hoi-thoai':vDlg, 'luyen-nghe':vListen, 'luyen-noi':vSpeak, 'bao-cao':vReport, 'ho-so':vProfile, 'quan-ly':vConsole};
function go(h){ if(location.hash === '#' + h) render(); else location.hash = h; }
function render(){
  const m = $('#main'), kid = $('#kid'), out = $('#out');
  const notice = '<p id="notice" class="notice"' + (S.notice ? '' : ' hidden') + '>' + esc(S.notice) + '</p>';
  const authed = !S.booting && !!S.acc;
  $('.nav').hidden = !authed; kid.hidden = !authed; out.hidden = !authed; $('#stars').hidden = !authed;
  if(S.booting){ m.innerHTML = '<div class="loading">Đang tải dữ liệu…</div>'; return; }
  if(!authed){ m.innerHTML = notice + (S.first ? vFirst() : vLogin()) + FOOT; renderOv(); return; }
  kid.innerHTML = '<span class="kav emo" aria-hidden="true">' + esc(S.acc.av) + '</span><span class="knm">' + esc(S.acc.name) + '</span>';
  kid.setAttribute('aria-current', S.view === 'ho-so' ? 'page' : 'false');
  m.innerHTML = notice + (VIEWS[S.view] || vHome)() + FOOT;
  $('#nav').innerHTML = NAV.filter(n => !n[3] || isParent()).map(n => '<a href="#' + n[0] + '"' + (S.view === n[0] ? ' aria-current="page"' : '') + '>' + n[2] + '<span>' + n[1] + '</span></a>').join('');
  { const nv = $('#nav'), cur = nv && nv.querySelector('[aria-current]');   // màn hẹp (điện thoại, iPad chia đôi): cuộn cho mục đang mở hiện ra
    if(cur && nv.scrollWidth > nv.clientWidth + 2){ const l = cur.offsetLeft - nv.offsetLeft, r = l + cur.offsetWidth; if(l < nv.scrollLeft || r > nv.scrollLeft + nv.clientWidth) nv.scrollLeft = Math.max(0, l - (nv.clientWidth - cur.offsetWidth) / 2); } }
  $('#stars b').textContent = D.stars || 0;
  renderOv();
  if(S.plKey) markPl(S.plKey);
  recPaint();
}
let paintT = 0;
function paintAgain(){ cancelAnimationFrame(paintT); paintT = requestAnimationFrame(render); }
const FOOT = '';

/* ---------- Tài khoản: đăng nhập, đăng xuất, tạo, sửa ---------- */
async function enter(acc, pw){
  await flushAll();
  S.acc = acc;
  S.defPw = isSys(acc) && (pw !== undefined ? pw === ADMIN_PW : await pwCheck(ADMIN_PW, acc));
  D = fixDat(await Store.get(T.prog, acc.u));
  S.LQ = null; S.SP = null; S.role = null; S.res = null; S.hi = 0; S.fc = null; S.rep = null; S.repD = null; S.adm = null; S.edit = null;
  sessSet(acc.u);
}
async function logout(){
  stopSay(); if(REC) recStop();
  const u = S.acc && S.acc.u;
  await flushAll();
  if(u) logEv(u, 'out');
  S.acc = null; D = newDat(); sessSet(null); S.lastU = u || ''; S.adm = null; S.fc = null; S.rep = null; S.repD = null; S.old = [];
  if(location.hash) history.replaceState(null, '', location.pathname + location.search);
  route(); render();
  toast('Đã đăng xuất.');
}
async function makeAccount(o){
  const h = await pwHash(o.p);
  const acc = Object.assign({u:o.u, name:o.name, av:o.av || AVS[0], role:o.role === 'parent' ? 'parent' : 'kid', created:Date.now(), last:0, logins:0}, o.sys ? {sys:1} : {}, h);
  await Store.set(T.users, acc.u, acc);
  if(!(await Store.get(T.prog, acc.u))) await Store.set(T.prog, acc.u, o.dat || newDat());
  return acc;
}
function ferr(f, m){ const p = f.querySelector('.err'); if(p) p.textContent = m; return false; }
const busy = (f, on) => { const b = f.querySelector('[type=submit]'); if(b) b.disabled = on; };
const val = (f, k) => (f[k] ? f[k].value : '').trim().replace(/\s+/g, ' ');
const avOf = (f, d) => (f.querySelector('input[name=av]:checked') || {}).value || d || AVS[0];
function pwRules(p){ return p ? '' : 'Hãy nhập mật khẩu.'; }

const FORM = {};
FORM.login = async f => {
  if(Date.now() < S.lockUntil) return ferr(f, 'Sai nhiều lần, chờ 30 giây rồi thử lại.');
  const u = normU(f.u.value), p = f.p.value;
  if(!u || !p) return ferr(f, 'Hãy nhập tên đăng nhập và mật khẩu.');
  busy(f, true); ferr(f, '');
  let acc = await Store.get(T.users, u), ok = await pwCheck(p, acc);
  // Máy chưa nối dữ liệu chung (hoặc chưa có tài khoản này): thử mở hộp chìa khoá của tài khoản
  if((!ok || !FB.fam) && FB_CFG && !IN_CLAUDE && await fbConnect()){
    const found = await capRead(u, p);
    if(found){
      if(found.fam !== FB.fam) await fbJoin(found.fam); else Store.mode = 'fb';
      acc = await Store.get(T.users, u); ok = await pwCheck(p, acc);
      if(ok && !acc.cap){ acc.cap = found.id; }
    }
  }
  busy(f, false);
  if(!ok){
    if(acc) logEv(u, 'fail');
    if(++S.fail >= 5){ S.fail = 0; S.lockUntil = Date.now() + 30000; return ferr(f, 'Sai nhiều lần, chờ 30 giây rồi thử lại.'); }
    const here = Store.mode === 'local';
    if(!acc && FB_CFG) return ferr(f, FB.fam && FB.db ? 'Chưa có tài khoản “' + u + '”. Kiểm tra lại tên đăng nhập.' : !FB.db && FB.err ? 'Máy này chưa có tài khoản “' + u + '”, và chưa kết nối được dữ liệu chung: ' + fbMsg()
      : 'Máy này chưa có tài khoản “' + u + '”. Nếu tài khoản tạo ở máy khác: bố mẹ bật đồng bộ ở máy đó (Quản lý › Đồng bộ nhiều máy), rồi đăng nhập ở máy này bằng tài khoản bố mẹ một lần.');
    if(!acc) return ferr(f, here ? 'Máy này chưa có tài khoản “' + u + '”. Tài khoản tạo ở máy khác phải chuyển sang máy này (xem hướng dẫn bên dưới).' : 'Chưa có tài khoản “' + u + '”. Kiểm tra lại tên đăng nhập.');
    if(here && isSys(acc) && p !== ADMIN_PW && await pwCheck(ADMIN_PW, acc)) return ferr(f, 'Mật khẩu chưa đúng. Trên máy này admin vẫn dùng mật khẩu mặc định: mật khẩu đổi ở máy khác không tự chuyển sang máy này.');
    return ferr(f, 'Mật khẩu chưa đúng.' + (here && !FB_CFG ? ' Nếu đã đổi mật khẩu ở máy khác thì máy này vẫn giữ mật khẩu cũ.' : ''));
  }
  S.fail = 0; acc.last = Date.now(); acc.logins = (acc.logins || 0) + 1;
  await enter(acc, p); saveAcc(); logEv(u, 'in'); capSync(S.acc, p).catch(() => {});
  toast('Chào ' + acc.name + '!' + (S.defPw ? ' Nhớ đổi mật khẩu mặc định nhé.' : '')); go(S.defPw ? 'ho-so' : 'hom-nay');
};
FORM.first = async f => {
  const name = cleanName(f.u.value), u = normU(f.u.value), p = f.p.value;
  if(!validU(u)) return ferr(f, MSG_U);
  const e = pwRules(p); if(e) return ferr(f, e);
  busy(f, true);
  if((await Store.list(T.users)).length){ busy(f, false); S.first = false; render(); return toast('Trang đã có tài khoản. Hãy đăng nhập.'); }
  let acc;
  try { acc = await makeAccount({name, u, p, role:'parent', av:'👩'}); } catch(x){ busy(f, false); return ferr(f, 'Trình duyệt này không hỗ trợ mã hóa mật khẩu. Hãy mở bằng Chrome, Edge hoặc Safari mới.'); }
  acc.last = Date.now(); acc.logins = 1; S.first = false;
  await enter(acc); saveAcc(); logEv(u, 'in');
  toast('Đã tạo tài khoản quản lý. Giờ tạo tài khoản cho các bé nhé.'); go('quan-ly');
};
FORM['owner-reset'] = async f => {
  if(!Store.owner) return;
  const u = normU(f.u.value), p = f.p.value, e = pwRules(p);
  if(e) return ferr(f, e);
  const acc = await Store.get(T.users, u);
  if(!acc) return ferr(f, 'Không có tài khoản ' + cleanName(f.u.value) + '.');
  Object.assign(acc, await pwHash(p)); await Store.set(T.users, u, acc);
  ferr(f, ''); f.reset(); toast('Đã đặt lại mật khẩu cho ' + acc.name + '.');
};
FORM['acc-new'] = async f => {
  if(!isParent()) return;
  const name = cleanName(f.u.value), u = normU(f.u.value), p = f.p.value, role = f.role.value;
  if(!validU(u)) return ferr(f, MSG_U);
  const e = pwRules(p); if(e) return ferr(f, e);
  busy(f, true);
  if(await Store.get(T.users, u)){ busy(f, false); return ferr(f, 'Tên đăng nhập ' + name + ' đã có người dùng.'); }
  const acc = await makeAccount({name, u, p, role, av:avOf(f)});
  await capSync(acc, p);
  busy(f, false); f.reset(); S.adm = null; toast('Đã tạo tài khoản ' + name + '.'); render();
};
FORM['me-edit'] = f => {
  S.acc.av = avOf(f, S.acc.av); saveAcc(); toast('Đã lưu.'); render();
};
FORM['pw-change'] = async f => {
  const o = f.o.value, n = f.n.value;
  if(!(await pwCheck(o, S.acc))) return ferr(f, 'Mật khẩu hiện tại chưa đúng.');
  const e = pwRules(n); if(e) return ferr(f, e);
  Object.assign(S.acc, await pwHash(n)); S.defPw = isSys(S.acc) && n === ADMIN_PW; saveAcc(); await capSync(S.acc, n); f.reset(); ferr(f, ''); toast('Đã đổi mật khẩu.'); render();
};
FORM['old-conv'] = async f => {
  if(!isParent()) return;
  const key = f.key.value, name = cleanName(f.u.value), u = normU(f.u.value), p = f.p.value, k = S.old.find(x => x.key === key);
  if(!k) return;
  if(!validU(u)) return ferr(f, MSG_U);
  const e = pwRules(p); if(e) return ferr(f, e);
  if(await Store.get(T.users, u)) return ferr(f, 'Tên đăng nhập ' + name + ' đã có người dùng.');
  busy(f, true);
  const dat = fixDat(await Store.oldGet('kid_dat_' + key));
  await makeAccount({name, u, p, role:'kid', av:k.av, dat});
  const rest = S.old.filter(x => x.key !== key);
  await Store.oldSet('kid_accs', {v:1, list:rest});
  S.old = rest; S.adm = null; toast('Đã chuyển hồ sơ ' + k.name + ' thành tài khoản ' + name + '.'); render();
};
FORM.word = f => {
  if(!isParent()) return;
  const en = val(f, 'en'), vi = val(f, 'vi');
  if(!/[A-Za-z]/.test(en)) return ferr(f, 'Hãy nhập từ tiếng Anh.');
  if(!vi) return ferr(f, 'Hãy nhập nghĩa tiếng Việt.');
  const rec = {en, vi, pic:val(f, 'pic') || '⭐', ipa:val(f, 'ipa').replace(/^\/|\/$/g, ''), ex:val(f, 'ex'), exv:val(f, 'exv'), by:S.acc.u};
  let w;
  if(S.edit && (w = S.words.find(x => x.id === S.edit))){ Object.assign(w, rec); S.edit = null; toast('Đã lưu từ ' + en + '.'); }
  else { w = Object.assign({id:Date.now().toString(36), at:Date.now()}, rec); S.words.push(w); toast('Đã thêm từ ' + en + '.'); }
  persist(T.words, w.id, w, 0); rebuild(); render();
};

/* ---------- Sao lưu và khôi phục ---------- */
async function exportData(){
  await flushAll();
  const [us, pr, lg] = await Promise.all([Store.list(T.users), Store.list(T.prog), Store.list(T.logins).catch(() => [])]);
  return {format:'be-hoc-tieng-anh', v:2, at:new Date().toISOString(), users:us.map(x => x.data), progress:Object.fromEntries(pr.map(x => [x.id, x.data])), words:S.words,
    logins:lg.map(x => Object.assign({id:x.id}, x.data))};
}
async function saveFile(name, data, mime){
  if(window.claude && typeof window.claude.use === 'function'){
    let dl = null; try { dl = await window.claude.use('downloads'); } catch(e){ dl = null; }
    if(!dl) return 'fail';
    try { await dl.save({filename:name, data:new Blob([data], {type:mime})}); return 'saved'; }
    catch(e){ const c = e && e.code; return c === 'declined' ? 'declined' : c === 'rate_limited' ? 'busy' : 'fail'; }
  }
  try {
    const u = URL.createObjectURL(new Blob([data], {type:mime}));
    const l = document.createElement('a'); l.href = u; l.download = name; document.body.appendChild(l); l.click(); l.remove();
    setTimeout(() => URL.revokeObjectURL(u), 15000); return 'saved';
  } catch(e){ return 'fail'; }
}
async function importData(o){
  if(!o || o.format !== 'be-hoc-tieng-anh' || !Array.isArray(o.users)) return toast('File này không phải file sao lưu của Bé học tiếng Anh (bản có đăng nhập).');
  const ok = await ask({title:'Khôi phục dữ liệu?', text:'Sẽ thêm hoặc thay ' + o.users.length + ' tài khoản và ' + (o.words || []).length + ' từ riêng bằng dữ liệu trong file. Tài khoản đang đăng nhập được giữ nguyên.', ok:'Khôi phục'});
  if(!ok) return;
  for(const a of o.users){
    if(!a || !validU(String(a.u || '')) || !a.name || !a.hash || !a.salt || (S.acc && a.u === S.acc.u)) continue;
    await Store.set(T.users, a.u, {u:a.u, name:String(a.name).slice(0, 30), av:String(a.av || AVS[0]).slice(0, 8), role:a.role === 'parent' ? 'parent' : 'kid', salt:String(a.salt), hash:String(a.hash), it:+a.it || 120000, created:+a.created || Date.now(), last:+a.last || 0, logins:+a.logins || 0});
    if(o.progress && o.progress[a.u]) await Store.set(T.prog, a.u, fixDat(o.progress[a.u]));
  }
  for(const w of (o.words || [])){
    if(!w || !w.id || !w.en || !w.vi) continue;
    const c = {id:String(w.id), en:String(w.en), vi:String(w.vi), pic:String(w.pic || '⭐'), ipa:String(w.ipa || ''), ex:String(w.ex || ''), exv:String(w.exv || ''), by:String(w.by || ''), at:+w.at || Date.now()};
    const i = S.words.findIndex(x => x.id === c.id); if(i >= 0) S.words[i] = c; else S.words.push(c);
    await Store.set(T.words, c.id, c);
  }
  rebuild(); S.adm = null; S.fresh = false;
  toast(S.acc ? 'Đã khôi phục dữ liệu.' : 'Đã nhận ' + o.users.length + ' tài khoản. Đăng nhập như ở máy cũ nhé.'); render();
}

/* ---------- Hành động ---------- */
const ACT = {};
ACT.say = a => { const k = a.dataset.pl; let live = true; try { live = !SS || SS.speaking || (TTS && !TTS_OFF); } catch(e){} if(S.plKey && S.plKey === k && live){ stopSay(); return; } say(a.dataset.t, k, +a.dataset.v || 0); act(); };
ACT.tog = a => { const k = a.dataset.k; D[k] = D[k] ? 0 : 1; save(); render(); };
ACT.open = a => { const id = a.dataset.w, list = S.ctx.includes(id) ? S.ctx.slice() : [id]; S.fc = {list, i:list.indexOf(id)}; S.res = null; renderOv(); say(WMAP[id].en, 'f' + id); act(); };
ACT['fb-on'] = async () => {
  if(!isParent() || !FB_CFG) return;
  const p = await ask({title:'Bật đồng bộ nhiều máy', text:'Nhập mật khẩu của tài khoản ' + S.acc.name + ' để xác nhận. Ở máy khác, đăng nhập bằng tài khoản này là máy đó tự nối vào.', input:'Mật khẩu', pw:1, ok:'Bật đồng bộ'});
  if(!p) return;
  if(!(await pwCheck(p, S.acc))) return toast('Mật khẩu chưa đúng.');
  toast('Đang kết nối…');
  if(!(await fbConnect())) return toast(fbMsg());
  await flushAll();
  const found = await capRead(S.acc.u, p);   // đã bật ở máy khác thì nối vào đó, không tạo dữ liệu chung thứ hai
  if(found === undefined) return toast(fbMsg());
  await fbJoin(found ? found.fam : b64u(crypto.getRandomValues(new Uint8Array(24))));
  const me = await Store.get(T.users, S.acc.u); if(me) Object.assign(S.acc, me);
  await capSync(S.acc, p);
  if(FB.err === 'permission-denied'){ famSet(null); FB.fam = null; Store.mode = 'local'; return toast(fbMsg()); }
  S.adm = null; render();
  toast(found ? 'Đã nối máy này với dữ liệu chung.' : 'Đã bật đồng bộ. Ở máy khác, đăng nhập bằng tài khoản ' + S.acc.name + ' là xong.');
};
ACT['fb-off'] = async () => {
  if(!isParent()) return;
  if(!(await ask({title:'Ngừng đồng bộ trên máy này?', text:'Máy này giữ bản sao hiện tại và lưu riêng từ đây. Các máy khác vẫn đồng bộ với nhau. Muốn nối lại, đăng nhập lại bằng tài khoản bố mẹ.', ok:'Ngừng đồng bộ'}))) return;
  await flushAll(); famSet(null); FB.fam = null; Store.mode = 'local'; S.adm = null; render(); toast('Máy này đã ngừng đồng bộ.');
};
ACT['mic-retry'] = () => { DICT_OFF = false; DICT_WHY = ''; render(); };
ACT['copy-url'] = a => {
  const u = a.dataset.u, ok = () => toast('Đã chép đường dẫn. Mở Safari, chạm vào thanh địa chỉ và dán nhé.');
  try { navigator.clipboard.writeText(u).then(ok, () => ask({title:'Đường dẫn trang', text:'Chép đường dẫn này rồi dán vào Safari:', area:u, copy:u, ok:'Xong', cancel:'Đóng'})); }
  catch(e){ ask({title:'Đường dẫn trang', text:'Chép đường dẫn này rồi dán vào Safari:', area:u, copy:u, ok:'Xong', cancel:'Đóng'}); }
};
ACT.close = () => { S.fc = null; S.res = null; if(REC) recStop(); stopSay(); render(); };
ACT['fc-go'] = a => {
  const d = +a.dataset.d;
  let w;
  if(a.dataset.in === '1'){ S.hi = (S.hi + d + 5) % 5; w = today5()[S.hi]; }
  else { const n = S.fc.list.length; S.fc.i = (S.fc.i + d + n) % n; w = WMAP[S.fc.list[S.fc.i]]; }
  S.res = null; render(); say(w.en, 'f' + w.id); act();
};
ACT.hi = a => { S.hi = +a.dataset.i; S.res = null; render(); const w = today5()[S.hi]; say(w.en, 'f' + w.id); act(); };
ACT.learn = a => { const id = a.dataset.w; if(D.learned[id]){ delete D.learned[id]; addStars(-1); } else { D.learned[id] = Date.now(); act(); addStars(1); toast('Giỏi quá! Bé được thêm 1 sao.'); } render(); };
ACT.mic = a => recStart(a.dataset.t, a.dataset.k);
ACT.playall = () => { if(S.playing === 'all'){ stopSay(); return; } act(); sayList(S.ctx.map(id => ({t:WMAP[id].en, k:id})), 'all'); };
ACT['dlg-play'] = () => {
  if(S.playing === 'dlg'){ stopSay(); return; }
  const d = DMAP[S.dlg]; S.role = null;
  sayList(d.l.map((l, i) => ({t:l[1], k:d.id + ':' + i, v:l[0] === 'A' ? 1 : 0})), 'dlg').then(r => { if(r){ const st = D.dl[d.id] || (D.dl[d.id] = {}); st.p = (st.p || 0) + 1; st.t = Date.now(); act(2); } });
};
ACT.role = a => { stopSay(); if(REC) recStop(); S.role = {d:S.dlg, me:a.dataset.k, i:0, done:false}; roleStep(); };
ACT['role-next'] = () => { const R = S.role; if(!R) return; if(REC) recStop(); stopSay(); R.i++; roleStep(); };
ACT['role-stop'] = () => { stopSay(); if(REC) recStop(); S.role = null; S.res = null; render(); };
ACT['go-listen'] = a => { S.lmode = 'w'; S.lsrc = a.dataset.t || ''; S.LQ = mkListen('w', S.lsrc); S.auto = 1; location.hash = 'luyen-nghe'; };
ACT['go-speak'] = a => { S.smode = 'w'; S.ssrc = a.dataset.t || ''; S.SP = null; location.hash = 'luyen-noi'; };
ACT['lq-mode'] = a => { S.lmode = a.dataset.v; S.lsrc = ''; S.LQ = null; stopSay(); render(); };
ACT['lq-say'] = a => lqSay(a.dataset.slow === '1');
ACT['lq-pick'] = a => {
  const Q = S.LQ; if(!Q || Q.pick != null) return;
  Q.pick = +a.dataset.i;
  const it = Q.items[Q.i], ok = it.o[Q.pick].en === it.en;
  tally(it.k, ok); act();
  if(ok){ Q.score++; addStars(1); } else { Q.wrong.push(it); say(it.en, 'lq'); save(); }
  render();
};
ACT['lq-next'] = () => { const Q = S.LQ; Q.i++; Q.pick = null; render(); if(Q.i < Q.items.length) lqSay(); else stopSay(); };
ACT['lq-again'] = () => { S.LQ = mkListen(S.lmode, S.lsrc); render(); lqSay(); };
ACT['sp-mode'] = a => { S.smode = a.dataset.v; S.ssrc = ''; S.SP = null; S.res = null; if(REC) recStop(); render(); };
ACT['sp-go'] = a => { const P = S.SP; if(REC) recStop(); stopSay(); P.i = Math.max(0, P.i + +a.dataset.d); S.res = null; render(); };
ACT['sp-again'] = () => { S.SP = mkSpeak(S.smode, S.ssrc); S.res = null; render(); };
ACT['sp-self'] = a => { const st = +a.dataset.v, key = a.dataset.k; S.res = {key, st, heard:'', self:1}; spRec(key, st); if(st >= 2) addStars(1); onSpoken(key, st); render(); };
ACT['w-edit'] = a => { if(!isParent()) return; S.edit = a.dataset.id; render(); const f = document.getElementById('wf-en'); if(f){ f.scrollIntoView({block:'center'}); f.focus({preventScroll:true}); } };
ACT['w-cancel'] = () => { S.edit = null; render(); };
ACT['w-del'] = async a => {
  if(!isParent()) return;
  const w = S.words.find(x => x.id === a.dataset.id); if(!w) return;
  if(!(await ask({title:'Xóa từ “' + w.en + '”?', text:'Các bé sẽ không còn thấy từ này trong chủ đề Từ của nhà mình.', ok:'Xóa', danger:1}))) return;
  S.words = S.words.filter(x => x !== w); if(S.edit === w.id) S.edit = null;
  const q = WQ[T.words + '/' + w.id]; if(q){ clearTimeout(q.t); delete WQ[T.words + '/' + w.id]; }
  await Store.del(T.words, w.id); rebuild(); render();
};
ACT.logout = () => logout();
ACT['pw-eye'] = a => { const i = document.getElementById(a.dataset.for); if(!i) return; const show = i.type === 'password'; i.type = show ? 'text' : 'password'; a.textContent = show ? 'Ẩn' : 'Hiện'; a.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'); };
ACT['adm-reload'] = () => { S.adm = null; render(); };
ACT['adm-rep'] = async a => {
  const u = a.dataset.u;
  if(u === S.acc.u){ S.rep = null; S.repD = null; }
  else { const acc = (S.adm && S.adm.users.find(x => x.u === u)) || await Store.get(T.users, u); if(!acc) return; S.rep = pubAcc(acc); S.repD = fixDat(await Store.get(T.prog, u)); }
  go('bao-cao');
};
ACT['adm-reset'] = async a => {
  if(!isParent()) return;
  const u = a.dataset.u, acc = await Store.get(T.users, u); if(!acc) return toast('Không tìm thấy tài khoản ' + u + '.');
  if(isSys(acc) && u !== S.acc.u) return toast('Chỉ tài khoản admin mới đổi được mật khẩu admin.');
  const p = await ask({title:'Đặt lại mật khẩu cho ' + acc.name, text:'Nhớ báo mật khẩu mới cho bé.', input:'Mật khẩu mới', pw:1, ok:'Lưu mật khẩu', check:v => pwRules(v)});
  if(!p) return;
  Object.assign(acc, await pwHash(p));
  if(u === S.acc.u){ Object.assign(S.acc, {salt:acc.salt, hash:acc.hash, it:acc.it}); S.defPw = isSys(acc) && p === ADMIN_PW; }
  await Store.set(T.users, u, acc); await capSync(acc, p); toast('Đã đặt lại mật khẩu cho ' + acc.name + '.'); S.adm = null; render();
};
ACT['adm-del'] = async a => {
  if(!isParent()) return;
  const u = a.dataset.u; if(u === S.acc.u) return;
  const acc = S.adm && S.adm.users.find(x => x.u === u); if(!acc) return;
  if(isSys(acc)) return toast('Tài khoản admin là tài khoản hệ thống, không xóa được.');
  if(!(await ask({title:'Xóa tài khoản ' + acc.name + '?', text:'Tài khoản và toàn bộ tiến độ của ' + acc.name + ' sẽ bị xóa, không lấy lại được nếu chưa sao lưu.', ok:'Xóa tài khoản', danger:1}))) return;
  await Store.del(T.users, u); await Store.del(T.prog, u); capDel(acc.cap);
  if(S.rep && S.rep.u === u){ S.rep = null; S.repD = null; }
  S.adm = null; toast('Đã xóa tài khoản ' + acc.name + '.'); render();
};
ACT['bk-save'] = async el => {
  if(!isParent()) return;
  el.disabled = true;
  const d = await exportData(), name = 'be-hoc-tieng-anh-' + today() + '.json';
  const r = await saveFile(name, JSON.stringify(d), 'application/json');
  el.disabled = false;
  if(r === 'saved') toast('Đã lưu ' + name + '.');
  else if(r === 'declined') toast('Bạn đã hủy lưu file.');
  else ACT['bk-copy']();
};
ACT['bk-copy'] = async () => { if(!isParent()) return; const t = JSON.stringify(await exportData()); ask({title:'Dữ liệu sao lưu', text:'Sao chép đoạn này và cất vào ghi chú hoặc email của bạn. Khi cần, lưu thành file .json rồi khôi phục.', area:t, copy:t, ok:'Xong', cancel:'Đóng'}); };

document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]');
  if(a && !a.disabled){ const f = ACT[a.dataset.act]; if(f){ e.preventDefault(); f(a, e); } return; }
  const ip = e.target.closest('a.ipa');
  if(ip){
    const t = ip.dataset.copy;
    try { navigator.clipboard.writeText(t).then(() => toast('Đã chép “' + t + '”. Dán vào ô của toPhonetics rồi bấm Show transcription.'), () => toast('Ở toPhonetics, gõ “' + t + '” rồi bấm Show transcription.')); }
    catch(x){ toast('Ở toPhonetics, gõ “' + t + '” rồi bấm Show transcription.'); }
  }
});
document.addEventListener('submit', e => { const f = e.target.closest('form[data-form]'); if(!f) return; e.preventDefault(); const h = FORM[f.dataset.form]; if(h) Promise.resolve(h(f)).catch(() => { busy(f, false); ferr(f, 'Có lỗi, thử lại nhé.'); }); });
document.addEventListener('change', async e => {
  const t = e.target;
  if(t.id === 'lsrc'){ S.lsrc = t.value; S.LQ = null; stopSay(); render(); }
  else if(t.id === 'ssrc'){ S.ssrc = t.value; S.SP = null; S.res = null; if(REC) recStop(); render(); }
  else if(t.id === 'rep-u'){ ACT['adm-rep']({dataset:{u:t.value}}); }
  else if(t.id === 'bk-file' && t.files && t.files[0]){
    if(!(S.acc ? isParent() : S.fresh)){ t.value = ''; return toast('Chỉ tài khoản quản lý mới khôi phục được dữ liệu.'); }
    const r = new FileReader();
    r.onload = () => { let o = null; try { o = JSON.parse(r.result); } catch(x){} t.value = ''; importData(o); };
    r.readAsText(t.files[0]);
  }
});
document.addEventListener('keydown', e => {
  if(!S.fc) return;
  if(e.key === 'Escape') ACT.close();
  else if(e.key === 'ArrowRight' || e.key === 'ArrowLeft') ACT['fc-go']({dataset:{d:e.key === 'ArrowRight' ? 1 : -1, in:'0'}});
});
window.addEventListener('hashchange', () => {
  const prev = S.view + S.topic + S.dlg + S.letter;
  S.fc = null; route();
  if(prev !== S.view + S.topic + S.dlg + S.letter){ if(S.playing || S.plKey) stopSay(); if(REC) recStop(); S.edit = null; window.scrollTo(0, 0); }
  if(S.view === 'quan-ly' && S.acc && isParent() && S.adm && !S.admBusy && Date.now() - (S.admAt || 0) > 20000) S.adm = null;
  render();
  if(S.auto){ S.auto = 0; if(S.view === 'luyen-nghe') lqSay(); }
});

/* ---------- Khởi động ---------- */
(async () => {
  route(); render();
  if(!IN_CLAUDE){ if(IOS_OTHER) DICT_WHY = 'other'; else { DICT = webDict(); if(DICT) bindDict(); else DICT_WHY = 'none'; } }
  if(IN_CLAUDE){
    Promise.all([window.claude.use('tts').catch(() => null), window.claude.use('dictation').catch(() => null)]).then(([t, d]) => {
      TTS = t || null; DICT = d || null;
      if(DICT) bindDict();
      if((TTS || DICT) && !S.booting) render();
    });
  }
  await Store.init();
  if(!IN_CLAUDE && FB_CFG && (FB.fam = famGet())){
    Store.mode = 'fb';
    if(!(await withTO(fbConnect(), 12000).catch(() => false))){ fbWarn({code:FB.err || 'connect'}); fbConnect().then(ok => { if(ok){ FB.warned = false; } }); }
  }
  const [us, ws] = await Promise.all([Store.list(T.users), Store.list(T.words)]);
  const users = us.map(x => x.data).filter(a => a && a.u);
  await ensureAdmin(users);
  S.first = !users.length;
  S.fresh = Store.mode === 'local' && users.length === 1 && isSys(users[0]) && await pwCheck(ADMIN_PW, users[0]);
  S.words = ws.map(x => x.data).filter(w => w && w.id && w.en).sort((a, b) => (a.at || 0) - (b.at || 0));
  rebuild();
  const ss = sessGet();
  if(ss && ss.u){ const acc = users.find(a => a.u === ss.u); if(acc) await enter(acc); else sessSet(null); }
  S.booting = false; route(); render();
})();
}
