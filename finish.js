"use strict";

// What the sides of a phone are made of, said once for Fast and Ray traced: zones from the front to the back.
// A zone: down to which depth in mm (or two: on the long sides, on the short ones), its material, its colour (or two: of the dark and of the light phone).
// Depths: measured in the photos named in CREDITS.md, except those marked. The materials are as published or seen there. How rough and how
// metallic each is, is ESTIMATED by eye from the same photos, and so are the colours, because no photo says how bright its light was.
const MATERIALS = { // how much of a metal, how rough, brushed along the edge (1) or not
  glass: [0, 0.01, 0], gloss: [0, 0.01, 0], satin: [0, 0.2, 0], matte: [0, 0.42, 0], seam: [0, 0.5, 0],
  chrome: [1, 0.015, 0], polished: [0.95, 0.05, 0], brushed: [0.9, 0.2, 1], blasted: [0.9, 0.24, 0], coated: [0.45, 0.3, 0], flaked: [0.35, 0.22, 0], glitter: [0.3, 0.36, 0], lacquer: [0.7, 0.05, 0],
};
const FINISHES = {
  gingerbread: { zones: [[3.5, "gloss", "#0b0b0d"], [3.7, "seam", "#030303"], [3.85, "lacquer", "#a4a5a9"], [99, "flaked", "#464347"]], keys: "lacquer" }, // under the seam a thin shiny lip: seen on a photo, its width estimated
  nexus4: { zones: [[1.1, "glass", "#08080a"], [2.2, "chrome", "#c9cacd"], [2.35, "seam", "#050506"], [99, "glitter", "#2b2829"]], keys: "chrome", domed: true }, // where the ring begins: estimated from a photo at a slant
  nexus5: { zones: [[0.3, "gloss", "#121214"], [5.6, "matte", "#1f2123"], [5.8, "seam", "#060606"], [99, "matte", "#1f2123"]], keys: "lacquer" }, // the keys are ceramic
  nexus5x: { zones: [[0.3, "glass", "#0a0a0b"], [4.3, "matte", "#2d2e30"], [4.5, "seam", "#070707"], [99, "matte", "#2d2e30"]], keys: "matte" },
  pixel2: { zones: [[0.8, "glass", "#08080a"], [99, "coated", "#3a3b3e"]], keys: "coated" },
  pixel3: { zones: [[1.9, "glass", "#08080a"], [6.5, "gloss", "#1a1b1d"], [99, "glass", "#121315"]], keys: "gloss" },
  pixel6: { zones: [[1, "glass", "#08080a"], [7.1, "coated", "#2d2e31"], [99, "glass", "#1b1c1f"]], keys: "coated" },
  pixel8: { zones: [[0.15, "glass", "#08080a"], [6.2, "blasted", "#45464a"], [99, "glass", "#1a1b1d"]], keys: "blasted" },
  lgG2: { zones: [[2.5, "gloss", "#0a0a0c"], [3.2, "chrome", "#c9cbce"], [3.6, "seam", "#040404"], [99, "gloss", "#0d0d10"]], keys: "gloss" },
  galaxyS3: { zones: [[0.05, "glass", "#101827"], [1, "chrome", ["#b4bccb", "#d7dade"]], [[5.2, 3.6], "brushed", ["#3f4858", "#3c3e43"]], [[5.3, 3.7], "seam", "#05060a"], [99, "gloss", ["#1a2540", "#e6e8e9"]]], keys: "polished", taper: 55 }, // how deep the band goes: estimated. It gets narrower along the whole side, as seen on photos of both
  galaxyS4: { zones: [[0.05, "glass", "#0c0e12"], [0.5, "chrome", "#d3d6da"], [4.8, "brushed", ["#b4b8bd", "#c3c7cc"]], [4.9, "seam", "#08090c"], [99, "gloss", ["#10141f", "#eceeef"]]], keys: "polished" },
  galaxyS6: { zones: [[0.4, "glass", ["#0a0f1a", "#dfe0e0"]], [6.35, "blasted", ["#848c9b", "#d2d3d4"]], [6.45, "seam", "#08090c"], [99, "glass", ["#0c1424", "#e8e9e9"]]], keys: "blasted" },
  galaxyS8: { zones: [[[2.6, 0.9], "glass", "#07080a"], [[5.1, 7], "polished", "#5a5d65"], [99, "glass", "#0a0b0e"]], keys: "polished" },
  oneui: { zones: [[[2.4, 0.9], "glass", "#07080a"], [[4.6, 7], "polished", "#8f9197"], [99, "glass", "#33353a"]], keys: "polished" },
  galaxyS24: { zones: [[0.25, "glass", "#07080a"], [7.35, "blasted", "#666b73"], [99, "glass", "#24262a"]], keys: "blasted" },
  huawei: { zones: [[0.3, "gloss", "#0b0c0e"], [0.9, "polished", "#8b8d94"], [7.1, "blasted", "#5c5e65"], [99, "polished", "#74767d"]], keys: "blasted" }, // both bevels: estimated
  p40lite: { zones: [[0.8, "gloss", "#07080a"], [5.8, "lacquer", "#227a62"], [99, "lacquer", "#1c8a6a"]], keys: "lacquer" }, // how deep the lower bevel begins: estimated
  redmi: { zones: [[0.5, "gloss", "#08090a"], [99, "coated", "#33363b"]], keys: "coated" },
};
FINISHES.nexus5lollipop = FINISHES.nexus5; FINISHES.huaweiDual = FINISHES.huawei;
const ZONES = 8;
// For the shaders: down to where on the long and on the short sides, how metallic, how rough (below 0: brushed). The last one is that of the keys.
function finishOf(phone) {
  const list = new Float32Array((ZONES + 1) * 4), put = (i, until, material) => { const [metal, rough, grain] = MATERIALS[material], [side, end] = Array.isArray(until) ? until : [until, until]; list.set([side, end, metal, grain ? -rough : rough], i * 4); };
  const { zones, keys } = FINISHES[phone];
  for (let i = 0; i < ZONES; i++) { const [until, material] = zones[Math.min(i, zones.length - 1)]; put(i, until, material); }
  put(ZONES, taperOf(phone), keys);
  return list;
}
// How far a place on a long side already belongs to the end of the phone, 0 to 1: towards the corners the zones run over into those of the short sides.
const taperOf = phone => FINISHES[phone].taper || widestOf(phone)[2] * 1.5; // over how many mm
const nearEnd = (toEnd, round, taper) => { const t = Math.min(1, Math.max(0, (toEnd - round * 0.7) / taper)); return 1 - t * t * (3 - 2 * t); };
const FINISH_LOOK = `
uniform vec4 finish[${ZONES + 1}];
float nearEnd(vec2 b, vec2 half2, float round2) { vec2 q = abs(b) - half2 + round2; return q.x > q.y ? 1. - smoothstep(round2 * .7, round2 * .7 + finish[${ZONES}].x, half2.y - abs(b.y)) : 1.; }
// How metallic, how rough, whether brushed.
vec3 finishAt(float deep, float end) { for (int i = 0; i < ${ZONES}; i++) if (deep < mix(finish[i].x, finish[i].y, end)) return vec3(finish[i].z, abs(finish[i].w), finish[i].w < 0. ? 1. : 0.); return vec3(0, .1, 0); }
float gGrain = 1.; // of the dot being traced
float speck5(vec2 q) { uvec2 c = uvec2(ivec2(floor(q)) + 32768); uint h = c.x * 1597334677u ^ c.y * 3812015801u; h = (h ^ h >> 15) * 2246822519u; h ^= h >> 13; return float(h & 65535u) / 65535.; }
/* The grain of blasted metal, and the flakes in glittering paint. at: in mm, wide: how many mm one dot of the photo covers. Sizes as seen on the photos of the Galaxy S6 and Nexus 4, strength by eye. */
float grainOf(vec2 at, vec3 fin, float wide) {
  float near5 = 1. - smoothstep(.07, .2, wide); if (near5 <= 0.) return 1.;
  if (fin.x > .8 && fin.y > .22 && fin.z < .5) return 1. + near5 * .5 * (.6 * speck5(at / .09) + .4 * speck5(at / .16 + 40.) - .5);
  if (fin.x > .25 && fin.x < .4) { float k = speck5(at / .11); return 1. + near5 * (k > .96 ? (fin.y > .3 ? 450. : 90.) * (k - .96) : 0.); }
  return 1.;
}
`;
// Fast sees the same surroundings as the tracer: the window, the narrow one opposite, the room and the table, each as blurred as the side is rough.
const AROUND_LOOK = `
#define SIDED
uniform float bowed;
uniform vec3 camR, camU, camF, lampDir, roomLight; uniform float foc;
/* How much of a window that wide a side sees that scatters what it mirrors: the tracer tilts the surface by .7 of its roughness, which turns the mirrored light by twice that. */
float within(float x, float wide, float rough) { float s = 1.98 * rough + .01; return .5 * (tanh(1.2 * (wide - x) / s) + tanh(1.2 * (wide + x) / s)); }
float aroundOf(vec3 d, float rough, int c) {
  vec3 k = vec3(dot(d, camR), dot(d, camU), -dot(d, camF)); vec2 q = 2. * k.xy / max(1. + k.z, .15); q *= vec2(flip > .5 ? -1. : 1., 1.) * foc / size;
#ifdef OWN
  if (around.w > 0.) return pow(textureLod(room, roundAt(d), clamp(log2(1. + rough * .225 * float(textureSize(room, 0).x)), 0., 8.))[c], 4.) * around.w * lamp[c] * 2. * roomLight[c];
#endif
  float e = pow(textureLod(room, q + .5 + roomAt, clamp(log2(1. + rough * 90. * (1. + rough * 35.)), 0., 8.))[c], 3.) * roomTop * roomLight[c];
  { // what lies below the horizon the table hides, gradually for a rough side (in sides.js)
    float sun = lamp[c] * ambient, z = dot(d, lampDir);
    if (z > 0.) { vec3 u = normalize(cross(vec3(0, 0, 1), lampDir)), v = cross(lampDir, u), p = d / z - lampDir; float x = abs(dot(p, u)), y = abs(dot(p, v)), bars = smoothstep(.04, .08, x / .28) * smoothstep(.06, .12, abs(dot(p, v) / .22 + .2));
      e += sun * .75 * ${Math.PI} / (4. * .28 * .22 * .74 * max(lampDir.z, .2)) * within(x, .28, rough) * within(y, .22, rough) * mix(bars, .74, min(1., rough * 12.)); }
    vec3 t = normalize(vec3(-lampDir.xy * .9 + .35 * vec2(lampDir.y, -lampDir.x), .55)); z = dot(d, t);
    if (z > 0.) { vec3 u = normalize(cross(vec3(0, 0, 1), t)), v = cross(t, u), p = d / z - t; e += sun * .2 * ${Math.PI} / (4. * .06 * .3 * .9 * .5) * within(abs(dot(p, u)), .06, rough) * within(abs(dot(p, v)), .3, rough); }
  }
  return e;
}
`;
