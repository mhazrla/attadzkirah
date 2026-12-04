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
  const palettes: Record<KajianStyleId, [string, string, string]> = {
    "midnight-lantern": ["#0f294a", "#071426", "#f59e0b"],
    "warm-mosque": ["#5c3a14", "#1c1208", "#fbbf24"],
    "kitab-collage": ["#ebe6dc", "#d6cfc2", "#93c5fd"],
    "emerald-arch": ["#065f46", "#022c22", "#fbbf24"],
    "swiss-dakwah": ["#f5f1e8", "#e7e0d2", "#c2410c"],
    "obsidian-gold": ["#1c1917", "#09090b", "#f59e0b"],
    "tarbiyah-serif": ["#1b3a2b", "#09140e", "#fde047"],
    "tabligh-script": ["#452c16", "#16100a", "#facc15"],
    "nuzul-minimal": ["#334155", "#0f172a", "#d6b893"],
    "chalk-board": ["#134e4a", "#0b2426", "#f87171"],
    "sticker-bold": ["#1e40af", "#082f60", "#facc15"],
    "grunge-book": ["#7c2d12", "#29140b", "#dc2626"],
  };
  const [c1, c2, glow] = palettes[style];
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
    <defs>
      <radialGradient id="g" cx="72%" cy="38%" r="65%">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </radialGradient>
      <radialGradient id="gl" cx="78%" cy="42%" r="36%">
        <stop offset="0%" stop-color="${glow}" stop-opacity=".35"/>
        <stop offset="100%" stop-color="${c2}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1080" height="1350" fill="url(#g)"/>
    <circle cx="820" cy="540" r="380" fill="url(#gl)"/>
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

  for (const style of KAJIAN_STYLE_IDS) {
    const page = buildKajianPage({
      poster: samplePoster,
      style,
      bgDataUrl: kajianPreviewBg(style),
      fonts,
      logoIcon: partnerLogos[0]!,
      partnerLogos,
    });
    await writeFile(join(out, `kajian-${style}.html`), page.html, "utf8");
  }
  console.log(`Built ${KAJIAN_STYLE_IDS.length} kajian preview pages in preview/kajian-*.html`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
