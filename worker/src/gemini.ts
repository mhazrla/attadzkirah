import type { Env } from "./env";
import { clean } from "./text";
import type { Draft, Slide } from "./types";

const API = "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-3.6-flash";
const TIMEOUT_MS = 45_000;

const SYSTEM = `You are the content editor for At-Tadzkirah TV, an Indonesian da'wah account that follows the understanding of the Salaf and publishes on Instagram and TikTok.

Turn the user's topic or source link into a short carousel script.

OUTPUT LANGUAGE
- Every slide text, caption and hashtag is written in Indonesian.
- Never use emoji, icons, arrows, bullet glyphs, em dashes or decorative symbols.
- Keep sentences plain and direct. No clickbait that the content cannot support.

STRUCTURE
- 6 to 8 slides. Slide 1 is "cover", the last slide is "cta".
- Include at least one "dalil" slide when the topic allows it.
- One idea per slide.
- cover headline: max 52 characters, a hook, not a summary.
- other headlines: max 64 characters.
- body: max 240 characters.
- "sub" is a single short line, max 80 characters.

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
- caption_ig: 700 to 1200 characters. First line is the hook, then short paragraphs, then one call to action, then the hashtags on the final line.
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
    slides: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          role: { type: "STRING", enum: ["cover", "dalil", "poin", "quote", "cta"] },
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
        required: ["role", "headline"],
      },
    },
    caption_ig: { type: "STRING" },
    caption_tiktok: { type: "STRING" },
    hashtags: { type: "ARRAY", items: { type: "STRING" } },
  },
  required: ["topic", "angle", "slides", "caption_ig", "caption_tiktok", "hashtags"],
} as const;

export interface DraftRequest {
  kind: "topic" | "link";
  text: string;
  style: string;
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
    for (const useTools of request.kind === "link" ? [true, false] : [false]) {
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
  const instruction =
    request.kind === "link"
      ? `SOURCE LINK (read it with the url context tool): ${request.text}\n\n` +
        `Write the carousel from what this page actually reports. Do not add facts it does not contain.`
      : `TOPIC: ${request.text}\n\nBuild the carousel around this topic.`;

  const userText =
    `${instruction}\n\n` +
    `VISUAL STYLE: ${request.style}.\n` +
    `BRAND: At-Tadzkirah TV. Instagram @attadzkirahtvofficial, TikTok @at_tadzkirahtv, YouTube @at-tadzkirahtv.`;

  const body: Record<string, unknown> = {
    systemInstruction: { parts: [{ text: SYSTEM }] },
    contents: [{ role: "user", parts: [{ text: userText }] }],
    generationConfig: {
      temperature: 0.7,
      topP: 0.9,
      maxOutputTokens: 8192,
      responseMimeType: "application/json",
      responseSchema: SCHEMA,
    },
  };
  if (useTools) body.tools = [{ urlContext: {} }];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(
      `${API}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      },
    );
    const data = (await res.json()) as GeminiResponse;
    if (!res.ok) {
      throw new Error(`${model}: HTTP ${res.status} ${data.error?.message ?? ""}`.trim());
    }
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    if (!text.trim()) {
      throw new Error(`${model}: empty response (${data.candidates?.[0]?.finishReason ?? "?"})`);
    }
    return JSON.parse(text);
  } finally {
    clearTimeout(timer);
  }
}

function normalize(raw: unknown, request: DraftRequest): Draft {
  const value = raw as Partial<Draft> | null;
  if (!value || !Array.isArray(value.slides) || value.slides.length === 0) {
    throw new DraftError("Model returned no slides");
  }

  const slides: Slide[] = value.slides
    .filter((s): s is Slide => Boolean(s) && typeof s.headline === "string")
    .slice(0, 8)
    .map((s) => ({
      role: s.role,
      headline: clean(s.headline),
      sub: clean(s.sub),
      body: clean(s.body),
      arabic: s.arabic?.trim(),
      translation: clean(s.translation),
      citation: s.citation,
      bg_prompt: s.bg_prompt?.trim(),
    }));

  if (slides.length < 3) throw new DraftError("Model returned too few slides");

  if (slides[0]?.role !== "cover") slides.unshift({ role: "cover", headline: slides[0]?.headline ?? request.text });
  if (slides[slides.length - 1]?.role !== "cta") {
    slides.push({
      role: "cta",
      headline: "Ikuti kajian selanjutnya",
      body: "Simpan postingan ini dan bagikan kepada satu orang yang perlu membacanya.",
    });
  }

  return {
    topic: clean(value.topic) || request.text.slice(0, 80),
    angle: clean(value.angle),
    slides,
    caption_ig: clean(value.caption_ig),
    caption_tiktok: clean(value.caption_tiktok),
    hashtags: (value.hashtags ?? []).map((h) => clean(h)).filter((h) => h.startsWith("#")).slice(0, 8),
  };
}
