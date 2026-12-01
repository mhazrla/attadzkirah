import { asset, type Env } from "./env";
import { analyzeReferenceStyle } from "./gemini";
import { buildMarkdown, selfTest } from "./pipeline";
import type { WizardState } from "./session";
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
  downloadFile,
  getMe,
  sendDocumentBytes,
  sendMessage,
  sendPhotoAlbum,
  setMyCommands,
  setWebhook,
  tg,
  webhookSecretToken,
  type InlineButton,
} from "./telegram";
import type { ContentFocus, CustomStyle, JobState, PostFormat } from "./types";

export { JobDO } from "./session";

const COMMANDS = [
  { command: "create", description: "Create a post (guided or /create <topic>)" },
  { command: "link", description: "Create a post from a link" },
  { command: "style", description: "List, add, or pick visual styles" },
  { command: "status", description: "Show the last job" },
  { command: "export", description: "Resend the script as Markdown" },
  { command: "cancel", description: "Clear the current job or menu" },
  { command: "help", description: "How to use this bot" },
];

/** Longest topic or URL accepted. Protects the model call from a wall of text. */
const MAX_INPUT = 600;

const RANDOM_TOPICS = [
  "Keutamaan ikhlas dalam beramal",
  "Bahaya riya dan pamer amal ibadah",
  "Menjaga lisan di media sosial",
  "Keutamaan sholat malam dan munajat",
  "Sabar menghadapi ujian hidup",
  "Istiqomah di atas sunnah hingga akhir hayat",
  "Keutamaan istighfar dan bertaubat",
  "Membersihkan hati dari sifat hasad",
  "Adab penuntut ilmu terhadap ilmu dan guru",
  "Keberkahan sedekah di waktu lapang dan sempit",
  "Mengingat kematian agar hati tidak keras",
  "Berbakti kepada kedua orang tua",
  "Bahaya ghibah dan menggunjing sesama muslim",
  "Hakikat tawakal dan ikhtiar",
  "Keutamaan membaca dan mentadabburi Al-Qur'an",
  "Menjaga waktu dari perkara yang sia-sia",
];

const HELP = `At-Tadzkirah TV bot

Commands
/create          guided flow: Single/Carousel -> Custom/Random topic -> Hadith/Ulama/Ayat
/link <url>      create directly from a web article
/style           list all styles (with images), add a new style from a photo, or pick Random
/status          show the last job
/export          resend the script as Markdown
/cancel          clear the current job
/help            this message

Tip: You can also send /create <topic> directly, or send a photo with a topic caption.`;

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

function globalStylesStub(env: Env) {
  return env.JOBS.get(env.JOBS.idFromName("global-styles"));
}

async function listCustomStyles(env: Env): Promise<CustomStyle[]> {
  const res = await globalStylesStub(env).fetch("https://do/custom_styles_list", {
    method: "POST",
    body: JSON.stringify({ op: "custom_styles_list" }),
  });
  return (await res.json()) as CustomStyle[];
}

async function addCustomStyle(env: Env, item: CustomStyle): Promise<CustomStyle[]> {
  const res = await globalStylesStub(env).fetch("https://do/custom_styles_add", {
    method: "POST",
    body: JSON.stringify({ op: "custom_styles_add", item }),
  });
  return (await res.json()) as CustomStyle[];
}

async function readJob(env: Env, chatId: number): Promise<JobState | null> {
  const res = await jobStub(env, chatId).fetch("https://do/state", {
    method: "POST",
    body: JSON.stringify({ op: "state" }),
  });
  return (await res.json()) as JobState | null;
}

async function readWizard(env: Env, chatId: number): Promise<WizardState | null> {
  const res = await jobStub(env, chatId).fetch("https://do/wizard_get", {
    method: "POST",
    body: JSON.stringify({ op: "wizard_get" }),
  });
  return (await res.json()) as WizardState | null;
}

async function saveWizard(env: Env, chatId: number, wizard: WizardState | null): Promise<void> {
  await jobStub(env, chatId).fetch("https://do/wizard_set", {
    method: "POST",
    body: JSON.stringify({ op: "wizard_set", wizard }),
  });
}

type StartResult = { ok: true; job: JobState } | { ok: false; busy: true };

async function startJob(
  env: Env,
  chatId: number,
  kind: "topic" | "link",
  text: string,
  style: StyleChoice,
  format: PostFormat | "auto",
  count: number,
  options?: {
    customStyleId?: string;
    referenceFileId?: string;
    contentFocus?: ContentFocus;
  },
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
      customStyleId: options?.customStyleId,
      referenceFileId: options?.referenceFileId,
      contentFocus: options?.contentFocus ?? "auto",
    }),
  });
  if (res.status === 409) return { ok: false, busy: true };
  return { ok: true, job: (await res.json()) as JobState };
}

const BUSY = "A post is already running in this chat. Wait for it to finish, or send /cancel.";

async function readPrefs(
  env: Env,
  chatId: number,
): Promise<{ style: StyleChoice | null; customStyleId: string | null; referenceFileId: string | null }> {
  const res = await jobStub(env, chatId).fetch("https://do/prefs", {
    method: "POST",
    body: JSON.stringify({ op: "prefs" }),
  });
  const data = (await res.json()) as {
    style?: string | null;
    customStyleId?: string | null;
    referenceFileId?: string | null;
  };
  const raw = data.style ?? null;
  const style: StyleChoice | null =
    raw === "random" ? "random" : raw && isStyleId(raw) ? raw : null;
  return {
    style,
    customStyleId: data.customStyleId ?? null,
    referenceFileId: data.referenceFileId ?? null,
  };
}

async function saveStylePref(env: Env, chatId: number, style: StyleChoice): Promise<void> {
  await jobStub(env, chatId).fetch("https://do/style", {
    method: "POST",
    body: JSON.stringify({ op: "style", style }),
  });
}

async function saveCustomStylePref(env: Env, chatId: number, customStyleId: string | null): Promise<void> {
  await jobStub(env, chatId).fetch("https://do/custom_style_pref", {
    method: "POST",
    body: JSON.stringify({ op: "custom_style_pref", customStyleId }),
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
  if (msg.document?.mime_type?.startsWith("image/")) return msg.document.file_id;
  const replyPhoto = pickPhotoFileId(msg.reply_to_message?.photo);
  if (replyPhoto) return replyPhoto;
  if (msg.reply_to_message?.document?.mime_type?.startsWith("image/")) {
    return msg.reply_to_message.document.file_id;
  }
  return null;
}

function parseCreateArgs(raw: string): {
  format: PostFormat | "auto";
  count: number;
  text: string;
} {
  let text = raw.trim();
  let format: PostFormat | "auto" = "auto";
  let count = 0;

  const first = text.split(/\s+/)[0]?.toLowerCase() ?? "";
  if (first === "single" || first === "carousel") {
    format = first as PostFormat;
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

function styleMenuButtons(): InlineButton[][] {
  return [
    [
      { text: "List All Styles (Images)", callback_data: "styles:gallery" },
      { text: "Add New Style", callback_data: "styles:add" },
    ],
    [{ text: "Random Style", callback_data: "style:random:next" }],
  ];
}

function stylePickerButtons(customStyles: CustomStyle[]): InlineButton[][] {
  const buttons: InlineButton[][] = [
    [
      { text: "Random", callback_data: "style:random:next" },
      { text: "Add New Style", callback_data: "styles:add" },
    ],
  ];
  for (let i = 0; i < customStyles.length; i += 2) {
    const row: InlineButton[] = customStyles.slice(i, i + 2).map((cs) => ({
      text: `Custom: ${cs.name}`,
      callback_data: `cstyle:${cs.id}`,
    }));
    buttons.push(row);
  }
  for (let i = 0; i < STYLE_IDS.length; i += 2) {
    const row = STYLE_IDS.slice(i, i + 2).map((style) => ({
      text: STYLE_LABELS[style],
      callback_data: `style:${style}:next`,
    }));
    buttons.push(row);
  }
  return buttons;
}

async function sendStyleGallery(env: Env, chatId: number): Promise<void> {
  const [items, customStyles] = await Promise.all([
    Promise.all(
      STYLE_IDS.map(async (id, i) => {
        const res = await asset(env, `/a/styles/${id}.jpg`);
        if (!res.ok) throw new Error(`Style preview ${id}.jpg -> HTTP ${res.status}`);
        return {
          bytes: new Uint8Array(await res.arrayBuffer()),
          name: `${id}.jpg`,
          caption: `${i + 1}. ${STYLE_LABELS[id]} (/style ${id})\n${STYLE_DESCRIPTIONS[id]}`,
        };
      }),
    ),
    listCustomStyles(env),
  ]);

  await sendPhotoAlbum(env, chatId, items);

  if (customStyles.length) {
    for (let start = 0; start < customStyles.length; start += 10) {
      const chunk = customStyles.slice(start, start + 10);
      if (chunk.length === 1) {
        const only = chunk[0]!;
        await tg(env, "sendPhoto", {
          chat_id: chatId,
          photo: only.fileId,
          caption: `Custom: ${only.name}\n(${only.design.archetype} / ${only.design.lockup})`,
        }).catch(() => undefined);
      } else {
        await tg(env, "sendMediaGroup", {
          chat_id: chatId,
          media: chunk.map((cs) => ({
            type: "photo",
            media: cs.fileId,
            caption: `Custom: ${cs.name} (${cs.design.archetype})`,
          })),
        }).catch(() => undefined);
      }
    }
  }

  await sendMessage(
    env,
    chatId,
    "Pilih style di bawah ini, atau tambah style baru dari gambar referensi:",
    stylePickerButtons(customStyles),
  );
}

function contentFocusButtons(): InlineButton[][] {
  return [
    [
      { text: "Hadis (Dorar.net)", callback_data: "w:focus:hadith" },
      { text: "Perkataan Ulama / Salaf", callback_data: "w:focus:ulama" },
    ],
    [
      { text: "Ayat Al-Qur'an", callback_data: "w:focus:quran" },
      { text: "Bebas (AI Pilih)", callback_data: "w:focus:auto" },
    ],
  ];
}

async function launchJob(
  env: Env,
  chatId: number,
  kind: "topic" | "link",
  text: string,
  format: PostFormat | "auto",
  count: number,
  options?: {
    explicitRef?: string | null;
    contentFocus?: ContentFocus;
  },
): Promise<void> {
  const [job, prefs] = await Promise.all([readJob(env, chatId), readPrefs(env, chatId)]);
  const style: StyleChoice =
    prefs.style ??
    (job?.style === "random" || (job?.style && isStyleId(job.style)) ? job.style : "random");
  const refId = options?.explicitRef ?? prefs.referenceFileId ?? undefined;
  const started = await startJob(env, chatId, kind, text, style, format, count, {
    customStyleId: refId ? undefined : prefs.customStyleId ?? undefined,
    referenceFileId: refId,
    contentFocus: options?.contentFocus ?? "auto",
  });
  if (!started.ok) await sendMessage(env, chatId, BUSY);
}

async function saveNewStyleFromPhoto(
  env: Env,
  chatId: number,
  fileId: string,
  caption?: string,
): Promise<void> {
  await sendMessage(env, chatId, "Menganalisis gaya desain, font, warna, dan layout gambar...");
  const image = await downloadFile(env, fileId);
  const { name, design } = await analyzeReferenceStyle(env, image, caption || undefined);
  const item: CustomStyle = {
    id: crypto.randomUUID().slice(0, 8),
    name,
    fileId,
    design,
    createdAt: Date.now(),
  };
  await Promise.all([
    addCustomStyle(env, item),
    saveCustomStylePref(env, chatId, item.id),
    saveWizard(env, chatId, null),
  ]);
  await sendMessage(
    env,
    chatId,
    `Style baru "${item.name}" berhasil disimpan ke database dan diaktifkan (${design.archetype} / ${design.lockup}).\n\nKirim /create untuk mulai membuat postingan.`,
  );
}

async function handleMessage(env: Env, chatId: number, msg: TgMessage): Promise<void> {
  const owner = isOwner(env, chatId);
  const directImage =
    pickPhotoFileId(msg.photo) ??
    (msg.document?.mime_type?.startsWith("image/") ? msg.document.file_id : null);
  const imageFileId = directImage ?? extractImageFileId(msg);
  const rawInput = (msg.text ?? msg.caption ?? "").trim();

  const wizard = await readWizard(env, chatId);

  // If waiting for a new style reference image, or photo sent without topic command:
  if (directImage && (wizard?.step === "await_style" || !rawInput || /^\/(style|addstyle)(?:@\S+)?(?:\s+.*)?$/i.test(rawInput))) {
    if (!owner) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
    const nameArg = rawInput.replace(/^\/(?:style|addstyle)(?:@\S+)?\s*/i, "").trim();
    await saveNewStyleFromPhoto(env, chatId, directImage, nameArg || undefined);
    return;
  }

  // Photo sent with a plain topic caption acts directly as /create <caption text> using that reference.
  const effectiveText =
    directImage && rawInput && !rawInput.startsWith("/") ? `/create ${rawInput}` : rawInput;

  if (!effectiveText) return;

  // Handle plain text reply during the /create custom-topic wizard step:
  if (!effectiveText.startsWith("/") && wizard?.step === "await_topic") {
    if (!owner) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
    if (effectiveText.length > MAX_INPUT) {
      return void (await sendMessage(
        env,
        chatId,
        `Topik terlalu panjang (${effectiveText.length}/${MAX_INPUT} karakter). Kirim lebih singkat.`,
      ));
    }
    await saveWizard(env, chatId, {
      ...wizard,
      step: "content_focus",
      text: effectiveText,
      updatedAt: Date.now(),
    });
    await sendMessage(
      env,
      chatId,
      `Tema: ${effectiveText}\n\nPilih jenis sumber/konten yang ingin diutamakan:`,
      contentFocusButtons(),
    );
    return;
  }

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
    case "gaya":
    case "style":
    case "styles": {
      const picked = argument.toLowerCase();
      if (picked === "random" || isStyleId(picked)) {
        const style: StyleChoice = picked === "random" ? "random" : picked;
        await Promise.all([saveStylePref(env, chatId, style), saveRefPref(env, chatId, null)]);
        const label = style === "random" ? "Random" : STYLE_LABELS[style];
        await sendMessage(env, chatId, `Style aktif: ${label}. Kirim /create untuk mulai.`);
        return;
      }
      const [prefs, customStyles] = await Promise.all([readPrefs(env, chatId), listCustomStyles(env)]);
      const activeCustom = prefs.customStyleId
        ? customStyles.find((s) => s.id === prefs.customStyleId)
        : undefined;
      const activeLabel = activeCustom
        ? `Custom: ${activeCustom.name}`
        : prefs.style && prefs.style !== "random"
          ? STYLE_LABELS[prefs.style]
          : "Random (berganti tiap postingan)";
      await sendMessage(
        env,
        chatId,
        `Style aktif saat ini: ${activeLabel}\nTotal style: ${STYLE_IDS.length} bawaan + ${customStyles.length} custom.\n\nPilih aksi:`,
        styleMenuButtons(),
      );
      return;
    }
    case "buat":
    case "create": {
      if (!owner) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
      if (!argument) {
        await saveWizard(env, chatId, { step: "format", updatedAt: Date.now() });
        await sendMessage(env, chatId, "Pilih format postingan:", [
          [
            { text: "Single (1 gambar)", callback_data: "w:fmt:single" },
            { text: "Carousel (4-8 slide)", callback_data: "w:fmt:carousel" },
          ],
          [{ text: "Biar AI Pilih", callback_data: "w:fmt:auto" }],
        ]);
        return;
      }
      const parsed = parseCreateArgs(argument);
      if (!parsed.text) return void (await sendMessage(env, chatId, "Usage: /create atau /create <topik>"));
      if (parsed.text.length > MAX_INPUT) {
        return void (await sendMessage(
          env,
          chatId,
          `That topic is too long (${parsed.text.length}/${MAX_INPUT} characters). Send a shorter one.`,
        ));
      }
      await launchJob(env, chatId, "topic", parsed.text, parsed.format, parsed.count, {
        explicitRef: imageFileId,
      });
      return;
    }
    case "single": {
      if (!owner) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
      if (!argument) {
        await saveWizard(env, chatId, { step: "topic_mode", format: "single", updatedAt: Date.now() });
        await sendMessage(env, chatId, "Format: Single (1 gambar).\nPilih tema postingan:", [
          [
            { text: "Tema Custom", callback_data: "w:top:custom" },
            { text: "Tema Random", callback_data: "w:top:random" },
          ],
        ]);
        return;
      }
      if (argument.length > MAX_INPUT) {
        return void (await sendMessage(
          env,
          chatId,
          `That topic is too long (${argument.length}/${MAX_INPUT} characters). Send a shorter one.`,
        ));
      }
      await launchJob(env, chatId, "topic", argument, "single", 1, { explicitRef: imageFileId });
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
      await launchJob(env, chatId, "link", parsed.text, parsed.format, parsed.count, {
        explicitRef: imageFileId,
      });
      return;
    }
    case "status": {
      const [job, prefs] = await Promise.all([readJob(env, chatId), readPrefs(env, chatId)]);
      if (!job) return void (await sendMessage(env, chatId, "No job yet. Start with /create."));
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
          `Style: ${job.customStyleId ? `Custom (${job.customStyleId})` : job.referenceFileId ? "Custom reference" : styleLabel}`,
          prefs.customStyleId ? `Active custom style: ${prefs.customStyleId}` : "",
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
      await sendMessage(env, chatId, "Job and wizard cleared.");
      return;
    }
    case "export": {
      const job = await readJob(env, chatId);
      if (!job?.draft) return void (await sendMessage(env, chatId, "No finished post to export."));
      const markdown = buildMarkdown(job.draft, job.notes ?? []);
      await sendDocumentBytes(
        env,
        chatId,
        new TextEncoder().encode(markdown),
        `attadzkirah-${job.id.slice(0, 8)}.md`,
        "text/markdown",
        "Post script",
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

  // Guided /create wizard callbacks
  if (action === "w") {
    if (!isOwner(env, chatId)) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
    if (a === "fmt" && b) {
      const format: PostFormat | "auto" = b === "single" || b === "carousel" ? b : "auto";
      await saveWizard(env, chatId, { step: "topic_mode", format, updatedAt: Date.now() });
      await sendMessage(env, chatId, "Pilih tema postingan:", [
        [
          { text: "Tema Custom", callback_data: "w:top:custom" },
          { text: "Tema Random", callback_data: "w:top:random" },
        ],
      ]);
      return;
    }
    if (a === "top" && b) {
      const wizard = await readWizard(env, chatId);
      const format = wizard?.format ?? "auto";
      if (b === "custom") {
        await saveWizard(env, chatId, { step: "await_topic", format, updatedAt: Date.now() });
        await sendMessage(env, chatId, "Ketik tema/topik yang ingin dibuat (atau kirim URL https://...):");
        return;
      }
      const topic = RANDOM_TOPICS[Math.floor(Math.random() * RANDOM_TOPICS.length)] ?? RANDOM_TOPICS[0]!;
      await saveWizard(env, chatId, {
        step: "content_focus",
        format,
        text: topic,
        updatedAt: Date.now(),
      });
      await sendMessage(
        env,
        chatId,
        `Tema Random: ${topic}\n\nPilih jenis sumber/konten:`,
        contentFocusButtons(),
      );
      return;
    }
    if (a === "focus" && b) {
      const wizard = await readWizard(env, chatId);
      const text = wizard?.text?.trim();
      if (!text) {
        await sendMessage(env, chatId, "Sesi /create sudah habis. Kirim /create untuk mulai lagi.");
        return;
      }
      const format = wizard?.format ?? "auto";
      const focus: ContentFocus =
        b === "hadith" || b === "ulama" || b === "quran" ? b : "auto";
      const kind = /^https?:\/\//i.test(text) ? "link" : "topic";
      await launchJob(env, chatId, kind, text, format, format === "single" ? 1 : 0, {
        contentFocus: focus,
      });
      return;
    }
  }

  if (action === "styles" && a === "gallery") {
    await sendStyleGallery(env, chatId);
    return;
  }

  if (action === "styles" && a === "add") {
    if (!isOwner(env, chatId)) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
    await saveWizard(env, chatId, { step: "await_style", updatedAt: Date.now() });
    await sendMessage(
      env,
      chatId,
      "Kirim gambar/poster referensi desainnya sekarang (boleh tambah caption nama style, misal: Neon Gelap). AI akan menganalisis dan menyimpannya ke database style.",
    );
    return;
  }

  if (action === "cstyle" && a) {
    const customStyles = await listCustomStyles(env);
    const chosen = customStyles.find((s) => s.id === a);
    if (!chosen) return void (await sendMessage(env, chatId, "Custom style not found."));
    await saveCustomStylePref(env, chatId, chosen.id);
    await sendMessage(env, chatId, `Style aktif: Custom "${chosen.name}". Kirim /create untuk mulai.`);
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
      await sendMessage(env, chatId, `Style aktif: ${label}. Kirim /create untuk mulai.`);
      return;
    }

    const job = await readJob(env, chatId);
    if (!job) {
      await sendMessage(env, chatId, `Style aktif: ${label}. Kirim /create untuk mulai.`);
      return;
    }
    const restarted = await startJob(env, chatId, job.kind, job.text, style, job.format ?? "auto", job.count ?? 0, {
      contentFocus: job.contentFocus,
    });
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
      {
        customStyleId: job.customStyleId,
        referenceFileId: job.referenceFileId,
        contentFocus: job.contentFocus,
      },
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
