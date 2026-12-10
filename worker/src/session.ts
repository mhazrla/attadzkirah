import type { Env } from "./env";
import { runJob, type JobPatch } from "./pipeline";
import {acquireInteraction,finishInteraction,INTERACTION_KEY,type InteractionLease} from './interaction-lock';
import {LOCAL_DAKWAH_STYLE} from './capacity-fallback';
import {configuredGeminiKeys,sendWithKey} from './gemini';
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
  StyleId,
} from "./types";

const KEY = "job";
const STYLE_KEY = "style";
const CUSTOM_STYLE_KEY = "customStyleId";
const REF_KEY = "referenceFileId";
const WIZARD_KEY = "wizard";
const DB_STYLES_KEY = "customStyles";
const PRESETS_KEY = "kajianPresets";
const AUTOPOST_KEY = "autopost";
const RECENT_TOPICS_KEY = "recentRandomTopics";
const AI_USAGE_KEY = "aiImageUsage";
export const DAILY_CF_NEURON_LIMIT = 10_000;

export interface AiImageUsageState {
  dateUtc: string;
  cfNeuronsUsed: number;
  cfCalls: number;
  hfCalls: number;
  exhausted: boolean;
}

function utcDayKey(now = Date.now()): string {
  return new Date(now).toISOString().slice(0, 10);
}

export interface WizardState {
  step:
    | "format"
    | "topic_mode"
    | "await_topic"
    | "content_focus"
    | "await_style"
    | "await_kajian"
    | "await_autopost_time";
  format?: PostFormat | "auto";
  kajianStyle?: KajianStyleChoice;
  kajianCategory?: KajianCategory;
  text?: string;
  updatedAt: number;
}

/**
 * One Durable Object per chat (plus a shared "global-styles" instance for user
 * submitted design styles). Holds the last job (text only, never images) and
 * runs the pipeline from an alarm so the webhook can answer immediately.
 */
export class JobDO {
  constructor(
    private state: DurableObjectState,
    private env: Env,
  ) {}

  async fetch(request: Request): Promise<Response> {
    let body: Record<string, unknown> = {};
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return Response.json({ error: "bad json" }, { status: 400 });
    }

    switch (body.op) {
      case 'gemini_request': {
        const key=Number.isInteger(body.keySlot)?configuredGeminiKeys(this.env)[Number(body.keySlot)]:undefined;
        if(!key||typeof body.model!=='string'||! /^[\w.-]{1,120}$/.test(body.model))return Response.json({error:{message:'Invalid Gemini request'}},{status:400});
        const timeout=Math.min(45_000,Math.max(1,Number(body.timeoutMs)||45_000));
        const controller=new AbortController();
        const timer=setTimeout(()=>controller.abort(),timeout);
        try{
          const response=await sendWithKey(body.model,key,body.body,controller.signal);
          // Consume the upstream response before clearing its deadline.
          return new Response(await response.arrayBuffer(),{status:response.status,headers:response.headers});
        }catch(error){
          if(controller.signal.aborted)return Response.json({error:{message:'Gemini request timed out'}},{status:504});
          throw error;
        }finally{clearTimeout(timer);}
      }
      case 'interaction_acquire': {
        if(typeof body.requestId!=='string'||!body.requestId||body.requestId.length>128)return Response.json({error:'bad requestId'},{status:400});
        return Response.json(await acquireInteraction(this.state.storage,{requestId:body.requestId,source:typeof body.source==='string'?body.source.slice(0,128):undefined,label:String(body.label??'Sedang diproses…').slice(0,100)}));
      }
      case 'interaction_finish':
        return Response.json({ok:await finishInteraction(this.state.storage,String(body.token),body.success===true)});
      case 'interaction_status': {
        const lease=await this.state.storage.get<InteractionLease>(INTERACTION_KEY);
        return Response.json(lease&&lease.expiresAt>Date.now()?lease:null);
      }
      case "start": {
        const interaction=await this.state.storage.get<InteractionLease>(INTERACTION_KEY);
        if(interaction&&interaction.expiresAt>Date.now()&&interaction.token!==body.interactionToken)return Response.json({error:'busy'},{status:409});
        const current = await this.state.storage.get<JobState>(KEY);
        const now = Date.now();
        const isStale = current ? now - current.updatedAt > 10 * 60_000 : false;
        if (
          current &&
          !isStale &&
          (current.status === "queued" ||
            current.status === "drafting" ||
            current.status === "rendering")
        ) {
          return Response.json({ error: "busy" }, { status: 409 });
        }
        const styleRaw = body.style==='mist'?LOCAL_DAKWAH_STYLE:String(body.style ?? "random");
        const style = styleRaw === "random" ? "random" : (styleRaw as StyleId);
        const formatRaw = String(body.format ?? "auto");
        const format: PostFormat | "auto" =
          formatRaw === "single" || formatRaw === "carousel" ? formatRaw : "auto";
        const focusRaw = String(body.contentFocus ?? "auto");
        const contentFocus: ContentFocus =
          focusRaw === "hadith" || focusRaw === "ulama" || focusRaw === "quran"
            ? focusRaw
            : "auto";
        const countRaw = Number(body.count ?? 0);
        const count = Number.isFinite(countRaw) ? Math.max(0, Math.min(8, Math.floor(countRaw))) : 0;
        const kind: JobState["kind"] =
          body.kind === "link" ? "link" : body.kind === "kajian" ? "kajian" : "topic";
        const maxLen = kind === "kajian" ? 1500 : 600;
        const reuseDraft = Boolean(body.reuseDraft);
        const targetRatio: Ratio = body.targetRatio === "tiktok" ? "tiktok" : "ig";
        const job: JobState = {
          id: crypto.randomUUID(),
          chatId: Number(body.chatId),
          kind,
          text: String(body.text ?? "").slice(0, maxLen),
          style,
          kajianStyle: typeof body.kajianStyle === "string"
            ? (body.kajianStyle as KajianStyleChoice)
            : undefined,
          kajianCategory: typeof body.kajianCategory === "string"
            ? (body.kajianCategory as KajianCategory)
            : undefined,
          customStyleId: typeof body.customStyleId === "string" ? body.customStyleId : undefined,
          referenceFileId: typeof body.referenceFileId === "string" ? body.referenceFileId : undefined,
          format,
          contentFocus,
          count,
          targetRatio,
          reuseDraft,
          draft: reuseDraft && body.seedDraft ? (body.seedDraft as Draft) : undefined,
          kajian: reuseDraft && body.seedKajian ? (body.seedKajian as KajianPoster) : undefined,
          notes: reuseDraft && Array.isArray(body.seedNotes) ? (body.seedNotes as string[]) : undefined,
          status: "queued",
          createdAt: now,
          updatedAt: now,
        };
        await this.state.storage.put(KEY, job);
        await this.state.storage.delete(WIZARD_KEY);
        await this.state.storage.setAlarm(now + 25);
        return Response.json(job);
      }

      case "state": {
        const job = (await this.state.storage.get<JobState>(KEY)) ?? null;
        return Response.json(job);
      }

      case "clear": {
        await this.state.storage.delete(KEY);
        await this.state.storage.delete(WIZARD_KEY);
        await this.state.storage.deleteAlarm();
        return Response.json({ ok: true });
      }

      case "style": {
        const style = body.style==='mist'?LOCAL_DAKWAH_STYLE:body.style;
        if (typeof style !== "string") {
          return Response.json({ error: "bad style" }, { status: 400 });
        }
        await this.state.storage.put(STYLE_KEY, style);
        await this.state.storage.delete(CUSTOM_STYLE_KEY);
        return Response.json({ ok: true, style });
      }

      case "custom_style_pref": {
        const id = body.customStyleId;
        if (id === null) {
          await this.state.storage.delete(CUSTOM_STYLE_KEY);
          return Response.json({ ok: true, customStyleId: null });
        }
        if (typeof id !== "string" || !id.trim()) {
          return Response.json({ error: "bad customStyleId" }, { status: 400 });
        }
        await this.state.storage.put(CUSTOM_STYLE_KEY, id.trim());
        await this.state.storage.delete(REF_KEY);
        return Response.json({ ok: true, customStyleId: id.trim() });
      }

      case "ref": {
        if (body.fileId === null) {
          await this.state.storage.delete(REF_KEY);
          return Response.json({ ok: true, referenceFileId: null });
        }
        if (typeof body.fileId !== "string" || !body.fileId.trim()) {
          return Response.json({ error: "bad fileId" }, { status: 400 });
        }
        await this.state.storage.put(REF_KEY, body.fileId.trim());
        return Response.json({ ok: true, referenceFileId: body.fileId.trim() });
      }

      case "prefs": {
        const [style, customStyleId, referenceFileId] = await Promise.all([
          this.state.storage.get<string>(STYLE_KEY),
          this.state.storage.get<string>(CUSTOM_STYLE_KEY),
          this.state.storage.get<string>(REF_KEY),
        ]);
        return Response.json({
          style: style ?? null,
          customStyleId: customStyleId ?? null,
          referenceFileId: referenceFileId ?? null,
        });
      }

      case "wizard_get": {
        const wizard = (await this.state.storage.get<WizardState>(WIZARD_KEY)) ?? null;
        return Response.json(wizard);
      }

      case "wizard_set": {
        if (!body.wizard) {
          await this.state.storage.delete(WIZARD_KEY);
          return Response.json({ ok: true });
        }
        const wizard = body.wizard as WizardState;
        await this.state.storage.put(WIZARD_KEY, wizard);
        return Response.json(wizard);
      }

      case "custom_styles_list": {
        const list = (await this.state.storage.get<CustomStyle[]>(DB_STYLES_KEY)) ?? [];
        return Response.json(list);
      }

      case "custom_styles_add": {
        const item = body.item as CustomStyle | undefined;
        if (!item?.id || !item.name || !item.fileId || !item.design) {
          return Response.json({ error: "bad custom style" }, { status: 400 });
        }
        const current = (await this.state.storage.get<CustomStyle[]>(DB_STYLES_KEY)) ?? [];
        const next = [item, ...current.filter((s) => s.id !== item.id)].slice(0, 24);
        await this.state.storage.put(DB_STYLES_KEY, next);
        return Response.json(next);
      }

      case "custom_styles_delete": {
        const id = typeof body.id === "string" ? body.id.trim() : "";
        if (!id) return Response.json({ error: "bad id" }, { status: 400 });
        const current = (await this.state.storage.get<CustomStyle[]>(DB_STYLES_KEY)) ?? [];
        const next = current.filter((s) => s.id !== id);
        await this.state.storage.put(DB_STYLES_KEY, next);
        return Response.json(next);
      }

      case "kajian_presets_list": {
        const list = (await this.state.storage.get<KajianPreset[]>(PRESETS_KEY)) ?? [];
        return Response.json(list);
      }

      case "kajian_presets_add": {
        const item = body.item as KajianPreset | undefined;
        if (!item?.id || !item.name || !item.templateText) {
          return Response.json({ error: "bad preset" }, { status: 400 });
        }
        const current = (await this.state.storage.get<KajianPreset[]>(PRESETS_KEY)) ?? [];
        const next = [item, ...current.filter((p) => p.id !== item.id && p.name !== item.name)].slice(0, 12);
        await this.state.storage.put(PRESETS_KEY, next);
        return Response.json(next);
      }

      case "kajian_presets_delete": {
        const id = typeof body.id === "string" ? body.id.trim() : "";
        if (!id) return Response.json({ error: "bad id" }, { status: 400 });
        const current = (await this.state.storage.get<KajianPreset[]>(PRESETS_KEY)) ?? [];
        const next = current.filter((p) => p.id !== id);
        await this.state.storage.put(PRESETS_KEY, next);
        return Response.json(next);
      }

      case "autopost_get": {
        const cfg = (await this.state.storage.get<AutopostConfig>(AUTOPOST_KEY)) ?? null;
        return Response.json(cfg);
      }

      case "autopost_set": {
        const prev = (await this.state.storage.get<AutopostConfig>(AUTOPOST_KEY)) ?? null;
        const rawChatId = Number(body.chatId);
        const chatId = Number.isFinite(rawChatId) && rawChatId !== 0 ? rawChatId : (prev?.chatId ?? 0);
        if (!chatId) {
          return Response.json({ error: "bad chatId" }, { status: 400 });
        }
        const enabled = typeof body.enabled === "boolean" ? body.enabled : (prev?.enabled ?? true);
        const timeWib =
          typeof body.timeWib === "string" && body.timeWib.trim()
            ? body.timeWib.trim()
            : (prev?.timeWib ?? "05:30");
        const days = Array.isArray(body.days)
          ? body.days.filter((d): d is number => typeof d === "number" && d >= 0 && d <= 6)
          : prev?.days;
        const format: PostFormat | "auto" =
          body.format === "single" || body.format === "carousel" || body.format === "auto"
            ? body.format
            : (prev?.format ?? "auto");
        const cfg: AutopostConfig = {
          enabled,
          chatId,
          timeWib,
          days,
          format,
          lastRunDate: body.resetLastRun ? undefined : prev?.lastRunDate,
        };
        await this.state.storage.put(AUTOPOST_KEY, cfg);
        return Response.json(cfg);
      }

      case "autopost_mark_run": {
        const dateKey = typeof body.dateKey === "string" ? body.dateKey.trim() : "";
        if (!dateKey) return Response.json({ error: "bad dateKey" }, { status: 400 });
        const prev = (await this.state.storage.get<AutopostConfig>(AUTOPOST_KEY)) ?? null;
        if (!prev) return Response.json(null);
        const next: AutopostConfig = { ...prev, lastRunDate: dateKey };
        await this.state.storage.put(AUTOPOST_KEY, next);
        return Response.json(next);
      }

      case "recent_topics_get": {
        const list = (await this.state.storage.get<string[]>(RECENT_TOPICS_KEY)) ?? [];
        return Response.json(list);
      }

      case "recent_topics_add": {
        const topic = typeof body.topic === "string" ? body.topic.trim() : "";
        if (!topic) return Response.json({ error: "bad topic" }, { status: 400 });
        const current = (await this.state.storage.get<string[]>(RECENT_TOPICS_KEY)) ?? [];
        const next = [topic, ...current.filter((t) => t.toLowerCase() !== topic.toLowerCase())].slice(0, 20);
        await this.state.storage.put(RECENT_TOPICS_KEY, next);
        return Response.json(next);
      }

      case "ai_usage_get": {
        const today = utcDayKey();
        const stored = await this.state.storage.get<AiImageUsageState>(AI_USAGE_KEY);
        const state: AiImageUsageState =
          stored && stored.dateUtc === today
            ? stored
            : { dateUtc: today, cfNeuronsUsed: 0, cfCalls: 0, hfCalls: 0, exhausted: false };
        return Response.json(state);
      }

      case "ai_usage_add": {
        const today = utcDayKey();
        const stored = await this.state.storage.get<AiImageUsageState>(AI_USAGE_KEY);
        const state: AiImageUsageState =
          stored && stored.dateUtc === today
            ? { ...stored }
            : { dateUtc: today, cfNeuronsUsed: 0, cfCalls: 0, hfCalls: 0, exhausted: false };
        const neurons = Math.max(0, Math.round(Number(body.neurons ?? 0) || 0));
        if (body.provider === "cf") {
          state.cfCalls += 1;
          state.cfNeuronsUsed += neurons;
        } else if (body.provider === "hf") {
          state.hfCalls += 1;
        }
        if (body.exhausted === true) {
          state.exhausted = true;
          state.cfNeuronsUsed = Math.max(state.cfNeuronsUsed, DAILY_CF_NEURON_LIMIT);
        }
        await this.state.storage.put(AI_USAGE_KEY, state);
        return Response.json(state);
      }

      default:
        return Response.json({ error: "bad op" }, { status: 400 });
    }
  }

  async alarm(): Promise<void> {
    const job = await this.state.storage.get<JobState>(KEY);
    if (!job || job.status === "done") return;

    const patch = async (next: JobPatch): Promise<JobState> => {
      const current = (await this.state.storage.get<JobState>(KEY)) ?? job;
      const merged: JobState = { ...current, ...next, updatedAt: Date.now() };
      await this.state.storage.put(KEY, merged);
      return merged;
    };

    await runJob(this.env, job, patch);
  }
}
