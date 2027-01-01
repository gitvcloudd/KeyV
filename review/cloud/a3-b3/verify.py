"""Run from this folder with Python Playwright and Chromium installed."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

sample = Path(__file__).with_name('KeyV_A3_B3.html')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or None)
    for width, height in [(1440,900), (430,691), (360,740)]:
        page = browser.new_page(viewport=dict(width=width,height=height),
                                is_mobile=width<760, has_touch=width<760)
        errors = []
        page.on("pageerror",lambda err: errors.append(str(err)))
        page.set_default_timeout(4500)
        page.goto(sample.as_uri())
        page.evaluate("document.fonts.ready")
        def press(name):
            button = page.get_by_role('button',name=name,exact=True)
            if width<760:
                button.tap()
            else:
                button.click()
        def fits():
            assert page.evaluate('document.body.scrollWidth <= innerWidth')
        fits()
        page.get_by_role('navigation').get_by_role('button',name='Kho sách').click()
        page.locator('input').fill('zzzz')
        assert page.locator('.tile').count()==0
        page.locator('input').fill('tac gia mau 1')
        assert page.locator('.tile').count()==2
        page.locator('.tile').first.click()
        press('Lưu sách')
        page.locator("dialog .primary").click()
        press('Trang sau')
        point=page.evaluate('anchor')
        assert point>0
        press('Aa')
        press('A+')
        after=page.locator('#page').text_content()
        press('Aa')
        assert page.locator('#page').text_content()==after
        press('Quay lại')
        page.locator("dialog .primary").click()
        assert point==page.evaluate('anchor')
        assert page.locator('#page').text_content()==after
        press('Quay lại')
        page.locator('.detail .link').click()
        assert page.locator('input').input_value()=='tac gia mau 1'
        press('Trang chủ')
        press('Đổi sang B3')
        page.keyboard.press('ArrowLeft')
        page.wait_for_function('i===7 && !busy')
        fits()
        page.emulate_media(reduced_motion='reduce')
        for k in range(8):
            press('Cuốn sau')
            assert page.evaluate('i')==k
            fits()
            page.locator('.selected').click()
            fits()
            page.locator('dialog .primary').click()
            assert page.evaluate("""()=>{
                const out=[]
                for(let n=0;n<starts.length;n++){
                   jump(n)
                   const el=document.querySelector('#page')
                   if(el.scrollHeight>el.clientHeight)return false
                   out.push(el.textContent)
                }
                const strip=s=>s.split('').filter(c=>c.trim()).join('')
                return strip(out.join(''))===strip(books[active].p)
            }""")
            press('Quay lại')
            page.locator('.detail .link').click()
        assert not errors,errors
        print(width,'OK')
        page.close()
    browser.close()
