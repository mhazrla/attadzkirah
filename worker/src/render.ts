import puppeteer from "@cloudflare/puppeteer";
import { VISION_INSPECTION_SCRIPT, KAJIAN_TITLE_FIT_SCRIPT, type ContentInspection } from './vision-inspection';
import type { VisionImage } from './gemini';
import type { Ratio } from './types';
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

export interface ImageUsage {
  provider: "cf" | "hf";
  model: string;
  neurons: number;
}

export interface BackgroundResult {
  dataUrl: string | null;
  error?: string;
  usage?: ImageUsage;
  cfExhausted?: boolean;
}

const HF_FLUX_URL =
  "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell";

/** Estimate Cloudflare Workers AI neuron cost from published per-model pricing. */
export function estimateImageNeurons(
  model: string,
  width: number,
  height: number,
  hasInputImage: boolean,
  steps = 4,
): number {
  if (model.includes("flux-2-klein-9b")) {
    const outMp = Math.max(1, Math.ceil((width * height) / 1_000_000));
    return Math.round(outMp * 1363.64 + (hasInputImage ? 181.82 : 0));
  }
  if (model.includes("flux-2-klein-4b")) {
    const tiles = Math.max(1, Math.ceil((width * height) / (512 * 512)));
    return Math.round(tiles * 26.05 + (hasInputImage ? tiles * 5.37 : 0));
  }
  const tiles = Math.max(1, Math.ceil((width * height) / (512 * 512)));
  return Math.round(tiles * 4.8 + steps * 9.6);
}

function isCfNeuronExhausted(errMsg: string): boolean {
  return /\b4006\b|used up[^.\n]*allocation|daily free allocation/i.test(errMsg);
}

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
      return {
        dataUrl: dataUrl(toBase64(bytes), mime),
        usage: { provider: "hf", model: "FLUX.1-schnell", neurons: 0 },
      };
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
    if (base64) {
      return {
        dataUrl: dataUrl(base64, imageMime(base64)),
        usage: {
          provider: "cf",
          model,
          neurons: estimateImageNeurons(model, width, height, false, 4),
        },
      };
    }
    cfError = "Empty image response";
  } catch (error) {
    cfError = error instanceof Error ? error.message : String(error);
  }

  const cfExhausted = isCfNeuronExhausted(cfError);
  if (env.HF_TOKEN?.trim()) {
    const hf = await generateWithHuggingFace(env.HF_TOKEN, prompt, width, height);
    if (hf.dataUrl) return { ...hf, cfExhausted };
    return { dataUrl: null, error: `${cfError}; ${hf.error ?? "HF failed"}`, cfExhausted };
  }

  return { dataUrl: null, error: cfError, cfExhausted };
}

export interface RenderResult {
  shots: Shot[];
  browserMs: number;
  previews: Shot[];
  issues: string[];
}

export async function generateReferenceBackground(env: Env, reference: VisionImage, prompt: string, ratio: Ratio, variation?: string): Promise<BackgroundResult> {
  const bytes=Uint8Array.from(atob(reference.base64),c=>c.charCodeAt(0));
  const refW = ratio === "ig" ? 832 : 768;
  const refH = ratio === "ig" ? 1040 : 1360;
  let lastError='Reference background generation failed';
  let cfExhausted = false;
  for(const model of ['@cf/black-forest-labs/flux-2-klein-9b','@cf/black-forest-labs/flux-2-klein-4b']) {
    try {
      const form=new FormData();
      form.append('prompt',`${variation ? 'Generate a new text-free background from the measured spatial description below.' : 'Use the input poster ONLY as a composition and material reference.'} Erase/remove ALL text, letters, numbers, branding, watermark and logos; reconstruct those surfaces cleanly. Preserve subject scale and placement, horizon, wood/paper/glass surfaces, depth and text-safe negative space. ${variation ? `Create a fresh background variation: ${variation}. Change scenery and atmosphere only; preserve the same light/dark text zones and foreground silhouette placement. Follow this variation instead of copying the original scenery or exact colors.` : 'Preserve the original scene, lighting and colors.'} Do not generate any writing. ${prompt}`);
      if(!variation)form.append('input_image_0',new Blob([bytes],{type:reference.mime}),'reference');
      form.append('width',String(refW));
      form.append('height',String(refH));
      const request=new Response(form);
      const raw:unknown=await env.AI.run(model as never,{multipart:{body:request.body!,contentType:request.headers.get('content-type')!}} as never);
      const encoded=raw && typeof raw==='object' && 'image' in raw ? (raw as {image:unknown}).image : raw;
      const base64=typeof encoded==='string'?encoded:encoded instanceof Uint8Array?toBase64(encoded):encoded instanceof ArrayBuffer?toBase64(new Uint8Array(encoded)):'';
      if(!base64) throw new Error('Empty reference image response');
      return {
        dataUrl:dataUrl(base64,imageMime(base64)),
        usage:{provider:'cf',model,neurons:estimateImageNeurons(model,refW,refH,!variation)},
      };
    } catch(error) {
      lastError=error instanceof Error?error.message:String(error);
      if (isCfNeuronExhausted(lastError)) cfExhausted = true;
    }
  }
  if (env.HF_TOKEN?.trim()) {
    const hf = await generateWithHuggingFace(env.HF_TOKEN, prompt, 768, ratio === "ig" ? 960 : 1344);
    if (hf.dataUrl) return { ...hf, cfExhausted };
    return { dataUrl: null, error: `${lastError}; ${hf.error ?? "HF failed"}`, cfExhausted };
  }
  return {dataUrl:null,error:lastError,cfExhausted};
}

/**
 * Reuse an idle Cloudflare Browser Rendering session when available, or launch
 * one with keep_alive and automatic 429 backoff so multi-pass reviews never hit
 * the 3-browsers/minute rate limit.
 */
async function acquireBrowser(env: Env) {
  try {
    const sessions = await puppeteer.sessions(env.BROWSER);
    const idle = sessions.find((s) => !s.connectionId);
    if (idle) {
      try {
        return await puppeteer.connect(env.BROWSER, idle.sessionId);
      } catch {
        // Session expired between list and connect; fall through to launch.
      }
    }
  } catch {
    // sessions() unavailable; fall through to launch.
  }

  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await puppeteer.launch(env.BROWSER, { keep_alive: 60_000 });
    } catch (error) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);
      if (!/429|rate limit/i.test(msg) || attempt === 2) throw error;
      let waitMs = (attempt + 1) * 12_000;
      try {
        const limits = await puppeteer.limits(env.BROWSER);
        if (limits.timeUntilNextAllowedBrowserAcquisition > 0) {
          waitMs = Math.min(30_000, limits.timeUntilNextAllowedBrowserAcquisition + 1_000);
        }
      } catch {
        // Ignore limits() error and use default backoff.
      }
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
  throw lastError;
}

/**
 * One browser session renders every slide at once. Element screenshots keep
 * the exact 1080px canvas, so no scaling artefacts are introduced.
 */
export async function renderSlides(
  env: Env,
  html: string,
  selectors: Array<{ id: string; name: string }>,
  inspection?: ContentInspection[],
): Promise<RenderResult> {
  const started = Date.now();
  const browser = await acquireBrowser(env);
  let page: Awaited<ReturnType<typeof browser.newPage>> | undefined;

  try {
    page = await browser.newPage();
    await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: "load", timeout: 60_000 });
    await page.evaluate("Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 8000))])");
    await page.evaluate("window.__attDakwahType && window.__attDakwahType()");
    if (!inspection || inspection.some(i=>i.classicAutoFit)) await page.evaluate("window.__attAutoFit && window.__attAutoFit()");
    const fitIssues = inspection ? await page.evaluate(`(${KAJIAN_TITLE_FIT_SCRIPT})(${JSON.stringify(inspection)})`) as string[] : [];
    const issues = inspection ? [...fitIssues,...await page.evaluate(`(${VISION_INSPECTION_SCRIPT})(${JSON.stringify(inspection)})`) as string[]] : [];
    if (inspection && await page.evaluate(`Array.from(document.images).some(i=>!i.complete||!i.naturalWidth)||Array.from(document.fonts).some(f=>f.status==='error')`)) {
      issues.push('A required background, logo or font failed to load');
    }
    await page.evaluate("new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))");

    const shots: Shot[] = [];
    const previews: Shot[] = [];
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
      if (inspection) {
        const preview = await element.screenshot({type:'jpeg',quality:70});
        previews.push({name:target.name,bytes:new Uint8Array(preview as Uint8Array)});
      }
    }
    return { shots, previews, issues, browserMs: Date.now() - started };
  } finally {
    await page?.close?.().catch(() => undefined);
    if (typeof browser.disconnect === "function") {
      await browser.disconnect().catch(() => browser.close?.().catch(() => undefined));
    } else {
      await browser.close?.().catch(() => undefined);
    }
  }
}
