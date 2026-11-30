// Build static preview pages from the real renderer, without Cloudflare bindings.
// Run: npx tsx scripts/preview.ts
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildPage } from "../worker/src/slides";
import { STYLE_IDS } from "../worker/src/styles";
import type { Draft } from "../worker/src/types";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const out = join(root, "preview");

const b64 = async (path: string) =>
  (await readFile(join(root, path))).toString("base64");

const surah = JSON.parse(
  await readFile(join(root, "worker/public/quran/002.json"), "utf8"),
) as { ayahs: Array<{ n: number; ar: string; id: string }> };
const ayah = surah.ayahs.find((a) => a.n === 261)!;

const draft: Draft = {
  topic: "Keutamaan Sedekah",
  angle: "Sedekah tidak mengurangi harta, ia menumbuhkannya",
  format: "carousel",
  slides: [
    {
      role: "cover",
      headline: "Sedekah Tidak Mengurangi Harta",
      sub: "Yang tampak berkurang, itulah yang menumbuhkan",
      bg_prompt: "cover",
    },
    {
      role: "poin",
      headline: "Harta yang kita sebut milik",
      body: "Semua yang ada di tangan kita adalah titipan. Yang benar-benar menjadi milik kita adalah yang kita keluarkan di jalan Allah.",
      bg_prompt: "",
    },
    {
      role: "dalil",
      headline: "Perumpamaan dalam Al-Qur'an",
      arabic: ayah.ar,
      translation: ayah.id,
      citation: { type: "quran", ref: "QS. Al-Baqarah: 261", verified: true },
      bg_prompt: "dalil",
    },
    {
      role: "poin",
      headline: "Satu biji menjadi tujuh ratus",
      body: "Allah melipatgandakan pahala sedekah seperti benih yang tumbuh. Nominalnya kecil, pertumbuhannya bukan urusan kita.",
      bg_prompt: "",
    },
    {
      role: "dalil",
      headline: "Sedekah tidak mengurangi harta",
      translation:
        "Tidaklah sedekah itu mengurangi harta. Allah menambahkan kepada hamba yang bersedekah kemuliaan dan keberkahan.",
      citation: {
        type: "hadith",
        ref: "HR. Muslim no. 2588, dari Abu Hurairah",
        verified: false,
      },
      bg_prompt: "",
    },
    {
      role: "quote",
      headline: "Catatan",
      body: "Yang kita berikan bukan hilang dari hidup kita, tetapi berpindah menjadi bekal yang kita temui kembali.",
      citation: {
        type: "kitab",
        ref: "Ihya' Ulumuddin, jilid 1, hlm. 23",
        verified: false,
      },
      bg_prompt: "",
    },
    {
      role: "cta",
      headline: "Mulai dari nominal terkecil hari ini",
      body: "Simpan postingan ini dan bagikan kepada satu orang yang perlu membacanya.",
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
  script: `data:font/woff2;base64,${await b64("worker/public/fonts/pinyon.woff2")}`,
};
const logos = {
  icon: `data:image/png;base64,${await b64("worker/public/brand/logo-icon.png")}`,
  wordmark: `data:image/png;base64,${await b64("worker/public/brand/logo-wordmark.png")}`,
};

await mkdir(out, { recursive: true });

for (const style of STYLE_IDS) {
  const page = buildPage({ draft, style, backgrounds: {}, fonts, logos });
  await writeFile(join(out, `${style}.html`), page.html, "utf8");
  console.log(`preview/${style}.html`);
}

console.log("open the pages with scripts/shot.py");
