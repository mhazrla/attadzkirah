// Build static preview pages from the real renderer, without Cloudflare bindings.
// Includes procedural conceptual backgrounds per style so local previews match
// production compositing without needing Workers AI.
// Run: npm run preview
import { existsSync } from "node:fs";
import { readdir, readFile, mkdir, unlink, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildPage } from "../worker/src/slides";
import { STYLE_IDS } from "../worker/src/styles";
import type { Draft, StyleId } from "../worker/src/types";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const out = join(root, "preview");

const b64 = async (path: string) =>
  (await readFile(join(root, path))).toString("base64");

const svgUrl = (svg: string) =>
  `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;

function previewBg(style: StyleId, slideIndex: number): string {
  const shift = (slideIndex % 4) * 70 - 90;
  switch (style) {
    case "scriptmix":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <radialGradient id="g1" cx="50%" cy="32%" r="65%">
            <stop offset="0%" stop-color="#1E6B8F"/>
            <stop offset="45%" stop-color="#0B2E42"/>
            <stop offset="100%" stop-color="#030A11"/>
          </radialGradient>
          <radialGradient id="orb" cx="42%" cy="38%" r="50%">
            <stop offset="0%" stop-color="#A6ECFF" stop-opacity=".9"/>
            <stop offset="42%" stop-color="#288BB8" stop-opacity=".65"/>
            <stop offset="100%" stop-color="#061724" stop-opacity="0"/>
          </radialGradient>
          <filter id="b"><feGaussianBlur stdDeviation="24"/></filter>
        </defs>
        <rect width="1080" height="1350" fill="url(#g1)"/>
        <circle cx="${540 + shift}" cy="410" r="290" fill="url(#orb)"/>
        <circle cx="${540 + shift}" cy="410" r="245" fill="none" stroke="#8CE8FF" stroke-opacity=".28" stroke-width="3" filter="url(#b)"/>
        <circle cx="210" cy="210" r="2.2" fill="#fff" opacity=".75"/>
        <circle cx="840" cy="190" r="2.6" fill="#9CEBFF" opacity=".8"/>
        <circle cx="320" cy="340" r="1.8" fill="#fff" opacity=".6"/>
        <circle cx="760" cy="310" r="2" fill="#fff" opacity=".65"/>
        <circle cx="150" cy="480" r="2" fill="#fff" opacity=".5"/>
        <circle cx="910" cy="430" r="2.4" fill="#9CEBFF" opacity=".6"/>
        <path d="M0 980 Q280 910 560 960 T1080 930 L1080 1350 L0 1350 Z" fill="#040C14" opacity=".92"/>
      </svg>`);

    case "aurora":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#031210"/>
            <stop offset="55%" stop-color="#072D25"/>
            <stop offset="100%" stop-color="#020A08"/>
          </linearGradient>
          <linearGradient id="curtain" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#22F5A8" stop-opacity=".68"/>
            <stop offset="50%" stop-color="#D7FF54" stop-opacity=".46"/>
            <stop offset="100%" stop-color="#008C76" stop-opacity="0"/>
          </linearGradient>
          <filter id="blur"><feGaussianBlur stdDeviation="46"/></filter>
        </defs>
        <rect width="1080" height="1350" fill="url(#sky)"/>
        <path d="M-80 ${480 + shift / 2} Q300 220 560 440 T1160 280 L1160 780 Q760 620 460 760 T-80 680 Z" fill="url(#curtain)" filter="url(#blur)"/>
        <ellipse cx="${540 - shift / 2}" cy="460" rx="360" ry="180" fill="#8EFF7A" opacity=".16" filter="url(#blur)"/>
        <circle cx="230" cy="180" r="2" fill="#E8FFF4" opacity=".8"/>
        <circle cx="880" cy="240" r="2.4" fill="#E8FFF4" opacity=".75"/>
        <circle cx="660" cy="140" r="1.8" fill="#E8FFF4" opacity=".7"/>
        <path d="M0 1040 L210 950 L420 1030 L690 930 L920 1020 L1080 960 L1080 1350 L0 1350 Z" fill="#020807"/>
      </svg>`);

    case "glitch":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0A1016"/>
            <stop offset="55%" stop-color="#141923"/>
            <stop offset="100%" stop-color="#06080B"/>
          </linearGradient>
          <radialGradient id="c1" cx="30%" cy="35%" r="55%">
            <stop offset="0%" stop-color="#36F2FF" stop-opacity=".34"/>
            <stop offset="100%" stop-color="#36F2FF" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="c2" cx="74%" cy="42%" r="52%">
            <stop offset="0%" stop-color="#FF2E93" stop-opacity=".3"/>
            <stop offset="100%" stop-color="#FF2E93" stop-opacity="0"/>
          </radialGradient>
          <filter id="b"><feGaussianBlur stdDeviation="30"/></filter>
        </defs>
        <rect width="1080" height="1350" fill="url(#bg)"/>
        <rect width="1080" height="1350" fill="url(#c1)"/>
        <rect width="1080" height="1350" fill="url(#c2)"/>
        <path d="M290 1350 L290 540 Q290 250 ${540 + shift / 3} 220 Q790 250 790 540 L790 1350 Z" fill="#07090C" opacity=".88"/>
        <path d="M286 1350 L286 540 Q286 250 ${536 + shift / 3} 220 Q786 250 786 540 L786 1350" fill="none" stroke="#36F2FF" stroke-opacity=".45" stroke-width="4" filter="url(#b)"/>
        <path d="M296 1350 L296 540 Q296 250 ${546 + shift / 3} 220 Q796 250 796 540 L796 1350" fill="none" stroke="#FF2E93" stroke-opacity=".4" stroke-width="4" filter="url(#b)"/>
      </svg>`);

    case "sliced":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <linearGradient id="stone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#22231F"/>
            <stop offset="50%" stop-color="#141512"/>
            <stop offset="100%" stop-color="#090A09"/>
          </linearGradient>
          <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F5C443" stop-opacity=".42"/>
            <stop offset="60%" stop-color="#C98D1E" stop-opacity=".14"/>
            <stop offset="100%" stop-color="#090A09" stop-opacity="0"/>
          </linearGradient>
          <filter id="b"><feGaussianBlur stdDeviation="28"/></filter>
        </defs>
        <rect width="1080" height="1350" fill="url(#stone)"/>
        <polygon points="${180 + shift},0 ${460 + shift},0 980,1040 520,1040" fill="url(#beam)" filter="url(#b)"/>
        <rect x="0" y="0" width="210" height="1350" fill="#0A0B0A" opacity=".75"/>
        <rect x="860" y="0" width="220" height="1350" fill="#0A0B0A" opacity=".82"/>
      </svg>`);

    case "frosted":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <linearGradient id="day" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#B9D7D4"/>
            <stop offset="45%" stop-color="#DCE8E6"/>
            <stop offset="100%" stop-color="#EEF2F0"/>
          </linearGradient>
          <radialGradient id="sun" cx="65%" cy="18%" r="48%">
            <stop offset="0%" stop-color="#FFFDF5" stop-opacity=".95"/>
            <stop offset="100%" stop-color="#FFFDF5" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="1080" height="1350" fill="url(#day)"/>
        <rect width="1080" height="1350" fill="url(#sun)"/>
        <path d="M120 1350 L120 420 Q120 190 310 170 Q500 190 500 420 L500 1350 Z" fill="#7CA39D" opacity=".32"/>
        <path d="M580 1350 L580 420 Q580 190 770 170 Q960 190 960 420 L960 1350 Z" fill="#6D948E" opacity=".28"/>
        <path d="M350 1350 L350 480 Q350 280 ${540 + shift / 3} 255 Q730 280 730 480 L730 1350 Z" fill="#92B5AF" opacity=".25"/>
      </svg>`);

    case "mist":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#E7EAEB"/>
            <stop offset="65%" stop-color="#DDE2E4"/>
            <stop offset="100%" stop-color="#C8CFD2"/>
          </linearGradient>
          <filter id="fog"><feGaussianBlur stdDeviation="16"/></filter>
        </defs>
        <rect width="1080" height="1350" fill="url(#sky)"/>
        <path d="M0 990 Q180 880 390 960 T820 910 L1080 960 L1080 1350 L0 1350 Z" fill="#8B969A" opacity=".45"/>
        <path d="M0 1050 Q260 960 540 1030 T1080 990 L1080 1350 L0 1350 Z" fill="#5D686C" opacity=".62"/>
        <ellipse cx="${520 + shift}" cy="1050" rx="640" ry="70" fill="#E7EAEB" opacity=".55" filter="url(#fog)"/>
        <path d="M0 1130 Q300 1060 610 1120 T1080 1090 L1080 1350 L0 1350 Z" fill="#323B3E" opacity=".88"/>
      </svg>`);

    case "cardstock":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#5E4938"/>
            <stop offset="48%" stop-color="#3F3024"/>
            <stop offset="100%" stop-color="#221912"/>
          </linearGradient>
          <radialGradient id="win" cx="25%" cy="20%" r="70%">
            <stop offset="0%" stop-color="#FFEAD0" stop-opacity=".42"/>
            <stop offset="100%" stop-color="#221912" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="1080" height="1350" fill="url(#wood)"/>
        <rect width="1080" height="1350" fill="url(#win)"/>
        <path d="M0 240 L1080 ${540 + shift} L1080 ${820 + shift} L0 520 Z" fill="#FFE6C7" opacity=".08"/>
      </svg>`);

    case "distressed":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2B2113"/>
            <stop offset="48%" stop-color="#19130B"/>
            <stop offset="100%" stop-color="#090704"/>
          </linearGradient>
          <radialGradient id="gold" cx="55%" cy="32%" r="55%">
            <stop offset="0%" stop-color="#F6BE45" stop-opacity=".5"/>
            <stop offset="55%" stop-color="#A66E14" stop-opacity=".2"/>
            <stop offset="100%" stop-color="#090704" stop-opacity="0"/>
          </radialGradient>
          <filter id="b"><feGaussianBlur stdDeviation="24"/></filter>
        </defs>
        <rect width="1080" height="1350" fill="url(#dusk)"/>
        <rect width="1080" height="1350" fill="url(#gold)"/>
        <polygon points="${480 + shift},0 ${660 + shift},0 920,1220 260,1220" fill="#F8CA56" opacity=".14" filter="url(#b)"/>
        <circle cx="${310 + shift / 2}" cy="380" r="14" fill="#63E6FF" opacity=".55" filter="url(#b)"/>
        <path d="M0 950 Q260 880 520 960 T1080 900 L1080 1350 L0 1350 Z" fill="#090704" opacity=".9"/>
      </svg>`);

    case "spotlight":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <rect width="1080" height="1350" fill="#050505"/>
        <circle cx="${720 + shift / 2}" cy="340" r="210" fill="#2A2A2A" opacity=".8"/>
      </svg>`);

    case "warmfade":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <rect width="1080" height="1350" fill="#FFFFFF"/>
        <rect x="0" y="880" width="1080" height="470" fill="#E8D7BC"/>
      </svg>`);

    case "silk":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <rect width="1080" height="1350" fill="#F8F6F3"/>
        <rect x="0" y="0" width="1080" height="720" fill="#D59D56"/>
      </svg>`);

    case "sepia":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <rect width="1080" height="1350" fill="#22150A"/>
        <ellipse cx="540" cy="360" rx="460" ry="300" fill="#8C5D2D" opacity=".45"/>
      </svg>`);

    case "lightstreak":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <rect width="1080" height="1350" fill="#070B14"/>
        <rect x="0" y="540" width="1080" height="24" fill="#5CE1E6" opacity=".4"/>
        <rect x="0" y="610" width="1080" height="16" fill="#FF8B7B" opacity=".35"/>
      </svg>`);

    case "editorial":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <linearGradient id="wallL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D7D7D7"/><stop offset="1" stop-color="#EFEFEF"/></linearGradient>
          <linearGradient id="wallR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C6C6C6"/><stop offset="1" stop-color="#EAEAEA"/></linearGradient>
          <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DFDFDF"/><stop offset="1" stop-color="#B8B8B8"/></linearGradient>
          <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".55"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
        </defs>
        <rect width="1080" height="1350" fill="url(#wallR)"/>
        <polygon points="0,0 410,0 410,1040 0,1150" fill="url(#wallL)"/>
        <polygon points="0,1150 410,1040 1080,1040 1080,1350 0,1350" fill="url(#floor)"/>
        <polygon points="360,0 620,0 1080,820 1080,1080 680,1080" fill="url(#beam)"/>
        <path d="M840 1120 C835 1030 855 960 895 895 C925 845 940 785 920 730 C895 660 820 645 775 680" stroke="#2B2B2D" stroke-width="18" fill="none" stroke-linecap="round"/>
        <path d="M885 905 C935 880 970 840 990 795" stroke="#2B2B2D" stroke-width="10" fill="none" stroke-linecap="round"/>
        <path d="M855 975 C815 950 790 915 780 875" stroke="#2B2B2D" stroke-width="8" fill="none" stroke-linecap="round"/>
        <circle cx="810" cy="690" r="85" fill="#F6F6F6" opacity=".88"/>
        <circle cx="910" cy="720" r="95" fill="#ECECEC" opacity=".85"/>
        <circle cx="745" cy="755" r="70" fill="#F2F2F2" opacity=".82"/>
        <circle cx="980" cy="795" r="65" fill="#F4F4F4" opacity=".82"/>
        <rect x="650" y="990" width="95" height="14" rx="4" fill="#3C322A"/>
        <rect x="665" y="1004" width="10" height="95" fill="#3C322A"/>
        <rect x="720" y="1004" width="10" height="95" fill="#3C322A"/>
        <ellipse cx="785" cy="1125" rx="185" ry="18" fill="#000" opacity=".14"/>
      </svg>`);

    case "storytelling":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <radialGradient id="c" cx=".78" cy=".52" r=".58"><stop offset="0" stop-color="#D49B45" stop-opacity=".72"/><stop offset=".5" stop-color="#6B4A1E" stop-opacity=".35"/><stop offset="1" stop-color="#16110A" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="1080" height="1350" fill="#16110A"/>
        <rect x="680" y="120" width="220" height="280" rx="8" fill="#2A1F12" opacity=".7"/>
        <rect width="1080" height="1350" fill="url(#c)"/>
        <path d="M770 1060 C770 910 830 820 890 820 C950 820 995 910 995 1060 Z" fill="#1E160D" opacity=".85"/>
        <circle cx="885" cy="765" r="54" fill="#2A1F12" opacity=".9"/>
      </svg>`);

    case "keyhole":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <rect width="1080" height="1350" fill="#120714"/>
        <radialGradient id="k" cx=".78" cy=".34" r=".42"><stop offset="0" stop-color="#FFE6E6" stop-opacity=".95"/><stop offset=".5" stop-color="#8C1D40" stop-opacity=".45"/><stop offset="1" stop-color="#120714" stop-opacity="0"/></radialGradient>
        <rect width="1080" height="1350" fill="url(#k)"/>
        <circle cx="835" cy="400" r="115" fill="#FFF7F0" opacity=".92"/>
        <polygon points="790,460 880,460 930,680 740,680" fill="#FFF7F0" opacity=".92"/>
      </svg>`);

    case "cosmiclens":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <rect width="1080" height="1350" fill="#07151C"/>
        <radialGradient id="g" cx=".72" cy=".34" r=".45"><stop offset="0" stop-color="#6EE7F9" stop-opacity=".55"/><stop offset="1" stop-color="#07151C" stop-opacity="0"/></radialGradient>
        <rect width="1080" height="1350" fill="url(#g)"/>
        <circle cx="760" cy="430" r="185" fill="#0D2C3A" stroke="#6EE7F9" stroke-width="10"/>
        <circle cx="720" cy="390" r="4" fill="#FFF"/><circle cx="810" cy="460" r="3" fill="#FFF"/><circle cx="780" cy="350" r="3" fill="#6EE7F9"/>
      </svg>`);

    case "monolith":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#222727"/><stop offset=".6" stop-color="#3E4443"/><stop offset="1" stop-color="#191E1E"/></linearGradient></defs>
        <rect width="1080" height="1350" fill="url(#sky)"/>
        <rect x="0" y="900" width="1080" height="450" fill="#171C1C" opacity=".82"/>
        <polygon points="540,310 665,1120 415,1120" fill="#141615"/>
        <polygon points="540,310 600,1120 530,1120" fill="#232625" opacity=".7"/>
      </svg>`);

    case "sakura":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C8DFEE"/><stop offset="1" stop-color="#F7EAEF"/></linearGradient></defs>
        <rect width="1080" height="1350" fill="url(#s)"/>
        <polygon points="500,660 880,260 1080,660" fill="#9BB2C4" opacity=".6"/>
        <circle cx="140" cy="240" r="130" fill="#F4A7BA" opacity=".72"/>
        <circle cx="90" cy="430" r="110" fill="#F7BAC9" opacity=".68"/>
      </svg>`);

    case "rainyglass":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <rect width="1080" height="1350" fill="#0B0E10"/>
        <circle cx="240" cy="360" r="95" fill="#1F2933" opacity=".5"/>
        <circle cx="820" cy="480" r="120" fill="#2A343D" opacity=".45"/>
        <circle cx="320" cy="640" r="18" fill="#B91C1C" opacity=".4"/>
        <circle cx="720" cy="590" r="14" fill="#FFD100" opacity=".35"/>
      </svg>`);

    case "crimsonwood":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <rect width="1080" height="1350" fill="#120806"/>
        <radialGradient id="cw" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="#991B1B" stop-opacity=".75"/><stop offset="1" stop-color="#120806" stop-opacity="0"/></radialGradient>
        <rect width="1080" height="1350" fill="url(#cw)"/>
      </svg>`);

    case "forestbridge":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <rect width="1080" height="1350" fill="#09120B"/>
        <polygon points="480,120 600,120 820,1350 260,1350" fill="#2E3D26" opacity=".55"/>
        <radialGradient id="fb" cx=".5" cy=".18" r=".45"><stop offset="0" stop-color="#D9F99D" stop-opacity=".45"/><stop offset="1" stop-color="#09120B" stop-opacity="0"/></radialGradient>
        <rect width="1080" height="1350" fill="url(#fb)"/>
      </svg>`);

    case "tealleaf":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <rect width="1080" height="1350" fill="#040A0C"/>
        <ellipse cx="780" cy="480" rx="460" ry="120" transform="rotate(-24 780 480)" fill="#134E4A" opacity=".55"/>
        <ellipse cx="300" cy="960" rx="420" ry="110" transform="rotate(18 300 960)" fill="#0F766E" opacity=".4"/>
      </svg>`);

    case "amberstreet":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <rect width="1080" height="1350" fill="#120A06"/>
        <radialGradient id="as" cx=".5" cy=".36" r=".48"><stop offset="0" stop-color="#EA580C" stop-opacity=".72"/><stop offset="1" stop-color="#120A06" stop-opacity="0"/></radialGradient>
        <rect width="1080" height="1350" fill="url(#as)"/>
        <path d="M430 880 C430 720 490 640 540 640 C590 640 650 720 650 880 Z" fill="#0B0F12" opacity=".9"/>
      </svg>`);

    case "coralghutra":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <rect width="1080" height="1350" fill="#0E0C0E"/>
        <radialGradient id="cg" cx=".8" cy=".6" r=".5"><stop offset="0" stop-color="#991B1B" stop-opacity=".42"/><stop offset="1" stop-color="#0E0C0E" stop-opacity="0"/></radialGradient>
        <rect width="1080" height="1350" fill="url(#cg)"/>
      </svg>`);

    case "goldenhighway":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <rect width="1080" height="1350" fill="#120E09"/>
        <radialGradient id="gh" cx=".55" cy=".25" r=".5"><stop offset="0" stop-color="#F59E0B" stop-opacity=".55"/><stop offset="1" stop-color="#120E09" stop-opacity="0"/></radialGradient>
        <rect width="1080" height="1350" fill="url(#gh)"/>
      </svg>`);

    case "oceanpaper":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <rect width="1080" height="1350" fill="#0B1318"/>
        <polygon points="0,720 1080,620 1080,1350 0,1350" fill="#155E8A"/>
        <circle cx="220" cy="240" r="180" fill="#38BDF8" opacity=".28"/>
      </svg>`);

    case "monstera":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <rect width="1080" height="1350" fill="#08120A"/>
        <ellipse cx="260" cy="260" rx="220" ry="150" transform="rotate(-20 260 260)" fill="#365314" opacity=".65"/>
        <ellipse cx="820" cy="340" rx="240" ry="160" transform="rotate(24 820 340)" fill="#4D7C0F" opacity=".55"/>
        <ellipse cx="520" cy="1080" rx="320" ry="180" fill="#3F6212" opacity=".55"/>
      </svg>`);

    case "asphalt":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <rect width="1080" height="1350" fill="#111312"/>
        <circle cx="760" cy="260" r="140" fill="#2A2E2C" opacity=".45"/>
        <circle cx="840" cy="1040" r="12" fill="#FACC15" opacity=".35"/>
        <circle cx="220" cy="960" r="8" fill="#84CC16" opacity=".4"/>
      </svg>`);
  }
}

const surah = JSON.parse(
  await readFile(join(root, "worker/public/quran/033.json"), "utf8"),
) as { ayahs: Array<{ n: number; ar: string; id: string }> };
const ayah = surah.ayahs.find((a) => a.n === 59)!;

const draft: Draft = {
  topic: "Keutamaan Sedekah",
  angle: "Sedekah tidak mengurangi harta, ia menumbuhkannya",
  format: "carousel",
  slides: [
    {
      role: "cover",
      accent: "Istiqomah",
      headline: "Sedekah Itu Menumbuhkan",
      sub: "Ibnul Qayyim rahimahullah berkata:",
      body: "Orang yang menjaga sedekah akan merasakan **keberkahan yang terus bertambah** di saat hartanya terasa sempit.",
      bg_prompt: "cover",
    },
    {
      role: "poin",
      accent: "Titipan",
      headline: "Harta yang kita sebut milik",
      body: "Semua yang ada di tangan kita adalah titipan. Yang benar-benar menjadi milik kita adalah **yang kita keluarkan di jalan Allah**.",
      bg_prompt: "",
    },
    {
      role: "dalil",
      headline: "Perintah Menjaga Hijab",
      arabic: ayah.ar,
      translation: ayah.id,
      citation: { type: "quran", ref: "QS. Al-Ahzab: 59", status: "Ayat Al-Qur'an", verified: true },
      bg_prompt: "dalil",
    },
    {
      role: "poin",
      placement: "bottom-right",
      headline: "Satu biji menjadi tujuh ratus",
      body: "Allah melipatgandakan pahala sedekah seperti benih yang tumbuh. Nominalnya kecil, **pertumbuhannya bukan urusan kita**.",
      bg_prompt: "",
    },
    {
      role: "dalil",
      headline: "Sedekah tidak mengurangi harta",
      sub: "Rasulullah shallallahu 'alaihi wa sallam bersabda:",
      arabic: "مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ، وَمَا زَادَ اللَّهُ عَبْدًا بِعَفْوٍ إِلَّا عِزًّا",
      translation:
        "Tidaklah sedekah itu mengurangi harta. Dan tidaklah Allah menambahkan kepada **hamba yang pemaaf** melainkan kemuliaan.",
      citation: {
        type: "hadith",
        ref: "HR. Muslim no. 2588, dari Abu Hurairah",
        status: "Shahih",
        dorar_url: "https://dorar.net/",
        verified: true,
      },
      bg_prompt: "",
    },
    {
      role: "quote",
      accent: "Catatan",
      headline: "Bekal yang Kembali",
      sub: "Syaikh Muhammad bin Shalih al-Utsaimin rahimahullah berkata:",
      body: "Yang kita berikan bukan hilang dari hidup kita, tetapi berpindah menjadi **bekal yang kita temui kembali** di akhirat.",
      citation: {
        type: "kitab",
        ref: "Majmu' Fatawa wa Rasail Ibnu Utsaimin, jilid 2, hlm. 207",
        verified: false,
      },
      bg_prompt: "",
    },
    {
      role: "cta",
      accent: "Mulai Hari Ini",
      headline: "Dari Nominal Terkecil",
      body: "Simpan postingan ini dan bagikan kepada **satu orang** yang perlu membacanya.",
      bg_prompt: "",
    },
  ],
  caption_ig:
    "Sedekah tidak pernah mengurangi harta.\n\nYang kita lihat berkurang hari ini, justru yang menumbuhkan harta kita di kemudian hari. Al-Qur'an memberi perumpamaan yang sangat indah dalam QS. Al-Baqarah: 261.\n\nSimpan postingan ini, lalu mulai dari nominal terkecil hari ini.\n\n#sedekah #dakwahsunnah #alquran #hadits #atTadzkirahTV",
  caption_tiktok:
    "Sedekah tidak mengurangi harta. Justru menumbuhkannya.\n\n#sedekah #dakwah #alquran #hadits",
  hashtags: ["#sedekah", "#dakwahsunnah", "#alquran", "#hadits"],
};

const fonts = {
  arabic: `data:font/woff2;base64,${await b64("worker/public/fonts/amiri-quran.woff2")}`,
  latin: `data:font/woff2;base64,${await b64("worker/public/fonts/jakarta.woff2")}`,
  display: `data:font/woff2;base64,${await b64("worker/public/fonts/fraunces.woff2")}`,
  condensed: `data:font/woff2;base64,${await b64("worker/public/fonts/bebas.woff2")}`,
  impact: `data:font/woff2;base64,${await b64("worker/public/fonts/anton.woff2")}`,
  script: `data:font/woff2;base64,${await b64("worker/public/fonts/pinyon.woff2")}`,
  brush: `data:font/woff2;base64,${await b64("worker/public/fonts/kaushan.woff2")}`,
  hand: `data:font/woff2;base64,${await b64("worker/public/fonts/caveat.woff2")}`,
  signature: `data:font/woff2;base64,${await b64("worker/public/fonts/sacramento.woff2")}`,
};
const logos = {
  icon: `data:image/png;base64,${await b64("worker/public/brand/logo-icon.png")}`,
};

await mkdir(out, { recursive: true });
for (const entry of await readdir(out)) {
  if (entry.endsWith(".html")) await unlink(join(out, entry)).catch(() => undefined);
}

for (const style of STYLE_IDS) {
  const photoPath = join(out, "bg", `${style}.jpg`);
  const photoUrl = existsSync(photoPath)
    ? `data:image/jpeg;base64,${await b64(`preview/bg/${style}.jpg`)}`
    : null;
  const perSlide = draft.slides.map((slide, i) =>
    photoUrl ?? previewBg(style, slide.role === "cta" ? 0 : i),
  );
  const page = buildPage({
    draft,
    style,
    backgrounds: { cover: perSlide[0], perSlide },
    fonts,
    logos,
  });
  await writeFile(join(out, `${style}.html`), page.html, "utf8");
  console.log(`preview/${style}.html`);
}

console.log("open the pages with scripts/shot.py");
