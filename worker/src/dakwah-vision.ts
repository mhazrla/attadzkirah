import { AUTO_FIT_SCRIPT } from "./autofit";
import { buildGoogleFontsLink } from "./kajian";
import { BRAND, type BuildInput } from "./slides";
import { esc } from "./text";
import type { Draft, Ratio, Slide } from "./types";

export interface DakwahVisionDesign {
  bgPrompt: string;
  googleFonts: string[];
  css: string;
  slidesHtml: string[];
  lightMode?: boolean;
}

const ICON_TT = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.81a8.26 8.26 0 0 0 4.76 1.5V6.86a4.82 4.82 0 0 1-1-.17z"/></svg>`;
const ICON_IG = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 2A3.75 3.75 0 0 0 4 7.75v8.5A3.75 3.75 0 0 0 7.75 20h8.5A3.75 3.75 0 0 0 20 16.25v-8.5A3.75 3.75 0 0 0 16.25 4h-8.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.25-2.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z"/></svg>`;
const ICON_FB = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg>`;
const ICON_YT = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42A2.5 2.5 0 0 0 2.42 7.19 26 26 0 0 0 2 12a26 26 0 0 0 .42 4.81 2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.42-4.81zM10 15V9l5.2 3-5.2 3z"/></svg>`;

const UNSAFE_CODE_RE = /<script|<\/script|<iframe|javascript:|expression\s*\(|\bon[a-z]+\s*=|https?:\/\//i;
const ARABIC_CHAR_RE = /[\u0621-\u064A\u0671-\u06D3]/g;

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
  let count = 0;
  let idx = haystack.indexOf(needle);
  while (idx !== -1) {
    count++;
    idx = haystack.indexOf(needle, idx + needle.length);
  }
  return count;
}

/**
 * Validate AI Vision Dakwah HTML/CSS before rendering.
 * Throws descriptive errors so Gemini Vision retries automatically on mistakes.
 */
export function validateDakwahDesign(design: DakwahVisionDesign, contentSlides: Slide[]): void {
  if (!design.bgPrompt?.trim()) throw new Error("bgPrompt is empty");
  if (!design.css?.trim()) throw new Error("css is empty");
  if (!Array.isArray(design.slidesHtml) || design.slidesHtml.length !== contentSlides.length) {
    throw new Error(
      `Expected ${contentSlides.length} slidesHtml entries, got ${design.slidesHtml?.length ?? 0}`,
    );
  }
  if (UNSAFE_CODE_RE.test(design.css)) {
    throw new Error("Unsafe CSS rule or external URL detected in css");
  }

  for (let i = 0; i < contentSlides.length; i++) {
    const slide = contentSlides[i]!;
    const html = design.slidesHtml[i] ?? "";
    if (!html.trim()) throw new Error(`slidesHtml[${i}] is empty`);
    if (UNSAFE_CODE_RE.test(html)) {
      throw new Error(`Unsafe HTML tag or external URL in slidesHtml[${i}]`);
    }

    for (const ph of ["{{BG_LAYER}}", "{{HEADER_BRAND}}", "{{FOOTER_SOCIAL}}"] as const) {
      const c = countOccurrences(html, ph);
      if (c !== 1) {
        throw new Error(
          c === 0
            ? `slidesHtml[${i}] missing ${ph} placeholder`
            : `slidesHtml[${i}] has duplicate ${ph} (${c}); use exactly once`,
        );
      }
    }

    const plain = stripTagsToText(html);
    const plainLower = plain.toLowerCase();

    if (slide.headline?.trim()) {
      const words = slide.headline
        .trim()
        .split(/[\s,/-]+/)
        .map((w) => w.replace(/[^\p{L}\p{N}]/gu, ""))
        .filter(Boolean);
      const sigWords = words.filter((w) => w.length >= 4);
      const pool = sigWords.length ? sigWords : words;
      if (pool.length && !pool.some((w) => plainLower.includes(w.toLowerCase()))) {
        throw new Error(`slidesHtml[${i}] omitted headline ("${slide.headline}")`);
      }
    }

    if (slide.arabic?.trim()) {
      const expectedAr = (slide.arabic.match(ARABIC_CHAR_RE) ?? []).slice(0, 6).join("");
      const renderedAr = (plain.match(ARABIC_CHAR_RE) ?? []).join("");
      if (expectedAr.length >= 4 && !renderedAr.includes(expectedAr)) {
        throw new Error(`slidesHtml[${i}] omitted or altered verbatim Arabic text`);
      }
    }

    if (slide.citation?.ref?.trim()) {
      const tokens = slide.citation.ref
        .split(/[\s:,./()-]+/)
        .map((t) => t.replace(/[^\p{L}\p{N}]/gu, ""))
        .filter((t) => t.length >= 2 && !/^(?:qs|hr|no|ayat|hal)$/i.test(t));
      if (tokens.length && !tokens.some((t) => plainLower.includes(t.toLowerCase()))) {
        throw new Error(`slidesHtml[${i}] omitted citation ("${slide.citation.ref}")`);
      }
    }
  }
}

function headerBrandMarkup(iconUrl: string): string {
  return `<div class="dv-head"><img class="dv-head-logo" src="${iconUrl}" alt="" /><span class="dv-head-sep"></span><span class="dv-head-name">${esc(BRAND.name)}</span></div>`;
}

function footerSocialMarkup(pageLabel?: string): string {
  const icons = `<span class="dv-soc-ic">${ICON_TT}</span><span class="dv-soc-ic">${ICON_IG}</span><span class="dv-soc-ic">${ICON_FB}</span><span class="dv-soc-ic">${ICON_YT}</span>`;
  return `<div class="dv-foot"><span class="dv-foot-soc">${icons}<span>@at-tadzkirahtv</span></span>${pageLabel ? `<span class="dv-foot-page">${esc(pageLabel)}</span>` : ""}</div>`;
}

function panoramicLayer(index: number, total: number, height: number): string {
  const tileW = height * 2;
  const totalW = Math.max(tileW, total * 1080);
  const numTiles = Math.ceil((totalW + 200) / tileW);
  const tiles = Array.from({ length: numTiles }, (_, t) => {
    const flip = t % 2 === 1 ? " dv-tile-flip" : "";
    return `<div class="dv-tile${flip}" style="width:${tileW}px"></div>`;
  }).join("");
  const offsetX = index * 1080;
  return `<div class="dv-pano" aria-hidden="true"><div class="dv-strip" style="transform:translateX(-${offsetX}px)">${tiles}</div></div>`;
}

function ctaSlideHtml(index: number, total: number, ratio: Ratio, iconUrl: string, bgLayer: string, lightCls: string): string {
  const handles = `<div class="dv-cta-handles">
    <span class="dv-cta-soc"><span class="dv-cta-ic">${ICON_IG}</span><span>${esc(BRAND.handles.instagram)}</span></span>
    <span class="dv-cta-soc"><span class="dv-cta-ic">${ICON_TT}</span><span>${esc(BRAND.handles.tiktok)}</span></span>
    <span class="dv-cta-soc"><span class="dv-cta-ic">${ICON_FB}</span><span>@at-tadzkirahtv</span></span>
    <span class="dv-cta-soc"><span class="dv-cta-ic">${ICON_YT}</span><span>${esc(BRAND.handles.youtube)}</span></span>
  </div>`;
  return `<section class="dv-slide dv-${ratio} dv-cta-clean${lightCls}" data-slide="${ratio}-${index}">
    ${bgLayer}
    <div class="dv-cta-inner">
      <img class="dv-cta-logo" src="${iconUrl}" alt="" />
      <div class="dv-cta-brand">${esc(BRAND.name)}</div>
      <div class="dv-cta-rule"></div>
      ${handles}
    </div>
    <div class="dv-foot dv-cta-foot"><span class="dv-foot-page">${index + 1} / ${total}</span></div>
  </section>`;
}

const BASE_DAKWAH_VISION_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#111;margin:0}
body{font-family:'Jakarta',system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.dv-slide{position:relative;overflow:hidden;display:flex;flex-direction:column;background:var(--dv-bg,#0c1418);color:var(--dv-fg,#FFFFFF)}
.dv-ig{width:1080px;height:1350px}
.dv-tiktok{width:1080px;height:1920px}
.dv-bg{position:absolute;inset:0;background-size:cover;background-position:center;z-index:0}
.dv-pano{position:absolute;inset:0;overflow:hidden;z-index:0;pointer-events:none}
.dv-strip{position:absolute;top:0;left:0;height:100%;display:flex;z-index:0;will-change:transform}
.dv-tile{flex:0 0 auto;height:100%;background-image:var(--pano-bg);background-size:cover;background-position:center}
.dv-tile+.dv-tile{margin-left:-1px}
.dv-tile-flip{transform:scaleX(-1)}
.dv-arab{font-family:'AmiriQuran',serif;direction:rtl;unicode-bidi:isolate}
.dv-head{position:relative;z-index:4;display:flex;align-items:center;gap:12px}
.dv-head-logo{height:32px;width:auto;display:block;filter:var(--dv-logo-filter,brightness(0) invert(1))}
.dv-head-sep{width:1.5px;height:20px;background:var(--dv-brand-color,rgba(255,255,255,.75));opacity:.45}
.dv-head-name{font-size:15px;letter-spacing:.2em;text-transform:uppercase;font-weight:700;color:var(--dv-brand-color,rgba(255,255,255,.92))}
.dv-foot{position:relative;z-index:4;display:flex;justify-content:space-between;align-items:center;gap:14px;font-size:17px;font-weight:600;color:var(--dv-foot-color,rgba(255,255,255,.82))}
.dv-foot-soc{display:inline-flex;align-items:center;gap:7px}
.dv-soc-ic{width:20px;height:20px;border-radius:50%;border:1.5px solid currentColor;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}
.dv-soc-ic svg{width:11px;height:11px}
.dv-foot-page{font-weight:700;letter-spacing:.08em}
.dv-light{--dv-logo-filter:none;--dv-brand-color:#15201E;--dv-foot-color:#1F2A28}
.dv-cta-clean{justify-content:space-between;align-items:center;padding:56px 76px}
.dv-cta-clean::after{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(8,12,16,.28) 0%,rgba(8,12,16,.58) 50%,rgba(8,12,16,.84) 100%);pointer-events:none}
.dv-light.dv-cta-clean::after{background:linear-gradient(180deg,rgba(244,247,248,.62) 0%,rgba(244,247,248,.82) 50%,rgba(244,247,248,.92) 100%)}
.dv-tiktok.dv-cta-clean{padding:240px 76px 320px}
.dv-cta-inner{position:relative;z-index:4;flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:24px}
.dv-cta-logo{height:112px;width:auto;display:block;filter:var(--dv-logo-filter,brightness(0) invert(1))}
.dv-cta-brand{font-size:24px;letter-spacing:.28em;text-transform:uppercase;font-weight:700;color:var(--dv-brand-color,#FFFFFF)}
.dv-cta-rule{width:76px;height:2px;background:var(--dv-brand-color,#FFE169);opacity:.55}
.dv-cta-handles{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:18px 32px;max-width:86%}
.dv-cta-soc{display:inline-flex;align-items:center;gap:10px;font-size:21px;font-weight:600;color:var(--dv-brand-color,#FFFFFF);white-space:nowrap}
.dv-cta-ic{width:34px;height:34px;border-radius:50%;border:1.5px solid currentColor;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}
.dv-cta-ic svg{width:16px;height:16px}
.dv-cta-foot{justify-content:center}
`;

/** Assemble complete self-contained HTML for all Dakwah AI-Vision slides (single or carousel). */
export function assembleDakwahVisionHtml(input: {
  draft: Draft;
  design: DakwahVisionDesign;
  ratio: Ratio;
  bgDataUrl: string;
  fonts: BuildInput["fonts"];
  logos: { icon: string };
}): { html: string; targets: Array<{ id: string; name: string }> } {
  const fontCss = `
@font-face{font-family:'AmiriQuran';src:url('${input.fonts.arabic}') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Jakarta';src:url('${input.fonts.latin}') format('woff2');font-weight:200 800;font-display:block}
@font-face{font-family:'Fraunces';src:url('${input.fonts.display}') format('woff2');font-weight:300 900;font-display:block}
@font-face{font-family:'Bebas';src:url('${input.fonts.condensed}') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Anton';src:url('${input.fonts.impact}') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Pinyon';src:url('${input.fonts.script}') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Kaushan';src:url('${input.fonts.brush}') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Caveat';src:url('${input.fonts.hand}') format('woff2');font-weight:400 700;font-display:block}
@font-face{font-family:'Signature';src:url('${input.fonts.signature}') format('woff2');font-weight:400;font-display:block}`;

  const size = BRAND.sizes[input.ratio];
  const isCarousel = input.draft.format === "carousel" && input.design.slidesHtml.length > 1;
  const totalSlides = isCarousel ? input.design.slidesHtml.length + 1 : 1;
  const lightCls = input.design.lightMode ? " dv-light" : "";
  const headerHtml = headerBrandMarkup(input.logos.icon);

  const panoRootVar = isCarousel ? `:root{--pano-bg:url('${input.bgDataUrl}')}` : "";
  const renderedCss = input.design.css.replaceAll("{{BG_URL}}", input.bgDataUrl);
  const gfontsLink = buildGoogleFontsLink(input.design.googleFonts);

  const sections: string[] = [];
  const targets: Array<{ id: string; name: string }> = [];

  for (let i = 0; i < input.design.slidesHtml.length; i++) {
    const slideId = `${input.ratio}-${i}`;
    const bgLayer = isCarousel
      ? panoramicLayer(i, totalSlides, size.height)
      : `<div class="dv-bg" style="background-image:url('${input.bgDataUrl}')"></div>`;
    const pageLabel = isCarousel ? `${i + 1} / ${totalSlides}` : undefined;
    const bodyHtml = input.design.slidesHtml[i]!
      .replaceAll("{{BG_LAYER}}", bgLayer)
      .replaceAll("{{HEADER_BRAND}}", headerHtml)
      .replaceAll("{{FOOTER_SOCIAL}}", footerSocialMarkup(pageLabel));
    const coverCls = i === 0 && isCarousel ? " dv-cover" : "";
    sections.push(
      `<section class="dv-slide dv-${input.ratio}${lightCls}${coverCls}" data-slide="${slideId}">${bodyHtml}</section>`,
    );
    targets.push({
      id: `[data-slide="${slideId}"]`,
      name: `${input.ratio}-${String(i + 1).padStart(2, "0")}.png`,
    });
  }

  if (isCarousel) {
    const ctaIdx = input.design.slidesHtml.length;
    const ctaBg = panoramicLayer(ctaIdx, totalSlides, size.height);
    sections.push(ctaSlideHtml(ctaIdx, totalSlides, input.ratio, input.logos.icon, ctaBg, lightCls));
    targets.push({
      id: `[data-slide="${input.ratio}-${ctaIdx}"]`,
      name: `${input.ratio}-${String(ctaIdx + 1).padStart(2, "0")}.png`,
    });
  }

  const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
${gfontsLink}
<style>${fontCss}\n${panoRootVar}\n${BASE_DAKWAH_VISION_CSS}\n${renderedCss}</style>
</head>
<body>
${sections.join("\n")}
<script>${AUTO_FIT_SCRIPT}</script>
</body>
</html>`;

  return { html, targets };
}
