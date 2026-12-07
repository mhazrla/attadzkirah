import type { BuildInput } from "./slides";
import { esc } from "./text";
import type { KajianPoster, KajianStyleId } from "./types";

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
  "mist-serif": "Kabut pucat di atas padang rumput gelap, serif teal besar Fraunces, pil gradasi biru",
  "grunge-door": "Tekstur pintu kayu gelap berkarat, Bismillah atas, judul kuas Kaushan putih-emas & ikon emas",
  "mushaf-chrome": "Mushaf terbuka gelap bernuansa daun hijau, judul Anton metalik perak & pil miring marun",
  "desert-glass": "Senja gurun hangat keemasan, kapsul kaca bening, judul Jakarta tebal & bar gelap membulat",
  "sirah-card": "Langit biru cerah berpadu siluet bangunan klasik, kartu pemateri putih & pil merah mencolok",
  "nabawi-frosted": "Langit toska cerah dengan pelataran masjid kanan, kartu info kaca buram & blok merah",
  "studio-teal": "Latar studio toska gelap dramatis, judul Anton miring di kanan & dok 4 logo pojok kanan atas",
  "noir-crimson": "Cakrawala malam biru tua bermatahari merah, label tag merah tegas & tata letak dua kolom",
  "chalk-tilted": "Kanvas charcoal bertekstur dengan fokus objek di kanan, judul Anton miring kiri & grid 3 kolom",
  "meadow-editorial": "Langit lembut di atas padang bunga hijau, skrip merah & judul Fraunces merah marun megah",
  "clipboard-paper": "Kertas catatan krem miring dengan klip besi di atas langit cerah & catatan tempel kuning",
  "golden-script": "Bokeh senja keemasan hangat, pita Bismillah emas, kuas putih Kaushan melengkung & dok putih",
};

export const KAJIAN_STYLE_BG_DIRECTION: Record<KajianStyleId, string> = {
  "mist-serif":
    "Minimalist pale misty overcast sky fading into a silhouette dry autumn grass field along the bottom edge, subtle glowing lanterns in a quiet center horizon, vast clean pale cyan-grey upper sky, editorial photography",
  "grunge-door":
    "Moody weathered antique dark wood mosque doorway in dramatic low-key lighting, subtle warm golden light peeking from deep archway shadows, rich charcoal-brown rustic texture, clean atmospheric negative space",
  "mushaf-chrome":
    "Moody top-down close-up of an open Arabic mushaf Qur'an resting on deep slate dark navy fabric with soft green leaf bokeh highlights in foreground, rich dark shadows, upper-left uncluttered negative space",
  "desert-glass":
    "Warm atmospheric desert sunset sky at golden hour over distant misty sand dunes and quiet horizon road, soft amber and taupe daylight haze, generous clean calm negative space across upper center",
  "sirah-card":
    "Bright vivid clear blue morning sky above sunlit traditional cream mud-brick mosque architecture and tall green date palm trees along the midground horizon, warm desert sand foreground, open bright sky on upper half",
  "nabawi-frosted":
    "Bright serene cyan-teal daytime sky featuring a majestic white mosque minaret and courtyard shading umbrellas positioned neatly on the right third, vast clean bright teal sky negative space on left two-thirds",
  "studio-teal":
    "Deep studio teal monochrome backdrop with soft dramatic overhead spotlight illuminating an antique brass floor lamp or carved wooden lectern on the lower-left third, clean uncluttered deep teal space on upper-right",
  "noir-crimson":
    "Deep midnight navy ocean horizon with a glowing crimson red setting sun on the lower-left horizon reflecting subtly on dark calm water, tall dark lighthouse silhouette on right third, moody dark blue sky",
  "chalk-tilted":
    "Dark textured matte charcoal stone studio backdrop with a warm spotlight highlighting a classic emerald wooden lectern and stacked leather-bound books on the right half, generous dark negative space on left",
  "meadow-editorial":
    "Bright airy overcast cream-white sky filling the upper 70 percent above a lush soft-focus green wildflower meadow along the lower horizon, peaceful tranquil sunlit atmosphere, clean uncluttered pale sky",
  "clipboard-paper":
    "Cheerful bright pastel blue daytime sky with soft white cumulus clouds and fresh green treetop foliage along left and right lower corners, soft sunlit airy nature bokeh",
  "golden-script":
    "Dreamy warm golden-hour sunset sunlight filtering through garden trees, creamy amber lens flare and soft-focus sunlit foliage bokeh on right edge, warm hazy atmosphere",
};

export const KAJIAN_FALLBACK_BG = KAJIAN_STYLE_BG_DIRECTION;

export const KAJIAN_COMPOSITION_CUE: Record<KajianStyleId, string> = {
  "mist-serif": "calm pale mist across upper two-thirds, dark grass along bottom third",
  "grunge-door": "rustic dark doorway texture evenly balanced for centered and two-column white/gold typography",
  "mushaf-chrome": "open mushaf slightly upper-right, calm dark moody space behind large upper-left typography",
  "desert-glass": "soft desert horizon in lower middle, generous calm dusk sky above",
  "sirah-card": "adobe mosque and palm trees across mid-horizon, clean blue sky on upper left",
  "nabawi-frosted": "minaret and umbrellas strictly on right third, clean bright teal sky on left two-thirds",
  "studio-teal": "symbolic antique studio lamp on lower left, spacious clean teal backdrop on upper-right",
  "noir-crimson": "red sunset orb on far left horizon, beacon tower on far right edge, calm dark sky center-left",
  "chalk-tilted": "symbolic lectern and books on right side, clean dark charcoal negative space on left half",
  "meadow-editorial": "wildflower meadow along bottom third, bright clean off-white overcast sky across upper two-thirds",
  "clipboard-paper": "fluffy clouds and green leafy trees framing left and right edges",
  "golden-script": "warm golden bokeh haze across frame, sunlit foliage subtly along right edge",
};

const DEFAULT_INFAQ = {
  bank: "BSI",
  account: "721-936-8687",
  holder: "a.n. Masjid Jami At-Tadzkirah",
} as const;

const DEFAULT_CONTACT = "0812-1010-0616";
const DEFAULT_SOCIAL = "@at-tadzkirahtv";

export function isKajianStyleId(value: string): value is KajianStyleId {
  return (KAJIAN_STYLE_IDS as readonly string[]).includes(value);
}

export function pickKajianStyle(choice?: string): KajianStyleId {
  if (choice && choice !== "random" && isKajianStyleId(choice)) return choice;
  return KAJIAN_STYLE_IDS[Math.floor(Math.random() * KAJIAN_STYLE_IDS.length)] ?? "mist-serif";
}

const SVG_USER = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
const SVG_MIC = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="17" x2="12" y2="22"/><line x1="8" y1="22" x2="16" y2="22"/></svg>`;
const SVG_CLOCK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
const SVG_WA = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.12c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.14-.2-1.18-1.57-1.18-2.99 0-1.42.74-2.12 1-2.41.26-.29.57-.36.76-.36h.55c.18 0 .42-.07.65.5.24.58.82 2 .89 2.15.07.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.02 1.12 1 2.07 1.31 2.37 1.46.3.15.47.12.65-.07.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.72.81 2.01.96.3.15.49.22.56.34.07.12.07.7-.17 1.38z"/></svg>`;
const SVG_CAL = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`;
const SVG_PIN = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>`;
const SVG_HEART = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7-4.53-9.33-9.07C1.03 8.7 3.04 5 6.8 5c2.04 0 3.74 1.07 4.7 2.52C12.46 6.07 14.16 5 16.2 5c3.76 0 5.77 3.7 4.13 6.93C19 16.47 12 21 12 21z"/></svg>`;
const SVG_IG = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 2A3.75 3.75 0 0 0 4 7.75v8.5A3.75 3.75 0 0 0 7.75 20h8.5A3.75 3.75 0 0 0 20 16.25v-8.5A3.75 3.75 0 0 0 16.25 4h-8.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.25-2.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z"/></svg>`;
const SVG_FB = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg>`;
const SVG_YT = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42A2.5 2.5 0 0 0 2.42 7.19 26 26 0 0 0 2 12a26 26 0 0 0 .42 4.81 2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.42-4.81zM10 15V9l5.2 3-5.2 3z"/></svg>`;
const SVG_TT = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.81a8.26 8.26 0 0 0 4.76 1.5V6.86a4.82 4.82 0 0 1-1-.17z"/></svg>`;

function stripUstadz(name: string): string {
  return name.trim().replace(/^(?:al-)?ustadz\s+/i, "");
}

function splitTitlePair(title: string): [string, string] {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return [title.trim(), ""];
  if (words.length === 2) return [words[0]!, words[1]!];
  const cut = Math.ceil(words.length / 2);
  return [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
}

function splitHeadlineTail(title: string): [string, string] {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return ["", title.trim()];
  if (words.length === 2) return [words[0]!, words[1]!];
  return [words.slice(0, words.length - 1).join(" "), words[words.length - 1]!];
}

function titleScale(title: string): number {
  const len = title.trim().length;
  if (len <= 18) return 1.12;
  if (len <= 32) return 1.0;
  if (len <= 46) return 0.86;
  return 0.74;
}

function accentTitleHtml(title: string, highlightWords?: string): string {
  const hw = highlightWords?.trim();
  if (hw) {
    const idx = title.toLowerCase().indexOf(hw.toLowerCase());
    if (idx !== -1) {
      const before = title.slice(0, idx);
      const match = title.slice(idx, idx + hw.length);
      const after = title.slice(idx + hw.length);
      return `${esc(before)}<span class="kj-hl">${esc(match)}</span>${esc(after)}`;
    }
  }
  const words = title.trim().split(/\s+/);
  if (words.length <= 2) return esc(title);
  const splitAt = words.length >= 5 ? words.length - 2 : words.length - 1;
  const lead = words.slice(0, splitAt).map(esc).join(" ");
  const tail = words.slice(splitAt).map(esc).join(" ");
  return `${lead} <span class="kj-hl">${tail}</span>`;
}

function splitDateParts(dateStr: string): { day: string; rest: string } {
  const idx = dateStr.indexOf(",");
  if (idx !== -1) {
    return { day: dateStr.slice(0, idx).trim(), rest: dateStr.slice(idx + 1).trim() };
  }
  const parts = dateStr.trim().split(/\s+/);
  if (parts.length > 1 && /^(senin|selasa|rabu|kamis|jumat|jum'at|sabtu|ahad|minggu)/i.test(parts[0]!)) {
    return { day: parts[0]!, rest: parts.slice(1).join(" ") };
  }
  return { day: "", rest: dateStr.trim() };
}

function resolvedInfaq(poster: KajianPoster) {
  const bank = poster.infaq?.bank?.trim() || DEFAULT_INFAQ.bank;
  const account = poster.infaq?.account?.trim() || DEFAULT_INFAQ.account;
  const isDefaultVenue =
    !poster.venue ||
    poster.venue.toLowerCase().includes("at-tadzkirah") ||
    poster.venue.toLowerCase().includes("tadzkirah");
  const holder =
    poster.infaq?.holder?.trim() ||
    (account === DEFAULT_INFAQ.account || isDefaultVenue ? DEFAULT_INFAQ.holder : "");
  return { bank, account, holder };
}

function resolvedContact(poster: KajianPoster): string {
  return poster.contact?.trim() || DEFAULT_CONTACT;
}

function partnerLogosHtml(partnerLogos: string[], boxed = false): string {
  return `
    <div class="partner-logos${boxed ? " logos-pill" : ""}">
      ${partnerLogos.map((src, idx) => `<img src="${src}" alt="Logo ${idx + 1}" class="p-logo" />`).join("")}
    </div>`;
}

function socialRowHtml(social?: string): string {
  const handle = esc(social?.trim() || DEFAULT_SOCIAL);
  return `
      <div class="kj-soc">
        <span class="soc-ic soc-tt">${SVG_TT}</span>
        <span class="soc-ic soc-ig">${SVG_IG}</span>
        <span class="soc-ic soc-fb">${SVG_FB}</span>
        <span class="soc-ic soc-yt">${SVG_YT}</span>
        <span class="kj-handle">${handle}</span>
      </div>`;
}

function renderMistSerif(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const infaq = resolvedInfaq(poster);
  const contact = resolvedContact(poster);
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  const pill = poster.scheduleTag || poster.kicker || poster.subtitle || "Untuk Umum";
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-mist"></div>
  <div class="kj-body ms-body">
    <header class="ms-top">
      <div class="ms-open">Terbuka<br/>Untuk Umum</div>
      <div class="ms-top-mid">
        <div class="ms-tag">${esc(poster.tag)}</div>
        <div class="ms-pill">${esc(pill)}</div>
      </div>
      <div class="ms-top-logos">${partnerLogosHtml(partnerLogos, true)}</div>
    </header>
    <div class="ms-hero">
      <h1 class="ms-title">${esc(poster.title)}</h1>
      ${poster.kitab ? `<div class="ms-kitab">Kitab: ${esc(poster.kitab.title)}</div>` : ""}
      <div class="ms-speaker-wrap">
        <div class="ms-bersama">Bersama Ustadz</div>
        <div class="ms-speaker-line">
          <span>${esc(stripUstadz(poster.speaker))}</span>
          ${poster.speakerHonorific ? `<span class="ms-honor" dir="rtl">${esc(poster.speakerHonorific)}</span>` : ""}
        </div>
      </div>
    </div>
    <div class="ms-spacer"></div>
    <div class="ms-lower">
      <div class="ms-info-split">
        <div class="ms-info-left">
          <div class="ms-big">${esc(poster.date)}</div>
          ${poster.hijriDate ? `<div class="ms-hijri">${esc(poster.hijriDate)}</div>` : ""}
          <div class="ms-time">${esc(poster.time)}</div>
        </div>
        <div class="ms-info-right">
          <div class="ms-big">${esc(poster.venue)}</div>
          ${poster.address ? `<div class="ms-addr">${esc(poster.address)}</div>` : ""}
        </div>
      </div>
      <footer class="ms-foot">
        <div class="ms-foot-col">${socialRowHtml(poster.social)}</div>
        <div class="ms-foot-mid">
          <div class="ms-foot-lbl">${SVG_WA} Call Center</div>
          <div class="ms-foot-val">${esc(contact)}</div>
        </div>
        <div class="ms-foot-don">
          <div class="ms-infaq-pill">Infaq: ${esc(infaq.bank)} ${esc(infaq.account)}</div>
          ${infaq.holder ? `<div class="ms-infaq-hold">${esc(infaq.holder)}</div>` : ""}
        </div>
      </footer>
    </div>
  </div>`;
}

function renderGrungeDoor(
  poster: KajianPoster,
  bgUrl: string | null,
  partnerLogos: string[],
  bismillahIcon: string,
): string {
  const [first, rest] = splitTitlePair(poster.title);
  const { day, rest: dateRest } = splitDateParts(poster.date);
  const infaq = resolvedInfaq(poster);
  const contact = resolvedContact(poster);
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-gdoor"></div>
  <div class="kj-body gd-body">
    <header class="gd-top">
      <div class="gd-bismillah"><img src="${bismillahIcon}" alt="Bismillah" /></div>
      <div class="gd-ribbon">
        <span class="gd-rib-gold">HADIRILAH!</span>
        <span class="gd-rib-white">DENGAN MENGHARAP RIDHA ALLAH</span>
      </div>
      <div class="gd-tag">${esc(poster.tag)}</div>
    </header>
    <div class="gd-hero">
      <h1 class="gd-title">
        <span class="gd-w">${esc(first)}</span>
        ${rest ? `<span class="gd-y">${esc(rest)}</span>` : ""}
      </h1>
      ${poster.kitab ? `<div class="gd-kitab">Kitab: ${esc(poster.kitab.title)}</div>` : ""}
    </div>
    <div class="gd-grid">
      <div class="gd-cell">
        <span class="gd-ic">${SVG_MIC}</span>
        <div>
          <div class="gd-val">${esc(poster.speaker)}</div>
          ${poster.speakerHonorific ? `<div class="gd-honor"><span dir="rtl">${esc(poster.speakerHonorific)}</span></div>` : ""}
          ${poster.subtitle ? `<div class="gd-sub">${esc(poster.subtitle)}</div>` : ""}
        </div>
      </div>
      <div class="gd-cell">
        <span class="gd-ic">${SVG_CAL}</span>
        <div>
          <div class="gd-val">${esc(day || poster.date)}</div>
          <div class="gd-sub">${poster.hijriDate ? `${esc(poster.hijriDate)}<br/>` : ""}${day ? esc(dateRest) : ""}</div>
        </div>
      </div>
      <div class="gd-cell">
        <span class="gd-ic">${SVG_PIN}</span>
        <div>
          <div class="gd-val">${esc(poster.venue)}</div>
          ${poster.address ? `<div class="gd-sub">${esc(poster.address)}</div>` : ""}
        </div>
      </div>
      <div class="gd-cell">
        <span class="gd-ic">${SVG_CLOCK}</span>
        <div>
          <div class="gd-val">Waktu Kajian</div>
          <div class="gd-sub gd-time-hl">${esc(poster.time)}</div>
        </div>
      </div>
    </div>
    ${
      poster.dalil?.text
        ? `<div class="gd-quote">"${esc(poster.dalil.text)}" ${poster.dalil.ref ? `(${esc(poster.dalil.ref)})` : ""}</div>`
        : ""
    }
    <footer class="gd-foot">
      <div class="gd-foot-row1">
        <div class="gd-wa-box">${SVG_WA} <span>Call Center: ${esc(contact)}</span></div>
        <div class="gd-badge-pair">
          <span class="gd-b1">TERBUKA UNTUK UMUM</span>
          <span class="gd-b2">MUSLIM &amp; MUSLIMAH</span>
        </div>
      </div>
      <div class="gd-foot-row2">
        <div class="gd-infaq">
          <strong>Infaq ${esc(infaq.bank)} ${esc(infaq.account)}</strong>
          ${infaq.holder ? `<span>${esc(infaq.holder)}</span>` : ""}
        </div>
        ${socialRowHtml(poster.social)}
        <div class="gd-logos">${partnerLogosHtml(partnerLogos, true)}</div>
      </div>
    </footer>
  </div>`;
}

function renderMushafChrome(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const infaq = resolvedInfaq(poster);
  const contact = resolvedContact(poster);
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  const pill = poster.kicker || poster.kitab?.title || poster.subtitle || poster.scheduleTag;
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-mushaf"></div>
  <div class="kj-body mc-body">
    <div class="mc-hero">
      <div class="mc-tag">${esc(poster.tag)}</div>
      <div class="mc-title-wrap">
        <h1 class="mc-title">${esc(poster.title)}</h1>
        ${pill ? `<div class="mc-maroon-pill">${esc(pill)}</div>` : ""}
      </div>
    </div>
    <div class="mc-panel">
      <div class="mc-grid">
        <div class="mc-left">
          <div class="mc-lbl">Insyaallah Bersama:</div>
          <div class="mc-speaker">${esc(poster.speaker)}</div>
          ${poster.speakerHonorific ? `<div class="mc-honor"><span dir="rtl">${esc(poster.speakerHonorific)}</span></div>` : ""}
          <div class="mc-date-row">
            <span class="mc-ic">${SVG_CAL}</span>
            <div>
              <div class="mc-meta-strong">${esc(poster.date)}${poster.hijriDate ? ` · ${esc(poster.hijriDate)}` : ""}</div>
              <div class="mc-meta-sub">${esc(poster.time)}</div>
            </div>
          </div>
        </div>
        <div class="mc-right">
          <div class="mc-lbl">Tempat:</div>
          <div class="mc-place-row">
            <span class="mc-ic">${SVG_PIN}</span>
            <div>
              <div class="mc-meta-strong">${esc(poster.venue)}</div>
              ${poster.address ? `<div class="mc-meta-sub">${esc(poster.address)}</div>` : ""}
            </div>
          </div>
          <div class="mc-don-wa">
            <div class="mc-don">Infaq Dakwah: <strong>${esc(infaq.bank)} ${esc(infaq.account)}</strong>${infaq.holder ? ` (${esc(infaq.holder)})` : ""}</div>
            <div class="mc-wa">${SVG_WA} Call Center: <strong>${esc(contact)}</strong></div>
          </div>
        </div>
      </div>
      <footer class="mc-foot">
        <div class="mc-logos">${partnerLogosHtml(partnerLogos, true)}</div>
        ${socialRowHtml(poster.social)}
      </footer>
    </div>
  </div>`;
}

function renderDesertGlass(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const infaq = resolvedInfaq(poster);
  const contact = resolvedContact(poster);
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-desert"></div>
  <div class="kj-body dg-body">
    <header class="dg-top">
      ${partnerLogosHtml(partnerLogos, true)}
      <div class="dg-capsule">${esc(poster.tag)}</div>
    </header>
    <div class="dg-hero">
      <h1 class="dg-title">${esc(poster.title)}</h1>
      <div class="dg-speaker">Bersama: ${esc(poster.speaker)}</div>
      ${poster.speakerHonorific ? `<div class="dg-honor" dir="rtl">${esc(poster.speakerHonorific)}</div>` : ""}
      ${poster.kitab || poster.subtitle ? `<div class="dg-sub">${esc(poster.kitab?.title || poster.subtitle || "")}</div>` : ""}
    </div>
    <div class="dg-meta-2col">
      <div class="dg-meta-item">
        <span class="dg-ic">${SVG_CAL}</span>
        <div>
          <div class="dg-mval">${esc(poster.date)}</div>
          ${poster.hijriDate ? `<div class="dg-msub">${esc(poster.hijriDate)}</div>` : ""}
          <div class="dg-mval">${esc(poster.time)}</div>
        </div>
      </div>
      <div class="dg-meta-item">
        <span class="dg-ic">${SVG_PIN}</span>
        <div>
          <div class="dg-mval">${esc(poster.venue)}</div>
          ${poster.address ? `<div class="dg-msub">${esc(poster.address)}</div>` : ""}
        </div>
      </div>
    </div>
    <div class="dg-lower">
      <div class="dg-infaq-bar">
        <span>Infaq Dakwah: <strong>${esc(infaq.bank)} ${esc(infaq.account)}</strong>${infaq.holder ? ` · ${esc(infaq.holder)}` : ""}</span>
      </div>
      <footer class="dg-foot-dock">
        ${socialRowHtml(poster.social)}
        <div class="dg-wa">${SVG_WA} <span>${esc(contact)}</span></div>
      </footer>
    </div>
  </div>`;
}

function renderSirahCard(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const [lead, focus] = splitTitlePair(poster.title);
  const infaq = resolvedInfaq(poster);
  const contact = resolvedContact(poster);
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-sirah"></div>
  <div class="kj-body sr-body">
    <header class="sr-top">
      <div>${esc(poster.tag)}</div>
      <div>${esc(poster.scheduleTag || "Hadirlah dengan Mengharap Ridha Allah")}</div>
    </header>
    <div class="sr-hero">
      ${focus ? `<div class="sr-lead">${esc(lead)}</div>` : ""}
      <h1 class="sr-title">${esc(focus || lead)}</h1>
      ${poster.kitab ? `<div class="sr-kitab">Kitab: ${esc(poster.kitab.title)}</div>` : ""}
    </div>
    <div class="sr-bottom-grid">
      <div class="sr-speaker-card">
        <div class="sr-ust-lbl">Ustadz</div>
        <div class="sr-ust-name">${esc(stripUstadz(poster.speaker))}</div>
        ${poster.speakerHonorific ? `<div class="sr-honor" dir="rtl">${esc(poster.speakerHonorific)}</div>` : ""}
        ${poster.subtitle ? `<div class="sr-ust-sub">${esc(poster.subtitle)}</div>` : ""}
      </div>
      <div class="sr-details-col">
        <div class="sr-red-pill">${esc(poster.scheduleTag || "Terbuka untuk UMUM, Muslim & Muslimah")}</div>
        <div class="sr-time-grid">
          <div>
            <div class="sr-d-big">${esc(poster.date)}</div>
            ${poster.hijriDate ? `<div class="sr-d-sub">${esc(poster.hijriDate)}</div>` : ""}
          </div>
          <div class="sr-t-box">
            <div class="sr-d-big">${esc(poster.time)}</div>
          </div>
        </div>
        <div class="sr-venue">${esc(poster.venue)}</div>
        ${poster.address ? `<div class="sr-addr">${esc(poster.address)}</div>` : ""}
        <div class="sr-don">Infaq ${esc(infaq.bank)} ${esc(infaq.account)}${infaq.holder ? ` · ${esc(infaq.holder)}` : ""}</div>
      </div>
    </div>
    <footer class="sr-dock">
      <div class="sr-logos">${partnerLogosHtml(partnerLogos)}</div>
      <div class="sr-dock-right">
        ${socialRowHtml(poster.social)}
        <div class="sr-wa">${SVG_WA} <span>${esc(contact)}</span></div>
      </div>
    </footer>
  </div>`;
}

function renderNabawiFrosted(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const infaq = resolvedInfaq(poster);
  const contact = resolvedContact(poster);
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-nabawi"></div>
  <div class="kj-body nb-body">
    <header class="nb-top">
      <div class="nb-top-left">
        <div>${esc(poster.tag)}</div>
        ${poster.kitab ? `<div>Kajian Kitab ${esc(poster.kitab.title)}</div>` : ""}
      </div>
      <div class="nb-top-right">Ikatlah Ilmu<br/>dengan mencatat</div>
    </header>
    <div class="nb-hero">
      <h1 class="nb-title">${esc(poster.title)}</h1>
      <div class="nb-by-pill">Disampaikan oleh:</div>
      <div class="nb-speaker">
        <span>${esc(poster.speaker)}</span>
        ${poster.speakerHonorific ? `<span class="nb-honor" dir="rtl">${esc(poster.speakerHonorific)}</span>` : ""}
      </div>
      ${poster.subtitle ? `<div class="nb-sub">(${esc(poster.subtitle)})</div>` : ""}
    </div>
    <div class="nb-glass-card">
      <div class="nb-glass-info">
        <div class="nb-row">
          <span class="nb-ic">${SVG_CAL}</span>
          <div>
            <div class="nb-big">${esc(poster.date)}</div>
            ${poster.hijriDate ? `<div class="nb-addr">${esc(poster.hijriDate)}</div>` : ""}
            <div class="nb-time">${esc(poster.time)}</div>
          </div>
        </div>
        <div class="nb-row">
          <span class="nb-ic">${SVG_PIN}</span>
          <div>
            <div class="nb-big">${esc(poster.venue)}</div>
            ${poster.address ? `<div class="nb-addr">${esc(poster.address)}</div>` : ""}
          </div>
        </div>
        <div class="nb-infaq-line">
          <span>${SVG_HEART} Infaq: <strong>${esc(infaq.bank)} ${esc(infaq.account)}</strong>${infaq.holder ? ` · ${esc(infaq.holder)}` : ""}</span>
        </div>
      </div>
      <div class="nb-red-box">
        <div class="nb-red-ic">${SVG_USER}</div>
        <div class="nb-red-title">Terbuka Untuk Umum</div>
        <div class="nb-red-sub">Muslim dan Muslimah</div>
      </div>
    </div>
    <footer class="nb-dock">
      <div class="nb-logos">${partnerLogosHtml(partnerLogos)}</div>
      <div class="nb-wa">${SVG_WA} <span>Call Center ${esc(contact)}</span></div>
      ${socialRowHtml(poster.social)}
    </footer>
  </div>`;
}

function renderStudioTeal(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const infaq = resolvedInfaq(poster);
  const contact = resolvedContact(poster);
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-steal"></div>
  <div class="st-top-dock">${partnerLogosHtml(partnerLogos)}</div>
  <div class="kj-body st-body">
    <header class="st-top-left">
      <div class="st-tag">${esc(poster.tag)}</div>
      <div class="st-open">${esc(poster.scheduleTag || "Untuk Umum Muslim & Muslimah")}</div>
    </header>
    <div class="st-right-stage">
      ${poster.kitab || poster.kicker ? `<div class="st-kitab">${esc(poster.kitab?.title || poster.kicker || "")}</div>` : ""}
      <h1 class="st-title">${esc(poster.title)}</h1>
      <div class="st-speaker-box">
        <div class="st-ust">Ustadz</div>
        <div class="st-speaker">${esc(stripUstadz(poster.speaker))}</div>
        ${poster.speakerHonorific ? `<div class="st-honor"><span dir="rtl">${esc(poster.speakerHonorific)}</span></div>` : ""}
      </div>
      <div class="st-meta-split">
        <div>
          <div class="st-mbig">${esc(poster.date)}</div>
          ${poster.hijriDate ? `<div class="st-mhi">${esc(poster.hijriDate)}</div>` : ""}
          <div class="st-mtime">${esc(poster.time)}</div>
        </div>
        <div>
          <div class="st-mbig">${esc(poster.venue)}</div>
          ${poster.address ? `<div class="st-maddr">${esc(poster.address)}</div>` : ""}
        </div>
      </div>
    </div>
    <footer class="st-foot">
      <div>${SVG_WA} <span>${esc(contact)}</span></div>
      <div>Infaq <strong>${esc(infaq.bank)} ${esc(infaq.account)}</strong>${infaq.holder ? ` · ${esc(infaq.holder)}` : ""}</div>
      ${socialRowHtml(poster.social)}
    </footer>
  </div>`;
}

function renderNoirCrimson(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const infaq = resolvedInfaq(poster);
  const contact = resolvedContact(poster);
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-noir"></div>
  <div class="kj-body nc-body">
    <header class="nc-top">${esc(poster.tag)}</header>
    <div class="nc-hero">
      <h1 class="nc-title">${accentTitleHtml(poster.title, poster.highlightWords)}</h1>
      ${poster.kitab ? `<div class="nc-kitab">Kitab: ${esc(poster.kitab.title)}</div>` : ""}
    </div>
    <div class="nc-speaker-zone">
      <div class="nc-red-tag">Bersama Ustadz:</div>
      <div class="nc-speaker">${esc(poster.speaker)}</div>
      ${poster.speakerHonorific ? `<div class="nc-honor"><span dir="rtl">${esc(poster.speakerHonorific)}</span></div>` : ""}
    </div>
    <div class="nc-meta-grid">
      <div class="nc-meta-col">
        <div class="nc-red-tag">Lokasi:</div>
        <div class="nc-val">${esc(poster.venue)}</div>
        ${poster.address ? `<div class="nc-sub">${esc(poster.address)}</div>` : ""}
        <div class="nc-red-tag nc-tag-gap">Infaq Dakwah:</div>
        <div class="nc-don">${esc(infaq.bank)} ${esc(infaq.account)}${infaq.holder ? ` · ${esc(infaq.holder)}` : ""}</div>
      </div>
      <div class="nc-meta-col nc-col-right">
        <div class="nc-red-tag">Waktu:</div>
        <div class="nc-val">${esc(poster.date)}</div>
        ${poster.hijriDate ? `<div class="nc-sub">${esc(poster.hijriDate)}</div>` : ""}
        <div class="nc-time">${esc(poster.time)}</div>
        <div class="nc-wa">${SVG_WA} <span>Call Center: ${esc(contact)}</span></div>
      </div>
    </div>
    <footer class="nc-foot">
      <div class="nc-logos">${partnerLogosHtml(partnerLogos, true)}</div>
      ${socialRowHtml(poster.social)}
    </footer>
  </div>`;
}

function renderChalkTilted(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const infaq = resolvedInfaq(poster);
  const contact = resolvedContact(poster);
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-chalk"></div>
  <div class="st-top-dock">${partnerLogosHtml(partnerLogos)}</div>
  <div class="kj-body ct-body">
    <div class="ct-tilted">
      <div class="ct-tag">${esc(poster.tag)}</div>
      <div class="ct-open">${esc(poster.scheduleTag || "Untuk Umum Muslim & Muslimah")}</div>
      ${poster.kitab || poster.subtitle ? `<div class="ct-kitab">${esc(poster.kitab?.title || poster.subtitle || "")}</div>` : ""}
      <h1 class="ct-title">${esc(poster.title)}</h1>
    </div>
    <div class="ct-spacer"></div>
    <div class="ct-3col">
      <div>
        <div class="ct-ust">Ustadz</div>
        <div class="ct-val">${esc(stripUstadz(poster.speaker))}</div>
        ${poster.speakerHonorific ? `<div class="ct-honor" dir="rtl">${esc(poster.speakerHonorific)}</div>` : ""}
      </div>
      <div>
        <div class="ct-val">${esc(poster.date)}</div>
        ${poster.hijriDate ? `<div class="ct-sub">${esc(poster.hijriDate)}</div>` : ""}
        <div class="ct-sub">${esc(poster.time)}</div>
      </div>
      <div>
        <div class="ct-val">${esc(poster.venue)}</div>
        ${poster.address ? `<div class="ct-sub">${esc(poster.address)}</div>` : ""}
      </div>
    </div>
    <footer class="st-foot">
      <div>${SVG_WA} <span>${esc(contact)}</span></div>
      <div>Infaq <strong>${esc(infaq.bank)} ${esc(infaq.account)}</strong>${infaq.holder ? ` · ${esc(infaq.holder)}` : ""}</div>
      ${socialRowHtml(poster.social)}
    </footer>
  </div>`;
}

function renderMeadowEditorial(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const [lead, focus] = splitHeadlineTail(poster.title);
  const { day, rest: dateRest } = splitDateParts(poster.date);
  const infaq = resolvedInfaq(poster);
  const contact = resolvedContact(poster);
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-meadow"></div>
  <div class="me-arch"></div>
  <div class="kj-body me-body">
    <header class="me-top">
      <div class="me-top-l">
        <span class="me-script">Hadirilah</span>
        <span class="me-tag">${esc(poster.tag)}<br/>Muslim &amp; Muslimah</span>
      </div>
      <div class="me-top-r">${partnerLogosHtml(partnerLogos, true)}</div>
    </header>
    <div class="me-hero">
      ${lead ? `<div class="me-lead">${esc(lead)}</div>` : ""}
      <h1 class="me-title">${esc(focus)}</h1>
      <div class="me-by">Insyaallah Bersama Ustadz</div>
      <div class="me-speaker">${esc(stripUstadz(poster.speaker))}</div>
      ${poster.speakerHonorific ? `<div class="me-honor" dir="rtl">${esc(poster.speakerHonorific)}</div>` : ""}
      ${poster.kitab ? `<div class="me-kitab">Kitab: ${esc(poster.kitab.title)}</div>` : ""}
    </div>
    <div class="me-3col">
      <div>
        <div class="me-lbl">Hari, Tanggal</div>
        <div class="me-red-big">${esc(day || poster.date)}</div>
        ${day ? `<div class="me-dark-big">${esc(dateRest)}</div>` : ""}
        ${poster.hijriDate ? `<div class="me-dark-sub">${esc(poster.hijriDate)}</div>` : ""}
      </div>
      <div>
        <div class="me-lbl">Waktu</div>
        <div class="me-dark-big me-time">${esc(poster.time)}</div>
      </div>
      <div>
        <div class="me-lbl">Tempat</div>
        <div class="me-red-big">${esc(poster.venue)}</div>
        ${poster.address ? `<div class="me-addr">${esc(poster.address)}</div>` : ""}
      </div>
    </div>
    <div class="me-spacer"></div>
    <footer class="me-foot">
      <div class="me-foot-l">
        <div class="me-org-note">Dukung dakwah sunnah bersama</div>
        ${socialRowHtml(poster.social)}
      </div>
      <div class="me-foot-r">
        <div class="me-wa">${SVG_WA} <span>Call Center: ${esc(contact)}</span></div>
        <div class="me-red-pill">${esc(infaq.bank)} ${esc(infaq.account)}</div>
        ${infaq.holder ? `<div class="me-holder">${esc(infaq.holder)}</div>` : ""}
      </div>
    </footer>
  </div>`;
}

function renderClipboardPaper(poster: KajianPoster, bgUrl: string | null, partnerLogos: string[]): string {
  const { day, rest: dateRest } = splitDateParts(poster.date);
  const infaq = resolvedInfaq(poster);
  const contact = resolvedContact(poster);
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-clip"></div>
  <div class="cp-wrap">
    <div class="cp-sticky">
      <strong>GRATIS!</strong>
      <span>Terbuka untuk khalayak umum</span>
    </div>
    <div class="cp-sheet">
      <div class="cp-clip"></div>
      <div class="cp-head">
        <span class="cp-oval">Hadirilah</span>
        <span class="cp-tag">${esc(poster.tag)}</span>
      </div>
      <div class="cp-theme-lbl">Tema:</div>
      <h1 class="cp-title"><span>${esc(poster.title)}</span></h1>
      <div class="cp-cols">
        <div class="cp-col-l">
          <div class="cp-block">
            <div class="cp-day">${esc(day || "HARI KAJIAN")}</div>
            <div class="cp-val">${esc(day ? dateRest : poster.date)}</div>
            ${poster.hijriDate ? `<div class="cp-sub">${esc(poster.hijriDate)}</div>` : ""}
            <div class="cp-time">${esc(poster.time)}</div>
          </div>
          <div class="cp-block cp-place">
            <div class="cp-sub-lbl">Tempat:</div>
            <div class="cp-place-row">
              <span class="cp-ic">${SVG_PIN}</span>
              <div>
                <div class="cp-val">${esc(poster.venue)}</div>
                ${poster.address ? `<div class="cp-sub">${esc(poster.address)}</div>` : ""}
              </div>
            </div>
          </div>
          <div class="cp-infaq-box">
            <div class="cp-don-lead">Salurkan donasi dakwah terbaik:</div>
            <div class="cp-don-acc">${esc(infaq.bank)} ${esc(infaq.account)}</div>
            ${infaq.holder ? `<div class="cp-don-hold">${esc(infaq.holder)}</div>` : ""}
            <div class="cp-don-wa">Call Center: ${esc(contact)}</div>
          </div>
        </div>
        <div class="cp-col-r">
          <div class="cp-block">
            <div class="cp-sub-lbl">Bersama Al Ustadz:</div>
            <div class="cp-speaker">${esc(stripUstadz(poster.speaker))}</div>
            ${poster.speakerHonorific ? `<div class="cp-honor"><span dir="rtl">${esc(poster.speakerHonorific)}</span></div>` : ""}
            ${poster.subtitle ? `<div class="cp-sub">(${esc(poster.subtitle)})</div>` : ""}
          </div>
          ${
            poster.kitab
              ? `<div class="cp-list-box">
                  <div class="cp-list-title">Kajian Kitab:</div>
                  <div class="cp-list-item">${esc(poster.kitab.title)}</div>
                </div>`
              : ""
          }
          <div class="cp-list-box">
            <div class="cp-list-title">Terbuka Untuk Umum:</div>
            <div class="cp-list-item">Muslim &amp; Muslimah</div>
            <div class="cp-list-item">Ajak keluarga &amp; sahabat</div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <footer class="cp-foot">
    <div class="cp-logos">${partnerLogosHtml(partnerLogos)}</div>
    <div class="cp-soc-wrap"><span>Follow us:</span>${socialRowHtml(poster.social)}</div>
  </footer>`;
}

function renderGoldenScript(
  poster: KajianPoster,
  bgUrl: string | null,
  partnerLogos: string[],
  bismillahIcon: string,
): string {
  const infaq = resolvedInfaq(poster);
  const contact = resolvedContact(poster);
  const bgStyle = bgUrl ? `background-image:url('${bgUrl}')` : "";
  return `
  <div class="kj-bg" style="${bgStyle}"></div>
  <div class="kj-scrim kj-scrim-gold"></div>
  <div class="gs-bismillah-tab"><img src="${bismillahIcon}" alt="Bismillah" /></div>
  <div class="kj-body gs-body">
    <header class="gs-top">
      <div class="gs-tag">${esc(poster.tag)}</div>
      ${poster.scheduleTag ? `<div class="gs-sched">${esc(poster.scheduleTag)}</div>` : ""}
      <div class="gs-venue-top">${esc(poster.venue)}</div>
    </header>
    <div class="gs-hero">
      <h1 class="gs-title">${esc(poster.title)}</h1>
      <svg class="gs-swoop" viewBox="0 0 600 32" preserveAspectRatio="none"><path d="M12 24 C 190 4, 410 4, 588 18" stroke="#ffffff" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.92"/></svg>
      ${poster.kitab ? `<div class="gs-kitab">Kitab: ${esc(poster.kitab.title)}</div>` : ""}
    </div>
    <div class="gs-center-meta">
      <div class="gs-lbl">Bersama Narasumber:</div>
      <div class="gs-speaker">${esc(poster.speaker)} ${poster.speakerHonorific ? `<span class="gs-honor" dir="rtl">${esc(poster.speakerHonorific)}</span>` : ""}</div>
      ${poster.subtitle ? `<div class="gs-sub">(${esc(poster.subtitle)})</div>` : ""}
      <div class="gs-lbl gs-gap">InsyaaAllah Waktu dan Tempat:</div>
      <div class="gs-time">${esc(poster.time)}</div>
      <div class="gs-dates">${poster.hijriDate ? `${esc(poster.hijriDate)} · ` : ""}${esc(poster.date)}</div>
      <div class="gs-place">${esc(poster.venue)}${poster.address ? ` — ${esc(poster.address)}` : ""}</div>
    </div>
    <div class="gs-bottom">
      <div class="gs-info-pill">
        <span>${SVG_WA} ${esc(contact)}</span>
        <span>·</span>
        <span>Infaq <strong>${esc(infaq.bank)} ${esc(infaq.account)}</strong>${infaq.holder ? ` (${esc(infaq.holder)})` : ""}</span>
      </div>
      <footer class="gs-white-dock">
        <div class="gs-logos">${partnerLogosHtml(partnerLogos)}</div>
        ${socialRowHtml(poster.social)}
      </footer>
    </div>
  </div>`;
}

function fallbackBgSvg(style: KajianStyleId): string {
  const palettes: Record<KajianStyleId, [string, string, string]> = {
    "mist-serif": ["#dbe8ec", "#4b5548", "#bae6fd"],
    "grunge-door": ["#3a3328", "#12100c", "#eab308"],
    "mushaf-chrome": ["#1c303a", "#090f14", "#4ade80"],
    "desert-glass": ["#9a826b", "#2a2017", "#fde68a"],
    "sirah-card": ["#0284c7", "#854d0e", "#fef08a"],
    "nabawi-frosted": ["#2b90a8", "#165063", "#e0f2fe"],
    "studio-teal": ["#1a5e70", "#081c24", "#67e8f9"],
    "noir-crimson": ["#0f2c47", "#050a12", "#ef4444"],
    "chalk-tilted": ["#2a3136", "#0e1114", "#2dd4bf"],
    "meadow-editorial": ["#eef1f3", "#364628", "#fda4af"],
    "clipboard-paper": ["#7dd3fc", "#4d7c0f", "#fef9c3"],
    "golden-script": ["#68726e", "#3d3326", "#f59e0b"],
  };
  const [c1, c2, glow] = palettes[style];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
      <radialGradient id="gl" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${glow}" stop-opacity=".42"/>
        <stop offset="65%" stop-color="${glow}" stop-opacity=".12"/>
        <stop offset="100%" stop-color="${c2}" stop-opacity="0"/>
      </radialGradient>
      <filter id="blur"><feGaussianBlur stdDeviation="28"/></filter>
    </defs>
    <rect width="1080" height="1350" fill="url(#bg)"/>
    <circle cx="800" cy="480" r="360" fill="url(#gl)"/>
    <circle cx="240" cy="960" r="240" fill="url(#gl)" opacity=".6"/>
    <circle cx="720" cy="360" r="90" fill="${glow}" opacity=".18" filter="url(#blur)"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function renderInner(
  poster: KajianPoster,
  style: KajianStyleId,
  bgUrl: string | null,
  partnerLogos: string[],
  bismillahIcon: string,
): string {
  const hasNativeBismillah = style === "grunge-door" || style === "golden-script";
  const seal =
    !hasNativeBismillah && poster.showBismillah && bismillahIcon
      ? `<div class="kj-bismillah-seal"><img src="${bismillahIcon}" alt="Bismillah" /></div>`
      : "";
  switch (style) {
    case "mist-serif":
      return seal + renderMistSerif(poster, bgUrl, partnerLogos);
    case "grunge-door":
      return renderGrungeDoor(poster, bgUrl, partnerLogos, bismillahIcon);
    case "mushaf-chrome":
      return seal + renderMushafChrome(poster, bgUrl, partnerLogos);
    case "desert-glass":
      return seal + renderDesertGlass(poster, bgUrl, partnerLogos);
    case "sirah-card":
      return seal + renderSirahCard(poster, bgUrl, partnerLogos);
    case "nabawi-frosted":
      return seal + renderNabawiFrosted(poster, bgUrl, partnerLogos);
    case "studio-teal":
      return seal + renderStudioTeal(poster, bgUrl, partnerLogos);
    case "noir-crimson":
      return seal + renderNoirCrimson(poster, bgUrl, partnerLogos);
    case "chalk-tilted":
      return seal + renderChalkTilted(poster, bgUrl, partnerLogos);
    case "meadow-editorial":
      return seal + renderMeadowEditorial(poster, bgUrl, partnerLogos);
    case "clipboard-paper":
      return seal + renderClipboardPaper(poster, bgUrl, partnerLogos);
    case "golden-script":
      return renderGoldenScript(poster, bgUrl, partnerLogos, bismillahIcon);
  }
}

const KAJIAN_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{background:#111622;display:flex;flex-direction:column;gap:24px;align-items:flex-start}
.kj-canvas{position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;font-family:'Jakarta',system-ui,sans-serif;color:#f8fafc;background:#111622}
.kj-canvas::after{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;opacity:.035;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.kj-ig{width:1080px;height:1350px}
.kj-tk{width:1080px;height:1920px}
.kj-bg{position:absolute;inset:0;background-size:cover;background-position:center;z-index:0}
.kj-scrim{position:absolute;inset:0;z-index:1}
.kj-body{position:relative;z-index:3;flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:44px 52px 32px}
.kj-tk .kj-body{padding:92px 58px 52px}

/* Shared Brand Logos & Social Strip */
.partner-logos{display:inline-flex;align-items:center;gap:9px}
.logos-pill{background:rgba(255,255,255,.94);padding:6px 12px;border-radius:10px;box-shadow:0 3px 10px rgba(0,0,0,.2)}
.p-logo{width:38px;height:38px;object-fit:contain;display:block}
.kj-soc{display:inline-flex;align-items:center;gap:7px}
.soc-ic{width:24px;height:24px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:#fff;flex-shrink:0}
.soc-ic svg{width:14px;height:14px}
.soc-fb{background:#1877f2}.soc-yt{background:#dc2626}.soc-tt{background:#18181b}.soc-ig{background:linear-gradient(135deg,#f59e0b,#ec4899,#8b5cf6)}
.kj-handle{font-size:16px;font-weight:700;margin-left:3px;white-space:nowrap}
.kj-bismillah-seal{position:absolute;top:36px;right:44px;z-index:5;width:54px;height:54px;opacity:.88;pointer-events:none}
.kj-bismillah-seal img{width:100%;height:100%;object-fit:contain;filter:brightness(0) invert(1)}

/* 1. Mist Serif */
.kj-s-mist-serif{background:#dce7ea;color:#0f2836}
.kj-scrim-mist{background:linear-gradient(180deg,rgba(232,240,242,.72) 0%,rgba(225,235,238,.25) 45%,rgba(26,22,12,.74) 84%,rgba(12,11,7,.92) 100%)}
.ms-body{padding:42px 50px 30px;justify-content:flex-start}
.ms-top{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px}
.ms-open{font-size:20px;font-weight:600;color:#2c3e4c;line-height:1.25}
.ms-top-mid{display:flex;flex-direction:column;align-items:center;gap:6px}
.ms-tag{font-size:21px;font-weight:700;color:#1e3a4c}
.ms-pill{background:linear-gradient(90deg,#16698a,#0284c7,#16698a);color:#fff;padding:5px 24px;border-radius:10px;font-size:20px;font-weight:700;box-shadow:0 4px 12px rgba(2,132,199,.28)}
.ms-top-logos{justify-self:end}
.ms-hero{text-align:center;margin-top:40px}
.kj-tk .ms-hero{margin-top:84px}
.ms-title{font-family:'Fraunces',serif;font-size:calc(104px * var(--tscale,1));font-weight:900;line-height:.94;letter-spacing:-.025em;color:#0d5673;max-width:860px;margin:0 auto}
.kj-tk .ms-title{font-size:calc(114px * var(--tscale,1))}
.ms-kitab{margin-top:12px;font-size:20px;font-weight:700;color:#164e63}
.ms-speaker-wrap{margin-top:26px}
.ms-bersama{font-size:18px;font-weight:600;color:#334155}
.ms-speaker-line{display:flex;align-items:baseline;justify-content:center;gap:12px;flex-wrap:wrap;font-size:38px;font-weight:800;color:#0f172a;margin-top:4px}
.ms-honor{font-family:'AmiriQuran',serif;font-size:28px;color:#0f172a;font-weight:400;white-space:nowrap}
.ms-spacer{flex:1;min-height:150px}
.ms-lower{display:flex;flex-direction:column;gap:20px;color:#f8fafc}
.ms-info-split{display:flex;justify-content:space-between;align-items:flex-end;gap:24px}
.ms-info-left{max-width:52%}
.ms-info-right{text-align:right;max-width:46%}
.ms-big{font-size:32px;font-weight:800;line-height:1.18;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.6)}
.ms-hijri{font-size:20px;color:#e2e8f0;margin-top:2px}
.ms-time{font-size:28px;font-weight:700;color:#fde68a;margin-top:2px}
.ms-addr{font-size:19px;color:#e2e8f0;line-height:1.35;margin-top:4px}
.ms-foot{display:flex;justify-content:space-between;align-items:center;gap:16px;padding-top:16px;border-top:1px solid rgba(255,255,255,.22)}
.ms-foot-mid{display:flex;flex-direction:column;align-items:center;gap:2px}
.ms-foot-lbl{display:inline-flex;align-items:center;gap:6px;font-size:15px;color:#cbd5e1}
.ms-foot-lbl svg{width:15px;height:15px}
.ms-foot-val{font-size:23px;font-weight:800;color:#fff;white-space:nowrap}
.ms-foot-don{text-align:right}
.ms-infaq-pill{background:linear-gradient(90deg,#b91c1c,#ef4444);color:#fff;padding:6px 16px;border-radius:999px;font-size:17px;font-weight:800;white-space:nowrap}
.ms-infaq-hold{font-size:14px;color:#e2e8f0;margin-top:4px}

/* 2. Grunge Door */
.kj-s-grunge-door{background:#15120d;color:#f8fafc}
.kj-scrim-gdoor{background:linear-gradient(180deg,rgba(12,11,8,.68) 0%,rgba(16,14,10,.36) 44%,rgba(12,10,7,.88) 80%,rgba(10,9,6,.96) 100%)}
.gd-body{padding:38px 50px 26px;gap:12px}
.gd-top{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}
.gd-bismillah{width:220px;height:48px}
.gd-bismillah img{width:100%;height:100%;object-fit:contain;filter:brightness(0) invert(1)}
.gd-ribbon{display:inline-flex;align-items:stretch;font-size:18px;font-weight:900;letter-spacing:.04em;box-shadow:0 4px 12px rgba(0,0,0,.4)}
.gd-rib-gold{background:#d4b128;color:#18181b;padding:6px 16px}
.gd-rib-white{background:#f8fafc;color:#18181b;padding:6px 18px}
.gd-tag{font-family:'Fraunces',serif;font-size:40px;font-weight:800;color:#fff;text-shadow:0 4px 14px rgba(0,0,0,.6)}
.gd-hero{text-align:center;margin:auto 0;padding:8px 0}
.gd-title{display:flex;flex-direction:column;align-items:center;font-family:'Kaushan',cursive;font-size:calc(104px * var(--tscale,1));line-height:1.0;transform:rotate(-4deg);text-shadow:0 8px 22px rgba(0,0,0,.7)}
.kj-tk .gd-title{font-size:calc(116px * var(--tscale,1))}
.gd-w{color:#fff}
.gd-y{color:#dfb61c}
.gd-kitab{margin-top:16px;font-size:21px;font-weight:700;color:#fde68a}
.gd-grid{display:grid;grid-template-columns:1fr 1fr;gap:20px 32px;margin-top:8px}
.gd-cell{display:flex;align-items:flex-start;gap:14px}
.gd-ic{width:34px;height:34px;color:#dfb61c;flex-shrink:0;margin-top:2px}
.gd-ic svg{width:30px;height:30px}
.gd-val{font-family:'Fraunces',serif;font-size:27px;font-weight:800;color:#fff;line-height:1.15}
.gd-honor{font-family:'AmiriQuran',serif;font-size:26px;color:#fde68a;margin-top:2px}
.gd-sub{font-size:18px;color:#e2e8f0;line-height:1.35;margin-top:3px}
.gd-time-hl{color:#fde68a;font-weight:700}
.gd-quote{text-align:center;font-style:italic;font-size:18px;color:#f1f5f9;padding:8px 18px;border-top:1px solid rgba(255,255,255,.16)}
.gd-foot{display:flex;flex-direction:column;gap:10px;padding-top:12px;border-top:1px solid rgba(255,255,255,.2)}
.gd-foot-row1{display:flex;justify-content:space-between;align-items:center;gap:12px}
.gd-wa-box{display:inline-flex;align-items:center;gap:8px;background:#ea580c;color:#fff;padding:6px 14px;border-radius:6px;font-size:19px;font-weight:800}
.gd-wa-box svg{width:18px;height:18px}
.gd-badge-pair{display:inline-flex;font-size:16px;font-weight:900}
.gd-b1{background:#d4b128;color:#18181b;padding:6px 14px}
.gd-b2{background:#f8fafc;color:#18181b;padding:6px 14px}
.gd-foot-row2{display:flex;justify-content:space-between;align-items:center;gap:12px}
.gd-infaq{display:flex;flex-direction:column;font-size:16px;color:#e2e8f0}
.gd-infaq strong{font-size:18px;color:#fde68a}
.gd-logos .p-logo{width:32px;height:32px}

/* 3. Mushaf Chrome */
.kj-s-mushaf-chrome{background:#121b22;color:#fff}
.kj-scrim-mushaf{background:linear-gradient(125deg,rgba(10,16,22,.78) 0%,rgba(14,22,28,.32) 55%,rgba(10,16,22,.56) 100%)}
.mc-body{padding:0}
.kj-tk .mc-body{padding:0}
.mc-hero{padding:64px 56px 28px;flex:1;display:flex;flex-direction:column;justify-content:center}
.kj-tk .mc-hero{padding:110px 60px 40px}
.mc-tag{font-size:25px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#f1f5f9;margin-bottom:8px}
.mc-title-wrap{position:relative;max-width:860px}
.mc-title{font-family:'Anton',sans-serif;font-size:calc(126px * var(--tscale,1));line-height:.92;text-transform:uppercase;background:linear-gradient(180deg,#ffffff 0%,#dbe4ee 48%,#8b98a8 54%,#f1f5f9 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 8px 20px rgba(0,0,0,.72))}
.kj-tk .mc-title{font-size:calc(138px * var(--tscale,1))}
.mc-maroon-pill{display:inline-block;margin-top:14px;background:#5b1f2c;color:#fff;padding:10px 26px;border-radius:14px;font-size:32px;font-weight:800;transform:rotate(-3deg);box-shadow:0 8px 20px rgba(0,0,0,.45)}
.mc-panel{background:rgba(15,22,30,.78);backdrop-filter:blur(10px);padding:34px 54px 28px;border-top:1px solid rgba(255,255,255,.16);display:flex;flex-direction:column;gap:22px}
.kj-tk .mc-panel{padding:42px 58px 46px}
.mc-grid{display:grid;grid-template-columns:1.1fr 1fr;gap:28px;align-items:start}
.mc-lbl{font-size:21px;font-weight:600;color:#cbd5e1}
.mc-speaker{font-size:40px;font-weight:800;line-height:1.15;color:#fff;margin-top:4px}
.mc-honor{font-family:'AmiriQuran',serif;font-size:30px;color:#e2e8f0;margin-top:2px}
.mc-date-row,.mc-place-row{display:flex;align-items:flex-start;gap:14px;margin-top:18px}
.mc-ic{width:34px;height:34px;color:#cbd5e1;flex-shrink:0;margin-top:3px}
.mc-ic svg{width:30px;height:30px}
.mc-meta-strong{font-size:24px;font-weight:800;color:#fff;line-height:1.25}
.mc-meta-sub{font-size:19px;color:#cbd5e1;margin-top:2px;line-height:1.35}
.mc-don-wa{margin-top:18px;display:flex;flex-direction:column;gap:6px;font-size:18px;color:#e2e8f0}
.mc-don strong{color:#fde68a}
.mc-wa{display:flex;align-items:center;gap:8px}
.mc-wa svg{width:18px;height:18px;color:#4ade80}
.mc-foot{display:flex;justify-content:space-between;align-items:center;gap:16px;padding-top:16px;border-top:1px solid rgba(255,255,255,.14)}

/* 4. Desert Glass */
.kj-s-desert-glass{background:#4b3d30;color:#fff}
.kj-scrim-desert{background:linear-gradient(180deg,rgba(45,35,26,.48) 0%,rgba(62,48,36,.24) 45%,rgba(28,20,14,.76) 86%,rgba(20,14,10,.92) 100%)}
.dg-body{padding:42px 54px 32px;align-items:center;text-align:center}
.dg-top{display:flex;flex-direction:column;align-items:center;gap:16px}
.dg-capsule{padding:10px 42px;border-radius:999px;background:rgba(92,74,56,.42);backdrop-filter:blur(8px);border:1.5px solid rgba(255,255,255,.45);font-size:27px;font-weight:700;color:#fff}
.dg-hero{margin:auto 0;max-width:900px}
.dg-title{font-size:calc(96px * var(--tscale,1));font-weight:800;line-height:1.02;letter-spacing:-.025em;color:#fff;text-shadow:0 6px 24px rgba(0,0,0,.38)}
.kj-tk .dg-title{font-size:calc(108px * var(--tscale,1))}
.dg-speaker{font-size:32px;font-weight:600;color:#f8fafc;margin-top:16px}
.dg-honor{font-family:'AmiriQuran',serif;font-size:30px;color:#fde68a;margin-top:2px}
.dg-sub{font-size:23px;color:#e7e5e4;margin-top:4px}
.dg-meta-2col{display:grid;grid-template-columns:1fr 1fr;gap:32px;width:100%;max-width:900px;text-align:left;margin:20px 0 auto}
.dg-meta-item{display:flex;align-items:flex-start;gap:14px}
.dg-ic{width:38px;height:38px;color:#fff;flex-shrink:0;margin-top:2px}
.dg-ic svg{width:34px;height:34px}
.dg-mval{font-size:23px;font-weight:700;color:#fff;line-height:1.25}
.dg-msub{font-size:19px;color:#e7e5e4;line-height:1.35}
.dg-lower{width:100%;display:flex;flex-direction:column;gap:12px}
.dg-infaq-bar{border-radius:999px;padding:11px 28px;background:rgba(72,56,42,.56);backdrop-filter:blur(8px);border:1.5px solid rgba(255,255,255,.42);font-size:20px;color:#fff}
.dg-foot-dock{border-radius:18px;padding:16px 28px;background:rgba(68,53,39,.78);backdrop-filter:blur(10px);border:1.5px solid rgba(255,255,255,.32);display:flex;justify-content:space-between;align-items:center}
.dg-wa{display:inline-flex;align-items:center;gap:10px;font-size:22px;font-weight:800;color:#fff}
.dg-wa svg{width:22px;height:22px}

/* 5. Sirah Card */
.kj-s-sirah-card{background:#1e3a8a;color:#fff}
.kj-scrim-sirah{background:linear-gradient(180deg,rgba(12,74,110,.32) 0%,transparent 35%,rgba(30,20,10,.76) 72%,rgba(18,12,6,.94) 100%)}
.sr-body{padding:42px 50px 30px}
.sr-top{font-size:19px;font-weight:600;color:#f8fafc;line-height:1.4;text-shadow:0 2px 6px rgba(0,0,0,.3)}
.sr-hero{margin:24px 0 auto;max-width:880px}
.sr-lead{font-size:calc(68px * var(--tscale,1));font-weight:400;line-height:1.05;color:#fff;text-shadow:0 4px 16px rgba(0,0,0,.35)}
.sr-title{font-family:'Anton',sans-serif;font-size:calc(120px * var(--tscale,1));line-height:.94;text-transform:uppercase;color:#fff;text-shadow:0 8px 24px rgba(0,0,0,.45)}
.kj-tk .sr-title{font-size:calc(134px * var(--tscale,1))}
.sr-kitab{margin-top:12px;font-size:21px;font-weight:700;color:#fef3c7;text-shadow:0 2px 8px rgba(0,0,0,.5)}
.sr-bottom-grid{display:grid;grid-template-columns:.9fr 1.15fr;gap:24px;align-items:stretch;margin-top:24px}
.sr-speaker-card{background:#f8fafc;color:#271a0e;border-radius:18px;padding:24px 26px;display:flex;flex-direction:column;justify-content:center;box-shadow:0 12px 26px rgba(0,0,0,.35)}
.sr-ust-lbl{font-size:30px;font-weight:700;color:#4a3520}
.sr-ust-name{font-size:40px;font-weight:900;line-height:1.08;color:#1f140a;margin-top:2px}
.sr-honor{font-family:'AmiriQuran',serif;font-size:28px;color:#573b22;margin-top:4px}
.sr-ust-sub{font-size:18px;font-style:italic;color:#57534e;margin-top:8px}
.sr-details-col{display:flex;flex-direction:column;justify-content:center;gap:8px}
.sr-red-pill{align-self:flex-start;background:#e11d48;color:#fff;padding:6px 18px;border-radius:999px;font-size:18px;font-weight:800;box-shadow:0 4px 12px rgba(225,29,72,.35)}
.sr-time-grid{display:grid;grid-template-columns:1.2fr .9fr;gap:14px;align-items:baseline;margin-top:4px}
.sr-d-big{font-size:24px;font-weight:800;color:#fff}
.sr-d-sub{font-size:18px;color:#f1f5f9}
.sr-venue{font-size:25px;font-weight:800;color:#fff;margin-top:4px}
.sr-addr{font-size:18px;color:#e7e5e4}
.sr-don{font-size:18px;font-weight:700;color:#fde68a;margin-top:4px}
.sr-dock{margin-top:18px;background:#fff;color:#18181b;border-radius:16px;padding:12px 22px;display:flex;justify-content:space-between;align-items:center;gap:14px;box-shadow:0 8px 22px rgba(0,0,0,.3)}
.sr-dock-right{display:flex;align-items:center;gap:18px}
.sr-wa{display:inline-flex;align-items:center;gap:6px;font-size:19px;font-weight:800;color:#18181b}
.sr-wa svg{width:20px;height:20px;color:#16a34a}

/* 6. Nabawi Frosted */
.kj-s-nabawi-frosted{background:#2d849a;color:#fff}
.kj-scrim-nabawi{background:linear-gradient(95deg,rgba(20,90,110,.65) 0%,rgba(28,108,130,.3) 56%,transparent 90%),linear-gradient(180deg,transparent 55%,rgba(12,48,60,.55) 100%)}
.nb-body{padding:44px 52px 30px;gap:16px}
.nb-top{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}
.nb-top-left{font-size:23px;font-style:italic;font-weight:600;color:#f8fafc;line-height:1.3}
.nb-top-right{font-size:21px;font-style:italic;font-weight:600;color:#f8fafc;text-align:right;line-height:1.25}
.nb-hero{max-width:690px;margin:auto 0}
.nb-title{font-size:calc(98px * var(--tscale,1));font-weight:900;line-height:.98;letter-spacing:-.025em;color:#fff;text-shadow:0 6px 24px rgba(0,0,0,.28)}
.kj-tk .nb-title{font-size:calc(112px * var(--tscale,1))}
.nb-by-pill{display:inline-block;margin-top:22px;background:#164e63;color:#e0f2fe;padding:6px 18px;border-radius:999px;font-size:18px;font-weight:700}
.nb-speaker{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;font-size:36px;font-weight:800;color:#fff;margin-top:8px;text-shadow:0 2px 10px rgba(0,0,0,.35)}
.nb-honor{font-family:'AmiriQuran',serif;font-size:28px;color:#fef3c7;font-weight:400;white-space:nowrap}
.nb-sub{font-size:21px;font-style:italic;color:#f0f9ff;margin-top:4px}
.nb-glass-card{display:grid;grid-template-columns:1.55fr .72fr;gap:20px;background:rgba(58,64,66,.74);backdrop-filter:blur(10px);border:1.5px solid rgba(255,255,255,.45);border-radius:18px;padding:22px 26px;align-items:stretch}
.nb-glass-info{display:flex;flex-direction:column;gap:14px;justify-content:center}
.nb-row{display:flex;align-items:flex-start;gap:14px}
.nb-ic{width:34px;height:34px;color:#e0f2fe;flex-shrink:0;margin-top:2px}
.nb-ic svg{width:30px;height:30px}
.nb-big{font-size:24px;font-weight:800;color:#fff;line-height:1.2}
.nb-time{font-size:22px;font-weight:700;color:#fde68a;margin-top:2px}
.nb-addr{font-size:18px;color:#f1f5f9;line-height:1.3;margin-top:2px}
.nb-infaq-line{display:flex;align-items:center;gap:8px;font-size:18px;color:#fef3c7;padding-top:6px;border-top:1px solid rgba(255,255,255,.2)}
.nb-infaq-line svg{width:17px;height:17px;color:#fde047;flex-shrink:0}
.nb-red-box{background:#b91c1c;border-radius:14px;padding:18px 16px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;color:#fff;box-shadow:0 6px 16px rgba(0,0,0,.3)}
.nb-red-ic{width:36px;height:36px;margin-bottom:8px}
.nb-red-ic svg{width:34px;height:34px}
.nb-red-title{font-size:26px;font-weight:900;line-height:1.12}
.nb-red-sub{font-size:17px;color:#fee2e2;margin-top:6px}
.nb-dock{background:#fff;color:#18181b;border-radius:14px;padding:12px 22px;display:flex;justify-content:space-between;align-items:center;gap:14px}
.nb-wa{display:inline-flex;align-items:center;gap:7px;font-size:19px;font-weight:800;color:#0f172a}
.nb-wa svg{width:20px;height:20px;color:#16a34a}

/* 7. Studio Teal */
.kj-s-studio-teal{background:#103a47;color:#fff}
.kj-scrim-steal{background:linear-gradient(250deg,rgba(14,62,76,.62) 0%,rgba(12,48,58,.3) 50%,rgba(8,28,36,.85) 100%)}
.st-top-dock{position:absolute;top:0;right:0;z-index:5;background:#f8fafc;padding:12px 22px;border-radius:0 0 0 14px;box-shadow:0 6px 16px rgba(0,0,0,.3)}
.st-body{padding:46px 52px 26px}
.st-top-left{font-size:21px;font-weight:600;color:#e0f2fe;line-height:1.35;max-width:480px}
.st-right-stage{margin:auto 0 auto auto;max-width:650px;display:flex;flex-direction:column;gap:14px;padding-top:20px}
.st-kitab{font-size:22px;font-style:italic;color:#cbd5e1;transform:rotate(-5deg);transform-origin:left bottom}
.st-title{font-family:'Anton',sans-serif;font-size:calc(120px * var(--tscale,1));line-height:.92;text-transform:uppercase;color:#f8fafc;transform:rotate(-5deg);transform-origin:left center;text-shadow:0 8px 24px rgba(0,0,0,.45)}
.kj-tk .st-title{font-size:calc(132px * var(--tscale,1))}
.st-speaker-box{margin-top:22px}
.st-ust{font-size:24px;color:#cbd5e1;font-weight:600}
.st-speaker{font-size:40px;font-weight:900;line-height:1.1;color:#fff}
.st-honor{font-family:'AmiriQuran',serif;font-size:28px;color:#a5f3fc;margin-top:2px}
.st-meta-split{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:10px}
.st-mbig{font-size:26px;font-weight:800;color:#fff;line-height:1.2}
.st-mhi{font-size:21px;font-weight:700;color:#bae6fd;margin-top:2px}
.st-mtime{font-size:20px;color:#fde68a;font-weight:700;margin-top:3px}
.st-maddr{font-size:18px;color:#cbd5e1;line-height:1.35;margin-top:3px}
.st-foot{display:flex;justify-content:space-between;align-items:center;gap:14px;padding-top:16px;border-top:1px solid rgba(255,255,255,.22);font-size:18px;color:#f1f5f9;flex-wrap:wrap}
.st-foot>div:first-child{display:inline-flex;align-items:center;gap:7px;font-weight:800}
.st-foot svg{width:18px;height:18px}

/* 8. Noir Crimson */
.kj-s-noir-crimson{background:#0b1a2b;color:#fff}
.kj-scrim-noir{background:linear-gradient(180deg,rgba(8,22,38,.78) 0%,rgba(10,24,42,.36) 44%,rgba(5,12,22,.88) 84%,rgba(4,8,15,.96) 100%)}
.nc-body{padding:40px 54px 28px}
.nc-top{text-align:center;font-size:21px;font-weight:700;letter-spacing:.38em;text-transform:uppercase;color:#cbd5e1}
.nc-hero{margin:34px 0 auto;max-width:740px}
.nc-title{font-size:calc(102px * var(--tscale,1));font-weight:900;line-height:.96;letter-spacing:-.03em;color:#fff;text-shadow:0 6px 24px rgba(0,0,0,.5)}
.kj-tk .nc-title{font-size:calc(114px * var(--tscale,1))}
.nc-title .kj-hl{color:#ef4444}
.nc-kitab{margin-top:12px;font-size:21px;font-weight:700;color:#fca5a5}
.nc-speaker-zone{margin:16px 0}
.nc-red-tag{display:inline-block;background:#dc2626;color:#fff;padding:4px 14px;border-radius:6px;font-size:19px;font-weight:800;margin-bottom:6px}
.nc-tag-gap{margin-top:14px}
.nc-speaker{font-size:44px;font-weight:800;line-height:1.12;color:#fff}
.nc-honor{font-family:'AmiriQuran',serif;font-size:28px;color:#e2e8f0;margin-top:2px}
.nc-meta-grid{display:grid;grid-template-columns:1.1fr .9fr;gap:28px;align-items:start;margin-top:16px}
.nc-col-right{text-align:right}
.nc-val{font-size:30px;font-weight:800;color:#fff;line-height:1.15}
.nc-sub{font-size:19px;color:#cbd5e1;margin-top:2px;line-height:1.35}
.nc-time{font-size:24px;font-weight:800;color:#fde68a;margin-top:4px}
.nc-don{font-size:20px;font-weight:700;color:#f8fafc;line-height:1.3}
.nc-wa{display:inline-flex;align-items:center;gap:8px;font-size:21px;font-weight:800;color:#4ade80;margin-top:12px}
.nc-wa svg{width:20px;height:20px}
.nc-foot{margin-top:18px;padding-top:14px;border-top:1px solid rgba(255,255,255,.16);display:flex;justify-content:space-between;align-items:center;gap:14px}

/* 9. Chalk Tilted */
.kj-s-chalk-tilted{background:#181c20;color:#fff}
.kj-scrim-chalk{background:linear-gradient(105deg,rgba(14,18,22,.82) 0%,rgba(16,20,24,.36) 58%,rgba(12,14,16,.66) 100%)}
.ct-body{padding:46px 52px 26px}
.ct-tilted{max-width:650px;transform:rotate(-5deg);transform-origin:left top;margin-top:12px}
.ct-tag{font-size:23px;font-weight:700;color:#f1f5f9}
.ct-open{font-size:20px;color:#cbd5e1;margin-top:2px}
.ct-kitab{font-size:19px;color:#94a3b8;margin-top:12px}
.ct-title{font-family:'Anton',sans-serif;font-size:calc(124px * var(--tscale,1));line-height:.92;text-transform:uppercase;color:#f8fafc;margin-top:8px;text-shadow:0 8px 24px rgba(0,0,0,.6)}
.kj-tk .ct-title{font-size:calc(136px * var(--tscale,1))}
.ct-spacer{flex:1;min-height:80px}
.ct-3col{display:grid;grid-template-columns:1.1fr 1fr 1fr;gap:22px;align-items:end;margin-bottom:14px}
.ct-ust{font-size:24px;color:#cbd5e1;font-weight:600}
.ct-val{font-size:27px;font-weight:800;color:#fff;line-height:1.18}
.ct-sub{font-size:19px;color:#cbd5e1;margin-top:2px;line-height:1.3}
.ct-honor{font-family:'AmiriQuran',serif;font-size:26px;color:#a5f3fc;margin-top:2px}

/* 10. Meadow Editorial */
.kj-s-meadow-editorial{background:#eaecef;color:#111827}
.kj-scrim-meadow{background:linear-gradient(180deg,rgba(244,246,248,.66) 0%,rgba(244,246,248,.42) 60%,rgba(28,36,20,.65) 86%,rgba(12,18,10,.92) 100%)}
.me-arch{position:absolute;inset:72px 46px 140px;border:1.5px solid rgba(15,23,42,.1);border-radius:999px;z-index:2;pointer-events:none}
.me-body{padding:36px 48px 28px;justify-content:flex-start}
.me-top{display:flex;justify-content:space-between;align-items:center;gap:14px}
.me-top-l{display:flex;align-items:center;gap:14px}
.me-script{font-family:'Sacramento',cursive;font-size:74px;line-height:.75;color:#991b1b}
.me-tag{font-size:17px;font-weight:700;color:#1f2937;line-height:1.25}
.me-hero{text-align:center;margin-top:24px}
.kj-tk .me-hero{margin-top:64px}
.me-lead{font-family:'Fraunces',serif;font-style:italic;font-size:50px;color:#111827;line-height:1.05}
.me-title{font-family:'Fraunces',serif;font-size:calc(126px * var(--tscale,1));font-weight:900;line-height:.92;text-transform:uppercase;color:#991b1b;letter-spacing:-.02em}
.kj-tk .me-title{font-size:calc(138px * var(--tscale,1))}
.me-by{font-family:'Fraunces',serif;font-size:19px;color:#374151;margin-top:16px}
.me-speaker{font-size:44px;font-weight:800;color:#111827;line-height:1.15;margin-top:2px}
.me-honor{font-family:'AmiriQuran',serif;font-size:28px;color:#4b5563}
.me-kitab{font-size:19px;font-weight:700;color:#7f1d1d;margin-top:6px}
.me-3col{display:grid;grid-template-columns:1fr .9fr 1.15fr;gap:24px;margin-top:30px;text-align:left}
.me-lbl{font-size:17px;color:#4b5563;font-weight:600}
.me-red-big{font-size:32px;font-weight:800;color:#991b1b;line-height:1.15;margin-top:2px}
.me-dark-big{font-size:30px;font-weight:800;color:#111827;line-height:1.18}
.me-dark-sub{font-size:18px;color:#374151;margin-top:2px}
.me-time{font-size:32px}
.me-addr{font-size:17px;color:#1f2937;line-height:1.35;margin-top:4px}
.me-spacer{flex:1;min-height:140px}
.me-foot{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;color:#fff}
.me-foot-l{display:flex;flex-direction:column;gap:8px}
.me-org-note{font-size:16px;color:#e5e7eb;font-weight:600}
.me-foot-r{display:flex;flex-direction:column;align-items:flex-end;gap:6px}
.me-wa{display:inline-flex;align-items:center;gap:7px;font-size:20px;font-weight:800;color:#fff}
.me-wa svg{width:18px;height:18px;color:#4ade80}
.me-red-pill{background:linear-gradient(90deg,#991b1b,#dc2626);color:#fff;padding:7px 22px;border-radius:999px;font-size:24px;font-weight:900;letter-spacing:.02em;box-shadow:0 4px 14px rgba(0,0,0,.35)}
.me-holder{font-size:14px;color:#e5e7eb}

/* 11. Clipboard Paper */
.kj-s-clipboard-paper{background:#7dd3fc;color:#1e293b}
.kj-scrim-clip{background:linear-gradient(180deg,rgba(186,230,253,.3) 0%,rgba(255,255,255,.06) 70%,rgba(20,83,45,.25) 100%)}
.cp-wrap{position:relative;z-index:3;flex:1;padding:64px 72px 24px;display:flex;align-items:center;justify-content:center}
.kj-tk .cp-wrap{padding:110px 72px 40px}
.cp-sticky{position:absolute;top:52px;left:46px;z-index:6;width:190px;background:#fff;color:#18181b;padding:18px 16px;text-align:center;box-shadow:0 10px 22px rgba(0,0,0,.22);transform:rotate(-3deg)}
.cp-sticky::before{content:"";position:absolute;top:-10px;left:50%;transform:translateX(-50%);width:18px;height:18px;border-radius:50%;background:#dc2626;box-shadow:0 2px 4px rgba(0,0,0,.3)}
.cp-sticky strong{display:block;font-size:28px;font-weight:900}
.cp-sticky span{display:block;font-size:17px;line-height:1.25;margin-top:4px;color:#334155}
.cp-sheet{position:relative;width:100%;background:#f8f7f2;color:#1e293b;border-radius:8px;padding:56px 46px 38px;box-shadow:0 18px 40px rgba(0,0,0,.24);transform:rotate(-1.6deg)}
.cp-clip{position:absolute;top:-40px;left:50%;transform:translateX(-50%);width:150px;height:66px;background:linear-gradient(180deg,#e2e8f0,#64748b);border-radius:16px 16px 8px 8px;border:3px solid #475569;box-shadow:0 8px 16px rgba(0,0,0,.25)}
.cp-clip::after{content:"";position:absolute;top:14px;left:50%;transform:translateX(-50%);width:24px;height:24px;border-radius:50%;background:#1e293b}
.cp-head{display:flex;align-items:center;justify-content:center;gap:14px}
.cp-oval{border:2.5px solid #dc2626;border-radius:999px;padding:4px 22px;font-size:32px;font-weight:800;color:#1e293b}
.cp-tag{font-size:30px;font-weight:600;color:#334155}
.cp-theme-lbl{font-size:21px;font-weight:700;color:#334155;margin-top:18px}
.cp-title{margin-top:6px;text-align:center}
.cp-title span{display:inline-block;background:#5c7783;color:#f8fafc;padding:12px 24px;border-radius:6px;font-family:'Anton',sans-serif;font-size:calc(64px * var(--tscale,1));line-height:1.05;text-transform:uppercase;box-shadow:0 6px 14px rgba(15,23,42,.18)}
.kj-tk .cp-title span{font-size:calc(72px * var(--tscale,1))}
.cp-cols{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:26px}
.cp-block{margin-bottom:16px}
.cp-day{font-size:32px;font-weight:900;color:#0f172a;text-transform:uppercase}
.cp-val{font-size:23px;font-weight:800;color:#0f172a;line-height:1.2}
.cp-sub{font-size:18px;color:#334155;line-height:1.3;margin-top:2px}
.cp-time{font-size:21px;font-weight:700;color:#0f172a;margin-top:4px}
.cp-sub-lbl{font-size:19px;font-weight:700;color:#334155}
.cp-place-row{display:flex;align-items:flex-start;gap:10px;margin-top:4px}
.cp-ic{width:28px;height:28px;color:#0f172a;flex-shrink:0;margin-top:2px}
.cp-ic svg{width:26px;height:26px}
.cp-infaq-box{background:#5c7783;color:#f8fafc;padding:16px 20px;border-radius:6px;margin-top:10px}
.cp-don-lead{font-size:16px;color:#e2e8f0}
.cp-don-acc{font-size:26px;font-weight:900;margin-top:4px}
.cp-don-hold{font-size:15px;color:#e2e8f0;margin-top:2px}
.cp-don-wa{font-size:17px;font-weight:800;color:#fef08a;margin-top:6px}
.cp-speaker{font-family:'Caveat',cursive;font-size:46px;font-weight:700;line-height:1.05;color:#0f172a;margin-top:2px}
.cp-honor{font-family:'AmiriQuran',serif;font-size:26px;color:#1e293b}
.cp-list-box{margin-top:14px}
.cp-list-title{display:inline-block;background:#5c7783;color:#fff;padding:3px 14px;border-radius:4px;font-size:19px;font-weight:700;margin-bottom:6px}
.cp-list-item{font-size:19px;font-weight:700;color:#1e293b;margin-top:4px}
.cp-list-item::before{content:"✓ ";color:#0f172a}
.cp-foot{position:relative;z-index:4;background:#fff;color:#0f172a;padding:14px 44px;display:flex;justify-content:space-between;align-items:center;border-top:1px solid #cbd5e1}
.kj-tk .cp-foot{padding:20px 48px 34px}
.cp-soc-wrap{display:flex;align-items:center;gap:10px;font-size:18px;font-weight:700}

/* 12. Golden Script */
.kj-s-golden-script{background:#474238;color:#fff}
.kj-scrim-gold{background:radial-gradient(circle at 50% 44%,rgba(80,72,58,.24),rgba(32,26,18,.78) 82%),linear-gradient(180deg,rgba(44,40,34,.55) 0%,rgba(54,48,38,.22) 48%,rgba(28,22,14,.86) 100%)}
.gs-bismillah-tab{position:absolute;top:0;left:50%;transform:translateX(-50%);z-index:5;background:#bca570;padding:12px 16px 10px;border-radius:0 0 10px 10px;box-shadow:0 6px 18px rgba(0,0,0,.35)}
.gs-bismillah-tab img{width:130px;height:36px;object-fit:contain;filter:brightness(0) invert(1);display:block}
.gs-body{padding:76px 56px 32px;align-items:center;text-align:center}
.gs-top{display:flex;flex-direction:column;align-items:center;gap:4px}
.gs-tag{font-size:26px;font-weight:700;color:#fff}
.gs-sched{font-size:20px;font-style:italic;color:#fde68a}
.gs-venue-top{font-size:32px;font-weight:800;color:#fff;margin-top:4px}
.gs-hero{margin:auto 0;max-width:920px;display:flex;flex-direction:column;align-items:center}
.gs-title{font-family:'Kaushan',cursive;font-size:calc(96px * var(--tscale,1));line-height:1.08;color:#fff;transform:rotate(-3deg);text-shadow:0 8px 26px rgba(0,0,0,.55)}
.kj-tk .gs-title{font-size:calc(108px * var(--tscale,1))}
.gs-swoop{width:620px;height:26px;margin-top:10px}
.gs-kitab{font-size:21px;font-weight:700;color:#fde68a;margin-top:10px}
.gs-center-meta{display:flex;flex-direction:column;align-items:center;gap:3px;margin:auto 0}
.gs-lbl{font-size:19px;font-style:italic;color:#e7e5e4}
.gs-gap{margin-top:14px}
.gs-speaker{font-size:36px;font-weight:800;color:#fff}
.gs-honor{font-family:'AmiriQuran',serif;font-size:28px;color:#fde68a;margin-left:8px;font-weight:400;white-space:nowrap}
.gs-sub{font-size:20px;color:#f1f5f9}
.gs-time{font-size:32px;font-weight:800;color:#fff}
.gs-dates{font-size:22px;font-weight:600;color:#f5f5f4}
.gs-place{font-size:20px;color:#fde68a;margin-top:2px;max-width:820px}
.gs-bottom{width:100%;display:flex;flex-direction:column;align-items:center;gap:12px}
.gs-info-pill{display:inline-flex;align-items:center;gap:12px;background:rgba(24,20,14,.62);border:1px solid rgba(255,255,255,.28);padding:8px 22px;border-radius:999px;font-size:18px;color:#f8fafc;flex-wrap:wrap;justify-content:center}
.gs-info-pill span{display:inline-flex;align-items:center;gap:6px}
.gs-info-pill svg{width:17px;height:17px;color:#4ade80}
.gs-white-dock{background:rgba(255,255,255,.94);color:#18181b;border-radius:14px;padding:12px 26px;display:flex;align-items:center;justify-content:space-between;gap:24px;width:100%;max-width:920px;box-shadow:0 8px 24px rgba(0,0,0,.35)}
`;

export function buildKajianPage(input: {
  poster: KajianPoster;
  style: KajianStyleId;
  bgDataUrl: string | null;
  fonts: BuildInput["fonts"];
  logoIcon: string;
  partnerLogos?: string[];
  bismillahIcon?: string;
}): { html: string; selectors: Array<{ id: string; name: string }> } {
  const fontCss = `
@font-face{font-family:'AmiriQuran';src:url('${input.fonts.arabic}') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Jakarta';src:url('${input.fonts.latin}') format('woff2');font-weight:200 800;font-display:block}
@font-face{font-family:'Fraunces';src:url('${input.fonts.display}') format('woff2');font-weight:300 900;font-display:block}
@font-face{font-family:'Bebas';src:url('${input.fonts.condensed}') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Anton';src:url('${input.fonts.impact}') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Pinyon';src:url('${input.fonts.script}') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Kaushan';src:url('${input.fonts.brush}') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:'Caveat';src:url('${input.fonts.hand}') format('woff2');font-weight:400 700;font-display:block}
@font-face{font-family:'Sacramento';src:url('${input.fonts.signature}') format('woff2');font-weight:400;font-display:block}`;

  const logosList = input.partnerLogos?.length ? input.partnerLogos : [input.logoIcon];
  const bismillah = input.bismillahIcon || input.logoIcon;
  const resolvedBg = input.bgDataUrl || fallbackBgSvg(input.style);
  const inner = renderInner(input.poster, input.style, resolvedBg, logosList, bismillah);
  const cls = `kj-canvas kj-s-${input.style}`;
  const tscale = titleScale(input.poster.title);
  const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<style>${fontCss}\n${KAJIAN_CSS}</style>
</head>
<body style="--tscale:${tscale}">
  <section id="kajian-ig" class="${cls} kj-ig">${inner}</section>
  <section id="kajian-tiktok" class="${cls} kj-tk">${inner}</section>
</body>
</html>`;

  return {
    html,
    selectors: [
      { id: "#kajian-ig", name: "kajian-ig-4x5.png" },
      { id: "#kajian-tiktok", name: "kajian-tiktok-9x16.png" },
    ],
  };
}
