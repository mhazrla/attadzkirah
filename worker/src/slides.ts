import { BASE_CSS, FONT_STACK, FIT_SCRIPT, isVisionStyleId, PRESET_DESIGNS } from "./styles";
import { esc } from "./text";
import type { Citation, DesignSpec, Draft, FontChoice, Ratio, Slide, SlidePlacement, StyleId } from "./types";

const ICON_TT = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.81a8.26 8.26 0 0 0 4.76 1.5V6.86a4.82 4.82 0 0 1-1-.17z"/></svg>`;
const ICON_IG = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 2A3.75 3.75 0 0 0 4 7.75v8.5A3.75 3.75 0 0 0 7.75 20h8.5A3.75 3.75 0 0 0 20 16.25v-8.5A3.75 3.75 0 0 0 16.25 4h-8.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.25-2.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z"/></svg>`;
const ICON_FB = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg>`;
const ICON_YT = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42A2.5 2.5 0 0 0 2.42 7.19 26 26 0 0 0 2 12a26 26 0 0 0 .42 4.81 2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.42-4.81zM10 15V9l5.2 3-5.2 3z"/></svg>`;

const FOOT_SOCIAL_ICONS =
  `<span class="foot-soc-ic">${ICON_TT}</span>` +
  `<span class="foot-soc-ic">${ICON_IG}</span>` +
  `<span class="foot-soc-ic">${ICON_FB}</span>` +
  `<span class="foot-soc-ic">${ICON_YT}</span>`;

function ctaSocialHtml(): string {
  return `<div class="handles tv-handles-icons">
    <span class="tv-soc-item"><span class="tv-soc-ic">${ICON_IG}</span><span>${esc(BRAND.handles.instagram)}</span></span>
    <span class="tv-soc-item"><span class="tv-soc-ic">${ICON_TT}</span><span>${esc(BRAND.handles.tiktok)}</span></span>
    <span class="tv-soc-item"><span class="tv-soc-ic">${ICON_FB}</span><span>@at-tadzkirahtv</span></span>
    <span class="tv-soc-item"><span class="tv-soc-ic">${ICON_YT}</span><span>${esc(BRAND.handles.youtube)}</span></span>
  </div>`;
}

export const BRAND = {
  name: "At-Tadzkirah TV",
  handles: {
    instagram: "@attadzkirahtvofficial",
    tiktok: "@at_tadzkirahtv",
    youtube: "@at-tadzkirahtv",
  },
  sizes: {
    ig: { width: 1080, height: 1350, cls: "r45" },
    tiktok: { width: 1080, height: 1920, cls: "r916" },
  },
} as const;

export interface BuildInput {
  draft: Draft;
  style: StyleId;
  backgrounds: {
    cover?: string;
    dalil?: string;
    perSlide?: Array<string | undefined>;
    panoramic?: string;
  };
  fonts: {
    arabic: string;
    latin: string;
    display: string;
    condensed: string;
    impact: string;
    script: string;
    brush: string;
    hand: string;
    signature: string;
  };
  logos: { icon: string };
}

export interface BuiltPage {
  html: string;
  slides: Record<Ratio, string[]>;
}

const HL_SIZE: Record<FontChoice, number> = {
  bebas: 104,
  anton: 92,
  jakarta: 80,
  fraunces: 78,
  caveat: 96,
  kaushan: 90,
  signature: 102,
};

const HL_SPACING: Record<DesignSpec["letterSpacing"], string> = {
  tight: "-0.02em",
  normal: "0.015em",
  wide: "0.08em",
};

/** Allow only safe CSS hex or rgba()/transparent values from AI-supplied specs. */
function safeColor(value: string | undefined, fallback: string): string {
  const v = (value ?? "").trim();
  if (
    v === "transparent" ||
    /^#[0-9a-fA-F]{3,8}$/.test(v) ||
    /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/.test(v)
  ) {
    return v;
  }
  return fallback;
}

const layoutOf = (slide: Slide): string => {
  switch (slide.role) {
    case "cover":
      return "l-cover";
    case "dalil":
      return "l-dalil";
    case "cta":
      return "l-cta";
    case "quote":
      return "l-quote";
    default:
      return "l-poin";
  }
};

export type TypoVariant =
  | ""
  | "tv-hero"
  | "tv-split-top"
  | "tv-editorial-left"
  | "tv-pullquote-bar"
  | "tv-dalil-frame"
  | "tv-ulama-quote"
  | "tv-cta-clean";

const POIN_VARIANTS = ["tv-split-top", "tv-editorial-left", "tv-pullquote-bar"] as const;

export function typoVariantOf(slide: Slide, total: number, poinOrdinal: number): TypoVariant {
  if (total <= 1) return "";
  switch (slide.role) {
    case "cover":
      return "tv-hero";
    case "dalil":
      return "tv-dalil-frame";
    case "quote":
      return "tv-ulama-quote";
    case "cta":
      return "tv-cta-clean";
    default:
      return POIN_VARIANTS[poinOrdinal % POIN_VARIANTS.length]!;
  }
}

function panoRibbonSvg(stripW: number, height: number): string {
  const seg = 540;
  const count = Math.max(2, Math.ceil(stripW / seg));
  const y1 = Math.round(height * 0.44);
  const y2 = Math.round(height * 0.62);
  const amp1 = Math.round(height * 0.08);
  const amp2 = Math.round(height * 0.06);

  let d1 = `M 0 ${y1}`;
  let d2 = `M 0 ${y2}`;
  for (let i = 0; i < count; i++) {
    const x0 = i * seg;
    const xm = x0 + Math.round(seg / 2);
    const x1 = x0 + seg;
    const dir = i % 2 === 0 ? -1 : 1;
    d1 += ` C ${xm} ${y1 + dir * amp1}, ${xm} ${y1 + dir * amp1}, ${x1} ${y1}`;
    d2 += ` C ${xm} ${y2 - dir * amp2}, ${xm} ${y2 - dir * amp2}, ${x1} ${y2}`;
  }

  return `<svg class="pano-ribbon" viewBox="0 0 ${stripW} ${height}" preserveAspectRatio="none" aria-hidden="true">` +
    `<path d="${d1}" fill="none" stroke="currentColor" stroke-width="2" stroke-opacity="0.16"/>` +
    `<path d="${d2}" fill="none" stroke="currentColor" stroke-width="56" stroke-linecap="round" stroke-opacity="0.05"/>` +
    `</svg>`;
}

const placementOf = (slide: Slide, design: DesignSpec): SlidePlacement => {
  if (slide.role === "cta" || slide.role === "dalil" || design.archetype === "paper-card") {
    return slide.role === "dalil" && slide.placement === "top-center" ? "top-center" : "center";
  }
  return slide.placement ?? design.placement;
};

const bgFor = (slide: Slide, index: number, input: BuildInput): string | null => {
  const slideBg = input.backgrounds.perSlide?.[index];
  if (slideBg) return slideBg;
  if (slide.role === "cover") return input.backgrounds.cover ?? null;
  if (slide.role === "dalil" || slide.role === "quote") return input.backgrounds.dalil ?? null;
  return null;
};

/** Escape text, then promote **highlighted phrase** markers into <strong class="hl-key">. */
function richText(input: string | undefined | null): string {
  return esc(input).replace(/\*\*([^*\n]+?)\*\*/g, '<strong class="hl-key">$1</strong>');
}

function headlineHtml(slide: Slide, design: DesignSpec): string {
  const accent = slide.accent?.trim();
  const safeHead = esc(slide.headline);
  const main =
    design.lockup === "split-slice"
      ? `<span class="hl-main hl-slice-wrap"><span class="hl-slice-top" aria-hidden="true">${safeHead}</span><span class="hl-slice-mid" aria-hidden="true">${safeHead}</span><span class="hl-slice-bot">${safeHead}</span></span>`
      : `<span class="hl-main">${safeHead}</span>`;
  return accent ? `<span class="hl-accent">${esc(accent)}</span>${main}` : main;
}

function citationHtml(citation: Citation | undefined): string {
  if (!citation?.ref) return "";
  const statusBadge =
    citation.status
      ? `<span class="cite-status">${esc(citation.status)}</span>`
      : "";
  return `<div class="cite-row"><span class="citation">${esc(citation.ref)}</span>${statusBadge}</div>`;
}

export function classicContentValues(slide:Slide,topic:string,total:number):string[]{
  if(slide.role==='cta'&&total>1)return [BRAND.name];
  const headline=slide.role==='dalil'&&/^dalil$/i.test(slide.headline.trim())?topic:slide.headline;
  return [headline,slide.accent,slide.sub,slide.body,slide.arabic,slide.translation,slide.citation?.ref,slide.citation?.status].filter((v):v is string=>Boolean(v));
}

function fxLayer(): string {
  return `<div class="fx"><div class="fx-grain"></div><div class="fx-scan"></div><div class="fx-vignette"></div></div>`;
}

function headerHtml(design: DesignSpec, handle: string, iconSrc: string): string {
  if (design.headerStyle === "left-badge") {
    return `<div class="top"><img class="logo" src="${iconSrc}" alt=""><div class="brand-badge"><span class="brand-handle">${esc(handle)}</span><span class="brand-sub">${esc(BRAND.name)}</span></div></div>`;
  }
  return `<div class="top"><img class="logo" src="${iconSrc}" alt=""><span class="brand-sep"></span><span class="brand">${esc(BRAND.name)}</span></div>`;
}

function isLightHex(color: string): boolean | null {
  const m = color.trim().match(/^#([0-9a-f]{6})$/i);
  if (!m) return null;
  const n = parseInt(m[1]!, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.55;
}

function designVars(
  design: DesignSpec,
  slide: Slide,
  fallback: DesignSpec,
  variant: TypoVariant = "",
): string {
  const p = design.palette ?? fallback.palette;
  const baseSize = HL_SIZE[design.mainFont] ?? 94;
  const size =
    variant === "tv-dalil-frame"
      ? Math.round(baseSize * 0.68)
      : variant === "tv-ulama-quote"
        ? Math.round(baseSize * 0.72)
        : variant === "tv-split-top" || variant === "tv-editorial-left"
          ? Math.round(baseSize * 0.84)
          : variant === "tv-hero"
            ? Math.round(baseSize * 1.04)
            : slide.role === "dalil"
              ? Math.round(baseSize * 0.78)
              : slide.role === "poin" || slide.role === "quote" || slide.role === "cta"
                ? Math.round(baseSize * 0.9)
                : baseSize;
  const tilt = Number.isFinite(design.accentTiltDeg)
    ? Math.max(-8, Math.min(8, design.accentTiltDeg))
    : 0;
  const bgHex = safeColor(p.bg, fallback.palette.bg);
  const light = isLightHex(bgHex);
  const logoFilter =
    light === null
      ? undefined
      : light
        ? "none"
        : "brightness(0) invert(1)";
  const keyBg = safeColor(p.keyBg, fallback.palette.keyBg);
  return [
    `--bg-color:${bgHex}`,
    `--fg-color:${safeColor(p.fg, fallback.palette.fg)}`,
    `--accent:${safeColor(p.accent, fallback.palette.accent)}`,
    `--key-bg:${keyBg}`,
    `--key-color:${safeColor(p.keyFg, fallback.palette.keyFg)}`,
    `--key-pad:${keyBg !== "transparent" ? "2px 8px" : "0"}`,
    `--sub-color:${safeColor(p.sub, fallback.palette.sub)}`,
    `--cite-color:${safeColor(p.cite, fallback.palette.cite)}`,
    logoFilter ? `--logo-filter:${logoFilter}` : "",
    `--main-font:${FONT_STACK[design.mainFont] ?? FONT_STACK[fallback.mainFont]}`,
    `--accent-font:${FONT_STACK[design.accentFont] ?? FONT_STACK[fallback.accentFont]}`,
    `--accent-tilt:${tilt}deg`,
    `--hl-size:${Math.min(size,96)}px`,
    `--hl-spacing:${HL_SPACING[design.letterSpacing] ?? "0em"}`,
    `--hl-transform:${design.uppercase ? "uppercase" : "none"}`,
  ].filter(Boolean).join(";");
}

function slideHtml(
  slide: Slide,
  index: number,
  total: number,
  ratio: Ratio,
  input: BuildInput,
  design: DesignSpec,
  fallback: DesignSpec,
  sharedPanoBg: string | null,
  poinOrdinal: number,
): string {
  const size = BRAND.sizes[ratio];
  const handle = ratio === "ig" ? BRAND.handles.instagram : BRAND.handles.tiktok;
  const bg = bgFor(slide, index, input);
  const isPano = total > 1 && Boolean(sharedPanoBg);
  let bgDiv: string;
  if (isPano) {
    const stripW = total * size.width;
    const tileW = size.height * 2;
    const tileCount = Math.max(1, Math.ceil(stripW / tileW));
    const tiles = Array.from({ length: tileCount }, (_, t) =>
      `<div class="bg-tile${t % 2 === 1 ? " bg-tile-flip" : ""}" style="width:${tileW}px"></div>`,
    ).join("");
    const shiftX = index * size.width;
    bgDiv =
      `<div class="bg bg-pano">` +
      `<div class="bg-strip" style="width:${stripW}px;transform:translateX(-${shiftX}px)">${tiles}</div>` +
      `<div class="pano-ribbon-wrap" style="width:${stripW}px;transform:translateX(-${shiftX}px)">${panoRibbonSvg(stripW, size.height)}</div>` +
      `</div>`;
  } else {
    const bgStyle = bg ? ` style="background-image:url('${bg}')"` : "";
    bgDiv = `<div class="bg${bg ? "" : " plain"}"${bgStyle}></div>`;
  }

  const id = `${ratio === "ig" ? "ig" : "tk"}-${index + 1}`;
  const page = total > 1 ? `<span class="foot-sep">·</span><span class="foot-page">${index + 1} / ${total}</span>` : "";
  const placement = placementOf(slide, design);
  const variant = typoVariantOf(slide, total, poinOrdinal);
  const slideNum = String(index + 1).padStart(2, "0");
  const totalNum = String(total).padStart(2, "0");

  const normText = (v?: string) =>
    (v ?? "").replace(/\*\*/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim().toLowerCase();
  const isDupBody = Boolean(
    slide.translation &&
      slide.body &&
      (Boolean(slide.arabic) || normText(slide.translation) === normText(slide.body)),
  );
  const shownTranslation =
    isDupBody && slide.body?.includes("**") && !slide.translation?.includes("**")
      ? slide.body
      : slide.translation;
  const shownBody = isDupBody ? undefined : slide.body;

  let inner = "";
  if (variant === "tv-hero") {
    inner = `
      <div class="box" data-box>
        <h1 class="headline" data-fit data-min="52">${headlineHtml(slide, design)}</h1>
        ${slide.sub ? `<p class="sub" data-fit data-min="22">${esc(slide.sub)}</p>` : ""}
        ${slide.arabic ? `<p class="arabic" dir="rtl" data-fit data-min="32">${esc(slide.arabic)}</p>` : ""}
        ${shownTranslation ? `<p class="translation" data-fit data-min="24">${richText(shownTranslation)}</p>` : ""}
        ${shownBody ? `<p class="body" data-fit data-min="24">${richText(shownBody)}</p>` : ""}
        ${citationHtml(slide.citation)}
        <div class="tv-swipe"><span>${slideNum} / ${totalNum}</span><span class="tv-swipe-line"></span><span>GESER</span></div>
      </div>`;
  } else if (variant === "tv-dalil-frame") {
    const dalilHeadline =
      slide.headline && !/^dalil$/i.test(slide.headline.trim())
        ? slide
        : { ...slide, headline: input.draft.topic };
    const kicker =
      slide.citation?.type === "quran"
        ? "AYAT AL-QUR'AN"
        : slide.citation?.type === "hadith"
          ? "HADITS NABAWI"
          : "DALIL";
    inner = `
      <div class="box${slide.arabic ? "" : " no-arabic"}" data-box>
        <div class="tv-kicker">${kicker}</div>
        ${dalilHeadline.headline ? `<h2 class="headline" data-fit data-min="40">${headlineHtml(dalilHeadline, design)}</h2>` : ""}
        ${slide.sub ? `<p class="sub" data-fit data-min="22">${esc(slide.sub)}</p>` : ""}
        ${slide.arabic ? `<div class="tv-arabic-wrap"><p class="arabic" dir="rtl" data-fit data-min="32">${esc(slide.arabic)}</p></div>` : ""}
        ${slide.translation ? `<p class="translation" data-fit data-min="24">${richText(slide.translation)}</p>` : ""}
        ${citationHtml(slide.citation)}
      </div>`;
  } else if (variant === "tv-ulama-quote") {
    inner = `
      <div class="box" data-box>
        <div class="tv-quote-mark" aria-hidden="true">&ldquo;</div>
        ${slide.headline ? `<h2 class="headline" data-fit data-min="42">${headlineHtml(slide, design)}</h2>` : `<p class="label">Nukilan Ulama</p>`}
        ${slide.sub ? `<p class="sub" data-fit data-min="22">${esc(slide.sub)}</p>` : ""}
        ${slide.arabic ? `<div class="tv-arabic-wrap"><p class="arabic" dir="rtl" data-fit data-min="30">${esc(slide.arabic)}</p></div>` : ""}
        ${shownTranslation ? `<p class="translation" data-fit data-min="24">${richText(shownTranslation)}</p>` : ""}
        ${shownBody ? `<p class="body" data-fit data-min="24">${richText(shownBody)}</p>` : ""}
        ${citationHtml(slide.citation)}
      </div>`;
  } else if (variant === "tv-cta-clean") {
    inner = `
      <div class="box" data-box>
        <img class="tv-cta-logo" src="${input.logos.icon}" alt="">
        <div class="tv-cta-brand">${esc(BRAND.name)}</div>
        <div class="rule"></div>
        ${ctaSocialHtml()}
      </div>`;
  } else if (variant === "tv-split-top") {
    inner = `
      <div class="box" data-box>
        <div class="tv-top-block">
          <span class="tv-num">${slideNum}</span>
          <h2 class="headline" data-fit data-min="44">${headlineHtml(slide, design)}</h2>
          <div class="tv-hairline"></div>
        </div>
        <div class="tv-bot-block">
          ${slide.sub ? `<p class="sub" data-fit data-min="22">${esc(slide.sub)}</p>` : ""}
          ${slide.body ? `<p class="body" data-fit data-min="24">${richText(slide.body)}</p>` : ""}
          ${citationHtml(slide.citation)}
        </div>
      </div>`;
  } else if (variant === "tv-editorial-left") {
    inner = `
      <div class="box" data-box>
        <span class="tv-num">${slideNum}</span>
        <h2 class="headline" data-fit data-min="46">${headlineHtml(slide, design)}</h2>
        <div class="tv-bar-body">
          ${slide.sub ? `<p class="sub" data-fit data-min="22">${esc(slide.sub)}</p>` : ""}
          ${slide.body ? `<p class="body" data-fit data-min="24">${richText(slide.body)}</p>` : ""}
          ${citationHtml(slide.citation)}
        </div>
      </div>`;
  } else if (variant === "tv-pullquote-bar") {
    inner = `
      <div class="box" data-box>
        <span class="tv-step-pill">POIN ${slideNum}</span>
        <div class="rule"></div>
        <h2 class="headline" data-fit data-min="46">${headlineHtml(slide, design)}</h2>
        ${slide.sub ? `<p class="sub" data-fit data-min="22">${esc(slide.sub)}</p>` : ""}
        ${slide.body ? `<p class="body" data-fit data-min="24">${richText(slide.body)}</p>` : ""}
        ${citationHtml(slide.citation)}
        <div class="rule"></div>
      </div>`;
  } else if (slide.role === "cover") {
    inner = `
      <div class="box" data-box>
        <h1 class="headline" data-fit data-min="52">${headlineHtml(slide, design)}</h1>
        ${slide.sub ? `<p class="sub" data-fit data-min="22">${esc(slide.sub)}</p>` : ""}
        ${slide.arabic ? `<p class="arabic" dir="rtl" data-fit data-min="32">${esc(slide.arabic)}</p>` : ""}
        ${shownTranslation ? `<p class="translation" data-fit data-min="24">${richText(shownTranslation)}</p>` : ""}
        ${shownBody ? `<p class="body" data-fit data-min="24">${richText(shownBody)}</p>` : ""}
        ${citationHtml(slide.citation)}
      </div>`;
  } else if (slide.role === "dalil") {
    const dalilHeadline =
      slide.headline && !/^dalil$/i.test(slide.headline.trim())
        ? slide
        : { ...slide, headline: input.draft.topic };
    inner = `
      <div class="box${slide.arabic ? "" : " no-arabic"}" data-box>
        ${dalilHeadline.headline ? `<h2 class="headline" data-fit data-min="42">${headlineHtml(dalilHeadline, design)}</h2>` : ""}
        ${slide.sub ? `<p class="sub" data-fit data-min="22">${esc(slide.sub)}</p>` : ""}
        ${slide.arabic ? `<p class="arabic" dir="rtl" data-fit data-min="32">${esc(slide.arabic)}</p>` : ""}
        ${slide.translation ? `<p class="translation" data-fit data-min="24">${richText(slide.translation)}</p>` : ""}
        ${citationHtml(slide.citation)}
      </div>`;
  } else if (slide.role === "cta") {
    inner = `
      <div class="box" data-box>
        <div class="rule"></div>
        <h2 class="headline" data-fit data-min="46">${headlineHtml(slide, design)}</h2>
        ${slide.body ? `<p class="body" data-fit data-min="24">${richText(slide.body)}</p>` : ""}
        ${ctaSocialHtml()}
      </div>`;
  } else if (slide.role === "quote") {
    inner = `
      <div class="box" data-box>
        ${slide.headline ? `<h2 class="headline" data-fit data-min="46">${headlineHtml(slide, design)}</h2>` : `<p class="label">Nukilan</p>`}
        ${slide.sub ? `<p class="sub" data-fit data-min="22">${esc(slide.sub)}</p>` : ""}
        ${slide.arabic ? `<p class="arabic" dir="rtl" data-fit data-min="30">${esc(slide.arabic)}</p>` : ""}
        ${shownTranslation ? `<p class="translation" data-fit data-min="24">${richText(shownTranslation)}</p>` : ""}
        ${shownBody ? `<p class="body" data-fit data-min="24">${richText(shownBody)}</p>` : ""}
        ${citationHtml(slide.citation)}
      </div>`;
  } else {
    inner = `
      <div class="box" data-box>
        <h2 class="headline" data-fit data-min="48">${headlineHtml(slide, design)}</h2>
        ${slide.sub ? `<p class="sub" data-fit data-min="22">${esc(slide.sub)}</p>` : ""}
        ${slide.body ? `<p class="body" data-fit data-min="24">${richText(slide.body)}</p>` : ""}
        ${citationHtml(slide.citation)}
      </div>`;
  }

  const classes = [
    "slide",
    size.cls,
    `s-${input.style}`,
    layoutOf(slide),
    variant,
    isPano ? "is-pano" : "",
    `arch-${design.archetype}`,
    `lk-${design.lockup}`,
    `hdr-${design.headerStyle}`,
    `ftr-${design.footerStyle}`,
    `pos-${placement}`,
  ]
    .filter(Boolean)
    .join(" ");

  const topHtml = variant === "tv-cta-clean" ? "" : headerHtml(design, handle, input.logos.icon);
  const footHtml =
    variant === "tv-cta-clean"
      ? `<div class="foot"><span class="foot-page">${index + 1} / ${total}</span></div>`
      : `<div class="foot"><span class="foot-soc">${FOOT_SOCIAL_ICONS}<span>@at-tadzkirahtv</span></span>${page}</div>`;

  return `
<section class="${classes}" data-slide="${id}" style="${designVars(design, slide, fallback, variant)}">
  ${bgDiv}
  ${fxLayer()}
  <div class="pad">
    ${topHtml}
    ${inner}
    ${footHtml}
  </div>
</section>`;
}

function renderRatioSlides(
  slides: Slide[],
  ratio: Ratio,
  input: BuildInput,
  design: DesignSpec,
  fallback: DesignSpec,
  sharedPanoBg: string | null,
): string[] {
  let poinOrdinal = 0;
  return slides.map((s, i) => {
    const html = slideHtml(s, i, slides.length, ratio, input, design, fallback, sharedPanoBg, poinOrdinal);
    if (s.role === "poin") poinOrdinal++;
    return html;
  });
}

export function buildPage(input: BuildInput): BuiltPage {
  const total = input.draft.slides.length;
  const fallback = isVisionStyleId(input.style) ? PRESET_DESIGNS.scriptmix : PRESET_DESIGNS[input.style];
  const design = input.draft.design ?? fallback;
  const firstBg = bgFor(input.draft.slides[0]!, 0, input);
  const allSameBg =
    total > 1 &&
    Boolean(firstBg) &&
    input.draft.slides.every((s, i) => bgFor(s, i, input) === firstBg);
  const sharedPanoBg =
    total > 1 ? (input.backgrounds.panoramic ?? (allSameBg ? firstBg : null)) : null;

  const ig = renderRatioSlides(input.draft.slides, "ig", input, design, fallback, sharedPanoBg);
  const tk = renderRatioSlides(input.draft.slides, "tiktok", input, design, fallback, sharedPanoBg);

  const panoVarRule = sharedPanoBg ? `:root{--pano-bg:url('${sharedPanoBg}')}\n` : "";

  const css = `
@font-face{font-family:'AmiriQuran';src:url('${input.fonts.arabic}') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Jakarta';src:url('${input.fonts.latin}') format('woff2');font-weight:200 800;font-display:block}
@font-face{font-family:'Fraunces';src:url('${input.fonts.display}') format('woff2');font-weight:300 900;font-display:block}
@font-face{font-family:'Bebas';src:url('${input.fonts.condensed}') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Anton';src:url('${input.fonts.impact}') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Pinyon';src:url('${input.fonts.script}') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Kaushan';src:url('${input.fonts.brush}') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Caveat';src:url('${input.fonts.hand}') format('woff2');font-weight:500 700;font-display:block}
@font-face{font-family:'Signature';src:url('${input.fonts.signature}') format('woff2');font-weight:400;font-display:block}
${panoVarRule}${BASE_CSS}
`;

  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><style>${css}</style></head><body>${ig.join("")}${tk.join("")}<script>${FIT_SCRIPT}</script></body></html>`;

  return {
    html,
    slides: {
      ig: input.draft.slides.map((_, i) => `[data-slide="ig-${i + 1}"]`),
      tiktok: input.draft.slides.map((_, i) => `[data-slide="tk-${i + 1}"]`),
    },
  };
}
