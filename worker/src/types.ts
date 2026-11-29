export type SlideRole = "cover" | "dalil" | "poin" | "quote" | "cta";
export type CitationType = "quran" | "hadith" | "kitab";
export type StyleId = "editorial" | "bold" | "dark";
export type Ratio = "ig" | "tiktok";

export interface Citation {
  type: CitationType;
  /** Display line, rebuilt from the structured fields during verification. */
  ref: string;
  surah?: string;
  ayah?: number;
  hadith_no?: string;
  perawi?: string;
  kitab?: string;
  jilid?: string;
  halaman?: string;
  /** True only when the text was replaced with a canonical corpus entry. */
  verified?: boolean;
}

export interface Slide {
  role: SlideRole;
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
  slides: Slide[];
  caption_ig: string;
  caption_tiktok: string;
  hashtags: string[];
}

export interface JobInput {
  chatId: number;
  kind: "topic" | "link";
  text: string;
  style: StyleId;
}

export interface JobState {
  id: string;
  chatId: number;
  kind: "topic" | "link";
  text: string;
  style: StyleId;
  status: "queued" | "drafting" | "rendering" | "done" | "error";
  draft?: Draft;
  notes?: string[];
  error?: string;
  messageId?: number;
  createdAt: number;
  updatedAt: number;
}
