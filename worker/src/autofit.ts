/**
 * Bidirectional typography auto-fit script injected into Kajian and Dakwah HTML pages.
 * Automatically scales headlines and content text UP to fill unused layout space boldly
 * and scales text DOWN on overflow so nothing ever clips.
 * Zero-dependency module exporting plain browser JS via `AUTO_FIT_SCRIPT`.
 */
export const AUTO_FIT_SCRIPT = `
(() => {
  const CHROME_SEL = '.kj-brand-logos,.kj-brand-logos *,.kj-soc,.kj-soc *,.dv-head,.dv-head *,.dv-foot,.dv-foot *,.tv-cta-clean,.tv-cta-clean *,.top,.top *,.foot,.foot *,.tv-swipe,.tv-swipe *,svg,svg *,img,[aria-hidden="true"]';
  const BG_SEL = '.bg,.fx,.dv-bg,.dv-pano,.fb-bg,.fb-scrim,.bg-layer,.scrim';
  const BLOCK_TAGS = new Set(['DIV','P','H1','H2','H3','H4','H5','H6','UL','OL','LI','SECTION','HEADER','FOOTER','MAIN','ARTICLE','ASIDE','NAV','TABLE','BLOCKQUOTE']);

  const px = (v) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : 0;
  };

  const isVisible = (el) => {
    if (!el || el.nodeType !== 1) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };

  const isChrome = (el) => {
    if (!el || el.nodeType !== 1) return true;
    try {
      return el.matches(CHROME_SEL) || el.matches(BG_SEL);
    } catch {
      return false;
    }
  };

  const saveBaseline = (el) => {
    if (!el.dataset.afOrigFs) {
      el.dataset.afOrigFs = String(px(getComputedStyle(el).fontSize));
    }
    if (!el.dataset.afOrigMw) {
      el.dataset.afOrigMw = el.style.maxWidth || '__unset__';
    }
  };

  const restoreBaseline = (root) => {
    root.querySelectorAll('[data-af-orig-fs]').forEach((el) => {
      el.style.fontSize = el.dataset.afOrigFs + 'px';
    });
    root.querySelectorAll('[data-af-orig-mw]').forEach((el) => {
      el.style.maxWidth = el.dataset.afOrigMw === '__unset__' ? '' : el.dataset.afOrigMw;
    });
  };

  /**
   * True occupied height of flow children divided by container's inner height.
   * Avoids scrollHeight >= clientHeight trap on flex columns.
   */
  const contentFillRatio = (container) => {
    if (!container) return 1;
    const cs = getComputedStyle(container);
    const padY = px(cs.paddingTop) + px(cs.paddingBottom);
    const availH = container.clientHeight - padY;
    if (availH <= 10) return 1;

    let occupied = 0;
    let flowCount = 0;
    const rowGap = px(cs.rowGap) || px(cs.gap) || 0;

    for (const child of Array.from(container.children)) {
      if (child.matches && (child.matches(BG_SEL) || child.matches('[aria-hidden="true"]'))) continue;
      const ccs = getComputedStyle(child);
      if (ccs.display === 'none' || ccs.position === 'absolute' || ccs.position === 'fixed') continue;
      const r = child.getBoundingClientRect();
      if (r.height <= 0) continue;
      occupied += r.height + px(ccs.marginTop) + px(ccs.marginBottom);
      flowCount++;
    }
    if (flowCount > 1 && rowGap > 0 && (cs.display.includes('flex') || cs.display.includes('grid'))) {
      occupied += rowGap * (flowCount - 1);
    }
    return occupied / availH;
  };

  const hasOverflow = (root, scopeEl) => {
    if (!root) return false;
    if (root.scrollHeight > root.clientHeight + 2 || root.scrollWidth > root.clientWidth + 2) return true;

    let cur = scopeEl;
    while (cur && cur !== root && cur.nodeType === 1) {
      const cs = getComputedStyle(cur);
      const clipsY = cs.overflowY === 'hidden' || cs.overflowY === 'clip' || cs.overflowY === 'auto' || cs.overflowY === 'scroll';
      const clipsX = cs.overflowX === 'hidden' || cs.overflowX === 'clip' || cs.overflowX === 'auto' || cs.overflowX === 'scroll';
      if (clipsY && cur.scrollHeight > cur.clientHeight + 2) return true;
      if (clipsX && cur.scrollWidth > cur.clientWidth + 2) return true;
      cur = cur.parentElement;
    }

    const rootRect = root.getBoundingClientRect();
    const textEls = root.querySelectorAll('h1,h2,h3,h4,p,span,div,li,strong');
    for (const el of textEls) {
      if (isChrome(el) || !isVisible(el)) continue;
      const hasDirectText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent && n.textContent.trim().length > 0);
      if (!hasDirectText) continue;
      const r = el.getBoundingClientRect();
      if (r.bottom > rootRect.bottom + 2 || r.right > rootRect.right + 2 || r.top < rootRect.top - 2 || r.left < rootRect.left - 2) {
        return true;
      }
    }
    return false;
  };

  const hasHorizontalSibling = (el) => {
    const parent = el.parentElement;
    if (!parent) return false;
    const pcs = getComputedStyle(parent);
    if (pcs.display.includes('flex') && pcs.flexDirection.startsWith('row')) {
      const sibs = Array.from(parent.children).filter((c) => c !== el && isVisible(c));
      if (sibs.length > 0) return true;
    }
    if (pcs.display.includes('grid')) {
      const cols = pcs.gridTemplateColumns.split(' ').filter(Boolean);
      if (cols.length > 1) return true;
    }
    const r = el.getBoundingClientRect();
    for (const sib of Array.from(parent.children)) {
      if (sib === el || !isVisible(sib) || isChrome(sib)) continue;
      const scs = getComputedStyle(sib);
      if (scs.position === 'absolute' || scs.position === 'fixed') continue;
      const sr = sib.getBoundingClientRect();
      const yOverlap = Math.min(r.bottom, sr.bottom) - Math.max(r.top, sr.top);
      const xSeparate = sr.left >= r.right - 8 || sr.right <= r.left + 8;
      if (yOverlap > 12 && xSeparate) return true;
    }
    return false;
  };

  const hasVerticalSiblingOverlap = (el) => {
    const parent = el.parentElement;
    if (!parent) return false;
    const r = el.getBoundingClientRect();
    for (const sib of Array.from(parent.children)) {
      if (sib === el || !isVisible(sib) || isChrome(sib)) continue;
      const scs = getComputedStyle(sib);
      if (scs.position === 'absolute' || scs.position === 'fixed') continue;
      const sr = sib.getBoundingClientRect();
      const xOverlap = Math.min(r.right, sr.right) - Math.max(r.left, sr.left);
      const yOverlap = Math.min(r.bottom, sr.bottom) - Math.max(r.top, sr.top);
      if (xOverlap > 8 && yOverlap > 4) return true;
    }
    return false;
  };

  /** Mode 1: Classic Dakwah templates using [data-box] & [data-fit]. */
  const textClips = (root, scope) => {
    const bounds = root.getBoundingClientRect();
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.textContent.trim() || isChrome(node.parentElement) || !isVisible(node.parentElement)) continue;
      const range = document.createRange(); range.selectNodeContents(node);
      for (const r of Array.from(range.getClientRects())) {
        if (r.left < bounds.left - 2 || r.right > bounds.right + 2 || r.top < bounds.top - 2 || r.bottom > bounds.bottom + 2) return true;
        let parent = node.parentElement;
        while (parent && parent !== root) {
          const cs = getComputedStyle(parent), p = parent.getBoundingClientRect();
          if ((/hidden|clip|auto|scroll/.test(cs.overflowX) && (r.left < p.left - 2 || r.right > p.right + 2)) ||
              (/hidden|clip|auto|scroll/.test(cs.overflowY) && (r.top < p.top - 2 || r.bottom > p.bottom + 2))) return true;
          parent = parent.parentElement;
        }
      }
    }
    return false;
  };

  const fitClassicDakwah = () => {
    document.querySelectorAll('section.slide').forEach((slide) => {
      if (slide.classList.contains('tv-cta-clean')) return;
      const box = slide.querySelector('[data-box]');
      if (!box) return;
      const items = Array.from(box.querySelectorAll('[data-fit]'));
      if (!items.length) return;

      items.forEach((el) => saveBaseline(el));
      restoreBaseline(box);

      const isTall = slide.clientHeight >= 1700;
      const isEditorial =
        slide.classList.contains('pos-center') ||
        slide.classList.contains('tv-dalil-frame') ||
        slide.classList.contains('tv-ulama-quote') ||
        slide.classList.contains('tv-split-top') ||
        slide.classList.contains('tv-editorial-left') ||
        slide.classList.contains('tv-pullquote-bar') ||
        slide.classList.contains('tv-hero');
      const targetFill = isEditorial ? 0.78 : 0.64;
      const itemClips = (el) => el.scrollWidth > el.clientWidth + 2 || textClips(box, el) || textClips(slide, el);

      const capFor = (el) => {
        const orig = px(el.dataset.afOrigFs || getComputedStyle(el).fontSize);
        let roleMax = 42;
        if (el.classList.contains('headline')) roleMax = isTall ? 164 : 148;
        else if (el.classList.contains('arabic')) roleMax = 72;
        else if (el.classList.contains('body') || el.classList.contains('translation')) roleMax = 46;
        else if (el.classList.contains('sub')) roleMax = 34;
        return Math.min(roleMax, Math.round(orig * 1.42));
      };

      // Grow phase when content leaves slack below targetFill
      let growGuard = 0;
      while (contentFillRatio(box) < targetFill && growGuard < 40) {
        const snapshot = items.map((el) => px(getComputedStyle(el).fontSize));
        let changed = false;
        for (let i = 0; i < items.length; i++) {
          const el = items[i];
          const cur = snapshot[i];
          const max = capFor(el);
          if (cur < max) {
            const step = el.classList.contains('headline') ? 3 : 1.5;
            el.style.fontSize = Math.min(max, cur + step) + 'px';
            changed = true;
          }
        }
        if (!changed) break;

        const overflowed =
          box.scrollHeight > box.clientHeight + 1 ||
          items.some(itemClips);
        if (overflowed) {
          for (let i = 0; i < items.length; i++) {
            items[i].style.fontSize = snapshot[i] + 'px';
          }
          break;
        }
        growGuard++;
      }

      // Shrink phase: guarantee zero clipping
      let shrinkGuard = 0;
      while ((box.scrollHeight > box.clientHeight + 2 || items.some(itemClips)) && shrinkGuard < 180) {
        let changed = false;
        const targets = box.scrollHeight > box.clientHeight + 2 ? items : items.filter(itemClips);
        for (const el of targets) {
          const size = px(getComputedStyle(el).fontSize);
          const min = px(el.dataset.min || '18');
          if (size > min) {
            el.style.fontSize = Math.max(min, size - 2) + 'px';
            changed = true;
          }
        }
        if (!changed) break;
        shrinkGuard++;
      }
    });
  };

  /** Check whether element directly contains meaningful text (no block children). */
  const isLeafText = (el) => {
    if (!el || el.nodeType !== 1 || isChrome(el) || !isVisible(el)) return false;
    for (const ch of Array.from(el.children)) {
      if (BLOCK_TAGS.has(ch.tagName)) return false;
    }
    const text = (el.textContent || '').trim();
    return text.length > 0;
  };

  /** Mode 2: Hybrid AI Vision posters (.kj-canvas & .dv-slide:not(.dv-cta-clean)). */
  const fitVisionPosters = () => {
    const canvases = document.querySelectorAll('.kj-canvas, .dv-slide:not(.dv-cta-clean)');
    canvases.forEach((canvas) => {
      restoreBaseline(canvas);

      const canvasW = canvas.clientWidth || 1080;
      const canvasH = canvas.clientHeight || 1350;
      const isTall = canvasH >= 1700;

      // Locate hero element (h1 or prominent h2)
      let hero = canvas.querySelector('h1');
      if (!hero || isChrome(hero) || !isVisible(hero)) {
        hero = Array.from(canvas.querySelectorAll('h2')).find(
          (el) => !isChrome(el) && isVisible(el) && px(getComputedStyle(el).fontSize) >= 42,
        ) || null;
      }

      // 2A. Widen timid hero container & scale hero upward
      if (hero && !isChrome(hero) && isVisible(hero)) {
        saveBaseline(hero);
        const origHeroFs = px(hero.dataset.afOrigFs || getComputedStyle(hero).fontSize);

        // Check max-width on hero and its direct column parent if overly cramped
        const candidates = [hero];
        const heroParent = hero.parentElement;
        if (heroParent && heroParent !== canvas && !isChrome(heroParent)) {
          candidates.push(heroParent);
        }
        for (const target of candidates) {
          saveBaseline(target);
          const cs = getComputedStyle(target);
          const mw = cs.maxWidth;
          const mwNum = mw && mw !== 'none' ? (mw.endsWith('%') ? (px(mw) / 100) * canvasW : px(mw)) : canvasW;
          const actualW = target.getBoundingClientRect().width;
          if ((mwNum < canvasW * 0.78 || actualW < canvasW * 0.62) && !hasHorizontalSibling(target)) {
            const prevMw = target.style.maxWidth;
            target.style.maxWidth = '92%';
            if (hasOverflow(canvas, target) || hasVerticalSiblingOverlap(target)) {
              target.style.maxWidth = prevMw;
            }
          }
        }

        const heroTextLen = (hero.textContent || '').trim().length;
        const rawCeiling =
          heroTextLen <= 18
            ? isTall ? 164 : 144
            : heroTextLen <= 32
              ? isTall ? 140 : 122
              : heroTextLen <= 48
                ? isTall ? 116 : 102
                : isTall ? 96 : 86;
        const heroMax = Math.min(rawCeiling, Math.round(origHeroFs * 1.55));

        let step = 0;
        let curFs = px(getComputedStyle(hero).fontSize);
        while (curFs < heroMax && step < 35) {
          const prevFs = hero.style.fontSize;
          const nextFs = Math.min(heroMax, curFs + 3);
          hero.style.fontSize = nextFs + 'px';
          if (
            hasOverflow(canvas, hero) ||
            hero.scrollWidth > hero.clientWidth + 2 ||
            hasVerticalSiblingOverlap(hero)
          ) {
            hero.style.fontSize = prevFs;
            break;
          }
          curFs = nextFs;
          step++;
        }
      }

      // Gather eligible leaf-text elements (excluding hero and chrome)
      const allLeaves = Array.from(canvas.querySelectorAll('h2,h3,h4,p,li,div,span')).filter((el) => {
        if (el === hero || (hero && hero.contains(el))) return false;
        if (!isLeafText(el)) return false;
        const fs = px(getComputedStyle(el).fontSize);
        return fs >= 12 && fs <= 54;
      });
      allLeaves.forEach((el) => saveBaseline(el));

      const leafCap = (el) => {
        const orig = px(el.dataset.afOrigFs || getComputedStyle(el).fontSize);
        const isArab = el.classList.contains('kj-arab') || el.classList.contains('dv-arab') || Boolean(el.closest('.kj-arab,.dv-arab'));
        const roleMax = isArab
          ? 66
          : orig >= 28
            ? 52
            : orig >= 16
              ? 36
              : 22;
        return Math.min(roleMax, orig * 1.32);
      };

      const growGroup = (els, container, targetFill, multCap) => {
        if (!els.length || !container) return;
        let pass = 0;
        while (contentFillRatio(container) < targetFill && pass < 14) {
          const prevSizes = els.map((el) => ({ el, inline: el.style.fontSize, cs: px(getComputedStyle(el).fontSize) }));
          let changed = false;
          for (const item of prevSizes) {
            const orig = px(item.el.dataset.afOrigFs || item.cs);
            const cap = Math.min(leafCap(item.el), orig * multCap);
            if (item.cs < cap - 0.3) {
              const next = Math.min(cap, item.cs * 1.04);
              item.el.style.fontSize = next.toFixed(1) + 'px';
              changed = true;
            }
          }
          if (!changed) break;

          const nowrapClip = prevSizes.some(({ el }) => {
            const c = getComputedStyle(el);
            return c.whiteSpace === 'nowrap' && el.scrollWidth > el.clientWidth + 2;
          });
          if (nowrapClip || hasOverflow(canvas, container) || container.scrollHeight > container.clientHeight + 2) {
            for (const { el, inline } of prevSizes) el.style.fontSize = inline;
            break;
          }
          pass++;
        }
      };

      // 2B-1. Grow inner card text if cards have slack
      const cards = Array.from(canvas.querySelectorAll('section,div,article,aside')).filter((box) => {
        if (box === canvas || isChrome(box) || !isVisible(box)) return false;
        if (box.clientHeight < 110 || box.clientWidth < 240) return false;
        const cs = getComputedStyle(box);
        if (cs.position === 'absolute' && (box.matches(BG_SEL) || (box.clientWidth >= canvasW * 0.98 && box.clientHeight >= canvasH * 0.95))) {
          return false;
        }
        const bg = cs.backgroundColor;
        const hasBg = Boolean(bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent');
        const hasRadius = cs.borderRadius && cs.borderRadius !== '0px';
        const hasBlur = cs.backdropFilter && cs.backdropFilter !== 'none';
        return hasBg || hasRadius || hasBlur;
      });

      const grownInCard = new Set();
      cards.forEach((card) => {
        const cardLeaves = allLeaves.filter((el) => card.contains(el));
        if (!cardLeaves.length) return;
        cardLeaves.forEach((el) => grownInCard.add(el));
        if (contentFillRatio(card) < 0.74) {
          growGroup(cardLeaves, card, 0.74, 1.32);
        }
      });

      // 2B-2. Grow non-card body/meta elements inside main flow wrapper
      const mainWrap = Array.from(canvas.children).find((c) => {
        if (isChrome(c) || !isVisible(c) || c.matches(BG_SEL)) return false;
        return c.clientHeight >= canvasH * 0.55;
      }) || canvas;

      const freeLeaves = allLeaves.filter((el) => !grownInCard.has(el));
      if (freeLeaves.length && contentFillRatio(mainWrap) < 0.72) {
        growGroup(freeLeaves, mainWrap, 0.72, 1.28);
      }

      // 2C. Universal overflow safety shrink
      const allTextTargets = [];
      if (hero && !isChrome(hero) && isVisible(hero)) allTextTargets.push(hero);
      for (const el of allLeaves) allTextTargets.push(el);

      const floorFor = (el) => {
        if (el === hero) return 38;
        const isArab = el.classList.contains('kj-arab') || el.classList.contains('dv-arab') || Boolean(el.closest('.kj-arab,.dv-arab'));
        if (isArab) return 26;
        const orig = px(el.dataset.afOrigFs || getComputedStyle(el).fontSize);
        return orig >= 18 ? 15 : 11;
      };

      let shrinkStep = 0;
      while (shrinkStep < 50) {
        const clippingBox = cards.find((c) => c.scrollHeight > c.clientHeight + 2 || c.scrollWidth > c.clientWidth + 2);
        const canvasOver = hasOverflow(canvas, canvas);
        if (!canvasOver && !clippingBox) break;

        const targets = clippingBox
          ? allTextTargets.filter((el) => clippingBox.contains(el))
          : allTextTargets;
        if (!targets.length) break;

        let changed = false;
        for (const el of targets) {
          const cur = px(getComputedStyle(el).fontSize);
          const min = floorFor(el);
          if (cur > min + 0.3) {
            el.style.fontSize = Math.max(min, cur * 0.95).toFixed(1) + 'px';
            changed = true;
          }
        }
        if (!changed) break;
        shrinkStep++;
      }
    });
  };

  const runAll = () => {
    fitClassicDakwah();
    fitVisionPosters();
  };

  window.__attAutoFit = runAll;

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => requestAnimationFrame(runAll));
  } else {
    requestAnimationFrame(runAll);
  }
})();
`;
