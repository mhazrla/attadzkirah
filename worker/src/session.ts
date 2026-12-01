import type { Env } from "./env";
import { runJob, type JobPatch } from "./pipeline";
import type { JobState, PostFormat, StyleId } from "./types";

const KEY = "job";
const STYLE_KEY = "style";
const REF_KEY = "referenceFileId";

/**
 * One Durable Object per chat. Holds the last job (text only, never images)
 * and runs the pipeline from an alarm so the webhook can answer immediately.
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
      case "start": {
        const current = await this.state.storage.get<JobState>(KEY);
        if (
          current &&
          (current.status === "queued" ||
            current.status === "drafting" ||
            current.status === "rendering")
        ) {
          return Response.json({ error: "busy" }, { status: 409 });
        }
        const now = Date.now();
        const styleRaw = String(body.style ?? "random");
        const style = styleRaw === "random" ? "random" : (styleRaw as StyleId);
        const formatRaw = String(body.format ?? "auto");
        const format: PostFormat | "auto" =
          formatRaw === "single" || formatRaw === "carousel" ? formatRaw : "auto";
        const countRaw = Number(body.count ?? 0);
        const count = Number.isFinite(countRaw) ? Math.max(0, Math.min(8, Math.floor(countRaw))) : 0;
        const job: JobState = {
          id: crypto.randomUUID(),
          chatId: Number(body.chatId),
          kind: body.kind === "link" ? "link" : "topic",
          text: String(body.text ?? "").slice(0, 600),
          style,
          referenceFileId: typeof body.referenceFileId === "string" ? body.referenceFileId : undefined,
          format,
          count,
          status: "queued",
          createdAt: now,
          updatedAt: now,
        };
        await this.state.storage.put(KEY, job);
        await this.state.storage.setAlarm(now + 25);
        return Response.json(job);
      }

      case "state": {
        const job = (await this.state.storage.get<JobState>(KEY)) ?? null;
        return Response.json(job);
      }

      case "clear": {
        await this.state.storage.delete(KEY);
        await this.state.storage.deleteAlarm();
        return Response.json({ ok: true });
      }

      case "style": {
        const style = body.style;
        if (typeof style !== "string") {
          return Response.json({ error: "bad style" }, { status: 400 });
        }
        await this.state.storage.put(STYLE_KEY, style);
        return Response.json({ ok: true, style });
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
        const style = (await this.state.storage.get<string>(STYLE_KEY)) ?? null;
        const referenceFileId = (await this.state.storage.get<string>(REF_KEY)) ?? null;
        return Response.json({ style, referenceFileId });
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
