/**
 * Local test suite. No network, no Cloudflare bindings: the asset fetcher is
 * backed by the files in worker/public, so the same corpus the Worker ships
 * is what the tests read.
 *
 * Run: npm test
 */
import { readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { citationLine, parseQuranRef, verifyDraft } from "../worker/src/dalil";
import { splitPlaceholder } from "../worker/src/gemini";
import { buildPage } from "../worker/src/slides";
import { clean, esc } from "../worker/src/text";
import type { Env } from "../worker/src/env";
import type { Draft, Slide } from "../worker/src/types";

const here = dirname(fileURLToPath(import.meta.url));
const publicDir = join(here, "..", "worker", "public");

let passed = 0;
const failures: string[] = [];

function check(name: string, condition: boolean, detail?: string): void {
  if (condition) {
    passed++;
    return;
  }
  failures.push(detail ? `${name} — ${detail}` : name);
}

function equal<T>(name: string, actual: T, expected: T): void {
  check(name, JSON.stringify(actual) === JSON.stringify(expected), `got ${JSON.stringify(actual)}`);
}

/** Env stub: only ASSETS is used by the modules under test. */
const env = {
  ASSETS: {
    fetch: async (request: Request): Promise<Response> => {
      const url = new URL(request.url);
      const rel = url.pathname.replace(/^\/a\//, "");
      const body = await readFile(join(publicDir, rel));
      const type = rel.endsWith(".json") ? "application/json" : "application/octet-stream";
      return new Response(new Uint8Array(body), {
        status: 200,
        headers: { "content-type": type },
      });
    },
  },
} as unknown as Env;

const quran = (surah: string, ayah: number): Slide => ({
  role: "dalil",
  headline: "Dalil",
  arabic: "placeholder that must be replaced",
  citation: { type: "quran", ref: "", surah, ayah },
});

const draftWith = (slides: Slide[], format: "single" | "carousel" = "carousel"): Draft => ({
  topic: "Test",
  angle: "Test",
  format,
  slides,
  caption_ig: "",
  caption_tiktok: "",
  hashtags: [],
});

async function main(): Promise<void> {
  // --- parseQuranRef -------------------------------------------------------
  equal("parseQuranRef: QS. prefix", parseQuranRef("QS. Al-Baqarah: 261"), {
    surah: "Al-Baqarah",
    ayah: 261,
  });
  equal("parseQuranRef: no prefix", parseQuranRef("Al-Baqarah 261"), {
    surah: "Al-Baqarah",
    ayah: 261,
  });
  equal("parseQuranRef: numeric", parseQuranRef("2:261"), { surah: "2", ayah: 261 });
  equal("parseQuranRef: multi-word surah", parseQuranRef("QS. Ali 'Imran: 159"), {
    surah: "Ali 'Imran",
    ayah: 159,
  });
  equal("parseQuranRef: no ayah", parseQuranRef("QS. Al-Baqarah"), null);
  equal("parseQuranRef: zero ayah", parseQuranRef("QS. Al-Baqarah: 0"), null);
  equal("parseQuranRef: empty", parseQuranRef(""), null);

  // --- text hygiene --------------------------------------------------------
  equal("clean: strips emoji", clean("Sedekah itu 🕌 berkah ✨"), "Sedekah itu berkah");
  equal("clean: collapses blank lines", clean("a\n\n\n\nb"), "a\n\nb");
  equal("clean: trims", clean("  a  "), "a");
  equal("clean: null safe", clean(null), "");
  equal("clean: replaces the em dash", clean("Cepat — aman"), "Cepat, aman");
  equal(
    "split: recovers bg_prompt from a placeholder",
    splitPlaceholder(
      "null_string_placeholder_for_missing_optional_property_replacement_safety_check_abc bg_prompt: Abstract teal arch",
    ),
    { text: "", bg: "Abstract teal arch" },
  );
  equal(
    "split: leaves real text alone",
    splitPlaceholder("Setiap orang berada di bawah naungan sedekahnya."),
    { text: "Setiap orang berada di bawah naungan sedekahnya." },
  );
  equal(
    "split: placeholder alone becomes empty",
    splitPlaceholder("null_string_placeholder_for_missing_optional_property_replacement_safety_check_xyz"),
    { text: "" },
  );
  equal("esc: escapes markup", esc(`<b>"x"&'y'</b>`), "&lt;b&gt;&quot;x&quot;&amp;&#39;y&#39;&lt;/b&gt;");

  // --- canonical Qur'an replacement ---------------------------------------
  const good = await verifyDraft(
    env,
    draftWith([quran("Al-Baqarah", 261), quran("al baqara", 261), quran("2", 261)]),
  );
  const ayah = JSON.parse(
    await readFile(join(publicDir, "quran", "002.json"), "utf8"),
  ) as { ayahs: Array<{ n: number; ar: string; id: string }> };
  const canonical = ayah.ayahs.find((a) => a.n === 261)!;

  for (const [i, slide] of good.draft.slides.entries()) {
    check(`verify: slide ${i + 1} is still dalil`, slide.role === "dalil", slide.role);
    equal(`verify: slide ${i + 1} arabic replaced`, slide.arabic, canonical.ar);
    equal(`verify: slide ${i + 1} translation replaced`, slide.translation, canonical.id);
    equal(`verify: slide ${i + 1} citation line`, citationLine(slide.citation), "QS. Al-Baqarah: 261");
    equal(`verify: slide ${i + 1} marked verified`, slide.citation?.verified, true);
  }
  equal("verify: no notes for valid references", good.notes.length, 0);

  // --- invalid Qur'an reference degrades to a point slide ------------------
  const bad = await verifyDraft(env, draftWith([quran("Al-Baqarah", 9999), quran("NotASurah", 1)]));
  equal("verify: out-of-range ayah degrades", bad.draft.slides[0]?.role, "poin");
  equal("verify: unknown surah degrades", bad.draft.slides[1]?.role, "poin");
  equal("verify: two notes recorded", bad.notes.length, 2);

  // --- dalil slide without a source ---------------------------------------
  const noCite = await verifyDraft(
    env,
    draftWith([{ role: "dalil", headline: "Dalil tanpa sumber", translation: "Teks yang tetap tampil." }]),
  );
  equal("verify: dalil without citation becomes a point", noCite.draft.slides[0]?.role, "poin");
  check(
    "verify: dalil without citation keeps its text",
    (noCite.draft.slides[0]?.body ?? "").length > 0,
  );
  equal("verify: dalil without citation records a note", noCite.notes.length, 1);

  // --- hadith and kitab ----------------------------------------------------
  const hadith = await verifyDraft(
    env,
    draftWith([
      {
        role: "dalil",
        headline: "Hadith",
        translation: "Tidaklah sedekah mengurangi harta.",
        citation: { type: "hadith", ref: "", kitab: "Muslim", hadith_no: "2588", perawi: "Abu Hurairah" },
      },
      {
        role: "dalil",
        headline: "Incomplete hadith",
        citation: { type: "hadith", ref: "", kitab: "Muslim", hadith_no: "2588" },
      },
      {
        role: "quote",
        headline: "Kitab",
        body: "Nukilan.",
        citation: { type: "kitab", ref: "", kitab: "Ihya' Ulumuddin", jilid: "1", halaman: "23" },
      },
    ]),
  );
  equal(
    "verify: hadith line",
    citationLine(hadith.draft.slides[0]?.citation),
    "HR. Muslim no. 2588, dari Abu Hurairah",
  );
  equal("verify: hadith stays unverified", hadith.draft.slides[0]?.citation?.verified, false);
  equal("verify: incomplete hadith degrades", hadith.draft.slides[1]?.role, "poin");
  equal(
    "verify: kitab line",
    citationLine(hadith.draft.slides[2]?.citation),
    "Ihya' Ulumuddin, jilid 1, hlm. 23",
  );

  // --- page building -------------------------------------------------------
  const slides: Slide[] = [
    { role: "cover", headline: "Judul", sub: "Sub" },
    { role: "poin", headline: "Poin satu", body: "Isi" },
    { role: "dalil", headline: "Dalil", arabic: canonical.ar, translation: canonical.id, citation: { type: "quran", ref: "QS. Al-Baqarah: 261" } },
    { role: "quote", headline: "Nukilan", body: "Isi" },
    { role: "cta", headline: "Ikuti", body: "Bagikan" },
  ];
  const page = buildPage({
    draft: draftWith(slides),
    style: "editorial",
    backgrounds: {},
    fonts: {
      arabic: "data:font/ttf;base64,AA==",
      latin: "data:font/woff2;base64,AA==",
      display: "data:font/woff2;base64,AA==",
      condensed: "data:font/woff2;base64,AA==",
      script: "data:font/woff2;base64,AA==",
    },
    logos: { icon: "data:image/png;base64,AA==", wordmark: "data:image/png;base64,AA==" },
  });
  equal("buildPage: ig selector count", page.slides.ig.length, slides.length);
  equal("buildPage: tiktok selector count", page.slides.tiktok.length, slides.length);
  equal("buildPage: ig selector shape", page.slides.ig[0], '[data-slide="ig-1"]');
  equal("buildPage: tiktok selector shape", page.slides.tiktok[4], '[data-slide="tk-5"]');
  check("buildPage: both ratios in html", page.html.includes("r45") && page.html.includes("r916"));
  check("buildPage: one section per slide per ratio", (page.html.match(/<section/g) ?? []).length === slides.length * 2);
  check("buildPage: arabic marked rtl", page.html.includes('dir="rtl"'));
  check("buildPage: style class applied", page.html.includes("s-editorial"));
  check("buildPage: plain background for point slide", page.html.includes('class="bg plain"'));
  check("buildPage: fit script embedded", page.html.includes("data-box"));

  // --- report --------------------------------------------------------------
  if (failures.length) {
    console.error(`\n${failures.length} failing check(s):`);
    for (const failure of failures) console.error(`  - ${failure}`);
    console.error(`\n${passed} passed, ${failures.length} failed.`);
    process.exitCode = 1;
    return;
  }
  console.log(`All ${passed} checks passed.`);
}

await main();
