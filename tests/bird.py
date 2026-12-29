from pathlib import Path
from playwright.sync_api import sync_playwright
import sys

with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome')
    page=browser.new_page(has_touch=True,locale='zh-CN')
    page.set_default_timeout(4000)
    page.route('https://**/*',lambda r:r.abort())
    page.goto(sys.argv[1] if len(sys.argv)>1 else Path('RicoArchive.html').resolve().as_uri())
    bird=page.locator('button.ricoBird')
    for width in [320,375,768,1100]:
        page.set_viewport_size(dict(width=width,height=840))
        for theme in ['gold','blue','reversi','wine']:
            page.locator('.settings select').last.select_option(theme)
            page.wait_for_function('x=>document.documentElement.dataset.theme===x',arg=theme)
            assert bird.evaluate('''b=>{
                const r=b.getBoundingClientRect(),s=getComputedStyle(b)
                return r.width>=44&&r.height>=44&&s.backgroundColor==='rgba(0, 0, 0, 0)'&&
                [...document.querySelectorAll('.hero .copy a,.hero .copy input,.hero .copy button,.lookupNote')].every(x=>{
                 let a=x.getBoundingClientRect();return a.right<=r.left||a.bottom<=r.top||a.left>=r.right})
            }'''),(width,theme)
        if len(sys.argv)>2 and width in [375,1100]:
            page.locator('.hero').screenshot(path=str(Path(sys.argv[2])/f'motto-{width}.png'))
    for lang in ['ja','en','zh']:
        page.locator('.settings select').first.select_option(lang)
        for key,pose in [('tap','hop'),('Enter','tilt'),('Space','flap')]:
            if key=='tap':bird.tap()
            else:bird.press(key)
            page.wait_for_selector('[data-pose='+pose+']')
            assert bird.evaluate('e=>e.getAnimations({subtree:true}).length>=2')
    page.emulate_media(reduced_motion='reduce')
    bird.click()
    assert bird.evaluate("b=>b.getAnimations({subtree:true}).every(x=>x.animationName==='birdReply')")
    browser.close()
    print('Bird interactions, themes, responsive spacing and reduced motion OK')
