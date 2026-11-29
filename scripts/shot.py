"""Screenshot every slide of every preview page with the locally installed Chrome."""
import asyncio
import pathlib
import sys

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PREVIEW = ROOT / "preview"
OUT = PREVIEW / "shots"


async def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    pages = sorted(PREVIEW.glob("*.html"))
    if not pages:
        sys.exit("no preview/*.html found; run: npx tsx scripts/preview.ts")

    async with async_playwright() as p:
        browser = await p.chromium.launch(channel="chrome", headless=True)
        page = await browser.new_page(viewport={"width": 1080, "height": 1920})
        for path in pages:
            await page.goto(path.as_uri(), wait_until="load")
            await page.evaluate("document.fonts.ready.then(() => true)")
            await page.evaluate("new Promise(r => requestAnimationFrame(() => r(true)))")
            slides = await page.query_selector_all("[data-slide]")
            for slide in slides:
                name = await slide.get_attribute("data-slide")
                target = OUT / f"{path.stem}-{name}.png"
                await slide.screenshot(path=str(target))
                print(target.relative_to(ROOT))
        await browser.close()


if __name__ == "__main__":
    asyncio.run(main())
