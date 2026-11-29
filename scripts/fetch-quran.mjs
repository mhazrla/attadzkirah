// Download the Qur'an (Uthmani text + Indonesian translation) and split it into
// one JSON file per surah under worker/public/quran/.
// Source: https://alquran.cloud/api (free, no key).
import { mkdir, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "worker", "public", "quran");

const INDONESIAN_NAMES = [
  "Al-Fatihah", "Al-Baqarah", "Ali 'Imran", "An-Nisa'", "Al-Ma'idah", "Al-An'am",
  "Al-A'raf", "Al-Anfal", "At-Taubah", "Yunus", "Hud", "Yusuf", "Ar-Ra'd",
  "Ibrahim", "Al-Hijr", "An-Nahl", "Al-Isra'", "Al-Kahf", "Maryam", "Ta-Ha",
  "Al-Anbiya'", "Al-Hajj", "Al-Mu'minun", "An-Nur", "Al-Furqan", "Asy-Syu'ara'",
  "An-Naml", "Al-Qasas", "Al-'Ankabut", "Ar-Rum", "Luqman", "As-Sajdah",
  "Al-Ahzab", "Saba'", "Fatir", "Yasin", "As-Saffat", "Sad", "Az-Zumar", "Ghafir",
  "Fussilat", "Asy-Syura", "Az-Zukhruf", "Ad-Dukhan", "Al-Jasiyah", "Al-Ahqaf",
  "Muhammad", "Al-Fath", "Al-Hujurat", "Qaf", "Az-Zariyat", "At-Tur", "An-Najm",
  "Al-Qamar", "Ar-Rahman", "Al-Waqi'ah", "Al-Hadid", "Al-Mujadilah", "Al-Hasyr",
  "Al-Mumtahanah", "As-Saff", "Al-Jumu'ah", "Al-Munafiqun", "At-Tagabun",
  "At-Talaq", "At-Tahrim", "Al-Mulk", "Al-Qalam", "Al-Haqqah", "Al-Ma'arij",
  "Nuh", "Al-Jinn", "Al-Muzzammil", "Al-Muddassir", "Al-Qiyamah", "Al-Insan",
  "Al-Mursalat", "An-Naba'", "An-Nazi'at", "'Abasa", "At-Takwir", "Al-Infitar",
  "Al-Mutaffifin", "Al-Insyiqaq", "Al-Buruj", "At-Tariq", "Al-A'la",
  "Al-Gasyiyah", "Al-Fajr", "Al-Balad", "Asy-Syams", "Al-Lail", "Ad-Duha",
  "Asy-Syarh", "At-Tin", "Al-'Alaq", "Al-Qadr", "Al-Bayyinah", "Az-Zalzalah",
  "Al-'Adiyat", "Al-Qari'ah", "At-Takasur", "Al-'Asr", "Al-Humazah", "Al-Fil",
  "Quraisy", "Al-Ma'un", "Al-Kausar", "Al-Kafirun", "An-Nasr", "Al-Lahab",
  "Al-Ikhlas", "Al-Falaq", "An-Nas",
];

async function getJson(url) {
  const res = await fetch(url, { headers: { "user-agent": "attadzkirah-corpus/1.0" } });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.json();
}

const arabic = await getJson("https://api.alquran.cloud/v1/quran/quran-uthmani");
const indo = await getJson("https://api.alquran.cloud/v1/quran/id.indonesian");

if (!arabic?.data?.surahs || !indo?.data?.surahs) throw new Error("Unexpected API shape");
if (arabic.data.surahs.length !== 114) throw new Error("Expected 114 surahs");
if (INDONESIAN_NAMES.length !== 114) throw new Error(`Name table has ${INDONESIAN_NAMES.length} entries, expected 114`);

await mkdir(outDir, { recursive: true });

const index = [];
let total = 0;

for (let i = 0; i < 114; i++) {
  const ar = arabic.data.surahs[i];
  const id = indo.data.surahs[i];
  const name = INDONESIAN_NAMES[i];
  if (ar.ayahs.length !== id.ayahs.length) {
    throw new Error(`Ayah count mismatch in surah ${i + 1}`);
  }
  const ayahs = ar.ayahs.map((a, k) => ({
    n: a.numberInSurah,
    ar: a.text,
    id: id.ayahs[k].text,
  }));
  total += ayahs.length;
  const file = `${String(i + 1).padStart(3, "0")}.json`;
  await writeFile(
    join(outDir, file),
    JSON.stringify({ number: i + 1, name, ayahs }),
    "utf8",
  );
  index.push({ number: i + 1, name, file, ayahs: ayahs.length });
}

await writeFile(join(outDir, "index.json"), JSON.stringify(index), "utf8");
console.log(`Wrote ${index.length} surah files, ${total} ayahs total.`);
if (total !== 6236) console.warn(`Warning: expected 6236 ayahs, got ${total}`);
