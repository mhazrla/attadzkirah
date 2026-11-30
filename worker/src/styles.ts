import type { StyleId } from "./types";

export type StyleChoice = StyleId | "random";

/**
 * Base layout: every slide is a fixed-size canvas rendered by Chromium, so
 * sizes are absolute pixels, never relative units.
 */
export const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#111;margin:0}
body{font-family:'Jakarta',system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
.slide{position:relative;overflow:hidden;display:flex;flex-direction:column;background:var(--cream);color:var(--ink)}
.r45{width:1080px;height:1350px}
.r916{width:1080px;height:1920px}
.bg{position:absolute;inset:0;background-size:cover;background-position:center;background-color:var(--midnight)}
.bg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,33,30,.32) 0%,rgba(7,33,30,.58) 52%,rgba(7,33,30,.93) 100%)}
.bg.plain{background:none}
.bg.plain::after{background:none}
.l-cover .bg.plain,.l-dalil .bg.plain,.l-quote .bg.plain{background:var(--midnight)}
.pad{position:relative;z-index:1;display:flex;flex-direction:column;height:100%;padding:74px 78px 66px}
.r916 .pad{padding:290px 78px 400px}
.top{display:flex;align-items:center;gap:20px}
.logo{height:58px;width:auto;display:block}
.brand{font-size:21px;letter-spacing:.18em;text-transform:uppercase;font-weight:600;opacity:.9}
.box{flex:1;display:flex;flex-direction:column;justify-content:flex-end;gap:26px;min-height:0;overflow:hidden}
.box.center{justify-content:center;align-items:center;text-align:center}
.headline{font-size:86px;line-height:1.05;font-weight:800;letter-spacing:-.02em}
.sub{font-size:33px;line-height:1.42;font-weight:500;opacity:.9}
.eyebrow{font-size:23px;letter-spacing:.2em;text-transform:uppercase;font-weight:700;color:var(--gold)}
.body{font-size:37px;line-height:1.5;font-weight:400}
.arabic{font-family:'AmiriQuran',serif;font-size:58px;line-height:2.02;direction:rtl;text-align:center;font-weight:400}
.translation{font-size:32px;line-height:1.55;opacity:.92}
.citation{font-size:23px;letter-spacing:.03em;opacity:.8}
.label{font-size:21px;letter-spacing:.24em;text-transform:uppercase;font-weight:700;color:var(--gold)}
/* The big number is a watermark; the footer repeats the slide number, so the
   style blocks dim it on purpose and the headline stays the only focal point. */
.num{font-size:170px;line-height:.82;font-weight:800;letter-spacing:-.04em;color:var(--teal);opacity:.9}
.foot{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;font-size:21px;opacity:.72;margin-top:30px}
/* Dalil puts the citation inside the footer; fade only the page number. */
.l-dalil .foot{opacity:1}
.l-dalil .foot>span:last-child{opacity:.72}
.rule{height:5px;width:110px;background:var(--gold)}
.handles{display:flex;flex-direction:column;gap:8px;font-size:29px;font-weight:600}
.wordmark{height:104px;width:auto}
.l-cover,.l-dalil,.l-quote{color:#F7F3E9}
.l-cover .headline{font-size:100px}
.l-cover .box{gap:22px}
.l-poin{background:var(--cream);color:var(--ink)}
.l-poin .box{justify-content:center;gap:30px}
.l-cta{background:var(--teal);color:var(--midnight)}
.l-cta .box{gap:30px}
.l-cta .headline{font-size:72px}
.l-dalil .box{gap:34px}
.l-dalil .box.no-arabic .translation{font-size:44px;line-height:1.48;max-width:94%}
.l-dalil .arabic{max-width:100%}
`;

const EDITORIAL = `
.s-editorial{--cream:#F7F3E9;--ink:#0B2421}
.s-editorial.l-poin{background:#F7F3E9}
.s-editorial .num{color:#00786C;opacity:.55}
.s-editorial .rule{background:#00AE9C}
.s-editorial .label{color:#E8C766}
.s-editorial.l-cta{background:#0B2421;color:#F7F3E9}
.s-editorial.l-cta .label{color:#FFEC3C}
.s-editorial .citation{opacity:.85}
.s-editorial.l-dalil .bg::after{background:linear-gradient(180deg,rgba(7,33,30,.35),rgba(7,33,30,.82))}
`;

const BOLD = `
.s-bold{--cream:#F7F3E9;--ink:#0B2421}
.s-bold .headline{font-weight:800;letter-spacing:-.03em}
.s-bold.l-poin{background:#00AE9C;color:#07211E}
.s-bold.l-poin .num{color:#07211E;opacity:.5;font-size:200px}
.s-bold.l-poin .body{font-weight:600}
.s-bold.l-poin .logo{filter:brightness(0) saturate(100%) opacity(.85)}
.s-bold.l-poin .foot{opacity:1}
.s-bold .rule{background:#FFEC3C;height:8px;width:140px}
.s-bold.l-cta{background:#07211E;color:#F7F3E9}
.s-bold.l-cta .headline{color:#FFEC3C}
.s-bold.l-dalil .bg::after{background:linear-gradient(180deg,rgba(0,120,108,.55),rgba(7,33,30,.92))}
.s-bold .citation{opacity:.9;font-weight:600}
`;

const DARK = `
.s-dark{--cream:#0E1A18;--ink:#F7F3E9}
.s-dark .bg::after{background:linear-gradient(180deg,rgba(7,33,30,.55),rgba(4,18,16,.95))}
.s-dark.l-poin{background:#07211E;color:#F7F3E9}
.s-dark.l-poin .num{color:#E8C766;opacity:.5}
.s-dark.l-poin .headline{color:#F7F3E9}
.s-dark.l-poin .body{color:#E6E1D5}
.s-dark .rule{background:#E8C766}
.s-dark .label{color:#E8C766}
.s-dark.l-cta{background:#07211E;color:#F7F3E9;border-top:8px solid #E8C766}
.s-dark.l-cta .headline{color:#F7F3E9}
.s-dark .arabic{color:#F7F3E9}
.s-dark .translation{color:#DED8CA}
.s-dark .citation{color:#E8C766;opacity:.95}
`;

/* Cinematic: dark teal photo, spotlight overlay, gold subhead. */
const CINEMATIC = `
.s-cinematic{--cream:#081412;--ink:#F7F3E9}
.s-cinematic .bg::after{background:radial-gradient(ellipse at 50% 35%,rgba(0,120,108,.22),rgba(7,33,30,.72) 55%,rgba(4,14,13,.96) 100%)}
.s-cinematic.l-poin{background:#061211;color:#F7F3E9}
.s-cinematic.l-poin .num{color:#E8C766;opacity:.42}
.s-cinematic .headline{color:#F7F3E9}
.s-cinematic .sub{color:#E8C766;opacity:1}
.s-cinematic .rule{background:#E8C766;height:6px;width:120px}
.s-cinematic .label,.s-cinematic .eyebrow{color:#E8C766}
.s-cinematic.l-cta{background:#04100F;color:#F7F3E9}
.s-cinematic.l-cta .headline{color:#E8C766}
.s-cinematic .body{color:#E4DDD0}
.s-cinematic .translation{color:#DED8CA}
.s-cinematic .citation{color:#E8C766;opacity:.95}
`;

/* Luxury: cream paper over a soft photo veil, gold rules, dark ink. */
const LUXURY = `
.s-luxury{--cream:#FBF8F1;--ink:#1A2E2B}
.s-luxury .bg::after{background:linear-gradient(180deg,rgba(251,248,241,.86),rgba(251,248,241,.95))}
.s-luxury.l-cover .bg.plain,.s-luxury.l-dalil .bg.plain,.s-luxury.l-quote .bg.plain{background:#FBF8F1}
.s-luxury.l-cover,.s-luxury.l-dalil,.s-luxury.l-quote{color:#1A2E2B}
.s-luxury.l-dalil .arabic,.s-luxury.l-dalil .translation{color:#1A2E2B}
.s-luxury.l-poin{background:#FBF8F1;color:#1A2E2B}
.s-luxury .num{color:#00786C;opacity:.3}
.s-luxury .rule{background:#C9A84C;height:4px;width:96px}
.s-luxury .label,.s-luxury .eyebrow{color:#7A5D16}
.s-luxury.l-dalil .label{color:#7A5D16}
.s-luxury .headline{letter-spacing:-.025em}
.s-luxury.l-cta{background:#0B2421;color:#FBF8F1}
.s-luxury.l-cta .label{color:#C9A84C}
.s-luxury.l-cta .rule{background:#C9A84C}
.s-luxury .citation{color:#7A5D16;opacity:1}
`;

/* Textured: warm paper, typography-led, deep green ink, minimal ornament. */
const TEXTURED = `
.s-textured{--cream:#F3EBDD;--ink:#102927}
.s-textured .bg::after{background:linear-gradient(180deg,rgba(243,235,221,.88),rgba(243,235,221,.96))}
.s-textured.l-cover .bg.plain,.s-textured.l-dalil .bg.plain,.s-textured.l-quote .bg.plain{background:#F3EBDD}
.s-textured.l-cover,.s-textured.l-dalil,.s-textured.l-quote{color:#102927}
.s-textured.l-dalil .arabic,.s-textured.l-dalil .translation{color:#102927}
.s-textured.l-poin{background:#F3EBDD;color:#102927}
.s-textured .num{color:#00786C;opacity:.28}
.s-textured .rule{background:#00786C;height:5px;width:88px}
.s-textured .label,.s-textured .eyebrow{color:#00786C}
.s-textured .headline{letter-spacing:-.015em}
.s-textured.l-cta{background:#00786C;color:#F7F3E9}
.s-textured.l-cta .label{color:#FFEC3C}
.s-textured.l-cta .rule{background:#FFEC3C}
.s-textured .citation{color:#1F5C52;opacity:1}
`;

export const STYLE_CSS: Record<StyleId, string> = {
  editorial: EDITORIAL,
  bold: BOLD,
  dark: DARK,
  cinematic: CINEMATIC,
  luxury: LUXURY,
  textured: TEXTURED,
};

export const STYLE_IDS: StyleId[] = [
  "editorial",
  "bold",
  "dark",
  "cinematic",
  "luxury",
  "textured",
];

export const STYLE_LABELS: Record<StyleId, string> = {
  editorial: "Editorial",
  bold: "Bold teal",
  dark: "Dark gold",
  cinematic: "Cinematic",
  luxury: "Luxury",
  textured: "Textured",
};

export const STYLE_PROMPTS: Record<StyleId, string> = {
  editorial: "clean cream paper, deep green ink, calm teal accents, natural light, editorial magazine",
  bold: "vivid teal blocks, strong contrast, yellow accents, modern poster, confident typography",
  dark: "near-black canvas, muted gold accents, low-key dramatic light, quiet and serious",
  cinematic: "cinematic teal shadows, warm gold rim light, atmospheric depth, dramatic but readable",
  luxury: "light cream paper, gold accents, airy marble or arch texture, refined and calm",
  textured: "warm handmade paper, sage and sand, matte texture, typography-led and quiet",
};

export function isStyleId(value: string): value is StyleId {
  return (STYLE_IDS as string[]).includes(value);
}

export function pickStyle(exclude?: StyleId): StyleId {
  const pool = exclude ? STYLE_IDS.filter((s) => s !== exclude) : STYLE_IDS;
  return pool[Math.floor(Math.random() * pool.length)] ?? "editorial";
}

/** Shrink text until its column fits; no clipping, ever. */
export const FIT_SCRIPT = `
document.querySelectorAll('[data-box]').forEach((box) => {
  const items = Array.from(box.querySelectorAll('[data-fit]'));
  let guard = 0;
  while (box.scrollHeight > box.clientHeight + 2 && guard < 160) {
    let changed = false;
    for (const el of items) {
      const size = parseFloat(getComputedStyle(el).fontSize);
      const min = parseFloat(el.dataset.min || '18');
      if (size > min) {
        el.style.fontSize = Math.max(min, size - 2) + 'px';
        changed = true;
      }
    }
    if (!changed) break;
    guard++;
  }
});
`;
