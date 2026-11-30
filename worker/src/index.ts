import type { Env } from "./env";
import { buildMarkdown, selfTest } from "./pipeline";
import { BRAND } from "./slides";
import { isStyleId, pickStyle, STYLE_IDS, STYLE_LABELS, type StyleChoice } from "./styles";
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
  { command: "create", description: "Create a post from a topic" },
  { command: "single", description: "Create a single-image post" },
  { command: "link", description: "Create a post from a link" },
  { command: "style", description: "Choose the visual style" },
  { command: "status", description: "Show the last job" },
  { command: "export", description: "Resend the script as Markdown" },
  { command: "cancel", description: "Clear the current job" },
  { command: "help", description: "How to use this bot" },
];

/** Longest topic or URL accepted. Protects the model call from a wall of text. */
const MAX_INPUT = 600;

const HELP = `At-Tadzkirah TV carousel bot

Send a topic or a link and the bot returns a ready-to-post visual:
single image or carousel, Instagram 4:5 and TikTok 9:16, two captions and a Markdown script.

Commands
/create <topic>          AI picks single or carousel
/create single <topic>   force a single image
/create 5 <topic>        force a 5-slide carousel
/single <topic>          shortcut for a single image
/link <url>              create from a page you send
/style                   choose or randomise the visual style
/status                  show the last job
/export                  resend the script as Markdown
/cancel                  clear the current job
/help                    this message
/id                      show this chat's id

Every Qur'an citation is checked against a local corpus and the Arabic text is
replaced with the canonical ayah. Hadith and kitab citations are formatted from
the collection, number, narrator, volume and page you or the model provide.
Images are generated, sent, and discarded. Nothing is stored.`;

const STYLE_HINT = `Visual styles: random, ${STYLE_IDS.map((id) => `${id} (${STYLE_LABELS[id]})`).join(", ")}.`;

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
): Promise<StartResult> {
  const res = await jobStub(env, chatId).fetch("https://do/start", {
    method: "POST",
    body: JSON.stringify({ op: "start", chatId, kind, text, style, format, count }),
  });
  if (res.status === 409) return { ok: false, busy: true };
  return { ok: true, job: (await res.json()) as JobState };
}

const BUSY = "A carousel is already running in this chat. Wait for it to finish, or send /cancel.";

async function stylePref(env: Env, chatId: number): Promise<StyleChoice | null> {
  const res = await jobStub(env, chatId).fetch("https://do/prefs", {
    method: "POST",
    body: JSON.stringify({ op: "prefs" }),
  });
  const data = (await res.json()) as { style?: string | null };
  const style = data.style ?? null;
  if (style === "random") return "random";
  return style && isStyleId(style) ? style : null;
}

async function saveStylePref(env: Env, chatId: number, style: StyleChoice): Promise<void> {
  await jobStub(env, chatId).fetch("https://do/style", {
    method: "POST",
    body: JSON.stringify({ op: "style", style }),
  });
}

/** Preference first, then the last job's style, then random. */
async function currentStyle(
  env: Env,
  chatId: number,
  job: JobState | null,
): Promise<StyleChoice> {
  const pref = await stylePref(env, chatId);
  if (pref) return pref;
  const fromJob = job?.style;
  if (fromJob === "random" || (fromJob && isStyleId(fromJob))) return fromJob;
  return "random";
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
      const styleButtons: InlineButton[] = [
        { text: "Random", callback_data: "style:random:next" },
        ...STYLE_IDS.map((style) => ({ text: STYLE_LABELS[style], callback_data: `style:${style}:next` })),
      ];
      const buttons: InlineButton[][] = [];
      for (let i = 0; i < styleButtons.length; i += 2) buttons.push(styleButtons.slice(i, i + 2));
      await sendMessage(env, chatId, `Choose a style for the next post.\n\n${STYLE_HINT}`, buttons);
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
      const job = await readJob(env, chatId);
      const started = await startJob(
        env,
        chatId,
        "topic",
        parsed.text,
        await currentStyle(env, chatId, job),
        parsed.format,
        parsed.count,
      );
      if (!started.ok) await sendMessage(env, chatId, BUSY);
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
      const job = await readJob(env, chatId);
      const started = await startJob(
        env,
        chatId,
        "topic",
        argument,
        await currentStyle(env, chatId, job),
        "single",
        1,
      );
      if (!started.ok) await sendMessage(env, chatId, BUSY);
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
      const job = await readJob(env, chatId);
      const started = await startJob(
        env,
        chatId,
        "link",
        parsed.text,
        await currentStyle(env, chatId, job),
        parsed.format,
        parsed.count,
      );
      if (!started.ok) await sendMessage(env, chatId, BUSY);
      return;
    }
    case "status": {
      const job = await readJob(env, chatId);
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
          `Style: ${styleLabel}`,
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
    const style: StyleChoice = a === "random" ? "random" : isStyleId(a) ? a : "editorial";
    await saveStylePref(env, chatId, style);
    const label = style === "random" ? "Random" : STYLE_LABELS[style];

    // "/style" only stores the choice; the buttons under a finished post
    // re-render it in the new style.
    if (b === "next") {
      await sendMessage(env, chatId, `Style set to ${label}. Send /create <topic> to use it.`);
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
    const restarted = await startJob(env, chatId, job.kind, job.text, job.style, job.format ?? "auto", job.count ?? 0);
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
