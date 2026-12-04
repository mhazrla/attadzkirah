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
  const palettes: Record<KajianStyleId, [string, string, string, string]> = {
    "midnight-lantern": ["#0f294a", "#071426", "#f59e0b", "right"],
    "warm-mosque": ["#6b3e14", "#1c1208", "#fbbf24", "right"],
    "kitab-collage": ["#ebe6dc", "#d6cfc2", "#93c5fd", "right"],
    "emerald-arch": ["#065f46", "#022c22", "#fbbf24", "center"],
    "swiss-dakwah": ["#f5f1e8", "#e7e0d2", "#c2410c", "right"],
    "obsidian-gold": ["#1c1917", "#09090b", "#f59e0b", "right"],
    "tarbiyah-serif": ["#1b3a2b", "#09140e", "#fde047", "right"],
    "tabligh-script": ["#452c16", "#16100a", "#facc15", "right"],
    "nuzul-minimal": ["#334155", "#0f172a", "#d6b893", "right"],
    "chalk-board": ["#134e4a", "#0b2426", "#f87171", "center"],
    "sticker-bold": ["#1e40af", "#082f60", "#facc15", "right"],
    "grunge-book": ["#7c2d12", "#29140b", "#dc2626", "right"],
  };
  const [c1, c2, glow, pos] = palettes[style];
  const cx = pos === "center" ? 540 : 810;
  const cy = pos === "center" ? 640 : 560;
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
    <defs>
      <radialGradient id="g" cx="${pos === "center" ? "50%" : "74%"}" cy="40%" r="72%">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </radialGradient>
      <radialGradient id="gl" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${glow}" stop-opacity=".46"/>
        <stop offset="55%" stop-color="${glow}" stop-opacity=".14"/>
        <stop offset="100%" stop-color="${c2}" stop-opacity="0"/>
      </radialGradient>
      <filter id="blur"><feGaussianBlur stdDeviation="18"/></filter>
    </defs>
    <rect width="1080" height="1350" fill="url(#g)"/>
    <!-- Atmospheric light rays -->
    <polygon points="${cx - 120},0 ${cx + 220},0 ${cx + 420},1350 ${cx - 320},1350" fill="${glow}" opacity=".07"/>
    <!-- Warm bokeh orbs -->
    <circle cx="${cx}" cy="${cy}" r="360" fill="url(#gl)"/>
    <circle cx="${cx - 110}" cy="${cy - 210}" r="65" fill="${glow}" opacity=".16" filter="url(#blur)"/>
    <circle cx="${cx + 120}" cy="${cy - 140}" r="42" fill="#fff" opacity=".14" filter="url(#blur)"/>
    <circle cx="${cx - 40}" cy="${cy + 190}" r="88" fill="${glow}" opacity=".12" filter="url(#blur)"/>
    <!-- Mosque dome & minaret silhouette on atmospheric side -->
    <g transform="translate(${cx - 210}, ${cy - 60})" fill="${c2}" opacity=".42">
      <path d="M60 420 L60 280 Q210 110 360 280 L360 420 Z"/>
      <rect x="20" y="190" width="28" height="230" rx="4"/>
      <path d="M16 190 L34 135 L52 190 Z"/>
      <circle cx="210" cy="145" r="14" fill="${glow}" opacity=".7"/>
    </g>
    <!-- Hanging lantern -->
    <g transform="translate(${cx + 95}, 120)" stroke="${glow}" stroke-opacity=".55" fill="none">
      <line x1="0" y1="-120" x2="0" y2="120" stroke-width="3"/>
      <polygon points="-24,120 24,120 34,195 0,225 -34,195" fill="${glow}" fill-opacity=".22" stroke-width="2.5"/>
      <circle cx="0" cy="165" r="18" fill="${glow}" fill-opacity=".65"/>
    </g>
    <!-- Subtle open book silhouette -->
    <g transform="translate(${cx - 140}, 860)" fill="${glow}" opacity=".16">
      <path d="M0 40 Q95 5 180 40 L180 155 Q95 120 0 155 Z"/>
      <path d="M184 40 Q270 5 364 40 L364 155 Q270 120 184 155 Z"/>
    </g>
  </svg>`);
}

const samplePoster: KajianPoster = {
  tag: "KAJIAN RUTIN ILMIAH",
  scheduleTag: "SELASA PEKAN PERTAMA",
  kicker: "FASAL",
  title: "Beberapa Perenungan Dalam Surah Qaf",
  subtitle: "Bab: Al-Quran & Tafsir",
  speaker: "Ustadz Sultan Hasanuddin, Lc.",
  speakerHonorific: "حفظه الله تعالى",
  kitab: { title: "Fawaidul Fawaid", author: "Karya Ibnu Qayyim Al-Jauziyyah" },
  dalil: {
    text: "Dan sungguh, Kami telah menciptakan manusia dan mengetahui apa yang dibisikkan oleh hatinya.",
    ref: "(QS. Qaf: 16)",
  },
  date: "Selasa, 1 Desember 2026",
  hijriDate: "22 Jumadil Akhir 1448 H",
  time: "Ba'da Maghrib",
  venue: "Masjid Jami At-Tadzkirah",
  address: "Bumi Sindang Asri, Sindangmulya, Cibarusah",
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
    `data:image/png;base64,${await b64("worker/public/brand/kajian-logo-1.png")}`,
    `data:image/png;base64,${await b64("worker/public/brand/kajian-logo-2.png")}`,
    `data:image/png;base64,${await b64("worker/public/brand/kajian-logo-3.png")}`,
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
