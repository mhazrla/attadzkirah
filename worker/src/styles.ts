import type { DesignSpec, FontChoice, StyleId } from "./types";

export type StyleChoice = StyleId | "random";

/** Inline SVG noise, used as a subtle film/paper grain overlay. */
const NOISE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='.45'/%3E%3C/svg%3E";

const GRAIN = `url("${NOISE}")`;

const SCANLINES =
  "repeating-linear-gradient(0deg,rgba(255,255,255,.03) 0 1px,transparent 1px 4px)";

export const FONT_STACK: Record<FontChoice, string> = {
  bebas: "'Bebas',sans-serif",
  anton: "'Anton',sans-serif",
  jakarta: "'Jakarta',sans-serif",
  fraunces: "'Fraunces',serif",
  caveat: "'Caveat',cursive",
  kaushan: "'Kaushan',cursive",
  signature: "'Signature',cursive",
};

/**
 * Editor-grade base CSS driven by DesignSpec tokens (archetype, lockup,
 * placement, header/footer variants, and palette variables).
 */
export const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#111;margin:0}
body{font-family:'Jakarta',system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}

.slide{position:relative;overflow:hidden;display:flex;flex-direction:column;background:var(--bg-color,#071312);color:var(--fg-color,#FFFFFF)}
.r45{width:1080px;height:1350px}
.r916{width:1080px;height:1920px}

.bg{position:absolute;inset:0;background-size:cover;background-position:center;background-color:var(--bg-color,#071312);z-index:0}
.bg::after{content:"";position:absolute;inset:0;background:var(--photo-overlay,linear-gradient(180deg,rgba(5,10,14,.14) 0%,rgba(5,10,14,.42) 44%,rgba(4,8,12,.9) 100%))}
.bg.plain{background:var(--plain-bg,radial-gradient(ellipse at 50% 25%,#122E3B 0%,#061016 70%,#03080C 100%))}
.bg.plain::after{background:none}

.fx{position:absolute;inset:0;pointer-events:none;z-index:1}
.fx-grain{position:absolute;inset:0;background-image:${GRAIN};background-size:180px 180px;opacity:var(--grain-opacity,.06);mix-blend-mode:overlay}
.fx-scan{position:absolute;inset:0;background-image:${SCANLINES};opacity:var(--scan-opacity,0)}
.fx-vignette{position:absolute;inset:0;background:var(--vignette,radial-gradient(ellipse at center,rgba(0,0,0,0) 46%,rgba(0,0,0,.4) 100%))}

.pad{position:relative;z-index:3;display:flex;flex-direction:column;height:100%;padding:56px 76px 52px}
.r916 .pad{padding:250px 76px 330px}

/* Header variants */
.top{display:flex;align-items:center;gap:14px;flex-shrink:0}
.hdr-centered .top{justify-content:center}
.hdr-left-badge .top{justify-content:flex-start}
.logo{height:34px;width:auto;display:block;filter:var(--logo-filter,brightness(0) invert(1))}
.brand-sep{width:1.5px;height:22px;background:var(--brand-color,rgba(255,255,255,.85));opacity:.45}
.brand{font-size:15px;letter-spacing:.2em;text-transform:uppercase;font-weight:700;color:var(--brand-color,rgba(255,255,255,.92))}

.hdr-left-badge .brand-badge{display:flex;flex-direction:column;gap:2px}
.hdr-left-badge .brand-handle{font-size:18px;font-weight:700;letter-spacing:-.01em;color:var(--brand-color,#151515)}
.hdr-left-badge .brand-sub{font-size:13px;font-weight:500;opacity:.7;color:var(--brand-color,#151515)}

/* Main content column */
.box{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:18px;min-height:0;overflow:hidden;position:relative;padding:24px 0}

/* Headline & editorial lockup system */
.headline{display:flex;flex-direction:column;align-items:center;gap:2px;font-family:var(--main-font,'Bebas',sans-serif);font-size:var(--hl-size,104px);line-height:var(--hl-lh,.93);font-weight:var(--hl-weight,700);letter-spacing:var(--hl-spacing,-.01em);text-transform:var(--hl-transform,none);text-wrap:balance;width:100%;color:var(--fg-color,#FFFFFF)}
.hl-accent{display:block;font-family:var(--accent-font,'Kaushan',cursive);font-weight:500;font-size:.66em;line-height:1.0;color:var(--accent,#FFFFFF);text-transform:none;letter-spacing:0;transform:rotate(var(--accent-tilt,-3deg));z-index:2;text-shadow:0 6px 20px rgba(0,0,0,.42)}
.hl-main{display:block;position:relative}

/* Editorial copy proportions: crisp, bold, readable, generous negative space */
.sub{font-size:25px;line-height:1.36;font-weight:500;font-style:italic;color:var(--sub-color,rgba(255,255,255,.86));max-width:86%;margin-top:4px}
.body{font-size:33px;line-height:1.44;font-weight:450;color:var(--body-color,var(--fg-color,#FFFFFF));max-width:88%}
.body strong,.translation strong,.hl-key{font-weight:700;color:var(--key-color,#FFE169);background:var(--key-bg,transparent);padding:var(--key-pad,0);border-radius:4px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.arabic{font-family:'AmiriQuran',serif;font-size:56px;line-height:2.0;direction:rtl;text-align:center;font-weight:400;color:var(--fg-color,#FFFFFF);max-width:96%}
.translation{font-size:31px;line-height:1.46;color:var(--body-color,var(--fg-color,#FFFFFF));max-width:90%}
.citation{font-size:23px;line-height:1.38;font-style:italic;letter-spacing:.02em;color:var(--cite-color,rgba(255,255,255,.78))}
.cite-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 14px;margin-top:8px}
.cite-status{font-size:15px;line-height:1;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--accent,#FFE169);border:1px solid color-mix(in srgb,var(--accent,#FFE169) 48%,transparent);padding:6px 14px;border-radius:999px;background:color-mix(in srgb,var(--accent,#FFE169) 10%,transparent)}
.slide.pos-bottom-left .cite-row{justify-content:flex-start}
.slide.pos-bottom-right .cite-row{justify-content:flex-end}
.label{font-size:17px;letter-spacing:.26em;text-transform:uppercase;font-weight:700;color:var(--accent,#FFE169);opacity:.92}
.rule{height:2px;width:72px;background:var(--accent,#FFE169);opacity:.78}

.handles{display:flex;flex-direction:column;gap:6px;font-size:22px;font-weight:600;color:var(--body-color,#F7F3E9)}

/* Footer variants */
.foot{display:flex;justify-content:center;align-items:center;gap:14px;font-size:17px;font-weight:500;letter-spacing:.04em;color:var(--foot-color,rgba(255,255,255,.76));margin-top:12px;flex-shrink:0}
.foot-soc{display:inline-flex;align-items:center;gap:6px}
.foot-soc-ic{width:20px;height:20px;border-radius:50%;border:1.5px solid currentColor;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}
.foot-soc-ic svg{width:11px;height:11px}
.foot-sep{opacity:.45}
.foot-page{font-weight:700;color:var(--accent,#FFE169)}
.ftr-kraft-pill .foot{background:linear-gradient(165deg,#E7DAC5 0%,#D3BFA0 100%);color:#1E1710;padding:9px 24px;border-radius:14px;width:max-content;align-self:center;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,.5)}
.ftr-kraft-pill .foot-page{color:#6E4D26}

/* Placements matching the background's empty negative space */
.slide.pos-bottom-left .box{justify-content:flex-end;align-items:flex-start;text-align:left;padding-bottom:32px}
.slide.pos-bottom-left .headline{align-items:flex-start}
.slide.pos-bottom-left .sub,.slide.pos-bottom-left .body{max-width:86%}
.slide.pos-bottom-left.arch-dark-photo .bg::after{background:linear-gradient(28deg,rgba(4,9,14,.92) 0%,rgba(4,9,14,.58) 48%,rgba(4,9,14,.1) 100%)}

.slide.pos-bottom-right .box{justify-content:flex-end;align-items:flex-end;text-align:right;padding-bottom:32px}
.slide.pos-bottom-right .headline{align-items:flex-end}
.slide.pos-bottom-right .sub,.slide.pos-bottom-right .body{max-width:86%}
.slide.pos-bottom-right.arch-dark-photo .bg::after{background:linear-gradient(332deg,rgba(4,9,14,.92) 0%,rgba(4,9,14,.58) 48%,rgba(4,9,14,.1) 100%)}

.slide.pos-bottom-center .box{justify-content:flex-end;align-items:center;text-align:center;padding-bottom:32px}
.slide.pos-bottom-center .headline{align-items:center}

.slide.pos-center .box{justify-content:center;align-items:center;text-align:center;padding-bottom:20px}
.slide.pos-center .headline{align-items:center}

.slide.pos-top-center .box{justify-content:flex-start;align-items:center;text-align:center;padding-top:46px}
.slide.pos-top-center .headline{align-items:center}
.slide.pos-top-center.arch-dark-photo .bg::after{background:linear-gradient(180deg,rgba(4,9,14,.86) 0%,rgba(4,9,14,.52) 48%,rgba(4,9,14,.1) 100%)}

/* Archetypes */
.arch-dark-photo{--logo-filter:brightness(0) invert(1);--brand-color:#FFFFFF;--foot-color:rgba(255,255,255,.78)}
.arch-dark-photo .bg::after{background:linear-gradient(180deg,rgba(5,10,14,.14) 0%,rgba(5,10,14,.42) 46%,rgba(4,8,12,.92) 100%)}

.arch-frosted-bottom{--logo-filter:none;--brand-color:#15201E;--foot-color:#2C3E3B;--grain-opacity:.035;--vignette:none}
.arch-frosted-bottom .bg::after{background:linear-gradient(180deg,rgba(244,245,243,.04) 0%,rgba(244,245,243,.52) 40%,rgba(244,245,243,.92) 62%,#F4F5F3 100%)}
.arch-frosted-bottom.pos-top-center .bg::after{background:linear-gradient(180deg,#F4F5F3 0%,rgba(244,245,243,.9) 42%,rgba(244,245,243,.42) 66%,rgba(244,245,243,.08) 100%)}
.arch-frosted-bottom .body,.arch-frosted-bottom .translation,.arch-frosted-bottom .arabic,.arch-frosted-bottom .handles{color:#15201E}

.arch-mist-top{--logo-filter:none;--brand-color:#1A2022;--foot-color:#FFFFFF;--grain-opacity:.04;--vignette:none}
.arch-mist-top .bg{background-position:center bottom;filter:grayscale(100%) contrast(1.06)}
.arch-mist-top .bg::after{background:linear-gradient(180deg,#E7EAEB 0%,#E7EAEB 42%,rgba(231,234,235,.72) 68%,rgba(231,234,235,.18) 100%)}
.arch-mist-top .foot{text-shadow:0 1px 8px rgba(0,0,0,.55)}
.arch-mist-top .foot-page{color:#FFFFFF}
.arch-mist-top.l-cover .box,.arch-mist-top.l-poin .box{padding-top:68px;padding-bottom:84px}
.arch-mist-top .body,.arch-mist-top .translation,.arch-mist-top .arabic,.arch-mist-top .handles{color:#1A2022}

.arch-paper-card{--logo-filter:brightness(0) invert(1);--brand-color:#FFFFFF;--foot-color:rgba(255,250,242,.86)}
.arch-paper-card .bg::after{background:linear-gradient(180deg,rgba(24,20,16,.18) 0%,rgba(24,20,16,.28) 50%,rgba(16,13,10,.62) 100%)}
.arch-paper-card .box{flex:0 1 auto;margin:auto 16px;width:calc(100% - 32px);background:linear-gradient(165deg,#F3E7D6 0%,#E6D5BF 100%);padding:54px 50px;border-radius:6px;box-shadow:0 28px 64px rgba(0,0,0,.48),0 2px 0 rgba(255,255,255,.35) inset;transform:rotate(-1.1deg);justify-content:center;align-items:center;text-align:center}
.arch-paper-card .body,.arch-paper-card .translation,.arch-paper-card .arabic,.arch-paper-card .handles{color:#1E1A16}

.arch-mono-spotlight{--logo-filter:brightness(0) invert(1);--brand-color:#FFFFFF;--grain-opacity:.06}
.arch-mono-spotlight .bg{filter:grayscale(100%) contrast(1.24)}
.arch-mono-spotlight .bg::after{background:radial-gradient(circle at 66% 24%,rgba(5,5,5,.04) 0%,rgba(5,5,5,.58) 54%,#050505 88%)}

.arch-warm-white{--logo-filter:none;--brand-color:#151515;--foot-color:#1C1C1C;--grain-opacity:.025;--vignette:none}
.arch-warm-white .bg{background-position:center bottom}
.arch-warm-white .bg::after{background:linear-gradient(180deg,#FFFFFF 0%,#FFFFFF 52%,rgba(255,255,255,.8) 74%,rgba(255,255,255,.16) 100%)}
.arch-warm-white .foot{text-shadow:0 1px 10px rgba(255,255,255,.9)}
.arch-warm-white .body,.arch-warm-white .translation,.arch-warm-white .arabic,.arch-warm-white .handles{color:#1C1C1C}
.arch-warm-white .body,.arch-warm-white .translation{font-style:italic}

.arch-silk-split{--logo-filter:brightness(0) invert(1);--brand-color:#FFFFFF;--foot-color:#3D3228;--grain-opacity:.04;--vignette:none}
.arch-silk-split .top{text-shadow:0 2px 12px rgba(90,52,12,.5)}
.arch-silk-split .bg::after{background:linear-gradient(180deg,rgba(120,76,24,.08) 0%,rgba(248,246,243,.08) 38%,rgba(248,246,243,.92) 56%,#F8F6F3 100%)}
.arch-silk-split .body,.arch-silk-split .translation,.arch-silk-split .arabic,.arch-silk-split .handles{color:#1E1915}

.arch-editorial-panel{--logo-filter:none;--brand-color:#222222;--foot-color:#EDEDED;--grain-opacity:.025;--vignette:none}
.arch-editorial-panel .bg::after{background:linear-gradient(180deg,rgba(242,242,242,.42) 0%,rgba(242,242,242,.18) 42%,rgba(242,242,242,0) 72%)}
.arch-editorial-panel .frame::before{content:"";position:absolute;top:112px;left:0;right:0;border-top:1.5px dashed rgba(70,70,70,.48);pointer-events:none;z-index:2}
.arch-editorial-panel .frame::after{content:"✦";position:absolute;top:0;bottom:54px;left:56px;border-left:1.5px dashed rgba(70,70,70,.48);padding-top:98px;text-indent:-8px;font-size:15px;line-height:1;color:rgba(70,70,70,.68);pointer-events:none;z-index:2}
.arch-editorial-panel .foot-sep{display:none}
.arch-editorial-panel .body,.arch-editorial-panel .translation,.arch-editorial-panel .arabic,.arch-editorial-panel .handles{color:#1D1D1F}
.arch-editorial-panel.l-dalil .bg::after,.arch-editorial-panel.l-quote .bg::after{background:rgba(245,245,245,.92)}
.arch-editorial-panel.l-poin{--logo-filter:brightness(0) invert(1);--brand-color:#FFFFFF;--key-color:#E04B53;--sub-color:rgba(242,242,242,.86);--cite-color:rgba(225,225,225,.78)}
.arch-editorial-panel.l-poin .bg::after{background:linear-gradient(90deg,rgba(20,20,22,.45) 0%,rgba(20,20,22,.15) 60%,rgba(20,20,22,0) 100%)}
.arch-editorial-panel.l-poin .box{flex:0 1 auto;margin:auto auto auto -64px;width:72%;max-width:72%;background:rgba(28,28,30,.92);border-radius:0 36px 36px 0;padding:48px 48px 48px 64px;justify-content:center;align-items:flex-start;text-align:left;box-shadow:0 24px 60px rgba(0,0,0,.32)}
.arch-editorial-panel.l-poin .headline{align-items:flex-start;color:#FFFFFF}
.arch-editorial-panel.l-poin .sub,.arch-editorial-panel.l-poin .body{max-width:100%;color:#F2F2F2}
.arch-editorial-panel .foot{background:#1C1C1E;margin:12px -64px -52px;padding:15px 48px;justify-content:space-between;color:#EDEDED}
.arch-editorial-panel .foot-page{background:#B5232A;color:#FFFFFF;padding:4px 14px;border-radius:999px;font-size:15px}

.s-storytelling .bg::after{background:linear-gradient(90deg,rgba(22,17,10,.96) 0%,rgba(22,17,10,.88) 54%,rgba(22,17,10,.22) 100%)}
.s-storytelling .box{justify-content:center;align-items:flex-start;text-align:left;max-width:74%;padding-bottom:24px}
.s-storytelling .headline{align-items:flex-start}
.s-storytelling .hl-accent{font-family:'Fraunces',serif;font-style:italic;font-weight:600;font-size:.9em;transform:none;text-shadow:none}
.s-storytelling .sub,.s-storytelling .body,.s-storytelling .translation{max-width:100%}
.s-storytelling .cite-row{justify-content:flex-start}

.s-monolith .bg::after{background:linear-gradient(180deg,rgba(16,20,20,.68) 0%,rgba(16,20,20,.16) 38%,rgba(16,20,20,.64) 72%,rgba(12,16,16,.9) 100%)}
.s-monolith .headline{line-height:.94;text-shadow:0 12px 32px rgba(0,0,0,.78),0 3px 8px rgba(0,0,0,.55)}

.s-sakura .bg::after{background:linear-gradient(180deg,rgba(235,244,250,.52) 0%,rgba(235,244,250,.22) 48%,rgba(42,30,23,.82) 56%,rgba(42,30,23,.94) 84%,rgba(235,244,250,.72) 100%)}
.s-sakura .headline{color:#1C1F22}
.s-sakura .arabic{color:#F7C6D0}
.s-sakura .translation,.s-sakura .body{color:#FFFFFF}
.s-sakura .citation{color:#F2D5DC}

.s-crimsonwood .bg::after{background:radial-gradient(circle at 50% 42%,rgba(165,24,24,.32) 0%,rgba(14,8,6,.86) 80%)}
.s-crimsonwood .headline{text-shadow:0 0 28px rgba(220,38,38,.72),0 8px 22px rgba(0,0,0,.8)}
.s-crimsonwood .body,.s-crimsonwood .translation{background:linear-gradient(90deg,rgba(168,24,24,.9) 0%,rgba(217,119,6,.88) 100%);padding:18px 26px;border-radius:10px;box-shadow:0 14px 36px rgba(0,0,0,.55)}

.s-tealleaf .bg::after{background:linear-gradient(180deg,rgba(4,10,12,.35) 0%,rgba(4,10,12,.62) 55%,rgba(4,10,12,.88) 100%)}
.s-tealleaf .hl-main{background:linear-gradient(180deg,#FFFFFF 0%,#9CB2B8 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 8px 20px rgba(0,0,0,.75))}

.s-coralghutra .bg::after{background:linear-gradient(90deg,rgba(14,12,14,.92) 0%,rgba(14,12,14,.72) 56%,rgba(14,12,14,.25) 100%)}
.s-coralghutra .citation{background:#E05D5D;color:#FFFFFF;padding:5px 14px;border-radius:4px;font-style:normal;font-weight:600}

.s-oceanpaper .headline{-webkit-text-stroke:10px #FFFFFF;paint-order:stroke fill;color:#164E63;text-shadow:0 10px 24px rgba(0,0,0,.45)}
.s-oceanpaper .hl-accent{background:#E2E8F0;color:#164E63;padding:4px 18px;border-radius:6px;-webkit-text-stroke:0;font-size:.42em;margin-bottom:6px;box-shadow:0 6px 16px rgba(0,0,0,.35)}

.s-monstera .bg::after{background:linear-gradient(180deg,rgba(8,18,10,.42) 0%,rgba(8,18,10,.26) 45%,rgba(8,18,10,.62) 100%)}
.s-monstera .hl-accent{background:#84CC16;color:#FFFFFF;padding:4px 18px;border-radius:4px;font-size:.38em;margin-bottom:6px;box-shadow:0 6px 18px rgba(0,0,0,.4)}
.s-monstera .arabic,.s-monstera .translation,.s-monstera .cite-row{background:rgba(14,28,16,.62);backdrop-filter:blur(12px);padding:12px 24px;border-radius:14px}

/* Lockup treatments (like an editor's layer styles) */
.lk-stack-overlap .hl-accent{margin-bottom:-20px;margin-left:-6px;text-shadow:0 6px 20px rgba(0,0,0,.72)}
.lk-stack-overlap .headline{text-shadow:0 8px 26px rgba(0,0,0,.55)}

.lk-inline-tuck .headline{display:block;line-height:.88}
.lk-inline-tuck .hl-accent{display:inline-block;margin-right:14px;font-size:.56em;vertical-align:baseline}
.lk-inline-tuck .hl-main{display:inline}

.lk-three-tier .headline{gap:2px}
.lk-three-tier .hl-accent{font-family:'Fraunces',serif;font-weight:700;font-size:.94em;color:var(--accent,#151515);transform:none;text-shadow:none}
.lk-three-tier .sub{font-family:'Signature','Caveat',cursive;font-style:normal;font-size:62px;font-weight:400;line-height:1.0;color:var(--sub-color,#151515);margin-top:-2px;margin-bottom:6px}

/* True 3-band split-slice horizontal offset across multi-line & single-line text */
.lk-split-slice .headline{line-height:.88}
.lk-split-slice .hl-slice-wrap{position:relative;display:inline-block}
.lk-split-slice .hl-slice-top,.lk-split-slice .hl-slice-mid{position:absolute;inset:0;pointer-events:none}
.lk-split-slice .hl-slice-top{clip-path:polygon(0 0,100% 0,100% 24%,0 27%);transform:translateX(-6px)}
.lk-split-slice .hl-slice-mid{clip-path:polygon(0 28%,100% 25%,100% 71%,0 74%);transform:translateX(6px)}
.lk-split-slice .hl-slice-bot{display:block;clip-path:polygon(0 75%,100% 72%,100% 100%,0 100%);transform:translateX(-4px)}

.lk-chromatic{--scan-opacity:.48}
.lk-chromatic .headline{text-shadow:-5px 0 0 rgba(54,242,255,.8),5px 0 0 rgba(255,46,147,.8),0 10px 26px rgba(0,0,0,.6)}
.lk-chromatic .hl-accent{font-style:italic;font-size:.72em;color:#FFFFFF;text-shadow:-4px 0 0 rgba(54,242,255,.85),4px 0 0 rgba(255,46,147,.85)}

.lk-neon-glow .headline{text-shadow:0 0 28px color-mix(in srgb,var(--accent,#C8FF4D) 55%,transparent),0 0 64px color-mix(in srgb,var(--accent,#C8FF4D) 35%,transparent)}
.lk-neon-glow .hl-accent{text-shadow:0 0 24px color-mix(in srgb,var(--accent,#C8FF4D) 75%,transparent),0 0 54px color-mix(in srgb,var(--accent,#C8FF4D) 45%,transparent)}

.lk-stroke-hollow .headline{color:#FFFFFF;-webkit-text-stroke:4px #1B2826;paint-order:stroke fill;text-shadow:0 5px 0 #1B2826,0 12px 26px rgba(15,28,26,.24)}
.lk-stroke-hollow .hl-accent{font-size:.32em;letter-spacing:.18em;text-transform:uppercase;-webkit-text-stroke:0;text-shadow:none;margin-bottom:4px}

.lk-gold-foil .hl-main{background:linear-gradient(180deg,#FFE885 0%,#E5AA2D 52%,#9E6B12 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 8px 22px rgba(0,0,0,.68))}
.lk-gold-foil .hl-accent{order:2;align-self:flex-end;margin-top:-26px;margin-right:10px;transform:rotate(-6deg);font-size:.58em;color:#FFFFFF;text-shadow:0 4px 18px rgba(0,0,0,.86)}
.slide.pos-bottom-left.lk-gold-foil .hl-accent{align-self:flex-start;margin-left:12px}

.lk-brush-hero .headline{line-height:.94}
.lk-brush-hero.arch-silk-split .headline,.lk-brush-hero.arch-silk-split .hl-accent{color:#FFFFFF;text-shadow:0 6px 24px rgba(105,62,15,.65),0 2px 6px rgba(0,0,0,.35)}
.lk-brush-hero.arch-silk-split .headline{margin-bottom:12px}
.lk-brush-hero.arch-mist-top .headline{transform:rotate(-2deg);line-height:.98}
.lk-brush-hero.arch-mist-top .hl-accent{font-size:.26em;letter-spacing:.2em;text-transform:uppercase;margin-bottom:4px;text-shadow:none}

.lk-classic-serif .headline{font-weight:700}

/* Seamless continuous panoramic background across carousel slides */
.bg-pano{overflow:hidden;background-image:none}
.bg-pano::after{z-index:1}
.bg-strip{position:absolute;top:0;left:0;height:100%;display:flex;z-index:0;will-change:transform}
.bg-tile{flex:0 0 auto;height:100%;background-image:var(--pano-bg);background-size:cover;background-position:center}
.bg-tile+.bg-tile{margin-left:-1px}
.bg-tile-flip{transform:scaleX(-1)}
.pano-ribbon-wrap{position:absolute;top:0;left:0;height:100%;pointer-events:none;z-index:2;color:var(--accent,#FFE169)}
.pano-ribbon{width:100%;height:100%;display:block}
.slide.is-pano .fx-vignette{background:linear-gradient(180deg,rgba(0,0,0,.22) 0%,rgba(0,0,0,0) 24%,rgba(0,0,0,0) 74%,rgba(0,0,0,.32) 100%)}
.slide.is-pano.arch-dark-photo .bg::after{background:linear-gradient(180deg,rgba(5,10,14,.32) 0%,rgba(5,10,14,.48) 46%,rgba(4,8,12,.86) 100%)}
.slide.is-pano.s-storytelling .bg::after{background:linear-gradient(180deg,rgba(22,17,10,.46) 0%,rgba(22,17,10,.64) 48%,rgba(22,17,10,.88) 100%)}
.slide.is-pano.s-coralghutra .bg::after{background:linear-gradient(180deg,rgba(14,12,14,.44) 0%,rgba(14,12,14,.62) 48%,rgba(14,12,14,.88) 100%)}

/* Per-slide typography layout variety inside multi-slide carousels */
.tv-swipe{display:inline-flex;align-items:center;gap:14px;margin-top:14px;font-size:14px;font-weight:700;letter-spacing:.24em;text-transform:uppercase;color:var(--accent,#FFE169);opacity:.92}
.tv-swipe-line{width:46px;height:1.5px;background:currentColor;opacity:.65}
.tv-num{font-family:var(--main-font,'Bebas',sans-serif);font-size:38px;line-height:1;letter-spacing:.12em;color:var(--accent,#FFE169);opacity:.9}

.slide.tv-split-top:not(.arch-paper-card):not(.arch-editorial-panel) .box{justify-content:space-between;align-items:stretch;text-align:left;padding:48px 0 38px;gap:28px;max-width:100%}
.tv-top-block{display:flex;flex-direction:column;align-items:flex-start;gap:14px;max-width:88%;width:100%}
.tv-top-block .headline{align-items:flex-start;text-align:left}
.tv-hairline{width:100%;height:1.5px;background:linear-gradient(90deg,var(--accent,#FFE169) 0%,rgba(255,255,255,.18) 65%,transparent 100%);margin-top:6px}
.tv-bot-block{display:flex;flex-direction:column;align-items:flex-end;text-align:right;gap:12px;align-self:flex-end;max-width:78%}
.tv-bot-block .body,.tv-bot-block .sub{max-width:100%}
.tv-bot-block .cite-row{justify-content:flex-end}
.slide.tv-split-top.arch-paper-card .tv-bot-block,.slide.tv-split-top.arch-editorial-panel .tv-bot-block{align-self:stretch;align-items:flex-start;text-align:left;max-width:100%}
.slide.tv-split-top.arch-paper-card .tv-bot-block .cite-row,.slide.tv-split-top.arch-editorial-panel .tv-bot-block .cite-row{justify-content:flex-start}

.slide.tv-editorial-left:not(.arch-paper-card) .box{justify-content:center;align-items:flex-start;text-align:left;max-width:88%;gap:20px;padding:28px 0}
.slide.tv-editorial-left .headline{align-items:flex-start;text-align:left}
.tv-bar-body{display:flex;flex-direction:column;gap:12px;border-left:3.5px solid var(--accent,#FFE169);padding:4px 0 4px 26px;max-width:96%}
.tv-bar-body .body,.tv-bar-body .sub{max-width:100%}
.tv-bar-body .cite-row{justify-content:flex-start}

.slide.tv-pullquote-bar .box{justify-content:center;align-items:center;text-align:center;gap:20px;max-width:100%}
.slide.tv-pullquote-bar .headline{align-items:center;text-align:center}
.tv-step-pill{font-size:14px;font-weight:700;letter-spacing:.24em;text-transform:uppercase;color:var(--accent,#FFE169);padding:6px 16px;border:1px solid color-mix(in srgb,var(--accent,#FFE169) 45%,transparent);border-radius:999px}

.slide.tv-dalil-frame .box{justify-content:center;align-items:center;text-align:center;gap:18px;max-width:100%}
.slide.tv-dalil-frame .headline{align-items:center;text-align:center}
.tv-kicker{font-size:15px;font-weight:700;letter-spacing:.26em;text-transform:uppercase;color:var(--accent,#FFE169)}
.tv-arabic-wrap{width:96%;padding:22px 12px;border-top:1px solid color-mix(in srgb,var(--accent,#FFE169) 42%,transparent);border-bottom:1px solid color-mix(in srgb,var(--accent,#FFE169) 42%,transparent);display:flex;justify-content:center}
.tv-arabic-wrap .arabic{max-width:100%;line-height:2.02}

.slide.tv-ulama-quote .box{justify-content:center;align-items:center;text-align:center;gap:16px;max-width:100%}
.slide.tv-ulama-quote .headline{align-items:center;text-align:center}
.tv-quote-mark{font-family:'Fraunces',serif;font-size:112px;line-height:.65;color:var(--accent,#FFE169);opacity:.72;margin-bottom:-10px}

.slide.tv-hero .headline{text-transform:none}
.slide.tv-cta-clean .box{justify-content:center;align-items:center;text-align:center;gap:26px;max-width:100%}
.tv-cta-logo{height:112px;width:auto;display:block;filter:var(--logo-filter,brightness(0) invert(1))}
.tv-cta-brand{font-size:24px;letter-spacing:.28em;text-transform:uppercase;font-weight:700;color:var(--fg-color,#FFFFFF)}
.tv-handles-icons{display:flex;flex-direction:row;flex-wrap:wrap;justify-content:center;align-items:center;gap:18px 34px;max-width:86%;margin-top:6px}
.tv-soc-item{display:inline-flex;align-items:center;gap:11px;font-size:21px;font-weight:600;color:var(--body-color,var(--fg-color,#FFFFFF));white-space:nowrap}
.tv-soc-ic{width:34px;height:34px;border-radius:50%;border:1.5px solid color-mix(in srgb,var(--accent,#FFE169) 70%,currentColor);color:var(--accent,#FFE169);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;background:color-mix(in srgb,var(--accent,#FFE169) 10%,transparent)}
.tv-soc-ic svg{width:17px;height:17px}

.slide.s-storytelling.tv-dalil-frame .cite-row,.slide.s-storytelling.tv-ulama-quote .cite-row,.slide.s-storytelling.tv-pullquote-bar .cite-row{justify-content:center}
.arch-frosted-bottom .tv-hairline,.arch-mist-top .tv-hairline,.arch-warm-white .tv-hairline,.arch-silk-split .tv-hairline,.arch-editorial-panel .tv-hairline{background:linear-gradient(90deg,var(--accent,#151515) 0%,rgba(20,24,26,.22) 65%,transparent 100%)}
`;

export const PRESET_DESIGNS: Record<StyleId, DesignSpec> = {
  scriptmix: {
    archetype: "dark-photo",
    lockup: "stack-overlap",
    placement: "bottom-left",
    mainFont: "bebas",
    accentFont: "kaushan",
    accentTiltDeg: -4,
    uppercase: true,
    letterSpacing: "tight",
    headerStyle: "centered",
    footerStyle: "minimal",
    palette: {
      bg: "#06121A",
      fg: "#FFFFFF",
      accent: "#7BE0FF",
      keyBg: "transparent",
      keyFg: "#7BE0FF",
      sub: "rgba(225,244,255,.86)",
      cite: "rgba(210,235,248,.76)",
    },
    bgDirection:
      "dramatic moody conceptual photography, deep midnight blue and cyan rim light, luminous celestial or ocean horizon on upper-right, calm dark lower-left",
  },
  aurora: {
    archetype: "dark-photo",
    lockup: "neon-glow",
    placement: "center",
    mainFont: "jakarta",
    accentFont: "kaushan",
    accentTiltDeg: -3,
    uppercase: false,
    letterSpacing: "tight",
    headerStyle: "centered",
    footerStyle: "minimal",
    palette: {
      bg: "#051412",
      fg: "#FFFFFF",
      accent: "#C8FF4D",
      keyBg: "transparent",
      keyFg: "#C8FF4D",
      sub: "rgba(235,255,242,.88)",
      cite: "rgba(214,248,225,.76)",
    },
    bgDirection:
      "dark atmospheric night sky with glowing emerald and teal aurora borealis, subtle golden light rays, clean calm center",
  },
  glitch: {
    archetype: "dark-photo",
    lockup: "chromatic",
    placement: "bottom-left",
    mainFont: "jakarta",
    accentFont: "jakarta",
    accentTiltDeg: 0,
    uppercase: false,
    letterSpacing: "tight",
    headerStyle: "centered",
    footerStyle: "minimal",
    palette: {
      bg: "#090B0E",
      fg: "#F8FAFC",
      accent: "#36F2FF",
      keyBg: "transparent",
      keyFg: "#36F2FF",
      sub: "rgba(226,232,240,.84)",
      cite: "rgba(203,213,225,.76)",
    },
    bgDirection:
      "dark desaturated moody Islamic architectural detail in shadow on upper-right, subtle cyan and magenta cinematic rim lighting, dark lower-left",
  },
  sliced: {
    archetype: "dark-photo",
    lockup: "split-slice",
    placement: "bottom-center",
    mainFont: "anton",
    accentFont: "bebas",
    accentTiltDeg: 0,
    uppercase: true,
    letterSpacing: "tight",
    headerStyle: "centered",
    footerStyle: "minimal",
    palette: {
      bg: "#0D0E0D",
      fg: "#FFFFFF",
      accent: "#F4C542",
      keyBg: "#F4C542",
      keyFg: "#111111",
      sub: "rgba(245,245,240,.82)",
      cite: "rgba(228,228,220,.74)",
    },
    bgDirection:
      "dramatic dark charcoal and warm amber low-key architectural photography with single golden sunlight beam, dark calm lower area",
  },
  frosted: {
    archetype: "frosted-bottom",
    lockup: "stroke-hollow",
    placement: "bottom-center",
    mainFont: "anton",
    accentFont: "jakarta",
    accentTiltDeg: 0,
    uppercase: true,
    letterSpacing: "normal",
    headerStyle: "centered",
    footerStyle: "minimal",
    palette: {
      bg: "#F4F5F3",
      fg: "#15201E",
      accent: "#00786C",
      keyBg: "rgba(0,120,108,.12)",
      keyFg: "#00695E",
      sub: "#354744",
      cite: "#445956",
    },
    bgDirection:
      "bright airy daylight Islamic courtyard marble arches or sunlit open book in upper half, calm clean pale lower area",
  },
  mist: {
    archetype: "mist-top",
    lockup: "brush-hero",
    placement: "top-center",
    mainFont: "signature",
    accentFont: "jakarta",
    accentTiltDeg: 0,
    uppercase: false,
    letterSpacing: "normal",
    headerStyle: "centered",
    footerStyle: "minimal",
    palette: {
      bg: "#E7EAEB",
      fg: "#1A2022",
      accent: "#2A4D48",
      keyBg: "rgba(42,77,72,.13)",
      keyFg: "#0F2E2A",
      sub: "#3E494C",
      cite: "#4B575A",
    },
    bgDirection:
      "soft overcast light gray sky filling upper two thirds above misty monochrome pine mountains along the very bottom edge",
  },
  cardstock: {
    archetype: "paper-card",
    lockup: "classic-serif",
    placement: "center",
    mainFont: "fraunces",
    accentFont: "caveat",
    accentTiltDeg: -2,
    uppercase: false,
    letterSpacing: "tight",
    headerStyle: "centered",
    footerStyle: "minimal",
    palette: {
      bg: "#1C1916",
      fg: "#1E1A16",
      accent: "#8B5E34",
      keyBg: "rgba(139,94,52,.18)",
      keyFg: "#14110E",
      sub: "#5A493A",
      cite: "#5D4C3D",
    },
    bgDirection:
      "warm natural oak wood and sunlit linen editorial surface with soft morning window shadows",
  },
  distressed: {
    archetype: "dark-photo",
    lockup: "gold-foil",
    placement: "bottom-left",
    mainFont: "bebas",
    accentFont: "caveat",
    accentTiltDeg: -5,
    uppercase: true,
    letterSpacing: "normal",
    headerStyle: "centered",
    footerStyle: "minimal",
    palette: {
      bg: "#110E09",
      fg: "#FFFFFF",
      accent: "#F5C84B",
      keyBg: "transparent",
      keyFg: "#F5C84B",
      sub: "rgba(255,244,218,.86)",
      cite: "rgba(245,228,188,.76)",
    },
    bgDirection:
      "moody dark forest pathway at golden hour with warm amber sunlight beams piercing through mist, deep shadows in lower-left",
  },
  spotlight: {
    archetype: "mono-spotlight",
    lockup: "inline-tuck",
    placement: "bottom-left",
    mainFont: "anton",
    accentFont: "kaushan",
    accentTiltDeg: -4,
    uppercase: true,
    letterSpacing: "tight",
    headerStyle: "centered",
    footerStyle: "kraft-pill",
    palette: {
      bg: "#050505",
      fg: "#FFFFFF",
      accent: "#E2C9A2",
      keyBg: "transparent",
      keyFg: "#E2C9A2",
      sub: "rgba(255,255,255,.84)",
      cite: "rgba(235,222,200,.76)",
    },
    bgDirection:
      "high-contrast black and white macro photograph of an antique pocket watch or carved stone arch emerging from pitch-black darkness on the upper right, solid black lower-left",
  },
  warmfade: {
    archetype: "warm-white",
    lockup: "three-tier",
    placement: "top-center",
    mainFont: "fraunces",
    accentFont: "fraunces",
    accentTiltDeg: 0,
    uppercase: false,
    letterSpacing: "tight",
    headerStyle: "left-badge",
    footerStyle: "minimal",
    palette: {
      bg: "#FFFFFF",
      fg: "#E8A825",
      accent: "#151515",
      keyBg: "rgba(232,168,37,.16)",
      keyFg: "#B5780B",
      sub: "#151515",
      cite: "#3B3B3B",
    },
    bgDirection:
      "soft sunlit warm beige wooden lecture hall or open book pages along the bottom third fading cleanly up into vast pure bright white space",
  },
  silk: {
    archetype: "silk-split",
    lockup: "brush-hero",
    placement: "center",
    mainFont: "caveat",
    accentFont: "caveat",
    accentTiltDeg: -2,
    uppercase: false,
    letterSpacing: "normal",
    headerStyle: "centered",
    footerStyle: "minimal",
    palette: {
      bg: "#F8F6F3",
      fg: "#1E1915",
      accent: "#B87D32",
      keyBg: "rgba(184,125,50,.15)",
      keyFg: "#8C5819",
      sub: "#4A3D31",
      cite: "#5E4E3E",
    },
    bgDirection:
      "luminous warm champagne-gold draped silk fabric with delicate golden bokeh light sparkles in upper half",
  },
  sepia: {
    archetype: "dark-photo",
    lockup: "stack-overlap",
    placement: "bottom-center",
    mainFont: "jakarta",
    accentFont: "kaushan",
    accentTiltDeg: -3,
    uppercase: false,
    letterSpacing: "tight",
    headerStyle: "centered",
    footerStyle: "minimal",
    palette: {
      bg: "#1C1209",
      fg: "#FFFFFF",
      accent: "#E6B575",
      keyBg: "transparent",
      keyFg: "#E6B575",
      sub: "rgba(255,244,228,.86)",
      cite: "rgba(242,222,194,.76)",
    },
    bgDirection:
      "warm sepia and amber sunset atmospheric mosque dome silhouette in upper half fading smoothly into deep dark espresso brown below",
  },
  lightstreak: {
    archetype: "dark-photo",
    lockup: "neon-glow",
    placement: "bottom-center",
    mainFont: "jakarta",
    accentFont: "caveat",
    accentTiltDeg: -3,
    uppercase: true,
    letterSpacing: "wide",
    headerStyle: "centered",
    footerStyle: "minimal",
    palette: {
      bg: "#070B14",
      fg: "#FFFFFF",
      accent: "#5CE1E6",
      keyBg: "transparent",
      keyFg: "#5CE1E6",
      sub: "rgba(225,238,255,.86)",
      cite: "rgba(202,222,248,.76)",
    },
    bgDirection:
      "deep dark indigo night scene with horizontal glowing cyan and warm coral anamorphic light flares across the midground, clean dark foreground",
  },
  editorial: {
    archetype: "editorial-panel",
    lockup: "classic-serif",
    placement: "top-center",
    mainFont: "jakarta",
    accentFont: "jakarta",
    accentTiltDeg: 0,
    uppercase: true,
    letterSpacing: "tight",
    headerStyle: "centered",
    footerStyle: "minimal",
    palette: {
      bg: "#EBEBEB",
      fg: "#222222",
      accent: "#B5232A",
      keyBg: "transparent",
      keyFg: "#B5232A",
      sub: "#444444",
      cite: "#555555",
    },
    bgDirection:
      "minimalist light grey architectural gallery room with soft diagonal warm sunbeam and calm empty upper wall space, subtle contemplative tree or minimalist object in the lower-right",
  },
  storytelling: {
    archetype: "dark-photo",
    lockup: "inline-tuck",
    placement: "bottom-left",
    mainFont: "jakarta",
    accentFont: "fraunces",
    accentTiltDeg: 0,
    uppercase: false,
    letterSpacing: "tight",
    headerStyle: "left-badge",
    footerStyle: "kraft-pill",
    palette: {
      bg: "#16110A",
      fg: "#F5F1EA",
      accent: "#E2C16B",
      keyBg: "transparent",
      keyFg: "#FFFFFF",
      sub: "rgba(245,241,234,.92)",
      cite: "rgba(226,193,107,.82)",
    },
    bgDirection:
      "warm candlelit dark stone study room with soft amber light on the right side and deep dark espresso shadow on the left for storytelling copy",
  },
  keyhole: {
    archetype: "dark-photo",
    lockup: "neon-glow",
    placement: "bottom-left",
    mainFont: "jakarta",
    accentFont: "kaushan",
    accentTiltDeg: -4,
    uppercase: false,
    letterSpacing: "tight",
    headerStyle: "centered",
    footerStyle: "minimal",
    palette: {
      bg: "#120714",
      fg: "#FFFFFF",
      accent: "#FF5E6C",
      keyBg: "transparent",
      keyFg: "#FFD166",
      sub: "rgba(245,232,240,.88)",
      cite: "rgba(225,205,220,.78)",
    },
    bgDirection:
      "dark plum-charcoal room with a dramatic glowing white-amber keyhole light beam and tiny silhouette on the upper-right, clean dark lower-left",
  },
  cosmiclens: {
    archetype: "dark-photo",
    lockup: "stack-overlap",
    placement: "bottom-left",
    mainFont: "jakarta",
    accentFont: "kaushan",
    accentTiltDeg: -3,
    uppercase: false,
    letterSpacing: "tight",
    headerStyle: "centered",
    footerStyle: "minimal",
    palette: {
      bg: "#07151C",
      fg: "#FFFFFF",
      accent: "#6EE7F9",
      keyBg: "transparent",
      keyFg: "#6EE7F9",
      sub: "rgba(224,244,250,.88)",
      cite: "rgba(195,228,238,.78)",
    },
    bgDirection:
      "deep teal midnight silhouette holding a glowing circular lens revealing a starry nebula galaxy on the upper-right, clean dark lower-left",
  },
  monolith: {
    archetype: "dark-photo",
    lockup: "classic-serif",
    placement: "top-center",
    mainFont: "kaushan",
    accentFont: "kaushan",
    accentTiltDeg: 0,
    uppercase: false,
    letterSpacing: "tight",
    headerStyle: "centered",
    footerStyle: "minimal",
    palette: {
      bg: "#1A1E1E",
      fg: "#E6ECEA",
      accent: "#C9D3CF",
      keyBg: "transparent",
      keyFg: "#FFFFFF",
      sub: "rgba(230,236,234,.86)",
      cite: "rgba(210,220,216,.78)",
    },
    bgDirection:
      "moody dark misty ocean with a dramatic solitary dark sea-stack rock spire rising in the center, overcast charcoal sky above and dark calm sea below",
  },
  sakura: {
    archetype: "frosted-bottom",
    lockup: "stack-overlap",
    placement: "top-center",
    mainFont: "caveat",
    accentFont: "kaushan",
    accentTiltDeg: -3,
    uppercase: false,
    letterSpacing: "tight",
    headerStyle: "left-badge",
    footerStyle: "minimal",
    palette: {
      bg: "#EAF2F8",
      fg: "#1C1F22",
      accent: "#C2185B",
      keyBg: "transparent",
      keyFg: "#F9D6DF",
      sub: "#2F353B",
      cite: "#F2D5DC",
    },
    bgDirection:
      "bright pastel sky with pink cherry blossom sakura branches on the left and a snow-capped mountain peak on the upper right",
  },
  rainyglass: {
    archetype: "dark-photo",
    lockup: "stack-overlap",
    placement: "center",
    mainFont: "anton",
    accentFont: "kaushan",
    accentTiltDeg: -5,
    uppercase: true,
    letterSpacing: "tight",
    headerStyle: "left-badge",
    footerStyle: "minimal",
    palette: {
      bg: "#0B0E10",
      fg: "#FFFFFF",
      accent: "#FFD100",
      keyBg: "transparent",
      keyFg: "#FFD100",
      sub: "rgba(255,255,255,.88)",
      cite: "rgba(230,235,240,.78)",
    },
    bgDirection:
      "dark moody night city window covered in glistening raindrops, soft bokeh streetlights in deep charcoal shadow",
  },
  crimsonwood: {
    archetype: "dark-photo",
    lockup: "stack-overlap",
    placement: "center",
    mainFont: "anton",
    accentFont: "kaushan",
    accentTiltDeg: -3,
    uppercase: true,
    letterSpacing: "tight",
    headerStyle: "left-badge",
    footerStyle: "minimal",
    palette: {
      bg: "#120806",
      fg: "#FFFFFF",
      accent: "#FFD100",
      keyBg: "transparent",
      keyFg: "#FFF3B0",
      sub: "#FFFFFF",
      cite: "rgba(255,235,205,.86)",
    },
    bgDirection:
      "dark charred rustic wood planks with glowing crimson and warm amber ember sparks rising from below",
  },
  forestbridge: {
    archetype: "dark-photo",
    lockup: "inline-tuck",
    placement: "bottom-left",
    mainFont: "jakarta",
    accentFont: "kaushan",
    accentTiltDeg: -3,
    uppercase: false,
    letterSpacing: "tight",
    headerStyle: "left-badge",
    footerStyle: "minimal",
    palette: {
      bg: "#09120B",
      fg: "#FFFFFF",
      accent: "#A3E635",
      keyBg: "transparent",
      keyFg: "#A3E635",
      sub: "rgba(235,245,235,.88)",
      cite: "rgba(210,232,210,.78)",
    },
    bgDirection:
      "deep lush emerald forest wooden suspension bridge leading into misty trees with soft golden sunlight rays",
  },
  tealleaf: {
    archetype: "dark-photo",
    lockup: "classic-serif",
    placement: "bottom-left",
    mainFont: "anton",
    accentFont: "kaushan",
    accentTiltDeg: 0,
    uppercase: true,
    letterSpacing: "tight",
    headerStyle: "left-badge",
    footerStyle: "minimal",
    palette: {
      bg: "#040A0C",
      fg: "#FFFFFF",
      accent: "#5EEAD4",
      keyBg: "transparent",
      keyFg: "#99F6E4",
      sub: "rgba(220,242,244,.88)",
      cite: "rgba(190,224,228,.78)",
    },
    bgDirection:
      "dark moody tropical palm leaves with metallic teal highlights and deep black shadows, subtle floating bokeh",
  },
  amberstreet: {
    archetype: "dark-photo",
    lockup: "classic-serif",
    placement: "top-center",
    mainFont: "anton",
    accentFont: "jakarta",
    accentTiltDeg: 0,
    uppercase: true,
    letterSpacing: "tight",
    headerStyle: "centered",
    footerStyle: "minimal",
    palette: {
      bg: "#120A06",
      fg: "#FFFFFF",
      accent: "#FB923C",
      keyBg: "transparent",
      keyFg: "#FDBA74",
      sub: "rgba(255,237,213,.9)",
      cite: "rgba(254,215,170,.82)",
    },
    bgDirection:
      "moody rain-slicked night alley lit by glowing warm orange streetlights with a lone hooded silhouette in the center",
  },
  coralghutra: {
    archetype: "dark-photo",
    lockup: "stack-overlap",
    placement: "bottom-left",
    mainFont: "anton",
    accentFont: "kaushan",
    accentTiltDeg: -4,
    uppercase: true,
    letterSpacing: "tight",
    headerStyle: "centered",
    footerStyle: "minimal",
    palette: {
      bg: "#0E0C0E",
      fg: "#FFFFFF",
      accent: "#FF6B6B",
      keyBg: "transparent",
      keyFg: "#FFFFFF",
      sub: "rgba(245,235,235,.88)",
      cite: "#FFFFFF",
    },
    bgDirection:
      "dark smoky charcoal backdrop with subtle red-and-white keffiyeh fabric on the right and warm ember sparks",
  },
  goldenhighway: {
    archetype: "dark-photo",
    lockup: "classic-serif",
    placement: "bottom-left",
    mainFont: "bebas",
    accentFont: "jakarta",
    accentTiltDeg: 0,
    uppercase: true,
    letterSpacing: "tight",
    headerStyle: "left-badge",
    footerStyle: "minimal",
    palette: {
      bg: "#120E09",
      fg: "#FFFFFF",
      accent: "#FACC15",
      keyBg: "transparent",
      keyFg: "#FDE047",
      sub: "#FACC15",
      cite: "rgba(254,240,138,.82)",
    },
    bgDirection:
      "warm sunset city highway traffic lights viewed through blurred chain-link fence bokeh with golden ember sparks",
  },
  oceanpaper: {
    archetype: "dark-photo",
    lockup: "stack-overlap",
    placement: "center",
    mainFont: "caveat",
    accentFont: "jakarta",
    accentTiltDeg: -3,
    uppercase: false,
    letterSpacing: "tight",
    headerStyle: "left-badge",
    footerStyle: "minimal",
    palette: {
      bg: "#0A2538",
      fg: "#FFFFFF",
      accent: "#38BDF8",
      keyBg: "transparent",
      keyFg: "#BAE6FD",
      sub: "rgba(224,242,254,.9)",
      cite: "rgba(186,230,253,.82)",
    },
    bgDirection:
      "split dark black-and-cyan fluid marble ink upper half meeting crumpled deep cobalt blue paper texture below",
  },
  monstera: {
    archetype: "dark-photo",
    lockup: "stack-overlap",
    placement: "center",
    mainFont: "anton",
    accentFont: "kaushan",
    accentTiltDeg: -3,
    uppercase: true,
    letterSpacing: "tight",
    headerStyle: "centered",
    footerStyle: "minimal",
    palette: {
      bg: "#08120A",
      fg: "#FFFFFF",
      accent: "#BEF264",
      keyBg: "transparent",
      keyFg: "#BEF264",
      sub: "rgba(236,252,203,.9)",
      cite: "rgba(217,249,157,.85)",
    },
    bgDirection:
      "lush dark emerald tropical monstera and palm leaves overhead flat-lay with rich natural shadows",
  },
  asphalt: {
    archetype: "dark-photo",
    lockup: "classic-serif",
    placement: "bottom-left",
    mainFont: "anton",
    accentFont: "jakarta",
    accentTiltDeg: 0,
    uppercase: true,
    letterSpacing: "tight",
    headerStyle: "left-badge",
    footerStyle: "minimal",
    palette: {
      bg: "#111312",
      fg: "#FFFFFF",
      accent: "#FACC15",
      keyBg: "transparent",
      keyFg: "#FACC15",
      sub: "rgba(240,242,240,.88)",
      cite: "rgba(220,225,220,.78)",
    },
    bgDirection:
      "dark wet textured urban asphalt road with tiny green leaves and warm golden bokeh particles",
  },
};

export const STYLE_IDS: StyleId[] = [
  "scriptmix",
  "aurora",
  "glitch",
  "sliced",
  "frosted",
  "mist",
  "cardstock",
  "distressed",
  "spotlight",
  "warmfade",
  "silk",
  "sepia",
  "lightstreak",
  "editorial",
  "storytelling",
  "keyhole",
  "cosmiclens",
  "monolith",
  "sakura",
  "rainyglass",
  "crimsonwood",
  "forestbridge",
  "tealleaf",
  "amberstreet",
  "coralghutra",
  "goldenhighway",
  "oceanpaper",
  "monstera",
  "asphalt",
];

export const STYLE_LABELS: Record<StyleId, string> = {
  scriptmix: "Script & Bold",
  aurora: "Aurora Glow",
  glitch: "Chromatic",
  sliced: "Sliced Bold",
  frosted: "Light Frosted",
  mist: "Minimal Mist",
  cardstock: "Paper Card",
  distressed: "Gold Grit",
  spotlight: "Mono Spotlight",
  warmfade: "Warm White",
  silk: "Golden Silk",
  sepia: "Warm Sepia",
  lightstreak: "Light Streak",
  editorial: "Editorial Panel",
  storytelling: "Storytelling",
  keyhole: "Keyhole Glow",
  cosmiclens: "Cosmic Lens",
  monolith: "Stone Peak",
  sakura: "Sakura Scroll",
  rainyglass: "Rainy Glass",
  crimsonwood: "Crimson Wood",
  forestbridge: "Forest Bridge",
  tealleaf: "Teal Botanical",
  amberstreet: "Amber Alley",
  coralghutra: "Coral & Charcoal",
  goldenhighway: "Golden Highway",
  oceanpaper: "Ocean Sticker",
  monstera: "Monstera Glass",
  asphalt: "Urban Asphalt",
};

export const STYLE_DESCRIPTIONS: Record<StyleId, string> = {
  scriptmix: "Moody conceptual scene, Kaushan brush + Bebas caps, cyan accent",
  aurora: "Emerald night aurora glow, neon-bloom Jakarta + Kaushan script",
  glitch: "Dark charcoal scene, cyan/magenta RGB chromatic aberration",
  sliced: "Low-key light shaft, 3-band sliced Bebas caps, amber highlight",
  frosted: "Bright daylight photo, white-stroked Bebas caps over frosted panel",
  mist: "Pale misty upper sky, monochrome horizon bottom, Caveat brush",
  cardstock: "Photo backdrop with tilted kraft cardstock sheet & Fraunces serif",
  distressed: "Golden-hour dusk, metallic gold Bebas caps + white Caveat script",
  spotlight: "Pitch-black canvas, B&W macro upper-right, kraft footer pill",
  warmfade: "Bright white upper space fading to sunlit photo, 2-tone Fraunces",
  silk: "Warm champagne-gold upper photo + glowing white script on white paper",
  sepia: "Warm sepia-amber upper photo fading to deep espresso + bold Jakarta",
  lightstreak: "Dark indigo night with cyan/coral flares + wide-tracked caps",
  editorial: "Light architectural canvas, dashed grid, crimson accent & dark narrative panel",
  storytelling: "Warm candlelit left-fade narrative, Jakarta + italic gold Fraunces & kraft pill",
  keyhole: "Dark plum keyhole light beam, neon-bloom coral/gold Jakarta + Kaushan script",
  cosmiclens: "Deep teal starry lens upper-right, bold Jakarta + cyan Kaushan script",
  monolith: "Misty dark sea-stack spire, stacked Kaushan brush headline & centered dalil",
  sakura: "Pastel sakura sky, Caveat/Kaushan rose headline & dark espresso scroll band",
  rainyglass: "Rainy night window, bold white Anton caps + tilted yellow Kaushan script",
  crimsonwood: "Charred wood & embers, red/gold gradient quote box & glowing Anton caps",
  forestbridge: "Lush forest suspension bridge, left-aligned Jakarta + lime Kaushan accent",
  tealleaf: "Dark teal botanical leaves + metallic silver Anton caps",
  amberstreet: "Warm amber night alley silhouette + bold white Anton caps",
  coralghutra: "Dark smoky backdrop, coral Kaushan script + coral citation badge",
  goldenhighway: "Warm dusk highway bokeh + tall condensed Bebas & yellow sub",
  oceanpaper: "Marble ink & cobalt crumpled paper + white-sticker Caveat headline",
  monstera: "Lush tropical monstera leaves, lime ribbon accent & frosted glass dalil",
  asphalt: "Wet urban asphalt with leaves, distressed Anton caps & yellow highlight",
};

export const STYLE_PROMPTS: Record<StyleId, string> = Object.fromEntries(
  STYLE_IDS.map((id) => [id, PRESET_DESIGNS[id].bgDirection]),
) as Record<StyleId, string>;

export function isStyleId(value: string): value is StyleId {
  return (STYLE_IDS as string[]).includes(value);
}

export function pickStyle(exclude?: StyleId): StyleId {
  const pool = exclude ? STYLE_IDS.filter((s) => s !== exclude) : STYLE_IDS;
  return pool[Math.floor(Math.random() * pool.length)] ?? "scriptmix";
}

/** Shrink text until its column fits; no clipping, ever. */
export const FIT_SCRIPT = `
(() => {
  const fit = () => {
    document.querySelectorAll('[data-box]').forEach((box) => {
      const items = Array.from(box.querySelectorAll('[data-fit]'));
      let guard = 0;
      while (box.scrollHeight > box.clientHeight + 2 && guard < 180) {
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
