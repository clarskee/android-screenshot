"use strict";
// Runs layer-core.js for this phone, keeps the last few results, and sets up the menu.
const LAYER_KEPT = new Map();

// outer size and thickness of the phone in mm, and the values of the menu -> settings for LayerSim
const layerFor = ([bw, bh], thick, { kind, ...own } = {}) => ({ ...LAYER_DEFAULTS, box: 2, boxH: thick, boxL: bh, boxW: bw, ...own });

// settings -> promise of { name, surface, bubbles, … }; the last three results are kept
function computeLayer(settings) {
  const name = JSON.stringify(settings);
  if (!LAYER_KEPT.has(name)) {
    while (LAYER_KEPT.size > 2) LAYER_KEPT.delete(LAYER_KEPT.keys().next().value);
    const sim = LayerSim(), making = sim.runLater(settings).then(result => {
      return { name, ...result, bubbles: sim.bubbles(result.surface, result.landed, settings.bubbles ?? 6, settings.seed) };
    });
    making.catch(() => LAYER_KEPT.delete(name));
    LAYER_KEPT.set(name, making);
  }
  return LAYER_KEPT.get(name);
}

const LAYER_NAMES = LAYER_WORDS[new URLSearchParams(location.search).get("words")] || LAYER_WORDS.english;
const LAYER_TYPES = LAYER_NAMES.states;
const LAYER_UNITS = { // how a value reads; anything else is just the number
  volume: v => `${v / 1000} mL`, boxX: v => `${v} mm`, height: v => `${v} mm`, speed: v => `${(v / 1000).toFixed(2)} m/s`, angle: v => `${v}°`,
  tone: v => v ? `${v} %` : LAYER_NAMES.byType, tilt: v => v ? `${v}°` : LAYER_NAMES.flat, tilt2: v => v ? `${v}°` : LAYER_NAMES.flat,
};
const LAYER_KNOBS = Object.fromEntries(Object.entries({ // lowest, highest, step
  volume: [1000, 40000, 1000], minutes: [0, 60, 1], boxX: [60, 300, 5], height: [20, 250, 5], speed: [200, 3000, 50], angle: [-90, 30, 1], repeats: [1, 6, 1], tone: [0, 20, 0.5],
  tilt: [0, 90, 5], tilt2: [0, 90, 5], bubbles: [0, 200, 5],
}).map(([id, [min, max, step]]) => [id, [LAYER_NAMES.knobs[id], min, max, step, LAYER_UNITS[id] || String]]));
const LAYER_PRESETS = {
  fresh: { name: LAYER_NAMES.presets.fresh, minutes: 0 }, minutes5: { name: LAYER_NAMES.presets.minutes5, minutes: 5 },
  thin: { name: LAYER_NAMES.presets.thin, minutes: 30 }, little: { name: LAYER_NAMES.presets.little, volume: 2000, repeats: 1 },
};
// Time / viscosity, in s / (Pa s), from landing until `minutes` later: how far cloth can draw it in.
const layerFlow = minutes => (2 + 60 * minutes) / (LAYER_DEFAULTS.eta / 1000);
const layerOf = (kind, seed) => {
  const { name, ...own } = LAYER_PRESETS[kind] || LAYER_PRESETS.fresh;
  return { ...Object.fromEntries(Object.keys(LAYER_KNOBS).map(id => [id, LAYER_DEFAULTS[id]])), state: 0, ...own, kind: LAYER_PRESETS[kind] ? kind : "fresh", seed };
};
