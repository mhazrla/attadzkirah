import type { KajianPoster, KajianStyleId, Ratio } from "./types";

export const KAJIAN_STYLE_IDS = [
  "mist-serif",
  "grunge-door",
  "mushaf-chrome",
  "desert-glass",
  "sirah-card",
  "nabawi-frosted",
  "studio-teal",
  "noir-crimson",
  "chalk-tilted",
  "meadow-editorial",
  "clipboard-paper",
  "golden-script",
] as const satisfies readonly KajianStyleId[];

export const KAJIAN_STYLE_LABELS: Record<KajianStyleId, string> = {
  "mist-serif": "Mist Serif (Langit Kabut & Serif Teal)",
  "grunge-door": "Grunge Door (Gelap Pintu & Brush Emas)",
  "mushaf-chrome": "Mushaf Chrome (Mushaf & Judul Metalik)",
  "desert-glass": "Desert Glass (Senja Gurun & Kaca)",
  "sirah-card": "Sirah Card (Langit Biru & Kartu Putih)",
  "nabawi-frosted": "Nabawi Frosted (Toska Cerah & Kartu Kaca)",
  "studio-teal": "Studio Teal (Teal Miring & Objek Kiri)",
  "noir-crimson": "Noir Crimson (Noir Malam & Tag Merah)",
  "chalk-tilted": "Chalk Tilted (Charcoal Miring & 3 Kolom)",
  "meadow-editorial": "Meadow Editorial (Langit Terang & Serif Merah)",
  "clipboard-paper": "Clipboard Paper (Kertas Klip & Langit Cerah)",
  "golden-script": "Golden Script (Bokeh Senja & Skrip Putih)",
};

export const KAJIAN_STYLE_DESCRIPTIONS: Record<KajianStyleId, string> = {
  "mist-serif": "Kabut pucat atas padang rumput gelap, serif teal tegas, nuansa tenang modern",
  "grunge-door": "Tekstur pintu kayu gelap rustic, kaligrafi kuas putih-emas & aksen kuning hangat",
  "mushaf-chrome": "Nuansa mushaf terbuka gelap & daun hijau, judul 3D metalik perak & pil marun",
  "desert-glass": "Senja gurun hangat, kapsul kaca bening, judul sans tegas & bar gelap membulat",
  "sirah-card": "Langit biru cerah + arsitektur klasik, kartu pemateri putih & pil merah mencolok",
  "nabawi-frosted": "Langit toska cerah pelataran masjid, kartu kaca buram & blok info merah tegas",
  "studio-teal": "Latar studio toska gelap dramatis, tipografi miring & fokus objek sisi kiri",
  "noir-crimson": "Cakrawala malam biru tua bermatahari merah, label tag merah tegas dua kolom",
  "chalk-tilted": "Kanvas charcoal bertekstur dengan fokus objek kanan & judul miring rata kiri",
  "meadow-editorial": "Langit terang atas padang bunga hijau, skrip merah & judul serif marun megah",
  "clipboard-paper": "Kertas catatan krem miring dengan klip besi di langit cerah & catatan tempel",
  "golden-script": "Bokeh senja keemasan hangat, pita Bismillah atas & skrip kuas putih melengkung",
};

export const KAJIAN_LOGOS_STRIP_PATH = "/a/brand/kajian-logos-strip.png";

export function kajianReferenceAssetPath(style: KajianStyleId): string {
  return `/a/kajian-styles/${style}.jpg`;
}

export function kajianCompactRefAssetPath(style: KajianStyleId): string {
  return `/a/kajian-styles/ref-${style}.jpg`;
}

export function isKajianStyleId(value: string): value is KajianStyleId {
  return (KAJIAN_STYLE_IDS as readonly string[]).includes(value);
}

export function pickKajianStyle(choice?: string): KajianStyleId {
  if (choice && choice !== "random" && isKajianStyleId(choice)) return choice;
  return KAJIAN_STYLE_IDS[Math.floor(Math.random() * KAJIAN_STYLE_IDS.length)] ?? "mist-serif";
}

const DEFAULT_INFAQ = {
  bank: "BSI",
  account: "721-936-8687",
  holder: "a.n. Masjid Jami At-Tadzkirah",
} as const;

/**
 * Build a reference-faithful AI image generation prompt for a Kajian poster.
 * Image 0 = chosen visual design reference image.
 * Image 1 = crisp 4-logo branding strip (`kajian-logos-strip.png`).
 * Image 2 (optional) = user's uploaded custom backdrop photo.
 */
export function buildKajianPosterPrompt(
  poster: KajianPoster,
  ratio: Ratio,
  options?: { hasUserPhoto?: boolean },
): string {
  const bank = poster.infaq?.bank?.trim() || DEFAULT_INFAQ.bank;
  const account = poster.infaq?.account?.trim() || DEFAULT_INFAQ.account;
  const isDefaultVenue =
    !poster.venue ||
    poster.venue.toLowerCase().includes("at-tadzkirah") ||
    poster.venue.toLowerCase().includes("tadzkirah");
  const holder =
    poster.infaq?.holder?.trim() ||
    (account === DEFAULT_INFAQ.account || isDefaultVenue ? DEFAULT_INFAQ.holder : "");
  const contact = poster.contact?.trim() || "0812-1010-0616";
  const social = poster.social?.trim() || "@at-tadzkirahtv";

  const frameDesc =
    ratio === "tiktok"
      ? "9:16 tall vertical TikTok / Reels / Story poster (1080x1920 proportions)"
      : "4:5 vertical Instagram feed poster (1080x1350 proportions)";

  const optionalLines: string[] = [];
  if (poster.scheduleTag) optionalLines.push(`- Audience / Schedule Tag: "${poster.scheduleTag}"`);
  if (poster.kicker) optionalLines.push(`- Short Kicker: "${poster.kicker}"`);
  if (poster.subtitle) optionalLines.push(`- Subtitle / Bab: "${poster.subtitle}"`);
  if (poster.kitab) {
    optionalLines.push(
      `- Kitab: "${poster.kitab.title}"${poster.kitab.author ? ` (${poster.kitab.author})` : ""}`,
    );
  }
  if (poster.dalil) {
    optionalLines.push(
      `- Dalil Note: ${poster.dalil.text ? `"${poster.dalil.text}" ` : ""}(${poster.dalil.ref})`,
    );
  }

  const backdropRule = options?.hasUserPhoto
    ? "Integrate Image 2 cleanly as the main background photography while adapting its lighting, scrims, and color grading to harmonize with Image 0's typography and palette."
    : `Compose a fresh, photorealistic editorial scene tailored to the kajian theme ("${poster.title}") matching Image 0's lighting direction, palette, focal placement, and clean negative space (${poster.bgPrompt || "atmospheric Islamic study/mosque mood"}). Do NOT depict human faces or animals.`;

  return [
    `Create a complete, print-ready Indonesian Islamic Kajian event poster in ${frameDesc}.`,
    "",
    "VISUAL DESIGN REFERENCE RULES (CRITICAL):",
    "1. Use Image 0 strictly as the art-direction & style reference: mirror its typography pairing (serif/sans/script mix), headline scale, badge/ribbon accents, grid structure, color palette, lighting mood, and composition.",
    "2. NEVER copy or keep ANY old text, title, speaker name, date, mosque name, address, phone number, social handle, QR code, or old organizer logos from Image 0. Replace 100% of old content cleanly.",
    `3. ${backdropRule}`,
    "4. BRANDING LOGOS (MANDATORY): Place ALL 4 branding logos shown in Image 1 (At-Tadzkirah TV, Masjid Jami At-Tadzkirah, Yayasan Mutiara Sunnah Bekasi, Pondok Pesantren Tahfidz At-Tadzkirah) together as one crisp, legible full-color group exactly once where organizer logos belong in the layout (do NOT duplicate them twice, and keep every emblem undistorted).",
    "5. Render ALL text below accurately in crisp, clean, spell-checked typography (no garbled letters, no extra random words):",
    "",
    "EXACT EVENT INFORMATION TO RENDER ON POSTER:",
    `- Category Header: "${poster.tag}"`,
    `- Main Hero Title: "${poster.title}"`,
    ...optionalLines,
    `- Speaker (Ustadz): "Bersama ${poster.speaker}" with Arabic honorific "${poster.speakerHonorific || "حفظه الله تعالى"}"`,
    `- Date: "${poster.date}"${poster.hijriDate ? ` / "${poster.hijriDate}"` : ""}`,
    `- Time: "${poster.time}"`,
    `- Mosque & Location: "${poster.venue}"${poster.address ? `, ${poster.address}` : ""}`,
    `- Info Donasi / Infaq: "Infaq Dakwah: ${bank} ${account}${holder ? ` (${holder})` : ""}"`,
    `- Call Center / Informasi: "Call Center / WA: ${contact}"`,
    `- Social Media: small clean circular TikTok, Instagram, Facebook, and YouTube icons with handle "${social}"`,
  ].join("\n");
}
