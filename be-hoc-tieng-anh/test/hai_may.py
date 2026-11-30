"""Dùng trên nhiều máy (bản GitHub Pages lưu trên từng máy): máy mới báo rõ vì sao chưa đăng nhập được,
nhận tài khoản từ file sao lưu của máy cũ ngay ở màn đăng nhập, rồi đăng nhập như ở máy cũ.

python3 test/hai_may.py
"""
import json, tempfile, pathlib, unicodedata
from playwright.async_api import async_playwright
from chung import *

async def err(pg):
    return await pg.inner_text('form[data-form=login] .err')

async def main():
    url = serve()
    async with async_playwright() as p:
        b = await launch(p)
        print('[máy A: tạo tài khoản, đổi mật khẩu admin]')
        ca, a = await page(b, 820, 1180)
        await a.goto(url); await ready(a); await login(a)
        await go(a, '#ho-so', 500); await a.click('summary:has-text("Đổi mật khẩu")')
        await a.fill('#pc-o', ADMIN_PW); await a.fill('#pc-n', 'MoiA2026'); await a.click('form[data-form=pw-change] [type=submit]'); await a.wait_for_timeout(1200)
        await go(a, '#quan-ly', 1200)
        for u, pw in [('Bin', 'bin1'), ('Mẹ Ly', 'mẹ123')]:
            await a.fill('#an-u', u); await a.fill('#an-p', pw)
            if u == 'Mẹ Ly': await a.select_option('#an-r', 'parent')
            await a.click('form[data-form=acc-new] [type=submit]'); await a.wait_for_timeout(1500)
        check(await a.locator('.atab').first.locator('tbody tr').count() == 3, 'máy A có admin, Bin, Mẹ Ly')
        await a.evaluate("""() => { window.__dl = null; const o = URL.createObjectURL;
          URL.createObjectURL = b => { b.text().then(t => window.__dl = t); URL.createObjectURL = o; return o.call(URL, b); };
          document.querySelector('[data-act=bk-save]').click(); }""")
        await a.wait_for_function('window.__dl', timeout=8000)
        f = pathlib.Path(tempfile.mkdtemp()) / 'sao-luu.json'
        f.write_text(await a.evaluate('window.__dl'), encoding='utf8')
        await ca.close()

        print('[máy B mới: chưa có tài khoản]')
        cb, bpg = await page(b, 820, 1180, is_mobile=True, has_touch=True, user_agent=IPAD_SAFARI)
        await bpg.goto(url); await ready(bpg)
        await login(bpg, 'bin', 'bin1')
        check('Máy này chưa có tài khoản “bin”' in await err(bpg), 'tài khoản tạo ở máy khác: báo "Máy này chưa có tài khoản", không báo sai mật khẩu')
        await login(bpg, 'admin', 'MoiA2026')
        check('vẫn dùng mật khẩu mặc định' in await err(bpg), 'mật khẩu admin đổi ở máy khác: báo máy này vẫn dùng mật khẩu mặc định')
        check(await bpg.locator('details.move[open] label[for=bk-file]').count() == 1, 'máy mới: hiện sẵn hướng dẫn và nút "Nhận tài khoản từ máy khác"')
        await bpg.set_input_files('#bk-file', str(f)); await bpg.wait_for_selector('.modal [data-m="1"]')
        await bpg.click('.modal [data-m="1"]'); await bpg.wait_for_timeout(1500)
        check(await bpg.locator('details.move label[for=bk-file]').count() == 0, 'nhận xong: không còn nút nhận trước khi đăng nhập')
        await login(bpg, 'bin', 'bin1')
        check((await bpg.inner_text('#kid')).strip().endswith('Bin'), 'máy B: bé Bin đăng nhập bằng mật khẩu như ở máy A')
        await bpg.click('#out'); await bpg.wait_for_timeout(600)
        await login(bpg, 'admin', 'MoiA2026')
        check((await bpg.inner_text('#kid')).strip().endswith('admin') and await bpg.locator('.warn').count() == 0, 'máy B: admin dùng mật khẩu mới của máy A')
        await bpg.click('#out'); await bpg.wait_for_timeout(600)
        nfd = unicodedata.normalize('NFD', 'mẹ123')
        await login(bpg, 'mẹ ly', nfd)
        check((await bpg.inner_text('#kid')).strip().endswith('Mẹ Ly'), 'mật khẩu có dấu gõ kiểu khác (NFD) vẫn đăng nhập được')
        check(not bpg.errs, 'không có lỗi JavaScript' + (': ' + bpg.errs[0] if bpg.errs else ''))
        await cb.close()

        print('[máy C đã có tài khoản riêng]')
        cc, c = await page(b)
        await c.goto(url); await ready(c); await login(c)
        await go(c, '#quan-ly', 1200)
        await c.fill('#an-u', 'Na'); await c.fill('#an-p', 'na1'); await c.click('form[data-form=acc-new] [type=submit]'); await c.wait_for_timeout(1500)
        await c.click('#out'); await c.wait_for_timeout(600)
        await c.reload(); await ready(c)
        check(await c.locator('label[for=bk-file]').count() == 0 and 'Khôi phục từ file sao lưu' in await c.text_content('details.move'),
              'máy đã có tài khoản: không cho nhận khi chưa đăng nhập, hướng dẫn khôi phục trong Quản lý')
        await login(c, 'na', 'sai')
        check(await err(c) == 'Mật khẩu chưa đúng. Nếu đã đổi mật khẩu ở máy khác thì máy này vẫn giữ mật khẩu cũ.', 'sai mật khẩu thật: báo "Mật khẩu chưa đúng"')
        await cc.close()
        await b.close()

run(main)
