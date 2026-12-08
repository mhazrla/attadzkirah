import { esc } from './text';
import type { BuildInput } from './slides';
import type { Draft, KajianPoster, Ratio } from './types';

export const TEMPLATE_VERSION = '3';
export class PosterLayoutError extends Error {}

type TemplateInput = {
  ratio: Ratio;
  background: string;
  panel?: string;
  foreground?: string;
  bismillah?: string;
  serif?: string;
  fonts: BuildInput['fonts'];
  logos: string[];
};

const text = (label: string, value?: string, className = '') => value?.trim()
  ? `<p data-copy="${esc(label)}" class="${className}">${esc(value).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</p>` : '';
const titleSize = (value: string) => value.length <= 18 ? 'short' : value.length > 42 ? 'long' : 'standard';

/** Compact only the overflowing region; keep its geometry and original wording. */
export const TEMPLATE_CHECK_SCRIPT = `(() => {
  const problems = [], variants = [];
  for (const canvas of document.querySelectorAll('[data-template]')) {
    const regions = [...canvas.querySelectorAll('[data-region]')];
    const copies = [...canvas.querySelectorAll('[data-copy]')];
    const bounds = el => {const range = document.createRange();range.selectNodeContents(el);return range.getBoundingClientRect();};
    const clipped = region => {
      const box = region.getBoundingClientRect();
      return region.scrollHeight > region.clientHeight + 2 || region.scrollWidth > region.clientWidth + 2 ||
        [...region.querySelectorAll('[data-copy]')].some(el => {
          const r = bounds(el);
          return r.left < box.left - 2 || r.right > box.right + 2 || r.top < box.top - 2 || r.bottom > box.bottom + 2;
        });
    };
    regions.forEach(r => r.classList.remove('compact'));
    regions.filter(clipped).forEach(r => r.classList.add('compact'));
    regions.filter(clipped).forEach(r => problems.push(canvas.dataset.slide + ': ' + r.dataset.region));
    const box = canvas.getBoundingClientRect();
    for (const copy of copies) {
      const r = bounds(copy);
      if (r.left < box.left || r.right > box.right || r.top < box.top || r.bottom > box.bottom) problems.push(copy.dataset.copy);
    }
    for (let i = 0; i < copies.length; i++) for (let j = i + 1; j < copies.length; j++) {
      const a = copies[i].getBoundingClientRect(), b = copies[j].getBoundingClientRect();
      if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) problems.push(copies[i].dataset.copy + ' / ' + copies[j].dataset.copy);
    }
    variants.push(regions.some(r => r.classList.contains('compact')) ? 'compact' : 'normal');
  }
  return {problems: [...new Set(problems)], variants};
})()`;

function page(input: TemplateInput, sections: string[]) {
  const face = (name: string, url: string, weight: string) => `@font-face{font-family:${name};src:url('${url}');font-weight:${weight};font-display:block}`;
  return `<!doctype html><html lang="id"><meta charset="utf-8"><style>
    ${face('Text', input.fonts.latin, '400 800')}
    ${face('Editorial', input.serif || input.fonts.display, '400 700')}
    ${face('Display', input.fonts.impact, '700')}
    ${face('Arabic', input.fonts.arabic, '400')}
    * { box-sizing:border-box; margin:0; padding:0 }
    body { background:#18221c }
    .poster { --ink:#f0e9d5; --muted:#ddd4b9; --margin:96px; --title:140px; --body:38px; --meta:24px;
      width:1080px; height:${input.ratio === 'ig' ? 1350 : 1920}px; position:relative; isolation:isolate;
      overflow:hidden; font-family:Text,sans-serif; font-synthesis:none; color:var(--ink) }
    .plate { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; z-index:0 }
    .veil { position:absolute; inset:0; z-index:1; background:linear-gradient(180deg,#111e1670,transparent 60%,#101d18b0) }
    .foreground { position:absolute; inset:0; width:100%; height:100%; object-fit:fill; z-index:30; pointer-events:none }
    .brand,.footer { position:absolute; left:var(--margin); right:var(--margin); z-index:40; display:flex; align-items:center; gap:16px }
    .brand { top:60px; min-height:48px; font-size:21px; font-weight:600; letter-spacing:.02em }
    .brand img { width:auto; max-width:62px; height:38px; object-fit:contain }
    .wood .brand img { filter:brightness(0) invert(1) }
    .wood .veil { background:linear-gradient(180deg,#09140d70,#09140da6 25%,#09140d8c 50%,#09140d33 70%,#09140da6) }
    .footer { bottom:58px; justify-content:space-between; font-size:22px; font-weight:500 }
    [data-region] { position:absolute; left:var(--margin); right:var(--margin); z-index:20; overflow:hidden }
    p { overflow-wrap:break-word; white-space:pre-wrap }
    strong { font-weight:700 }
    .hero { font-size:var(--title); line-height:1.02; letter-spacing:-.015em; text-wrap:balance }
    .title { top:17%; height:31%; display:flex; flex-direction:column; justify-content:center; gap:24px }
    .title.short { --title:160px }
    .title.long { --title:112px }
    .title.compact { --title:108px }
    .wood .hero { font-family:Display,sans-serif; font-weight:700 }
    .accent { font-size:30px; font-weight:500; line-height:1.4; color:var(--muted) }
    .board { top:52%; height:36%; left:70px; right:70px; padding:48px 64px; display:flex; flex-direction:column; justify-content:center; gap:22px }
    .board-surface { position:absolute; inset:0; width:100%; height:100%; object-fit:fill; filter:brightness(.65) saturate(.6); z-index:-1 }
    .board p { font-size:var(--body); line-height:1.5; font-weight:500; text-wrap:pretty }
    .board .ar { font-family:Arabic,serif; font-weight:400; font-size:58px; line-height:1.75; direction:rtl; text-align:center }
    .board .cite { font-size:var(--meta); line-height:1.5; color:var(--muted); font-weight:400 }
    .board.role-cover { top:50%; height:20% }
    .board.role-cover p { font-size:40px; line-height:1.5; font-weight:500 }
    .board.compact { --body:30px; gap:16px }
    .board.compact .ar { font-size:46px }
    .board.compact .cite { font-size:22px }
    .wood .closing { top:28%; height:40%; text-align:center; align-items:center }
    .closing img { width:130px; height:130px; object-fit:contain; filter:brightness(0) invert(1) }
    .mist { --ink:#174a55; --muted:#315f68; --title:116px; background:#dbe9e9 }
    .mist .veil { inset:63% 0 0; background:linear-gradient(180deg,transparent,#12392cdd 18%,#102f2be6) }
    .mist .brand { justify-content:center }
    .mist .title { top:15%; height:31%; left:115px; right:115px; text-align:center; gap:24px }
    .event-kind { top:10.5%; height:4%; text-align:center; font-size:26px; line-height:1.4; font-weight:500 }
    .event-kind.compact { font-size:23px }
    .mist .title.short { --title:132px }
    .mist .title.long { --title:98px }
    .mist .title.compact { --title:96px; gap:18px }
    .mist .hero { font-family:Editorial,serif; font-weight:600; line-height:1.08; letter-spacing:-.025em }
    .category,.subtitle { font-size:26px; line-height:1.45; font-weight:500; text-wrap:balance }
    .speaker { top:47%; height:14%; text-align:center; display:flex; flex-direction:column; justify-content:center; gap:16px }
    .speaker .name { font-size:36px; font-weight:600; line-height:1.4 }
    .speaker .ar { font-family:Arabic,serif; font-size:34px; line-height:1.7; direction:rtl; font-weight:400 }
    .speaker .small { font-size:25px; line-height:1.45 }
    .speaker.compact { gap:10px }
    .speaker.compact .name { font-size:32px }
    .speaker.compact .small { font-size:22px }
    .details,.support { display:grid; grid-template-columns:1fr 1fr; gap:48px; color:#f8f5e9 }
    .details { top:70%; height:13% }
    .support { top:84%; height:11% }
    .details p { font-size:34px; line-height:1.4; font-weight:600 }
    .details .small { font-size:25px; line-height:1.5; margin-top:6px; font-weight:400 }
    .support p { font-size:25px; line-height:1.5; font-weight:400 }
    .support .contact { font-weight:600 }
    .details.compact p { font-size:30px }
    .details.compact .small,.support.compact p { font-size:23px }
    .mist .footer { color:#f8f5e9; bottom:35px; font-size:20px }
    .seal { position:absolute; right:96px; top:60%; width:70px; height:70px; object-fit:contain; z-index:20 }
    ${input.ratio === 'tiktok' ? `
      .poster { --title:158px; --body:42px; --meta:27px }
      .brand { top:90px }
      .footer { bottom:120px }
      .title { top:18%; height:28% }
      .title.short { --title:180px }
      .title.long { --title:126px }
      .title.compact { --title:118px }
      .board { top:51%; height:34%; padding:60px 64px }
      .board.role-cover { top:49%; height:20% }
      .board.role-cover p { font-size:46px }
      .board .ar { font-size:68px }
      .mist { --title:134px }
      .mist .title { top:17%; height:28% }
      .mist .event-kind { top:12%; height:4%; font-size:28px }
      .mist .title.short { --title:150px }
      .mist .title.long { --title:114px }
      .mist .title.compact { --title:108px }
      .mist .speaker { top:48%; height:15% }
      .mist .speaker .name { font-size:42px }
      .mist .speaker .small { font-size:29px }
      .mist .speaker .ar { font-size:40px }
      .mist .details { top:70%; height:12% }
      .mist .support { top:84%; height:9% }
      .mist .details p { font-size:36px }
      .mist .details .small { font-size:29px }
      .mist .support p { font-size:27px }
      .mist .footer { bottom:75px; font-size:22px }
    ` : ''}
  </style><body>${sections.join('')}</body></html>`;
}

function shell(input: TemplateInput, id: string, kind: string, content: string, social: string, pageLabel = '') {
  return `<section data-template="${kind}" data-slide="${id}" id="${id}" class="poster ${kind}">
    <img class="plate" src="${input.background}" alt=""><div class="veil"></div>
    <header class="brand">${input.logos.map(src => `<img src="${src}" alt="">`).join('')}<span>At-Tadzkirah TV</span></header>
    ${content}
    ${input.foreground ? `<img class="foreground" src="${input.foreground}" alt="">` : ''}
    ${input.bismillah ? `<img class="seal" src="${input.bismillah}" alt="Bismillah">` : ''}
    <footer class="footer"><span>${esc(social)}</span><span>${esc(pageLabel)}</span></footer>
  </section>`;
}

export function buildWoodSign(input: TemplateInput & { draft: Draft }) {
  const targets = input.draft.slides.map((_, i) => ({ id: `#pilot-${i}`, name: `${input.ratio}-${String(i + 1).padStart(2, '0')}.png` }));
  const sections = input.draft.slides.map((slide, i) => {
    const content = slide.role === 'cta'
      ? `<div class="title closing" data-region="penutup"><img src="${input.logos[0]}" alt="">${text('judul', 'At-Tadzkirah TV', 'hero')}</div>`
      : `<div class="title ${titleSize(slide.headline)}" data-region="judul">${text('aksen', slide.accent, 'accent')}${text('judul', slide.headline, 'hero')}</div>
        <div class="board role-${slide.role}" data-region="isi / dalil">
          ${input.panel ? `<img class="board-surface" src="${input.panel}" alt="">` : ''}
          ${text('subjudul', slide.sub)}${text('isi', slide.body)}${text('Arab', slide.arabic, 'ar')}
          ${text('terjemahan', slide.translation)}${text('sumber', [slide.citation?.ref, slide.citation?.status].filter(Boolean).join(' · '), 'cite')}
        </div>`;
    return shell(input, `pilot-${i}`, 'wood', content, '@at-tadzkirahtv', input.draft.slides.length > 1 ? `${i + 1} / ${input.draft.slides.length}` : '');
  });
  return { html: page(input, sections), targets };
}

export function buildMistSerif(input: TemplateInput & { poster: KajianPoster }) {
  const p = input.poster;
  const content = `<div class="event-kind" data-region="kategori">${text('kategori', [p.tag, p.scheduleTag, p.kicker].filter(Boolean).join(' · '))}</div>
    <div class="title ${titleSize(p.title)}" data-region="judul">
      ${text('judul', p.title, 'hero')}${text('subjudul', p.subtitle, 'subtitle')}
    </div>
    <div class="speaker" data-region="pemateri / kitab">
      ${text('pemateri', p.speaker, 'name')}${text('gelar', p.speakerHonorific, 'ar')}
      ${text('kitab', [p.kitab?.title, p.kitab?.author].filter(Boolean).join(', '), 'small')}
      ${text('dalil', [p.dalil?.text, p.dalil?.ref].filter(Boolean).join('\n'), 'small')}
    </div>
    <div class="details" data-region="jadwal / lokasi">
      <div>${text('tanggal', p.date)}${text('hijriah', p.hijriDate, 'small')}${text('waktu', p.time)}</div>
      <div>${text('lokasi', p.venue)}${text('alamat', p.address, 'small')}</div>
    </div>
    <div class="support" data-region="donasi / kontak">
      <div>${text('donasi', p.infaq ? Object.values(p.infaq).filter(Boolean).join('\n') : undefined)}</div>
      <div>${text('kontak', p.contact, 'contact')}${text('penyelenggara', [p.organizer, p.footerNote].filter(Boolean).join('\n'))}</div>
    </div>`;
  return {
    html: page(input, [shell(input, 'pilot-kajian', 'mist', content, p.social || '@at-tadzkirahtv')]),
    targets: [{ id: '#pilot-kajian', name: `kajian-${input.ratio}.png` }],
  };
}
