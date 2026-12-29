"""Run after npm run preview in an isolated copy. No existing browser profile."""
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
from playwright.sync_api import sync_playwright, expect

root = Path('RicoArchive.html').resolve().as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    for width in (360, 1100):
        page = browser.new_page(offline=True, viewport={'width': width, 'height': 850})
        errors, requests = [], []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('request', lambda r: requests.append(r.url) if r.url.startswith('http') else None)
        page.goto(root + '#/appearances?view=month&month=2024-02&year=2024')
        dates = page.locator('.calGrid > :is(button,span)')
        filters = page.locator('.liveFilters select')
        tabs = page.locator('.calTabs button')
        rows = page.locator('a.row')
        expect(dates).to_have_count(29)
        expect(filters.nth(1)).to_have_value('2024')
        page.locator('.calNav button').last.click()
        page.reload()
        expect(dates).to_have_count(31)
        expect(page.locator('.calJump select')).to_have_value('2024-03')
        page.goto(root + '#/appearances/435518')
        page.locator('.venueLink').click()
        expect(rows).to_have_count(8)
        expect(filters.nth(2)).to_have_value('三越劇場')
        page.reload()
        expect(rows).to_have_count(8)
        tabs.last.click()
        expect(page.locator('.calYear')).to_have_count(1)
        page.locator('.calMonths button').nth(10).click()
        expect(page.locator('.calJump select')).to_have_value('2025-11')
        page.reload()
        expect(page.locator('.calGrid button')).to_have_count(5)
        expect(filters.nth(2)).to_have_value('三越劇場')
        page.evaluate("""localStorage.setItem('rico.attendance','["435518"]')""")
        page.reload()
        scope = page.locator('.calScope button')
        scope.click()
        expect(page.locator('.calGrid button')).to_have_count(1)
        assert parse_qs(urlsplit(page.url).fragment.partition('?')[2]) == {
            'view':['month'], 'month':['2025-11'], 'venue':['三越劇場']}
        page.reload()
        expect(scope).to_have_attribute('aria-pressed','false')
        expect(page.locator('.calGrid button')).to_have_count(5)
        tabs.first.click()
        expect(rows).to_have_count(8)
        assert page.evaluate("localStorage.getItem('rico.attendance')") == '["435518"]'
        assert not errors and not requests, (errors, requests)
        print(width, 'offline month, venue, reload and local-only scope OK')
        page.close()
    browser.close()
