import type { BuildInput } from "./slides";
import { esc } from "./text";
import type { KajianPoster, KajianStyleId } from "./types";

export const KAJIAN_STYLE_IDS = [
  "warm-mosque",
  "midnight-lantern",
  "kitab-collage",
  "tarbiyah-serif",
  "tabligh-script",
  "sabar-sky",
  "nuzul-minimal",
  "sticker-bold",
  "grunge-book",
] as const satisfies readonly KajianStyleId[];

export const KAJIAN_STYLE_LABELS: Record<KajianStyleId, string> = {
  "warm-mosque": "Warm Mosque (Masjid Hangat)",
  "midnight-lantern": "Midnight Lantern (Klasik Kitab)",
  "kitab-collage": "Kitab Collage (Kertas Terang)",
  "tarbiyah-serif": "Tarbiyah Serif (Skrip Kuning & Serif)",
  "tabligh-script": "Tabligh Script (Skrip & Emas)",
  "sabar-sky": "Sabar Sky (Langit Cerah & Coklat)",
  "nuzul-minimal": "Minimal Sunset (Editorial Bersih)",
  "sticker-bold": "Sticker Bold (Biru & Kuning)",
  "grunge-book": "Grunge Book (Krem & Merah)",
};

export const KAJIAN_STYLE_DESCRIPTIONS: Record<KajianStyleId, string> = {
  "warm-mosque": "Cahaya masjid hangat, judul miring Anton gradasi emas, skrip Bersama",
  "midnight-lantern": "Indigo malam klasik dengan lentera hangat, judul Fraunces & footer putih",
  "kitab-collage": "Dinding & kayu terang kena cahaya matahari, highlight biru lembut & serif",
  "tarbiyah-serif": "Alam/masjid berkabut zamrud, skrip kuning Pinyon menimpa Fraunces putih",
  "tabligh-script": "Senja keemasan dramatis, skrip putih Sacramento di atas Anton kuning",
  "sabar-sky": "Langit siang cerah biru-putih, skrip oranye & tipografi coklat hangat",
  "nuzul-minimal": "Langit senja keemasan, sans-serif putih rata kiri bersih & garis taupe",
  "sticker-bold": "Studio biru safir, judul Anton berbingkai biru tebal + pil kuning miring",
  "grunge-book": "Tekstur tanah hangat dramatis, judul besar dua warna krem & merah",
};

/**
 * Exact photographic background style copied from each reference poster, paired
 * with clean negative space so Flux generates the authentic mood & palette.
 */
export const KAJIAN_STYLE_BG_DIRECTION: Record<KajianStyleId, string> = {
  "warm-mosque":
    "Warm golden backlit mosque interior at sunset, dramatic sunbeams streaming through arched windows, glowing brass mosque lanterns on the right, warm amber and deep brown tones, photorealistic editorial photography",
  "midnight-lantern":
    "Deep midnight navy blue study desk, warm glowing brass Islamic lantern and stacked leather-bound books on lower right and left foreground, soft cool window light rays, deep clean navy negative space in upper-center, photorealistic",
  "kitab-collage":
    "Bright airy off-white sunlit plastered wall and warm wooden table corner with an ornate hardcover classical Islamic kitab standing upright and dried botanicals on the right, clean bright daylight negative space on left, photorealistic",
  "tarbiyah-serif":
    "Lush misty emerald green forest suspension bridge or serene mosque archway pathway leading into morning fog on the right side, rich moody teal-green atmospheric negative space on left, photorealistic",
  "tabligh-script":
    "Dramatic golden-hour sunset sky over a natural rock ledge with an antique open parchment scroll and feather quill on the right side, soft bokeh foreground foliage, clean moody dark amber space on left, photorealistic",
  "sabar-sky":
    "Bright clear sunny blue sky with soft white clouds and warm sunlight glow, Muslim hands raised gently in dua on the right side, airy light pastel blue-white negative space on left, uplifting daytime photography",
  "nuzul-minimal":
    "Cinematic golden-hour warm sunset clouds and quiet open horizon road on the right third, soft warm atmospheric haze and generous clean negative space on the left two-thirds, photorealistic",
  "sticker-bold":
    "Deep vibrant royal sapphire blue studio backdrop with dramatic rim lighting and a symbolic globe or lantern held in hand on the right side, rich blue depth and clean space on left and bottom, photorealistic",
  "grunge-book":
    "Macro textured warm dark brown earth and scattered dry autumn leaves illuminated by subtle warm directional spotlight, earthy sepia tones, clean uncluttered backdrop for bold center typography, photorealistic",
};

export const KAJIAN_FALLBACK_BG = KAJIAN_STYLE_BG_DIRECTION;

export const KAJIAN_COMPOSITION_CUE: Record<KajianStyleId, string> = {
  "warm-mosque": "main visual subject on right side, generous clean warm negative space on left",
  "midnight-lantern": "glowing lantern on lower right, clean dark navy negative space in upper-center",
  "kitab-collage": "book and wooden table on right side, bright clean sunlit plaster space on left",
  "tarbiyah-serif": "scenic mist path on right side, clean dark emerald negative space on left",
  "tabligh-script": "warm golden scene on right side, clean dark atmospheric space on left",
  "sabar-sky": "bright sunny sky glow on right side, clean airy sky negative space on left",
  "nuzul-minimal": "horizon subject on right third, wide clean atmospheric sky on left two-thirds",
  "sticker-bold": "symbolic object on right side, clean royal blue space on left and lower half",
  "grunge-book": "textured earthy backdrop with subtle central spotlight, clean uncluttered space",
};

export function isKajianStyleId(value: string): value is KajianStyleId {
  return (KAJIAN_STYLE_IDS as readonly string[]).includes(value);
}

export function pickKajianStyle(choice?: KajianStyleId | "random"): KajianStyleId {
  if (choice && choice !== "random" && isKajianStyleId(choice)) return choice;
  return KAJIAN_STYLE_IDS[Math.floor(Math.random() * KAJIAN_STYLE_IDS.length)] ?? "warm-mosque";
}

const SVG_USER = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
const SVG_CLOCK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
const SVG_WA = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.12c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.14-.2-1.18-1.57-1.18-2.99 0-1.42.74-2.12 1-2.41.26-.29.57-.36.76-.36h.55c.18 0 .42-.07.65.5.24.58.82 2 .89 2.15.07.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.02 1.12 1 2.07 1.31 2.37 1.46.3.15.47.12.65-.07.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.72.81 2.01.96.3.15.49.22.56.34.07.12.07.7-.17 1.38z"/></svg>`;
const SVG_CAL = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`;
const SVG_PIN = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>`;
const SVG_BOOK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`;
const SVG_IG = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 2A3.75 3.75 0 0 0 4 7.75v8.5A3.75 3.75 0 0 0 7.75 20h8.5A3.75 3.75 0 0 0 20 16.25v-8.5A3.75 3.75 0 0 0 16.25 4h-8.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.25-2.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z"/></svg>`;
const SVG_FB = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg>`;
const SVG_YT = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42A2.5 2.5 0 0 0 2.42 7.19 26 26 0 0 0 2 12a26 26 0 0 0 .42 4.81 2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.42-4.81zM10 15V9l5.2 3-5.2 3z"/></svg>`;
const SVG_TT = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.81a8.26 8.26 0 0 0 4.76 1.5V6.86a4.82 4.82 0 0 1-1-.17z"/></svg>`;

function stripUstadz(name: string): string {
  return name.trim().replace(/^ustadz\s+/i, "");
}

function splitFirstWord(text: string): [string, string] {
  const parts = text.trim().split(/\s+/);
  if (parts.length <= 1) return [text.trim(), ""];
  return [parts[0]!, parts.slice(1).join(" ")];
}

function titleScale(title: string): number {
  const len = title.trim().length;
  if (len <= 20) return 1.15;
  if (len <= 38) return 1.0;
  if (len <= 52) return 0.88;
  return 0.76;
}

function accentTitleHtml(title: string, highlightWords?: string): string {
  const hw = highlightWords?.trim();
  if (hw) {
    const idx = title.toLowerCase().indexOf(hw.toLowerCase());
    if (idx !== -1) {
      const before = title.slice(0, idx);
      const match = title.slice(idx, idx + hw.length);
      const after = title.slice(idx + hw.length);
      return `${esc(before)}<span class="kj-hl">${esc(match)}</span>${esc(after)}`;
    }
  }
  const words = title.trim().split(/\s+/);
  if (words.length <= 2) return esc(title);
  const splitAt = words.length >= 5 ? words.length - 2 : words.length - 1;
  const lead = words.slice(0, splitAt).map(esc).join(" ");
  const tail = words.slice(splitAt).map(esc).join(" ");
  return `${lead} <span class="kj-hl">${tail}</span>`;
}

function partnerLogosHtml(partnerLogos: string[]): string {
  return `
    <div class="partner-logos">
      ${partnerLogos.map((src, idx) => `<img src="${src}" alt="Partner ${idx + 1}" class="p-logo" />`).join("")}
    </div>`;
}

function socialRowHtml(social?: string): string {
  const handle = esc(social || "@at-tadzkirahtv");
  return `
      <div class="kj-soc">
        <span class="soc-ic soc-tt">${SVG_TT}</span>
        <span class="soc-ic soc-ig">${SVG_IG}</span>
        <span class="soc-ic soc-fb">${SVG_FB}</span>
        <span class="soc-ic soc-yt">${SVG_YT}</span>
        <span class="kj-handle">${handle}</span>
      </div>`;
}

function footerBarHtml(
  poster: KajianPoster,
  partnerLogos: string[],
  variant: "light" | "navy" | "dark",
): string {
  const bank = esc(poster.infaq?.bank ?? "BSI");
  const account = esc(poster.infaq?.account ?? "721-936-8687");
  const holder = esc(poster.infaq?.holder ?? "a.n. Masjid Jami At-Tadzkirah");
  const contact = esc(poster.contact ?? "0812-1010-0616");

  return `
  <footer class="kj-footer kj-footer-${variant}">
    <div class="kj-fcol">
      <div class="kj-flabel">Penyelenggara :</div>
      ${partnerLogosHtml(partnerLogos)}
    </div>
    <div class="kj-fcol">
      <div class="kj-flabel">Informasi :</div>
      <div class="kj-fval kj-wa"><span class="kj-wa-ic">${SVG_WA}</span><span>${contact}</span></div>
    </div>
    <div class="kj-fcol">
      <div class="kj-flabel">Infaq &amp; Donasi :</div>
      <div class="kj-infaq">
        <span class="kj-bank">${bank}</span>
        <div class="kj-acc">
          <strong>${account}</strong>
          <small>${holder}</small>
        </div>
      </div>
    </div>
    <div class="kj-fcol">
      <div class="kj-flabel">Sosial Media :</div>
      ${socialRowHtml(poster.social)}
    </div>
  </footer>`;
}

function renderWarmMosque(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  const bank = esc(poster.infaq?.bank ?? "BSI");
  const account = esc(poster.infaq?.account ?? "721-936-8687");
  const holder = esc(poster.infaq?.holder ?? "a.n. Masjid Jami At-Tadzkirah");
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-warm"></div>
  <div class="kj-body kj-body-warm">
    <div class="wm-top">
      <div class="wm-tag">${esc(poster.tag)}</div>
      <div class="wm-top-sep"></div>
      <div class="wm-datetime">
        <div>${esc(poster.date)}</div>
        ${poster.hijriDate ? `<div>/ ${esc(poster.hijriDate)}</div>` : ""}
        <div>${esc(poster.time)}</div>
      </div>
    </div>
    <div class="wm-hero">
      <div class="wm-kicker">${esc(poster.kicker || "DENGAN TEMA")}</div>
      <h1 class="wm-title">${esc(poster.title)}</h1>
      ${poster.dalil?.ref ? `<div class="wm-dalil-ref">${esc(poster.dalil.ref)}</div>` : ""}
      ${!poster.dalil?.ref && poster.kitab ? `<div class="wm-dalil-ref">Kitab: ${esc(poster.kitab.title)}</div>` : ""}
    </div>
    <div class="wm-mid">
      <div class="wm-speaker-col">
        <div class="wm-script">Bersama</div>
        <div class="wm-speaker-row">
          <span class="wm-speaker-name">${esc(poster.speaker)}</span>
          ${poster.speakerHonorific ? `<span class="wm-honorific" dir="rtl">${esc(poster.speakerHonorific)}</span>` : ""}
        </div>
      </div>
      <div class="wm-venue-col">
        <div class="wm-venue-name">${esc(poster.venue)}</div>
        ${poster.address ? `<div class="wm-venue-addr">${esc(poster.address)}</div>` : ""}
      </div>
    </div>
    <div class="wm-bottom-cards">
      <div class="wm-info-box">
        <div class="wm-pill">${SVG_WA} <span>Informasi Kajian</span></div>
        <div class="wm-contact">${esc(poster.contact ?? "0812-1010-0616")} (Call Center)</div>
        ${poster.footerNote ? `<div class="wm-note">${esc(poster.footerNote)}</div>` : ""}
      </div>
      <div class="wm-infaq-card">
        <div class="wm-infaq-label">Dukung Kegiatan Dakwah Melalui Infaq:</div>
        <div class="wm-infaq-bank">${bank} <span>${account}</span></div>
        <div class="wm-infaq-holder">${holder}</div>
      </div>
    </div>
  </div>
  <footer class="wm-strip">
    ${partnerLogosHtml(partnerLogos)}
    <div class="wm-strip-soc">
      ${socialRowHtml(poster.social)}
    </div>
  </footer>`;
}

function renderMidnightLantern(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[], bismillahIcon: string): string {
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-midnight"></div>
  <div class="bismillah-ribbon"><img src="${bismillahIcon}" alt="Bismillah" /></div>
  <div class="kj-body kj-body-midnight">
    <div class="kj-top-center">
      <div class="kj-tag">${esc(poster.tag)}</div>
      ${
        poster.scheduleTag
          ? `<div class="kj-sched-line"><span></span><b>${esc(poster.scheduleTag)}</b><span></span></div>`
          : ""
      }
    </div>
    <div class="kj-hero-center">
      ${poster.kicker ? `<div class="kj-kicker">${esc(poster.kicker)}</div>` : ""}
      <h1 class="kj-title-serif">${accentTitleHtml(poster.title, poster.highlightWords)}</h1>
      ${poster.subtitle ? `<div class="kj-subtitle-italic">${esc(poster.subtitle)}</div>` : ""}
      <div class="kj-rule-short"></div>
      <div class="kj-bersama-label">BERSAMA</div>
      <div class="kj-speaker-serif">${esc(poster.speaker)}</div>
      ${
        poster.speakerHonorific
          ? `<div class="kj-honorific" dir="rtl">${esc(poster.speakerHonorific)}</div>`
          : ""
      }
    </div>
    ${
      poster.kitab
        ? `<div class="kj-kitab-block">
            <div class="kj-kitab-kicker">KITAB</div>
            <div class="kj-kitab-name">${esc(poster.kitab.title)}</div>
            ${poster.kitab.author ? `<div class="kj-kitab-author">${esc(poster.kitab.author)}</div>` : ""}
          </div>`
        : poster.dalil
          ? `<div class="kj-kitab-block">
              ${poster.dalil.text ? `<div class="kj-dalil-text">"${esc(poster.dalil.text)}"</div>` : ""}
              <div class="kj-kitab-author">${esc(poster.dalil.ref)}</div>
            </div>`
          : ""
    }
    <div class="kj-meta-2col">
      <div class="kj-meta-left">
        <div class="kj-meta-strong">${esc(poster.date)}</div>
        ${poster.hijriDate ? `<div class="kj-meta-sub">/ ${esc(poster.hijriDate)}</div>` : ""}
        <div class="kj-meta-strong kj-time-accent">${esc(poster.time)}</div>
      </div>
      <div class="kj-meta-sep"></div>
      <div class="kj-meta-right">
        <div class="kj-meta-strong">${esc(poster.venue)}</div>
        ${poster.address ? `<div class="kj-meta-sub">${esc(poster.address)}</div>` : ""}
      </div>
    </div>
  </div>
  ${footerBarHtml(poster, partnerLogos, "light")}`;
}

function renderKitabCollage(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-collage"></div>
  <div class="cl-corner-tape"></div>
  <div class="kj-body kj-body-collage">
    <div class="cl-top-row">
      <div class="cl-brush-pill">${SVG_BOOK}</div>
      <div class="cl-top-text">
        <div class="cl-tag">${esc(poster.tag)}</div>
        ${poster.kitab ? `<div class="cl-kitab-head">${esc(poster.kitab.title)}</div>` : ""}
      </div>
    </div>
    ${poster.kicker || poster.subtitle ? `<div class="cl-bab-pill">${esc(poster.kicker || poster.subtitle || "")}</div>` : ""}
    <div class="cl-title-wrap">
      <h1 class="cl-title">${esc(poster.title)}</h1>
      <div class="cl-underline"></div>
    </div>
    ${
      poster.dalil?.text
        ? `<div class="cl-quote-card">
            <p class="cl-quote-body">"${esc(poster.dalil.text)}"</p>
            ${poster.dalil.ref ? `<div class="cl-quote-ref">— ${esc(poster.dalil.ref)}</div>` : ""}
          </div>`
        : ""
    }
    <div class="cl-speaker-banner">
      <div class="cl-bersama">BERSAMA</div>
      <div class="cl-speaker-line">
        <span>${esc(poster.speaker)}</span>
        ${poster.speakerHonorific ? `<span class="cl-honorific" dir="rtl">${esc(poster.speakerHonorific)}</span>` : ""}
      </div>
    </div>
    <div class="cl-info-card">
      <div class="cl-info-col">
        <div class="cl-ic-circle">${SVG_CAL}</div>
        <div>
          <div class="cl-info-label">WAKTU</div>
          <div class="cl-info-val">${esc(poster.date)}</div>
          ${poster.hijriDate ? `<div class="cl-info-sub">/ ${esc(poster.hijriDate)}</div>` : ""}
          <div class="cl-time-pill">${esc(poster.time)}</div>
        </div>
      </div>
      <div class="cl-info-sep"></div>
      <div class="cl-info-col">
        <div class="cl-ic-circle">${SVG_PIN}</div>
        <div>
          <div class="cl-info-label">TEMPAT</div>
          <div class="cl-info-val">${esc(poster.venue)}</div>
          ${poster.address ? `<div class="cl-info-sub">${esc(poster.address)}</div>` : ""}
        </div>
      </div>
    </div>
  </div>
  ${footerBarHtml(poster, partnerLogos, "navy")}`;
}

function renderTarbiyahSerif(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  const [first, rest] = splitFirstWord(poster.title);
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-tarbiyah"></div>
  <div class="kj-body kj-body-tarbiyah">
    <div class="ts-top">
      <div>
        <div class="ts-tag">${esc(poster.tag)}</div>
        ${poster.kitab ? `<div class="ts-subtag">${esc(poster.kitab.title)}</div>` : ""}
        <div class="ts-pill">${esc(poster.scheduleTag || "Terbuka untuk Umum")}</div>
      </div>
      <div class="ts-logos">
        ${partnerLogos.map((src, idx) => `<img src="${src}" alt="Partner ${idx + 1}" class="ts-logo-circle" />`).join("")}
      </div>
    </div>
    <div class="ts-hero">
      <div class="ts-title">
        <span class="ts-script">${esc(first)}</span>
        ${rest ? `<span class="ts-serif">${esc(rest)}</span>` : ""}
      </div>
      ${poster.subtitle ? `<div class="ts-sub">${esc(poster.subtitle)}</div>` : ""}
      ${poster.dalil?.ref ? `<div class="ts-ref">${esc(poster.dalil.ref)}</div>` : ""}
    </div>
    <div class="ts-bottom">
      <div class="ts-3col">
        <div class="ts-col">
          <div class="ts-ustadz-lbl">Ustadz</div>
          <div class="ts-speaker">${esc(stripUstadz(poster.speaker))}</div>
          ${poster.speakerHonorific ? `<div class="ts-honorific" dir="rtl">${esc(poster.speakerHonorific)}</div>` : ""}
        </div>
        <div class="ts-col">
          <div class="ts-date-big">${esc(poster.date)}</div>
          ${poster.hijriDate ? `<div class="ts-meta">${esc(poster.hijriDate)}</div>` : ""}
          <div class="ts-meta">${esc(poster.time)}</div>
          <div class="ts-live">Insyaallah disiarkan LIVE</div>
        </div>
        <div class="ts-col">
          <div class="ts-date-big">${esc(poster.venue)}</div>
          ${poster.address ? `<div class="ts-meta">${esc(poster.address)}</div>` : ""}
        </div>
      </div>
      <div class="ts-foot-bar">
        <span>${SVG_WA} ${esc(poster.contact ?? "0812-1010-0616")}</span>
        <span>${esc(poster.infaq?.bank ?? "BSI")} ${esc(poster.infaq?.account ?? "721-936-8687")}</span>
        ${socialRowHtml(poster.social)}
      </div>
    </div>
  </div>`;
}

function renderTablighScript(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  const [first, rest] = splitFirstWord(poster.title);
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-tabligh"></div>
  <div class="kj-body kj-body-tabligh">
    <div class="tb-top">
      <div>
        <div class="tb-tag">${esc(poster.tag)}</div>
        <div class="tb-pill">${esc(poster.scheduleTag || "Terbuka Untuk Umum")}</div>
      </div>
      <div class="ts-logos">
        ${partnerLogos.map((src, idx) => `<img src="${src}" alt="Partner ${idx + 1}" class="ts-logo-circle" />`).join("")}
      </div>
    </div>
    <div class="tb-hero">
      <div class="tb-script">${esc(first)}</div>
      <div class="tb-condensed">${esc(rest || poster.title)}</div>
      ${poster.kitab ? `<div class="tb-kitab">Kitab: ${esc(poster.kitab.title)}</div>` : ""}
    </div>
    <div class="tb-speaker-block">
      <div class="tb-ustadz">Ustadz</div>
      <div class="tb-speaker">${esc(stripUstadz(poster.speaker))}</div>
      ${poster.speakerHonorific ? `<div class="tb-honorific" dir="rtl">${esc(poster.speakerHonorific)}</div>` : ""}
    </div>
    <div class="tb-meta-block">
      <div class="tb-date">${esc(poster.date)}${poster.hijriDate ? ` / ${esc(poster.hijriDate)}` : ""}</div>
      <div class="tb-time">${esc(poster.time)}</div>
      <div class="tb-venue">${esc(poster.venue)}</div>
      ${poster.address ? `<div class="tb-addr">${esc(poster.address)}</div>` : ""}
    </div>
  </div>
  ${footerBarHtml(poster, partnerLogos, "dark")}`;
}

function renderSabarSky(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  const [first, rest] = splitFirstWord(poster.title);
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-sabar"></div>
  <div class="kj-body kj-body-sabar">
    <div class="ts-top">
      <div>
        <div class="sbk-tag">${esc(poster.tag)}</div>
        <div class="sbk-sched">(${esc(poster.scheduleTag || "Terbuka untuk Umum")})</div>
      </div>
      <div class="ts-logos">
        ${partnerLogos.map((src, idx) => `<img src="${src}" alt="Partner ${idx + 1}" class="ts-logo-circle" />`).join("")}
      </div>
    </div>
    <div class="sbk-hero">
      <div class="sbk-script">${esc(first)}</div>
      <div class="sbk-sans">${esc(rest || poster.title)}</div>
      ${poster.kitab ? `<div class="sbk-kitab">Kitab: ${esc(poster.kitab.title)}</div>` : ""}
    </div>
    <div class="sbk-3col">
      <div>
        <div class="sbk-amber">Ustadz</div>
        <div class="sbk-speaker">${esc(stripUstadz(poster.speaker))}</div>
        ${poster.speakerHonorific ? `<div class="sbk-honorific" dir="rtl">${esc(poster.speakerHonorific)}</div>` : ""}
      </div>
      <div>
        <div class="sbk-val-big">${esc(poster.date)}</div>
        ${poster.hijriDate ? `<div class="sbk-meta">${esc(poster.hijriDate)}</div>` : ""}
        <div class="sbk-meta">${esc(poster.time)}</div>
        <div class="sbk-amber-sm">Insyaallah disiarkan LIVE</div>
      </div>
      <div>
        <div class="sbk-val-big">${esc(poster.venue)}</div>
        ${poster.address ? `<div class="sbk-amber-addr">${esc(poster.address)}</div>` : ""}
      </div>
    </div>
  </div>
  ${footerBarHtml(poster, partnerLogos, "light")}`;
}

function renderNuzulMinimal(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-nuzul"></div>
  <div class="kj-body kj-body-nuzul">
    <div class="nz-top">
      <div class="nz-brand-sq">${partnerLogos[0] ? `<img src="${partnerLogos[0]}" alt="Logo" />` : ""}</div>
      <div class="nz-tag-box">
        <div class="nz-tag">${esc(poster.tag)}</div>
        <div class="nz-bar-short"></div>
      </div>
    </div>
    <div class="nz-main">
      <div class="nz-date-head">
        <div>${esc(poster.date)}</div>
        ${poster.hijriDate ? `<div>${esc(poster.hijriDate)}</div>` : ""}
        <div>${esc(poster.time)}</div>
      </div>
      <div class="nz-bar-short"></div>
      <h1 class="nz-title">${accentTitleHtml(poster.title, poster.highlightWords)}</h1>
      <div class="nz-bersama">INSYAA ALLAH BERSAMA:</div>
      <div class="nz-speaker">${esc(poster.speaker)}</div>
      <div class="nz-bar-short"></div>
      <div class="nz-venue">${esc(poster.venue)}</div>
      ${poster.address ? `<div class="nz-addr">${esc(poster.address)}</div>` : ""}
      ${poster.kitab ? `<div class="nz-kitab">KAJIAN KITAB: ${esc(poster.kitab.title)}</div>` : ""}
    </div>
    <div class="nz-foot">
      <div class="nz-logos">${partnerLogosHtml(partnerLogos)}</div>
      <div class="nz-foot-meta">
        ${socialRowHtml(poster.social)}
        <span>WA ${esc(poster.contact ?? "0812-1010-0616")} · ${esc(poster.infaq?.bank ?? "BSI")} ${esc(poster.infaq?.account ?? "721-936-8687")}</span>
      </div>
    </div>
  </div>`;
}

function renderStickerBold(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  const [first, rest] = splitFirstWord(poster.title);
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-sticker"></div>
  <div class="anb-corner-tab">${partnerLogos[0] ? `<img src="${partnerLogos[0]}" alt="Logo" />` : ""}</div>
  <div class="kj-body kj-body-sticker">
    <div class="sb-hero">
      <div class="sb-line-1">${esc(first)}</div>
      ${poster.kicker ? `<div class="sb-yellow-pill">${esc(poster.kicker)}</div>` : ""}
      ${rest ? `<div class="sb-line-2">${esc(rest)}</div>` : ""}
    </div>
    <div class="sb-rows">
      <div class="sb-row">
        <span class="sb-ic">${SVG_USER}</span>
        <div>
          <div class="sb-lbl">Bersama</div>
          <div class="sb-val">${esc(poster.speaker)}</div>
        </div>
      </div>
      <div class="sb-row">
        <span class="sb-ic">${SVG_CAL}</span>
        <div>
          <div class="sb-val">${esc(poster.date)}</div>
          ${poster.hijriDate ? `<div class="sb-sub">${esc(poster.hijriDate)}</div>` : ""}
        </div>
      </div>
      <div class="sb-row">
        <span class="sb-ic">${SVG_CLOCK}</span>
        <div class="sb-val">${esc(poster.time)}</div>
      </div>
      <div class="sb-row">
        <span class="sb-ic">${SVG_PIN}</span>
        <div>
          <div class="sb-val">${esc(poster.venue)}</div>
          ${poster.address ? `<div class="sb-sub">${esc(poster.address)}</div>` : ""}
        </div>
      </div>
    </div>
    <div class="anb-foot-row">
      <div class="anb-pill-bar">
        <div class="anb-logos">${partnerLogosHtml(partnerLogos)}</div>
        ${socialRowHtml(poster.social)}
        <span>${esc(poster.infaq?.bank ?? "BSI")} ${esc(poster.infaq?.account ?? "721-936-8687")}</span>
      </div>
      <div class="anb-live-pill">LIVE ${SVG_YT}</div>
    </div>
  </div>`;
}

function renderGrungeBook(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  const [first, rest] = splitFirstWord(poster.title);
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-grunge"></div>
  <div class="anb-corner-tab">${partnerLogos[0] ? `<img src="${partnerLogos[0]}" alt="Logo" />` : ""}</div>
  <div class="kj-body kj-body-grunge">
    <div class="gb-tag">${esc(poster.tag)}</div>
    <div class="gb-hero">
      <div class="gb-title-top">${esc(first)}</div>
      ${rest ? `<div class="gb-title-bot">${esc(rest)}</div>` : ""}
      ${poster.kitab ? `<div class="gb-kitab-pill">Kitab: ${esc(poster.kitab.title)}</div>` : ""}
    </div>
    <div class="gb-grid">
      <div class="gb-col">
        <div class="sb-row">
          <span class="sb-ic">${SVG_USER}</span>
          <div>
            <div class="sb-lbl">Bersama</div>
            <div class="sb-val">${esc(poster.speaker)}</div>
          </div>
        </div>
        <div class="sb-row">
          <span class="sb-ic">${SVG_CAL}</span>
          <div>
            <div class="sb-val">${esc(poster.date)}</div>
            ${poster.hijriDate ? `<div class="sb-sub">${esc(poster.hijriDate)}</div>` : ""}
          </div>
        </div>
      </div>
      <div class="gb-col">
        <div class="sb-row">
          <span class="sb-ic">${SVG_CLOCK}</span>
          <div class="sb-val">${esc(poster.time)}</div>
        </div>
        <div class="sb-row">
          <span class="sb-ic">${SVG_PIN}</span>
          <div>
            <div class="sb-val">${esc(poster.venue)}</div>
            ${poster.address ? `<div class="sb-sub">${esc(poster.address)}</div>` : ""}
          </div>
        </div>
      </div>
    </div>
    <div class="gb-info-line">
      <span class="gb-info-ic">i</span>
      <span>WA ${esc(poster.contact ?? "0812-1010-0616")} · Infaq ${esc(poster.infaq?.bank ?? "BSI")} ${esc(poster.infaq?.account ?? "721-936-8687")}</span>
    </div>
    <div class="anb-foot-row">
      <div class="anb-pill-bar">
        <div class="anb-logos">${partnerLogosHtml(partnerLogos)}</div>
        ${socialRowHtml(poster.social)}
      </div>
      <div class="anb-live-pill">LIVE ${SVG_YT}</div>
    </div>
  </div>`;
}

function fallbackBgSvg(style: KajianStyleId): string {
  const palettes: Record<KajianStyleId, [string, string, string]> = {
    "warm-mosque": ["#7c4a1a", "#1c1208", "#fbbf24"],
    "midnight-lantern": ["#102d52", "#071426", "#f59e0b"],
    "kitab-collage": ["#ebe6dc", "#d6cfc2", "#93c5fd"],
    "tarbiyah-serif": ["#214e3a", "#0b1912", "#fde047"],
    "tabligh-script": ["#5c3718", "#18100a", "#facc15"],
    "sabar-sky": ["#bae6fd", "#60a5fa", "#fef3c7"],
    "nuzul-minimal": ["#78593c", "#1e293b", "#fde68a"],
    "sticker-bold": ["#1d4ed8", "#082f60", "#38bdf8"],
    "grunge-book": ["#7c2d12", "#29140b", "#f59e0b"],
  };
  const [c1, c2, glow] = palettes[style];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
    <defs>
      <radialGradient id="g" cx="76%" cy="38%" r="74%">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </radialGradient>
      <radialGradient id="gl" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${glow}" stop-opacity=".44"/>
        <stop offset="60%" stop-color="${glow}" stop-opacity=".14"/>
        <stop offset="100%" stop-color="${c2}" stop-opacity="0"/>
      </radialGradient>
      <filter id="blur"><feGaussianBlur stdDeviation="24"/></filter>
    </defs>
    <rect width="1080" height="1350" fill="url(#g)"/>
    <polygon points="660,0 1040,0 1240,1350 500,1350" fill="${glow}" opacity=".09"/>
    <circle cx="820" cy="540" r="390" fill="url(#gl)"/>
    <circle cx="720" cy="360" r="74" fill="${glow}" opacity=".18" filter="url(#blur)"/>
    <circle cx="930" cy="680" r="96" fill="#fff" opacity=".12" filter="url(#blur)"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function renderInner(
  poster: KajianPoster,
  style: KajianStyleId,
  bgUrl: string | null,
  partnerLogos: string[],
  bismillahIcon: string,
): string {
  const seal =
    style !== "midnight-lantern" && poster.showBismillah && bismillahIcon
      ? `<div class="kj-bismillah-seal"><img src="${bismillahIcon}" alt="Bismillah" /></div>`
      : "";
  switch (style) {
    case "warm-mosque":
      return seal + renderWarmMosque(poster, bgUrl, partnerLogos);
    case "midnight-lantern":
      return renderMidnightLantern(poster, bgUrl, partnerLogos, bismillahIcon);
    case "kitab-collage":
      return seal + renderKitabCollage(poster, bgUrl, partnerLogos);
    case "tarbiyah-serif":
      return seal + renderTarbiyahSerif(poster, bgUrl, partnerLogos);
    case "tabligh-script":
      return seal + renderTablighScript(poster, bgUrl, partnerLogos);
    case "sabar-sky":
      return seal + renderSabarSky(poster, bgUrl, partnerLogos);
    case "nuzul-minimal":
      return seal + renderNuzulMinimal(poster, bgUrl, partnerLogos);
    case "sticker-bold":
      return seal + renderStickerBold(poster, bgUrl, partnerLogos);
    case "grunge-book":
      return seal + renderGrungeBook(poster, bgUrl, partnerLogos);
  }
}

const KAJIAN_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{background:#111622;display:flex;flex-direction:column;gap:24px;align-items:flex-start}
.kj-canvas{position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;font-family:'Jakarta',system-ui,sans-serif;color:#f8fafc;background:#111622}
.kj-canvas::after{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;opacity:.04;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.kj-ig{width:1080px;height:1350px}
.kj-tk{width:1080px;height:1920px}
.kj-bg{position:absolute;inset:0;background-size:cover;background-position:center;z-index:0}
.kj-scrim{position:absolute;inset:0;z-index:1}

/* Directional reference-faithful scrims (preserve photography vividly) */
.kj-scrim-warm{background:linear-gradient(95deg,rgba(18,11,5,.72) 0%,rgba(24,15,7,.32) 48%,transparent 82%),linear-gradient(180deg,rgba(14,9,4,.46) 0%,transparent 35%,rgba(10,7,3,.82) 86%)}
.kj-scrim-midnight{background:radial-gradient(circle at 50% 38%,rgba(12,30,58,.28),rgba(6,16,32,.76) 78%),linear-gradient(180deg,rgba(7,19,38,.7) 0%,rgba(8,22,44,.18) 45%,rgba(5,14,29,.84) 100%)}
.kj-scrim-collage{background:linear-gradient(95deg,rgba(241,239,233,.82) 0%,rgba(241,239,233,.56) 44%,rgba(241,239,233,.04) 84%),linear-gradient(180deg,rgba(241,239,233,.24) 0%,rgba(241,239,233,.7) 86%)}
.kj-scrim-tarbiyah{background:linear-gradient(95deg,rgba(10,22,16,.7) 0%,rgba(10,22,16,.3) 46%,transparent 82%),linear-gradient(180deg,rgba(8,16,12,.25) 0%,transparent 40%,rgba(6,10,8,.82) 88%)}
.kj-scrim-tabligh{background:linear-gradient(95deg,rgba(16,13,9,.68) 0%,rgba(16,13,9,.3) 45%,transparent 82%),linear-gradient(180deg,rgba(12,10,8,.3) 0%,transparent 42%,rgba(10,8,6,.82) 86%)}
.kj-scrim-sabar{background:linear-gradient(95deg,rgba(245,248,252,.82) 0%,rgba(245,248,252,.48) 48%,transparent 84%),linear-gradient(180deg,rgba(255,255,255,.22) 0%,transparent 42%,rgba(255,255,255,.88) 88%)}
.kj-scrim-nuzul{background:linear-gradient(95deg,rgba(20,24,28,.7) 0%,rgba(20,24,28,.34) 50%,transparent 86%)}
.kj-scrim-sticker{background:radial-gradient(circle at 72% 42%,rgba(14,116,194,.24),rgba(8,47,96,.8) 78%),linear-gradient(180deg,rgba(7,42,88,.54) 0%,rgba(7,42,88,.25) 45%,rgba(5,28,64,.84) 88%)}
.kj-scrim-grunge{background:radial-gradient(circle at 50% 40%,rgba(92,54,32,.22),rgba(36,20,12,.8) 80%),linear-gradient(180deg,rgba(36,20,12,.54) 0%,rgba(36,20,12,.2) 45%,rgba(26,14,8,.84) 88%)}

.kj-body{position:relative;z-index:2;flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:56px 64px 36px}
.kj-tk .kj-body{padding:110px 68px 56px}

/* Shared Footer */
.kj-footer{position:relative;z-index:3;display:grid;grid-template-columns:1.15fr 1fr 1.25fr 1.15fr;gap:20px;align-items:center;padding:22px 44px;border-top:1px solid rgba(255,255,255,.1)}
.kj-tk .kj-footer{padding:28px 48px 44px}
.kj-footer-light{background:#f8fafc;color:#0f172a;border-top:none}
.kj-footer-navy{background:#122543;color:#f8fafc}
.kj-footer-dark{background:rgba(16,18,24,.95);color:#f8fafc}
.kj-fcol{display:flex;flex-direction:column;gap:7px}
.kj-flabel{font-size:16px;font-weight:600;opacity:.75}
.partner-logos{display:flex;align-items:center;gap:10px}
.p-logo{width:40px;height:40px;object-fit:contain;filter:drop-shadow(0 0 2px rgba(255,255,255,.32)) drop-shadow(0 2px 6px rgba(0,0,0,.45))}
.kj-footer-light .p-logo,.anb-corner-tab img,.ts-logo-circle{filter:drop-shadow(0 1px 3px rgba(0,0,0,.14))}
.kj-bismillah-seal{position:absolute;top:46px;right:52px;z-index:4;width:58px;height:58px;opacity:.88;pointer-events:none}
.kj-bismillah-seal img{width:100%;height:100%;object-fit:contain;filter:brightness(0) invert(1)}
.kj-s-warm-mosque .kj-bismillah-seal img{filter:brightness(0) invert(1) sepia(1) saturate(2.5) hue-rotate(6deg)}
.kj-s-kitab-collage .kj-bismillah-seal img,.kj-s-sabar-sky .kj-bismillah-seal img{filter:none;opacity:.85}
.kj-s-tarbiyah-serif .kj-bismillah-seal,.kj-s-tabligh-script .kj-bismillah-seal,.kj-s-sabar-sky .kj-bismillah-seal{top:120px;right:56px}
.kj-s-sticker-bold .kj-bismillah-seal,.kj-s-grunge-book .kj-bismillah-seal{top:128px;right:58px}
.kj-hl{color:#fde68a}
.kj-s-nuzul-minimal .kj-hl{color:#e2c7a4}
.kj-wa{display:flex;align-items:center;gap:8px;font-size:20px;font-weight:700;white-space:nowrap}
.kj-wa-ic{width:30px;height:30px;border-radius:50%;background:#16a34a;color:#fff;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}
.kj-wa-ic svg{width:17px;height:17px}
.kj-infaq{display:flex;align-items:center;gap:10px}
.kj-bank{font-size:24px;font-weight:900;color:#0d9488;letter-spacing:-.02em}
.kj-footer-navy .kj-bank,.kj-footer-dark .kj-bank{color:#2dd4bf}
.kj-acc{display:flex;flex-direction:column;line-height:1.15}
.kj-acc strong{font-size:19px;font-weight:800;white-space:nowrap}
.kj-acc small{font-size:13px;opacity:.78}
.kj-soc{display:flex;align-items:center;gap:7px}
.soc-ic{width:24px;height:24px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:#fff;flex-shrink:0}
.soc-ic svg{width:15px;height:15px}
.soc-fb{background:#1877f2}.soc-yt{background:#dc2626}.soc-tt{background:#18181b}.soc-ig{background:linear-gradient(135deg,#f59e0b,#ec4899,#8b5cf6)}
.kj-handle{font-size:16px;font-weight:700;margin-left:4px;white-space:nowrap}

/* 1. Warm Mosque */
.kj-body-warm{padding:48px 56px 26px;justify-content:space-between;gap:14px}
.wm-top{display:flex;align-items:center;gap:20px;color:#fef3c7}
.wm-tag{font-size:26px;font-weight:800;line-height:1.15;max-width:250px;letter-spacing:.03em;text-transform:uppercase}
.wm-top-sep{width:3px;height:78px;background:#fef3c7;opacity:.8}
.wm-datetime{font-size:24px;font-weight:700;line-height:1.3;text-transform:uppercase}
.wm-hero{max-width:820px;transform:skewY(-3deg)}
.wm-kicker{font-family:'Anton',sans-serif;font-size:40px;letter-spacing:.06em;color:#fde68a;margin-bottom:6px}
.wm-title{font-family:'Anton',sans-serif;font-size:calc(118px * var(--tscale,1));line-height:.94;text-transform:uppercase;background:linear-gradient(180deg,#ffffff 20%,#f3d7a3 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 8px 18px rgba(0,0,0,.68))}
.kj-tk .wm-title{font-size:calc(132px * var(--tscale,1))}
.wm-dalil-ref{font-size:26px;font-weight:700;color:#fef3c7;margin-top:12px;text-align:right;transform:skewY(3deg)}
.wm-mid{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;margin-top:6px}
.wm-script{font-family:'Sacramento',cursive;font-size:56px;color:#fde68a;line-height:.8}
.wm-speaker-row{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}
.wm-speaker-name{font-size:33px;font-weight:800;text-transform:uppercase;color:#fff;letter-spacing:.02em}
.wm-honorific{font-family:'AmiriQuran',serif;font-size:32px;color:#fde68a}
.wm-venue-col{text-align:right;max-width:420px}
.wm-venue-name{font-size:26px;font-weight:800;text-transform:uppercase;color:#fff}
.wm-venue-addr{font-size:18px;color:#e7e5e4;line-height:1.35;margin-top:4px}
.wm-bottom-cards{display:grid;grid-template-columns:1.1fr 1fr;gap:28px;align-items:center;margin-top:16px}
.wm-pill{display:inline-flex;align-items:center;gap:10px;background:#f5e6c8;color:#1c1917;padding:7px 18px;border-radius:999px;font-size:20px;font-weight:700;margin-bottom:8px}
.wm-pill svg{width:18px;height:18px}
.wm-contact{font-size:24px;font-weight:700;color:#fff}
.wm-note{font-size:16px;color:#d6d3d1;margin-top:4px;line-height:1.3}
.wm-infaq-card{padding:8px 0;text-align:right}
.wm-infaq-label{font-size:15px;color:#fde68a;margin-bottom:4px}
.wm-infaq-bank{font-size:28px;font-weight:900;color:#fff}
.wm-infaq-bank span{color:#fde68a}
.wm-infaq-holder{font-size:15px;color:#e7e5e4}
.wm-strip{position:relative;z-index:3;background:#141417;padding:18px 48px;display:flex;align-items:center;justify-content:space-between}
.kj-tk .wm-strip{padding:24px 48px 40px}
.wm-strip-soc{display:flex;align-items:center;gap:10px;color:#fff}
.wm-strip-soc .soc-ic{background:#fff;color:#141417;border-radius:50%}

/* 2. Midnight Lantern */
.bismillah-ribbon{position:absolute;top:0;left:36px;z-index:4;background:#efe6d5;padding:12px 12px 10px;border-radius:0 0 8px 8px;box-shadow:0 6px 16px rgba(0,0,0,.32)}
.bismillah-ribbon img{width:44px;height:44px;object-fit:contain;display:block}
.kj-body-midnight{align-items:center;text-align:center;justify-content:space-between;gap:16px}
.kj-top-center{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%;padding:0 100px}
.kj-tag{font-size:21px;font-weight:600;letter-spacing:.26em;text-transform:uppercase;color:#e2e8f0}
.kj-sched-line{display:flex;align-items:center;gap:16px;width:78%;font-size:21px;letter-spacing:.18em;color:#f8fafc}
.kj-sched-line span{flex:1;height:1px;background:rgba(255,255,255,.32)}
.kj-sched-line b{font-weight:600;white-space:nowrap}
.kj-hero-center{display:flex;flex-direction:column;align-items:center;gap:14px;max-width:920px;margin:auto 0;padding:12px 0}
.kj-kicker{font-size:24px;letter-spacing:.26em;color:#cbd5e1;font-weight:600;text-transform:uppercase}
.kj-title-serif{font-family:'Fraunces',serif;font-size:calc(96px * var(--tscale,1));font-weight:800;line-height:1.0;letter-spacing:-.025em;color:#f8fafc;text-shadow:0 6px 28px rgba(0,0,0,.5)}
.kj-tk .kj-title-serif{font-size:calc(110px * var(--tscale,1))}
.kj-subtitle-italic{font-family:'Fraunces',serif;font-style:italic;font-size:32px;color:#e2e8f0}
.kj-rule-short{width:140px;height:1px;background:rgba(255,255,255,.4);margin:10px 0}
.kj-bersama-label{font-size:21px;letter-spacing:.26em;color:#cbd5e1;font-weight:500}
.kj-speaker-serif{font-family:'Fraunces',serif;font-size:46px;font-weight:700;color:#fff}
.kj-honorific{font-family:'AmiriQuran',serif;font-size:36px;color:#e2e8f0;margin-top:-4px}
.kj-kitab-block{text-align:center;align-self:center;max-width:780px;display:flex;flex-direction:column;gap:4px}
.kj-kitab-kicker{font-size:20px;letter-spacing:.24em;color:#cbd5e1}
.kj-kitab-name{font-family:'Fraunces',serif;font-size:50px;font-weight:700;color:#fff;line-height:1.08}
.kj-kitab-author{font-family:'Fraunces',serif;font-style:italic;font-size:26px;color:#cbd5e1}
.kj-dalil-text{font-family:'Fraunces',serif;font-style:italic;font-size:25px;color:#f1f5f9;line-height:1.4}
.kj-meta-2col{display:grid;grid-template-columns:1fr 2px 1fr;gap:34px;width:100%;align-items:center;text-align:left;padding:18px 18px 6px;border-top:1px solid rgba(255,255,255,.16)}
.kj-meta-left{text-align:right}
.kj-meta-sep{height:92px;background:rgba(255,255,255,.35)}
.kj-meta-strong{font-size:28px;font-weight:700;color:#fff;line-height:1.25}
.kj-meta-sub{font-size:22px;color:#cbd5e1;line-height:1.35}
.kj-time-accent{margin-top:6px;color:#fde68a}

/* 3. Kitab Collage */
.kj-s-kitab-collage{color:#122543;background:#eceae4}
.cl-corner-tape{position:absolute;top:0;left:0;width:130px;height:130px;background:linear-gradient(135deg,#8da4be 50%,transparent 51%);z-index:2;opacity:.85}
.kj-body-collage{padding:52px 60px 32px;color:#122543;justify-content:space-between;gap:16px}
.cl-top-row{display:flex;align-items:center;gap:14px}
.cl-brush-pill{color:#122543;display:inline-flex;align-items:center}
.cl-brush-pill svg{width:34px;height:34px}
.cl-tag{font-family:'Caveat',cursive;font-size:34px;font-weight:700;color:#1e3a5f;line-height:1}
.cl-kitab-head{font-family:'Fraunces',serif;font-size:22px;font-weight:700;color:#334155;line-height:1.1}
.cl-bab-pill{align-self:flex-start;background:#122543;color:#fff;padding:6px 22px;clip-path:polygon(2% 8%,99% 0%,97% 92%,0% 100%);font-family:'Caveat',cursive;font-size:32px;font-weight:700;transform:rotate(-1.2deg)}
.cl-title-wrap{margin:auto 0;max-width:880px;padding:10px 0}
.cl-title{font-family:'Fraunces',serif;font-size:calc(94px * var(--tscale,1));font-weight:900;line-height:1.0;letter-spacing:-.025em;color:#0f2444;background:linear-gradient(180deg,transparent 56%,rgba(147,197,253,.45) 56%);display:inline;padding:0 6px}
.kj-tk .cl-title{font-size:calc(108px * var(--tscale,1))}
.cl-underline{width:220px;height:5px;background:#122543;margin-top:16px}
.cl-quote-card{position:relative;margin-top:14px;max-width:600px;background:rgba(255,255,255,.72);border-left:5px solid #122543;padding:18px 24px}
.cl-quote-body{font-family:'Fraunces',serif;font-style:italic;font-size:22px;line-height:1.45;color:#1e293b}
.cl-quote-ref{font-size:19px;font-weight:700;color:#0f2444;margin-top:6px}
.cl-speaker-banner{border-top:2px solid #122543;border-bottom:2px solid rgba(18,37,67,.25);padding:14px 0;text-align:left;margin-top:8px}
.cl-bersama{font-size:15px;letter-spacing:.22em;color:#475569;font-weight:800}
.cl-speaker-line{display:flex;align-items:baseline;gap:14px;font-size:36px;font-weight:800;color:#0f2444;margin-top:2px;flex-wrap:wrap}
.cl-honorific{font-family:'AmiriQuran',serif;font-size:30px;color:#1e3a5f;font-weight:400}
.cl-info-card{padding:8px 0 4px;display:grid;grid-template-columns:1fr 2px 1fr;gap:28px;align-items:start}
.cl-info-sep{height:82px;background:rgba(18,37,67,.2)}
.cl-info-col{display:flex;align-items:flex-start;gap:14px}
.cl-ic-circle{width:38px;height:38px;color:#122543;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:2px}
.cl-ic-circle svg{width:28px;height:28px}
.cl-info-label{font-size:15px;font-weight:800;letter-spacing:.16em;color:#475569}
.cl-info-val{font-size:25px;font-weight:800;color:#0f2444;line-height:1.2;margin-top:2px}
.cl-info-sub{font-size:19px;color:#334155;margin-top:2px}
.cl-time-pill{display:inline-block;background:#122543;color:#fff;padding:4px 16px;border-radius:4px;font-size:19px;font-weight:700;margin-top:8px}

/* 4. Tarbiyah Serif (Meniti Shiratal Mustaqim) */
.kj-body-tarbiyah{padding:56px 64px 36px}
.ts-top{display:flex;justify-content:space-between;align-items:flex-start;gap:20px}
.ts-tag{font-size:28px;font-weight:800;color:#fff;letter-spacing:.02em}
.ts-subtag{font-size:21px;color:#e2e8f0;margin-top:2px}
.ts-pill{display:inline-block;background:#facc15;color:#18181b;padding:5px 16px;border-radius:999px;font-size:17px;font-weight:800;margin-top:10px}
.ts-logos{display:flex;gap:10px;align-items:center}
.ts-logo-circle{width:52px;height:52px;border-radius:50%;object-fit:contain;background:#fff;padding:4px;box-shadow:0 6px 16px rgba(0,0,0,.35)}
.ts-hero{max-width:860px;margin:auto 0}
.ts-title{display:flex;flex-direction:column}
.ts-script{font-family:'Pinyon',cursive;font-size:158px;line-height:.74;color:#fde047;text-shadow:0 6px 20px rgba(0,0,0,.55);margin-bottom:-26px;position:relative;z-index:2}
.kj-tk .ts-script{font-size:178px;margin-bottom:-30px}
.ts-serif{font-family:'Fraunces',serif;font-size:calc(106px * var(--tscale,1));font-weight:900;line-height:.90;letter-spacing:-.025em;color:#fff;text-shadow:0 6px 24px rgba(0,0,0,.5)}
.kj-tk .ts-serif{font-size:calc(120px * var(--tscale,1))}
.ts-sub{font-size:26px;color:#e2e8f0;margin-top:14px}
.ts-ref{font-size:22px;font-weight:700;color:#fde047;margin-top:8px}
.ts-bottom{display:flex;flex-direction:column;gap:18px}
.ts-3col{display:grid;grid-template-columns:1fr 1.15fr 1fr;gap:22px;align-items:start}
.ts-ustadz-lbl{font-size:24px;font-weight:700;color:#fde047}
.ts-speaker{font-size:29px;font-weight:800;color:#fff;line-height:1.15}
.ts-honorific{font-family:'AmiriQuran',serif;font-size:28px;color:#fde047;margin-top:2px}
.ts-date-big{font-size:24px;font-weight:800;color:#fff;line-height:1.2}
.ts-meta{font-size:18px;color:#e2e8f0;line-height:1.35;margin-top:2px}
.ts-live{font-size:18px;font-weight:800;color:#fde047;margin-top:4px}
.ts-foot-bar{display:flex;justify-content:space-between;align-items:center;padding-top:14px;border-top:1px solid rgba(255,255,255,.22);font-size:18px;font-weight:700;color:#f8fafc}
.ts-foot-bar span{display:inline-flex;align-items:center;gap:8px}
.ts-foot-bar svg{width:18px;height:18px}

/* 5. Tabligh Script (Lima Wasiat Jibril) */
.kj-body-tabligh{padding:56px 64px 32px}
.tb-top{display:flex;justify-content:space-between;align-items:flex-start}
.tb-tag{font-size:26px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#fff}
.tb-pill{display:inline-block;background:#eab308;color:#18181b;padding:5px 16px;border-radius:999px;font-size:17px;font-weight:800;margin-top:8px}
.tb-hero{max-width:840px;margin:auto 0}
.tb-script{font-family:'Sacramento',cursive;font-size:148px;line-height:.72;color:#fff;text-shadow:0 4px 16px rgba(0,0,0,.45);margin-bottom:-26px;position:relative;z-index:2}
.kj-tk .tb-script{font-size:168px;margin-bottom:-30px}
.tb-condensed{font-family:'Anton',sans-serif;font-size:calc(122px * var(--tscale,1));line-height:.92;text-transform:uppercase;color:#facc15;text-shadow:0 6px 20px rgba(0,0,0,.55)}
.kj-tk .tb-condensed{font-size:calc(138px * var(--tscale,1))}
.tb-kitab{font-size:24px;font-weight:700;color:#fef3c7;margin-top:12px}
.tb-speaker-block{text-align:center;margin-top:10px}
.tb-ustadz{font-size:22px;color:#fde047;font-weight:700}
.tb-speaker{font-size:36px;font-weight:800;color:#fff}
.tb-honorific{font-family:'AmiriQuran',serif;font-size:30px;color:#fde047}
.tb-meta-block{text-align:center;margin-top:12px}
.tb-date{font-size:25px;font-weight:800;color:#fff}
.tb-time{font-size:23px;font-weight:700;color:#fde047;margin-top:2px}
.tb-venue{font-size:22px;font-weight:800;color:#facc15;margin-top:6px}
.tb-addr{font-size:18px;color:#e5e7eb;margin-top:2px}

/* 6. Sabar Sky (Antara Sabar & Syukur — bright daylight) */
.kj-s-sabar-sky{color:#4a3525;background:#dbeafe}
.kj-body-sabar{color:#4a3525;padding:56px 64px 36px}
.sbk-tag{font-size:28px;font-weight:800;color:#5c4033}
.sbk-sched{font-size:20px;font-weight:600;color:#6d4c3d;margin-top:2px}
.sbk-hero{max-width:840px;margin:auto 0}
.sbk-script{font-family:'Sacramento',cursive;font-size:152px;line-height:.72;color:#f59e0b;margin-bottom:-26px;position:relative;z-index:2}
.kj-tk .sbk-script{font-size:170px;margin-bottom:-30px}
.sbk-sans{font-family:'Anton',sans-serif;font-size:calc(118px * var(--tscale,1));line-height:.92;color:#6b4c3b;text-transform:none}
.kj-tk .sbk-sans{font-size:calc(132px * var(--tscale,1))}
.sbk-kitab{font-size:22px;font-weight:700;color:#b45309;margin-top:12px}
.sbk-3col{display:grid;grid-template-columns:1fr 1.15fr 1fr;gap:22px;align-items:start}
.sbk-amber{font-size:24px;font-weight:700;color:#d97706}
.sbk-speaker{font-size:28px;font-weight:800;color:#3f2c22;line-height:1.15}
.sbk-honorific{font-family:'AmiriQuran',serif;font-size:26px;color:#d97706}
.sbk-val-big{font-size:24px;font-weight:800;color:#3f2c22;line-height:1.2}
.sbk-meta{font-size:18px;color:#4a3525;line-height:1.35;margin-top:2px}
.sbk-amber-sm{font-size:18px;font-weight:800;color:#d97706;margin-top:4px}
.sbk-amber-addr{font-size:18px;font-weight:700;color:#d97706;line-height:1.3;margin-top:3px}

/* 7. Nuzul Minimal (Bertamasya Bersama Keluarga) */
.kj-body-nuzul{padding:58px 66px 40px;text-align:left}
.nz-top{display:flex;align-items:center;gap:18px}
.nz-brand-sq{width:68px;height:68px;background:rgba(255,255,255,.16);border-radius:8px;display:flex;align-items:center;justify-content:center;padding:8px}
.nz-brand-sq img{width:100%;height:100%;object-fit:contain;filter:brightness(0) invert(1)}
.nz-tag{font-size:22px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#fff}
.nz-bar-short{width:78px;height:4px;background:#b99c7b;margin:10px 0}
.nz-main{margin:auto 0;max-width:860px}
.nz-date-head{font-size:23px;font-weight:700;line-height:1.35;color:#e2e8f0;text-transform:uppercase}
.nz-title{font-size:calc(96px * var(--tscale,1));font-weight:900;line-height:.96;letter-spacing:-.025em;text-transform:uppercase;color:#fff;margin:8px 0 18px}
.kj-tk .nz-title{font-size:calc(110px * var(--tscale,1))}
.nz-bersama{font-size:20px;font-weight:600;letter-spacing:.08em;color:#e2e8f0}
.nz-speaker{font-size:32px;font-weight:800;text-transform:uppercase;color:#fff;margin-bottom:8px}
.nz-venue{font-size:24px;font-weight:800;text-transform:uppercase;color:#fff;margin-top:6px}
.nz-addr{font-size:19px;color:#e2e8f0;line-height:1.35;margin-top:2px}
.nz-kitab{font-size:19px;font-weight:700;color:#fde68a;margin-top:10px}
.nz-foot{display:flex;justify-content:space-between;align-items:center;gap:16px;padding-top:16px;border-top:1px solid rgba(255,255,255,.2)}
.nz-foot-meta{display:flex;flex-direction:column;align-items:flex-end;font-size:17px;font-weight:700;color:#f1f5f9;gap:4px}

/* 8. Sticker Bold & 9. Grunge Book */
.anb-corner-tab{position:absolute;top:0;right:48px;z-index:4;background:#fff;padding:14px 16px 12px;border-radius:0 0 22px 22px;box-shadow:0 8px 20px rgba(0,0,0,.28)}
.anb-corner-tab img{width:64px;height:64px;object-fit:contain;display:block}
.kj-body-sticker{padding:70px 64px 40px}
.sb-hero{display:flex;flex-direction:column;align-items:flex-start;max-width:880px;margin:auto 0}
.sb-line-1,.sb-line-2{font-family:'Anton',sans-serif;font-size:calc(124px * var(--tscale,1));line-height:.92;text-transform:uppercase;color:#fff;-webkit-text-stroke:12px #1d4ed8;paint-order:stroke fill;filter:drop-shadow(0 8px 14px rgba(0,0,0,.45))}
.kj-tk .sb-line-1,.kj-tk .sb-line-2{font-size:calc(138px * var(--tscale,1))}
.sb-yellow-pill{background:#facc15;color:#1e3a8a;font-size:28px;font-weight:900;padding:4px 22px;border-radius:12px;transform:rotate(-3deg);margin:6px 0 8px 4px;z-index:2;box-shadow:0 6px 14px rgba(0,0,0,.28)}
.sb-rows{display:flex;flex-direction:column;gap:18px;margin-top:auto;margin-bottom:24px}
.sb-row{display:flex;align-items:flex-start;gap:16px}
.sb-ic{width:34px;height:34px;color:#e0f2fe;flex-shrink:0;margin-top:4px}
.sb-ic svg{width:32px;height:32px}
.sb-lbl{font-size:20px;color:#bae6fd;font-weight:600}
.sb-val{font-size:30px;font-weight:800;color:#fff;line-height:1.18}
.sb-sub{font-size:21px;color:#e0f2fe;margin-top:2px}
.anb-foot-row{display:flex;align-items:center;gap:14px}
.anb-pill-bar{flex:1;background:#0f295c;border-radius:16px;padding:12px 20px;display:flex;align-items:center;justify-content:space-between;gap:14px;font-size:18px;font-weight:700;color:#fff}
.anb-logos .p-logo{width:32px;height:32px}
.anb-live-pill{background:#e11d48;color:#fff;border-radius:16px;padding:12px 20px;font-size:18px;font-weight:900;display:inline-flex;align-items:center;gap:8px}
.anb-live-pill svg{width:20px;height:20px}

.kj-body-grunge{padding:76px 64px 40px}
.gb-tag{font-size:28px;font-weight:700;letter-spacing:.42em;text-transform:uppercase;color:#f5f5f4}
.gb-hero{margin:auto 0;max-width:920px}
.gb-title-top{font-family:'Anton',sans-serif;font-size:calc(128px * var(--tscale,1));line-height:.92;text-transform:uppercase;color:#f5ebe0;text-shadow:0 8px 22px rgba(0,0,0,.55)}
.gb-title-bot{font-family:'Anton',sans-serif;font-size:calc(128px * var(--tscale,1));line-height:.92;text-transform:uppercase;color:#dc2626;text-shadow:0 8px 22px rgba(0,0,0,.55)}
.kj-tk .gb-title-top,.kj-tk .gb-title-bot{font-size:calc(142px * var(--tscale,1))}
.gb-kitab-pill{display:inline-block;margin-top:14px;background:rgba(245,235,224,.15);border:1px solid rgba(245,235,224,.35);color:#fef3c7;padding:6px 18px;border-radius:999px;font-size:21px;font-weight:700}
.gb-grid{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:16px}
.gb-col{display:flex;flex-direction:column;gap:18px}
.gb-info-line{display:flex;align-items:center;justify-content:center;gap:12px;margin:18px 0 14px;font-size:21px;font-weight:700;color:#f5f5f4}
.gb-info-ic{width:34px;height:34px;border-radius:50%;background:#0284c7;color:#fff;font-family:'Fraunces',serif;font-style:italic;font-weight:900;display:inline-flex;align-items:center;justify-content:center;font-size:22px}
`;

export function buildKajianPage(input: {
  poster: KajianPoster;
  style: KajianStyleId;
  bgDataUrl: string | null;
  fonts: BuildInput["fonts"];
  logoIcon: string;
  partnerLogos?: string[];
  bismillahIcon?: string;
}): { html: string; selectors: Array<{ id: string; name: string }> } {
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

  const logosList = input.partnerLogos?.length ? input.partnerLogos : [input.logoIcon];
  const bismillah = input.bismillahIcon || input.logoIcon;
  const resolvedBg = input.bgDataUrl || fallbackBgSvg(input.style);
  const inner = renderInner(input.poster, input.style, resolvedBg, logosList, bismillah);
  const cls = `kj-canvas kj-s-${input.style}`;
  const tscale = titleScale(input.poster.title);
  const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<style>${fontCss}\n${KAJIAN_CSS}</style>
</head>
<body style="--tscale:${tscale}">
  <section id="kajian-ig" class="${cls} kj-ig">${inner}</section>
  <section id="kajian-tiktok" class="${cls} kj-tk">${inner}</section>
</body>
</html>`;

  return {
    html,
    selectors: [
      { id: "#kajian-ig", name: "kajian-ig-4x5.png" },
      { id: "#kajian-tiktok", name: "kajian-tiktok-9x16.png" },
    ],
  };
}
