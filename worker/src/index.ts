import type { Env } from "./env";
import { buildMarkdown, selfTest } from "./pipeline";
import { BRAND } from "./slides";
import { STYLE_IDS, STYLE_LABELS } from "./styles";
import {
  answerCallbackQuery,
  getMe,
  sendDocumentBytes,
  sendMessage,
  setMyCommands,
  setWebhook,
  webhookSecretToken,
  type InlineButton,
} from "./telegram";
import type { JobState, StyleId } from "./types";

export { JobDO } from "./session";

const COMMANDS = [
  { command: "create", description: "Create a carousel from a topic" },
  { command: "link", description: "Create a carousel from a link" },
  { command: "style", description: "Choose the visual style" },
  { command: "status", description: "Show the last job" },
  { command: "export", description: "Resend the script as Markdown" },
  { command: "cancel", description: "Clear the current job" },
  { command: "help", description: "How to use this bot" },
];

/** Longest topic or URL accepted. Protects the model call from a wall of text. */
const MAX_INPUT = 600;

const HELP = `At-Tadzkirah TV carousel bot

Send a topic or a link and the bot returns a ready-to-post carousel:
Instagram 4:5 slides, TikTok 9:16 slides, two captions and a Markdown script.

Commands
/create <topic>   create a carousel from a topic
/link <url>       create a carousel from a page you send
/style            choose the visual style
/status           show the last job
/export           resend the script as Markdown
/cancel           clear the current job
/help             this message
/id               show this chat's id

Every Qur'an citation is checked against a local corpus and the Arabic text is
replaced with the canonical ayah. Hadith and kitab citations are formatted from
the collection, number, narrator, volume and page you or the model provide.
Images are generated, sent, and discarded. Nothing is stored.`;

const STYLE_HINT = `Visual styles: ${STYLE_IDS.map((id) => `${id} (${STYLE_LABELS[id]})`).join(", ")}.`;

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
  style: StyleId,
): Promise<StartResult> {
  const res = await jobStub(env, chatId).fetch("https://do/start", {
    method: "POST",
    body: JSON.stringify({ op: "start", chatId, kind, text, style }),
  });
  if (res.status === 409) return { ok: false, busy: true };
  return { ok: true, job: (await res.json()) as JobState };
}

const BUSY = "A carousel is already running in this chat. Wait for it to finish, or send /cancel.";

async function stylePref(env: Env, chatId: number): Promise<StyleId | null> {
  const res = await jobStub(env, chatId).fetch("https://do/prefs", {
    method: "POST",
    body: JSON.stringify({ op: "prefs" }),
  });
  const data = (await res.json()) as { style?: string | null };
  const style = data.style ?? null;
  return style && STYLE_IDS.includes(style as StyleId) ? (style as StyleId) : null;
}

async function saveStylePref(env: Env, chatId: number, style: StyleId): Promise<void> {
  await jobStub(env, chatId).fetch("https://do/style", {
    method: "POST",
    body: JSON.stringify({ op: "style", style }),
  });
}

/** Preference first, then the last job's style, then the default. */
async function currentStyle(
  env: Env,
  chatId: number,
  job: JobState | null,
): Promise<StyleId> {
  const pref = await stylePref(env, chatId);
  if (pref) return pref;
  const fromJob = job?.style;
  return fromJob && STYLE_IDS.includes(fromJob) ? fromJob : "editorial";
}

async function handleMessage(env: Env, chatId: number, text: string): Promise<void> {
  const trimmed = text.trim();
  const [commandRaw, ...rest] = trimmed.split(/\s+/);
  const command = (commandRaw ?? "").replace(/^\//, "").split("@")[0]?.toLowerCase() ?? "";
  const argument = trimmed.slice(commandRaw?.length ?? 0).trim();
  const owner = isOwner(env, chatId);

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
    case "gaya":
    case "style": {
      const buttons: InlineButton[][] = STYLE_IDS.map((style) => [
        { text: STYLE_LABELS[style], callback_data: `style:${style}:next` },
      ]);
      await sendMessage(env, chatId, `Choose a style for the next carousel.\n\n${STYLE_HINT}`, buttons);
      return;
    }
    case "buat":
    case "create": {
      if (!owner) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
      if (!argument) return void (await sendMessage(env, chatId, "Usage: /create <topic>"));
      if (argument.length > MAX_INPUT) {
        return void (await sendMessage(
          env,
          chatId,
          `That topic is too long (${argument.length}/${MAX_INPUT} characters). Send a shorter one.`,
        ));
      }
      const job = await readJob(env, chatId);
      const started = await startJob(env, chatId, "topic", argument, await currentStyle(env, chatId, job));
      if (!started.ok) await sendMessage(env, chatId, BUSY);
      return;
    }
    case "isu":
    case "link": {
      if (!owner) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
      if (!/^https?:\/\//i.test(argument)) {
        return void (await sendMessage(env, chatId, "Usage: /link <https://...>"));
      }
      if (argument.length > MAX_INPUT) {
        return void (await sendMessage(env, chatId, "That link is too long. Send a shorter URL."));
      }
      const job = await readJob(env, chatId);
      const started = await startJob(env, chatId, "link", argument, await currentStyle(env, chatId, job));
      if (!started.ok) await sendMessage(env, chatId, BUSY);
      return;
    }
    case "status": {
      const job = await readJob(env, chatId);
      if (!job) return void (await sendMessage(env, chatId, "No job yet. Start with /create <topic>."));
      await sendMessage(
        env,
        chatId,
        [
          `Status: ${job.status}`,
          `Input: ${job.text}`,
          `Style: ${STYLE_LABELS[job.style] ?? job.style}`,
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
    const style = (STYLE_IDS.includes(a as StyleId) ? a : "editorial") as StyleId;
    await saveStylePref(env, chatId, style);

    // "/style" only stores the choice; the buttons under a finished carousel
    // re-render it in the new style.
    if (b === "next") {
      await sendMessage(env, chatId, `Style set to ${STYLE_LABELS[style]}. Send /create <topic> to use it.`);
      return;
    }

    const job = await readJob(env, chatId);
    if (!job) {
      await sendMessage(env, chatId, `Style set to ${STYLE_LABELS[style]}. Send /create <topic> to use it.`);
      return;
    }
    const restarted = await startJob(env, chatId, job.kind, job.text, style);
    if (!restarted.ok) await sendMessage(env, chatId, BUSY);
    return;
  }

  if (action === "regen") {
    const job = await readJob(env, chatId);
    if (!job) return void (await sendMessage(env, chatId, "Nothing to regenerate."));
    const restarted = await startJob(env, chatId, job.kind, job.text, job.style);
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
      const allowed = ["/quran/", "/fonts/", "/brand/"].some((prefix) =>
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
        message?: { chat?: { id?: number }; text?: string };
        callback_query?: { id?: string; data?: string; message?: { chat?: { id?: number } } };
      };
      try {
        update = (await request.json()) as typeof update;
      } catch {
        return new Response("bad request", { status: 400 });
      }

      if (update.message?.chat?.id && typeof update.message.text === "string") {
        await handleMessage(env, update.message.chat.id, update.message.text);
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
