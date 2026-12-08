# At-Tadzkirah TV carousel bot

A Telegram bot that turns a topic or a link into a ready-to-post visual for
**At-Tadzkirah TV**. Each run returns a single image or a carousel (AI decides,
you can override), in Instagram 4:5 and TikTok 9:16, with two captions and a
Markdown script with the sources and image prompts.

The bot UI and this README are in English. The generated content is in
Indonesian, because that is what the account publishes.

```
/create Keutamaan sedekah
/create single Keutamaan sedekah
/create 5 Keutamaan sedekah
```

## What a run produces

| Output | Detail |
| --- | --- |
| Instagram set | 1080 x 1350 PNG, 1 image or 4-8 slides |
| TikTok set | 1080 x 1920 PNG, same content, same order |
| Captions | One Instagram caption, one TikTok caption |
| Script | `.md` file with format, headline, body, Arabic text, translation, source line and image prompt per slide |

Images are generated, sent to Telegram, and dropped. Nothing is written to
storage, and the bot keeps no image history.

## How it works

```
Telegram webhook
  -> Durable Object (one per chat), answers the webhook immediately
  -> alarm runs the job
       Gemini drafts the script as structured JSON (format, count, style-aware)
       citations are verified against a local Qur'an corpus
       Workers AI generates two background images
       Browser Rendering screenshots each slide at both sizes
       Telegram receives two albums, two captions and the .md file
```

Nothing is persisted between runs except the last job's text, which lives in
the Durable Object so `/status`, `/export` and the Regenerate button work.

### Preserving reference compositions

Vision styles (including Wood Sign and every kajian style), saved custom styles,
and user-supplied dakwah references now use a reference review workflow:

1. Vision measures the source poster's relative zones, font hierarchy, rotation,
   negative space, material surfaces and layer order before seeing new content.
2. The designer reconstructs that composition with the exact new copy. A
   reference-conditioned FLUX.2 plate removes old writing and branding while
   retaining the original scene/material placement. Uploaded kajian photos can
   still replace the plate.
3. Browser Rendering captures every slide, checking visible source text and
   clipping. It also rejects major text anchors displaced by more than four
   percentage points from the measured source position. Vision compares the original reference with the actual rendered
   images and returns concrete repair instructions.
4. At most two repairs are allowed (three renders total). Only a passing result
   is sent to Telegram. Excessive content asks the user to shorten it; repeated
   visual rejection and missing images/fonts remain errors. AI capacity failures
   use the explicit local fallback described below.

These styles do not silently treat a rejected design as a successful match.
General typography auto-fit and forced panoramic layouts are disabled for
Vision output. Kajian headlines alone use measured text fitting within the
reference title area: short titles grow and longer titles shrink to fit, with
a floor based on reference typography and no anchor changes.
Classic styles retain their original renderer.

Kajian branding includes `logo-icon.png` and the three partner logos. Footer
labels are `Call Center` and `Rekening Infaq`, with a green infaq label. Each
generated kajian background picks a fresh atmosphere while preserving subject
placement, horizon and text-safe light/dark zones. Variations are generated from
the measured spatial description without the original poster pixels, avoiding
copied source lettering. Repairs reuse that choice; uploaded photos remain
unchanged. A review that mislabels a repairable defect as excessive content can
still receive the bounded repairs before the final rejection.

`VISION_MODEL` optionally selects the composition/designer model;
`VISION_REVIEW_MODEL` can select a separate reviewer. Without an override, Vision
prefers `AI_FALLBACK_MODEL` (or the built-in stronger model) before the ordinary
text model. All Gemini calls, including Vision, have a 15-second maximum
budget across the eligible key pool for each model request. A timeout switches
to the next model or local fallback. A full poster still includes multiple AI
and rendering stages. This workflow uses additional AI/render calls and
can take longer than the original single design pass.

The last job retains the measured reference and per-render review feedback as
text diagnostics. Images remain transient. An accepted model review is a
quality gate, not a guarantee of identical fonts or pixels.

For isolated live verification, `npx --prefix worker tsx scripts/preview-reference.ts`
uses `worker/.dev.vars`, remote Cloudflare AI/Browser bindings and a fixed sample
poster. It sends nothing to Telegram and saves analysis, attempts and reviews
under `preview/reference-live/`. It incurs the normal service usage. Local tests:
`npm test`, followed by `npm run test:vision-browser` (Python Playwright + Chrome).

### When AI capacity is unavailable

Rate limits (`429`), provider overload (`503`), request timeouts and Workers AI
daily allocation errors switch to a labeled **Mode cadangan**. Dakwah uses the
built-in Warm Sepia layout and a local photo; kajian uses its built-in fallback layout,
all four brand logos and a local photo (or the user's uploaded photo). This
route skips image inference and Vision review. Existing drafts retain their
text. Rejected/malformed designs, invalid credentials and clipping do not count
as capacity failures and are not hidden by this route.

If the text writer is also unavailable, dakwah uses the supplied text verbatim
as a single poster, with no invented quotations or sources. If the input is
only a topic, it does not produce a title-only caption: the bot reports that
the caption is unavailable. Longer supplied copy is labeled as user text.
Fallback status includes the configured Gemini key count and writer failure
category. A link alone needs
its article text pasted instead. Kajian can extract labeled fields locally:

```text
Tema: Menjaga Hati
Pemateri: Ustadz Contoh
Tanggal: 8 Desember 2026
Waktu: Ba’da Maghrib
Tempat: Masjid Contoh
Alamat: Bekasi
```

Missing event fields ask for completion instead of inventing a schedule.
Optional `Kontak`, `Bank`, `Rekening`, `Atas nama`, `Kitab`, `Penyelenggara`
and `Catatan` fields are supported. Browser Rendering, static assets and
Telegram still need to be available; the fallback removes AI inference needs,
not those separate service dependencies. Test outage routing with `npm test`
and its actual local HTML with `python test/capacity-browser.py` afterwards.

`GET /diagnostics/ai` reports the deployed key count, model names and request
timeout when authenticated with `Authorization: Bearer <WEBHOOK_SECRET>`.
It never returns key values; unauthenticated calls receive 403.

### Button processing state

AI-triggering buttons (random topic, content focus, regenerate, style re-render
and TikTok) immediately show a processing acknowledgement and replace the
source keyboard with a `Sedang …` status button. Telegram has no disabled
inline-button state, so tapping this status only returns a waiting message.

A transactional per-chat Durable Object lease prevents concurrent requests,
including requests arriving before the keyboard update. Completed callback IDs
and source messages are remembered for 24 hours (up to 128 records); old menus
cannot repeat the action. Failed requests restore retry buttons and release
the lease. A five-minute lease expiry recovers from a terminated worker, with
token checks preventing an older worker from releasing a newer lease. Poster
jobs retain their existing active-job guard, and reference-photo analysis uses
the same interaction lease. `test/interactions.ts` exercises concurrent clicks,
loading markup, old callbacks, job handoff, expiry and failure recovery with
mocked AI and Telegram transports.

For layout diagnostics without AI services, run `npm run preview:layout`.
It re-renders the saved AI design in `test/fixtures/kajian-vision-layout.html`
with local fonts, four logos, three title lengths and random local photos
(one light and one dark). No API keys, image generation, remote browser or
network requests are required. Results are in `preview/layout/index.html`,
`overview.png` and `report.json`. Pass `-- --seed 42` for repeatable selection.
This snapshot deliberately retains unresolved layout defects: a successful
command means the diagnostic ran, not that the poster passed visual review.

`npm run preview:layout -- --spacing compare --seed 372967` also renders a local
spacing prototype against that snapshot. The prototype widens the headline,
enlarges speaker/event/footer text, adapts foreground color to light/dark
photos, and distributes the remaining vertical room between actual text
groups. `--spacing compact` renders only the prototype. These experiments are
scoped to the saved Mist Serif layout; they do not change production presets.

### Models

- Text: `gemini-3.5-flash-lite` with `gemini-3.6-flash` as fallback. `GEMINI_API_KEY`
  accepts a single key, a comma-separated list, or a JSON array of keys for
  automatic round-robin rotation. Keys in cooldown are skipped, without a
  six-key attempt cap; all eligible keys can be reached within the shared
  request deadline. `429`/quota cooldown is scoped to key and model, follows
  `Retry-After` or Google `RetryInfo`, and defaults to 60 seconds. `503` switches
  models immediately, with a 15-second model cooldown. Capacity errors skip
  redundant grounding retries. Cooldowns are held in the current worker
  instance's memory. Timing logs contain model, key slot and duration, never
  actual keys. Keys from the same Google Cloud project share project quotas.
  Optional `GEMINI_API_KEYS_EXTRA` is merged with the original secret and
  deduplicated, allowing additional keys without replacing the original pool.
  Quota health is also scoped by request capability: a Google Search failure
  does not mark the same key unavailable for ordinary text or Vision calls.
  Topic drafting retries without Search after grounded requests are exhausted;
  existing citation/content checks still apply. The result records whether
  Search was used. Link drafting keeps its source-reading tools and does not
  silently generate from an unread URL. A successful model-list check confirms
  key authentication, not inference or Search quota.
  The draft runs at temperature 0.4 with minimal reasoning: at higher
  temperatures the model tended to recite scripture verbatim, which the API
  rejects with an empty `RECITATION` response.
- Backgrounds: `@cf/black-forest-labs/flux-1-schnell` on Workers AI, one
  conceptual background per content slide (`cover`, `poin`, `dalil`, `quote`)
  generated in parallel. `cta` slides reuse the cover background with a darker
  brand scrim, and slides fall back to a style gradient if generation fails.
- Rendering: Cloudflare Browser Rendering through `@cloudflare/puppeteer`.
  One browser session renders every slide; each carousel costs roughly ten to
  twenty seconds of browser time.

### Citations

Qur'an references are never trusted from the model. The Arabic text and the
Indonesian translation are read from a bundled corpus of all 6236 ayahs and
the model's wording is discarded. A reference that does not resolve becomes a
plain point slide and is listed in the notes. A `dalil` slide that arrives
without any citation is treated the same way, so an empty quotation card can
never reach the channel.

```
QS. Al-Baqarah: 261
HR. Muslim no. 2588, dari Abu Hurairah
Ihya' Ulumuddin, jilid 1, hlm. 23
```

Posts can be Qur'an or Hadith dalil, short syar'i principles (kaidah singkat),
or classical scholar & salaf quotes (perkataan ulama / mutiara salaf).
Hadith and atsar dalil are grounded via Google Search on `dorar.net` and
include pure Arabic text, Indonesian translation, dalil status
(e.g. `Shahih`, `Hasan`, or `Ayat Al-Qur'an`), and explicit ayah/hadith numbers.

## Commands

| Command | Purpose |
| --- | --- |
| `/create` | Guided flow: Single/Carousel -> Custom/Random topic -> Hadith/Ulama/Ayat |
| `/link <url>` | Build from a page you send |
| `/style` | List all styles (with sample images), add a new style from a photo, or pick Random |
| `/status` | Show the last job |
| `/export` | Resend the script as Markdown |
| `/cancel` | Clear the current job or active menu |
| `/help` | Usage |

The earlier Indonesian names `/buat`, `/isu` and `/gaya` still work as aliases,
but the command menu only lists the English names.

After a post is delivered the bot offers **Regenerate**, **Text only**, and
other styles.

## Visual styles

`/style` defaults to **Random**: each job picks one of the thirteen curated
poster directions so consecutive posts vary visually while keeping each post
internally consistent. You can pin a style, and the finished-post buttons can
re-render with another style. You can also send any reference poster photo
(alone or with a topic caption) so Gemini Vision adapts its background mood,
font pairing, palette, and layout automatically to your topic without copying it
verbatim.

| Id | Look |
| --- | --- |
| `scriptmix` | Moody conceptual scene, Kaushan brush accent + Bebas condensed caps, cyan/white contrast |
| `aurora` | Emerald night aurora glow, luminous neon-bloom Jakarta + Kaushan script |
| `glitch` | Dark charcoal scene, cyan/magenta chromatic aberration split, subtle scanline grain |
| `sliced` | Low-key dramatic photo, sliced Bebas condensed uppercase, amber key-phrase highlight |
| `frosted` | Bright daylight photo, white-stroked Bebas caps over a light frosted lower panel |
| `cardstock` | Warm editorial backdrop, tilted kraft paper card sheet, classic Fraunces serif |
| `distressed` | Moody golden-hour scene, metallic gold Bebas caps + overlapping white Caveat script |
| `spotlight` | Pitch-black canvas, high-contrast B&W macro upper-right, white Bebas + kraft footer pill |
| `warmfade` | Bright white upper space fading to sunlit photo bottom, two-tone Fraunces + Caveat |
| `silk` | Warm champagne-gold upper photo + glowing white Caveat script over soft white paper |
| `sepia` | Warm sepia-amber atmospheric photo fading into deep espresso brown + bold white Jakarta |
| `lightstreak` | Deep dark indigo night with cyan/coral horizontal light flares + wide-tracked uppercase |

All styles share the At-Tadzkirah identity (centered top bar, social footer,
palette) and use a mixed type system: Plus Jakarta Sans (UI/body), Fraunces
(serif), Bebas Neue & Anton (bold condensed/impact), Kaushan Script, Caveat &
Sacramento (brush/signature accents), Pinyon Script, and Amiri Quran (ayat).
Key phrases wrapped in `**...**` are highlighted automatically, and text is
fitted to its box by a small script so long headlines shrink instead of clipping.

## Setup

Requirements: Node 20 or newer, a Cloudflare account, a Telegram bot token, and
a Gemini API key from Google AI Studio.

```bash
cd worker
npm install
npx wrangler login
```

Create the secrets:

```bash
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put GEMINI_API_KEY      # single key or JSON array ["key1","key2"]
npx wrangler secret put WEBHOOK_SECRET      # any long random string
npx wrangler secret put OWNER_CHAT_ID       # optional, comma separated
```

`OWNER_CHAT_ID` restricts who can start jobs. Leave it unset and anyone who
finds the bot can spend your quota.

Deploy and register the webhook:

```bash
npx wrangler deploy
curl https://<worker>.workers.dev/setup/<WEBHOOK_SECRET>
curl https://<worker>.workers.dev/health
```

`/setup/<secret>` calls `setWebhook` with the secret token and registers the
command list. Run it again after changing the domain.

`/selftest/<secret>` runs the pipeline once without Telegram: it drafts a
carousel, checks the citations, generates both backgrounds and renders every
slide, then returns timings and image sizes. Use it to confirm Gemini, Workers
AI and Browser Rendering all work before you connect a bot. It sends nothing
and stores nothing.

### Local development

```bash
cd worker
cp .dev.vars.example .dev.vars   # then fill it in
npx wrangler dev
```

The webhook needs a public URL, so use a tunnel and open
`/setup/<WEBHOOK_SECRET>` on the tunnel host.

## Preview without deploying

`scripts/preview.ts` builds the real slide HTML from the real renderer using a
fixed sample draft, and `scripts/shot.py` screenshots it with your local Chrome.

```bash
npm run preview   # writes preview/*.html
npm run shots     # writes preview/shots/*.png
```

## Tests

```bash
npm test
```

Covers Qur'an reference parsing, surah name resolution, canonical text
replacement, degradation of unverifiable citations, hadith and kitab
formatting, text hygiene, and page construction.

## Project layout

```
worker/
  src/
    index.ts      router, commands, callbacks, webhook
    session.ts    Durable Object and alarm entry point
    pipeline.ts   one full job: draft, verify, render, deliver
    gemini.ts     prompt, response schema, model fallback
    dalil.ts      citation parsing and verification
    render.ts     Workers AI background and Browser Rendering
    slides.ts     slide HTML and brand constants
    styles.ts     base CSS, style sets, fit script
    telegram.ts   Bot API calls and album upload
    text.ts       cleaning and escaping
  public/
    quran/        114 surah files plus index.json
    fonts/        Amiri Quran, Plus Jakarta Sans, Fraunces, Bebas Neue, Anton, Pinyon Script, Kaushan Script, Caveat, Sacramento (OFL)
    brand/        logo icon and wordmark
scripts/
  fetch-quran.mjs download and split the corpus
  fetch-fonts.mjs download the typefaces
  preview.ts      build preview pages
  shot.py         screenshot the preview pages
test/run.ts       local test suite
```

## Content rules

The system prompt enforces them, but they are worth stating: no emoji or
decorative glyphs anywhere; no fatwa on contested matters; no naming or
accusing individuals; no partisan politics, takfir or sectarian attacks; no
news claims that the source does not support; and no promise of reward or
punishment beyond what the cited text says.

The copy rules also reject the usual generated-text tells: era openers ("di era
digital"), rhetorical-question headlines, filler openers ("mari", "yuk"),
"bukan sekadar X, melainkan Y", three abstract nouns in a row, and generic
CTAs. Captions follow the same rules, and their first line is a claim from the
deck rather than a greeting.

## Security

- **Telegram webhook.** Every update must carry the
  `X-Telegram-Bot-Api-Secret-Token` header that `/setup` registered. The value
  is compared in constant time and a mismatch gets `403`. Updates are accepted
  as `POST` only, and malformed JSON is rejected before any work is done.
- **Who can run jobs.** `OWNER_CHAT_ID` is an allowlist; when it is unset,
  anyone who finds the bot can start jobs. Add your Telegram chat ID to the
  secret to close it.
- **Input size.** A topic or URL longer than 600 characters is refused before
  it reaches Gemini.
- **One job per chat.** `JobDO` answers `409` while a job is queued, drafting or
  rendering, so a chat cannot stack expensive runs.
- **Secrets.** The Gemini key travels in the `x-goog-api-key` header, never in a
  query string, so it cannot appear in request logs or error text. The bot
  token, API key and webhook secret are Wrangler secrets; `.dev.vars` is
  gitignored and only used locally.
- **Assets.** `/a/` serves only `/quran/`, `/fonts/` and `/brand/`; anything
  else returns 404, so the proxy cannot reach other files in the bundle.
- **Admin routes.** `/setup/<secret>` and `/selftest/<secret>` compare the path
  segment in constant time and return 404 when it does not match.
- **No retention.** Slides and backgrounds exist only in memory for one
  request. The Durable Object keeps the last job's text and the chosen style,
  and only that chat can read them.

## Limits

- Gemini key attempts run in separate Durable Object invocations so rotating
  the key pool cannot exhaust the poster alarm's external subrequest limit.
  The 15-second deadline remains shared across attempts for each model request.
- Private diagnostics use `Authorization: Bearer <WEBHOOK_SECRET>` and return
  `Cache-Control: no-store`. `GET /diagnostics/job?chatId=...` reports job,
  wizard, and interaction status without rerunning anything or exposing keys.
  `POST /diagnostics/transport` checks 52 upstream requests against an invalid
  Gemini model to verify request isolation without generating content or
  contacting Telegram. Upstream 400/404 responses are expected for that probe.

- Hadith and kitab text is not checked against a corpus, only its metadata.
- One job per chat at a time. A new job is refused while one is running; once
  it finishes, the next job replaces it.
- The corpus is Indonesian-only, matching the account's audience.
- Free tiers change. Check Gemini, Workers AI and Browser Rendering quotas
  before pointing a large audience at the bot.

## License

MIT. See [LICENSE](LICENSE).
