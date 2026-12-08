# Pilot poster assets

`forest-v3.jpg`, `board-v3.png`, `mist.jpg`, and `forest-front.png` were generated
specifically for these templates using imagegen. They contain no poster copy or
third-party branding. The forest plate was derived from the bundled Wood Sign
reference with all text and signage removed. Runtime reuses the assets.

Wood Sign uses a background plate, precise text, and transparent foreground
foliage. Mist Serif uses a mist/meadow plate, a lower contrast veil, and precise
text. User-uploaded kajian photos replace the Mist plate.

Version 3 uses locally hosted Barlow Condensed 700 for Wood Sign, Lora 600 for
Mist Serif and Manrope for body/metadata. Arabic remains Amiri Quran. Headlines
stay intact in one treatment; there is no connector splitting, word-specific
scaling, rotation or font shadow. A bounded compact variant applies per region.
The board is an independent photographic layer with distinct cover/body sizes.
Refresh pilot fonts and licenses with `node scripts/fetch-pilot-font.mjs`.

Run `npm run preview:pilots`, then `npm run check:pilots` (requires Python
Playwright and local Chrome). Open `preview/pilots/index.html` to compare the
reference and PNG output. The check includes content fidelity, normal/dense
posters, Arabic dalil, both ratios, and deliberate overflow rejection.
The review page also compares previous and current PNGs, with sample data
explicitly labeled. `python scripts/audit-pilot-contrast.py` measures composed
photo contrast at glyph interiors; its report is `preview/pilots/contrast.json`.

Geometry checks do not judge visual taste or guarantee contrast for arbitrary
uploaded photos. Review the generated PNGs before deploying. Other styles keep
their existing rendering path.
