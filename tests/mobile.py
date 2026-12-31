from urllib.parse import urlsplit,parse_qs
from pathlib import Path
from playwright.sync_api import sync_playwright

url=Path('RicoArchive.html').resolve().as_uri()
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome')
    for width,theme in zip([320,360,390,430],['wine','blue','gold','reversi']):
        page=browser.new_page(viewport={'width':width,'height':800},is_mobile=True,has_touch=True,locale='ja-JP')
        page.set_default_timeout(4000)
        page.route('https://**/*',lambda r:r.abort())
        page.add_init_script(f'''localStorage.setItem('rico.attendance','["463462","463463","280076"]')
        localStorage.setItem('rico.theme','{theme}')
        window.captions=[]
        const draw=CanvasRenderingContext2D.prototype.fillText
        CanvasRenderingContext2D.prototype.fillText=function(s,...args){{captions.push(s);return draw.call(this,s,...args)}}
        Object.defineProperty(navigator,'clipboard',{{value:{{writeText:async s=>{{if(window.fail)throw Error();window.result=s}}}}}})
        ''')
        page.goto(url+'#/stats')
        card=page.locator('.yearcard')
        card.locator('button').first.click()
        card.locator('summary').click()
        area=card.locator('textarea')
        assert '佐々木李子' in area.input_value()
        assert area.input_value().count('https://')==1
        assert '\nhttps://riconotorico.live/\n#佐々木李子' in area.input_value()
        share=card.locator('.shareIntent')
        assert not share.locator('a').count()
        share.locator('input').check()
        link=share.locator('a')
        u=urlsplit(link.get_attribute('href'))
        assert (u.scheme,u.netloc,u.path)==('https','x.com','/intent/tweet')
        assert parse_qs(u.query)=={'text':[area.input_value()]}
        assert link.get_attribute('rel')=='noopener noreferrer'
        assert all(x not in area.input_value() for x in ['463462','463463','280076','?', '2021-06'])
        card.locator('.chartTabs button').nth(1).click()
        page.wait_for_function("captions.includes('聴けた割合 TOP 10')")
        copy=card.locator('details button')
        copy.click()
        assert page.evaluate('result')==area.input_value()
        page.evaluate('window.fail=true')
        copy.click()
        assert area.evaluate('a=>a.selectionEnd===a.value.length && a.selectionStart===0')
        for i,w in enumerate([1080,1080,1600]):
            card.locator('.switches button').nth(i).click()
            page.wait_for_function("w=>document.querySelector('.cardImage').naturalWidth===w",arg=w)
        card.locator('.chartTabs button').last.click()
        page.wait_for_function("captions.includes('ライブの軌跡')")
        assert card.evaluate('a=>a.scrollWidth<=a.clientWidth+1'),width
        with page.expect_download() as d:
            card.get_by_text('PNG画像を保存').click()
        assert 'journey-wide.png' in d.value.suggested_filename
        assert d.value.path().read_bytes()[:4]==bytes([137,80,78,71])
        page.get_by_text('初めて聴いた曲がある公演のみ').click()
        assert page.locator('.liveStep').count()>0
        assert page.locator('.liveStep:not(:has(summary b))').count()==0
        page.locator('.liveStep summary').first.click()
        assert page.locator('.liveStep details[open]').first.evaluate('a=>a.scrollWidth<=a.clientWidth+1')
        page.goto(url+'#/works/39')
        history=page.locator('.songHistory')
        history.locator('button').last.click()
        history.locator('input').check()
        assert history.locator('.row').count()==0
        history.locator('input').uncheck()
        assert history.locator('.row').count()>0
        page.goto(url+'#/appearances/280076')
        form=page.locator('details.gapList')
        form.locator('summary').click()
        form.locator('select').select_option('1')
        assert form.locator('textarea').input_value().startswith('編曲・共演者')
        form.locator('button').click()
        assert form.locator('textarea').evaluate('a=>a.selectionEnd===a.value.length')
        assert form.evaluate('a=>a.scrollWidth<=a.clientWidth+1')
        print(width,theme,'OK')
        page.close()
    browser.close()
