"use strict";

// SurfaceLiquidLayer: water, coffee or mist on the cover glass. It lies on top of cracks, scratches, grease and dust.
// The graphics chip works out four fields for the whole glass, only when a setting changed:
//   h  thickness in mm (its slope bends what is below)     s  scattering
//   b  trapped bubbles                                     d  dried rims
// The camera's sensor (snap.js) then reads them in linear light, before its colour filters.
//
// ---------- the JSON of a preset, schema_version "1.1" ----------
// {
//   "schema_version": "1.1",         text, "1.something"; required. Presets from 1.0 still load.
//   "pattern_mode": "droplets",      "droplets" | "condensation" | "ring_spatter" | "directional_spatter"
//   "angle": 0,                      0–360 degrees; 0 runs down the phone
//   "spread_radius": 120,            10–120 mm
//   "droplet_density": 0.5,          0–1
//   "seed": 1,                       0–999999, whole
//   "thickness": 0.3, "edge_feather": 0.15, "bubble_density": 0.04, "drying": 0.05,      each 0–1
//   "tint_rgb": [0.94, 0.97, 0.98],  red, green, blue, each 0–1
//   "tint_strength": 0.08, "scattering": 0.05,                                           each 0–1
//   Since 1.1, all optional and 0 when missing:
//   "residue_ring": 0,               0–1: tide mark along the edge
//   "bridge_strength": 0,            0–1: thin necks between drops that nearly touch
//   "gravity_sag": 0,                0–1: drops slide and taper towards "angle"
//   "flow_angle": 0,                 0–360 degrees; where a directional_spatter flies to, 0 is down the phone
//   "elongation": 0, "lobe_asymmetry": 0, "tail_taper": 0                                each 0–1, directional_spatter only
// }
// A field of the wrong type is refused. Numbers out of range are moved into it. A missing field is taken from "water", unknown ones are ignored.
// Pale liquids stay clear, like water: outside condensation they are drawn with a scattering of 0.2 at most.
const LIQUID_VERSION = "1.1";
const LIQUID_MODES = { droplets: "Droplets", condensation: "Condensation", ring_spatter: "Spill with drops", directional_spatter: "Splash from one side" };
const LIQUID_KNOBS = { // name, from, to, step
  angle: ["Direction", 0, 360, 1], spread_radius: ["Spread", 10, 120, 1], droplet_density: ["How many drops", 0, 1, 0.01], seed: ["Pattern number", 0, 999999, 1],
  thickness: ["Thickness", 0, 1, 0.01], edge_feather: ["Soft edges", 0, 1, 0.01], bubble_density: ["Bubbles", 0, 1, 0.01], drying: ["Dried up", 0, 1, 0.01],
  tint_strength: ["Colour strength", 0, 1, 0.01], scattering: ["Cloudy", 0, 1, 0.01],
  residue_ring: ["Tide mark", 0, 1, 0.01], bridge_strength: ["Drops join", 0, 1, 0.01], gravity_sag: ["Running down", 0, 1, 0.01],
  flow_angle: ["Splash towards", 0, 360, 1], elongation: ["Stretched", 0, 1, 0.01], lobe_asymmetry: ["Uneven", 0, 1, 0.01], tail_taper: ["Thin tails", 0, 1, 0.01],
};
const LIQUIDS = {
  water: { name: "Water", pattern_mode: "droplets", angle: 0, spread_radius: 120, droplet_density: 0.5, seed: 1, thickness: 0.3, edge_feather: 0.15, bubble_density: 0.04, drying: 0.05, tint_rgb: [0.94, 0.97, 0.98], tint_strength: 0.08, scattering: 0.05 },
  rain_mist: { name: "Rain", pattern_mode: "droplets", angle: 0, spread_radius: 120, droplet_density: 0.85, seed: 1, thickness: 0.25, edge_feather: 0.3, bubble_density: 0.08, drying: 0.1, tint_rgb: [0.92, 0.95, 0.97], tint_strength: 0.15, scattering: 0.18 },
  coffee_tea: { name: "Coffee or tea", pattern_mode: "ring_spatter", angle: 0, spread_radius: 60, droplet_density: 0.5, seed: 1, thickness: 0.4, edge_feather: 0.2, bubble_density: 0.12, drying: 0.35, tint_rgb: [0.85, 0.72, 0.52], tint_strength: 0.5, scattering: 0.3 },
  condensation: { name: "Condensation", pattern_mode: "condensation", angle: 0, spread_radius: 120, droplet_density: 0.5, seed: 1, thickness: 0.18, edge_feather: 0.5, bubble_density: 0, drying: 0.15, tint_rgb: [0.95, 0.96, 0.98], tint_strength: 0.22, scattering: 0.35 },
};
const LIQUID_FIELDS = ["pattern_mode", "angle", "spread_radius", "droplet_density", "seed", "thickness", "edge_feather", "bubble_density", "drying", "tint_rgb", "tint_strength", "scattering", "residue_ring", "bridge_strength", "gravity_sag", "flow_angle", "elongation", "lobe_asymmetry", "tail_taper"];
const SPLASH_ONLY = ["flow_angle", "elongation", "lobe_asymmetry", "tail_taper"];
const clearIfPale = ({ pattern_mode, tint_rgb, tint_strength, scattering }) => pattern_mode !== "condensation" && Math.min(...tint_rgb) ** (tint_strength * 7) > 0.2 ? Math.min(scattering, 0.2) : scattering;
const liquidOf = (id, seed) => ({ ...Object.fromEntries(LIQUID_FIELDS.map(field => [field, LIQUIDS[id][field] ?? 0])), seed });
const liquidJson = liquid => JSON.stringify({ schema_version: LIQUID_VERSION, ...Object.fromEntries(LIQUID_FIELDS.map(field => [field, liquid[field]])) }, null, 2);

// Takes the text of a preset, or says in plain words what is wrong with it.
function readLiquid(text) {
  let from;
  if (text.length > 20000) throw new Error("That is too long for a preset.");
  try { from = JSON.parse(text); } catch { throw new Error("That isn't valid JSON."); }
  if (!from || typeof from !== "object" || Array.isArray(from)) throw new Error("A preset has to be one JSON object.");
  if (typeof from.schema_version !== "string") throw new Error("schema_version is missing. It should be \"1.1\" or \"1.0\".");
  if (!/^1\.\d+$/.test(from.schema_version)) throw new Error(`This site can't read schema_version ${from.schema_version.slice(0, 20)}, only 1.0 and 1.1.`);
  const own = field => Object.hasOwn ? Object.hasOwn(from, field) : Object.prototype.hasOwnProperty.call(from, field);
  const number = (value, field, low, high) => { if (typeof value !== "number" || !Number.isFinite(value)) throw new Error(`${field} has to be a number.`); return Math.min(high, Math.max(low, value)); };
  const liquid = liquidOf("water", LIQUIDS.water.seed);
  if (own("pattern_mode")) {
    if (typeof from.pattern_mode !== "string" || !Object.keys(LIQUID_MODES).includes(from.pattern_mode)) throw new Error(`pattern_mode has to be one of: ${Object.keys(LIQUID_MODES).join(", ")}.`);
    liquid.pattern_mode = from.pattern_mode;
  }
  for (const [field, [, low, high, step]] of Object.entries(LIQUID_KNOBS)) if (own(field)) { const value = number(from[field], field, low, high); liquid[field] = step === 1 ? Math.round(value) : value; }
  if (own("tint_rgb")) {
    if (!Array.isArray(from.tint_rgb) || from.tint_rgb.length !== 3) throw new Error("tint_rgb has to be three numbers: [red, green, blue].");
    liquid.tint_rgb = from.tint_rgb.map(value => number(value, "tint_rgb", 0, 1));
  }
  return liquid;
}

// Presets saved in this browser: [{ name, preset }], each preset in the format above.
function savedLiquids() {
  try {
    const list = JSON.parse(localStorage.getItem("liquids"));
    return (Array.isArray(list) ? list : []).flatMap(one => { try { return typeof one.name === "string" ? [{ name: one.name, liquid: readLiquid(JSON.stringify(one.preset)) }] : []; } catch { return []; } });
  } catch { return []; }
}
function storeLiquids(list) {
  try { localStorage.setItem("liquids", JSON.stringify(list.map(({ name, liquid }) => ({ name, preset: JSON.parse(liquidJson(liquid)) })))); return true; } catch { return false; }
}

// ---------- on the graphics chip ----------

const NOISE = `
uvec3 pcg(uvec3 v) { v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return v; }
// Smooth chance: spots of about one unit.
float lump(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); ivec2 k = ivec2(i); float v[4]; for (int n = 0; n < 4; n++) v[n] = float(pcg(uvec3(ivec3(k.x + (n & 1) + 4000, k.y + (n >> 1) + 4000, 5))).x >> 8u) / 16777216.; return mix(mix(v[0], v[1], f.x), mix(v[2], v[3], f.x), f.y); }
float lumps(vec2 p) { return .5 * lump(p) + .28 * lump(p * 2.1 + 7.) + .14 * lump(p * 4.3 + 3.) + .08 * lump(p * 8.7); }
float limb(vec2 p, vec2 a, vec2 b, float r) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)) - r; }
`;
const LIQUID_DOTS = 10; // in a millimetre
// h, s, b and d. Positions are in mm, turned so that the liquid runs towards +y.
const LIQUID = `${NOISE}
uniform vec2 area, down, centre, pull; uniform uint seed; uniform float mode, spread, many, thick, feather, bubbles, drying, scatter, residue, bridge, sag, stretch, lobes, taper; out uvec4 result;
vec3 chance(vec2 cell, uint k) { return vec3(pcg(uvec3(ivec2(cell) + 4000, seed * 16u + k)) >> 8u) / 16777216.; }
// Metaballs: how strongly all drops reach a spot, and the nearest one alone. What is left over joins neighbours.
float reachAll = 0., reachOne = 0., linking = 0.;
void link(float e) { if (linking > 0.) { float w = max(0., 1. - e * e / squared(1. + .9 * linking)); w *= w; reachAll += w; reachOne = max(reachOne, w); } }
float near(vec2 c) {
  if (mode > 2.5) { vec2 d = c * vec2(1, 1. + 1.4 * stretch) - centre; float far = length(d); return min(1., exp(-(far - spread * .3) / (spread * (.24 + .3 * stretch)))) * (.12 + .88 * smoothstep(.1, .85, d.y / max(far, .1))); }
  vec2 d = c - centre; float far = length(d); return mode < 1.5 ? smoothstep(spread, spread * .5, far) : min(1., exp(-(far - spread * .32) / (spread * .26))) * (.55 + .65 * max(0., d.y / max(far, .1))); }
// best: how far inside a drop (0 its edge, 1 its middle), and its radius
void join(inout vec2 best, float q, float R) { float k = .12, s = clamp(.5 + .5 * (q - best.x) / k, 0., 1.); best = vec2(mix(best.x, q, s) + k * s * (1. - s), mix(best.y, R, s)); }
void beads(vec2 p, float cell, uint k, float share, float big, inout vec2 best) {
  vec2 i = floor(p / cell);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 at = i + vec2(x, y); vec3 r = chance(at, k), r2 = chance(at, k + 1u); vec2 c = (at + .15 + .7 * r.xy) * cell;
    if (r.z > share * near(c)) continue;
    float R = cell * big * (.35 + .65 * r2.x * r2.x); vec2 d = p - c;
    float heavy = sag * smoothstep(.4, 2.4, R);
    d -= pull * heavy * R * .7;
    if (mode > 2.5 && d.y < 0.) { d.x *= 1. + 1.5 * taper * min(1.5, -d.y / R); d.y /= 1. + .9 * taper; } // tails point back to where it came from
    vec2 aside = vec2(pull.y, -pull.x); float along = dot(d, pull), side = dot(d, aside);
    if (along < 0.) { float grown = max(mode > 2.5 ? 0. : .5 * r2.y * smoothstep(.8, 4., R), (mode > 2.5 ? .8 : .7 + 1.5 * r2.y) * heavy), back = -along / (R * (1. + grown)); side *= 1. + .75 * heavy * back * back * (1.2 - .5 * min(back, 1.)); along /= 1. + grown; } // big ones sag
    d = pull * along + aside * side;
    float uneven = .55 * (lump(d / R * .9 + r2.yz * 40.) - .5) * smoothstep(.2, 1.5, R) + .16 * (lump(d / R * 2.6 + r2.zx * 40.) - .5), e = length(d) / R * (1. + uneven);
    join(best, 1. - e * e, R); link(e);
  }
}
void main() {
  vec2 q0 = gl_FragCoord.xy / ${LIQUID_DOTS}. - area / 2., p = vec2(dot(q0, vec2(down.y, -down.x)), dot(q0, down));
  vec2 best = vec2(-1, 1); float fog = 0.; linking = bridge;
  if (mode < .5) { beads(p, 13., 0u, many * .55, .36, best); beads(p, 5.5, 2u, many * .75, .38, best); beads(p, 2.2, 4u, many * many, .36, best); }
  else if (mode < 1.5) {
    beads(p, 9., 0u, many * .5, .22, best); beads(p, 4., 2u, many * .35, .24, best);
    // Beads that ran left a clear track; a hand may have wiped some of it.
    float track = 0.; vec2 i = floor(p / 9.);
    for (int y = 0; y <= 4; y++) for (int x = -1; x <= 1; x++) {
      vec2 at = i + vec2(x, y); vec3 r = chance(at, 0u), r2 = chance(at, 1u); vec2 c = (at + .15 + .7 * r.xy) * 9.;
      if (r.z > many * .5 * near(c) || r2.z < .45) continue;
      float R = 9. * .22 * (.35 + .65 * r2.x * r2.x), up = c.y - p.y, reach = 9. + 30. * r2.y, wide = R * .8 * sqrt(max(0., 1. - up / reach));
      track = max(track, smoothstep(R + .25, R - .15, length(vec2(p.x - c.x, up))));
      track = max(track, step(0., up) * smoothstep(reach, reach * .6, up) * smoothstep(wide + .35, wide - .35, abs(p.x - c.x + 1.1 * (lump(vec2(p.y * .16, r2.x * 90.)) - .5) * min(1., up / 4.))));
    }
    vec3 r = chance(vec2(1, 2), 9u), r2 = chance(vec2(3, 4), 9u); float wiped = 0.;
    if (r.z > .35) { vec2 a = (r.xy - .5) * area * .5, b = a + vec2(cos(r2.x * 6.283), sin(r2.x * 6.283)) * (14. + 26. * r2.y); wiped = smoothstep(1.2, -.6, limb(p, a, b, 6. + 4. * r2.z) + 3. * (lumps(p * .3) - .5)); }
    fog = near(p) * (1. - .93 * track) * (1. - .95 * wiped) * (.72 + .5 * lumps(p * .09 + 20.));
    linking = 0.; vec2 tiny = vec2(-1, 1); beads(p, 1.6, 4u, .75, .42, tiny); beads(p, .85, 6u, 1., .46, tiny);
    if (wiped > .5) best.x = -1.; else fog *= .62 + .6 * smoothstep(-.1, .6, tiny.x);
    if (tiny.x > 0. && best.x < 0.) best = vec2(tiny.x * step(.25, fog) * fog, tiny.y);
  } else if (mode < 2.5) {
    vec2 d = (p - centre) / vec2(1, 1.25); d.y /= d.y > 0. ? 1. + sag * 1.3 * squared(lump(vec2(d.x * .24 + 70., 3.))) : 1.; vec3 r = chance(vec2(5, 6), 9u);
    float e = length(d) / (spread * .34) + .85 * (lumps(p / (spread * .3) + r.xy * 60.) - .5);
    beads(p, 8., 0u, many * .8, .3, best); beads(p, 3.2, 2u, many * .9, .34, best); beads(p, 1.4, 4u, many * .8, .36, best);
    join(best, 1. - e * e, spread * .34); link(e);
  } else {
    // A splash from one side: a stretched pool, uneven lobes ahead of it, and spray that fans out the same way.
    float longer = 1. + 1.4 * stretch, R = spread * .26; vec2 q = p / vec2(1, longer), d = (p - centre) / vec2(1, longer); vec3 r = chance(vec2(5, 6), 9u);
    float along = dot(d, pull); d -= pull * max(0., along) * (1. - 1. / (1. + sag * 1.3 * squared(lump(vec2(dot(d, vec2(pull.y, -pull.x)) * .24 + 70., 3.)))));
    float ragged = .85 * (lumps(p / (spread * .28) + r.xy * 60.) - .5), e = length(d) / R + ragged;
    beads(q, 7.5, 0u, many * .85, .3, best); beads(q, 3., 2u, many * .95, .3, best); beads(q, 1.3, 4u, many * .9, .3, best);
    join(best, 1. - e * e, R); link(e);
    if (lobes > 0.) for (int n = 0; n < 4; n++) {
      vec3 a = chance(vec2(n, 11), 12u); vec2 to = vec2((a.x - .5) * 2.2 * lobes, .35 + .3 * float(n) * lobes) * R; float R2 = R * (.22 + .4 * a.y) * (.5 + .5 * lobes), e2 = length(d - to) / R2 + ragged * .7;
      join(best, 1. - e2 * e2, max(2.6, R2)); link(e2);
    }
  }
  // Necks of water between drops that nearly touch. They stay far below the drops themselves.
  if (bridge > 0.) { float edge = squared(1. - 1. / squared(1. + .9 * bridge)), neck = reachAll - reachOne > .004 ? .3 * min(1., (reachAll - edge) / (1. - edge)) : 0.; if (neck > 0.) best.x = max(best.x, neck); }
  // Drying: it shrinks from its old edge and leaves a rim there. A puddle is flat, only its edge is round.
  float flat2 = max(1., best.y / 2.6), left = drying * .3 / flat2, u = clamp((best.x - left) / (1. - left) * flat2, 0., 1.);
  u = 1. - (1. - u) * (1. - u);
  float h = thick * min(best.y, 2.6) * .8 * pow(u, mix(.55, 1.7, feather)); if (best.y > 5.) h *= .75 + .5 * lump(p * .1 + 9.);
  float inner = best.x * flat2, rim = drying > 0. && inner > 0. ? smoothstep(0., .03, inner) * (exp(-inner / (.05 + .18 * drying)) + .12 * step(best.x, left)) * (.45 + .9 * lumps(p * 1.7 + 50.)) * min(1., drying * 2.2) : 0.;
  // Tide mark: what was dissolved gathers at the outer edge, a fainter line further in is from later.
  if (residue > 0. && inner > 0.) rim = max(rim, residue * smoothstep(0., .02, inner) * (exp(-squared(inner / .5)) + .3 * exp(-squared((inner - 1.5) / .2))) * (.4 + .9 * lumps(p * 1.3 + 80.)));
  float b = 0.;
  if (bubbles > 0. && h > .05) { vec2 i = floor(p / 1.5); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 at = i + vec2(x, y); vec3 r = chance(at, 10u), r2 = chance(at, 11u); if (r.z > bubbles * (.1 + 2.4 * squared(lump(at * .16 + 30.)))) continue; float R = .16 + .42 * r2.x * r2.x, e = length(p - (at + .2 + .6 * r.xy) * 1.5) / R; if (e < 1.) b = max(b, sqrt(1. - e * e) * smoothstep(.05, .2, h)); } }
  float s = scatter * max(fog, smoothstep(0., .3, u) * (.35 + .65 * min(1., h / (thick * 1.6 + .02))));
  result = uvec4(clamp(vec4((h + .12 * b) / 4., s, b, rim), 0., 1.) * 65535.);
}`;
// What the sensor needs: slope, thickness and how wet; then s, b, d. Both get smaller copies, for when the glass is out of focus.
const LIQUID_READY = `
uniform usampler2D from; uniform float part; out vec4 result;
vec4 of(ivec2 p) { return vec4(texelFetch(from, clamp(p, ivec2(0), textureSize(from, 0) - 1), 0)) / 65535.; }
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy); vec4 me = of(at); float s[9]; for (int n = 0; n < 9; n++) s[n] = of(at + ivec2(n % 3 - 1, n / 3 - 1)).x * 4.;
  vec2 slope = vec2(s[2] + 2. * s[5] + s[8] - s[0] - 2. * s[3] - s[6], s[6] + 2. * s[7] + s[8] - s[0] - 2. * s[1] - s[2]) * ${LIQUID_DOTS}. / 8.;
  // The root keeps small slopes exact in eight bits.
  result = part < .5 ? vec4((sign(slope) * sqrt(min(abs(slope) / 2., 1.)) * 127. + 128.) / 255., min(1., me.x * 2.), smoothstep(0., .025, me.x * 4.)) : vec4(me.yzw, 1);
}`;
