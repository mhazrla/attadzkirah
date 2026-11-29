import { BASE_CSS, FIT_SCRIPT, STYLE_CSS } from "./styles";
import { esc } from "./text";
import type { Draft, Ratio, Slide, StyleId } from "./types";

export const BRAND = {
  name: "At-Tadzkirah TV",
  handles: {
    instagram: "@attadzkirahtvofficial",
    tiktok: "@at_tadzkirahtv",
    youtube: "@at_tadzkirahtv",
  },
  sizes: {
    ig: { width: 1080, height: 1350, cls: "r45" },
    tiktok: { width: 1080, height: 1920, cls: "r916" },
  },
} as const;

export interface BuildInput {
  draft: Draft;
  style: StyleId;
  backgrounds: { cover?: string; dalil?: string };
  fonts: { arabic: string; latin: string };
  logos: { icon: string; wordmark: string };
}

export interface BuiltPage {
  html: string;
  slides: Record<Ratio, string[]>;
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

const bgFor = (slide: Slide, input: BuildInput): string | null => {
  if (slide.role === "cover") return input.backgrounds.cover ?? null;
  if (slide.role === "dalil" || slide.role === "quote") return input.backgrounds.dalil ?? null;
  return null;
};

function slideHtml(
  slide: Slide,
  index: number,
  total: number,
  ratio: Ratio,
  input: BuildInput,
): string {
  const size = BRAND.sizes[ratio];
  const handle = ratio === "ig" ? BRAND.handles.instagram : BRAND.handles.tiktok;
  const bg = bgFor(slide, input);
  const bgDiv = `<div class="bg${bg ? "" : " plain"}"${bg ? ` style="background-image:url('${bg}')"` : ""}></div>`;
  const id = `${ratio === "ig" ? "ig" : "tk"}-${index + 1}`;
  const page = `${index + 1} / ${total}`;

  let inner = "";
  if (slide.role === "cover") {
    inner = `
      <div class="box" data-box>
        <div class="rule"></div>
        <h1 class="headline" data-fit data-min="48">${esc(slide.headline)}</h1>
        ${slide.sub ? `<p class="sub" data-fit data-min="22">${esc(slide.sub)}</p>` : ""}
      </div>`;
  } else if (slide.role === "dalil") {
    inner = `
      <div class="box center" data-box>
        <p class="label">Dalil</p>
        ${slide.arabic ? `<p class="arabic" dir="rtl" data-fit data-min="30">${esc(slide.arabic)}</p>` : ""}
        ${slide.translation ? `<p class="translation" data-fit data-min="22">${esc(slide.translation)}</p>` : ""}
      </div>
      <div class="foot"><span class="citation">${esc(slide.citation?.ref)}</span><span>${page}</span></div>`;
  } else if (slide.role === "cta") {
    inner = `
      <div class="box center" data-box>
        <img class="wordmark" src="${input.logos.wordmark}" alt="">
        <h2 class="headline" data-fit data-min="40">${esc(slide.headline)}</h2>
        ${slide.body ? `<p class="body" data-fit data-min="22">${esc(slide.body)}</p>` : ""}
        <div class="handles">
          <span>Instagram ${esc(BRAND.handles.instagram)}</span>
          <span>TikTok ${esc(BRAND.handles.tiktok)}</span>
          <span>YouTube ${esc(BRAND.handles.youtube)}</span>
        </div>
      </div>`;
  } else if (slide.role === "quote") {
    inner = `
      <div class="box center" data-box>
        <p class="label">Nukilan</p>
        <p class="headline" data-fit data-min="30">${esc(slide.body || slide.headline)}</p>
        ${slide.citation?.ref ? `<p class="citation">${esc(slide.citation.ref)}</p>` : ""}
      </div>`;
  } else {
    const number = String(index + 1).padStart(2, "0");
    inner = `
      <div class="box" data-box>
        <div class="num">${number}</div>
        <h2 class="headline" data-fit data-min="40">${esc(slide.headline)}</h2>
        ${slide.body ? `<p class="body" data-fit data-min="22">${esc(slide.body)}</p>` : ""}
      </div>
      <div class="foot"><span>${esc(BRAND.name)}</span><span>${page}</span></div>`;
  }

  return `
<section class="slide ${size.cls} s-${input.style} ${layoutOf(slide)}" data-slide="${id}">
  ${bgDiv}
  <div class="pad">
    <div class="top"><img class="logo" src="${input.logos.icon}" alt=""><span class="brand">${esc(BRAND.name)}</span></div>
    ${inner}
    ${slide.role === "dalil" ? "" : `<div class="foot"><span>${esc(handle)}</span><span>${page}</span></div>`}
  </div>
</section>`;
}

export function buildPage(input: BuildInput): BuiltPage {
  const total = input.draft.slides.length;
  const ig = input.draft.slides.map((s, i) => slideHtml(s, i, total, "ig", input));
  const tk = input.draft.slides.map((s, i) => slideHtml(s, i, total, "tiktok", input));

  const css = `
@font-face{font-family:'AmiriQuran';src:url('${input.fonts.arabic}') format('truetype');font-weight:400;font-display:block}
@font-face{font-family:'Jakarta';src:url('${input.fonts.latin}') format('woff2');font-weight:200 800;font-display:block}
:root{--teal:#00AE9C;--teal-deep:#00786C;--ink:#0B2421;--cream:#F7F3E9;--gold:#FFEC3C;--midnight:#07211E;--gold-muted:#E8C766}
${BASE_CSS}
${STYLE_CSS[input.style]}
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
