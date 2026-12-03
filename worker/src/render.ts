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

export async function generateBackground(
  env: Env,
  prompt: string,
  size?: { width: number; height: number },
): Promise<BackgroundResult> {
  const model = "@cf/black-forest-labs/flux-1-schnell" as never;
  const width = size?.width ?? 1024;
  const height = size?.height ?? 1280;
  try {
    let result: unknown;
    try {
      // Higher step count yields sharper editorial photography; fall back on older runtimes.
      result = await env.AI.run(model, { prompt, steps: 8, width, height } as never);
    } catch {
      try {
        result = await env.AI.run(model, { prompt, steps: 4, width, height } as never);
      } catch {
        result = await env.AI.run(model, { prompt, steps: 4 } as never);
      }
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
    if (!base64) return { dataUrl: null, error: "Empty image response" };
    return { dataUrl: dataUrl(base64, imageMime(base64)) };
  } catch (error) {
    return { dataUrl: null, error: error instanceof Error ? error.message : String(error) };
  }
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
