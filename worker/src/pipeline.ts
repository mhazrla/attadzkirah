import { assetBase64, dataUrl, type Env } from "./env";
import { draftCarousel, draftKajian } from "./gemini";
import { verifyDraft } from "./dalil";
import {
  buildKajianPage,
  KAJIAN_COMPOSITION_CUE,
  KAJIAN_FALLBACK_BG,
  KAJIAN_STYLE_BG_DIRECTION,
  KAJIAN_STYLE_LABELS,
  pickKajianStyle,
} from "./kajian";
import { generateBackground, renderSlides } from "./render";
import { BRAND, buildPage } from "./slides";
import { pickStyle, PRESET_DESIGNS, STYLE_IDS, STYLE_LABELS, STYLE_PROMPTS } from "./styles";
import { sendAlbum, sendDocumentBytes, sendMessage, editMessageText, downloadFile } from "./telegram";
import type { CustomStyle, Draft, JobState, KajianPoster, KajianStyleId, Ratio, Slide, StyleId } from "./types";

export interface JobPatch {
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

const FALLBACK_BG_PROMPT: Record<StyleId, string> = {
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
  warmfade:
    "soft sunlit warm beige wooden lecture chairs and warm morning light along the bottom edge fading cleanly up into vast pure white space",
  silk:
    "luminous warm champagne-gold draped silk fabric with soft sparkling golden bokeh in the upper half, airy warm glow",
  sepia:
    "warm sepia and amber sunset atmospheric mosque dome silhouette in the upper half fading smoothly into deep dark espresso brown below",
  lightstreak:
    "deep dark indigo night horizon with horizontal glowing cyan and warm coral anamorphic light flares across the midground, clean dark foreground",
  editorial:
    "minimalist light grey architectural gallery room with soft diagonal warm sunbeam, vast calm empty upper wall space, subtle white blossom tree on the lower-right",
  storytelling:
    "warm candlelit dark stone study room with soft amber window light on the right and deep dark espresso shadow on the left, peaceful contemplative atmosphere",
  keyhole:
    "dramatic dark plum-charcoal room with a glowing white-amber keyhole light beam and lone silhouette in the upper-right, deep dark empty lower-left for typography",
  cosmiclens:
    "deep teal midnight atmosphere with a glowing circular magnifying glass revealing a starry galaxy in the upper-right, calm dark lower-left for typography",
  monolith:
    "moody dark misty ocean with a dramatic solitary dark rock spire rising in the center, overcast charcoal sky above and dark calm sea below",
  sakura:
    "bright pastel sky with pink cherry blossom sakura branches on the left and a soft snow-capped mountain peak on the upper right, serene daylight",
  rainyglass:
    "dark moody night city window covered in glistening raindrops, soft bokeh streetlights in deep charcoal shadow, calm dark atmosphere",
  crimsonwood:
    "dark charred rustic wood planks with glowing crimson and warm ember sparks rising from below, dramatic low-key lighting",
  forestbridge:
    "deep lush emerald forest wooden suspension bridge leading into misty trees with soft golden sunlight rays, calm left side for typography",
  tealleaf:
    "dark moody close-up tropical palm leaves with metallic teal highlights and deep black shadows, subtle bokeh particles",
  amberstreet:
    "moody rain-slicked night alley lit by glowing warm orange streetlights with a lone hooded silhouette walking away in the center",
  coralghutra:
    "dark smoky charcoal backdrop with subtle red-and-white keffiyeh fabric edge on the right and warm floating ember dust",
  goldenhighway:
    "warm sunset city highway traffic lights viewed through blurred chain-link fence bokeh with golden ember sparks",
  oceanpaper:
    "split dark black-and-cyan fluid marble ink upper half meeting crumpled deep cobalt blue paper texture in the lower half",
  monstera:
    "lush dark emerald tropical monstera and palm leaves overhead flat-lay with rich natural shadows",
  asphalt:
    "dark wet textured urban asphalt road with a few tiny green leaves and warm golden bokeh particles, clean dark center-left",
};

const NEGATIVE =
  "no text, no letters, no words, no watermark, no logo, no people, no faces, no animals";

function slidePrompt(slide: Slide, style: StyleId, customMood?: string): string {
  const base = slide.bg_prompt?.trim();
  const prompt = base && base.length > 20 ? base : FALLBACK_BG_PROMPT[style];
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
async function generateSlideBackgrounds(
  env: Env,
  draft: Draft,
  style: StyleId,
): Promise<GeneratedBackgrounds> {
  const customMood = draft.design?.bgDirection;
  const archetype = draft.design?.archetype ?? PRESET_DESIGNS[style].archetype;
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
    targetIndices.map(async (idx) => ({
      idx,
      res: await generateBackground(env, slidePrompt(draft.slides[idx]!, style, customMood)),
    })),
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

const KAJIAN_STOCK_BG: Record<KajianStyleId, string> = {
  "mist-serif": "/a/kajian-bg/bg-4.jpg",
  "grunge-door": "/a/kajian-bg/bg-2.jpg",
  "mushaf-chrome": "/a/kajian-bg/bg-2.jpg",
  "desert-glass": "/a/kajian-bg/bg-5.jpg",
  "sirah-card": "/a/kajian-bg/bg-3.jpg",
  "nabawi-frosted": "/a/kajian-bg/bg-3.jpg",
  "studio-teal": "/a/kajian-bg/bg-1.jpg",
  "noir-crimson": "/a/kajian-bg/bg-2.jpg",
  "chalk-tilted": "/a/kajian-bg/bg-2.jpg",
  "meadow-editorial": "/a/kajian-bg/bg-4.jpg",
  "clipboard-paper": "/a/kajian-bg/bg-4.jpg",
  "golden-script": "/a/kajian-bg/bg-5.jpg",
};

async function stockKajianBg(env: Env, style: KajianStyleId): Promise<string | null> {
  try {
    const asset = await assetBase64(env, KAJIAN_STOCK_BG[style]);
    return dataUrl(asset.base64, "image/jpeg");
  } catch {
    return null;
  }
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
  if (job.reuseDraft && job.kajian) {
    poster = job.kajian;
    await patch({ status: "rendering" });
  } else {
    await status("Extracting kajian details...");
    poster = await draftKajian(env, job.text, job.kajianCategory ?? "auto");
    await patch({ kajian: poster, status: "rendering" });
  }

  const styleLabel = KAJIAN_STYLE_LABELS[resolvedKajianStyle];
  const ratio: Ratio = job.targetRatio === "tiktok" ? "tiktok" : "ig";
  const ratioLabel = ratio === "tiktok" ? "TikTok 9:16" : "Instagram 4:5";
  await status(`Rendering kajian poster in ${styleLabel} (${ratioLabel})...`);

  let usedUploadedBg = false;
  let usedStockBg = false;
  let bgError: string | undefined;
  let resolvedBgUrl: string | null = null;

  if (job.referenceFileId) {
    try {
      const uploaded = await downloadFile(env, job.referenceFileId);
      resolvedBgUrl = dataUrl(uploaded.base64, uploaded.mime);
      usedUploadedBg = true;
    } catch (error) {
      bgError = error instanceof Error ? error.message : String(error);
    }
  }

  if (!resolvedBgUrl) {
    const styleDir = KAJIAN_STYLE_BG_DIRECTION[resolvedKajianStyle];
    const bgPrompt = `${styleDir}, ${KAJIAN_COMPOSITION_CUE[resolvedKajianStyle]}, no text, no letters, no watermark`;
    let bg = await generateBackground(env, bgPrompt);
    if (!bg.dataUrl) {
      bg = await generateBackground(env, `${KAJIAN_FALLBACK_BG[resolvedKajianStyle]}, no text`);
    }
    resolvedBgUrl = bg.dataUrl;
    bgError = bg.error;
  }

  if (!resolvedBgUrl) {
    resolvedBgUrl = await stockKajianBg(env, resolvedKajianStyle);
    usedStockBg = Boolean(resolvedBgUrl);
  }
  const kjAssets = await kajianLogos(env);
  const page = buildKajianPage({
    poster,
    style: resolvedKajianStyle,
    bgDataUrl: resolvedBgUrl,
    fonts: await fonts(env),
    logoIcon: kjAssets.partners[0]!,
    partnerLogos: kjAssets.partners,
    bismillahIcon: kjAssets.bismillah,
  });

  const targetSelectors = page.selectors.filter((s) =>
    ratio === "tiktok" ? s.name.includes("tiktok") : s.name.includes("ig"),
  );
  let shots;
  try {
    shots = (await renderSlides(env, page.html, targetSelectors)).shots;
  } catch (error) {
    console.error("kajian render failed, retrying once", error);
    shots = (await renderSlides(env, page.html, targetSelectors)).shots;
  }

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

  const summary = [
    `Done. Kajian poster (${ratioLabel}), ${Math.round((Date.now() - started) / 1000)}s.`,
    "",
    `Title: ${poster.title}`,
    `Speaker: ${poster.speaker}`,
    `Style: ${styleLabel}`,
    usedUploadedBg
      ? "Background: uploaded photo"
      : usedStockBg
        ? "Background: bundled mosque photo (Flux quota reached)"
        : !resolvedBgUrl && bgError
          ? `Note: Background unavailable (${bgError})`
          : "",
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

    const resolvedStyle = job.style === "random" ? pickStyle(job.resolvedStyle) : job.style;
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
    let notes: string[];

    if (job.reuseDraft && job.draft) {
      verified =
        !job.customStyleId && !job.referenceFileId
          ? { ...job.draft, design: undefined }
          : { ...job.draft, design: customStyle?.design ?? job.draft.design };
      notes = job.notes ?? [];
      await patch({ draft: verified, notes, status: "rendering" });
    } else {
      await status(
        referenceImage
          ? "Adapting layout, fonts, and copy from your reference..."
          : "Drafting the script...",
      );

      const draft = await draftCarousel(env, {
        kind: job.kind,
        text: job.text,
        style: `${STYLE_LABELS[resolvedStyle]}: ${STYLE_PROMPTS[resolvedStyle]}`,
        customDesign: customStyle?.design,
        referenceImage,
        format: job.format ?? "auto",
        contentFocus: job.contentFocus ?? "auto",
        count: job.count ?? 0,
      });
      // Release the reference image bytes immediately after drafting.
      referenceImage = undefined;

      await status("Checking citations against the Qur'an corpus...");
      const checked = await verifyDraft(env, draft);
      verified = checked.draft;
      notes = checked.notes;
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
    await status(`Rendering ${countLabel} in ${styleLabel} (${ratioLabel})...`);

    const bgs = await generateSlideBackgrounds(env, verified, resolvedStyle);
    const bgNotes = bgs.errors.map((e) => `Background unavailable (${e})`);

    const page = buildPage({
      draft: verified,
      style: resolvedStyle,
      backgrounds: {
        cover: bgs.cover,
        dalil: bgs.dalil,
        perSlide: bgs.perSlide,
        panoramic: bgs.panoramic,
      },
      fonts: await fonts(env),
      logos: await logos(env),
    });

    const targets: Array<{ id: string; name: string }> = [];
    page.slides[ratio].forEach((selector, i) => {
      targets.push({ id: selector, name: `${ratio}-${String(i + 1).padStart(2, "0")}.png` });
    });

    let shots;
    try {
      shots = (await renderSlides(env, page.html, targets)).shots;
    } catch (error) {
      console.error("render failed, retrying once", error);
      shots = (await renderSlides(env, page.html, targets)).shots;
    }

    await sendAlbum(env, job.chatId, shots);

    if (ratio === "ig") {
      await sendMessage(
        env,
        job.chatId,
        `Instagram caption (${BRAND.handles.instagram}):\n\n${verified.caption_ig}`,
      );
      const markdown = buildMarkdown(verified, [...notes, ...bgNotes]);
      await sendDocumentBytes(
        env,
        job.chatId,
        new TextEncoder().encode(markdown),
        `attadzkirah-${job.id.slice(0, 8)}.md`,
        "text/markdown",
        "Full script, citations and prompts",
      );
    } else {
      await sendMessage(
        env,
        job.chatId,
        `TikTok caption (${BRAND.handles.tiktok}):\n\n${verified.caption_tiktok}`,
      );
    }

    const doneLabel =
      verified.format === "single"
        ? `1 image (${ratioLabel})`
        : `${verified.slides.length} slides (${ratioLabel})`;
    const summary = [
      `Done. ${doneLabel}, ${Math.round((Date.now() - started) / 1000)}s.`,
      "",
      `Topic: ${verified.topic}`,
      `Format: ${verified.format}`,
      `Style: ${verified.design ? `Custom reference (${verified.design.lockup})` : STYLE_LABELS[resolvedStyle]}`,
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
