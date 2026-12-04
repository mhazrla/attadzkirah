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
    "warm-mosque": ["#7c4a1a", "#1c1208", "#fbbf24", "right"],
    "midnight-lantern": ["#102d52", "#071426", "#f59e0b", "right"],
    "kitab-collage": ["#ebe6dc", "#d6cfc2", "#93c5fd", "right"],
    "tarbiyah-serif": ["#214e3a", "#0b1912", "#fde047", "right"],
    "tabligh-script": ["#5c3718", "#18100a", "#facc15", "right"],
    "sabar-sky": ["#bae6fd", "#60a5fa", "#fef3c7", "right"],
    "nuzul-minimal": ["#78593c", "#1e293b", "#fde68a", "right"],
    "sticker-bold": ["#1d4ed8", "#082f60", "#38bdf8", "right"],
    "grunge-book": ["#7c2d12", "#29140b", "#f59e0b", "right"],
  };
  const [c1, c2, glow, pos] = palettes[style];
  const cx = pos === "center" ? 540 : 820;
  const cy = 540;
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
    <defs>
      <radialGradient id="g" cx="76%" cy="38%" r="74%">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </radialGradient>
      <radialGradient id="gl" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${glow}" stop-opacity=".42"/>
        <stop offset="60%" stop-color="${glow}" stop-opacity=".12"/>
        <stop offset="100%" stop-color="${c2}" stop-opacity="0"/>
      </radialGradient>
      <filter id="blur"><feGaussianBlur stdDeviation="24"/></filter>
    </defs>
    <rect width="1080" height="1350" fill="url(#g)"/>
    <polygon points="${cx - 160},0 ${cx + 220},0 ${cx + 420},1350 ${cx - 320},1350" fill="${glow}" opacity=".08"/>
    <circle cx="${cx}" cy="${cy}" r="390" fill="url(#gl)"/>
    <circle cx="${cx - 100}" cy="${cy - 180}" r="74" fill="${glow}" opacity=".18" filter="url(#blur)"/>
    <circle cx="${cx + 110}" cy="${cy + 140}" r="96" fill="#fff" opacity=".12" filter="url(#blur)"/>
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
