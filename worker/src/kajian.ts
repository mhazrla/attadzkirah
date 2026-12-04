import type { BuildInput } from "./slides";
import { esc } from "./text";
import type { KajianPoster, KajianStyleId } from "./types";

export const KAJIAN_STYLE_IDS = [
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
] as const satisfies readonly KajianStyleId[];

export const KAJIAN_STYLE_LABELS: Record<KajianStyleId, string> = {
  "midnight-lantern": "Midnight Lantern (Klasik Kitab)",
  "warm-mosque": "Warm Mosque (Masjid Hangat)",
  "kitab-collage": "Kitab Collage (Kertas & Kuas)",
  "emerald-arch": "Emerald Arch (Kubah Zamrud)",
  "swiss-dakwah": "Swiss Dakwah (Grid Modern)",
  "obsidian-gold": "Obsidian & Gold (Elegan Gelap)",
  "tarbiyah-serif": "Tarbiyah Serif (Skrip & Serif)",
  "tabligh-script": "Tabligh Script (Skrip & Condensed)",
  "nuzul-minimal": "Minimal Editorial (Kiri Bersih)",
  "chalk-board": "Chalkboard Classic (Papan Tulis)",
  "sticker-bold": "Sticker Bold (3D Biru Kuning)",
  "grunge-book": "Grunge Book (Bedah Buku)",
};

export const KAJIAN_STYLE_DESCRIPTIONS: Record<KajianStyleId, string> = {
  "midnight-lantern": "Navy gelap klasik, judul serif Fraunces, blok kitab, footer putih 4 kolom",
  "warm-mosque": "Cahaya masjid hangat, judul miring Anton gradasi emas, header tanggal terpisah",
  "kitab-collage": "Kolase kertas terang, pil kuas navy, kartu kutipan, banner pemateri penuh",
  "emerald-arch": "Nuansa zamrud & emas dengan bingkai lengkung Islami dan tata letak editorial",
  "swiss-dakwah": "Poster tipografi Swiss modern: krem hangat, arang, aksen terakota, grid tegas",
  "obsidian-gold": "Hitam obsidian mewah dengan aksen emas, kartu jadwal kaca gelap",
  "tarbiyah-serif": "Kata pertama skrip Pinyon kuning di atas Fraunces serif tebal + grid 3 kolom",
  "tabligh-script": "Kombinasi skrip Sacramento besar dengan Anton condensed tinggi & info terstruktur",
  "nuzul-minimal": "Tipografi sans-serif rata kiri bersih dengan garis pemisah tipis & ruang atmosferik",
  "chalk-board": "Gaya papan tulis gelap dengan header atas tegas, ilustrasi tengah, dan footer garis",
  "sticker-bold": "Judul Anton tebal berbingkai stiker biru + pil kuning, baris ikon, dan bar sosial",
  "grunge-book": "Tipografi besar dua warna (krem & merah) dengan ikon 2 kolom & info lokasi",
};

export const KAJIAN_FALLBACK_BG: Record<KajianStyleId, string> = {
  "midnight-lantern":
    "Dark moody midnight blue Islamic study desk with a glowing brass lantern on the right, leather-bound classical Arabic books, soft window light rays on the left, deep clean dark navy background space for typography, photorealistic, no text",
  "warm-mosque":
    "Warm golden backlit mosque interior at sunset, soft bokeh hanging mosque lanterns, silhouette of a Muslim man in white kufi cap sitting in the lower right corner, generous clean warm atmospheric space on the left for poster text, photorealistic, no text",
  "kitab-collage":
    "Warm sunlit wooden table with dried white flowers in soft focus and a classic leather-bound Islamic book on the right, bright airy off-white plastered wall background on the left, clean minimalist aesthetic, no text",
  "emerald-arch":
    "Deep emerald green and dark teal mosque courtyard archways at twilight with warm subtle golden ambient light, soft depth of field, generous clean dark emerald space in the center, no text",
  "swiss-dakwah":
    "Minimalist warm cream architectural concrete and subtle sunlit geometric shadow lines, soft neutral daylight aesthetic, clean uncluttered surface for Swiss typographic poster, no text",
  "obsidian-gold":
    "Luxury dark obsidian marble and subtle warm amber gold rim lighting in a quiet modern Islamic library, deep shadows, generous clean dark space for gold and white typography, no text",
  "tarbiyah-serif":
    "Atmospheric moody nature or Islamic architecture scene with generous dark negative space on the left for serif and script typography, subtle golden rim light on the right, photorealistic, no text",
  "tabligh-script":
    "Warm golden hour atmospheric backdrop with subtle symbolic object on the right side and clean uncluttered space on the left for bold condensed and script typography, photorealistic, no text",
  "nuzul-minimal":
    "Minimalist cinematic sky or quiet horizon scene with soft muted clouds and ample clean negative space on the left two-thirds for clean white sans-serif typography, no text",
  "chalk-board":
    "Deep teal-slate textured chalkboard background with subtle central symbolic Islamic illustration and clean dark top and bottom areas for crisp white condensed typography, no text",
  "sticker-bold":
    "Deep royal blue atmospheric radial background with subtle symbolic object on the right side and generous clean dark blue space on the left and bottom for bold sticker typography, photorealistic, no text",
  "grunge-book":
    "Warm earthy textured soil or dark sepia atmospheric backdrop with subtle autumn leaves and clean moody negative space for bold two-tone cream and crimson typography, no text",
};

export const KAJIAN_COMPOSITION_CUE: Record<KajianStyleId, string> = {
  "midnight-lantern": "main visual subject on lower edges, deep clean dark negative space in upper-center",
  "warm-mosque": "main visual subject on right side, generous clean warm negative space on left",
  "kitab-collage": "main visual subject on right side, bright airy clean negative space on left",
  "emerald-arch": "soft centered depth-of-field archway, clean dark emerald space in center",
  "swiss-dakwah": "subtle minimalist architectural texture, clean bright negative space throughout",
  "obsidian-gold": "warm amber rim light on right edge, deep clean dark negative space on left",
  "tarbiyah-serif": "main visual subject on right side, clean dark atmospheric space on left",
  "tabligh-script": "symbolic subject on right side, clean dark atmospheric space on left",
  "nuzul-minimal": "quiet minimalist subject on right third, wide clean negative space on left two-thirds",
  "chalk-board": "symbolic illustration centered in middle, clean dark slate space at top and bottom",
  "sticker-bold": "symbolic object on right side, clean royal blue space on left and lower half",
  "grunge-book": "warm earthy textured backdrop, clean uncluttered space for large center typography",
};

export function isKajianStyleId(value: string): value is KajianStyleId {
  return (KAJIAN_STYLE_IDS as readonly string[]).includes(value);
}

export function pickKajianStyle(choice?: KajianStyleId | "random"): KajianStyleId {
  if (choice && choice !== "random" && isKajianStyleId(choice)) return choice;
  return KAJIAN_STYLE_IDS[Math.floor(Math.random() * KAJIAN_STYLE_IDS.length)] ?? "midnight-lantern";
}

const SVG_USER = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
const SVG_CLOCK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
const SVG_WA = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.12c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.14-.2-1.18-1.57-1.18-2.99 0-1.42.74-2.12 1-2.41.26-.29.57-.36.76-.36h.55c.18 0 .42-.07.65.5.24.58.82 2 .89 2.15.07.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.02 1.12 1 2.07 1.31 2.37 1.46.3.15.47.12.65-.07.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.72.81 201.96.3.15.49.22.56.34.07.12.07.7-.17 1.38z"/></svg>`;
const SVG_CAL = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`;
const SVG_PIN = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>`;
const SVG_BOOK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`;
const SVG_IG = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 2A3.75 3.75 0 0 0 4 7.75v8.5A3.75 3.75 0 0 0 7.75 20h8.5A3.75 3.75 0 0 0 20 16.25v-8.5A3.75 3.75 0 0 0 16.25 4h-8.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.25-2.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z"/></svg>`;
const SVG_FB = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg>`;
const SVG_YT = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42A2.5 2.5 0 0 0 2.42 7.19 26 26 0 0 0 2 12a26 26 0 0 0 .42 4.81 2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.42-4.81zM10 15V9l5.2 3-5.2 3z"/></svg>`;
const SVG_TT = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.81a8.26 8.26 0 0 0 4.76 1.5V6.86a4.82 4.82 0 0 1-1-.17z"/></svg>`;
const SVG_MOSQUE_BADGE = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c-.7 1.3-2 2.2-2 3.8 0 1.1.9 2 2 2s2-.9 2-2c0-1.6-1.3-2.5-2-3.8zm-5 7v2H5v10h14V11h-2V9c0-1.7-2.2-3-5-3s-5 1.3-5 3zm2 10v-4a3 3 0 0 1 6 0v4H9z"/></svg>`;
const SVG_CRESCENT_BADGE = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z"/></svg>`;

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
          : `<div class="kj-spacer"></div>`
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
      poster.dalil?.text || poster.subtitle
        ? `<div class="cl-quote-card">
            <span class="cl-quote-mark">“</span>
            <p class="cl-quote-body">${esc(poster.dalil?.text ? `"${poster.dalil.text}"` : poster.subtitle ?? "")}</p>
            ${poster.dalil?.ref ? `<div class="cl-quote-ref">— ${esc(poster.dalil.ref)}</div>` : ""}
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

function renderEmeraldArch(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-emerald"></div>
  <div class="ea-arch-frame"></div>
  <div class="kj-body kj-body-emerald">
    <div class="ea-header">
      <span class="ea-badge">${esc(poster.tag)}</span>
      ${poster.scheduleTag ? `<span class="ea-sched">${esc(poster.scheduleTag)}</span>` : ""}
    </div>
    <div class="ea-center">
      ${poster.kicker ? `<div class="ea-kicker">${esc(poster.kicker)}</div>` : ""}
      <h1 class="ea-title">${accentTitleHtml(poster.title, poster.highlightWords)}</h1>
      ${poster.subtitle ? `<div class="ea-sub">${esc(poster.subtitle)}</div>` : ""}
      ${
        poster.kitab
          ? `<div class="ea-kitab">Kitab: <strong>${esc(poster.kitab.title)}</strong>${poster.kitab.author ? ` · ${esc(poster.kitab.author)}` : ""}</div>`
          : ""
      }
      ${
        poster.dalil?.text
          ? `<div class="ea-dalil">"${esc(poster.dalil.text)}" <span>${esc(poster.dalil.ref)}</span></div>`
          : poster.dalil?.ref
            ? `<div class="ea-dalil-ref">${esc(poster.dalil.ref)}</div>`
            : ""
      }
      <div class="ea-speaker-box">
        <div class="ea-bersama">Pemateri</div>
        <div class="ea-speaker">${esc(poster.speaker)}</div>
        ${poster.speakerHonorific ? `<div class="ea-honorific" dir="rtl">${esc(poster.speakerHonorific)}</div>` : ""}
      </div>
    </div>
    <div class="ea-grid">
      <div class="ea-cell">
        <div class="ea-cell-lbl">${SVG_CAL} TANGGAL &amp; WAKTU</div>
        <div class="ea-cell-val">${esc(poster.date)}</div>
        ${poster.hijriDate ? `<div class="ea-cell-sub">${esc(poster.hijriDate)}</div>` : ""}
        <div class="ea-cell-accent">${esc(poster.time)}</div>
      </div>
      <div class="ea-cell">
        <div class="ea-cell-lbl">${SVG_PIN} LOKASI</div>
        <div class="ea-cell-val">${esc(poster.venue)}</div>
        ${poster.address ? `<div class="ea-cell-sub">${esc(poster.address)}</div>` : ""}
      </div>
    </div>
  </div>
  ${footerBarHtml(poster, partnerLogos, "dark")}`;
}

function renderSwissDakwah(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  return `
  <div class="kj-bg kj-bg-subtle" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-swiss"></div>
  <div class="kj-body kj-body-swiss">
    <div class="sw-top">
      <span class="sw-tag">${esc(poster.tag)}</span>
      <span class="sw-sched">${esc(poster.scheduleTag || poster.date)}</span>
    </div>
    <div class="sw-rule-bold"></div>
    <div class="sw-main">
      ${poster.kicker ? `<div class="sw-kicker">${esc(poster.kicker)}</div>` : ""}
      <h1 class="sw-title">${accentTitleHtml(poster.title, poster.highlightWords)}</h1>
      ${poster.subtitle ? `<div class="sw-sub">${esc(poster.subtitle)}</div>` : ""}
      ${
        poster.dalil?.text
          ? `<blockquote class="sw-quote">"${esc(poster.dalil.text)}" <footer>${esc(poster.dalil.ref)}</footer></blockquote>`
          : poster.dalil?.ref
            ? `<div class="sw-ref">${esc(poster.dalil.ref)}</div>`
            : ""
      }
    </div>
    <div class="sw-speaker-row">
      <div>
        <div class="sw-lbl">PEMATERI</div>
        <div class="sw-speaker">${esc(poster.speaker)}</div>
        ${poster.speakerHonorific ? `<div class="sw-honorific" dir="rtl">${esc(poster.speakerHonorific)}</div>` : ""}
      </div>
      ${
        poster.kitab
          ? `<div class="sw-kitab">
              <div class="sw-lbl">KITAB RUJUKAN</div>
              <div class="sw-kitab-val">${esc(poster.kitab.title)}</div>
              ${poster.kitab.author ? `<div class="sw-kitab-auth">${esc(poster.kitab.author)}</div>` : ""}
            </div>`
          : ""
      }
    </div>
    <div class="sw-meta-bar">
      <div class="sw-meta-item">
        <div class="sw-lbl">HARI / TANGGAL</div>
        <div class="sw-meta-val">${esc(poster.date)}</div>
        ${poster.hijriDate ? `<div class="sw-meta-sub">${esc(poster.hijriDate)}</div>` : ""}
      </div>
      <div class="sw-meta-item">
        <div class="sw-lbl">WAKTU</div>
        <div class="sw-meta-val sw-accent">${esc(poster.time)}</div>
      </div>
      <div class="sw-meta-item">
        <div class="sw-lbl">TEMPAT</div>
        <div class="sw-meta-val">${esc(poster.venue)}</div>
        ${poster.address ? `<div class="sw-meta-sub">${esc(poster.address)}</div>` : ""}
      </div>
    </div>
  </div>
  ${footerBarHtml(poster, partnerLogos, "navy")}`;
}

function renderObsidianGold(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-obsidian"></div>
  <div class="kj-body kj-body-obsidian">
    <div class="ob-top">
      <div class="ob-pill">${esc(poster.tag)}</div>
      ${poster.scheduleTag ? `<div class="ob-sched">${esc(poster.scheduleTag)}</div>` : ""}
    </div>
    <div class="ob-hero">
      ${poster.kicker ? `<div class="ob-kicker">${esc(poster.kicker)}</div>` : ""}
      <h1 class="ob-title">${accentTitleHtml(poster.title, poster.highlightWords)}</h1>
      <div class="ob-gold-line"></div>
      ${poster.subtitle ? `<div class="ob-sub">${esc(poster.subtitle)}</div>` : ""}
      ${
        poster.kitab
          ? `<div class="ob-kitab">KITAB: <strong>${esc(poster.kitab.title)}</strong>${poster.kitab.author ? ` — ${esc(poster.kitab.author)}` : ""}</div>`
          : ""
      }
      ${
        poster.dalil?.text
          ? `<div class="ob-dalil">"${esc(poster.dalil.text)}" <span>${esc(poster.dalil.ref)}</span></div>`
          : poster.dalil?.ref
            ? `<div class="ob-dalil-ref">${esc(poster.dalil.ref)}</div>`
            : ""
      }
    </div>
    <div class="ob-speaker-card">
      <div class="ob-lbl">BERSAMA PEMATERI</div>
      <div class="ob-speaker-row">
        <span class="ob-speaker">${esc(poster.speaker)}</span>
        ${poster.speakerHonorific ? `<span class="ob-honorific" dir="rtl">${esc(poster.speakerHonorific)}</span>` : ""}
      </div>
    </div>
    <div class="ob-glass-grid">
      <div class="ob-glass">
        <div class="ob-lbl">${SVG_CAL} WAKTU PELAKSANAAN</div>
        <div class="ob-val">${esc(poster.date)}</div>
        ${poster.hijriDate ? `<div class="ob-subval">${esc(poster.hijriDate)}</div>` : ""}
        <div class="ob-time">${esc(poster.time)}</div>
      </div>
      <div class="ob-glass">
        <div class="ob-lbl">${SVG_PIN} LOKASI KAJIAN</div>
        <div class="ob-val">${esc(poster.venue)}</div>
        ${poster.address ? `<div class="ob-subval">${esc(poster.address)}</div>` : ""}
      </div>
    </div>
  </div>
  ${footerBarHtml(poster, partnerLogos, "dark")}`;
}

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
  if (len <= 18) return 1.15;
  if (len <= 32) return 1.0;
  if (len <= 48) return 0.86;
  return 0.74;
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

function renderChalkBoard(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-chalk"></div>
  <div class="kj-body kj-body-chalk">
    <div class="cb-top">
      <h2 class="cb-tag">${esc(poster.tag)}</h2>
      <div class="cb-speaker">Bersama ${esc(poster.speaker)}</div>
      ${poster.speakerHonorific ? `<div class="cb-honorific" dir="rtl">${esc(poster.speakerHonorific)}</div>` : ""}
    </div>
    <div class="kj-spacer"></div>
    <div class="cb-bottom">
      <h1 class="cb-title">${esc(poster.title)}</h1>
      ${
        poster.kitab
          ? `<div class="cb-kitab">Mengacu Kitab ${esc(poster.kitab.title)}${poster.kitab.author ? ` - ${esc(poster.kitab.author)}` : ""}</div>`
          : poster.subtitle
            ? `<div class="cb-kitab">${esc(poster.subtitle)}</div>`
            : ""
      }
      <div class="cb-rule"></div>
      <div class="cb-meta-row">
        <div class="cb-meta-left">
          <div>${esc(poster.date)} · ${esc(poster.time)}</div>
          <div>${esc(poster.venue)}${poster.address ? ` (${esc(poster.address)})` : ""}</div>
        </div>
        <div class="cb-meta-sep"></div>
        <div class="cb-meta-right">
          <div class="cb-logos">${partnerLogosHtml(partnerLogos)}</div>
          ${socialRowHtml(poster.social)}
          <div class="cb-infaq">${esc(poster.infaq?.bank ?? "BSI")} ${esc(poster.infaq?.account ?? "721-936-8687")} · WA ${esc(poster.contact ?? "0812-1010-0616")}</div>
        </div>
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

function renderInner(
  poster: KajianPoster,
  style: KajianStyleId,
  bgUrl: string | null,
  partnerLogos: string[],
  bismillahIcon: string,
): string {
  const seal =
    style === "midnight-lantern"
      ? ""
      : `<div class="kj-bismillah-seal"><img src="${bismillahIcon}" alt="Bismillah" /></div>`;
  switch (style) {
    case "midnight-lantern":
      return renderMidnightLantern(poster, bgUrl, partnerLogos, bismillahIcon);
    case "warm-mosque":
      return seal + renderWarmMosque(poster, bgUrl, partnerLogos);
    case "kitab-collage":
      return seal + renderKitabCollage(poster, bgUrl, partnerLogos);
    case "emerald-arch":
      return seal + renderEmeraldArch(poster, bgUrl, partnerLogos);
    case "swiss-dakwah":
      return seal + renderSwissDakwah(poster, bgUrl, partnerLogos);
    case "obsidian-gold":
      return seal + renderObsidianGold(poster, bgUrl, partnerLogos);
    case "tarbiyah-serif":
      return seal + renderTarbiyahSerif(poster, bgUrl, partnerLogos);
    case "tabligh-script":
      return seal + renderTablighScript(poster, bgUrl, partnerLogos);
    case "nuzul-minimal":
      return seal + renderNuzulMinimal(poster, bgUrl, partnerLogos);
    case "chalk-board":
      return seal + renderChalkBoard(poster, bgUrl, partnerLogos);
    case "sticker-bold":
      return seal + renderStickerBold(poster, bgUrl, partnerLogos);
    case "grunge-book":
      return seal + renderGrungeBook(poster, bgUrl, partnerLogos);
  }
}

const KAJIAN_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{background:#0b0f17;display:flex;flex-direction:column;gap:24px;align-items:flex-start}
.kj-canvas{position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;font-family:'Jakarta',system-ui,sans-serif;color:#f8fafc;background:#111622}
.kj-canvas::after{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;opacity:.045;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.kj-ig{width:1080px;height:1350px}
.kj-tk{width:1080px;height:1920px}
.kj-bg{position:absolute;inset:0;background-size:cover;background-position:center;z-index:0}
.kj-bg-subtle{opacity:.28}
.kj-scrim{position:absolute;inset:0;z-index:1}
.kj-scrim-midnight{background:radial-gradient(circle at 50% 38%,rgba(12,30,58,.32),rgba(6,16,32,.78) 78%),linear-gradient(180deg,rgba(7,19,38,.72) 0%,rgba(8,22,44,.22) 45%,rgba(5,14,29,.84) 100%)}
.kj-scrim-warm{background:linear-gradient(95deg,rgba(18,11,5,.74) 0%,rgba(24,15,7,.36) 48%,transparent 82%),linear-gradient(180deg,rgba(14,9,4,.48) 0%,transparent 35%,rgba(10,7,3,.82) 86%)}
.kj-scrim-collage{background:linear-gradient(95deg,rgba(241,239,233,.84) 0%,rgba(241,239,233,.62) 44%,rgba(241,239,233,.06) 84%),linear-gradient(180deg,rgba(241,239,233,.28) 0%,rgba(241,239,233,.72) 86%)}
.kj-scrim-emerald{background:radial-gradient(circle at 50% 34%,rgba(6,78,59,.24),rgba(2,36,28,.82) 80%),linear-gradient(180deg,rgba(2,36,28,.62) 0%,rgba(6,78,59,.18) 48%,rgba(2,26,20,.88) 90%)}
.kj-scrim-swiss{background:rgba(245,241,232,.76)}
.kj-scrim-obsidian{background:radial-gradient(circle at 74% 36%,rgba(245,158,11,.18),transparent 52%),linear-gradient(95deg,rgba(14,16,22,.82) 0%,rgba(14,16,22,.46) 50%,rgba(14,16,22,.12) 100%)}
.kj-scrim-tarbiyah{background:linear-gradient(95deg,rgba(10,22,16,.74) 0%,rgba(10,22,16,.34) 46%,transparent 82%),linear-gradient(180deg,rgba(8,16,12,.3) 0%,transparent 42%,rgba(6,10,8,.84) 88%)}
.kj-scrim-tabligh{background:linear-gradient(95deg,rgba(16,13,9,.72) 0%,rgba(16,13,9,.34) 45%,transparent 82%),linear-gradient(180deg,rgba(12,10,8,.34) 0%,transparent 42%,rgba(10,8,6,.82) 86%)}
.kj-scrim-nuzul{background:linear-gradient(95deg,rgba(20,24,28,.74) 0%,rgba(20,24,28,.38) 50%,transparent 86%)}
.kj-scrim-chalk{background:radial-gradient(circle at 50% 48%,rgba(20,52,54,.18),rgba(12,28,30,.78) 78%),linear-gradient(180deg,rgba(12,28,30,.78) 0%,rgba(12,28,30,.12) 34%,rgba(12,28,30,.12) 64%,rgba(10,22,24,.86) 86%)}
.kj-scrim-sticker{background:radial-gradient(circle at 72% 42%,rgba(14,116,194,.28),rgba(8,47,96,.84) 78%),linear-gradient(180deg,rgba(7,42,88,.58) 0%,rgba(7,42,88,.3) 45%,rgba(5,28,64,.86) 88%)}
.kj-scrim-grunge{background:radial-gradient(circle at 50% 40%,rgba(92,54,32,.25),rgba(36,20,12,.82) 80%),linear-gradient(180deg,rgba(36,20,12,.58) 0%,rgba(36,20,12,.22) 45%,rgba(26,14,8,.86) 88%)}

.kj-body{position:relative;z-index:2;flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:56px 64px 36px}
.kj-tk .kj-body{padding:110px 68px 56px}
.kj-spacer{flex:1}

/* Shared Footer */
.kj-footer{position:relative;z-index:3;display:grid;grid-template-columns:1.15fr 1fr 1.25fr 1.1fr;gap:20px;align-items:center;padding:22px 44px;border-top:1px solid rgba(255,255,255,.1)}
.kj-tk .kj-footer{padding:28px 48px 44px}
.kj-footer-light{background:#f8fafc;color:#0f172a;border-top:none}
.kj-footer-navy{background:#122543;color:#f8fafc}
.kj-footer-dark{background:rgba(7,11,18,.95);color:#f8fafc}
.kj-fcol{display:flex;flex-direction:column;gap:7px}
.kj-flabel{font-size:16px;font-weight:600;opacity:.75}
.partner-logos{display:flex;align-items:center;gap:10px}
.p-logo{width:40px;height:40px;object-fit:contain;filter:drop-shadow(0 0 2px rgba(255,255,255,.32)) drop-shadow(0 2px 6px rgba(0,0,0,.45))}
.kj-footer-light .p-logo,.anb-corner-tab img,.ts-logo-circle{filter:drop-shadow(0 1px 3px rgba(0,0,0,.14))}
.kj-bismillah-seal{position:absolute;top:46px;right:52px;z-index:4;width:58px;height:58px;opacity:.88;pointer-events:none}
.kj-bismillah-seal img{width:100%;height:100%;object-fit:contain;filter:brightness(0) invert(1)}
.kj-s-warm-mosque .kj-bismillah-seal img,.kj-s-emerald-arch .kj-bismillah-seal img,.kj-s-obsidian-gold .kj-bismillah-seal img{filter:brightness(0) invert(1) sepia(1) saturate(2.5) hue-rotate(6deg)}
.kj-s-kitab-collage .kj-bismillah-seal img,.kj-s-swiss-dakwah .kj-bismillah-seal img{filter:none;opacity:.85}
.kj-s-tarbiyah-serif .kj-bismillah-seal,.kj-s-tabligh-script .kj-bismillah-seal{top:120px;right:56px}
.kj-s-sticker-bold .kj-bismillah-seal,.kj-s-grunge-book .kj-bismillah-seal{top:128px;right:58px}
.kj-s-swiss-dakwah .kj-bismillah-seal{top:96px;right:62px}
.kj-s-obsidian-gold .kj-bismillah-seal{top:108px;right:64px}
.kj-s-emerald-arch .kj-bismillah-seal{top:48px;left:50%;transform:translateX(-50%);right:auto;width:48px;height:48px}
.kj-s-emerald-arch .kj-body-emerald{padding-top:110px}
.kj-hl{color:#fde68a}
.kj-s-swiss-dakwah .kj-hl{color:#c2410c}
.kj-s-nuzul-minimal .kj-hl{color:#e2c7a4}
.kj-s-emerald-arch .kj-hl,.kj-s-obsidian-gold .kj-hl{color:#fbbf24}
.p-emblem{width:36px;height:36px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:#fff}
.p-emblem svg{width:20px;height:20px}
.p-em-1{background:#15803d}.p-em-2{background:#0369a1}.p-em-3{background:#b45309}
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

/* 1. Midnight Lantern */
.bismillah-ribbon{position:absolute;top:0;left:36px;z-index:4;background:#efe6d5;padding:12px 12px 10px;border-radius:0 0 8px 8px;box-shadow:0 6px 16px rgba(0,0,0,.32)}
.bismillah-ribbon img{width:44px;height:44px;object-fit:contain;display:block}
.kj-body-midnight{align-items:center;text-align:center;justify-content:flex-start;gap:24px}
.kj-top-center{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%;padding:0 110px}
.kj-tag{font-size:20px;font-weight:600;letter-spacing:.26em;text-transform:uppercase;color:#e2e8f0}
.kj-sched-line{display:flex;align-items:center;gap:16px;width:78%;font-size:20px;letter-spacing:.18em;color:#f8fafc}
.kj-sched-line span{flex:1;height:1px;background:rgba(255,255,255,.32)}
.kj-sched-line b{font-weight:600;white-space:nowrap}
.kj-hero-center{display:flex;flex-direction:column;align-items:center;gap:14px;max-width:880px;margin:auto 0;padding:16px 0}
.kj-kicker{font-size:22px;letter-spacing:.26em;color:#cbd5e1;font-weight:600;text-transform:uppercase}
.kj-title-serif{font-family:'Fraunces',serif;font-size:calc(84px * var(--tscale,1));font-weight:800;line-height:1.0;letter-spacing:-.025em;color:#f8fafc;text-shadow:0 6px 28px rgba(0,0,0,.5)}
.kj-tk .kj-title-serif{font-size:calc(96px * var(--tscale,1))}
.kj-subtitle-italic{font-family:'Fraunces',serif;font-style:italic;font-size:32px;color:#e2e8f0}
.kj-rule-short{width:140px;height:1px;background:rgba(255,255,255,.4);margin:10px 0}
.kj-bersama-label{font-size:21px;letter-spacing:.26em;color:#cbd5e1;font-weight:500}
.kj-speaker-serif{font-family:'Fraunces',serif;font-size:44px;font-weight:700;color:#fff}
.kj-honorific{font-family:'AmiriQuran',serif;font-size:34px;color:#e2e8f0;margin-top:-4px}
.kj-kitab-block{text-align:left;align-self:flex-start;margin-left:290px;max-width:600px;display:flex;flex-direction:column;gap:4px}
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

/* 2. Warm Mosque */
.kj-body-warm{padding:52px 60px 28px}
.wm-top{display:flex;align-items:center;gap:20px;color:#fef3c7}
.wm-tag{font-size:25px;font-weight:800;line-height:1.15;max-width:240px;letter-spacing:.03em;text-transform:uppercase}
.wm-top-sep{width:3px;height:78px;background:#fef3c7;opacity:.8}
.wm-datetime{font-size:23px;font-weight:700;line-height:1.3;text-transform:uppercase}
.wm-hero{margin-top:24px;max-width:660px;transform:skewY(-3deg)}
.wm-kicker{font-family:'Anton',sans-serif;font-size:32px;letter-spacing:.06em;color:#fde68a;margin-bottom:4px}
.wm-title{font-family:'Anton',sans-serif;font-size:88px;line-height:.98;text-transform:uppercase;background:linear-gradient(180deg,#ffffff 20%,#f3d7a3 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 6px 14px rgba(0,0,0,.65))}
.kj-tk .wm-title{font-size:102px}
.wm-dalil-ref{font-size:26px;font-weight:700;color:#fef3c7;margin-top:12px;text-align:right;transform:skewY(3deg)}
.wm-mid{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;margin-top:18px}
.wm-script{font-family:'Sacramento',cursive;font-size:52px;color:#fde68a;line-height:.8}
.wm-speaker-row{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}
.wm-speaker-name{font-size:30px;font-weight:800;text-transform:uppercase;color:#fff;letter-spacing:.02em}
.wm-honorific{font-family:'AmiriQuran',serif;font-size:30px;color:#fde68a}
.wm-venue-col{text-align:right;max-width:410px}
.wm-venue-name{font-size:24px;font-weight:800;text-transform:uppercase;color:#fff}
.wm-venue-addr{font-size:17px;color:#e7e5e4;line-height:1.35;margin-top:4px}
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
.wm-handle{font-size:22px;font-weight:700;margin-left:6px}

/* 3. Kitab Collage — organic editorial paper & ink, zero SaaS cards */
.kj-s-kitab-collage{color:#122543;background:#eceae4}
.cl-corner-tape{position:absolute;top:0;left:0;width:130px;height:130px;background:linear-gradient(135deg,#8da4be 50%,transparent 51%);z-index:2;opacity:.85}
.kj-body-collage{padding:54px 62px 34px;color:#122543;justify-content:flex-start;gap:22px}
.cl-top-row{display:flex;align-items:center;gap:14px}
.cl-brush-pill{color:#122543;display:inline-flex;align-items:center}
.cl-brush-pill svg{width:34px;height:34px}
.cl-tag{font-family:'Caveat',cursive;font-size:34px;font-weight:700;color:#1e3a5f;line-height:1}
.cl-kitab-head{font-family:'Fraunces',serif;font-size:22px;font-weight:700;color:#334155;line-height:1.1}
.cl-bab-pill{align-self:flex-start;background:#122543;color:#fff;padding:6px 22px;clip-path:polygon(2% 8%,99% 0%,97% 92%,0% 100%);font-family:'Caveat',cursive;font-size:32px;font-weight:700;transform:rotate(-1.2deg)}
.cl-title-wrap{margin:auto 0;max-width:780px;padding:12px 0}
.cl-title{font-family:'Fraunces',serif;font-size:calc(80px * var(--tscale,1));font-weight:900;line-height:1.02;letter-spacing:-.025em;color:#0f2444;background:linear-gradient(180deg,transparent 56%,rgba(147,197,253,.45) 56%);display:inline;padding:0 6px}
.kj-tk .cl-title{font-size:calc(92px * var(--tscale,1))}
.cl-underline{width:220px;height:5px;background:#122543;margin-top:16px}
.cl-quote-card{position:relative;margin-top:14px;max-width:600px;background:rgba(255,255,255,.72);border-left:5px solid #122543;padding:18px 24px}
.cl-quote-mark{display:none}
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

/* 4. Emerald Arch */
.ea-arch-frame{position:absolute;inset:28px 34px 128px;border:2px solid rgba(251,191,36,.35);border-radius:480px 480px 24px 24px;z-index:2;pointer-events:none}
.kj-tk .ea-arch-frame{inset:36px 36px 156px}
.kj-body-emerald{align-items:center;text-align:center;padding:74px 76px 36px}
.ea-header{display:flex;flex-direction:column;align-items:center;gap:8px}
.ea-badge{background:rgba(251,191,36,.16);border:1px solid rgba(251,191,36,.5);color:#fde68a;padding:8px 24px;border-radius:999px;font-size:20px;font-weight:700;letter-spacing:.2em;text-transform:uppercase}
.ea-sched{font-size:20px;color:#a7f3d0;letter-spacing:.14em;text-transform:uppercase}
.ea-center{display:flex;flex-direction:column;align-items:center;gap:14px;max-width:840px;margin:auto 0}
.ea-kicker{font-size:22px;letter-spacing:.22em;color:#fcd34d;text-transform:uppercase;font-weight:700}
.ea-title{font-family:'Fraunces',serif;font-size:calc(78px * var(--tscale,1));font-weight:800;line-height:1.02;letter-spacing:-.025em;color:#fff}
.kj-tk .ea-title{font-size:calc(88px * var(--tscale,1))}
.ea-sub{font-size:28px;color:#d1fae5;font-weight:500}
.ea-kitab{font-size:24px;color:#fde68a;background:rgba(2,44,34,.65);padding:8px 22px;border-radius:10px;border:1px solid rgba(251,191,36,.25)}
.ea-dalil{font-family:'Fraunces',serif;font-style:italic;font-size:24px;color:#ecfdf5;line-height:1.4;max-width:740px}
.ea-dalil span,.ea-dalil-ref{color:#fde68a;font-style:normal;font-weight:700;font-size:22px}
.ea-speaker-box{margin-top:8px;padding-top:12px;border-top:1px solid rgba(251,191,36,.3)}
.ea-bersama{font-size:17px;letter-spacing:.24em;text-transform:uppercase;color:#a7f3d0}
.ea-speaker{font-family:'Fraunces',serif;font-size:40px;font-weight:700;color:#fff;margin-top:2px}
.ea-honorific{font-family:'AmiriQuran',serif;font-size:32px;color:#fde68a}
.ea-grid{display:grid;grid-template-columns:1fr 1fr;gap:34px;width:100%;padding-top:18px;border-top:1px solid rgba(251,191,36,.32)}
.ea-cell{padding:6px 4px;text-align:left}
.ea-cell-lbl{display:flex;align-items:center;gap:8px;font-size:16px;font-weight:800;letter-spacing:.14em;color:#fcd34d;margin-bottom:6px}
.ea-cell-lbl svg{width:18px;height:18px}
.ea-cell-val{font-size:25px;font-weight:700;color:#fff}
.ea-cell-sub{font-size:18px;color:#a7f3d0;margin-top:2px}
.ea-cell-accent{font-size:22px;font-weight:800;color:#fde68a;margin-top:6px}

/* 5. Swiss Dakwah */
.kj-s-swiss-dakwah{color:#18181b;background:#f5f1e8}
.kj-body-swiss{color:#18181b;padding:54px 62px 32px}
.sw-top{display:flex;justify-content:space-between;align-items:center;gap:16px}
.sw-tag{background:#c2410c;color:#fff;padding:8px 18px;font-size:20px;font-weight:800;letter-spacing:.16em;text-transform:uppercase}
.sw-sched{font-size:20px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#3f3f46}
.sw-rule-bold{height:4px;background:#18181b;margin-top:16px}
.sw-main{margin-top:20px;display:flex;flex-direction:column;gap:14px}
.sw-kicker{font-size:22px;font-weight:800;letter-spacing:.2em;color:#c2410c;text-transform:uppercase}
.sw-title{font-family:'Bebas',sans-serif;font-size:108px;line-height:.94;letter-spacing:.01em;color:#18181b;text-transform:uppercase}
.kj-tk .sw-title{font-size:122px}
.sw-sub{font-size:30px;font-weight:600;color:#3f3f46}
.sw-quote{border-left:5px solid #c2410c;padding-left:20px;font-family:'Fraunces',serif;font-style:italic;font-size:24px;line-height:1.4;color:#27272a}
.sw-quote footer{font-style:normal;font-weight:700;font-size:20px;color:#c2410c;margin-top:4px}
.sw-ref{font-size:22px;font-weight:700;color:#c2410c}
.sw-speaker-row{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;padding:18px 0;border-top:2px solid #18181b;border-bottom:2px solid #18181b}
.sw-lbl{font-size:15px;font-weight:800;letter-spacing:.18em;color:#71717a;text-transform:uppercase}
.sw-speaker{font-size:34px;font-weight:800;color:#18181b;margin-top:2px}
.sw-honorific{font-family:'AmiriQuran',serif;font-size:28px;color:#c2410c}
.sw-kitab{text-align:right}
.sw-kitab-val{font-size:26px;font-weight:800;color:#18181b}
.sw-kitab-auth{font-size:19px;color:#52525b}
.sw-meta-bar{display:grid;grid-template-columns:1.1fr .8fr 1.2fr;gap:20px;padding-top:6px}
.sw-meta-val{font-size:23px;font-weight:800;color:#18181b;margin-top:3px}
.sw-meta-sub{font-size:18px;color:#52525b;margin-top:2px}
.sw-accent{color:#c2410c}

/* 6. Obsidian & Gold */
.kj-body-obsidian{padding:58px 64px 34px}
.ob-top{display:flex;justify-content:space-between;align-items:center}
.ob-pill{border:1px solid #f59e0b;color:#fbbf24;padding:7px 20px;border-radius:999px;font-size:19px;font-weight:700;letter-spacing:.18em;text-transform:uppercase}
.ob-sched{font-size:19px;color:#a1a1aa;letter-spacing:.14em;text-transform:uppercase}
.ob-hero{display:flex;flex-direction:column;gap:14px;margin:auto 0}
.ob-kicker{font-size:22px;font-weight:700;letter-spacing:.22em;color:#f59e0b;text-transform:uppercase}
.ob-title{font-family:'Fraunces',serif;font-size:calc(80px * var(--tscale,1));font-weight:800;line-height:1.02;letter-spacing:-.025em;color:#fafafa}
.kj-tk .ob-title{font-size:calc(90px * var(--tscale,1))}
.ob-gold-line{width:110px;height:4px;background:linear-gradient(90deg,#f59e0b,#fde68a);border-radius:999px}
.ob-sub{font-size:28px;color:#d4d4d8}
.ob-kitab{font-size:23px;color:#fbbf24}
.ob-dalil{font-size:23px;color:#e4e4e7;line-height:1.45;border-left:3px solid #f59e0b;padding-left:18px}
.ob-dalil span,.ob-dalil-ref{color:#fbbf24;font-weight:700}
.ob-speaker-card{padding:14px 0;border-top:1px solid rgba(245,158,11,.35);border-bottom:1px solid rgba(255,255,255,.12)}
.ob-lbl{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:800;letter-spacing:.18em;color:#fbbf24;margin-bottom:4px}
.ob-lbl svg{width:17px;height:17px}
.ob-speaker-row{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}
.ob-speaker{font-size:34px;font-weight:800;color:#fff}
.ob-honorific{font-family:'AmiriQuran',serif;font-size:30px;color:#fbbf24}
.ob-glass-grid{display:grid;grid-template-columns:1fr 1fr;gap:32px}
.ob-glass{padding:6px 0}
.ob-val{font-size:24px;font-weight:700;color:#fff}
.ob-subval{font-size:18px;color:#a1a1aa;margin-top:2px}
.ob-time{font-size:22px;font-weight:800;color:#fbbf24;margin-top:6px}

/* 7. Tarbiyah Serif */
.kj-body-tarbiyah{padding:58px 64px 40px}
.ts-top{display:flex;justify-content:space-between;align-items:flex-start;gap:20px}
.ts-tag{font-size:28px;font-weight:800;color:#fff;letter-spacing:.02em}
.ts-subtag{font-size:21px;color:#e2e8f0;margin-top:2px}
.ts-pill{display:inline-block;background:#facc15;color:#111827;padding:5px 16px;border-radius:999px;font-size:17px;font-weight:800;margin-top:10px}
.ts-logos{display:flex;gap:10px;align-items:center}
.ts-logo-circle{width:54px;height:54px;border-radius:50%;object-fit:contain;background:#fff;padding:4px;box-shadow:0 6px 16px rgba(0,0,0,.35)}
.ts-hero{max-width:740px;margin:auto 0}
.ts-title{display:flex;flex-direction:column;gap:0}
.ts-script{font-family:'Pinyon',cursive;font-size:124px;line-height:.78;color:#fde047;text-shadow:0 6px 20px rgba(0,0,0,.55);margin-bottom:-8px}
.kj-tk .ts-script{font-size:140px}
.ts-serif{font-family:'Fraunces',serif;font-size:86px;font-weight:900;line-height:.96;color:#fff;text-shadow:0 6px 24px rgba(0,0,0,.5)}
.kj-tk .ts-serif{font-size:98px}
.ts-sub{font-size:26px;color:#e2e8f0;margin-top:14px}
.ts-ref{font-size:22px;font-weight:700;color:#fde047;margin-top:8px}
.ts-bottom{display:flex;flex-direction:column;gap:18px}
.ts-3col{display:grid;grid-template-columns:1.1fr 1fr 1fr;gap:24px;align-items:start}
.ts-ustadz-lbl{font-size:24px;font-weight:700;color:#fde047}
.ts-speaker{font-size:30px;font-weight:800;color:#fff;line-height:1.15}
.ts-honorific{font-family:'AmiriQuran',serif;font-size:28px;color:#fde047;margin-top:2px}
.ts-date-big{font-size:26px;font-weight:800;color:#fff;line-height:1.2}
.ts-meta{font-size:19px;color:#e2e8f0;line-height:1.35;margin-top:2px}
.ts-live{font-size:19px;font-weight:800;color:#fde047;margin-top:4px}
.ts-foot-bar{display:flex;justify-content:space-between;align-items:center;padding-top:14px;border-top:1px solid rgba(255,255,255,.22);font-size:18px;font-weight:700;color:#f8fafc}
.ts-foot-bar span{display:inline-flex;align-items:center;gap:8px}
.ts-foot-bar svg{width:18px;height:18px}

/* 8. Tabligh Script */
.kj-body-tabligh{padding:58px 64px 32px}
.tb-top{display:flex;justify-content:space-between;align-items:flex-start}
.tb-tag{font-size:26px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#fff}
.tb-pill{display:inline-block;background:#eab308;color:#111827;padding:5px 16px;border-radius:999px;font-size:17px;font-weight:800;margin-top:8px}
.tb-hero{max-width:650px;margin:auto 0}
.tb-script{font-family:'Sacramento',cursive;font-size:112px;line-height:.75;color:#fff;text-shadow:0 4px 16px rgba(0,0,0,.45)}
.kj-tk .tb-script{font-size:128px}
.tb-condensed{font-family:'Anton',sans-serif;font-size:102px;line-height:.94;text-transform:uppercase;color:#facc15;text-shadow:0 6px 20px rgba(0,0,0,.55)}
.kj-tk .tb-condensed{font-size:118px}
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

/* 9. Nuzul Minimal */
.kj-body-nuzul{padding:58px 66px 40px;text-align:left}
.nz-top{display:flex;align-items:center;gap:18px}
.nz-brand-sq{width:68px;height:68px;background:rgba(255,255,255,.16);border-radius:8px;display:flex;align-items:center;justify-content:center;padding:8px}
.nz-brand-sq img{width:100%;height:100%;object-fit:contain;filter:brightness(0) invert(1)}
.nz-tag{font-size:22px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#fff}
.nz-bar-short{width:78px;height:4px;background:#b99c7b;margin:10px 0}
.nz-main{margin:auto 0;max-width:740px}
.nz-date-head{font-size:22px;font-weight:700;line-height:1.35;color:#e2e8f0;text-transform:uppercase}
.nz-title{font-size:74px;font-weight:900;line-height:1.02;letter-spacing:-.02em;text-transform:uppercase;color:#fff;margin:8px 0 18px}
.kj-tk .nz-title{font-size:86px}
.nz-bersama{font-size:20px;font-weight:600;letter-spacing:.08em;color:#e2e8f0}
.nz-speaker{font-size:32px;font-weight:800;text-transform:uppercase;color:#fff;margin-bottom:8px}
.nz-venue{font-size:24px;font-weight:800;text-transform:uppercase;color:#fff;margin-top:6px}
.nz-addr{font-size:19px;color:#e2e8f0;line-height:1.35;margin-top:2px}
.nz-kitab{font-size:19px;font-weight:700;color:#fde68a;margin-top:10px}
.nz-foot{display:flex;justify-content:space-between;align-items:center;gap:16px;padding-top:16px;border-top:1px solid rgba(255,255,255,.2)}
.nz-foot-meta{display:flex;flex-direction:column;align-items:flex-end;font-size:17px;font-weight:700;color:#f1f5f9;gap:2px}

/* 10. Chalkboard Classic */
.kj-body-chalk{padding:56px 60px 44px;text-align:center}
.cb-top{display:flex;flex-direction:column;align-items:center;gap:4px}
.cb-tag{font-family:'Anton',sans-serif;font-size:66px;line-height:1.05;color:#fff;letter-spacing:.02em}
.kj-tk .cb-tag{font-size:76px}
.cb-speaker{font-size:32px;font-weight:800;color:#f8fafc}
.cb-honorific{font-family:'AmiriQuran',serif;font-size:28px;color:#cbd5e1}
.cb-bottom{display:flex;flex-direction:column;align-items:center;gap:10px}
.cb-title{font-family:'Anton',sans-serif;font-size:50px;line-height:1.08;color:#fff}
.kj-tk .cb-title{font-size:58px}
.cb-kitab{font-size:23px;color:#e2e8f0;font-weight:600}
.cb-rule{width:100%;height:3px;background:rgba(255,255,255,.8);margin:8px 0}
.cb-meta-row{display:grid;grid-template-columns:1.2fr 3px 1fr;gap:24px;width:100%;align-items:center;text-align:left}
.cb-meta-left{font-size:21px;font-weight:600;line-height:1.4;color:#f8fafc}
.cb-meta-sep{height:78px;background:rgba(255,255,255,.8)}
.cb-meta-right{display:flex;flex-direction:column;gap:8px;align-items:flex-end}
.cb-infaq{font-size:17px;font-weight:700;color:#fde68a}

/* 11. Sticker Bold & 12. Grunge Book */
.anb-corner-tab{position:absolute;top:0;right:48px;z-index:4;background:#fff;padding:14px 16px 12px;border-radius:0 0 22px 22px;box-shadow:0 8px 20px rgba(0,0,0,.28)}
.anb-corner-tab img{width:64px;height:64px;object-fit:contain;display:block}
.kj-body-sticker{padding:70px 64px 40px}
.sb-hero{display:flex;flex-direction:column;align-items:flex-start;max-width:780px;margin:auto 0}
.sb-line-1,.sb-line-2{font-family:'Anton',sans-serif;font-size:112px;line-height:.94;text-transform:uppercase;color:#fff;-webkit-text-stroke:12px #1d4ed8;paint-order:stroke fill;filter:drop-shadow(0 8px 14px rgba(0,0,0,.45))}
.kj-tk .sb-line-1,.kj-tk .sb-line-2{font-size:126px}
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
.gb-hero{margin:auto 0;max-width:860px}
.gb-title-top{font-family:'Anton',sans-serif;font-size:118px;line-height:.94;text-transform:uppercase;color:#f5ebe0;text-shadow:0 8px 22px rgba(0,0,0,.55)}
.gb-title-bot{font-family:'Anton',sans-serif;font-size:118px;line-height:.94;text-transform:uppercase;color:#dc2626;text-shadow:0 8px 22px rgba(0,0,0,.55)}
.kj-tk .gb-title-top,.kj-tk .gb-title-bot{font-size:132px}
.gb-kitab-pill{display:inline-block;margin-top:14px;background:rgba(245,235,224,.15);border:1px solid rgba(245,235,224,.35);color:#fef3c7;padding:6px 18px;border-radius:999px;font-size:21px;font-weight:700}
.gb-grid{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:16px}
.gb-col{display:flex;flex-direction:column;gap:18px}
.gb-info-line{display:flex;align-items:center;justify-content:center;gap:12px;margin:18px 0 14px;font-size:21px;font-weight:700;color:#f5f5f4}
.gb-info-ic{width:34px;height:34px;border-radius:50%;background:#0284c7;color:#fff;font-family:'Fraunces',serif;font-style:italic;font-weight:900;display:inline-flex;align-items:center;justify-content:center;font-size:22px}
`;

function sanitizeAiHtml(raw: string, bgUrl: string | null, bismillahUrl: string): string {
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<\/?(?:script|iframe|object|embed|link|meta|style)[^>]*>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/\{\{BG_URL\}\}/g, bgUrl ?? "")
    .replace(/\{\{BISMILLAH_URL\}\}/g, bismillahUrl);
}

function sanitizeAiCss(raw: string, bgUrl: string | null, bismillahUrl: string): string {
  return raw
    .replace(/<\/style/gi, "")
    .replace(/@import[^;]*;?/gi, "")
    .replace(/expression\s*\(/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/url\(\s*['"]?\s*https?:[^)]+\)/gi, "none")
    .replace(/\{\{BG_URL\}\}/g, bgUrl ?? "")
    .replace(/\{\{BISMILLAH_URL\}\}/g, bismillahUrl);
}

export function buildKajianPage(input: {
  poster: KajianPoster;
  style: KajianStyleId;
  bgDataUrl: string | null;
  fonts: BuildInput["fonts"];
  logoIcon: string;
  partnerLogos?: string[];
  bismillahIcon?: string;
  customDesign?: { html: string; css: string; footerVariant: "light" | "navy" | "dark" };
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
  const inner = input.customDesign
    ? `<div class="ai-stage">${sanitizeAiHtml(input.customDesign.html, input.bgDataUrl, bismillah)}</div>${footerBarHtml(input.poster, logosList, input.customDesign.footerVariant)}`
    : renderInner(input.poster, input.style, input.bgDataUrl, logosList, bismillah);
  const extraCss = input.customDesign
    ? `\n.ai-stage{position:relative;flex:1;display:flex;flex-direction:column;overflow:hidden}\n${sanitizeAiCss(input.customDesign.css, input.bgDataUrl, bismillah)}`
    : "";
  const cls = `kj-canvas kj-s-${input.style}`;
  const tscale = titleScale(input.poster.title);
  const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<style>${fontCss}\n${KAJIAN_CSS}${extraCss}</style>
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
