import os

from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(channel=os.getenv('RICO_BROWSER','chrome'))
    for width,theme,lang in [(320,'gold','en'),(390,'wine','zh'),(430,'blue','ja'),(1100,'reversi','zh')]:
        page=browser.new_page(viewport={'width':width,'height':940})
        page.set_default_timeout(4000)
        page.route('https://**/*',lambda r:r.abort())
        page.add_init_script(f"""localStorage.setItem('rico.attendance','["340540","340541","485639","463462","463463","280076","280077","436800","436801","497853","497854","405473"]')
localStorage.setItem('rico.theme','{theme}')
localStorage.setItem('rico.lang','{lang}')""")
        page.goto(os.getenv('RICO_TEST_URL','http://127.0.0.1:38680')+'/stats')
        page.locator('.gapList a[href$="340540"]').first.wait_for(state='attached')
        assert not page.locator('.gapList a[href$="436800"]').count()
        page.locator('.visitTabs button').last.click()
        page.locator('.visitCalendar').wait_for()
        assert not page.locator('.gapList').is_visible()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        titles=page.locator('.visitTitle')
        total=titles.count()
        page.locator('[data-period="2025"]').last.click()
        assert titles.count()==3
        page.locator('[data-period="2025-10"]').click()
        assert titles.count()==2
        assert '2025-10' in page.locator('.visitHeading').inner_text()
        page.locator('.visitHeading button').click()
        assert titles.count()==total
        page.locator('[data-period="2023"]').first.click()
        assert titles.count()==1
        page.locator('[data-period="2023"]').first.click()
        assert titles.count()==total
        for offset in (0,450):
            page.evaluate('y=>window.scrollTo({top:y,behavior:"instant"})',offset)
            assert page.evaluate('scrollY')==offset
            assert page.locator('.backgroundBird').evaluate("""bird=>{
                const [a,b]=Array.from(bird.querySelectorAll('circle'),eye=>eye.getBoundingClientRect())
                const offset=bird.getBoundingClientRect().width * (8.6/160) * 1.5 / Math.SQRT2
                return Math.abs((a.left+b.right)/2-innerWidth/2-offset)<1 &&
                       Math.abs((a.top+b.bottom)/2-innerHeight/2+offset)<1 &&
                       getComputedStyle(bird).pointerEvents==='none'
            }""")
        if width==390:
            page.locator('.visitTabs').evaluate('e=>e.scrollIntoView()')
            page.screenshot(path='../footprints.png')
        page.locator('select[aria-label=Year]').first.select_option('2023')
        assert page.locator('.visits .metrics strong').all_inner_texts()==['1','2','1']
        assert page.locator('.visitTitle').count()==1
        assert page.locator('.visitCalendar tr:last-child td').nth(6).inner_text()=='2'
        assert not page.locator('.visits details, .visits > button').count()
        assert page.locator('.visitCalendar').evaluate('t=>t.offsetWidth>=t.parentElement.clientWidth*0.95')
        page.locator('select[aria-label=Year]').first.select_option('2021')
        assert page.locator('.visitTitle').count()==1
        page.locator('select[aria-label=Year]').first.select_option('2023')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.locator('.visitTabs button').first.click()
        assert page.locator('.gapList').is_visible()
        page.locator('.yearcard > button').first.click()
        field=page.locator('.cardName input')
        image=page.locator('.cardImage')
        original=image.get_attribute('src')
        field.fill('Test 名')
        page.wait_for_function("src=>document.querySelector('.cardImage').src!==src",arg=original)
        field.fill('')
        page.wait_for_function("src=>document.querySelector('.cardImage').src===src",arg=original)
        print(width,lang,'OK')
        page.close()
