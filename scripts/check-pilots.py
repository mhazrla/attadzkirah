import asyncio,json,pathlib,sys
from playwright.async_api import async_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent
async def main():
    out=ROOT/'preview/pilots'
    results=[]
    async with async_playwright() as p:
        browser=await p.chromium.launch(channel='chrome',headless=True)
        page=await browser.new_page(viewport={'width':1080,'height':1920})
        expected=json.loads((out/'expected.json').read_text(encoding='utf-8'))
        for file in sorted(out.glob('*.html')):
            if file.name=='index.html': continue
            if sys.argv[1:] and file.stem not in sys.argv[1:]: continue
            await page.goto(file.as_uri())
            await page.evaluate('document.fonts.ready')
            report=await page.evaluate((out/'check.js').read_text())
            if report['problems'] and not file.stem.startswith('overflow'):
                print(await page.evaluate("[...document.querySelectorAll('[data-region]')].filter(e=>e.scrollHeight>e.clientHeight+2||e.scrollWidth>e.clientWidth+2).map(e=>({slide:e.closest('[data-slide]').dataset.slide,region:e.dataset.region,h:e.clientHeight,sh:e.scrollHeight,children:[...e.querySelectorAll('*')].map(c=>({cls:c.className,h:c.clientHeight,fs:getComputedStyle(c).fontSize,lh:getComputedStyle(c).lineHeight}))}))"))
            expect_failure=file.stem.startswith('overflow')
            for i,el in enumerate(await page.query_selector_all('[data-template]')):
                if not expect_failure:
                    content=' '.join((await el.evaluate("e => [...e.querySelectorAll('[data-copy]')].map(n => n.textContent).join(' ')")).split())
                    values=expected['wood'][i] if file.stem.startswith('wood') else expected['mist']
                    for value in values:
                        assert ' '.join(value.split()) in content,(file.name,value)
                await el.screenshot(path=str(out/f'{file.stem}-{i}.png'))
            assert bool(report['problems'])==expect_failure,(file.name,report)
            results.append({'file':file.name,**report})
        if not sys.argv[1:]:
            await page.set_viewport_size({'width':1440,'height':1280})
            await page.goto((out/'index.html').as_uri())
            cards=''.join(f'<figure><figcaption>{name} {ratio} / {label}</figcaption><img src="{folder}/{name}-{ratio}-0.png"></figure>' for ratio in ['ig','tiktok'] for name in ['wood','mist'] for folder,label in [('../pilots-before-v3','sebelum'),('.','revisi')])
            await page.evaluate('(cards)=>document.body.innerHTML=\'<style>body{margin:0;padding:0;background:#e8e9e5;font:16px system-ui}.sheet{display:grid;grid-template-columns:repeat(4,360px)}figure{margin:0}figcaption{padding:10px}img{display:block;width:360px;height:auto}</style><main class="sheet">\'+cards+\'</main>\'',cards)
            await page.evaluate('Promise.all([...document.images].map(i=>i.decode()))')
            await page.screenshot(path=str(out/'comparison-360.png'),full_page=True)
        await browser.close()
    (out/'report.json').write_text(json.dumps(results,indent=2))
    print(json.dumps(results,indent=2))
asyncio.run(main())
