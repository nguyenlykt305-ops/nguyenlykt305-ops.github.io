"""Tài khoản và phân quyền: admin mặc định (admin / 133456) tạo người dùng, đổi vai trò, sửa ma trận quyền, khoá tài khoản;
quản lý chỉ tác động lên học viên; học viên không vào được Quản lý; sao lưu. Chạy cho bản Claude (database giả) và bản lưu trên máy.

python3 test/tai_khoan.py
"""
import json
from playwright.async_api import async_playwright
from chung import *

async def create(pg, name, u, p, role='learner', job='acc'):
    await go(pg, '#quan-ly', 900)
    await pg.fill('form[data-form=acc-new] [name=name]', name)
    await pg.fill('form[data-form=acc-new] [name=u]', u)
    await pg.fill('form[data-form=acc-new] [name=p]', p)
    if await pg.locator('form[data-form=acc-new] [name=role] option').count() > 1: await pg.select_option('form[data-form=acc-new] [name=role]', role)
    await pg.select_option('form[data-form=acc-new] [name=job]', job)
    await pg.click('form[data-form=acc-new] [type=submit]'); await pg.wait_for_timeout(900)

async def main():
    async with async_playwright() as p:
        b = await launch(p)
        for mode in ['cloud', 'local']:
            print(f'[{mode}]')
            ctx, pg = await page(b, init=MOCK_DB if mode == 'cloud' else None)
            await pg.goto(CLAUDE); await ready(pg)
            check(await pg.locator('form[data-form=login]').count() == 1 and await pg.locator('form[data-form=first]').count() == 0, 'mở lần đầu: có sẵn admin, vào thẳng màn đăng nhập')
            await login(pg, 'admin', 'sai-mat-khau')
            check('chưa đúng' in await pg.inner_text('form[data-form=login] .err'), 'sai mật khẩu bị từ chối')
            await login(pg)
            check(await pg.locator('.warn').count() >= 1 and 'đổi mật khẩu' in await pg.inner_text('#main'), 'admin / 133456 đăng nhập được, nhắc đổi mật khẩu mặc định')
            check(await pg.locator('#nav a').count() == 10 and await pg.locator('#nav a[href="#quan-ly"]').count() == 1 and await pg.locator('#nav a[href="#hoi-thoai"]').count() == 1, 'admin thấy đủ 10 mục, có Hội thoại, Quản lý')
            # đổi mật khẩu admin
            await go(pg, '#ho-so', 500)
            await pg.fill('form[data-form=pw-change] [name=o]', ADMIN_PW); await pg.fill('form[data-form=pw-change] [name=n]', 'Moi2026')
            await pg.click('form[data-form=pw-change] [type=submit]'); await pg.wait_for_timeout(800)
            check(await pg.locator('.warn').count() == 0, 'đổi mật khẩu admin xong thì hết cảnh báo')
            # tạo quản lý và học viên
            await create(pg, 'Trần Minh', 'minh.tran', 'minh123', 'manager', 'pm')
            await create(pg, 'Nguyễn Hoa', 'hoa.nguyen', 'hoa123', 'learner', 'acc')
            await create(pg, 'Lê Kevin', 'kevin.le', 'kevin123', 'learner', 'acc')
            rows = await pg.locator('table.atab.stack').first.locator('tbody tr').count()
            check(rows == 4, f'bảng tài khoản có 4 người (admin, 1 quản lý, 2 học viên): {rows}')
            await pg.fill('form[data-form=acc-new] [name=name]', 'Trùng'); await pg.fill('form[data-form=acc-new] [name=u]', 'hoa.nguyen'); await pg.fill('form[data-form=acc-new] [name=p]', 'abcdef')
            await pg.click('form[data-form=acc-new] [type=submit]'); await pg.wait_for_timeout(500)
            check('đã có người dùng' in await pg.inner_text('form[data-form=acc-new] .err'), 'không tạo trùng tên đăng nhập')
            await pg.fill('form[data-form=acc-new] [name=u]', 'Có Dấu'); await pg.click('form[data-form=acc-new] [type=submit]'); await pg.wait_for_timeout(300)
            check('không dấu' in await pg.inner_text('form[data-form=acc-new] .err'), 'tên đăng nhập có dấu, có cách bị từ chối')
            # đổi vai trò: Kevin thành quản lý rồi về học viên
            await pg.select_option('select.rsel[data-u="kevin.le"]', 'manager'); await pg.wait_for_timeout(900)
            check(await pg.locator('select.rsel[data-u="kevin.le"]').input_value() == 'manager', 'admin đổi vai trò học viên thành quản lý')
            await pg.select_option('select.rsel[data-u="kevin.le"]', 'learner'); await pg.wait_for_timeout(900)
            check(await pg.locator('select.rsel[data-u=admin]').count() == 0, 'không đổi được vai trò của admin')
            # ma trận quyền: bỏ quyền tạo tài khoản của Quản lý
            check(await pg.locator('form[data-form=roles]').count() == 1, 'admin thấy ma trận phân quyền')
            await pg.uncheck('form[data-form=roles] input[name=manager][value="user.create"]')
            await pg.click('form[data-form=roles] [type=submit]'); await pg.wait_for_timeout(800)
            # khoá Kevin
            pg.once('dialog', lambda d: d.accept())
            await pg.click('[data-act=adm-lock][data-u="kevin.le"]'); await pg.wait_for_timeout(300)
            await pg.click('.modal [data-m="1"]'); await pg.wait_for_timeout(900)
            check('Đã khoá' in await pg.inner_text('table.atab.stack'), 'admin khoá tài khoản học viên')
            await logout(pg)
            await login(pg, 'kevin.le', 'kevin123')
            check('đang bị khoá' in await pg.inner_text('form[data-form=login] .err'), 'tài khoản bị khoá không đăng nhập được')
            # quản lý: thấy Quản lý, không tạo được tài khoản (đã bị bỏ quyền), không đụng được admin, không thấy ma trận
            await login(pg, 'minh.tran', 'minh123')
            check(await pg.locator('#nav a[href="#quan-ly"]').count() == 1, 'quản lý thấy mục Quản lý')
            await go(pg, '#quan-ly', 900)
            check(await pg.locator('form[data-form=acc-new]').count() == 0, 'quản lý không còn form tạo tài khoản sau khi admin bỏ quyền')
            check(await pg.locator('form[data-form=roles]').count() == 0 and await pg.locator('select.rsel').count() == 0, 'quản lý không phân quyền, không đổi vai trò được')
            check(await pg.locator('[data-u=admin][data-act=adm-reset], [data-u=admin][data-act=adm-lock]').count() == 0, 'quản lý không đặt lại mật khẩu, không khoá được admin')
            check(await pg.locator('[data-act=adm-reset][data-u="hoa.nguyen"]').count() == 1 and await pg.locator('[data-act=adm-lock][data-u="kevin.le"]').count() == 1, 'quản lý đặt lại mật khẩu, mở khoá được học viên')
            await pg.click('[data-act=adm-lock][data-u="kevin.le"]'); await pg.wait_for_timeout(900)
            check('Đã khoá' not in await pg.inner_text('table.atab.stack'), 'quản lý mở khoá học viên')
            await pg.click('[data-act=adm-rep][data-u="hoa.nguyen"]'); await pg.wait_for_timeout(900)
            check('Nguyễn Hoa' in await pg.inner_text('#main h1'), 'quản lý xem báo cáo của học viên')
            await logout(pg)
            # học viên
            await login(pg, 'hoa.nguyen', 'hoa123')
            check(await pg.locator('#nav a').count() == 9 and await pg.locator('#nav a[href="#quan-ly"]').count() == 0, 'học viên: 9 mục, không có Quản lý')
            await go(pg, '#quan-ly', 500)
            check('dành cho tài khoản có quyền quản lý' in await pg.inner_text('#main'), 'học viên gõ thẳng #quan-ly cũng không vào được')
            await go(pg, '#ho-so', 500)
            check('Tạo tài khoản' not in await pg.inner_text('.perm') and 'Học bài' in await pg.inner_text('.perm'), 'hồ sơ học viên liệt kê đúng quyền')
            await go(pg, '#hom-nay', 500)
            await pg.click('[data-act=plan-quick]'); await pg.wait_for_timeout(600)
            await pg.reload(); await ready(pg, '#main h1'); await pg.wait_for_timeout(800)
            check('Nguyễn Hoa' in await pg.inner_text('#me') and await pg.locator('.wk .wd').count() == 7, 'tải lại trang vẫn giữ đăng nhập và kế hoạch')
            await logout(pg)
            # admin: sao lưu
            await login(pg, 'admin', 'Moi2026')
            check(await pg.locator('.warn').count() == 0, 'admin đăng nhập bằng mật khẩu mới')
            await go(pg, '#quan-ly', 900)
            if mode == 'cloud':
                await pg.click('[data-act=bk-save]'); await pg.wait_for_timeout(1200)
                dl = await pg.evaluate('window.__dl')
                bk = json.loads(dl['text']) if dl else {}
            else:
                async with pg.expect_download() as di: await pg.click('[data-act=bk-save]')
                d = await di.value; bk = json.loads(open(await d.path(), encoding='utf8').read())
            check(bk.get('format') == 'business-english' and len(bk.get('users', [])) == 4 and 'user.create' not in bk['roles']['rp']['manager'] and bk['progress']['hoa.nguyen']['plan'],
                  'file sao lưu có đủ tài khoản, phân quyền đã sửa, kế hoạch')
            if mode == 'local': (ROOT / 'dist').mkdir(exist_ok=True); (ROOT / 'dist' / 'sao-luu-test.json').write_text(json.dumps(bk), encoding='utf8')
            check(not pg.errs, 'không có lỗi JavaScript' + (': ' + pg.errs[0] if pg.errs else ''))
            await ctx.close()
        await b.close()

run(main)
