// Build static kajian poster preview pages from the real renderer.
// Run: npx --prefix worker tsx scripts/preview-kajian.ts
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildKajianPage, KAJIAN_STYLE_IDS } from "../worker/src/kajian";
import type { KajianPoster, KajianStyleId } from "../worker/src/types";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const out = join(root, "preview");

const b64 = async (path: string) =>
  (await readFile(join(root, path))).toString("base64");

const svgUrl = (svg: string) =>
  `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;

function kajianPreviewBg(style: KajianStyleId): string {
  switch (style) {
    case "mist-serif":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#dfeaed"/><stop offset="68%" stop-color="#c6d7dc"/>
            <stop offset="80%" stop-color="#5a492d"/><stop offset="100%" stop-color="#17130c"/>
          </linearGradient>
          <radialGradient id="glow" cx="50%" cy="68%" r="34%">
            <stop offset="0%" stop-color="#38bdf8" stop-opacity=".55"/>
            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="1080" height="1350" fill="url(#sky)"/>
        <circle cx="540" cy="870" r="210" fill="url(#glow)"/>
        <path d="M0 980 Q180 880 340 960 T720 940 T1080 970 L1080 1350 L0 1350 Z" fill="#211b10" opacity=".78"/>
      </svg>`);
    case "grunge-door":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <linearGradient id="w" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#3d372c"/><stop offset="55%" stop-color="#1c1914"/><stop offset="100%" stop-color="#0d0b09"/>
          </linearGradient>
        </defs>
        <rect width="1080" height="1350" fill="url(#w)"/>
        <rect x="250" y="210" width="580" height="820" fill="#14110c" stroke="#4a402e" stroke-width="8" opacity=".6"/>
        <ellipse cx="540" cy="480" rx="340" ry="260" fill="#eab308" opacity=".1"/>
      </svg>`);
    case "mushaf-chrome":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <linearGradient id="mc" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0d1b24"/><stop offset="100%" stop-color="#1a2c38"/>
          </linearGradient>
        </defs>
        <rect width="1080" height="1350" fill="url(#mc)"/>
        <g transform="translate(520,120) rotate(-12)" opacity=".35">
          <rect x="0" y="0" width="230" height="320" rx="8" fill="#cbd5e1"/>
          <rect x="242" y="0" width="230" height="320" rx="8" fill="#e2e8f0"/>
        </g>
        <circle cx="880" cy="420" r="34" fill="#4ade80" opacity=".45"/>
        <circle cx="140" cy="640" r="24" fill="#22c55e" opacity=".35"/>
      </svg>`);
    case "desert-glass":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <linearGradient id="dg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#7c6d5c"/><stop offset="62%" stop-color="#9e876e"/><stop offset="100%" stop-color="#2c2117"/>
          </linearGradient>
        </defs>
        <rect width="1080" height="1350" fill="url(#dg)"/>
        <circle cx="840" cy="240" r="240" fill="#fef3c7" opacity=".28"/>
        <path d="M0 900 Q340 820 680 880 T1080 860 L1080 1350 L0 1350 Z" fill="#4b3a28"/>
      </svg>`);
    case "sirah-card":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <linearGradient id="sr" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0284c7"/><stop offset="56%" stop-color="#60a5fa"/><stop offset="68%" stop-color="#d6b48a"/><stop offset="100%" stop-color="#3b2614"/>
          </linearGradient>
        </defs>
        <rect width="1080" height="1350" fill="url(#sr)"/>
        <rect x="180" y="610" width="520" height="280" rx="6" fill="#d4b083" opacity=".88"/>
        <rect x="260" y="670" width="90" height="150" rx="45" fill="#452c16"/>
        <rect x="440" y="655" width="120" height="185" rx="60" fill="#3a2310"/>
        <circle cx="900" cy="540" r="145" fill="#15803d" opacity=".45"/>
      </svg>`);
    case "nabawi-frosted":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <linearGradient id="nb" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2f859c"/><stop offset="100%" stop-color="#195264"/>
          </linearGradient>
        </defs>
        <rect width="1080" height="1350" fill="url(#nb)"/>
        <rect x="780" y="210" width="96" height="820" fill="#e2e8f0" opacity=".42"/>
        <polygon points="828,60 778,210 878,210" fill="#f8fafc" opacity=".55"/>
        <path d="M520 960 L820 820 L1080 960 Z" fill="#cbd5e1" opacity=".32"/>
      </svg>`);
    case "studio-teal":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <radialGradient id="st" cx="72%" cy="34%" r="72%">
            <stop offset="0%" stop-color="#1f6b7e"/><stop offset="100%" stop-color="#0a252e"/>
          </radialGradient>
        </defs>
        <rect width="1080" height="1350" fill="url(#st)"/>
        <circle cx="240" cy="860" r="190" fill="#f59e0b" opacity=".2"/>
        <rect x="190" y="690" width="96" height="390" rx="48" fill="#581c87" opacity=".48"/>
      </svg>`);
    case "noir-crimson":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <linearGradient id="nc" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0b243b"/><stop offset="56%" stop-color="#11314d"/><stop offset="60%" stop-color="#07111c"/><stop offset="100%" stop-color="#04080f"/>
          </linearGradient>
        </defs>
        <rect width="1080" height="1350" fill="url(#nc)"/>
        <circle cx="235" cy="705" r="135" fill="#ea580c" opacity=".88"/>
        <rect x="860" y="340" width="38" height="440" fill="#091521" opacity=".9"/>
        <circle cx="879" cy="365" r="14" fill="#ef4444"/>
      </svg>`);
    case "chalk-tilted":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <radialGradient id="ct" cx="70%" cy="46%" r="65%">
            <stop offset="0%" stop-color="#2c353a"/><stop offset="100%" stop-color="#111417"/>
          </radialGradient>
        </defs>
        <rect width="1080" height="1350" fill="url(#ct)"/>
        <rect x="650" y="420" width="290" height="440" rx="90" fill="#0f766e" opacity=".48"/>
      </svg>`);
    case "meadow-editorial":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <linearGradient id="me" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f1f3f5"/><stop offset="72%" stop-color="#dde3e7"/><stop offset="84%" stop-color="#4d6034"/><stop offset="100%" stop-color="#141c0d"/>
          </linearGradient>
        </defs>
        <rect width="1080" height="1350" fill="url(#me)"/>
        <circle cx="140" cy="1120" r="45" fill="#f472b6" opacity=".55"/>
        <circle cx="260" cy="1170" r="36" fill="#fb7185" opacity=".45"/>
        <circle cx="940" cy="1140" r="42" fill="#f472b6" opacity=".5"/>
      </svg>`);
    case "clipboard-paper":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <linearGradient id="cp" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#7dd3fc"/><stop offset="70%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#65a30d"/>
          </linearGradient>
        </defs>
        <rect width="1080" height="1350" fill="url(#cp)"/>
        <circle cx="160" cy="240" r="110" fill="#fff" opacity=".65"/>
        <circle cx="910" cy="290" r="130" fill="#fff" opacity=".62"/>
        <circle cx="80" cy="1080" r="240" fill="#4d7c0f" opacity=".82"/>
        <circle cx="1010" cy="1120" r="260" fill="#3f6212" opacity=".82"/>
      </svg>`);
    case "golden-script":
      return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
        <defs>
          <linearGradient id="gs" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#5d6864"/><stop offset="55%" stop-color="#7c6343"/><stop offset="100%" stop-color="#2e2418"/>
          </linearGradient>
        </defs>
        <rect width="1080" height="1350" fill="url(#gs)"/>
        <circle cx="140" cy="740" r="280" fill="#fbbf24" opacity=".28"/>
        <circle cx="840" cy="480" r="190" fill="#166534" opacity=".24"/>
      </svg>`);
  }
}

const samplePoster: KajianPoster = {
  tag: "KAJIAN RUTIN ILMIAH",
  scheduleTag: "SELASA PEKAN PERTAMA",
  kicker: "FASAL 12",
  title: "Beberapa Perenungan Dalam Surah Qaf",
  subtitle: "Bab: Tafsir & Tadabbur Al-Qur'an",
  speaker: "Ustadz Sultan Hasanuddin, Lc.",
  speakerHonorific: "حفظه الله تعالى",
  kitab: { title: "Fawaidul Fawaid", author: "Ibnu Qayyim Al-Jauziyyah" },
  dalil: {
    text: "Sungguh, Kami telah menciptakan manusia dan mengetahui apa yang dibisikkan oleh hatinya.",
    ref: "QS. Qaf: 16",
  },
  date: "Selasa, 1 Desember 2026",
  hijriDate: "22 Jumadil Akhir 1448 H",
  time: "Ba'da Maghrib - Selesai",
  venue: "Masjid Jami At-Tadzkirah",
  address: "Perum Bumi Sindang Asri, Sindangmulya, Cibarusah",
  contact: "0812-1010-0616",
  infaq: { bank: "BSI", account: "721-936-8687", holder: "a.n. Masjid Jami At-Tadzkirah" },
  social: "@at-tadzkirahtv",
  footerNote: "Mari Dapatkan Pahala Jariyah Dengan Ikut Menyebarkan Poster Ini",
  caption: "Hadirilah Kajian Rutin Ilmiah bersama Ustadz Sultan Hasanuddin, Lc.",
  hashtags: ["#kajian", "#attadzkirahtv"],
};

async function main(): Promise<void> {
  await mkdir(out, { recursive: true });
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
  const partnerLogos = [
    `data:image/png;base64,${await b64("worker/public/brand/logo-icon.png")}`,
    `data:image/png;base64,${await b64("worker/public/brand/kajian-logo-3.png")}`,
    `data:image/png;base64,${await b64("worker/public/brand/kajian-logo-1.png")}`,
    `data:image/png;base64,${await b64("worker/public/brand/kajian-logo-2.png")}`,
  ];
  const bismillahIcon = `data:image/png;base64,${await b64("worker/public/brand/bismillah-kufi.png")}`;

  for (const style of KAJIAN_STYLE_IDS) {
    const page = buildKajianPage({
      poster: samplePoster,
      style,
      bgDataUrl: kajianPreviewBg(style),
      fonts,
      logoIcon: partnerLogos[0]!,
      partnerLogos,
      bismillahIcon,
    });
    await writeFile(join(out, `kajian-${style}.html`), page.html, "utf8");
  }
  console.log(`Built ${KAJIAN_STYLE_IDS.length} kajian preview pages in preview/kajian-*.html`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
