from playwright.sync_api import sync_playwright

# Static brand artwork only. No browser profile, records or remote assets.
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome')
    page=browser.new_page(viewport={'width':1200,'height':630})
    page.set_content('''<!doctype html><html lang="ja"><meta charset="utf-8">
<style>
body{height:100vh;margin:0;overflow:hidden;background:linear-gradient(120deg,#8d3349,#451122);color:#fff2dc;font:600 26px "Yu Gothic",sans-serif}
main{position:absolute;inset:36px;border:1px solid #efbc8970;padding:48px}
header,footer{letter-spacing:5px;color:#ffd29f;font:600 20px Arial}
h1{font:italic 100px/.93 Georgia,serif;margin:55px 0 32px;letter-spacing:-3px}
footer{position:absolute;bottom:44px;letter-spacing:2px}
aside{position:absolute;left:692px;top:20px;width:590px;height:590px;border-radius:50%;background:repeating-radial-gradient(#0000 0 5px,#ffd9af24 6px 7px),conic-gradient(#141017,#504249,#100d12,#2c2027,#100d12,#51404b,#141017);box-shadow:-15px 25px 55px #1b030970;display:grid;place-items:center}
b{display:grid;place-items:center;background:#eebd8f;color:#661930;border-radius:50%;width:208px;height:208px;font:145px Georgia}
</style><main><header>UNOFFICIAL　 /　 FAN ARCHIVE</header>
<h1>RICO<br>ARCHIVE</h1>佐々木李子さんの楽曲とライブの記録
<footer>riconotorico.live</footer></main><aside><b>✦</b></aside>''')
    page.screenshot(path='public/rico-share.png')
    browser.close()
