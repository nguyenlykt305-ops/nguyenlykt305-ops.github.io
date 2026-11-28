"""Tài khoản: admin mặc định (admin / 133456), tạo tài khoản bé, đăng nhập, đăng xuất, phân quyền, sao lưu.
Chạy cho cả bản lưu trong database của artifact (giả lập) và bản lưu trên máy.

python3 test/tai_khoan.py
"""
import json
from playwright.async_api import async_playwright
from chung import *

async def main():
    async with async_playwright() as p:
        b = await launch(p)
        for mode in ['cloud', 'local']:
            print(f'[{mode}]')
            ctx, pg = await page(b, init=MOCK_DB if mode == 'cloud' else None)
            await pg.goto(CLAUDE); await ready(pg)
            check(await pg.locator('form[data-form=first]').count() == 0 and await pg.locator('form[data-form=login]').count() == 1,
                  'mở lần đầu: có sẵn tài khoản admin, hiện màn đăng nhập (không bắt tạo tài khoản)')
            await login(pg, 'Admin', 'sai-mat-khau')
            check('chưa đúng' in await pg.inner_text('form[data-form=login] .err'), 'sai mật khẩu admin thì báo lỗi')
            await login(pg)
            check((await pg.inner_text('#kid')).strip().endswith('admin'), 'đăng nhập admin / 133456')
            check(await pg.locator('.warn').count() == 1 and await pg.evaluate('location.hash') == '#ho-so', 'nhắc đổi mật khẩu mặc định, mở trang Hồ sơ')
            check(await pg.locator('#nav a[href="#quan-ly"]').count() == 1, 'admin có mục Quản lý')
            await go(pg, '#quan-ly', 1200)
            first = (await pg.locator('.atab').first.locator('tbody tr').first.inner_text()).replace('\n', ' ')
            check('admin' in first and 'Quản trị' in first, 'bảng tài khoản: admin vai trò Quản trị')
            check(await pg.locator('[data-act=adm-del][data-u=admin]').count() == 0, 'admin không có nút Xoá')
            # tạo tài khoản bé
            await pg.fill('#an-u', 'Bin'); await pg.fill('#an-p', 'bin1')
            await pg.click('form[data-form=acc-new] [type=submit]'); await pg.wait_for_timeout(1500)
            rows = await pg.locator('.atab').first.locator('tbody tr').count()
            check(rows == 2, 'admin tạo được tài khoản bé Bin')
            if mode == 'cloud':
                f = pg.locator('form[data-form=old-conv]').first
                check(await f.count() == 1, 'thấy hồ sơ bản cũ để chuyển')
                await f.locator('input[name=p]').fill('cun1'); await f.locator('[type=submit]').click(); await pg.wait_for_timeout(1500)
                check(await pg.locator('.atab').first.locator('tbody tr').count() == 3, 'chuyển hồ sơ cũ thành tài khoản')
            # tạo thêm một tài khoản quản lý, kiểm tra quyền với admin
            await pg.fill('#an-u', 'Mẹ Ly'); await pg.fill('#an-p', 'me1'); await pg.select_option('#an-r', 'parent')
            await pg.click('form[data-form=acc-new] [type=submit]'); await pg.wait_for_timeout(1500)
            # sao lưu có lịch sử đăng nhập
            await pg.evaluate("""() => { window.__dl = null; const o = URL.createObjectURL;
              URL.createObjectURL = b => { b.text().then(t => window.__dl = {text:t}); URL.createObjectURL = o; return o.call(URL, b); };
              document.querySelector('[data-act=bk-save]').click(); }""")
            await pg.wait_for_function('window.__dl', timeout=8000)
            d = json.loads(await pg.evaluate('window.__dl.text'))
            check(d.get('format') == 'be-hoc-tieng-anh' and any(u['u'] == 'admin' for u in d['users']) and len(d.get('logins') or []) >= 2, 'file sao lưu có tài khoản và lịch sử đăng nhập')
            # đổi mật khẩu admin
            await go(pg, '#ho-so', 500)
            await pg.click('summary:has-text("Đổi mật khẩu")')
            await pg.fill('#pc-o', ADMIN_PW); await pg.fill('#pc-n', 'Moi2026'); await pg.click('form[data-form=pw-change] [type=submit]'); await pg.wait_for_timeout(1200)
            check(await pg.locator('.warn').count() == 0, 'đổi mật khẩu xong thì hết nhắc')
            await pg.click('#out'); await pg.wait_for_timeout(700)
            # tài khoản quản lý khác: không xoá, không đặt lại được mật khẩu admin
            await login(pg, 'mẹ ly', 'me1')
            await go(pg, '#quan-ly', 1200)
            check(await pg.locator('[data-act=adm-del][data-u=admin]').count() == 0 and await pg.locator('[data-act=adm-reset][data-u=admin]').count() == 0,
                  'quản lý khác không xoá, không đặt lại được mật khẩu admin')
            check(await pg.locator('[data-act=adm-del][data-u=bin]').count() == 1, 'quản lý khác vẫn xoá được tài khoản bé')
            await pg.click('#out'); await pg.wait_for_timeout(700)
            await login(pg, 'admin', ADMIN_PW)
            check('chưa đúng' in await pg.inner_text('form[data-form=login] .err'), 'mật khẩu mặc định cũ không còn dùng được')
            await login(pg, 'admin', 'Moi2026')
            check(await pg.locator('.warn').count() == 0, 'đăng nhập bằng mật khẩu mới')
            await pg.click('#out'); await pg.wait_for_timeout(700)
            # bé đăng nhập: không có Quản lý, học được, tải lại vẫn giữ phiên
            await login(pg, 'bin', 'bin1')
            check(await pg.locator('#nav a').count() == 7 and await pg.locator('#nav a[href="#quan-ly"]').count() == 0, 'bé đăng nhập: 7 mục, không có Quản lý')
            await go(pg, '#quan-ly', 600)
            check('Chỉ tài khoản quản lý' in await pg.inner_text('#main'), 'bé gõ thẳng #quan-ly cũng không vào được')
            await go(pg, '#hom-nay', 500)
            await pg.click('[data-act=learn] >> nth=0'); await pg.wait_for_timeout(300)
            await go(pg, '#luyen-nghe', 500)
            for i in range(10):
                await pg.click('.opt >> nth=0'); await pg.click('[data-act=lq-next]')
            await pg.wait_for_timeout(1500)
            await pg.reload(); await ready(pg, '#main h1'); await pg.wait_for_timeout(800)
            check((await pg.inner_text('#kid')).strip().endswith('Bin'), 'tải lại trang vẫn giữ đăng nhập')
            check(int(await pg.inner_text('#stars b')) >= 1, 'sao được lưu')
            # tải lại trang không tạo lại admin, không đổi mật khẩu admin
            await pg.click('#out'); await pg.wait_for_timeout(700)
            await login(pg, 'admin', 'Moi2026')
            check((await pg.inner_text('#kid')).strip().endswith('admin'), 'admin giữ mật khẩu mới sau khi tải lại trang')
            check(not pg.errs, 'không có lỗi JavaScript' + (': ' + pg.errs[0] if pg.errs else ''))
            await ctx.close()
        await b.close()

run(main)
