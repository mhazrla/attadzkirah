/**
 * Text hygiene shared by the AI layer and the renderer.
 * The account style forbids emoji, icons and decorative symbols, so every
 * model-produced string passes through `clean` before it reaches a slide.
 */
const EMOJI =
  /[\u{1F000}-\u{1FAFF}\u{1F1E6}-\u{1F1FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{2190}-\u{21FF}\u{2700}-\u{27BF}]/gu;

export function clean(input: string | undefined | null): string {
  if (!input) return "";
  return input
    .replace(EMOJI, "")
    // The account style bans the em dash, so it never reaches a slide.
    .replace(/\s*—\s*/g, ", ")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Escape text for HTML text nodes and attribute values. */
export function esc(input: string | undefined | null): string {
  return (input ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Split a caption into short paragraphs for the Telegram preview. */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Rough length guard so a headline never breaks the layout. */
export function clampWords(text: string, max: number): string {
  const words = text.split(/\s+/);
  return words.length <= max ? text : `${words.slice(0, max).join(" ")}`;
}

const HAS_ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

/**
 * Strip KFGQPC font-specific Uthmani positioning marks (U+06ED small low meem
 * on tanwin, and U+06E2 small high meem when not followed by ba for actual iqlab)
 * so standard Unicode fonts like AmiriQuran never draw spurious small meems.
 */
export function cleanUthmaniMarks(text: string): string {
  return text
    .replace(/\u06ED/g, "")
    .replace(/\u06E2(?![\u0627\u0649]?\s*\u0628)/g, "");
}

/** Reject model-produced Arabic text that leaks Latin transliteration or replacement glyphs. */
export function hasCorruptArabic(text: string | undefined | null): boolean {
  if (!text) return false;
  return /[A-Za-z\uFFFD]/.test(text);
}

/**
 * Strip harmless model wrappers (HTML tags, field prefixes, trailing/parenthetical
 * Latin citations) from model-produced Arabic text and reject remaining leaks.
 */
export function sanitizeArabic(raw: string | undefined | null): { text?: string; corrupted: boolean } {
  if (!raw || !raw.trim()) return { text: undefined, corrupted: false };

  let cleaned = raw
    .replace(/<[^>]+>/g, " ")
    .replace(/[*_`]+/g, "")
    .replace(/^(?:(?:arabic|arab|matan|hadith|hadis|text|teks)\s*[:\-–—]\s*)+/i, "")
    .replace(
      /\s*[\(\[][^\)\]\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]*[A-Za-z][^\)\]\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]*[\)\]]\s*/g,
      " ",
    );

  if (HAS_ARABIC_SCRIPT.test(cleaned)) {
    cleaned = cleaned.replace(
      /\s*(?:[-–—|]|\b(?:HR|QS|Riwayat)\b\.?)\s*[A-Za-z][^\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]*$/i,
      "",
    );
  }

  cleaned = cleanUthmaniMarks(cleaned).replace(/\s+/g, " ").trim();
  if (!cleaned || !HAS_ARABIC_SCRIPT.test(cleaned)) {
    return { text: undefined, corrupted: false };
  }
  if (hasCorruptArabic(cleaned)) {
    return { text: undefined, corrupted: true };
  }
  return { text: cleaned, corrupted: false };
}
