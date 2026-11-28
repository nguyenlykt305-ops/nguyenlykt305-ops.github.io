"""Nghe và nói: đọc mẫu không bị câm sau khi dùng micro, chấm điểm giọng nói, các trường hợp micro trên iPad/iPhone,
chọn giọng đọc trên iPad (bỏ giọng "vui" Albert, Bubbles…). Chạy trên bản GitHub Pages (qua http).

python3 test/noi.py
"""
import json
from playwright.async_api import async_playwright
from chung import *

SPEECH = r"""
(() => {
  const log = window.__log = []; window.__mode = 'ok'; let dropNext = false;
  const SS = {speaking:false, pending:false, paused:false,
    getVoices(){ return [{name:'Samantha', lang:'en-US', voiceURI:'Samantha'}]; }, addEventListener(){}, resume(){ this.paused = false; },
    cancel(){ const u = this._cur; this.speaking = false; if(u && u.onerror){ const f = u.onerror; this._cur = null; setTimeout(() => f({error:'canceled'}), 0); } },
    speak(u){ log.push('speak:' + u.text + ':' + window.__mode); this._cur = u; this.speaking = true;
      if(window.__mode === 'stuck') return;
      if(window.__mode === 'dropOnce' && !dropNext){ dropNext = true; return; }
      setTimeout(() => { u.onstart && u.onstart(); }, 10);
      setTimeout(() => { if(this._cur === u){ this.speaking = false; this._cur = null; log.push('end:' + u.text); u.onend && u.onend(); } }, 120); } };
  Object.defineProperty(window, 'speechSynthesis', {value:SS, configurable:true});
  window.SpeechSynthesisUtterance = function(t){ this.text = t; };
  window.SpeechRecognition = window.webkitSpeechRecognition = function(){ const r = this;
    r.start = () => { setTimeout(() => { r.onstart && r.onstart(); setTimeout(() => {
      const t = window.__say || document.querySelector('.spt .en, .fw .en').textContent;
      r.onresult && r.onresult({resultIndex:0, results:[Object.assign([{transcript:t}], {isFinal:true})]});
      setTimeout(() => { r.onend && r.onend(); }, 50); }, 100); }, 20); };
    r.stop = () => {}; r.abort = () => {}; };
})();
"""

def ipad_mic(mode, standalone=False):
    return ("Object.defineProperty(navigator, 'maxTouchPoints', {get: () => 5});" +
            ("Object.defineProperty(navigator, 'standalone', {get: () => true});" if standalone else '') + """
window.__mode = '%s';
class SR { start(){ const m = window.__mode; if(m === 'hang') return;
    setTimeout(() => {
      if(m === 'deny' || m === 'nosvc'){ this.onerror && this.onerror({error: m === 'deny' ? 'not-allowed' : 'service-not-allowed'}); this.onend && this.onend(); return; }
      this.onstart && this.onstart();
      setTimeout(() => { this.onresult && this.onresult({resultIndex:0, results:[Object.assign([{transcript: window.__say || 'hello'}], {isFinal:true})]}); }, 300);
      setTimeout(() => { this.onend && this.onend(); }, 700); }, 150); }
  stop(){ setTimeout(() => this.onend && this.onend(), 50); } abort(){ this.stop(); } }
window.SpeechRecognition = SR; window.webkitSpeechRecognition = SR;""" % mode)

async def speak_page(b, url, ua=None, init=None, w=820, h=1180):
    kw = {'is_mobile': True, 'has_touch': True, 'user_agent': ua} if ua else {}
    ctx, pg = await page(b, w, h, init=init, **kw)
    await pg.goto(url); await ready(pg); await login(pg)
    await go(pg, '#luyen-noi', 600)
    return ctx, pg

async def hint(pg):
    return await pg.evaluate("""() => ({mic: !!document.querySelector('.micbig'), hint: (document.querySelector('.spc .hint') || {}).textContent || '',
      btns: [...document.querySelectorAll('.spc .row .btn')].map(b => b.textContent.trim())})""")

async def main():
    url = serve()
    async with async_playwright() as p:
        b = await launch(p)
        print('[đọc mẫu sau khi dùng micro]')
        ctx, pg = await speak_page(b, url, init=SPEECH, w=390, h=844)
        L = lambda: pg.evaluate('window.__log.slice()')
        await pg.click('[data-pl=spm]'); await pg.wait_for_timeout(400)
        check(any(x.startswith('end:') for x in await L()), 'nghe mẫu')
        await pg.click('.micbig'); await pg.wait_for_timeout(800)
        check('Tuyệt vời' in await pg.inner_text('.res'), 'nói đúng được chấm Tuyệt vời')
        await pg.evaluate("window.__mode = 'dropOnce'; window.__log.length = 0")
        await pg.click('[data-pl=spm]'); await pg.wait_for_timeout(3800)
        lg = await L(); check(len([x for x in lg if x.startswith('speak:')]) == 2 and lg[-1].startswith('end:'), 'máy nuốt câu đầu sau micro: tự đọc lại')
        await pg.evaluate("window.__mode = 'stuck'; window.__log.length = 0")
        await pg.click('[data-pl=spm]'); await pg.wait_for_timeout(6500)
        check(not await pg.evaluate("!!document.querySelector('.on[data-pl]')"), 'máy đọc bị treo: nút loa không kẹt')
        await pg.evaluate("window.__mode = 'ok'; window.__log.length = 0")
        await pg.click('[data-pl=spm]'); await pg.wait_for_timeout(600)
        check(any(x.startswith('end:') for x in await L()), 'máy hết treo: bấm loa lại đọc được')
        await go(pg, '#chu-de-con-vat', 500); await pg.evaluate('window.__log.length = 0')
        await pg.click('.wc .spk >> nth=0'); await pg.wait_for_timeout(500)
        check(any(x.startswith('end:cat') for x in await L()), 'quay lại trang chủ đề: loa vẫn đọc')
        await pg.evaluate("window.__say = '95'")
        await ctx.close()

        print('[iPad, iPhone]')
        for name, ua in [('Chrome trên iPad', 'Mozilla/5.0 (iPad; CPU OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0 Mobile/15E148 Safari/604.1'),
                         ('Zalo trên iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Zalo iOS/25.1.0')]:
            ctx, pg = await speak_page(b, url, ua, ipad_mic('ok')); st = await hint(pg)
            check(not st['mic'] and 'Safari' in st['hint'] and 'Chép đường dẫn' in st['btns'], name + ': hướng dẫn mở bằng Safari, có nút chép đường dẫn')
            await ctx.close()
        ctx, pg = await speak_page(b, url, IPAD_SAFARI, ipad_mic('ok'))
        w = await pg.evaluate("document.querySelector('.spc .en').textContent")
        await pg.evaluate('w => window.__say = w', w)
        await pg.click('.micbig'); await pg.wait_for_timeout(2500)
        check('Tuyệt vời' in await pg.inner_text('.spc'), 'Safari trên iPad (báo là Mac): micro chạy, chấm điểm được')
        await ctx.close()
        for mode, want in [('nosvc', 'Đọc chính tả'), ('deny', 'Micrô')]:
            ctx, pg = await speak_page(b, url, IPAD_SAFARI, ipad_mic(mode))
            await pg.click('.micbig'); await pg.wait_for_timeout(800); st = await hint(pg)
            check(not st['mic'] and want in st['hint'] and 'Thử lại micro' in st['btns'], f'Safari iPad, {mode}: hướng dẫn "{want}", có Thử lại micro')
            await pg.evaluate("window.__mode = 'ok'"); await pg.click('[data-act=mic-retry]'); await pg.wait_for_timeout(300)
            check((await hint(pg))['mic'], '  bấm Thử lại micro thì nút micro hiện lại')
            await ctx.close()
        ctx, pg = await speak_page(b, url, IPAD_SAFARI, ipad_mic('hang'))
        await pg.click('.micbig'); await pg.wait_for_timeout(13000); st = await hint(pg)
        check(not st['mic'] and 'Micro chưa bật được' in st['hint'], 'micro không bật sau 12 giây: báo và chuyển sang bố mẹ chấm')
        await ctx.close()
        ctx, pg = await speak_page(b, url, IPAD_SAFARI, ipad_mic('nosvc', standalone=True))
        await pg.click('.micbig'); await pg.wait_for_timeout(800); st = await hint(pg)
        check('màn hình chính' in st['hint'], 'mở từ màn hình chính: hướng dẫn mở bằng Safari')
        await ctx.close()

        print('[giọng đọc trên iPad]')
        V = lambda n, l, u: {'name': n, 'lang': l, 'voiceURI': u, 'localService': True, 'default': False}
        NOV = [V(n, 'en-US', 'com.apple.speech.synthesis.voice.' + n.replace(' ', '')) for n in
               ['Albert', 'Bad News', 'Bahh', 'Bells', 'Boing', 'Bubbles', 'Cellos', 'Fred', 'Good News', 'Jester', 'Junior', 'Kathy', 'Organ', 'Ralph', 'Superstar', 'Trinoids', 'Whisper', 'Wobble', 'Zarvox']]
        ELO = [V(n + ' (English (US))', 'en-US', 'com.apple.eloquence.en-US.' + n) for n in ['Eddy', 'Flo', 'Grandma', 'Grandpa', 'Reed', 'Rocko', 'Sandy', 'Shelley']]
        cases = [('có Samantha', NOV + ELO + [V('Samantha', 'en-US', 'com.apple.voice.compact.en-US.Samantha'), V('Daniel', 'en-GB', 'x')], 'Samantha'),
                 ('không có Samantha', NOV + ELO + [V('Aaron', 'en-US', 'com.apple.ttsbundle.siri_Aaron_en-US_compact'), V('Daniel', 'en-GB', 'x')], 'Aaron'),
                 ('chỉ có giọng Anh', NOV + ELO + [V('Daniel', 'en-GB', 'x')], 'Daniel')]
        for name, vs, want in cases:
            init = """(() => { const VS = %s; const ss = window.speechSynthesis; ss.getVoices = () => VS; window.__spoke = [];
              window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
              ss.speak = u => { window.__spoke.push(u.voice ? u.voice.name : '(mặc định)'); setTimeout(() => { u.onstart && u.onstart(); setTimeout(() => u.onend && u.onend(), 80); }, 20); }; })();""" % json.dumps(vs)
            ctx, pg = await page(b, 820, 1180, init=init, is_mobile=True, has_touch=True, user_agent=IPAD_SAFARI)
            await pg.goto(url); await ready(pg); await login(pg); await go(pg, '#hom-nay', 400)
            await pg.locator('[data-act=say]').first.click(); await pg.wait_for_timeout(800)
            got = await pg.evaluate('window.__spoke')
            check(got[:1] == [want], f'{name}: đọc bằng {want}' + ('' if got[:1] == [want] else f' (ra {got[:1]})'))
            await ctx.close()
        await b.close()

run(main)
