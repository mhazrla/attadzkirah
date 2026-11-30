import type { Env } from "./env";
import { clean } from "./text";
import type { Draft, Slide } from "./types";

const API = "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-3.5-flash";
const TIMEOUT_MS = 75_000;

const SYSTEM = `You are the content editor for At-Tadzkirah TV, an Indonesian da'wah account that follows the understanding of the Salaf and publishes on Instagram and TikTok.

Turn the user's topic or source link into a short post script. The post may be a single image or a carousel.

OUTPUT LANGUAGE
- Every slide text, caption and hashtag is written in Indonesian.
- Never use emoji, icons, arrows, bullet glyphs, em dashes or decorative symbols.
- Keep sentences plain and direct. No clickbait that the content cannot support.

ANTI-SLOP COPY
- Start with the substance. Never open with "di era digital", "seiring perkembangan zaman", "di zaman sekarang" or a greeting.
- Headlines state a claim or a fact. No rhetorical questions and no "Tahukah kamu".
- No filler openers: "mari", "mari kita", "yuk" or "ayo". Speak to the reader directly.
- No "bukan sekadar X, melainkan Y" or "tidak hanya ... tetapi juga". State the claim directly.
- No chain of three abstract nouns.
- Do not restate the headline in the body. The body gives the reason, the example or the consequence.
- Prefer a concrete noun, number or verb over an adjective. Drop "sangat", "begitu" and "luar biasa" unless the source says it.
- One idea per sentence, at most three sentences per body, and vary the sentence lengths.
- No em dash and no semicolon. Use a period, comma or colon.
- The CTA names the exact next action, not a generic "share postingan ini".

EXAMPLES
WRONG: "Ghibah bukan sekadar obrolan ringan, melainkan dosa besar."
RIGHT: "Ghibah adalah dosa besar."
WRONG: "Di era digital, menjaga lisan itu penting."
RIGHT: "Lisan yang tidak dijaga membuka pintu dosa."

STRUCTURE
- Choose the format that fits the content.
- Single: exactly 1 slide. Use it when one claim, one ayah, one hadith or one reminder is enough. The slide must be self-contained: it carries the headline, the body or translation, and the source when there is a dalil. Role should be "cover", "dalil" or "poin".
- Carousel: 4 to 8 slides. Use it when the topic needs steps, several dalils or a clear progression. Slide 1 is "cover", the last slide is "cta". Include at least one "dalil" slide when the topic allows it.
- One idea per slide.
- cover headline: max 52 characters, a claim the deck can keep, not a summary and not a question.
- other headlines: max 64 characters.
- body: max 240 characters.
- "sub" is a single short line, max 80 characters.
- Return every slide field. Use an empty string for a field that does not apply. Never write placeholder tokens.

CITATIONS (critical)
- A "dalil" slide MUST carry a citation object.
- Qur'an: fill "surah" with the Indonesian surah name and "ayah" with the ayah number. Do not write the Arabic yourself; the system replaces it with the canonical text.
- Hadith: fill "kitab" (collection), "hadith_no" (number only) and "perawi" (narrator).
- Kitab: fill "kitab" (title), "jilid" (volume) and "halaman" (page).
- Never invent an ayah number, hadith number, narrator, kitab page or quotation. If you are not certain, do not create a dalil slide; use a "poin" slide instead.
- Never paraphrase a Qur'anic verse as if it were the verse itself.

CONTENT LIMITS
- No fatwa on contested matters. Present scholarly positions as positions, not rulings.
- Do not name or accuse individuals. No partisan politics, no takfir, no sectarian attacks.
- Do not assert news events you cannot verify. When the input is a link, stay close to what the page says.
- No promises of reward or punishment beyond what the cited text states.

CAPTIONS
- The anti-slop rules apply to captions too, including the first line.
- caption_ig: 400 to 900 characters. First line is the sharpest claim or fact in the deck, never a greeting, a question or an era opener. Then short paragraphs, one call to action, then the hashtags on the final line.
- caption_tiktok: 150 to 300 characters. First line is the hook, 3 to 5 hashtags at the end.
- hashtags: 5 to 8 entries, each starting with #, lowercase, no spaces.

IMAGE PROMPTS
- "bg_prompt" is an English prompt for a text-free background image.
- Describe subject, composition, lighting and palette. Use the brand palette: teal #00AE9C, deep green #07211E, cream #F7F3E9, muted gold #E8C766.
- Prefer abstract, geometric, architectural or nature motifs. No human or animal figures.
- Always end with: "no text, no letters, no watermark, no people, no animals, empty negative space".
- The cover prompt should leave the lower half calm and uncluttered.`;

const SCHEMA = {
  type: "OBJECT",
  properties: {
    topic: { type: "STRING" },
    angle: { type: "STRING" },
    format: { type: "STRING", enum: ["single", "carousel"] },
    slides: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          role: { type: "STRING", enum: ["cover", "dalil", "poin", "quote", "cta"] },
          headline: { type: "STRING" },
          sub: { type: "STRING" },
          body: { type: "STRING" },
          translation: { type: "STRING" },
          bg_prompt: { type: "STRING" },
          citation: {
            type: "OBJECT",
            properties: {
              type: { type: "STRING", enum: ["quran", "hadith", "kitab"] },
              ref: { type: "STRING" },
              surah: { type: "STRING" },
              ayah: { type: "INTEGER" },
              hadith_no: { type: "STRING" },
              perawi: { type: "STRING" },
              kitab: { type: "STRING" },
              jilid: { type: "STRING" },
              halaman: { type: "STRING" },
            },
            required: ["type", "ref"],
          },
        },
        required: ["role", "headline", "sub", "body", "translation", "bg_prompt"],
      },
    },
    caption_ig: { type: "STRING" },
    caption_tiktok: { type: "STRING" },
    hashtags: { type: "ARRAY", items: { type: "STRING" } },
  },
  required: ["topic", "angle", "format", "slides", "caption_ig", "caption_tiktok", "hashtags"],
} as const;

export interface DraftRequest {
  kind: "topic" | "link";
  text: string;
  style: string;
  format: "single" | "carousel" | "auto";
  count: number;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
  }>;
  error?: { message?: string };
}

export class DraftError extends Error {}

export async function draftCarousel(env: Env, request: DraftRequest): Promise<Draft> {
  const primary = env.AI_MODEL?.trim() || DEFAULT_MODEL;
  const fallback = env.AI_FALLBACK_MODEL?.trim() || FALLBACK_MODEL;
  const models = [primary, fallback].filter((m, i, all) => m && all.indexOf(m) === i);

  let lastError = "unknown error";
  for (const model of models) {
    for (const useTools of request.kind === "link" ? [true, true, false] : [false, false, false]) {
      try {
        const raw = await call(env, model, request, useTools);
        return normalize(raw, request);
      } catch (error) {
        lastError = error instanceof Error ? error.message : String(error);
        console.error("gemini draft failed", { model, useTools, error: lastError });
      }
    }
  }
  throw new DraftError(lastError);
}

async function call(
  env: Env,
  model: string,
  request: DraftRequest,
  useTools: boolean,
): Promise<unknown> {
  const formatHint =
    request.format === "single"
      ? "FORMAT: single image. Return exactly 1 slide."
      : request.format === "carousel"
        ? `FORMAT: carousel. Return ${request.count >= 4 ? request.count : "4 to 8"} slides.`
        : "FORMAT: choose single or carousel based on the content. Single means 1 slide; carousel means 4 to 8 slides.";

  const instruction =
    request.kind === "link"
      ? `SOURCE LINK (read it with the url context tool): ${request.text}\n\n` +
        `Write the post from what this page actually reports. Do not add facts it does not contain.`
      : `TOPIC: ${request.text}\n\nBuild the post around this topic.`;

  const userText =
    `${instruction}\n\n` +
    `${formatHint}\n` +
    `VISUAL STYLE: ${request.style}.\n` +
    `BRAND: At-Tadzkirah TV. Instagram @attadzkirahtvofficial, TikTok @at_tadzkirahtv, YouTube @at-tadzkirahtv.`;

  const body: Record<string, unknown> = {
    systemInstruction: { parts: [{ text: SYSTEM }] },
    contents: [{ role: "user", parts: [{ text: userText }] }],
    generationConfig: {
      temperature: 0.4,
      topP: 0.9,
      maxOutputTokens: 65536,
      responseMimeType: "application/json",
      responseSchema: SCHEMA,
      // Gemini 3 models think by default; this task does not need it and the
      // thinking budget would otherwise be spent out of maxOutputTokens.
      thinkingConfig: { thinkingLevel: "minimal" },
    },
  };
  if (useTools) body.tools = [{ urlContext: {} }];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    let res = await send(model, env, body, controller.signal);
    let data = (await res.json()) as GeminiResponse;
    // Older models reject thinkingConfig; retry once without it.
    if (res.status === 400 && /thinking/i.test(data.error?.message ?? "")) {
      delete (body.generationConfig as Record<string, unknown>).thinkingConfig;
      res = await send(model, env, body, controller.signal);
      data = (await res.json()) as GeminiResponse;
    }
    if (!res.ok) {
      throw new Error(`${model}: HTTP ${res.status} ${data.error?.message ?? ""}`.trim());
    }
    const candidate = data.candidates?.[0];
    // Gemini 3 returns its reasoning as extra parts; only the answer counts.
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
  } finally {
    clearTimeout(timer);
  }
}

function send(
  model: string,
  env: Env,
  body: unknown,
  signal: AbortSignal,
): Promise<Response> {
  return fetch(`${API}/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    // The key travels in a header, not the query string, so it never lands in
    // logs or error messages.
    headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
    body: JSON.stringify(body),
    signal,
  });
}

/**
 * Gemini sometimes answers an omitted optional string with a long
 * "null_string_placeholder..." token, and can append the next field to it.
 * Drop the token and recover a "bg_prompt:" tail when one is present.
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
    .map((s) => {
      const translation = splitPlaceholder(s.translation);
      const bg = splitPlaceholder(s.bg_prompt);
      return {
        role: s.role,
        headline: clean(s.headline),
        sub: clean(s.sub),
        body: clean(s.body),
        arabic: s.arabic?.trim(),
        translation: translation.text,
        citation: s.citation,
        bg_prompt: bg.text || translation.bg,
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
        headline: "Ikuti kajian selanjutnya",
        body: "Simpan postingan ini dan bagikan kepada satu orang yang perlu membacanya.",
      });
    }
    if (slides.length > 8) {
      slides.splice(7, slides.length - 8, slides[slides.length - 1]!);
    }
  } else if (slides[0] && slides[0].role === "cta") {
    slides[0].role = "cover";
  }

  return {
    topic: clean(value.topic) || request.text.slice(0, 80),
    angle: clean(value.angle),
    format,
    slides,
    caption_ig: clean(value.caption_ig),
    caption_tiktok: clean(value.caption_tiktok),
    hashtags: (value.hashtags ?? []).map((h) => clean(h)).filter((h) => h.startsWith("#")).slice(0, 8),
  };
}
