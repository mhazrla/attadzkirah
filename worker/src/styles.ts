import type { ClassicStyleId, DesignSpec, FontChoice, StyleId, VisionStyleId } from "./types";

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

.s-tealleaf .bg::after{background:linear-gradient(180deg,rgba(4,10,12,.35) 0%,rgba(4,10,12,.62) 55%,rgba(4,10,12,.88) 100%)}
.s-tealleaf .hl-main{background:linear-gradient(180deg,#FFFFFF 0%,#9CB2B8 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 8px 20px rgba(0,0,0,.75))}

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

.arch-frosted-bottom .tv-hairline,.arch-mist-top .tv-hairline,.arch-warm-white .tv-hairline,.arch-silk-split .tv-hairline,.arch-editorial-panel .tv-hairline{background:linear-gradient(90deg,var(--accent,#151515) 0%,rgba(20,24,26,.22) 65%,transparent 100%)}
`;

export const PRESET_DESIGNS: Record<ClassicStyleId, DesignSpec> = {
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
};

export const CLASSIC_STYLE_IDS: ClassicStyleId[] = [
  "scriptmix",
  "aurora",
  "glitch",
  "sliced",
  "frosted",
  "mist",
  "cardstock",
  "distressed",
  "spotlight",
  "silk",
  "sepia",
  "rainyglass",
  "tealleaf",
  "amberstreet",
];

export const VISION_STYLE_IDS: VisionStyleId[] = [
  "pine-white",
  "monstera-mint",
  "mist-lake",
  "locker-note",
  "meadow-card",
  "green-clipboard",
  "canyon-orange",
  "ember-script",
  "waterfall-gold",
  "spark-blur",
  "forest-glow",
  "vintage-green",
  "starry-peak",
  "wood-sign",
  "crescent-night",
  "mosque-window",
  "lantern-gold",
  "cyan-cliff",
  "sliced-gold",
];

export const STYLE_IDS: StyleId[] = [
  ...CLASSIC_STYLE_IDS,
  ...VISION_STYLE_IDS,
];

export function isVisionStyleId(value: string): value is VisionStyleId {
  return (VISION_STYLE_IDS as string[]).includes(value);
}

export function dakwahReferenceAssetPath(style: VisionStyleId): string {
  return `/a/styles/${style}.jpg`;
}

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
  silk: "Golden Silk",
  sepia: "Warm Sepia",
  rainyglass: "Rainy Glass",
  tealleaf: "Teal Botanical",
  amberstreet: "Amber Alley",
  "pine-white": "Pine White (AI Vision)",
  "monstera-mint": "Monstera Mint (AI Vision)",
  "mist-lake": "Mist Lake (AI Vision)",
  "locker-note": "Locker Note (AI Vision)",
  "meadow-card": "Meadow Card (AI Vision)",
  "green-clipboard": "Green Clipboard (AI Vision)",
  "canyon-orange": "Canyon Orange (AI Vision)",
  "ember-script": "Ember Script (AI Vision)",
  "waterfall-gold": "Waterfall Gold (AI Vision)",
  "spark-blur": "Spark Blur (AI Vision)",
  "forest-glow": "Forest Glow (AI Vision)",
  "vintage-green": "Vintage Green (AI Vision)",
  "starry-peak": "Starry Peak (AI Vision)",
  "wood-sign": "Wood Sign (AI Vision)",
  "crescent-night": "Crescent Night (AI Vision)",
  "mosque-window": "Mosque Window (AI Vision)",
  "lantern-gold": "Lantern Gold (AI Vision)",
  "cyan-cliff": "Cyan Cliff (AI Vision)",
  "sliced-gold": "Sliced Gold (AI Vision)",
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
  silk: "Warm champagne-gold upper photo + glowing white script on white paper",
  sepia: "Warm sepia-amber upper photo fading to deep espresso + bold Jakarta",
  rainyglass: "Rainy night window, bold white Anton caps + tilted yellow Kaushan script",
  tealleaf: "Dark teal botanical leaves + metallic silver Anton caps",
  amberstreet: "Warm amber night alley silhouette + bold white Anton caps",
  "pine-white": "Kanvas putih kabut, siluet pinus gelap di bawah, tipografi sans hijau-hitam bersih",
  "monstera-mint": "Putih mint dengan daun monstera sudut bawah, judul serif hijau + skrip",
  "mist-lake": "Kabut danau dingin berpusat putih atas, judul sans tebal dua nada & narasi bersih",
  "locker-note": "Loker hijau retro, catatan tempel paku merah & judul bold berbingkai putih",
  "meadow-card": "Langit biru cerah padang rumput hijau, kartu putih bersih & judul bawah berlapis daun",
  "green-clipboard": "Papan klip ilustrasi hijau pastel di langit cerah dengan judul kuas beroutline putih",
  "canyon-orange": "Tebing ngarai senja gelap, judul padat rata kiri & pil aksen jingga miring",
  "ember-script": "Foto hangat gelap bertumpuk teks besar bertindih skrip kuning",
  "waterfall-gold": "Air terjun hutan gelap kabut, judul padat kuning-oranye + skrip putih",
  "spark-blur": "Motion-blur sinematik gelap dengan percikan api, judul padat putih membara",
  "forest-glow": "Siluet pendaki di hutan berkabut gelap, judul padat miring berbayang tipis",
  "vintage-green": "Nuansa hijau-kuning kontras alami di jalan berhutan, judul padat tebal miring",
  "starry-peak": "Langit malam berbintang di atas puncak salju, tulisan tangan santai putih bersih",
  "wood-sign": "Papan kayu rustic di hutan lebat dengan judul blok krem & pita miring",
  "crescent-night": "Langit malam biru bulan sabit, skrip tipis + sans tebal & siluet horizon",
  "mosque-window": "Siluet kaca jendela masjid senja gelap, serif klasik & Arab bersih di tengah",
  "lantern-gold": "Lentera hangat gelap di atas meja, judul padat emas-perak + skrip emas",
  "cyan-cliff": "Atmosfer tebing biru toska berbintik halus, judul besar rata kiri + narasi tinggi",
  "sliced-gold": "Tekstur batu gelap grunge, tipografi metalik emas-perak terbelah diagonal & bingkai tipis",
};

const VISION_STYLE_PROMPTS: Record<VisionStyleId, string> = {
  "pine-white": "minimalist misty white overcast sky above crisp dark evergreen pine treetops silhouette along bottom",
  "monstera-mint": "clean bright mint-white textured plaster surface with crisp green monstera leaf in lower-right corner",
  "mist-lake": "bright white sky mist fading into calm cold foggy mountain lake waters below",
  "locker-note": "sage olive green vintage painted textured backdrop with subtle botanical shadow bokeh",
  "meadow-card": "bright clear blue sky with soft white cumulus clouds above sunlit green wildflower meadow",
  "green-clipboard": "bright pastel blue sky and sunlit green grassy garden horizon with soft leaf bokeh",
  "canyon-orange": "dark moody desert sandstone canyon under dusky sky with warm amber evening light road",
  "ember-script": "warm low-key dark moody close-up backdrop with deep amber glow and clean shadows",
  "waterfall-gold": "misty dark green cliff waterfall in deep forest shadow, atmospheric fog",
  "spark-blur": "cinematic dark teal and warm amber motion-blur atmospheric scene with subtle glowing sparks",
  "forest-glow": "dark enchanted misty mountain valley with warm golden horizon glow behind silhouette pine ridge",
  "vintage-green": "moody emerald green foggy mountain valley path with soft lime sunlight mist",
  "starry-peak": "deep twilight starry night sky above a crisp snow-capped alpine mountain peak",
  "wood-sign": "lush deep dark green forest canopy dappled with soft sunlight and moss shadows",
  "crescent-night": "deep starry midnight navy sky with a delicate glowing crescent moon above calm horizon",
  "mosque-window": "tranquil backlit mosque interior tall geometric window silhouette at dusk in deep sepia brown",
  "lantern-gold": "moody dark charcoal tabletop illuminated by a warm glowing ornate Islamic lantern at bottom",
  "cyan-cliff": "deep cyan-teal starry atmospheric cliff horizon in subtle grainy film photography",
  "sliced-gold": "textured dark matte black-charcoal slate stone grain with subtle smoky grit",
};

export const STYLE_PROMPTS: Record<StyleId, string> = {
  ...(Object.fromEntries(
    CLASSIC_STYLE_IDS.map((id) => [id, PRESET_DESIGNS[id].bgDirection]),
  ) as Record<ClassicStyleId, string>),
  ...VISION_STYLE_PROMPTS,
};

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
