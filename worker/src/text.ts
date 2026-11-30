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
