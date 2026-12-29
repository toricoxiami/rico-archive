from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    for width in (320,1100):
        page=b.new_page(viewport={'width':width,'height':900})
        page.set_default_timeout(3500)
        page.route('https://**/*',lambda r:r.abort())
        page.add_init_script("""localStorage.setItem('rico.attendance','["340540"]');localStorage.setItem('rico.lang','zh')""")
        url=Path('RicoArchive.html').resolve().as_uri()
        page.goto(url+'#/stats')
        page.locator('.visitTabs').wait_for()
        assert not page.locator('.maintenance,.archiveTotals').count()
        page.locator('.localTools summary').first.click()
        with page.expect_download():
            page.get_by_text('备份记录',exact=True).click()
        page.goto(url+'#/appearances')
        page.locator('.archiveTotals > button').click()
        assert 'filter=sets' in page.url
        page.locator('.archiveTotals summary').click()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.locator('.archiveTotals details button').first.click()
        assert 'filter=20' in page.url
        page.goto(url+'#/maintenance')
        page.locator('.maintenance textarea').first.fill('test')
        with page.expect_download():
            page.get_by_text('保存底稿',exact=True).click()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        print(width,'navigation OK')
        page.close()
