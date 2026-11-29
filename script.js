/* ==========================================================================
   TẾT NGUYÊN ĐÁN — KEYNOTE MAGIC MOVE & FLIP CROSS-SLIDE MORPH ENGINE
   ========================================================================== */

(() => {
  'use strict';

  const deckEl = document.getElementById('deck');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const progressDotsEl = document.getElementById('progress-dots');
  const slideCounterEl = document.getElementById('slide-counter');
  const topProgressFill = document.getElementById('top-progress-fill');
  const transitionShimmer = document.getElementById('transition-shimmer');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const btnFullscreen = document.getElementById('btn-fullscreen');

  // Persistent Cross-Slide Morph Scene Actors (PowerPoint Morph / Keynote Magic Move)
  const morphStage = document.getElementById('morph-stage');
  const actorBackdrop = document.getElementById('actor-backdrop');
  const actorRingLg = document.getElementById('actor-ring-lg');
  const actorRingSm = document.getElementById('actor-ring-sm');
  const actorFlower = document.getElementById('actor-flower');
  const actorDot = document.getElementById('actor-dot');

  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;

  const FLIP_DURATION = 820;
  const FLIP_OUT_DURATION = 400;
  const FLIP_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  /* ------------------------------------------------------------------------
     1. PERSISTENT SCENE ACTORS — GPU-COMPOSITED MORPH KEYFRAMES (11 SLIDES)
     All coordinates resolve to exact pixels + 4-corner px border-radius +
     translate3d/rotate so forward & backward transitions are 100% jitter-free.
     ------------------------------------------------------------------------ */
  function measureTopBannerHeight(slideIdx, fallback = 148) {
    const slide = slides[slideIdx];
    if (!slide) return fallback;
    const banner = slide.querySelector('.gold-top-banner');
    if (!banner) return fallback;
    const h = Math.round(banner.getBoundingClientRect().height);
    return h >= 90 && h <= 240 ? h : fallback;
  }

  function resolveMorphKeyframes(vw, vh) {
    const bannerH3 = measureTopBannerHeight(2, 148);
    const bannerH4 = measureTopBannerHeight(3, 148);

    return [
      // Slide 1: Cover — Gold backdrop tucked as subtle organic arc on bottom-left; flower & rings frame corners
      {
        backdrop: { x: -0.06 * vw, y: 0.76 * vh, w: 0.48 * vw, h: 0.30 * vh, radius: '260px 280px 0px 0px', rotate: -10, opacity: 0.14 },
        ringLg:   { x: -120, y: -120, w: 320, h: 320, rotate: 0, opacity: 0.5, border: 'rgba(217,155,0,0.4)' },
        ringSm:   { x: 0.34 * vw, y: 0.78 * vh, w: 130, h: 130, rotate: 0, opacity: 0.45, border: 'rgba(217,155,0,0.45)' },
        flower:   { x: 0.36 * vw, y: 0.12 * vh, w: 58, h: 58, rotate: 0, opacity: 0.25, color: '#C48900' },
        dot:      { x: 0.03 * vw, y: 0.82 * vh, w: 18, h: 18, rotate: 0, opacity: 0.85 }
      },
      // Slide 2: When Is Tết? — Backdrop EXPANDS to full sunny Marigold Gold canvas
      {
        backdrop: { x: 0, y: 0, w: vw, h: vh, radius: '0px 0px 0px 0px', rotate: 0, opacity: 1 },
        ringLg:   { x: -110, y: -110, w: 380, h: 380, rotate: 45, opacity: 0.55, border: 'rgba(255,250,238,0.52)' },
        ringSm:   { x: 0.84 * vw, y: 0.74 * vh, w: 240, h: 240, rotate: 90, opacity: 0.48, border: 'rgba(255,250,238,0.48)' },
        flower:   { x: 0.35 * vw, y: 0.74 * vh, w: 76, h: 76, rotate: 45, opacity: 0.28, color: '#FFFDF8' },
        dot:      { x: 0.41 * vw, y: 0.15 * vh, w: 16, h: 16, rotate: 45, opacity: 0.85 }
      },
      // Slide 3: When Is It Celebrated? — Backdrop MORPHS UPWARD into Rounded Top Marigold Banner
      {
        backdrop: { x: 0, y: 0, w: vw, h: bannerH3, radius: '0px 0px 38px 38px', rotate: 0, opacity: 1 },
        ringLg:   { x: 0.78 * vw, y: -110, w: 320, h: 320, rotate: 110, opacity: 0.45, border: 'rgba(255,250,238,0.55)' },
        ringSm:   { x: -60, y: 0.72 * vh, w: 220, h: 220, rotate: 160, opacity: 0.4, border: 'rgba(217,155,0,0.4)' },
        flower:   { x: 0.88 * vw, y: 38, w: 68, h: 68, rotate: 90, opacity: 0.55, color: '#FFFDF8' },
        dot:      { x: 0.92 * vw, y: 0.82 * vh, w: 20, h: 20, rotate: 90, opacity: 0.8 }
      },
      // Slide 4: Deep Meaning — Banner stays anchored in continuity; rings & flower orbit smoothly
      {
        backdrop: { x: 0, y: 0, w: vw, h: bannerH4, radius: '0px 0px 38px 38px', rotate: 0, opacity: 1 },
        ringLg:   { x: 0.80 * vw, y: 0.62 * vh, w: 340, h: 340, rotate: 185, opacity: 0.35, border: 'rgba(217,155,0,0.38)' },
        ringSm:   { x: 0.68 * vw, y: -70, w: 180, h: 180, rotate: 225, opacity: 0.5, border: 'rgba(255,250,238,0.55)' },
        flower:   { x: 0.85 * vw, y: 36, w: 74, h: 74, rotate: 180, opacity: 0.6, color: '#FFFDF8' },
        dot:      { x: 0.04 * vw, y: 0.76 * vh, w: 16, h: 16, rotate: 180, opacity: 0.75 }
      },
      // Slide 5: Preparations (3 Photo Cards) — Backdrop SWEEPS DOWN to fill entire Gold canvas
      {
        backdrop: { x: 0, y: 0, w: vw, h: vh, radius: '0px 0px 0px 0px', rotate: 0, opacity: 1 },
        ringLg:   { x: 0.78 * vw, y: -120, w: 380, h: 380, rotate: 255, opacity: 0.5, border: 'rgba(255,250,238,0.48)' },
        ringSm:   { x: -80, y: 0.76 * vh, w: 240, h: 240, rotate: 300, opacity: 0.45, border: 'rgba(255,250,238,0.46)' },
        flower:   { x: 0.46 * vw, y: 0.04 * vh, w: 56, h: 56, rotate: 225, opacity: 0.3, color: '#FFFDF8' },
        dot:      { x: 0.96 * vw, y: 0.055 * vh, w: 18, h: 18, rotate: 240, opacity: 0.9 }
      },
      // Slide 6: New Year's Eve Fireworks — Backdrop tucks beneath the curved panel while Fireworks bloom
      {
        backdrop: { x: -0.10 * vw, y: 0.55 * vh, w: 0.56 * vw, h: 0.55 * vh, radius: '0px 180px 0px 0px', rotate: 0, opacity: 0.9 },
        ringLg:   { x: 0.38 * vw, y: 0.38 * vh, w: 260, h: 260, rotate: 310, opacity: 0.25, border: 'rgba(240,180,24,0.5)' },
        ringSm:   { x: 0.84 * vw, y: 0.06 * vh, w: 140, h: 140, rotate: 350, opacity: 0.3, border: 'rgba(240,180,24,0.45)' },
        flower:   { x: 0.04 * vw, y: 0.48 * vh, w: 54, h: 54, rotate: 270, opacity: 0.25, color: '#E4A300' },
        dot:      { x: 0.48 * vw, y: 0.86 * vh, w: 16, h: 16, rotate: 300, opacity: 0.85 }
      },
      // Slide 7: Traditional Foods — Backdrop morphs into sleek Top Golden Accent Ribbon cradling Food Photo
      {
        backdrop: { x: 0.12 * vw, y: 0, w: 0.76 * vw, h: 28, radius: '0px 0px 22px 22px', rotate: 0, opacity: 0.95 },
        ringLg:   { x: -130, y: 0.16 * vh, w: 300, h: 300, rotate: 360, opacity: 0.42, border: 'rgba(217,155,0,0.4)' },
        ringSm:   { x: 0.86 * vw, y: 0.20 * vh, w: 220, h: 220, rotate: 410, opacity: 0.38, border: 'rgba(217,155,0,0.38)' },
        flower:   { x: 0.92 * vw, y: 0.76 * vh, w: 64, h: 64, rotate: 315, opacity: 0.28, color: '#C48900' },
        dot:      { x: 0.04 * vw, y: 0.14 * vh, w: 18, h: 18, rotate: 360, opacity: 0.85 }
      },
      // Slide 8: Traditional Attire (Áo Dài) — Backdrop EXPANDS smoothly into Full Marigold Gold canvas
      {
        backdrop: { x: 0, y: 0, w: vw, h: vh, radius: '0px 0px 0px 0px', rotate: 0, opacity: 1 },
        ringLg:   { x: -120, y: 0.62 * vh, w: 400, h: 400, rotate: 420, opacity: 0.52, border: 'rgba(255,250,238,0.48)' },
        ringSm:   { x: 0.84 * vw, y: -70, w: 250, h: 250, rotate: 470, opacity: 0.45, border: 'rgba(255,250,238,0.45)' },
        flower:   { x: 0.38 * vw, y: 0.08 * vh, w: 66, h: 66, rotate: 360, opacity: 0.3, color: '#FFFDF8' },
        dot:      { x: 0.44 * vw, y: 0.84 * vh, w: 20, h: 20, rotate: 420, opacity: 0.9 }
      },
      // Slide 9: Lucky Money (Lì Xì) — Backdrop MORPHS & SHRINKS to right side as warm golden halo
      {
        backdrop: { x: 0.54 * vw, y: 0.12 * vh, w: 0.42 * vw, h: 0.74 * vh, radius: '36px 36px 36px 36px', rotate: 2, opacity: 0.22 },
        ringLg:   { x: 0.74 * vw, y: -110, w: 360, h: 360, rotate: 485, opacity: 0.45, border: 'rgba(217,155,0,0.42)' },
        ringSm:   { x: -70, y: 0.76 * vh, w: 200, h: 200, rotate: 530, opacity: 0.38, border: 'rgba(217,155,0,0.38)' },
        flower:   { x: 0.46 * vw, y: 0.08 * vh, w: 58, h: 58, rotate: 405, opacity: 0.26, color: '#C48900' },
        dot:      { x: 0.48 * vw, y: 0.86 * vh, w: 16, h: 16, rotate: 480, opacity: 0.85 }
      },
      // Slide 10: Folk Games — Backdrop EXPANDS seamlessly back into Full Marigold Gold Gallery Stage
      {
        backdrop: { x: 0, y: 0, w: vw, h: vh, radius: '0px 0px 0px 0px', rotate: 0, opacity: 1 },
        ringLg:   { x: -110, y: 0.64 * vh, w: 380, h: 380, rotate: 545, opacity: 0.5, border: 'rgba(255,250,238,0.48)' },
        ringSm:   { x: 0.84 * vw, y: -60, w: 230, h: 230, rotate: 590, opacity: 0.45, border: 'rgba(255,250,238,0.45)' },
        flower:   { x: 0.90 * vw, y: 0.78 * vh, w: 70, h: 70, rotate: 450, opacity: 0.32, color: '#FFFDF8' },
        dot:      { x: 0.025 * vw, y: 0.86 * vh, w: 18, h: 18, rotate: 540, opacity: 0.9 }
      },
      // Slide 11: Thank You — Backdrop SHRINKS to a serene centered circular golden halo; flower glides into crown position
      {
        backdrop: { x: vw / 2 - 210, y: vh / 2 - 210, w: 420, h: 420, radius: '210px 210px 210px 210px', rotate: 45, opacity: 0.13 },
        ringLg:   { x: -120, y: -120, w: 440, h: 440, rotate: 630, opacity: 0.42, border: 'rgba(217,155,0,0.4)' },
        ringSm:   { x: vw - 320, y: vh - 320, w: 440, h: 440, rotate: 680, opacity: 0.42, border: 'rgba(217,155,0,0.4)' },
        flower:   { x: vw / 2 - 26, y: 0.085 * vh, w: 52, h: 52, rotate: 540, opacity: 0.18, color: '#C48900' },
        dot:      { x: vw / 2 - 7, y: 0.86 * vh, w: 14, h: 14, rotate: 630, opacity: 0.75 }
      }
    ];
  }

  function applyActorBox(el, cfg, extra) {
    if (!el || !cfg) return;
    el.style.width = `${Math.round(cfg.w)}px`;
    el.style.height = `${Math.round(cfg.h)}px`;
    el.style.transform = `translate3d(${Math.round(cfg.x)}px, ${Math.round(cfg.y)}px, 0) rotate(${cfg.rotate}deg)`;
    el.style.opacity = String(cfg.opacity);
    if (cfg.radius) el.style.borderRadius = cfg.radius;
    if (extra) extra(el, cfg);
  }

  function applyMorphKeyframe(idx, instant = false) {
    const keyframes = resolveMorphKeyframes(window.innerWidth, window.innerHeight);
    const kf = keyframes[idx] || keyframes[0];

    if (instant && morphStage) {
      morphStage.classList.add('morph-instant');
    }

    applyActorBox(actorBackdrop, kf.backdrop);
    applyActorBox(actorRingLg, kf.ringLg, (el, c) => { el.style.borderColor = c.border; });
    applyActorBox(actorRingSm, kf.ringSm, (el, c) => { el.style.borderColor = c.border; });
    applyActorBox(actorFlower, kf.flower, (el, c) => { el.style.color = c.color; });
    applyActorBox(actorDot, kf.dot);

    if (instant && morphStage) {
      void morphStage.offsetWidth;
      morphStage.classList.remove('morph-instant');
    }
  }

  /* ------------------------------------------------------------------------
     2. TRUE FLIP CROSS-SLIDE MORPH ENGINE ([data-morph-id])
     Measures exact First → Last bounding rects across adjacent slides and
     smoothly animates matching elements (0.82s cubic-bezier(0.22, 1, 0.36, 1))
     with zero distortion, zero race conditions, and clean cancellation.
     ------------------------------------------------------------------------ */
  let morphGeneration = 0;
  let activeMorphAnimations = [];
  let activeMorphRestores = [];
  let morphCleanupTimer = null;

  function cancelActiveMorphs() {
    morphGeneration += 1;
    if (morphCleanupTimer) {
      clearTimeout(morphCleanupTimer);
      morphCleanupTimer = null;
    }
    for (const anim of activeMorphAnimations) {
      try { anim.cancel(); } catch (_) {}
    }
    activeMorphAnimations = [];

    for (const restore of activeMorphRestores) {
      try { restore(); } catch (_) {}
    }
    activeMorphRestores = [];

    slides.forEach(s => s.classList.remove('has-morph', 'morph-measuring'));
  }

  function getMorphMap(slide) {
    const map = new Map();
    if (!slide) return map;
    slide.querySelectorAll('[data-morph-id]').forEach(el => {
      const id = el.dataset.morphId;
      if (id && !map.has(id)) {
        map.set(id, el);
      }
    });
    return map;
  }

  function measureMorphEntries(slide, idFilter, useMeasureClass) {
    const entries = new Map();
    const map = getMorphMap(slide);
    if (map.size === 0) return entries;

    if (useMeasureClass) {
      slide.classList.add('morph-measuring');
      void slide.offsetWidth;
    }

    for (const [id, el] of map.entries()) {
      if (idFilter && !idFilter.has(id)) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) continue;
      const cs = window.getComputedStyle(el);
      entries.set(id, {
        el,
        rect,
        textAlign: cs.textAlign,
        fontSize: parseFloat(cs.fontSize) || 16
      });
    }

    if (useMeasureClass) {
      slide.classList.remove('morph-measuring');
    }

    return entries;
  }

  function isTransparentBg(bg) {
    if (!bg || bg === 'transparent') return true;
    const m = bg.match(/rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(?:,\s*([0-9.]+)\s*)?\)/);
    if (!m) return false;
    return m[1] !== undefined && parseFloat(m[1]) <= 0.02;
  }

  function unlockTransparentRevealAncestors(slide, el, restores) {
    let parent = el.parentElement;
    while (parent && parent !== slide) {
      if (
        (parent.classList.contains('reveal') ||
          parent.classList.contains('reveal-pop') ||
          parent.classList.contains('gallery-card')) &&
        !parent.classList.contains('curved-cream-panel')
      ) {
        const cs = window.getComputedStyle(parent);
        if (isTransparentBg(cs.backgroundColor) && cs.backgroundImage === 'none') {
          const ancestor = parent;
          ancestor.classList.add('morph-ancestor-instant');
          restores.push(() => ancestor.classList.remove('morph-ancestor-instant'));
        }
      }
      parent = parent.parentElement;
    }
  }

  function runFlipCrossSlideMorph(prevSlide, nextSlide, fromEntries, toEntries, isForward) {
    if (prefersReducedMotion || typeof Element.prototype.animate !== 'function') {
      return false;
    }

    const rawPairs = [];
    for (const [id, to] of toEntries.entries()) {
      const from = fromEntries.get(id);
      if (from) rawPairs.push({ id, from, to });
    }
    if (rawPairs.length === 0) return false;

    // Exclude any matched pair nested inside another matched pair on either slide
    // to prevent double-compounded transforms (e.g. Slide 7 title badge inside hero-frame)
    const pairs = rawPairs.filter(p =>
      !rawPairs.some(other =>
        other !== p &&
        (other.from.el.contains(p.from.el) || other.to.el.contains(p.to.el))
      )
    );
    if (pairs.length === 0) return false;

    const gen = morphGeneration;
    prevSlide.classList.add('has-morph');
    nextSlide.classList.add('has-morph');

    const animations = [];
    const restores = [];

    for (const { id, from, to } of pairs) {
      const fromEl = from.el;
      const toEl = to.el;

      const fromCx = from.rect.left + from.rect.width / 2;
      const fromCy = from.rect.top + from.rect.height / 2;
      const toCx = to.rect.left + to.rect.width / 2;
      const toCy = to.rect.top + to.rect.height / 2;

      const dx = fromCx - toCx;
      const dy = fromCy - toCy;
      const tlDx = from.rect.left - to.rect.left;
      const tlDy = from.rect.top - to.rect.top;

      const isTinyMove =
        Math.abs(dx) < 3 &&
        Math.abs(dy) < 3 &&
        Math.abs(from.rect.width - to.rect.width) < 8 &&
        Math.abs(from.rect.height - to.rect.height) < 8;

      const isFrame = /frame|photo|media|card|stage|cover/i.test(id);
      const isEmblem = /emblem|badge|icon|flower|logo/i.test(id);

      // Ensure transparent .reveal ancestors don't delay or offset the morphed target
      unlockTransparentRevealAncestors(nextSlide, toEl, restores);

      const prevToOrigin = toEl.style.transformOrigin;
      const prevFromOrigin = fromEl.style.transformOrigin;

      toEl.classList.add('morph-flip-active');
      fromEl.classList.add('morph-source-active');

      restores.push(() => {
        toEl.classList.remove('morph-flip-active');
        fromEl.classList.remove('morph-source-active');
        toEl.style.transformOrigin = prevToOrigin;
        fromEl.style.transformOrigin = prevFromOrigin;
      });

      let inKeyframes;
      let outKeyframes;
      let inDuration = FLIP_DURATION;
      let outDuration = FLIP_OUT_DURATION;

      if (isTinyMove) {
        // Same anchor position across adjacent slides (e.g. Slide 3 → Slide 4 banner):
        // silky micro-glide cross-dissolve so continuity feels effortless
        const nudge = isForward ? 26 : -26;
        toEl.style.transformOrigin = 'center center';
        fromEl.style.transformOrigin = 'center center';
        inDuration = 660;
        outDuration = 340;
        inKeyframes = [
          { transform: `translate3d(${nudge}px, 0, 0)`, opacity: 0.08 },
          { opacity: 1, offset: 0.42 },
          { transform: 'translate3d(0, 0, 0)', opacity: 1 }
        ];
        outKeyframes = [
          { transform: 'translate3d(0, 0, 0)', opacity: 1 },
          { transform: `translate3d(${-nudge}px, 0, 0)`, opacity: 0 }
        ];
      } else if (isFrame) {
        // Photo/media showcase frame: full position + dual-axis scale morph
        const sx = clamp(from.rect.width / to.rect.width, 0.36, 2.35);
        const sy = clamp(from.rect.height / to.rect.height, 0.36, 2.35);
        toEl.style.transformOrigin = 'center center';
        fromEl.style.transformOrigin = 'center center';
        inKeyframes = [
          { transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`, opacity: 0.22 },
          { opacity: 1, offset: 0.36 },
          { transform: 'translate3d(0, 0, 0) scale(1, 1)', opacity: 1 }
        ];
        outKeyframes = [
          { transform: 'translate3d(0, 0, 0) scale(1, 1)', opacity: 1 },
          { transform: `translate3d(${(-dx * 0.72).toFixed(1)}px, ${(-dy * 0.72).toFixed(1)}px, 0) scale(${clamp(1 / sx, 0.45, 2.1).toFixed(3)}, ${clamp(1 / sy, 0.45, 2.1).toFixed(3)})`, opacity: 0 }
        ];
      } else if (isEmblem) {
        // Circular/floral brand emblem: uniform scale + subtle ceremonial blossom twist
        const s = clamp(from.rect.width / to.rect.width, 0.42, 2.4);
        const spin = isForward ? -26 : 26;
        toEl.style.transformOrigin = 'center center';
        fromEl.style.transformOrigin = 'center center';
        inKeyframes = [
          { transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${s.toFixed(3)}) rotate(${spin}deg)`, opacity: 0.16 },
          { opacity: 1, offset: 0.32 },
          { transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)', opacity: 1 }
        ];
        outKeyframes = [
          { transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)', opacity: 1 },
          { transform: `translate3d(${(-dx * 0.75).toFixed(1)}px, ${(-dy * 0.75).toFixed(1)}px, 0) scale(${clamp(1 / s, 0.45, 2.2).toFixed(3)}) rotate(${-spin}deg)`, opacity: 0 }
        ];
      } else {
        // Typography / Kickers / Titles: uniform font-ratio scale so letters NEVER squish
        const fontRatio = from.fontSize / to.fontSize;
        const sizeRatio = Math.sqrt((from.rect.width * from.rect.height) / (to.rect.width * to.rect.height));
        const s = clamp(Number.isFinite(fontRatio) ? (fontRatio * 0.65 + sizeRatio * 0.35) : sizeRatio, 0.76, 1.32);
        const invS = clamp(1 / s, 0.76, 1.32);

        const useCenter = from.textAlign === 'center' || to.textAlign === 'center';
        const mx = useCenter ? dx : tlDx;
        const my = useCenter ? dy : tlDy;
        const origin = useCenter ? 'center center' : 'left top';

        toEl.style.transformOrigin = origin;
        fromEl.style.transformOrigin = origin;

        inKeyframes = [
          { transform: `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0) scale(${s.toFixed(3)})`, opacity: 0.06 },
          { opacity: 1, offset: 0.38 },
          { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 }
        ];
        outKeyframes = [
          { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
          { transform: `translate3d(${(-mx * 0.62).toFixed(1)}px, ${(-my * 0.62).toFixed(1)}px, 0) scale(${invS.toFixed(3)})`, opacity: 0 }
        ];
      }

      const inAnim = toEl.animate(inKeyframes, {
        duration: inDuration,
        easing: FLIP_EASING,
        fill: 'none'
      });

      const outAnim = fromEl.animate(outKeyframes, {
        duration: outDuration,
        easing: FLIP_EASING,
        fill: 'forwards'
      });

      animations.push(inAnim, outAnim);
    }

    activeMorphAnimations = animations;
    activeMorphRestores = restores;

    const finalize = () => {
      if (gen !== morphGeneration) return;
      if (morphCleanupTimer) {
        clearTimeout(morphCleanupTimer);
        morphCleanupTimer = null;
      }
      for (const anim of activeMorphAnimations) {
        try { anim.cancel(); } catch (_) {}
      }
      activeMorphAnimations = [];
      for (const restore of activeMorphRestores) {
        try { restore(); } catch (_) {}
      }
      activeMorphRestores = [];
      prevSlide.classList.remove('has-morph');
      nextSlide.classList.remove('has-morph');
    };

    Promise.allSettled(animations.map(a => a.finished)).then(finalize);
    morphCleanupTimer = setTimeout(finalize, FLIP_DURATION + 120);

    return true;
  }

  /* ------------------------------------------------------------------------
     3. NAVIGATION STATE, PROGRESS DOTS & TRANSITION CHOREOGRAPHY
     ------------------------------------------------------------------------ */
  let currentIndex = -1;
  let transitionTimer = null;
  let wheelLocked = false;

  function buildProgressDots() {
    if (!progressDotsEl) return;
    progressDotsEl.innerHTML = '';
    slides.forEach((_, idx) => {
      const btn = document.createElement('button');
      btn.className = 'p-dot' + (idx === 0 ? ' active' : '');
      btn.setAttribute('aria-label', `Slide ${idx + 1}`);
      btn.addEventListener('click', e => {
        e.stopPropagation();
        goToSlide(idx);
      });
      progressDotsEl.appendChild(btn);
    });
  }

  function triggerSilkShimmer() {
    if (!transitionShimmer || prefersReducedMotion) return;
    transitionShimmer.classList.remove('sweep');
    void transitionShimmer.offsetWidth;
    transitionShimmer.classList.add('sweep');
  }

  function goToSlide(index, instant = false) {
    if (slides.length === 0) return;
    const target = Math.max(0, Math.min(slides.length - 1, index));
    if (target === currentIndex) return;

    const prevIdx = currentIndex;
    const isForward = prevIdx === -1 || target > prevIdx;

    // 1. Cancel any in-flight FLIP animations or transition timers cleanly (rapid-click safe!)
    cancelActiveMorphs();
    if (transitionTimer) {
      clearTimeout(transitionTimer);
      transitionTimer = null;
    }

    const nextSlide = slides[target];
    const prevSlide = prevIdx >= 0 ? slides[prevIdx] : null;

    // 2. Measure FLIP First & Last rects BEFORE mutating slide classes
    let fromEntries = null;
    let toEntries = null;
    if (prevSlide && !instant && !prefersReducedMotion) {
      fromEntries = measureMorphEntries(prevSlide, null, false);
      if (fromEntries.size > 0) {
        toEntries = measureMorphEntries(nextSlide, fromEntries, true);
      }
    }

    currentIndex = target;

    document.body.classList.toggle('dir-forward', isForward);
    document.body.classList.toggle('dir-backward', !isForward);

    // 3. Trigger continuous GPU Morph interpolation across all 5 persistent Scene Actors
    applyMorphKeyframe(currentIndex, instant || prefersReducedMotion);

    // 4. Clean stale classes from every non-participating slide
    slides.forEach((slide, i) => {
      if (i !== prevIdx && i !== currentIndex) {
        slide.classList.remove('active', 'leaving', 'entering', 'has-morph', 'morph-measuring');
      }
    });

    if (prevSlide && !instant) {
      prevSlide.classList.remove('active', 'entering');
      prevSlide.classList.add('leaving');

      nextSlide.classList.remove('leaving', 'entering', 'active');
      void nextSlide.offsetWidth;
      nextSlide.classList.add('active', 'entering');

      // 5. Execute synchronized FLIP cross-slide morphs for matching [data-morph-id] elements
      if (fromEntries && toEntries && toEntries.size > 0) {
        runFlipCrossSlideMorph(prevSlide, nextSlide, fromEntries, toEntries, isForward);
      }

      triggerSilkShimmer();

      const cleanupPrev = prevSlide;
      const cleanupNext = nextSlide;
      transitionTimer = setTimeout(() => {
        cleanupPrev.classList.remove('leaving', 'has-morph');
        cleanupNext.classList.remove('entering');
        transitionTimer = null;
      }, 960);
    } else {
      slides.forEach(s => s.classList.remove('active', 'leaving', 'entering', 'has-morph', 'morph-measuring'));
      nextSlide.classList.add('active');
    }

    if (progressDotsEl) {
      const dots = progressDotsEl.querySelectorAll('.p-dot');
      dots.forEach((dot, i) => dot.classList.toggle('active', i === currentIndex));
    }

    if (slideCounterEl) {
      slideCounterEl.textContent = `${String(currentIndex + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    }

    if (topProgressFill) {
      topProgressFill.style.width = `${((currentIndex + 1) / slides.length) * 100}%`;
    }

    if (btnPrev) btnPrev.disabled = currentIndex === 0;
    if (btnNext) btnNext.disabled = currentIndex === slides.length - 1;

    syncSlideVideos();

    try {
      if (history.replaceState) {
        history.replaceState(null, '', `#slide-${currentIndex + 1}`);
      }
    } catch (_) {
      // Safe fallback when opened directly via file:// in strict browsers
    }
  }

  /* ------------------------------------------------------------------------
     4. ACTIVE-SLIDE VIDEO SEGMENT LOOP & LAZY-LOAD CONTROLLER
     Prevents frame 00:00 flicker on seeking-hide clips (Slides 5 & 9),
     avoids server starvation via lazy data-src attachment, respects non-zero
     WebM PTS offsets (Slide 10 Lion Dance), and cancels stale play attempts.
     ------------------------------------------------------------------------ */
  function getSegmentBounds(video) {
    const rawStart = parseFloat(video.dataset.start || '0');
    const rawEnd = parseFloat(video.dataset.end || '0');
    let baseOffset = parseFloat(video.dataset.ptsBase || '0') || 0;
    let seekEnd = Infinity;

    try {
      if (video.seekable && video.seekable.length > 0) {
        const s0 = video.seekable.start(0);
        const e0 = video.seekable.end(video.seekable.length - 1);
        if (Number.isFinite(s0) && s0 > 1) {
          baseOffset = s0;
          video.dataset.ptsBase = String(s0);
        }
        if (Number.isFinite(e0) && e0 > 0) {
          seekEnd = e0;
        }
      }
    } catch (_) {}

    // Fallback for PTS-shifted WebMs where seekable.start(0) is not yet populated
    if (baseOffset === 0 && Number.isFinite(rawEnd) && rawEnd > rawStart && video.currentTime > rawEnd + 60) {
      baseOffset = Math.max(0, video.currentTime - (Number.isFinite(rawStart) ? rawStart : 0));
      video.dataset.ptsBase = String(baseOffset);
    }

    const start = baseOffset + (Number.isFinite(rawStart) ? rawStart : 0);
    let end = (Number.isFinite(rawEnd) && rawEnd > rawStart) ? (baseOffset + rawEnd) : 0;
    if (end > 0 && Number.isFinite(seekEnd) && end > seekEnd - 0.25) {
      end = Math.max(start + 1, seekEnd - 0.25);
    }
    return { start, end, hasNonZeroBase: baseOffset > 1 };
  }

  function isWithinSegment(video, start, end) {
    const t = video.currentTime;
    const afterStart = isNaN(start) || start <= 0 || t >= start - 0.15;
    const beforeEnd = isNaN(end) || end <= start || t <= end + 0.25;
    return afterStart && beforeEnd;
  }

  function initSlideVideos() {
    document.querySelectorAll('.slide-video').forEach(video => {
      const ensureAtStart = () => {
        const { start } = getSegmentBounds(video);
        if (Number.isFinite(start) && start > 0 && video.currentTime < start - 0.15) {
          try { video.currentTime = start; } catch (_) {}
        }
      };

      const maybeRevealSeekingVideo = () => {
        if (!video.classList.contains('seeking-hide')) return;
        const { start, end } = getSegmentBounds(video);
        if (video.readyState >= 2 && !video.seeking && isWithinSegment(video, start, end)) {
          video.classList.add('ready');
        } else {
          video.classList.remove('ready');
          ensureAtStart();
        }
      };

      video.addEventListener('loadedmetadata', ensureAtStart);
      video.addEventListener('loadeddata', maybeRevealSeekingVideo);
      video.addEventListener('seeked', maybeRevealSeekingVideo);
      video.addEventListener('canplay', () => {
        ensureAtStart();
        maybeRevealSeekingVideo();
      });

      video.addEventListener('timeupdate', () => {
        const { start, end } = getSegmentBounds(video);
        if (video.classList.contains('seeking-hide')) {
          maybeRevealSeekingVideo();
        }
        // Loop slightly before segment end (end - 0.12s) so next clip frame never bleeds in
        if (end > start && video.currentTime >= end - 0.12) {
          try { video.currentTime = start; } catch (_) {}
          const parentSlide = video.closest('.slide');
          if (video.paused && parentSlide && slides[currentIndex] === parentSlide) {
            video.play().catch(() => {});
          }
        }
      });

      video.addEventListener('error', () => {
        video.dataset.failed = '1';
        video.style.display = 'none';
      });
    });
  }

  function syncSlideVideos() {
    slides.forEach((slide, idx) => {
      const vids = slide.querySelectorAll('.slide-video');
      vids.forEach(video => {
        if (video.dataset.failed === '1' || video.style.display === 'none') return;

        if (idx === currentIndex) {
          // Lazily attach data-src only when this slide becomes active
          if (!video.getAttribute('src') && video.dataset.src) {
            if (video.classList.contains('seeking-hide')) {
              video.classList.remove('ready');
            }
            video.setAttribute('src', video.dataset.src);
            video.load();
          }

          const playFromStart = () => {
            // Guard against rapid navigation past this slide before canplay fired
            if (idx !== currentIndex) return;
            const { start, end } = getSegmentBounds(video);
            if (Number.isFinite(start) && (video.currentTime < start - 0.15 || (end > start && video.currentTime >= end - 0.15))) {
              if (video.classList.contains('seeking-hide')) {
                video.classList.remove('ready');
              }
              try { video.currentTime = start; } catch (_) {}
            } else if (video.classList.contains('seeking-hide') && video.readyState >= 2 && !video.seeking) {
              video.classList.add('ready');
            }
            video.play().catch(() => {});
          };

          if (video.readyState >= 2) {
            playFromStart();
          } else {
            // Avoid stacking duplicate pending listeners on rapid re-entry
            if (!video.dataset.awaitingCanplay) {
              video.dataset.awaitingCanplay = '1';
              video.addEventListener('canplay', () => {
                delete video.dataset.awaitingCanplay;
                playFromStart();
              }, { once: true });
            }
            if (video.readyState === 0 && (video.getAttribute('src') || video.dataset.src)) {
              video.load();
            }
          }
        } else {
          if (!video.paused) {
            video.pause();
          }
          const { start, end } = getSegmentBounds(video);
          if (video.classList.contains('seeking-hide') && !isWithinSegment(video, start, end)) {
            video.classList.remove('ready');
          }
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. IMAGE FALLBACK PROTECTION
     ------------------------------------------------------------------------ */
  function applyImageFallback(img) {
    if (img.dataset.fallbackApplied || !img.dataset.fallback) return;
    img.dataset.fallbackApplied = '1';
    img.src = img.dataset.fallback;
  }

  function initImageFallbacks() {
    document.querySelectorAll('img[data-fallback]').forEach(img => {
      img.addEventListener('error', () => applyImageFallback(img));
      if (img.complete && img.naturalWidth === 0) {
        applyImageFallback(img);
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. SUBTLE FLOATING SPRING BLOSSOM PETALS (RETINA + VISIBILITY-AWARE)
     ------------------------------------------------------------------------ */
  function initPetalsCanvas() {
    if (prefersReducedMotion) return;
    const canvas = document.getElementById('petals-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    function sizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    sizeCanvas();

    window.addEventListener('resize', sizeCanvas, { passive: true });

    const COLORS = [
      'rgba(248, 227, 163, 0.5)',
      'rgba(240, 203, 110, 0.44)',
      'rgba(247, 181, 194, 0.38)'
    ];

    const petals = Array.from({ length: 20 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 3 + Math.random() * 4,
      vx: -0.22 + Math.random() * 0.48,
      vy: 0.32 + Math.random() * 0.58,
      rot: Math.random() * Math.PI * 2,
      vRot: -0.014 + Math.random() * 0.028,
      sway: Math.random() * Math.PI * 2,
      color: COLORS[Math.floor(Math.random() * COLORS.length)]
    }));

    function draw() {
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);
        for (const p of petals) {
          p.sway += 0.014;
          p.x += p.vx + Math.sin(p.sway) * 0.32;
          p.y += p.vy;
          p.rot += p.vRot;

          if (p.y > height + 16) {
            p.y = -14;
            p.x = Math.random() * width;
          }
          if (p.x > width + 16) p.x = -12;
          if (p.x < -16) p.x = width + 12;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.3, p.r * 0.66, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* ------------------------------------------------------------------------
     7. KEYBOARD, CLICK, WHEEL, TOUCH, HASH & RESIZE CONTROLS
     ------------------------------------------------------------------------ */
  function bindEvents() {
    if (btnPrev) {
      btnPrev.addEventListener('click', e => {
        e.stopPropagation();
        goToSlide(currentIndex - 1);
      });
    }

    if (btnNext) {
      btnNext.addEventListener('click', e => {
        e.stopPropagation();
        goToSlide(currentIndex + 1);
      });
    }

    if (btnFullscreen) {
      btnFullscreen.addEventListener('click', e => {
        e.stopPropagation();
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      });
    }

    // PowerPoint-style click anywhere on slide to advance (left 18% goes back)
    if (deckEl) {
      deckEl.addEventListener('click', e => {
        if (e.target.closest('.hud-bar, button, a')) return;
        if (e.clientX < window.innerWidth * 0.18) {
          goToSlide(currentIndex - 1);
        } else {
          goToSlide(currentIndex + 1);
        }
      });
    }

    window.addEventListener('keydown', e => {
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case 'PageDown':
        case ' ':
        case 'Enter':
          e.preventDefault();
          goToSlide(currentIndex + 1);
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
          e.preventDefault();
          goToSlide(currentIndex - 1);
          break;
        case 'Home':
          e.preventDefault();
          goToSlide(0);
          break;
        case 'End':
          e.preventDefault();
          goToSlide(slides.length - 1);
          break;
        case 'f':
        case 'F':
          btnFullscreen?.click();
          break;
      }
    });

    window.addEventListener('wheel', e => {
      if (wheelLocked || Math.abs(e.deltaY) < 35) return;
      wheelLocked = true;
      if (e.deltaY > 0) goToSlide(currentIndex + 1);
      else goToSlide(currentIndex - 1);
      setTimeout(() => { wheelLocked = false; }, 650);
    }, { passive: true });

    let touchStartX = 0;
    let touchStartY = 0;
    window.addEventListener('touchstart', e => {
      touchStartX = e.changedTouches[0].clientX;
      touchStartY = e.changedTouches[0].clientY;
    }, { passive: true });

    window.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) goToSlide(currentIndex + 1);
        else goToSlide(currentIndex - 1);
      }
    }, { passive: true });

    window.addEventListener('hashchange', () => {
      const m = window.location.hash.match(/^#slide-(\d+)$/);
      if (m) {
        const idx = clamp(Number(m[1]) - 1, 0, slides.length - 1);
        if (idx !== currentIndex) goToSlide(idx);
      }
    });

    let resizeRaf = null;
    window.addEventListener('resize', () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = null;
        if (currentIndex >= 0) applyMorphKeyframe(currentIndex, true);
      });
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     8. INIT
     ------------------------------------------------------------------------ */
  buildProgressDots();
  initSlideVideos();
  initImageFallbacks();
  initPetalsCanvas();
  bindEvents();

  const match = window.location.hash.match(/^#slide-(\d+)$/);
  const startIdx = match ? clamp(Number(match[1]) - 1, 0, slides.length - 1) : 0;
  goToSlide(startIdx, true);
})();
