export interface Env {
  TELEGRAM_BOT_TOKEN: string;
  GEMINI_API_KEY: string;
  GEMINI_API_KEYS_EXTRA?: string;
  WEBHOOK_SECRET: string;
  OWNER_CHAT_ID?: string;
  AI_MODEL?: string;
  AI_FALLBACK_MODEL?: string;
  VISION_MODEL?: string;
  VISION_REVIEW_MODEL?: string;
  HF_TOKEN?: string;
  ASSETS: Fetcher;
  AI: Ai;
  BROWSER: Fetcher;
  JOBS: DurableObjectNamespace;
}

/** Fetch a file from the Worker's static assets. Public paths carry the /a/ prefix. */
export function asset(env: Env, path: string): Promise<Response> {
  const internal = path.startsWith("/a/") ? path.slice(2) : path;
  return env.ASSETS.fetch(new Request(`https://assets.local${internal}`));
}

export async function assetText(env: Env, path: string): Promise<string> {
  const res = await asset(env, path);
  if (!res.ok) throw new Error(`Asset ${path} -> HTTP ${res.status}`);
  return res.text();
}

export async function assetBase64(
  env: Env,
  path: string,
): Promise<{ base64: string; mime: string }> {
  const res = await asset(env, path);
  if (!res.ok) throw new Error(`Asset ${path} -> HTTP ${res.status}`);
  const mime = res.headers.get("content-type") ?? mimeOf(path);
  return { base64: toBase64(new Uint8Array(await res.arrayBuffer())), mime };
}

export function mimeOf(path: string): string {
  if (path.endsWith(".jpg") || path.endsWith(".jpeg")) return "image/jpeg";
  if (path.endsWith(".png")) return "image/png";
  if (path.endsWith(".woff2")) return "font/woff2";
  if (path.endsWith(".ttf")) return "font/ttf";
  if (path.endsWith(".json")) return "application/json";
  return "application/octet-stream";
}

export function toBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function dataUrl(base64: string, mime: string): string {
  return `data:${mime};base64,${base64}`;
}
