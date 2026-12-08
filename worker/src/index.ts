import { asset, type Env } from "./env";
import { analyzeReferenceStyle, generateRandomTopic,geminiKeyPoolStatus,sendWithRotation } from "./gemini";
import {
  isKajianStyleId,
  KAJIAN_STYLE_DESCRIPTIONS,
  KAJIAN_STYLE_IDS,
  KAJIAN_STYLE_LABELS,
} from "./kajian";
import { buildKajianMarkdown, buildMarkdown, selfTest } from "./pipeline";
import { formatAutopostSchedule, parseAutopostSchedule, shouldRunAutopost } from "./schedule";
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
  editMessageReplyMarkup,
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
import type {
  AutopostConfig,
  ContentFocus,
  CustomStyle,
  Draft,
  JobState,
  KajianCategory,
  KajianPoster,
  KajianPreset,
  KajianStyleChoice,
  PostFormat,
  Ratio,
} from "./types";

export { JobDO } from "./session";

const COMMANDS = [
  { command: "create", description: "Create a post (guided or /create <topic>)" },
  { command: "kajian", description: "Create a kajian event poster" },
  { command: "kajianstyle", description: "Preview all kajian poster styles" },
  { command: "preset", description: "Manage saved routine kajian presets" },
  { command: "autopost", description: "Configure custom auto-draft schedule (time/days, on/off)" },
  { command: "link", description: "Create a post from a link" },
  { command: "style", description: "List, add, or pick visual styles" },
  { command: "status", description: "Show the last job" },
  { command: "export", description: "Resend the script as Markdown" },
  { command: "cancel", description: "Clear the current job or menu" },
  { command: "help", description: "How to use this bot" },
];

/** Longest topic or URL accepted. Protects the model call from a wall of text. */
const MAX_INPUT = 600;
const MAX_KAJIAN_INPUT = 1500;

const HELP = `At-Tadzkirah TV bot

Commands
/create          guided flow: Single/Carousel -> Custom/Random topic -> Hadith/Ulama/Ayat
/kajian          create an event poster for a kajian (or /kajian <details>, optional photo)
/kajianstyle     preview all kajian poster styles (with images)
/preset          manage & reuse saved routine kajian presets
/autopost        configure custom auto-draft schedule (time/days, on/off)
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
  message_id?: number;
  reply_markup?: {inline_keyboard:InlineButton[][]};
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

async function deleteCustomStyle(env: Env, id: string): Promise<CustomStyle[]> {
  const res = await globalStylesStub(env).fetch("https://do/custom_styles_delete", {
    method: "POST",
    body: JSON.stringify({ op: "custom_styles_delete", id }),
  });
  return (await res.json()) as CustomStyle[];
}

async function listKajianPresets(env: Env, chatId: number): Promise<KajianPreset[]> {
  const res = await jobStub(env, chatId).fetch("https://do/kajian_presets_list", {
    method: "POST",
    body: JSON.stringify({ op: "kajian_presets_list" }),
  });
  return (await res.json()) as KajianPreset[];
}

async function addKajianPreset(
  env: Env,
  chatId: number,
  item: KajianPreset,
): Promise<KajianPreset[]> {
  const res = await jobStub(env, chatId).fetch("https://do/kajian_presets_add", {
    method: "POST",
    body: JSON.stringify({ op: "kajian_presets_add", item }),
  });
  return (await res.json()) as KajianPreset[];
}

async function deleteKajianPreset(
  env: Env,
  chatId: number,
  id: string,
): Promise<KajianPreset[]> {
  const res = await jobStub(env, chatId).fetch("https://do/kajian_presets_delete", {
    method: "POST",
    body: JSON.stringify({ op: "kajian_presets_delete", id }),
  });
  return (await res.json()) as KajianPreset[];
}

async function getAutopost(env: Env): Promise<AutopostConfig | null> {
  const res = await globalStylesStub(env).fetch("https://do/autopost_get", {
    method: "POST",
    body: JSON.stringify({ op: "autopost_get" }),
  });
  return (await res.json()) as AutopostConfig | null;
}

async function setAutopost(
  env: Env,
  patch: {
    chatId: number;
    enabled?: boolean;
    timeWib?: string;
    days?: number[];
    format?: PostFormat | "auto";
    resetLastRun?: boolean;
  },
): Promise<AutopostConfig> {
  const res = await globalStylesStub(env).fetch("https://do/autopost_set", {
    method: "POST",
    body: JSON.stringify({ op: "autopost_set", ...patch }),
  });
  return (await res.json()) as AutopostConfig;
}

async function markAutopostRun(env: Env, dateKey: string): Promise<void> {
  await globalStylesStub(env).fetch("https://do/autopost_mark_run", {
    method: "POST",
    body: JSON.stringify({ op: "autopost_mark_run", dateKey }),
  });
}

async function getRecentTopics(env: Env, chatId: number): Promise<string[]> {
  const res = await jobStub(env, chatId).fetch("https://do/recent_topics_get", {
    method: "POST",
    body: JSON.stringify({ op: "recent_topics_get" }),
  });
  return (await res.json()) as string[];
}

async function recordRecentTopic(env: Env, chatId: number, topic: string): Promise<void> {
  await jobStub(env, chatId).fetch("https://do/recent_topics_add", {
    method: "POST",
    body: JSON.stringify({ op: "recent_topics_add", topic }),
  });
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
  kind: "topic" | "link" | "kajian",
  text: string,
  style: StyleChoice,
  format: PostFormat | "auto",
  count: number,
  options?: {
    customStyleId?: string;
    referenceFileId?: string;
    contentFocus?: ContentFocus;
    kajianStyle?: KajianStyleChoice;
    kajianCategory?: KajianCategory;
    targetRatio?: Ratio;
    reuseDraft?: boolean;
    seedDraft?: Draft;
    seedKajian?: KajianPoster;
    seedNotes?: string[];
    interactionToken?: string;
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
      kajianStyle: options?.kajianStyle,
      kajianCategory: options?.kajianCategory,
      format,
      count,
      customStyleId: options?.customStyleId,
      referenceFileId: options?.referenceFileId,
      contentFocus: options?.contentFocus ?? "auto",
      targetRatio: options?.targetRatio ?? "ig",
      reuseDraft: options?.reuseDraft ?? false,
      seedDraft: options?.seedDraft,
      seedKajian: options?.seedKajian,
      seedNotes: options?.seedNotes,
      interactionToken: options?.interactionToken,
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

function styleMenuButtons(hasCustomStyles = false): InlineButton[][] {
  const rows: InlineButton[][] = [
    [
      { text: "List All Styles (Images)", callback_data: "styles:gallery" },
      { text: "Add New Style", callback_data: "styles:add" },
    ],
    [{ text: "Random Style", callback_data: "style:random:next" }],
  ];
  if (hasCustomStyles) {
    rows.push([{ text: "Delete Custom Style", callback_data: "styles:manage" }]);
  }
  return rows;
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

async function sendKajianStyleGallery(env: Env, chatId: number): Promise<void> {
  const items = await Promise.all(
    KAJIAN_STYLE_IDS.map(async (id, i) => {
      const res = await asset(env, `/a/kajian-styles/${id}.jpg`);
      if (!res.ok) throw new Error(`Kajian style preview ${id}.jpg -> HTTP ${res.status}`);
      return {
        bytes: new Uint8Array(await res.arrayBuffer()),
        name: `${id}.jpg`,
        caption: `${i + 1}. ${KAJIAN_STYLE_LABELS[id]}\n${KAJIAN_STYLE_DESCRIPTIONS[id]}`,
      };
    }),
  );
  await sendPhotoAlbum(env, chatId, items);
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
    "Choose a style below, or add a new style from a reference image:",
    stylePickerButtons(customStyles),
  );
}

function kajianCategoryButtons(hasPresets = false): InlineButton[][] {
  const rows: InlineButton[][] = [
    [
      { text: "Kajian Tematik", callback_data: "w:kjcat:tematik" },
      { text: "Kajian Kitab", callback_data: "w:kjcat:kitab" },
    ],
    [
      { text: "Tabligh Akbar", callback_data: "w:kjcat:tabligh" },
      { text: "Safari Dakwah", callback_data: "w:kjcat:safari" },
    ],
    [{ text: "Auto (AI Picks)", callback_data: "w:kjcat:auto" }],
  ];
  if (hasPresets) {
    rows.push([{ text: "Use Saved Preset", callback_data: "kjpreset:list" }]);
  }
  return rows;
}

async function sendPresetList(env: Env, chatId: number): Promise<void> {
  const presets = await listKajianPresets(env, chatId);
  if (!presets.length) {
    await sendMessage(
      env,
      chatId,
      "No saved kajian presets yet. Create a kajian poster with /kajian, then tap 'Save Preset' on the result.",
    );
    return;
  }
  const rows: InlineButton[][] = presets.map((p) => [
    { text: `Use: ${p.name}`, callback_data: `kjpreset:use:${p.id}` },
    { text: "Delete", callback_data: `kjpreset:del:${p.id}` },
  ]);
  await sendMessage(env, chatId, `Saved kajian presets (${presets.length}):`, rows);
}

function kajianStyleButtons(prefix: "w:kj" | "kjstyle"): InlineButton[][] {
  const rows: InlineButton[][] = [
    [{ text: "Random Kajian Style", callback_data: `${prefix}:random` }],
  ];
  for (let i = 0; i < KAJIAN_STYLE_IDS.length; i += 2) {
    rows.push(
      KAJIAN_STYLE_IDS.slice(i, i + 2).map((id) => ({
        text: KAJIAN_STYLE_LABELS[id].split(" (")[0]!,
        callback_data: `${prefix}:${id}`,
      })),
    );
  }
  rows.push([{ text: "Preview Styles (with images)", callback_data: "kajianstyles:gallery" }]);
  return rows;
}

function contentFocusButtons(allowReroll = false): InlineButton[][] {
  const rows: InlineButton[][] = [
    [
      { text: "Hadith (Dorar.net)", callback_data: "w:focus:hadith" },
      { text: "Scholar / Salaf Quote", callback_data: "w:focus:ulama" },
    ],
    [
      { text: "Qur'an Ayah", callback_data: "w:focus:quran" },
      { text: "Auto (AI Picks)", callback_data: "w:focus:auto" },
    ],
  ];
  if (allowReroll) {
    rows.push([{ text: "Another Random Topic", callback_data: "w:top:random" }]);
  }
  return rows;
}

function autopostMenuButtons(): InlineButton[][] {
  return [
    [
      { text: "Enable", callback_data: "autopost:on" },
      { text: "Disable", callback_data: "autopost:off" },
    ],
    [
      { text: "05:30 WIB", callback_data: "autopost:time:0530" },
      { text: "07:00 WIB", callback_data: "autopost:time:0700" },
      { text: "12:00 WIB", callback_data: "autopost:time:1200" },
    ],
    [
      { text: "16:00 WIB", callback_data: "autopost:time:1600" },
      { text: "19:30 WIB", callback_data: "autopost:time:1930" },
      { text: "Custom Time", callback_data: "autopost:custom" },
    ],
    [
      { text: "Every Day", callback_data: "autopost:days:all" },
      { text: "Mon-Fri", callback_data: "autopost:days:weekdays" },
      { text: "Jumat Only", callback_data: "autopost:days:fri" },
    ],
    [
      { text: "Format: Single", callback_data: "autopost:fmt:single" },
      { text: "Format: Carousel", callback_data: "autopost:fmt:carousel" },
      { text: "Format: Auto", callback_data: "autopost:fmt:auto" },
    ],
  ];
}

async function sendAutopostStatus(env: Env, chatId: number, prefix?: string): Promise<void> {
  const cfg = await getAutopost(env);
  const statusLine = cfg?.enabled ? "Enabled" : "Disabled";
  const scheduleLine = formatAutopostSchedule(cfg);
  const formatLine =
    cfg?.format === "single"
      ? "Single (1 image)"
      : cfg?.format === "carousel"
        ? "Carousel (4-8 slides)"
        : "Auto (AI picks)";
  const msg = [
    prefix ?? "",
    `Auto-draft: ${statusLine}`,
    `Schedule: ${scheduleLine}`,
    `Format: ${formatLine}`,
    "",
    "Tip: /autopost 06:15, /autopost 19:30 sen,rab,jum, or /autopost single|carousel|auto",
  ]
    .filter((line, idx, arr) => !(idx === 0 && line === "") && !(line === "" && arr[idx - 1] === ""))
    .join("\n");
  await sendMessage(env, chatId, msg, autopostMenuButtons());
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
    interactionToken?: string;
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
    interactionToken: options?.interactionToken,
  });
  if (!started.ok) await sendMessage(env, chatId, BUSY);
}

async function saveNewStyleFromPhoto(
  env: Env,
  chatId: number,
  fileId: string,
  caption?: string,
  messageId?: number,
): Promise<void> {
  const stub=jobStub(env,chatId);
  const claimed=await stub.fetch('https://do/interaction_acquire',{method:'POST',body:JSON.stringify({op:'interaction_acquire',requestId:messageId?`photo:${messageId}`:crypto.randomUUID(),source:messageId?`photo:${messageId}`:undefined,label:'Sedang menganalisis referensi desain…'})});
  if(!claimed.ok)throw new Error(`Interaction lock failed: HTTP ${claimed.status}`);
  const lease=await claimed.json() as {ok:true;token:string}|{ok:false;label:string};
  if(!lease.ok){await sendMessage(env,chatId,lease.label);return;}
  let success=false;
  try{await saveNewStyleFromPhotoAction(env,chatId,fileId,caption);success=true;}
  finally{await stub.fetch('https://do/interaction_finish',{method:'POST',body:JSON.stringify({op:'interaction_finish',token:lease.token,success})});}
}

async function saveNewStyleFromPhotoAction(env:Env,chatId:number,fileId:string,caption?:string):Promise<void>{
  await sendMessage(env, chatId, "Analyzing reference design, typography, palette, and layout...");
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
    `New style "${item.name}" saved to the database and activated (${design.archetype} / ${design.lockup}).\n\nSend /create to start a post with this style.`,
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
    await saveNewStyleFromPhoto(env, chatId, directImage, nameArg || undefined,msg.message_id);
    return;
  }

  // Handle plain text (or photo + caption) reply during the /kajian wizard step BEFORE /create photo redirect:
  if (rawInput && !rawInput.startsWith("/") && wizard?.step === "await_kajian") {
    if (!owner) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
    const combined = wizard.text ? `${wizard.text}\n\nDetail terbaru:\n${rawInput}` : rawInput;
    if (combined.length > MAX_KAJIAN_INPUT) {
      return void (await sendMessage(
        env,
        chatId,
        `Kajian text is too long (${combined.length}/${MAX_KAJIAN_INPUT} characters). Send a shorter one.`,
      ));
    }
    const started = await startJob(env, chatId, "kajian", combined, "random", "single", 1, {
      kajianStyle: wizard.kajianStyle ?? "random",
      kajianCategory: wizard.kajianCategory ?? "auto",
      referenceFileId: imageFileId ?? undefined,
    });
    if (!started.ok) await sendMessage(env, chatId, BUSY);
    return;
  }

  // Photo sent with a plain topic caption acts directly as /create <caption text> using that reference.
  const effectiveText =
    directImage && rawInput && !rawInput.startsWith("/") ? `/create ${rawInput}` : rawInput;

  if (!effectiveText) return;

  if (!effectiveText.startsWith("/") && wizard?.step === "await_autopost_time") {
    if (!owner) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
    const parsed = parseAutopostSchedule(effectiveText);
    if (!parsed) {
      await sendMessage(
        env,
        chatId,
        "Invalid time format. Send e.g. 06:15, 19:30 sen,rab,jum, or 07:00 weekdays (or /cancel).",
      );
      return;
    }
    await setAutopost(env, {
      chatId,
      enabled: true,
      timeWib: parsed.timeWib,
      ...(parsed.days !== undefined ? { days: parsed.days } : {}),
      resetLastRun: true,
    });
    await saveWizard(env, chatId, null);
    await sendAutopostStatus(env, chatId, "Schedule updated.");
    return;
  }

  if (!effectiveText.startsWith("/") && wizard?.step === "await_topic") {
    if (!owner) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
    if (effectiveText.length > MAX_INPUT) {
      return void (await sendMessage(
        env,
        chatId,
        `Topic is too long (${effectiveText.length}/${MAX_INPUT} characters). Send a shorter one.`,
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
      `Topic: ${effectiveText}\n\nChoose the content source focus:`,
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
        await sendMessage(env, chatId, `Active style set to ${label}. Send /create to start.`);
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
          : "Random (rotates every post)";
      await sendMessage(
        env,
        chatId,
        `Active style: ${activeLabel}\nAvailable: ${STYLE_IDS.length} built-in + ${customStyles.length} custom.\n\nChoose an action:`,
        styleMenuButtons(customStyles.length > 0),
      );
      return;
    }
    case "kajianstyle":
    case "kajianstyles": {
      await sendKajianStyleGallery(env, chatId);
      return;
    }
    case "preset":
    case "presets": {
      if (!owner) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
      await sendPresetList(env, chatId);
      return;
    }
    case "autopost": {
      if (!owner) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
      const arg = argument.toLowerCase();
      if (arg === "on" || arg === "off") {
        await setAutopost(env, { chatId, enabled: arg === "on" });
        await sendAutopostStatus(
          env,
          chatId,
          arg === "on" ? "Auto-draft enabled." : "Auto-draft disabled.",
        );
        return;
      }
      if (arg === "single" || arg === "carousel" || arg === "auto") {
        await setAutopost(env, { chatId, format: arg });
        await sendAutopostStatus(env, chatId, `Auto-draft format set to ${arg}.`);
        return;
      }
      if (argument) {
        const parsed = parseAutopostSchedule(argument);
        if (!parsed) {
          await sendMessage(
            env,
            chatId,
            "Invalid schedule. Examples:\n/autopost 06:15\n/autopost 19:30 sen,rab,jum\n/autopost 07:00 weekdays\n/autopost on\n/autopost off",
          );
          return;
        }
        await setAutopost(env, {
          chatId,
          enabled: true,
          timeWib: parsed.timeWib,
          ...(parsed.days !== undefined ? { days: parsed.days } : {}),
          resetLastRun: true,
        });
        await sendAutopostStatus(env, chatId, "Schedule updated.");
        return;
      }
      await sendAutopostStatus(env, chatId);
      return;
    }
    case "kajian": {
      if (!owner) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
      if (!argument) {
        const presets = await listKajianPresets(env, chatId);
        await saveWizard(env, chatId, {
          step: "await_kajian",
          kajianStyle: "random",
          kajianCategory: "auto",
          updatedAt: Date.now(),
        });
        await sendMessage(
          env,
          chatId,
          "Choose the Kajian type (or paste your kajian details directly, optionally with a background photo).\n\nRequired: Title/Theme, Ustadz name, Date & Time (e.g. Ba'da Maghrib or hour).\nFixed defaults (Masjid, Location, Call Center, Donation, Social, 4 Logos) are added automatically and can be overridden anytime if written.",
          kajianCategoryButtons(presets.length > 0),
        );
        return;
      }
      if (argument.length > MAX_KAJIAN_INPUT) {
        return void (await sendMessage(
          env,
          chatId,
          `Kajian text is too long (${argument.length}/${MAX_KAJIAN_INPUT} characters). Send a shorter one.`,
        ));
      }
      const started = await startJob(env, chatId, "kajian", argument, "random", "single", 1, {
        kajianStyle: "random",
        referenceFileId: imageFileId ?? undefined,
      });
      if (!started.ok) await sendMessage(env, chatId, BUSY);
      return;
    }
    case "buat":
    case "create": {
      if (!owner) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
      if (!argument) {
        await saveWizard(env, chatId, { step: "format", updatedAt: Date.now() });
        await sendMessage(env, chatId, "Choose the post format:", [
          [
            { text: "Single (1 image)", callback_data: "w:fmt:single" },
            { text: "Carousel (4-8 slides)", callback_data: "w:fmt:carousel" },
          ],
          [{ text: "Auto (AI Picks)", callback_data: "w:fmt:auto" }],
        ]);
        return;
      }
      const parsed = parseCreateArgs(argument);
      if (!parsed.text) return void (await sendMessage(env, chatId, "Usage: /create or /create <topic>"));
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
        await sendMessage(env, chatId, "Format: Single (1 image).\nChoose topic mode:", [
          [
            { text: "Custom Topic", callback_data: "w:top:custom" },
            { text: "Random Topic", callback_data: "w:top:random" },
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
      if (job?.kind === "kajian" && job.kajian) {
        await sendDocumentBytes(
          env,
          chatId,
          new TextEncoder().encode(buildKajianMarkdown(job.kajian)),
          `kajian-${job.id.slice(0, 8)}.md`,
          "text/markdown",
          "Kajian details and caption",
        );
        return;
      }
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
  message?: TgMessage,
): Promise<void> {
  if(data==='ui:busy'||data==='ui:done'){
    await answerCallbackQuery(env,callbackId,data==='ui:busy'?'Permintaan sedang diproses. Mohon tunggu.':'Sudah selesai. Gunakan tombol pada pesan terbaru.');
    return;
  }
  const label=data==='w:top:random'?'Sedang memilih topik otomatis…':
    /^w:focus:/.test(data)||data==='regen'?'Sedang menyiapkan poster…':
    /^(?:tiktok|render|kjstyle)(?::|$)/.test(data)||/^style:[^:]+$/.test(data)?'Sedang menyiapkan render…':undefined;
  const stub=jobStub(env,chatId);
  if(!label){
    const pending=await stub.fetch('https://do/interaction_status',{method:'POST',body:JSON.stringify({op:'interaction_status'})});
    const active=await pending.json() as {label:string}|null;
    if(active){await answerCallbackQuery(env,callbackId,active.label);return;}
    await answerCallbackQuery(env,callbackId);
    return handleCallbackAction(env,chatId,data);
  }
  if(!isOwner(env,chatId)){await answerCallbackQuery(env,callbackId,'This bot is read-only for this chat.');return;}
  const claimed=await stub.fetch('https://do/interaction_acquire',{method:'POST',body:JSON.stringify({op:'interaction_acquire',requestId:callbackId||crypto.randomUUID(),source:message?.message_id?`button:${message.message_id}`:undefined,label})});
  if(!claimed.ok)throw new Error(`Interaction lock failed: HTTP ${claimed.status}`);
  const lease=await claimed.json() as {ok:true;token:string}|{ok:false;label:string};
  if(!lease.ok){await answerCallbackQuery(env,callbackId,lease.label);return;}
  await answerCallbackQuery(env,callbackId,label);
  const messageId=message?.message_id;
  if(messageId)await editMessageReplyMarkup(env,chatId,messageId,[[{text:label,callback_data:'ui:busy'}]]).catch(()=>undefined);
  let success=false;
  try{
    await handleCallbackAction(env,chatId,data,lease.token);
    success=true;
    if(messageId)await editMessageReplyMarkup(env,chatId,messageId).catch(()=>undefined);
  }catch(error){
    console.error('Callback action failed',error);
    if(messageId)await editMessageReplyMarkup(env,chatId,messageId,message?.reply_markup?.inline_keyboard??[[{text:'Coba lagi',callback_data:data}]]).catch(()=>undefined);
    await sendMessage(env,chatId,'Permintaan belum berhasil diproses. Silakan coba lagi.').catch(()=>undefined);
  }finally{
    await stub.fetch('https://do/interaction_finish',{method:'POST',body:JSON.stringify({op:'interaction_finish',token:lease.token,success})});
  }
}

async function handleCallbackAction(env:Env,chatId:number,data:string,interactionToken?:string):Promise<void>{
  const [action, a, b] = data.split(":");

  // Guided /create wizard callbacks
  if (action === "w") {
    if (!isOwner(env, chatId)) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
    if (a === "fmt" && b) {
      const format: PostFormat | "auto" = b === "single" || b === "carousel" ? b : "auto";
      await saveWizard(env, chatId, { step: "topic_mode", format, updatedAt: Date.now() });
      await sendMessage(env, chatId, "Choose topic mode:", [
        [
          { text: "Custom Topic", callback_data: "w:top:custom" },
          { text: "Random Topic", callback_data: "w:top:random" },
        ],
      ]);
      return;
    }
    if (a === "top" && b) {
      const wizard = await readWizard(env, chatId);
      const format = wizard?.format ?? "auto";
      if (b === "custom") {
        await saveWizard(env, chatId, { step: "await_topic", format, updatedAt: Date.now() });
        await sendMessage(env, chatId, "Type the topic you want to post about (or send an https://... URL):");
        return;
      }
      const recent = await getRecentTopics(env, chatId);
      const topic = await generateRandomTopic(env, recent, format);
      await recordRecentTopic(env, chatId, topic);
      await saveWizard(env, chatId, {
        step: "content_focus",
        format,
        text: topic,
        updatedAt: Date.now(),
      });
      await sendMessage(
        env,
        chatId,
        `Random topic: ${topic}\n\nChoose the content source focus:`,
        contentFocusButtons(true),
      );
      return;
    }
    if (a === "kjcat" && b) {
      const kajianCategory: KajianCategory =
        b === "tematik" || b === "kitab" || b === "tabligh" || b === "safari" ? b : "auto";
      await saveWizard(env, chatId, {
        step: "await_kajian",
        kajianCategory,
        kajianStyle: "random",
        updatedAt: Date.now(),
      });
      await sendMessage(
        env,
        chatId,
        "Choose a Kajian Poster style (or paste your kajian details directly):",
        kajianStyleButtons("w:kj"),
      );
      return;
    }
    if (a === "kj" && b) {
      const prev = await readWizard(env, chatId);
      const kajianStyle: KajianStyleChoice = b === "random" ? "random" : isKajianStyleId(b) ? b : "random";
      await saveWizard(env, chatId, {
        step: "await_kajian",
        kajianCategory: prev?.kajianCategory ?? "auto",
        kajianStyle,
        updatedAt: Date.now(),
      });
      const label = kajianStyle === "random" ? "Random" : KAJIAN_STYLE_LABELS[kajianStyle];
      await sendMessage(
        env,
        chatId,
        `Kajian style: ${label}.\n\nPaste your kajian details now:\n- Tema / Judul Kajian\n- Nama Ustadz\n- Tanggal (Masehi / Hijriyah) & Waktu (mis. Ba'da Maghrib atau jam)\n\n(Masjid, lokasi, call center, info donasi BSI, sosmed & 4 logo otomatis terisi, atau tulis jika ingin override)`,
      );
      return;
    }
    if (a === "focus" && b) {
      const wizard = await readWizard(env, chatId);
      const text = wizard?.text?.trim();
      if (!text) {
        await sendMessage(env, chatId, "This /create session has expired. Send /create to start again.");
        return;
      }
      const format = wizard?.format ?? "auto";
      const focus: ContentFocus =
        b === "hadith" || b === "ulama" || b === "quran" ? b : "auto";
      const kind = /^https?:\/\//i.test(text) ? "link" : "topic";
      await launchJob(env, chatId, kind, text, format, format === "single" ? 1 : 0, {
        contentFocus: focus,
        interactionToken,
      });
      return;
    }
  }

  if (action === "kajianstyles" && a === "gallery") {
    await sendKajianStyleGallery(env, chatId);
    return;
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
      "Send a reference poster or design image now (optionally add a style name as caption, e.g. Dark Neon). AI will analyze and save it to your style database.",
    );
    return;
  }

  if (action === "styles" && a === "manage") {
    if (!isOwner(env, chatId)) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
    const customStyles = await listCustomStyles(env);
    if (!customStyles.length) {
      await sendMessage(env, chatId, "No custom styles saved.");
      return;
    }
    const rows: InlineButton[][] = customStyles.map((cs) => [
      { text: `Delete: ${cs.name}`, callback_data: `cstyle_del:${cs.id}` },
    ]);
    await sendMessage(env, chatId, "Select a custom style to delete:", rows);
    return;
  }

  if (action === "cstyle_del" && a) {
    if (!isOwner(env, chatId)) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
    const prefs = await readPrefs(env, chatId);
    await deleteCustomStyle(env, a);
    if (prefs.customStyleId === a) {
      await saveCustomStylePref(env, chatId, null);
    }
    await sendMessage(env, chatId, "Custom style deleted.");
    return;
  }

  if (action === "autopost" && a) {
    if (!isOwner(env, chatId)) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
    if (a === "on" || a === "off") {
      const enabled = a === "on";
      await setAutopost(env, { chatId, enabled });
      await sendAutopostStatus(env, chatId, enabled ? "Auto-draft enabled." : "Auto-draft disabled.");
      return;
    }
    if (a === "time" && b && /^\d{4}$/.test(b)) {
      const timeWib = `${b.slice(0, 2)}:${b.slice(2, 4)}`;
      await setAutopost(env, { chatId, enabled: true, timeWib, resetLastRun: true });
      await sendAutopostStatus(env, chatId, `Schedule time set to ${timeWib} WIB.`);
      return;
    }
    if (a === "days" && b) {
      const days = b === "weekdays" ? [1, 2, 3, 4, 5] : b === "fri" ? [5] : [];
      await setAutopost(env, { chatId, enabled: true, days, resetLastRun: true });
      await sendAutopostStatus(env, chatId, "Schedule days updated.");
      return;
    }
    if (a === "fmt" && (b === "single" || b === "carousel" || b === "auto")) {
      await setAutopost(env, { chatId, format: b });
      await sendAutopostStatus(env, chatId, `Auto-draft format set to ${b}.`);
      return;
    }
    if (a === "custom") {
      await saveWizard(env, chatId, { step: "await_autopost_time", updatedAt: Date.now() });
      await sendMessage(
        env,
        chatId,
        "Send your desired WIB time (24h), optionally with days.\nExamples:\n06:15\n19:30 sen,rab,jum\n07:00 weekdays",
      );
      return;
    }
  }

  if (action === "tiktok") {
    if (!isOwner(env, chatId)) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
    const job = await readJob(env, chatId);
    if (job?.kind === "kajian" && job.kajian) {
      const started = await startJob(env, chatId, "kajian", job.text, "random", "single", 1, {
        interactionToken,
        kajianStyle: job.resolvedKajianStyle ?? job.kajianStyle ?? "random",
        kajianCategory: job.kajianCategory ?? "auto",
        referenceFileId: job.referenceFileId,
        targetRatio: "tiktok",
        reuseDraft: true,
        seedKajian: job.kajian,
      });
      if (!started.ok) await sendMessage(env, chatId, BUSY);
      return;
    }
    if (job?.draft) {
      const started = await startJob(
        env,
        chatId,
        job.kind,
        job.text,
        job.resolvedStyle ?? job.style,
        job.format ?? "auto",
        job.count ?? 0,
        {
          customStyleId: job.customStyleId,
          contentFocus: job.contentFocus,
          targetRatio: "tiktok",
          reuseDraft: true,
          seedDraft: job.draft,
          seedNotes: job.notes,
          interactionToken,
        },
      );
      if (!started.ok) await sendMessage(env, chatId, BUSY);
      return;
    }
    await sendMessage(env, chatId, "No finished poster to render for TikTok yet.");
    return;
  }

  if (action === "kjpreset" && a) {
    if (!isOwner(env, chatId)) return void (await sendMessage(env, chatId, "This bot is read-only for this chat."));
    if (a === "list") {
      await sendPresetList(env, chatId);
      return;
    }
    if (a === "save") {
      const job = await readJob(env, chatId);
      if (!job?.kajian) {
        await sendMessage(env, chatId, "No finished kajian poster to save as preset.");
        return;
      }
      const p = job.kajian;
      const name = `${p.speaker}${p.kitab?.title ? ` - ${p.kitab.title}` : ` - ${p.tag}`}`.slice(0, 40);
      const templateText = [
        `Kategori: ${p.tag}`,
        p.scheduleTag ? `Jadwal: ${p.scheduleTag}` : "",
        `Pemateri: ${p.speaker}`,
        p.kitab ? `Kitab: ${p.kitab.title}${p.kitab.author ? ` (${p.kitab.author})` : ""}` : "",
        `Waktu: ${p.time}`,
        `Tempat: ${p.venue}${p.address ? `, ${p.address}` : ""}`,
        p.contact ? `Kontak: ${p.contact}` : "",
        p.infaq?.account ? `Infaq: ${p.infaq.bank ?? ""} ${p.infaq.account} ${p.infaq.holder ?? ""}`.trim() : "",
        p.social ? `Sosial Media: ${p.social}` : "",
      ].filter(Boolean).join("\n");
      await addKajianPreset(env, chatId, {
        id: crypto.randomUUID().slice(0, 8),
        name,
        category: job.kajianCategory ?? "auto",
        style: job.resolvedKajianStyle ?? job.kajianStyle ?? "random",
        templateText,
        createdAt: Date.now(),
      });
      await sendMessage(env, chatId, `Preset saved: "${name}". Use /preset anytime to reuse it.`);
      return;
    }
    if (a === "use" && b) {
      const presets = await listKajianPresets(env, chatId);
      const chosen = presets.find((p) => p.id === b);
      if (!chosen) return void (await sendMessage(env, chatId, "Preset not found."));
      await saveWizard(env, chatId, {
        step: "await_kajian",
        kajianCategory: chosen.category,
        kajianStyle: chosen.style,
        text: chosen.templateText,
        updatedAt: Date.now(),
      });
      await sendMessage(
        env,
        chatId,
        `Preset loaded: "${chosen.name}".\n\nSend just the new title/bab and date (optionally with a background photo):`,
      );
      return;
    }
    if (a === "del" && b) {
      await deleteKajianPreset(env, chatId, b);
      await sendMessage(env, chatId, "Preset deleted.");
      return;
    }
  }

  if (action === "cstyle" && a) {
    const customStyles = await listCustomStyles(env);
    const chosen = customStyles.find((s) => s.id === a);
    if (!chosen) return void (await sendMessage(env, chatId, "Custom style not found."));
    await saveCustomStylePref(env, chatId, chosen.id);
    await sendMessage(env, chatId, `Active style: Custom "${chosen.name}". Send /create to start.`);
    return;
  }

  if (action === "text") {
    const job = await readJob(env, chatId);
    if (job?.kind === "kajian" && job.kajian) {
      await sendDocumentBytes(
        env,
        chatId,
        new TextEncoder().encode(buildKajianMarkdown(job.kajian)),
        `kajian-${job.id.slice(0, 8)}.md`,
        "text/markdown",
        "Kajian details and caption",
      );
      return;
    }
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

  if (action === "newstyle" && a === "kajian") {
    await sendMessage(env, chatId, "Pick a new Kajian Poster style:", kajianStyleButtons("kjstyle"));
    return;
  }

  if ((action === "kjstyle" || action === "render") && a) {
    const job = await readJob(env, chatId);
    if (job?.kind === "kajian") {
      const kajianStyle: KajianStyleChoice =
        a === "random" ? "random" : isKajianStyleId(a) ? a : "random";
      const restarted = await startJob(env, chatId, "kajian", job.text, "random", "single", 1, {
        interactionToken,
        kajianStyle,
        kajianCategory: job.kajianCategory ?? "auto",
        referenceFileId: job.referenceFileId,
        reuseDraft: Boolean(job.kajian),
        seedKajian: job.kajian,
      });
      if (!restarted.ok) await sendMessage(env, chatId, BUSY);
      return;
    }
  }

  if (action === "style" && a) {
    const style: StyleChoice = a === 'mist'?'sepia':a === "random" ? "random" : isStyleId(a) ? a : STYLE_IDS[0]!;
    await Promise.all([saveStylePref(env, chatId, style), saveRefPref(env, chatId, null)]);
    const label = style === "random" ? "Random" : STYLE_LABELS[style];

    if (b === "next") {
      await sendMessage(env, chatId, `Active style: ${label}. Send /create to start.`);
      return;
    }

    const job = await readJob(env, chatId);
    if (!job) {
      await sendMessage(env, chatId, `Active style: ${label}. Send /create to start.`);
      return;
    }
    const restarted = await startJob(env, chatId, job.kind, job.text, style, job.format ?? "auto", job.count ?? 0, {
      interactionToken,
      contentFocus: job.contentFocus,
      reuseDraft: Boolean(job.draft),
      seedDraft: job.draft,
      seedNotes: job.notes,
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
        interactionToken,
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
      const allowed = ["/quran/", "/fonts/", "/brand/", "/styles/", "/kajian-styles/", "/kajian-bg/"].some((prefix) =>
        internal.startsWith(prefix),
      );
      if (!allowed || internal.includes("..")) return new Response("not found", { status: 404 });
      const target = new URL(internal + url.search, url.origin);
      return env.ASSETS.fetch(new Request(target.toString(), request));
    }

    if(['/diagnostics/ai','/diagnostics/job','/diagnostics/transport'].includes(url.pathname)){
      const authorization=request.headers.get('authorization')??'';
      if(!env.WEBHOOK_SECRET||!(await safeEqual(authorization,`Bearer ${env.WEBHOOK_SECRET}`)))return new Response('forbidden',{status:403});
      if(url.pathname==='/diagnostics/transport'){
        if(request.method!=='POST')return new Response('method not allowed',{status:405});
        // An invalid model exercises transport without generating content or sending Telegram messages.
        const statuses:number[]=[];
        for(let i=0;i<52;i++){
          const {res}=await sendWithRotation('attadzkirah-transport-probe-does-not-exist',env,{});
          statuses.push(res.status);
          if(res.status===429||res.status===503)break;
        }
        return Response.json({completed:statuses.length,statuses},{headers:{'cache-control':'no-store'}});
      }
      if(url.pathname==='/diagnostics/job'){
        const chatId=Number(url.searchParams.get('chatId')??env.OWNER_CHAT_ID?.split(',')[0]);
        if(!Number.isSafeInteger(chatId)||chatId===0)return new Response('invalid chatId',{status:400});
        const [job,wizard,interactionResponse]=await Promise.all([readJob(env,chatId),readWizard(env,chatId),jobStub(env,chatId).fetch('https://do/interaction_status',{method:'POST',body:JSON.stringify({op:'interaction_status'})})]);
        const interaction=await interactionResponse.json() as {label:string;expiresAt:number}|null;
        return Response.json({job:job?{id:job.id,status:job.status,kind:job.kind,style:job.resolvedStyle??job.style,contentFocus:job.contentFocus,createdAt:job.createdAt,updatedAt:job.updatedAt,error:job.error,messageId:job.messageId,hasDraft:!!job.draft}:null,wizard:wizard?{step:wizard.step,updatedAt:wizard.updatedAt}:null,interaction:interaction?{label:interaction.label,expiresAt:interaction.expiresAt}:null},{headers:{'cache-control':'no-store'}});
      }
      return Response.json(geminiKeyPoolStatus(env),{headers:{'cache-control':'no-store'}});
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
        callback_query?: { id?: string; data?: string; message?: TgMessage };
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
          update.callback_query.message,
        );
      }
      return new Response("ok");
    }

    if (url.pathname === "/") return new Response("At-Tadzkirah carousel bot", { status: 200 });
    return new Response("not found", { status: 404 });
  },

  async scheduled(
    _controller: ScheduledController,
    env: Env,
    ctx: ExecutionContext,
  ): Promise<void> {
    ctx.waitUntil(
      (async () => {
        const cfg = await getAutopost(env);
        const check = shouldRunAutopost(cfg);
        if (!check.run || !cfg) return;
        await markAutopostRun(env, check.dateKey);
        const format: PostFormat | "auto" =
          cfg.format === "single" || cfg.format === "carousel" ? cfg.format : "auto";
        const recent = await getRecentTopics(env, cfg.chatId);
        const topic = await generateRandomTopic(env, recent, format);
        await recordRecentTopic(env, cfg.chatId, topic);
        await startJob(
          env,
          cfg.chatId,
          "topic",
          topic,
          "random",
          format,
          format === "single" ? 1 : 0,
          {
            contentFocus: "auto",
            targetRatio: "ig",
          },
        );
      })(),
    );
  },
};
