import puppeteer from "@cloudflare/puppeteer";
import { dataUrl, toBase64, type Env } from "./env";
import type { Ratio } from "./types";

export interface Shot {
  name: string;
  bytes: Uint8Array;
}

const PNG_SIGNATURE = "iVBORw0KGgo";
const JPEG_SIGNATURE = "/9j/";

/** Workers AI returns base64 for Flux; detect the real type before embedding. */
function imageMime(base64: string): string {
  if (base64.startsWith(PNG_SIGNATURE)) return "image/png";
  if (base64.startsWith(JPEG_SIGNATURE)) return "image/jpeg";
  return "image/png";
}

export interface BackgroundResult {
  dataUrl: string | null;
  error?: string;
}

const HF_FLUX_URL =
  "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell";

export function parseHfTokens(raw?: string): string[] {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return [];
  if (trimmed.startsWith("[")) {
    try {
      const arr = JSON.parse(trimmed) as unknown;
      if (Array.isArray(arr)) {
        return arr.map((v) => String(v).trim()).filter(Boolean);
      }
    } catch {
      // Fall through to single token
    }
  }
  return [trimmed];
}

async function generateWithHuggingFace(
  rawToken: string | undefined,
  prompt: string,
  width: number,
  height: number,
): Promise<BackgroundResult> {
  const tokens = parseHfTokens(rawToken);
  if (!tokens.length) return { dataUrl: null, error: "HF_TOKEN not configured" };

  let lastError = "Hugging Face inference failed";
  for (const token of tokens) {
    try {
      const res = await fetch(HF_FLUX_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: prompt,
          parameters: { width, height, num_inference_steps: 4 },
        }),
        signal: AbortSignal.timeout(35_000),
      });
      if (!res.ok) {
        const msg = (await res.text().catch(() => "")).slice(0, 200);
        lastError = `HF HTTP ${res.status}${msg ? `: ${msg}` : ""}`;
        continue;
      }
      const mime = res.headers.get("content-type")?.startsWith("image/")
        ? res.headers.get("content-type")!.split(";")[0]!
        : "image/jpeg";
      const bytes = new Uint8Array(await res.arrayBuffer());
      if (!bytes.byteLength) {
        lastError = "HF returned empty image";
        continue;
      }
      return { dataUrl: dataUrl(toBase64(bytes), mime) };
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
  }
  return { dataUrl: null, error: lastError };
}

export async function generateBackground(
  env: Env,
  prompt: string,
  size?: { width: number; height: number },
): Promise<BackgroundResult> {
  const model = "@cf/black-forest-labs/flux-1-schnell" as never;
  const width = size?.width ?? 768;
  const height = size?.height ?? 960;
  let cfError: string | undefined;
  try {
    let result: unknown;
    try {
      // Flux-1-Schnell is 4-step distilled; 4 steps at 768x960 preserves quality while halving daily neuron burn.
      result = await env.AI.run(model, { prompt, steps: 4, width, height } as never);
    } catch {
      result = await env.AI.run(model, { prompt, steps: 4 } as never);
    }

    let base64 = "";
    if (result instanceof Uint8Array) {
      base64 = toBase64(result);
    } else if (result instanceof ArrayBuffer) {
      base64 = toBase64(new Uint8Array(result));
    } else if (result && typeof result === "object") {
      const candidate = (result as { image?: unknown }).image;
      if (typeof candidate === "string") base64 = candidate;
      else if (candidate instanceof Uint8Array) base64 = toBase64(candidate);
    }
    if (base64) return { dataUrl: dataUrl(base64, imageMime(base64)) };
    cfError = "Empty image response";
  } catch (error) {
    cfError = error instanceof Error ? error.message : String(error);
  }

  if (env.HF_TOKEN?.trim()) {
    const hf = await generateWithHuggingFace(env.HF_TOKEN, prompt, width, height);
    if (hf.dataUrl) return hf;
    return { dataUrl: null, error: `${cfError}; ${hf.error ?? "HF failed"}` };
  }

  return { dataUrl: null, error: cfError };
}

function decodeBase64Bytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function detectBytesMime(bytes: Uint8Array): string {
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return "image/jpeg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50) return "image/png";
  return "image/png";
}

/**
 * Fallback multi-reference Kajian poster generation using Cloudflare Workers AI
 * FLUX.2 models (`flux-2-klein-9b` -> `flux-2-klein-4b` -> `flux-2-dev`).
 */
export async function generateKajianWithFlux2(
  env: Env,
  prompt: string,
  refImages: Array<{ bytes: Uint8Array; mime: string; name: string }>,
  ratio: Ratio,
): Promise<{ bytes: Uint8Array | null; mime: string; model?: string; error?: string }> {
  const models = [
    "@cf/black-forest-labs/flux-2-klein-9b",
    "@cf/black-forest-labs/flux-2-klein-4b",
    "@cf/black-forest-labs/flux-2-dev",
  ] as const;
  const width = ratio === "tiktok" ? "768" : "832";
  const height = ratio === "tiktok" ? "1360" : "1040";
  let lastError = "Cloudflare FLUX.2 generation failed";

  for (const model of models) {
    try {
      const form = new FormData();
      form.append("prompt", prompt);
      form.append("width", width);
      form.append("height", height);
      refImages.slice(0, 4).forEach((img, i) => {
        form.append(`input_image_${i}`, new Blob([img.bytes], { type: img.mime }), img.name);
      });
      const formResponse = new Response(form);
      const result: unknown = await env.AI.run(
        model as never,
        {
          multipart: {
            body: formResponse.body!,
            contentType: formResponse.headers.get("content-type") ?? "multipart/form-data",
          },
        } as never,
      );

      let bytes: Uint8Array | null = null;
      if (result instanceof Uint8Array) {
        bytes = result;
      } else if (result instanceof ArrayBuffer) {
        bytes = new Uint8Array(result);
      } else if (result && typeof result === "object" && "image" in result) {
        const candidate = (result as { image?: unknown }).image;
        if (typeof candidate === "string" && candidate.length > 0) {
          bytes = decodeBase64Bytes(candidate);
        } else if (candidate instanceof Uint8Array) {
          bytes = candidate;
        }
      }
      if (bytes && bytes.byteLength > 0) {
        return { bytes, mime: detectBytesMime(bytes), model };
      }
      lastError = `${model}: empty image response`;
    } catch (error) {
      lastError = `${model}: ${error instanceof Error ? error.message : String(error)}`;
    }
  }
  return { bytes: null, mime: "image/png", error: lastError };
}

export interface RenderResult {
  shots: Shot[];
  browserMs: number;
}

/**
 * One browser session renders every slide at once. Element screenshots keep
 * the exact 1080px canvas, so no scaling artefacts are introduced.
 */
export async function renderSlides(
  env: Env,
  html: string,
  selectors: Array<{ id: string; name: string }>,
): Promise<RenderResult> {
  const started = Date.now();
  const browser = await puppeteer.launch(env.BROWSER);

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: "load", timeout: 60_000 });
    await page.evaluate("document.fonts.ready.then(() => true)");
    await page.evaluate("new Promise((r) => requestAnimationFrame(() => r(true)))");

    const shots: Shot[] = [];
    for (const target of selectors) {
      const element = await page.$(target.id);
      if (!element) throw new Error(`Slide ${target.id} not found in page`);
      const raw = (await element.screenshot({ type: "png", optimizeForSpeed: true })) as unknown;
      const bytes =
        raw instanceof Uint8Array
          ? raw
          : raw instanceof ArrayBuffer
            ? new Uint8Array(raw)
            : new Uint8Array(raw as ArrayBufferLike);
      shots.push({ name: target.name, bytes });
    }
    return { shots, browserMs: Date.now() - started };
  } finally {
    await browser.close().catch(() => undefined);
  }
}
