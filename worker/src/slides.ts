import { BASE_CSS, FONT_STACK, FIT_SCRIPT, PRESET_DESIGNS } from "./styles";
import { esc } from "./text";
import type { Citation, DesignSpec, Draft, FontChoice, Ratio, Slide, SlidePlacement, StyleId } from "./types";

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
  bebas: 128,
  anton: 112,
  jakarta: 98,
  fraunces: 94,
  caveat: 118,
  kaushan: 110,
  signature: 126,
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
    citation.type === "hadith" && citation.status
      ? `<span class="cite-status">${esc(citation.status)}</span>`
      : "";
  return `<div class="cite-row"><span class="citation">${esc(citation.ref)}</span>${statusBadge}</div>`;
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

function designVars(design: DesignSpec, slide: Slide, fallback: DesignSpec): string {
  const p = design.palette ?? fallback.palette;
  const baseSize = HL_SIZE[design.mainFont] ?? 94;
  const size = slide.role === "dalil"
    ? Math.round(baseSize * 0.78)
    : slide.role === "poin" || slide.role === "quote" || slide.role === "cta"
      ? Math.round(baseSize * 0.9)
      : baseSize;
  const tilt = Number.isFinite(design.accentTiltDeg)
    ? Math.max(-8, Math.min(8, design.accentTiltDeg))
    : 0;
  const keyBg = safeColor(p.keyBg, fallback.palette.keyBg);
  return [
    `--bg-color:${safeColor(p.bg, fallback.palette.bg)}`,
    `--fg-color:${safeColor(p.fg, fallback.palette.fg)}`,
    `--accent:${safeColor(p.accent, fallback.palette.accent)}`,
    `--key-bg:${keyBg}`,
    `--key-color:${safeColor(p.keyFg, fallback.palette.keyFg)}`,
    `--key-pad:${keyBg !== "transparent" ? "2px 8px" : "0"}`,
    `--sub-color:${safeColor(p.sub, fallback.palette.sub)}`,
    `--cite-color:${safeColor(p.cite, fallback.palette.cite)}`,
    `--main-font:${FONT_STACK[design.mainFont] ?? FONT_STACK[fallback.mainFont]}`,
    `--accent-font:${FONT_STACK[design.accentFont] ?? FONT_STACK[fallback.accentFont]}`,
    `--accent-tilt:${tilt}deg`,
    `--hl-size:${size}px`,
    `--hl-spacing:${HL_SPACING[design.letterSpacing] ?? "0em"}`,
    `--hl-transform:${design.uppercase ? "uppercase" : "none"}`,
  ].join(";");
}

function slideHtml(
  slide: Slide,
  index: number,
  total: number,
  ratio: Ratio,
  input: BuildInput,
  design: DesignSpec,
  fallback: DesignSpec,
): string {
  const size = BRAND.sizes[ratio];
  const handle = ratio === "ig" ? BRAND.handles.instagram : BRAND.handles.tiktok;
  const bg = bgFor(slide, index, input);
  const isPanoramic = design.archetype === "editorial-panel" && total > 1 && Boolean(bg);
  const bgPosX = total > 1 ? Math.round((index / (total - 1)) * 10000) / 100 : 50;
  const bgStyle = bg
    ? isPanoramic
      ? ` style="background-image:url('${bg}');background-size:${total * 100}% 100%;background-position:${bgPosX}% 50%"`
      : ` style="background-image:url('${bg}')"`
    : "";
  const bgDiv = `<div class="bg${bg ? "" : " plain"}"${bgStyle}></div>`;
  const id = `${ratio === "ig" ? "ig" : "tk"}-${index + 1}`;
  const page = total > 1 ? `<span class="foot-sep">·</span><span class="foot-page">${index + 1} / ${total}</span>` : "";
  const placement = placementOf(slide, design);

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
  if (slide.role === "cover") {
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
        <div class="handles">
          <span>Instagram ${esc(BRAND.handles.instagram)}</span>
          <span>TikTok ${esc(BRAND.handles.tiktok)}</span>
          <span>YouTube ${esc(BRAND.handles.youtube)}</span>
        </div>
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
    `arch-${design.archetype}`,
    `lk-${design.lockup}`,
    `hdr-${design.headerStyle}`,
    `ftr-${design.footerStyle}`,
    `pos-${placement}`,
  ].join(" ");

  return `
<section class="${classes}" data-slide="${id}" style="${designVars(design, slide, fallback)}">
  ${bgDiv}
  ${fxLayer()}
  <div class="pad">
    ${headerHtml(design, handle, input.logos.icon)}
    ${inner}
    <div class="foot"><span>${esc(handle)}</span>${page}</div>
  </div>
</section>`;
}

export function buildPage(input: BuildInput): BuiltPage {
  const total = input.draft.slides.length;
  const fallback = PRESET_DESIGNS[input.style];
  const design = input.draft.design ?? fallback;
  const ig = input.draft.slides.map((s, i) => slideHtml(s, i, total, "ig", input, design, fallback));
  const tk = input.draft.slides.map((s, i) => slideHtml(s, i, total, "tiktok", input, design, fallback));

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
${BASE_CSS}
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
