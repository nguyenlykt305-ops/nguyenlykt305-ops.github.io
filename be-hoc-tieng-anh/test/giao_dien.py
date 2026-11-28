"""Giao diện trên điện thoại, iPad (dọc, ngang, chia đôi màn hình) và máy tính; bản GitHub Pages có manifest.

python3 test/giao_dien.py
"""
from playwright.async_api import async_playwright
from chung import *

SIZES = [('điện thoại', 390, 844), ('iPad dọc', 810, 1080), ('iPad ngang', 1080, 810), ('iPad Pro dọc', 1024, 1366), ('iPad Pro ngang', 1366, 1024),
         ('iPad mini dọc', 744, 1133), ('iPad chia đôi', 585, 820), ('iPad 1/3 màn hình', 375, 820), ('máy tính', 1280, 900)]
PAGES = ['#hom-nay', '#chu-cai-a', '#chu-de', '#chu-de-so-dem', '#chu-de-trai-cay', '#hoi-thoai-xin-chao', '#luyen-nghe', '#luyen-noi', '#bao-cao', '#ho-so', '#quan-ly']

async def main():
    url = serve()
    async with async_playwright() as p:
        b = await launch(p)
        for name, w, h in SIZES:
            mobile = w < 1200
            ctx, pg = await page(b, w, h, is_mobile=mobile, has_touch=mobile, user_agent=IPAD_SAFARI if 600 <= w < 1400 else None)
            await pg.goto(url); await ready(pg); await login(pg)
            over = []
            for hs in PAGES:
                await go(pg, hs, 350)
                if await pg.evaluate('document.documentElement.scrollWidth - innerWidth') > 0: over.append(hs)
            check(not over, f'{name} {w}×{h}: không tràn ngang' + (': ' + ', '.join(over) if over else ''))
            vis = await pg.evaluate("""() => [...document.querySelectorAll('#nav a')].map(a => { const r = a.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; })""")
            if 600 <= w < 1100: check(all(vis) and len(vis) == 8, f'  menu dạng thẻ hiện đủ {len(vis)} mục')
            elif w < 600:
                cur = await pg.evaluate("""() => { const a = document.querySelector('#nav [aria-current]'); const r = a.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1; }""")
                check(cur, '  màn hẹp: mục đang mở nằm trong khung nhìn')
            check(not pg.errs, '  không có lỗi JavaScript' + (': ' + pg.errs[0] if pg.errs else ''))
            await ctx.close()
        ctx, pg = await page(b)
        await pg.goto(url); await ready(pg)
        check(await pg.evaluate("!!document.querySelector('link[rel=manifest]') && !!document.querySelector('link[rel=apple-touch-icon]')"), 'bản GitHub Pages có manifest và biểu tượng để cài lên máy')
        await login(pg); await go(pg, '#chu-de-so-dem', 500)
        check(await pg.locator('article.wc').count() == 101, 'chủ đề Số đếm có 101 số (0–100)')
        await go(pg, '#chu-de-trai-cay', 500)
        check(await pg.locator('article.wc .num.lt').count() > 0, 'từ chưa có hình hiện chữ cái đầu')
        await ctx.close()
        await b.close()

run(main)
