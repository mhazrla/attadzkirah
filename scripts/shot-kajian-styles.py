"""Render JPEG thumbnails into worker/public/kajian-styles/<style>.jpg."""
import asyncio
import pathlib
import sys

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PREVIEW = ROOT / "preview"
OUT_DIR = ROOT / "worker" / "public" / "kajian-styles"

DEFAULT_STYLES = [
    "midnight-lantern",
    "warm-mosque",
    "kitab-collage",
    "emerald-arch",
    "swiss-dakwah",
    "obsidian-gold",
    "tarbiyah-serif",
    "tabligh-script",
    "nuzul-minimal",
    "chalk-board",
    "sticker-bold",
    "grunge-book",
]


async def main() -> None:
    targets = sys.argv[1:] or DEFAULT_STYLES
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel="chrome", headless=True)
        page = await browser.new_page(viewport={"width": 1080, "height": 1920})
        for name in targets:
            html_path = PREVIEW / f"kajian-{name}.html"
            if not html_path.exists():
                print(f"Skipping missing {html_path}")
                continue
            await page.goto(html_path.as_uri(), wait_until="load")
            await page.evaluate("document.fonts.ready.then(() => true)")
            await page.evaluate("new Promise(r => requestAnimationFrame(() => r(true)))")
            el = await page.query_selector("#kajian-ig")
            if el is None:
                print(f"Missing #kajian-ig in kajian-{name}.html")
                continue
            out_path = OUT_DIR / f"{name}.jpg"
            await el.screenshot(path=str(out_path), type="jpeg", quality=88)
            print(f"Saved {out_path.relative_to(ROOT)}")
        await browser.close()


if __name__ == "__main__":
    asyncio.run(main())
