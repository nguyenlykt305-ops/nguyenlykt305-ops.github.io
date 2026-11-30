// Xuất nội dung học, phân quyền mặc định ra JSON cho tools/build_db.py. Phiên âm tính đúng như trên web (src/phat_am.js).
//   node tools/dump_content.js <out.json>
const fs = require('fs'), path = require('path'), N = require('./noi_dung'), grab = require('./grab');
const C = N(), bare = s => s ? s.replace(/^\/|\/$/g, '') : null;
const ev = s => new Function('return ' + s.replace(/^const \w+ = /, ''))();
const PERMS = ev(grab('core.js', 'const PERMS = ')), DEF_RP = ev(grab('core.js', 'const DEF_RP = ')), ROLE = ev(grab('core.js', 'const ROLE = ')), JOB = ev(grab('core.js', 'const JOB = '));
const out = {generated:new Date().toISOString(), jobs:Object.keys(JOB).map(k => ({job_code:k, name_vi:JOB[k].vi, name_en:JOB[k].en, short_name:JOB[k].s})),
  roles:Object.keys(ROLE).map(k => ({code:k, name:ROLE[k]})), perms:PERMS.map((p, i) => ({code:p[0], name:p[1], description:p[2], kind:p[3] || 'grant', sort_order:i + 1})), def_rp:DEF_RP,
  units:[], lessons:[], phrases:[], vocab:[], dialogs:[], dialog_lessons:[], speakers:[], lines:[], sounds:[], examples:[], ipa:[]};
let order = 0, dorder = 0;
const dialog = (g, kind, u, les) => {
  out.dialogs.push({dialog_id:g.id, dialog_kind:kind, unit_id:u.id, lesson_id:les, sort_order:++dorder, title_en:g.en, title_vi:g.vi, job_code:g.r, scenario_vi:g.sc});
  ['A', 'B'].forEach(r => out.speakers.push({dialog_id:g.id, speaker_role:r, speaker_name:g.d[r][0], job_title_en:g.d[r][1], job_title_vi:g.d[r][2]}));
  g.d.l.forEach((x, i) => out.lines.push({dialog_id:g.id, line_no:i + 1, speaker_role:x[0], item_key:'l:' + g.id + ':' + i, text_en:x[1], text_vi:x[2], ipa:bare(C.ipaOf(x[1]))}));
};
C.UNITS.forEach((u, ui) => {
  out.units.push({unit_id:u.id, unit_no:ui + 1, title_en:u.en, title_vi:u.vi, emoji:u.e});
  u.L.forEach((l, li) => {
    order++;
    out.lessons.push({lesson_id:l.id, unit_id:u.id, lesson_no:li + 1, lesson_code:(ui + 1) + '.' + (li + 1), sort_order:order, title_en:l.en, title_vi:l.vi, job_code:l.r,
      scenario_vi:l.sc, goal_vi:l.goal, tip_vi:l.tip, speaking_task_vi:l.s.q, sample_answer_en:l.s.a, sample_answer_vi:l.s.v, sample_answer_ipa:bare(C.ipaOf(l.s.a))});
    l.p.forEach((p, i) => out.phrases.push({lesson_id:l.id, phrase_no:i + 1, item_key:'p:' + l.id + ':' + i, text_en:p[0], text_vi:p[1], ipa:bare(C.ipaOf(p[0]))}));
    l.w.forEach((w, i) => out.vocab.push({vocab_id:'v:' + l.id + ':' + i, lesson_id:l.id, sort_order:i + 1, term_en:w[0], meaning_vi:w[1], job_code:w[2], ipa:bare(C.ipaOf(w[0])),
      example_en:w[3], example_vi:w[4], example_ipa:bare(C.ipaOf(w[3]))}));
    dialog(l, 'lesson', u, l.id);
  });
  (C.TOPIC_DIALOGS[u.id] || []).forEach(c => { dialog(c, 'topic', u, null); c.ls.forEach(id => out.dialog_lessons.push({dialog_id:c.id, lesson_id:id})); });
});
C.SOUNDS.forEach((s, i) => { out.sounds.push({sound_id:i + 1, sound_group:s.g, symbol:s.s, tip_vi:s.vi}); s.w.forEach((w, j) => out.examples.push({sound_id:i + 1, example_no:j + 1, word_en:w, ipa:bare(C.ipaOf(w))})); });
Object.entries(C.IPA).forEach(([token, ipa]) => out.ipa.push({token, word_form:'base', ipa}));
Object.entries(C.IPA_V).forEach(([token, ipa]) => out.ipa.push({token, word_form:'verb', ipa}));
Object.entries(C.IPA_ACR).forEach(([token, ipa]) => out.ipa.push({token:token.toLowerCase(), word_form:'acronym', ipa}));
const miss = out.phrases.concat(out.lines).filter(x => !x.ipa).length + out.vocab.filter(v => !v.ipa || !v.example_ipa).length + out.lessons.filter(l => !l.sample_answer_ipa).length;
const file = process.argv[2] || path.join(N.ROOT, 'dist', 'content.json');
fs.mkdirSync(path.dirname(file), {recursive:true});
fs.writeFileSync(file, JSON.stringify(out));
console.log('  nội dung: ' + out.units.length + ' unit, ' + out.lessons.length + ' bài, ' + out.phrases.length + ' cụm từ, ' + out.vocab.length + ' từ vựng, ' + out.dialogs.length + ' hội thoại, ' + out.lines.length + ' câu thoại, ' + out.ipa.length + ' mục phiên âm' + (miss ? ', THIẾU phiên âm ' + miss : ''));
