// Tweak the arcane particle sheet here.
export const PARTICLE_CONFIG = {
  columns: 64,
  rows: 40,
  glyphs:
    'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟΦΨΩΔΘΛΞΠΣαβγδεζηθλμπστφχψω∴∵⊕⊗⊙✦✧⋆',
  minSize: 8,
  maxSize: 15,
  minAlpha: 0.07,
  maxAlpha: 0.34,
  waveAmplitude: 0.075,
  waveSpeed: 0.58,
  tilt: 0.14,
  yaw: 0.06,
  targetPadding: 2,
  flightDelayMax: 0.14,
  flightArc: 18,
  gatherMs: 380,
  dissolveMs: 430,
  leaveDelayMs: 170,
  maxDpr: 2,
} as const;

export const PARTICLE_TIMING = {
  gather: PARTICLE_CONFIG.gatherMs,
  dissolve: PARTICLE_CONFIG.dissolveMs,
  leaveDelay: PARTICLE_CONFIG.leaveDelayMs,
} as const;

type ParticleMode = 'idle' | 'gather' | 'dissolve' | 'rest';

export interface ParticleTargetRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Particle {
  u: number;
  v: number;
  glyphIndex: number;
  colorIndex: number;
  size: number;
  alpha: number;
  phase: number;
  swirl: number;
  jitterX: number;
  jitterY: number;
  rectPick: number;
  targetU: number;
  targetV: number;
  targetX: number;
  targetY: number;
  fromX: number;
  fromY: number;
  fromScale: number;
  fromEnergy: number;
  renderX: number;
  renderY: number;
  renderScale: number;
  renderEnergy: number;
  flightPhase: number;
  flightSwirl: number;
  flightArc: number;
  flightDelay: number;
}

interface GlyphAtlas {
  canvas: HTMLCanvasElement;
  cols: number;
  rows: number;
  cell: number;
}

interface Point {
  x: number;
  y: number;
  scale: number;
  energy: number;
}

export interface ArcaneParticleField {
  gather: (rects: ParticleTargetRect[], options?: { reseed?: boolean }) => void;
  remeasure: (rects: ParticleTargetRect[]) => void;
  idle: () => void;
  rest: () => void;
  dissolve: () => void;
  pause: () => void;
  destroy: () => void;
}

const GLYPHS = Array.from(PARTICLE_CONFIG.glyphs);
const GLYPH_COUNT = GLYPHS.length;
const ATLAS_CELL_CSS = 34;
const TARGET_SCALE = 1.03;
const ATLAS_SCALE = 2;
const ATLAS_CELL = ATLAS_CELL_CSS * ATLAS_SCALE;
const FONT_STACK = '"Source Serif 4", "Noto Sans Runic", "Segoe UI Symbol", serif';
const THEME_VARS = ['--dust-ink', '--dust-gold', '--dust-accent', '--dust-mute'] as const;
const LIGHT_FALLBACKS = ['#342c58', '#9a7a34', '#5b4a8a', '#4a4658'];

function hash(a: number, b: number): number {
  const value = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function easeInOutCubic(value: number): number {
  return value < 0.5
    ? 4 * value * value * value
    : 1 - Math.pow(-2 * value + 2, 3) / 2;
}

function readPalette(): string[] {
  const styles = getComputedStyle(document.documentElement);
  return THEME_VARS.map(
    (name, index) => styles.getPropertyValue(name).trim() || LIGHT_FALLBACKS[index],
  );
}

function buildParticles(): Particle[] {
  const { columns, rows, minSize, maxSize, minAlpha, maxAlpha } = PARTICLE_CONFIG;

  const particles: Particle[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      const hashA = hash(col + 11, row + 3);
      const hashB = hash(col + 47, row + 71);
      const colorPick = hash(col + 31, row + 7);
      const colorIndex = colorPick < 0.56 ? 0 : colorPick < 0.78 ? 1 : colorPick < 0.9 ? 2 : 3;
      const lineX = columns > 1 ? col / (columns - 1) : 0.5;
      const lineY = rows > 1 ? row / (rows - 1) : 0.5;
      const phase = hashA * Math.PI * 2;

      particles.push({
        u: lineX * 2 - 1,
        v: lineY * 2 - 1,
        glyphIndex: Math.floor(hashB * GLYPH_COUNT) % GLYPH_COUNT,
        colorIndex,
        size: minSize + hashA * (maxSize - minSize),
        alpha: minAlpha + hash(col + 17, row + 23) * (maxAlpha - minAlpha),
        phase,
        swirl: hashB < 0.5 ? -1 : 1,
        jitterX: hash(col + 61, row + 13) - 0.5,
        jitterY: hash(col + 83, row + 29) - 0.5,
        rectPick: hash(col + 97, row + 41),
        targetU: hash(col + 53, row + 89),
        targetV: hash(col + 29, row + 67),
        targetX: 0,
        targetY: 0,
        fromX: 0,
        fromY: 0,
        fromScale: 1,
        fromEnergy: 0,
        renderX: 0,
        renderY: 0,
        renderScale: 1,
        renderEnergy: 0,
        flightPhase: phase,
        flightSwirl: hashB < 0.5 ? -1 : 1,
        flightArc: 0,
        flightDelay: 0,
      });
    }
  }
  return particles;
}

function buildAtlases(colors: string[]): GlyphAtlas[] {
  const cols = Math.ceil(Math.sqrt(GLYPH_COUNT));
  const rows = Math.ceil(GLYPH_COUNT / cols);

  return colors.map((color) => {
    const atlas = document.createElement('canvas');
    atlas.width = cols * ATLAS_CELL;
    atlas.height = rows * ATLAS_CELL;
    const context = atlas.getContext('2d');
    if (!context) {
      return { canvas: atlas, cols, rows, cell: ATLAS_CELL };
    }
    context.scale(ATLAS_SCALE, ATLAS_SCALE);
    context.fillStyle = color;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = `500 ${ATLAS_CELL_CSS * 0.72}px ${FONT_STACK}`;
    for (let index = 0; index < GLYPH_COUNT; index += 1) {
      const x = (index % cols) * ATLAS_CELL_CSS + ATLAS_CELL_CSS / 2;
      const y = Math.floor(index / cols) * ATLAS_CELL_CSS + ATLAS_CELL_CSS / 2;
      context.fillText(GLYPHS[index], x, y);
    }
    return { canvas: atlas, cols, rows, cell: ATLAS_CELL };
  });
}

export function createArcaneParticleField(canvas: HTMLCanvasElement): ArcaneParticleField {
  const context = canvas.getContext('2d');
  if (!context) {
    return {
      gather() {},
      remeasure() {},
      idle() {},
      rest() {},
      dissolve() {},
      pause() {},
      destroy() {},
    };
  }
  const ctx = context;

  const particles = buildParticles();
  let atlases = buildAtlases(readPalette());
  let width = 0;
  let height = 0;
  let dpr = 1;
  let raf = 0;
  let mode: ParticleMode = 'idle';
  let clockStart = performance.now();
  let transitionStart = 0;
  let destroyed = false;
  let fontsRefreshToken = 0;

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionQuery.matches;

  const cosTilt = Math.cos(PARTICLE_CONFIG.tilt);
  const sinTilt = Math.sin(PARTICLE_CONFIG.tilt);
  const cosYaw = Math.cos(PARTICLE_CONFIG.yaw);
  const sinYaw = Math.sin(PARTICLE_CONFIG.yaw);

  function idlePosition(particle: Particle, time: number): Point {
    const amplitude = Math.min(width, height) * PARTICLE_CONFIG.waveAmplitude;
    const t = time * PARTICLE_CONFIG.waveSpeed;
    const { u, v } = particle;
    const wave1 = Math.sin(u * 2.9 + t * 0.75 + Math.sin(v * 2.2 - t * 0.35) * 0.8);
    const wave2 = Math.sin(v * 3.4 - t * 0.58 + u * 1.2);
    const wave3 = Math.sin((u + v) * 2.2 + t * 0.45 + particle.phase * 0.25);
    const wave = wave1 * 0.52 + wave2 * 0.32 + wave3 * 0.22;

    const driftX = Math.sin(t * 0.23 + v * 1.7 + particle.phase * 0.08) * width * 0.008;
    const driftY = Math.cos(t * 0.19 + u * 1.5) * height * 0.006;
    const x = u * width * 0.44 + driftX + particle.jitterX * width * 0.007;
    const y3 =
      v * height * 0.4 +
      driftY +
      particle.jitterY * height * 0.007 +
      wave * amplitude;
    const z3 = wave * amplitude * 0.75;

    const y1 = y3 * cosTilt - z3 * sinTilt;
    const z1 = y3 * sinTilt + z3 * cosTilt;
    const x2 = x * cosYaw + z1 * sinYaw;
    const z2 = -x * sinYaw + z1 * cosYaw;
    const focal = Math.max(width, height) * 2.2;
    const scale = focal / (focal + z2);

    return {
      x: width / 2 + x2 * scale,
      y: height / 2 + y1 * scale,
      scale,
      energy: Math.abs(wave),
    };
  }

  function targetPosition(particle: Particle): Point {
    return {
      x: particle.targetX,
      y: particle.targetY,
      scale: TARGET_SCALE,
      energy: 0.26,
    };
  }

  function reseedTargets(): void {
    for (const particle of particles) {
      particle.rectPick = Math.random();
      particle.targetU = Math.random();
      particle.targetV = Math.random();
    }
  }

  function reseedFlight(): void {
    const { flightDelayMax, flightArc } = PARTICLE_CONFIG;
    for (const particle of particles) {
      particle.flightPhase = Math.random() * Math.PI * 2;
      particle.flightSwirl = (Math.random() < 0.5 ? -1 : 1) * (0.75 + Math.random() * 0.5);
      particle.flightArc = (Math.random() * 2 - 1) * flightArc;
      particle.flightDelay = Math.random() * flightDelayMax;
    }
  }

  function snapshotRenderedPositions(): void {
    for (const particle of particles) {
      particle.fromX = particle.renderX;
      particle.fromY = particle.renderY;
      particle.fromScale = particle.renderScale;
      particle.fromEnergy = particle.renderEnergy;
    }
  }

  function applyTargetRects(rects: ParticleTargetRect[]): void {
    const validRects = rects.filter(
      (rect) =>
        Number.isFinite(rect.x) &&
        Number.isFinite(rect.y) &&
        Number.isFinite(rect.width) &&
        Number.isFinite(rect.height) &&
        rect.width > 0 &&
        rect.height > 0,
    );
    const fallbackWidth = Math.max(width, 1);
    const fallbackHeight = Math.max(height, 1);
    const source: ParticleTargetRect[] = validRects.length
      ? validRects
      : [
          {
            x: fallbackWidth * 0.12,
            y: fallbackHeight * 0.08,
            width: fallbackWidth * 0.76,
            height: fallbackHeight * 0.84,
          },
        ];
    const pad = PARTICLE_CONFIG.targetPadding;

    const cumulative: number[] = [];
    let totalArea = 0;
    for (const rect of source) {
      totalArea += (rect.width + pad * 2) * (rect.height + pad * 2);
      cumulative.push(totalArea);
    }
    totalArea = Math.max(totalArea, 1);

    for (const particle of particles) {
      const pick = particle.rectPick * totalArea;
      let groupIndex = 0;
      while (groupIndex < cumulative.length - 1 && cumulative[groupIndex] < pick) {
        groupIndex += 1;
      }
      const rect = source[groupIndex] ?? source[0];
      const rx = rect.x - pad;
      const ry = rect.y - pad;
      const rw = rect.width + pad * 2;
      const rh = rect.height + pad * 2;
      const radius = (particle.size * TARGET_SCALE) / 2;
      const minX = radius;
      const maxX = Math.max(radius, width - radius);
      const minY = radius;
      const maxY = Math.max(radius, height - radius);
      particle.targetX = clamp(rx + particle.targetU * rw, minX, maxX);
      particle.targetY = clamp(ry + particle.targetV * rh, minY, maxY);
    }
  }

  function transitionPoint(
    particle: Particle,
    time: number,
    rawProgress: number,
  ): { point: Point; eased: number } {
    const localProgress =
      particle.flightDelay > 0
        ? clamp((rawProgress - particle.flightDelay) / (1 - particle.flightDelay), 0, 1)
        : rawProgress;
    const eased = easeInOutCubic(localProgress);
    const swirlAmount = Math.sin(Math.PI * localProgress);
    const swirlScale = Math.min(width, height) / 600;
    const target = targetPosition(particle);
    const destination =
      mode === 'dissolve' ? idlePosition(particle, time) : target;

    const from: Point = {
      x: particle.fromX,
      y: particle.fromY,
      scale: particle.fromScale,
      energy: particle.fromEnergy,
    };

    const swirlX =
      Math.cos(particle.flightPhase + localProgress * 7) *
      34 *
      particle.flightSwirl *
      swirlAmount *
      swirlScale;
    const swirlY =
      Math.sin(particle.flightPhase + localProgress * 5.5) *
      26 *
      particle.flightSwirl *
      swirlAmount *
      swirlScale;

    const dx = destination.x - from.x;
    const dy = destination.y - from.y;
    const distance = Math.hypot(dx, dy) || 1;
    const arc = swirlAmount * particle.flightArc * swirlScale;
    const arcX = (-dy / distance) * arc;
    const arcY = (dx / distance) * arc;

    const scale = from.scale + (destination.scale - from.scale) * eased;
    const radius = (particle.size * scale) / 2;
    const minX = radius;
    const maxX = Math.max(radius, width - radius);
    const minY = radius;
    const maxY = Math.max(radius, height - radius);

    return {
      point: {
        x: clamp(from.x + (destination.x - from.x) * eased + swirlX + arcX, minX, maxX),
        y: clamp(from.y + (destination.y - from.y) * eased + swirlY + arcY, minY, maxY),
        scale,
        energy: from.energy + (destination.energy - from.energy) * eased,
      },
      eased,
    };
  }

  function drawFrame(now: number): void {
    if (width < 2 || height < 2) return;
    ctx.clearRect(0, 0, width, height);
    const time = reducedMotion ? 0 : (now - clockStart) / 1000;
    const transitioning = mode === 'gather' || mode === 'dissolve';
    const duration =
      mode === 'dissolve' ? PARTICLE_CONFIG.dissolveMs : PARTICLE_CONFIG.gatherMs;
    const rawProgress = transitioning
      ? clamp((now - transitionStart) / duration, 0, 1)
      : 0;

    for (const particle of particles) {
      let point: Point;
      let alphaBoost = 0;

      if (mode === 'idle') {
        point = idlePosition(particle, time);
      } else if (mode === 'rest') {
        point = targetPosition(particle);
        alphaBoost = 0.18;
      } else {
        const sampled = transitionPoint(particle, time, rawProgress);
        point = sampled.point;
        alphaBoost = (mode === 'dissolve' ? 1 - sampled.eased : sampled.eased) * 0.18;
      }

      particle.renderX = point.x;
      particle.renderY = point.y;
      particle.renderScale = point.scale;
      particle.renderEnergy = point.energy;

      const atlas = atlases[particle.colorIndex];
      if (!atlas) continue;
      const size = particle.size * point.scale;
      if (
        point.x < -size ||
        point.x > width + size ||
        point.y < -size ||
        point.y > height + size
      ) {
        continue;
      }
      const atlasCol = particle.glyphIndex % atlas.cols;
      const atlasRow = Math.floor(particle.glyphIndex / atlas.cols);
      const alpha = clamp(
        particle.alpha + point.energy * 0.22 + alphaBoost,
        0,
        1,
      );
      ctx.globalAlpha = alpha;
      ctx.drawImage(
        atlas.canvas,
        atlasCol * atlas.cell,
        atlasRow * atlas.cell,
        atlas.cell,
        atlas.cell,
        point.x - size / 2,
        point.y - size / 2,
        size,
        size,
      );
    }
    ctx.globalAlpha = 1;
  }

  function cancelFrame(): void {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  function tick(now: number): void {
    raf = 0;
    if (destroyed || width < 2) return;

    if (mode === 'idle') {
      if (reducedMotion) {
        drawFrame(clockStart);
        return;
      }
      drawFrame(now);
      raf = requestAnimationFrame(tick);
      return;
    }

    if (mode === 'gather') {
      if (reducedMotion) {
        mode = 'rest';
        drawFrame(now);
        return;
      }
      drawFrame(now);
      if (now - transitionStart >= PARTICLE_CONFIG.gatherMs) {
        mode = 'rest';
        drawFrame(now);
        return;
      }
      raf = requestAnimationFrame(tick);
      return;
    }

    if (mode === 'dissolve') {
      if (reducedMotion) {
        mode = 'idle';
        drawFrame(clockStart);
        return;
      }
      drawFrame(now);
      if (now - transitionStart >= PARTICLE_CONFIG.dissolveMs) {
        mode = 'idle';
        drawFrame(now);
        raf = requestAnimationFrame(tick);
        return;
      }
      raf = requestAnimationFrame(tick);
    }
  }

  function ensureFrame(): void {
    if (!raf && !destroyed && width >= 2) {
      raf = requestAnimationFrame(tick);
    }
  }

  function resize(): void {
    const rect = canvas.getBoundingClientRect();
    const nextWidth = Math.round(rect.width);
    const nextHeight = Math.round(rect.height);
    if (nextWidth < 2 || nextHeight < 2) {
      width = 0;
      height = 0;
      return;
    }
    const nextDpr = Math.min(window.devicePixelRatio || 1, PARTICLE_CONFIG.maxDpr);
    if (
      nextWidth === width &&
      nextHeight === height &&
      nextDpr === dpr &&
      canvas.width === Math.round(nextWidth * nextDpr)
    ) {
      return;
    }
    width = nextWidth;
    height = nextHeight;
    dpr = nextDpr;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawFrame(performance.now());
  }

  function gather(rects: ParticleTargetRect[], options?: { reseed?: boolean }): void {
    if (destroyed) return;
    if (options?.reseed !== false) reseedTargets();
    applyTargetRects(rects);

    if (reducedMotion) {
      cancelFrame();
      mode = 'rest';
      transitionStart = 0;
      drawFrame(performance.now());
      return;
    }

    snapshotRenderedPositions();
    reseedFlight();
    mode = 'gather';
    transitionStart = performance.now();
    ensureFrame();
  }

  function remeasure(rects: ParticleTargetRect[]): void {
    if (destroyed) return;
    applyTargetRects(rects);
    if (mode === 'rest') drawFrame(performance.now());
  }

  function idle(): void {
    mode = 'idle';
    transitionStart = 0;
    if (reducedMotion) {
      cancelFrame();
      drawFrame(clockStart);
      return;
    }
    ensureFrame();
  }

  function rest(): void {
    cancelFrame();
    mode = 'rest';
    transitionStart = 0;
    drawFrame(performance.now());
  }

  function dissolve(): void {
    if (destroyed) return;
    if (reducedMotion) {
      mode = 'idle';
      transitionStart = 0;
      cancelFrame();
      drawFrame(clockStart);
      return;
    }
    snapshotRenderedPositions();
    reseedFlight();
    mode = 'dissolve';
    transitionStart = performance.now();
    ensureFrame();
  }

  function pause(): void {
    cancelFrame();
  }

  function onMotionChange(event: MediaQueryListEvent): void {
    reducedMotion = event.matches;
    if (reducedMotion) {
      cancelFrame();
      if (mode === 'gather') {
        mode = 'rest';
        drawFrame(performance.now());
      } else if (mode === 'dissolve') {
        mode = 'idle';
        drawFrame(clockStart);
      } else if (mode === 'idle') {
        drawFrame(clockStart);
      } else if (mode === 'rest') {
        drawFrame(performance.now());
      }
    } else if (mode === 'idle') {
      ensureFrame();
    }
  }

  function onVisibilityChange(): void {
    if (document.hidden) {
      cancelFrame();
    } else if (!reducedMotion && mode !== 'rest') {
      ensureFrame();
    }
  }

  function refreshPalette(): void {
    if (destroyed) return;
    atlases = buildAtlases(readPalette());
    if (mode === 'idle' || mode === 'rest') drawFrame(performance.now());
  }

  const themeObserver = new MutationObserver(refreshPalette);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          resize();
          if (mode === 'idle' && !reducedMotion) ensureFrame();
        })
      : null;
  resizeObserver?.observe(canvas);
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', onVisibilityChange);
  motionQuery.addEventListener('change', onMotionChange);

  const fontsToken = ++fontsRefreshToken;
  document.fonts?.ready.then(() => {
    if (!destroyed && fontsToken === fontsRefreshToken) refreshPalette();
  });

  resize();
  if (width >= 2) drawFrame(clockStart);

  return {
    gather,
    remeasure,
    idle,
    rest,
    dissolve,
    pause,
    destroy() {
      destroyed = true;
      cancelFrame();
      resizeObserver?.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery.removeEventListener('change', onMotionChange);
      themeObserver.disconnect();
    },
  };
}
