"use strict";

// A photo of the screen, taken with another phone. The phone lies on a photographed surface or is held up in a photographed
// room, another room is mirrored in its glass, and a camera of that time looks at it: every point of its sensor sees one spot
// of the scene through a red, green or blue filter. It all runs on the graphics chip, so it can follow a slider.
const SURFACES = {}; // filled by surfaces/*.js, each loaded when first needed
const GLASS = {}; // the same for glass/*.js
const LYING_ON = { table: "Old table", oak: "Light wood", dark: "Dark wood", floor: "Floor", cloth: "Tablecloth", bed: "Bed sheet", carpet: "Carpet", leather: "Leather sofa" };
const HELD_IN = { lounge: "Living room", sofa: "Room with a sofa", bedroom: "Bedroom", hotel: "Hotel room", kitchen: "Kitchen", bathroom: "Bathroom", christmas: "Christmas", pub: "Pub", garage: "Garage", street: "Street at night" };
const SURFACE_NAMES = { ...LYING_ON, ...HELD_IN };
const GLASS_NAMES = { clean: "Clean", dirty: "Greasy", scratched: "Scratched", foil: "Old peeling foil", cracked: "Cracked", wrecked: "Cracked, under old foil" };
const SCANS = ["prints", "smear", "crumbs", "dust"];

// Samsung and the newer Pixels have OLED screens: every pixel has a green dot, but only every other one a red or a blue.
const OLED = ["galaxyS3", "galaxyS4", "galaxyS6", "galaxyS8", "oneui", "galaxyS24", "pixel2", "pixel3", "pixel6", "pixel8"];
// Pixels across the panel, pixels per inch, and pixels across the picture: some phones draw fewer than they have.
const PANELS = {
  gingerbread: [480, 233], nexus4: [768, 318], galaxyS3: [720, 306], nexus5: [1080, 445], nexus5lollipop: [1080, 445], nexus5x: [1080, 423], galaxyS4: [1080, 441], galaxyS6: [1440, 577],
  huawei: [1080, 424], huaweiDual: [1080, 424], lgG2: [1080, 424], pixel2: [1080, 441], pixel3: [1080, 443], galaxyS8: [1440, 570, 1080], redmi: [1080, 403], p40lite: [1080, 398],
  oneui: [1440, 563, 1080], pixel6: [1080, 411], pixel8: [1080, 428], galaxyS24: [1080, 416],
};
const CAMERAS = [ // up to that year: width, grain from light and from the electronics, smoothing, sharpening, colour, tint
  { to: 2013, w: 1200, shot: 0.0019, read: 0.00005, smear: 1, sharp: 0.9, color: 1.02, tint: [1.05, 1, 0.9] },
  { to: 2016, w: 1200, shot: 0.001, read: 0.00002, smear: 1.15, sharp: 1.15, color: 1.1, tint: [1.02, 1, 0.97] },
  { to: 2020, w: 1440, shot: 0.00045, read: 0.000008, smear: 1.3, sharp: 1.2, color: 1.14, tint: [1, 1, 1] },
  { to: 9999, w: 1440, shot: 0.00022, read: 0.000003, smear: 1.5, sharp: 1.45, color: 1.18, tint: [1, 1, 1.01] },
];

// Everything about such a photo that has a slider in Edit: group, name, lowest, highest.
const KNOBS = {
  near: ["Camera", "Zoom", 60, 220], left: ["Camera", "Left or right", -50, 50], up: ["Camera", "Up or down", -50, 50], tilt: ["Camera", "Slant", 0, 100], turn: ["Camera", "Turned", -45, 45],
  blur: ["Camera", "Out of focus", 0, 100], shake: ["Camera", "Shaken", 0, 100], expose: ["Camera", "Brightness", -100, 100], grain: ["Camera", "Grain", 0, 100],
  room: ["Light", "Room light", 0, 100], warm: ["Light", "Warm light", 0, 100], mirror: ["Light", "Reflections", 0, 100],
  waves: ["Screen", "Wavy lines", 0, 100], bands: ["Screen", "Dark bands", 0, 100],
  cracks: ["Glass", "Cracks", 0, 100], scratches: ["Glass", "Scratches", 0, 100], prints: ["Glass", "Fingerprints", 0, 100], crumbs: ["Glass", "Crumbs", 0, 100], film: ["Glass", "Old foil", 0, 100],
};

const dice = seed => { let state = seed >>> 0; return () => { state = state + 0x6d2b79f5 | 0; let t = Math.imul(state ^ state >>> 15, 1 | state); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const between3 = (random, a, b) => a + random() * (b - a);

const randomSnap = () => ({
  seed: int(1, 2 ** 31), samsung: chance(0.4), flashRoll: Math.random(), angleRoll: Math.random(), surface: pick(Object.keys(chance(0.45) ? LYING_ON : HELD_IN)), lightRoll: Math.random(),
});
// What the glass of a phone has been through. It is decided with the phone, so all its photos show the same cracks.
const randomGlass = () => ({ roll: Math.random(), seed: int(1, 2 ** 31) });
function glassKind(roll, bad, year) {
  const film = year < 2019 ? 1 : 0.5;
  for (const [kind, share] of [["wrecked", (0.02 + 0.08 * bad) * film], ["cracked", 0.05 + 0.14 * bad], ["foil", (0.08 + 0.26 * bad) * film], ["scratched", 0.1 + 0.2 * bad], ["dirty", 0.2 + 0.15 * bad]]) {
    if (roll < share) return kind;
    roll -= share;
  }
  return "clean";
}

// What the photo is like: from chance, the slider for how bad it is, and what was chosen by hand.
function snapFor(roll, manual, time, owned) {
  const bad = settings.snapBad / 100, year = new Date(time).getFullYear(), surface = manual.snapSurface || roll.surface, held = surface in HELD_IN, seed = manual.snapSeed || roll.seed;
  const light = manual.snapLight || (surface === "street" ? "evening" : roll.lightRoll < 0.25 ? "dark" : roll.lightRoll < 0.6 ? "evening" : "day"), kind = manual.snapGlass || glassKind(owned.roll, bad, year);
  const random = dice(seed ^ 0x5bd1e995), some = (a, b) => between3(random, a, b), mine = dice(owned.seed ^ 0x2545f491), own = (a, b) => between3(mine, a, b);
  const angle = (0.25 + 0.75 * roll.angleRoll) * (0.35 + bad), [low, high] = { day: [80, 96], evening: [61, 79], dark: [3, 24] }[light];
  const focus = some(0.18, 0.34) + (light === "dark" ? 0.08 : 0) + bad * some(0, 0.32), shaken = random() < bad * 0.7 ? some(0.4, 1.5) * bad : 0, foiled = kind === "foil" || kind === "wrecked", broken = kind === "cracked" || kind === "wrecked";
  const set = {
    near: 100, left: 0, up: 0, tilt: angle * 66, turn: some(-1, 1) * (1.5 + 7 * angle), blur: ((focus - 0.12) / 2.4) ** (2 / 3) * 100, shake: shaken * 33, expose: 0, grain: 50,
    room: some(low, high), warm: some(0, 100), mirror: random() < 0.62 ? some(24, 50) : some(4, 10), waves: random() < 0.88 ? some(30, 80) : some(5, 15), bands: random() < 0.65 ? some(12, 30 + 45 * bad) : 0,
    cracks: broken ? own(38, 60 + 40 * bad) : 0, scratches: { clean: own(0, 12), dirty: own(8, 25), scratched: own(55, 100), foil: own(45, 95), cracked: own(10, 45), wrecked: own(45, 95) }[kind],
    prints: { clean: own(10, 28), dirty: own(65, 100), scratched: own(25, 60), foil: own(45, 90), cracked: own(20, 60), wrecked: own(55, 100) }[kind], crumbs: { clean: own(0, 15), dirty: own(30, 80) }[kind] ?? own(10, 50), film: foiled ? own(55, 100) : 0,
  };
  for (const id in set) set[id] = Math.round(set[id]);
  return { seed, samsung: roll.samsung, year, surface, held, light, kind, flash: manual.snapFlash ? manual.snapFlash === "yes" : roll.flashRoll < 0.04 + bad * 0.16, glass: manual.snapBreak || owned.seed, set: { ...set, ...manual.snapSet } };
}

// ---------- the graphics chip ----------

const VERTEX = "#version 300 es\nvoid main() { gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0, 1); }";
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp usampler2D;
#define PACK (65535. / 3.2)
`;
// What the sensor sees. Every photo pixel is made of four sensor dots: one red, two green, one blue.
const SENSOR = `${HEAD}
uniform sampler2D front, glow, screen, surface, room, grime, film, cracks, pieces, scratches;
uniform vec2 size, glassSize; uniform vec3 H0, H1, H2; uniform vec4 body; uniform vec4 frontAt; uniform vec3 hole; uniform vec2 off; uniform vec4 shown; uniform vec3 px; uniform vec2 mm; uniform float per, bend; uniform bool oled, held, filmed, broken;
uniform vec4 focus; uniform vec2 focusAt, shake, roll, behind, roomAt; uniform float flip;
uniform vec4 waveU, waveV; uniform vec3 waveK; uniform vec4 band; uniform vec4 side; uniform vec2 lean; uniform float wash;
uniform vec3 lamp, spill, white, room4; uniform float ambient, mirror, roomTop, surfaceTop, gain, burst; uniform vec4 spot, rays; uniform vec3 shadow, warmth; uniform vec2 grad, toLight; uniform vec2 noisy; uniform uint seed;
uniform float prints, crumbs, scratched, filthy;
out uvec4 result;
const float TAU = 6.2831853;
float wave(float t) { return cos(fract(t) * TAU); }
float cornered(vec2 p, vec2 h, float r) { vec2 q = abs(p) - h + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
uvec3 pcg(uvec3 v) { v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return v; }
vec2 bell(uvec3 v) { vec2 u = (vec2(v.xy >> 8u) + .5) / 16777216.; return sqrt(-2. * log(u.x)) * vec2(cos(TAU * u.y), sin(TAU * u.y)); }
const vec3 DUST = vec3(1.05, .95, .8);
void main() {
  vec2 at = vec2(gl_FragCoord.x - .5, gl_FragCoord.y - .5);
  vec2 c0 = vec2(at.x / size.x - .5, (at.y - size.y / 2.) / size.x);
  float r2 = dot(c0, c0), lens = 1. + bend * (r2 - .35);
  vec2 bent = vec2((c0.x * lens + .5) * size.x, c0.y * lens * size.x + size.y / 2.);
  float soft = min(5., focus.x + abs((at.x / size.x - focusAt.x) * focus.y + (at.y / size.y - focusAt.y) * focus.z) + r2 * .12), vig = 1. - .32 * r2;
  float fall = burst * (1. - .7 * r2), glare = 0.;
  if (burst > 0.) {
    vec2 s = at - spot.xy; float far = sqrt(s.x * s.x * spot.z + s.y * s.y / spot.z) / size.x, a = atan(s.y, s.x) / TAU + rays.x, ray = max(0., wave(a * 4.) * rays.y * .5 + wave(a * 7. + rays.z) * rays.z * .4 + wave(a * 13. + rays.w) * rays.w * .3);
    glare = burst * (14. * exp(-pow(far / .017, 2.)) + (.55 + .35 * ray) * exp(-far / (.032 + .012 * ray)) + .13 * exp(-far / .13) + .035 * exp(-far / .4));
  }
  float dim = 1. - band.x * smoothstep(-.35, .55, wave(at.x / size.x * band.y + at.y / size.y * band.w * band.y + band.z));
  vec2 g1 = bell(pcg(uvec3(uvec2(at), seed))), g2 = bell(pcg(uvec3(uvec2(at), seed + 77u)));
  float grains[4] = float[4](g1.x, g1.y, g2.x, g2.y);
  vec2 spots[4] = vec2[4](vec2(-.25, -.25), vec2(.25, -.25), vec2(-.25, .25), vec2(.25, .25));
  int colours[4] = int[4](0, 1, 1, 2);
  vec3 total = vec3(0);
  float panel = px.y / px.x, pper = per * panel, pics = px.z / px.x;
  for (int s = 0; s < 4; s++) {
    int c = colours[s]; float cf = float(c);
    vec3 q = vec3(bent + spots[s], 1);
    float z = dot(H2, q); vec2 uv = vec2(dot(H0, q), dot(H1, q)) / z, P = (uv - shown.xy / 2.) * mm.x, B = P + off;
    float edge = cornered(B, body.xy / 2., body.z), blurred = .05 + soft * per * mm.x, light = 0.;
    vec4 made = vec4(0); vec2 F = (P - frontAt.xy) / frontAt.zw;
    if (F == clamp(F, 0., 1.)) made = textureLod(front, F, max(0., log2(blurred * 1.3 * float(textureSize(front, 0).x) / frontAt.z)));
    float onPhone = made.a, inside = smoothstep(-.9, -1.5, edge);
    float lit = ambient * lamp[c];
    if (onPhone > 0.) {
      vec2 G = (B + body.xy / 2.) / body.xy; bool on = G == clamp(G, 0., 1.) && inside > 0.;
      vec2 push = vec2(0), tip = vec2(0), facing = vec2(0); float dirty = 0., grain = 0., line = 0., gap = 0., fold = 0., side3 = 0., thin = 0., wall = 0., dirtUnder = 0.;
      if (on) {
        vec4 g = texture(grime, G); dirty = min(1., g.r * prints + g.g * .3 * prints * prints); grain = g.b * crumbs;
        if (scratched > 0.) {
          float v = texture(scratches, G).r, way = texelFetch(scratches, ivec2(G * vec2(textureSize(scratches, 0))), 0).g * 3.14159;
          vec2 to = burst > 0. ? normalize(spot.xy - at + .01) : toLight;
          line = v * smoothstep(1. - scratched - .12, 1. - scratched + .2, v + .05); line *= .35 + 1.6 * pow(abs(sin(way - atan(to.y, to.x))), 10.);
        }
        if (filmed) {
          vec4 f = texture(film, G); vec2 t = 2.2 / (body.xy * 8.), n = vec2(texture(film, G + vec2(t.x, 0)).r - texture(film, G - vec2(t.x, 0)).r, texture(film, G + vec2(0, t.y)).r - texture(film, G - vec2(0, t.y)).r);
          gap = f.r; dirtUnder = f.g * filthy; fold = f.b; push += n * vec2(6., 8.); side3 = (n.x * .7 + n.y) * 1.7; if (f.a < .5) line *= .3;
        }
        if (broken) {
          vec4 k = texture(cracks, G); vec2 n = (k.ba * 255. - 128.) / 127.; thin = k.r; wall = k.g; facing = n * min(1., (thin + wall) * 4.);
          tip = (texelFetch(pieces, ivec2(G * vec2(textureSize(pieces, 0))), 0).rg * 255. - 128.) / 127.;
          push += facing * (15. * wall + 6. * thin) * (1. + .16 * (cf - 1.)) + tip * 6.; // each colour is bent a little differently
        }
      }
      float inScreen = clamp(.5 - cornered(P, shown.zw / 2., body.w) / blurred / 2., 0., 1.) * (hole.z > 0. ? clamp(.5 + (length(P - hole.xy) - hole.z) / blurred / 2., 0., 1.) : 1.), glass = 0., near = 0., around = 0., haze = 0.;
      if (on) { vec2 S = uv / shown.xy; around = textureLod(glow, S, 1.)[c] * dim; haze = textureLod(glow, S, 3.5)[c] * dim; } // the screen's own light, close by and further off, travelling in the glass
      if (inScreen > 0.) {
        float b = soft * per * .95, sum = 0.;
        for (int t = 0; t < 4; t++) {
          float m = (t & 1) == 1 ? 1. : -1., k = (t & 2) == 2 ? 1. : -1., along = (float(t) - 1.5) / 1.5;
          vec2 at4 = uv + push + vec2(m + k * .225, k - m * .225) * b + shake * along;
          sum += texelFetch(screen, ivec2(clamp(at4, vec2(0), shown.xy - 1.) * pics), 0)[c];
        }
        near = sum / 4. * inScreen;
        // Its pixels: three coloured bars each, or the scattered dots of an OLED. Where they are finer than the sensor they drown.
        vec2 p = (uv + push) * panel; float sigma = soft * pper * .62, clear = exp(-19.7 * (.075 * pper * pper + sigma * sigma + dot(shake, shake) * panel * panel * .1)), stripes;
        if (!oled) stripes = 1.65 * clear * wave(p.x - cf / 3.) + .7 * clear * wave(p.y);
        else if (c == 1) stripes = .95 * clear * (wave(p.x) + wave(p.y));
        else stripes = .85 * sqrt(clear) * (wave((p.x + p.y + cf / 2.) / 2.) + wave((p.x - p.y + cf / 2.) / 2.));
        // The two grids nearly fit: what is left between them are wide, bent, coloured waves.
        float fit = exp(-soft * soft * 3.2);
        stripes += fit * (waveK.x * wave(uv.x - waveU.x - waveU.y * at.x - waveU.z * at.y - cf * waveK.z) + waveK.y * wave(uv.y - waveV.x - waveV.z * at.y - waveV.y * at.x + cf * waveK.z * .6));
        float angled = side.w * (.5 + .9 * dot(c0, lean));
        glass = (sum / 4. * max(0., 1. + stripes) * (1. + side[c] * angled) + wash) * inScreen * dim * (1. + tip.y * .05);
      }
      vec2 look = vec2(flip > 0. ? 1. - at.x / size.x : at.x / size.x, 1. - at.y / size.y) + roomAt + push * .004 + tip * .055 + facing * .1;
      float seen = pow(textureLod(room, look, 0.)[c], 3.) * roomTop, shine = .35 * near + .1 * spill[c];
      glass += pow(made[c] / max(made.a, .01), 2.2) * (1. - inScreen) * (1.15 * lit + .9 * fall + .25 * spill[c]);
      // Grease blurs the picture under it and glows next to bright parts.
      glass = mix(glass, around * inScreen, .62 * dirty) * (1. - .1 * dirty) + dirty * .13 * haze;
      glass *= (1. - .06 * gap) * (1. - .05 * dirty) * (gap > 0. ? 1. - .035 * cf : 1.); // an old film is yellowish
      glass += mirror * seen * mix(.25, 1., inside) * (1. - .5 * dirty) * (1. + .5 * tip.x) + dirty * (.05 * lit + .05 * mirror * roomTop + .07 * fall + .12 * glare + .035 * spill[c]) + .004 * lit + glare;
      // Air under the film: a second mirror, rainbow rings where it is thinnest, a bright and a dark side.
      if (gap > 0.) {
        glass += mirror * seen * 1.3 * gap + gap * gap * (.028 * lit + .05 * fall + .1 * spill[c] - .12 * near) + gap * .012 * lit;
        glass += .011 * smoothstep(.1, .2, gap) * smoothstep(.75, .55, gap) * (1. + wave(gap * 4. - cf * .22)) * (lit + .25 * spill[c] + .4 * fall);
        glass += max(-.6 * glass, clamp(side3, -1., 1.) * (mix(.05, .12, fold) * lit + .09 * near + .04 * spill[c] + .16 * fall + .9 * mirror * seen));
        glass += fold * (.12 * lit + .3 * shine + .3 * fall + .5 * glare + .6 * mirror * seen);
      }
      // A scratch throws the screen's light sideways: dark over a bright picture on one side, bright over a dark one.
      glass = glass * (1. - .6 * min(1., line)) + min(1.6, line) * (.34 * around + .3 * haze);
      glass += line * (.035 * lit + .1 * shine + .1 * fall + .55 * glare + .9 * mirror * seen + .05 * mirror * roomTop);
      float bits = min(1., grain * .8 + dirtUnder * step(.01, gap + fold + dirtUnder));
      if (bits > 0.) glass = glass * (1. - .86 * bits) + bits * (DUST[c] * (.26 * lit + .4 * fall) + .1 * shine);
      if (thin + wall > 0.) {
        // A crack: walls and edges turned to the light flash, the ones turned away are dark lines.
        vec2 to = burst > 0. ? normalize(spot.xy - at + .01) : toLight; float turned = dot(facing, to), up = max(turned, 0.), away = max(-turned, 0.), spark = up * up * up;
        glass *= 1. - min(.85, thin * (.3 + .55 * away) + wall * (.24 + .35 * away));
        float hue = 1. + .35 * wave(wall * 1.5 + P.x * .21 + P.y * .13 - cf * .27) * up;
        // The screen lights it from below: walls leaning one way send that light to the camera, the others send it elsewhere.
        vec2 aim = normalize(uv / shown.xy - .5 + vec2(.31, -.47)); float lean2 = dot(facing, aim), sends = max(0., .3 + 1.5 * lean2), far = textureLod(glow, (uv + facing * 90.) / shown.xy, 2.)[c] * dim;
        glass *= 1. - min(.6, thin * .5 + wall * .35) * clamp(.55 - lean2, 0., 1.);
        glass += (1. + .3 * wave(wall * 2. + P.x * .33 - P.y * .21 - cf * .3)) * (thin * .55 + wall * .42) * sends * (1. * far + .9 * haze) + (thin * .2 + wall * .14) * haze;
        glass += hue * ((thin * (.24 + .9 * spark) + wall * (.09 + 1.1 * spark)) * (.75 * lit + .9 * shine + 1.1 * fall + 1.1 * glare + .22 * mirror * roomTop) + (thin * .3 + wall * .5) * 2.5 * mirror * seen);
      }
      light += glass * onPhone;
    }
    if (onPhone < 1.) {
      if (held) {
        vec2 d = at + spots[s] - size / 2., turned = vec2(d.x * roll.x - d.y * roll.y, d.x * roll.y + d.y * roll.x);
        float there = surfaceTop * pow(textureLod(surface, vec2((flip > 0. ? -turned.x : turned.x) / size.x, turned.y / size.y) * .86 + .5 + behind, 0.)[c], 3.);
        light += (1. - onPhone) * (there * warmth[c] * ambient * .95 + fall * .02 * min(1., there));
      } else {
        float shade = 1. - .78 * exp(-max(0., cornered(B - shadow.xy, body.xy / 2., body.z)) / 3.2), paint = pow(texture(surface, P / vec2(200, 260) + .5)[c], 2.2);
        light += (1. - onPhone) * paint * (shade * lit * 1.6 * (1. + grad.x * c0.x * 2. + grad.y * c0.y * 1.5) + fall * (1. - .45 * exp(-max(0., edge) / 2.)) + .05 * spill[c] * exp(-max(0., edge) / 9.));
      }
    }
    light *= vig * gain * white[c];
    light = max(0., light + grains[s] * sqrt(noisy.x + noisy.y * light));
    total[c] += c == 1 ? light / 2. : light;
  }
  result = uvec4(min(vec3(65535), sqrt(total) * PACK), 0);
}`;
// Light that spreads in the lens: a small copy, blurred a little and a lot.
const SMALL = `${HEAD} uniform usampler2D from; out uvec4 result;
void main() { ivec2 at = ivec2(gl_FragCoord.xy) * 20, most = textureSize(from, 0) - 1; vec3 sum = vec3(0); for (int y = 2; y < 20; y += 5) for (int x = 2; x < 20; x += 5) { vec3 v = vec3(texelFetch(from, min(at + ivec2(x, y), most), 0).rgb) / PACK; sum += v * v; } result = uvec4(sqrt(sum / 16.) * PACK, 0); }`;
const SPREAD = `${HEAD} uniform usampler2D from; uniform ivec2 way; uniform float wide; out uvec4 result;
void main() { ivec2 at = ivec2(gl_FragCoord.xy), most = textureSize(from, 0) - 1; int r = int(ceil(wide * 2.5)); vec3 sum = vec3(0); float all = 0.; for (int i = -r; i <= r; i++) { float k = exp(-.5 * float(i * i) / wide / wide); vec3 v = vec3(texelFetch(from, clamp(at + way * i, ivec2(0), most), 0).rgb) / PACK; sum += v * v * k; all += k; } result = uvec4(sqrt(sum / all) * PACK, 0); }`;
// What the camera's software does: a curve, smoothing (colour more than brightness: hence the smeary blotches), sharpening.
const TONE = `${HEAD} uniform usampler2D from, near, wide; uniform vec2 bloom; out uvec4 result;
vec3 soft(usampler2D t, vec2 p) { ivec2 most = textureSize(t, 0) - 1; p = clamp(p, vec2(0), vec2(most)); ivec2 i = ivec2(p); vec2 f = p - vec2(i); vec3 s = vec3(0); for (int k = 0; k < 4; k++) { ivec2 o = ivec2(k & 1, k >> 1); vec3 v = vec3(texelFetch(t, min(i + o, most), 0).rgb) / PACK; s += v * v * (o.x == 1 ? f.x : 1. - f.x) * (o.y == 1 ? f.y : 1. - f.y); } return s; }
void main() {
  vec3 x = vec3(texelFetch(from, ivec2(gl_FragCoord.xy), 0).rgb) / PACK; vec2 p = gl_FragCoord.xy / 20. - .5; x = x * x + bloom.x * soft(near, p) + bloom.y * soft(wide, p);
  x = mix(x, .55 + .45 * (1. - exp(-(x - .55) / .5)), step(.55, x)); vec3 g = pow(x, vec3(1. / 2.2)); g = clamp(g - .055 * sin((g - .06) * 6.2831853) * step(.06, g), 0., 1.);
  float l = dot(g, vec3(.299, .587, .114)); result = uvec4(vec3(l, (g.b - l) * .564 + .5, (g.r - l) * .713 + .5) * 65535., 0);
}`;
const CLEAN = `${HEAD} uniform usampler2D from; uniform vec2 limit; out uvec4 result;
void main() { ivec2 at = ivec2(gl_FragCoord.xy), most = textureSize(from, 0) - 1; vec3 me = vec3(texelFetch(from, at, 0).rgb) / 65535.; float s = me.x * 1.2, k = 1.2, all = 0.; vec2 c = vec2(0);
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec3 v = vec3(texelFetch(from, clamp(at + ivec2(x, y), ivec2(0), most), 0).rgb) / 65535.; if (abs(v.x - me.x) < limit.x) { s += v.x; k++; } float g = exp(-float(x * x + y * y) / limit.y); c += v.yz * g; all += g; }
  result = uvec4(vec3(s / k * .82 + me.x * .18, c / all) * 65535., 0); }`;
const SHARPEN = `${HEAD} uniform usampler2D from; uniform vec2 much; uniform float tall; out vec4 result;
void main() { ivec2 at = ivec2(gl_FragCoord.x, tall - gl_FragCoord.y), most = textureSize(from, 0) - 1; vec3 me = vec3(texelFetch(from, at, 0).rgb) / 65535.; float s = 0., all = 0.;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { float g = exp(-float(x * x + y * y) / 2.7); s += float(texelFetch(from, clamp(at + ivec2(x, y), ivec2(0), most), 0).r) / 65535. * g; all += g; }
  float l = me.x + clamp((me.x - s / all) * much.x, -.147, .147), b = (me.y - .5) * much.y, r = (me.z - .5) * much.y; result = vec4(l + 1.402 * r, l - .344 * b - .714 * r, l + 1.772 * b, 1); }`;

let chip = null, chipRest;
function openChip() {
  if (chip && !chip.gl.isContextLost()) return chip;
  const canvas = document.createElement("canvas"), gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
  if (!gl) return null;
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.bindVertexArray(gl.createVertexArray());
  const shader = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s; };
  const program = text => {
    const p = gl.createProgram();
    gl.attachShader(p, shader(gl.VERTEX_SHADER, VERTEX)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, text)); gl.linkProgram(p);
    return { p, at: {} };
  };
  const programs = Object.fromEntries(Object.entries({ SENSOR, SMALL, SPREAD, TONE, CLEAN, SHARPEN }).map(([id, text]) => [id, program(text)]));
  for (const { p } of Object.values(programs)) if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(`The camera didn't start: ${gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join(" ") || gl.getProgramInfoLog(p)}`);
  return chip = { canvas, gl, programs, kept: new Map(), frame: gl.createFramebuffer(), targets: {} };
}
let snapWorks; // on this device at all; asked once
const canSnap = () => snapWorks ??= (() => { try { return Boolean(openChip()); } catch (e) { console.error(e); return false; } })();
function closeChip() { chip?.gl.getExtension("WEBGL_lose_context")?.loseContext(); chip = null; }

// A picture on the chip. Kept under its name until `room` newer ones of its kind came.
function texture(kind, name, source, { w, h, format = "RGBA8", linear = true, repeat = false, room = 1, small = false } = {}) {
  const { gl, kept } = chip, old = kept.get(kind) || [], found = old.find(t => t.name === name);
  if (found) return found.t;
  while (old.length >= room) gl.deleteTexture(old.shift().t);
  const t = gl.createTexture(), layout = { RGBA8: gl.RGBA, SRGB8_ALPHA8: gl.RGBA, RG8: gl.RG }[format], how = linear ? gl.LINEAR : gl.NEAREST, wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, small);
  if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl[format], w, h, 0, layout, gl.UNSIGNED_BYTE, source); else gl.texImage2D(gl.TEXTURE_2D, 0, gl[format], layout, gl.UNSIGNED_BYTE, source);
  if (small) gl.generateMipmap(gl.TEXTURE_2D);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, small ? gl.LINEAR_MIPMAP_LINEAR : how], [gl.TEXTURE_MAG_FILTER, how], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  old.push({ name, t }); kept.set(kind, old);
  return t;
}
function target(id, w, h) {
  const { gl, targets } = chip, old = targets[id];
  if (old && old.w === w && old.h === h) return old;
  if (old) gl.deleteTexture(old.t);
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16UI, w, h);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  return targets[id] = { t, w, h };
}
function run(id, to, textures, values = {}) {
  const { gl, programs, frame, canvas } = chip, { p, at } = programs[id], where = name => at[name] ??= gl.getUniformLocation(p, name);
  gl.useProgram(p);
  Object.entries(textures).forEach(([name, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(where(name), i); });
  for (const [name, v] of Object.entries(values)) {
    if (name === "seed") gl.uniform1ui(where(name), v); else if (name === "way") gl.uniform2iv(where(name), v);
    else if (Array.isArray(v)) gl[`uniform${v.length}fv`](where(name), v); else if (typeof v === "boolean") gl.uniform1i(where(name), v ? 1 : 0); else gl.uniform1f(where(name), v);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, to && frame);
  if (to) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, to.t, 0);
  gl.viewport(0, 0, to ? to.w : canvas.width, to ? to.h : canvas.height);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// ---------- the photo ----------

const loadingParts = {};
const loadPart = path => loadingParts[path] ||= new Promise((resolve, reject) => {
  const script = document.createElement("script");
  script.src = path;
  script.onload = resolve;
  script.onerror = () => { delete loadingParts[path]; script.remove(); reject(new Error("A part of the page didn't load. Check the internet connection.")); };
  document.head.append(script);
});
async function greyOf(src) {
  const image = await loadImage(src), w = image.naturalWidth, h = image.naturalHeight, [canvas, ctx] = newCanvas(w, h), grey = new Uint8Array(w * h);
  ctx.drawImage(image, 0, 0);
  const { data } = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < grey.length; i++) grey[i] = data[i * 4];
  canvas.width = canvas.height = 0;
  return { data: grey, w, h };
}

// Breaking and soiling the glass takes a moment, so it happens in a worker, and the last results are kept.
let glassWorker, scansSent;
const glassJobs = [], glassKept = new Map();
function glassWork(kind, args) {
  if (!glassWorker) {
    const code = `${breakGlass};${scratchGlass};${dirtyGlass}; let scans; onmessage = ({ data: { kind, args, scans: sent } }) => { if (sent) { scans = sent; return; } const made = kind === "cracks" ? breakGlass(...args) : kind === "scratches" ? scratchGlass(...args) : dirtyGlass(...args, scans); postMessage(made); };`;
    glassWorker = new Worker(URL.createObjectURL(new Blob([code], { type: "text/javascript" })));
    glassWorker.onmessage = e => glassJobs.shift().resolve(e.data);
    glassWorker.onerror = e => { e.preventDefault(); glassWorker = scansSent = null; for (const { reject } of glassJobs.splice(0)) reject(new Error("The photo couldn't be taken.")); };
  }
  return new Promise((resolve, reject) => { glassJobs.push({ resolve, reject }); glassWorker.postMessage({ kind, args }); });
}
async function glassPart(kind, args) {
  const name = `${kind} ${args.join()}`;
  if (glassKept.has(name)) return { name, made: glassKept.get(name) };
  if (kind === "dirt") {
    await Promise.all(SCANS.map(id => loadPart(`glass/${id}.js`)));
    if (!scansSent) { const scans = {}; for (const id of SCANS) scans[id] = await greyOf(GLASS[id]); if (!scansSent) { glassWorker || glassWork("scratches", [1, 1, 1]); glassWorker.postMessage({ scans }); scansSent = true; } }
  }
  const made = await glassWork(kind, args);
  for (const old of glassKept.keys()) if (old.startsWith(`${kind} `)) glassKept.delete(old);
  glassKept.set(name, made);
  return { name, made };
}

async function photograph(canvas, snap, phone) {
  const { seed, set, flash, held, year } = snap, pictured = ROOMS[seed % ROOMS.length], front = FRONTS[phone], [bw, bh, round] = front.size, corner = front.corner || 0, holes = front.holes.map(([x, y, ...rest]) => [x, y - bh / 2, ...rest]), [panel, ppi, drawn = panel] = PANELS[phone];
  const [grime, broken, scratched, , roomImage] = await Promise.all([
    glassPart("dirt", [snap.glass, bw, bh, set.film > 0, holes]), set.cracks > 0 && glassPart("cracks", [snap.glass, bw, bh, set.cracks / 100]), glassPart("scratches", [snap.glass ^ 77, bw, bh]), loadPart(`surfaces/${snap.surface}.js`), loadImage(pictured.src),
  ]);
  const surfaceImage = await loadImage(SURFACES[snap.surface].src);
  if (front.art) await loadPart(`glass/front-${front.art.name}.js`);
  const face = front.art ? { canvas: await loadImage(GLASS[`front-${front.art.name}`]), at: front.art.at } : drawFront(phone, snap.glass & 1), tall = PHONES[phone].oneui ? canvas.width / 9 * 20 : PHONES[phone].tall;
  if (!openChip()) throw new Error("This browser can't take photos of the screen.");
  clearTimeout(chipRest);
  const { gl } = chip, W = canvas.width, H = canvas.height, camera = CAMERAS.find(({ to }) => year <= to), w = camera.w, h = w * 4 / 3, mm = panel / ppi * 25.4 / W;
  const random = dice(seed), spread = n => (random() * 2 - 1) * n, between = (a, b) => a + random() * (b - a), sign = v => random() < v ? 1 : -1, clamp = (n, a, b) => Math.min(b, Math.max(a, n));

  // ---------- where the camera is ----------
  const angle = set.tilt / 66, lean = sign(0.8) * between(4, 17) * angle * Math.PI / 180, yaw = sign(0.5) * between(2, 13) * angle * Math.PI / 180, roll = set.turn * Math.PI / 180;
  const cl = Math.cos(lean), sl = Math.sin(lean), cy = Math.cos(yaw), sy = Math.sin(yaw), cr = Math.cos(roll), sr = Math.sin(roll), D = between(1.5, 2.1) * H;
  const look = (X, Y) => { const x = X * cy, z1 = -X * sy, y = Y * cl - z1 * sl, z = D - (Y * sl + z1 * cl); return [(x * cr - y * sr) / z, (x * sr + y * cr) / z]; };
  const from = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [x * W / 2, y * H / 2]), ends = from.map(([x, y]) => look(x, y)), box = i => [Math.min(...ends.map(p => p[i])), Math.max(...ends.map(p => p[i]))], [x0, x1] = box(0), [y0, y1] = box(1);
  // Held up, the hand is below the picture. The status bar is always in it; the bottom is sometimes cut off, and so may be a side.
  const bad = settings.snapBad / 100;
  const back = random() < 0.6 ? between(0.76, 0.9) : 1; // from further away the whole phone is in the picture
  let zoom = h * between(0.84, 1.02 + bad * 0.12) / (y1 - y0);
  if (held) zoom = Math.max(w * between(0.66, 0.84) / (x1 - x0), h * between(1.03, 1.08) / (y1 - y0)); else random(), random();
  zoom = Math.min(zoom, w * (0.93 + bad * 0.06) / (x1 - x0));
  if (back < 1) zoom = Math.min(zoom, h * back * (H * mm / bh + 0.08) / (y1 - y0));
  const spare = h - (y1 - y0) * zoom, top = spare > 0.05 * h ? spare * (held ? between(0.8, 0.95) : between(0.4, 0.6)) : between(0.012, 0.045) * h, near = set.near / 100;
  let left = (w - (x1 - x0) * zoom) / 2 + spread((held ? 0.05 : 0.02) + bad * 0.045) * w - x0 * zoom, up = top - y0 * zoom;
  zoom *= near; left = w / 2 + (left - w / 2) * near + set.left / 100 * w; up = h / 2 + (up - h / 2) * near + set.up / 100 * h;
  const at = ends.map(([x, y]) => [x * zoom + left, y * zoom + up]);
  const rows = at.flatMap(([x, y], i) => { const u = from[i][0] + W / 2, v = from[i][1] + H / 2; return [[x, y, 1, 0, 0, 0, -x * u, -y * u, u], [0, 0, 0, x, y, 1, -x * v, -y * v, v]]; });
  for (let i = 0; i < 8; i++) {
    let best = i;
    for (let j = i; j < 8; j++) if (Math.abs(rows[j][i]) > Math.abs(rows[best][i])) best = j;
    [rows[i], rows[best]] = [rows[best], rows[i]];
    for (let j = 0; j < 8; j++) if (j !== i) { const by = rows[j][i] / rows[i][i]; for (let n = i; n < 9; n++) rows[j][n] -= by * rows[i][n]; }
  }
  const [ha, hb, hc, hd, he, hf, hg, hi] = rows.map((row, i) => row[8] / row[i]), per = W / Math.hypot(at[1][0] - at[0][0], at[1][1] - at[0][1]); // screen pixels in a photo pixel

  // ---------- light ----------
  const [tiny, tinyCtx] = newCanvas(24, 48);
  tinyCtx.imageSmoothingQuality = "high";
  tinyCtx.drawImage(canvas, 0, 0, 24, 48);
  const dots = tinyCtx.getImageData(0, 0, 24, 48).data, spill = [0, 0, 0], oled = OLED.includes(phone), dark = set.room < 40;
  for (let i = 0; i < dots.length; i++) if (i % 4 < 3) spill[i % 4] += (dots[i] / 255) ** 2.2 / 1152;
  const mean = (spill[0] + spill[1] + spill[2]) / 3, ambient = Math.exp(Math.log(0.001) + set.room / 100 * Math.log(700)), lamp = pictured.light.map((n, c) => n * [1 + 0.0022 * set.warm, 1, 1 - 0.0038 * set.warm][c]);
  const burst = flash ? between(1.1, 2.6) : (random(), 0), mirror = 0.045 * ambient * set.mirror / 33, scene = 0.81 * mean + 0.22 * (ambient + burst * 0.7) * 0.22 + (flash ? 0.05 : 0);
  const gain = clamp(between(0.4, 0.52) / (scene + 0.03) ** 0.72, 0.42, year < 2014 ? 5.5 : 8) * 2 ** (set.expose / 40);
  const white = [0, 1, 2].map(c => { const t = (mean * 1.2 * [0.96, 1, 1.05][c] + ambient * 0.3 * lamp[c] + burst * 0.1) / (mean * 1.2 + ambient * 0.3 + burst * 0.1); return camera.tint[c] / t ** 0.6; });
  const viewed = Math.abs(lean) + Math.abs(yaw), toward = between(-2.6, -0.5), iso = dark && !flash ? 3 : set.room < 80 ? 1.5 : 1, grain = (set.grain / 50) ** 2, shot = camera.shot * gain * iso * grain, read = camera.read * gain * gain * iso * iso * grain;

  // ---------- lens and pixels ----------
  const bend = between(0.012, 0.03) * (random() < 0.8 ? 1 : -0.4), soft = 0.12 + 2.4 * (set.blur / 100) ** 1.5, uneven = 0.1 + soft * 1.6, shakeAt = random() * Math.PI, shaken = set.shake / 33 * per * 1.4;
  const see = (x, y) => { const cx = x / w - 0.5, c2 = (y - h / 2) / w, lens = 1 + bend * (cx * cx + c2 * c2 - 0.35), px = (cx * lens + 0.5) * w, py = c2 * lens * w + h / 2, z = hg * px + hi * py + 1; return [(ha * px + hb * py + hc) / z, (hd * px + he * py + hf) / z]; };
  const o0 = see(w * between(0.3, 0.7), h * between(0.25, 0.75)), oC = see(w / 2, h / 2), oX = see(w / 2 + 1, h / 2), oY = see(w / 2, h / 2 + 1), miss = () => sign(0.5) * between(0.004, 0.03), waves = set.waves / 50;

  const id = glassNo => glassNo ? glassNo.name : "", tex = {}, blank = [128, 128, 128, 255];
  const [small, smallCtx] = drawn === W ? [canvas] : newCanvas(drawn, Math.round(H * drawn / W));
  if (smallCtx) { smallCtx.imageSmoothingQuality = "high"; smallCtx.drawImage(canvas, 0, 0, small.width, small.height); } // as many pixels as that phone really has
  tex.screen = texture("screen", {}, small, { format: "SRGB8_ALPHA8", linear: false });
  const [soft2, softCtx] = newCanvas(128, 256);
  softCtx.imageSmoothingQuality = "high"; softCtx.drawImage(canvas, 0, 0, 128, 256);
  tex.glow = texture("glow", {}, soft2, { format: "SRGB8_ALPHA8", small: true }); soft2.width = soft2.height = 0;
  if (smallCtx) small.width = small.height = 0;
  tex.front = texture("front", `${phone} ${snap.glass & 1}`, face.canvas, { small: true });
  if (!front.art) face.canvas.width = face.canvas.height = 0;
  tex.surface = texture("surface", snap.surface, surfaceImage, { room: 2 });
  tex.room = texture("room", seed % ROOMS.length, roomImage, { room: 2 });
  tex.grime = texture("grime", grime.name, grime.made.grime, grime.made);
  tex.film = grime.made.film ? texture("film", grime.name, grime.made.film, grime.made) : texture("noFilm", "", new Uint8Array(4), { w: 1, h: 1 });
  tex.cracks = broken ? texture("cracks", id(broken), broken.made.map, broken.made) : texture("noCracks", "", new Uint8Array(blank), { w: 1, h: 1 });
  tex.pieces = broken ? texture("pieces", id(broken), broken.made.pieces, { w: broken.made.pw, h: broken.made.ph, format: "RG8", linear: false }) : texture("noPieces", "", new Uint8Array(blank.slice(2)), { w: 1, h: 1, format: "RG8" });
  tex.scratches = texture("scratches", scratched.name, scratched.made.map, { ...scratched.made, format: "RG8" });

  if (chip.canvas.width !== w || chip.canvas.height !== h) { chip.canvas.width = w; chip.canvas.height = h; }
  const a = target("a", w, h), b = target("b", w, h), mw = Math.ceil(w / 20), mh = Math.ceil(h / 20), s1 = target("s1", mw, mh), s2 = target("s2", mw, mh), s3 = target("s3", mw, mh), s4 = target("s4", mw, mh);
  run("SENSOR", a, tex, {
    size: [w, h], H0: [ha, hb, hc], H1: [hd, he, hf], H2: [hg, hi, 1], body: [bw, bh, round, corner], frontAt: face.at, off: front.off, hole: front.hole ? [front.hole[0], front.hole[1] - tall * mm / 2, front.hole[2]] : [0, 0, 0], shown: [W, H, W * mm, H * mm], px: [W, panel, drawn], mm: [mm, 0], per, bend, oled, held, filmed: set.film > 0, broken: Boolean(broken),
    focus: [soft, spread(uneven), spread(uneven), 0], focusAt: [between(0.25, 0.75), between(0.2, 0.8)], shake: [Math.cos(shakeAt) * shaken, Math.sin(shakeAt) * shaken], roll: [cr, sr], behind: [spread(0.06), spread(0.05)], roomAt: [between(-0.1, 0.1), between(-0.1, 0.12)], flip: random() < 0.5 ? 1 : 0,
    waveU: [o0[0], (oX[0] - oC[0]) * (1 + miss()), (oY[0] - oC[0]) * between(0.75, 1.05), 0], waveV: [o0[1], (oX[1] - oC[1]) * between(0.75, 1.05), (oY[1] - oC[1]) * (1 + miss()), 0],
    waveK: [between(0.16, 0.3) * waves * (oled ? 0.8 : 1), (random() < 0.7 ? between(0.08, 0.2) : 0.03) * waves * (oled ? 1.1 : 0.8), between(0.05, 0.2)], band: [set.bands / 250, between(1.2, 3.6), random(), spread(0.03)],
    side: [...(oled ? (random() < 0.5 ? [-0.5, 0.05, 0.4] : [-0.25, 0.24, 0.05]) : (random(), [0.1, 0, -0.12])), viewed], lean: [Math.sign(yaw), Math.sign(-lean)], wash: oled ? 0.0004 : 0.0011 + 0.012 * viewed,
    lamp, spill, white, warmth: [(1 + 0.0022 * set.warm) / 1.11, 1, (1 - 0.0038 * set.warm) / 0.81], ambient, mirror, roomTop: pictured.top, surfaceTop: SURFACES[snap.surface].top || 1, gain, burst, spot: [w * (0.5 + spread(0.22)) + yaw * w * 0.9, h * clamp(0.36 + spread(0.16) - lean * 0.8, 0.12, 0.8), between(0.8, 1.25), 0], rays: [random(), between(0.2, 1), between(0.2, 1), between(0.2, 1)],
    shadow: [spread(2.5), between(0.5, 3.5), 0], grad: [spread(0.35), spread(0.3)], toLight: [Math.cos(toward), Math.sin(toward)], noisy: [read, shot], seed: seed >>> 0,
    prints: set.prints / 100, crumbs: set.crumbs / 100, scratched: set.scratches / 100, filthy: set.film / 100,
  });
  run("SMALL", s1, { from: a.t });
  run("SPREAD", s2, { from: s1.t }, { way: [1, 0], wide: 1.2 }); run("SPREAD", s3, { from: s2.t }, { way: [0, 1], wide: 1.2 });
  run("SPREAD", s2, { from: s1.t }, { way: [1, 0], wide: 6.1 }); run("SPREAD", s4, { from: s2.t }, { way: [0, 1], wide: 6.1 });
  run("TONE", b, { from: a.t, near: s3.t, wide: s4.t }, { bloom: [0.018 + 0.03 * bad, 0.022 + 0.05 * bad] });
  run("CLEAN", a, { from: b.t }, { limit: [clamp(Math.sqrt(read + shot * 0.12) * 0.95 * camera.smear, 0.008, 0.117), gain > 2 ? 6 : 3.4] });
  run("SHARPEN", null, { from: a.t }, { much: [camera.sharp, camera.color], tall: h });
  if (gl.isContextLost()) throw new Error("The graphics chip ran out of memory. Try again.");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d").drawImage(chip.canvas, 0, 0);
  chipRest = setTimeout(closeChip, 15000); // phones need the memory
}
