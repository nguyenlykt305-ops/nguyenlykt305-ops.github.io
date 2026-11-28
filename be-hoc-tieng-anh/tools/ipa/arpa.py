"""CMU (ARPAbet) -> IPA theo ký hiệu toPhonetics: ʤ ʧ ɛ ɑ ər ɜr, dấu nhấn ˈ ˌ đặt trước âm tiết, không dùng ː."""
import re, json, sys

V = {'AA':'ɑ','AE':'æ','AH':'ʌ','AO':'ɔ','AW':'aʊ','AY':'aɪ','EH':'ɛ','ER':'ɜr','EY':'eɪ','IH':'ɪ','IY':'i','OW':'oʊ','OY':'ɔɪ','UH':'ʊ','UW':'u'}
C = {'B':'b','CH':'ʧ','D':'d','DH':'ð','F':'f','G':'ɡ','HH':'h','JH':'ʤ','K':'k','L':'l','M':'m','N':'n','NG':'ŋ','P':'p','R':'r','S':'s','SH':'ʃ','T':'t','TH':'θ','V':'v','W':'w','Y':'j','Z':'z','ZH':'ʒ'}
ON2 = {('P','L'),('P','R'),('B','L'),('B','R'),('T','R'),('D','R'),('K','L'),('K','R'),('G','L'),('G','R'),('F','L'),('F','R'),('TH','R'),('SH','R'),
       ('S','P'),('S','T'),('S','K'),('S','M'),('S','N'),('S','W'),('S','L'),('S','F'),('K','W'),('G','W'),('T','W'),('D','W'),('TH','W'),
       ('P','Y'),('B','Y'),('K','Y'),('G','Y'),('M','Y'),('F','Y'),('V','Y'),('HH','Y'),('N','Y'),('L','Y'),('S','Y'),('T','Y'),('D','Y'),('V','R'),('HH','W')}
ON3 = {('S','P','L'),('S','P','R'),('S','T','R'),('S','K','R'),('S','K','W'),('S','P','Y'),('S','K','Y'),('S','T','Y')}

def onset_len(cons):
    """Độ dài cụm phụ âm đầu hợp lệ dài nhất ở cuối dãy phụ âm."""
    n = len(cons)
    for k in (3, 2, 1):
        if n >= k:
            t = tuple(cons[-k:])
            if k == 3 and t in ON3: return 3
            if k == 2 and t in ON2: return 2
            if k == 1 and cons[-1] != 'NG': return 1
    return 0

def convert(phones):
    ph = phones.split()
    vidx = [i for i, p in enumerate(ph) if p[-1].isdigit()]
    if not vidx: return None
    multi = len(vidx) > 1
    prim = [i for i in vidx if ph[i][-1] == '1']
    for i in prim[:-1]: ph[i] = ph[i][:-1] + '2'      # nhiều trọng âm chính (tv) -> trước là phụ
    marks = {}
    for vi_n, i in enumerate(vidx):
        st = ph[i][-1]
        if st not in '12' or not multi: continue
        prev = vidx[vi_n - 1] if vi_n else -1
        cons = [p for p in ph[prev + 1:i]]
        k = onset_len(cons) if vi_n else len(cons)
        marks[i - k] = 'ˈ' if st == '1' else 'ˌ'
    out = []
    for i, p in enumerate(ph):
        if i in marks: out.append(marks[i])
        if p[-1].isdigit():
            b, s = p[:-1], p[-1]
            if b == 'AH': out.append('ə' if s == '0' else 'ʌ')
            elif b == 'ER': out.append('ər' if s == '0' else 'ɜr')
            elif b == 'IY' and i + 1 < len(ph) and ph[i + 1] == 'R': out.append('ɪ')   # ear, here -> ɪr
            else: out.append(V[b])
        else:
            out.append(C[p])
    r = ''.join(out)
    return r

def load(path):
    D = {}
    for line in open(path, encoding='utf8'):
        line = line.split('#')[0].strip()
        if not line: continue
        w, p = line.split(' ', 1)
        if '(' in w: continue          # chỉ lấy cách đọc đầu tiên
        D[w.lower()] = p
    return D

if __name__ == '__main__':
    D = load(sys.argv[1])
    for w in sys.argv[2:]:
        print(w, D.get(w), convert(D[w]) if w in D else None)
