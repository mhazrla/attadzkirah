import puppeteer from "@cloudflare/puppeteer";
import { dataUrl, toBase64, type Env } from "./env";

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
    await page.evaluate("Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 8000))])");
    await page.evaluate("window.__attAutoFit && window.__attAutoFit()");
    await page.evaluate("new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))");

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
