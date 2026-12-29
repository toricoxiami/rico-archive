"""Run after npm run build. All attendance data is synthetic and browser-local."""
import subprocess
import time
from playwright.sync_api import sync_playwright, expect

base='http://127.0.0.1:38798'
server=subprocess.Popen(['node','node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','38798'])
try:
    time.sleep(2)
    with sync_playwright() as p:
        browser=p.chromium.launch(channel='chrome')
        for i,lang in enumerate(['zh','ja','ko','en']):
            for j,theme in enumerate(['wine','blue','gold','reversi']):
                width=[320,360,430,1100][(i+j)%4]
                page=browser.new_page(viewport={'width':width,'height':850},timezone_id='America/Los_Angeles',has_touch=width<600)
                page.set_default_timeout(5000)
                errors=[]
                page.on('pageerror',lambda e:errors.append(str(e)))
                page.route('https://**/*',lambda route: route.abort())
                page.add_init_script(f"""localStorage.setItem('rico.attendance','["374626"]')
localStorage.setItem('rico.theme','{theme}')""")
                page.goto(base+'/appearances?view=month&month=2024-04&lang='+lang)
                def fits():
                    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,lang,theme)
                day=page.locator('.calGrid button[aria-label^="2024-04-28"]')
                if width<600: day.tap()
                else: day.click()
                day.press('Home')
                assert '2024-04-07' in page.locator('.calMonth h3').inner_text()
                page.keyboard.press('ArrowRight')
                assert '2024-04-20' in page.locator('.calMonth h3').inner_text()
                page.keyboard.press('End')
                assert day.get_attribute('tabindex')=='0'
                assert '★' in day.inner_text()
                assert page.locator('.calDetail').count()==3
                assert page.locator('.calDetail a[href="/appearances/374626"]').count()==1
                assert page.locator('.calDetail>b').all_inner_texts()[0].startswith('★')
                assert page.locator('html').get_attribute('data-theme')==theme
                assert page.locator('html').get_attribute('lang').startswith(lang)
                fits()
                tabs=page.locator('.calTabs button')
                scope=page.locator('.calScope button')
                before=page.url
                scope.click()
                assert page.locator('.calDetail').count()==1
                assert page.url==before
                tabs.nth(2).click()
                assert page.locator('.calYear').count()==1
                assert page.locator('.calHeat i').count()==366
                assert page.locator('.calHeat i[data-density="1"]').count()==1
                page.locator('.calMonths button').nth(3).click()
                assert '374626' not in page.url and page.locator('.calDetail').count()==1
                scope.click()
                tabs.nth(2).click()
                assert page.locator('.calHeat i[data-density="3"]').count()>0
                assert page.locator('.calYear').count()>5
                fits()
                page.locator('.calYear').filter(has_text='2026').first.locator('button').last.click()
                assert 'month=2026-12' in page.url
                assert page.locator('.calNav h2:focus').count()==1
                page.locator('.calNav button').last.click()
                assert 'month=2027-01' in page.url
                page.locator('input[type=search]').first.fill('PROVE')
                assert 'q=PROVE' in page.url
                tabs.first.click()
                assert page.locator('a.row').count()>0
                tabs.nth(1).click()
                page.locator('input[type=search]').first.fill('no_such_event_123')
                assert page.locator('.calMonth').count()==0
                assert page.evaluate('localStorage.getItem("rico.attendance")')=='["374626"]'
                page.locator('.liveFilters button').click()
                filters=page.locator('.liveFilters select')
                filters.first.select_option('sets')
                filters.nth(1).select_option('2026')
                assert 'year=2026' in page.url and 'filter=sets' in page.url
                tabs.last.click()
                assert page.locator('.calYear').count()==1
                assert page.locator('.calYear .calTotals b').first.inner_text()=='61'
                page.locator('.calMonths button').last.click()
                assert page.locator('.calNav button').last.is_disabled()
                scope.click()
                assert page.locator('.calMonth').count()==0
                page.locator('.liveFilters button').click()
                assert scope.get_attribute('aria-pressed')=='false'
                assert 'year=' not in page.url
                fits()
                filters.nth(2).select_option('三越劇場')
                assert 'venue=' in page.url
                tabs.first.click()
                assert page.locator('a.row').count()==8
                page.reload(wait_until='networkidle')
                assert page.locator('a.row').count()==8
                assert filters.nth(2).input_value()=='三越劇場'
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                if i==j:
                    page.locator('a.row').first.click()
                    page.locator('.venueLink').click()
                    assert page.locator('a.row').count()==8
                    page.goto(base+'/appearances?view=month&month=2024-02')
                    expect(page.locator('.calGrid > :is(button,span)')).to_have_count(29)
                    page.locator('.calNav button').last.click()
                    assert 'month=2024-03' in page.url
                    page.goto(base+'/appearances?view=month&month=2026-02')
                    expect(page.locator('.calGrid > :is(button,span)')).to_have_count(28)
                    page.goto(base+'/appearances?view=month&month=2026-04')
                    expect(page.locator('.calGrid > :is(button,span)')).to_have_count(30)
                    page.goto(base+'/appearances?view=month&month=2023-01&filter=2023')
                    expect(page.locator('.calGrid > :is(button,span)')).to_have_count(31)
                    assert page.locator('.calNav button').first.is_disabled()
                assert not errors,errors
                print(lang,theme,width,'OK',flush=True)
                page.close()
        browser.close()
finally:
    server.terminate()
    server.wait()
