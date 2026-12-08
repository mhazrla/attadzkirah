# Poster pilot: readability revision

Applies to Wood Sign and Mist Serif only. The references establish forest/wood
and mist/teal imagery. The user's latest corrections prioritize comfortable
typography and reject the previous effects and inconsistent word scaling.

## Direction and purpose

Reading these as static Indonesian dakwah/event posters, with photographic
material and print typography. ENERGY 2 / RHYTHM 2 / MOTION 1 (static export).
These dials are implementation choices, not a claim of user approval.

- Keep complete headlines in one type treatment. No word splitting, connector
  stickers, isolated enlarged final word, or arbitrary word rotations.
- Barlow Condensed 700 gives Wood Sign a strong readable title within a short
  measure. Lora 600 gives Mist Serif a calmer editorial title with open counters.
  Manrope carries body and metadata; Amiri Quran preserves Arabic shaping.
- Use three bounded title classes for short, normal, and long input; compact
  only the overflowing region. Preserve all source wording.
- A shared 96px text margin aligns title, metadata and branding. Body uses
  1.5 line height. Metadata groups schedule/location and donation/contact.
- Keep wood as a real photographic material, in an independent image layer.
  Cover and body panels have separate proportions, so a short supporting line
  does not occupy an enormous empty signboard.
- Photo scrims isolate light text from highlights. No font shadows, simulated
  extrusion, gradient lettering, invented motifs or decorative badges.
- Layers: photo 0, scrim 1, content 20, foreground 30, brand/footer 40.

## Visual review

The design-taste screenshot rubric is adapted to fixed poster exports. Website
motion, navigation, four-photo counts and desktop breakpoints do not apply.
Samples are labeled test data in the review page. Scores below are internal
self-review, not an independent rating or evidence of the user's acceptance.

ROUND 1 (previous version, preserved in preview/pilots-before-v3)
Seen in one second: disconnected word emphasis and a large empty wooden panel.
Idea: material-inspired poster with exact text.
Live thing: not applicable to static exports.
Layout words: heading=split word stack / body=fixed panel / metadata=columns.
Scores: design 4 / usability 6 / creativity 5 / content 7 -> overall 5.1.
Caps applied: weak hierarchy and accidental whitespace.
Top three problems:
1. Wood cover: word length determines scale; remove the split and shared rotation.
2. Wood cover: large board contains one small sentence; separate board from photo.
3. Mist cover: heavy tightly tracked title and weak metadata contrast; reset type
   and measure contrast against the composed photograph.

ROUND 2 (first v3 render)
Seen in one second: a readable complete title.
Idea: an editorial headline framed by forest or mist.
Live thing: not applicable to static exports.
Layout words: heading=whole title / body=material panel / metadata=two groups.
Scores: design 7 / usability 7 / creativity 6.5 / content 7.5 -> overall 6.95.
Caps applied: contrast failures in rendered photographs.
Top three problems:
1. Wood cover: support was too distant from title; move cover panel up.
2. Wood title: foliage highlights reduce local contrast; strengthen neutral scrim.
3. Mist metadata: fog behind white text is too bright; darken photo under metadata.

## Verification evidence

- `npm run check:pilots`: source text fidelity, clipping, text collisions, both
  ratios, dense data and deliberate rejection of excessive content.
- `python scripts/audit-pilot-contrast.py`: compare opaque glyph interiors with
  the actual composited photo beneath them. Thresholds: 3:1 for display type and
  4.5:1 for body/metadata. Results are in preview/pilots/contrast.json.
- `preview/pilots/index.html`: previous and current PNGs side by side.
- Review at actual 1080px and 360px display widths. No aesthetic quality claim
  follows from passing geometry tests; the user judges the design.

## Delivery gate for this static surface

- Hard gate: source wording is preserved; sample events are labeled test data;
  assets were prepared within the approved pilot. Interactive UI, navigation,
  themes and animation requirements do not apply to PNG exports.
- Purpose gate: the only gradient is a neutral photo scrim for local text
  contrast; wood texture carries the selected reference material. No font
  shadow, decorative badge or word-specific scaling remains.
- Liveliness: the title is the focal point; photographic wood/forest and
  mist/teal carry distinct identities. Typography, not effects, carries emphasis.
- Craft: `check:pilots` verifies both export sizes and rejects excess text.
  Contrast measurements are recorded separately from visual judgment. The
  unavailable Impeccable launcher is not represented as a successful scan.

Round 3 also increases event metadata and separates the category from the title
region so category length does not shrink the headline. The 360px comparison
sheet is `preview/pilots/comparison-360.png`. Remaining limitation: these are
template interpretations, and no automated check establishes the user's taste
or the contrast of a new arbitrary uploaded photo.

Final measured outcomes for the bundled fixtures: geometry/source-fidelity
checks passed at both ratios, including expected overflow rejection; 58 text
blocks passed the composed-photo contrast thresholds. Typecheck and the existing
247 checks passed. The before/after sheet and full IG renders were inspected.

Gate report (static export scope):
- Hard gate PASS: no clipping in accepted fixtures; excessive content rejected.
- Purpose gate PASS: each active technique is accounted for above; font shadows,
  arbitrary word scaling and rotation are absent from the source.
- Liveliness PASS: two subject-specific photo/material compositions, one title
  focus each, with the declared static dials and deliberate type hierarchy.
- Craft PASS for tested fixtures: source wording and Arabic preserved, 58
  contrast measurements passed, both export ratios rendered. Visual acceptance
  remains the user's decision.
