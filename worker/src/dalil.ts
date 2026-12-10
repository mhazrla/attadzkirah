import { assetText, type Env } from "./env";
import { clean, cleanUthmaniMarks, sanitizeArabic } from "./text";
import type { Citation, Draft, Slide } from "./types";

interface SurahIndexEntry {
  number: number;
  name: string;
  file: string;
  ayahs: number;
}

interface SurahFile {
  number: number;
  name: string;
  ayahs: Array<{ n: number; ar: string; id: string }>;
}

let indexCache: SurahIndexEntry[] | null = null;

async function surahIndex(env: Env): Promise<SurahIndexEntry[]> {
  if (indexCache) return indexCache;
  const raw = await assetText(env, "/a/quran/index.json");
  indexCache = JSON.parse(raw) as SurahIndexEntry[];
  return indexCache;
}

const normalizeName = (value: string | undefined): string =>
  (value ?? "")
    .toLowerCase()
    .replace(/[’'`´]/g, "")
    .replace(/[^a-z0-9]/g, "");

const phoneticKey = (value: string | undefined): string =>
  normalizeName(value)
    .replace(/^(asy|ash|adz|ath|al|ar|as|at|an|az|ad)/, "")
    .replace(/sh|sy|ts/g, "s")
    .replace(/th/g, "t")
    .replace(/dz|dh/g, "z")
    .replace(/gh/g, "g")
    .replace(/kh/g, "k")
    .replace(/aw/g, "au")
    .replace(/(.)\1+/g, "$1");

const SURAH_ALIASES: Record<string, number> = {
  alinsyirah: 94,
  insyirah: 94,
  almumin: 40,
  mumin: 40,
  baniisrail: 17,
  almasad: 111,
  masad: 111,
  almujadalah: 58,
  mujadalah: 58,
};

/** "Al-Baqarah", "Ath-Thalaq", "al baqara", "Baqarah", "2" all resolve to their surah. */
function resolveSurah(index: SurahIndexEntry[], input: string): SurahIndexEntry | null {
  const raw = input.trim();
  if (/^\d{1,3}$/.test(raw)) {
    return index.find((s) => s.number === Number(raw)) ?? null;
  }
  const target = normalizeName(raw);
  const alias = SURAH_ALIASES[target];
  if (alias) return index.find((s) => s.number === alias) ?? null;

  const exact = index.find((s) => normalizeName(s.name) === target);
  if (exact) return exact;

  const withoutArticle = target.replace(/^(asy|ash|adz|ath|al|ar|as|at|an|az|ad)/, "");
  const loose = index.find((s) => {
    const n = normalizeName(s.name);
    return n.replace(/^(asy|ash|adz|ath|al|ar|as|at|an|az|ad)/, "") === withoutArticle;
  });
  if (loose) return loose;

  const pTarget = phoneticKey(raw);
  const phonetic = index.find((s) => phoneticKey(s.name) === pTarget);
  if (phonetic) return phonetic;

  const prefix = index.find((s) => normalizeName(s.name).startsWith(target) && target.length >= 4);
  return prefix ?? null;
}

/** Parse "QS. Al-Baqarah: 261", "Al-Baqarah 261" or "2:261". */
export function parseQuranRef(ref: string): { surah: string; ayah: number } | null {
  const text = ref.replace(/^QS\.?\s*/i, "").trim();
  const match = text.match(/^(.+?)\s*[:.\s]\s*(\d{1,3})$/);
  if (!match) return null;
  const surah = match[1]?.trim() ?? "";
  const ayah = Number(match[2]);
  if (!surah || !Number.isFinite(ayah) || ayah < 1) return null;
  return { surah, ayah };
}

function quranCitation(citation: Citation | undefined): { surah: string; ayah: number } | null {
  if (!citation) return null;
  if (citation.surah && typeof citation.ayah === "number" && citation.ayah > 0) {
    return { surah: citation.surah, ayah: citation.ayah };
  }
  return parseQuranRef(citation.ref ?? "");
}

const digits = (value: string | undefined): string => (value ?? "").replace(/[^\d]/g, "");

/** Turn a slide into a plain point slide when its citation cannot be verified. */
function degrade(slide: Slide, note: string, notes: string[]): Slide {
  notes.push(note);
  if (slide.role !== "dalil") {
    // Non-dalil slides (cover, poin, quote) stand on their own text; drop only the unusable citation.
    return { ...slide, citation: undefined };
  }
  return {
    role: "poin",
    accent: slide.accent,
    headline: slide.headline,
    sub: slide.sub,
    body: clean(slide.body || slide.translation || slide.sub || ""),
    bg_prompt: slide.bg_prompt,
  };
}

export interface VerifyResult {
  draft: Draft;
  notes: string[];
}

/**
 * Replace every Qur'anic quotation with the canonical corpus text and rebuild
 * each citation line from structured fields. Unverifiable citations are
 * downgraded to plain slides instead of being printed.
 */
export async function verifyDraft(env: Env, draft: Draft): Promise<VerifyResult> {
  const notes: string[] = [];
  const index = await surahIndex(env);
  const files = new Map<number, SurahFile>();

  const slides: Slide[] = [];

  for (const original of draft.slides) {
    const slide: Slide = {
      ...original,
      headline: clean(original.headline),
      sub: clean(original.sub),
      body: clean(original.body),
      arabic: original.arabic?.trim(),
      translation: clean(original.translation),
    };

    if (!slide.citation) {
      // A dalil slide without a source would render as an empty card.
      if (slide.role === "dalil") {
        slides.push(degrade(slide, "Dalil slide arrived without a citation; shown as a point", notes));
      } else {
        slides.push(slide);
      }
      continue;
    }

    if (slide.role === "cta") {
      slides.push(slide);
      continue;
    }

    const citation = slide.citation;

    if (citation.type === "quran") {
      let parsed = quranCitation(citation);
      let surah = parsed ? resolveSurah(index, parsed.surah) : null;
      if(!surah){
        const reference=parseQuranRef(citation.ref??'');
        const recovered=reference&&(!parsed||reference.ayah===parsed.ayah)?resolveSurah(index,reference.surah):null;
        if(reference&&recovered){
          parsed=reference;surah=recovered;
          notes.push(`Normalized invalid structured surah using the matching reference: ${citation.ref}`);
        }
      }
      if (!parsed || !surah) {
        slides.push(degrade(slide, `Qur'an reference not found: "${citation.ref}"`, notes));
        continue;
      }
      if (!files.has(surah.number)) {
        files.set(
          surah.number,
          JSON.parse(await assetText(env, `/a/quran/${surah.file}`)) as SurahFile,
        );
      }
      const ayah = files.get(surah.number)?.ayahs.find((a) => a.n === parsed.ayah);
      if (!ayah) {
        slides.push(degrade(slide, `Ayah not found: ${surah.name} ${parsed.ayah}`, notes));
        continue;
      }
      slides.push({
        ...slide,
        arabic: cleanUthmaniMarks(ayah.ar),
        translation: ayah.id,
        citation: {
          type: "quran",
          surah: surah.name,
          ayah: parsed.ayah,
          ref: `QS. ${surah.name}: ${parsed.ayah}`,
          status: clean(citation.status) || "Ayat Al-Qur'an",
          verified: true,
        },
      });
      continue;
    }

    if (citation.type === "hadith") {
      const number = digits(citation.hadith_no);
      const perawi = clean(citation.perawi);
      const collection = clean(citation.kitab);
      const status = clean(citation.status);
      const dorarUrl = /^https:\/\/(?:www\.)?dorar\.net\//i.test(citation.dorar_url ?? "")
        ? citation.dorar_url!.trim()
        : undefined;
      if (!number || !collection || !status) {
        slides.push(
          degrade(
            slide,
            `Hadith citation incomplete (needs collection, number, status): "${citation.ref}"`,
            notes,
          ),
        );
        continue;
      }
      const sanitized = sanitizeArabic(slide.arabic);
      const arabic = sanitized.text;
      if (sanitized.corrupted) {
        notes.push(`Dropped corrupted Arabic text on hadith ${collection} no. ${number}`);
      }
      const ref = `HR. ${collection} no. ${number}${perawi ? `, dari ${perawi}` : ""}`;
      slides.push({
        ...slide,
        arabic,
        citation: {
          type: "hadith",
          kitab: collection,
          hadith_no: number,
          perawi: perawi || undefined,
          status,
          dorar_url: dorarUrl,
          ref,
          verified: Boolean(dorarUrl),
        },
      });
      notes.push(
        dorarUrl
          ? `Hadith grounded via Dorar.net (${status}): ${dorarUrl}`
          : `Hadith status (${status}) sourced from Dorar.net search: ${collection} no. ${number}`,
      );
      continue;
    }

    const kitab = clean(citation.kitab);
    const jilid = digits(citation.jilid);
    const halaman = digits(citation.halaman);
    const nomor = clean(citation.nomor || citation.hadith_no);
    const status = clean(citation.status) || "Perkataan Ulama";
    if (!kitab) {
      slides.push(
        degrade(
          slide,
          `Kitab citation incomplete (needs source title): "${citation.ref}"`,
          notes,
        ),
      );
      continue;
    }
    const kitabArabic = sanitizeArabic(slide.arabic);
    if (kitabArabic.corrupted) {
      notes.push(`Dropped corrupted Arabic text on kitab quote "${kitab}"`);
    }
    const ref = [
      kitab,
      jilid ? `jilid ${jilid}` : "",
      nomor ? `no. ${nomor}` : "",
      halaman ? `hlm. ${halaman}` : "",
    ]
      .filter(Boolean)
      .join(", ");
    slides.push({
      ...slide,
      arabic: kitabArabic.text,
      citation: {
        type: "kitab",
        kitab,
        jilid: jilid || undefined,
        halaman: halaman || undefined,
        nomor: nomor || undefined,
        status,
        ref,
        verified: false,
      },
    });
  }

  return {
    draft: { ...draft, slides },
    notes,
  };
}

/** Normalise a citation into one display line (used by the export file). */
export function citationLine(citation: Citation | undefined): string {
  return citation?.ref?.trim() ?? "";
}
