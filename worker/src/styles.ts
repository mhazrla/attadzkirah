import type { StyleId } from "./types";

export type StyleChoice = StyleId | "random";

/** Inline SVG noise, used as a subtle texture overlay. */
const NOISE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='.45'/%3E%3C/svg%3E";

const GRAIN = `url("${NOISE}")`;

/** Subtle Islamic geometric pattern (eight-point star grid), tintable via opacity. */
const PATTERN =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cg fill='none' stroke='%23ffffff' stroke-width='1'%3E%3Cpath d='M60 0L74 26L100 20L94 46L120 60L94 74L100 100L74 94L60 120L46 94L20 100L26 74L0 60L26 46L20 20L46 26Z' opacity='.55'/%3E%3Crect x='30' y='30' width='60' height='60' transform='rotate(45 60 60)' opacity='.35'/%3E%3C/g%3E%3C/svg%3E";

const PATTERN_URL = `url("${PATTERN}")`;

/**
 * Base layout: every slide is a fixed-size canvas rendered by Chromium, so
 * sizes are absolute pixels, never relative units.
 */
export const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#111;margin:0}
body{font-family:'Jakarta',system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
.slide{position:relative;overflow:hidden;display:flex;flex-direction:column;background:var(--bg-color,var(--cream));color:var(--fg-color,var(--ink))}
.r45{width:1080px;height:1350px}
.r916{width:1080px;height:1920px}
.bg{position:absolute;inset:0;background-size:cover;background-position:center;background-color:var(--photo-fallback,#07211E)}
.bg::after{content:"";position:absolute;inset:0;background:var(--photo-overlay,linear-gradient(180deg,rgba(7,33,30,.32) 0%,rgba(7,33,30,.58) 52%,rgba(7,33,30,.93) 100%))}
.bg.plain{background:transparent}
.bg.plain::after{background:none}
.l-cover .bg.plain,.l-dalil .bg.plain,.l-quote .bg.plain{background:var(--photo-fallback,#07211E)}
.l-cover .bg.plain::after,.l-dalil .bg.plain::after,.l-quote .bg.plain::after{background:var(--photo-overlay,linear-gradient(180deg,rgba(7,33,30,.32) 0%,rgba(7,33,30,.58) 52%,rgba(7,33,30,.93) 100%))}
.l-poin .bg.plain,.l-cta .bg.plain{background:transparent}
.l-poin .bg.plain::after,.l-cta .bg.plain::after{background:none}

.fx{position:absolute;inset:0;pointer-events:none;z-index:1}
.fx-grain{position:absolute;inset:0;background-image:${GRAIN};background-size:180px 180px;opacity:var(--grain-opacity,.08);mix-blend-mode:overlay}
.fx-pattern{position:absolute;inset:0;background-image:${PATTERN_URL};background-size:120px 120px;opacity:var(--pattern-opacity,0)}
.fx-vignette{position:absolute;inset:0;background:var(--vignette,none)}
.frame{position:absolute;inset:28px;border:1px solid var(--frame-color,transparent);pointer-events:none;z-index:2}
.frame::before,.frame::after{content:"";position:absolute;width:24px;height:24px;border-color:var(--frame-accent,var(--frame-color,transparent));border-style:solid}
.frame::before{top:-1px;left:-1px;border-width:2px 0 0 2px}
.frame::after{bottom:-1px;right:-1px;border-width:0 2px 2px 0}
.frame .fc{position:absolute;width:24px;height:24px;border-color:var(--frame-accent,var(--frame-color,transparent));border-style:solid}
.frame .fc.tr{top:-1px;right:-1px;border-width:2px 2px 0 0}
.frame .fc.bl{bottom:-1px;left:-1px;border-width:0 0 2px 2px}

.pad{position:relative;z-index:3;display:flex;flex-direction:column;height:100%;padding:74px 78px 66px}
.r916 .pad{padding:290px 78px 400px}
.top{display:flex;align-items:center;gap:20px}
.logo{height:58px;width:auto;display:block}
.brand{font-size:21px;letter-spacing:.18em;text-transform:uppercase;font-weight:600;opacity:.88}
.kicker{font-family:'Pinyon',cursive;font-size:46px;line-height:1;color:var(--accent,var(--gold-muted));opacity:.95}
.box{flex:1;display:flex;flex-direction:column;justify-content:flex-end;gap:26px;min-height:0;overflow:hidden;position:relative}
.box.center{justify-content:center;align-items:center;text-align:center}
.headline{font-size:86px;line-height:1.05;font-weight:800;letter-spacing:-.02em;text-wrap:balance}
.sub{font-size:33px;line-height:1.42;font-weight:500;opacity:.9}
.eyebrow{font-size:23px;letter-spacing:.2em;text-transform:uppercase;font-weight:700;color:var(--accent,var(--gold))}
.body{font-size:37px;line-height:1.5;font-weight:400}
.arabic{font-family:'AmiriQuran',serif;font-size:58px;line-height:2.02;direction:rtl;text-align:center;font-weight:400}
.translation{font-size:32px;line-height:1.55;opacity:.92}
.citation{font-size:23px;letter-spacing:.03em;opacity:.85}
.label{font-size:21px;letter-spacing:.24em;text-transform:uppercase;font-weight:700;color:var(--accent,var(--gold))}
.rule{height:5px;width:110px;background:var(--accent,var(--gold))}
.rule-center{margin-left:auto;margin-right:auto}
/* The big number is a watermark; the footer repeats the slide number. */
.num{font-size:170px;line-height:.82;font-weight:800;letter-spacing:-.04em;color:var(--accent,var(--teal));opacity:.9}
.foot{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;font-size:21px;opacity:.72;margin-top:30px}
/* Dalil puts the citation inside the footer; fade only the page number. */
.l-dalil .foot{opacity:1}
.l-dalil .foot>span:last-child{opacity:.72}
.handles{display:flex;flex-direction:column;gap:8px;font-size:29px;font-weight:600}
.wordmark{height:68px;width:auto;max-width:64%;object-fit:contain}

.l-cover,.l-dalil,.l-quote{color:var(--on-photo,#F7F3E9)}
.l-cover .headline{font-size:100px}
.l-cover .box{gap:22px}
.l-poin{background:var(--poin-bg,var(--cream));color:var(--poin-fg,var(--ink))}
.l-poin .box{justify-content:center;gap:30px}
.l-cta{background:var(--cta-bg,var(--teal));color:var(--cta-fg,var(--midnight))}
.l-cta .box{gap:30px}
.l-cta .headline{font-size:72px}
.l-dalil .box{gap:34px}
.l-dalil .box.no-arabic .translation{font-size:44px;line-height:1.48;max-width:94%}
.l-dalil .arabic{max-width:100%}

/* Decorative helpers used by markup variants. */
.orn-line{width:64px;height:1px;background:var(--accent,var(--gold-muted));opacity:.8}
.orn-block{width:18px;height:18px;border:1px solid var(--accent,var(--gold-muted));transform:rotate(45deg);opacity:.7}
.orn-row{display:flex;align-items:center;gap:16px}
.orn-row.center{justify-content:center}
.big-quote{font-family:'Fraunces',serif;font-size:180px;line-height:.7;color:var(--accent,var(--gold-muted));opacity:.35;position:absolute;top:0;left:-8px}
`;

const EDITORIAL = `
.s-editorial{--bg-color:#F7F3E9;--fg-color:#0B2421;--cream:#F7F3E9;--ink:#0B2421;--accent:#00786C;--photo-fallback:#183430;--photo-overlay:linear-gradient(180deg,rgba(15,40,36,.18),rgba(11,36,33,.52) 45%,rgba(7,33,30,.88) 100%);--plain-bg:#F7F3E9;--poin-bg:#F7F3E9;--poin-fg:#0B2421;--cta-bg:#0B2421;--cta-fg:#F7F3E9;--grain-opacity:.07;--pattern-opacity:0;--frame-color:rgba(0,120,108,.2);--frame-accent:#00786C}
.s-editorial .headline{font-family:'Fraunces',serif;font-weight:600;letter-spacing:-.025em}
.s-editorial .l-cover .headline{font-size:104px;line-height:.98}
.s-editorial .num{font-family:'Fraunces',serif;color:#00786C;opacity:.28;font-weight:600}
.s-editorial .rule{background:#00786C;height:3px;width:96px}
.s-editorial .label,.s-editorial .eyebrow{color:#00786C}
.s-editorial .kicker{color:#B58A2A}
.s-editorial .sub{font-family:'Fraunces',serif;font-weight:400;font-style:italic;opacity:.92}
.s-editorial .body{font-size:35px;line-height:1.6}
.s-editorial.l-cta .label{color:#E8C766}
.s-editorial.l-cta .rule{background:#E8C766}
.s-editorial.l-cta .kicker{color:#E8C766}
.s-editorial .citation{opacity:.82}
.s-editorial .l-dalil .label,.s-editorial.l-dalil .label{color:#E8C766}
/* Cover: photo plate on top, torn paper edge, ink text on cream. */
.s-editorial.l-cover{background:#F7F3E9;color:#0B2421}
.s-editorial.l-cover .bg{inset:0 0 31% 0}
.s-editorial.l-cover .bg::before{content:"";position:absolute;left:-2%;right:-2%;bottom:-1px;height:140px;background:#F7F3E9;clip-path:polygon(0 42%,4% 30%,9% 44%,14% 26%,19% 41%,24% 24%,29% 38%,34% 22%,39% 36%,44% 20%,49% 34%,54% 19%,59% 33%,64% 21%,69% 36%,74% 23%,79% 40%,84% 26%,89% 43%,94% 30%,100% 46%,100% 100%,0 100%);z-index:1}
.s-editorial.l-cover .top{color:#F7F3E9;text-shadow:0 1px 12px rgba(0,0,0,.35)}
.s-editorial.l-cover .logo{filter:drop-shadow(0 1px 10px rgba(0,0,0,.25))}
.s-editorial.l-cover .headline,.s-editorial.l-cover .sub,.s-editorial.l-cover .foot{color:#0B2421}
.s-editorial.l-cover .kicker{color:#B58A2A}
.s-editorial.l-poin .box::before{content:"";position:absolute;left:-24px;top:0;bottom:0;width:2px;background:rgba(0,120,108,.28)}
`;

const BOLD = `
.s-bold{--bg-color:#F7F3E9;--fg-color:#07211E;--cream:#F7F3E9;--ink:#07211E;--accent:#FFEC3C;--photo-fallback:#07211E;--photo-overlay:linear-gradient(180deg,rgba(0,60,54,.25),rgba(7,33,30,.55) 50%,rgba(7,33,30,.94) 100%);--plain-bg:#00AE9C;--poin-bg:#00AE9C;--poin-fg:#07211E;--cta-bg:#07211E;--cta-fg:#F7F3E9;--grain-opacity:.05;--pattern-opacity:.035;--frame-color:transparent}
.s-bold .headline{font-family:'Bebas',sans-serif;font-weight:400;letter-spacing:.01em;line-height:.92;text-transform:uppercase}
.s-bold .l-cover .headline{font-size:136px}
.s-bold .l-poin .headline,.s-bold .l-quote .headline{font-size:108px}
.s-bold .l-cta .headline{font-size:112px;color:#FFEC3C}
.s-bold .sub{font-family:'Jakarta',sans-serif;font-weight:700;text-transform:uppercase;letter-spacing:.08em;font-size:26px;opacity:1}
.s-bold .body{font-weight:600;font-size:34px}
.s-bold .label,.s-bold .eyebrow{color:#FFEC3C;font-weight:800}
.s-bold .l-poin .label,.s-bold .l-poin .eyebrow{color:#07211E}
.s-bold .rule{background:#FFEC3C;height:10px;width:150px}
.s-bold .l-poin .rule{background:#07211E}
.s-bold .num{font-family:'Bebas',sans-serif;color:#07211E;opacity:.22;font-size:280px;line-height:.75}
.s-bold .l-poin .logo{filter:brightness(0) saturate(100%) opacity(.85)}
.s-bold .l-poin .foot{opacity:1}
.s-bold .kicker{font-family:'Jakarta',sans-serif;font-size:24px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;font-style:normal;color:#FFEC3C}
.s-bold .l-poin .kicker{color:#07211E}
.s-bold .citation{opacity:.92;font-weight:600}
.s-bold .l-dalil .bg::after{background:linear-gradient(180deg,rgba(0,120,108,.45),rgba(7,33,30,.92))}
/* Cover: diagonal photo block over teal, condensed type below. */
.s-bold.l-cover{background:#00AE9C;color:#07211E}
.s-bold.l-cover .bg{inset:0 0 42% 0;clip-path:polygon(0 0,100% 0,100% 82%,0 100%)}
.s-bold.l-cover .headline,.s-bold.l-cover .sub,.s-bold.l-cover .foot{color:#07211E}
.s-bold.l-cover .top{color:#F7F3E9}
.s-bold.l-cover .bg::after{background:linear-gradient(180deg,rgba(7,33,30,.26),rgba(7,33,30,.06) 44%,rgba(0,174,156,0) 68%)}
.s-bold.l-cover .kicker{background:#FFEC3C;color:#07211E;padding:4px 12px;width:max-content}
.s-bold.l-poin::before{content:"";position:absolute;right:-130px;bottom:-130px;width:430px;height:430px;border:26px solid rgba(7,33,30,.12);transform:rotate(18deg);z-index:0}
`;

const DARK = `
.s-dark{--bg-color:#0B1917;--fg-color:#F7F3E9;--cream:#0E1A18;--ink:#F7F3E9;--accent:#E8C766;--photo-fallback:#071312;--photo-overlay:linear-gradient(180deg,rgba(7,33,30,.45),rgba(4,18,16,.72) 45%,rgba(3,12,11,.96) 100%);--plain-bg:#07211E;--poin-bg:#07211E;--poin-fg:#F7F3E9;--cta-bg:#07211E;--cta-fg:#F7F3E9;--grain-opacity:.1;--pattern-opacity:.03;--frame-color:rgba(232,199,102,.22);--frame-accent:#E8C766;--on-photo:#F7F3E9}
.s-dark .headline{font-family:'Fraunces',serif;font-weight:600;letter-spacing:-.02em}
.s-dark .l-cover .headline{font-size:104px}
.s-dark .num{font-family:'Fraunces',serif;color:#E8C766;opacity:.22;font-weight:600}
.s-dark .rule{background:#E8C766;height:3px;width:100px}
.s-dark .label,.s-dark .eyebrow,.s-dark .kicker{color:#E8C766}
.s-dark .sub{font-family:'Fraunces',serif;font-style:italic;font-weight:400;opacity:.9}
.s-dark .body{color:#E6E1D5}
.s-dark .translation{color:#DED8CA}
.s-dark .citation{color:#E8C766;opacity:.95}
.s-dark.l-cta{border-top:0}
.s-dark .l-cta .pad::before{content:"";position:absolute;top:74px;left:78px;right:78px;height:1px;background:rgba(232,199,102,.35)}
.s-dark .r916.l-cta .pad::before{top:290px}
.s-dark.l-cover .bg{inset:22px}
.s-dark.l-cover .bg::before{content:"";position:absolute;inset:0;border:1px solid rgba(232,199,102,.4)}
.s-dark.l-dalil .box::before{content:"";position:absolute;top:-30px;left:50%;transform:translateX(-50%);width:620px;height:760px;border:1px solid rgba(232,199,102,.16);border-radius:310px 310px 0 0;z-index:-1}
`;

const CINEMATIC = `
.s-cinematic{--bg-color:#081412;--fg-color:#F7F3E9;--cream:#081412;--ink:#F7F3E9;--accent:#E8C766;--photo-fallback:#061211;--photo-overlay:radial-gradient(ellipse at 50% 30%,rgba(0,120,108,.18),rgba(7,33,30,.58) 45%,rgba(4,14,13,.96) 100%);--plain-bg:#061211;--poin-bg:#061211;--poin-fg:#F7F3E9;--cta-bg:#04100F;--cta-fg:#F7F3E9;--grain-opacity:.12;--pattern-opacity:0;--vignette:radial-gradient(ellipse at center,rgba(0,0,0,0) 35%,rgba(0,0,0,.45) 100%);--frame-color:transparent;--on-photo:#F7F3E9}
.s-cinematic .headline{font-family:'Fraunces',serif;font-weight:600;letter-spacing:-.02em}
.s-cinematic .l-cover .headline{font-size:108px;line-height:.96}
.s-cinematic .sub{color:#E8C766;font-family:'Jakarta',sans-serif;font-weight:600;letter-spacing:.04em;text-transform:none;opacity:1}
.s-cinematic .kicker{color:#E8C766}
.s-cinematic .label,.s-cinematic .eyebrow{color:#E8C766}
.s-cinematic .rule{background:linear-gradient(90deg,#E8C766,rgba(232,199,102,.2));height:3px;width:140px}
.s-cinematic .num{font-family:'Fraunces',serif;color:#E8C766;opacity:.18;font-weight:700;font-size:220px}
.s-cinematic .body{color:#E4DDD0}
.s-cinematic .translation{color:#DED8CA}
.s-cinematic .citation{color:#E8C766;opacity:.95}
.s-cinematic .l-cta .headline{color:#E8C766}
.s-cinematic .l-poin .bg.plain{background:linear-gradient(160deg,#061211,#0B2421)}
.s-cinematic .l-poin .bg.plain::after{background:radial-gradient(ellipse at 80% 20%,rgba(232,199,102,.08),transparent 55%)}
/* Film still: letterbox bars and a graded photo even on point slides. */
.s-cinematic.l-cover::before,.s-cinematic.l-cover::after{content:"";position:absolute;left:0;right:0;height:46px;background:#000;z-index:6}
.s-cinematic.l-cover::before{top:0}
.s-cinematic.l-cover::after{bottom:0}
.s-cinematic.l-poin .bg::after{background:linear-gradient(180deg,rgba(6,18,17,.78),rgba(4,14,13,.96))}
`;

const LUXURY = `
.s-luxury{--bg-color:#FBF7EF;--fg-color:#1A2E2B;--cream:#FBF7EF;--ink:#1A2E2B;--accent:#9A7B2F;--photo-fallback:#EFE7D8;--photo-overlay:linear-gradient(180deg,rgba(251,247,239,.72),rgba(251,247,239,.88) 55%,rgba(251,247,239,.95) 100%);--plain-bg:#FBF7EF;--poin-bg:#FBF7EF;--poin-fg:#1A2E2B;--cta-bg:#0B2421;--cta-fg:#FBF7EF;--grain-opacity:.045;--pattern-opacity:.025;--frame-color:rgba(154,123,47,.35);--frame-accent:#9A7B2F;--on-photo:#1A2E2B}
.s-luxury .l-cover .bg.plain,.s-luxury .l-dalil .bg.plain,.s-luxury .l-quote .bg.plain{background:#F4EEE2}
.s-luxury .headline{font-family:'Fraunces',serif;font-weight:550;letter-spacing:-.025em;color:#1A2E2B}
.s-luxury .l-cover .headline{font-size:100px;line-height:1}
.s-luxury .l-cover,.s-luxury .l-dalil,.s-luxury .l-quote{color:#1A2E2B}
.s-luxury .l-dalil .arabic,.s-luxury .l-dalil .translation{color:#1A2E2B}
.s-luxury .label,.s-luxury .eyebrow{color:#7A5D16}
.s-luxury .kicker{color:#9A7B2F;font-size:50px}
.s-luxury .rule{background:#C9A84C;height:2px;width:88px}
.s-luxury .num{font-family:'Fraunces',serif;color:#00786C;opacity:.18;font-weight:500}
.s-luxury .sub{font-family:'Fraunces',serif;font-style:italic;font-weight:400;color:#3D5A55}
.s-luxury .body{color:#2A403C}
.s-luxury .citation{color:#7A5D16;opacity:1}
.s-luxury .l-dalil .label{color:#7A5D16}
.s-luxury .l-cta .headline,.s-luxury .l-cta .body,.s-luxury .l-cta .brand,.s-luxury .l-cta .foot,.s-luxury .l-cta .handles{color:#FBF7EF}
.s-luxury .l-cta .wordmark{filter:brightness(0) invert(1) sepia(.25) saturate(.35) brightness(1.05)}
.s-luxury .l-cta .label,.s-luxury .l-cta .kicker{color:#C9A84C}
.s-luxury .l-cta .rule{background:#C9A84C}
.s-luxury .frame{inset:34px}
/* Cover: an arched photo window above an ivory caption block. */
.s-luxury.l-cover .bg{inset:112px 112px auto;height:640px;border-radius:520px 520px 18px 18px;overflow:hidden;border:1px solid rgba(154,123,47,.45);box-shadow:0 24px 60px rgba(26,46,43,.12)}
.s-luxury.l-cover .bg::after{background:linear-gradient(180deg,rgba(251,247,239,.04),rgba(251,247,239,.18))}
.s-luxury.l-cover .bg::before{content:"";position:absolute;inset:14px;border:1px solid rgba(154,123,47,.32);border-radius:506px 506px 10px 10px;z-index:1}
.s-luxury.l-cover .box{justify-content:flex-end;padding-top:680px}
.s-luxury.l-dalil{background:radial-gradient(ellipse at 50% 0%,#F1E8D6,#FBF7EF 62%)}
.s-luxury.l-poin::before{content:"";position:absolute;top:118px;left:50%;transform:translateX(-50%);width:520px;height:250px;border:1px solid rgba(154,123,47,.18);border-bottom:0;border-radius:260px 260px 0 0}
`;

const TEXTURED = `
.s-textured{--bg-color:#F3EBDD;--fg-color:#102927;--cream:#F3EBDD;--ink:#102927;--accent:#00786C;--photo-fallback:#E8DDCB;--photo-overlay:linear-gradient(180deg,rgba(243,235,221,.78),rgba(243,235,221,.9) 60%,rgba(243,235,221,.96) 100%);--plain-bg:#F3EBDD;--poin-bg:#F3EBDD;--poin-fg:#102927;--cta-bg:#00786C;--cta-fg:#F7F3E9;--grain-opacity:.13;--pattern-opacity:0;--frame-color:rgba(16,41,39,.12);--frame-accent:rgba(0,120,108,.45);--on-photo:#102927}
.s-textured .l-cover .bg.plain,.s-textured .l-dalil .bg.plain,.s-textured .l-quote .bg.plain{background:#EDE3D1}
.s-textured .headline{font-family:'Fraunces',serif;font-weight:650;letter-spacing:-.02em}
.s-textured .l-cover .headline{font-size:102px;line-height:.98}
.s-textured .sub{font-family:'Jakarta',sans-serif;font-weight:600;letter-spacing:.01em;color:#1F5C52;opacity:1}
.s-textured .kicker{color:#00786C;font-size:44px}
.s-textured .label,.s-textured .eyebrow{color:#00786C}
.s-textured .rule{background:#00786C;height:4px;width:88px}
.s-textured .num{font-family:'Fraunces',serif;color:#00786C;opacity:.2;font-weight:600}
.s-textured .body{color:#183B36}
.s-textured .citation{color:#1F5C52;opacity:1}
.s-textured .l-cover,.s-textured .l-dalil,.s-textured .l-quote{color:#102927}
.s-textured .l-dalil .arabic,.s-textured .l-dalil .translation{color:#102927}
.s-textured .l-dalil .label{color:#00786C}
.s-textured .l-cta .label,.s-textured .l-cta .kicker{color:#FFEC3C}
.s-textured .l-cta .rule{background:#FFEC3C}
.s-textured .l-cta .sub{color:#F7F3E9}
.s-textured .l-cta .headline,.s-textured .l-cta .body,.s-textured .l-cta .foot,.s-textured .l-cta .handles,.s-textured .l-cta .brand{color:#F7F3E9}
.s-textured .l-cta .wordmark{filter:brightness(0) invert(1)}
.s-textured .l-poin .bg.plain{background:linear-gradient(180deg,#F5EEE0,#EDE2CF)}
.s-textured .l-poin .bg.plain::after{background:radial-gradient(ellipse at 20% 10%,rgba(0,120,108,.06),transparent 50%)}
/* Paper grain and fiber striations run under every slide. */
.s-textured{background-image:repeating-linear-gradient(90deg,rgba(16,41,39,.022) 0 1px,transparent 1px 4px),repeating-linear-gradient(0deg,rgba(16,41,39,.015) 0 1px,transparent 1px 6px)}
/* Cover: a taped photo print above the type. */
.s-textured.l-cover{background-image:repeating-linear-gradient(90deg,rgba(16,41,39,.022) 0 1px,transparent 1px 4px),repeating-linear-gradient(0deg,rgba(16,41,39,.015) 0 1px,transparent 1px 6px);color:#102927}
.s-textured.l-cover .bg{inset:104px 96px auto;height:520px;transform:rotate(-1.5deg);border:12px solid #FBF7EF;box-shadow:0 20px 44px rgba(16,41,39,.18);overflow:hidden}
.s-textured.l-cover .bg::after{background:linear-gradient(180deg,rgba(243,235,221,.02),rgba(243,235,221,.16))}
.s-textured.l-cover .box{justify-content:flex-end;padding-top:560px}
.s-textured.l-cover .headline,.s-textured.l-cover .sub,.s-textured.l-cover .foot{color:#102927}
.s-textured.l-cover::before,.s-textured.l-cover::after{content:"";position:absolute;width:170px;height:44px;background:rgba(214,198,160,.72);box-shadow:0 2px 8px rgba(16,41,39,.12);z-index:5}
.s-textured.l-cover::before{top:70px;left:640px;transform:rotate(-7deg)}
.s-textured.l-cover::after{top:604px;right:118px;transform:rotate(5deg)}
/* Point: the number becomes a rubber stamp. */
.s-textured.l-poin .num{width:170px;height:170px;border:3px solid #00786C;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:74px;transform:rotate(-8deg);opacity:.8}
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
  editorial:
    "warm cream paper texture, soft natural window light, calm sage green accents, editorial magazine still life, matte fibers",
  bold:
    "bold teal and yellow poster graphic, high contrast studio lighting, clean geometric shapes, modern Islamic poster background",
  dark:
    "dark moody Islamic interior, muted gold highlights, dramatic shadow, deep green and near-black, cinematic atmosphere",
  cinematic:
    "cinematic dark teal mosque interior or night sky, warm gold rim light, atmospheric haze, dramatic depth, film still",
  luxury:
    "light cream marble texture, soft daylight, elegant Islamic arch, gold accents, airy minimal premium background",
  textured:
    "warm handmade paper texture, crumpled fiber detail, muted sage and sand, soft daylight, tactile artisan background",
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
(() => {
  const fit = () => {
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
  };
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => requestAnimationFrame(fit));
  } else {
    requestAnimationFrame(fit);
  }
})();
`;
