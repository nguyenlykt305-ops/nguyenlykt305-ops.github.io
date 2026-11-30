"""Dựng src/ipa.js: phiên âm toPhonetics cho mọi từ trong bài, lấy từ từ điển CMU, cộng phần sửa tay trong tools/ipa/them.json.

python3 tools/ipa/tao_ipa.py <cmudict.dict>
  (lấy từ điển: git clone https://github.com/cmusphinx/cmudict  ->  cmudict/cmudict.dict)

them.json:  "ipa"  từ -> phiên âm (ưu tiên hơn CMU: tên riêng, từ đọc khác theo nghĩa trong bài)
            "v"    cách đọc khi là động từ (đứng sau to, will, can, we…), vd update
            "acr"  từ viết tắt đọc thành một từ thay vì đánh vần
Thoát với mã 1 nếu còn từ không có phiên âm.
"""
import json, pathlib, subprocess, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from arpa import load, convert

ROOT = pathlib.Path(__file__).resolve().parents[2]
if len(sys.argv) < 2: sys.exit(__doc__)
CMU = load(sys.argv[1])
THEM = json.loads((ROOT / 'tools' / 'ipa' / 'them.json').read_text(encoding='utf8'))
words = subprocess.run(['node', str(ROOT / 'tools' / 'ipa' / 'tu.js')], capture_output=True, text=True, check=True).stdout.split()

VOICELESS = set('ptkfθ')
SIB = ('s', 'z', 'ʃ', 'ʒ', 'ʧ', 'ʤ')
def plural(ipa):
    end = ipa.rstrip('ˈˌ')[-1]
    if ipa.endswith(SIB): return ipa + 'ɪz'
    return ipa + ('s' if end in VOICELESS else 'z')

def lookup(w):
    if w in THEM['ipa']: return THEM['ipa'][w]
    if w in CMU: return convert(CMU[w])
    if w.endswith("'s"):                       # sở hữu cách: director's, month's
        b = lookup(w[:-2])
        return plural(b) if b else None
    return None

out, miss = {}, []
for w in words:
    p = lookup(w)
    if p: out[w] = p
    else: miss.append(w)
for k in THEM['v']: out.setdefault(k, lookup(k) or '')
head = ('/* Phiên âm Anh-Mỹ theo ký hiệu toPhonetics (từ điển CMU): ʤ ʧ ɛ ɑ ər ɜr, dấu nhấn ˈ ˌ, không dùng ː. Giống PMP Tự học.\n'
        '   Sinh bằng: python3 tools/ipa/tao_ipa.py cmudict/cmudict.dict  (sửa tay trong tools/ipa/them.json, đừng sửa file này). */\n')
js = (head + 'const IPA = ' + json.dumps(dict(sorted(out.items())), ensure_ascii=False, separators=(',', ':')) + ';\n'
      + 'const IPA_V = ' + json.dumps(THEM['v'], ensure_ascii=False, separators=(',', ':')) + ';\n'
      + 'const IPA_ACR = ' + json.dumps(THEM['acr'], ensure_ascii=False, separators=(',', ':')) + ';\n')
(ROOT / 'src' / 'ipa.js').write_text(js, encoding='utf8')
print(f'  ipa.js: {len(out)} từ' + (f', THIẾU {len(miss)}: ' + ' '.join(miss) if miss else ''))
sys.exit(1 if miss else 0)
