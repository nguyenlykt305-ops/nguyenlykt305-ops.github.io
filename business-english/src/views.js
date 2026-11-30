/* ======================= views.js · các trang học: Hôm nay, Bài học, Từ vựng, Phát âm, Luyện nghe, Luyện nói, Kế hoạch, Báo cáo ======================= */
/* ---------- Mảnh giao diện dùng chung ---------- */
function ipaA(text, own){
  const p = own ? '/' + String(own).replace(/^\/|\/$/g, '') + '/' : ipaOf(text);
  return '<a class="ipa' + (p ? '' : ' none') + '" lang="en" href="https://tophonetics.com/" target="_blank" rel="noopener" data-copy="' + esc(text) + '" title="Mở toPhonetics, chữ đã chép sẵn để dán">' + (p ? esc(p) : 'Xem phiên âm trên toPhonetics') + '</a>';
}
function spk(text, key, label, v, small){
  if(!canSay()) return '';
  return '<button type="button" class="spk' + (small ? ' s' : '') + '" data-act="say" data-t="' + esc(text) + '" data-pl="' + esc(key) + '"' + (v ? ' data-v="' + v + '"' : '') + ' aria-label="' + esc(label || 'Nghe') + '">' + I.spk + '</button>';
}
function micBtn(text, key, label, free){
  if(!dictOK()) return '';
  const on = REC && REC.key === key;
  return '<button type="button" class="btn mic sm' + (on ? ' rec' : '') + '" data-act="mic" data-t="' + esc(text) + '" data-k="' + esc(key) + '"' + (free ? ' data-free="1"' : '') + '>' + I.mic + (on ? 'Đang nghe… bấm để dừng' : (label || 'Nói')) + '</button>';
}
const starRow = (n, lab) => '<span class="st" aria-label="' + (lab || n + ' trên 3 sao') + '">' + [1, 2, 3].map(k => '<span class="' + (k <= n ? '' : 'off') + '">' + I.star + '</span>').join('') + '</span>';
function resBox(key){
  if(REC && REC.key === key) return '<p class="live" id="rec-live" aria-live="polite">Đang nghe… nói to, rõ từng từ.</p>';
  const r = S.res; if(!r || r.key !== key) return '';
  const cov = r.cov && r.heard ? '<p class="cov" lang="en">' + r.cov.map(x => '<span class="' + (x.ok ? 'ok' : 'no') + '">' + esc(x.w) + '</span>').join(' ') + '</p>' : '';
  return '<div class="res ' + (r.st >= 2 ? 'g' : 'b') + '" role="status"><div class="rh">' + starRow(r.st) + '<b>' + MSG[r.st] + '</b></div>' +
    (r.heard ? '<small>Máy nghe được: “<span lang="en">' + esc(r.heard) + '</span>”</small>' + cov : r.self ? '' : '<small>Chưa nghe thấy tiếng. Bấm nút rồi nói nhé.</small>') + '</div>';
}
const jobB = j => '<span class="jb j-' + (JOB[j] ? j : 'all') + '">' + esc((JOB[j] || JOB.all).s) + '</span>';
const meter = (pct, cls) => '<div class="meter' + (cls ? ' ' + cls : '') + '"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></div>';
const tgl = (k, l) => '<button type="button" class="tg" data-act="tog" data-k="' + k + '" aria-pressed="' + !!D[k] + '">' + l + '</button>';
function head(t, sub, tog){
  return '<div class="vh"><div><h1>' + t + '</h1>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div>' +
    (tog ? '<div class="tgs" role="group" aria-label="Hiển thị">' + tgl('ipa', 'Phiên âm') + tgl('vi', 'Nghĩa<span class="lg"> tiếng Việt</span>') + tgl('slow', 'Đọc chậm') + '</div>' : '') + '</div>';
}
const segBtn = (a, v, cur, l) => '<button type="button" data-act="' + a + '" data-v="' + v + '" aria-pressed="' + (v === cur) + '">' + l + '</button>';
const lesLink = (l, txt) => '<a href="#bai-' + l.id + '">' + (txt || 'Bài ' + l.no) + '</a>';
const kpi = (b, s, sm) => '<div class="panel kpi"><b>' + b + '</b><span>' + s + '</span>' + (sm ? '<small>' + sm + '</small>' : '') + '</div>';
function stepChips(l, d){
  d = d || D;
  return '<div class="steps">' + STEPS.map(([k, n], i) => '<a class="sc' + (stepDone(d, l.id, k) ? ' ok' : '') + '" href="#bai-' + l.id + '-' + k + '"><span>' + (stepDone(d, l.id, k) ? I.check : i + 1) + '</span>' + n + '</a>').join('') + '</div>';
}
function lessonCard(l, big){
  const done = lesDone(D, l.id), st = STEPS.filter(s => stepDone(D, l.id, s[0])).length;
  return '<article class="panel lc' + (big ? ' big' : '') + '" style="--tint:var(--t' + l.u.tint + ')"><div class="lch"><span class="chip">' + esc(l.u.e) + ' Unit ' + l.u.n + ' · ' + esc(l.u.en) + '</span>' + jobB(l.r) + '</div>' +
    '<h2><span class="no">Bài ' + l.no + '</span> <span lang="en">' + esc(l.en) + '</span></h2><p class="muted">' + esc(l.vi) + '</p>' +
    (big ? '<p class="sc2">' + esc(l.sc) + '</p>' : '') + stepChips(l) +
    '<div class="row"><a class="btn pri" href="#bai-' + l.id + (done ? '' : '-' + (STEPS.find(s => !stepDone(D, l.id, s[0])) || STEPS[0])[0]) + '">' + I.book + (done ? 'Ôn lại bài này' : st ? 'Học tiếp' : 'Vào học') + '</a>' +
    (done ? '<span class="okt">' + I.check + 'Đã xong</span>' : '<span class="muted">' + st + '/4 phần</span>') + '</div></article>';
}

/* ---------- Trang: Hôm nay ---------- */
function weekStrip(ps){
  const ws = weekStart(today());
  return '<div class="wk">' + [0, 1, 2, 3, 4, 5, 6].map(i => {
    const d = addDays(ws, i), es = ps ? ps.sch.filter(e => e.date === d) : [], L = D.log[d], did = L && L.a > 0;
    const st = !es.length ? 'off' : es.every(e => entryDone(D, e)) ? 'ok' : d < today() ? 'miss' : d === today() ? 'now' : 'todo';
    const lab = es.map(e => e.kind === 'review' ? 'Ôn tập' : e.ids.map(id => LMAP[id].no).join(', ')).join(' · ');
    return '<div class="wd ' + st + (d === today() ? ' cur' : '') + '" title="' + WD[dow(d)] + ' ' + vnDate(d) + (lab ? ': ' + esc(lab) : '') + '"><span class="wdn">' + WDS[dow(d)] + '</span><b>' + +d.slice(8) + '</b><small>' + (lab ? esc(lab) : did ? 'có học' : '–') + '</small>' + (st === 'ok' ? '<i>' + I.check + '</i>' : '') + '</div>';
  }).join('') + '</div>';
}
function reviewCard(e){
  const done = entryDone(D, e);
  return '<section class="panel rvc"><div class="ph"><h2>' + I.flame + 'Ôn tập tuần</h2>' + (done ? '<span class="okt">' + I.check + 'Đã ôn</span>' : '<span class="muted">' + e.ids.length + ' bài</span>') + '</div>' +
    '<p class="muted">' + e.ids.map(id => lesLink(LMAP[id], 'Bài ' + LMAP[id].no + ' ' + esc(LMAP[id].en))).join(' · ') + '</p>' +
    '<ol class="rvs">' + REVIEW_STEPS.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol>' +
    '<div class="row"><button type="button" class="btn" data-act="go-listen" data-m="w" data-t="review">' + I.ear + 'Nghe mục cần ôn</button>' +
    '<button type="button" class="btn" data-act="go-listen" data-m="c" data-t="w:' + e.date + '">' + I.ear + 'Chép chính tả</button>' +
    '<button type="button" class="btn" data-act="go-speak" data-m="t" data-t="w:' + e.date + '">' + I.mic + 'Nói lại bài nói</button>' +
    (done ? '' : '<button type="button" class="btn pri" data-act="rv-done" data-d="' + e.date + '">' + I.check + 'Đã ôn xong</button>') + '</div></section>';
}
function vHome(){
  const ps = planState(D), sk = streak(), L = D.log[today()] || {}, dc = doneCount(D), due = dueNow(), rv = reviewItems().length;
  let main = '';
  if(!ps){
    const nx = LESSONS.find(l => !lesDone(D, l.id)) || LESSONS[0];
    main = '<section class="panel start"><h2>' + I.cal + 'Lập kế hoạch học để được nhắc mỗi ngày</h2><p>Gợi ý cho người đi làm: học <b>thứ Hai đến thứ Sáu, mỗi ngày 1 bài khoảng 30 phút</b>, thứ Bảy ôn tập. ' + LESSONS.length + ' bài xong trong khoảng ' + Math.ceil(LESSONS.length / 5) + ' tuần, đúng lộ trình 3 tháng.</p>' +
      '<div class="row"><button type="button" class="btn pri" data-act="plan-quick">' + I.check + 'Dùng kế hoạch gợi ý</button><a class="btn" href="#ke-hoach">Tự chọn ngày, giờ học</a></div></section>' + lessonCard(nx, true);
  } else {
    if(ps.todayE.length) main = ps.todayE.map(e => e.kind === 'review' ? reviewCard(e) : e.ids.map(id => lessonCard(LMAP[id], true)).join('')).join('');
    else main = '<section class="panel start"><h2>Hôm nay không có lịch học</h2><p class="muted">' + (ps.next ? 'Buổi tiếp theo: <b>' + WD[dow(ps.next.date)] + ' ' + vnDate(ps.next.date) + '</b> · ' + esc(entryTitle(ps.next)) + '.' : 'Bạn đã đi hết lịch trong kế hoạch.') + ' Có thời gian thì học trước hoặc ôn lại nhé.</p></section>' +
      (ps.pending ? lessonCard(ps.pending, true) : '');
  }
  const late = ps && ps.late ? '<p class="warn" role="note"><span>Bạn đang chậm <b>' + ps.late + '</b> bài so với kế hoạch. Học bù dần, hoặc dời lịch để bắt đầu lại từ hôm nay.</span><button type="button" class="btn sm" data-act="plan-shift">Dời lịch từ hôm nay</button></p>' : '';
  const dueb = due ? '<p class="due" id="duebar" role="status">' + I.bell + '<span>Đã đến giờ học (' + esc(D.plan.time) + '). ' + esc(entryTitle(due)) + '.</span></p>' : '';
  return head('Chào ' + esc(S.acc.name) + '!', dateVN() + (sk ? '. Bạn đã học liền <b>' + sk + '</b> ngày' : '. Học một chút mỗi ngày nhé') + '.', false) + defPwNote() + dueb + late +
    '<div class="home"><div class="hmain">' + main + '</div><aside class="hside">' +
    '<section class="panel"><div class="ph"><h2>Tuần này</h2><a href="#ke-hoach" class="muted">Xem kế hoạch</a></div>' + weekStrip(ps) + '</section>' +
    '<div class="kpis k3">' + kpi(dc + '/' + LESSONS.length, 'bài đã học') + kpi(sk, 'ngày học liền') + kpi(mins(L.sec), 'phút hôm nay', D.plan ? 'mục tiêu ' + D.plan.min + ' phút' : '') + '</div>' +
    '<section class="panel"><h2>Nhắc học</h2>' + (D.plan ? '<p class="muted">Nhắc lúc <b>' + esc(D.plan.time) + '</b> vào ' + D.plan.days.map(x => WDS[x]).join(', ') + (D.plan.review >= 0 ? ', ôn tập ' + WDS[D.plan.review] : '') + '.</p><div class="row"><a class="btn sm" href="#ke-hoach">' + I.cal + 'Thêm vào Lịch điện thoại</a></div>' : '<p class="muted">Chưa có kế hoạch. Lập kế hoạch để thêm lịch nhắc vào điện thoại.</p>') + '</section>' +
    homeTopics() +
    '<section class="panel"><div class="ph"><h2>Cần ôn</h2><span class="muted">' + rv + ' mục</span></div>' + (rv ? '<p class="muted">Những câu bạn nghe sai hoặc nói chưa đạt.</p><div class="row"><button type="button" class="btn sm" data-act="go-listen" data-m="w" data-t="review">' + I.ear + 'Luyện nghe</button><button type="button" class="btn sm" data-act="go-speak" data-m="s" data-t="review">' + I.mic + 'Luyện nói</button></div>' : '<p class="muted">Chưa có mục nào. Mục bạn nghe sai, nói chưa đạt sẽ hiện ở đây.</p>') + '</section>' +
    '</aside></div>';
}

function homeTopics(){
  const u = (LESSONS.find(l => !lesDone(D, l.id)) || LESSONS[LESSONS.length - 1]).u;
  if(!u.C.length) return '';
  const n = u.L.filter(l => lesDone(D, l.id)).length;
  return '<section class="panel"><div class="ph"><h2>' + I.chat + 'Hội thoại Unit ' + u.n + '</h2><a href="#hoi-thoai" class="muted">Tất cả</a></div><p class="muted">' +
    (n >= 3 ? 'Bạn đã học ' + n + ' bài của Unit này. Đóng vai một hội thoại chủ đề để ôn lại.' : 'Ba hội thoại tổng hợp theo nghề. Học vài bài của Unit rồi đóng vai để ôn.') + '</p>' + topicLinks(u) + '</section>';
}

/* ---------- Trang: Bài học (6 Unit × 10 bài) ---------- */
function vLessons(){
  const f = S.ljob, ps = planState(D), todayIds = ps ? [].concat(...ps.todayE.filter(e => e.kind === 'learn').map(e => e.ids)) : [];
  return head('Bài học', 'Unit 1–5 theo giáo trình Business English (QQ English Book 4), đặt vào tình huống dự án Oracle EBS: tư vấn ERP, quản lý dự án, kế toán. Unit 6 luyện phỏng vấn xin việc theo luồng CV của một tư vấn ERP 8 năm kinh nghiệm.', false) +
    '<div class="pbar"><div class="seg" role="group" aria-label="Lọc theo nghề">' + segBtn('ljob', '', f, 'Tất cả') + JOBS.map(j => segBtn('ljob', j, f, JOB[j].vi)).join('') + '</div></div>' +
    UNITS.map(u => {
      const n = u.L.filter(l => lesDone(D, l.id)).length, ls = u.L.filter(l => !f || l.r === f);
      if(!ls.length) return '';
      return '<section class="unit" style="--tint:var(--t' + u.tint + ')"><div class="uh"><span class="ue" aria-hidden="true">' + esc(u.e) + '</span><div><h2>Unit ' + u.n + ' · <span lang="en">' + esc(u.en) + '</span></h2><p class="muted">' + esc(u.vi) + ' · ' + n + '/10 bài</p></div>' + meter(n * 10, 'um') + '</div>' +
        '<ol class="ll">' + ls.map(l => { const st = STEPS.filter(s => stepDone(D, l.id, s[0])).length, dn = lesDone(D, l.id);
          return '<li><a class="lr' + (dn ? ' dn' : '') + '" href="#bai-' + l.id + '"><span class="ln">' + (dn ? I.check : l.no) + '</span><span class="lt"><b lang="en">' + esc(l.en) + '</b><small>' + esc(l.vi) + '</small></span>' + jobB(l.r) +
            (todayIds.includes(l.id) ? '<span class="today">Hôm nay</span>' : '') + '<span class="lp" aria-label="' + st + ' trên 4 phần">' + STEPS.map(s => '<i class="' + (stepDone(D, l.id, s[0]) ? 'ok' : '') + '"></i>').join('') + '</span></a></li>'; }).join('') + '</ol>' +
        (u.C.length ? '<div class="utd"><b>' + I.chat + 'Hội thoại chủ đề</b>' + topicLinks({C:u.C.filter(c => !f || c.r === f)}, 'in') + '</div>' : '') + '</section>';
    }).join('');
}

/* ---------- Trang: một bài học ---------- */
function phraseRow(k, en, vi, key){
  return '<div class="pr" data-pl="' + esc(key) + '"><div class="prt"><p class="en" lang="en">' + esc(en) + '</p><div class="pra">' + spk(en, key, 'Nghe câu này') + micBtn(en, key) + '</div></div>' +
    (D.ipa ? '<p class="pipa">' + ipaA(en) + '</p>' : '') + (D.vi ? '<p class="pvi">' + esc(vi) + '</p>' : '') + resBox(key) + '</div>';
}
function vocabCard(it, showLes){
  const known = !!D.known[it.k];
  return '<article class="vc" data-pl="' + esc(it.k) + '"><div class="vch"><b class="en" lang="en">' + esc(it.en) + '</b>' + spk(it.en, it.k, 'Nghe ' + it.en) + '</div>' +
    '<div class="vcm">' + jobB(it.job) + (D.ipa ? ipaA(it.en, it.ipa) : '') + '</div>' + (D.vi ? '<p class="vvi">' + esc(it.vi) + '</p>' : '') +
    (it.ex ? '<div class="ex"><p class="exen"><span lang="en">' + esc(it.ex) + '</span>' + spk(it.ex, 'x' + it.k, 'Nghe câu ví dụ', 0, 1) + '</p>' + (D.ipa ? '<p class="exipa">' + ipaA(it.ex) + '</p>' : '') + (D.vi && it.exv ? '<p class="exvi">' + esc(it.exv) + '</p>' : '') + '</div>' : '') +
    '<div class="row vca">' + micBtn(it.en, it.k) + '<button type="button" class="btn sm' + (known ? ' on2' : '') + '" data-act="known" data-k="' + esc(it.k) + '" aria-pressed="' + known + '">' + I.check + (known ? 'Đã thuộc' : 'Đánh dấu đã thuộc') + '</button>' +
    (showLes && it.l ? '<a class="muted sm2" href="#bai-' + it.l.id + '-w">Bài ' + it.l.no + '</a>' : '') + (it.custom ? '<span class="muted sm2">Từ riêng của nhóm</span>' : '') + '</div>' + resBox(it.k) + '</article>';
}
function bubble(g, x, i, R){
  const who = x[0], p = g.d[who], key = 'l:' + g.id + ':' + i, cur = R && !R.done && R.i === i, mine = cur && R.me === who;
  return '<div class="msg' + (who === 'B' ? ' r' : '') + (cur ? ' cur' : '') + '" data-pl="' + key + '" id="m' + i + '"><span class="av" style="--tint:var(--t' + (who === 'A' ? 1 : 3) + ')" aria-hidden="true">' + esc(initials(p[0])) + '</span><div class="bub">' +
    '<span class="nm">' + esc(p[0]) + ' · ' + esc(p[2]) + '</span>' +
    '<p class="men"><span lang="en">' + esc(x[1]) + '</span>' + spk(x[1], key, 'Nghe câu này', who === 'A' ? 1 : 0, 1) + '</p>' +
    (D.ipa ? '<p class="mipa">' + ipaA(x[1]) + '</p>' : '') + (D.vi ? '<p class="mvi">' + esc(x[2]) + '</p>' : '') +
    (mine ? '<div class="turn"><b>Đến lượt bạn</b>' + (canSay() ? '<button type="button" class="btn sm" data-act="say" data-t="' + esc(x[1]) + '" data-pl="' + key + '">' + I.spk + 'Nghe mẫu</button>' : '') + micBtn(x[1], key, 'Nói câu này') + '<button type="button" class="btn sm pri" data-act="role-next">Tiếp' + I.next + '</button></div>' + resBox(key) : (!R ? resBox(key) : '')) +
    '</div></div>';
}
/* Một hội thoại: nghe cả bài, đóng vai A hoặc B (dùng cho hội thoại của bài và hội thoại chủ đề) */
function dlgBlock(g, R){
  const st = D.dl[g.id];
  return '<p class="muted dctx">' + esc(g.d.A[0]) + ' (' + esc(g.d.A[2]) + ') và ' + esc(g.d.B[0]) + ' (' + esc(g.d.B[2]) + ') · ' + g.d.l.length + ' câu' + (st && st.r ? ' · bạn đã đóng vai ' + st.r + ' lần' : '') + '</p>' +
    '<div class="row acts">' + (canSay() ? '<button type="button" class="btn pri" data-act="dlg-play" data-g="' + g.id + '">' + I.play + (S.playing === 'dlg' ? 'Dừng' : g.kind === 'topic' ? 'Nghe cả hội thoại' : 'Nghe cả bài') + '</button>' : '') +
    ['A', 'B'].map(w => '<button type="button" class="btn" data-act="role" data-g="' + g.id + '" data-k="' + w + '" aria-pressed="' + !!(R && R.me === w) + '">' + I.user + 'Tôi đóng vai ' + esc(g.d[w][0]) + '</button>').join('') + '</div>' +
    (R ? '<p class="rolebar"><span>Bạn là <b>' + esc(g.d[R.me][0]) + '</b>. ' + (R.done ? 'Xong hội thoại. Làm tốt lắm!' : 'Nghe người kia nói. Đến lượt bạn thì nói câu đang tô sáng.') + '</span>' + (R.done ? '' : '<button type="button" class="btn sm" data-act="role-next">Câu tiếp</button>') + '<button type="button" class="btn ghost sm" data-act="role-stop">Thôi đóng vai</button></p>' : '') +
    '<div class="chat">' + g.d.l.map((x, i) => bubble(g, x, i, R)).join('') + '</div>';
}
const roleOn = id => S.role && S.role.g === id ? S.role : null;
const dlgDone = id => !!(D.dl[id] && D.dl[id].r);
function topicLinks(u, cls){
  return '<ul class="tdl' + (cls ? ' ' + cls : '') + '">' + u.C.map(c => '<li><a href="#hoi-thoai-' + c.id + '">' + jobB(c.r) + '<span lang="en">' + esc(c.en) + '</span>' + (dlgDone(c.id) ? '<span class="okt">' + I.check + '</span>' : '') + '</a></li>').join('') + '</ul>';
}
function nextTabBtn(l, k){
  const i = STEPS.findIndex(s => s[0] === k), nx = STEPS[i + 1], done = stepDone(D, l.id, k);
  return '<div class="tabend"><button type="button" class="btn pri" data-act="step-done" data-l="' + l.id + '" data-k="' + k + '">' + I.check + (done ? 'Đã xong phần này' : 'Xong phần ' + STEPS[i][1]) + (nx ? ', sang ' + nx[1] : '') + '</button>' +
    (!nx && lesDone(D, l.id) && LESSONS[l.i + 1] ? '<a class="btn" href="#bai-' + LESSONS[l.i + 1].id + '">Bài tiếp: ' + LESSONS[l.i + 1].no + I.next + '</a>' : '') + '</div>';
}
function vLesson(){
  const l = LMAP[S.les]; if(!l) return vLessons();
  const k = S.tab, R = roleOn(l.id), pv = LESSONS[l.i - 1], nx = LESSONS[l.i + 1];
  let body = '';
  if(k === 'p'){
    body = '<div class="row acts">' + (canSay() ? '<button type="button" class="btn" data-act="playall" data-l="' + l.id + '">' + I.spk + (S.playing === 'all' ? 'Dừng' : 'Nghe tất cả') + '</button>' : '') +
      '<button type="button" class="btn" data-act="go-speak" data-m="s" data-t="l:' + l.id + '">' + I.mic + 'Luyện nói cả bài</button><button type="button" class="btn" data-act="go-listen" data-m="s" data-t="l:' + l.id + '">' + I.ear + 'Luyện nghe cả bài</button></div>' +
      '<div class="plist">' + l.p.map((p, i) => phraseRow('p', p[0], p[1], 'p:' + l.id + ':' + i)).join('') + '</div>';
  } else if(k === 'w'){
    body = '<div class="vgrid">' + l.w.map((w, i) => vocabCard(ITEM['v:' + l.id + ':' + i])).join('') + '</div>';
  } else if(k === 'd'){
    body = dlgBlock(l.g, R) + (l.u.C.length ? '<section class="panel dmore"><h3>' + I.chat + 'Hội thoại chủ đề của Unit ' + l.u.n + '</h3><p class="muted">Ba hội thoại dài hơn, ghép mẫu câu của nhiều bài trong Unit, mỗi nghề một hội thoại. Học xong vài bài thì đóng vai để ôn lại.</p>' + topicLinks(l.u) + '</section>' : '');
  } else {
    const kt = 't:' + l.id, best = D.sp[kt], show = S.show[l.id] || (best && best.n);
    body = '<section class="panel task"><h3>Đề bài</h3><p class="q">' + esc(l.s.q) + '</p>' +
      (dictOK() ? '<p class="muted">Nghĩ câu trả lời của bạn trước, rồi bấm micro và nói (tối đa khoảng 30 giây). Máy so với câu mẫu và tô xám các từ chưa nghe thấy.</p><div class="row">' + micBtn(l.s.a, kt, 'Nói câu trả lời của bạn', 1) + '</div>' : micHint() + '<div class="row"><button type="button" class="btn pri" data-act="sp-self" data-v="3" data-k="' + kt + '">' + I.check + 'Tôi đã nói xong</button></div>') +
      resBox(kt) + (best ? '<p class="muted best">Lần tốt nhất: ' + starRow(best.b) + '</p>' : '') + '</section>' +
      '<section class="panel model"><div class="ph"><h3>Câu trả lời mẫu</h3>' + (show ? '' : '<button type="button" class="btn sm" data-act="show-model" data-l="' + l.id + '">Xem câu mẫu</button>') + '</div>' +
      (show ? '<p class="en big2" lang="en">' + esc(l.s.a) + '</p>' + (D.ipa ? '<p class="pipa">' + ipaA(l.s.a) + '</p>' : '') + (D.vi ? '<p class="pvi">' + esc(l.s.v) + '</p>' : '') +
        '<div class="row">' + (canSay() ? '<button type="button" class="btn" data-act="say" data-t="' + esc(l.s.a) + '" data-pl="mdl">' + I.spk + 'Nghe câu mẫu</button><button type="button" class="btn" data-act="say" data-t="' + esc(l.s.a) + '" data-pl="mdl2" data-slow="1">Nghe chậm</button>' : '') + micBtn(l.s.a, 'sh:' + l.id, 'Nói theo câu mẫu') + '</div>' + resBox('sh:' + l.id)
        : '<p class="muted">Thử tự nói trước, rồi mở câu mẫu để so sánh và nói theo.</p>') + '</section>';
  }
  return '<a class="back" href="#bai-hoc">' + I.prev + 'Tất cả bài học</a>' +
    head('<span class="no">Bài ' + l.no + '</span> <span lang="en">' + esc(l.en) + '</span>', esc(l.vi) + ' · Unit ' + l.u.n + ' ' + esc(l.u.en) + ' ' + jobB(l.r), true) +
    '<section class="panel intro"><p><b>Tình huống.</b> ' + esc(l.sc) + '</p><p><b>Mục tiêu.</b> ' + esc(l.goal) + '</p><p class="tip"><b>Mẹo.</b> ' + esc(l.tip) + '</p></section>' +
    '<div class="tabs" role="tablist">' + STEPS.map(([s, n], i) => '<button type="button" role="tab" data-act="tab" data-k="' + s + '" aria-selected="' + (s === k) + '" class="' + (stepDone(D, l.id, s) ? 'ok' : '') + '"><span>' + (stepDone(D, l.id, s) ? I.check : i + 1) + '</span>' + n + '</button>').join('') + '</div>' +
    body + nextTabBtn(l, k) +
    '<div class="fnav">' + (pv ? '<a class="btn ghost" href="#bai-' + pv.id + '">' + I.prev + 'Bài ' + pv.no + '</a>' : '<span></span>') + (nx ? '<a class="btn ghost" href="#bai-' + nx.id + '">Bài ' + nx.no + I.next + '</a>' : '') + '</div>';
}
async function roleStep(){
  const R = S.role; if(!R) return;
  const g = DMAP[R.g]; if(!g){ S.role = null; return; }
  if(R.i >= g.d.l.length){
    R.done = true; const st = D.dl[g.id] || (D.dl[g.id] = {}); st.r = (st.r || 0) + 1; st.t = Date.now(); act(2);
    if(g.kind === 'lesson') markStep(g.id, 'd', true); else save();
    toast('Xong hội thoại!'); render(); return;
  }
  S.res = null; render();
  const el = document.getElementById('m' + R.i); if(el) el.scrollIntoView({block:'center', behavior:'smooth'});
  const x = g.d.l[R.i];
  if(x[0] === R.me) return;
  const r = await say(x[1], 'l:' + g.id + ':' + R.i, x[0] === 'A' ? 1 : 0);
  if(r === null || S.role !== R) return;
  if(r === false) await sleep(2200);
  if(S.role !== R) return;
  R.i++; roleStep();
}

/* ---------- Trang: Hội thoại (hội thoại chủ đề theo nghề và hội thoại của từng bài, gom theo Unit) ---------- */
function topicCard(c){
  const st = D.dl[c.id];
  return '<article class="panel tcard" style="--tint:var(--t' + c.u.tint + ')"><div class="lch">' + jobB(c.r) + (st && st.r ? '<span class="okt">' + I.check + 'Đã đóng vai ' + st.r + ' lần</span>' : '<span class="muted sm2">' + c.d.l.length + ' câu</span>') + '</div>' +
    '<h3><a href="#hoi-thoai-' + c.id + '" lang="en">' + esc(c.en) + '</a></h3><p class="muted">' + esc(c.vi) + '</p>' +
    '<p class="sm2">' + esc(c.d.A[0]) + ' · ' + esc(c.d.A[2]) + '<br>' + esc(c.d.B[0]) + ' · ' + esc(c.d.B[2]) + '</p>' +
    '<p class="muted sm2">Ôn mẫu câu bài ' + c.ls.map(id => LMAP[id].no).join(', ') + '</p>' +
    '<div class="row vca"><a class="btn pri sm" href="#hoi-thoai-' + c.id + '">' + I.chat + (st && st.r ? 'Đóng vai lại' : 'Vào hội thoại') + '</a></div></article>';
}
function vDialogs(){
  const f = S.djob, nT = TOPICS.filter(c => dlgDone(c.id)).length, nL = LESSONS.filter(l => dlgDone(l.id)).length;
  return head('Hội thoại', TOPICS.length + ' hội thoại chủ đề theo nghề (mỗi Unit 3 hội thoại: tư vấn ERP, quản lý dự án, kế toán) và ' + LESSONS.length + ' hội thoại của từng bài. Bạn đã đóng vai ' + nT + '/' + TOPICS.length + ' hội thoại chủ đề, ' + nL + '/' + LESSONS.length + ' hội thoại bài.', false) +
    '<div class="pbar"><div class="seg" role="group" aria-label="Lọc theo nghề">' + segBtn('djob', '', f, 'Tất cả') + JOBS.map(j => segBtn('djob', j, f, JOB[j].vi)).join('') + '</div>' +
    '<button type="button" class="btn" data-act="go-listen" data-m="s" data-t="ht">' + I.ear + 'Luyện nghe hội thoại chủ đề</button><button type="button" class="btn" data-act="go-speak" data-m="s" data-t="ht">' + I.mic + 'Luyện nói</button></div>' +
    UNITS.map(u => {
      const cs = u.C.filter(c => !f || c.r === f), ls = u.L.filter(l => !f || l.r === f);
      if(!cs.length && !ls.length) return '';
      return '<section class="unit" style="--tint:var(--t' + u.tint + ')"><div class="uh"><span class="ue" aria-hidden="true">' + esc(u.e) + '</span><div><h2>Unit ' + u.n + ' · <span lang="en">' + esc(u.en) + '</span></h2><p class="muted">' + esc(u.vi) + '</p></div>' +
        meter(u.C.filter(c => dlgDone(c.id)).length * 100 / Math.max(1, u.C.length), 'um') + '</div>' +
        (cs.length ? '<div class="tgrid">' + cs.map(topicCard).join('') + '</div>' : '') +
        (ls.length ? '<details class="dlist"><summary>Hội thoại trong ' + ls.length + ' bài' + (f ? ' của nghề ' + JOB[f].vi : '') + '</summary><ol class="ll">' + ls.map(l => '<li><a class="lr' + (dlgDone(l.id) ? ' dn' : '') + '" href="#bai-' + l.id + '-d"><span class="ln">' + (dlgDone(l.id) ? I.check : l.no) + '</span><span class="lt"><b lang="en">' + esc(l.en) + '</b><small>' +
          esc(l.d.A[0]) + ' (' + esc(l.d.A[2]) + ') và ' + esc(l.d.B[0]) + ' (' + esc(l.d.B[2]) + ')</small></span>' + jobB(l.r) + '</a></li>').join('') + '</ol></details>' : '') + '</section>';
    }).join('');
}
function vDialog(){
  const c = DMAP[S.dlg]; if(!c || c.kind !== 'topic') return vDialogs();
  const R = roleOn(c.id), i = TOPICS.indexOf(c), pv = TOPICS[i - 1], nx = TOPICS[i + 1];
  return '<a class="back" href="#hoi-thoai">' + I.prev + 'Tất cả hội thoại</a>' +
    head('<span lang="en">' + esc(c.en) + '</span>', esc(c.vi) + ' · Unit ' + c.u.n + ' ' + esc(c.u.en) + ' ' + jobB(c.r), true) +
    '<section class="panel intro"><p><b>Tình huống.</b> ' + esc(c.sc) + '</p><p><b>Ôn lại mẫu câu của bài.</b> ' + c.ls.map(id => lesLink(LMAP[id], 'Bài ' + LMAP[id].no + ' <span lang="en">' + esc(LMAP[id].en) + '</span>')).join(' · ') + '</p>' +
    '<p class="tip"><b>Cách luyện.</b> Nghe cả hội thoại một lượt, bật nghĩa tiếng Việt nếu cần. Sau đó đóng vai một người: máy đọc phần người kia, đến lượt bạn thì nói câu đang tô sáng. Đổi vai rồi làm lại.</p></section>' +
    dlgBlock(c, R) +
    '<div class="tabend"><button type="button" class="btn" data-act="go-listen" data-m="s" data-t="g:' + c.id + '">' + I.ear + 'Luyện nghe hội thoại này</button><button type="button" class="btn" data-act="go-listen" data-m="c" data-t="g:' + c.id + '">' + I.ear + 'Chép chính tả</button><button type="button" class="btn" data-act="go-speak" data-m="s" data-t="g:' + c.id + '">' + I.mic + 'Luyện nói từng câu</button></div>' +
    '<div class="fnav">' + (pv ? '<a class="btn ghost" href="#hoi-thoai-' + pv.id + '">' + I.prev + 'Hội thoại ' + pv.no + '</a>' : '<span></span>') + (nx ? '<a class="btn ghost" href="#hoi-thoai-' + nx.id + '">Hội thoại ' + nx.no + I.next + '</a>' : '') + '</div>';
}

/* ---------- Trang: Từ vựng theo nghề ---------- */
function vVocab(){
  const q = S.vq.trim().toLowerCase(), j = S.vjob, u = S.vunit;
  const list = VOCAB.filter(it => (!j || it.job === j) && (!u || (u === 'c' ? it.custom : it.l && it.l.u.id === u)) && (!S.vnew || !D.known[it.k]) &&
    (!q || it.en.toLowerCase().includes(q) || it.vi.toLowerCase().includes(q)));
  const known = VOCAB.filter(it => D.known[it.k]).length;
  S.ctx = list.map(it => it.k);
  return head('Từ vựng công việc', VOCAB.length + ' từ, cụm từ theo nghề: tư vấn ERP, quản lý dự án, kế toán. Bạn đã thuộc ' + known + ' từ.', true) +
    '<div class="pbar"><div class="seg" role="group" aria-label="Nghề">' + segBtn('vjob', '', j, 'Tất cả') + JOBS.concat(['all']).map(x => segBtn('vjob', x, j, JOB[x].vi)).join('') + '</div>' +
    '<label class="fld" for="vunit">Unit<select id="vunit"><option value="">Tất cả</option>' + UNITS.map(x => '<option value="' + x.id + '"' + (u === x.id ? ' selected' : '') + '>Unit ' + x.n + ' · ' + esc(x.en) + '</option>').join('') + (S.words.length ? '<option value="c"' + (u === 'c' ? ' selected' : '') + '>Từ riêng của nhóm</option>' : '') + '</select></label>' +
    '<label class="fld grow" for="vq">Tìm<input id="vq" type="search" placeholder="Tiếng Anh hoặc tiếng Việt" value="' + esc(S.vq) + '" autocomplete="off"></label>' +
    '<button type="button" class="tg" data-act="vnew" aria-pressed="' + !!S.vnew + '">Chỉ từ chưa thuộc</button></div>' +
    '<p class="muted cnt2">' + list.length + ' từ' + (canSay() && list.length ? ' · <button type="button" class="linkb" data-act="playctx">' + (S.playing === 'all' ? 'Dừng đọc' : 'Đọc lần lượt') + '</button>' : '') + '</p>' +
    (list.length ? '<div class="vgrid">' + list.slice(0, 400).map(it => vocabCard(it, true) + (it.custom && can('content.manage') ? '<div class="row cw"><button type="button" class="btn sm ghost" data-act="w-edit" data-id="' + esc(it.k.slice(2)) + '">Sửa</button><button type="button" class="btn sm ghost dz" data-act="w-del" data-id="' + esc(it.k.slice(2)) + '">Xoá</button></div>' : '')).join('') + '</div>' : '<p class="empty">Không có từ nào khớp bộ lọc.</p>') +
    (can('content.manage') ? '<div style="margin-top:22px">' + wordForm() + '</div>' : '');
}
function wordForm(){
  const e = S.edit ? S.words.find(x => x.id === S.edit) : null, v = k => e ? esc(e[k] || '') : '';
  return '<form class="panel wform" data-form="word" novalidate><h2>' + (e ? 'Sửa từ “' + esc(e.en) + '”' : 'Thêm từ vựng riêng của nhóm') + '</h2>' +
    '<p class="muted">Thuật ngữ riêng của công ty, dự án (tên phân hệ, mã quy trình…). Mọi người đều thấy. Phiên âm để trống thì web tự tra; từ lạ thì tra trên <a href="https://tophonetics.com/" target="_blank" rel="noopener">toPhonetics</a> rồi dán vào.</p><div class="fg">' +
    '<label for="wf-en">Tiếng Anh<input id="wf-en" name="en" maxlength="60" autocomplete="off" lang="en" value="' + v('en') + '" placeholder="Ví dụ: intercompany"></label>' +
    '<label for="wf-vi">Nghĩa tiếng Việt<input id="wf-vi" name="vi" maxlength="100" autocomplete="off" value="' + v('vi') + '" placeholder="Ví dụ: giao dịch nội bộ giữa các công ty"></label>' +
    '<label for="wf-job">Nghề<select id="wf-job" name="job">' + JOBS.concat(['all']).map(x => '<option value="' + x + '"' + ((e ? e.job : 'all') === x ? ' selected' : '') + '>' + JOB[x].vi + '</option>').join('') + '</select></label>' +
    '<label for="wf-ipa">Phiên âm (không bắt buộc)<input id="wf-ipa" name="ipa" maxlength="80" autocomplete="off" value="' + v('ipa') + '"></label>' +
    '<label for="wf-ex" class="w2">Câu ví dụ<input id="wf-ex" name="ex" maxlength="160" autocomplete="off" lang="en" value="' + v('ex') + '"></label>' +
    '<label for="wf-exv" class="w2">Nghĩa câu ví dụ<input id="wf-exv" name="exv" maxlength="200" autocomplete="off" value="' + v('exv') + '"></label></div>' +
    '<p class="err" role="alert"></p><div class="row"><button type="submit" class="btn pri">' + (e ? 'Lưu thay đổi' : 'Thêm từ') + '</button>' + (e ? '<button type="button" class="btn ghost" data-act="w-cancel">Thôi sửa</button>' : '') + '</div></form>';
}

/* ---------- Trang: Phát âm ---------- */
function ipaOfWord(w){ const p = ipaOf(w); return p ? p.replace(/^\/|\/$/g, '') : ''; }
function vSounds(){
  const q = S.ipaq, qi = q ? ipaOf(q) : null;
  const tile = s => '<div class="snd"><div class="sym" lang="en">/' + esc(s.s) + '/</div><p class="svi">' + esc(s.vi) + '</p><ul class="sx">' +
    s.w.map((w, i) => '<li data-pl="s' + s.s + i + '">' + spk(w, 's' + s.s + i, 'Nghe ' + w, 0, 1) + '<b lang="en">' + esc(w) + '</b><span class="ipa-s">/' + esc(ipaOfWord(w)) + '/</span></li>').join('') + '</ul></div>';
  const ACR = ['ERP', 'UAT', 'VAT', 'KPI', 'AP', 'AR', 'GL', 'PO', 'IT', 'CFO'];
  return head('Phát âm', 'Ký hiệu phiên âm Anh-Mỹ theo toPhonetics (từ điển CMU), giống web PMP Tự học. Bấm vào phiên âm ở bất kỳ đâu để mở toPhonetics, chữ đã được chép sẵn để dán.', false) +
    '<section class="panel"><h2>Tra phiên âm</h2><form class="iq" data-form="ipa-q" novalidate><label class="fld grow" for="ipa-in">Gõ từ hoặc câu tiếng Anh<input id="ipa-in" name="q" lang="en" maxlength="300" autocomplete="off" value="' + esc(q) + '" placeholder="Ví dụ: The accruals reverse automatically."></label><button type="submit" class="btn pri">Xem phiên âm</button></form>' +
    (q ? '<div class="iqr"><p class="en" lang="en">' + esc(q) + spk(q, 'ipaq', 'Nghe', 0, 1) + '</p>' + (qi ? '<p class="ipa-s big">' + esc(qi) + '</p>' : '<p class="muted">Có từ chưa có trong từ điển của web. ' + ipaA(q) + '</p>') + '<div class="row">' + micBtn(q, 'ipaq', 'Nói thử') + '</div>' + resBox('ipaq') + '</div>' : '') + '</section>' +
    SOUND_GROUPS.map(([g, n]) => '<h2 class="sec">' + n + '</h2><div class="sgrid">' + SOUNDS.filter(s => s.g === g).map(tile).join('') + '</div>').join('') +
    '<h2 class="sec">Đọc âm cuối: -s và -ed</h2><div class="pgrid">' + ENDINGS.map(e => '<section class="panel"><h3>' + esc(e.t) + '</h3><table class="htab"><tbody>' +
      e.rows.map(r => '<tr><td class="nw"><span class="ipa-s big">/' + esc(r[0]) + '/</span></td><td>' + esc(r[1]) + '<div class="exw">' + r[2].map((w, i) => '<span data-pl="e' + e.id + r[0] + i + '">' + spk(w, 'e' + e.id + r[0] + i, 'Nghe ' + w, 0, 1) + '<b lang="en">' + esc(w) + '</b> <span class="ipa-s">/' + esc(ipaOfWord(w)) + '/</span></span>').join('') + '</div></td></tr>').join('') +
      '</tbody></table></section>').join('') + '</div>' +
    '<h2 class="sec">Trọng âm</h2><section class="panel"><table class="htab"><tbody>' + STRESS.map((r, ri) => '<tr><td>' + esc(r[0]) + '</td><td><div class="exw">' + r[1].map((w, i) => '<span data-pl="st' + ri + i + '">' + spk(w, 'st' + ri + i, 'Nghe ' + w, 0, 1) + '<b lang="en">' + esc(w) + '</b> <span class="ipa-s">/' + esc(ipaOfWord(w)) + '/</span></span>').join('') + '</div></td></tr>').join('') + '</tbody></table></section>' +
    '<h2 class="sec">Đánh vần và từ viết tắt</h2><section class="panel"><p class="muted">Tên chữ cái dùng khi đánh vần tên, mã hoá đơn, và khi đọc từ viết tắt trong dự án.</p><div class="abc">' +
      Object.keys(LETTER_IPA).map(c => '<button type="button" class="abk" data-act="say" data-t="' + c.toUpperCase() + '." data-pl="L' + c + '"><b>' + c.toUpperCase() + '</b><span class="ipa-s">/' + esc(LETTER_IPA[c]) + '/</span></button>').join('') + '</div>' +
      '<div class="exw acr">' + ACR.map(a => '<span data-pl="A' + a + '">' + spk(a, 'A' + a, 'Nghe ' + a, 0, 1) + '<b>' + a + '</b> <span class="ipa-s">/' + esc(ipaOfWord(a)) + '/</span></span>').join('') + '</div></section>';
}

/* ---------- Nguồn luyện tập: hôm nay, cần ôn, theo bài, theo unit, theo tuần ôn tập, theo nghề ---------- */
function srcLessons(src){
  src = src || '';
  if(src === 'today'){
    const ps = planState(D);
    let ids = ps ? [].concat(...ps.todayE.map(e => e.ids)) : [];
    if(!ids.length){ const p = (ps && ps.pending) || LESSONS.find(l => !lesDone(D, l.id)) || LESSONS[0]; ids = [p.id]; }
    return ids.map(id => LMAP[id]);
  }
  if(src === 'done'){ const d = LESSONS.filter(l => lesDone(D, l.id)); return d.length ? d : LESSONS; }
  if(src.startsWith('u:') && UMAP[src.slice(2)]) return UMAP[src.slice(2)].L;
  if(src.startsWith('l:') && LMAP[src.slice(2)]) return [LMAP[src.slice(2)]];
  if(src.startsWith('j:')) return LESSONS.filter(l => l.r === src.slice(2));
  if(src.startsWith('w:')){ const ps = planState(D), e = ps && ps.sch.find(x => x.kind === 'review' && x.date === src.slice(2)); if(e) return e.ids.map(id => LMAP[id]); }
  if(src.startsWith('g:') && DMAP[src.slice(2)]) return DMAP[src.slice(2)].ls.map(id => LMAP[id]);
  return LESSONS;
}
/* Hội thoại chủ đề đi cùng nguồn luyện tập (tất cả, theo Unit, theo nghề, một hội thoại, mọi hội thoại chủ đề) */
function srcTopics(src){
  src = src || '';
  if(!src || src === 'ht') return TOPICS;
  if(src.startsWith('u:') && UMAP[src.slice(2)]) return UMAP[src.slice(2)].C;
  if(src.startsWith('j:')) return TOPICS.filter(c => c.r === src.slice(2));
  if(src.startsWith('g:') && DMAP[src.slice(2)]) return [DMAP[src.slice(2)]];
  return [];
}
const dlgItems = g => g.d.l.map((x, i) => ITEM['l:' + g.id + ':' + i]);
function pool(mode, src){
  src = src || '';
  if(src === 'review'){
    const r = reviewItems().map(x => x.it).filter(it => mode === 'w' ? it.kind === 'v' : mode === 't' ? it.kind === 't' : it.kind === 'p' || it.kind === 'l');
    if(r.length) return r;
  }
  if(mode === 'w'){
    if(src === 'c') return VOCAB.filter(v => v.custom);
    if(src.startsWith('j:')) return VOCAB.filter(v => v.job === src.slice(2));
    const set = new Set(srcLessons(src));
    return VOCAB.filter(v => v.l ? set.has(v.l) : !src);
  }
  const ls = srcLessons(src);
  if(mode === 't') return ls.map(l => ITEM['t:' + l.id]);
  const dOnly = src === 'ht' || src.startsWith('g:');
  const its = (dOnly ? [] : [].concat(...ls.map(l => l.p.map((x, i) => ITEM['p:' + l.id + ':' + i]).concat(dlgItems(l.g))))).concat(...srcTopics(src).map(dlgItems));
  return mode === 'c' ? its.filter(it => it.en.split(' ').length <= 14) : its;
}
function srcLabel(s){
  s = s || '';
  if(s === 'today') return 'Bài hôm nay';
  if(s === 'review') return 'Mục cần ôn';
  if(s === 'done') return 'Các bài đã học';
  if(s === 'c') return 'Từ riêng của nhóm';
  if(s.startsWith('u:') && UMAP[s.slice(2)]) return 'Unit ' + UMAP[s.slice(2)].n + ' · ' + UMAP[s.slice(2)].en;
  if(s.startsWith('l:') && LMAP[s.slice(2)]) return 'Bài ' + LMAP[s.slice(2)].no + ' · ' + LMAP[s.slice(2)].en;
  if(s.startsWith('j:') && JOB[s.slice(2)]) return 'Nghề: ' + JOB[s.slice(2)].vi;
  if(s.startsWith('w:')) return 'Tuần ôn tập ' + vnDate(s.slice(2));
  if(s === 'ht') return 'Mọi hội thoại chủ đề';
  if(s.startsWith('g:') && DMAP[s.slice(2)]) return 'Hội thoại ' + DMAP[s.slice(2)].no + ' · ' + DMAP[s.slice(2)].en;
  return 'Tất cả bài';
}
function srcSelect(id, val){
  const o = (v, l) => '<option value="' + esc(v) + '"' + (val === v ? ' selected' : '') + '>' + esc(l) + '</option>';
  const rv = reviewItems().length;
  return '<label class="fld" for="' + id + '">Nội dung<select id="' + id + '">' + o('today', 'Bài hôm nay') + (rv ? o('review', 'Mục cần ôn (' + rv + ')') : '') + o('done', 'Các bài đã học') + o('', 'Tất cả bài') + o('ht', 'Mọi hội thoại chủ đề') +
    (val && val.startsWith('w:') ? o(val, srcLabel(val)) : '') +
    '<optgroup label="Theo nghề">' + JOBS.map(j => o('j:' + j, JOB[j].vi)).join('') + '</optgroup>' +
    UNITS.map(u => '<optgroup label="Unit ' + u.n + ' · ' + esc(u.en) + '">' + o('u:' + u.id, 'Cả Unit ' + u.n) + u.C.map(c => o('g:' + c.id, 'Hội thoại ' + JOB[c.r].s + ' · ' + c.en)).join('') + u.L.map(l => o('l:' + l.id, 'Bài ' + l.no + ' · ' + l.en)).join('') + '</optgroup>').join('') +
    (S.words.length ? o('c', 'Từ riêng của nhóm') : '') + '</select></label>';
}

/* ---------- Trang: Luyện nghe ---------- */
function mkListen(mode, src){
  let p = pool(mode, src); if(!p.length) p = pool(mode, '');
  const n = mode === 'c' ? 8 : 10;
  const items = shuffle(p).slice(0, n).map(a => {
    if(mode === 'c') return {it:a};
    const same = x => x !== a && x.vi !== a.vi && x.en.toLowerCase() !== a.en.toLowerCase();
    const base = mode === 'w' ? VOCAB : Object.values(ITEM).filter(x => x.kind === 'p' || x.kind === 'l');
    let ds = shuffle(base.filter(x => same(x) && (mode !== 'w' || x.job === a.job))).slice(0, mode === 'w' ? 3 : 2);
    if(ds.length < (mode === 'w' ? 3 : 2)) ds = ds.concat(shuffle(base.filter(x => same(x) && !ds.includes(x))).slice(0, (mode === 'w' ? 3 : 2) - ds.length));
    return {it:a, o:shuffle([a].concat(ds))};
  });
  return {mode, src, items, i:0, pick:null, score:0, wrong:[], typed:'', checked:null};
}
function vListen(){
  if(!S.LQ || S.LQ.mode !== S.lmode || S.LQ.src !== S.lsrc) S.LQ = mkListen(S.lmode, S.lsrc);
  const Q = S.LQ, n = Q.items.length;
  const bar = '<div class="pbar"><div class="seg" role="group" aria-label="Cách luyện">' + segBtn('lq-mode', 'w', S.lmode, 'Nghe từ, chọn nghĩa') + segBtn('lq-mode', 's', S.lmode, 'Nghe câu, chọn nghĩa') + segBtn('lq-mode', 'c', S.lmode, 'Nghe và chép lại') + '</div>' + srcSelect('lsrc', S.lsrc) + '</div>';
  const top = head('Luyện nghe', S.lmode === 'c' ? 'Nghe câu rồi gõ lại đúng từng từ. Nghe bao nhiêu lần cũng được.' : 'Bấm loa để nghe, rồi chọn nghĩa tiếng Việt đúng.', false) + bar;
  if(!n) return top + '<p class="empty">Chưa có nội dung cho lựa chọn này.</p>';
  if(Q.i >= n){
    if(!Q.saved){ Q.saved = 1; hist('nghe', Q.mode, Q.src, Q.score, n); }
    return top + '<section class="panel qcard"><div class="bigres"><span class="n">' + Q.score + '/' + n + '</span><div><h2>' + (Q.score === n ? 'Đúng hết, xuất sắc!' : Q.score >= n * 0.7 ? 'Nghe tốt lắm!' : 'Luyện thêm một lượt nữa nhé.') + '</h2><p class="muted">Kết quả đã lưu vào Báo cáo. Câu sai được đưa vào mục Cần ôn.</p></div></div>' +
      (Q.wrong.length ? '<h3>Nghe lại các câu chưa đúng</h3><ul class="miss">' + Q.wrong.map((x, k) => '<li data-pl="mw' + k + '">' + spk(x.en, 'mw' + k, 'Nghe', 0, 1) + '<span><b lang="en">' + esc(x.en) + '</b><small>' + esc(x.vi) + '</small></span></li>').join('') + '</ul>' : '') +
      '<div class="row"><button type="button" class="btn pri" data-act="lq-again">Luyện lượt mới</button><a class="btn ghost" href="#bao-cao">' + I.chart + 'Xem báo cáo</a></div></section>';
  }
  const q = Q.items[Q.i], it = q.it;
  const qhead = '<div class="qhead"><b>Câu ' + (Q.i + 1) + '/' + n + '</b>' + meter(Q.i * 100 / n) + '<b class="qs">Đúng ' + Q.score + '</b></div>';
  const play = '<div class="qplay"><button type="button" class="play" data-act="lq-say" data-pl="lq" aria-label="Nghe">' + I.spk + '</button><div><h2>' + (Q.mode === 'w' ? 'Từ này nghĩa là gì?' : Q.mode === 's' ? 'Câu này nghĩa là gì?' : 'Gõ lại câu bạn nghe được') + '</h2>' +
    (canSay() ? '<button type="button" class="btn sm" data-act="lq-say" data-slow="1">Nghe chậm</button>' : '<p class="hint">Máy này chưa có giọng đọc tiếng Anh. Đọc câu: <b lang="en">' + esc(it.en) + '</b></p>') + '</div></div>';
  if(Q.mode === 'c'){
    const ck = Q.checked;
    return top + '<section class="panel qcard">' + qhead + play +
      '<form data-form="dict" novalidate><label class="fld" for="dict-in">Bạn nghe được<textarea id="dict-in" name="t" rows="2" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false"' + (ck ? ' readonly' : '') + '>' + esc(Q.typed) + '</textarea></label>' +
      (ck ? '' : '<div class="row"><button type="submit" class="btn pri">Kiểm tra</button><button type="button" class="btn ghost" data-act="lq-skip">Bỏ qua</button></div>') + '</form>' +
      (ck ? '<div class="fb ' + (ck.ok ? 'g' : 'b') + '"><div><b>' + (ck.ok ? 'Chính xác!' : 'Chưa đúng hết.') + '</b><p class="cov" lang="en">' + ck.cov.map(x => '<span class="' + (x.ok ? 'ok' : 'no') + '">' + esc(x.w) + '</span>').join(' ') + '</p>' + (D.ipa ? '<p>' + ipaA(it.en) + '</p>' : '') + '<p class="muted">' + esc(it.vi) + '</p></div><button type="button" class="btn pri" data-act="lq-next">' + (Q.i + 1 < n ? 'Câu tiếp' : 'Xem kết quả') + I.next + '</button></div>' : '') + '</section>';
  }
  const ans = Q.pick != null, right = ans && q.o[Q.pick] === it;
  const opts = q.o.map((o, k) => '<button type="button" class="opt' + (ans ? (o === it ? ' right' : k === Q.pick ? ' wrong' : '') : '') + '" data-act="lq-pick" data-i="' + k + '"' + (ans ? ' disabled' : '') + '>' + esc(o.vi) + (ans ? '<small lang="en">' + esc(o.en) + '</small>' : '') + '</button>').join('');
  return top + '<section class="panel qcard">' + qhead + play + '<div class="opts">' + opts + '</div>' +
    (ans ? '<div class="fb ' + (right ? 'g' : 'b') + '"><div><b>' + (right ? 'Đúng rồi!' : 'Chưa đúng.') + '</b><span lang="en">' + esc(it.en) + '</span>' + (D.ipa ? '<p>' + ipaA(it.en, it.ipa) + '</p>' : '') + '</div><button type="button" class="btn pri" data-act="lq-next">' + (Q.i + 1 < n ? 'Câu tiếp' : 'Xem kết quả') + I.next + '</button></div>' : '') + '</section>';
}
function lqSay(slow){ const Q = S.LQ; if(!Q || Q.i >= Q.items.length) return; say(Q.items[Q.i].it.en, 'lq', 0, slow); }

/* ---------- Trang: Luyện nói ---------- */
function mkSpeak(mode, src){
  let p = pool(mode, src); if(!p.length) p = pool(mode, '');
  const one = src && (src.startsWith('l:') || src.startsWith('w:') || src.startsWith('g:'));
  return {mode, src, items:one ? p.slice(0, 20) : shuffle(p).slice(0, mode === 't' ? 5 : 10), i:0, ok:0, okSet:{}};
}
function vSpeak(){
  if(!S.SP || S.SP.mode !== S.smode || S.SP.src !== S.ssrc) S.SP = mkSpeak(S.smode, S.ssrc);
  const P = S.SP, n = P.items.length;
  const bar = '<div class="pbar"><div class="seg" role="group" aria-label="Cách luyện">' + segBtn('sp-mode', 'w', S.smode, 'Nói từ vựng') + segBtn('sp-mode', 's', S.smode, 'Nói cụm từ, câu thoại') + segBtn('sp-mode', 't', S.smode, 'Nói theo câu mẫu') + '</div>' + srcSelect('ssrc', S.ssrc) + '</div>';
  const top = head('Luyện nói', 'Nghe mẫu, bấm micro rồi nói. Máy chấm 0–3 sao và tô xám các từ chưa nghe rõ để bạn luyện lại.', true) + bar;
  if(!n) return top + '<p class="empty">Chưa có nội dung cho lựa chọn này.</p>';
  if(P.i >= n){
    if(!P.saved){ P.saved = 1; hist('noi', P.mode, P.src, P.ok, n); }
    return top + '<section class="panel qcard"><div class="bigres"><span class="n">' + P.ok + '/' + n + '</span><div><h2>' + (P.ok >= n * 0.7 ? 'Nói rất tốt!' : 'Luyện thêm một chút nữa nhé.') + '</h2><p class="muted">Số câu đạt từ 2 sao. Kết quả đã lưu vào Báo cáo.</p></div></div><div class="row" style="margin-top:14px"><button type="button" class="btn pri" data-act="sp-again">Luyện lượt mới</button><a class="btn ghost" href="#bao-cao">' + I.chart + 'Xem báo cáo</a></div></section>';
  }
  const it = P.items[P.i], key = it.k, best = D.sp[key];
  return top + '<div class="qhead wide"><b>' + (P.i + 1) + '/' + n + '</b>' + meter(P.i * 100 / n) + '<b>Đạt ' + P.ok + '</b></div>' +
    '<section class="panel spc"><div class="spt"><span class="chip">' + (it.l ? 'Bài ' + it.l.no + ' · ' + kindName(it.kind) : it.g ? 'Hội thoại ' + esc(it.g.no) + ' · ' + esc(it.g.d[it.who][0]) : kindName(it.kind)) + '</span>' +
    '<p class="en spen' + (it.en.length > 60 ? ' long' : '') + '" lang="en" data-pl="spm">' + esc(it.en) + '</p>' + (D.ipa ? '<p>' + ipaA(it.en, it.ipa) + '</p>' : '') + (D.vi ? '<p class="pvi">' + esc(it.vi) + '</p>' : '') +
    (best ? '<p class="muted best">Lần tốt nhất: ' + starRow(best.b) + '</p>' : '') +
    '<div class="row">' + (canSay() ? '<button type="button" class="btn" data-act="say" data-t="' + esc(it.en) + '" data-pl="spm">' + I.spk + 'Nghe mẫu</button><button type="button" class="btn ghost" data-act="say" data-t="' + esc(it.en) + '" data-pl="spm2" data-slow="1">Nghe chậm</button>' : '') + '</div>' +
    (dictOK() ? '<button type="button" class="micbig' + (REC && REC.key === key ? ' rec' : '') + '" data-act="mic" data-t="' + esc(it.en) + '" data-k="' + esc(key) + '"><i>' + I.mic + '</i>' + (REC && REC.key === key ? 'Đang nghe… bấm để dừng' : 'Bấm rồi nói') + '</button>'
      : micHint() + '<div class="row"><button type="button" class="btn pri" data-act="sp-self" data-v="3" data-k="' + esc(key) + '">' + I.check + 'Tôi nói được rồi</button><button type="button" class="btn" data-act="sp-self" data-v="1" data-k="' + esc(key) + '">Chưa ổn, nói lại</button></div>') +
    resBox(key) +
    '<div class="fnav"><button type="button" class="btn ghost" data-act="sp-go" data-d="-1"' + (P.i ? '' : ' disabled') + '>' + I.prev + 'Trước</button><button type="button" class="btn pri" data-act="sp-go" data-d="1">' + (P.i + 1 < n ? 'Tiếp' : 'Xong') + I.next + '</button></div></div></section>';
}
function onSpoken(key, st){
  if(S.view === 'luyen-noi' && S.SP && st >= 2){ const it = S.SP.items[S.SP.i]; if(it && it.k === key && !S.SP.okSet[key]){ S.SP.okSet[key] = 1; S.SP.ok++; render(); } }
  if(S.view === 'bai' && (key.startsWith('t:') || key.startsWith('sh:')) && markStep(key.slice(key.indexOf(':') + 1), 's', false)) render();
  if((S.view === 'bai' || S.view === 'ht') && S.role && st >= 2){ const R = S.role, i = R.i; if('l:' + R.g + ':' + i !== key) return; setTimeout(() => { if(S.role === R && R.i === i && !REC){ R.i++; roleStep(); } }, 1400); }
}

/* ---------- Trang: Kế hoạch học và nhắc học ---------- */
function vPlan(){
  const p = D.plan || PLAN_DEF(), has = !!D.plan, ps = has ? planState(D) : null;
  const prev = schedule(p), end = prev.length ? prev[prev.length - 1].date : p.start, weeks = prev.length ? Math.ceil(((new Date(end) - new Date(weekStart(p.start))) / 864e5 + 1) / 7) : 0;
  const form = '<form class="panel pform" data-form="plan" novalidate><h2>' + (has ? 'Sửa kế hoạch' : 'Lập kế hoạch học') + '</h2><div class="pf">' +
    '<label class="fld" for="pl-start">Ngày bắt đầu<input id="pl-start" name="start" type="date" value="' + esc(p.start) + '"></label>' +
    '<label class="fld" for="pl-per">Số bài mỗi ngày học<select id="pl-per" name="per">' + [1, 2].map(x => '<option value="' + x + '"' + (+p.per === x ? ' selected' : '') + '>' + x + ' bài</option>').join('') + '</select></label>' +
    '<label class="fld" for="pl-min">Thời gian mỗi buổi<select id="pl-min" name="min">' + [15, 20, 30, 45, 60].map(x => '<option value="' + x + '"' + (+p.min === x ? ' selected' : '') + '>' + x + ' phút</option>').join('') + '</select></label>' +
    '<label class="fld" for="pl-time">Giờ nhắc học<input id="pl-time" name="time" type="time" value="' + esc(p.time) + '"></label>' +
    '<fieldset class="days"><legend>Ngày học trong tuần</legend>' + [1, 2, 3, 4, 5, 6, 0].map(x => '<label><input type="checkbox" name="d" value="' + x + '"' + (p.days.includes(x) ? ' checked' : '') + '><span>' + WDS[x] + '</span></label>').join('') + '</fieldset>' +
    '<label class="fld" for="pl-rv">Ngày ôn tập tuần<select id="pl-rv" name="review"><option value="-1">Không có</option>' + [1, 2, 3, 4, 5, 6, 0].map(x => '<option value="' + x + '"' + (+p.review === x ? ' selected' : '') + '>' + WD[x] + '</option>').join('') + '</select></label></div>' +
    '<p class="muted" id="pl-prev">' + (prev.length ? 'Với lịch này: <b>' + (p.list || []).length + ' bài</b> xong vào <b>' + WD[dow(end)] + ' ' + vnFull(end) + '</b>, khoảng <b>' + weeks + ' tuần</b>.' : 'Chọn ít nhất một ngày học.') + '</p>' +
    '<p class="err" role="alert"></p><div class="row"><button type="submit" class="btn pri">' + I.check + (has ? 'Lưu kế hoạch' : 'Tạo kế hoạch') + '</button>' + (has ? '<button type="button" class="btn ghost dz" data-act="plan-del">Xoá kế hoạch</button>' : '') + '</div>' +
    (has ? '<p class="muted sm2">Lưu lại sẽ xếp lịch mới từ ngày bắt đầu cho các bài chưa học.</p>' : '') + '</form>';
  const rt = routine(p.min);
  const daily = '<section class="panel"><h2>Gợi ý một buổi ' + p.min + ' phút</h2><ol class="rt">' + rt.map(r => '<li><b>' + r[0] + ' · ' + r[1] + ' phút</b><span>' + esc(r[2]) + '</span></li>').join('') + '</ol>' +
    '<h3 style="margin-top:14px">Buổi ôn tập cuối tuần</h3><ol class="rt">' + REVIEW_STEPS.map(x => '<li><span>' + esc(x) + '</span></li>').join('') + '</ol></section>';
  let remind = '';
  if(has){
    const url = calURL(), gl = calGoogle(D, url);
    const nperm = NOTI_OK() ? Notification.permission : 'na';
    remind = '<section class="panel" id="remind"><h2>' + I.bell + 'Nhắc học</h2>' +
      '<p class="muted">Cách chắc chắn nhất là thêm lịch học vào Lịch của điện thoại: mỗi buổi là một sự kiện ghi rõ bài học, báo trước 5 phút.</p>' +
      '<div class="row"><button type="button" class="btn pri" data-act="cal-ics">' + I.cal + 'Tải file lịch (.ics)</button><a class="btn" href="' + esc(gl) + '" target="_blank" rel="noopener">Thêm vào Google Calendar</a></div>' +
      '<p class="muted sm2">File lịch mở được bằng Lịch trên iPhone, Mac, Outlook, Google Calendar (nhập file). ' + (IN_CLAUDE ? 'Trong Claude, file được nén .zip: mở file zip rồi mở file .ics bên trong. ' : '') + 'Đổi kế hoạch thì tải lại file và xoá lịch "Business English" cũ để không bị trùng. Nút Google Calendar thêm một nhắc lặp lại vào các ngày học.</p>' +
      (NOTI_OK() ? '<div class="nt"><div><b>Thông báo trên máy này</b><p class="muted sm2">Hiện thông báo lúc ' + esc(p.time) + ' nếu hôm nay chưa học. Chỉ chạy khi trang này hoặc ứng dụng đã cài đang mở.</p></div>' +
        (nperm === 'denied' ? '<span class="muted sm2">Trình duyệt đang chặn thông báo của trang. Bật lại trong cài đặt trang.</span>' : '<button type="button" class="tg" data-act="noti" aria-pressed="' + !!(D.notify && nperm === 'granted') + '">' + (D.notify && nperm === 'granted' ? 'Đang bật' : 'Bật thông báo') + '</button>') + '</div>' : '') + '</section>';
  }
  let sch = '';
  if(has){
    const byW = {};
    ps.sch.forEach(e => { const w = weekStart(e.date); (byW[w] = byW[w] || []).push(e); });
    const cw = weekStart(today());
    sch = '<section class="panel"><div class="ph"><h2>Lịch học theo tuần</h2><span class="muted">' + doneCount(D) + '/' + LESSONS.length + ' bài đã xong' + (ps.late ? ' · chậm ' + ps.late + ' bài' : '') + '</span></div>' +
      (ps.late ? '<p class="warn"><span>Có ' + ps.late + ' bài đã qua ngày mà chưa học.</span><button type="button" class="btn sm" data-act="plan-shift">Dời lịch từ hôm nay</button></p>' : '') +
      Object.keys(byW).sort().map((w, wi) => {
        const es = byW[w], dn = es.filter(e => entryDone(D, e)).length;
        return '<details class="wkd"' + (w === cw || (wi === 0 && w > cw) ? ' open' : '') + '><summary><b>Tuần ' + (wi + 1) + '</b> · ' + vnDate(w) + '–' + vnDate(addDays(w, 6)) + '<span class="muted"> · ' + dn + '/' + es.length + ' buổi</span>' + (w === cw ? ' <span class="today">Tuần này</span>' : '') + '</summary><table class="htab"><tbody>' +
          es.map(e => { const ok = entryDone(D, e), st = ok ? '<span class="okt">' + I.check + 'Xong</span>' : e.date < today() ? '<span class="bad">Chưa học</span>' : e.date === today() ? '<span class="today">Hôm nay</span>' : '';
            return '<tr><td class="nw">' + WDS[dow(e.date)] + ' ' + vnDate(e.date) + '</td><td>' + (e.kind === 'review' ? '<b>Ôn tập tuần</b> (' + e.ids.map(id => LMAP[id].no).join(', ') + ')' : e.ids.map(id => lesLink(LMAP[id], 'Bài ' + LMAP[id].no + ' · <span lang="en">' + esc(LMAP[id].en) + '</span>')).join('<br>')) + '</td><td class="n">' + st + '</td></tr>'; }).join('') +
          '</tbody></table></details>';
      }).join('') + '</section>';
  }
  return head('Kế hoạch học', has ? 'Lịch học từ ' + vnFull(D.plan.start) + ' đến ' + vnFull(ps.end) + '. Nhắc lúc ' + esc(D.plan.time) + '.' : 'Chọn ngày học, số bài mỗi ngày và giờ nhắc. Web xếp ' + LESSONS.length + ' bài vào lịch và nhắc bạn mỗi ngày.', false) +
    '<div class="pgrid">' + form + daily + '</div>' + (remind ? '<div style="margin-top:20px">' + remind + '</div>' : '') + (sch ? '<div style="margin-top:20px">' + sch + '</div>' : '');
}

/* ---------- Trang: Báo cáo ---------- */
function repPicker(){
  if(!can('report.all')) return '';
  if(!S.adm){ loadAdmin(); return ''; }
  const cur = S.rep ? S.rep.u : S.acc.u;
  return '<div class="pbar"><label class="fld" for="rep-u">Xem báo cáo của<select id="rep-u">' +
    S.adm.users.slice().sort((a, b) => a.name.localeCompare(b.name)).map(a => '<option value="' + esc(a.u) + '"' + (a.u === cur ? ' selected' : '') + '>' + esc(a.name) + ' (' + esc(a.u) + ')' + (a.u === S.acc.u ? ' · bạn' : '') + '</option>').join('') + '</select></label></div>';
}
function vReport(){
  const own = !(can('report.all') && S.rep && S.repD), who = own ? S.acc : S.rep, d = own ? D : S.repD;
  const dc = doneCount(d), sk = streak(d), ps = planState(d);
  let heard = 0, right = 0; Object.keys(d.lw).forEach(k => { heard += d.lw[k].n; right += d.lw[k].c; });
  const sps = Object.values(d.sp), spOk = sps.filter(s => s.b >= 2).length;
  let days28 = 0, sec7 = 0; for(let i = 0; i < 28; i++){ const L = d.log[addDays(today(), -i)]; if(L && L.a) days28++; if(i < 7 && L) sec7 += L.sec || 0; }
  const ws = addDays(weekStart(today()), -77);
  let cells = '';
  for(let i = 0; i < 84; i++){ const day = addDays(ws, i), L = d.log[day], m = L ? mins(L.sec) : 0, a = L ? L.a : 0;
    const lv = !a ? '' : m < 10 ? 'h1' : m < 20 ? 'h2' : m < 40 ? 'h3' : 'h4';
    cells += '<i class="' + lv + (day > today() ? ' fut' : '') + (day === today() ? ' now' : '') + '" title="' + vnDate(day) + ': ' + (a ? m + ' phút, ' + a + ' hoạt động' : 'không học') + '"></i>'; }
  const allRv = reviewItems(d), rv = allRv.slice(0, 8);
  const known = VOCAB.filter(v => d.known[v.k]).length, rpT = TOPICS.filter(c => d.dl[c.id] && d.dl[c.id].r).length, rpAll = DLGS.filter(g => d.dl[g.id] && d.dl[g.id].r).length;
  return repPicker() + head(esc(who.name) + ': ' + dc + '/' + LESSONS.length + ' bài', (who.job && JOB[who.job] ? JOB[who.job].vi + ' · ' : '') + 'Bài xong là bài đã làm đủ 4 phần: cụm từ, từ vựng, hội thoại, luyện nói.', false) +
    '<div class="kpis">' + kpi(dc + '/' + LESSONS.length, 'bài đã học', known + ' từ đã thuộc') + kpi(sk, 'ngày học liền', days28 + ' ngày học trong 4 tuần') + kpi(mins(sec7), 'phút trong 7 ngày', d.plan ? 'mục tiêu ' + d.plan.min * d.plan.days.length + ' phút/tuần' : '') +
    kpi(heard ? Math.round(right * 100 / heard) + '%' : '–', 'nghe đúng', heard ? right + '/' + heard + ' câu' : 'chưa luyện nghe') +
    kpi(sps.length ? spOk + '/' + sps.length : '–', 'câu nói đạt 2 sao', sps.length ? 'tính theo lần tốt nhất' : 'chưa luyện nói') +
    kpi(rpAll + '/' + DLGS.length, 'hội thoại đã đóng vai', 'chủ đề ' + rpT + '/' + TOPICS.length) +
    kpi(ps ? (ps.late ? 'Chậm ' + ps.late : 'Đúng hạn') : '–', 'so với kế hoạch', ps ? 'xong dự kiến ' + vnDate(ps.end) : 'chưa có kế hoạch') + '</div>' +
    '<div class="rgrid"><section class="panel"><h2>12 tuần gần đây</h2><p class="muted" style="margin:2px 0 12px">Mỗi ô là một ngày, màu càng đậm học càng lâu.</p><div class="heatwrap"><div class="heatdays"><span>T2</span><span></span><span>T4</span><span></span><span>T6</span><span></span><span>CN</span></div><div class="heat" role="img" aria-label="Thời gian học mỗi ngày trong 12 tuần">' + cells + '</div></div>' +
    '<div class="hkey"><span>Ít</span><i></i><i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i><span>Nhiều</span></div></section>' +
    '<section class="panel"><div class="ph"><h2>Cần ôn</h2><span class="muted">' + allRv.length + ' mục</span></div>' +
    (rv.length ? '<ul class="rvl">' + rv.map((x, k) => '<li data-pl="rv' + k + '">' + spk(x.it.en, 'rv' + k, 'Nghe', 0, 1) + '<span class="tt"><b lang="en">' + esc(x.it.en) + '</b><small>' + esc(x.it.vi) + (x.l ? ' · nghe đúng ' + x.l.c + '/' + x.l.n : '') + (x.s ? ' · nói tốt nhất ' + x.s.b + ' sao' : '') + '</small></span></li>').join('') + '</ul>' +
      (own ? '<div class="row"><button type="button" class="btn pri" data-act="go-listen" data-m="s" data-t="review">' + I.ear + 'Luyện nghe các mục này</button><button type="button" class="btn" data-act="go-speak" data-m="s" data-t="review">' + I.mic + 'Luyện nói</button></div>' : '')
      : '<p class="empty">Chưa có mục nào cần ôn.</p>') + '</section></div>' +
    '<section class="panel" style="margin-top:20px"><h2>Tiến độ theo Unit</h2><div class="trows">' + UNITS.map(u => { const n = u.L.filter(l => lesDone(d, l.id)).length, st = u.L.reduce((s, l) => s + STEPS.filter(x => stepDone(d, l.id, x[0])).length, 0);
      return '<div class="tr"><span class="tn">' + esc(u.e) + ' Unit ' + u.n + ' · ' + esc(u.en) + '</span>' + meter(st * 100 / 40) + '<span class="tv">' + n + '/10 bài</span></div>'; }).join('') + '</div></section>' +
    '<section class="panel" style="margin-top:20px"><h2>Lịch sử luyện tập</h2>' + (d.hist.length ? '<div class="scroll"><table class="htab"><thead><tr><th>Thời gian</th><th>Bài luyện</th><th>Nội dung</th><th class="n">Kết quả</th></tr></thead><tbody>' +
      d.hist.slice(0, 20).map(h => '<tr><td class="nw">' + fmtT(h.t) + '</td><td>' + (h.k === 'nghe' ? 'Luyện nghe' : 'Luyện nói') + ' · ' + ({w:'từ vựng', s:'câu', c:'chép chính tả', t:'câu mẫu'}[h.m] || '') + '</td><td>' + esc(srcLabel(h.s)) + '</td><td class="n">' + (+h.sc || 0) + '/' + (+h.n || 0) + '</td></tr>').join('') + '</tbody></table></div>'
      : '<p class="empty">Chưa có lượt luyện nào. Làm một lượt <a href="#luyen-nghe">Luyện nghe</a> hoặc <a href="#luyen-noi">Luyện nói</a> để có dữ liệu.</p>') + '</section>';
}
