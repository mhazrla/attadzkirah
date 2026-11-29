// Download the two typefaces the renderer needs and store them as woff2.
// Both are licensed under the SIL Open Font License.
import { mkdir, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "worker", "public", "fonts");

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";

async function cssFor(family, weights) {
  const q = `family=${encodeURIComponent(family).replace(/%20/g, "+")}:wght@${weights.join(";")}&display=swap`;
  const res = await fetch(`https://fonts.googleapis.com/css2?${q}`, {
    headers: { "user-agent": UA },
  });
  if (!res.ok) throw new Error(`Google Fonts CSS ${family}: HTTP ${res.status}`);
  return res.text();
}

async function download(url, file) {
  const res = await fetch(url, { headers: { "user-agent": UA } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(file, buf);
  return buf.length;
}

await mkdir(outDir, { recursive: true });

// Arabic: Amiri Quran ships a single weight and covers the Qur'anic marks.
const amiri = await cssFor("Amiri Quran", [400]);
const amiriUrl = [...amiri.matchAll(/url\((https:[^)]+\.woff2)\)/g)].map((m) => m[1]).pop();
if (!amiriUrl) throw new Error("Amiri Quran woff2 not found");
console.log("Amiri Quran", await download(amiriUrl, join(outDir, "amiri-quran.woff2")));

// Latin: one variable file per weight range is fine; grab the latin subset.
const jakarta = await cssFor("Plus Jakarta Sans", [400, 600, 800]);
const blocks = jakarta.split("@font-face").slice(1);
for (const weight of [400, 600, 800]) {
  const block = blocks.find((b) => b.includes(`font-weight: ${weight}`) && b.includes("U+0000-00FF"));
  if (!block) throw new Error(`Plus Jakarta Sans ${weight} latin block not found`);
  const url = block.match(/url\((https:[^)]+\.woff2)\)/)?.[1];
  if (!url) throw new Error(`Plus Jakarta Sans ${weight} url not found`);
  console.log(`Plus Jakarta ${weight}`, await download(url, join(outDir, `jakarta-${weight}.woff2`)));
}

console.log("Fonts ready in", outDir);
