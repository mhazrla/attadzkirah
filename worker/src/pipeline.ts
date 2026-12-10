import { asset, assetBase64, dataUrl, mimeOf, toBase64, type Env } from "./env";
import { designDakwahFromReference, designKajianFromReference, draftCarousel, draftKajian,configuredGeminiKeys } from "./gemini";
import { verifyDraft } from "./dalil";
import { analyzeReferenceComposition, describeReferencePlate, reviewReferenceRender, type ReferenceComposition } from './vision-ai';
import { runReferenceWorkflow } from './vision-workflow';
import { referenceAnchors, kajianTitleFit } from './vision-inspection';
import {isAIUnavailable,localDakwahDraft,localKajianPoster,withAIAvailabilityFallback,LOCAL_DAKWAH_STYLE,aiFailureLabel} from './capacity-fallback';
import { assembleDakwahVisionHtml, type DakwahVisionDesign } from "./dakwah-vision";
import {
  assembleKajianHtml,
  buildFallbackKajianDesign,
  KAJIAN_STYLE_LABELS,
  kajianReferenceAssetPath,
  pickKajianStyle,
  pickKajianBackground,
  type KajianVisionDesign,
} from "./kajian";
import { generateBackground, generateReferenceBackground, renderSlides, type BackgroundResult, type Shot } from "./render";
import { DAILY_CF_NEURON_LIMIT, type AiImageUsageState } from "./session";
import { BRAND, buildPage,classicContentValues } from "./slides";
import {
  dakwahReferenceAssetPath,
  isVisionStyleId,
  pickStyle,
  PRESET_DESIGNS,
  STYLE_IDS,
  STYLE_LABELS,
  STYLE_PROMPTS,
} from "./styles";
import { sendAlbum, sendDocumentBytes, sendMessage, editMessageText, downloadFile } from "./telegram";
import type { ClassicStyleId, CustomStyle, Draft, JobState, KajianPoster, KajianStyleId, Ratio, Slide, StyleId } from "./types";

export interface JobPatch {
  renderTemplate?: string;
  referenceComposition?: JobState['referenceComposition'];
  visionReview?: JobState['visionReview'];
  status?: JobState["status"];
  draft?: Draft;
  kajian?: KajianPoster;
  notes?: string[];
  error?: string;
  messageId?: number;
  updatedAt?: number;
  resolvedStyle?: JobState["resolvedStyle"];
  resolvedKajianStyle?: JobState["resolvedKajianStyle"];
}

let fontCache: {
  arabic: string;
  latin: string;
  display: string;
  condensed: string;
  impact: string;
  script: string;
  brush: string;
  hand: string;
  signature: string;
} | null = null;
let logoCache: { icon: string } | null = null;
let kajianLogoCache: { partners: string[]; bismillah: string } | null = null;

async function fonts(env: Env) {
  if (!fontCache) {
    const [arabic, latin, display, condensed, impact, script, brush, hand, signature] =
      await Promise.all([
        assetBase64(env, "/a/fonts/amiri-quran.woff2"),
        assetBase64(env, "/a/fonts/jakarta.woff2"),
        assetBase64(env, "/a/fonts/fraunces.woff2"),
        assetBase64(env, "/a/fonts/bebas.woff2"),
        assetBase64(env, "/a/fonts/anton.woff2"),
        assetBase64(env, "/a/fonts/pinyon.woff2"),
        assetBase64(env, "/a/fonts/kaushan.woff2"),
        assetBase64(env, "/a/fonts/caveat.woff2"),
        assetBase64(env, "/a/fonts/sacramento.woff2"),
      ]);
    fontCache = {
      arabic: dataUrl(arabic.base64, "font/woff2"),
      latin: dataUrl(latin.base64, "font/woff2"),
      display: dataUrl(display.base64, "font/woff2"),
      condensed: dataUrl(condensed.base64, "font/woff2"),
      impact: dataUrl(impact.base64, "font/woff2"),
      script: dataUrl(script.base64, "font/woff2"),
      brush: dataUrl(brush.base64, "font/woff2"),
      hand: dataUrl(hand.base64, "font/woff2"),
      signature: dataUrl(signature.base64, "font/woff2"),
    };
  }
  return fontCache;
}

async function logos(env: Env) {
  if (!logoCache) {
    const icon = await assetBase64(env, "/a/brand/logo-icon.png");
    logoCache = {
      icon: dataUrl(icon.base64, "image/png"),
    };
  }
  return logoCache;
}

async function kajianLogos(env: Env): Promise<{ partners: string[]; bismillah: string }> {
  if (!kajianLogoCache) {
    const [base, p1, p2, p3, bis] = await Promise.all([
      logos(env),
      assetBase64(env, "/a/brand/kajian-logo-1.png"),
      assetBase64(env, "/a/brand/kajian-logo-2.png"),
      assetBase64(env, "/a/brand/kajian-logo-3.png"),
      assetBase64(env, "/a/brand/bismillah-kufi.png"),
    ]);
    kajianLogoCache = {
      partners: [
        base.icon,
        dataUrl(p3.base64, "image/png"),
        dataUrl(p1.base64, "image/png"),
        dataUrl(p2.base64, "image/png"),
      ],
      bismillah: dataUrl(bis.base64, "image/png"),
    };
  }
  return kajianLogoCache;
}

async function assetBytes(
  env: Env,
  path: string,
): Promise<{ bytes: Uint8Array; base64: string; mime: string }> {
  const res = await asset(env, path);
  if (!res.ok) throw new Error(`Asset ${path} -> HTTP ${res.status}`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  const mime = res.headers.get("content-type") ?? mimeOf(path);
  return { bytes, base64: toBase64(bytes), mime };
}

const FALLBACK_BG_PROMPT: Record<ClassicStyleId, string> = {
  scriptmix:
    "dramatic night ocean horizon under starry sky, deep midnight blue and soft cyan rim light, calm dark lower half for typography",
  aurora:
    "dark forest night sky with glowing emerald teal aurora borealis and warm golden mist, luminous peaceful atmosphere",
  glitch:
    "dark moody Islamic archway silhouette in deep shadow, subtle cyan and magenta rim lighting, dramatic high-contrast charcoal atmosphere",
  sliced:
    "dramatic dark stone mosque corridor with single warm amber sunlight shaft, deep charcoal shadows, clean dark center",
  frosted:
    "bright sunlit Islamic courtyard with soft white marble arches and morning daylight, airy calm lower area",
  mist:
    "soft pale overcast sky above distant misty monochrome mountain ridges along the bottom edge, vast clean pale upper space",
  cardstock:
    "warm sunlit linen and natural oak desk backdrop, soft shallow depth of field, warm earthy tones",
  distressed:
    "moody misty forest path at dusk with warm golden sunlight beams piercing through dark trees, deep earthy shadows",
  spotlight:
    "high-contrast black and white macro photograph of an antique pocket watch and open book emerging from pure pitch-black shadow on the upper right, solid black lower-left",
  silk:
    "luminous warm champagne-gold draped silk fabric with soft sparkling golden bokeh in the upper half, airy warm glow",
  sepia:
    "warm sepia and amber sunset atmospheric mosque dome silhouette in the upper half fading smoothly into deep dark espresso brown below",
  rainyglass:
    "dark moody night city window covered in glistening raindrops, soft bokeh streetlights in deep charcoal shadow, calm dark atmosphere",
  tealleaf:
    "dark moody close-up tropical palm leaves with metallic teal highlights and deep black shadows, subtle bokeh particles",
  amberstreet:
    "moody rain-slicked night alley lit by glowing warm orange streetlights with a lone hooded silhouette walking away in the center",
};

const NEGATIVE =
  "no text, no letters, no words, no watermark, no logo, no people, no faces, no animals";

function slidePrompt(slide: Slide, style: StyleId, customMood?: string): string {
  const base = slide.bg_prompt?.trim();
  const prompt =
    base && base.length > 20
      ? base
      : isVisionStyleId(style)
        ? STYLE_PROMPTS[style]
        : FALLBACK_BG_PROMPT[style];
  const mood = customMood?.trim() || STYLE_PROMPTS[style];
  const withStyle = prompt.toLowerCase().includes(mood.toLowerCase().slice(0, 24))
    ? prompt
    : `${prompt}, ${mood}`;
  return /no text/i.test(withStyle) ? withStyle : `${withStyle}, ${NEGATIVE}`;
}

interface GeneratedBackgrounds {
  perSlide: Array<string | undefined>;
  cover?: string;
  dalil?: string;
  panoramic?: string;
  generated: number;
  total: number;
  errors: string[];
}

async function stockDakwahBg(env: Env, archetype: string): Promise<string | undefined> {
  const isLight =
    archetype === "warm-white" ||
    archetype === "frosted-bottom" ||
    archetype === "editorial-panel" ||
    archetype === "mist-top";
  const path = isLight ? "/a/kajian-bg/bg-4.jpg" : "/a/kajian-bg/bg-5.jpg";
  try {
    const res = await assetBase64(env, path);
    return dataUrl(res.base64, "image/jpeg");
  } catch {
    return undefined;
  }
}

/** Generate conceptual AI backgrounds (or one seamless panoramic scene for editorial carousels). */
interface JobImageStats {
  cfNeurons: number;
  cfCalls: number;
  hfCalls: number;
  exhausted: boolean;
}

async function recordAiImageUsage(
  env: Env,
  bg: Pick<BackgroundResult, "usage" | "cfExhausted">,
  jobStats: JobImageStats,
): Promise<void> {
  if (bg.usage?.provider === "cf") {
    jobStats.cfCalls += 1;
    jobStats.cfNeurons += bg.usage.neurons;
  } else if (bg.usage?.provider === "hf") {
    jobStats.hfCalls += 1;
  }
  if (bg.cfExhausted) jobStats.exhausted = true;

  if (!bg.usage && !bg.cfExhausted) return;
  try {
    if (!env.JOBS) return;
    const db = env.JOBS.get(env.JOBS.idFromName("global-styles"));
    await db.fetch("https://do/ai_usage_add", {
      method: "POST",
      body: JSON.stringify({
        op: "ai_usage_add",
        provider: bg.usage?.provider,
        neurons: bg.usage?.neurons ?? 0,
        exhausted: bg.cfExhausted === true,
      }),
    });
  } catch {
    // Ignore DO tracking failures (e.g. mocked env in unit tests)
  }
}

export async function formatAiImageUsageLine(env: Env, jobStats: JobImageStats): Promise<string> {
  let state: AiImageUsageState | null = null;
  try {
    if (env.JOBS) {
      const db = env.JOBS.get(env.JOBS.idFromName("global-styles"));
      const res = await db.fetch("https://do/ai_usage_get", {
        method: "POST",
        body: JSON.stringify({ op: "ai_usage_get" }),
      });
      if (res.ok) state = (await res.json()) as AiImageUsageState;
    }
  } catch {
    state = null;
  }

  const limit = DAILY_CF_NEURON_LIMIT;
  const used = state ? Math.max(state.cfNeuronsUsed, jobStats.cfNeurons) : jobStats.cfNeurons;
  const exhausted = Boolean(state?.exhausted || jobStats.exhausted || used >= limit);
  const clampedUsed = exhausted ? limit : Math.min(limit, used);
  const remaining = Math.max(0, limit - clampedUsed);
  const fmt = (n: number) => n.toLocaleString("id-ID");
  const jobNote = jobStats.cfNeurons > 0 ? ` (+${fmt(jobStats.cfNeurons)} job ini)` : "";
  const hfTotal = state ? Math.max(state.hfCalls, jobStats.hfCalls) : jobStats.hfCalls;
  const hfNote = hfTotal > 0 ? ` | HF fallback: ${hfTotal}x` : "";

  if (exhausted) {
    return `AI Gambar: habis ${fmt(limit)} / ${fmt(limit)} neuron${jobNote} | sisa 0 neuron (reset 00:00 UTC)${hfNote}`;
  }
  return `AI Gambar: terpakai ~${fmt(clampedUsed)} / ${fmt(limit)} neuron${jobNote} | sisa ~${fmt(remaining)} neuron (reset 00:00 UTC)${hfNote}`;
}

async function generateSlideBackgrounds(
  env: Env,
  draft: Draft,
  style: StyleId,
  jobStats: JobImageStats = { cfNeurons: 0, cfCalls: 0, hfCalls: 0, exhausted: false },
): Promise<GeneratedBackgrounds> {
  const customMood = draft.design?.bgDirection;
  const archetype =
    draft.design?.archetype ??
    (isVisionStyleId(style) ? PRESET_DESIGNS.scriptmix.archetype : PRESET_DESIGNS[style].archetype);
  const isPanoramic = draft.format === "carousel" && draft.slides.length > 1;

  if (isPanoramic) {
    const coverSlide = draft.slides.find((s) => s.role === "cover") ?? draft.slides[0]!;
    const panoPrompt = `${slidePrompt(coverSlide, style, customMood)}, wide seamless panoramic horizontal composition spanning smoothly from left to right, continuous horizon and atmospheric lighting, balanced calm negative space across the full width`;
    const pano = await generateBackground(env, panoPrompt, { width: 1536, height: 768 });
    const panoUrl = pano.dataUrl ?? (await stockDakwahBg(env, archetype));
    return {
      perSlide: draft.slides.map(() => panoUrl),
      cover: panoUrl,
      dalil: panoUrl,
      panoramic: panoUrl,
      generated: pano.dataUrl ? draft.slides.length : 0,
      total: draft.slides.length,
      errors: pano.error ? [`Panorama: ${pano.error}`] : [],
    };
  }

  const coverIndex = Math.max(0, draft.slides.findIndex((s) => s.role === "cover"));
  const dalilIndex = draft.slides.findIndex(
    (s, i) => i !== coverIndex && (s.role === "dalil" || s.role === "quote"),
  );
  const altIndex =
    dalilIndex >= 0
      ? dalilIndex
      : draft.format === "carousel" && draft.slides.length > 2
        ? Math.min(2, draft.slides.length - 1)
        : -1;

  // Cap AI background calls at 2 per carousel (cover + secondary) to conserve daily neurons.
  const targetIndices =
    draft.format === "carousel" && draft.slides.length > 2
      ? Array.from(new Set([coverIndex, ...(altIndex >= 0 && draft.slides[altIndex]?.role !== "cta" ? [altIndex] : [])]))
      : draft.slides.map((s, i) => (s.role === "cta" ? -1 : i)).filter((i) => i >= 0);

  const generatedByIndex = new Map<number, { dataUrl: string | null; error?: string }>();
  const fetched = await Promise.all(
    targetIndices.map(async (idx) => {
      const res = await generateBackground(env, slidePrompt(draft.slides[idx]!, style, customMood));
      await recordAiImageUsage(env, res, jobStats);
      return { idx, res };
    }),
  );
  for (const { idx, res } of fetched) generatedByIndex.set(idx, res);

  let coverUrl =
    generatedByIndex.get(coverIndex)?.dataUrl ??
    fetched.find((f) => f.res.dataUrl)?.res.dataUrl ??
    undefined;
  let dalilUrl =
    (altIndex >= 0 ? generatedByIndex.get(altIndex)?.dataUrl : undefined) ?? undefined;

  if (!coverUrl) {
    coverUrl = await stockDakwahBg(env, archetype);
  }
  if (!dalilUrl) dalilUrl = coverUrl;

  const perSlide = draft.slides.map((slide, i) => {
    const direct = generatedByIndex.get(i)?.dataUrl;
    if (direct) return direct;
    if (slide.role === "dalil" || slide.role === "quote") return dalilUrl;
    return coverUrl;
  });
  const errors = fetched
    .map(({ idx, res }) => (res.error ? `Slide ${idx + 1}: ${res.error}` : null))
    .filter((e): e is string => Boolean(e));

  return {
    perSlide,
    cover: coverUrl,
    dalil: dalilUrl,
    generated: fetched.filter((f) => Boolean(f.res.dataUrl)).length,
    total: fetched.length,
    errors,
  };
}

export function buildMarkdown(draft: Draft, notes: string[]): string {
  const lines: string[] = [];
  lines.push(
    `# ${draft.topic}`,
    "",
    `Format: ${draft.format}`,
    `Angle: ${draft.angle}`,
    "",
  );
  draft.slides.forEach((slide, i) => {
    lines.push(`## Slide ${i + 1} (${slide.role})`, "");
    const title = slide.accent ? `${slide.accent} — ${slide.headline}` : slide.headline;
    lines.push(`**${title}**`, "");
    if (slide.sub) lines.push(slide.sub, "");
    if (slide.arabic) lines.push(slide.arabic, "");
    if (slide.translation) lines.push(`"${slide.translation}"`, "");
    if (slide.body) lines.push(slide.body, "");
    if (slide.citation?.ref) {
      const status = slide.citation.status ? ` [${slide.citation.status}]` : "";
      lines.push(`Sumber: ${slide.citation.ref}${status}`, "");
    }
    if (slide.citation?.dorar_url) lines.push(`Dorar.net: ${slide.citation.dorar_url}`, "");
    if (slide.bg_prompt) lines.push(`Image prompt: ${slide.bg_prompt}`, "");
  });
  lines.push("## Caption Instagram", "", draft.caption_ig, "");
  lines.push("## Caption TikTok", "", draft.caption_tiktok, "");
  lines.push("## Hashtags", "", draft.hashtags.join(" "), "");
  if (notes.length) {
    lines.push("## Notes", "", ...notes.map((n) => `- ${n}`), "");
  }
  return lines.join("\n");
}

function outputButtons(job: JobState, ratio: Ratio = "ig") {
  const current = job.resolvedStyle ?? (job.style === "random" ? STYLE_IDS[0]! : job.style);
  const idx = STYLE_IDS.indexOf(current);
  const rotated = [...STYLE_IDS.slice(idx + 1), ...STYLE_IDS.slice(0, idx)];
  const otherStyles = rotated.filter((s) => s !== current).slice(0, 2);
  const rows: Array<Array<{ text: string; callback_data: string }>> = [];
  if (ratio !== "tiktok") {
    rows.push([{ text: "Generate TikTok (9:16)", callback_data: `tiktok:${job.id}` }]);
  }
  rows.push(
    [
      { text: "Regenerate", callback_data: `regen:${job.id}` },
      { text: "Text only", callback_data: `text:${job.id}` },
    ],
    otherStyles.map((style) => ({
      text: `Style: ${STYLE_LABELS[style]}`,
      callback_data: `style:${style}:${job.id}`,
    })),
  );
  return rows;
}

export interface SelfTestResult {
  stage: string;
  error?: string;
  slides: number;
  notes: string[];
  backgrounds: { cover: boolean; dalil: boolean; generated: number; total: number };
  errors: string[];
  images: Array<{ name: string; bytes: number }>;
  ms: { draft: number; prepare: number; render: number; total: number };
  browserMs: number;
}

/**
 * Exercise the full pipeline once without Telegram: draft, citation check,
 * backgrounds, render. Used to verify a fresh deployment. Nothing is stored
 * and nothing is sent.
 */
export async function selfTest(env: Env): Promise<SelfTestResult> {
  const started = Date.now();
  const style: StyleId = STYLE_IDS[0]!;
  const result: SelfTestResult = {
    stage: "draft",
    slides: 0,
    notes: [],
    backgrounds: { cover: false, dalil: false, generated: 0, total: 0 },
    errors: [],
    images: [],
    ms: { draft: 0, prepare: 0, render: 0, total: 0 },
    browserMs: 0,
  };

  try {
    const draft = await draftCarousel(env, {
      kind: "topic",
      text: "Keutamaan sedekah",
      style: `${STYLE_LABELS[style]}: ${STYLE_PROMPTS[style]}`,
      format: "auto",
      count: 0,
    });
    const drafted = Date.now();
    result.ms.draft = drafted - started;
    result.stage = "verify";

    const { draft: verified, notes } = await verifyDraft(env, draft);
    result.slides = verified.slides.length;
    result.notes = notes;
    result.stage = "backgrounds";

    const bgs = await generateSlideBackgrounds(env, verified, style);
    result.backgrounds = {
      cover: Boolean(bgs.cover),
      dalil: Boolean(bgs.dalil),
      generated: bgs.generated,
      total: bgs.total,
    };
    result.errors = bgs.errors;
    result.stage = "build";

    const page = buildPage({
      draft: verified,
      style,
      backgrounds: {
        cover: bgs.cover,
        dalil: bgs.dalil,
        perSlide: bgs.perSlide,
        panoramic: bgs.panoramic,
      },
      fonts: await fonts(env),
      logos: await logos(env),
    });
    const prepared = Date.now();
    result.ms.prepare = prepared - drafted;

    const targets: Array<{ id: string; name: string }> = [];
    (["ig", "tiktok"] as Ratio[]).forEach((ratio) => {
      page.slides[ratio].forEach((selector, i) => {
        targets.push({ id: selector, name: `${ratio}-${String(i + 1).padStart(2, "0")}.png` });
      });
    });

    result.stage = "render";
    const rendered = await renderSlides(env, page.html, targets);
    const done = Date.now();
    result.ms.render = done - prepared;
    result.ms.total = done - started;
    result.browserMs = rendered.browserMs;
    result.images = rendered.shots.map((s) => ({ name: s.name, bytes: s.bytes.length }));
    result.stage = "done";
  } catch (error) {
    result.error = error instanceof Error ? error.message : String(error);
    result.ms.total = Date.now() - started;
  }

  return result;
}

export function buildKajianMarkdown(poster: KajianPoster): string {
  const tags = poster.hashtags.join(" ");
  return [
    `# ${poster.title}`,
    "",
    `- **Kategori:** ${poster.tag}${poster.scheduleTag ? ` (${poster.scheduleTag})` : ""}`,
    `- **Pemateri:** ${poster.speaker}${poster.speakerHonorific ? ` ${poster.speakerHonorific}` : ""}`,
    poster.kitab
      ? `- **Kitab:** ${poster.kitab.title}${poster.kitab.author ? ` (${poster.kitab.author})` : ""}`
      : "",
    `- **Tanggal:** ${poster.date}${poster.hijriDate ? ` / ${poster.hijriDate}` : ""}`,
    `- **Waktu:** ${poster.time}`,
    `- **Tempat:** ${poster.venue}${poster.address ? `, ${poster.address}` : ""}`,
    poster.contact ? `- **Informasi:** ${poster.contact}` : "",
    poster.infaq?.account
      ? `- **Infaq:** ${poster.infaq.bank ?? ""} ${poster.infaq.account} ${poster.infaq.holder ?? ""}`.trim()
      : "",
    "",
    "## Caption",
    "",
    `${poster.caption}${tags ? `\n\n${tags}` : ""}`,
  ]
    .filter(Boolean)
    .join("\n");
}

async function runKajianJob(
  env: Env,
  job: JobState,
  patch: (next: JobPatch) => Promise<JobState>,
  status: (text: string) => Promise<void>,
  started: number,
): Promise<void> {
  const resolvedKajianStyle = pickKajianStyle(
    job.kajianStyle && job.kajianStyle !== "random"
      ? job.kajianStyle
      : job.resolvedKajianStyle,
  );
  await patch({ status: "drafting", error: undefined, resolvedKajianStyle });

  let poster: KajianPoster;
  let localMode=false;
  if (job.reuseDraft && job.kajian) {
    poster = job.kajian;
    await patch({ status: "rendering" });
  } else {
    await status("Extracting kajian details...");
    const drafted=await withAIAvailabilityFallback(
      ()=>draftKajian(env, job.text, job.kajianCategory ?? 'auto'),
      async()=>localKajianPoster(job.text),
    );
    poster=drafted.value;
    localMode=drafted.fallback;
    await patch({ kajian: poster, status: "rendering" });
  }

  const styleLabel = KAJIAN_STYLE_LABELS[resolvedKajianStyle];
  const ratio: Ratio = job.targetRatio === "tiktok" ? "tiktok" : "ig";
  const ratioLabel = ratio === "tiktok" ? "TikTok 9:16" : "Instagram 4:5";
  const reference = await assetBytes(env, kajianReferenceAssetPath(resolvedKajianStyle));
  const uploaded = job.referenceFileId ? await downloadFile(env, job.referenceFileId) : undefined;
  const backgroundVariation = uploaded ? undefined : pickKajianBackground();
  const branding = await kajianLogos(env);
  const fontAssets = await fonts(env);
  const values = [poster.tag,poster.scheduleTag,poster.kicker,poster.title,poster.subtitle,poster.speaker,poster.speakerHonorific,poster.kitab?.title,poster.kitab?.author,poster.dalil?.text,poster.dalil?.ref,poster.date,poster.hijriDate,poster.time,poster.venue,poster.address,poster.contact,poster.infaq?.bank,poster.infaq?.account,poster.infaq?.holder,poster.infaq?.note,poster.organizer,poster.footerNote,'Call Center','Rekening Infaq'].filter((v):v is string=>Boolean(v));
  const renderLocal=async()=>{
    localMode=true;
    await status('Mode cadangan: AI sedang terbatas. Memakai layout dan background lokal...');
    const bg=uploaded?dataUrl(uploaded.base64,uploaded.mime):dataUrl((await assetBase64(env,`/a/kajian-bg/bg-${1+Math.floor(Math.random()*5)}.jpg`)).base64,'image/jpeg');
    const assembled=assembleKajianHtml({poster,design:buildFallbackKajianDesign(poster,ratio),ratio,bgDataUrl:bg,fonts:fontAssets,partnerLogos:branding.partners,bismillahIcon:branding.bismillah});
    const rendered=await renderSlides(env,assembled.html,[assembled.selector],[{selector:assembled.selector.id,values}]);
    if(rendered.issues.length)throw new Error(`Mode cadangan: teks belum muat. Pendekkan isi poster. ${rendered.issues.join('; ')}`);
    await patch({renderTemplate:'local-kajian',notes:['Mode cadangan: layout bawaan dan background lokal, tanpa evaluasi AI.']});
    return rendered.shots;
  };
  let plate: {prompt:string;url:string}|undefined;
  const reviews: NonNullable<JobState['visionReview']> = [];
  const jobImageStats: JobImageStats = { cfNeurons: 0, cfCalls: 0, hfCalls: 0, exhausted: false };
  let measured: ReferenceComposition;
  const renderVision = async () => (await runReferenceWorkflow<ReferenceComposition,KajianVisionDesign>({
    analyze: async () => {
      await status(`Analyzing reference composition: ${styleLabel}...`);
      const composition = await analyzeReferenceComposition(env,reference);
      measured=composition;
      await patch({referenceComposition:composition});
      return composition;
    },
    compose: async (composition,revision) => {
      await status(revision ? `Repairing reference composition (${revision.feedback.attempt}/2)...` : `Reconstructing reference typography and layout (${ratioLabel})...`);
      return designKajianFromReference(env,poster,reference,ratio,{composition,revision,hasUserPhoto:Boolean(uploaded),backgroundVariation});
    },
    render: async design => {
      await status(`Rendering reference composition (${ratioLabel})...`);
      if (!uploaded && plate?.prompt!==design.bgPrompt) {
        const bg = await generateReferenceBackground(env,reference,describeReferencePlate(measured),ratio,backgroundVariation);
        await recordAiImageUsage(env, bg, jobImageStats);
        if (!bg.dataUrl) throw new Error(`Reference background unavailable: ${bg.error}`);
        plate = {prompt:design.bgPrompt,url:bg.dataUrl};
      }
      const assembled=assembleKajianHtml({poster,design,ratio,bgDataUrl:uploaded?dataUrl(uploaded.base64,uploaded.mime):plate!.url,fonts:fontAssets,partnerLogos:branding.partners,bismillahIcon:branding.bismillah});
      return renderSlides(env,assembled.html,[assembled.selector],[{selector:assembled.selector.id,values,titleFit:kajianTitleFit(measured),anchors:referenceAnchors(measured,{headline:poster.title,speaker:poster.speaker,time:poster.date,venue:poster.venue})}]);
    },
    review: async (composition,rendered) => {
      await status('Comparing rendered poster with the original reference...');
      return reviewReferenceRender(env,reference,composition,rendered,poster,{backgroundVariation,fitTitle:true});
    },
    onAttempt: async attempt => {reviews.push(attempt);await patch({visionReview:[...reviews]});},
  })).rendered.shots;
  const shots=localMode?await renderLocal():(await withAIAvailabilityFallback(renderVision,renderLocal)).value;

  await sendAlbum(env, job.chatId, shots);

  if (ratio === "ig") {
    const tags = poster.hashtags.join(" ");
    await sendMessage(
      env,
      job.chatId,
      `Caption (${BRAND.handles.instagram}):\n\n${poster.caption}${tags ? `\n\n${tags}` : ""}`,
    );

    const md = buildKajianMarkdown(poster);
    await sendDocumentBytes(
      env,
      job.chatId,
      new TextEncoder().encode(md),
      `kajian-${job.id.slice(0, 8)}.md`,
      "text/markdown",
      "Kajian details and caption",
    );
  }

  const imageUsageLine = await formatAiImageUsageLine(env, jobImageStats);
  const summary = [
    `Done. Kajian poster (${ratioLabel}), ${Math.round((Date.now() - started) / 1000)}s.`,
    "",
    `Title: ${poster.title}`,
    `Speaker: ${poster.speaker}`,
    localMode?'Style: Mode cadangan (layout bawaan; evaluasi AI tidak tersedia)':`Style: ${styleLabel} (AI Vision, ${reviews.length} reviewed render(s))`,
    uploaded ? 'Background: uploaded photo' : localMode?'Background: foto lokal':'Background: reference-guided image',
    imageUsageLine,
  ].filter(Boolean).join("\n");

  await status(summary);
  if (job.messageId) {
    const rows = [
      ...(ratio === "ig" ? [[{ text: "Generate TikTok (9:16)", callback_data: "tiktok:kajian" }]] : []),
      [
        { text: "Re-render", callback_data: `render:${resolvedKajianStyle}` },
        { text: "New Style", callback_data: "newstyle:kajian" },
        { text: "Text", callback_data: "text" },
      ],
      [{ text: "Save Preset", callback_data: "kjpreset:save" }],
    ];
    await editMessageText(env, job.chatId, job.messageId, summary, rows);
  }
  await patch({ status: "done", updatedAt: Date.now() });
}

export async function runJob(
  env: Env,
  job: JobState,
  patch: (next: JobPatch) => Promise<JobState>,
): Promise<void> {
  const started = Date.now();
  const status = async (text: string) => {
    await patch({updatedAt:Date.now()});
    if (job.messageId) {
      await editMessageText(env, job.chatId, job.messageId, text).catch(() => undefined);
    } else {
      job.messageId = await sendMessage(env, job.chatId, text);
      await patch({ messageId: job.messageId });
    }
  };

  try {
    if (job.kind === "kajian") {
      await runKajianJob(env, job, patch, status, started);
      return;
    }

    const requestedStyle=job.style==='mist'?LOCAL_DAKWAH_STYLE:job.style;
    const resolvedStyle = requestedStyle === "random" ? pickStyle(job.resolvedStyle) : requestedStyle;
    await patch({ status: "drafting", error: undefined, resolvedStyle });

    let referenceImage: { base64: string; mime: string } | undefined;
    if (job.referenceFileId) {
      await status("Reading your design reference...");
      referenceImage = await downloadFile(env, job.referenceFileId);
    }

    let customStyle: CustomStyle | undefined;
    if (job.customStyleId && !referenceImage) {
      const db = env.JOBS.get(env.JOBS.idFromName("global-styles"));
      const res = await db.fetch("https://do/custom_styles_list", {
        method: "POST",
        body: JSON.stringify({ op: "custom_styles_list" }),
      });
      const list = (await res.json()) as CustomStyle[];
      customStyle = list.find((s) => s.id === job.customStyleId);
    }

    let verified: Draft;
    let localMode=false;
    let writerFailure:string|undefined;
    const keyCount=configuredGeminiKeys(env).length;
    let notes: string[];

    if (job.reuseDraft && job.draft) {
      verified =
        !job.customStyleId && !job.referenceFileId
          ? { ...job.draft, design: undefined }
          : { ...job.draft, design: customStyle?.design ?? job.draft.design };
      notes = job.notes ?? [];
      if(!verified.captionOrigin&&notes.some(note=>note.startsWith('Mode cadangan: AI penulis'))&&verified.caption_ig.trim()===verified.topic.trim()){
        verified={...verified,caption_ig:'',caption_tiktok:'',captionOrigin:'unavailable'};
      }
      await patch({ draft: verified, notes, status: "rendering" });
    } else {
      await status(
        referenceImage
          ? "Adapting layout, fonts, and copy from your reference..."
          : "Drafting the script...",
      );

      const drafted = await withAIAvailabilityFallback(()=>draftCarousel(env, {
        kind: job.kind==='link'?'link':'topic',
        text: job.text,
        style: `${STYLE_LABELS[resolvedStyle]}: ${STYLE_PROMPTS[resolvedStyle]}`,
        customDesign: customStyle?.design,
        referenceImage,
        format: job.format ?? "auto",
        contentFocus: job.contentFocus ?? "auto",
        count: job.count ?? 0,
      }),async(error)=>{writerFailure=aiFailureLabel(error);return localDakwahDraft(job.text);});
      const draft=drafted.value;
      localMode=drafted.fallback;
      // Keep the source image available for reference reconstruction and visual review.

      await status("Checking citations against the Qur'an corpus...");
      const checked = await verifyDraft(env, draft);
      verified = checked.draft;
      notes = [...(localMode?[`Mode cadangan: AI penulis terbatas (${writerFailure}; ${keyCount} key terdaftar); menggunakan teks kiriman Anda secara langsung.`]:[]),...(draft.webSearchUsed===false?['Draft disusun tanpa Google Search; pemeriksaan dalil tetap dijalankan.']:[]),...checked.notes];
      await patch({ draft: verified, notes, status: "rendering" });
    }

    const countLabel = verified.format === "single" ? "1 image" : `${verified.slides.length} slides`;
    const styleLabel = customStyle
      ? customStyle.name
      : verified.design
        ? `Custom reference (${verified.design.archetype} / ${verified.design.lockup})`
        : STYLE_LABELS[resolvedStyle];
    const ratio: Ratio = job.targetRatio === "tiktok" ? "tiktok" : "ig";
    const ratioLabel = ratio === "tiktok" ? "TikTok 9:16" : "Instagram 4:5";

    let htmlToRender = "";
    let targets: Array<{ id: string; name: string }> = [];
    let bgNotes: string[] = [];
    let reviewedShots: Shot[] | undefined;
    const jobImageStats: JobImageStats = { cfNeurons: 0, cfCalls: 0, hfCalls: 0, exhausted: false };

    if (!localMode && (isVisionStyleId(resolvedStyle) || referenceImage || customStyle)) {
      try {
      const reference = referenceImage ?? (customStyle ? await downloadFile(env,customStyle.fileId) : await assetBytes(env,dakwahReferenceAssetPath(resolvedStyle as import('./types').VisionStyleId)));
      const fontAssets=await fonts(env),brandAssets=await logos(env);
      const contentSlides=verified.format==='carousel'?verified.slides.filter(s=>s.role!=='cta'):verified.slides.slice(0,1);
      let plate: {prompt:string;url:string}|undefined;
      const reviews: NonNullable<JobState['visionReview']> = [];
      let measured: ReferenceComposition;
      const reviewed=await runReferenceWorkflow<ReferenceComposition,DakwahVisionDesign>({
        analyze:async()=>{
          await status(`Analyzing reference composition: ${styleLabel}...`);
          const composition=await analyzeReferenceComposition(env,reference);
          measured=composition;
          await patch({referenceComposition:composition});
          return composition;
        },
        compose:async(composition,revision)=>{
          await status(revision?`Repairing reference composition (${revision.feedback.attempt}/2)...`:`Reconstructing reference typography and layout (${ratioLabel})...`);
          return designDakwahFromReference(env,verified,reference,ratio,{composition,revision});
        },
        render:async design=>{
          await status(`Rendering reference composition (${ratioLabel})...`);
          if(plate?.prompt!==design.bgPrompt) {
            const bg=await generateReferenceBackground(env,reference,design.bgPrompt,ratio);
            await recordAiImageUsage(env, bg, jobImageStats);
            if(!bg.dataUrl) throw new Error(`Reference background unavailable: ${bg.error}`);
            plate={prompt:design.bgPrompt,url:bg.dataUrl};
          }
          const assembled=assembleDakwahVisionHtml({draft:verified,design,ratio,bgDataUrl:plate.url,fonts:fontAssets,logos:brandAssets});
          const expected=assembled.targets.map((target,i)=>{
            const s=contentSlides[i];
            return {selector:target.id,values:s?[s.headline,s.accent,s.sub,s.body,s.arabic,s.translation,s.citation?.ref,s.citation?.status].filter((v):v is string=>Boolean(v)):[BRAND.name],anchors:s?referenceAnchors(measured,{headline:s.headline,body:s.body||s.translation||s.sub}):[]};
          });
          return renderSlides(env,assembled.html,assembled.targets,expected);
        },
        review:async(composition,rendered)=>{
          await status('Comparing every rendered slide with the original reference...');
          return reviewReferenceRender(env,reference,composition,rendered,verified,{restrainedType:true});
        },
        onAttempt:async attempt=>{reviews.push(attempt);await patch({visionReview:[...reviews]});},
      });
      reviewedShots=reviewed.rendered.shots;
      bgNotes.push(`Reference composition accepted after ${reviews.length} reviewed render(s)`);
      } catch(error) {
        if(!isAIUnavailable(error))throw error;
        localMode=true;
        bgNotes.push(`Mode cadangan: AI desain/gambar/evaluasi terbatas; memakai layout ${STYLE_LABELS[LOCAL_DAKWAH_STYLE]} dan foto lokal.`);
      }
    }

    if (!reviewedShots) {
      await status(`Rendering ${countLabel} in ${styleLabel} (${ratioLabel})...`);
      const fallbackStyle: StyleId = localMode?LOCAL_DAKWAH_STYLE:resolvedStyle;
      if(localMode){
        await patch({renderTemplate:`local-${LOCAL_DAKWAH_STYLE}`,notes:[...notes,...bgNotes]});
        await status(`Mode cadangan: merender teks dengan layout ${STYLE_LABELS[LOCAL_DAKWAH_STYLE]} dan foto lokal...`);
      }
      const localBg=localMode?await stockDakwahBg(env,PRESET_DESIGNS[LOCAL_DAKWAH_STYLE].archetype):undefined;
      const bgs:GeneratedBackgrounds = localMode?{cover:localBg,dalil:localBg,perSlide:verified.slides.map(()=>localBg),generated:0,total:0,errors:[]}:await generateSlideBackgrounds(env, verified, fallbackStyle, jobImageStats);
      bgNotes = [...bgNotes, ...bgs.errors.map((e) => `Background unavailable (${e})`)];

      const page = buildPage({
        draft: localMode?{...verified,design:undefined}:verified,
        style: fallbackStyle,
        backgrounds: {
          cover: bgs.cover,
          dalil: bgs.dalil,
          perSlide: bgs.perSlide,
          panoramic: bgs.panoramic,
        },
        fonts: await fonts(env),
        logos: await logos(env),
      });
      htmlToRender = page.html;
      page.slides[ratio].forEach((selector, i) => {
        targets.push({ id: selector, name: `${ratio}-${String(i + 1).padStart(2, "0")}.png` });
      });
    }

    let shots=reviewedShots;
    if(!shots) {
      const expected=localMode?targets.map((target,i)=>({selector:target.id,classicAutoFit:true,values:classicContentValues(verified.slides[i]!,verified.topic,verified.slides.length)})):undefined;
      try {
        const rendered=await renderSlides(env,htmlToRender,targets,expected);
        if(rendered.issues.length)throw new Error(`Mode cadangan: teks belum muat. Pendekkan isi poster. ${rendered.issues.join('; ')}`);
        shots=rendered.shots;
      }
      catch(error) {
        if(localMode)throw error;
        console.error('render failed, retrying once',error);
        shots=(await renderSlides(env,htmlToRender,targets)).shots;
      }
    }

    await sendAlbum(env, job.chatId, shots);

    const caption=ratio==='ig'?verified.caption_ig:verified.caption_tiktok;
    const captionLabel=ratio==='ig'?'Instagram':'TikTok';
    if(!caption.trim())await sendMessage(env,job.chatId,`Caption belum tersedia: AI penulis tidak berhasil membuatnya${writerFailure?` (${writerFailure})`:''}. Poster tetap dikirim memakai teks Anda. Gemini: ${keyCount} key terdaftar.`);
    if (ratio === "ig") {
      if(caption.trim()){
      await sendMessage(
        env,
        job.chatId,
        `${captionLabel} caption${verified.captionOrigin==='user'?' dari teks kiriman':''} (${BRAND.handles.instagram}):\n\n${caption}`,
      );
      }
      const markdown = buildMarkdown(verified, [...notes, ...bgNotes]);
      await sendDocumentBytes(
        env,
        job.chatId,
        new TextEncoder().encode(markdown),
        `attadzkirah-${job.id.slice(0, 8)}.md`,
        "text/markdown",
        "Full script, citations and prompts",
      );
    } else if(caption.trim()) {
      await sendMessage(
        env,
        job.chatId,
        `${captionLabel} caption${verified.captionOrigin==='user'?' dari teks kiriman':''} (${BRAND.handles.tiktok}):\n\n${caption}`,
      );
    }

    const doneLabel =
      verified.format === "single"
        ? `1 image (${ratioLabel})`
        : `${verified.slides.length} slides (${ratioLabel})`;
    const imageUsageLine = await formatAiImageUsageLine(env, jobImageStats);
    const summary = [
      `Done. ${doneLabel}, ${Math.round((Date.now() - started) / 1000)}s.`,
      "",
      `Topic: ${verified.topic}`,
      `Format: ${verified.format}`,
      localMode?`Style: Mode cadangan — ${STYLE_LABELS[LOCAL_DAKWAH_STYLE]} (layout bawaan, foto lokal)`:`Style: ${styleLabel}`,
      localMode?`Gemini: ${keyCount} key terdaftar${writerFailure?` — ${writerFailure}`:''}`:'',
      verified.captionOrigin==='unavailable'?'Caption: belum tersedia; AI penulis gagal.':'',
      verified.webSearchUsed===false?'Pencarian web: tidak digunakan; pemeriksaan dalil tetap dijalankan.':'',
      imageUsageLine,
      notes.length + bgNotes.length > 0
        ? `Notes: ${notes.length + bgNotes.length} (see the .md file)`
        : "All Qur'an citations verified against the local corpus.",
      "",
      "Images were generated and sent only. Nothing is stored.",
    ].join("\n");

    await status(summary);
    if (job.messageId) {
      await editMessageText(
        env,
        job.chatId,
        job.messageId,
        summary,
        outputButtons({ ...job, style: resolvedStyle, resolvedStyle }, ratio),
      );
    }
    await patch({ status: "done", updatedAt: Date.now() });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("job failed", message);
    await patch({ status: "error", error: message, updatedAt: Date.now() });
    await status(
      `Could not finish this carousel.\n\n${message}\n\nTry again with /create or /link.`,
    );
  }
}
