"""Run with Python Playwright and Chromium. Optionally pass an HTTP URL."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright

url=sys.argv[1] if len(sys.argv)>1 else Path(__file__).with_name('KeyV_A4_B4.html').as_uri()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
 for w,h in [(360,740),(430,691),(1440,900)]:
  m=w<760
  p=b.new_page(viewport=dict(width=w,height=h),is_mobile=m,has_touch=m)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.set_default_timeout(5000)
  def ck(sel):
   el=p.locator(sel).first
   if m:el.tap()
   else:el.click()
  for d in 'AB':
   p.goto(url)
   p.evaluate('document.fonts.ready')
   if d=='B':ck('.switch')
   for j in range(6):
    assert p.evaluate('document.body.scrollWidth<=innerWidth && i==='+str(j))
    if d=='A':assert p.evaluate("document.querySelector('.land').getBoundingClientRect().bottom<=document.querySelector('.art').getBoundingClientRect().bottom+1")
    ck('[aria-label="Cuốn sau"]')
   ck('nav button:nth-child(2)')
   ck('.tile')
   ck('dialog .primary')
   ck('[aria-label="Trang sau"]')
   ck('.pin')
   ck('[aria-label="Quay lại"]')
   ck('dialog .link')
   ck('nav button:last-child')
   ck('.src:last-child')
   where='dialog' if d=='A' else '.cols>div:first-child'
   ck(where+' .src')
   ck(where+' .quick')
   ck('dialog .link')
   assert p.evaluate('all.includes(6)')
   ck('nav button:first-child')
   ck('.sub button[onclick^=marks]')
   ck('dialog .quick')
   assert p.evaluate('pinnedHere()')
   ck('[aria-label="Quay lại"]')
   assert not errors,errors
   print(w,d,'OK')
  p.close()
 b.close()
