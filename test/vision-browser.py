"""Verify visible source fidelity and clipping checks in the same Chromium engine as rendering."""
import asyncio,pathlib
from playwright.async_api import async_playwright

async def main():
    script=(pathlib.Path(__file__).resolve().parent.parent/'preview/vision-inspection.js').read_text()
    cases=[
        ('visible exact Arabic','<p>فَإِنَّ مَعَ الْعُسْرِ يُسْرًا</p><p>Keep <strong>exact</strong> wording.</p>',{},['فَإِنَّ مَعَ الْعُسْرِ يُسْرًا','Keep exact wording.'],False),
        ('partial word is insufficient','<p>Keep wrong wording</p>',{},['Keep exact wording'],True),
        ('hidden source text','<p style="display:none">Required words</p>',{},['Required words'],True),
        ('transparent ancestor','<div style="opacity:0"><p>Required words</p></div>',{},['Required words'],True),
        ('off-canvas text','<p style="position:absolute;top:210px">Required words</p>',{},['Required words'],True),
        ('clipped by inner card','<div style="height:10px;overflow:hidden"><p style="font-size:40px">Required words</p></div>',{},['Required words'],True),
        ('CSS casing preserves source','<p style="text-transform:uppercase">Keep exact wording</p>',{},['Keep exact wording'],False),
    ]
    async with async_playwright() as p:
        browser=await p.chromium.launch(channel='chrome',headless=True)
        page=await browser.new_page()
        for name,html,_,values,rejected in cases:
            await page.set_content(f'<style>*{{box-sizing:border-box;margin:0}}#slide{{position:relative;width:400px;height:200px;overflow:hidden}}</style><section id="slide">{html}</section>')
            issues=await page.evaluate(f'({script})', [{'selector':'#slide','values':values}])
            assert bool(issues)==rejected,(name,issues)
        await page.set_content('<style>*{margin:0}#slide{position:relative;width:400px;height:200px}h1{position:absolute;left:100px;top:100px;width:200px;text-align:center;font:20px sans-serif}</style><section id="slide"><h1>Reference title</h1></section>')
        issues=await page.evaluate(f'({script})',[{'selector':'#slide','values':['Reference title'],'anchors':[{'label':'headline','value':'Reference title','x':25,'y':10,'width':50,'alignment':'center'}]}])
        assert any('anchor' in issue for issue in issues),'A readable title moved far from its source position must be rejected'
        fit_script=(pathlib.Path(__file__).resolve().parent.parent/'preview/kajian-title-fit.js').read_text()
        sizes=[]
        for title in ['Menjaga Hati','Menjaga Hati dan Lisan Ketika Menghadapi Ujian Kehidupan']:
            await page.set_content(f'<style>*{{margin:0}}#slide{{position:relative;width:1080px;height:1350px}}h1{{position:absolute;left:270px;top:160px;font:100px/1.05 Georgia}}</style><section id="slide"><h1 data-kajian-title>{title}</h1></section>')
            issues=await page.evaluate(f'({fit_script})',[{'selector':'#slide','titleFit':{'x':25,'y':160/1350*100,'width':50,'height':32,'rotation':0,'alignment':'center'}}])
            assert not issues,(title,issues)
            geometry=await page.locator('h1').evaluate('(el)=>({size:parseFloat(getComputedStyle(el).fontSize),x:el.offsetLeft,y:el.offsetTop,w:el.clientWidth,h:el.clientHeight,sw:el.scrollWidth,sh:el.scrollHeight})')
            assert geometry['x']==270 and geometry['y']==160,'Fitting must preserve the title anchor'
            assert geometry['sw']<=geometry['w']+1 and geometry['sh']<=geometry['h']+1,(title,geometry)
            sizes.append(geometry['size'])
        assert sizes[0]>100 and sizes[0]>sizes[1],sizes
        await page.set_content((pathlib.Path(__file__).resolve().parent.parent/'preview/dakwah-type.html').read_text(encoding='utf8'))
        await page.evaluate('window.__attDakwahType&&window.__attDakwahType()')
        for selector,limit in [('h1',96),('h1 span',96),('.copy',32),('.dv-arab',50)]:
            actual=await page.locator(selector).evaluate('(el)=>parseFloat(getComputedStyle(el).fontSize)')
            assert actual<=limit,(selector,actual,limit)
        assert await page.locator('.small').evaluate('(el)=>getComputedStyle(el).fontSize')=='24px'
        assert await page.locator('.dv-head-name').evaluate('(el)=>getComputedStyle(el).fontSize')=='15px'
        assert await page.locator('h1').evaluate('(el)=>el.offsetLeft')==80
        await page.evaluate('window.__attDakwahType&&window.__attDakwahType()')
        assert await page.locator('h1').evaluate('(el)=>getComputedStyle(el).fontSize')=='96px','Repeated rendering must not keep shrinking type'
        await page.locator('.dv-slide').screenshot(path='preview/dakwah-type.png')
        await browser.close()
    print(f'{len(cases)+3} Chromium source-fidelity/title-fit cases and restrained Dakwah typography checks passed.')

asyncio.run(main())
