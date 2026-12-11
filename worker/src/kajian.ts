import type { BuildInput } from "./slides";
import { esc } from "./text";
import type { KajianPoster, KajianStyleId, Ratio } from "./types";

export const KAJIAN_STYLE_IDS = [
  "mist-serif",
  "grunge-door",
  "mushaf-chrome",
  "desert-glass",
  "sirah-card",
  "nabawi-frosted",
  "studio-teal",
  "noir-crimson",
  "chalk-tilted",
  "meadow-editorial",
  "clipboard-paper",
  "golden-script",
] as const satisfies readonly KajianStyleId[];

export const KAJIAN_STYLE_LABELS: Record<KajianStyleId, string> = {
  "mist-serif": "Mist Serif (Langit Kabut & Serif Teal)",
  "grunge-door": "Grunge Door (Gelap Pintu & Brush Emas)",
  "mushaf-chrome": "Mushaf Chrome (Mushaf & Judul Metalik)",
  "desert-glass": "Desert Glass (Senja Gurun & Kaca)",
  "sirah-card": "Sirah Card (Langit Biru & Kartu Putih)",
  "nabawi-frosted": "Nabawi Frosted (Toska Cerah & Kartu Kaca)",
  "studio-teal": "Studio Teal (Teal Miring & Objek Kiri)",
  "noir-crimson": "Noir Crimson (Noir Malam & Tag Merah)",
  "chalk-tilted": "Chalk Tilted (Charcoal Miring & 3 Kolom)",
  "meadow-editorial": "Meadow Editorial (Langit Terang & Serif Merah)",
  "clipboard-paper": "Clipboard Paper (Kertas Klip & Langit Cerah)",
  "golden-script": "Golden Script (Bokeh Senja & Skrip Putih)",
};

export const KAJIAN_STYLE_DESCRIPTIONS: Record<KajianStyleId, string> = {
  "mist-serif": "Kabut pucat atas padang rumput gelap, serif teal tegas, nuansa tenang modern",
  "grunge-door": "Tekstur pintu kayu gelap rustic, kaligrafi kuas putih-emas & aksen kuning hangat",
  "mushaf-chrome": "Nuansa mushaf terbuka gelap & daun hijau, judul 3D metalik perak & pil marun",
  "desert-glass": "Senja gurun hangat, kapsul kaca bening, judul sans tegas & bar gelap membulat",
  "sirah-card": "Langit biru cerah + arsitektur klasik, kartu pemateri putih & pil merah mencolok",
  "nabawi-frosted": "Langit toska cerah pelataran masjid, kartu kaca buram & blok info merah tegas",
  "studio-teal": "Latar studio toska gelap dramatis, tipografi miring & fokus objek sisi kiri",
  "noir-crimson": "Cakrawala malam biru tua bermatahari merah, label tag merah tegas dua kolom",
  "chalk-tilted": "Kanvas charcoal bertekstur dengan fokus objek kanan & judul miring rata kiri",
  "meadow-editorial": "Langit terang atas padang bunga hijau, skrip merah & judul serif marun megah",
  "clipboard-paper": "Kertas catatan krem miring dengan klip besi di langit cerah & catatan tempel",
  "golden-script": "Bokeh senja keemasan hangat, pita Bismillah atas & skrip kuas putih melengkung",
};

export const KAJIAN_STOCK_BG: Record<KajianStyleId, string> = {
  "mist-serif": "/a/kajian-bg/bg-4.jpg",
  "grunge-door": "/a/kajian-bg/bg-2.jpg",
  "mushaf-chrome": "/a/kajian-bg/bg-2.jpg",
  "desert-glass": "/a/kajian-bg/bg-5.jpg",
  "sirah-card": "/a/kajian-bg/bg-3.jpg",
  "nabawi-frosted": "/a/kajian-bg/bg-3.jpg",
  "studio-teal": "/a/kajian-bg/bg-1.jpg",
  "noir-crimson": "/a/kajian-bg/bg-2.jpg",
  "chalk-tilted": "/a/kajian-bg/bg-2.jpg",
  "meadow-editorial": "/a/kajian-bg/bg-4.jpg",
  "clipboard-paper": "/a/kajian-bg/bg-4.jpg",
  "golden-script": "/a/kajian-bg/bg-5.jpg",
};

export interface KajianVisionDesign {
  bgPrompt: string;
  googleFonts: string[];
  html: string;
  css: string;
}

const BACKGROUND_VARIATIONS = [
  'Cool morning mist over a quiet meadow, pale blue sky fading to a deep green lower landscape',
  'Soft sage garden at dawn, pale neutral sky and subtle foliage kept low in the scene',
  'Overcast olive countryside with a softly textured light sky and dark grass below the original horizon',
  'Muted warm sunrise over a field, restrained cream highlights above and deep forest-green shadows below',
] as const;

export function pickKajianBackground(): string {
  return BACKGROUND_VARIATIONS[Math.floor(Math.random()*BACKGROUND_VARIATIONS.length)]!;
}

export function kajianReferenceAssetPath(style: KajianStyleId): string {
  return `/a/kajian-styles/${style}.jpg`;
}

export function isKajianStyleId(value: string): value is KajianStyleId {
  return (KAJIAN_STYLE_IDS as readonly string[]).includes(value);
}

export function pickKajianStyle(choice?: string): KajianStyleId {
  if (choice && choice !== "random" && isKajianStyleId(choice)) return choice;
  return KAJIAN_STYLE_IDS[Math.floor(Math.random() * KAJIAN_STYLE_IDS.length)] ?? "mist-serif";
}

const DEFAULT_INFAQ = {
  bank: "BSI",
  account: "721-936-8687",
  holder: "a.n. Masjid Jami At-Tadzkirah",
} as const;
const DEFAULT_CONTACT = "0812-1010-0616";
const DEFAULT_SOCIAL = "@at-tadzkirahtv";

const SVG_IG = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 2A3.75 3.75 0 0 0 4 7.75v8.5A3.75 3.75 0 0 0 7.75 20h8.5A3.75 3.75 0 0 0 20 16.25v-8.5A3.75 3.75 0 0 0 16.25 4h-8.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.25-2.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z"/></svg>`;
const SVG_FB = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg>`;
const SVG_YT = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42A2.5 2.5 0 0 0 2.42 7.19 26 26 0 0 0 2 12a26 26 0 0 0 .42 4.81 2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.42-4.81zM10 15V9l5.2 3-5.2 3z"/></svg>`;
const SVG_TT = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.81a8.26 8.26 0 0 0 4.76 1.5V6.86a4.82 4.82 0 0 1-1-.17z"/></svg>`;

const SAFE_GFONT_RE = /^[A-Za-z0-9 +:;@,&=-]{2,90}$/;

/** Build a sanitized Google Fonts `<link>` tag for up to 4 font families. */
export function buildGoogleFontsLink(families: string[]): string {
  const cleanSpecs = families
    .map((f) => f.trim())
    .filter((f) => SAFE_GFONT_RE.test(f))
    .slice(0, 4)
    .map((f) => `family=${f.replace(/\s+/g, "+")}`);
  if (!cleanSpecs.length) return "";
  return `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${cleanSpecs.join("&")}&display=swap" />`;
}

function stripTagsToText(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function countOccurrences(haystack: string, needle: string): number {
  if (!needle) return 0;
  let count = 0;
  let idx = haystack.indexOf(needle);
  while (idx !== -1) {
    count++;
    idx = haystack.indexOf(needle, idx + needle.length);
  }
  return count;
}

const UNSAFE_CODE_RE = /<script|<\/script|<iframe|javascript:|expression\s*\(|\bon[a-z]+\s*=|https?:\/\//i;
const GFONTS_IMPORT_RE = /@import\s+(?:url\(\s*['"]?(https?:\/\/fonts\.googleapis\.com\/css2?\?[^)'"]+)['"]?\s*\)|['"](https?:\/\/fonts\.googleapis\.com\/css2?\?[^'"]+)['"])\s*;?/gi;

/**
 * Strip harmless CSS comments and Google Fonts `@import` rules (extracting their
 * font families) so Gemini's habits don't trip the external-URL security check.
 */
export function sanitizeVisionCss(rawCss: string): { css: string; extraFonts: string[] } {
  const extraFonts: string[] = [];
  let css = rawCss.replace(GFONTS_IMPORT_RE, (_m, u1?: string, u2?: string) => {
    const rawUrl = u1 || u2 || "";
    try {
      const parsed = new URL(rawUrl);
      for (const fam of parsed.searchParams.getAll("family")) {
        const cleanFam = fam.trim();
        if (cleanFam && SAFE_GFONT_RE.test(cleanFam)) extraFonts.push(cleanFam);
      }
    } catch {
      // Ignore malformed import URL
    }
    return "";
  });
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  return { css: css.trim(), extraFonts };
}

/**
 * Validate AI-generated Vision HTML/CSS and background prompt before rendering.
 * Throws descriptive errors so Gemini Vision retries automatically on mistakes.
 */
export function validateKajianDesign(design: KajianVisionDesign, poster: KajianPoster): void {
  if (!design.bgPrompt?.trim()) throw new Error("bgPrompt is empty");
  if (!design.html?.trim()) throw new Error("html is empty");
  if (!design.css?.trim()) throw new Error("css is empty");

  const sanitizedCss = sanitizeVisionCss(design.css).css;
  if (UNSAFE_CODE_RE.test(design.html) || UNSAFE_CODE_RE.test(sanitizedCss)) {
    throw new Error("Unsafe markup or external URL detected inside design HTML/CSS");
  }
  design.css = sanitizedCss;
  if (/\bid\s*=\s*['"]kajian-poster['"]/i.test(design.html)) throw new Error('Return only inner canvas markup; do not duplicate the kajian-poster root');

  const combined = `${design.html}\n${design.css}`;
  if (!combined.includes("{{BG_URL}}")) {
    throw new Error("Missing {{BG_URL}} placeholder in design HTML or CSS");
  }
  const logoCount = countOccurrences(design.html, "{{BRAND_LOGOS}}");
  if (logoCount !== 1) {
    throw new Error(
      logoCount === 0
        ? "Missing {{BRAND_LOGOS}} placeholder in HTML"
        : `Duplicate {{BRAND_LOGOS}} placeholder (${logoCount}); render it exactly once`,
    );
  }
  const socCount = countOccurrences(design.html, "{{SOCIAL_ROW}}");
  if (socCount !== 1) {
    throw new Error(
      socCount === 0
        ? "Missing {{SOCIAL_ROW}} placeholder in HTML"
        : `Duplicate {{SOCIAL_ROW}} placeholder (${socCount}); render it exactly once`,
    );
  }

  const plain = stripTagsToText(design.html);
  const plainLower = plain.toLowerCase();
  if (!/\bcall center\b/i.test(plain) || !/\brekening infaq\b/i.test(plain)) {
    throw new Error("Use the exact footer labels Call Center and Rekening Infaq");
  }
  if (!/\bdata-infaq-label\b/.test(design.html)) throw new Error('Mark the Rekening Infaq label with data-infaq-label');
  if (!/\bdata-kajian-title\b/.test(design.html)) throw new Error('Mark the main title with data-kajian-title');
  const plainDigits = plain.replace(/\D+/g, "");

  const titleWords = poster.title
    .trim()
    .split(/[\s,/-]+/)
    .map((w) => w.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter(Boolean);
  const sigTitleWords = titleWords.filter((w) => w.length >= 4);
  const titlePool = sigTitleWords.length ? sigTitleWords : titleWords;
  if (titlePool.length && !titlePool.some((w) => plainLower.includes(w.toLowerCase()))) {
    throw new Error(`Rendered HTML omitted title ("${poster.title}")`);
  }

  const speakerTokens = poster.speaker
    .replace(/^(?:al-)?ustadz\s+/i, "")
    .replace(/\b(?:dr|prof|h|kh|lc|ma|m\.a|s\.ag|s\.pd|m\.pd)\b\.?/gi, "")
    .split(/[\s,/-]+/)
    .map((w) => w.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter((w) => w.length >= 3);
  if (speakerTokens.length && !speakerTokens.some((w) => plainLower.includes(w.toLowerCase()))) {
    throw new Error(`Rendered HTML omitted speaker ("${poster.speaker}")`);
  }

  const venueTokens = poster.venue
    .split(/[\s,/-]+/)
    .map((w) => w.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter((w) => w.length >= 4 && !/^(?:masjid|jami|agung|raya)$/i.test(w));
  const venueFallback = venueTokens.length
    ? venueTokens
    : poster.venue.split(/[\s,/-]+/).map((w) => w.replace(/[^\p{L}\p{N}]/gu, "")).filter((w) => w.length >= 3);
  if (venueFallback.length && !venueFallback.some((w) => plainLower.includes(w.toLowerCase()))) {
    throw new Error(`Rendered HTML omitted mosque/venue ("${poster.venue}")`);
  }

  const dateTokens = poster.date
    .split(/[\s,/-]+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2 && !/^\d$/.test(w));
  if (dateTokens.length && !dateTokens.some((w) => plainLower.includes(w.toLowerCase()))) {
    throw new Error(`Rendered HTML omitted date ("${poster.date}")`);
  }

  const timeTokens = poster.time
    .split(/[\s:,/-]+/)
    .map((w) => w.replace(/[^\p{L}\p{N}']/gu, ""))
    .filter((w) => w.length >= 3 && !/^(?:wib|wit|wita|selesai|hingga|sampai|s\.d|dan)$/i.test(w));
  if (timeTokens.length && !timeTokens.some((w) => plainLower.includes(w.toLowerCase()))) {
    throw new Error(`Rendered HTML omitted time ("${poster.time}")`);
  }

  const accountDigits = (poster.infaq?.account?.trim() || DEFAULT_INFAQ.account).replace(/\D+/g, "");
  if (accountDigits.length >= 4 && !plainDigits.includes(accountDigits)) {
    throw new Error("Rendered HTML omitted donation/infaq account number");
  }

  const contactDigits = (poster.contact?.trim() || DEFAULT_CONTACT).replace(/\D+/g, "");
  if (contactDigits.length >= 6 && !plainDigits.includes(contactDigits)) {
    throw new Error("Rendered HTML omitted call center number");
  }
}

/** Local capacity fallback; rendered source content is still checked before delivery. */
export function buildFallbackKajianDesign(poster: KajianPoster, ratio: Ratio): KajianVisionDesign {
  const usesDefaultAccount=!poster.infaq?.account?.trim();
  const bank = poster.infaq?.bank?.trim() || (usesDefaultAccount?DEFAULT_INFAQ.bank:'');
  const account = poster.infaq?.account?.trim() || DEFAULT_INFAQ.account;
  const holder =
    poster.infaq?.holder?.trim() ||
    (usesDefaultAccount ? DEFAULT_INFAQ.holder : "");
  const contact = poster.contact?.trim() || DEFAULT_CONTACT;

  const html = `
  <div class="fb-bg"></div>
  <div class="fb-scrim"></div>
  <div class="fb-wrap ${ratio === "tiktok" ? "fb-tk" : ""}">
    <header class="fb-top">
      <div class="fb-tag">${esc(poster.tag)}</div>
      <div class="fb-logos-box">{{BRAND_LOGOS}}</div>
    </header>
    <main class="fb-hero">
      ${poster.scheduleTag ? `<div class="fb-sub2">${esc(poster.scheduleTag)}</div>` : ""}
      ${poster.kicker ? `<div class="fb-kicker">${esc(poster.kicker)}</div>` : ""}
      <h1 class="fb-title" data-kajian-title>${esc(poster.title)}</h1>
      ${poster.kitab ? `<div class="fb-sub">Kitab: ${esc(poster.kitab.title)}</div>` : poster.subtitle ? `<div class="fb-sub">${esc(poster.subtitle)}</div>` : ""}
      ${poster.kitab && poster.subtitle ? `<div class="fb-sub2">${esc(poster.subtitle)}</div>` : ""}
      ${poster.kitab?.author ? `<div class="fb-sub2">${esc(poster.kitab.author)}</div>` : ""}
      ${poster.dalil ? `<div class="fb-sub2">${poster.dalil.text ? esc(poster.dalil.text)+' ' : ''}${esc(poster.dalil.ref)}</div>` : ""}
      <div class="fb-speaker-wrap">
        <div class="fb-bersama">Bersama</div>
        <div class="fb-speaker">${esc(poster.speaker)}</div>
        ${poster.speakerHonorific ? `<div class="fb-honor"><span class="kj-arab" dir="rtl">${esc(poster.speakerHonorific)}</span></div>` : ""}
      </div>
    </main>
    <section class="fb-card">
      <div class="fb-meta">
        <div>
          <div class="fb-lbl">WAKTU</div>
          <div class="fb-val">${esc(poster.date)}</div>
          ${poster.hijriDate ? `<div class="fb-sub2">${esc(poster.hijriDate)}</div>` : ""}
          <div class="fb-time">${esc(poster.time)}</div>
        </div>
        <div>
          <div class="fb-lbl">TEMPAT</div>
          <div class="fb-val">${esc(poster.venue)}</div>
          ${poster.address ? `<div class="fb-sub2">${esc(poster.address)}</div>` : ""}
        </div>
      </div>
      <div class="fb-foot">
        <div><span data-infaq-label>Rekening Infaq</span> <strong>${esc(bank)} ${esc(account)}</strong>${holder ? ` · ${esc(holder)}` : ""}</div>
        <div>Call Center: <strong>${esc(contact)}</strong></div>
        <div>{{SOCIAL_ROW}}</div>
      </div>
      ${poster.infaq?.note ? `<div class="fb-sub2">${esc(poster.infaq.note)}</div>` : ""}
      ${poster.organizer ? `<div class="fb-sub2">${esc(poster.organizer)}</div>` : ""}
      ${poster.footerNote ? `<div class="fb-sub2">${esc(poster.footerNote)}</div>` : ""}
    </section>
  </div>`;

  const css = `
.fb-bg{position:absolute;inset:0;background-image:url('{{BG_URL}}');background-size:cover;background-position:center;z-index:0}
.fb-scrim{position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(14,19,28,.72) 0%,rgba(14,19,28,.42) 48%,rgba(10,14,22,.88) 100%)}
.fb-wrap{position:relative;z-index:2;flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:48px 54px 36px;color:#f8fafc}
.fb-tk{padding:92px 58px 52px}
.fb-top{display:flex;justify-content:space-between;align-items:center;gap:16px}
.fb-tag{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.28);padding:8px 20px;border-radius:999px;font-size:20px;font-weight:700;letter-spacing:.08em}
.fb-logos-box{background:rgba(255,255,255,.94);padding:7px 14px;border-radius:12px}
.fb-hero{margin:auto 0;max-width:900px}
.fb-kicker{font-size:24px;font-weight:700;color:#fde68a;letter-spacing:.12em;text-transform:uppercase;margin-bottom:8px}
.fb-title{font-family:'Fraunces',serif;font-size:88px;font-weight:900;line-height:.98;color:#fff;text-shadow:0 6px 24px rgba(0,0,0,.45)}
.fb-tk .fb-title{font-size:100px}
.fb-sub{font-size:24px;color:#fde68a;margin-top:12px;font-weight:600}
.fb-speaker-wrap{margin-top:24px}
.fb-bersama{font-size:18px;letter-spacing:.16em;text-transform:uppercase;color:#cbd5e1}
.fb-speaker{font-size:38px;font-weight:800;margin-top:4px}
.fb-honor{font-size:28px;color:#fde68a;margin-top:2px}
.fb-card{background:rgba(15,23,42,.78);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.22);border-radius:18px;padding:24px 28px;display:flex;flex-direction:column;gap:16px}
.fb-meta{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.fb-lbl{font-size:15px;letter-spacing:.16em;color:#94a3b8;font-weight:700}
.fb-val{font-size:24px;font-weight:800;margin-top:3px;line-height:1.2}
.fb-sub2{font-size:18px;color:#cbd5e1;margin-top:3px}
.fb-time{font-size:22px;font-weight:700;color:#fde68a;margin-top:4px}
.fb-foot{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;padding-top:14px;border-top:1px solid rgba(255,255,255,.16);font-size:18px}
`;

  return {
    bgPrompt:
      "Warm atmospheric Islamic mosque interior at dusk with golden lantern light beams and deep calm shadows, photorealistic editorial photography, no text, no letters, no watermark, no people, no faces, no animals",
    googleFonts: [],
    html,
    css,
  };
}

function brandLogosMarkup(partnerLogos: string[]): string {
  return `<div class="kj-brand-logos">${partnerLogos
    .map((src, i) => `<img src="${src}" alt="Logo ${i + 1}" class="kj-logo-img" />`)
    .join("")}</div>`;
}

function socialRowMarkup(social?: string): string {
  const handle = esc(social?.trim() || DEFAULT_SOCIAL);
  return `<div class="kj-soc"><span class="soc-ic soc-tt">${SVG_TT}</span><span class="soc-ic soc-ig">${SVG_IG}</span><span class="soc-ic soc-fb">${SVG_FB}</span><span class="soc-ic soc-yt">${SVG_YT}</span><span class="kj-handle">${handle}</span></div>`;
}

const BASE_KAJIAN_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{background:#111622;display:flex;align-items:flex-start}
.kj-canvas{position:relative;overflow:hidden;display:flex;flex-direction:column;font-family:'Jakarta',system-ui,sans-serif;color:#f8fafc;background:#111622}
.kj-ig{width:1080px;height:1350px}
.kj-tiktok{width:1080px;height:1920px}
.kj-arab{font-family:'AmiriQuran',serif;unicode-bidi:isolate}
.kj-brand-logos{display:inline-flex;align-items:center;gap:10px}
.kj-logo-img{height:40px;width:auto;max-width:56px;object-fit:contain;display:block}
.kj-soc{display:inline-flex;align-items:center;gap:7px}
.soc-ic{width:24px;height:24px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:#fff;flex-shrink:0}
.soc-ic svg{width:14px;height:14px}
.soc-fb{background:#1877f2}.soc-yt{background:#dc2626}.soc-tt{background:#18181b}.soc-ig{background:linear-gradient(135deg,#f59e0b,#ec4899,#8b5cf6)}
.kj-handle{font-size:17px;font-weight:700;margin-left:3px;white-space:nowrap}
`;

/** Assemble a full self-contained HTML document combining AI layout, fonts, real photo & 4 PNG logos. */
export function assembleKajianHtml(input: {
  poster: KajianPoster;
  design: KajianVisionDesign;
  ratio: Ratio;
  bgDataUrl: string;
  fonts: BuildInput["fonts"];
  partnerLogos: string[];
  bismillahIcon: string;
}): { html: string; selector: { id: string; name: string } } {
  const fontCss = `
@font-face{font-family:'AmiriQuran';src:url('${input.fonts.arabic}') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Jakarta';src:url('${input.fonts.latin}') format('woff2');font-weight:200 800;font-display:block}
@font-face{font-family:'Fraunces';src:url('${input.fonts.display}') format('woff2');font-weight:300 900;font-display:block}
@font-face{font-family:'Bebas';src:url('${input.fonts.condensed}') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Anton';src:url('${input.fonts.impact}') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Pinyon';src:url('${input.fonts.script}') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Kaushan';src:url('${input.fonts.brush}') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Caveat';src:url('${input.fonts.hand}') format('woff2');font-weight:400 700;font-display:block}
@font-face{font-family:'Sacramento';src:url('${input.fonts.signature}') format('woff2');font-weight:400;font-display:block}`;

  const gfontsLink = buildGoogleFontsLink(input.design.googleFonts);
  const logosHtml = brandLogosMarkup(input.partnerLogos);
  const socialHtml = socialRowMarkup(input.poster.social);

  const renderedCss = input.design.css
    .replaceAll("{{BG_URL}}", input.bgDataUrl)
    .replaceAll("{{BISMILLAH_URL}}", input.bismillahIcon);
  const renderedHtml = input.design.html
    .replaceAll("{{BG_URL}}", input.bgDataUrl)
    .replaceAll("{{BISMILLAH_URL}}", input.bismillahIcon)
    .replaceAll("{{BRAND_LOGOS}}", logosHtml)
    .replaceAll("{{SOCIAL_ROW}}", socialHtml);

  const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
${gfontsLink}
<style>${fontCss}\n${BASE_KAJIAN_CSS}\n${renderedCss}
#kajian-poster [data-infaq-label]{background:#166534!important;color:#fff!important;padding:6px 12px;border-radius:6px;display:inline-block}
</style>
</head>
<body>
  <section id="kajian-poster" class="kj-canvas kj-${input.ratio}">${renderedHtml}</section>
</body>
</html>`;

  return {
    html,
    selector: {
      id: "#kajian-poster",
      name: input.ratio === "tiktok" ? "kajian-tiktok-9x16.png" : "kajian-ig-4x5.png",
    },
  };
}
