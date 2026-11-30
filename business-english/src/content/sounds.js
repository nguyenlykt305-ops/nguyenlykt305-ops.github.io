/* Phát âm: bảng âm Anh-Mỹ theo ký hiệu toPhonetics, mỗi âm có ví dụ là từ công việc (phiên âm lấy tự động từ ipa.js),
   mẹo cho người Việt; quy tắc đọc đuôi -s, -ed; tên chữ cái để đánh vần và đọc từ viết tắt (ERP, UAT, VAT…). */
const SOUNDS = [
 {g:'v', s:'i',  w:['meeting', 'fee', 'key'], vi:'"i" dài, căng môi như đang cười.'},
 {g:'v', s:'ɪ',  w:['invoice', 'issue', 'fix'], vi:'"i" ngắn, thả lỏng miệng, hơi ngả sang "ê".'},
 {g:'v', s:'ɛ',  w:['ledger', 'credit', 'entry'], vi:'Như "e" tiếng Việt.'},
 {g:'v', s:'æ',  w:['tax', 'bank', 'plan'], vi:'Giữa "a" và "e": mở miệng rộng, kéo khoé môi sang hai bên.'},
 {g:'v', s:'ɑ',  w:['project', 'cost', 'box'], vi:'"a" dài, há miệng, lưỡi hạ thấp.'},
 {g:'v', s:'ɔ',  w:['call', 'audit', 'all'], vi:'"o" tròn môi, hơi kéo dài.'},
 {g:'v', s:'ʊ',  w:['book', 'good', 'put'], vi:'"u" ngắn, môi hơi tròn, không kéo dài.'},
 {g:'v', s:'u',  w:['due', 'review', 'new'], vi:'"u" dài, môi tròn và chu ra.'},
 {g:'v', s:'ʌ',  w:['budget', 'summary', 'upload'], vi:'Gần "ă" tiếng Việt, ngắn và dứt khoát.'},
 {g:'v', s:'ə',  w:['agenda', 'about', 'data'], vi:'"ơ" rất nhẹ ở âm tiết không nhấn. Đây là âm hay gặp nhất.'},
 {g:'v', s:'ɜr', w:['work', 'first', 'purchase'], vi:'"ơ" kéo dài rồi cong lưỡi lên (âm có nhấn).'},
 {g:'v', s:'ər', w:['order', 'number', 'manager'], vi:'"ơ" nhẹ rồi cong lưỡi (âm không nhấn), không đọc thành "ơ" Việt.'},
 {g:'d', s:'eɪ', w:['rate', 'pay', 'date'], vi:'Như "ây": đi từ "ê" sang "i".'},
 {g:'d', s:'aɪ', w:['file', 'line', 'price'], vi:'Như "ai".'},
 {g:'d', s:'ɔɪ', w:['invoice', 'join', 'choice'], vi:'Như "oi".'},
 {g:'d', s:'aʊ', w:['account', 'amount', 'out'], vi:'Như "ao".'},
 {g:'d', s:'oʊ', w:['total', 'close', 'go'], vi:'Đi từ "ô" sang "u", như "âu" nhưng tròn môi hơn.'},
 {g:'c', s:'θ',  w:['thirty', 'thank', 'month'], vi:'Đặt đầu lưỡi giữa hai hàm răng rồi thổi hơi. Không đọc thành "t" hay "s".'},
 {g:'c', s:'ð',  w:['the', 'this', 'other'], vi:'Như /θ/ nhưng rung cổ họng. Không đọc thành "d" hay "z".'},
 {g:'c', s:'ʃ',  w:['shared', 'cash', 'session'], vi:'Như "s" nặng, chu môi, giống tiếng suỵt.'},
 {g:'c', s:'ʒ',  w:['usual', 'decision', 'version'], vi:'Như /ʃ/ nhưng rung, gần "gi" tiếng Việt.'},
 {g:'c', s:'ʧ',  w:['check', 'batch', 'purchase'], vi:'"ch" bật hơi mạnh, môi chu ra.'},
 {g:'c', s:'ʤ',  w:['journal', 'budget', 'change'], vi:'Như "gi" bật mạnh (dj).'},
 {g:'c', s:'ŋ',  w:['meeting', 'banking', 'long'], vi:'"ng" ở cuối từ, không bật thêm "g".'},
 {g:'c', s:'r',  w:['report', 'rate', 'error'], vi:'Cong đầu lưỡi lên nhưng không chạm, không rung lưỡi như "r" Việt.'},
 {g:'c', s:'l',  w:['ledger', 'approval', 'file'], vi:'Ở cuối từ, đầu lưỡi phải chạm lợi trên (approval, file), đừng bỏ.'},
 {g:'c', s:'v',  w:['value', 'revenue', 'deliver'], vi:'Răng trên chạm môi dưới, rung. Không đọc thành "b" hay "w".'},
 {g:'c', s:'z',  w:['business', 'zero', 'size'], vi:'Như "s" nhưng rung cổ họng.'},
 {g:'c', s:'j',  w:['user', 'value', 'yes'], vi:'Như "d" nhẹ trong "diu": user /ˈjuzər/.'},
 {g:'c', s:'w',  w:['workflow', 'quarter', 'twice'], vi:'Chu tròn môi rồi mở ra. Chữ "qu" thường đọc /kw/.'},
 {g:'c', s:'p t k', w:['stop', 'post', 'check'], vi:'Âm cuối /p/ /t/ /k/ chặn hơi rồi bật nhẹ; đầu từ thì bật hơi mạnh.'}
];
const SOUND_GROUPS = [['v', 'Nguyên âm đơn'], ['d', 'Nguyên âm đôi'], ['c', 'Phụ âm người Việt hay đọc sai']];
const ENDINGS = [
 {id:'s', t:'Đuôi -s, -es (số nhiều, ngôi thứ ba)', rows:[
  ['ɪz', 'sau âm /s z ʃ ʒ ʧ ʤ/ (chữ s, x, ce, ge, sh, ch)', ['invoices', 'taxes', 'changes', 'purchases']],
  ['s',  'sau âm vô thanh /p t k f θ/', ['costs', 'reports', 'checks', 'months']],
  ['z',  'sau các âm còn lại', ['users', 'files', 'orders', 'payables']]]},
 {id:'ed', t:'Đuôi -ed (quá khứ, bị động)', rows:[
  ['ɪd', 'sau âm /t/ /d/', ['posted', 'updated', 'needed', 'decided']],
  ['t',  'sau âm vô thanh /p k f s ʃ ʧ θ/', ['checked', 'fixed', 'matched', 'stopped']],
  ['d',  'sau các âm còn lại', ['approved', 'delivered', 'closed', 'planned']]]}
];
const STRESS = [
 ['Danh từ hai âm tiết thường nhấn âm đầu', ['budget', 'invoice', 'process', 'ledger']],
 ['Động từ hai âm tiết thường nhấn âm sau', ['approve', 'confirm', 'deliver', 'reject']],
 ['Từ đuôi -tion, -sion nhấn ngay trước đuôi', ['migration', 'presentation', 'reconciliation', 'decision']],
 ['Từ đuôi -ity, -ical nhấn ngay trước đuôi', ['quality', 'priority', 'critical', 'technical']]
];
const LETTER_IPA = {a:'eɪ', b:'bi', c:'si', d:'di', e:'i', f:'ɛf', g:'ʤi', h:'eɪʧ', i:'aɪ', j:'ʤeɪ', k:'keɪ', l:'ɛl', m:'ɛm', n:'ɛn', o:'oʊ', p:'pi', q:'kju', r:'ɑr', s:'ɛs', t:'ti', u:'ju', v:'vi', w:'dʌbəlju', x:'ɛks', y:'waɪ', z:'zi'};
