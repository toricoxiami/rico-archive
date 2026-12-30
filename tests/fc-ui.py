from playwright.sync_api import sync_playwright,expect
import subprocess,time
base='http://127.0.0.1:39176'
s=subprocess.Popen(['node','node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','39176'])
try:
 time.sleep(2)
 with sync_playwright() as pw:
  chrome=pw.chromium.launch(channel='chrome')
  for width in [320,360,390,430]:
   opts=pw.devices['Pixel 7'].copy()
   opts.update(viewport=dict(width=width,height=840),timezone_id='Asia/Tokyo',locale='zh-CN')
   p=chrome.new_page(**opts)
   p.set_default_timeout(6000)
   p.clock.set_fixed_time('2027-01-01T00:01:00+09:00')
   p.route('https://**/*',lambda route:route.abort())
   p.add_init_script('''localStorage.setItem("rico.attendance", '["374626"]')''')
   p.goto(base+'/appearances?view=month&month=2027-01&lang=zh')
   p.locator('.calGrid button[aria-label^="2027-01-10"]').tap()
   expect(p.locator('a[href="/appearances/502404"]').first).to_be_visible()
   p.goto(base+'/appearances?view=month&month=2027-02&lang=zh')
   p.locator('.calGrid button[aria-label^="2027-02-14"]').tap()
   for part,label in [(1,'午前の部'),(2,'午後の部')]:
    path='/appearances/fc-20270214-'+str(part)
    expect(p.locator('a[href="'+path+'"]').first).to_contain_text(label)
    detail=p.request.get(base+path)
    assert detail.ok and label in detail.text() and '2136401568983318584' in detail.text()
    api=p.request.get(base+'/api/v1'+path)
    assert api.ok and '2027-02-14' in api.text()
   def go(url):
    p.locator('.indexToggle').tap()
    p.locator('dialog a[href="'+url+'"]').tap()
    p.wait_for_url('**'+url+'*')
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   go('/works')
   old=p.get_by_role('button',name='正序')
   old.tap()
   expect(old).to_have_attribute('aria-pressed','true')
   p.reload()
   expect(old).to_have_attribute('aria-pressed','true')
   def years():
    return [int(x[:4]) for x in p.locator('.songYears summary').all_text_contents() if x[:4].isdigit()]
   asc=years()
   assert len(asc)>1 and asc==sorted(asc)
   new=p.get_by_role('button',name='倒序')
   new.tap()
   expect(new).to_have_attribute('aria-pressed','true')
   p.reload()
   expect(new).to_have_attribute('aria-pressed','true')
   assert years()==asc[::-1]
   go('/stats')
   expect(p.locator('.yearcard').first).to_be_visible()
   print(width,'JST calendar / menu / FC both sessions / both sort orders reload / stats PASS')
   p.close()
  chrome.close()
finally:s.terminate()
