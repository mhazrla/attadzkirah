"""Render JPEG thumbnails into worker/public/styles/<style>.jpg for specified preview pages."""
import asyncio
import pathlib
import sys

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PREVIEW = ROOT / "preview"
STYLES_DIR = ROOT / "worker" / "public" / "styles"


async def main() -> None:
    targets = sys.argv[1:] or ["editorial", "storytelling"]
    STYLES_DIR.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel="chrome", headless=True)
        page = await browser.new_page(viewport={"width": 1080, "height": 1920})
        for name in targets:
            html_path = PREVIEW / f"{name}.html"
            if not html_path.exists():
                print(f"Skipping missing {html_path}")
                continue
            await page.goto(html_path.as_uri(), wait_until="load")
            await page.evaluate("document.fonts.ready.then(() => true)")
            await page.evaluate("new Promise(r => requestAnimationFrame(() => r(true)))")
            el = await page.query_selector("[data-slide=ig-1]")
            if el is None:
                print(f"Missing [data-slide=ig-1] in {name}.html")
                continue
            out_path = STYLES_DIR / f"{name}.jpg"
            await el.screenshot(path=str(out_path), type="jpeg", quality=88)
            print(f"Saved {out_path.relative_to(ROOT)}")
        await browser.close()


if __name__ == "__main__":
    asyncio.run(main())
