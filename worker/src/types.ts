export type SlideRole = "cover" | "dalil" | "poin" | "quote" | "cta";
export type SlidePlacement =
  | "bottom-left"
  | "bottom-center"
  | "bottom-right"
  | "center"
  | "top-center";
export type CitationType = "quran" | "hadith" | "kitab";
export type StyleId =
  | "scriptmix"
  | "aurora"
  | "glitch"
  | "sliced"
  | "frosted"
  | "mist"
  | "cardstock"
  | "distressed"
  | "spotlight"
  | "warmfade"
  | "silk"
  | "sepia"
  | "lightstreak"
  | "editorial"
  | "storytelling"
  | "keyhole"
  | "cosmiclens"
  | "monolith"
  | "sakura"
  | "rainyglass"
  | "crimsonwood"
  | "forestbridge"
  | "tealleaf"
  | "amberstreet"
  | "coralghutra"
  | "goldenhighway"
  | "oceanpaper"
  | "monstera"
  | "asphalt";
export type Ratio = "ig" | "tiktok";
export type PostFormat = "single" | "carousel";
export type ContentFocus = "auto" | "hadith" | "ulama" | "quran";

export interface CustomStyle {
  id: string;
  name: string;
  fileId: string;
  design: DesignSpec;
  createdAt: number;
}

export type DesignArchetype =
  | "dark-photo"
  | "frosted-bottom"
  | "mist-top"
  | "paper-card"
  | "mono-spotlight"
  | "warm-white"
  | "silk-split"
  | "editorial-panel";

export type LockupMode =
  | "stack-overlap"
  | "inline-tuck"
  | "three-tier"
  | "split-slice"
  | "chromatic"
  | "neon-glow"
  | "stroke-hollow"
  | "gold-foil"
  | "brush-hero"
  | "classic-serif";

export type FontChoice =
  | "bebas"
  | "anton"
  | "jakarta"
  | "fraunces"
  | "caveat"
  | "kaushan"
  | "signature";

export interface DesignPalette {
  bg: string;
  fg: string;
  accent: string;
  keyBg: string;
  keyFg: string;
  sub: string;
  cite: string;
}

export interface DesignSpec {
  archetype: DesignArchetype;
  lockup: LockupMode;
  placement: SlidePlacement;
  mainFont: FontChoice;
  accentFont: FontChoice;
  accentTiltDeg: number;
  uppercase: boolean;
  letterSpacing: "tight" | "normal" | "wide";
  headerStyle: "centered" | "left-badge";
  footerStyle: "minimal" | "kraft-pill";
  palette: DesignPalette;
  bgDirection: string;
}

export interface Citation {
  type: CitationType;
  /** Display line, rebuilt from the structured fields during verification. */
  ref: string;
  /** Authenticity / ruling status, e.g. "Shahih", "Hasan", or "Ayat Al-Qur'an". */
  status?: string;
  /** Optional Dorar.net source URL when grounded via search. */
  dorar_url?: string;
  surah?: string;
  ayah?: number;
  hadith_no?: string;
  perawi?: string;
  kitab?: string;
  jilid?: string;
  halaman?: string;
  nomor?: string;
  /** True only when the text was replaced with a canonical corpus entry. */
  verified?: boolean;
}

export interface Slide {
  role: SlideRole;
  /** Optional placement matching where the background's empty negative space sits. */
  placement?: SlidePlacement;
  /** Optional contrasting short script/accent phrase paired with the main headline. */
  accent?: string;
  headline: string;
  sub?: string;
  body?: string;
  arabic?: string;
  translation?: string;
  citation?: Citation;
  bg_prompt?: string;
}

export interface Draft {
  topic: string;
  angle: string;
  format: PostFormat;
  /** Optional AI-adapted design spec (populated when generated from a reference or preset). */
  design?: DesignSpec;
  slides: Slide[];
  caption_ig: string;
  caption_tiktok: string;
  hashtags: string[];
}

export interface JobInput {
  chatId: number;
  kind: "topic" | "link";
  text: string;
  /** Pinned style, or "random" to pick one at render time. */
  style: StyleId | "random";
  /** Optional saved custom style ID from the bot's database. */
  customStyleId?: string;
  /** Optional Telegram file_id of a user-sent reference image. */
  referenceFileId?: string;
  /** Requested format. "auto" lets the model decide. */
  format: PostFormat | "auto";
  /** Requested content focus (hadith, ulama/salaf, quran, or auto). */
  contentFocus?: ContentFocus;
  /** Requested slide count. 0 lets the model decide. */
  count: number;
}

export interface JobState {
  id: string;
  chatId: number;
  kind: "topic" | "link";
  text: string;
  style: StyleId | "random";
  /** Resolved style used for the render. */
  resolvedStyle?: StyleId;
  /** Optional saved custom style ID from the bot's database. */
  customStyleId?: string;
  /** Optional Telegram file_id of a user-sent reference image. */
  referenceFileId?: string;
  format: PostFormat | "auto";
  contentFocus?: ContentFocus;
  count: number;
  status: "queued" | "drafting" | "rendering" | "done" | "error";
  draft?: Draft;
  notes?: string[];
  error?: string;
  messageId?: number;
  createdAt: number;
  updatedAt: number;
}
