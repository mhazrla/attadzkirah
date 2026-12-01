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

### Models

- Text: `gemini-3.5-flash-lite` with `gemini-3.6-flash` as fallback. Both are
  on the free Gemini tier. Override with `AI_MODEL` and `AI_FALLBACK_MODEL`.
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
| `/create <topic>` | AI picks single image or carousel |
| `/create single <topic>` | Force a single image |
| `/create 5 <topic>` | Force a 5-slide carousel (4-8) |
| `/single <topic>` | Shortcut for a single image |
| `/link <url>` | Build from a page you send (same overrides work) |
| `/ref` | Check or clear (`/ref clear`) a saved design reference image |
| `/style` | Pick a visual style or leave it on Random (`/style <id>`) |
| `/styles` | Send sample preview images for all 13 design styles |
| `/status` | Show the last job |
| `/export` | Resend the script as Markdown |
| `/cancel` | Clear the current job |
| `/help` | Usage |
| `/id` | Print the chat id, for `OWNER_CHAT_ID` |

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
| `mist` | Pale sky fading into monochrome mist at bottom, large dark Caveat handwritten script |
| `cardstock` | Warm editorial backdrop, tilted kraft paper card sheet, classic Fraunces serif |
| `distressed` | Moody golden-hour scene, metallic gold Bebas caps + overlapping white Caveat script |
| `spotlight` | Pitch-black canvas, high-contrast B&W macro upper-right, white Bebas + kraft footer pill |
| `warmfade` | Bright white upper space fading to sunlit photo bottom, two-tone Fraunces + Caveat |
| `silk` | Warm champagne-gold upper photo + glowing white Caveat script over soft white paper |
| `sepia` | Warm sepia-amber atmospheric photo fading into deep espresso brown + bold white Jakarta |
| `lightstreak` | Deep dark indigo night with cyan/coral horizontal light flares + wide-tracked uppercase |

All styles share the At-Tadzkirah identity (centered top bar, social footer,
palette) and use a mixed type system: Plus Jakarta Sans (UI/body), Fraunces
(serif), Bebas Neue (condensed), Kaushan Script & Caveat (brush/handwritten
accents), Pinyon Script, and Amiri Quran (ayat). Key phrases wrapped in
`**...**` are highlighted automatically, and text is fitted to its box by a
small script so long headlines shrink instead of clipping.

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
npx wrangler secret put GEMINI_API_KEY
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
    fonts/        Amiri Quran, Plus Jakarta Sans, Fraunces, Bebas Neue, Pinyon Script, Kaushan Script, Caveat (OFL)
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
  anyone who finds the bot can start jobs. Send `/id` and add the number to the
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

- Hadith and kitab text is not checked against a corpus, only its metadata.
- One job per chat at a time. A new job is refused while one is running; once
  it finishes, the next job replaces it.
- The corpus is Indonesian-only, matching the account's audience.
- Free tiers change. Check Gemini, Workers AI and Browser Rendering quotas
  before pointing a large audience at the bot.

## License

MIT. See [LICENSE](LICENSE).
