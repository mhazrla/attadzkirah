"""Offline layout diagnostics for a real saved Vision design and random local photos."""
import argparse,asyncio,base64,copy,html,json,pathlib,random
from playwright.async_api import async_playwright
from PIL import Image,ImageStat

ROOT=pathlib.Path(__file__).resolve().parent.parent
OUT=ROOT/'preview/layout'

async def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--seed',type=int,default=None,help='Repeat the same random background selection')
    parser.add_argument('--spacing',choices=['original','compact','compare'],default='original')
    args=parser.parse_args()
    seed=args.seed if args.seed is not None else random.SystemRandom().randrange(1_000_000)
    rng=random.Random(seed)
    photos=sorted((ROOT/'worker/public/kajian-bg').glob('*.jpg'))
    def upper_luminance(path):
        with Image.open(path) as image:
            means=ImageStat.Stat(image.convert('RGB').crop((0,0,image.width,image.height//3))).mean
            return sum(a*b for a,b in zip(means,(.2126,.7152,.0722)))
    light=[path for path in photos if upper_luminance(path)>=120]
    first=rng.choice(light or photos)
    others=[path for path in photos if path!=first]
    dark=[path for path in others if upper_luminance(path)<120]
    backgrounds=[first,rng.choice(dark or others)]
    source=(OUT/'source.html').read_text(encoding='utf8')
    fit=(OUT/'fit.js').read_text()
    inspect=(OUT/'inspect.js').read_text()
    cases=json.loads((OUT/'cases.json').read_text(encoding='utf8'))
    results=[]
    modes=['original','compact'] if args.spacing=='compare' else [args.spacing]
    async with async_playwright() as p:
        browser=await p.chromium.launch(channel='chrome',headless=True)
        page=await browser.new_page(viewport={'width':1080,'height':1920})
        blocked=[]
        async def offline(route):
            if route.request.url.startswith(('http://','https://')):
                blocked.append(route.request.url)
                await route.abort()
            else:
                await route.continue_()
        await page.route('**/*',offline)
        for bg in backgrounds:
            uri='data:image/jpeg;base64,'+base64.b64encode(bg.read_bytes()).decode()
            for mode,case in [(mode,case) for mode in modes for case in cases]:
                await page.set_content(source.replace('{{BG_URL}}',uri),wait_until='load')
                inspection=copy.deepcopy(case['inspection'])
                if mode=='compact':
                    await page.add_style_tag(content=(OUT/'spacing.css').read_text())
                    await page.locator('#kajian-poster').evaluate('(el,tone)=>el.dataset.layoutTone=tone','light' if upper_luminance(bg)>=120 else 'dark')
                    inspection['titleFit'].update({'x':10,'y':13,'width':80,'height':31,'alignment':'center','rotation':0})
                    # This prototype intentionally rearranges the major zones.
                    inspection['anchors']=[{'label':'headline','value':case['title'],'x':10,'y':13,'width':80,'alignment':'center'}]
                # Source wording changes; geometry and typography come from the saved AI design.
                await page.locator('[data-kajian-title]').evaluate('(el,title)=>el.textContent=title',case['title'])
                await page.evaluate('document.fonts.ready.then(()=>true)')
                findings=await page.evaluate('('+fit+')',[inspection])
                if mode=='compact':
                    await page.evaluate('''() => {
                        const root=document.querySelector('#kajian-poster');
                        const box=el=>{const range=document.createRange();range.selectNodeContents(el);return range.getBoundingClientRect()};
                        const title=box(root.querySelector('[data-kajian-title]'));
                        const footer=box(root.querySelector('.footer-bar'));
                        const groups=['.speaker-block','.info-grid'].map(s=>root.querySelector(s));
                        const gap=(footer.top-title.bottom-groups.reduce((sum,el)=>sum+box(el).height,0))/3;
                        if(gap<48)return;
                        let next=title.bottom+gap;
                        for(const el of groups){
                            const bounds=box(el);
                            el.style.top=(el.offsetTop+next-bounds.top)+'px';
                            el.style.bottom='auto';
                            next+=bounds.height+gap;
                        }
                    }''')
                findings+=await page.evaluate('('+inspect+')',[inspection])
                geometry=await page.evaluate('''() => {
                    const root=document.querySelector('#kajian-poster'),title=root.querySelector('[data-kajian-title]');
                    const glyph=el=>{const range=document.createRange();range.selectNodeContents(el);return range.getBoundingClientRect().toJSON()};
                    const blocks=[title,root.querySelector('.speaker-block'),root.querySelector('.info-grid'),root.querySelector('.footer-bar')].map(glyph);
                    const gaps=blocks.slice(1).map((box,i)=>Math.max(0,box.top-blocks[i].bottom));
                    return {width:root.clientWidth,height:root.clientHeight,titleFont:parseFloat(getComputedStyle(title).fontSize),title:glyph(title),blocks,maxTextGap:Math.max(...gaps),
                        logos:[...root.querySelectorAll('.kj-logo-img')].map(el=>({loaded:el.complete&&el.naturalWidth>0,box:el.getBoundingClientRect().toJSON()})),
                        infaqColor:getComputedStyle(root.querySelector('[data-infaq-label]')).backgroundColor,
                        externalImages:[...document.images].filter(el=>!el.complete||!el.naturalWidth).length};
                }''')
                if len(geometry['logos'])!=4 or any(not logo['loaded'] or logo['box']['width']<16 or logo['box']['height']<16 for logo in geometry['logos']):
                    findings.append('Four visible, loaded branding logos are required')
                if geometry['externalImages']:
                    findings.append('An image did not load')
                for i in range(len(geometry['blocks'])-1):
                    if geometry['blocks'][i]['bottom']>geometry['blocks'][i+1]['top']+2:
                        findings.append('Adjacent text groups overlap')
                name=f'{bg.stem}-{mode}-{case["name"]}.png'
                await page.locator('#kajian-poster').screenshot(path=str(OUT/name))
                results.append({'file':name,'background':bg.name,'mode':mode,'title':case['title'],'case':case['name'],'findings':findings,**geometry})
        gallery='''<!doctype html><meta charset="utf-8"><title>Uji layout poster</title><style>
        *{box-sizing:border-box}body{margin:0;padding:24px;background:#e9e7e2;color:#202622;font:15px system-ui}
        h1{font-size:24px;margin:0 0 8px}p{margin:0 0 20px}main{display:grid;grid-template-columns:repeat(3,360px);gap:20px}
        figure{margin:0}img{width:360px;height:450px;display:block}figcaption{padding:10px 0;font-size:13px;max-width:360px}
        </style><h1>Uji layout — background lokal</h1><p>Data contoh. Desain AI tersimpan, tiga panjang judul, dua foto acak. Tanpa panggilan AI. Seed: '''+str(seed)+'''</p><main>'''
        for r in results:
            gallery+=f'<figure><a href="{r["file"]}"><img src="{r["file"]}"></a><figcaption>{html.escape(r["background"])} · {r["mode"]} · judul {r["titleFont"]:.1f}px · celah {r["maxTextGap"]:.0f}px · {len(r["findings"])} temuan</figcaption></figure>'
        gallery+='</main>'
        (OUT/'index.html').write_text(gallery,encoding='utf8')
        await page.set_viewport_size({'width':1188,'height':1250})
        await page.goto((OUT/'index.html').as_uri())
        await page.screenshot(path=str(OUT/'overview.png'),full_page=True)
        await browser.close()
    report={'seed':seed,'aiCalls':0,'networkRequestsBlocked':len(blocked),'results':results}
    (OUT/'report.json').write_text(json.dumps(report,indent=2,ensure_ascii=False),encoding='utf8')
    for r in results:
        print(f'{r["file"]}: {r["titleFont"]:.1f}px, gap {r["maxTextGap"]:.0f}px, {len(r["findings"])} findings')
    print('Preview: preview/layout/index.html; measurements: preview/layout/report.json')

if __name__=='__main__':
    asyncio.run(main())
