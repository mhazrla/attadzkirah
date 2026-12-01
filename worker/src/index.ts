import { asset, type Env } from "./env";
import { buildMarkdown, selfTest } from "./pipeline";
import { BRAND } from "./slides";
import {
  isStyleId,
  STYLE_DESCRIPTIONS,
  STYLE_IDS,
  STYLE_LABELS,
  type StyleChoice,
} from "./styles";
import {
  answerCallbackQuery,
  getMe,
  sendDocumentBytes,
  sendMessage,
  sendPhotoAlbum,
  setMyCommands,
  setWebhook,
  webhookSecretToken,
  type InlineButton,
} from "./telegram";
import type { JobState } from "./types";

export { JobDO } from "./session";

const COMMANDS = [
  { command: "create", description: "Create a post from a topic" },
  { command: "single", description: "Create a single-image post" },
  { command: "link", description: "Create a post from a link" },
  { command: "ref", description: "Manage a custom design reference" },
  { command: "style", description: "Choose the visual style" },
  { command: "styles", description: "Preview all 13 design styles with images" },
  { command: "status", description: "Show the last job" },
  { command: "export", description: "Resend the script as Markdown" },
  { command: "cancel", description: "Clear the current job" },
  { command: "help", description: "How to use this bot" },
];

/** Longest topic or URL accepted. Protects the model call from a wall of text. */
const MAX_INPUT = 600;

const HELP = `At-Tadzkirah TV carousel bot

Send a topic, link, or design reference image and the bot returns a ready-to-post visual:
single image or carousel, Instagram 4:5 and TikTok 9:16, two captions and a Markdown script.

Commands
/create <topic>          AI picks single or carousel
/create single <topic>   force a single image
/create 5 <topic>        force a 5-slide carousel
/single <topic>          shortcut for a single image
/link <url>              create from a page you send
/ref                     check or clear (/ref clear) your saved design reference
/style                   choose or randomise the visual style (/style <id>)
/styles                  send sample images of all 13 design styles
/status                  show the last job
/export                  resend the script as Markdown
/cancel                  clear the current job
/help                    this message
/id                      show this chat's id

Custom design reference
Send any poster/design photo (alone to save it, or with a topic caption like "/create Keutamaan sabar"),
or reply to a photo with /create <topic>. AI adapts its background, font style, palette, and layout
automatically to your new topic without copying the reference verbatim.

Every Qur'an citation is checked against a local corpus and the Arabic text is
replaced with the canonical ayah. Images are generated, sent, and discarded.`;

const STYLE_HINT = `Visual styles: random, ${STYLE_IDS.map((id) => `${id} (${STYLE_LABELS[id]})`).join(", ")}.`;

interface TgPhotoSize {
  file_id: string;
  file_size?: number;
}

interface TgDocument {
  file_id: string;
  mime_type?: string;
  file_size?: number;
}

interface TgMessage {
  chat?: { id?: number };
  text?: string;
  caption?: string;
  photo?: TgPhotoSize[];
  document?: TgDocument;
  reply_to_message?: {
    photo?: TgPhotoSize[];
    document?: TgDocument;
  };
}

function isOwner(env: Env, chatId: number): boolean {
  const owner = env.OWNER_CHAT_ID?.trim();
  if (!owner) return true;
  return owner.split(",").map((v) => v.trim()).includes(String(chatId));
}

function jobStub(env: Env, chatId: number) {
  return env.JOBS.get(env.JOBS.idFromName(String(chatId)));
}

async function readJob(env: Env, chatId: number): Promise<JobState | null> {
  const res = await jobStub(env, chatId).fetch("https://do/state", {
    method: "POST",
    body: JSON.stringify({ op: "state" }),
  });
  return (await res.json()) as JobState | null;
}

type StartResult = { ok: true; job: JobState } | { ok: false; busy: true };

async function startJob(
  env: Env,
  chatId: number,
  kind: "topic" | "link",
  text: string,
  style: StyleChoice,
  format: "single" | "carousel" | "auto",
  count: number,
  referenceFileId?: string,
): Promise<StartResult> {
  const res = await jobStub(env, chatId).fetch("https://do/start", {
    method: "POST",
    body: JSON.stringify({
      op: "start",
      chatId,
      kind,
      text,
      style,
      format,
      count,
      referenceFileId,
    }),
  });
  if (res.status === 409) return { ok: false, busy: true };
  return { ok: true, job: (await res.json()) as JobState };
}

const BUSY = "A carousel is already running in this chat. Wait for it to finish, or send /cancel.";

async function readPrefs(
  env: Env,
  chatId: number,
): Promise<{ style: StyleChoice | null; referenceFileId: string | null }> {
  const res = await jobStub(env, chatId).fetch("https://do/prefs", {
    method: "POST",
    body: JSON.stringify({ op: "prefs" }),
  });
  const data = (await res.json()) as { style?: string | null; referenceFileId?: string | null };
  const raw = data.style ?? null;
  const style: StyleChoice | null =
    raw === "random" ? "random" : raw && isStyleId(raw) ? raw : null;
  return { style, referenceFileId: data.referenceFileId ?? null };
}

async function saveStylePref(env: Env, chatId: number, style: StyleChoice): Promise<void> {
  await jobStub(env, chatId).fetch("https://do/style", {
    method: "POST",
    body: JSON.stringify({ op: "style", style }),
  });
}

async function saveRefPref(env: Env, chatId: number, fileId: string | null): Promise<void> {
  await jobStub(env, chatId).fetch("https://do/ref", {
    method: "POST",
    body: JSON.stringify({ op: "ref", fileId }),
  });
}

function pickPhotoFileId(photos: TgPhotoSize[] | undefined): string | null {
  if (!photos?.length) return null;
  const underLimit = photos.filter((p) => !p.file_size || p.file_size <= 4 * 1024 * 1024);
  const chosen = underLimit[underLimit.length - 1] ?? photos[0];
  return chosen?.file_id ?? null;
}

function extractImageFileId(msg: TgMessage): string | null {
  const directPhoto = pickPhotoFileId(msg.photo);
  if (directPhoto) return directPhoto;
  if (msg.document?.mime_type?.startsWith("image/")) {
    return msg.document.file_id;
  }
  const replyPhoto = pickPhotoFileId(msg.reply_to_message?.photo);
  if (replyPhoto) return replyPhoto;
  if (msg.reply_to_message?.document?.mime_type?.startsWith("image/")) {
    return msg.reply_to_message.document.file_id;
  }
  return null;
}

function parseCreateArgs(raw: string): {
  format: "single" | "carousel" | "auto";
  count: number;
  text: string;
} {
  let text = raw.trim();
  let format: "single" | "carousel" | "auto" = "auto";
  let count = 0;

  const first = text.split(/\s+/)[0]?.toLowerCase() ?? "";
  if (first === "single" || first === "carousel") {
    format = first as "single" | "carousel";
    text = text.slice(first.length).trim();
  } else if (/^[1-8]$/.test(first)) {
    const n = Number(first);
    if (n === 1) format = "single";
    else {
      format = "carousel";
      count = Math.max(4, Math.min(8, n));
    }
    text = text.slice(first.length).trim();
  }

  return { format, count, text };
}

function stylePickerButtons(): InlineButton[][] {
  const styleButtons: InlineButton[] = [
    { text: "Random", callback_data: "style:random:next" },
    ...STYLE_IDS.map((style) => ({ text: STYLE_LABELS[style], callback_data: `style:${style}:next` })),
  ];
  const buttons: InlineButton[][] = [
    [{ text: `Preview all ${STYLE_IDS.length} styles (images)`, callback_data: "styles:gallery" }],
  ];
  for (let i = 0; i < styleButtons.length; i += 2) buttons.push(styleButtons.slice(i, i + 2));
  return buttons;
}

async function sendStyleGallery(env: Env, chatId: number): Promise<void> {
  const items = await Promise.all(
    STYLE_IDS.map(async (id, i) => {
      const res = await asset(env, `/a/styles/${id}.jpg`);
      if (!res.ok) throw new Error(`Style preview ${id}.jpg -> HTTP ${res.status}`);
      return {
        bytes: new Uint8Array(await res.arrayBuffer()),
        name: `${id}.jpg`,
        caption: `${i + 1}. ${STYLE_LABELS[id]} (/style ${id})\n${STYLE_DESCRIPTIONS[id]}`,
      };
    }),
  );
  await sendPhotoAlbum(env, chatId, items);
  await sendMessage(env, chatId, "Pick a style below, or leave it on Random.", stylePickerButtons());
}

async function launchJob(
  env: Env,
  chatId: number,
  kind: "topic" | "link",
  text: string,
  format: "single" | "carousel" | "auto",
  count: number,
  explicitRef?: string | null,
): Promise<void> {
  const [job, prefs] = await Promise.all([readJob(env, chatId), readPrefs(env, chatId)]);
  const style: StyleChoice =
    prefs.style ??
    (job?.style === "random" || (job?.style && isStyleId(job.style)) ? job.style : "random");
  const refId = explicitRef ?? prefs.referenceFileId ?? undefined;
  const started = await startJob(env, chatId, kind, text, style, format, count, refId);
  if (!started.ok) await sendMessage(env, chatId, BUSY);
}

async function handleMessage(env: Env, chatId: number, msg: TgMessage): Promise<void> {
  const owner = isOwner(env, chatId);
  const directImage =
    pickPhotoFileId(msg.photo) ??
    (msg.document?.mime_type?.startsWith("image/") ? msg.document.file_id : null);
  const imageFileId = directImage ?? extractImageFileId(msg);

  const rawInput = (msg.text ?? msg.caption ?? "").trim();

  // Photo/image sent without text or with "/ref" saves the reference for upcoming jobs.
  if (directImage && (!rawInput || /^\/ref(?:@\S+)?$/i.test(rawInput))) {
    if (!owner) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
    await saveRefPref(env, chatId, directImage);
    await sendMessage(
      env,
      chatId,
      "Design reference saved.\n\nSend /create <topic>, /single <topic>, or /link <url> and AI will adapt its background, font style, palette, and layout to your topic (without copying it verbatim). Send /ref clear to reset.",
    );
    return;
  }

  // Photo/image sent with a plain topic caption acts directly as /create <caption text>.
  const effectiveText =
    directImage && rawInput && !rawInput.startsWith("/") ? `/create ${rawInput}` : rawInput;

  if (!effectiveText) return;

  if (directImage && owner) {
    await saveRefPref(env, chatId, directImage);
  }

  const [commandRaw] = effectiveText.split(/\s+/);
  const command = (commandRaw ?? "").replace(/^\//, "").split("@")[0]?.toLowerCase() ?? "";
  const argument = effectiveText.slice(commandRaw?.length ?? 0).trim();

  switch (command) {
    case "start":
    case "help": {
      await sendMessage(env, chatId, HELP);
      return;
    }
    case "id": {
      await sendMessage(
        env,
        chatId,
        `Chat id: ${chatId}\n\nTo make this bot private, set OWNER_CHAT_ID to this number ` +
          `(comma-separated for several chats) and only those chats can start jobs.`,
      );
      return;
    }
    case "ref": {
      if (!owner) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
      const arg = argument.toLowerCase();
      if (arg === "clear" || arg === "reset" || arg === "off") {
        await saveRefPref(env, chatId, null);
        await sendMessage(env, chatId, "Design reference cleared. Preset styles will be used.");
        return;
      }
      const prefs = await readPrefs(env, chatId);
      await sendMessage(
        env,
        chatId,
        prefs.referenceFileId
          ? "A custom design reference is active. Send /create <topic> to use it, send a new photo to replace it, or send /ref clear to switch back to presets."
          : "No design reference saved. Send any poster/design photo (alone or with a topic caption) to adapt its style, fonts, and layout.",
      );
      return;
    }
    case "styles":
    case "preview": {
      await sendStyleGallery(env, chatId);
      return;
    }
    case "gaya":
    case "style": {
      const picked = argument.toLowerCase();
      if (picked === "random" || isStyleId(picked)) {
        const style: StyleChoice = picked === "random" ? "random" : picked;
        await Promise.all([saveStylePref(env, chatId, style), saveRefPref(env, chatId, null)]);
        const label = style === "random" ? "Random" : STYLE_LABELS[style];
        await sendMessage(env, chatId, `Style set to ${label}. Send /create <topic> to use it.`);
        return;
      }
      await sendMessage(
        env,
        chatId,
        `Choose a style for the next post (or tap Preview to see sample images).\n\n${STYLE_HINT}`,
        stylePickerButtons(),
      );
      return;
    }
    case "buat":
    case "create": {
      if (!owner) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
      const parsed = parseCreateArgs(argument);
      if (!parsed.text) return void (await sendMessage(env, chatId, "Usage: /create <topic>"));
      if (parsed.text.length > MAX_INPUT) {
        return void (await sendMessage(
          env,
          chatId,
          `That topic is too long (${parsed.text.length}/${MAX_INPUT} characters). Send a shorter one.`,
        ));
      }
      await launchJob(env, chatId, "topic", parsed.text, parsed.format, parsed.count, imageFileId);
      return;
    }
    case "single": {
      if (!owner) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
      if (!argument) return void (await sendMessage(env, chatId, "Usage: /single <topic>"));
      if (argument.length > MAX_INPUT) {
        return void (await sendMessage(
          env,
          chatId,
          `That topic is too long (${argument.length}/${MAX_INPUT} characters). Send a shorter one.`,
        ));
      }
      await launchJob(env, chatId, "topic", argument, "single", 1, imageFileId);
      return;
    }
    case "isu":
    case "link": {
      if (!owner) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
      const parsed = parseCreateArgs(argument);
      if (!/^https?:\/\//i.test(parsed.text)) {
        return void (await sendMessage(env, chatId, "Usage: /link <https://...>"));
      }
      if (parsed.text.length > MAX_INPUT) {
        return void (await sendMessage(env, chatId, "That link is too long. Send a shorter URL."));
      }
      await launchJob(env, chatId, "link", parsed.text, parsed.format, parsed.count, imageFileId);
      return;
    }
    case "status": {
      const [job, prefs] = await Promise.all([readJob(env, chatId), readPrefs(env, chatId)]);
      if (!job) return void (await sendMessage(env, chatId, "No job yet. Start with /create <topic>."));
      const styleLabel =
        job.style === "random"
          ? `Random (${job.resolvedStyle ? STYLE_LABELS[job.resolvedStyle] : "pending"})`
          : STYLE_LABELS[job.style] ?? job.style;
      await sendMessage(
        env,
        chatId,
        [
          `Status: ${job.status}`,
          `Input: ${job.text}`,
          `Format: ${job.format ?? "carousel"}${job.count ? ` (${job.count})` : ""}`,
          `Style: ${job.referenceFileId ? "Custom reference (AI-adapted)" : styleLabel}`,
          prefs.referenceFileId ? "Saved reference: active (/ref clear to reset)" : "",
          job.error ? `Error: ${job.error}` : "",
          job.notes?.length ? `Notes: ${job.notes.length}` : "",
        ]
          .filter(Boolean)
          .join("\n"),
      );
      return;
    }
    case "cancel": {
      await jobStub(env, chatId).fetch("https://do/clear", {
        method: "POST",
        body: JSON.stringify({ op: "clear" }),
      });
      await sendMessage(env, chatId, "Job cleared.");
      return;
    }
    case "export": {
      const job = await readJob(env, chatId);
      if (!job?.draft) return void (await sendMessage(env, chatId, "No finished carousel to export."));
      const markdown = buildMarkdown(job.draft, job.notes ?? []);
      await sendDocumentBytes(
        env,
        chatId,
        new TextEncoder().encode(markdown),
        `attadzkirah-${job.id.slice(0, 8)}.md`,
        "text/markdown",
        "Carousel script",
      );
      return;
    }
    default: {
      await sendMessage(
        env,
        chatId,
        `I did not recognise that command.\n\n${HELP}`,
      );
    }
  }
}

async function handleCallback(
  env: Env,
  chatId: number,
  data: string,
  callbackId: string,
): Promise<void> {
  await answerCallbackQuery(env, callbackId);
  const [action, a, b] = data.split(":");

  if (action === "styles" && a === "gallery") {
    await sendStyleGallery(env, chatId);
    return;
  }

  if (action === "text") {
    const job = await readJob(env, chatId);
    if (!job?.draft) return void (await sendMessage(env, chatId, "Nothing to resend yet."));
    await sendDocumentBytes(
      env,
      chatId,
      new TextEncoder().encode(buildMarkdown(job.draft, job.notes ?? [])),
      `attadzkirah-${job.id.slice(0, 8)}.md`,
      "text/markdown",
      "Carousel script",
    );
    return;
  }

  if (action === "style" && a) {
    const style: StyleChoice = a === "random" ? "random" : isStyleId(a) ? a : STYLE_IDS[0]!;
    await Promise.all([saveStylePref(env, chatId, style), saveRefPref(env, chatId, null)]);
    const label = style === "random" ? "Random" : STYLE_LABELS[style];

    if (b === "next") {
      await sendMessage(env, chatId, `Style set to ${label} (reference cleared). Send /create <topic> to use it.`);
      return;
    }

    const job = await readJob(env, chatId);
    if (!job) {
      await sendMessage(env, chatId, `Style set to ${label}. Send /create <topic> to use it.`);
      return;
    }
    const restarted = await startJob(env, chatId, job.kind, job.text, style, job.format ?? "auto", job.count ?? 0);
    if (!restarted.ok) await sendMessage(env, chatId, BUSY);
    return;
  }

  if (action === "regen") {
    const job = await readJob(env, chatId);
    if (!job) return void (await sendMessage(env, chatId, "Nothing to regenerate."));
    const restarted = await startJob(
      env,
      chatId,
      job.kind,
      job.text,
      job.style,
      job.format ?? "auto",
      job.count ?? 0,
      job.referenceFileId,
    );
    if (!restarted.ok) await sendMessage(env, chatId, BUSY);
  }
}

/** Constant-time comparison so a secret cannot be probed through response timing. */
async function safeEqual(a: string, b: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [da, db] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(a)),
    crypto.subtle.digest("SHA-256", encoder.encode(b)),
  ]);
  const x = new Uint8Array(da);
  const y = new Uint8Array(db);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

/** Cached so /health does not call the Telegram API on every request. */
let cachedBot: { at: number; username?: string } | null = null;

async function botUsername(env: Env): Promise<string | undefined> {
  if (cachedBot && Date.now() - cachedBot.at < 300_000) return cachedBot.username;
  const me = await getMe(env).catch(() => ({ username: undefined }));
  cachedBot = { at: Date.now(), username: me.username };
  return cachedBot.username;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/a/")) {
      // Only the bundled corpus, fonts and brand files are public.
      const internal = url.pathname.slice(2);
      const allowed = ["/quran/", "/fonts/", "/brand/", "/styles/"].some((prefix) =>
        internal.startsWith(prefix),
      );
      if (!allowed || internal.includes("..")) return new Response("not found", { status: 404 });
      const target = new URL(internal + url.search, url.origin);
      return env.ASSETS.fetch(new Request(target.toString(), request));
    }

    if (url.pathname === "/health") {
      return Response.json({
        ok: true,
        bot: await botUsername(env),
        brand: BRAND.name,
        styles: STYLE_IDS,
      });
    }

    if (url.pathname.startsWith("/selftest/")) {
      const secret = url.pathname.slice("/selftest/".length);
      if (!env.WEBHOOK_SECRET || !(await safeEqual(secret, env.WEBHOOK_SECRET))) {
        return new Response("not found", { status: 404 });
      }
      try {
        return Response.json(await selfTest(env));
      } catch (error) {
        return Response.json(
          { error: error instanceof Error ? error.message : String(error) },
          { status: 500 },
        );
      }
    }

    if (url.pathname.startsWith("/setup/")) {
      const secret = url.pathname.slice("/setup/".length);
      if (!env.WEBHOOK_SECRET || !(await safeEqual(secret, env.WEBHOOK_SECRET))) {
        return new Response("not found", { status: 404 });
      }
      const webhook = await setWebhook(env, `${url.origin}/webhook/${env.WEBHOOK_SECRET}`);
      const commands = await setMyCommands(env, COMMANDS);
      return Response.json({ webhook, commands });
    }

    if (url.pathname.startsWith("/webhook/")) {
      if (request.method !== "POST") return new Response("method not allowed", { status: 405 });
      const expected = webhookSecretToken(env);
      const received = request.headers.get("x-telegram-bot-api-secret-token") ?? "";
      if (!expected || !(await safeEqual(received, expected))) {
        return new Response("forbidden", { status: 403 });
      }

      let update: {
        message?: TgMessage;
        callback_query?: { id?: string; data?: string; message?: { chat?: { id?: number } } };
      };
      try {
        update = (await request.json()) as typeof update;
      } catch {
        return new Response("bad request", { status: 400 });
      }

      if (update.message?.chat?.id) {
        await handleMessage(env, update.message.chat.id, update.message);
      } else if (update.callback_query?.message?.chat?.id && update.callback_query.data) {
        await handleCallback(
          env,
          update.callback_query.message.chat.id,
          update.callback_query.data,
          update.callback_query.id ?? "",
        );
      }
      return new Response("ok");
    }

    if (url.pathname === "/") return new Response("At-Tadzkirah carousel bot", { status: 200 });
    return new Response("not found", { status: 404 });
  },
};
