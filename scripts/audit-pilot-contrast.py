"""Measure text contrast against the actual composed photo, not a nominal CSS background."""
import asyncio, io, json, pathlib, re
from PIL import Image
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'preview/pilots'

def luminance(rgb):
    channels = [v / 255 for v in rgb]
    channels = [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in channels]
    return sum(v * weight for v, weight in zip(channels, [.2126, .7152, .0722]))

def contrast(a, b):
    a, b = sorted([luminance(a), luminance(b)])
    return (b + .05) / (a + .05)

async def main():
    reports = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel='chrome', headless=True)
        page = await browser.new_page(viewport={'width':1080, 'height':1920})
        for name in ['wood-ig','mist-ig','dense-ig','wood-tiktok','mist-tiktok']:
            await page.goto((OUT / f'{name}.html').as_uri())
            await page.evaluate('document.fonts.ready')
            await page.evaluate((OUT / 'check.js').read_text())
            for canvas in await page.query_selector_all('[data-template]'):
                # Read the glyph interiors from one image and the unobscured photo from another.
                visible = Image.open(io.BytesIO(await canvas.screenshot())).convert('RGB')
                copies = await canvas.evaluate("e => {const box=e.getBoundingClientRect();return [...e.querySelectorAll('[data-copy]')].map(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return {label:n.dataset.copy,color:s.color,size:parseFloat(s.fontSize),x:r.x-box.x,y:r.y-box.y,w:r.width,h:r.height}})}")
                await canvas.evaluate("e=>e.querySelectorAll('[data-copy]').forEach(n=>n.style.visibility='hidden')")
                photo = Image.open(io.BytesIO(await canvas.screenshot())).convert('RGB')
                await canvas.evaluate("e=>e.querySelectorAll('[data-copy]').forEach(n=>n.style.visibility='')")
                for copy in copies:
                    rgb = tuple(map(int, re.findall(r'\d+', copy['color'])[:3]))
                    samples=[]
                    for y in range(max(0,int(copy['y'])), min(visible.height,int(copy['y']+copy['h'])),2):
                        for x in range(max(0,int(copy['x'])), min(visible.width,int(copy['x']+copy['w'])),2):
                            if max(abs(a-b) for a,b in zip(visible.getpixel((x,y)),rgb)) <= 8:
                                samples.append(contrast(rgb,photo.getpixel((x,y))))
                    floor = 3 if copy['size'] >= 54 else 4.5
                    minimum = min(samples) if samples else 0
                    reports.append({'file':name,'slide':await canvas.get_attribute('data-slide'),'text':copy['label'],'fontPx':copy['size'],'minimum':round(minimum,2),'required':floor,'pass':minimum>=floor})
        await browser.close()
    (OUT / 'contrast.json').write_text(json.dumps(reports,indent=2))
    failures=[r for r in reports if not r['pass']]
    print(json.dumps({'textBlocks':len(reports),'failures':failures},indent=2))
    assert not failures

asyncio.run(main())
