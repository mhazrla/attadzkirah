"""Check actual local outage HTML from test/capacity.ts in Chromium."""
import asyncio,pathlib
from playwright.async_api import async_playwright

ROOT=pathlib.Path(__file__).resolve().parent.parent

async def main():
    inspect=(ROOT/'preview/vision-inspection.js').read_text()
    samples=[('dakwah','[data-slide="ig-1"]',['Menjaga Hati','Kalimat asli dari pengguna.']),
             ('kajian','#kajian-poster',['Menjaga Hati','Ustadz Contoh','8 Desember 2026','Ba’da Maghrib','Masjid Contoh','Call Center','Rekening Infaq'])]
    async with async_playwright() as p:
        browser=await p.chromium.launch(channel='chrome',headless=True)
        page=await browser.new_page(viewport={'width':1080,'height':1920})
        async def offline(route):
            if route.request.url.startswith(('http://','https://')):
                raise AssertionError('Capacity rendering must not need network resources: '+route.request.url)
            await route.continue_()
        await page.route('**/*',offline)
        for name,selector,values in samples:
            await page.set_content((ROOT/f'preview/capacity/{name}.html').read_text(encoding='utf8'))
            await page.evaluate('document.fonts.ready.then(()=>true)')
            await page.evaluate('window.__attAutoFit&&window.__attAutoFit()')
            issues=await page.evaluate('('+inspect+')',[{'selector':selector,'values':values}])
            assert not issues,(name,issues)
            if name=='kajian':assert await page.locator('.kj-logo-img').count()==4
            await page.locator(selector).screenshot(path=str(ROOT/f'preview/capacity/{name}.png'))
        await browser.close()
    print('Both capacity fallback pages render visible source content without clipping or remote calls.')

asyncio.run(main())
