const MONTHS: Record<string, number> = {
  januari: 0,
  january: 0,
  jan: 0,
  februari: 1,
  february: 1,
  feb: 1,
  maret: 2,
  march: 2,
  mar: 2,
  april: 3,
  apr: 3,
  mei: 4,
  may: 4,
  juni: 5,
  june: 5,
  jun: 5,
  juli: 6,
  july: 6,
  jul: 6,
  agustus: 7,
  august: 7,
  agu: 7,
  ags: 7,
  aug: 7,
  september: 8,
  sep: 8,
  sept: 8,
  oktober: 9,
  october: 9,
  okt: 9,
  oct: 9,
  november: 10,
  nov: 10,
  desember: 11,
  december: 11,
  des: 11,
  dec: 11,
};

function parseGregorian(input: string): { year: number; month: number; day: number } | null {
  const s = input.trim();
  if (!s) return null;

  const iso = s.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
  if (iso) {
    const year = Number(iso[1]);
    const month = Number(iso[2]) - 1;
    const day = Number(iso[3]);
    if (month >= 0 && month <= 11 && day >= 1 && day <= 31) return { year, month, day };
  }

  const dmy = s.match(/\b(\d{1,2})[\s-]+([a-zA-Z]+)\.?[\s-]+(\d{4})\b/);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = MONTHS[dmy[2]!.toLowerCase()];
    const year = Number(dmy[3]);
    if (month !== undefined && day >= 1 && day <= 31 && year >= 1900 && year <= 2200) {
      return { year, month, day };
    }
  }

  const slash = s.match(/\b(\d{1,2})[/-](\d{1,2})[/-](\d{4})\b/);
  if (slash) {
    const day = Number(slash[1]);
    const month = Number(slash[2]) - 1;
    const year = Number(slash[3]);
    if (month >= 0 && month <= 11 && day >= 1 && day <= 31) return { year, month, day };
  }

  return null;
}

/**
 * Infer a formatted Indonesian Hijri date (Umm al-Qura calendar) from a
 * Gregorian date string using built-in JS Intl (0 external API calls).
 */
export function inferHijriDate(dateText: string): string | undefined {
  const parsed = parseGregorian(dateText);
  if (!parsed) return undefined;

  try {
    const dt = new Date(Date.UTC(parsed.year, parsed.month, parsed.day, 12, 0, 0));
    if (Number.isNaN(dt.getTime())) return undefined;
    const formatted = new Intl.DateTimeFormat("id-ID-u-ca-islamic-umalqura", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    })
      .format(dt)
      .trim();
    if (!formatted || !/\b14\d{2}\b|\b15\d{2}\b/.test(formatted)) return undefined;
    if (/\bAH$/i.test(formatted)) return formatted.replace(/\bAH$/i, "H");
    if (/\bH$/i.test(formatted)) return formatted;
    return `${formatted} H`;
  } catch {
    return undefined;
  }
}
