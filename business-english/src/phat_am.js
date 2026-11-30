/* ---------- Phiên âm Anh-Mỹ theo ký hiệu toPhonetics (từ điển CMU), giống PMP Tự học và Bé học tiếng Anh ----------
   IPA: từ viết thường -> phiên âm; IPA_V: cách đọc khi là động từ (update); IPA_ACR: từ viết tắt đọc như một từ.
   Từ viết tắt viết hoa (ERP, UAT, VAT, KPIs) đọc từng chữ cái; chữ hoa đứng một mình (đánh vần S, M, I…) đọc tên chữ cái. */
const VPREV = new Set(['to', 'will', 'would', 'can', 'could', 'should', 'must', 'may', 'might', 'please', 'i', 'we', 'you', 'they', "let's", 'not', 'also', 'still', 'always', 'never', 'often', 'usually', 'just', 'and']);
const toks = s => String(s).replace(/’/g, "'").match(/[A-Za-z]+(?:['-][A-Za-z]+)*|[^A-Za-z]+/g) || [];
function spellIPA(w){
  const L = w.toLowerCase().split('');
  return L.map((c, i) => (L.length > 1 ? (i < L.length - 1 ? 'ˌ' : 'ˈ') : '') + LETTER_IPA[c]).join('');
}
function ipaWord(w, prev, next){
  if(/^[A-Z]{2,}$/.test(w)) return IPA_ACR[w] || spellIPA(w);
  if(/^[A-Z]{2,}s$/.test(w)){ const b = w.slice(0, -1); return (IPA_ACR[b] || spellIPA(b)) + (/F$/.test(b) ? 's' : /[SXH]$/.test(b) ? 'ɪz' : 'z'); }
  if(/^[B-HJ-Z]$/.test(w)) return LETTER_IPA[w.toLowerCase()];
  const k = w.toLowerCase();
  if(k === 'close' && next === 'to') return 'kloʊs';
  if(IPA_V[k] && (VPREV.has(prev) || /'ll$|n't$/.test(prev || ''))) return IPA_V[k];
  if(IPA[k]) return IPA[k];
  if(k.includes('-')){ const p = k.split('-').map(x => IPA[x]); if(p.every(Boolean)) return p.join('-'); }
  return null;
}
/* Cả câu: trả về null nếu còn từ chưa có phiên âm (web hiện nút mở toPhonetics) */
function ipaOf(text){
  const ts = toks(text), wi = [];
  ts.forEach((t, i) => { if(/^[A-Za-z]/.test(t)) wi.push(i); });
  if(!wi.length) return null;
  const out = ts.slice();
  for(let j = 0; j < wi.length; j++){
    const prev = j ? ts[wi[j - 1]].toLowerCase() : '', next = j < wi.length - 1 ? ts[wi[j + 1]].toLowerCase() : '';
    const p = ipaWord(ts[wi[j]], prev, next);
    if(!p) return null;
    out[wi[j]] = p;
  }
  const s = out.join('').replace(/\s+/g, ' ').trim();
  return /[.!?,:;]/.test(text) || wi.length > 3 ? s : '/' + s + '/';
}
