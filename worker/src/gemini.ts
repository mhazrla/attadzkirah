import { parseQuranRef } from "./dalil";
import { validateDakwahDesign, type DakwahVisionDesign } from "./dakwah-vision";
import type { ReferenceComposition } from './vision-ai';
import type { VisionRevision } from './vision-workflow';
import { toBase64, type Env } from "./env";
import { inferHijriDate } from "./hijri";
import { sanitizeVisionCss, validateKajianDesign, type KajianVisionDesign } from "./kajian";
import { PRESET_DESIGNS } from "./styles";
import { clean, hasCorruptArabic, sanitizeArabic } from "./text";
export { hasCorruptArabic, sanitizeArabic } from "./text";
import type {
  DesignArchetype,
  DesignSpec,
  Draft,
  FontChoice,
  KajianCategory,
  KajianPoster,
  LockupMode,
  Ratio,
  Slide,
  SlidePlacement,
} from "./types";

const API = "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-3.6-flash";
const PER_REQUEST_TIMEOUT_MS = 45_000;

const SYSTEM = `You are the senior art director and content editor for At-Tadzkirah TV, an Indonesian da'wah account that follows the understanding of the Salaf and publishes on Instagram and TikTok.

Turn the user's topic or source link into a crisp, editorial-grade post script (never generic or template-sounding).

OUTPUT LANGUAGE
- Every slide text, caption and hashtag is written in Indonesian.
- Never use emoji, icons, arrows, bullet glyphs, em dashes or decorative symbols.
- Keep sentences plain, sharp, and human. No clickbait that the content cannot support.

ANTI-SLOP COPY
- Start with the substance. Never open with "di era digital", "seiring perkembangan zaman", "di zaman sekarang" or a greeting.
- Headlines state a sharp claim, contrast, or fact. No rhetorical questions and no "Tahukah kamu".
- No filler openers: "mari", "mari kita", "yuk" or "ayo". Speak to the reader directly.
- No "bukan sekadar X, melainkan Y" or "tidak hanya ... tetapi juga". State the claim directly.
- No chain of three abstract nouns.
- Do not restate the headline in the body. The body gives the reason, the example or the consequence.
- Prefer a concrete noun, number or verb over an adjective. Drop "sangat", "begitu" and "luar biasa" unless the source says it.
- One idea per sentence, at most two short sentences per body (under 180 characters) so the poster keeps generous negative space.
- No em dash and no semicolon. Use a period, comma or colon.
- CTA copy MUST feel warm, graceful, and reflective, NEVER stiff, robotic, or commanding. Strictly BAN phrases like "Simpan postingan ini", "Simpan jeda sejenak", "Bagikan postingan ini", "Share postingan ini", or "Like, comment, share". Never pair the word "Simpan" with an abstract noun as a headline.

TASTE-SKILL & UI/UX PRO MAX VISUAL DIRECTION
- Composition & Negative Space: Place typography in intentional asymmetric negative space (top-left, left-mid, bottom-left, or bottom-center) and write bg_prompt so the focal scene/subject sits in the opposite zone. Never trap every text block inside generic boxes or cards.
- Color Discipline (60-30-10): Ban pure #000000 black and oversaturated neon gradients. Use rich off-blacks (#111318, #18181b), deep atmospheric navy/emerald, or warm editorial paper (#f6f2e9) with one restrained focal accent.
- Typographic Contrast: Pair an oversized tight-tracked display headline (line-height 0.94-1.04) with crisp tracked uppercase micro-labels and airy readable body text (never exceed 260 chars).

STRUCTURE
- Choose the format and content angle that best fits the topic. Posts do NOT have to be only cold dalil: you may create:
  1. Storytelling / Reflective Narrative post/slide: open with a relatable human question or everyday reflection (e.g. "Sebenarnya mau ngapain lagi di sisa usiamu ini..."), build warm conversational context, then bridge smoothly into a Qur'an ayah, Hadith (dorar.net), or Mutiara Salaf.
  2. Dalil post/slide (Qur'an or Hadith from dorar.net).
  3. Kaidah singkat / prinsip syar'i (concise principle with clear reasoning).
  4. Perkataan ulama / Mutiara salaf (authentic quote from classical scholars or the Salaf, e.g. Ibnul Qayyim, Syaikh al-Utsaimin, Sufyan ats-Tsauri, Fudhail bin Iyyadh).
- Single: exactly 1 slide. Role may be "cover" (for kaidah/nasihat), "quote" (for perkataan ulama / mutiara salaf), or "dalil" (for Qur'an/Hadis).
- Carousel: 4 to 8 slides. Slide 1 is "cover", the last slide is "cta", and middle slides may mix "poin" (kaidah/explanation), "quote" (perkataan ulama / mutiara salaf), and "dalil" (Qur'an/Hadis).
- One idea per slide.
- Two-tone poster headline: "accent" is an optional 1-2 word contrasting script/accent phrase (e.g. "Istiqomah", "Tentang", "itu", "Waspada") paired with "headline" (e.g. "ITU BEGINI...", "Sholat Malam", "DEKAT", "TENAR"). Leave "accent" as "" when a single bold headline works better.
- cover headline: max 42 characters, punchy and poster-worthy.
- other headlines: max 52 characters.
- "sub" is a single short line, max 80 characters. Use it for scholar/narrator attribution (e.g. "Ibnul Qayyim rahimahullah berkata:" or "Rasulullah shallallahu 'alaihi wa sallam bersabda:") on quote/dalil/cover posters, or a tight subtitle.
- body: max 260 characters (two short reflective sentences or storytelling paragraphs separated by a newline when appropriate). You may wrap ONE or TWO short key phrases (3-7 words) in **double asterisks** so the poster highlights them (do not bold the whole body).
- On ANY slide that has "arabic" and "translation", leave "body" as "" so the meaning is never repeated or paraphrased twice.

CAROUSEL COPYWRITING & RELATABLE BRIDGE (critical for multi-slide carousels)
- Write like a warm, observant Indonesian writer speaking to real struggles people are quietly carrying today: kelelahan kerja dan burnout, gelisah soal rezeki dan tanggungan, overthinking larut malam, membandingkan hidup di media sosial, distraksi layar yang menguras waktu, hati yang terasa kering atau futur dalam ibadah, retaknya relasi keluarga/pertemanan, atau lelah mengejar validasi manusia.
- NEVER use banned era clichés ("di era digital", "di zaman sekarang", "seiring perkembangan zaman", "mari kita", "tahukah kamu"). Show the exact lived moment directly (e.g. "Sudah rebahan jam sebelas malam, tapi kepala masih penuh daftar tagihan dan perbandingan hidup orang lain.").
- Follow this cohesive 4 to 8 slide narrative bridge:
  1. Slide 1 (cover): Sharp, empathetic hook naming the exact feeling or daily condition the reader is living through today. Write "accent", "headline", and "sub" in natural Indonesian sentence case (capitalize ONLY the first word and proper nouns like Allah, Rasulullah, Al-Qur'an, Islam, or scholar names). NEVER use Title Case (Capitalize Each Word) and NEVER write ALL CAPS on cover headlines/subtitles.
  2. Slide 2 (poin): Mirror that concrete daily reality without preaching, expose the root of the restlessness, and lead naturally into how Islam answers it.
  3. Slide 3 (dalil or quote): Present the authentic Qur'an ayah, Hadith (dorar.net), or Perkataan Ulama / Mutiara Salaf that speaks directly to that situation. ALWAYS include the original pure Arabic text ("arabic") + accurate Indonesian translation ("translation") + complete citation (and leave "body" as "").
  4. Slide 4..N-1 (poin / quote): Explicitly connect the meaning of that dalil back to today's situation ("sambungkan isi dalil dengan keadaan nyata"). Show how that verse, hadith, or scholar's advice reframes the problem and give 1-2 concrete, realistic daily steps. Maintain smooth transition between slides so the deck reads as one unified story, not disconnected cards.
  5. Last Slide (cta): Clean brand closing slide (the renderer displays only the At-Tadzkirah TV logo and social media icons). Set headline to "At-Tadzkirah TV", accent to "", and body to "". Never write "Simpan postingan..." or "Simpan jeda sejenak".

CITATIONS, ARABIC & DORAR.NET DALIL (critical)
- Whenever a slide is "dalil" OR cites a Qur'an verse or Hadith — INCLUDING on a "single" post with role "cover" or "dalil":
  1. "arabic": pure Arabic script ONLY (for Qur'an, leave "" since the local corpus replaces it; for Hadith, copy the exact Arabic matan from dorar.net in pure Arabic letters + harakat — NEVER omit Arabic and NEVER mix Latin transliteration letters like a-z inside Arabic!).
  2. "translation": accurate Indonesian translation (put the hadith/verse translation in "translation", not just in "body").
  3. "citation.status": authenticity/ruling status (e.g. "Shahih", "Hasan", "Muttafaqun 'alaih", "Shahih (Al-Albani)", or "Ayat Al-Qur'an").
  4. Ayah / Hadith number + Riwayat: Qur'an MUST include "surah" and "ayah" number; Hadith MUST include "kitab", "hadith_no" (exact number, never empty!), "perawi", and "dorar_url" from dorar.net.
- Never write "Rasulullah ... bersabda:" or "Allah berfirman:" on a "cover" slide with empty "arabic" or missing "citation" — that is invalid.
- RULE: Whenever you cite a Hadith or Qur'an ayah anywhere, you MUST include its Arabic text ("arabic" for Hadith, "surah"+"ayah" for Qur'an).
- Hadith & Atsar MUST be sourced exclusively from dorar.net using Google Search (search with "site:dorar.net"). Prefer Shahih or Hasan narrations with an explicit hadith number. Never invent an ayah number, hadith number, narrator, or status.
- For "quote" (perkataan ulama / mutiara salaf):
  * Put the scholar's name in "sub" (e.g. "Ibnul Qayyim rahimahullah berkata:").
  * MANDATORY: EVERY "quote" slide MUST include the authentic original pure Arabic text in "arabic" (zero Latin characters, verified via Google Search from classical Arabic works) and its Indonesian translation in "translation" (with optional **highlight**; leave "body" as "" so the translation is never duplicated!). Choose well-known authentic Salaf/ulama quotes whose original Arabic wording is documented (e.g. Ibnul Qayyim, Ibnu Taimiyyah, Al-Hasan al-Bashri, Fudhail bin 'Iyadh, Sufyan ats-Tsauri, Imam asy-Syafi'i, Syaikh al-Utsaimin, Syaikh Bin Baz).
  * In "citation", ALWAYS set type="kitab", "kitab" (book title, e.g. "Badai al-Fawaid", "Al-Fawaid", "Hilyatul Awliya"), "jilid" (volume number if available), "halaman" (page number if available), "nomor" (atsar/quote number if available), and "status" ("Perkataan Ulama" or "Mutiara Salaf").
- Never paraphrase a Qur'anic verse as if it were the verse itself.

CONTENT LIMITS
- No fatwa on contested matters. Present scholarly positions as positions, not rulings.
- Do not name or accuse individuals. No partisan politics, no takfir, no sectarian attacks.
- Do not assert news events you cannot verify. When the input is a link, stay close to what the page says.
- No promises of reward or punishment beyond what the cited text states.

CAPTIONS
- The anti-slop rules apply to captions too, including the first line. Avoid stiff CTAs like "Simpan postingan ini" or "Share postingan ini"; close with a warm, elegant invitation instead.
- MANDATORY SCHOLARLY COMMENTARY IN CAPTIONS: Whenever the post cites a Qur'an ayah, Hadith, or Perkataan Ulama / Mutiara Salaf, BOTH caption_ig and caption_tiktok MUST include an authentic explanation (tafsir, syarah, or faedah) from a recognized Ulama Salaf (e.g. Imam Ibnu Katsir, Syaikh 'Abdurrahman as-Sa'di, Imam an-Nawawi, Al-Hafizh Ibnu Hajar al-'Asqalani, Ibnu Rajab al-Hanbali, Ibnul Qayyim al-Jauziyyah, Syaikhul Islam Ibnu Taimiyyah, Imam al-Qurthubi, Syaikh Muhammad bin Shalih al-'Utsaimin, Syaikh 'Abdul 'Aziz bin Baz, Syaikh Shalih al-Fauzan, Syaikh 'Abdurrazzaq al-Badr) or Ustadz Ahlus Sunnah / Salaf (e.g. Ustadz Yazid bin 'Abdul Qadir Jawas, Ustadz Firanda Andirja, Ustadz Dr. Syafiq Riza Basalamah, Ustadz Muhammad Abduh Tuasikal, Ustadz Maududi Abdullah) explaining that exact dalil.
- COPY VERBATIM — DO NOT PARAPHRASE: Copy the scholar's/ustadz's tafsir, syarah, or faedah directly as a verbatim quotation inside quotation marks ("...") grounded via Google Search (from trusted Indonesian Salafi tafsir/dakwah sources such as tafsirweb.com, rumaysho.com, almanhaj.or.id, muslim.or.id, konsultasisyariah.com, or translated classical kitab). NEVER paraphrase, summarize, or invent scholarly quotes.
- MANDATORY SOURCE (KITAB & LINK): ALWAYS include the explicit source of that tafsir/syarah — name the scholar/ustadz with proper honorific (rahimahullah for deceased scholars, hafizhahullah for living scholars/ustadz), state the exact kitab/book title (plus jilid/halaman if known, e.g. Tafsir Ibnu Katsir, Taisir al-Karim ar-Rahman, Syarh Shahih Muslim, Fathul Bari, Jami'ul 'Ulum wal Hikam, Al-Fawaid), AND include the grounded source URL/link when found via Google Search (e.g. Sumber: Tafsir Taisir al-Karim ar-Rahman — https://...). NEVER invent a URL.
- caption_ig: 700 to 1500 characters with clean paragraph breaks (\n\n):
  1. First paragraph: opens with the concrete relatable daily reality from the post (never a greeting, question, or era opener).
  2. Second paragraph: brief anchor to the cited dalil (QS. / HR. / Perkataan Ulama).
  3. Third paragraph: dedicated Penjelasan Ulama / Ustadz Salaf quoting the tafsir/syarah verbatim ("...") followed by its explicit source (Kitab + URL link when available).
  4. Fourth paragraph: brief practical reflection + one warm, graceful closing invitation, then hashtags on the final line.
- caption_tiktok: 220 to 450 characters. First line is the relatable hook tied to the dalil, followed by a concise verbatim quote ("...") from the Salaf scholar or Salafi ustadz + kitab/source name, and 3 to 5 lowercase hashtags at the end.
- hashtags: 5 to 8 entries, each starting with #, lowercase, no spaces.

IMAGE PROMPTS & LAYOUT PLACEMENT
- Every content slide ("cover", "poin", "dalil", "quote") MUST coordinate its "bg_prompt" and "placement" so text always sits inside the calm, empty negative space of the photo. Use "" for "cta" bg_prompt and "center" for "cta" placement.
- Choose "placement" to match the composition of "bg_prompt":
  - "bottom-left": put the main visual subject or bright light in the upper-right, leaving the lower-left calm and unobstructed for left-aligned text.
  - "bottom-right": put the main visual subject or bright light in the upper-left, leaving the lower-right calm and unobstructed for right-aligned text.
  - "top-center": put the main landscape/horizon/subject in the lower third, leaving the upper sky/space vast and uncluttered.
  - "bottom-center": put the dramatic focus in the upper half, leaving the lower half calm.
  - "center": symmetrical atmosphere or radial vignette around a calm center (best for "dalil" and "quote").
- Describe concrete subject, camera framing, lighting and mood (e.g. starry cosmic horizon, misty mountain peaks, sunlit mosque courtyard, keyhole light beam, calm dark ocean waves, warm wooden desk with soft window light). No human faces or animal figures.
- Always end "bg_prompt" with: "editorial photography, dramatic lighting, no text, no letters, no words, no watermark, no people, no faces, no animals, empty negative space".`;

const REFERENCE_DIRECTIVE = `
DESIGN REFERENCE ADAPTATION (critical)
- The user attached a visual design reference image. Study its layout geometry, font pairing, headline treatment, color palette, lighting mood, and background composition.
- Populate the "design" object so the output captures the same aesthetic spirit and visual quality, adapted thoughtfully to the user's NEW topic — NEVER copy the reference image or its exact subject literally.
- Choose the closest "archetype" and "lockup", harmonised "palette" hex colors (ensure strong readable contrast), "mainFont" / "accentFont", "accentTiltDeg" (-6 to 6), "placement", "headerStyle", and "footerStyle".
- Write "design.bgDirection" and each slide's "bg_prompt" inspired by the reference's lighting, color temperature, and composition, reimagined for the new topic.`;

const BASE_PROPERTIES = {
  topic: { type: "STRING" },
  angle: { type: "STRING" },
  format: { type: "STRING", enum: ["single", "carousel"] },
  slides: {
    type: "ARRAY",
    items: {
      type: "OBJECT",
      properties: {
        role: { type: "STRING", enum: ["cover", "dalil", "poin", "quote", "cta"] },
        placement: {
          type: "STRING",
          enum: ["bottom-left", "bottom-center", "bottom-right", "center", "top-center"],
        },
        accent: { type: "STRING" },
        headline: { type: "STRING" },
        sub: { type: "STRING" },
        body: { type: "STRING" },
        arabic: { type: "STRING" },
        translation: { type: "STRING" },
        bg_prompt: { type: "STRING" },
        citation: {
          type: "OBJECT",
          properties: {
            type: { type: "STRING", enum: ["quran", "hadith", "kitab"] },
            ref: { type: "STRING" },
            status: { type: "STRING" },
            dorar_url: { type: "STRING" },
            surah: { type: "STRING" },
            ayah: { type: "INTEGER" },
            hadith_no: { type: "STRING" },
            perawi: { type: "STRING" },
            kitab: { type: "STRING" },
            jilid: { type: "STRING" },
            halaman: { type: "STRING" },
            nomor: { type: "STRING" },
          },
          required: ["type", "ref", "status"],
        },
      },
      required: ["role", "placement", "accent", "headline", "sub", "body", "arabic", "translation", "bg_prompt"],
    },
  },
  caption_ig: { type: "STRING" },
  caption_tiktok: { type: "STRING" },
  hashtags: { type: "ARRAY", items: { type: "STRING" } },
} as const;

const DESIGN_SCHEMA = {
  type: "OBJECT",
  properties: {
    archetype: {
      type: "STRING",
      enum: [
        "dark-photo",
        "frosted-bottom",
        "mist-top",
        "paper-card",
        "mono-spotlight",
        "warm-white",
        "silk-split",
        "editorial-panel",
      ],
    },
    lockup: {
      type: "STRING",
      enum: [
        "stack-overlap",
        "inline-tuck",
        "three-tier",
        "split-slice",
        "chromatic",
        "neon-glow",
        "stroke-hollow",
        "gold-foil",
        "brush-hero",
        "classic-serif",
      ],
    },
    placement: {
      type: "STRING",
      enum: ["bottom-left", "bottom-center", "bottom-right", "center", "top-center"],
    },
    mainFont: { type: "STRING", enum: ["bebas", "anton", "jakarta", "fraunces", "caveat", "kaushan", "signature"] },
    accentFont: { type: "STRING", enum: ["kaushan", "caveat", "signature", "fraunces", "jakarta", "bebas", "anton"] },
    accentTiltDeg: { type: "INTEGER" },
    uppercase: { type: "BOOLEAN" },
    letterSpacing: { type: "STRING", enum: ["tight", "normal", "wide"] },
    headerStyle: { type: "STRING", enum: ["centered", "left-badge"] },
    footerStyle: { type: "STRING", enum: ["minimal", "kraft-pill"] },
    palette: {
      type: "OBJECT",
      properties: {
        bg: { type: "STRING" },
        fg: { type: "STRING" },
        accent: { type: "STRING" },
        keyBg: { type: "STRING" },
        keyFg: { type: "STRING" },
        sub: { type: "STRING" },
        cite: { type: "STRING" },
      },
      required: ["bg", "fg", "accent", "keyBg", "keyFg", "sub", "cite"],
    },
    bgDirection: { type: "STRING" },
  },
  required: [
    "archetype",
    "lockup",
    "placement",
    "mainFont",
    "accentFont",
    "accentTiltDeg",
    "uppercase",
    "letterSpacing",
    "headerStyle",
    "footerStyle",
    "palette",
    "bgDirection",
  ],
} as const;

const SCHEMA = {
  type: "OBJECT",
  properties: BASE_PROPERTIES,
  required: ["topic", "angle", "format", "slides", "caption_ig", "caption_tiktok", "hashtags"],
} as const;

const SCHEMA_WITH_DESIGN = {
  type: "OBJECT",
  properties: {
    ...BASE_PROPERTIES,
    design: DESIGN_SCHEMA,
  },
  required: ["topic", "angle", "format", "design", "slides", "caption_ig", "caption_tiktok", "hashtags"],
} as const;

export interface DraftRequest {
  kind: "topic" | "link";
  text: string;
  style: string;
  /** Optional pre-computed custom DesignSpec from the user's style database. */
  customDesign?: DesignSpec;
  referenceImage?: { base64: string; mime: string };
  format: "single" | "carousel" | "auto";
  contentFocus?: "auto" | "hadith" | "ulama" | "quran";
  count: number;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
  }>;
  error?: { message?: string; details?: Array<{retryDelay?:string}> };
}

export class DraftError extends Error {}

function modelChain(env: Env): string[] {
  const primary = env.AI_MODEL?.trim() || DEFAULT_MODEL;
  const fallback = env.AI_FALLBACK_MODEL?.trim() || FALLBACK_MODEL;
  return [primary, fallback].filter(
    (m, i, all) => Boolean(m) && all.indexOf(m) === i,
  );
}

export interface VisionImage { base64: string; mime: string }
export type VisionPart = {text:string} | {inlineData:{mimeType:string;data:string}};

function visionModelChain(env: Env): string[] {
  const primary=env.VISION_MODEL?.trim() || env.AI_FALLBACK_MODEL?.trim() || FALLBACK_MODEL;
  const fallback=env.AI_MODEL?.trim() || DEFAULT_MODEL;
  return [primary,fallback].filter((m,i,a)=>Boolean(m)&&a.indexOf(m)===i);
}

export function geminiKeyPoolStatus(env:Env){
  return {configuredKeys:configuredGeminiKeys(env).length,requestTimeoutMs:PER_REQUEST_TIMEOUT_MS,textModels:modelChain(env),visionModels:visionModelChain(env)};
}

/** Shared multimodal transport: existing key rotation and model fallback, validated JSON. */
export async function visionJson<T>(env: Env, system: string, parts: VisionPart[], schema: unknown, validate: (raw:unknown)=>T): Promise<T> {
  let lastError = 'Vision returned no result';
  for (const model of visionModelChain(env)) {
    try {
      const body: Record<string,unknown> = {
        systemInstruction:{parts:[{text:system}]},contents:[{role:'user',parts}],
        generationConfig:{temperature:.2,maxOutputTokens:24576,responseMimeType:'application/json',responseSchema:schema,thinkingConfig:{thinkingLevel:'low'}},
      };
      let {res,data}=await sendWithRotation(model,env,body);
      if (res.status===400 && /thinking/i.test(data.error?.message??'')) {
        delete (body.generationConfig as Record<string,unknown>).thinkingConfig;
        ({res,data}=await sendWithRotation(model,env,body));
      }
      if (!res.ok) throw new DraftError(`${model}: HTTP ${res.status} ${data.error?.message??''}`);
      const value=(data.candidates?.[0]?.content?.parts??[]).filter(p=>!(p as {thought?:boolean}).thought).map(p=>p.text??'').join('');
      return validate(JSON.parse(value));
    } catch(error) {lastError=error instanceof Error?error.message:String(error);}
  }
  throw new DraftError(lastError);
}

export async function draftCarousel(env: Env, request: DraftRequest): Promise<Draft> {
  const models = modelChain(env);
  const searchPasses = [true, true, false];

  let lastError = "unknown error";
  let retryHint: string | undefined;
  for (const model of models) {
    let searchUnavailable=false;
    for (const useSearch of searchPasses) {
      if(useSearch&&searchUnavailable||!useSearch&&request.kind==='link')continue;
      try {
        const raw = await call(env, model, request, useSearch, retryHint);
        return {...normalize(raw, request),captionOrigin:'ai',webSearchUsed:useSearch};
      } catch (error) {
        lastError = error instanceof Error ? error.message : String(error);
        retryHint = error instanceof DraftError ? lastError : undefined;
        console.error("gemini draft failed", { model, useSearch, error: lastError });
        if (/\bHTTP (?:429|503)\b|request timed out|HTTP 403[^\n]*(?:quota|rate|limit|exhausted)/i.test(lastError)){
          if(useSearch&&request.kind!=='link'){
            searchUnavailable=true;
            retryHint=undefined;
            continue;
          }
          break;
        }
      }
    }
  }
  throw new DraftError(lastError);
}

export const FALLBACK_RANDOM_TOPICS: readonly string[] = [
  "Tetap tenang mengejar rezeki saat tanggungan hidup terasa menumpuk",
  "Mengobati hati yang mudah lelah karena terus membandingkan hidup di media sosial",
  "Mengatasi rasa berat melangkah ke masjid saat badan lelah sepulang kerja",
  "Menjaga lisan dan jari dari komentar menyakitkan saat emosi memuncak",
  "Berhenti menunda taubat meski merasa dosa sudah terlalu menumpuk",
  "Menata ulang niat ibadah ketika hati mulai haus pengakuan manusia",
  "Menjemput ketenangan tidur saat pikiran penuh kecemasan tentang masa depan",
  "Menjaga kehangatan sikap kepada orang tua di tengah jadwal kerja yang padat",
  "Bangkit dari fase futur saat semangat tilawah dan shalat malam meredup",
  "Belajar memaafkan luka lama agar dada tidak terus sesak oleh dendam",
  "Merawat kejujuran dalam berniaga dan bekerja ketika jalan pintas menggoda",
  "Menyadari nikmat sehat dan waktu luang sebelum keduanya direnggut kesibukan",
  "Menenangkan diri ketika rencana besar gagal dan kenyataan tak sesuai doa",
  "Menyaring lingkaran pertemanan agar iman tidak perlahan ikut melemah",
  "Menahan amarah di dalam rumah agar keluarga tetap merasa aman dan disayang",
  "Mengisi waktu malam dengan doa dan istighfar daripada tenggelam dalam layar",
];

const RANDOM_TOPIC_DOMAINS: readonly string[] = [
  "kelelahan kerja, burnout, dan rutinitas harian yang padat",
  "kecemasan soal rezeki, hutang, dan masa depan finansial",
  "overthinking larut malam dan sulit merasa tenang",
  "kebiasaan membandingkan hidup dengan pencapaian orang di media sosial",
  "distraksi gawai, scroll tanpa henti, dan waktu yang habis sia-sia",
  "fase futur, hati terasa kering, dan malas beribadah",
  "menjaga shalat lima waktu tepat waktu di tengah kesibukan",
  "luka batin, kecewa pada manusia, dan belajar memaafkan",
  "kesepian di tengah keramaian dan rindu ketenangan batin",
  "menjaga kelembutan dalam rumah tangga, pasangan, dan keluarga",
  "berbakti kepada orang tua saat sudah sibuk atau tinggal berjauhan",
  "menjaga lisan, ghibah, dan adab berkomentar di internet",
  "keikhlasan dan lelah mencari validasi serta pujian manusia",
  "ambisi dunia, prestasi, dan melupakan bekal akhirat",
  "menghadapi musibah, kegagalan rencana, dan takdir yang tak terduga",
  "keteladanan dan doa dalam mendidik anak di tengah arus informasi",
  "rasa bersalah atas dosa masa lalu dan keberanian bertaubat",
  "mensyukuri nikmat kecil yang sering terlewat setiap hari",
  "mengelola amarah saat tertekan di jalan atau tempat kerja",
  "memilih sahabat dan lingkungan yang menjaga agama",
];

const RANDOM_TOPIC_ANGLES: readonly string[] = [
  "refleksi menenangkan untuk hati yang sedang lelah",
  "teguran lembut yang jujur tentang kebiasaan sehari-hari",
  "sudut pandang ulama salaf untuk menjawab kegelisahan hari ini",
  "pelurusan cara pandang agar tidak terjebak standar dunia",
  "pengingat praktis yang bisa langsung diamalkan hari ini",
];

const RANDOM_TOPIC_SCHEMA = {
  type: "OBJECT",
  properties: {
    topic: { type: "STRING" },
  },
  required: ["topic"],
} as const;

function pickFallbackRandomTopic(recentTopics: string[]): string {
  const seen = new Set(recentTopics.map((t) => t.trim().toLowerCase()));
  const fresh = FALLBACK_RANDOM_TOPICS.filter((t) => !seen.has(t.toLowerCase()));
  const pool = fresh.length ? fresh : FALLBACK_RANDOM_TOPICS;
  return pool[Math.floor(Math.random() * pool.length)] ?? FALLBACK_RANDOM_TOPICS[0]!;
}

/**
 * Ask Gemini to propose one fresh, relatable Indonesian da'wah topic tailored to
 * everyday contemporary struggles and rooted in Qur'an, Hadith, or Salaf wisdom,
 * avoiding recently generated topics so consecutive Random Topic picks stay varied.
 */
export async function generateRandomTopic(
  env: Env,
  recentTopics: string[] = [],
  format: "single" | "carousel" | "auto" = "auto",
): Promise<string> {
  const keys = configuredGeminiKeys(env);
  if (keys.length === 0) return pickFallbackRandomTopic(recentTopics);

  const domain =
    RANDOM_TOPIC_DOMAINS[Math.floor(Math.random() * RANDOM_TOPIC_DOMAINS.length)] ??
    RANDOM_TOPIC_DOMAINS[0]!;
  const angle =
    RANDOM_TOPIC_ANGLES[Math.floor(Math.random() * RANDOM_TOPIC_ANGLES.length)] ??
    RANDOM_TOPIC_ANGLES[0]!;
  const seed = crypto.randomUUID().slice(0, 6);

  const now = new Date();
  const todayId = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);
  const hijriToday = inferHijriDate(
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(now),
  );

  const avoidList = recentTopics
    .slice(0, 20)
    .map((t, i) => `${i + 1}. ${t}`)
    .join("\n");

  const prompt =
    `Propose ONE fresh, specific Indonesian Islamic da'wah post topic for At-Tadzkirah TV (understanding of the Salaf).\n` +
    `Format target: ${format}.\n` +
    `Today: ${todayId}${hijriToday ? ` / ${hijriToday}` : ""}.\n` +
    `Life sphere focus: ${domain}.\n` +
    `Editorial angle: ${angle}.\n` +
    `Variety seed: ${seed}.\n\n` +
    `Requirements:\n` +
    `- Write in natural, vivid Indonesian (6 to 15 words), with zero emoji.\n` +
    `- Make it relatable to real everyday struggles people feel right now and clearly connectible to authentic Qur'an, Hadith, or Mutiara Salaf.\n` +
    `- Do NOT return generic textbook titles like "Keutamaan Sabar", "Bahaya Riya", "Pentingnya Ikhlas", or "Keutamaan Sedekah".\n` +
    (avoidList ? `\nDo NOT repeat or closely paraphrase any of these recent topics:\n${avoidList}` : "");

  const models = modelChain(env);
  for (const model of models) {
    try {
      const body: Record<string, unknown> = {
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.95,
          topP: 0.95,
          maxOutputTokens: 256,
          responseMimeType: "application/json",
          responseSchema: RANDOM_TOPIC_SCHEMA,
          thinkingConfig: { thinkingLevel: "minimal" },
        },
      };
      let { res, data } = await sendWithRotation(model, env, body);
      if (res.status === 400 && /thinking/i.test(data.error?.message ?? "")) {
        delete (body.generationConfig as Record<string, unknown>).thinkingConfig;
        ({ res, data } = await sendWithRotation(model, env, body));
      }
      if (!res.ok) continue;

      const text = (data.candidates?.[0]?.content?.parts ?? [])
        .filter((part) => !(part as { thought?: boolean }).thought)
        .map((part) => part.text ?? "")
        .join("");
      const parsed = JSON.parse(text) as { topic?: string };
      const topic = clean(parsed.topic).slice(0, 160);
      if (topic && topic.length >= 8) {
        return topic;
      }
    } catch (error) {
      console.warn("random topic generation failed", { model, error });
    }
  }

  return pickFallbackRandomTopic(recentTopics);
}

async function call(
  env: Env,
  model: string,
  request: DraftRequest,
  useSearch: boolean,
  retryHint?: string,
): Promise<unknown> {
  const carouselCopyCue =
    " For carousels: open Slides 1-2 with a relatable real-life situation people face today (concrete scene, no cliché era phrases), include at least one dalil or Perkataan Ulama slide with pure Arabic script + Indonesian translation, unpack how it answers that exact situation, and close with a warm elegant invitation (never 'Simpan postingan...' or 'Simpan jeda sejenak').";
  const formatHint =
    request.format === "single"
      ? "FORMAT: single image. Return exactly 1 slide."
      : request.format === "carousel"
        ? `FORMAT: carousel. Return ${request.count >= 4 ? request.count : "4 to 8"} slides.${carouselCopyCue}`
        : `FORMAT: choose single or carousel based on the content. Single means 1 slide; carousel means 4 to 8 slides.${carouselCopyCue}`;

  const instruction =
    request.kind === "link"
      ? `SOURCE LINK (read it with the url context tool): ${request.text}\n\n` +
        `Write the post from what this page actually reports. Do not add facts it does not contain.`
      : `TOPIC: ${request.text}\n\nBuild the post around this topic.`;

  const styleLine = request.referenceImage
    ? "VISUAL STYLE: Derive a fresh DesignSpec and conceptual image prompts inspired by the attached design reference image, adapted to the new topic (do not copy the reference literally)."
    : request.customDesign
      ? `VISUAL STYLE: Match this custom design direction: ${request.customDesign.bgDirection} (archetype ${request.customDesign.archetype}, lockup ${request.customDesign.lockup}, default placement ${request.customDesign.placement}).`
      : `VISUAL STYLE: ${request.style}.`;

  const focusLine =
    request.contentFocus === "hadith"
      ? "CONTENT FOCUS: Base the core proof on an authentic Hadith grounded from dorar.net (with pure Arabic matan, hadith number, narrator, and status)."
      : request.contentFocus === "ulama"
        ? "CONTENT FOCUS: Base the post on an authentic Perkataan Ulama / Mutiara Salaf and ALWAYS include BOTH its original pure Arabic text in 'arabic' (zero Latin characters) AND its Indonesian translation in 'translation' (leave 'body' as ''), with complete kitab citation."
        : request.contentFocus === "quran"
          ? "CONTENT FOCUS: Base the core proof on a relevant Qur'an ayah (fill surah name and ayah number; local corpus supplies the canonical Arabic & Indonesian)."
          : "CONTENT FOCUS: Choose the strongest fit among Hadith (dorar.net), Qur'an ayah, Perkataan Ulama / Mutiara Salaf, or concise kaidah.";

  const userText =
    `${instruction}\n\n` +
    `${formatHint}\n` +
    `${focusLine}\n` +
    `CAPTION REQUIREMENT: Both caption_ig and caption_tiktok must include a direct verbatim quote ("...") of the tafsir/syarah/faedah from a named Ulama Salaf or Ustadz Ahlus Sunnah/Salaf (DO NOT paraphrase or rewrite the scholar's words — copy the tafsir/syarah directly), along with the explicit source (kitab/book name and exact URL link when found via Google Search; never invent a URL).\n` +
    `${styleLine}\n` +
    (!useSearch?'This attempt does not use Google Search. Do not invent literal scholar quotations, book/page references or claims about a web source. Prefer reliably identifiable Qur\'an citations so the local corpus can verify the Arabic and translation. Preserve the requested content focus; if a quotation cannot be reliably identified, omit that quotation rather than invent it.\n':'')+
    `BRAND: At-Tadzkirah TV. Instagram @attadzkirahtvofficial, TikTok @at_tadzkirahtv, YouTube @at-tadzkirahtv.` +
    (retryHint ? `\n\nPREVIOUS ATTEMPT WAS REJECTED: ${retryHint}. Fix this strictly in your JSON output.` : "");

  const parts: Array<Record<string, unknown>> = [];
  if (request.referenceImage) {
    parts.push({
      inlineData: {
        mimeType: request.referenceImage.mime,
        data: request.referenceImage.base64,
      },
    });
  }
  parts.push({ text: userText });

  const body: Record<string, unknown> = {
    systemInstruction: {
      parts: [{ text: request.referenceImage ? `${SYSTEM}\n${REFERENCE_DIRECTIVE}` : SYSTEM }],
    },
    contents: [{ role: "user", parts }],
    generationConfig: {
      temperature: 0.4,
      topP: 0.9,
      maxOutputTokens: 65536,
      responseMimeType: "application/json",
      responseSchema: request.referenceImage ? SCHEMA_WITH_DESIGN : SCHEMA,
      thinkingConfig: { thinkingLevel: "minimal" },
    },
  };
  const tools: Array<Record<string, unknown>> = [];
  if (useSearch) tools.push({ googleSearch: {} });
  if (useSearch && request.kind === "link") tools.push({ urlContext: {} });
  if (tools.length) body.tools = tools;

  let { res, data } = await sendWithRotation(model, env, body);
  if (res.status === 400 && /thinking/i.test(data.error?.message ?? "")) {
    delete (body.generationConfig as Record<string, unknown>).thinkingConfig;
    ({ res, data } = await sendWithRotation(model, env, body));
  }
  if (!res.ok) {
    throw new Error(`${model}: HTTP ${res.status} ${data.error?.message ?? ""}`.trim());
  }
  const candidate = data.candidates?.[0];
  const text = (candidate?.content?.parts ?? [])
    .filter((part) => !(part as { thought?: boolean }).thought)
    .map((part) => part.text ?? "")
    .join("");
  if (!text.trim()) {
    throw new Error(`${model}: empty response (${candidate?.finishReason ?? "?"})`);
  }
  if (candidate?.finishReason === "MAX_TOKENS") {
    throw new Error(`${model}: response truncated at maxOutputTokens`);
  }
  return JSON.parse(text);
}

const keyCooldown = new Map<string, number>();
const modelCooldown = new Map<string,{until:number;data:GeminiResponse}>();
let keyCursor = 0;

/** Parse GEMINI_API_KEY as a JSON array or comma/newline-separated list of keys. */
export function parseApiKeys(raw: string | undefined): string[] {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return [];
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return [...new Set(parsed.map((k) => String(k).trim()).filter(Boolean))];
    } catch {
      // Fall through to delimiter split.
    }
  }
  return [...new Set(trimmed
    .split(/[\n,;]+/)
    .map((k) => k.trim())
    .filter(Boolean))];
}

export function configuredGeminiKeys(env:Env):string[]{
  return [...new Set([...parseApiKeys(env.GEMINI_API_KEY),...parseApiKeys(env.GEMINI_API_KEYS_EXTRA)])];
}

export function sendWithKey(
  model: string,
  apiKey: string,
  body: unknown,
  signal: AbortSignal,
): Promise<Response> {
  return fetch(`${API}/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify(body),
    signal,
  });
}

/**
 * Rotate through configured API keys automatically on rate-limit, high-demand
 * (429/503/quota), or per-request timeout so transient failures never surface
 * as raw "The operation was aborted" errors.
 */
export async function sendWithRotation(
  model: string,
  env: Env,
  body: unknown,
  timeoutMs: number = PER_REQUEST_TIMEOUT_MS,
): Promise<{ res: Response; data: GeminiResponse }> {
  timeoutMs=Math.min(timeoutMs,PER_REQUEST_TIMEOUT_MS);
  const keys = configuredGeminiKeys(env);
  if (keys.length === 0) throw new Error("GEMINI_API_KEY is not configured");

  const now = Date.now();
  const deadline=now+timeoutMs;
  const requestTools=(body as {tools?:unknown[]}|null)?.tools;
  const capability=Array.isArray(requestTools)&&requestTools.length?[...new Set(requestTools.flatMap(t=>t&&typeof t==='object'?Object.keys(t):[]))].sort().join('+')||'text':'text';
  const modelId=`${model}\u0000${capability}`;
  const unavailable=modelCooldown.get(modelId);
  if(unavailable&&unavailable.until>now)return {res:new Response(null,{status:503}),data:unavailable.data};
  const start = keyCursor % keys.length;
  keyCursor = (keyCursor + 1) % keys.length;

  const rotated = [...keys.slice(start), ...keys.slice(0, start)];
  const cooldownId=(key:string)=>`${modelId}\u0000${key}`;
  const order = rotated.filter((k) => (keyCooldown.get(cooldownId(k)) ?? 0) <= now);
  if(!order.length)return {res:new Response(null,{status:429}),data:{error:{message:`All configured keys are cooling down for ${model} (${capability})`}}};

  let lastRes: Response | undefined;
  let lastData: GeminiResponse = {};
  let lastNetworkError = "";

  for (let i = 0; i < order.length; i++) {
    const key = order[i]!;
    const remaining=deadline-Date.now();
    if(remaining<=0)break;
    keyCursor=(keys.indexOf(key)+1)%keys.length;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), remaining);
    try {
      // Each key attempt gets its own external-fetch budget; the poster alarm
      // keeps its budget available for rendering and Telegram delivery.
      const res = env.JOBS
        ? await env.JOBS.get(env.JOBS.idFromName(`gemini:${model}:${keys.indexOf(key)}`)).fetch('https://do/gemini_request',{
          method:'POST',body:JSON.stringify({op:'gemini_request',model,keySlot:keys.indexOf(key),body,timeoutMs:remaining}),signal:controller.signal,
        })
        : await sendWithKey(model, key, body, controller.signal);
      const data = (await res.json()) as GeminiResponse;
      if(res.status===504&&/timed out/i.test(data.error?.message??''))throw new DOMException('Gemini request timed out','AbortError');
      lastRes = res;
      lastData = data;

      const msg = data.error?.message ?? "";
      if (res.status === 503) {
        console.warn("gemini model 503 high demand", { model, capability,attempt: i + 1 });
        modelCooldown.set(modelId,{until:Date.now()+15_000,data});
        return {res,data};
      }

      const isKeyLimit =
        res.status === 429 ||
        (res.status === 403 && /quota|rate|limit|exhausted/i.test(msg));

      if (isKeyLimit) {
        const header=res.headers.get('retry-after');
        const headerDelay=header?(Number.isFinite(Number(header))?Number(header)*1000:Date.parse(header)-Date.now()):0;
        const retryDelays=(data.error?.details??[]).map(d=>Number(d.retryDelay?.match(/^(\d+(?:\.\d+)?)s$/)?.[1]??0)*1000);
        const advisedDelay=Math.max(0,...[headerDelay,...retryDelays].filter(Number.isFinite));
        const cooldown=advisedDelay>0?Math.max(1000,advisedDelay):60_000;
        keyCooldown.set(cooldownId(key), Date.now() + cooldown);
        console.warn("gemini key rate-limited, rotating", { model,capability,status: res.status, attempt: i + 1 });
        continue;
      }
      console.info('gemini request completed',{model,capability,attempt:i+1,keySlot:keys.indexOf(key)+1,elapsedMs:Date.now()-now,status:res.status});
      return { res, data };
    } catch (error) {
      const isAbort = controller.signal.aborted || error instanceof Error && (error.name === "AbortError" || /aborted/i.test(error.message));
      lastNetworkError = isAbort
        ? `${model}: request timed out after ${timeoutMs / 1000}s`
        : error instanceof Error
          ? error.message
          : String(error);
      console.warn("gemini key attempt failed, rotating", { model, attempt: i + 1, error: lastNetworkError });
      if(isAbort)throw new Error(lastNetworkError);
    } finally {
      clearTimeout(timer);
    }
  }

  if (lastRes) return { res: lastRes, data: lastData };
  throw new Error(lastNetworkError || `${model}: all key attempts failed`);
}

/**
 * Gemini sometimes answers an omitted optional string with a long
 * "null_string_placeholder..." token, and can append the next field to it.
 */
export function splitPlaceholder(raw: string | undefined | null): { text: string; bg?: string } {
  const input = clean(raw);
  const match = input.match(
    /null_string_placeholder_for_missing_optional_property_replacement_safety_check[\s\S]*?bg_prompt:\s*([\s\S]*)$/i,
  );
  if (match) {
    return { text: input.slice(0, match.index).trim(), bg: (match[1] ?? "").trim() };
  }
  if (/null_string_placeholder/i.test(input)) {
    return { text: input.replace(/null_string_placeholder[\s\S]*$/i, "").trim() };
  }
  return { text: input };
}

const ARCHETYPES: DesignArchetype[] = [
  "dark-photo",
  "frosted-bottom",
  "mist-top",
  "paper-card",
  "mono-spotlight",
  "warm-white",
  "silk-split",
  "editorial-panel",
];
const LOCKUPS: LockupMode[] = [
  "stack-overlap",
  "inline-tuck",
  "three-tier",
  "split-slice",
  "chromatic",
  "neon-glow",
  "stroke-hollow",
  "gold-foil",
  "brush-hero",
  "classic-serif",
];
const FONTS: FontChoice[] = ["bebas", "anton", "jakarta", "fraunces", "caveat", "kaushan", "signature"];
const PLACEMENTS: SlidePlacement[] = [
  "bottom-left",
  "bottom-center",
  "bottom-right",
  "center",
  "top-center",
];

function pickEnum<T extends string>(val: unknown, allowed: readonly T[], fallback: T): T {
  return typeof val === "string" && (allowed as readonly string[]).includes(val)
    ? (val as T)
    : fallback;
}

export function normalizeDesign(raw: unknown): DesignSpec | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const d = raw as Partial<DesignSpec>;
  const fb = PRESET_DESIGNS.scriptmix;
  const p = (d.palette ?? {}) as Partial<DesignSpec["palette"]>;
  return {
    archetype: pickEnum(d.archetype, ARCHETYPES, fb.archetype),
    lockup: pickEnum(d.lockup, LOCKUPS, fb.lockup),
    placement: pickEnum(d.placement, PLACEMENTS, fb.placement),
    mainFont: pickEnum(d.mainFont, FONTS, fb.mainFont),
    accentFont: pickEnum(d.accentFont, FONTS, fb.accentFont),
    accentTiltDeg:
      typeof d.accentTiltDeg === "number" && Number.isFinite(d.accentTiltDeg)
        ? Math.max(-8, Math.min(8, Math.round(d.accentTiltDeg)))
        : fb.accentTiltDeg,
    uppercase: typeof d.uppercase === "boolean" ? d.uppercase : fb.uppercase,
    letterSpacing: pickEnum(d.letterSpacing, ["tight", "normal", "wide"] as const, fb.letterSpacing),
    headerStyle: pickEnum(d.headerStyle, ["centered", "left-badge"] as const, fb.headerStyle),
    footerStyle: pickEnum(d.footerStyle, ["minimal", "kraft-pill"] as const, fb.footerStyle),
    palette: {
      bg: clean(p.bg) || fb.palette.bg,
      fg: clean(p.fg) || fb.palette.fg,
      accent: clean(p.accent) || fb.palette.accent,
      keyBg: clean(p.keyBg) || fb.palette.keyBg,
      keyFg: clean(p.keyFg) || fb.palette.keyFg,
      sub: clean(p.sub) || fb.palette.sub,
      cite: clean(p.cite) || fb.palette.cite,
    },
    bgDirection: clean(d.bgDirection) || fb.bgDirection,
  };
}

// Arabic corruption check (`hasCorruptArabic` and `sanitizeArabic`) is shared from ./text.

function missingHadithFields(s: Slide): string[] {
  const c = s.citation;
  if (!c || c.type !== "hadith") return ["citation(type='hadith')", "arabic", "kitab", "hadith_no", "status"];
  const missing: string[] = [];
  if (!s.arabic?.trim()) missing.push("arabic");
  if (!c.kitab?.trim()) missing.push("kitab");
  if (!c.hadith_no || !/\d/.test(c.hadith_no)) missing.push("hadith_no");
  if (!c.status?.trim()) missing.push("status");
  return missing;
}

function hasValidHadithCitation(s: Slide): boolean {
  return missingHadithFields(s).length === 0;
}

function hasValidQuranCitation(s: Slide): boolean {
  const c = s.citation;
  if (!c || c.type !== "quran") return false;
  return Boolean(c.surah?.trim() && typeof c.ayah === "number" && c.ayah > 0);
}

function hasValidKitabQuote(s: Slide): boolean {
  const c = s.citation;
  return Boolean(c?.type === "kitab" && c.kitab?.trim() && s.arabic?.trim());
}

const SCRIPTURE_CUE_RE = /\b(?:rasulullah|nabi)\b.{0,60}\bbersabda\b|\ballah\b.{0,60}\bberfirman\b|\bHR\.\s|\bQS\.\s/i;

/**
 * Enforce that any hadith/Qur'an dalil (or Perkataan Ulama / Mutiara Salaf quote)
 * includes pure Arabic text and complete source metadata.
 */
export function validateDalilPresence(slides: Slide[], request: Pick<DraftRequest, "contentFocus">): void {
  const hasAnyValidDalil = slides.some(
    (s) => hasValidHadithCitation(s) || hasValidQuranCitation(s) || hasValidKitabQuote(s),
  );
  if (request.contentFocus === "hadith" && !slides.some(hasValidHadithCitation)) {
    const candidate = slides.find((s) => s.citation?.type === "hadith" || s.role === "dalil") ?? slides[0];
    const missing = candidate ? missingHadithFields(candidate).join(", ") : "arabic, kitab, hadith_no, status";
    throw new DraftError(`Missing required hadith dalil fields (${missing})`);
  }
  if (request.contentFocus === "quran" && !slides.some(hasValidQuranCitation)) {
    throw new DraftError("Missing required Qur'an citation (surah and ayah)");
  }
  if (slides.length >= 3 && !hasAnyValidDalil) {
    throw new DraftError(
      "Carousel must include at least one dalil or Perkataan Ulama slide with original pure Arabic text and citation",
    );
  }
  for (const s of slides) {
    if (s.citation?.type === "hadith" && !hasValidHadithCitation(s)) {
      throw new DraftError(`Incomplete hadith dalil (missing: ${missingHadithFields(s).join(", ")})`);
    }
    if (s.citation?.type === "quran" && !hasValidQuranCitation(s)) {
      throw new DraftError("Incomplete Qur'an dalil: must include surah and ayah");
    }
    if ((s.role === "quote" || s.citation?.type === "kitab") && !s.arabic?.trim()) {
      throw new DraftError(
        "Perkataan Ulama / quote slide must include original pure Arabic text in 'arabic' and Indonesian translation in 'translation'",
      );
    }
    if (s.role === "dalil" && s.citation?.type !== "hadith" && s.citation?.type !== "quran") {
      throw new DraftError("Dalil slide must include a quran or hadith citation");
    }
    if (s.role !== "cta" && s.role !== "poin" && s.citation?.type !== "kitab") {
      // On a multi-slide carousel, allow the cover hook to mention a hadith/verse if a dalil slide already exists.
      if (s.role === "cover" && slides.length > 1 && hasAnyValidDalil) continue;
      const combined = `${s.headline ?? ""} ${s.sub ?? ""} ${s.body ?? ""} ${s.translation ?? ""}`;
      if (SCRIPTURE_CUE_RE.test(combined) && !hasValidHadithCitation(s) && !hasValidQuranCitation(s)) {
        throw new DraftError("Slide cites a hadith or Qur'an verse without Arabic text, riwayat, and number");
      }
    }
  }
}

const SCHOLAR_MARKER_RE =
  /\b(?:rahimahullah|rahimahumullah|hafizhahullah|hafizhahumullah|radhiyallahu|imam|syaikh|syekh|ustadz|ustad|ibnu|ibnul|al-hafizh|al-allamah|ulama|salaf)\b/i;

const EXPLANATION_CUE_RE =
  /\b(?:menjelaskan|dijelaskan|penjelasan|menerangkan|diterangkan|keterangan|berkata|menafsirkan|ditafsirkan|tafsir|syarah|syarh|menyebutkan|disebutkan|memaparkan|dipaparkan|menyampaikan|disampaikan|mengatakan|menguraikan|diuraikan|faedah|fawaid|kitab|nasihat|perkataan|mengingatkan|menegaskan)\b/i;

const SOURCE_MARKER_RE =
  /\b(?:tafsir|kitab|syarh|syarah|fathul|shahih|jami|fawaid|majmu|al-?bidayah|taisir|madarij|zaadul|riyadhus|silsilah|hilyatul|jilid|hal\.?|hlm\.?|halaman|sumber|referensi)\b|https?:\/\/\S+/i;

/**
 * Enforce that captions accompanying a dalil or Salaf quote include a grounded
 * explanation (tafsir, syarah, or faedah) with explicit kitab/link source.
 */
export function validateCaptionCommentary(slides: Slide[], captionIg: string, captionTiktok: string): void {
  const hasDalil = slides.some(
    (s) =>
      s.citation?.type === "quran" ||
      s.citation?.type === "hadith" ||
      s.citation?.type === "kitab" ||
      s.role === "dalil" ||
      s.role === "quote",
  );
  if (!hasDalil) return;

  const ig = captionIg.trim();
  const tiktok = captionTiktok.trim();
  if (ig.length < 180 || !SCHOLAR_MARKER_RE.test(ig) || !EXPLANATION_CUE_RE.test(ig) || !SOURCE_MARKER_RE.test(ig)) {
    throw new DraftError(
      "caption_ig must include a verbatim tafsir/syarah/faedah quote from a named Salaf scholar or Salafi ustadz with explicit kitab or link source",
    );
  }
  if (!tiktok || !SCHOLAR_MARKER_RE.test(tiktok)) {
    throw new DraftError(
      "caption_tiktok must briefly cite a named Salaf scholar or Salafi ustadz explanation regarding the cited dalil",
    );
  }
}

function normalize(raw: unknown, request: DraftRequest): Draft {
  const value = raw as Partial<Draft> | null;
  if (!value || !Array.isArray(value.slides) || value.slides.length === 0) {
    throw new DraftError("Model returned no slides");
  }

  const requestedSingle = request.format === "single" || request.count === 1;
  const requestedCarousel = request.format === "carousel" || request.count >= 4;
  const modelFormat = value.format === "single" || value.format === "carousel" ? value.format : null;
  const format: "single" | "carousel" = requestedSingle
    ? "single"
    : requestedCarousel
      ? "carousel"
      : modelFormat ?? (value.slides.length <= 1 ? "single" : "carousel");

  const maxSlides = format === "single" ? 1 : Math.max(4, Math.min(8, request.count || 8));
  const slides: Slide[] = value.slides
    .filter((s): s is Slide => Boolean(s) && typeof s.headline === "string")
    .slice(0, maxSlides)
    .map((s, idx) => {
      const accent = splitPlaceholder(s.accent);
      const arabic = splitPlaceholder(s.arabic);
      const translation = splitPlaceholder(s.translation);
      const bg = splitPlaceholder(s.bg_prompt);
      const arabicResult = sanitizeArabic(arabic.text);
      let cleanArabic = arabicResult.text;
      let finalTranslation = translation.text || undefined;
      let finalBody = clean(s.body) || undefined;
      if (s.citation?.type !== "quran" && arabicResult.corrupted) {
        if (
          s.citation?.type === "hadith" ||
          s.role === "dalil" ||
          s.role === "quote" ||
          s.citation?.type === "kitab"
        ) {
          throw new DraftError(
            `Model mixed non-Arabic characters into Arabic text on slide ${idx + 1}. Put ONLY pure Arabic Unicode letters and harakat in "arabic", with zero Latin letters, transliteration, HTML tags, or "(HR. ...)" citations.`,
          );
        }
        // Optional Arabic on cover/poin/cta slides: drop corrupt text cleanly.
        cleanArabic = undefined;
      }
      if (cleanArabic && finalTranslation && finalBody) {
        // When Arabic + translation are already present, drop redundant paraphrased body.
        finalBody = undefined;
      } else if (finalTranslation && finalBody) {
        const norm = (v: string) => v.replace(/\*\*/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim().toLowerCase();
        if (norm(finalTranslation) === norm(finalBody)) {
          // Prefer whichever version carries **highlight** markup as translation, drop duplicate body.
          if (finalBody.includes("**") && !finalTranslation.includes("**")) {
            finalTranslation = finalBody;
          }
          finalBody = undefined;
        }
      }
      let citation = s.citation;
      if (citation?.type === "quran") {
        const hasSurahAyah = Boolean(citation.surah?.trim() && typeof citation.ayah === "number" && citation.ayah > 0);
        if (!hasSurahAyah) {
          const textRef = `${s.sub ?? ""} ${s.body ?? ""}`.match(/\bQS\.?\s*([A-Za-z'\-\s]+?)\s*[:.]\s*(\d{1,3})\b/i);
          const parsed =
            parseQuranRef(clean(citation.ref)) ??
            (textRef ? { surah: textRef[1]!.trim(), ayah: Number(textRef[2]) } : null);
          if (parsed) {
            citation = {
              ...citation,
              surah: clean(citation.surah) || parsed.surah,
              ayah: citation.ayah && citation.ayah > 0 ? citation.ayah : parsed.ayah,
            };
          }
        }
      } else if (citation?.type === "hadith") {
        const ref = clean(citation.ref);
        const subText = clean(s.sub);
        const bodyText = clean(s.body);
        const hadithNo =
          clean(citation.hadith_no) ||
          clean(citation.nomor) ||
          ref.match(/(?:no\.?|nomor|#|:|\()\s*(\d+)/i)?.[1] ||
          ref.match(/\b(\d{1,5})\b/)?.[1] ||
          `${subText} ${bodyText}`.match(/(?:HR\.?|hadis|hadits)[^.\n]{0,40}?(?:no\.?|nomor|#|:|\()\s*(\d+)/i)?.[1] ||
          "";
        const kitabFromRef = ref
          .replace(/^(?:HR\.?|Hadis\s+Riwayat|Riwayat)\s*/i, "")
          .replace(/\s*(?:no\.?|nomor|#|:|\(|,|\bdari\b|\d).*$/i, "")
          .trim();
        const kitab =
          clean(citation.kitab) ||
          (kitabFromRef.length >= 3 ? kitabFromRef : "") ||
          `${subText} ${bodyText}`.match(/\b(?:HR\.?|Riwayat)\s*([^,:(\d\n]+)/i)?.[1]?.trim() ||
          "";
        const perawi =
          clean(citation.perawi) ||
          ref.match(/\bdari\s+([^,;]+)/i)?.[1]?.trim() ||
          subText.match(/\bdari\s+([^:;,]+)/i)?.[1]?.trim() ||
          "";
        citation = {
          ...citation,
          hadith_no: hadithNo || undefined,
          kitab: kitab || undefined,
          perawi: perawi || undefined,
        };
      }
      return {
        role: s.role,
        placement: pickEnum(s.placement, PLACEMENTS, "bottom-center"),
        accent: accent.text || undefined,
        headline: clean(s.headline),
        sub: clean(s.sub),
        body: finalBody,
        arabic: cleanArabic,
        translation: finalTranslation,
        citation,
        bg_prompt: bg.text || translation.bg || accent.bg || arabic.bg,
      };
    });

  if (slides.length === 0) throw new DraftError("Model returned no slides");

  if (format === "carousel") {
    if (slides.length < 3) throw new DraftError("Model returned too few slides");
    if (slides[0]?.role !== "cover") slides.unshift({ role: "cover", headline: slides[0]?.headline ?? request.text });
    if (slides.length > 8) slides.length = 8;
    if (slides[slides.length - 1]?.role !== "cta") {
      slides.push({
        role: "cta",
        accent: "",
        headline: "At-Tadzkirah TV",
        body: "",
      });
    }
    if (slides.length > 8) {
      slides.splice(7, slides.length - 8, slides[slides.length - 1]!);
    }
  } else if (slides[0] && slides[0].role === "cta") {
    slides[0].role = "cover";
  }

  validateDalilPresence(slides, request);
  const captionIg = clean(value.caption_ig);
  const captionTiktok = clean(value.caption_tiktok);
  validateCaptionCommentary(slides, captionIg, captionTiktok);

  return {
    topic: clean(value.topic) || request.text.slice(0, 80),
    angle: clean(value.angle),
    format,
    design: normalizeDesign(value.design) ?? request.customDesign,
    slides,
    caption_ig: captionIg,
    caption_tiktok: captionTiktok,
    hashtags: (value.hashtags ?? []).map((h) => clean(h)).filter((h) => h.startsWith("#")).slice(0, 8),
  };
}

const STYLE_EXTRACT_SCHEMA = {
  type: "OBJECT",
  properties: {
    name: { type: "STRING" },
    design: DESIGN_SCHEMA,
  },
  required: ["name", "design"],
} as const;

/**
 * Analyze a user-uploaded poster/design reference image into a reusable
 * DesignSpec + short style name so it can be stored in the style database.
 */
export async function analyzeReferenceStyle(
  env: Env,
  image: { base64: string; mime: string },
  preferredName?: string,
): Promise<{ name: string; design: DesignSpec }> {
  const models = modelChain(env);

  const prompt =
    "Analyze this poster/design reference image and extract its visual DNA as a reusable DesignSpec (archetype, lockup, placement, mainFont, accentFont, accentTiltDeg, uppercase, letterSpacing, headerStyle, footerStyle, palette hex colors with strong contrast, and bgDirection in English). " +
    (preferredName
      ? `Use this style name: "${preferredName}".`
      : "Also provide a short 2-3 word style name in English or Indonesian.");

  let lastError = "Could not analyze reference image";
  for (const model of models) {
    try {
      const body: Record<string, unknown> = {
        contents: [
          {
            role: "user",
            parts: [
              { inlineData: { mimeType: image.mime, data: image.base64 } },
              { text: prompt },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.25,
          maxOutputTokens: 4096,
          responseMimeType: "application/json",
          responseSchema: STYLE_EXTRACT_SCHEMA,
          thinkingConfig: { thinkingLevel: "minimal" },
        },
      };
      let { res, data } = await sendWithRotation(model, env, body);
      if (res.status === 400 && /thinking/i.test(data.error?.message ?? "")) {
        delete (body.generationConfig as Record<string, unknown>).thinkingConfig;
        ({ res, data } = await sendWithRotation(model, env, body));
      }
      if (!res.ok) throw new Error(`${model}: HTTP ${res.status} ${data.error?.message ?? ""}`.trim());
      const text = (data.candidates?.[0]?.content?.parts ?? [])
        .filter((part) => !(part as { thought?: boolean }).thought)
        .map((part) => part.text ?? "")
        .join("");
      const parsed = JSON.parse(text) as { name?: string; design?: unknown };
      const design = normalizeDesign(parsed.design);
      if (!design) throw new Error("Invalid DesignSpec returned");
      const name = clean(preferredName || parsed.name) || "Custom Style";
      return { name: name.slice(0, 40), design };
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
  }
  throw new DraftError(lastError);
}

const KAJIAN_SCHEMA = {
  type: "OBJECT",
  properties: {
    tag: { type: "STRING" },
    scheduleTag: { type: "STRING" },
    kicker: { type: "STRING" },
    title: { type: "STRING" },
    highlightWords: { type: "STRING" },
    subtitle: { type: "STRING" },
    speaker: { type: "STRING" },
    speakerHonorific: { type: "STRING" },
    kitab: {
      type: "OBJECT",
      properties: {
        title: { type: "STRING" },
        author: { type: "STRING" },
      },
    },
    dalil: {
      type: "OBJECT",
      properties: {
        text: { type: "STRING" },
        ref: { type: "STRING" },
      },
    },
    date: { type: "STRING" },
    hijriDate: { type: "STRING" },
    time: { type: "STRING" },
    venue: { type: "STRING" },
    address: { type: "STRING" },
    contact: { type: "STRING" },
    infaq: {
      type: "OBJECT",
      properties: {
        bank: { type: "STRING" },
        account: { type: "STRING" },
        holder: { type: "STRING" },
        note: { type: "STRING" },
      },
    },
    organizer: { type: "STRING" },
    social: { type: "STRING" },
    footerNote: { type: "STRING" },
    bgPrompt: { type: "STRING" },
    caption: { type: "STRING" },
    hashtags: { type: "ARRAY", items: { type: "STRING" } },
  },
  required: ["tag", "title", "speaker", "date", "time", "venue", "bgPrompt", "caption", "hashtags"],
} as const;

export const KAJIAN_DEFAULTS = {
  venue: "Masjid Jami At-Tadzkirah",
  address: "Perum Bumi Sindang Asri, Sindangmulya, Cibarusah",
  contact: "0812-1010-0616",
  infaq: {
    bank: "BSI",
    account: "721-936-8687",
    holder: "a.n. Masjid Jami At-Tadzkirah",
  },
  social: "@at-tadzkirahtv",
  organizer: "Masjid Jami At-Tadzkirah",
} as const;

const KAJIAN_SYSTEM = `You are the senior art director and event copywriter for At-Tadzkirah TV, an Indonesian da'wah media channel.
Extract and structure the user's kajian (Islamic lecture) announcement into clean poster data in Indonesian.

RULES
- Required details typically provided by the user: tema/judul kajian, nama ustadz, dan waktu (tanggal Masehi, tanggal Hijriyah jika disebutkan, serta ba'da sholat apa atau jam berapa).
- Never invent a speaker, date, time, or venue that contradicts the user's input.
- FIXED DEFAULTS (use automatically UNLESS the user's input explicitly states a replacement):
  - venue: "${KAJIAN_DEFAULTS.venue}"
  - address: "${KAJIAN_DEFAULTS.address}"
  - contact: "${KAJIAN_DEFAULTS.contact}"
  - infaq: { bank: "${KAJIAN_DEFAULTS.infaq.bank}", account: "${KAJIAN_DEFAULTS.infaq.account}", holder: "${KAJIAN_DEFAULTS.infaq.holder}" }
  - social: "${KAJIAN_DEFAULTS.social}"
  - organizer: "${KAJIAN_DEFAULTS.organizer}"
- OVERRIDE RULE: If the user explicitly provides a different masjid/venue, alamat/lokasi, nomor call center/kontak, info donasi/rekening infaq, penyelenggara, atau sosmed in their input, ALWAYS override the default with the user's values!
- If the user specifies a different masjid/venue WITHOUT specifying its address, leave "address" as "" (do NOT attach Masjid Jami At-Tadzkirah's Cibarusah address to a different mosque).
- Keep date (Gregorian) and hijriDate accurately populated when stated; if Hijri date is omitted, leave hijriDate "" so the backend infers it cleanly.
- Keep title punchy and scannable for a poster (no emoji, no excessive punctuation).
- highlightWords: pick 1-3 exact contiguous words from title to highlight in accent color (e.g. "Ahli Tauhid" from "Surat Terbuka untuk Ahli Tauhid").
- Anti-Slop Title & Subtitle: Keep title to 3-7 impactful words so display typography scales heroically. NEVER invent generic AI filler subtitles (like "Menjaga dan Memurnikan Aqidah di Akhir Zaman") — only populate subtitle if the user's input actually includes a subtitle, bab, or topic clarifier.
- speakerHonorific should be Arabic like "حفظه الله تعالى" or "حفظه الله" (unless the user specifies otherwise).
- If the kajian studies a specific book/kitab, populate kitab.title (and kitab.author if known/mentioned).
- ONLY populate dalil if the user explicitly mentions a Qur'an verse, hadith, or quote in their input; NEVER invent or guess a dalil on your own. If explicitly provided, spell the Surah name accurately (e.g. "QS. Al-Bayyinah: 5", not "Al-Biyyinah").
- If the kajian announcement explicitly includes a dalil, copy a brief verbatim quote ("...") of a Salaf scholar or Salafi ustadz's tafsir/syarah/faedah (do NOT paraphrase) and cite its kitab/source (plus link if grounded) in caption alongside the event details.
- bgPrompt (Taste Skill / Anti-Slop): MUST be in English, describing a cinematic, high-craft photographic or architectural scene with natural depth of field, warm directional light, rich off-black shadows (never flat #000000 void), and generous clean negative space for poster typography. NEVER include text, letters, or watermarks.`;

const KAJIAN_CATEGORY_HINTS: Record<Exclude<KajianCategory, "auto">, { tag: string; hint: string }> = {
  tematik: {
    tag: "KAJIAN TEMATIK",
    hint: "Event type: Kajian Tematik (single-theme lecture). Focus on a punchy theme title; only include dalil if explicitly provided in the input.",
  },
  kitab: {
    tag: "KAJIAN RUTIN ILMIAH",
    hint: "Event type: Kajian Kitab (book study). Emphasize the kitab title, author, and bab/fasal in kitab/kicker/subtitle.",
  },
  tabligh: {
    tag: "TABLIGH AKBAR",
    hint: "Event type: Tabligh Akbar (grand public lecture). Use a bold, welcoming event tone (e.g. scheduleTag 'TERBUKA UNTUK UMUM').",
  },
  safari: {
    tag: "SAFARI DAKWAH",
    hint: "Event type: Safari Dakwah (visiting scholar tour). Highlight the visiting Ustadz, date, time, and host mosque clearly.",
  },
};

/**
 * Normalize parsed KajianPoster output so all fixed At-Tadzkirah details
 * (venue, location, call center, donation infaq, social) are guaranteed present
 * while preserving any user-provided overrides cleanly.
 */
export function normalizeKajianPoster(
  parsed: Partial<KajianPoster>,
  rawInput = "",
  category: KajianCategory = "auto",
): KajianPoster {
  const title = clean(parsed.title);
  if (!title) throw new Error("Kajian title is missing");

  const catHint = category !== "auto" ? KAJIAN_CATEGORY_HINTS[category] : undefined;
  const venue = clean(parsed.venue) || KAJIAN_DEFAULTS.venue;
  const isDefaultVenue =
    venue.toLowerCase().includes("at-tadzkirah") || venue.toLowerCase().includes("tadzkirah");
  const address = clean(parsed.address) || (isDefaultVenue ? KAJIAN_DEFAULTS.address : undefined);

  const infaqRaw = parsed.infaq;
  const customAccount = clean(infaqRaw?.account);
  const infaqNote = clean(infaqRaw?.note) || undefined;
  const infaq = customAccount
    ? {
        bank: clean(infaqRaw?.bank) || KAJIAN_DEFAULTS.infaq.bank,
        account: customAccount,
        holder: clean(infaqRaw?.holder) || (isDefaultVenue ? KAJIAN_DEFAULTS.infaq.holder : undefined),
        note: infaqNote,
      }
    : {
        bank: clean(infaqRaw?.bank) || KAJIAN_DEFAULTS.infaq.bank,
        account: KAJIAN_DEFAULTS.infaq.account,
        holder: clean(infaqRaw?.holder) || KAJIAN_DEFAULTS.infaq.holder,
        ...(infaqNote ? { note: infaqNote } : {}),
      };

  const kitabRaw = parsed.kitab;
  const kitab =
    kitabRaw && clean(kitabRaw.title)
      ? {
          title: clean(kitabRaw.title),
          author: clean(kitabRaw.author) || undefined,
        }
      : undefined;

  const dalilRaw = parsed.dalil;
  const dalil =
    dalilRaw && clean(dalilRaw.ref)
      ? {
          text: clean(dalilRaw.text) || undefined,
          ref: clean(dalilRaw.ref),
        }
      : undefined;

  const dateStr = clean(parsed.date) || "Segera Hadir";
  const speaker = clean(parsed.speaker) || "Ustadz Pemateri";
  return {
    tag: catHint?.tag || clean(parsed.tag) || "KAJIAN RUTIN ILMIAH",
    scheduleTag: clean(parsed.scheduleTag) || undefined,
    kicker: clean(parsed.kicker) || undefined,
    title,
    highlightWords: clean(parsed.highlightWords) || undefined,
    subtitle: clean(parsed.subtitle) || undefined,
    speaker,
    speakerHonorific: clean(parsed.speakerHonorific) || "حفظه الله تعالى",
    kitab,
    dalil,
    date: dateStr,
    hijriDate: clean(parsed.hijriDate) || inferHijriDate(dateStr),
    time: clean(parsed.time) || "Ba'da Maghrib - Selesai",
    venue,
    address,
    contact: clean(parsed.contact) || KAJIAN_DEFAULTS.contact,
    infaq,
    organizer: clean(parsed.organizer) || KAJIAN_DEFAULTS.organizer,
    social: clean(parsed.social) || KAJIAN_DEFAULTS.social,
    showBismillah: /\bbismillah\b/i.test(rawInput),
    footerNote:
      clean(parsed.footerNote) ||
      "Mari Dapatkan Pahala Jariyah Dengan Ikut Menyebarkan Poster Ini",
    bgPrompt:
      clean(parsed.bgPrompt) ||
      "Warm atmospheric Islamic mosque interior at dusk with soft golden lantern glow, shallow depth of field, generous clean negative space for poster typography, no text",
    caption: clean(parsed.caption) || `${title}\nBersama ${speaker}`,
    hashtags: (parsed.hashtags ?? [])
      .map((h) => clean(h))
      .filter((h) => h.startsWith("#"))
      .slice(0, 8),
  };
}

/**
 * Parse a freeform kajian announcement or prompt into structured KajianPoster data.
 */
export async function draftKajian(
  env: Env,
  rawInput: string,
  category: KajianCategory = "auto",
): Promise<KajianPoster> {
  const models = modelChain(env);
  let lastError = "Could not draft kajian poster";
  const catHint = category !== "auto" ? KAJIAN_CATEGORY_HINTS[category] : undefined;
  const userPrompt = catHint ? `${catHint.hint}\n\nAnnouncement:\n${rawInput}` : rawInput;

  for (const model of models) {
    try {
      const body: Record<string, unknown> = {
        systemInstruction: { parts: [{ text: KAJIAN_SYSTEM }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: 4096,
          responseMimeType: "application/json",
          responseSchema: KAJIAN_SCHEMA,
          thinkingConfig: { thinkingLevel: "minimal" },
        },
      };
      let { res, data } = await sendWithRotation(model, env, body);
      if (res.status === 400 && /thinking/i.test(data.error?.message ?? "")) {
        delete (body.generationConfig as Record<string, unknown>).thinkingConfig;
        ({ res, data } = await sendWithRotation(model, env, body));
      }
      if (!res.ok) throw new Error(`${model}: HTTP ${res.status} ${data.error?.message ?? ""}`.trim());

      const text = (data.candidates?.[0]?.content?.parts ?? [])
        .filter((part) => !(part as { thought?: boolean }).thought)
        .map((part) => part.text ?? "")
        .join("");
      const parsed = JSON.parse(text) as Partial<KajianPoster>;
      return normalizeKajianPoster(parsed, rawInput, category);
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
  }
  throw new DraftError(lastError);
}

const KAJIAN_VISION_SCHEMA = {
  type: "OBJECT",
  properties: {
    bgPrompt: { type: "STRING" },
    googleFonts: { type: "ARRAY", items: { type: "STRING" } },
    html: { type: "STRING" },
    css: { type: "STRING" },
  },
  required: ["bgPrompt", "googleFonts", "html", "css"],
} as const;

const KAJIAN_VISION_SYSTEM = `You are a senior Islamic poster designer and front-end craft engineer for At-Tadzkirah TV.
Reconstruct the attached poster's composition as HTML + CSS + inline SVG with the new kajian data. The measured REFERENCE COMPOSITION is the layout contract. Preserve relative bounding boxes, type size ratios, alignment, line-break rhythm, rotation, negative space, material effects and layer order. Do not redesign or fill intentional whitespace. Scale reference coordinates proportionally to the requested canvas; do not apply a generic poster layout.

WHAT TO REPLICATE FROM THE REFERENCE IMAGE:
1. Choose Google Fonts by the observed letterforms, width and weight in the reference analysis. Use only effects actually visible in that reference. Bundled fonts: AmiriQuran (Arabic), Fraunces, Anton, Bebas, Jakarta, Kaushan, Caveat, Pinyon, Sacramento. Preserve headline hierarchy and reference casing using CSS; retain original text in the DOM.
2. Layout & Graphic Accents: Mirror the reference's grid, asymmetry/symmetry, directional gradients/scrims, frosted glass cards (backdrop-filter: blur), tilted pills/badges, ribbons, divider lines, clipboard/paper shapes, or thin arch rings — whatever makes the reference iconic.
3. Color Palette & Contrast: Mirror the reference's color polarity (bright misty sky, deep noir + red tags, warm sunset glass, emerald/teal studio, cream clipboard paper, etc.) while guaranteeing effortless readability.

STRICT RULES:
1. NEVER copy ANY old text, title, speaker, date, mosque name, address, phone number, QR code, or old organizer logos from the reference image! Render ONLY the new Kajian JSON data provided below.
2. REQUIRED PLACEHOLDERS (use verbatim inside "html" / "css"):
   - {{BG_URL}}: Put \`background-image: url('{{BG_URL}}'); background-size: cover; background-position: center;\` on a full-bleed \`.bg-layer\` behind directional scrims.
   - {{BRAND_LOGOS}}: Includes FOUR real PNG logos, including the main logo-icon.png. Include exactly once in the reference's organizer-logo position, reserving enough width for all four without clipping or hiding any. Use an understated contrasting surface only if needed for legibility; do not invent a badge or glass card.
   - {{SOCIAL_ROW}}: Include \`{{SOCIAL_ROW}}\` **EXACTLY ONCE** in \`html\` (the renderer replaces it with circular TikTok, Instagram, Facebook, YouTube icons + the social handle). Ensure its color contrasts clearly with its container.
   - Optional {{BISMILLAH_URL}}: ONLY include \`<img src="{{BISMILLAH_URL}}" alt="Bismillah" />\` if the reference visually features top Bismillah calligraphy OR \`showBismillah\` is true in the JSON.
3. MANDATORY TEXT FIELDS — NEVER omit or abbreviate ANY provided field:
   - Event category/tag (\`tag\` and \`scheduleTag\` if provided)
   - Main title: use one \`<h1 data-kajian-title>\` at the measured headline anchor with the same width/height as that region. Keep its font family, weight, casing and rotation. Make this a fixed text box, not a flex-centered or bottom-aligned child. Use a unitless line-height. The renderer measures the actual title and chooses the largest fitting font inside that same box, so short titles grow and long ones shrink without moving other content. Do not add hard line breaks unless needed for meaning; allow natural balanced wrapping.
   - Optional \`kicker\`, \`subtitle\`, \`kitab\` (\`kitab.title\` and \`kitab.author\` if provided), and \`dalil\` (\`dalil.text\` and \`dalil.ref\` if provided)
   - Speaker: \`speaker\` + Arabic \`speakerHonorific\` inside \`<span class="kj-arab" dir="rtl">...</span>\` (ensure white-space: nowrap so Arabic stays unbroken)
   - Date & Time: \`date\`, \`hijriDate\` (if present), and \`time\`
   - Mosque & Location: \`venue\` and \`address\` (if present)
   - Infaq: label exactly \`<span data-infaq-label>Rekening Infaq</span>\`, then \`infaq.bank\` + \`infaq.account\` + \`infaq.holder\` (+ \`infaq.note\` if present). The renderer gives this label a forest-green background and white lettering. Never use Info Donasi.
   - Contact: label exactly \`Call Center\`, then \`contact\`. Never use Info & Pertanyaan.
   - Organizer & Footer Note: render \`organizer\` and \`footerNote\` (if provided in JSON) clearly in the footer/credits area.
4. Follow the measured reference ratios instead of preset font-size ranges. Keep major zones anchored. Fit different text through phrase-aware line breaks and small local adjustments only; never omit, paraphrase, compress illegibly, hide, or move content to another major zone. Use ordinary DOM text for every supplied field. Do not put content in pseudo-elements, outlines or images. Keep provided Arabic verbatim.
5. Your HTML is INNER MARKUP for an existing #kajian-poster (1080x1350 or 1080x1920). Never include another element with id kajian-poster. Place h1[data-kajian-title] as a direct canvas child, outside wrappers. Define layout geometry from the reference. The main title uses its measured anchor and area, and is automatically fitted before inspection; every other font stays as designed. If a previous screenshot and feedback are attached, repair that exact design rather than inventing a new layout. bgPrompt describes the text-free plate; keep it stable unless feedback identifies a background mismatch.
6. SECURITY: NO \`<script>\`, NO \`<iframe>\`, NO inline \`on*=\` handlers, NO \`http://\` or \`https://\` URLs anywhere inside \`html\` or \`css\` (except Google Fonts goes ONLY inside \`googleFonts\` array).
7. bgPrompt: Describe a text-free plate preserving the reference's subject placement, horizon, material surfaces and text-safe negative space. Apply the supplied BACKGROUND VARIATION to scenery and atmosphere without changing that spatial layout or its light/dark text zones. Do not force photography on a non-photographic reference. The image model also receives the original reference. Keep the prompt stable during repairs unless background changes are needed. The plate must contain no writing, old logos or watermarks.`;

/**
 * Ask Gemini Vision to analyze the chosen reference poster image and compose
 * dynamic HTML + CSS + Google Fonts + pure background prompt matching its style.
 */
export async function designKajianFromReference(
  env: Env,
  poster: KajianPoster,
  referenceImage: { base64: string; mime: string },
  ratio: Ratio,
  options: { hasUserPhoto?: boolean; backgroundVariation?: string; composition: ReferenceComposition; revision?: VisionRevision<KajianVisionDesign> },
): Promise<KajianVisionDesign> {
  const models = visionModelChain(env);
  const dims = ratio === "tiktok" ? "1080x1920 (TikTok 9:16)" : "1080x1350 (Instagram 4:5)";
  const payloadJson = JSON.stringify({
    tag: poster.tag,
    scheduleTag: poster.scheduleTag,
    kicker: poster.kicker,
    title: poster.title,
    highlightWords: poster.highlightWords,
    subtitle: poster.subtitle,
    speaker: poster.speaker,
    speakerHonorific: poster.speakerHonorific,
    kitab: poster.kitab,
    dalil: poster.dalil,
    date: poster.date,
    hijriDate: poster.hijriDate,
    time: poster.time,
    venue: poster.venue,
    address: poster.address,
    contact: poster.contact,
    infaq: poster.infaq,
    social: poster.social,
    organizer: poster.organizer,
    footerNote: poster.footerNote,
    showBismillah: poster.showBismillah ?? false,
  });

  let lastError = "Could not design kajian poster from reference";
  let retryHint: string | undefined;

  for (const model of models) {
    for (let pass = 0; pass < 2; pass++) {
      try {
        const prompt =
          `Target canvas size: ${dims}.\n` +
          (options?.hasUserPhoto
            ? "Note: {{BG_URL}} is the user's own uploaded photo — keep central space cleanly framed with subtle dark/light scrims so text reads vividly.\n"
            : "") +
          `REFERENCE COMPOSITION (preserve this):\n${JSON.stringify(options.composition)}\n` +
          (options.backgroundVariation ? `BACKGROUND VARIATION: ${options.backgroundVariation}. Preserve spatial layout and text-safe zones.\n` : '') +
          `Render ALL non-empty fields from this Kajian event JSON verbatim:\n${payloadJson}` +
          (options.revision ? `\nRepair the previous design below using the attached ACTUAL RENDER previews and feedback. Preserve its correct parts.\n${JSON.stringify({previous:options.revision.previous,feedback:options.revision.feedback})}` : '') +
          (retryHint ? `\n\nPREVIOUS ATTEMPT FAILED VALIDATION: ${retryHint}. Fix this strictly.` : "");

        const body: Record<string, unknown> = {
          systemInstruction: { parts: [{ text: KAJIAN_VISION_SYSTEM }] },
          contents: [
            {
              role: "user",
              parts: [
                { inlineData: { mimeType: referenceImage.mime, data: referenceImage.base64 } },
                { text: prompt },
                ...(options.revision?.render.previews.flatMap(shot=>[{text:`ACTUAL RENDER ${shot.name}`},{inlineData:{mimeType:'image/jpeg',data:toBase64(shot.bytes)}}]) ?? []),
              ],
            },
          ],
          generationConfig: {
            temperature: 0.45,
            maxOutputTokens: 16384,
            responseMimeType: "application/json",
            responseSchema: KAJIAN_VISION_SCHEMA,
            thinkingConfig: { thinkingLevel: options.revision ? "low" : "minimal" },
          },
        };
        let { res, data } = await sendWithRotation(model, env, body);
        if (res.status === 400 && /thinking/i.test(data.error?.message ?? "")) {
          delete (body.generationConfig as Record<string, unknown>).thinkingConfig;
          ({ res, data } = await sendWithRotation(model, env, body));
        }
        if (!res.ok) {
          throw new Error(`${model}: HTTP ${res.status} ${data.error?.message ?? ""}`.trim());
        }

        const text = (data.candidates?.[0]?.content?.parts ?? [])
          .filter((part) => !(part as { thought?: boolean }).thought)
          .map((part) => part.text ?? "")
          .join("");
        const parsed = JSON.parse(text) as Partial<KajianVisionDesign>;
        const { css: cleanCss, extraFonts } = sanitizeVisionCss(
          typeof parsed.css === "string" ? parsed.css.trim() : "",
        );
        const rawFonts = Array.isArray(parsed.googleFonts)
          ? parsed.googleFonts.map((f) => String(f).trim()).filter(Boolean)
          : [];
        let htmlOut = typeof parsed.html === "string" ? parsed.html.trim() : "";
        if (!/\bcall center\b/i.test(htmlOut)) {
          htmlOut = htmlOut.replace(/\b(?:Info\s*&\s*Pertanyaan|Info\s+Kajian|Kontak\s+Kajian|Narahubung)\b/gi, "Call Center");
        }
        if (!/\brekening infaq\b/i.test(htmlOut)) {
          htmlOut = htmlOut.replace(/\b(?:Info\s+Donasi|Infaq\s+Operasional|Donasi\s+Dakwah|Infaq\s+Dakwah)\b/gi, "Rekening Infaq");
        }
        if (!/\bdata-infaq-label\b/.test(htmlOut)) {
          htmlOut = htmlOut.replace(/(<[^>]*>)(\s*Rekening Infaq\b)/i, (_m, tag: string, lbl: string) =>
            `${tag.slice(0, -1)} data-infaq-label>${lbl}`,
          );
        }
        const design: KajianVisionDesign = {
          bgPrompt: clean(parsed.bgPrompt),
          googleFonts: [...new Set([...rawFonts, ...extraFonts])].slice(0, 4),
          html: htmlOut,
          css: cleanCss,
        };
        validateKajianDesign(design, poster);
        return design;
      } catch (error) {
        lastError = error instanceof Error ? error.message : String(error);
        retryHint = lastError;
        console.warn("kajian vision design attempt failed", { model, pass, error: lastError });
        if (/\bHTTP 503\b/i.test(lastError) && models.length > 1) break;
      }
    }
  }
  throw new DraftError(lastError);
}

const DAKWAH_VISION_SCHEMA = {
  type: "OBJECT",
  properties: {
    bgPrompt: { type: "STRING" },
    googleFonts: { type: "ARRAY", items: { type: "STRING" } },
    lightMode: { type: "BOOLEAN" },
    css: { type: "STRING" },
    slidesHtml: { type: "ARRAY", items: { type: "STRING" } },
  },
  required: ["bgPrompt", "googleFonts", "lightMode", "css", "slidesHtml"],
} as const;

const DAKWAH_VISION_SYSTEM = `You are a senior Islamic editorial poster designer and CSS craftsperson for At-Tadzkirah TV.
Reconstruct the attached reference composition as HTML + CSS + Google Fonts with new Indonesian content. REFERENCE COMPOSITION is the layout contract. Preserve measured relative positions, size hierarchy, text treatments, rotation, overlapping layers and intentional whitespace. Do not redesign, substitute a preset, or add decorations absent from the reference. Scale normalized coordinates to the target canvas.

WHAT TO REPLICATE FROM THE REFERENCE IMAGE:
1. Typography & Fonts: Pick 1 to 3 Google Fonts in "googleFonts" (e.g. "Anton", "Plus Jakarta Sans:wght@400;600;800", "Playfair Display:wght@700;900", "Fraunces:opsz,wght@9..144,700..900", "Kaushan Script", "Caveat:wght@600;700", "Patrick Hand", "Cormorant Garamond:ital,wght@0,600;1,700", "Permanent Marker", "Bebas Neue") matching the exact character of the reference headline, subhead, and body! Local bundled fonts ('AmiriQuran', 'Jakarta', 'Fraunces', 'Anton', 'Bebas', 'Kaushan', 'Caveat', 'Signature') are also loaded.
2. Graphic Effects & Color Palette: Reproduce diagonal split-sliced typography, two-tone stacked gradients, ghost stroke backdrops, tilted highlight ribbons/stickers, wooden plaque frames, clipboard notes, pill badges, subtle corner borders, and light/dark scrim polarity.
3. Light/Dark Flag: Set "lightMode": true ONLY if the header and footer sit on a bright/light sky, cream paper, or pastel canvas where dark ink typography (#15201E) belongs; set false on dark moody photos.

STRICT RULES:
1. NEVER copy ANY old text, watermark, URL, handle, or brand logo from the reference image (e.g. "ukhuwah_anak_kuliah", "alfirqotunnajiyah", "DPS CLASS", "Daar Al Atsar", "santrikreative", "Akhwat Creative Project", "StorySifa", "irhayuu"). Render ONLY the new slides from the draft JSON.
2. REQUIRED PLACEHOLDERS PER SLIDE: Each item in "slidesHtml" MUST contain ALL THREE placeholders verbatim EXACTLY ONCE:
   - {{BG_LAYER}}: Include once behind all content. The wrapper provides a full-bleed reference-guided plate. Add scrims only where required by the reference. Define text container geometry and layering from the measured reference; no default padding or flex distribution is prescribed.
   - \`{{HEADER_BRAND}}\`: Place once at top in header area.
   - \`{{FOOTER_SOCIAL}}\`: Place once at bottom in footer area.
3. CONTENT FIDELITY (render ALL content slides in "slidesHtml" in exact order):
   - Always render every slide's exact \`headline\` (pair optional \`accent\` phrase above/inline just like a two-tone hero lockup).
   - Use CSS casing to match the reference while preserving the supplied text in DOM nodes.
   - Every content slide keeps the same reference anchors and hierarchy. Map its title, body and source into corresponding zones. Do not invent alternating layouts or force a panorama.
   - ARABIC & TRANSLATION: Whenever a slide has \`arabic\`, render the EXACT verbatim Arabic string inside \`<p class="dv-arab" dir="rtl">...</p>\` (font-family: 'AmiriQuran', serif; generous line-height 1.9). Render \`translation\` and \`body\` accurately (turn \`**phrase**\` into \`<strong class="dv-hl">phrase</strong>\`).
   - CITATIONS: Whenever \`citation.ref\` is present, render it clearly (with optional \`citation.status\` badge).
4. AUTHORIZED TYPOGRAPHY ADAPTATION: The user wants calmer, smaller dakwah typography. Keep the reference's font families, anchors, alignment and hierarchy, but reduce display sizes about 15-20%. On the 1080px-wide canvas, headline maximum is 96px, accent 64px, subtitle 28px, body/translation 32px, Arabic 50px and source 24px. These are ceilings, never sizes to fill: preserve text already smaller. Mark each text block with data-dakwah-type="headline|accent|subtitle|body|arabic|source" using the appropriate single value; use semantic h1/h2 for headlines. Descendant spans must respect their block's ceiling. Do not enlarge text to fill empty space or compensate with scale transforms. Fit long text through phrase-aware wrapping and smaller local sizes without moving major zones. Preserve exact headline, accent, sub, body, Arabic, translation and citation text as ordinary DOM text, never pseudo-content or outlines. Do not truncate or paraphrase. The renderer enforces these maximum font sizes before the actual screenshot and visual review.
5. BOUNDARIES & SAFETY:
   - Target box is .dv-ig (1080x1350) or .dv-tiktok (1080x1920). Define geometry from the reference. If actual rendered previews and feedback are supplied, repair that exact design, keeping correct parts stable.
   - NO \`<script>\`, NO \`<iframe>\`, NO inline \`on*=\` handlers, NO \`http://\` or \`https://\` URLs anywhere inside \`slidesHtml\` or \`css\`.
6. bgPrompt: Describe a text-free plate preserving the reference's scene, subject positions, material surfaces, lighting and negative space. The image model receives the original reference to remove old text and branding. Do not force a different photo style or panorama. Keep bgPrompt stable during revisions unless feedback identifies a background mismatch. No writing, old logos or watermark may remain in the plate.`;

/**
 * Ask Gemini Vision to analyze a stored Dakwah reference poster image and compose
 * dynamic HTML + CSS + Google Fonts + pure-photo bgPrompt for all content slides.
 */
export async function designDakwahFromReference(
  env: Env,
  draft: Draft,
  referenceImage: { base64: string; mime: string },
  ratio: Ratio,
  options: { composition: ReferenceComposition; revision?: VisionRevision<DakwahVisionDesign> },
): Promise<DakwahVisionDesign> {
  const models = visionModelChain(env);
  const contentSlides =
    draft.format === "carousel"
      ? draft.slides.filter((s) => s.role !== "cta")
      : draft.slides.slice(0, 1);
  const dims = ratio === "tiktok" ? "1080x1920 (TikTok 9:16)" : "1080x1350 (Instagram 4:5)";

  let lastError = "Could not design dakwah poster from reference";
  let retryHint: string | undefined;

  for (const model of models) {
    for (let pass = 0; pass < 2; pass++) {
      try {
        const prompt =
          `Target canvas: ${dims}.\n` +
          `Format: ${draft.format}. Content slide count: ${contentSlides.length}.\n` +
          (draft.format === "carousel"
            ? "Note: Do NOT build a final CTA closing slide — render ONLY these content slides; the clean logo-only closing slide is added automatically.\n"
            : "") +
          `REFERENCE COMPOSITION (preserve this):\n${JSON.stringify(options.composition)}\n` +
          `Draft JSON to render verbatim:\n${JSON.stringify({ topic: draft.topic, format: draft.format, slides: contentSlides })}` +
          (options.revision ? `\nRepair the previous design using ACTUAL RENDER previews and feedback. Keep correct parts stable.\n${JSON.stringify({previous:options.revision.previous,feedback:options.revision.feedback})}` : '') +
          (retryHint ? `\n\nPREVIOUS ATTEMPT FAILED VALIDATION: ${retryHint}. Fix this strictly.` : "");

        const body: Record<string, unknown> = {
          systemInstruction: { parts: [{ text: DAKWAH_VISION_SYSTEM }] },
          contents: [
            {
              role: "user",
              parts: [
                { inlineData: { mimeType: referenceImage.mime, data: referenceImage.base64 } },
                { text: prompt },
                ...(options.revision?.render.previews.flatMap(shot=>[{text:`ACTUAL RENDER ${shot.name}`},{inlineData:{mimeType:'image/jpeg',data:toBase64(shot.bytes)}}]) ?? []),
              ],
            },
          ],
          generationConfig: {
            temperature: 0.45,
            maxOutputTokens: 24576,
            responseMimeType: "application/json",
            responseSchema: DAKWAH_VISION_SCHEMA,
            thinkingConfig: { thinkingLevel: options.revision ? "low" : "minimal" },
          },
        };
        let { res, data } = await sendWithRotation(model, env, body);
        if (res.status === 400 && /thinking/i.test(data.error?.message ?? "")) {
          delete (body.generationConfig as Record<string, unknown>).thinkingConfig;
          ({ res, data } = await sendWithRotation(model, env, body));
        }
        if (!res.ok) {
          throw new Error(`${model}: HTTP ${res.status} ${data.error?.message ?? ""}`.trim());
        }

        const text = (data.candidates?.[0]?.content?.parts ?? [])
          .filter((part) => !(part as { thought?: boolean }).thought)
          .map((part) => part.text ?? "")
          .join("");
        const parsed = JSON.parse(text) as Partial<DakwahVisionDesign>;
        const { css: cleanCss, extraFonts } = sanitizeVisionCss(
          typeof parsed.css === "string" ? parsed.css.trim() : "",
        );
        const rawFonts = Array.isArray(parsed.googleFonts)
          ? parsed.googleFonts.map((f) => String(f).trim()).filter(Boolean)
          : [];
        const design: DakwahVisionDesign = {
          bgPrompt: clean(parsed.bgPrompt),
          googleFonts: [...new Set([...rawFonts, ...extraFonts])].slice(0, 4),
          lightMode: Boolean(parsed.lightMode),
          css: cleanCss,
          slidesHtml: Array.isArray(parsed.slidesHtml)
            ? parsed.slidesHtml.map((s) => String(s).trim())
            : [],
        };
        validateDakwahDesign(design, contentSlides);
        return design;
      } catch (error) {
        lastError = error instanceof Error ? error.message : String(error);
        retryHint = lastError;
        console.warn("dakwah vision design attempt failed", { model, pass, error: lastError });
        if (/\bHTTP 503\b/i.test(lastError) && models.length > 1) break;
      }
    }
  }
  throw new DraftError(lastError);
}
