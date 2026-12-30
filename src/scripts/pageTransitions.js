(() => {
  const currentRoot = () => document.documentElement;
  const normalizePath = (pathname) => pathname.replace(/\/+$/, '') || '/';
  const sectionFor = (pathname) => {
    const path = normalizePath(pathname);
    if (path === '/') return 'home';
    if (path === '/origins') return 'origins';
    if (path === '/artifacts' || path.startsWith('/artifacts/')) return 'artifacts';
    if (path === '/journal' || path.startsWith('/journal/')) return 'journal';
    return null;
  };
  const transitionFor = (fromPath, toPath) => {
    const fromSection = sectionFor(fromPath);
    const toSection = sectionFor(toPath);
    if (!fromSection || !toSection || fromSection === toSection) return 'collection';
    return 'dust';
  };
  const setPageTransition = (kind) => {
    window.__pageTransition = kind;
    currentRoot().dataset.pageTransition = kind;
  };

  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const DUST_GLYPHS = ['✦', '✧', '⊹'].map(
    (glyph) => `${glyph}\uFE0E`,
  );
  const DUST_WEIGHTS = [1, 1, 0.95, 0.85, 0.85, 0.5, 0.5, 0.5, 0.5];
  const DUST_TOTAL_WEIGHT = DUST_WEIGHTS.reduce((sum, value) => sum + value, 0);
  const NEW_FADE_MS = 500;
  // Delay between the old page dissolving and the new page fading in.
  const SWAP_DELAY_MS = 250;
  // Lower = denser dust. Effective visible element area (px²) per dissolve glyph.
  const PARTICLE_AREA_PER_GLYPH = 1000;
  // Painted surfaces are large and overlap other content, so they emit dust
  // less densely than text and images at the same size.
  const PARTICLE_DENSITY = { text: 1, image: 0.5, surface: 0 };
  const AMBIENT_MIN = 1000;
  const AMBIENT_MAX = 1000;
  const AMBIENT_FADE_OUT_MS = 900;
  const PUSH_RADIUS = 120;

  const rand = (min, max) => min + Math.random() * (max - min);
  const pickGlyph = () => {
    let value = Math.random() * DUST_TOTAL_WEIGHT;
    for (let i = 0; i < DUST_GLYPHS.length; i += 1) {
      value -= DUST_WEIGHTS[i];
      if (value <= 0) return DUST_GLYPHS[i];
    }
    return DUST_GLYPHS[0];
  };
  const getContentElements = () => Array.from(document.querySelectorAll('body > main'));

  const isTransparentColor = (value) =>
    !value ||
    value === 'transparent' ||
    /,\s*0(?:\.0+)?\)\s*$/.test(value) ||
    /\/\s*0(?:\.0+)?\)\s*$/.test(value);

  const readDustPalette = () => {
    const styles = getComputedStyle(document.documentElement);
    const read = (name, fallback) => styles.getPropertyValue(name).trim() || fallback;
    return [
      read('--dust-ink', '#342c58'),
      read('--dust-gold', '#9a7a34'),
      read('--dust-accent', '#5b4a8a'),
      read('--dust-mute', '#4a4658'),
    ];
  };
  const pickDustColor = (palette) => {
    const value = Math.random();
    if (value < 0.55) return palette[0];
    if (value < 0.78) return palette[1];
    if (value < 0.92) return palette[2];
    return palette[3];
  };

  const collectDustSources = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const roots = [document.querySelector('body > main')].filter(Boolean);
    const styleCache = new Map();
    const styleFor = (el) => {
      let style = styleCache.get(el);
      if (!style) {
        style = getComputedStyle(el);
        styleCache.set(el, style);
      }
      return style;
    };
    const clipRect = (rect) => {
      const left = Math.max(0, rect.left);
      const top = Math.max(0, rect.top);
      const right = Math.min(vw, rect.right);
      const bottom = Math.min(vh, rect.bottom);
      const width = right - left;
      const height = bottom - top;
      if (width < 2 || height < 2) return null;
      return { left, top, width, height, area: width * height };
    };

    // Collect direct text rects by their parent element so each element gets a
    // single particle count regardless of how many text nodes or lines it has.
    const textByElement = new Map();
    for (const root of roots) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node) {
        const text = node.nodeValue;
        if (text && text.trim()) {
          const parent = node.parentElement;
          if (parent && !parent.closest('script, style, noscript, template, svg')) {
            const style = styleFor(parent);
            if (style.display !== 'none' && style.visibility !== 'hidden') {
              const range = document.createRange();
              range.selectNodeContents(node);
              const rects = [];
              for (const rect of range.getClientRects()) {
                const clipped = clipRect(rect);
                if (clipped) rects.push(clipped);
              }
              if (rects.length) {
                let entry = textByElement.get(parent);
                if (!entry) {
                  entry = {
                    rects: [],
                    color: isTransparentColor(style.color) ? null : style.color,
                    fontSize: parseFloat(style.fontSize) || 16,
                  };
                  textByElement.set(parent, entry);
                }
                entry.rects.push(...rects);
              }
            }
          }
        }
        node = walker.nextNode();
      }
    }

    const sources = [];
    for (const root of roots) {
      for (const el of root.querySelectorAll('*')) {
        if (el.closest('script, style, noscript, template')) continue;
        const isSvg = el.tagName.toLowerCase() === 'svg';
        const svgAncestor = el.closest('svg');
        if (svgAncestor && svgAncestor !== el) continue;
        const isImage = el.tagName === 'IMG' || isSvg;
        const style = styleFor(el);
        if (style.display === 'none' || style.visibility === 'hidden') continue;

        const text = textByElement.get(el);
        let hasSurface = false;
        if (!isImage) {
          const hasBg = !isTransparentColor(style.backgroundColor);
          const hasBorder =
            parseFloat(style.borderTopWidth) > 0 ||
            parseFloat(style.borderRightWidth) > 0 ||
            parseFloat(style.borderBottomWidth) > 0 ||
            parseFloat(style.borderLeftWidth) > 0;
          hasSurface = hasBg || hasBorder || el.tagName === 'HR';
        }
        if (!isImage && !text && !hasSurface) continue;

        const box = clipRect(el.getBoundingClientRect());
        let type;
        let rects;
        if (isImage) {
          type = 'image';
          rects = box ? [box] : [];
        } else if (text) {
          type = 'text';
          rects = hasSurface && box ? [box] : text.rects;
        } else {
          type = 'surface';
          rects = box ? [box] : [];
        }
        if (!rects.length) continue;

        const area = rects.reduce((sum, rect) => sum + rect.area, 0);
        if (area <= 0) continue;
        sources.push({
          type,
          rects,
          area,
          color: text ? text.color : null,
          fontSize: text ? text.fontSize : 16,
        });
      }
    }

    if (!sources.length) {
      const box = clipRect({ left: 0, top: 0, right: vw, bottom: vh });
      if (box) {
        sources.push({
          type: 'surface',
          rects: [box],
          area: box.area,
          color: null,
          fontSize: 16,
        });
      }
    }
    return sources;
  };

  const particleCountFor = (source) => {
    const exact =
      (source.area * PARTICLE_DENSITY[source.type]) / PARTICLE_AREA_PER_GLYPH;
    const whole = Math.floor(exact);
    const fraction = exact - whole;
    return whole + (Math.random() < fraction ? 1 : 0);
  };

  const sampleSourcePoint = (source) => {
    let target = Math.random() * source.area;
    let rect = source.rects[source.rects.length - 1];
    for (const candidate of source.rects) {
      if (target < candidate.area) {
        rect = candidate;
        break;
      }
      target -= candidate.area;
    }
    return {
      x: rect.left + Math.random() * rect.width,
      y: rect.top + Math.random() * rect.height,
    };
  };

  const ambientState = {
    spans: [],
    raf: 0,
    lastFrame: 0,
    startAt: 0,
    pointer: {
      x: -9999,
      y: -9999,
      lastX: -9999,
      lastY: -9999,
      lastTime: 0,
      vx: 0,
      vy: 0,
      movedAt: 0,
    },
  };
  let activeRunId = 0;
  let dissolveSpans = [];
  let dissolveCleanupTimer = 0;
  let unlockTimer = 0;
  let contentAnimations = [];
  let activeSvtRestore = null;

  const setDustActive = (active) => {
    const wasActive = Boolean(window.__dustActive);
    window.__dustActive = active;
    if (wasActive && !active) {
      document.dispatchEvent(new CustomEvent('dust:transition-end'));
    }
  };

  const whenDustIdle = (callback) => {
    if (!window.__dustActive) {
      callback();
      return () => {};
    }
    const onIdle = () => {
      document.removeEventListener('dust:transition-end', onIdle);
      callback();
    };
    document.addEventListener('dust:transition-end', onIdle);
    return () => document.removeEventListener('dust:transition-end', onIdle);
  };

  window.__whenDustIdle = whenDustIdle;

  const cancelContentAnimations = () => {
    for (const animation of contentAnimations) {
      try {
        animation.cancel();
      } catch {}
    }
    contentAnimations = [];
  };

  const hideContentImmediately = () => {
    cancelContentAnimations();
    for (const el of getContentElements()) {
      el.style.opacity = '0';
      el.dataset.dustHidden = 'true';
    }
  };

  const restoreHiddenContent = () => {
    for (const el of document.querySelectorAll('[data-dust-hidden]')) {
      el.style.opacity = '';
      delete el.dataset.dustHidden;
    }
  };

  const fadeInContent = () => {
    cancelContentAnimations();
    const animations = [];
    for (const el of getContentElements()) {
      animations.push(
        el.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: NEW_FADE_MS,
          easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
          fill: 'backwards',
        }),
      );
    }
    contentAnimations = animations;
    return animations;
  };

  const maybeDeactivateLayer = () => {
    if (ambientState.spans.length || dissolveSpans.length) return;
    const layer = document.getElementById('dust-layer');
    if (layer) delete layer.dataset.active;
  };

  const clearDustLayer = () => {
    activeRunId += 1;
    if (activeSvtRestore) {
      const restore = activeSvtRestore;
      activeSvtRestore = null;
      restore();
    }
    if (dissolveCleanupTimer) {
      window.clearTimeout(dissolveCleanupTimer);
      dissolveCleanupTimer = 0;
    }
    if (unlockTimer) {
      window.clearTimeout(unlockTimer);
      unlockTimer = 0;
    }
    if (ambientState.raf) {
      cancelAnimationFrame(ambientState.raf);
      ambientState.raf = 0;
    }
    ambientState.spans = [];
    dissolveSpans = [];
    cancelContentAnimations();
    restoreHiddenContent();
    const layer = document.getElementById('dust-layer');
    if (layer) {
      layer.replaceChildren();
      delete layer.dataset.active;
    }
    setDustActive(false);
    window.__dustNavigating = false;
  };

  window.__clearDustLayer = clearDustLayer;

  const buildDust = (layer) => {
    const sources = collectDustSources();
    const palette = readDustPalette();
    const fragment = document.createDocumentFragment();
    const spans = [];
    let maxEnd = 0;

    for (const source of sources) {
      const count = particleCountFor(source);
      for (let i = 0; i < count; i += 1) {
        const { x, y } = sampleSourcePoint(source);
        const glyph = pickGlyph();
        const heavy =
          glyph === DUST_GLYPHS[5] ||
          glyph === DUST_GLYPHS[6] ||
          glyph === DUST_GLYPHS[7] ||
          glyph === DUST_GLYPHS[8];
        let baseSize;
        if (source.type === 'text') {
          baseSize = Math.min(18, Math.max(8, (source.fontSize || 16) * 0.55));
        } else {
          baseSize = rand(8, 14);
        }
        const size = Math.min(
          19,
          Math.max(8, baseSize * rand(0.82, 1.22) * (heavy ? 1.12 : 1)),
        );
        const duration = Math.round(rand(650, 950));
        const driftX = rand(-36, 36);
        const driftY = rand(-48, 14);
        const rotation = rand(-65, 65);
        const endScale = rand(0.25, 0.55);
        const peak = rand(0.42, 0.88);
        const color = source.color || pickDustColor(palette);

        const span = document.createElement('span');
        span.className = 'dust-glyph';
        span.textContent = glyph;
        span.setAttribute('aria-hidden', 'true');
        span.style.left = `${x.toFixed(1)}px`;
        span.style.top = `${y.toFixed(1)}px`;
        span.style.fontSize = `${size.toFixed(1)}px`;
        span.style.color = color;
        span.style.setProperty('--dust-dx', `${driftX.toFixed(1)}px`);
        span.style.setProperty('--dust-dy', `${driftY.toFixed(1)}px`);
        span.style.setProperty('--dust-rot', `${rotation.toFixed(1)}deg`);
        span.style.setProperty('--dust-scale', endScale.toFixed(3));
        span.style.setProperty('--dust-peak', peak.toFixed(3));
        span.style.setProperty('--dust-duration', `${duration}ms`);
        fragment.appendChild(span);
        spans.push(span);
        maxEnd = Math.max(maxEnd, duration);
      }
    }

    layer.replaceChildren(fragment);
    layer.dataset.active = 'true';
    return { spans, maxEnd };
  };

  const tickAmbient = (now) => {
    ambientState.raf = 0;
    const spans = ambientState.spans;
    if (!spans.length) {
      maybeDeactivateLayer();
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - ambientState.lastFrame) / 1000));
    ambientState.lastFrame = now;
    const pointer = ambientState.pointer;
    const pointerDecay = Math.exp(-7 * dt);
    pointer.vx *= pointerDecay;
    pointer.vy *= pointerDecay;
    const pointerFresh = now - pointer.movedAt < 220;
    const pointerSpeed = Math.min(1800, Math.hypot(pointer.vx, pointer.vy));
    const remaining = [];
    for (const p of spans) {
      const timeLeft = p.life - now;
      if (timeLeft <= 0) {
        p.el.remove();
        continue;
      }
      if (pointerFresh) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist2 = dx * dx + dy * dy;
        if (dist2 < PUSH_RADIUS * PUSH_RADIUS) {
          const dist = Math.sqrt(dist2) || 0.001;
          const falloff = 1 - dist / PUSH_RADIUS;
          const accel = falloff * (120 + pointerSpeed * 2.2);
          p.vx += ((dx / dist) * accel + pointer.vx * 1.8) * falloff * dt;
          p.vy += ((dy / dist) * accel + pointer.vy * 1.8) * falloff * dt;
        }
      }
      const relax = 1 - Math.exp(-1.5 * dt);
      p.vx += (p.baseVx - p.vx) * relax;
      p.vy += (p.baseVy - p.vy) * relax;
      const speed = Math.hypot(p.vx, p.vy);
      if (speed > 560) {
        const scale = 560 / speed;
        p.vx *= scale;
        p.vy *= scale;
      }
      const elapsed = (now - p.startAt) * 0.001;
      const sway = Math.sin(p.swayPhase + elapsed * p.swaySpeed) * p.swayAmp;
      p.x += (p.vx + sway) * dt;
      p.y += p.vy * dt;
      const fadeOut = Math.min(1, Math.max(0, timeLeft / AMBIENT_FADE_OUT_MS));
      p.el.style.opacity = (p.peak * fadeOut).toFixed(3);
      p.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(
        1,
      )}px, 0) rotate(${p.rot.toFixed(1)}deg) scale(${p.scale.toFixed(3)})`;
      remaining.push(p);
    }
    ambientState.spans = remaining;
    if (remaining.length) {
      ambientState.raf = requestAnimationFrame(tickAmbient);
    } else {
      maybeDeactivateLayer();
    }
  };

  const spawnAmbient = (layer) => {
    if (!dissolveSpans.length) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const area = vw * vh;
    const now = performance.now();
    const targetCount = Math.min(
      dissolveSpans.length,
      Math.max(AMBIENT_MIN, Math.min(AMBIENT_MAX, Math.round(area / 30000))),
    );

    const candidates = [];
    for (const span of dissolveSpans) {
      const style = getComputedStyle(span);
      const opacity = parseFloat(style.opacity);
      if (!Number.isFinite(opacity) || opacity <= 0.06) continue;
      const rect = span.getBoundingClientRect();
      if (
        rect.right < -20 ||
        rect.left > vw + 20 ||
        rect.bottom < -20 ||
        rect.top > vh + 20
      ) {
        continue;
      }
      candidates.push({ span, style, opacity, rect });
    }

    const chosen = [];
    while (chosen.length < targetCount && candidates.length) {
      const index = Math.floor(Math.random() * candidates.length);
      chosen.push(candidates.splice(index, 1)[0]);
    }
    if (!chosen.length) return;

    for (const { span, style, opacity, rect } of chosen) {
      let scale = 1;
      let rotation = 0;
      if (style.transform && style.transform !== 'none') {
        try {
          const matrix = new DOMMatrixReadOnly(style.transform);
          const scaleX = Math.hypot(matrix.a, matrix.b);
          const scaleY = Math.hypot(matrix.c, matrix.d);
          scale = (scaleX + scaleY) / 2 || 1;
          rotation = (Math.atan2(matrix.b, matrix.a) * 180) / Math.PI;
        } catch {}
      }
      const width = span.offsetWidth;
      const height = span.offsetHeight;
      const x = rect.left + rect.width / 2 - width / 2;
      const y = rect.top + rect.height / 2 - height / 2;
      span.classList.add('is-ambient');
      span.style.left = '0px';
      span.style.top = '0px';
      span.style.opacity = opacity.toFixed(3);
      span.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(
        1,
      )}px, 0) rotate(${rotation.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      ambientState.spans.push({
        el: span,
        x,
        y,
        vx: rand(-6, 6),
        vy: rand(-9, 2),
        baseVx: rand(-4, 4),
        baseVy: rand(-8, 2),
        rot: rotation,
        scale,
        peak: opacity,
        life: now + rand(2300, 3000),
        startAt: now,
        swayPhase: rand(0, Math.PI * 2),
        swaySpeed: rand(0.8, 1.6),
        swayAmp: rand(2, 7),
      });
    }

    const chosenSet = new Set(chosen.map((item) => item.span));
    dissolveSpans = dissolveSpans.filter((span) => !chosenSet.has(span));
    layer.dataset.active = 'true';
    ambientState.startAt = now;
    ambientState.lastFrame = now;
    if (!ambientState.raf) ambientState.raf = requestAnimationFrame(tickAmbient);
  };

  const startDustNavigation = (href) => {
    if (window.__dustActive) return;
    const navigate = window.__astroNavigate;
    const layer = document.getElementById('dust-layer');
    if (!navigate || !layer) {
      window.location.href = href;
      return;
    }
    clearDustLayer();
    const runId = ++activeRunId;
    setDustActive(true);
    window.__dustNavigating = true;
    const startedAt = performance.now();
    const built = buildDust(layer);
    dissolveSpans = built.spans;
    const maxEnd = built.maxEnd;
    hideContentImmediately();

    const originalStartViewTransition = document.startViewTransition;
    let fakeStartViewTransition = null;
    let pendingUpdate = null;
    let updateStarted = false;
    let updateResolve;
    let updateReject;
    let aborted = false;

    let swapTimer = 0;
    let watchdogTimer = 0;

    const updateCallbackDone = new Promise((resolve, reject) => {
      updateResolve = resolve;
      updateReject = reject;
    });

    const restoreVT = () => {
      if (
        fakeStartViewTransition &&
        document.startViewTransition === fakeStartViewTransition
      ) {
        document.startViewTransition = originalStartViewTransition;
      }
      if (activeSvtRestore === restoreVT) activeSvtRestore = null;
    };

    const abortRun = (restoreContent, fallbackHref) => {
      if (aborted) return;
      aborted = true;
      window.clearTimeout(swapTimer);
      window.clearTimeout(watchdogTimer);
      document.removeEventListener('astro:after-swap', onAfterSwap);
      restoreVT();
      if (runId !== activeRunId) {
        if (fallbackHref) window.location.href = fallbackHref;
        return;
      }
      if (restoreContent) {
        cancelContentAnimations();
        restoreHiddenContent();
      }
      if (dissolveCleanupTimer) {
        window.clearTimeout(dissolveCleanupTimer);
        dissolveCleanupTimer = 0;
      }
      if (unlockTimer) {
        window.clearTimeout(unlockTimer);
        unlockTimer = 0;
      }
      if (ambientState.raf) {
        cancelAnimationFrame(ambientState.raf);
        ambientState.raf = 0;
      }
      ambientState.spans = [];
      dissolveSpans = [];
      layer.replaceChildren();
      delete layer.dataset.active;
      setDustActive(false);
      window.__dustNavigating = false;
      if (fallbackHref) window.location.href = fallbackHref;
    };

    const runUpdate = () => {
      if (updateStarted || !pendingUpdate) return;
      updateStarted = true;
      window.clearTimeout(swapTimer);
      const update = pendingUpdate;
      pendingUpdate = null;
      Promise.resolve()
        .then(() => update())
        .then(
          () => updateResolve(),
          (error) => updateReject(error),
        );
    };

    fakeStartViewTransition = (update) => {
      pendingUpdate = update;
      const wait = Math.max(0, SWAP_DELAY_MS - (performance.now() - startedAt));
      swapTimer = window.setTimeout(runUpdate, wait);
      return {
        updateCallbackDone,
        ready: updateCallbackDone,
        finished: updateCallbackDone.catch(() => {}),
        skipTransition() {
          if (!updateStarted && pendingUpdate) {
            window.clearTimeout(swapTimer);
            runUpdate();
          }
        },
        types: new Set(),
      };
    };

    const onAfterSwap = () => {
      if (aborted) return;
      document.removeEventListener('astro:after-swap', onAfterSwap);
      if (runId !== activeRunId) return;

      window.clearTimeout(watchdogTimer);
      restoreVT();
      window.__dustNavigating = false;
      cancelContentAnimations();
      fadeInContent();
      spawnAmbient(layer);
      const cleanupDelay = Math.max(0, maxEnd + 80 - (performance.now() - startedAt));
      dissolveCleanupTimer = window.setTimeout(() => {
        if (runId !== activeRunId) return;
        dissolveCleanupTimer = 0;
        for (const span of dissolveSpans) span.remove();
        dissolveSpans = [];
        maybeDeactivateLayer();
      }, cleanupDelay);
      unlockTimer = window.setTimeout(() => {
        if (runId !== activeRunId) return;
        unlockTimer = 0;
        setDustActive(false);
      }, NEW_FADE_MS + 40);
    };

    document.addEventListener('astro:after-swap', onAfterSwap);
    document.startViewTransition = fakeStartViewTransition;
    activeSvtRestore = restoreVT;
    watchdogTimer = window.setTimeout(() => {
      if (aborted || runId !== activeRunId) return;
      abortRun(true, href);
    }, 5000);

    Promise.resolve()
      .then(() => navigate(href))
      .catch(() => {
        if (runId === activeRunId) abortRun(true);
      });
  };

  if (!window.__transitionBound) {
    window.__transitionBound = true;

    window.addEventListener(
      'pointermove',
      (event) => {
        if (!ambientState.spans.length) return;
        const pointer = ambientState.pointer;
        const now = performance.now();
        const x = event.clientX;
        const y = event.clientY;
        if (pointer.lastTime && now - pointer.lastTime < 300) {
          const dt = Math.max(4, now - pointer.lastTime);
          const ivx = ((x - pointer.lastX) / dt) * 1000;
          const ivy = ((y - pointer.lastY) / dt) * 1000;
          pointer.vx = pointer.vx * 0.55 + ivx * 0.45;
          pointer.vy = pointer.vy * 0.55 + ivy * 0.45;
        } else {
          pointer.vx = 0;
          pointer.vy = 0;
        }
        pointer.x = x;
        pointer.y = y;
        pointer.lastX = x;
        pointer.lastY = y;
        pointer.lastTime = now;
        pointer.movedAt = now;
      },
      { passive: true },
    );

    window.addEventListener(
      'click',
      (event) => {
        if (event.defaultPrevented) return;
        const target =
          event.target instanceof Element ? event.target.closest('a[href]') : null;
        if (!target) return;
        if (
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        if ((target.target && target.target !== '_self') || target.hasAttribute('download'))
          return;
        if (target.hasAttribute('data-astro-reload')) return;
        let url;
        try {
          url = new URL(target.href, location.href);
        } catch {
          return;
        }
        if (url.origin !== location.origin) return;

        if (window.__dustActive) {
          event.preventDefault();
          event.stopImmediatePropagation();
          return;
        }

        const current = new URL(location.href);
        if (
          normalizePath(url.pathname) === normalizePath(current.pathname) &&
          url.search === current.search
        ) {
          event.preventDefault();
          if (url.hash !== current.hash && url.hash) location.hash = url.hash;
          return;
        }

        if (transitionFor(current.pathname, url.pathname) !== 'dust') return;
        if (prefersReducedMotion()) return;

        event.preventDefault();
        event.stopImmediatePropagation();
        startDustNavigation(url.href);
      },
      true,
    );

    document.addEventListener('astro:before-preparation', (event) => {
      const fromPath = event.from?.pathname || location.pathname;
      const toPath = event.to?.pathname || location.pathname;
      setPageTransition(transitionFor(fromPath, toPath));
      if (!window.__dustNavigating) clearDustLayer();
    });

    document.addEventListener('astro:before-swap', (event) => {
      const fromPath = event.from?.pathname || location.pathname;
      const toPath = event.to?.pathname || location.pathname;
      const kind = transitionFor(fromPath, toPath);
      window.__pageTransition = kind;
      try {
        event.newDocument.documentElement.dataset.pageTransition = kind;
      } catch {}
    });

    document.addEventListener('astro:after-swap', () => {
      currentRoot().dataset.pageTransition = window.__pageTransition || 'dust';
    });
  }
})();
