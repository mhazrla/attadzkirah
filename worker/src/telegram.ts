import { toBase64, type Env } from "./env";

interface TgResponse<T> {
  ok: boolean;
  result?: T;
  description?: string;
  parameters?: { retry_after?: number };
}

export async function tg<T = unknown>(
  env: Env,
  method: string,
  payload: Record<string, unknown>,
): Promise<T> {
  const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as TgResponse<T>;
  if (!data.ok) throw new Error(`Telegram ${method}: ${data.description ?? res.status}`);
  return data.result as T;
}

export interface InlineButton {
  text: string;
  callback_data: string;
}

export async function sendMessage(
  env: Env,
  chatId: number,
  text: string,
  buttons?: InlineButton[][],
): Promise<number> {
  const payload: Record<string, unknown> = {
    chat_id: chatId,
    text: text.length > 4096 ? `${text.slice(0, 4093)}...` : text,
    disable_web_page_preview: true,
  };
  if (buttons) payload.reply_markup = { inline_keyboard: buttons };
  const message = await tg<{ message_id: number }>(env, "sendMessage", payload);
  return message.message_id;
}

export async function editMessageText(
  env: Env,
  chatId: number,
  messageId: number,
  text: string,
  buttons?: InlineButton[][],
): Promise<void> {
  const payload: Record<string, unknown> = {
    chat_id: chatId,
    message_id: messageId,
    text: text.length > 4096 ? `${text.slice(0, 4093)}...` : text,
    disable_web_page_preview: true,
  };
  if (buttons) payload.reply_markup = { inline_keyboard: buttons };
  try {
    await tg(env, "editMessageText", payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!/message is not modified/i.test(message)) throw error;
  }
}

export async function deleteMessage(env: Env, chatId: number, messageId: number): Promise<void> {
  try {
    await tg(env, "deleteMessage", { chat_id: chatId, message_id: messageId });
  } catch {
    // Older than 48h or already gone; nothing to do.
  }
}

export async function editMessageReplyMarkup(env:Env,chatId:number,messageId:number,buttons:InlineButton[][]=[]):Promise<void>{
  try{
    await tg(env,'editMessageReplyMarkup',{chat_id:chatId,message_id:messageId,reply_markup:{inline_keyboard:buttons}});
  }catch(error){if(!/message is not modified/i.test(error instanceof Error?error.message:String(error)))throw error;}
}

export async function answerCallbackQuery(
  env: Env,
  id: string,
  text?: string,
): Promise<void> {
  const payload: Record<string, unknown> = { callback_query_id: id };
  if (text) payload.text = text;
  await tg(env, "answerCallbackQuery", payload).catch(() => undefined);
}

async function postForm<T>(env: Env, method: string, form: FormData): Promise<T> {
  const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    body: form,
  });
  const data = (await res.json()) as TgResponse<T>;
  if (!data.ok) throw new Error(`Telegram ${method}: ${data.description ?? res.status}`);
  return data.result as T;
}

export async function sendDocumentBytes(
  env: Env,
  chatId: number,
  bytes: Uint8Array,
  name: string,
  mime: string,
  caption?: string,
): Promise<number> {
  const form = new FormData();
  form.append("chat_id", String(chatId));
  form.append("document", new Blob([bytes], { type: mime }), name);
  if (caption) form.append("caption", caption.slice(0, 1024));
  const result = await postForm<{ message_id: number }>(env, "sendDocument", form);
  return result?.message_id ?? 0;
}

/**
 * Send slides as one album of documents. Documents avoid Telegram's JPEG
 * recompression, which would soften the typography.
 */
export async function sendAlbum(
  env: Env,
  chatId: number,
  items: Array<{ bytes: Uint8Array; name: string; mime?: string }>,
): Promise<number[]> {
  const mimeOfItem = (item: { name: string; mime?: string }) =>
    item.mime || (/\.(?:jpe?g)$/i.test(item.name) ? "image/jpeg" : "image/png");
  const ids: number[] = [];
  for (let start = 0; start < items.length; start += 10) {
    const chunk = items.slice(start, start + 10);
    if (chunk.length === 1) {
      const only = chunk[0]!;
      ids.push(await sendDocumentBytes(env, chatId, only.bytes, only.name, mimeOfItem(only)));
      continue;
    }
    const form = new FormData();
    form.append("chat_id", String(chatId));
    form.append(
      "media",
      JSON.stringify(
        chunk.map((_, i) => ({ type: "document", media: `attach://file${i}` })),
      ),
    );
    chunk.forEach((item, i) => {
      form.append(`file${i}`, new Blob([item.bytes], { type: mimeOfItem(item) }), item.name);
    });
    const result = await postForm<Array<{ message_id: number }>>(env, "sendMediaGroup", form);
    for (const message of result ?? []) ids.push(message.message_id);
  }
  return ids;
}

/** Send preview images as compressed photo albums with per-image captions. */
export async function sendPhotoAlbum(
  env: Env,
  chatId: number,
  items: Array<{ bytes: Uint8Array; name: string; caption?: string }>,
): Promise<number[]> {
  const ids: number[] = [];
  for (let start = 0; start < items.length; start += 10) {
    const chunk = items.slice(start, start + 10);
    if (chunk.length === 1) {
      const only = chunk[0]!;
      const form = new FormData();
      form.append("chat_id", String(chatId));
      form.append("photo", new Blob([only.bytes], { type: "image/jpeg" }), only.name);
      if (only.caption) form.append("caption", only.caption.slice(0, 1024));
      const res = await postForm<{ message_id: number }>(env, "sendPhoto", form);
      ids.push(res.message_id);
      continue;
    }
    const form = new FormData();
    form.append("chat_id", String(chatId));
    form.append(
      "media",
      JSON.stringify(
        chunk.map((item, i) => ({
          type: "photo",
          media: `attach://file${i}`,
          ...(item.caption ? { caption: item.caption.slice(0, 1024) } : {}),
        })),
      ),
    );
    chunk.forEach((item, i) => {
      form.append(`file${i}`, new Blob([item.bytes], { type: "image/jpeg" }), item.name);
    });
    const result = await postForm<Array<{ message_id: number }>>(env, "sendMediaGroup", form);
    for (const message of result ?? []) ids.push(message.message_id);
  }
  return ids;
}

export function webhookSecretToken(env: Env): string {
  return (env.WEBHOOK_SECRET || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 256);
}

export async function setWebhook(env: Env, url: string): Promise<unknown> {
  return tg(env, "setWebhook", {
    url,
    drop_pending_updates: true,
    allowed_updates: ["message", "callback_query"],
    secret_token: webhookSecretToken(env),
  });
}

export async function setMyCommands(
  env: Env,
  commands: Array<{ command: string; description: string }>,
): Promise<unknown> {
  return tg(env, "setMyCommands", { commands });
}

export async function getMe(env: Env): Promise<{ username?: string }> {
  return tg<{ username?: string }>(env, "getMe", {});
}

function imageMimeFromPath(path: string): string {
  const lower = path.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  return "image/jpeg";
}

/** Fetch an image sent by the user from Telegram's File API into memory for Gemini Vision. */
export async function downloadFile(
  env: Env,
  fileId: string,
): Promise<{ base64: string; mime: string }> {
  const file = await tg<{ file_path?: string }>(env, "getFile", { file_id: fileId });
  if (!file.file_path) throw new Error("Telegram getFile returned no file_path");
  const res = await fetch(`https://api.telegram.org/file/bot${env.TELEGRAM_BOT_TOKEN}/${file.file_path}`);
  if (!res.ok) throw new Error(`Telegram file download: HTTP ${res.status}`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (bytes.byteLength > 4 * 1024 * 1024) {
    throw new Error("Reference image is larger than 4 MB. Send a compressed photo instead.");
  }
  const mime = res.headers.get("content-type")?.startsWith("image/")
    ? res.headers.get("content-type")!
    : imageMimeFromPath(file.file_path);
  return { base64: toBase64(bytes), mime };
}
