/**
 * Local test suite. No network, no Cloudflare bindings: the asset fetcher is
 * backed by the files in worker/public, so the same corpus the Worker ships
 * is what the tests read.
 *
 * Run: npm test
 */
import { readdir, readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { AUTO_FIT_SCRIPT } from "../worker/src/autofit";
import { citationLine, parseQuranRef, verifyDraft } from "../worker/src/dalil";
import { FALLBACK_RANDOM_TOPICS, hasCorruptArabic, KAJIAN_DEFAULTS, normalizeDesign, normalizeKajianPoster, parseApiKeys, sanitizeArabic, splitPlaceholder, validateCaptionCommentary, validateDalilPresence } from "../worker/src/gemini";
import { assembleDakwahVisionHtml, validateDakwahDesign, type DakwahVisionDesign } from "../worker/src/dakwah-vision";
import { inferHijriDate } from "../worker/src/hijri";
import { assembleKajianHtml, buildFallbackKajianDesign, buildGoogleFontsLink, KAJIAN_STYLE_IDS, sanitizeVisionCss, validateKajianDesign } from "../worker/src/kajian";
import { parseHfTokens, estimateImageNeurons } from "../worker/src/render";
import { formatAiImageUsageLine } from "../worker/src/pipeline";
import { buildPage } from "../worker/src/slides";
import { formatAutopostSchedule, parseAutopostSchedule, shouldRunAutopost } from "../worker/src/schedule";
import { CLASSIC_STYLE_IDS, STYLE_IDS, VISION_STYLE_IDS,isStyleId } from "../worker/src/styles";
import { clean, cleanUthmaniMarks, esc } from "../worker/src/text";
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
  const malformedSurah=quran('Al-Baqarah dakwah ayat 261',261);
  malformedSurah.citation!.ref='QS. Al-Baqarah: 261';
  const recoveredSurah=await verifyDraft(env,draftWith([malformedSurah]));
  equal('verify: recover an invalid structured surah from a valid matching reference',recoveredSurah.draft.slides[0]?.citation?.verified,true);
  const conflictingAyah={...malformedSurah,citation:{...malformedSurah.citation!,ref:'QS. Al-Baqarah: 262'}};
  const conflicting=await verifyDraft(env,draftWith([conflictingAyah]));
  check('verify: do not guess when the structured ayah conflicts with the reference',!conflicting.draft.slides[0]?.citation?.verified);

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
        arabic: "مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ",
        translation: "Tidaklah sedekah mengurangi harta.",
        citation: {
          type: "hadith",
          ref: "",
          kitab: "Muslim",
          hadith_no: "2588",
          perawi: "Abu Hurairah",
          status: "Shahih",
          dorar_url: "https://dorar.net/h/abc123",
        },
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
  equal("verify: hadith status preserved", hadith.draft.slides[0]?.citation?.status, "Shahih");
  equal("verify: hadith dorar url marks verified", hadith.draft.slides[0]?.citation?.verified, true);
  equal("verify: incomplete hadith degrades", hadith.draft.slides[1]?.role, "poin");
  equal(
    "verify: kitab line",
    citationLine(hadith.draft.slides[2]?.citation),
    "Ihya' Ulumuddin, jilid 1, hlm. 23",
  );

  // --- hadith without number degrades; corrupt Arabic is caught ------------
  const noNumber = await verifyDraft(
    env,
    draftWith([
      {
        role: "dalil",
        headline: "No number",
        arabic: "وَعَلَى عَمَلِكَ شَahidun",
        citation: { type: "hadith", ref: "", kitab: "Hilyatul Awliya", perawi: "Ibnu Mas'ud", status: "Shahih" },
      },
      {
        role: "quote",
        headline: "Mutiara Salaf",
        body: "Siapa mengenal dirinya, ia tak tertipu pujian.",
        citation: { type: "kitab", ref: "", kitab: "Shifatu Shafwah", status: "Mutiara Salaf" },
      },
    ]),
  );
  equal("verify: hadith without number degrades", noNumber.draft.slides[0]?.role, "poin");
  equal("verify: mutiara salaf keeps source without page", citationLine(noNumber.draft.slides[1]?.citation), "Shifatu Shafwah");
  equal("verify: mutiara salaf keeps status", noNumber.draft.slides[1]?.citation?.status, "Mutiara Salaf");
  const kitabFull = await verifyDraft(
    env,
    draftWith([
      {
        role: "quote",
        headline: "Hasad",
        sub: "Ibnul Qayyim rahimahullah berkata:",
        arabic: "الحسد يأكل الحسنات",
        body: "Hasad memakan kebaikan.",
        citation: { type: "kitab", ref: "", kitab: "Badai al-Fawaid", jilid: "2", nomor: "45", halaman: "112", status: "Mutiara Salaf" },
      },
    ]),
  );
  equal("verify: kitab shows book, jilid, nomor, hlm", citationLine(kitabFull.draft.slides[0]?.citation), "Badai al-Fawaid, jilid 2, no. 45, hlm. 112");
  const thalaq = await verifyDraft(
    env,
    draftWith([
      {
        role: "cover",
        headline: "Usaha dan Tawakkal",
        sub: "Allah Ta'ala berfirman:",
        translation: "Barangsiapa bertawakkal kepada Allah...",
        citation: { type: "quran", ref: "QS. Ath-Thalaq: 3", surah: "Ath-Thalaq", ayah: 3, status: "Ayat Al-Qur'an" },
      },
    ]),
  );
  equal("verify: Ath-Thalaq resolves to At-Talaq", thalaq.draft.slides[0]?.citation?.ref, "QS. At-Talaq: 3");
  check("verify: Ath-Thalaq fills canonical Arabic", Boolean(thalaq.draft.slides[0]?.arabic));
  equal("arabic: detects Latin leak", hasCorruptArabic("وَعَلَى عَمَلِكَ شَahidun"), true);
  equal("arabic: accepts pure Arabic", hasCorruptArabic("مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ"), false);
  equal("keys: parses JSON array", parseApiKeys('["k1","k2","k3"]'), ["k1", "k2", "k3"]);
  equal("keys: parses comma/newline list", parseApiKeys("k1, k2\nk3"), ["k1", "k2", "k3"]);

  const throwsOn = (fn: () => void): boolean => {
    try {
      fn();
      return false;
    } catch {
      return true;
    }
  };
  equal(
    "dalil guard: hadith focus without arabic/number rejects",
    throwsOn(() =>
      validateDalilPresence(
        [{ role: "cover", headline: "Jalan Menuju Surga", sub: "Rasulullah bersabda:", body: "Barangsiapa..." }],
        { contentFocus: "hadith" },
      ),
    ),
    true,
  );
  equal(
    "dalil guard: cover citing Rasulullah bersabda without citation rejects",
    throwsOn(() =>
      validateDalilPresence(
        [{ role: "cover", headline: "Jalan Menuju Surga", sub: "Rasulullah shallallahu 'alaihi wa sallam bersabda:", body: "Barangsiapa menempuh jalan..." }],
        { contentFocus: "auto" },
      ),
    ),
    true,
  );
  equal(
    "dalil guard: cover with complete hadith arabic + citation passes",
    throwsOn(() =>
      validateDalilPresence(
        [{
          role: "cover",
          headline: "Jalan Menuju Surga",
          sub: "Rasulullah shallallahu 'alaihi wa sallam bersabda:",
          arabic: "مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ",
          translation: "Barangsiapa menempuh jalan untuk mencari ilmu...",
          citation: { type: "hadith", kitab: "Shahih Muslim", hadith_no: "2699", perawi: "Abu Hurairah", status: "Shahih" },
        }],
        { contentFocus: "hadith" },
      ),
    ),
    false,
  );
  equal(
    "dalil guard: ulama quote with arabic passes",
    throwsOn(() =>
      validateDalilPresence(
        [{
          role: "quote",
          headline: "Keutamaan Ilmu",
          sub: "Ibnul Qayyim rahimahullah berkata:",
          arabic: "العِلْمُ حَيَاةُ القُلُوبِ",
          translation: "Ilmu adalah kehidupan hati.",
          citation: { type: "kitab", kitab: "Miftah Daris Sa'adah", status: "Perkataan Ulama" },
        }],
        { contentFocus: "ulama" },
      ),
    ),
    false,
  );
  equal(
    "dalil guard: ulama quote without arabic rejects",
    throwsOn(() =>
      validateDalilPresence(
        [{ role: "quote", headline: "Keutamaan Ilmu", sub: "Ibnul Qayyim rahimahullah berkata:", body: "Ilmu adalah kehidupan hati.", citation: { type: "kitab", kitab: "Miftah Daris Sa'adah", status: "Perkataan Ulama" } }],
        { contentFocus: "ulama" },
      ),
    ),
    true,
  );
  equal(
    "dalil guard: carousel without any arabic proof rejects",
    throwsOn(() =>
      validateDalilPresence(
        [
          { role: "cover", headline: "Tenang Hadapi Hari", body: "Pikiran sering lelah." },
          { role: "poin", headline: "Langkah Pertama", body: "Atur ritme hidup." },
          { role: "cta", headline: "Semoga Jadi Pengingat", body: "Semoga bermanfaat." },
        ],
        { contentFocus: "auto" },
      ),
    ),
    true,
  );
  equal(
    "dalil guard: carousel with ulama quote arabic passes",
    throwsOn(() =>
      validateDalilPresence(
        [
          { role: "cover", headline: "Tenang Hadapi Hari", body: "Pikiran sering lelah." },
          {
            role: "quote",
            headline: "Pesan Ibnul Qayyim",
            sub: "Ibnul Qayyim rahimahullah berkata:",
            arabic: "لَا يَجْتَمِعُ الْإِخْلَاصُ فِي قَلْبٍ وَمَحَبَّةُ الْمَدْحِ",
            translation: "Keikhlasan tidak menyatu dengan cinta pujian.",
            citation: { type: "kitab", kitab: "Al-Fawaid", status: "Mutiara Salaf" },
          },
          { role: "cta", headline: "Semoga Jadi Pengingat", body: "Semoga bermanfaat." },
        ],
        { contentFocus: "auto" },
      ),
    ),
    false,
  );
  equal(
    "dalil guard: carousel cover hook passes when dalil slide is present",
    throwsOn(() =>
      validateDalilPresence(
        [
          { role: "cover", headline: "Menuntut Ilmu", sub: "Rasulullah bersabda tentang ilmu", body: "Jalan menuju surga." },
          {
            role: "dalil",
            headline: "Dalil",
            arabic: "مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا",
            translation: "Barangsiapa menempuh jalan...",
            citation: { type: "hadith", ref: "HR. Muslim no. 2699", kitab: "Shahih Muslim", hadith_no: "2699", status: "Shahih" },
          },
          { role: "cta", headline: "Ikuti", body: "Bagikan" },
        ],
        { contentFocus: "hadith" },
      ),
    ),
    false,
  );
  equal(
    "verify: hadith fallback keeps citation when kitab is present",
    (await verifyDraft(
      env,
      draftWith([
        {
          role: "dalil",
          headline: "Sunnah Fajar",
          arabic: "رَكْعَتَا الْفَجْرِ خَيْرٌ مِنَ الدُّنْيَا وَمَا فِيهَا",
          translation: "Dua rakaat sunnah fajar lebih baik daripada dunia dan seisinya.",
          citation: { type: "hadith", ref: "Sahih Muslim", kitab: "Sahih Muslim", hadith_no: "725", status: "Shahih" },
        },
      ]),
    )).draft.slides[0]?.citation?.type,
    "hadith",
  );

  // --- page building -------------------------------------------------------
  const slides: Slide[] = [
    { role: "cover", accent: "Istiqomah", headline: "Judul", sub: "Sub", body: "Isi **penting** di sini." },
    { role: "poin", headline: "Poin satu", body: "Isi **terpilih** <tag>" },
    { role: "dalil", headline: "Dalil", arabic: canonical.ar, translation: canonical.id, citation: { type: "quran", ref: "QS. Al-Baqarah: 261", status: "Ayat Al-Qur'an" } },
    { role: "quote", headline: "Nukilan", sub: "Ulama berkata:", body: "Isi", citation: { type: "kitab", ref: "Ihya' Ulumuddin, jilid 1, hlm. 23" } },
    { role: "cta", headline: "Ikuti", body: "Bagikan" },
  ];
  const fonts = {
    arabic: "data:font/ttf;base64,AA==",
    latin: "data:font/woff2;base64,AA==",
    display: "data:font/woff2;base64,AA==",
    condensed: "data:font/woff2;base64,AA==",
    impact: "data:font/woff2;base64,AA==",
    script: "data:font/woff2;base64,AA==",
    brush: "data:font/woff2;base64,AA==",
    hand: "data:font/woff2;base64,AA==",
    signature: "data:font/woff2;base64,AA==",
  };
  const logos = { icon: "data:image/png;base64,AA==" };

  const page = buildPage({
    draft: draftWith(slides),
    style: "scriptmix",
    backgrounds: {},
    fonts,
    logos,
  });
  equal("buildPage: ig selector count", page.slides.ig.length, slides.length);
  equal("buildPage: tiktok selector count", page.slides.tiktok.length, slides.length);
  equal("buildPage: ig selector shape", page.slides.ig[0], '[data-slide="ig-1"]');
  equal("buildPage: tiktok selector shape", page.slides.tiktok[4], '[data-slide="tk-5"]');
  check("buildPage: both ratios in html", page.html.includes("r45") && page.html.includes("r916"));
  check("buildPage: one section per slide per ratio", (page.html.match(/<section/g) ?? []).length === slides.length * 2);
  check("buildPage: arabic marked rtl", page.html.includes('dir="rtl"'));
  check("buildPage: dalil renders styled headline instead of Dalil label", !page.html.includes('<p class="label">Dalil</p>'));
  check("buildPage: style class applied", page.html.includes("s-scriptmix"));
  check("buildPage: adaptive placement class applied", page.html.includes("pos-bottom-left"));
  const cardstockPage = buildPage({
    draft: draftWith(slides),
    style: "cardstock",
    backgrounds: {},
    fonts,
    logos,
  });
  check("buildPage: cardstock style uses paper-card archetype", cardstockPage.html.includes("arch-paper-card"));
  const panoPage = buildPage({
    draft: draftWith(slides),
    style: "scriptmix",
    backgrounds: { cover: "data:image/png;base64,AA==", panoramic: "data:image/png;base64,PANO==" },
    fonts,
    logos,
  });
  check(
    "buildPage: carousel pans background seamlessly across slides",
    panoPage.html.includes("is-pano") &&
      panoPage.html.includes("bg-strip") &&
      panoPage.html.includes(`width:${slides.length * 1080}px`) &&
      panoPage.html.includes("translateX(-0px)") &&
      panoPage.html.includes(`translateX(-${(slides.length - 1) * 1080}px)`) &&
      panoPage.html.includes("bg-tile-flip") &&
      panoPage.html.includes("pano-ribbon"),
  );
  const scriptPanoPage = buildPage({
    draft: draftWith([
      ...slides.slice(0, 2),
      { role: "poin", headline: "Poin dua", body: "Isi kedua." },
      ...slides.slice(2),
    ]),
    style: "scriptmix",
    backgrounds: { panoramic: "data:image/png;base64,PANO2==" },
    fonts,
    logos,
  });
  check(
    "buildPage: non-editorial carousel also uses seamless panoramic strip",
    scriptPanoPage.html.includes("is-pano") &&
      scriptPanoPage.html.includes("bg-strip") &&
      scriptPanoPage.html.includes(`translateX(-${5 * 1080}px)`),
  );
  check(
    "buildPage: multi-slide carousel varies typography layout across pages",
    scriptPanoPage.html.includes("l-cover tv-hero") &&
      scriptPanoPage.html.includes("l-poin tv-split-top") &&
      scriptPanoPage.html.includes("l-poin tv-editorial-left") &&
      scriptPanoPage.html.includes("l-dalil tv-dalil-frame") &&
      scriptPanoPage.html.includes("l-quote tv-ulama-quote") &&
      scriptPanoPage.html.includes("l-cta tv-cta-clean"),
  );
  const singlePostPage = buildPage({
    draft: draftWith(slides.slice(0, 1), "single"),
    style: "scriptmix",
    backgrounds: { cover: "data:image/png;base64,SINGLE==" },
    fonts,
    logos,
  });
  check(
    "buildPage: single post keeps standard layout without panorama or carousel classes",
    !singlePostPage.html.includes('bg-pano"') && !singlePostPage.html.includes("l-cover tv-hero"),
  );
  check(
    "buildPage: carousel cover disables forced uppercase text-transform",
    scriptPanoPage.html.includes(".slide.tv-hero .headline{text-transform:none}"),
  );
  const ctaSliceStart = scriptPanoPage.html.indexOf('data-slide="ig-6"');
  const ctaSliceEnd = scriptPanoPage.html.indexOf("</section>", ctaSliceStart);
  const ctaSection = scriptPanoPage.html.slice(ctaSliceStart, ctaSliceEnd);
  check(
    "buildPage: carousel closing slide shows logo + icon social handles without body paragraph or text prefixes",
    ctaSection.includes('class="tv-cta-logo"') &&
      ctaSection.includes('class="tv-soc-ic"') &&
      !ctaSection.includes("Bagikan") &&
      !ctaSection.includes("<span>IG ") &&
      !ctaSection.includes("<span>TT ") &&
      !ctaSection.includes("<span>YT "),
  );
  const sepiaPage = buildPage({
    draft: draftWith(slides),
    style: "sepia",
    backgrounds: {},
    fonts,
    logos,
  });
  check("buildPage: sepia style class applied", sepiaPage.html.includes("s-sepia"));
  check("buildPage: wordmark image removed", !page.html.includes("class=\"wordmark\""));
  const quoteWithArabic = buildPage({
    draft: draftWith([
      {
        role: "quote",
        headline: "Peringatan Ulama",
        sub: "Ibnul Qayyim rahimahullah berkata:",
        arabic: "لما كان عرض الميت",
        translation: "Karena kehormatan orang yang sudah mati...",
        body: "Allah menyamakan orang yang berghibah...",
        citation: { type: "kitab", ref: "Al-Wabil ash-Shoyyib", status: "Mutiara Salaf" },
      },
    ]),
    style: "sepia",
    backgrounds: {},
    fonts,
    logos,
  });
  check(
    "buildPage: quote with arabic + translation omits redundant body paragraph",
    quoteWithArabic.html.includes("Karena kehormatan orang yang sudah mati") &&
      !quoteWithArabic.html.includes("Allah menyamakan orang yang berghibah"),
  );
  check(
    "buildPage: supplied status badges render for quran, kitab and hadith",
    page.html.includes('<span class="cite-status">Ayat Al-Qur') &&
      quoteWithArabic.html.includes('<span class="cite-status">Mutiara Salaf</span>') &&
      buildPage({
        draft: draftWith([
          {
            role: "dalil",
            headline: "Hadis",
            arabic: "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ",
            translation: "Sesungguhnya setiap amal tergantung niatnya.",
            citation: { type: "hadith", ref: "HR. Al-Bukhari no. 1", status: "Shahih" },
          },
        ]),
        style: "scriptmix",
        backgrounds: {},
        fonts,
        logos,
      }).html.includes('<span class="cite-status">Shahih</span>'),
  );
  check("buildPage: plain background for point slide when no perSlide", page.html.includes('class="bg plain"'));
  check("buildPage: accent rendered", page.html.includes('<span class="hl-accent">Istiqomah</span>'));
  check("buildPage: key phrase highlighted safely", page.html.includes('<strong class="hl-key">terpilih</strong> &lt;tag&gt;'));
  check("buildPage: fit script embedded", page.html.includes("data-box"));
  check("buildPage: footer shows 4 social icons + @at-tadzkirahtv", page.html.includes("foot-soc") && page.html.includes("@at-tadzkirahtv"));

  const perSlidePage = buildPage({
    draft: draftWith(slides.slice(0, 2)),
    style: "cardstock",
    backgrounds: { perSlide: ["data:image/png;base64,COVER", "data:image/png;base64,POIN"] },
    fonts,
    logos,
  });
  check("buildPage: perSlide applies background to poin slide", perSlidePage.html.includes("data:image/png;base64,POIN"));
  equal("styles: 13 classic + 19 vision = 32 styles registered", STYLE_IDS.length, 32);
  equal("styles: 13 classic styles", CLASSIC_STYLE_IDS.length, 13);
  check("styles: retired Mist is not selectable", !isStyleId('mist'));
  equal("styles: 19 vision reference styles", VISION_STYLE_IDS.length, 19);

  const dakwahJpgs = (await readdir(join(publicDir, "styles"))).filter((f) => f.endsWith(".jpg"));
  equal(
    "styles: exact 32 active JPEGs on disk",
    dakwahJpgs.slice().sort(),
    STYLE_IDS.map((id) => `${id}.jpg`).sort(),
  );
  for (const style of CLASSIC_STYLE_IDS) {
    const built = buildPage({ draft: draftWith(slides.slice(0, 2)), style, backgrounds: {}, fonts, logos });
    check(`styles: ${style} renders class`, built.html.includes(`s-${style}`));
    const thumb = await readFile(join(publicDir, "styles", `${style}.jpg`));
    check(`styles: ${style} thumbnail exists`, thumb.byteLength > 5_000);
  }
  for (const style of VISION_STYLE_IDS) {
    const refBuf = await readFile(join(publicDir, "styles", `${style}.jpg`));
    check(`styles(vision): ${style} original reference JPEG exists`, refBuf.byteLength > 20_000);
  }

  // --- Dakwah Hybrid AI Vision validator & assembler ---------------------
  const dvContentSlides: Slide[] = [
    {
      role: "cover",
      headline: "Hati tenang saat masalah datang",
      sub: "Refleksi untuk jiwa yang lelah",
    },
    {
      role: "dalil",
      headline: "Ingat Allah Hati Tenang",
      arabic: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
      translation: "Ingatlah, hanya dengan mengingat Allah hati menjadi **tenteram**.",
      citation: { type: "quran", ref: "QS. Ar-Ra'd: 28" },
    },
  ];
  const validDvDesign: DakwahVisionDesign = {
    bgPrompt: "misty pine forest under pale overcast sky, photorealistic photography, no text",
    googleFonts: ["Plus Jakarta Sans:wght@600;800", "Playfair Display:wght@700"],
    lightMode: true,
    css: ".dv-wrap{position:relative;z-index:2;flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:52px}",
    slidesHtml: [
      `{{BG_LAYER}}<div class="dv-wrap">{{HEADER_BRAND}}<h1>Hati tenang saat masalah datang</h1>{{FOOTER_SOCIAL}}</div>`,
      `{{BG_LAYER}}<div class="dv-wrap">{{HEADER_BRAND}}<h2>Ingat Allah Hati Tenang</h2><p class="dv-arab" dir="rtl">أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ</p><p>QS. Ar-Ra'd: 28</p>{{FOOTER_SOCIAL}}</div>`,
    ],
  };
  const throwsDv = (d: DakwahVisionDesign, cs: Slide[]): boolean => {
    try {
      validateDakwahDesign(d, cs);
      return false;
    } catch {
      return true;
    }
  };
  check("dakwahVision: valid 2-slide design passes validator", !throwsDv(validDvDesign, dvContentSlides));
  check(
    "dakwahVision: rejects missing {{BG_LAYER}}",
    throwsDv(
      { ...validDvDesign, slidesHtml: [validDvDesign.slidesHtml[0]!.replace("{{BG_LAYER}}", ""), validDvDesign.slidesHtml[1]!] },
      dvContentSlides,
    ),
  );
  check(
    "dakwahVision: rejects duplicate {{HEADER_BRAND}}",
    throwsDv(
      { ...validDvDesign, slidesHtml: [`${validDvDesign.slidesHtml[0]!}{{HEADER_BRAND}}`, validDvDesign.slidesHtml[1]!] },
      dvContentSlides,
    ),
  );
  check(
    "dakwahVision: rejects missing Arabic text on dalil slide",
    throwsDv(
      { ...validDvDesign, slidesHtml: [validDvDesign.slidesHtml[0]!, validDvDesign.slidesHtml[1]!.replace("أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ", "")] },
      dvContentSlides,
    ),
  );
  check(
    "dakwahVision: rejects missing citation ref",
    throwsDv(
      { ...validDvDesign, slidesHtml: [validDvDesign.slidesHtml[0]!, validDvDesign.slidesHtml[1]!.replace("QS. Ar-Ra'd: 28", "")] },
      dvContentSlides,
    ),
  );
  check(
    "dakwahVision: rejects unsafe <script> or external URL",
    throwsDv({ ...validDvDesign, css: `${validDvDesign.css} .x{background:url(https://evil.test/x.png)}` }, dvContentSlides) &&
      throwsDv({ ...validDvDesign, slidesHtml: [`${validDvDesign.slidesHtml[0]!}<script>1</script>`, validDvDesign.slidesHtml[1]!] }, dvContentSlides),
  );

  const builtDvCarousel = assembleDakwahVisionHtml({
    draft: draftWith(dvContentSlides, "carousel"),
    design: validDvDesign,
    ratio: "ig",
    bgDataUrl: "data:image/jpeg;base64,DVPANO",
    fonts,
    logos,
  });
  equal("dakwahAssemble(carousel): outputs 2 content + 1 CTA target", builtDvCarousel.targets.length, 3);
  check(
    "dakwahAssemble(carousel): preserves the reference plate instead of forcing panorama",
    builtDvCarousel.html.includes("fonts.googleapis.com/css2?family=Plus+Jakarta+Sans") &&
      builtDvCarousel.html.includes("dv-light") &&
      !builtDvCarousel.html.includes('class="dv-pano"') &&
      builtDvCarousel.html.includes("data:image/jpeg;base64,DVPANO"),
  );
  check(
    "dakwahAssemble(carousel): auto CTA slide has clean logo + handles without spam copy",
    builtDvCarousel.html.includes("dv-cta-clean") &&
      builtDvCarousel.html.includes("dv-cta-logo") &&
      !builtDvCarousel.html.includes("Jika pengingat ini"),
  );

  const builtDvSingle = assembleDakwahVisionHtml({
    draft: draftWith([dvContentSlides[1]!], "single"),
    design: { ...validDvDesign, slidesHtml: [validDvDesign.slidesHtml[1]!] },
    ratio: "tiktok",
    bgDataUrl: "data:image/jpeg;base64,DVSINGLE",
    fonts,
    logos,
  });
  equal("dakwahAssemble(single): outputs exact 1 target", builtDvSingle.targets.length, 1);
  check("dakwahAssemble(single): uses 9:16 dv-tiktok without panorama strip", builtDvSingle.html.includes("dv-tiktok") && !builtDvSingle.html.includes('class="dv-pano"'));

  // --- AI design spec & safety ---------------------------------------------
  const customDesign = normalizeDesign({
    archetype: "warm-white",
    lockup: "three-tier",
    placement: "top-center",
    mainFont: "fraunces",
    accentFont: "caveat",
    accentTiltDeg: 99,
    uppercase: false,
    letterSpacing: "tight",
    headerStyle: "left-badge",
    footerStyle: "minimal",
    palette: {
      bg: "#FFFFFF",
      fg: "#E8A825",
      accent: "#151515",
      keyBg: "rgba(232,168,37,.16)",
      keyFg: "javascript:alert(1)",
      sub: "#151515",
      cite: "#3B3B3B",
    },
    bgDirection: "warm sunlit wooden chairs",
  });
  check("normalizeDesign: returns spec", Boolean(customDesign));
  equal("normalizeDesign: clamps accentTiltDeg", customDesign?.accentTiltDeg, 8);
  const customPage = buildPage({
    draft: { ...draftWith(slides.slice(0, 2)), design: customDesign },
    style: "scriptmix",
    backgrounds: {},
    fonts,
    logos,
  });
  check("buildPage: applies AI design archetype", customPage.html.includes("arch-warm-white"));
  check("buildPage: applies AI header badge", customPage.html.includes("hdr-left-badge"));
  check("buildPage: rejects unsafe css color", !customPage.html.includes("javascript:alert"));

  const coverCite = await verifyDraft(
    env,
    draftWith([{ role: "cover", headline: "Sedekah", citation: { type: "quran", ref: "", surah: "Al-Baqarah", ayah: 261 } }], "single"),
  );
  equal("verify: cover quran citation verified", coverCite.draft.slides[0]?.citation?.verified, true);
  equal("verify: cover arabic populated", coverCite.draft.slides[0]?.arabic, canonical.ar);

  // --- kajian poster styles & builder --------------------------------------
  equal("kajian: 12 styles registered", KAJIAN_STYLE_IDS.length, 12);
  const sampleKajian = {
    tag: "KAJIAN RUTIN ILMIAH",
    scheduleTag: "SELASA PEKAN PERTAMA",
    kicker: "FASAL",
    title: "Beberapa Perenungan Dalam Surah Qaf",
    subtitle: "Bab: Al-Quran & Tafsir",
    speaker: "Ustadz Sultan Hasanuddin, Lc.",
    speakerHonorific: "حفظه الله تعالى",
    kitab: { title: "Fawaidul Fawaid", author: "Ibnu Qayyim Al-Jauziyyah" },
    dalil: { text: "Dan ingatlah ketika Tuhanmu berfirman...", ref: "(QS. Qaf: 16)" },
    date: "Selasa, 1 Desember 2026",
    hijriDate: "22 Jumadil Akhir 1448 H",
    time: "Ba'da Maghrib",
    venue: "Masjid Jami At-Tadzkirah",
    address: "Perum Bumi Sindang Asri, Sindangmulya, Cibarusah",
    contact: "0812-1010-0616",
    infaq: { bank: "BSI", account: "721-936-8687", holder: "a.n. Masjid Jami At-Tadzkirah" },
    social: "@at-tadzkirahtv",
    caption: "Hadirilah Kajian Rutin Ilmiah bersama Ustadz Sultan Hasanuddin, Lc.",
    hashtags: ["#kajian", "#attadzkirahtv"],
  };
  for (const logoName of ["kajian-logo-1.png", "kajian-logo-2.png", "kajian-logo-3.png", "bismillah-kufi.png"]) {
    const buf = await readFile(join(publicDir, "brand", logoName));
    check(`kajian: brand/${logoName} exists`, buf.byteLength > 1_000);
  }
  for (let i = 1; i <= 5; i++) {
    const buf = await readFile(join(publicDir, "kajian-bg", `bg-${i}.jpg`));
    check(`kajian: kajian-bg/bg-${i}.jpg exists`, buf.byteLength > 10_000);
  }
  equal("render: parseHfTokens single", parseHfTokens("hf_abc").join(","), "hf_abc");
  equal("render: parseHfTokens json array", parseHfTokens('["hf_1", "hf_2"]').join(","), "hf_1,hf_2");

  const hijriDec1 = inferHijriDate("Selasa, 1 Desember 2026");
  check("hijri: infers Hijri date from Indonesian date", Boolean(hijriDec1 && hijriDec1.includes("1448") && hijriDec1.endsWith("H")), hijriDec1);
  const hijriIso = inferHijriDate("2026-12-04");
  check("hijri: infers Hijri date from ISO date", Boolean(hijriIso && hijriIso.includes("1448") && hijriIso.endsWith("H")), hijriIso);
  const hijriHyphen = inferHijriDate("25-Oktober-2025");
  check("hijri: infers Hijri date from hyphenated date", Boolean(hijriHyphen && hijriHyphen.includes("1447") && hijriHyphen.endsWith("H")), hijriHyphen);
  const hijriAbbr = inferHijriDate("19 Nov. 2022");
  check("hijri: infers Hijri date from abbreviated month", Boolean(hijriAbbr && hijriAbbr.includes("1444") && hijriAbbr.endsWith("H")), hijriAbbr);
  equal("hijri: returns undefined for unparseable text", inferHijriDate("Segera Hadir"), undefined);

  // --- kajian fixed defaults & custom overrides --------------------------
  const minimalKajian = normalizeKajianPoster({
    title: "Kiat Menjadi Suami Idaman",
    speaker: "Ustadz Abu Naba Fattah",
    date: "Sabtu, 11 Juli 2026",
    time: "Ba'da Maghrib - Selesai",
  });
  equal("kajianDefaults: venue falls back to fixed mosque", minimalKajian.venue, KAJIAN_DEFAULTS.venue);
  equal("kajianDefaults: address falls back to fixed address", minimalKajian.address, KAJIAN_DEFAULTS.address);
  equal("kajianDefaults: contact falls back to fixed call center", minimalKajian.contact, KAJIAN_DEFAULTS.contact);
  equal("kajianDefaults: infaq falls back to fixed BSI", minimalKajian.infaq?.account, KAJIAN_DEFAULTS.infaq.account);
  equal("kajianDefaults: social falls back to @at-tadzkirahtv", minimalKajian.social, KAJIAN_DEFAULTS.social);
  check("kajianDefaults: infers Hijri date when omitted", Boolean(minimalKajian.hijriDate && minimalKajian.hijriDate.endsWith("H")), minimalKajian.hijriDate);

  const overrideKajian = normalizeKajianPoster({
    title: "Bahaya Dusta",
    speaker: "Ustadz Abdurrahman",
    date: "Sabtu, 11 Juli 2026",
    hijriDate: "26 Muharram 1448 H",
    time: "Jam 09.00 WIB",
    venue: "Masjid Muhajirin",
    address: "Jl. Pahlawan Revolusi, Ternate",
    contact: "0822-9606-4800",
    infaq: { bank: "Bank Muamalat", account: "111-222-333", holder: "a.n. DKM Muhajirin" },
    social: "@malut.mengaji",
  });
  equal("kajianOverride: overrides venue", overrideKajian.venue, "Masjid Muhajirin");
  equal("kajianOverride: overrides address", overrideKajian.address, "Jl. Pahlawan Revolusi, Ternate");
  equal("kajianOverride: overrides contact", overrideKajian.contact, "0822-9606-4800");
  equal("kajianOverride: overrides infaq account", overrideKajian.infaq?.account, "111-222-333");
  equal("kajianOverride: overrides social", overrideKajian.social, "@malut.mengaji");
  equal("kajianOverride: preserves explicit hijriDate", overrideKajian.hijriDate, "26 Muharram 1448 H");

  const venueNoAddr = normalizeKajianPoster({
    title: "Kajian Spesial",
    speaker: "Ustadz Fulan",
    date: "Ahad, 12 Juli 2026",
    time: "Ba'da Subuh",
    venue: "Masjid Agung Al-Azhar",
  });
  equal("kajianOverride: custom venue without address leaves address empty", venueNoAddr.address, undefined);

  const thumbFiles = (await readdir(join(publicDir, "kajian-styles"))).filter((f) => f.endsWith(".jpg"));
  const expectedFiles = KAJIAN_STYLE_IDS.map((id) => `${id}.jpg`).sort();
  equal(
    "kajian: exact 12 original reference JPEGs on disk (no leftover ref-* or old styles)",
    thumbFiles.slice().sort(),
    expectedFiles,
  );

  for (const kStyle of KAJIAN_STYLE_IDS) {
    const fullRef = await readFile(join(publicDir, "kajian-styles", `${kStyle}.jpg`));
    check(`kajian: ${kStyle} original reference JPEG exists`, fullRef.byteLength > 20_000);
  }

  // --- Hybrid Vision Google Fonts + Validator + Assembler ----------------
  equal(
    "kajianFonts: sanitizes and limits Google Fonts to 4 families",
    buildGoogleFontsLink([
      "Fraunces:wght@700;900",
      "bad\"font<script>",
      "Montserrat:wght@600;800",
      "Sacramento",
      "Anton",
      "Caveat",
    ]),
    `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:wght@700;900&family=Montserrat:wght@600;800&family=Sacramento&family=Anton&display=swap" />`,
  );
  equal("kajianFonts: returns empty string when none valid", buildGoogleFontsLink(["<script>alert(1)</script>"]), "");

  const throwsDesign = (d: ReturnType<typeof buildFallbackKajianDesign>): boolean => {
    try {
      validateKajianDesign(d, sampleKajian);
      return false;
    } catch {
      return true;
    }
  };
  const fbIg = buildFallbackKajianDesign(sampleKajian, "ig");
  const fbTk = buildFallbackKajianDesign(sampleKajian, "tiktok");
  check("kajianDesign: fallback IG design passes validator", !throwsDesign(fbIg));
  check("kajianDesign: fallback TikTok design passes validator", !throwsDesign(fbTk));
  check("kajianDesign: rejects old contact label", throwsDesign({...fbIg,html:fbIg.html.replace('Call Center','Info & Pertanyaan')}));
  check("kajianDesign: rejects old donation label", throwsDesign({...fbIg,html:fbIg.html.replace('Rekening Infaq','Info Donasi')}));
  check("kajianDesign: accepts uppercase CALL CENTER and REKENING INFAQ", !throwsDesign({...fbIg,html:fbIg.html.replace('Call Center','CALL CENTER').replace('Rekening Infaq','REKENING INFAQ')}));
  check("kajianDesign: rejects duplicate canvas root", throwsDesign({...fbIg,html:`<div id="kajian-poster">${fbIg.html}</div>`}));
  check(
    "kajianDesign: rejects missing {{BRAND_LOGOS}}",
    throwsDesign({ ...fbIg, html: fbIg.html.replace("{{BRAND_LOGOS}}", "") }),
  );
  check(
    "kajianDesign: rejects duplicate {{BRAND_LOGOS}}",
    throwsDesign({ ...fbIg, html: `${fbIg.html}{{BRAND_LOGOS}}` }),
  );
  check(
    "kajianDesign: rejects missing {{SOCIAL_ROW}}",
    throwsDesign({ ...fbIg, html: fbIg.html.replace("{{SOCIAL_ROW}}", "") }),
  );
  check(
    "kajianDesign: rejects missing {{BG_URL}}",
    throwsDesign({ ...fbIg, css: fbIg.css.replace("{{BG_URL}}", "") }),
  );
  check(
    "kajianDesign: rejects missing donation account number",
    throwsDesign({ ...fbIg, html: fbIg.html.replace("721-936-8687", "000") }),
  );
  check(
    "kajianDesign: rejects missing call center number",
    throwsDesign({ ...fbIg, html: fbIg.html.replace("0812-1010-0616", "000") }),
  );
  check(
    "kajianDesign: rejects unsafe <script> or external URL",
    throwsDesign({ ...fbIg, html: `${fbIg.html}<script>x()</script>` }) &&
      throwsDesign({ ...fbIg, css: `${fbIg.css} .x{background:url(https://evil.test/x.png)}` }),
  );

  const visionSample = {
    ...fbIg,
    googleFonts: ["Playfair Display:wght@700;900"],
  };
  const builtIg = assembleKajianHtml({
    poster: sampleKajian,
    design: visionSample,
    ratio: "ig",
    bgDataUrl: "data:image/jpeg;base64,AIFOTOBG",
    fonts,
    partnerLogos: [
      "data:image/png;base64,LOGO0",
      "data:image/png;base64,LOGO1",
      "data:image/png;base64,LOGO2",
      "data:image/png;base64,LOGO3",
    ],
    bismillahIcon: "data:image/png;base64,BIS",
  });
  check("kajianAssemble(ig): embeds Google Fonts link", builtIg.html.includes("fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900"));
  check("kajianAssemble(ig): renders 1080x1350 ig class", builtIg.html.includes('class="kj-canvas kj-ig"') && builtIg.selector.name === "kajian-ig-4x5.png");
  check("kajianAssemble(ig): injects background data URL", builtIg.html.includes("data:image/jpeg;base64,AIFOTOBG"));
  check("kajianAssemble(ig): green infaq label keeps white text", builtIg.html.includes('[data-infaq-label]{background:#166534!important;color:#fff!important'));
  equal("kajianAssemble(ig): renders logo strip exactly once", (builtIg.html.match(/class="kj-brand-logos"/g) ?? []).length, 1);
  check(
    "kajianAssemble(ig): includes all 4 real branding logos",
    builtIg.html.includes("LOGO0") && builtIg.html.includes("LOGO1") && builtIg.html.includes("LOGO2") && builtIg.html.includes("LOGO3"),
  );
  check(
    "kajianAssemble(ig): includes 4 circular social icons & handle",
    builtIg.html.includes("soc-tt") &&
      builtIg.html.includes("soc-ig") &&
      builtIg.html.includes("soc-fb") &&
      builtIg.html.includes("soc-yt") &&
      builtIg.html.includes("@at-tadzkirahtv"),
  );

  const builtTk = assembleKajianHtml({
    poster: sampleKajian,
    design: fbTk,
    ratio: "tiktok",
    bgDataUrl: "data:image/jpeg;base64,AIFOTOBG",
    fonts,
    partnerLogos: ["data:image/png;base64,LOGO0"],
    bismillahIcon: "data:image/png;base64,BIS",
  });
  check("kajianAssemble(tiktok): renders 1080x1920 tiktok class", builtTk.html.includes('class="kj-canvas kj-tiktok"') && builtTk.selector.name === "kajian-tiktok-9x16.png");

  // --- Arabic sanitization & random topics ---------------------------------
  equal(
    "sanitizeArabic: preserves pure Arabic with harakat & صلى الله عليه وسلم / ﷺ",
    sanitizeArabic("مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ ﷺ"),
    { text: "مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ ﷺ", corrupted: false },
  );
  equal(
    "sanitizeArabic: strips HTML & trailing parenthetical Latin citation",
    sanitizeArabic("<b>مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ</b> (HR. Muslim no. 2588)"),
    { text: "مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ", corrupted: false },
  );
  equal(
    "sanitizeArabic: strips leading Latin label & trailing HR citation",
    sanitizeArabic("Arab: إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ - HR. Bukhari no. 1"),
    { text: "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ", corrupted: false },
  );
  equal("sanitizeArabic: drops pure-Latin placeholder 'none'", sanitizeArabic("none"), {
    text: undefined,
    corrupted: false,
  });
  equal("sanitizeArabic: drops pure-Latin placeholder 'N/A'", sanitizeArabic("N/A"), {
    text: undefined,
    corrupted: false,
  });
  equal(
    "sanitizeArabic: flags genuine mid-word Latin leak",
    sanitizeArabic("وَعَلَى عَمَلِكَ شَahidun"),
    { text: undefined, corrupted: true },
  );

  const sanitizedHadith = await verifyDraft(
    env,
    draftWith([
      {
        role: "dalil",
        headline: "Sedekah Tidak Mengurangi Harta",
        arabic: "مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ (HR. Muslim no. 2588)",
        translation: "Sedekah tidak akan mengurangi harta.",
        citation: { type: "hadith", ref: "", kitab: "Shahih Muslim", hadith_no: "2588", status: "Shahih" },
      },
      {
        role: "dalil",
        headline: "Korup",
        arabic: "وَعَلَى عَمَلِكَ شَahidun",
        translation: "Terjemah.",
        citation: { type: "hadith", ref: "", kitab: "Shahih Muslim", hadith_no: "1", status: "Shahih" },
      },
    ]),
  );
  equal(
    "verify: preserves hadith Arabic after stripping parenthetical citation",
    sanitizedHadith.draft.slides[0]?.arabic,
    "مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ",
  );
  equal(
    "verify: still drops genuinely mixed Latin+Arabic",
    sanitizedHadith.draft.slides[1]?.arabic,
    undefined,
  );
  check(
    "randomTopics: fallback list has >= 12 unique non-empty Indonesian topics",
    new Set(FALLBACK_RANDOM_TOPICS.map((t) => t.trim()).filter(Boolean)).size >= 12,
  );

  // --- custom autopost schedule parser & matcher ---------------------------
  equal("schedule: parses time only", parseAutopostSchedule("06:15"), { timeWib: "06:15" });
  equal("schedule: parses dot time + Indonesian days", parseAutopostSchedule("19.30 sen,rab,jum"), {
    timeWib: "19:30",
    days: [1, 3, 5],
  });
  equal("schedule: parses weekdays keyword", parseAutopostSchedule("07:00 weekdays"), {
    timeWib: "07:00",
    days: [1, 2, 3, 4, 5],
  });
  equal("schedule: rejects invalid time", parseAutopostSchedule("25:99"), null);
  equal(
    "schedule: formats time & days",
    formatAutopostSchedule({ timeWib: "19:30", days: [1, 3, 5] }),
    "19:30 WIB (Mon, Wed, Fri)",
  );
  // 2026-12-07 00:05 UTC = 2026-12-07 07:05 WIB (Monday, dayOfWeek = 1)
  const mon0705Wib = new Date(Date.UTC(2026, 11, 7, 0, 5, 0));
  equal(
    "schedule: shouldRunAutopost matches inside 15m window",
    shouldRunAutopost({ enabled: true, chatId: 123, timeWib: "07:00", days: [1] }, mon0705Wib),
    { run: true, dateKey: "2026-12-07" },
  );
  equal(
    "schedule: shouldRunAutopost skips if already ran today",
    shouldRunAutopost(
      { enabled: true, chatId: 123, timeWib: "07:00", days: [1], lastRunDate: "2026-12-07" },
      mon0705Wib,
    ),
    { run: false, dateKey: "2026-12-07" },
  );
  equal(
    "schedule: shouldRunAutopost skips wrong weekday",
    shouldRunAutopost({ enabled: true, chatId: 123, timeWib: "07:00", days: [5] }, mon0705Wib),
    { run: false, dateKey: "2026-12-07" },
  );
  equal(
    "schedule: shouldRunAutopost skips outside window",
    shouldRunAutopost({ enabled: true, chatId: 123, timeWib: "06:30" }, mon0705Wib),
    { run: false, dateKey: "2026-12-07" },
  );

  // --- caption scholarly commentary validation ---------------------------
  const dalilSlideForCaption: Slide[] = [
    {
      role: "dalil",
      headline: "Ketenangan dengan Dzikir",
      arabic: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
      translation: "Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram.",
      citation: { type: "quran", ref: "QS. Ar-Ra'd: 28", surah: "Ar-Ra'd", ayah: 28 },
    },
  ];
  const throwsCaption = (slidesArg: Slide[], ig: string, tt: string): boolean => {
    try {
      validateCaptionCommentary(slidesArg, ig, tt);
      return false;
    } catch {
      return true;
    }
  };
  const validIgScholar =
    "Malam sudah larut, tetapi dada masih terasa sesak oleh pikiran tentang esok hari.\n\n" +
    "Allah mengingatkan dalam QS. Ar-Ra'd ayat 28 bahwa ketenangan hakiki lahir dari mengingat-Nya.\n\n" +
    "Syaikh Abdurrahman as-Sa'di rahimahullah menjelaskan dalam Tafsir Taisir al-Karim ar-Rahman bahwa hati seorang hamba tidak akan benar-benar tenang dan lapang kecuali saat selalu tersambung dengan Allah lewat dzikir dan doa.\n\n" +
    "#dzikir #ketenangan #attadzkirahtv";
  const validTtScholar =
    "Dada sesak saat malam? Syaikh as-Sa'di rahimahullah menjelaskan bahwa hati hanya tenang dengan dzikir kepada Allah. #dzikir #attadzkirahtv";
  check(
    "captionCommentary: accepts dalil post with named Salaf scholar explanation",
    !throwsCaption(dalilSlideForCaption, validIgScholar, validTtScholar),
  );
  const validIgUstadz =
    "Beban pekerjaan seharian sering terbawa sampai ke rumah dan membuat nada bicara ikut meninggi.\n\n" +
    "Dalam hadis sahih tentang menahan amarah, Ustadz Firanda Andirja hafizhahullah menerangkan: \"Kekuatan sejati seorang mukmin tampak saat ia mampu menahan emosinya kepada keluarga terdekat.\" (Sumber: Syarah Hadits Arba'in — https://bekalislam.firanda.com)\n\n" +
    "#adab #keluarga #attadzkirahtv";
  const validTtUstadz =
    "Kuat itu saat sanggup menahan marah. Penjelasan Ustadz Firanda Andirja hafizhahullah tentang akhlak di rumah. #adab #attadzkirahtv";
  check(
    "captionCommentary: accepts Ustadz Salaf attribution",
    !throwsCaption(dalilSlideForCaption, validIgUstadz, validTtUstadz),
  );
  check(
    "captionCommentary: rejects caption_ig missing scholar attribution when dalil exists",
    throwsCaption(
      dalilSlideForCaption,
      "Sudah larut malam namun hati masih gelisah memikirkan banyak hal duniawi. Semoga ayat di atas memberi ketenangan bagi kita semua dalam menjalani aktivitas esok hari dengan lebih sabar dan ikhlas bersama keluarga tercinta.",
      validTtScholar,
    ),
  );
  check(
    "captionCommentary: rejects caption_ig too short or missing explanation cue",
    throwsCaption(dalilSlideForCaption, "Syaikh as-Sa'di rahimahullah.", validTtScholar),
  );
  check(
    "captionCommentary: rejects caption_ig missing kitab or link source",
    throwsCaption(
      dalilSlideForCaption,
      "Malam terasa panjang saat pikiran penuh kekhawatiran. Syaikh Abdurrahman as-Sa'di rahimahullah menjelaskan bahwa hati seorang hamba menjadi tenang dengan mengingat Allah dan menjaga shalatnya setiap hari bersama keluarga.",
      validTtScholar,
    ),
  );
  check(
    "captionCommentary: rejects caption_tiktok missing scholar attribution",
    throwsCaption(dalilSlideForCaption, validIgScholar, "Hati tenang dengan dzikir. #dzikir"),
  );
  check(
    "captionCommentary: skips scholar requirement for non-dalil single kaidah slide",
    !throwsCaption(
      [{ role: "cover", headline: "Jaga Niat Setiap Hari" }],
      "Refleksi singkat hari ini agar langkah kerja terasa lebih ringan.",
      "Refleksi singkat hari ini.",
    ),
  );

  // --- bidirectional auto-fit runtime script -----------------------------
  let autofitSyntaxOk = false;
  try {
    new Function(AUTO_FIT_SCRIPT);
    autofitSyntaxOk = true;
  } catch {
    autofitSyntaxOk = false;
  }
  check("autofit: AUTO_FIT_SCRIPT parses cleanly as valid JS", autofitSyntaxOk);
  check("reference layout: Kajian HTML disables automatic typography changes", !builtIg.html.includes("window.__attAutoFit"));
  check("reference layout: Dakwah Vision HTML disables automatic typography changes", !builtDvCarousel.html.includes("window.__attAutoFit"));
  check("autofit: embedded in Classic Dakwah HTML", customPage.html.includes("window.__attAutoFit"));

  // --- CSS @import & comment sanitization ---------------------------------
  const sanitizedFontCss = sanitizeVisionCss(
    `/* Source: https://example.com */\n@import url('https://fonts.googleapis.com/css2?family=Oswald:wght@700&display=swap');\n.dv-wrap{color:#fff}`,
  );
  equal("sanitizeVisionCss: strips @import & comments", sanitizedFontCss.css, ".dv-wrap{color:#fff}");
  equal("sanitizeVisionCss: extracts @import font family", sanitizedFontCss.extraFonts, ["Oswald:wght@700"]);
  const dvWithGfontImport: DakwahVisionDesign = {
    ...validDvDesign,
    css: `@import url('https://fonts.googleapis.com/css2?family=Anton&display=swap');\n${validDvDesign.css}`,
  };
  check("dakwahVision: accepts CSS with Google Fonts @import after sanitization", !throwsDv(dvWithGfontImport, dvContentSlides));

  // --- Arabic Uthmani mark hygiene (U+06ED / non-iqlab U+06E2) -----------
  equal(
    "cleanUthmaniMarks: strips spurious small low meem (U+06ED) on tanwin",
    cleanUthmaniMarks("هَوْنًۭا وَقَالُوا سَلَٰمًۭا"),
    "هَوْنًا وَقَالُوا سَلَٰمًا",
  );
  equal(
    "cleanUthmaniMarks: strips non-iqlab U+06E2 while keeping real iqlab before ba",
    cleanUthmaniMarks("ظُلُمَٰتٍۢ لَّا مِنۢ بَعْدِ سَمِيعًۢا بَصِيرًا"),
    "ظُلُمَٰتٍ لَّا مِنۢ بَعْدِ سَمِيعًۢا بَصِيرًا",
  );
  const furqan63 = await verifyDraft(env, draftWith([quran("Al-Furqan", 63)], "single"));
  check(
    "verify: Al-Furqan 63 has zero spurious U+06ED small low meem",
    Boolean(furqan63.draft.slides[0]?.arabic && !furqan63.draft.slides[0].arabic.includes("\u06ED")),
    furqan63.draft.slides[0]?.arabic,
  );

  // --- AI image neuron estimation & usage summary ------------------------
  check("render: estimateImageNeurons flux-1-schnell is positive", estimateImageNeurons("@cf/black-forest-labs/flux-1-schnell", 768, 960, false, 4) > 30);
  check("render: estimateImageNeurons flux-2-klein-9b > flux-2-klein-4b", estimateImageNeurons("@cf/black-forest-labs/flux-2-klein-9b", 832, 1040, true) > estimateImageNeurons("@cf/black-forest-labs/flux-2-klein-4b", 832, 1040, true));
  const usageNormal = await formatAiImageUsageLine(env, { cfNeurons: 1546, cfCalls: 1, hfCalls: 0, exhausted: false });
  check("pipeline: formatAiImageUsageLine shows used & remaining neurons", usageNormal.includes("1.546") && usageNormal.includes("8.454") && usageNormal.includes("10.000"), usageNormal);
  const usageExhausted = await formatAiImageUsageLine(env, { cfNeurons: 0, cfCalls: 0, hfCalls: 1, exhausted: true });
  check("pipeline: formatAiImageUsageLine shows exhausted & HF fallback", usageExhausted.includes("sisa 0 neuron") && usageExhausted.includes("HF fallback: 1x"), usageExhausted);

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
