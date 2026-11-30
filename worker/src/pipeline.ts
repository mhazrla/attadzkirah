import { assetBase64, dataUrl, type Env } from "./env";
import { draftCarousel } from "./gemini";
import { verifyDraft } from "./dalil";
import { generateBackground, renderSlides } from "./render";
import { BRAND, buildPage } from "./slides";
import { pickStyle, STYLE_IDS, STYLE_LABELS, STYLE_PROMPTS } from "./styles";
import { sendAlbum, sendDocumentBytes, sendMessage, editMessageText } from "./telegram";
import type { Draft, JobState, Ratio, StyleId } from "./types";

export interface JobPatch {
  status?: JobState["status"];
  draft?: Draft;
  notes?: string[];
  error?: string;
  messageId?: number;
  updatedAt?: number;
  resolvedStyle?: JobState["resolvedStyle"];
}

let fontCache: { arabic: string; latin: string } | null = null;
let logoCache: { icon: string; wordmark: string } | null = null;

async function fonts(env: Env) {
  if (!fontCache) {
    const arabic = await assetBase64(env, "/a/fonts/amiri-quran.ttf");
    const latin = await assetBase64(env, "/a/fonts/jakarta.woff2");
    fontCache = {
      arabic: dataUrl(arabic.base64, "font/ttf"),
      latin: dataUrl(latin.base64, "font/woff2"),
    };
  }
  return fontCache;
}

async function logos(env: Env) {
  if (!logoCache) {
    const icon = await assetBase64(env, "/a/brand/logo-icon.png");
    const wordmark = await assetBase64(env, "/a/brand/logo-wordmark.png");
    logoCache = {
      icon: dataUrl(icon.base64, "image/png"),
      wordmark: dataUrl(wordmark.base64, "image/png"),
    };
  }
  return logoCache;
}

const FALLBACK_COVER_PROMPT =
  "Minimal abstract background for an Islamic da'wah poster. Deep teal and warm cream palette, " +
  "soft geometric arch motif, gentle paper texture, calm lower half with empty space, " +
  "no text, no letters, no watermark, no people, no animals, empty negative space";

const FALLBACK_DALIL_PROMPT =
  "Dark textured background for a Qur'an quotation card. Deep green to near black gradient, " +
  "faint gold geometric pattern in the corners, large empty centre, " +
  "no text, no letters, no watermark, no people, no animals, empty negative space";

const STYLE_PROMPT: Record<StyleId, string> = {
  editorial: "soft natural daylight, matte paper, muted cream and deep green",
  bold: "flat graphic composition, vivid teal and yellow, high contrast, studio light",
  dark: "low-key near-black scene, muted gold highlights, dramatic shadows",
  cinematic: "cinematic lighting, deep teal shadows, warm gold rim light, atmospheric haze",
  luxury: "high-key cream and warm beige, soft daylight, marble and arches, airy and minimal",
  textured: "warm handmade paper texture, matte fibers, muted sage and sand, soft daylight",
};

function pickPrompt(
  draft: Draft,
  role: "cover" | "dalil",
  fallback: string,
  style: StyleId,
): string {
  const slide = draft.slides.find((s) => s.role === role);
  const base = slide?.bg_prompt?.trim();
  const prompt = base && base.length > 20 ? base : fallback;
  const withStyle = /no text/i.test(prompt) ? prompt : `${prompt}, ${STYLE_PROMPT[style]}`;
  return /no text/i.test(withStyle)
    ? withStyle
    : `${withStyle}, no text, no letters, no watermark, no people, no animals, empty negative space`;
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
    lines.push(`**${slide.headline}**`, "");
    if (slide.sub) lines.push(slide.sub, "");
    if (slide.arabic) lines.push(slide.arabic, "");
    if (slide.translation) lines.push(`"${slide.translation}"`, "");
    if (slide.body) lines.push(slide.body, "");
    if (slide.citation?.ref) lines.push(`Sumber: ${slide.citation.ref}`, "");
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

function outputButtons(job: JobState) {
  const otherStyles = STYLE_IDS.filter((s) => s !== job.style).slice(0, 2);
  return [
    [
      { text: "Regenerate", callback_data: `regen:${job.id}` },
      { text: "Text only", callback_data: `text:${job.id}` },
    ],
    otherStyles.map((style) => ({
      text: `Style: ${STYLE_LABELS[style]}`,
      callback_data: `style:${style}:${job.id}`,
    })),
  ];
}

export interface SelfTestResult {
  stage: string;
  error?: string;
  slides: number;
  notes: string[];
  backgrounds: { cover: boolean; dalil: boolean };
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
  const style: StyleId = "editorial";
  const result: SelfTestResult = {
    stage: "draft",
    slides: 0,
    notes: [],
    backgrounds: { cover: false, dalil: false },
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

    const [coverBg, dalilBg] = await Promise.all([
      generateBackground(env, pickPrompt(verified, "cover", FALLBACK_COVER_PROMPT, style)),
      generateBackground(env, pickPrompt(verified, "dalil", FALLBACK_DALIL_PROMPT, style)),
    ]);
    result.backgrounds = { cover: Boolean(coverBg.dataUrl), dalil: Boolean(dalilBg.dataUrl) };
    result.errors = [coverBg.error, dalilBg.error].filter((e): e is string => Boolean(e));
    result.stage = "build";

    const page = buildPage({
      draft: verified,
      style,
      backgrounds: { cover: coverBg.dataUrl ?? undefined, dalil: dalilBg.dataUrl ?? undefined },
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
    const resolvedStyle = job.style === "random" ? pickStyle(job.resolvedStyle) : job.style;
    await patch({ status: "drafting", error: undefined, resolvedStyle });
    await status("Drafting the script...");

    const draft = await draftCarousel(env, {
      kind: job.kind,
      text: job.text,
      style: `${STYLE_LABELS[resolvedStyle]}: ${STYLE_PROMPTS[resolvedStyle]}`,
      format: job.format ?? "auto",
      count: job.count ?? 0,
    });

    await status("Checking citations against the Qur'an corpus...");
    const { draft: verified, notes } = await verifyDraft(env, draft);
    await patch({ draft: verified, notes });

    const countLabel = verified.format === "single" ? "1 image" : `${verified.slides.length} slides`;
    await status(`Rendering ${countLabel} in two sizes...`);

    const [coverBg, dalilBg] = await Promise.all([
      generateBackground(env, pickPrompt(verified, "cover", FALLBACK_COVER_PROMPT, resolvedStyle)),
      generateBackground(env, pickPrompt(verified, "dalil", FALLBACK_DALIL_PROMPT, resolvedStyle)),
    ]);
    const bgNotes: string[] = [];
    if (!coverBg.dataUrl) bgNotes.push(`Cover background unavailable: ${coverBg.error ?? "unknown"}`);
    if (!dalilBg.dataUrl) bgNotes.push(`Dalil background unavailable: ${dalilBg.error ?? "unknown"}`);

    const page = buildPage({
      draft: verified,
      style: resolvedStyle,
      backgrounds: { cover: coverBg.dataUrl ?? undefined, dalil: dalilBg.dataUrl ?? undefined },
      fonts: await fonts(env),
      logos: await logos(env),
    });

    const targets: Array<{ id: string; name: string }> = [];
    (["ig", "tiktok"] as Ratio[]).forEach((ratio) => {
      page.slides[ratio].forEach((selector, i) => {
        targets.push({ id: selector, name: `${ratio}-${String(i + 1).padStart(2, "0")}.png` });
      });
    });

    let shots;
    try {
      shots = (await renderSlides(env, page.html, targets)).shots;
    } catch (error) {
      console.error("render failed, retrying once", error);
      shots = (await renderSlides(env, page.html, targets)).shots;
    }

    const ig = shots.filter((s) => s.name.startsWith("ig-"));
    const tk = shots.filter((s) => s.name.startsWith("tk-"));

    await sendAlbum(env, job.chatId, ig);
    await sendAlbum(env, job.chatId, tk);

    await sendMessage(
      env,
      job.chatId,
      `Instagram caption (${BRAND.handles.instagram}):\n\n${verified.caption_ig}`,
    );
    await sendMessage(
      env,
      job.chatId,
      `TikTok caption (${BRAND.handles.tiktok}):\n\n${verified.caption_tiktok}`,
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

    const doneLabel =
      verified.format === "single"
        ? "1 image, two sizes"
        : `${verified.slides.length} slides, two sizes`;
    const summary = [
      `Done. ${doneLabel}, ${Math.round((Date.now() - started) / 1000)}s.`,
      "",
      `Topic: ${verified.topic}`,
      `Format: ${verified.format}`,
      `Style: ${STYLE_LABELS[resolvedStyle]}`,
      notes.length + bgNotes.length > 0
        ? `Notes: ${notes.length + bgNotes.length} (see the .md file)`
        : "All Qur'an citations verified against the local corpus.",
      "",
      "Images were generated and sent only. Nothing is stored.",
    ].join("\n");

    await status(summary);
    if (job.messageId) {
      await editMessageText(env, job.chatId, job.messageId, summary, outputButtons({ ...job, style: resolvedStyle }));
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
