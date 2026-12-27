// The shape of a phone, said once: Fast and Ray traced both read it from here.
// The outline and its size are in fronts.js, what sits on the sides in sides.js; this is how the sides curve from the front to the back.
// Every point: how deep below the glass, and how far inside the widest place, in mm. `ends`: the short sides, where they differ.
// MEASURED: outlines of photos taken straight from the side (0.1 to 0.2 mm; the first and last 0.3 mm are unsure, as edges are soft there).
// PARTLY: which zones there are and how deep was seen in photos, how far they curve in is estimated. GUESSED: from the description of the shape only.
const CURVES = {
  nexus5: { sides: [[0, 1], [0.2, 0.75], [0.65, 0.45], [1.6, 0.32], [3.1, 0.16], [5.6, 0], [6, 0.08], [6.4, 0.37], [6.9, 1.1], [7.4, 2.2], [7.9, 3.8], [8.6, 7]], ends: [[0, 0.8], [0.1, 0.58], [0.65, 0.37], [1.2, 0.33], [2.3, 0.18], [4.5, 0], [5.6, 0.07], [6.15, 0.35], [6.7, 1.1], [7.25, 2.35], [7.8, 4.3], [8.6, 7]], how: "measured" },
  galaxyS6: { sides: [[0, 1.6], [0.4, 1], [0.8, 0.72], [1.55, 0.42], [2.3, 0.2], [3.4, 0.02], [3.8, 0], [4.6, 0.1], [5.3, 0.33], [6.1, 0.7], [6.8, 1.3]], ends: [[0, 1.8], [0.5, 1.15], [0.95, 0.77], [1.8, 0.4], [2.7, 0.17], [4, 0], [4.85, 0.09], [5.7, 0.4], [6.2, 0.65], [6.8, 1.2]], how: "measured" },
  nexus4: { sides: [[0, 1.3], [0.3, 0.7], [0.6, 0.28], [1.1, 0], [4.8, 0], [5.4, 0.21], [7.4, 1.63], [8.2, 2.41], [8.6, 3.1], [9.1, 5]], ends: [[0, 1.3], [0.3, 0.75], [0.6, 0.39], [1.1, 0], [4, 0], [4.5, 0.44], [5.1, 0.9], [6.5, 1.8], [8, 3.13], [8.6, 4], [9.1, 5.5]], how: "measured" },
  nexus5x: { sides: [[0, 1.9], [0.3, 1.5], [0.7, 0.8], [1, 0.46], [1.5, 0.34], [4.4, 0.04], [5.9, 0], [6.4, 0.55], [6.9, 1.35], [7.4, 2.63], [7.9, 5]], ends: [[0, 1.3], [0.4, 0.9], [0.7, 0.42], [1, 0.25], [3.2, 0.07], [5.7, 0], [6.2, 0.37], [6.7, 1.08], [7.2, 2.08], [7.9, 5]], how: "measured" },
  pixel2: { sides: [[0, 1.5], [0.2, 1.2], [0.5, 0.82], [1.2, 0.23], [2.7, 0], [4.6, 0], [5.4, 0.13], [5.8, 0.4], [6.6, 1.26], [7.1, 2.21], [7.8, 5]], ends: [[0, 1.3], [0.5, 0.71], [1.2, 0.18], [2.7, 0], [4.6, 0], [5.6, 0.24], [6.3, 0.99], [7.1, 2.07], [7.8, 4.5]], how: "measured" },
  lgG2: { sides: [[0, 1.3], [0.3, 0.8], [0.6, 0.34], [1.4, 0.09], [2.5, 0], [2.8, 0.19], [3.6, 0.26], [4.2, 0.42], [5, 0.92], [5.8, 2.09], [6.7, 3.72], [7.5, 5.82], [8.9, 9]], ends: [[0, 1.2], [0.6, 0.49], [1.4, 0.18], [2.4, 0], [3.1, 0.34], [4.2, 0.49], [5, 0.73], [5.8, 1.23], [6.7, 2.1], [7.5, 3.1], [8.1, 5.05], [8.9, 8]], how: "measured" },
  galaxyS8: { sides: [[0, 3.4], [0.2, 2.7], [0.5, 2.06], [0.8, 1.54], [1.2, 0.68], [1.8, 0.2], [3, 0], [3.8, 0.07], [5.8, 0.39], [6.5, 1.1], [7, 1.69], [7.6, 2.4], [8, 3.6]], how: "measured" }, // the ends: the same, estimated
  pixel6: { sides: [[0, 2.4], [0.3, 2.1], [0.8, 1.6], [1.4, 1.09], [1.9, 0.71], [3.3, 0.2], [4.2, 0.04], [5.5, 0], [6.1, 0.04], [7.5, 0.34], [8.3, 0.8], [8.9, 1.8]], ends: [[0, 2.2], [0.6, 1.8], [1.1, 1.39], [1.7, 0.93], [2.5, 0.5], [3.6, 0.16], [5, 0], [6.1, 0.08], [7.2, 0.33], [8.1, 0.65], [8.9, 1.5]], how: "measured" },
  gingerbread: { sides: [[0, 1.4], [0.4, 0.7], [1, 0.25], [2, 0], [3.7, 0.05], [5.5, 0.6], [7.5, 2], [9.2, 4], [10.9, 8]], how: "partly" },
  galaxyS3: { sides: [[0, 1.2], [0.4, 0.75], [1, 0.4], [2.2, 0.08], [3.2, 0], [4.4, 0.15], [5.8, 0.8], [7.2, 2.4], [8.6, 6]], how: "partly" },
  galaxyS4: { sides: [[0, 0.7], [0.5, 0.2], [0.8, 0], [4.8, 0.05], [5.6, 0.4], [6.6, 1.5], [7.9, 4.5]], how: "partly" },
  galaxyS24: { sides: [[0, 0.6], [0.18, 0.3], [0.6, 0], [7, 0], [7.42, 0.3], [7.6, 0.6]], how: "partly" },
  oneui: { sides: [[0, 2.4], [0.4, 1.6], [1, 0.9], [1.8, 0.35], [2.9, 0.04], [3.9, 0], [5, 0.12], [6, 0.6], [7, 1.6], [7.9, 3.2]], how: "partly" },
  huawei: { sides: [[0, 1.1], [0.5, 0.5], [1.1, 0.15], [2, 0], [5.6, 0], [6.6, 0.3], [7.2, 0.9], [7.5, 1.4]], how: "partly" },
  p40lite: { sides: [[0, 1.1], [0.5, 0.6], [1.3, 0.15], [2.6, 0], [4, 0.05], [5.4, 0.5], [6.5, 1.4], [7.3, 2.6], [8.7, 4]], how: "partly" },
  redmi: { sides: [[0, 0.9], [0.5, 0.5], [1.4, 0.12], [3.4, 0], [4.6, 0.12], [5.8, 0.7], [6.8, 1.8], [8.4, 4]], how: "partly" },
  pixel3: { sides: [[0, 1.8], [0.5, 1], [1.2, 0.5], [2, 0.25], [3, 0.06], [4.2, 0], [5.4, 0.1], [6.5, 0.5], [7.2, 1.3], [7.9, 2.8]], how: "partly" },
  pixel8: { sides: [[0, 1], [0.4, 0.72], [1.2, 0.35], [2.4, 0.08], [3.6, 0], [4.8, 0.12], [6.2, 0.7], [7.2, 1.4], [8.2, 2.4], [8.9, 3.6]], how: "partly" },
};
CURVES.nexus5lollipop = CURVES.nexus5; CURVES.huaweiDual = CURVES.huawei;

// The same as numbers for the shaders. For each of 33 depths from the front to the back: how far inside the long sides are, the short ones, and how steeply each leans.
// Smoothed over a quarter of a millimetre, so that reflections run round it without kinks.
// A case has its own curve, moulded round and drawn in 1 mm at the back (an estimate). `straight`: the front edge isn't rounded off, for when something has run over it.
const CURVE_STEPS = 32;
function curveOf(phone, thick, { cased = false, straight = false } = {}) {
  const list = new Float32Array((CURVE_STEPS + 1) * 4), { sides, ends = sides } = CURVES[phone] || { sides: [[0, 0], [thick * 0.35, 0], [thick, 1.6]] };
  // Through the points without corners and without swinging past them (Fritsch and Carlson).
  const at = (points, deep) => {
    const i = Math.max(1, points.findIndex(p => p[0] >= deep)), n = points[i][0] >= deep ? i : points.length - 1, slope = k => k < 1 || k >= points.length ? null : (points[k][1] - points[k - 1][1]) / (points[k][0] - points[k - 1][0]);
    const lean = k => { const u = slope(k), v = slope(k + 1); return u == null ? v : v == null ? u : u * v <= 0 ? 0 : 2 * u * v / (u + v); }, [a, b] = [points[n - 1], points[n]], long = b[0] - a[0], t = Math.min(1, Math.max(0, (deep - a[0]) / long));
    return a[1] * (1 + 2 * t) * (1 - t) ** 2 + long * lean(n - 1) * t * (1 - t) ** 2 + b[1] * t * t * (3 - 2 * t) + long * lean(n) * t * t * (t - 1);
  };
  [sides, ends].forEach((points, k) => {
    const widest = points.reduce((a, b) => b[1] < a[1] ? b : a)[0], raw = deep => cased ? Math.max(0, (deep / thick - 0.35) / 0.65) ** 2.2 : straight && deep < widest ? 0 : deep < 0 ? at(points, 0) - (at(points, 0) - at(points, 0.4)) / 0.4 * deep : at(points, Math.min(thick, deep));
    const soft = (deep, wide) => { let sum = 0, all = 0; for (let n = -6; n <= 6; n++) { const w = Math.exp(-n * n / 8); sum += w * raw(deep + n / 4 * wide); all += w; } return sum / all; };
    let least = 9, steep = -9;
    for (let i = 0; i <= CURVE_STEPS; i++) { const deep = i / CURVE_STEPS * thick; least = Math.min(least, list[4 * i + k] = soft(deep, 0.25)); }
    for (let i = 0; i <= CURVE_STEPS; i++) { const deep = i / CURVE_STEPS * thick, a = Math.max(0, deep - 0.15), b = Math.min(thick, deep + 0.15); list[4 * i + k] -= least; list[4 * i + 2 + k] = (soft(b, 0.45) - soft(a, 0.45)) / (b - a); if (deep < widest && !cased) steep = list[4 * i + 2 + k] = Math.max(steep, list[4 * i + 2 + k]); }
  });
  return list;
}
const curveAt = (list, thick, deep, end) => { const x = Math.min(1, Math.max(0, deep / thick)) * CURVE_STEPS, i = Math.min(CURVE_STEPS - 1, Math.floor(x)); return list[4 * i + end] + (list[4 * i + 4 + end] - list[4 * i + end]) * (x - i); };

const SHAPE_LOOK = `
uniform vec4 outCurve[${CURVE_STEPS + 1}]; uniform float curveDeep;
// 0 on the long sides, 1 on the short ones, in between at the corners. b: from the middle, to the right and down.
float endness(vec2 b, vec2 half2, float round2) { vec2 q = max(abs(b) - half2 + round2, 0.); return q.x + q.y > 0. ? q.y * q.y / dot(q, q) : abs(b.y) - half2.y > abs(b.x) - half2.x ? 1. : 0.; }
// This deep below the glass: how far inside its widest place the side is, and how it leans (below 0 towards the front, above 0 towards the back).
vec2 curved(float deep, float end) { float x = clamp(deep / curveDeep, 0., .9999) * ${CURVE_STEPS}.; int i = int(x); vec4 v = mix(outCurve[i], outCurve[i + 1], x - float(i)); return mix(v.xz, v.yw, end); }
float inwards(float deep, float end) { return curved(deep, end).x; }
`;
