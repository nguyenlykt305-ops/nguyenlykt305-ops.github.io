/* ======================= admin.js · đăng nhập, hồ sơ, quản lý tài khoản và phân quyền, sao lưu, điều hướng, hành động, khởi động ======================= */
const defPwNote = () => S.defPw ? '<p class="warn" role="note"><span>Tài khoản <b>admin</b> đang dùng mật khẩu mặc định. Ai biết mật khẩu này cũng vào được mục Quản lý, hãy <a href="#ho-so">đổi mật khẩu</a> ngay.</span></p>' : '';
async function ensureAdmin(users){
  if(users.some(isSys)) return;
  try { users.push(await makeAccount({name:'Quản trị', u:ADMIN_U, p:ADMIN_PW, role:'admin', job:'erp', sys:1})); }
  catch(e){ /* không ghi được (trình duyệt cũ hoặc chỉ có quyền xem): dùng màn tạo tài khoản đầu tiên */ }
}
const jobSel = (id, cur) => '<label for="' + id + '">Công việc chính</label><select id="' + id + '" name="job">' + JOBS.map(j => '<option value="' + j + '"' + (cur === j ? ' selected' : '') + '>' + JOB[j].vi + ' (' + JOB[j].en + ')</option>').join('') + '<option value="all"' + (cur === 'all' ? ' selected' : '') + '>Khác</option></select>';
const pwField = (id, name, label, ac) => '<label for="' + id + '">' + label + '</label><div class="pw"><input id="' + id + '" name="' + name + '" type="password" autocomplete="' + ac + '" maxlength="60"><button type="button" class="btn ghost sm" data-act="pw-eye" data-for="' + id + '" aria-label="Hiện mật khẩu">Hiện</button></div>';
const uField = (id, val, ac) => '<label for="' + id + '">Tên đăng nhập</label><input id="' + id + '" name="u" autocomplete="' + (ac || 'username') + '" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="30" value="' + esc(val || '') + '" placeholder="ví dụ: ly.nguyen">';
function authShell(card){
  const f = [['Học theo ' + UNITS.length + ' chủ đề, ' + LESSONS.length + ' bài', 'Giới thiệu, gọi điện, họp, thuyết trình, xử lý sự cố, phỏng vấn xin việc'], ['Tình huống dự án ERP', 'Tư vấn ERP, quản lý dự án, kế toán trên Oracle EBS'], ['Phát âm, nghe, nói', 'Phiên âm toPhonetics, chấm điểm nói bằng micro'], ['Kế hoạch và nhắc học', 'Lịch theo ngày, tuần; thêm vào Lịch điện thoại']];
  return '<div class="wel"><div class="welt"><p class="kick">Business English for ERP, PM &amp; Accounting</p><h1>Tiếng Anh cho công việc dự án ERP</h1><p class="sub">Mỗi ngày một bài khoảng 30 phút: cụm từ, từ vựng, hội thoại đóng vai và bài nói, đúng ngữ cảnh công việc của bạn.</p>' +
    '<ul class="feat">' + f.map(x => '<li><b>' + x[0] + '</b><span>' + x[1] + '</span></li>').join('') + '</ul></div><section class="panel wf">' + card + '</section></div>';
}
function vLogin(){
  const locked = Date.now() < S.lockUntil;
  return authShell('<h2>Đăng nhập</h2><form class="kform" data-form="login" novalidate>' + uField('lg-u', S.lastU) + pwField('lg-p', 'p', 'Mật khẩu', 'current-password') +
    '<p class="err" role="alert">' + (locked ? 'Sai nhiều lần, chờ 30 giây rồi thử lại.' : '') + '</p><button type="submit" class="btn pri">Đăng nhập</button></form>' +
    '<p class="muted note2">Chưa có tài khoản? Nhờ quản trị (admin) tạo trong mục Quản lý.</p>' +
    (Store.owner ? '<details class="det"><summary>Quên mật khẩu? Chủ trang đặt lại tại đây</summary><form class="kform" data-form="owner-reset" novalidate>' + uField('or-u', '', 'off') + pwField('or-p', 'p', 'Mật khẩu mới', 'new-password') + '<p class="err" role="alert"></p><button type="submit" class="btn">Đặt lại mật khẩu</button></form></details>' : ''));
}
function vFirst(){
  return authShell('<h2>Tạo tài khoản quản trị</h2><p class="muted" style="margin-bottom:8px">Trang chưa có tài khoản nào. Tài khoản đầu tiên là quản trị: tạo tài khoản và phân quyền cho người khác.</p>' +
    '<form class="kform" data-form="first" novalidate><label for="fs-n">Họ tên</label><input id="fs-n" name="name" maxlength="40" autocomplete="name">' + uField('fs-u', '', 'username') + pwField('fs-p', 'p', 'Mật khẩu', 'new-password') +
    '<p class="err" role="alert"></p><button type="submit" class="btn pri">Tạo tài khoản và vào trang</button></form>');
}
function vProfile(){
  const a = S.acc;
  return head('Hồ sơ', '', false) + defPwNote() + '<div class="pgrid">' +
    '<section class="panel"><div class="me">' + avatar(a, 'big') + '<div><h2>' + esc(a.name) + '</h2><p class="muted">' + esc(a.u) + ' · ' + ROLE[roleOf(a)] + (a.job && JOB[a.job] ? ' · ' + JOB[a.job].vi : '') + '</p><p class="muted">Tạo ngày ' + vnFull(ymd(new Date(a.created))) + ' · ' + doneCount(D) + ' bài đã học</p></div></div>' +
    '<details class="det" open><summary>Thông tin của bạn</summary><form class="kform" data-form="me-edit" novalidate><label for="me-n">Họ tên</label><input id="me-n" name="name" maxlength="40" value="' + esc(a.name) + '">' + jobSel('me-j', a.job) + '<p class="err" role="alert"></p><button type="submit" class="btn pri">Lưu</button></form></details>' +
    '<details class="det"' + (S.defPw ? ' open' : '') + '><summary>Đổi mật khẩu</summary><form class="kform" data-form="pw-change" novalidate>' + pwField('pc-o', 'o', 'Mật khẩu hiện tại', 'current-password') + pwField('pc-n', 'n', 'Mật khẩu mới (ít nhất 6 ký tự)', 'new-password') + '<p class="err" role="alert"></p><button type="submit" class="btn pri">Đổi mật khẩu</button></form></details></section>' +
    '<section class="panel"><h2>Quyền của bạn</h2><ul class="perm">' + PERMS.filter(p => can(p[0])).map(p => '<li>' + I.check + '<span><b>' + esc(p[1]) + '</b><small>' + esc(p[2]) + '</small></span></li>').join('') + '</ul>' +
    '<h2 style="margin-top:18px">Đăng xuất</h2><p class="muted">Tiến độ đã được lưu.' + (Store.mode === 'local' ? ' Bản này lưu trên trình duyệt của máy này.' : '') + '</p><div class="row" style="margin-top:10px"><button type="button" class="btn pri" data-act="logout">' + I.out + 'Đăng xuất</button>' + (anyAdmin() ? '<a class="btn" href="#quan-ly">Mở trang Quản lý</a>' : '') + '</div></section></div>';
}
async function loadAdmin(){
  if(S.admBusy || !(can('report.all') || anyAdmin())) return;
  S.admBusy = true;
  try {
    const [us, pr, lg] = await Promise.all([Store.list(T.users), Store.list(T.prog), can('report.all') ? Store.list(T.logins) : Promise.resolve([])]);
    S.adm = {users:us.map(x => x.data).filter(a => a && a.u && a.name), prog:Object.fromEntries(pr.map(x => [x.id, fixDat(x.data)])),
      logins:lg.map(x => x.data).filter(x => x && x.u).sort((a, b) => b.at - a.at)};
    S.admAt = Date.now();
  } catch(e){ S.adm = {users:[], prog:{}, logins:[]}; }
  S.admBusy = false;
  if(['quan-ly', 'bao-cao'].includes(S.view)) render();
}
const EV = {in:'Đăng nhập', out:'Đăng xuất', fail:'Nhập sai mật khẩu', locked:'Tài khoản bị khoá'};
function roleCell(u){
  const r = roleOf(u);
  if(!can('role.assign') || isSys(u) || u.u === S.acc.u) return '<span class="rl r-' + r + '">' + ROLE[r] + '</span>';
  return '<select class="rsel" data-u="' + esc(u.u) + '" aria-label="Vai trò của ' + esc(u.name) + '">' + ['learner', 'manager'].map(x => '<option value="' + x + '"' + (r === x ? ' selected' : '') + '>' + ROLE[x] + '</option>').join('') + '</select>';
}
function vConsole(){
  if(!anyAdmin()) return head('Quản lý', 'Mục này dành cho tài khoản có quyền quản lý. Nhờ quản trị (admin) cấp quyền nếu bạn cần.', false);
  const A = S.adm;
  if(!A){ loadAdmin(); return head('Quản lý', '', false) + '<div class="loading">Đang tải bảng tài khoản…</div>'; }
  const td = today(), users = A.users.slice().sort((a, b) => ({admin:0, manager:1, learner:2}[roleOf(a)] - {admin:0, manager:1, learner:2}[roleOf(b)]) || (b.last || 0) - (a.last || 0));
  const pg = u => u.u === S.acc.u ? D : (A.prog[u.u] || newDat());
  const learners = users.filter(u => roleOf(u) === 'learner'), active = users.filter(u => { const L = pg(u).log[td]; return L && L.a > 0; }).length;
  const avg = users.length ? (users.reduce((s, u) => s + doneCount(pg(u)), 0) / users.length).toFixed(1).replace('.', ',') : '0';
  const rows = users.map(u => { const d = pg(u), ld = lastDay(d), me = u.u === S.acc.u, lk = u.status === 'locked';
    return '<tr' + (lk ? ' class="lk"' : '') + '><td data-l="Người dùng"><span class="who">' + avatar(u) + '<span><b>' + esc(u.name) + (me ? ' (bạn)' : '') + '</b><small>' + esc(u.u) + '</small></span></span></td><td data-l="Vai trò">' + roleCell(u) + '</td>' +
      '<td data-l="Công việc">' + (u.job && JOB[u.job] ? JOB[u.job].vi : '–') + '</td><td data-l="Trạng thái">' + (lk ? '<span class="bad">' + I.lock + 'Đã khoá</span>' : 'Hoạt động') + '</td>' +
      '<td data-l="Bài đã học" class="n">' + doneCount(d) + '/' + LESSONS.length + '</td><td data-l="Học gần nhất" class="nw">' + (ld ? vnDate(ld) : '–') + '</td><td data-l="Đăng nhập gần nhất" class="nw">' + (u.last ? fmtT(u.last) : 'Chưa') + '</td>' +
      '<td data-l="" class="ac">' + (can('report.all') ? '<button type="button" class="btn sm" data-act="adm-rep" data-u="' + esc(u.u) + '">Báo cáo</button>' : '') +
      (canActOn('user.reset_password', u) || (me && can('user.reset_password')) ? '<button type="button" class="btn sm ghost" data-act="adm-reset" data-u="' + esc(u.u) + '">Đặt lại mật khẩu</button>' : '') +
      (canActOn('user.lock', u) ? '<button type="button" class="btn sm ghost" data-act="adm-lock" data-u="' + esc(u.u) + '">' + (lk ? 'Mở khoá' : 'Khoá') + '</button>' : '') +
      (canActOn('user.delete', u) ? '<button type="button" class="btn sm ghost dz" data-act="adm-del" data-u="' + esc(u.u) + '">Xoá</button>' : '') + '</td></tr>'; }).join('');
  const logs = can('report.all') ? A.logins.slice(0, 20).map(x => { const u = A.users.find(y => y.u === x.u); return '<tr><td data-l="Thời gian" class="nw">' + fmtT(x.at) + '</td><td data-l="Tài khoản">' + esc(u ? u.name : x.u) + '</td><td data-l="Sự kiện"><span class="ev ' + esc(x.ev) + '">' + (EV[x.ev] || esc(x.ev)) + '</span></td></tr>'; }).join('') : '';
  const matrix = can('role.assign') ? '<section class="panel" style="margin-top:20px"><div class="ph"><h2>Phân quyền theo vai trò</h2><span class="muted">Chỉ quản trị sửa được</span></div>' +
    '<p class="muted">Quyền cơ bản (học, luyện tập, kế hoạch, báo cáo của mình) ai cũng có. Phân quyền và quản trị hệ thống chỉ thuộc về admin. Người có quyền quản lý tài khoản chỉ tác động được lên học viên.</p>' +
    '<form data-form="roles" novalidate><div class="scroll"><table class="atab mx"><thead><tr><th>Quyền</th><th class="c">Quản trị</th><th class="c">Quản lý</th><th class="c">Học viên</th></tr></thead><tbody>' +
    PERMS.map(p => '<tr><td><b>' + esc(p[1]) + '</b><small>' + esc(p[2]) + '</small></td>' + ['admin', 'manager', 'learner'].map(r => { const fixed = r === 'admin' || p[3]; return '<td class="c"><input type="checkbox" name="' + r + '" value="' + p[0] + '"' + (canRole(r, p[0]) ? ' checked' : '') + (fixed ? ' disabled' : '') + ' aria-label="' + esc(p[1]) + ' cho ' + ROLE[r] + '"></td>'; }).join('') + '</tr>').join('') +
    '</tbody></table></div><p class="err" role="alert"></p><div class="row"><button type="submit" class="btn pri">Lưu phân quyền</button><button type="button" class="btn ghost" data-act="roles-def">Về mặc định</button></div></form></section>' : '';
  return head('Quản lý tài khoản', Store.mode === 'local' ? 'Bản GitHub Pages lưu tài khoản trên trình duyệt của máy này. Muốn dùng trên máy khác: Sao lưu rồi Khôi phục ở máy đó, hoặc dùng bản trên Claude.' : '', false) + defPwNote() +
    '<div class="kpis">' + kpi(users.length, 'tài khoản', learners.length + ' học viên') + kpi(active + '/' + users.length, 'người học hôm nay') + kpi(avg, 'bài trung bình mỗi người') + kpi(users.filter(u => u.status === 'locked').length, 'tài khoản đang khoá') + '</div>' +
    '<section class="panel"><div class="ph"><h2>Bảng tài khoản</h2><button type="button" class="btn sm ghost" data-act="adm-reload">Tải lại</button></div>' +
    '<div class="scroll"><table class="atab stack"><thead><tr><th>Người dùng</th><th>Vai trò</th><th>Công việc</th><th>Trạng thái</th><th class="n">Bài đã học</th><th>Học gần nhất</th><th>Đăng nhập gần nhất</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></section>' +
    '<div class="pgrid" style="margin-top:20px">' + (can('user.create') ? '<section class="panel"><h2>Tạo tài khoản</h2><form class="kform" data-form="acc-new" novalidate><label for="an-n">Họ tên</label><input id="an-n" name="name" maxlength="40" autocomplete="off" placeholder="Ví dụ: Nguyễn Thị Ly">' + uField('an-u', '', 'off') +
      pwField('an-p', 'p', 'Mật khẩu (ít nhất 6 ký tự)', 'new-password') + '<label for="an-r">Vai trò</label><select id="an-r" name="role"><option value="learner">Học viên</option>' + (can('role.assign') ? '<option value="manager">Quản lý</option>' : '') + '</select>' + jobSel('an-j', 'erp') +
      '<p class="err" role="alert"></p><button type="submit" class="btn pri">' + I.plus + 'Tạo tài khoản</button></form></section>' : '') +
    (can('report.all') ? '<section class="panel"><h2>Lịch sử đăng nhập</h2>' + (logs ? '<div class="scroll"><table class="atab stack"><thead><tr><th>Thời gian</th><th>Tài khoản</th><th>Sự kiện</th></tr></thead><tbody>' + logs + '</tbody></table></div>' : '<p class="empty">Chưa có lượt đăng nhập nào.</p>') + '</section>' : '') + '</div>' +
    matrix +
    '<div class="pgrid" style="margin-top:20px">' + (can('content.manage') ? '<section class="panel"><h2>Từ vựng riêng của nhóm</h2><p class="muted">' + S.words.length + ' từ. Thuật ngữ của công ty, dự án; mọi người đều thấy trong Từ vựng.</p><a class="btn" href="#tu-vung" style="margin-top:10px">Thêm hoặc sửa từ</a></section>' : '') +
    (can('data.backup') ? '<section class="panel"><h2>Sao lưu và khôi phục</h2><p class="muted">Gồm tài khoản, phân quyền, tiến độ, kế hoạch, từ riêng và lịch sử đăng nhập. File này cũng dùng để đưa dữ liệu vào cơ sở dữ liệu (thư mục db).</p><div class="row" style="margin-top:10px"><button type="button" class="btn pri" data-act="bk-save">Tải file sao lưu</button><button type="button" class="btn" data-act="bk-copy">Sao chép dữ liệu</button></div>' +
      '<label class="fld" for="bk-file" style="margin-top:12px">Khôi phục từ file sao lưu<input type="file" id="bk-file" accept=".json,application/json"></label></section>' : '') + '</div>';
}

/* ---------- Điều hướng ---------- */
const NAV = [['hom-nay', 'Hôm nay', I.sun], ['bai-hoc', 'Bài học', I.book], ['hoi-thoai', 'Hội thoại', I.chat], ['tu-vung', 'Từ vựng', I.abc], ['phat-am', 'Phát âm', I.wave], ['luyen-nghe', 'Luyện nghe', I.ear], ['luyen-noi', 'Luyện nói', I.mic],
  ['ke-hoach', 'Kế hoạch', I.cal], ['bao-cao', 'Báo cáo', I.chart], ['quan-ly', 'Quản lý', I.team, 1]];
const VIEWS = {'hom-nay':vHome, 'bai-hoc':vLessons, 'bai':vLesson, 'hoi-thoai':vDialogs, 'ht':vDialog, 'tu-vung':vVocab, 'phat-am':vSounds, 'luyen-nghe':vListen, 'luyen-noi':vSpeak, 'ke-hoach':vPlan, 'bao-cao':vReport, 'ho-so':vProfile, 'quan-ly':vConsole};
function route(){
  const h = decodeURIComponent((location.hash || '').slice(1));
  let v = 'hom-nay';
  const m = h.match(/^bai-(u\d-l\d\d)(?:-([pwds]))?$/);
  const m2 = h.match(/^hoi-thoai-(u\d-c\d)$/);
  if(m && LMAP[m[1]]){ v = 'bai'; if(S.les !== m[1]){ S.role = null; S.les = m[1]; S.tab = 'p'; } if(m[2]) S.tab = m[2]; }
  else if(m2 && DMAP[m2[1]]){ v = 'ht'; if(S.dlg !== m2[1]){ S.role = null; S.dlg = m2[1]; } }
  else if(VIEWS[h] && h !== 'bai' && h !== 'ht') v = h;
  if(v !== S.view) S.role = null;
  if(v !== S.view) S.res = null;
  S.view = v;
}
function go(h){ if(location.hash === '#' + h) render(); else location.hash = h; }
function render(){
  const m = $('#main'), me = $('#me'), out = $('#out'), stk = $('#streak');
  const notice = '<p id="notice" class="notice"' + (S.notice ? '' : ' hidden') + '>' + esc(S.notice) + '</p>';
  const authed = !S.booting && !!S.acc;
  $('.nav').hidden = !authed; me.hidden = !authed; out.hidden = !authed; stk.hidden = !authed;
  if(S.booting){ m.innerHTML = '<div class="loading">Đang tải dữ liệu…</div>'; return; }
  if(!authed){ m.innerHTML = notice + (S.first ? vFirst() : vLogin()); return; }
  me.innerHTML = avatar(S.acc) + '<span class="knm">' + esc(S.acc.name) + '</span>';
  me.setAttribute('aria-current', S.view === 'ho-so' ? 'page' : 'false');
  const sk = streak(); stk.querySelector('b').textContent = sk; stk.title = 'Học liền ' + sk + ' ngày';
  m.innerHTML = notice + (VIEWS[S.view] || vHome)();
  const cur = S.view === 'bai' ? 'bai-hoc' : S.view === 'ht' ? 'hoi-thoai' : S.view;
  $('#nav').innerHTML = NAV.filter(n => !n[3] || anyAdmin()).map(n => '<a href="#' + n[0] + '"' + (cur === n[0] ? ' aria-current="page"' : '') + '>' + n[2] + '<span>' + n[1] + '</span></a>').join('');
  { const nv = $('#nav'), c = nv && nv.querySelector('[aria-current]');
    if(c && nv.scrollWidth > nv.clientWidth + 2){ const l = c.offsetLeft - nv.offsetLeft, r = l + c.offsetWidth; if(l < nv.scrollLeft || r > nv.scrollLeft + nv.clientWidth) nv.scrollLeft = Math.max(0, l - (nv.clientWidth - c.offsetWidth) / 2); } }
  if(S.plKey) markPl(S.plKey);
  recPaint();
}
let paintT = 0;
function paintAgain(){ cancelAnimationFrame(paintT); paintT = requestAnimationFrame(render); }

/* ---------- Tài khoản ---------- */
async function loadRoles(){
  const m = await Store.get(T.meta, 'roles').catch(() => null);
  RP = clone(DEF_RP);
  if(m && m.rp && typeof m.rp === 'object') ['manager', 'learner'].forEach(r => { if(Array.isArray(m.rp[r])) RP[r] = m.rp[r].filter(p => PMAP[p] && !PMAP[p][3]); });
}
async function enter(acc, pw){
  await flushAll();
  S.acc = acc;
  S.defPw = isSys(acc) && (pw !== undefined ? pw === ADMIN_PW : await pwCheck(ADMIN_PW, acc));
  D = fixDat(await Store.get(T.prog, acc.u));
  Object.assign(S, {LQ:null, SP:null, role:null, res:null, rep:null, repD:null, adm:null, edit:null, show:{}, vjob:'', ljob:'', lastAct:0});
  sessSet(acc.u);
}
/* Chỉ ghi các trường của chính mình lên bản ghi mới nhất, để không đè vai trò, trạng thái do admin vừa đổi */
async function saveMe(fields){
  const cur = (await Store.get(T.users, S.acc.u)) || S.acc;
  Object.assign(cur, fields); S.acc = cur;
  await Store.set(T.users, cur.u, cur);
}
async function logout(){
  stopSay(); if(REC) recStop();
  const u = S.acc && S.acc.u;
  await flushAll();
  if(u) logEv(u, 'out');
  S.acc = null; D = newDat(); sessSet(null); S.lastU = u || ''; S.adm = null; S.rep = null; S.repD = null;
  if(location.hash) history.replaceState(null, '', location.pathname + location.search);
  route(); render();
  toast('Đã đăng xuất.');
}
async function makeAccount(o){
  const h = await pwHash(o.p);
  const acc = Object.assign({u:o.u, name:o.name || o.u, role:['admin', 'manager'].includes(o.role) ? o.role : 'learner', job:JOB[o.job] ? o.job : 'all', status:'active', created:Date.now(), last:0, logins:0}, o.sys ? {sys:1} : {}, h);
  await Store.set(T.users, acc.u, acc);
  if(!(await Store.get(T.prog, acc.u))) await Store.set(T.prog, acc.u, o.dat || newDat());
  return acc;
}
function ferr(f, m){ const p = f.querySelector('.err'); if(p) p.textContent = m; return false; }
const busy = (f, on) => { const b = f.querySelector('[type=submit]'); if(b) b.disabled = on; };
const val = (f, k) => (f[k] ? f[k].value : '').trim().replace(/\s+/g, ' ');
const pwRules = p => !p ? 'Hãy nhập mật khẩu.' : p.length < 6 ? 'Mật khẩu cần ít nhất 6 ký tự.' : '';

const FORM = {};
FORM.login = async f => {
  if(Date.now() < S.lockUntil) return ferr(f, 'Sai nhiều lần, chờ 30 giây rồi thử lại.');
  const u = normU(f.u.value), p = f.p.value;
  if(!u || !p) return ferr(f, 'Hãy nhập tên đăng nhập và mật khẩu.');
  busy(f, true); ferr(f, '');
  const acc = await Store.get(T.users, u), ok = await pwCheck(p, acc);
  busy(f, false);
  if(!ok){
    if(acc) logEv(u, 'fail');
    if(++S.fail >= 5){ S.fail = 0; S.lockUntil = Date.now() + 30000; return ferr(f, 'Sai nhiều lần, chờ 30 giây rồi thử lại.'); }
    return ferr(f, 'Tên đăng nhập hoặc mật khẩu chưa đúng.');
  }
  if(acc.status === 'locked' && !isSys(acc)){ logEv(u, 'locked'); return ferr(f, 'Tài khoản này đang bị khoá. Liên hệ quản trị để mở khoá.'); }
  S.fail = 0; acc.last = Date.now(); acc.logins = (acc.logins || 0) + 1;
  await enter(acc, p); await Store.set(T.users, acc.u, acc); logEv(u, 'in');
  toast('Chào ' + acc.name + '!' + (S.defPw ? ' Nhớ đổi mật khẩu mặc định.' : '')); go(S.defPw ? 'ho-so' : 'hom-nay');
};
FORM.first = async f => {
  const u = normU(f.u.value), p = f.p.value, name = cleanName(f.name.value) || u;
  if(!validU(u)) return ferr(f, MSG_U);
  const e = pwRules(p); if(e) return ferr(f, e);
  busy(f, true);
  if((await Store.list(T.users)).length){ busy(f, false); S.first = false; render(); return toast('Trang đã có tài khoản. Hãy đăng nhập.'); }
  let acc;
  try { acc = await makeAccount({name, u, p, role:'admin', job:'erp'}); } catch(x){ busy(f, false); return ferr(f, 'Trình duyệt này không hỗ trợ mã hoá mật khẩu. Hãy mở bằng Chrome, Edge hoặc Safari mới.'); }
  acc.last = Date.now(); acc.logins = 1; S.first = false;
  await enter(acc); await Store.set(T.users, acc.u, acc); logEv(u, 'in');
  toast('Đã tạo tài khoản quản trị.'); go('quan-ly');
};
FORM['owner-reset'] = async f => {
  if(!Store.owner) return;
  const u = normU(f.u.value), p = f.p.value, e = pwRules(p);
  if(e) return ferr(f, e);
  const acc = await Store.get(T.users, u);
  if(!acc) return ferr(f, 'Không có tài khoản ' + u + '.');
  Object.assign(acc, await pwHash(p)); await Store.set(T.users, u, acc);
  ferr(f, ''); f.reset(); toast('Đã đặt lại mật khẩu cho ' + acc.name + '.');
};
FORM['acc-new'] = async f => {
  if(!can('user.create')) return;
  const u = normU(f.u.value), p = f.p.value, name = cleanName(f.name.value), role = f.role.value === 'manager' && can('role.assign') ? 'manager' : 'learner';
  if(!name) return ferr(f, 'Hãy nhập họ tên.');
  if(!validU(u)) return ferr(f, MSG_U);
  const e = pwRules(p); if(e) return ferr(f, e);
  busy(f, true);
  if(await Store.get(T.users, u)){ busy(f, false); return ferr(f, 'Tên đăng nhập ' + u + ' đã có người dùng.'); }
  await makeAccount({name, u, p, role, job:f.job.value});
  busy(f, false); f.reset(); S.adm = null; toast('Đã tạo tài khoản ' + name + ' (' + ROLE[role] + ').'); render();
};
FORM['me-edit'] = async f => {
  const name = cleanName(f.name.value); if(!name) return ferr(f, 'Hãy nhập họ tên.');
  await saveMe({name, job:JOB[f.job.value] ? f.job.value : 'all'}); toast('Đã lưu.'); render();
};
FORM['pw-change'] = async f => {
  const o = f.o.value, n = f.n.value;
  if(!(await pwCheck(o, S.acc))) return ferr(f, 'Mật khẩu hiện tại chưa đúng.');
  const e = pwRules(n); if(e) return ferr(f, e);
  await saveMe(await pwHash(n)); S.defPw = isSys(S.acc) && n === ADMIN_PW; f.reset(); ferr(f, ''); toast('Đã đổi mật khẩu.'); render();
};
FORM.roles = async f => {
  if(!can('role.assign')) return;
  const rp = {manager:[], learner:[]};
  f.querySelectorAll('input[type=checkbox]:checked:not(:disabled)').forEach(c => { if(rp[c.name] && PMAP[c.value] && !PMAP[c.value][3]) rp[c.name].push(c.value); });
  RP = rp; await Store.set(T.meta, 'roles', {v:1, rp, at:Date.now(), by:S.acc.u}); toast('Đã lưu phân quyền.'); render();
};
FORM.word = f => {
  if(!can('content.manage')) return;
  const en = val(f, 'en'), vi = val(f, 'vi');
  if(!/[A-Za-z]/.test(en)) return ferr(f, 'Hãy nhập từ tiếng Anh.');
  if(!vi) return ferr(f, 'Hãy nhập nghĩa tiếng Việt.');
  const rec = {en, vi, job:JOB[f.job.value] ? f.job.value : 'all', ipa:val(f, 'ipa').replace(/^\/|\/$/g, ''), ex:val(f, 'ex'), exv:val(f, 'exv'), by:S.acc.u};
  let w;
  if(S.edit && (w = S.words.find(x => x.id === S.edit))){ Object.assign(w, rec); S.edit = null; toast('Đã lưu từ ' + en + '.'); }
  else { w = Object.assign({id:Date.now().toString(36), at:Date.now()}, rec); S.words.push(w); toast('Đã thêm từ ' + en + '.'); }
  persist(T.words, w.id, w, 0); rebuild(); render();
};
FORM.plan = f => {
  const p = planFromForm(f);
  if(!p.days.length) return ferr(f, 'Chọn ít nhất một ngày học.');
  if(!/^\d{4}-\d\d-\d\d$/.test(p.start)) return ferr(f, 'Chọn ngày bắt đầu.');
  if(!p.list.length) return ferr(f, 'Bạn đã học xong cả ' + LESSONS.length + ' bài. Muốn học lại thì vào từng bài để ôn.');
  const had = !!D.plan; D.plan = p; save(0);
  toast(had ? 'Đã lưu kế hoạch mới.' : 'Đã tạo kế hoạch. Thêm lịch nhắc vào điện thoại ở mục Nhắc học bên dưới.'); render();
  if(!had){ const r = document.getElementById('remind'); if(r) r.scrollIntoView({block:'start', behavior:'smooth'}); }
};
function planFromForm(f){
  return {start:f.start.value, days:[...f.querySelectorAll('input[name=d]:checked')].map(c => +c.value).sort(), per:+f.per.value || 1, review:+f.review.value,
    time:/^\d\d:\d\d$/.test(f.time.value) ? f.time.value : '20:00', min:+f.min.value || 30, list:LESSONS.filter(l => !lesDone(D, l.id)).map(l => l.id), made:Date.now()};
}
FORM['ipa-q'] = f => { S.ipaq = val(f, 'q').slice(0, 300); S.res = null; render(); const i = document.getElementById('ipa-in'); if(i) i.focus(); };
FORM.dict = f => {
  const Q = S.LQ; if(!Q || Q.checked) return;
  const it = Q.items[Q.i].it, typed = f.t.value.trim();
  if(!typed) return;
  const cov = coverage(it.en, typed), ok = cov.filter(x => x.ok).length / cov.length >= 0.85 && score(it.en, typed) >= 3;
  Q.typed = typed; Q.checked = {ok, cov};
  tally(it.k, ok); act();
  if(ok) Q.score++; else Q.wrong.push(it);
  save(); render();
};

/* ---------- Sao lưu và khôi phục ---------- */
async function exportData(){
  await flushAll();
  const [us, pr, lg] = await Promise.all([Store.list(T.users), Store.list(T.prog), Store.list(T.logins).catch(() => [])]);
  return {format:'business-english', v:1, at:new Date().toISOString(), users:us.map(x => x.data), progress:Object.fromEntries(pr.map(x => [x.id, x.data])), words:S.words,
    roles:{rp:RP}, logins:lg.map(x => Object.assign({id:x.id}, x.data))};
}
async function importData(o){
  if(!o || o.format !== 'business-english' || !Array.isArray(o.users)) return toast('File này không phải file sao lưu của Business English.');
  const ok = await ask({title:'Khôi phục dữ liệu?', text:'Sẽ thêm hoặc thay ' + o.users.length + ' tài khoản, tiến độ, phân quyền và ' + (o.words || []).length + ' từ riêng bằng dữ liệu trong file. Tài khoản đang đăng nhập được giữ nguyên.', ok:'Khôi phục'});
  if(!ok) return;
  for(const a of o.users){
    if(!a || !validU(String(a.u || '')) || !a.name || !a.hash || !a.salt || a.u === S.acc.u) continue;
    const role = a.u === ADMIN_U ? 'admin' : ['manager', 'learner'].includes(a.role) ? a.role : 'learner';
    await Store.set(T.users, a.u, {u:a.u, name:String(a.name).slice(0, 40), role, job:JOB[a.job] ? a.job : 'all', status:a.status === 'locked' ? 'locked' : 'active', salt:String(a.salt), hash:String(a.hash), it:+a.it || 120000,
      created:+a.created || Date.now(), last:+a.last || 0, logins:+a.logins || 0, ...(a.u === ADMIN_U ? {sys:1} : {})});
    if(o.progress && o.progress[a.u]) await Store.set(T.prog, a.u, fixDat(o.progress[a.u]));
  }
  if(o.roles && o.roles.rp && can('role.assign')){ await Store.set(T.meta, 'roles', {v:1, rp:o.roles.rp, at:Date.now(), by:S.acc.u}); await loadRoles(); }
  for(const w of (o.words || [])){
    if(!w || !w.id || !w.en || !w.vi) continue;
    const c = {id:String(w.id), en:String(w.en), vi:String(w.vi), job:JOB[w.job] ? w.job : 'all', ipa:String(w.ipa || ''), ex:String(w.ex || ''), exv:String(w.exv || ''), by:String(w.by || ''), at:+w.at || Date.now()};
    const i = S.words.findIndex(x => x.id === c.id); if(i >= 0) S.words[i] = c; else S.words.push(c);
    await Store.set(T.words, c.id, c);
  }
  rebuild(); S.adm = null; toast('Đã khôi phục dữ liệu.'); render();
}

/* ---------- Hành động ---------- */
const ACT = {};
ACT.say = a => { const k = a.dataset.pl; let live = true; try { live = !SS || SS.speaking || (TTS && !TTS_OFF); } catch(e){} if(S.plKey && S.plKey === k && live){ stopSay(); return; } say(a.dataset.t, k, +a.dataset.v || 0, a.dataset.slow === '1'); act(); };
ACT.tog = a => { const k = a.dataset.k; D[k] = D[k] ? 0 : 1; save(); render(); };
ACT.tab = a => { stopSay(); if(REC) recStop(); S.role = null; S.res = null; history.replaceState(null, '', '#bai-' + S.les + '-' + a.dataset.k); S.tab = a.dataset.k; render(); window.scrollTo(0, Math.min(window.scrollY, ($('.tabs') || {offsetTop:0}).offsetTop - 70)); };
ACT['step-done'] = a => {
  const l = LMAP[a.dataset.l], k = a.dataset.k; if(!l) return;
  markStep(l.id, k);
  const i = STEPS.findIndex(s => s[0] === k), nx = STEPS[i + 1];
  if(nx){ ACT.tab({dataset:{k:nx[0]}}); } else render();
};
ACT.known = a => { const k = a.dataset.k; if(D.known[k]) delete D.known[k]; else { D.known[k] = Date.now(); act(); } save(); render(); };
ACT.mic = a => recStart(a.dataset.t, a.dataset.k, a.dataset.free === '1');
ACT.playall = a => { if(S.playing === 'all'){ stopSay(); return; } const l = LMAP[a.dataset.l]; act(); sayList(l.p.map((p, i) => ({t:p[0], k:'p:' + l.id + ':' + i, gap:700})), 'all'); };
ACT.playctx = () => { if(S.playing === 'all'){ stopSay(); return; } act(); sayList((S.ctx || []).slice(0, 60).map(k => ({t:ITEM[k].en, k, gap:600})), 'all'); };
ACT['dlg-play'] = a => {
  if(S.playing === 'dlg'){ stopSay(); return; }
  const g = DMAP[a.dataset.g]; if(!g) return; S.role = null;
  sayList(g.d.l.map((x, i) => ({t:x[1], k:'l:' + g.id + ':' + i, v:x[0] === 'A' ? 1 : 0, gap:500})), 'dlg').then(r => { if(r){ const st = D.dl[g.id] || (D.dl[g.id] = {}); st.p = (st.p || 0) + 1; st.t = Date.now(); act(2); } });
};
ACT.role = a => { if(!DMAP[a.dataset.g]) return; stopSay(); if(REC) recStop(); S.role = {g:a.dataset.g, me:a.dataset.k, i:0, done:false}; roleStep(); };
ACT['role-next'] = () => { const R = S.role; if(!R) return; if(REC) recStop(); stopSay(); R.i++; roleStep(); };
ACT['role-stop'] = () => { stopSay(); if(REC) recStop(); S.role = null; S.res = null; render(); };
ACT['show-model'] = a => { S.show[a.dataset.l] = 1; render(); };
ACT['go-listen'] = a => { S.lmode = a.dataset.m || 'w'; S.lsrc = a.dataset.t || ''; S.LQ = mkListen(S.lmode, S.lsrc); S.auto = 1; go('luyen-nghe'); };
ACT['go-speak'] = a => { S.smode = a.dataset.m || 's'; S.ssrc = a.dataset.t || ''; S.SP = null; S.res = null; go('luyen-noi'); };
ACT.ljob = a => { S.ljob = a.dataset.v; render(); };
ACT.djob = a => { S.djob = a.dataset.v; render(); };
ACT.vjob = a => { S.vjob = a.dataset.v; render(); };
ACT.vnew = () => { S.vnew = S.vnew ? 0 : 1; render(); };
ACT['lq-mode'] = a => { S.lmode = a.dataset.v; S.LQ = null; stopSay(); render(); };
ACT['lq-say'] = a => lqSay(a.dataset.slow === '1');
ACT['lq-pick'] = a => {
  const Q = S.LQ; if(!Q || Q.pick != null) return;
  Q.pick = +a.dataset.i;
  const q = Q.items[Q.i], ok = q.o[Q.pick] === q.it;
  tally(q.it.k, ok); act();
  if(ok) Q.score++; else { Q.wrong.push(q.it); say(q.it.en, 'lq'); }
  save(); render();
};
ACT['lq-next'] = () => { const Q = S.LQ; Q.i++; Q.pick = null; Q.typed = ''; Q.checked = null; render(); if(Q.i < Q.items.length){ lqSay(); const t = document.getElementById('dict-in'); if(t) t.focus({preventScroll:true}); } else stopSay(); };
ACT['lq-skip'] = () => { const Q = S.LQ; const it = Q.items[Q.i].it; tally(it.k, false); Q.wrong.push(it); save(); ACT['lq-next'](); };
ACT['lq-again'] = () => { S.LQ = mkListen(S.lmode, S.lsrc); render(); lqSay(); };
ACT['sp-mode'] = a => { S.smode = a.dataset.v; S.SP = null; S.res = null; if(REC) recStop(); render(); };
ACT['sp-go'] = a => { const P = S.SP; if(REC) recStop(); stopSay(); P.i = Math.max(0, P.i + +a.dataset.d); S.res = null; render(); };
ACT['sp-again'] = () => { S.SP = mkSpeak(S.smode, S.ssrc); S.res = null; render(); };
ACT['sp-self'] = a => { const st = +a.dataset.v, key = a.dataset.k; S.res = {key, st, heard:'', self:1}; spRec(key, st); onSpoken(key, st); render(); };
ACT['plan-quick'] = () => { D.plan = PLAN_DEF(); save(0); const ps = planState(D); toast('Đã tạo kế hoạch: thứ Hai đến thứ Sáu lúc 20:00, xong ' + ps.total + ' bài vào ' + vnFull(ps.end) + '.'); render(); };
ACT['plan-shift'] = () => { if(!D.plan) return; D.plan = Object.assign({}, D.plan, {start:today(), list:LESSONS.filter(l => !lesDone(D, l.id)).map(l => l.id), made:Date.now()}); save(0); toast('Đã xếp lại lịch từ hôm nay cho các bài chưa học.'); render(); };
ACT['plan-del'] = async () => { if(!(await ask({title:'Xoá kế hoạch học?', text:'Tiến độ các bài vẫn giữ nguyên. Lịch đã thêm vào điện thoại bạn tự xoá trong ứng dụng Lịch.', ok:'Xoá kế hoạch', danger:1}))) return; D.plan = null; save(0); render(); };
ACT['rv-done'] = a => { D.rv[a.dataset.d] = Date.now(); act(2); save(); toast('Đã ôn xong tuần này.'); render(); };
ACT['cal-ics'] = async el => {
  const r0 = calICS(D, calURL());
  if(!r0.n) return toast('Không còn buổi học nào sắp tới trong kế hoạch.');
  el.disabled = true;
  const r = IN_CLAUDE ? await saveFile('business-english-lich.zip', zipOne('business-english-lich.ics', r0.text), 'application/zip') : await saveFile('business-english-lich.ics', r0.text, 'text/calendar');
  if(el.isConnected) el.disabled = false;
  toast(r === 'saved' ? 'Đã lưu file lịch ' + r0.n + ' buổi học. Mở file để thêm vào Lịch.' : SAVE_MSG[r]);
};
ACT.noti = async () => {
  if(!NOTI_OK()) return;
  if(D.notify && Notification.permission === 'granted'){ D.notify = 0; save(); render(); return toast('Đã tắt thông báo trên máy này.'); }
  let p = Notification.permission;
  try { if(p === 'default') p = await Notification.requestPermission(); } catch(e){}
  if(p !== 'granted'){ render(); return toast('Trình duyệt chưa cho phép thông báo.'); }
  D.notify = 1; D.notiDay = ''; save(); render();
  notify('Đã bật nhắc học', 'Bạn sẽ được nhắc lúc ' + (D.plan ? D.plan.time : '20:00') + ' nếu hôm nay chưa học.');
};
ACT['mic-retry'] = () => { DICT_OFF = false; DICT_WHY = ''; render(); };
ACT['copy-url'] = a => {
  const u = a.dataset.u, ok = () => toast('Đã chép đường dẫn. Mở Safari, chạm thanh địa chỉ và dán.');
  try { navigator.clipboard.writeText(u).then(ok, () => ask({title:'Đường dẫn trang', area:u, copy:u, ok:'Xong', cancel:'Đóng'})); }
  catch(e){ ask({title:'Đường dẫn trang', area:u, copy:u, ok:'Xong', cancel:'Đóng'}); }
};
ACT['w-edit'] = a => { if(!can('content.manage')) return; S.edit = a.dataset.id; render(); const f = document.getElementById('wf-en'); if(f){ f.scrollIntoView({block:'center'}); f.focus({preventScroll:true}); } };
ACT['w-cancel'] = () => { S.edit = null; render(); };
ACT['w-del'] = async a => {
  if(!can('content.manage')) return;
  const w = S.words.find(x => x.id === a.dataset.id); if(!w) return;
  if(!(await ask({title:'Xoá từ “' + w.en + '”?', text:'Mọi người sẽ không còn thấy từ này trong Từ vựng.', ok:'Xoá', danger:1}))) return;
  S.words = S.words.filter(x => x !== w); if(S.edit === w.id) S.edit = null;
  const q = WQ[T.words + '/' + w.id]; if(q){ clearTimeout(q.t); delete WQ[T.words + '/' + w.id]; }
  await Store.del(T.words, w.id); rebuild(); render();
};
ACT.logout = () => logout();
ACT['pw-eye'] = a => { const i = document.getElementById(a.dataset.for); if(!i) return; const sh = i.type === 'password'; i.type = sh ? 'text' : 'password'; a.textContent = sh ? 'Ẩn' : 'Hiện'; a.setAttribute('aria-label', sh ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'); };
ACT['adm-reload'] = () => { S.adm = null; render(); };
ACT['adm-rep'] = async a => {
  if(!can('report.all')) return;
  const u = a.dataset.u;
  if(u === S.acc.u){ S.rep = null; S.repD = null; }
  else { const acc = (S.adm && S.adm.users.find(x => x.u === u)) || await Store.get(T.users, u); if(!acc) return; S.rep = pubAcc(acc); S.repD = fixDat(await Store.get(T.prog, u)); }
  go('bao-cao');
};
const admAcc = async u => (await Store.get(T.users, u));
ACT['adm-reset'] = async a => {
  const u = a.dataset.u, acc = await admAcc(u); if(!acc) return toast('Không tìm thấy tài khoản ' + u + '.');
  const self = u === S.acc.u;
  if(!(self ? can('user.reset_password') : canActOn('user.reset_password', acc))) return toast('Bạn không có quyền đặt lại mật khẩu cho tài khoản này.');
  const p = await ask({title:'Đặt lại mật khẩu cho ' + acc.name, text:'Nhớ báo mật khẩu mới cho người dùng.', input:'Mật khẩu mới (ít nhất 6 ký tự)', pw:1, ok:'Lưu mật khẩu', check:pwRules});
  if(!p) return;
  Object.assign(acc, await pwHash(p));
  if(self){ await saveMe({salt:acc.salt, hash:acc.hash, it:acc.it}); S.defPw = isSys(acc) && p === ADMIN_PW; } else await Store.set(T.users, u, acc);
  toast('Đã đặt lại mật khẩu cho ' + acc.name + '.'); render();
};
ACT['adm-lock'] = async a => {
  const acc = await admAcc(a.dataset.u); if(!acc || !canActOn('user.lock', acc)) return toast('Bạn không có quyền khoá tài khoản này.');
  const lk = acc.status !== 'locked';
  if(lk && !(await ask({title:'Khoá tài khoản ' + acc.name + '?', text:'Người này sẽ không đăng nhập được cho tới khi được mở khoá. Tiến độ vẫn giữ nguyên.', ok:'Khoá', danger:1}))) return;
  acc.status = lk ? 'locked' : 'active'; await Store.set(T.users, acc.u, acc);
  S.adm = null; toast((lk ? 'Đã khoá ' : 'Đã mở khoá ') + acc.name + '.'); render();
};
ACT['adm-del'] = async a => {
  const acc = await admAcc(a.dataset.u); if(!acc || !canActOn('user.delete', acc)) return toast('Bạn không có quyền xoá tài khoản này.');
  if(!(await ask({title:'Xoá tài khoản ' + acc.name + '?', text:'Tài khoản và toàn bộ tiến độ của ' + acc.name + ' sẽ bị xoá, không lấy lại được nếu chưa sao lưu.', ok:'Xoá tài khoản', danger:1}))) return;
  await Store.del(T.users, acc.u); await Store.del(T.prog, acc.u);
  if(S.rep && S.rep.u === acc.u){ S.rep = null; S.repD = null; }
  S.adm = null; toast('Đã xoá tài khoản ' + acc.name + '.'); render();
};
ACT['roles-def'] = async () => { if(!can('role.assign')) return; RP = clone(DEF_RP); await Store.set(T.meta, 'roles', {v:1, rp:RP, at:Date.now(), by:S.acc.u}); toast('Đã đưa phân quyền về mặc định.'); render(); };
ACT['bk-save'] = async el => {
  if(!can('data.backup')) return;
  el.disabled = true;
  const d = await exportData(), name = 'business-english-sao-luu-' + today() + '.json';
  const r = await saveFile(name, JSON.stringify(d), 'application/json');
  if(el.isConnected) el.disabled = false;
  if(r === 'saved') toast('Đã lưu ' + name + '.'); else if(r === 'declined') toast(SAVE_MSG.declined); else ACT['bk-copy']();
};
ACT['bk-copy'] = async () => { if(!can('data.backup')) return; const t = JSON.stringify(await exportData()); ask({title:'Dữ liệu sao lưu', text:'Sao chép đoạn này và cất vào nơi an toàn. Khi cần, lưu thành file .json rồi khôi phục.', area:t, copy:t, ok:'Xong', cancel:'Đóng'}); };

document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]');
  if(a && !a.disabled){ const f = ACT[a.dataset.act]; if(f){ e.preventDefault(); f(a, e); } return; }
  const ip = e.target.closest('a.ipa');
  if(ip){
    const t = ip.dataset.copy;
    try { navigator.clipboard.writeText(t).then(() => toast('Đã chép “' + t.slice(0, 60) + '”. Dán vào ô của toPhonetics rồi bấm Show transcription.'), () => toast('Ở toPhonetics, gõ câu rồi bấm Show transcription.')); }
    catch(x){ toast('Ở toPhonetics, gõ câu rồi bấm Show transcription.'); }
  }
});
document.addEventListener('submit', e => { const f = e.target.closest('form[data-form]'); if(!f) return; e.preventDefault(); const h = FORM[f.dataset.form]; if(h) Promise.resolve(h(f)).catch(() => { busy(f, false); ferr(f, 'Có lỗi, thử lại nhé.'); }); });
let vqT = 0;
document.addEventListener('input', e => {
  const t = e.target;
  if(t.id === 'vq'){ clearTimeout(vqT); vqT = setTimeout(() => { S.vq = t.value; const pos = t.selectionStart; render(); const n = document.getElementById('vq'); if(n){ n.focus(); try { n.setSelectionRange(pos, pos); } catch(x){} } }, 250); }
  const pf = t.closest && t.closest('form[data-form=plan]');
  if(pf){ const p = planFromForm(pf), s = schedule(p), el = document.getElementById('pl-prev'); if(el){ const end = s.length ? s[s.length - 1].date : '';
    el.innerHTML = s.length ? 'Với lịch này: <b>' + p.list.length + ' bài</b> xong vào <b>' + WD[dow(end)] + ' ' + vnFull(end) + '</b>, khoảng <b>' + Math.ceil(((new Date(end) - new Date(weekStart(p.start))) / 864e5 + 1) / 7) + ' tuần</b>.' : 'Chọn ít nhất một ngày học.'; } }
});
document.addEventListener('change', async e => {
  const t = e.target;
  if(t.closest && t.closest('form[data-form=plan]')) return t.dispatchEvent(new Event('input', {bubbles:true}));
  if(t.id === 'lsrc'){ S.lsrc = t.value; S.LQ = null; stopSay(); render(); }
  else if(t.id === 'ssrc'){ S.ssrc = t.value; S.SP = null; S.res = null; if(REC) recStop(); render(); }
  else if(t.id === 'vunit'){ S.vunit = t.value; render(); }
  else if(t.id === 'rep-u'){ ACT['adm-rep']({dataset:{u:t.value}}); }
  else if(t.classList.contains('rsel')){
    if(!can('role.assign')) return;
    const acc = await admAcc(t.dataset.u); if(!acc || isSys(acc)) return;
    acc.role = t.value === 'manager' ? 'manager' : 'learner'; await Store.set(T.users, acc.u, acc);
    S.adm = null; toast('Đã đổi ' + acc.name + ' thành ' + ROLE[acc.role] + '.'); render();
  }
  else if(t.id === 'bk-file' && t.files && t.files[0]){
    const r = new FileReader();
    r.onload = () => { let o = null; try { o = JSON.parse(r.result); } catch(x){} t.value = ''; importData(o); };
    r.readAsText(t.files[0]);
  }
});
window.addEventListener('hashchange', () => {
  const prev = S.view + S.les + S.dlg;
  route();
  if(prev !== S.view + S.les + S.dlg){ if(S.playing || S.plKey) stopSay(); if(REC) recStop(); S.edit = null; window.scrollTo(0, 0); }
  if(S.view === 'quan-ly' && S.acc && S.adm && !S.admBusy && Date.now() - (S.admAt || 0) > 20000) S.adm = null;
  render();
  if(S.auto){ S.auto = 0; if(S.view === 'luyen-nghe') lqSay(); }
});

/* ---------- Khởi động ---------- */
(async () => {
  route(); render();
  if(!IN_CLAUDE){ if(IOS_OTHER) DICT_WHY = 'other'; else { DICT = webDict(); if(DICT) bindDict(); else DICT_WHY = 'none'; } }
  else Promise.all([window.claude.use('tts').catch(() => null), window.claude.use('dictation').catch(() => null)]).then(([t, d]) => {
    TTS = t || null; DICT = d || null;
    if(DICT) bindDict();
    if((TTS || DICT) && !S.booting) render();
  });
  await Store.init();
  const [us, ws] = await Promise.all([Store.list(T.users), Store.list(T.words)]);
  await loadRoles();
  const users = us.map(x => x.data).filter(a => a && a.u);
  await ensureAdmin(users);
  S.first = !users.length;
  S.words = ws.map(x => x.data).filter(w => w && w.id && w.en).sort((a, b) => (a.at || 0) - (b.at || 0));
  rebuild();
  const ss = sessGet();
  if(ss && ss.u){ const acc = users.find(a => a.u === ss.u); if(acc && (acc.status !== 'locked' || isSys(acc))) await enter(acc); else sessSet(null); }
  S.booting = false; route(); render();
  swInit(); notiTick();
})();
