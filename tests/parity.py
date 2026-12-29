# Production build on loopback and the self-contained offline file. No outbound requests.
from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess, time, urllib.request, base64
from urllib.parse import urljoin

base='http://127.0.0.1:38724'
cli=subprocess.check_output(['node','-p',"require.resolve('next/dist/bin/next')"],text=True).strip()
server=subprocess.Popen(['node',cli,'start','-H','127.0.0.1','-p','38724'],stdout=subprocess.DEVNULL)
try:
    for i in range(60):
        if server.poll() is not None:
            raise RuntimeError('Next did not start')
        try:
            with urllib.request.urlopen(base,timeout=1):
                break
        except OSError:
            time.sleep(.25)
    expected=Path('app/icon.svg').read_bytes()
    cards={}
    with sync_playwright() as p:
        browser=p.chromium.launch(channel='chrome',args=['--disable-accelerated-2d-canvas'])
        for entry in [Path('RicoArchive.html').resolve().as_uri()+'#',base]:
            page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,locale='ja-JP')
            page.set_default_timeout(6000)
            page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(('file:',base+'/','data:')) else r.abort())
            page.add_init_script('''window.labels=[]
            const proto=CanvasRenderingContext2D.prototype,draw=proto.fillText,start=proto.createLinearGradient
            proto.createLinearGradient=function(...args){window.labels=[];return start.apply(this,args)}
            proto.fillText=function(...args){window.labels.push([this.font,this.fillStyle,...args]);return draw.apply(this,args)}
            localStorage.setItem('rico.attendance','["497853","280076"]')''')
            page.goto(entry+'/stats')
            page.wait_for_selector('.yearcard')
            for selector,attr in [('.logo img','src'),('link[rel=icon]','href')]:
                src=page.locator(selector).first.get_attribute(attr)
                if entry==base:
                    href=urljoin(base,src)
                    assert href.startswith(base+'/')
                    assert page.request.get(href).body()==expected
                else:
                    assert base64.b64decode(src.split(',')[1])==expected
            page.locator('select[aria-label=Year]').select_option('2026')
            card=page.locator('.yearcard')
            card.locator('button').first.click()
            card.locator('summary').click()
            pick=card.locator('select')
            card.locator('.shareIntent input').check()
            pick.first.select_option('2021')
            assert page.locator('select[aria-label=Year]').input_value()=='2021'
            pick.last.select_option('bandori')
            assert not card.locator('canvas,.shareIntent a').count()
            page.locator('.playChart select').first.select_option('rico')
            assert pick.last.input_value()=='rico'
            assert '14' in card.locator('textarea').input_value()
            assert not card.locator('.shareIntent a').count()
            with page.expect_download() as download:
                card.locator('button').filter(has_text='PNG').click()
            assert download.value.suggested_filename=='My-RICO-2021-rico-top-portrait.png'
            assert card.evaluate("a=>a.scrollWidth<=a.clientWidth+1")
            assert card.locator('canvas').evaluate("c=>c.getContext('2d').getImageData(804,200,1,1).data[0]===255")
            pick.last.select_option('')
            pick.first.select_option('2026')
            card.locator('summary').click()
            for lang in ['zh','en','ja']:
                page.locator('.settings select').first.select_option(lang)
                page.wait_for_function('l=>document.documentElement.lang.startsWith(l)',arg=lang)
                assert not card.locator('.shareIntent a').count()
                card.locator('.shareIntent input').check()
                for theme in ['wine','blue','gold','reversi']:
                    page.locator('.settings select').nth(1).select_option(theme)
                    page.wait_for_function('t=>document.documentElement.dataset.theme===t',arg=theme)
                    for i in range(3):
                        card.locator('.chartTabs button').nth(i).click()
                        page.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))')
                        state=(card.locator('textarea').input_value(),card.locator('ol').all_text_contents(),card.locator('.cardImage').get_attribute('src'),page.evaluate('window.labels'))
                        assert state[2].startswith('data:image/png') and '2026' in state[0]
                        key=(lang,theme,i)
                        if entry==base:
                            assert state[:2]==cards[key][:2],key
                            assert state[3]==cards[key][3],(key,[(a,b) for a,b in zip(state[3],cards[key][3]) if a!=b][:3])
                            if state[2]!=cards[key][2]:
                                diff=page.evaluate('''async src=>{
                                    const c=document.querySelector('.yearcard canvas'),ctx=c.getContext('2d')
                                    const a=ctx.getImageData(0,0,c.width,c.height).data
                                    const img=new Image(); img.src=src; await img.decode()
                                    const d=document.createElement('canvas');d.width=c.width;d.height=c.height
                                    const g=d.getContext('2d');g.drawImage(img,0,0)
                                    const b=g.getImageData(0,0,c.width,c.height).data
                                    let peak=0,total=0
                                    for(let i=0;i<a.length;i++){let x=Math.abs(a[i]-b[i]);peak=Math.max(peak,x);total+=x}
                                    return [peak,total/a.length]
                                }''',cards[key][2])
                                print(key,diff)
                                assert diff[1]<0.1,key
                        else:
                            cards[key]=state
            assert len(set(s[2] for s in cards.values()))==36
            assert page.locator('.liveStep').count()==1
            page.goto(entry+'/works/39')
            h=page.locator('.songHistory')
            h.locator('input').check()
            assert h.locator('.row').count()==2  # Both fixtures include Departure (39).
            assert '✓' in h.inner_text() and '佐々木李子 × 青山なぎさ' in h.inner_text() and 'Orchestra Ver.' in h.inner_text()
            page.goto(entry+'/appearances/497853')
            form=page.locator('details.gapList')
            form.locator('summary').click()
            form.locator('select').select_option('1')
            assert '497853' in form.locator('textarea').input_value()
            assert form.locator('a[title="Google Forms"]').count()==1
            page.close()
            print('Entry OK',entry==base)
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)
