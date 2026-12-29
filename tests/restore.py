import json
from pathlib import Path
from playwright.sync_api import sync_playwright

url=Path('RicoArchive.html').resolve().as_uri()+'#/stats'
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome')
    def open_records(ids):
        page=browser.new_page(locale='ja-JP')
        page.set_default_timeout(5000)
        page.route('https://**/*',lambda route:route.abort())
        page.add_init_script('if(!localStorage.getItem("rico.attendance"))localStorage.setItem("rico.attendance",JSON.stringify('+json.dumps(ids)+'))')
        page.goto(url)
        page.locator('.localTools > summary').click()
        return page
    source=open_records(['463462','463463'])
    with source.expect_download() as dl:
        source.get_by_role('button',name='バックアップ',exact=True).click()
    payload=dl.value.path().read_bytes()
    info=json.loads(payload)
    assert info['count']==2 and set(info)=={'format','version','createdAt','count','ids'}
    dest=open_records(['280076','463462'])
    dest.locator('.transfer > summary').click()
    def records():
        return dest.evaluate("JSON.parse(localStorage.getItem('rico.attendance'))")
    def upload(data):
        dest.locator('.transfer input[type=file]').set_input_files(dict(name='test.json',mimeType='application/json',buffer=data))
    before=records()
    upload(payload)
    dest.locator('.confirm-merge').wait_for()
    assert records()==before
    dest.locator('.confirm-merge').click()
    assert records()==before+['463463']
    dest.reload()
    assert records()==before+['463463']
    dest.locator('.localTools > summary').click()
    dest.locator('.transfer > summary').click()
    dest.locator('.undo-merge').click()
    assert records()==before
    upload(json.dumps(dict(info,count=99)).encode())
    dest.get_by_text('形式・バージョン・件数',exact=False).wait_for()
    assert records()==before
    browser.close()
print('Isolated export, preview, merge, reload, undo and invalid file OK')
