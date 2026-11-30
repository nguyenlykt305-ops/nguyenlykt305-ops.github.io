"""Giao diện trên điện thoại, iPad (dọc, ngang, chia đôi màn hình) và máy tính; bản GitHub Pages có manifest, biểu tượng.

python3 test/giao_dien.py
"""
from playwright.async_api import async_playwright
from chung import *

SIZES = [('điện thoại', 390, 844), ('điện thoại nhỏ', 360, 740), ('iPad dọc', 810, 1080), ('iPad ngang', 1080, 810), ('iPad Pro ngang', 1366, 1024),
         ('iPad chia đôi', 585, 820), ('iPad 1/3 màn hình', 375, 820), ('máy tính', 1280, 900)]
PAGES = ['#hom-nay', '#bai-hoc', '#bai-u1-l01', '#bai-u2-l05-w', '#bai-u3-l05-d', '#bai-u4-l06-s', '#hoi-thoai', '#hoi-thoai-u3-c2', '#bai-u6-l03-d', '#hoi-thoai-u6-c3', '#tu-vung', '#phat-am', '#luyen-nghe', '#luyen-noi', '#ke-hoach', '#bao-cao', '#ho-so', '#quan-ly']

async def main():
    url = serve()
    async with async_playwright() as p:
        b = await launch(p)
        for name, w, h in SIZES:
            mobile = w < 1200
            ctx, pg = await page(b, w, h, is_mobile=mobile, has_touch=mobile, user_agent=IPAD_SAFARI if 600 <= w < 1400 else None)
            await pg.goto(url); await ready(pg); await login(pg); await go(pg, '#hom-nay', 400)
            await pg.click('[data-act=plan-quick]'); await pg.wait_for_timeout(400)
            over = []
            for hs in PAGES:
                await go(pg, hs, 350)
                if await pg.evaluate('document.documentElement.scrollWidth - innerWidth') > 0: over.append(hs)
            check(not over, f'{name} {w}×{h}: không tràn ngang' + (': ' + ', '.join(over) if over else ''))
            vis = await pg.evaluate("""() => [...document.querySelectorAll('#nav a')].map(a => { const r = a.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; })""")
            if 600 <= w < 1100: check(all(vis) and len(vis) == 10, f'  menu dạng thẻ hiện đủ {len(vis)} mục')
            elif w < 600:
                cur = await pg.evaluate("""() => { const a = document.querySelector('#nav [aria-current]'); const r = a.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1; }""")
                check(cur, '  màn hẹp: mục đang mở nằm trong khung nhìn')
            await go(pg, '#bai-u1-l01', 400)
            small = await pg.evaluate("""() => [...document.querySelectorAll('#main button, #main a.btn')].filter(e => e.offsetParent && e.getBoundingClientRect().height < 30).length""")
            check(small == 0, f'  nút bấm đủ lớn để chạm (cao ít nhất 30px){": " + str(small) + " nút nhỏ" if small else ""}')
            check(not pg.errs, '  không có lỗi JavaScript' + (': ' + pg.errs[0] if pg.errs else ''))
            await ctx.close()
        ctx, pg = await page(b)
        await pg.goto(url); await ready(pg)
        check(await pg.evaluate("!!document.querySelector('link[rel=manifest]') && !!document.querySelector('link[rel=apple-touch-icon]')"), 'bản GitHub Pages có manifest và biểu tượng để cài lên máy')
        m = await pg.evaluate("fetch('manifest.webmanifest').then(r => r.json())")
        check(m['start_url'] == './#hom-nay' and len(m['icons']) == 3, 'manifest đúng: mở vào Hôm nay, đủ 3 biểu tượng')
        await ctx.close(); await b.close()

run(main)
