// Lấy nguyên văn một khai báo trong src/*.js (để công cụ dựng database dùng đúng mã của web, không chép lại).
const fs = require('fs'), path = require('path');
function grab(file, start){
  const s = fs.readFileSync(path.join(__dirname, '..', 'src', file), 'utf8'), i = s.indexOf(start);
  if(i < 0) throw new Error('Không tìm thấy "' + start + '" trong ' + file);
  const k = i + start.length, open = s.slice(k).search(/[{[(]/) + k;
  let depth = 0, q = null;
  for(let j = open; j < s.length; j++){
    const ch = s[j];
    if(q){ if(ch === '\\'){ j++; continue; } if(ch === q) q = null; continue; }
    if(ch === "'" || ch === '"' || ch === '`'){ q = ch; continue; }
    if(ch === '{' || ch === '[' || ch === '(') depth++;
    else if(ch === '}' || ch === ']' || ch === ')'){ if(--depth === 0) return s.slice(i, j + 1); }
  }
  throw new Error('Khai báo không đóng: ' + start);
}
module.exports = grab;
