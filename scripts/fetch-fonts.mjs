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

/** Pick the latin @font-face block and return its woff2 URL. */
function latinUrl(css) {
  const blocks = css.split("@font-face").slice(1);
  const block = blocks.find((b) => b.includes("U+0000-00FF")) ?? blocks[0];
  const url = block?.match(/url\((https:[^)]+\.woff2)\)/)?.[1];
  if (!url) throw new Error("latin woff2 not found");
  return url;
}

await mkdir(outDir, { recursive: true });

// Arabic: Amiri Quran ships a single weight and covers the Qur'anic marks.
const amiri = await cssFor("family=Amiri+Quran");
console.log("Amiri Quran", await download(latinUrl(amiri), join(outDir, "amiri-quran.woff2")));

// UI and body: variable Plus Jakarta Sans.
const jakarta = await cssFor("family=Plus+Jakarta+Sans:wght@200..800");
console.log("Plus Jakarta Sans", await download(latinUrl(jakarta), join(outDir, "jakarta.woff2")));

// Editorial display serif with optical size and weight axes.
const fraunces = await cssFor("family=Fraunces:opsz,wght@9..144,300..900");
console.log("Fraunces", await download(latinUrl(fraunces), join(outDir, "fraunces.woff2")));

// Condensed poster caps.
const bebas = await cssFor("family=Bebas+Neue");
console.log("Bebas Neue", await download(latinUrl(bebas), join(outDir, "bebas.woff2")));

// Script accent for overlines and kickers.
const pinyon = await cssFor("family=Pinyon+Script");
console.log("Pinyon Script", await download(latinUrl(pinyon), join(outDir, "pinyon.woff2")));

console.log("Fonts ready in", outDir);
