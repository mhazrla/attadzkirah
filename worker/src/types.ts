import type { ReferenceComposition } from './vision-ai';
import type { VisualAttempt } from './vision-workflow';

export type SlideRole = "cover" | "dalil" | "poin" | "quote" | "cta";
export type SlidePlacement =
  | "bottom-left"
  | "bottom-center"
  | "bottom-right"
  | "center"
  | "top-center";
export type CitationType = "quran" | "hadith" | "kitab";
export type ClassicStyleId =
  | "scriptmix"
  | "aurora"
  | "glitch"
  | "sliced"
  | "frosted"
  | "mist"
  | "cardstock"
  | "distressed"
  | "spotlight"
  | "silk"
  | "sepia"
  | "rainyglass"
  | "tealleaf"
  | "amberstreet";

export type VisionStyleId =
  | "pine-white"
  | "monstera-mint"
  | "mist-lake"
  | "locker-note"
  | "meadow-card"
  | "green-clipboard"
  | "canyon-orange"
  | "ember-script"
  | "waterfall-gold"
  | "spark-blur"
  | "forest-glow"
  | "vintage-green"
  | "starry-peak"
  | "wood-sign"
  | "crescent-night"
  | "mosque-window"
  | "lantern-gold"
  | "cyan-cliff"
  | "sliced-gold";

export type StyleId = ClassicStyleId | VisionStyleId;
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
  captionOrigin?: 'ai'|'user'|'unavailable';
  webSearchUsed?: boolean;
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

export type KajianStyleId =
  | "mist-serif"
  | "grunge-door"
  | "mushaf-chrome"
  | "desert-glass"
  | "sirah-card"
  | "nabawi-frosted"
  | "studio-teal"
  | "noir-crimson"
  | "chalk-tilted"
  | "meadow-editorial"
  | "clipboard-paper"
  | "golden-script";

export type KajianStyleChoice = KajianStyleId | "random";

export type KajianCategory = "tematik" | "kitab" | "tabligh" | "safari" | "auto";

export interface KajianPoster {
  /** Event category badge, e.g. "KAJIAN RUTIN ILMIAH" or "HADIRILAH KAJIAN TEMATIK". */
  tag: string;
  /** Optional schedule recurrence / audience badge, e.g. "SELASA PEKAN PERTAMA" or "TERBUKA UNTUK UMUM". */
  scheduleTag?: string;
  /** Short kicker above the main title, e.g. "FASAL", "DENGAN TEMA", or "Bab 63". */
  kicker?: string;
  /** Main kajian title / theme. */
  title: string;
  /** Key words from title selected by AI for accent highlighting. */
  highlightWords?: string;
  /** Optional subtitle, e.g. "Bab: Al-Quran & Tafsir". */
  subtitle?: string;
  /** Speaker name without honorific, e.g. "Ustadz Sultan Hasanuddin, Lc.". */
  speaker: string;
  /** Arabic honorific after speaker name, e.g. "حفظه الله تعالى". */
  speakerHonorific?: string;
  /** Optional kitab studied in the session. */
  kitab?: {
    title: string;
    author?: string;
  };
  /** Optional supporting dalil / quote displayed on the poster. */
  dalil?: {
    text?: string;
    ref: string;
  };
  /** Gregorian date, e.g. "Selasa, 1 Desember 2026". */
  date: string;
  /** Optional Hijri date, e.g. "22 Jumadil Akhir 1448 H". */
  hijriDate?: string;
  /** Time of the kajian, e.g. "Ba'da Maghrib - Selesai". */
  time: string;
  /** Mosque or venue name, e.g. "Masjid Jami At-Tadzkirah". */
  venue: string;
  /** Venue address. */
  address?: string;
  /** Contact / WhatsApp number. */
  contact?: string;
  /** Donation / infaq details. */
  infaq?: {
    bank?: string;
    account?: string;
    holder?: string;
    note?: string;
  };
  /** Organizer label or note. */
  organizer?: string;
  /** Social media handle, e.g. "@at-tadzkirahtv". */
  social?: string;
  /** Optional bottom callout line, e.g. "Mari Dapatkan Pahala Jariyah...". */
  footerNote?: string;
  /** Prompt for generating the atmospheric background image (no text). */
  bgPrompt?: string;
  /** Whether to show the optional Kufi Bismillah corner seal (off by default except classic ribbon). */
  showBismillah?: boolean;
  /** Social media caption for IG & TikTok. */
  caption: string;
  hashtags: string[];
}

export interface KajianPreset {
  id: string;
  name: string;
  category: KajianCategory;
  style: KajianStyleChoice;
  templateText: string;
  createdAt: number;
}

export interface AutopostConfig {
  enabled: boolean;
  chatId: number;
  /** Scheduled WIB time in 24-hour "HH:MM" format (default "05:30"). */
  timeWib?: string;
  /** Optional WIB weekday filter (0=Sun .. 6=Sat). Empty/undefined = every day. */
  days?: number[];
  /** Post format preference for auto-drafted posts (default "auto"). */
  format?: PostFormat | "auto";
  /** Last WIB date ("YYYY-MM-DD") that triggered autopost, preventing duplicate runs. */
  lastRunDate?: string;
}

export interface JobInput {
  chatId: number;
  kind: "topic" | "link" | "kajian";
  text: string;
  /** Pinned style, or "random" to pick one at render time. */
  style: StyleId | "random";
  /** Optional pinned kajian style, or "random" to pick one at render time. */
  kajianStyle?: KajianStyleChoice;
  /** Optional kajian event type (tematik, kitab, tabligh, safari, or auto). */
  kajianCategory?: KajianCategory;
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
  /** Target aspect ratio for rendering (defaults to "ig"). */
  targetRatio?: Ratio;
  /** When true, reuse the already-drafted content instead of calling Gemini again. */
  reuseDraft?: boolean;
}

export interface JobState {
  referenceComposition?: ReferenceComposition;
  visionReview?: VisualAttempt[];
  renderTemplate?: string;
  id: string;
  chatId: number;
  kind: "topic" | "link" | "kajian";
  text: string;
  style: StyleId | "random";
  /** Resolved style used for the render. */
  resolvedStyle?: StyleId;
  kajianStyle?: KajianStyleChoice;
  resolvedKajianStyle?: KajianStyleId;
  kajianCategory?: KajianCategory;
  /** Optional saved custom style ID from the bot's database. */
  customStyleId?: string;
  /** Optional Telegram file_id of a user-sent reference image. */
  referenceFileId?: string;
  format: PostFormat | "auto";
  contentFocus?: ContentFocus;
  count: number;
  targetRatio?: Ratio;
  reuseDraft?: boolean;
  status: "queued" | "drafting" | "rendering" | "done" | "error";
  draft?: Draft;
  kajian?: KajianPoster;
  notes?: string[];
  error?: string;
  messageId?: number;
  createdAt: number;
  updatedAt: number;
}
