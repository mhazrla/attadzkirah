// Download the typefaces the renderer needs and store them as woff2.
// All are licensed under the SIL Open Font License.
import { mkdir, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "worker", "public", "fonts");

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";

async function cssFor(query) {
  const res = await fetch(`https://fonts.googleapis.com/css2?${query}&display=swap`, {
    headers: { "user-agent": UA },
  });
  if (!res.ok) throw new Error(`Google Fonts CSS ${query}: HTTP ${res.status}`);
  return res.text();
}

async function download(url, file) {
  const res = await fetch(url, { headers: { "user-agent": UA } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(file, buf);
  return buf.length;
}

/** Pick the matching @font-face block (preferring a unicode subset if given) and return its woff2 URL. */
function fontUrl(css, needle = "U+0000-00FF") {
  const blocks = css.split("@font-face").slice(1);
  const block = blocks.find((b) => b.includes(needle)) ?? blocks[0];
  const url = block?.match(/url\((https:[^)]+\.woff2)\)/)?.[1];
  if (!url) throw new Error(`woff2 not found for ${needle}`);
  return url;
}

await mkdir(outDir, { recursive: true });

// Arabic: Amiri Quran splits into /* arabic */ and /* latin */ blocks; fetch the Arabic block!
const amiri = await cssFor("family=Amiri+Quran");
console.log("Amiri Quran", await download(fontUrl(amiri, "U+0600-06FF"), join(outDir, "amiri-quran.woff2")));

// UI and body: variable Plus Jakarta Sans.
const jakarta = await cssFor("family=Plus+Jakarta+Sans:wght@200..800");
console.log("Plus Jakarta Sans", await download(fontUrl(jakarta), join(outDir, "jakarta.woff2")));

// Editorial display serif with optical size and weight axes.
const fraunces = await cssFor("family=Fraunces:opsz,wght@9..144,300..900");
console.log("Fraunces", await download(fontUrl(fraunces), join(outDir, "fraunces.woff2")));

// Condensed poster caps.
const bebas = await cssFor("family=Bebas+Neue");
console.log("Bebas Neue", await download(fontUrl(bebas), join(outDir, "bebas.woff2")));

// Script accent for overlines and kickers.
const pinyon = await cssFor("family=Pinyon+Script");
console.log("Pinyon Script", await download(fontUrl(pinyon), join(outDir, "pinyon.woff2")));

// Energetic brush script for poster headlines ("Istiqomah", "Tentang Sholat Malam").
const kaushan = await cssFor("family=Kaushan+Script");
console.log("Kaushan Script", await download(fontUrl(kaushan), join(outDir, "kaushan.woff2")));

// Organic handwritten brush script ("Gasken sob...", "Pakai Hijab").
const caveat = await cssFor("family=Caveat:wght@500..700");
console.log("Caveat", await download(fontUrl(caveat), join(outDir, "caveat.woff2")));

// Heavy impact display sans ("UMURMU", "Saudara yang Buruk", "IKHLAS").
const anton = await cssFor("family=Anton");
console.log("Anton", await download(fontUrl(anton), join(outDir, "anton.woff2")));

// Fine monoline signature script ("Oleh Rasulullah", "Tahu Diri").
const sacramento = await cssFor("family=Sacramento");
console.log("Sacramento", await download(fontUrl(sacramento), join(outDir, "sacramento.woff2")));

console.log("Fonts ready in", outDir);
