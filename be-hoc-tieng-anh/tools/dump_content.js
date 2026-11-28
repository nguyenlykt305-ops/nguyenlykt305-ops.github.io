// Xuất nội dung học (chủ đề, từ, hội thoại, chữ cái, từ điển phiên âm) ra JSON cho tools/build_db.py.
//   node tools/dump_content.js <out.json>
// Phiên âm từng từ và từng câu tính đúng như trên web: dùng lại hàm toks/ipaWord/ipaOf lấy thẳng từ src/app.js.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = f => fs.readFileSync(path.join(ROOT, 'src', f), 'utf8');
const ctx = {};
new Function('ctx', rd('data.js').replace(/^const (\w+)/gm, 'ctx.$1') + '\n' + rd('ipa.js').replace(/^const (\w+)/gm, 'ctx.$1'))(ctx);
const { TOPICS, DIALOGS, LETTER_IPA, IPA } = ctx;

// Lấy nguyên văn các hàm phiên âm trong app.js để không lệch với web
const app = rd('app.js');
function grab(re){
  const m = app.match(re); if(!m) throw new Error('Không tìm thấy trong app.js: ' + re);
  let i = m.index + m[0].length - 1, depth = 0;
  if(app[i] !== '{'){ const e = app.indexOf('\n', m.index); return app.slice(m.index, e); }
  for(; i < app.length; i++){ if(app[i] === '{') depth++; else if(app[i] === '}' && --depth === 0) break; }
  return app.slice(m.index, i + 1);
}
const code = [grab(/const toks = [^\n]*/), grab(/function ipaWord\(w\)\{/), grab(/function ipaOf\(text\)\{/)].join('\n');
const { ipaOf } = new Function('IPA', code + '\nreturn {ipaOf};')(IPA);
const bare = s => s ? s.replace(/^\/|\/$/g, '') : null;

const kind = p => !p ? 'letter' : p[0] === '#' ? 'color' : /^\d+$/.test(p) ? 'number' : 'emoji';
const out = {
  generated: new Date().toISOString(),
  topics: TOPICS.map((t, i) => ({ topic_id: t.id, name_en: t.en, name_vi: t.vi, emoji: t.e, image_query: t.q || null, sort_order: i + 1, is_hidden: t.hide ? 1 : 0 })),
  words: [], dialogs: [], speakers: [], lines: [],
  letters: Object.keys(LETTER_IPA).map((l, i) => ({ letter: l.toUpperCase(), name_ipa: LETTER_IPA[l], sort_order: i + 1 })),
  ipa: Object.entries(IPA).map(([token, ipa]) => ({ token, ipa })).sort((a, b) => a.token < b.token ? -1 : 1)
};
TOPICS.forEach(t => t.w.forEach((w, i) => {
  const [en, vi, pic, ex, exv] = w;
  out.words.push({ word_id: t.id + '-' + i, topic_id: t.id, sort_order: i + 1, word_en: en, meaning_vi: vi,
    picture: pic || null, picture_kind: kind(pic), first_letter: en[0].toUpperCase(),
    ipa: bare(ipaOf(en)), example_en: ex || null, example_vi: exv || null, example_ipa: ex ? bare(ipaOf(ex)) : null });
}));
DIALOGS.forEach((d, i) => {
  out.dialogs.push({ dialog_id: d.id, title_en: d.en, title_vi: d.vi, sort_order: i + 1, line_count: d.l.length });
  for(const role of Object.keys(d.p)){ const [n, nv, e] = d.p[role]; out.speakers.push({ dialog_id: d.id, role, name_en: n, name_vi: nv, emoji: e }); }
  d.l.forEach((l, j) => out.lines.push({ dialog_id: d.id, line_no: j + 1, role: l[0], text_en: l[1], text_vi: l[2], ipa: bare(ipaOf(l[1])) }));
});
const miss = out.words.filter(w => !w.ipa || (w.example_en && !w.example_ipa)).length + out.lines.filter(l => !l.ipa).length;
const file = process.argv[2] || path.join(ROOT, 'dist', 'content.json');
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, JSON.stringify(out));
console.log('  nội dung: ' + out.topics.length + ' chủ đề, ' + out.words.length + ' từ, ' + out.dialogs.length + ' hội thoại, ' + out.lines.length + ' câu thoại, ' + out.ipa.length + ' mục phiên âm' + (miss ? ', THIẾU phiên âm ' + miss : ''));
