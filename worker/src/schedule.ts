import type { AutopostConfig } from "./types";

export const DEFAULT_AUTOPOST_TIME = "05:30";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

const DAY_ALIASES: Record<string, number> = {
  min: 0,
  minggu: 0,
  ahad: 0,
  sun: 0,
  sunday: 0,
  sen: 1,
  senin: 1,
  mon: 1,
  monday: 1,
  sel: 2,
  selasa: 2,
  tue: 2,
  tuesday: 2,
  rab: 3,
  rabu: 3,
  wed: 3,
  wednesday: 3,
  kam: 4,
  kamis: 4,
  thu: 4,
  thursday: 4,
  jum: 5,
  jumat: 5,
  "jum'at": 5,
  fri: 5,
  friday: 5,
  sab: 6,
  sabtu: 6,
  sat: 6,
  saturday: 6,
};

/**
 * Parse a freeform WIB schedule like "06:15", "19.30 sen,rab,jum", or "07:00 weekdays".
 * Returns undefined `days` when only a time was given so callers can preserve existing day filters.
 */
export function parseAutopostSchedule(input: string): { timeWib: string; days?: number[] } | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const timeMatch = trimmed.match(/\b(\d{1,2})[:.](\d{2})\b/);
  if (!timeMatch) return null;

  const hour = Number(timeMatch[1]);
  const minute = Number(timeMatch[2]);
  if (!Number.isFinite(hour) || !Number.isFinite(minute) || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    return null;
  }
  const timeWib = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;

  const remainder = trimmed
    .replace(timeMatch[0], " ")
    .replace(/\bwib\b/gi, " ")
    .trim();

  if (!remainder) {
    return { timeWib };
  }

  const tokens = remainder
    .toLowerCase()
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  if (tokens.length === 0) return { timeWib };

  const days = new Set<number>();
  let explicitAll = false;

  for (const tok of tokens) {
    if (tok === "daily" || tok === "everyday" || tok === "all" || tok === "setiap" || tok === "tiap") {
      explicitAll = true;
      continue;
    }
    if (tok === "weekdays" || tok === "weekday" || tok === "kerja") {
      for (const d of [1, 2, 3, 4, 5]) days.add(d);
      continue;
    }
    if (tok === "weekend" || tok === "weekends") {
      days.add(0);
      days.add(6);
      continue;
    }
    const mapped = DAY_ALIASES[tok];
    if (mapped !== undefined) {
      days.add(mapped);
    } else {
      return null;
    }
  }

  if (explicitAll && days.size === 0) {
    return { timeWib, days: [] };
  }
  return {
    timeWib,
    days: Array.from(days).sort((a, b) => a - b),
  };
}

/** Human-readable schedule summary, e.g. "05:30 WIB (Every day)" or "19:30 WIB (Mon, Wed, Fri)". */
export function formatAutopostSchedule(
  cfg: Pick<AutopostConfig, "timeWib" | "days"> | null | undefined,
): string {
  const time = cfg?.timeWib?.trim() || DEFAULT_AUTOPOST_TIME;
  const days = (cfg?.days ?? []).filter((d) => d >= 0 && d <= 6);
  if (days.length === 0 || days.length === 7) {
    return `${time} WIB (Every day)`;
  }
  const sorted = Array.from(new Set(days)).sort((a, b) => a - b);
  if (sorted.length === 5 && sorted.join(",") === "1,2,3,4,5") {
    return `${time} WIB (Mon-Fri)`;
  }
  if (sorted.length === 2 && sorted.join(",") === "0,6") {
    return `${time} WIB (Weekends)`;
  }
  return `${time} WIB (${sorted.map((d) => DAY_NAMES[d]).join(", ")})`;
}

/** Current WIB (UTC+7) date key, weekday (0=Sun..6=Sat), and minutes since midnight. */
export function getWibClock(now: Date = new Date()): {
  dateKey: string;
  dayOfWeek: number;
  minutes: number;
} {
  const wib = new Date(now.getTime() + 7 * 60 * 60_000);
  const year = wib.getUTCFullYear();
  const month = String(wib.getUTCMonth() + 1).padStart(2, "0");
  const day = String(wib.getUTCDate()).padStart(2, "0");
  return {
    dateKey: `${year}-${month}-${day}`,
    dayOfWeek: wib.getUTCDay(),
    minutes: wib.getUTCHours() * 60 + wib.getUTCMinutes(),
  };
}

/** Decide whether autopost should fire during this cron tick (15-minute WIB window, once per day). */
export function shouldRunAutopost(
  cfg: AutopostConfig | null | undefined,
  now: Date = new Date(),
): { run: boolean; dateKey: string } {
  const { dateKey, dayOfWeek, minutes } = getWibClock(now);
  if (!cfg?.enabled || !cfg.chatId || cfg.lastRunDate === dateKey) {
    return { run: false, dateKey };
  }
  if (cfg.days?.length && !cfg.days.includes(dayOfWeek)) {
    return { run: false, dateKey };
  }
  const [hStr, mStr] = (cfg.timeWib?.trim() || DEFAULT_AUTOPOST_TIME).split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) {
    return { run: false, dateKey };
  }
  const targetMinutes = h * 60 + m;
  return {
    run: minutes >= targetMinutes && minutes < targetMinutes + 15,
    dateKey,
  };
}
