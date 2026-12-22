const IMAGES = {};
let assetsLoaded = 0;
const assetKeys = Object.keys(ASSET_DATA).filter(k => typeof ASSET_DATA[k] === "string" && /\.(?:png|webp|jpe?g|gif|svg)$/i.test(ASSET_DATA[k]));
const FONT_FAM = '"Be Vietnam Pro", system-ui, sans-serif';

// Full game viewport: 972 x 594 (no external portal sidebar).
const VW = 972, VH = 594;

// Rendering policy. Logical coordinates, CSS size and pointer mapping never change.
const RENDER_SCALE_MIN = 0.75, RENDER_SCALE_MAX = 2;
let currentStageScale = 1;
let renderScale = 1;
let renderQualityActive = "high";
let lastAppliedQuality = null;
const adaptiveQuality = createAdaptiveQualityState();
const gradientCache = new Map();
const GRADIENT_CACHE_LIMIT = 256;
const imageLoadStats = {
  totalKeys: assetKeys.length,
  uniqueUrls: 0,
  duplicateKeys: 0,
  criticalKeys: 0,
  loadedKeys: 0,
  completedKeys: 0,
  failedKeys: 0,
  failedUrls: 0,
  criticalLoadedKeys: 0,
  criticalFailedKeys: 0,
  started: false,
  criticalReady: false,
  finished: false
};

function imageReady(image) {
  return !!(image && image.complete && image.naturalWidth > 0);
}

function usableFrameSample(rawDt, hidden = false) {
  return !hidden && finiteNumber(rawDt, 0) > 0;
}

function normalizeRenderQuality(value) {
  const quality = String(value || "").toLowerCase();
  return quality === "auto" || quality === "low" || quality === "high" ? quality : "high";
}

function finiteNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

// DPR/stage-aware backing resolution. High tier caps at 2x; low tier is a
// predictable 1x; auto may trade resolution for frame rate down to 0.75x.
function computeRenderScale(options = {}) {
  const dpr = Math.max(0.5, finiteNumber(options.dpr, 1));
  const stageScale = Math.max(0.1, finiteNumber(options.stageScale, 1));
  const quality = normalizeRenderQuality(options.quality);
  const autoFactor = Math.max(0.5, Math.min(1, finiteNumber(options.autoFactor, 1)));
  const needed = Math.max(1, Math.min(RENDER_SCALE_MAX, dpr * stageScale));
  let scale = quality === "low" ? 1 : quality === "high" ? needed : needed * autoFactor;
  scale = Math.max(RENDER_SCALE_MIN, Math.min(RENDER_SCALE_MAX, scale));
  return Math.round(scale * 1000) / 1000;
}

function effectiveRenderQuality(quality, autoFactor = 1) {
  const mode = normalizeRenderQuality(quality);
  if (mode !== "auto") return mode;
  return finiteNumber(autoFactor, 1) < 0.99 ? "low" : "high";
}

function ambientDensityFor(quality, autoFactor = 1) {
  const mode = normalizeRenderQuality(quality);
  if (mode === "low") return 0.5;
  if (mode === "high") return 1;
  const factor = Math.max(0.5, Math.min(1, finiteNumber(autoFactor, 1)));
  return Math.max(0.5, Math.min(1, 0.5 + (factor - 0.75) * 2));
}

function ambientParticleCount(total, density = 1) {
  const count = Math.max(0, Math.floor(finiteNumber(total, 0)));
  if (!count) return 0;
  return Math.max(1, Math.min(count, Math.round(count * Math.max(0, Math.min(1, density)))));
}

function createAdaptiveQualityState() {
  return { factor: 1, avgFrameMs: 16.7, slowWindows: 0, fastWindows: 0, lastChangeAt: -1000000000 };
}

function resetAdaptiveQuality(state = adaptiveQuality) {
  state.factor = 1;
  state.avgFrameMs = 16.7;
  state.slowWindows = 0;
  state.fastWindows = 0;
  state.lastChangeAt = -1000000000;
  return state;
}

// Two slow windows drop one step; three fast windows restore one step. The
// cooldown and separate thresholds provide hysteresis instead of oscillation.
function updateAdaptiveQuality(state, averageFrameMs, nowMs) {
  if (!state) return false;
  const average = finiteNumber(averageFrameMs, 0);
  const now = finiteNumber(nowMs, 0);
  if (average <= 0) return false;
  state.avgFrameMs = state.avgFrameMs * 0.7 + average * 0.3;
  if (average > 24) {
    state.slowWindows++;
    state.fastWindows = 0;
  } else if (average < 18) {
    state.fastWindows++;
    state.slowWindows = 0;
  } else {
    state.slowWindows = 0;
    state.fastWindows = 0;
  }
  if (now - state.lastChangeAt < 4000) return false;
  if (state.slowWindows >= 2 && state.factor > RENDER_SCALE_MIN) {
    state.factor = Math.max(RENDER_SCALE_MIN, Math.round((state.factor - 0.25) * 100) / 100);
    state.slowWindows = state.fastWindows = 0;
    state.lastChangeAt = now;
    return true;
  }
  if (state.fastWindows >= 3 && state.factor < 1) {
    state.factor = Math.min(1, Math.round((state.factor + 0.25) * 100) / 100);
    state.slowWindows = state.fastWindows = 0;
    state.lastChangeAt = now;
    return true;
  }
  return false;
}

function configuredRenderQuality() {
  if (typeof STATE === "undefined" || !STATE.autoCtrl) return "high";
  return normalizeRenderQuality(STATE.autoCtrl.quality);
}

function currentAmbientDensity() {
  return ambientDensityFor(configuredRenderQuality(), adaptiveQuality.factor);
}

function cachedGradient(key, factory) {
  // CanvasGradient coordinates use the transform active when the gradient is
  // drawn, so one instance remains valid across camera shake and local CTMs.
  // Callers include all geometry that defines the gradient in their key.
  if (gradientCache.has(key)) return gradientCache.get(key);
  const gradient = factory();
  if (gradientCache.size >= GRADIENT_CACHE_LIMIT) gradientCache.clear();
  gradientCache.set(key, gradient);
  return gradient;
}

function clearRenderCaches() {
  gradientCache.clear();
}

function applyRenderScale(force = false) {
  if (typeof canvas === "undefined" || !canvas) return renderScale;
  const quality = configuredRenderQuality();
  if (quality !== lastAppliedQuality) {
    if (quality === "auto") resetAdaptiveQuality();
    lastAppliedQuality = quality;
  }
  const dpr = typeof window !== "undefined" ? finiteNumber(window.devicePixelRatio, 1) : 1;
  const scale = computeRenderScale({ dpr, stageScale: currentStageScale, quality, autoFactor: adaptiveQuality.factor });
  const width = Math.max(1, Math.round(VW * scale));
  const height = Math.max(1, Math.round(VH * scale));
  if (force || canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
    clearRenderCaches();
  }
  renderScale = scale;
  renderQualityActive = effectiveRenderQuality(quality, adaptiveQuality.factor);
  syncCanvasSmoothing();
  return scale;
}

function syncCanvasSmoothing() {
  if (typeof ctx === "undefined" || !ctx) return;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = renderQualityActive === "high" && renderScale >= 1.5 ? "high" : "medium";
}

// Uniform viewport scaler — guarantees 100% identical 1:1 proportions on any screen!
function fitStage() {
  const scaler = document.getElementById("stage-scaler");
  if (!scaler) return;
  const s = Math.min((window.innerWidth - 12) / VW, (window.innerHeight - 12) / VH);
  currentStageScale = Math.max(0.4, s);
  scaler.style.transform = `scale(${currentStageScale})`;
  applyRenderScale();
}
window.addEventListener("resize", fitStage);