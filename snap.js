"use strict";

// A photo of the screen, taken with another phone. The phone lies on a photographed surface or is held up in a photographed
// room, another room is mirrored in its glass, and a camera of that time looks at it: every point of its sensor sees one spot
// of the scene through a red, green or blue filter. It all runs on the graphics chip, so it can follow a slider.
// The whole rooms behind the pictures in ROOMS, in that order, and which way each of those looked, in parts of a full turn.
const PLACES = {}, AROUND = [["cayley_interior", 0.47], ["hotel_room", 0.585], ["hotel_room", 0.25], ["kiara_interior", 0.625], ["kiara_interior", 0.09], ["lythwood_room", 0.61], ["old_room", 0.58], ["relax_inn_seaview_suite", 0.71], ["small_empty_room_1", 0.605], ["small_empty_room_3", 0.6], ["small_empty_room_3", 0.24], ["unfinished_office_night", 0.565]];
const SURFACES = {}; // filled by surfaces/*.js, each loaded when first needed
const GLASS = {}; // the same for glass/*.js
const LYING_ON = { table: "Old table", oak: "Light wood", dark: "Dark wood", floor: "Floor", cloth: "Tablecloth, green check", bed: "Bed sheet", carpet: "Carpet", leather: "Leather sofa", redcheck: "Tablecloth, red check", bluecheck: "Tablecloth, blue check", plaid: "Tablecloth, red and navy plaid", linen: "Tablecloth, linen with stripes", stripes: "Tablecloth, navy stripes", redlines: "Tablecloth, thin red lines", gumolit: "Old lino (gumolit)", parquet: "Old herringbone parquet", parquet2: "Varnished parquet", lastryko: "Terrazzo (lastryko)", doily: "Lace doily on a table", pinkdoily: "Pink doily on a table", cerata: "Oilcloth (cerata), green check", seat: "Train seat", mosaic: "Mosaic parquet", greenline: "Tablecloth, thin green lines", smallcheck: "Tablecloth, small green check", blanket: "Fluffy checked blanket" };
// More pieces of the same scans, 300 x 390 mm each and at their true size (surfaces/<name>-<number>.js). New photos lie on one of these; which one is up to the place's seed.
const PIECES = { floor: 3, oak: 3, dark: 3, table: 2, gumolit: 3, lastryko: 3, mosaic: 3, cloth: 1, redcheck: 1, bluecheck: 1, linen: 1, bed: 1, carpet: 2, leather: 1, greenline: 1, smallcheck: 1, blanket: 2 }, ONLY_PIECES = ["mosaic", "greenline", "smallcheck", "blanket", "plainroom"];
// How often each one turns up in new photos: ordinary tables, floors and thin cloths often, coarse cloths, doilies and train seats seldom. Guesses.
const USUAL = { floor: 12, oak: 12, table: 10, dark: 9, cloth: 9, mosaic: 8, greenline: 7, bed: 7, gumolit: 6, smallcheck: 5, blanket: 4, lastryko: 4, stripes: 3, redlines: 3, plaid: 3, leather: 3, carpet: 3, cerata: 3, parquet: 2, parquet2: 2, linen: 1, redcheck: 1, bluecheck: 1, doily: 1, pinkdoily: 0.5, seat: 1 };
const usually = (roll, often = USUAL) => { let left = roll * Object.values(often).reduce((a, b) => a + b); return Object.keys(often).find(id => (left -= often[id]) < 0) || Object.keys(often)[0]; };
const HELD_IN = { lounge: "Living room", sofa: "Room with a sofa", bedroom: "Bedroom", hotel: "Hotel room", kitchen: "Kitchen", bathroom: "Bathroom", christmas: "Christmas", pub: "Pub", garage: "Garage", street: "Street at night", plainroom: "Plain room" };
// Scans of things that lie next to the phone and reach into the picture: how much farther out than in their own picture (mm), and what they don't lie on. On a printed cloth they would come back with its pattern.
const BESIDE = {}, BESIDE_NAMES = { none: "Nothing", cup: "A teacup", pen: "A ballpoint pen", pencil: "An old pencil", glasses: "Reading glasses", lighter: "A petrol lighter" };
const BESIDE_OUT = { cup: 14, pen: 12, pencil: 8, glasses: 18, lighter: 0 }, TABLES = ["table", "oak", "dark", "doily", "pinkdoily", "linen", "cerata"];
const besideOf = (surface, seed) => { const put = dice(seed ^ 0x3c6ef372), chance2 = put(), which = put(); return chance2 < 0.4 && !["seat", "bed", "carpet", "leather"].includes(surface) && !PATTERNS[surface] ? Object.keys(BESIDE_OUT)[Math.floor(which * 5)] : null; };
// Behind new held photos: one of several corners of these places (surfaces/<name>-v<number>.js), each cut out of a whole room, which the glass mirrors too. "day": it has a window, so it is only for daylight.
const VIEWS = {
  bedroom: [["lythwood_room"], ["lythwood_room"], ["relax_inn_seaview_suite"], ["relax_inn_seaview_suite"], ["lythwood_room"]], lounge: [["lythwood_room", "day"], ["lythwood_room"], ["lythwood_room"], ["relax_inn_seaview_suite"], ["cayley_interior", "day"]],
  sofa: [["kiara_interior", "day"], ["kiara_interior"], ["kiara_interior", "day"]], hotel: [["hotel_room"], ["hotel_room"], ["hotel_room", "day"], ["relax_inn_seaview_suite"]], kitchen: [["kiara_interior"], ["kiara_interior"], ["cayley_interior", "day"]],
  plainroom: [["small_empty_room_1"], ["small_empty_room_1", "day"], ["small_empty_room_3"], ["small_empty_room_3"], ["small_empty_room_3", "day"], ["old_room"], ["unfinished_office_night"]],
};
const viewIn = (surface, light, seed) => { const fit = VIEWS[surface].map((view, i) => i).filter(i => light === "day" || VIEWS[surface][i][1] !== "day"); return `${surface}-v${1 + fit[Math.floor(dice(seed ^ 0x1f83d9ab)() * fit.length)]}`; };
const AT_HOME = { bedroom: 10, lounge: 10, plainroom: 10, kitchen: 8, sofa: 6, hotel: 5, bathroom: 3, street: 3, pub: 1.5, garage: 1.5, christmas: 1 };
const SURFACE_NAMES = { ...LYING_ON, ...HELD_IN };
const GLASS_NAMES = { clean: "Clean", dirty: "Greasy", scratched: "Scratched", foil: "Old peeling foil", cracked: "Cracked", wrecked: "Cracked, under old foil", dead: "Smashed, display broken too" };
const COVERS = { none: "None", clear: "Clear silicone, yellowed", black: "Black rubber", colour: "Coloured rubber" };
const SCANS = ["prints", "smear", "crumbs", "dust"];

// Samsung and the newer Pixels have OLED screens: every pixel has a green dot, but only every other one a red or a blue.
const OLED = ["galaxyS3", "galaxyS4", "galaxyS6", "galaxyS8", "oneui", "galaxyS24", "pixel2", "pixel3", "pixel6", "pixel8"];
// Pixels across the panel, pixels per inch, and pixels across the picture: some phones draw fewer than they have.
const PANELS = {
  gingerbread: [480, 233], nexus4: [768, 318], galaxyS3: [720, 306], nexus5: [1080, 445], nexus5lollipop: [1080, 445], nexus5x: [1080, 423], galaxyS4: [1080, 441], galaxyS6: [1440, 577],
  huawei: [1080, 424], huaweiDual: [1080, 424], lgG2: [1080, 424], pixel2: [1080, 441], pixel3: [1080, 443], galaxyS8: [1440, 570, 1080], redmi: [1080, 403], p40lite: [1080, 398],
  oneui: [1440, 563, 1080], pixel6: [1080, 411], pixel8: [1080, 428], galaxyS24: [1080, 416],
};
// How bright a white screen gets with the slider all the way up and all the way down (cd/m²): measured by Notebookcheck, iXBT, DisplayMate and PhoneArena. How it is dimmed: how often a second it goes dark (measured; left out where nobody found it or nothing was found) and up to which part of its brightness.
// How deep it goes dark is measured only for the S20 and the Pixel 6; the other depths are guesses after what testers wrote, and so is which part of the time it is lit. dots: how wide the lit part of a red, green and blue one is, in pixels; tall: how high, where it isn't a square (a diamond counts as a square of the same area). Nobody publishes these: worked out from microscope photos by iXBT and Notebookcheck, without the blur and the overexposure, to about a tenth; less sure for the S20 and the S24's red. Bars of the Nexus 4 and Nexus S: a guess.
const PANEL_LIGHT = {
  gingerbread: { max: 434 }, // the Nexus S with an LCD, as sold in most of Europe; its lowest value is a guess
  nexus4: { max: 362, min: 16 }, nexus5: { max: 472, min: 11, tall: 0.68 }, nexus5lollipop: { max: 472, min: 11, tall: 0.68 }, nexus5x: { max: 503, min: 2, tall: 0.75 }, huawei: { max: 505, min: 2.7, tall: 0.74 }, huaweiDual: { max: 505, min: 2.7, tall: 0.74 }, lgG2: { max: 358, min: 7, tall: 0.7 },
  redmi: { max: 547, min: 1.1, hz: 2358, below: 0.2, depth: 1, tall: 0.77 }, p40lite: { max: 431, min: 1.1, tall: 0.67 },
  galaxyS3: { max: 224, min: 20, dots: [0.34, 0.65, 0.71], tall: [0.28, 0.1, 0.29] }, galaxyS4: { max: 310, min: 10, hz: 240, below: 0.95, depth: 0.5, dots: [0.32, 0.22, 0.4] }, galaxyS6: { max: 368, min: 1.9, hz: 237, below: 0.75, depth: 0.8, dots: [0.26, 0.19, 0.35] }, galaxyS8: { max: 362, min: 1.7, hz: 250, depth: 0.8, dots: [0.26, 0.2, 0.3] },
  oneui: { max: 340, min: 1.6, hz: 243, depth: 1, dots: [0.26, 0.23, 0.31] }, galaxyS24: { max: 420, min: 1.4, hz: 483, depth: 0.5, dots: [0.43, 0.36, 0.6] },
  pixel2: { max: 426, min: 6.6, hz: 245, depth: 0.5, dots: [0.3, 0.26, 0.37] }, pixel3: { max: 420, min: 2.5, hz: 245, depth: 0.5, dots: [0.25, 0.24, 0.27] }, pixel6: { max: 485, min: 2.2, hz: 368, depth: 0.5, dots: [0.35, 0.3, 0.47] }, pixel8: { max: 1024, min: 2.5, hz: 240, depth: 0.5, dots: [0.34, 0.27, 0.46] },
};
const screenOf = phone => ({ max: 400, min: 5, hz: 0, below: 1, depth: 0.5, duty: 0.7, dots: [0.27, 0.27, 0.27], tall: OLED.includes(phone) ? null : 0.72, ...PANEL_LIGHT[phone] });
// The room light slider in lux. The app counts light in white screens of 250 cd/m²; white paper that bright lies in 785 lux.
const luxOf = (room, most) => Math.exp(Math.log(0.001) + room / 100 * Math.log(most)) * 785;
// Automatic brightness, from Android's own files for these phones: up to so many lux, that bright. The first four count in steps of the backlight up to 255, the others in cd/m². A phone without one here borrows that of the Pixel 2, the newest Samsungs that of the Pixel 6.
const GLOW_STEPS = {
  gingerbread: [[7, 94, 208, 458, 2223], [10, 35, 55, 70, 70, 250]], nexus4: [[10, 50, 100, 200, 400, 500, 800, 1000, 1600, 3000, 10000], [14, 28, 37, 51, 71, 80, 96, 108, 144, 181, 254, 255]],
  nexus5: [[1, 4, 40, 350, 600, 1000, 1600, 3000, 10000], [13, 26, 73, 88, 130, 167, 204, 240, 254, 255]], nexus5x: [[15, 40, 190, 350, 600, 1000, 1600, 3000, 10000], [10, 20, 40, 55, 88, 130, 167, 204, 240, 255]],
};
const GLOW_NITS = {
  pixel2: [[1, 2, 3, 4, 8, 12, 20, 33, 55, 90, 148, 245, 403, 665, 1097, 1808, 2981, 5000], [14.2, 17.9, 21, 23.5, 25.4, 31.2, 35.2, 41.1, 47.7, 55.6, 65, 77.1, 94.5, 118, 150, 198, 255, 321, 396]],
  pixel3: [[1, 2, 3, 4, 8, 12, 20, 33, 55, 90, 148, 245, 403, 665, 1097, 1808, 2981, 5000], [10.5, 29.3, 34.2, 37.5, 40, 46.9, 51.6, 58.6, 66.9, 77.6, 90.2, 106, 126, 154, 192, 241, 295, 348, 400]],
  pixel6: [[1, 2, 3, 4, 8, 12, 20, 33, 55, 90, 148, 245, 403, 665, 1097, 1808, 2981, 5000, 10000, 20000], [5.1, 10, 18.3, 21.6, 24, 30.6, 35.1, 41.2, 47.7, 55.7, 66.2, 79.7, 98, 125, 162, 208, 265, 328, 401, 750, 900]],
  pixel8: [[1, 2, 3, 4, 8, 12, 15, 20, 33, 55, 90, 148, 245, 403, 665, 1097, 1808, 3000, 6000, 9000, 10000, 14000, 20000, 25000, 31000, 51000, 81000], [5.1, 10, 18.3, 21.6, 24, 32.5, 46, 53.3, 54.6, 58.1, 62.1, 67.1, 79.7, 98, 125, 162, 208, 265, 329, 627, 827, 868, 1041, 1228, 1331, 1415, 1553, 1614]],
};
// How far up its slider a phone sets itself in a room of so many lux, 0 to 1. Between two steps it goes evenly from one to the other, as Android does.
function ownGlow(phone, lux) {
  const id = phone === "nexus5lollipop" ? "nexus5" : phone, { max, min } = screenOf(phone), [at, out] = GLOW_STEPS[id] || GLOW_NITS[id] || GLOW_NITS[["galaxyS24", "oneui"].includes(id) ? "pixel6" : "pixel2"];
  const from = i => i ? Math.log(at[i - 1]) : Math.log(at[0]) - 0.7, x0 = Math.log(Math.max(lux, 0.01)); let i = 0; while (i < at.length && from(i + 1) <= x0) i++;
  const x = i >= at.length ? out[at.length] : out[i] + (out[i + 1] - out[i]) * clamp((x0 - from(i)) / (from(i + 1) - from(i)), 0, 1);
  return clamp(GLOW_STEPS[id] ? x / 255 : (x - min) / (max - min), 0, 1);
}
// Dark bands: a screen that flickers `hz` times a second, seen a row at a time by a shutter open for `time`. Over whole turns they cancel out, and a long shutter leaves hardly any.
function flicker({ hz, below, depth, duty }, glow, time) {
  if (!hz || glow > below) return 0;
  const part = x => Math.abs(Math.sin(Math.PI * x) / (Math.PI * x)), wave = Math.min(1, 2 * depth * part(duty) * part(Math.max(1e-4, hz * time)));
  return Math.min(0.9, 2 * wave / (1 + wave));
}
const CAMERAS = [ // up to that year: width, grain from light and from the electronics, smoothing, sharpening, colour, tint
  { to: 2013, w: 1200, shot: 0.0019, read: 0.00005, smear: 1, sharp: 0.9, color: 1.02, tint: [1.05, 1, 0.9] },
  { to: 2016, w: 1200, shot: 0.001, read: 0.00002, smear: 1.15, sharp: 1.15, color: 1.1, tint: [1.02, 1, 0.97] },
  { to: 2020, w: 1440, shot: 0.00045, read: 0.000008, smear: 1.3, sharp: 1.2, color: 1.14, tint: [1, 1, 1] },
  { to: 9999, w: 1440, shot: 0.00022, read: 0.000003, smear: 1.5, sharp: 1.45, color: 1.18, tint: [1, 1, 1.01] },
];

// Everything about such a photo that has a slider in Edit: group, name, lowest, highest.
const KNOBS = {
  near: ["Camera", "Zoom", 60, 220], left: ["Camera", "Move sideways", -50, 50], up: ["Camera", "Move up or down", -50, 50], tilt: ["Camera", "Slant", 0, 200], turn: ["Camera", "Turn", -180, 180],
  high: ["Camera", "Tilt up or down", -60, 60], side: ["Camera", "Tilt left or right", -60, 60], far: ["Camera", "Distance", 40, 200],
  blur: ["Camera", "Out of focus", 0, 100], shake: ["Camera", "Shaken", 0, 100], trim: ["Camera", "Careless crop", 0, 100], expose: ["Camera", "Brightness", -100, 100], grain: ["Camera", "Grain", 0, 100],
  you: ["Light", "Photographer", 0, 100], room: ["Light", "Room light", 0, 100], warm: ["Light", "Warm light", 0, 100], mirror: ["Light", "Reflections", 0, 100],
  waves: ["Screen", "Wavy lines", 0, 100], bands: ["Screen", "Dark bands", 0, 100],
  dead: ["Screen", "Broken display", 0, 100],
  worn: ["Phone", "Worn edges", 0, 100],
  lay: ["Place", "Turn the phone on it", -180, 180], layX: ["Place", "Slide it sideways", -100, 100], layY: ["Place", "Slide it up or down", -100, 100], handUp: ["Place", "Hand higher or lower", -30, 30],
  lampTurn: ["Light", "Light comes from", -180, 180], roomX: ["Light", "Reflection sideways", -40, 40], roomY: ["Light", "Reflection up or down", -40, 40], flashX: ["Light", "Flash spot sideways", 0, 100], flashY: ["Light", "Flash spot up or down", 0, 100],
  glow: ["Screen", "Screen brightness", 0, 100], bandAt: ["Screen", "Move the dark bands", 0, 100], shakeWay: ["Camera", "Shaken which way", 0, 180],
  dirtX: ["Glass", "Move the dirt sideways", -40, 40], dirtY: ["Glass", "Move the dirt up or down", -70, 70], scratchX: ["Glass", "Move the scratches sideways", -40, 40], scratchY: ["Glass", "Move the scratches up or down", -70, 70],
  lift: ["Glass", "How far it came off", 5, 60], deadX: ["Screen", "Where, sideways", 0, 100], deadY: ["Screen", "Where, up or down", 0, 100], wetX: ["Glass", "Move it sideways", -40, 40], wetY: ["Glass", "Move it up or down", -70, 70],
  cracks: ["Glass", "Cracks", 0, 100], scratches: ["Glass", "Scratches", 0, 100], prints: ["Glass", "Fingerprints", 0, 100], crumbs: ["Glass", "Crumbs", 0, 100], film: ["Glass", "Old foil", 0, 100],
};

const lightOf = hex => [1, 3, 5].map(at => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2);
const dice = seed => { let state = seed >>> 0; return () => { state = state + 0x6d2b79f5 | 0; let t = Math.imul(state ^ state >>> 15, 1 | state); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const between3 = (random, a, b) => a + random() * (b - a);

const randomSnap = () => ({
  seed: int(1, 2 ** 31), samsung: chance(0.4), flashRoll: Math.random(), angleRoll: Math.random(), surface: pick(Object.keys(chance(0.45) ? LYING_ON : HELD_IN).filter(id => !ONLY_PIECES.includes(id))), lightRoll: Math.random(), edges: true, metered: true, hands: true, pieces: true, optics: true, lenses: true, lifelike: true, // with buttons and ports, and exposed by what the camera sees; a photo rolled before these existed stays as it was
});
// What the glass of a phone has been through. It is decided with the phone, so all its photos show the same cracks.
const randomGlass = () => ({ roll: Math.random(), seed: int(1, 2 ** 31) });
function glassKind(roll, bad, year) {
  const film = year < 2019 ? 1 : 0.5;
  for (const [kind, share] of [["dead", 0.01 + 0.06 * bad], ["wrecked", (0.02 + 0.08 * bad) * film], ["cracked", 0.05 + 0.14 * bad], ["foil", (0.08 + 0.26 * bad) * film], ["scratched", 0.1 + 0.2 * bad], ["dirty", 0.2 + 0.15 * bad]]) {
    if (roll < share) return kind;
    roll -= share;
  }
  return "clean";
}

// What can be made anew by itself: the name, and the sliders and menus that belong to it. Each has a seed of its own once it was rerolled; until then it follows the photo's or the phone's.
const PARTS = {
  angle: ["Angle", ["near", "left", "up", "tilt", "turn", "trim", "high", "side", "far"], []], place: ["Place", ["lay", "layX", "layY", "handUp"], ["snapSurface", "snapHand", "snapSide", "snapBeside"]], light: ["Light and room", ["room", "warm", "mirror", "you", "lampTurn", "roomX", "roomY", "flashX", "flashY"], ["snapLight", "snapFlash", "snapRoom", "snapLamp"]],
  camera: ["Camera", ["blur", "shake", "expose", "grain", "glow", "waves", "bands", "bandAt", "shakeWay"], ["snapCamera", "snapSize", "snapMode", "snapTrace", "snapFocus"]], cracks: ["Cracks", ["cracks"], ["snapCrack", "snapHits"]], dirt: ["Dirt and scratches", ["prints", "crumbs", "scratches", "dirtX", "dirtY", "scratchX", "scratchY"], []],
  foil: ["Foil", ["film", "lift"], ["snapFoil"]], display: ["Broken display", ["dead", "deadX", "deadY"], ["snapBroken"]], liquid: ["Liquid", ["wetX", "wetY"], ["snapLiquid"]], layer: [LAYER_NAMES.title, [], ["snapLayer"]],
};
// Sliders that show what chance picked, rounded. Only once they are moved do they count.
const DERIVED = ["high", "side", "lay", "layX", "layY", "handUp", "lampTurn", "roomX", "roomY", "flashX", "flashY", "glow", "bandAt", "shakeWay", "dirtX", "dirtY", "scratchX", "scratchY", "lift", "deadX", "deadY", "wetX", "wetY"];
const CRACK_KINDS = { corner: "From a corner", edge: "From an edge", stones: "Small stones", shattered: "Shattered" };
// What a table in a home has and a scan doesn't, for new photos. A lamp or window nearby makes one side of it lighter; whoever takes the photo stands in the light a little, and so do the phone and the hands above it;
// cloth lies slack, with creases from having been folded. P: mm from the middle of the phone. Shapes and strengths are guesses.
const OF_TABLE = `uniform vec4 uneven, casts, creases[4]; /* uneven: which way it gets lighter, per mm; how much the near end is shaded; how slack the cloth lies, mm. casts: middle of the shadow of what is above it; how strong; which way it points. creases: a direction, how far off, how high, mm */
float unevenly(vec2 P) {
  vec2 q = P - casts.xy; q = vec2(q.x * cos(casts.w) + q.y * sin(casts.w), q.y * cos(casts.w) - q.x * sin(casts.w)); float arm = q.y > 0. ? 34. + .12 * q.y : 34.;
  float dark4 = casts.z * smoothstep(62., -28., length(vec2(max(abs(q.x) - arm, 0.), max(-q.y - 60., 0.))) - 14. + 26. * (lumps(P / 60.) - .5));
  return clamp(exp(dot(uneven.xy, P)), .45, 1.9) * (1. - uneven.z * smoothstep(-60., 190., P.y)) * (1. - dark4);
}
vec2 slack(vec2 P) { return uneven.w == 0. ? P : P + uneven.w * 2. * vec2(lumps(P / 75. + casts.xy) - .5, lumps(P / 75. + casts.yx + 31.) - .5); }
vec2 creased(vec2 P) { /* how steep the cloth stands there */
  vec2 sum4 = vec2(0); if (uneven.w == 0.) return sum4;
  for (int i = 0; i < 4; i++) { vec4 k = creases[i]; if (k.w == 0.) continue; vec2 across = vec2(cos(k.x), sin(k.x)), along = vec2(-across.y, across.x); float n = dot(P, along), d = (dot(P, across) - k.y - 14. * (lumps(vec2(n / 80., k.y)) - .5)) / k.z; sum4 -= across * 2. * d / k.z * k.w * exp(-d * d) * (.35 + .65 * smoothstep(.3, .65, lumps(vec2(n / 110. + k.y, 3.)))); }
  return sum4;
}
`;
const tableOf = (snap, seeds, toward, share) => { // share: how much of the light comes from the room, not from the flash
  if (!snap.natural || snap.surface in HELD_IN) return { uneven: [0, 0, 0, 0], casts: [0, 0, 0, 0], creases: new Float32Array(16) };
  const put = dice(seeds.light ^ 0x510e527f), lay = dice(seeds.place ^ 0x5be0cd19), slope = between3(put, 0.0006, 0.0032) * share, turn = toward + between3(put, -0.5, 0.5), shaded = put() < 0.6 ? between3(put, 0.05, 0.28) * share : 0, cast = put() < 0.55 ? between3(put, 0.1, 0.38) * share : 0;
  const away = between3(put, 50, 130), soft = FABRICS.includes(snap.surface) && !["carpet", "seat", "doily", "pinkdoily"].includes(snap.surface), creases = new Float32Array(16), square = between3(lay, -0.12, 0.12) + lyingAt(seeds.place) * Math.PI / 180, thick = snap.surface === "blanket" ? 2.2 : snap.surface === "bed" ? 1.6 : 1;
  if (soft) for (let i = 0; i < 4; i++) { // two along and across the weave from the cupboard, two just so
    if (lay() < (i < 2 ? 0.35 : 0.3)) continue;
    const wide = (i < 2 ? between3(lay, 3, 6) : between3(lay, 9, 22)) * thick; creases.set([i < 2 ? -square + (i ? Math.PI / 2 : 0) : lay() * Math.PI, between3(lay, i ? -150 : -90, i ? 150 : 90), wide, wide * between3(lay, 0.1, 0.24) * (lay() < 0.5 ? -1 : 1)], i * 4);
  }
  return { uneven: [Math.cos(turn) * slope, Math.sin(turn) * slope, shaded, soft ? between3(lay, 2, 6) : 0], casts: [-Math.cos(toward) * away + between3(put, -40, 40), -Math.sin(toward) * away * 0.6 + between3(put, 0, 70), cast, between3(put, -0.5, 0.5)], creases };
};
// Cases of new photos, one per owner: clear ones from new to badly yellowed, black ones that have gone grey or are really navy, and the colours they are sold in. The shades are guesses.
const CASES = ["#1f3a6e", "#7d1f2b", "#d58f9b", "#1f5c50", "#8d84b5", "#b9b4a8", "#d9c7b0", "#5d6b4a", "#a9c3d6", "#c9502e", "#e6e3dc", "#4b4f57"];
const caseOf = snap => { const put = dice(snap.glass ^ 0x243185be), age = put() ** 1.4, tone = put(), fade = between3(put, 0.85, 1.15);
  return snap.cover === "clear" ? [0.97 - 0.05 * age, 0.96 - 0.2 * age, 0.92 - 0.5 * age] : snap.cover === "black" ? (tone < 0.55 ? [0.016, 0.016, 0.018] : tone < 0.8 ? [0.045, 0.045, 0.047] : [0.014, 0.02, 0.042]).map(n => n * fade) : lightOf(CASES[Math.floor(tone * CASES.length)]).map(n => Math.min(0.9, n * fade)); };
const lyingAt = seed => { const put = dice(seed ^ 0x6a09e667); return put() < 0.3 ? 0 : (put() < 0.5 ? 1 : -1) * between3(put, 1, 6); }; // in degrees: nobody lays a phone down exactly along the pattern
// The hands that hold it: how wide each picture is laid out, and how far below the phone it ends, mm. Which one it is belongs to the owner; edits from before there were more keep the first.
const HANDS = [{ file: "hand", wide: 771, long: 126 }, { file: "hand2", wide: 1000, long: 46 }, { file: "hand3", wide: 1000, long: 20 }];
const OF_GLASS = ["cracks", "dirt", "foil", "display"];
const seedsOf = (roll, manual, owned) => Object.fromEntries(Object.keys(PARTS).map(part => [part, manual.snapSeeds?.[part] ?? (OF_GLASS.includes(part) ? manual.snapBreak || owned.seed : manual.snapSeed || roll.seed)]));

// From which side the camera looks, in radians. Up to 100 every photo has a slant of its own, 6 to 26 degrees; from there to 200 all of them go on to 45, from close to the table.
// What was aimed by hand, in degrees, comes instead.
const AIMED = ["high", "side"];
function aim(seed, tilt, turn, aimed) {
  const A = lots(seed), between = (r, a, b) => a + r * (b - a), sign = (r, v) => r < v ? 1 : -1;
  const angle = Math.min(100, tilt) / 66, further = Math.max(0, tilt - 100) / 100, leant = between(A.lean, 4, 17) * angle, yawed = between(A.yaw, 2, 13) * angle;
  return { lean: aimed?.high != null ? aimed.high * Math.PI / 180 : sign(A.leanWay, 0.8) * (leant + further * (45 - leant)) * Math.PI / 180, yaw: aimed?.side != null ? aimed.side * Math.PI / 180 : sign(A.yawWay, 0.5) * yawed * Math.PI / 180, roll: turn * Math.PI / 180, angle };
}
// Which camera an automatic photo is taken with: one that was sold in the last six years, sooner a newer one, and always the same for the same phone and so the same owner.
function cameraThen(time, seed) {
  const YEAR = 365.25 * 864e5, list = Object.entries(CAMERA_PHONES).filter(([, own]) => own.pixels > 1900).map(([id, { from }]) => [id, (time - Date.parse(from)) / YEAR]), sold = list.filter(([, old]) => old >= 0 && old < 6), all = sold.length ? sold.map(([id, old]) => [id, old < 3 ? 2 : 1]) : [[list.reduce((a, b) => Math.abs(b[1]) < Math.abs(a[1]) ? b : a)[0], 1]];
  let left = dice(seed ^ 0x3c2b1a09)() * all.reduce((sum, [, much]) => sum + much, 0);
  return all.find(([, much]) => (left -= much) < 0)?.[0] || all[0][0];
}
// What the photo is like: from chance, the slider for how bad it is, and what was chosen by hand.
function snapFor(roll, manual, time, owned) {
  const byChance = roll.lifelike && !CAMERA_PHONES[manual.snapCamera] ? cameraThen(time, owned.seed) : null, taken = CAMERA_PHONES[manual.snapCamera] ? manual.snapCamera : byChance;
  const bad = settings.snapBad / 100, year = new Date(time).getFullYear(), chosenWay = Boolean(taken || manual.snapCamera) || manual.snapTrace === "yes", surface = manual.snapSurface || (roll.pieces && chosenWay ? usually(dice(roll.seed ^ 0x9b05688c)(), roll.surface in LYING_ON ? USUAL : AT_HOME) : roll.surface), held = surface in HELD_IN, seed = manual.snapSeed || roll.seed, seeds = seedsOf(roll, manual, owned), own1 = part => dice(seeds[part] ^ 0x3ad8025f);
  const { angle: newAngle, light: newLight } = manual.snapSeeds || {}, angleRoll = newAngle == null ? roll.angleRoll : own1("angle")(), [lightRoll, flashRoll] = newLight == null ? [roll.lightRoll, roll.flashRoll] : (r => [r(), r()])(own1("light"));
  const light = manual.snapLight || (surface === "street" ? "evening" : lightRoll < 0.25 ? "dark" : lightRoll < 0.6 ? "evening" : "day"), kind = manual.snapGlass || glassKind(owned.roll, bad, year);
  const mine = dice(owned.seed ^ 0x2545f491), own = (a, b) => between3(mine, a, b);
  const angle = (0.25 + 0.75 * angleRoll) * (0.35 + bad), [low, high] = { day: [80, 96], evening: [61, 79], dark: [3, 24] }[light];
  // One seed's whole set of values, always drawn in this order. Every part takes only its own from the set of its seed.
  const sets = new Map(), drawn = part => {
    if (sets.has(seeds[part])) return sets.get(seeds[part]);
    const random = dice(seeds[part] ^ 0x5bd1e995), some = (a, b) => between3(random, a, b), all = {};
    all.focus = some(0.18, 0.34) + (light === "dark" ? 0.08 : 0) + bad * some(0, 0.32);
    all.shaken = random() < bad * 0.7 ? some(0.4, 1.5) * bad : 0;
    all.turn = some(-1, 1); all.room = some(low, high); all.warm = some(0, 100);
    all.mirror = random() < 0.62 ? some(24, 50) : some(4, 10);
    all.waves = random() < 0.88 ? some(30, 80) : some(5, 15);
    all.bands = random() < 0.65 ? some(12, 30 + 45 * bad) : 0;
    all.you = random() < 0.75 ? some(55, 100) : 0;
    // Habits: the camera focused on something else; the photo was cut to size in a hurry.
    all.lost = random() < 0.02 + 0.1 * bad ? some(38, 56) : null;
    all.trim = random() < 0.08 + 0.16 * bad ? some(25, 100) : 0;
    all.gripped = random() < 0.8;
    // Now and then something was spilled on it.
    all.spilled = random() < 0.03 + 0.07 * bad; all.what = random(); all.wetSeed = Math.floor(random() * 1e6);
    sets.set(seeds[part], all);
    return all;
  }, A = drawn("angle"), B = drawn("light"), N = drawn("camera"), foiled = kind === "foil" || kind === "wrecked", broken = kind === "cracked" || kind === "wrecked" || kind === "dead";
  const set = {
    near: 100, left: 0, up: 0, tilt: angle * 66, turn: A.turn * (1.5 + 7 * angle), blur: N.lost ?? ((N.focus - 0.12) / 2.4) ** (2 / 3) * 100, shake: N.shaken * 33, expose: 0, grain: 50,
    room: B.room, warm: B.warm, mirror: B.mirror, waves: N.waves, bands: N.bands,
    you: B.you, dead: kind === "dead" ? own(30, 100) : 0, worn: own(0, 25 + 45 * bad) + (broken ? 20 : 0),
    cracks: kind === "dead" ? own(70, 100) : broken ? own(38, 60 + 40 * bad) : 0, scratches: { clean: own(0, 12), dirty: own(8, 25), scratched: own(55, 100), foil: own(45, 95), cracked: own(10, 45), wrecked: own(45, 95), dead: own(30, 70) }[kind],
    prints: { clean: own(10, 28), dirty: own(65, 100), scratched: own(25, 60), foil: own(45, 90), cracked: own(20, 60), wrecked: own(55, 100), dead: own(30, 80) }[kind], crumbs: { clean: own(0, 15), dirty: own(30, 80) }[kind] ?? own(10, 50), film: foiled ? own(55, 100) : 0,
  };
  set.trim = A.trim; set.far = 100;
  for (const id in set) set[id] = Math.round(set[id]);
  const { lean, yaw } = aim(seeds.angle, manual.snapSet?.tilt ?? set.tilt, 0);
  set.high = Math.round(lean * 180 / Math.PI) || 0; set.side = Math.round(yaw * 180 / Math.PI) || 0;
  const L = lots(seeds.light), C = lots(seeds.camera), degrees = 180 / Math.PI;
  Object.assign(set, { lay: lyingAt(seeds.place), layX: 0, layY: 0, handUp: 0, lampTurn: (-2.6 + 2.1 * L.toward) * degrees, roomX: (-0.1 + 0.2 * L.roomX) * 100, roomY: (-0.1 + 0.22 * L.roomY) * 100, flashX: 50 + (L.spotX * 2 - 1) * 22 + yaw * 90, flashY: Math.min(80, Math.max(12, 36 + (L.spotY * 2 - 1) * 16 - lean * 80)), glow: 50, bandAt: C.bandAt * 100, shakeWay: C.shakeAt * 180, dirtX: 0, dirtY: 0, scratchX: 0, scratchY: 0, lift: 24, deadX: 50, deadY: 50, wetX: 0, wetY: 0 });
  for (const id of DERIVED) set[id] = Math.round(set[id]) || 0;
  // The case belongs to the phone, like its cracks.
  const cover = own(0, 1), wears = manual.snapCase || (cover < 0.5 ? "none" : cover < 0.76 ? "clear" : cover < 0.92 ? "black" : "colour");
  const { spilled, what, wetSeed } = drawn("liquid"), liquid = manual.snapLiquid !== undefined ? manual.snapLiquid : spilled ? liquidOf(what < 0.45 ? "water" : what < 0.7 ? "rain_mist" : what < 0.85 ? "coffee_tea" : "condensation", wetSeed) : null;
  const edges = manual.snapEdges ? manual.snapEdges === "yes" : Boolean(roll.edges);
  const chosen = { fine: Object.fromEntries(DERIVED.filter(id => manual.snapSet?.[id] != null).map(id => [id, manual.snapSet[id]])), room: manual.snapRoom ?? null, lamp: manual.snapLamp || null, crack: manual.snapCrack || null, hits: manual.snapHits || null, corner: manual.snapFoil ?? null, broke: manual.snapBroken || null, coat: manual.snapCoat || null, paint: manual.snapPaint ?? null, keys: manual.snapKeys || null, edges };
  const found = manual.snapBeside || (roll.metered && (taken || manual.snapCamera || manual.snapTrace === "yes") ? besideOf(surface, seeds.place) : null), beside = held || found === "none" || (found === "cup" && !manual.snapBeside && !TABLES.includes(surface)) ? null : found;
  const camera = taken;
  if (camera && !byChance) set.trim = 0; // straight from the camera, in a size it really has
  const layer = manual.snapLayer || null, traced = manual.snapTrace === "yes" || Boolean(layer), optics = Boolean(roll.optics) && Boolean(camera || traced);
  if (optics) { set.waves = set.bands = 50; } // in the middle: what this camera really sees of this screen; the sliders make it weaker or stronger
  // the spill is only there with traced rays
  return { ...chosen, beside, size: camera && !byChance && sizeOf(CAMERA_PHONES[camera], manual.snapSize).id, aimed: { high: manual.snapSet?.high ?? null, side: manual.snapSet?.side ?? null }, focus: manual.snapFocus || null, mode: camera && !byChance && manual.snapMode || null, metered: Boolean(roll.metered), lenses: Boolean(roll.lenses), shakeSet: manual.snapSet?.shake != null, liquid: traced ? null : liquid, layer, traced, hand: held && (!traced || edges) && (manual.snapHand ? manual.snapHand === "yes" : drawn("place").gripped), whose: roll.hands && camera ? (owned.seed >>> 3) % HANDS.length : 0, left: manual.snapSide ? manual.snapSide === "left" : owned.seed % 10 < 3, cover: wears, camera, seed, seeds, samsung: roll.samsung, year, surface, laid: !held && PIECES[surface] && (Boolean(roll.pieces) && (camera || traced) || ONLY_PIECES.includes(surface)) ? `${surface}-${1 + Math.floor(dice(seeds.place ^ 0x1f83d9ab)() * PIECES[surface])}` : held && VIEWS[surface] && (Boolean(roll.pieces) && (camera || traced) || ONLY_PIECES.includes(surface)) ? viewIn(surface, light, seeds.place) : surface, natural: Boolean(roll.pieces) && Boolean(camera || traced), optics, byChance: Boolean(byChance), held, light, kind, flash: manual.snapFlash ? manual.snapFlash === "yes" : flashRoll < 0.04 + bad * 0.16, glass: manual.snapBreak || owned.seed, set: { ...set, ...manual.snapSet } };
}

// ---------- the graphics chip ----------

const VERTEX = "#version 300 es\nvoid main() { gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0, 1); }";
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp usampler2D;
#define PACK (65535. / 3.2)
float squared(float x) { return x * x; } /* never pow(x, 2.): below 0 that is undefined, and phones give garbage where PCs give the square */
`;
// The sensor, `dense` times as fine as the photo. Every dot sits behind a red, green or blue filter and measures that colour only.
// The colours that ripple over a photographed screen are not painted: they appear when its pixels meet these dots.
const SENSOR = `${HEAD}
uniform sampler2D nearCracks, nearScratches, front, glow, screen, surface, room, grime, film, cracks, pieces, scratches;
uniform vec3 eye; uniform vec4 layers; uniform vec2 black; uniform vec3 flank; uniform vec2 size, glassSize; uniform vec3 H0, H1, H2; uniform vec4 body; uniform vec4 frontAt; uniform vec3 hole; uniform vec2 off; uniform vec4 shown; uniform vec3 px; uniform vec2 mm; uniform float per, bend; uniform bool oled, held, filmed, broken;
uniform vec4 moved; uniform vec2 slid; uniform float broad, rough, unit; uniform vec4 focus; uniform vec2 focusAt, shake, roll, behind, roomAt; uniform float flip;
uniform float fine, dense; uniform vec4 band; uniform vec4 side; uniform vec2 lean; uniform float wash;
uniform vec3 lamp, spill, room4; uniform float ambient, mirror, roomTop, surfaceTop, gain, burst; uniform vec4 spot, rays; uniform vec3 shadow, warmth; uniform vec2 grad, toLight; uniform vec2 noisy; uniform vec4 flaws; uniform uint seed;
uniform vec4 focusing, whole; uniform vec3 lie; uniform sampler2D sharper; uniform vec2 jolt; uniform vec3 loose; uniform vec2 beyond;
uniform sampler2D hand, wet, wet2; uniform vec4 fluid; uniform float tide; uniform vec4 fist; uniform vec4 who; uniform vec3 coat; uniform float gloss, worn, wrapped, lift; uniform float prints, crumbs, scratched, filthy;
out uint result;
#ifdef OWN
uniform vec3 faults, shading, tinted; uniform vec4 apart;
/* A whole room, all the way round. d: to the right, down the phone, away from its glass. around: how far it is turned, how the phone is tilted in it (cosine, sine), its brightest value (0: the old way). */
uniform float handWide; /* how wide the picture of the hand is laid out */
#define HANDW handWide
#define LAID(p) (inRoom() ? slack(p) : (p))
#define RUBBER(x) ((inRoom() ? 2.2 : 1.) * (x))
uniform float optic; uniform vec3 dotWide, dotTall; /* how the light of this display really is: 0 no (older photos), 1 bars, 2 dots on a diamond, 3 the first kind of OLED. How wide and high the lit part of a red, green and blue one is, in pixels */
#define SPLIT(x) (optic > 0. ? .01 : x)
uniform vec4 around;
vec2 roundAt(vec3 d) { d = normalize(d); return vec2(fract(around.x + atan(d.x, -d.y * around.y - d.z * around.z) / 6.2831853), acos(clamp(d.z * around.y - d.y * around.z, -1., 1.)) / 3.14159265); }
bool inRoom() { return around.w > 0.; }
uniform vec4 heldAt; uniform vec2 itsLamp; // the phone that takes the photo, as it is mirrored: its middle from its lens and half its size, mm; its flash
#define HELD (inRoom() ? heldAt : vec4(20, 58, 37, 75))
#define ITSLAMP (inRoom() ? itsLamp : vec2(38, 2))
#define ITSLENS (inRoom() ? .1 * exp(-squared((length(m) - 5.) / 1.3)) : 0.)
#define HANDLIT (inRoom() ? .15 + .2 * smoothstep(-9., 0., hand) : 5. * (.55 + .45 * smoothstep(0., -14., hand)) * mix(1., .3, smoothstep(100., 200., m.y)))
#define LIGHTEST (inRoom() ? 2.2 : 1.6)
#define PAINTED (inRoom() ? 2. : 1.15)
#define SOFTEST (inRoom() ? 2. : roomTop)
// Glass mirrors more the more it is seen from the side, and the layers of the screen under it add a little. As parts of the 4.5 % taken otherwise.
#define GLASSY (inRoom() ? glassy(1. / length(gBack)) : 1.)
float gCoarse = 1.; // how rough the place under the phone is there
// What a place under the phone mirrors of the room, as rough and as steep as in the tracer. n: its slope; d: from the eye.
float sheenOf(vec2 n, vec3 d, int c) {
  vec3 N = vec3(n, sqrt(max(.05, 1. - dot(n, n)))); float tilt = max(.05, gCoarse * gCoarse) * .7, facing5 = max(0., -dot(d, N)); vec3 R = reflect(d, N); R.z = abs(R.z);
  return (.04 + .96 * pow(1. - facing5, 5.)) * pow(textureLod(room, roundAt(R), clamp(log2(.771 * tilt * float(textureSize(room, 0).x)), 0., 10.))[c], 4.) * around.w * lamp[c] * 2.;
}
uniform vec3 ghost, flashIn; uniform vec4 flashForm; uniform vec2 foot;
#define FOOT foot

#else
#define FOOT spot.xy
#define HANDW 771.
#define LAID(p) p
#define RUBBER(x) x
#define SPLIT(x) x
#endif
const float TAU = 6.2831853;
float wave(float t) { return cos(fract(t) * TAU); }
float cornered(vec2 p, vec2 h, float r) { vec2 q = abs(p) - h + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
${NOISE}
float oval(vec2 p, vec2 r) { return (length(p / r) - 1.) * min(r.x, r.y); }
vec2 bell(uvec3 v) { vec2 u = (vec2(v.xy >> 8u) + .5) / 16777216.; return sqrt(-2. * log(u.x)) * vec2(cos(TAU * u.y), sin(TAU * u.y)); }
const vec3 DUST = vec3(1.05, .95, .8);
vec2 haze6(int t, int many, float blurred, float mm) { float a = float(t) * 2.4 + .4, last = float(many - 1) / 2.; return vec2(cos(a), sin(a)) * blurred * .55 * sqrt((float(t) + .5) / float(many)) + shake * mm * (float(t) - last) / last; }
// ---------- out of focus and shaken: everything but the screen, whose pixels are counted one by one further down ----------
// The hand moves during the photo, and with it every point draws the same line. This is where the point is at step t of it.
const int STEPS = 9;
float step9(int t) { return float(t) / float(STEPS - 1) * 2. - 1.; }
// Which way an edge faces; shaking makes it as much wider as the line crosses it.
vec2 outward(vec2 p, vec2 h, float r) { vec2 q = abs(p) - h + r; return (min(q.x, q.y) > 0. ? normalize(q) : q.x > q.y ? vec2(1, 0) : vec2(0, 1)) * vec2(p.x < 0. ? -1. : 1., p.y < 0. ? -1. : 1.); }
// How far outside, with the corner at 0 rounded off that wide.
float outside(float d, float wide) { return wide <= 0. || d >= wide ? max(0., d) : d <= -wide ? 0. : (d + wide) * (d + wide) / (4. * wide); }
// The smaller copies of a picture (HALVE) are smooth, so for a blur one look at the right one is enough. Blur as a variance, in its own dots.
// Between two copies it is chosen so that fine patterns lose as much as they would in a real blur.
float copyFor(float blur2) { return blur2 < 1.25 ? (1. - exp(-1.234 * blur2)) / .786 : min(2., 1. + (1. - exp(-.308 * (blur2 - 1.25))) / .786); }
// The front of the phone, already in its place on the paint; added up as light, given back as it was stored.
// Buttons may reach the end of its picture, so there it fades out as softly as anything else.
vec4 paintAt(vec2 F, float copy, vec2 wide) {
  if (wide == vec2(0)) return F == clamp(F, 0., 1.) ? textureLod(front, F, copy) : vec4(0);
  vec2 there = clamp(.5 + (.5 - abs(F - .5)) / wide / 2., 0., 1.); return textureLod(front, clamp(F, 0., 1.), copy) * there.x * there.y;
}
vec4 painted(vec2 F, vec2 line, float copy, vec2 wide) {
  if (line == vec2(0)) return paintAt(F, copy, wide);
  vec4 sum = vec4(0); copy = max(copy, log2(max(1., length(line * vec2(textureSize(front, 0))) * 2.4 / float(STEPS))));
  for (int t = 0; t < STEPS; t++) { vec4 k = paintAt(F + line * step9(t), copy, wide); sum += vec4(pow(k.rgb / max(k.a, .01), vec3(2.2)) * k.a, k.a); }
  return vec4(pow(sum.rgb / max(sum.a, .01), vec3(1. / 2.2)) * sum.a, sum.a) / float(STEPS);
}
// Beyond its photo a surface goes on as a mirror image. A pattern has to turn round in the middle of a stripe, or the stripe comes out too thin.
vec2 goesOn(vec2 p) { return p == clamp(p, whole.xy, whole.zw) ? p : whole.xy + (whole.zw - whole.xy) * (1. - abs(mod((p - whole.xy) / (whole.zw - whole.xy), 2.) - 1.)); }
// Moved by hand, dirt and scratches go on mirrored where they end.
vec2 folded(vec2 p) { return p == clamp(p, 0., 1.) ? p : 1. - abs(mod(p, 2.) - 1.); }
// Enlarged a lot, a picture read the plain way shows its squares. This curve (Catmull and Rom) through 4 x 4 dots doesn't.
float smoothly(sampler2D t, vec2 at, int c) {
  vec2 many = vec2(textureSize(t, 0)), p = at * many - .5, f = fract(p), base = (floor(p) + .5) / many;
  vec2 w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w12 = w1 + w2, a = base - 1. / many, b = base + w2 / w12 / many, d = base + 2. / many;
  float mid = textureLod(t, vec2(b.x, b.y), 0.)[c] * w12.x * w12.y + textureLod(t, vec2(b.x, a.y), 0.)[c] * w12.x * w0.y + textureLod(t, vec2(b.x, d.y), 0.)[c] * w12.x * w3.y + textureLod(t, vec2(a.x, b.y), 0.)[c] * w0.x * w12.y + textureLod(t, vec2(d.x, b.y), 0.)[c] * w3.x * w12.y;
  return clamp(mid / (1. - (w0.x + w3.x) * (w0.y + w3.y)), 0., 1.);
}
// The surface the phone lies on; P in mm, where the look meets it. The phone may lie a little turned on it.
#ifdef OWN
${OF_TABLE}#endif
float ground(vec2 P, float blur, int c) {
  mat2 turned = mat2(lie.x, lie.y, -lie.y, lie.x); vec2 all = vec2(broad, broad * 1.3); P = turned * P + slid; float fine = float(textureSize(surface, 0).x) / all.x, copy = copyFor(blur * blur * fine * fine / 4.);
  if (unit > 1.3 && copy < .7 && shake == vec2(0)) return pow(mix(smoothly(surface, goesOn(P / all + .5), c), textureLod(surface, goesOn(P / all + .5), copy)[c], copy / .7), 2.2);
  if (shake == vec2(0)) return pow(textureLod(surface, goesOn(P / all + .5), copy)[c], 2.2);
  float sum = 0.; for (int t = 0; t < STEPS; t++) sum += pow(textureLod(surface, goesOn((P + turned * shake * mm.x * step9(t)) / all + .5), copy)[c], 2.2);
  return sum / float(STEPS);
}
// How its relief catches the light: the lamp, the flash, and what it mirrors of the lamp. The relief lies where a held phone has the place behind it.
vec3 reliefOf(vec2 P, float blur, vec3 flash3, vec3 eye3, out vec3 lean) {
  mat2 turned = mat2(lie.x, lie.y, -lie.y, lie.x); vec2 all = vec2(broad, broad * 1.3), at = (turned * P + slid) / all + .5, folds = mod((at - whole.xy) / (whole.zw - whole.xy), 2.); float fine = float(textureSize(sharper, 0).x) / all.x;
  vec3 k = textureLod(sharper, goesOn(at), max(0., log2(max(1., (blur + length(shake) * mm.x) * fine)))).rgb; vec2 n = (k.rg * 255. - 127.5) / 127.5;
  n *= vec2(folds.x > 1. ? -1. : 1., folds.y > 1. ? -1. : 1.); n.y = -n.y; // the scan's y goes up
  vec3 N = vec3(n * turned, sqrt(max(.05, 1. - dot(n, n)))), L = normalize(vec3(toLight * .8, .6)); float r = max(.12, k.b), smooth2 = smoothstep(.45, .1, k.b); lean = vec3(N.xy, smooth2);
#ifdef OWN
  gCoarse = k.b;
#endif
  float sharp = 2. / (r * r * r * r) - 1.;
  float shine = .04 * (sharp + 8.) / 8. * pow(max(0., dot(N, normalize(L + eye3))), sharp);
  return vec3(.35 + .65 * max(0., dot(N, L)) / L.z, .25 + .75 * max(0., dot(N, flash3)) / flash3.z, min(shine, 3.));
}
// The place behind a phone that is held up. Focused on the phone it is as soft as its photo (a disc of 3.1 of its dots). Where the
// focus is that part of the way to it (or missed it to this side: below 0) it is as much sharper or softer.
float behindIt(vec2 at, float part, int c) {
  float disc = 3.1 * max(0., 1. - part), copy = part < 0. ? copyFor((disc * disc - 9.61) / 4.) : 0., old = part > 0. ? clamp((disc * disc - 1.) / 8.61, 0., 1.) : 1., sum = 0.; bool still = jolt == vec2(0);
  for (int t = 0; t < STEPS; t++) {
    vec2 d = at - size / 2.; if (!still) d += jolt * step9(t);
    vec2 turned = vec2(d.x * roll.x - d.y * roll.y, d.x * roll.y + d.y * roll.x), there = vec2((flip > 0. ? -turned.x : turned.x) / size.x, turned.y / size.y) * .86 + .5 + behind;
    float light = surfaceTop * pow(textureLod(surface, there, copy)[c], 3.);
    if (old < 1. && beyond.y > 0.) light = mix(beyond.y * pow(textureLod(sharper, there, 0.)[c], 3.), light, old);
    if (still) return light;
    sum += light;
  }
  return sum / float(STEPS);
}
#ifdef OWN
uniform float lensLong; vec3 gBack = vec3(0, 0, 1); vec2 gHere = vec2(0); // where a ray goes on after the glass; the dot
float glassy(float c) { float t = sqrt(1. - (1. - c * c) / 2.3104), a = (c - 1.52 * t) / (c + 1.52 * t), b = (1.52 * c - t) / (1.52 * c + t); return ((a * a + b * b) / 2. + (oled ? .004 : .012)) / .045; }
/* What only a mirror image shows. swipes: where the pattern lies, how greasy, how wavy (radians). Patterns and strengths are guesses. */
uniform vec4 swipes;
float rubbed(vec2 B) { vec2 q = B + swipes.xy; return swipes.z * smoothstep(.4, .68, .55 * lumps(q / 26.) + .45 * lumps(vec2(q.x / 5. + q.y / 14., q.y / 32.))); } /* streaks a thumb leaves when it scrolls */
/* The other half of a crack: on a lit screen real ones are pairs of lines, a dark one and a bright one beside it, where the broken edge of the glass sends out the screen's light. Seen in photos of two broken phones; its width and strength are guesses.
   G: place on the glass, 0 to 1; body: its size, mm; soft4: how unsharp the photo is there, mm. Gives how much of this spot is such an edge. */
float glint(vec2 G, vec2 body, float soft4) {
  vec2 B4 = G * body; float wide4 = .1 + .16 * lumps(B4 * .5 + swipes.xy), most4 = 0.; vec2 from4 = vec2(cos(swipes.x), sin(swipes.x));
  for (int i = 0; i < 8; i++) { float a = float(i) * .7853982; vec2 w = vec2(cos(a), sin(a)); vec4 q = textureLod(cracks, G + w * wide4 / body, 0.); vec2 n = (q.ba * 255. - 128.) / 127.; float l = length(n); if (q.r < .05 || l < .05) continue; most4 = max(most4, q.r * smoothstep(.3, .9, dot(n / l, w)) * (.45 + .55 * smoothstep(-.5, .7, dot(n / l, from4)))); }
  return most4 * smoothstep(.3, .62, lumps(B4 * 1.1 + swipes.yx)) * (1. - .8 * textureLod(cracks, G, 0.).r) / (1. + soft4 * soft4 * 12.);
}
/* The hand that holds the phone taking the photo, as the glass mirrors it: q from the middle of that phone, mm. x: outline of palm, knuckles and arm behind it; y: the fingertips on its back. In real photos it is about as dark as the phone: it faces the table. Which hand it is: by chance. Its shape is a guess. */
float stick4(vec2 p, vec2 a, vec2 b, float r) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)) - r; }
vec2 gripping(vec2 q, vec2 h) {
  q.x *= fract(swipes.x * 7.3) > .5 ? -1. : 1.; float tips = 999., low = min(h.y * .12, h.y - 62.);
  for (int i = 0; i < 4; i++) { float n = float(i), y = low + n * 18.5, far = n == 1. ? 25. : n == 2. ? 23. : n == 0. ? 19. : 13.; tips = min(tips, stick4(q, vec2(h.x + 1.5, y + 3.), vec2(h.x - far, y - 2.), n == 3. ? 6.8 : 8.2)); }
  float back = min(stick4(q, vec2(-h.x + 6., low + 14.), vec2(-h.x + 12., h.y + 4.), 17.), min(stick4(q, vec2(-h.x + 14., h.y + 2.), vec2(-h.x - 70., h.y + 300.), 29.), stick4(q, vec2(h.x - 6., low + 62.), vec2(-h.x + 20., h.y + 14.), 15.)));
  return vec2(min(back, tips), tips);
}
vec2 wavy(vec2 B) { vec2 q = (B + swipes.yx) / 19.; return swipes.w * 2. * vec2(lumps(q) - .5, lumps(q + 41.) - .5); }
float seamDust(vec2 B, float edge) { return smoothstep(.2, 0., abs(edge + .3)) * smoothstep(.5, .72, lumps(B * 2.6 + swipes.xy)) * min(1., swipes.z * 2.); }
float greasySeen(int c) { return pow(textureLod(room, roundAt(gBack), log2(.066 * float(textureSize(room, 0).x)))[c], 4.) * around.w * lamp[c] * 2.; }
float roundSeen(vec2 look, float copy, int c) { // look: the old way of saying how far off, in parts of the picture
  vec2 off2 = (look - roomAt - vec2(flip > 0. ? 1. - gHere.x / size.x : gHere.x / size.x, 1. - gHere.y / size.y)) * vec2(flip > 0. ? -1. : 1., -1.) * size / lensLong;
  return pow(textureLod(room, roundAt(gBack + vec3(off2, 0)), copy * 1.5 + min(copy, 1.) * log2(float(textureSize(room, 0).x) / 1024.))[c], 4.) * around.w * lamp[c] * 2.;
}
#endif
#ifndef LIGHTEST
#define LIGHTEST 1.6
#define PAINTED 1.15
#define SOFTEST roomTop
#define GLASSY 1.
#endif
// The room mirrored in the glass, just as far away.
float mirrored(vec2 look, float part, float copy, int c) {
  if (part < 0.) copy = max(copy, copyFor(9.61 * ((1. - part) * (1. - part) - 1.) / 4.));
#ifdef OWN
  if (around.w > 0.) { if (jolt == vec2(0)) return roundSeen(look, copy, c); vec2 way = jolt / size * vec2(flip > 0. ? -1. : 1., -1.); float all = 0.; for (int t = 0; t < 5; t++) all += roundSeen(look + way * (float(t) - 2.) / 2., copy, c); return all / 5.; }
#endif
  if (jolt == vec2(0)) return pow(textureLod(room, look, copy)[c], 3.) * roomTop;
  vec2 line = jolt / size * vec2(flip > 0. ? -1. : 1., -1.); float sum = 0.; for (int t = 0; t < 5; t++) sum += pow(textureLod(room, look + line * (float(t) - 2.) / 2., copy)[c], 3.);
  return sum / 5. * roomTop;
}
#ifdef OWN
// The flash as the glass mirrors it. flashForm: half of its length and which way it lies, its radius, and whether it is two lamps (1) or one long one (0). spot.w: how much of it meets the glass.
float glareAt(vec2 at) {
  vec2 s = at - spot.xy, v = flashForm.xy; float long2 = dot(v, v), d = long2 < .01 ? length(s) : flashForm.w > .5 ? min(length(s - v), length(s + v)) : length(s - v * clamp(dot(s, v) / long2, -1., 1.));
  float far = max(0., d - flashForm.z) / size.x, a = atan(s.y, s.x) / TAU + rays.x, ray = max(0., wave(a * 4.) * rays.y * .5 + wave(a * 7. + rays.z) * rays.z * .4 + wave(a * 13. + rays.w) * rays.w * .3);
  // Glass gives back about 4 % of it, some 8 % of what a white page would send the lens; a tenth of that is scattered by a lens that has been in a pocket, and fades with the square of the distance.
  return spot.w * burst * (.00036 + .0003 * ray) / (far * far + .00002);
}
#else
float glareAt(vec2 at) {
  vec2 s = at - spot.xy; float far = sqrt(s.x * s.x * spot.z + s.y * s.y / spot.z) / size.x, a = atan(s.y, s.x) / TAU + rays.x, ray = max(0., wave(a * 4.) * rays.y * .5 + wave(a * 7. + rays.z) * rays.z * .4 + wave(a * 13. + rays.w) * rays.w * .3);
  return burst * (14. * exp(-squared(far / .017)) + (.55 + .35 * ray) * exp(-far / (.032 + .012 * ray)) + .13 * exp(-far / .13) + .035 * exp(-far / .4));
}
#endif
void main() {
  ivec2 dot2 = ivec2(gl_FragCoord.xy); vec2 at = gl_FragCoord.xy / dense - .5; int c = (dot2.x & 1) + (dot2.y & 1); float cf = float(c);
  vec2 c0 = vec2(at.x / size.x - .5, (at.y - size.y / 2.) / size.x);
#ifdef OWN
  float r2 = dot(c0, c0), lens = (1. + bend * (r2 - .35)) * (c == 1 ? 1. : 1. - (c == 0 ? apart.x - apart.y * r2 * faults.x : apart.z - apart.w * r2 * faults.x));
#else
  float r2 = dot(c0, c0), lens = (1. + bend * (r2 - .35)) * (1. + (cf - 1.) * .0011 * r2); // each colour is bent a little differently
#endif
  vec2 bent = vec2((c0.x * lens + .5) * size.x, c0.y * lens * size.x + size.y / 2.);
#ifdef OWN
  float soft = min(5. * unit, focus.x + abs((at.x / size.x - focusAt.x) * focus.y + (at.y / size.y - focusAt.y) * focus.z) + r2 * faults.z * unit), vig = (1. - faults.y * r2) * (1. + tinted[c] * r2 * faults.x);
#else
  float soft = min(5. * unit, focus.x + abs((at.x / size.x - focusAt.x) * focus.y + (at.y / size.y - focusAt.y) * focus.z) + r2 * .12 * unit), vig = 1. - .32 * r2;
#endif
#ifdef OWN
  float fall = 0., glare = 0.;
  if (burst > 0.) { // weaker the farther a point is from the flash, and the more it turns away from it
    vec3 q0 = vec3(at, 1); q0 = vec3(dot(H0, q0), dot(H1, q0), dot(H2, q0)); vec3 to0 = flashIn - vec3((q0.xy / q0.z - shown.xy / 2.) * mm.x, 0); float d2 = dot(to0, to0);
    fall = burst * dot(eye, eye) / d2 * max(0., to0.z) / sqrt(d2);
  }
#else
  float fall = burst * (1. - .7 * r2), glare = 0.;
#endif
  if (burst > 0.) {
    if (jolt == vec2(0)) glare = glareAt(at); else for (int t = 0; t < 5; t++) glare += glareAt(at + jolt * (float(t) - 2.) / 2.) / 5.;
  }
  float dim = 1. - band.x * smoothstep(-.35, .55, wave(at.x / size.x * band.y + at.y / size.y * band.w * band.y + band.z));
  float panel = px.y / px.x, pper = per * panel, pics = px.z / px.x;
  {
    vec3 q = vec3(bent, 1);
    float z = dot(H2, q); vec2 uv = vec2(dot(H0, q), dot(H1, q)) / z, P = (uv - shown.xy / 2.) * mm.x, B = P + off;
    // The way the camera looks: that far aside for every mm deeper. In the glass it is bent, so less there.
    vec2 slant = (P - eye.xy) / eye.z, P1 = P + slant * layers.y / 1.52, P2 = P + slant * layers.z / 1.52; uv += slant * layers.z / 1.52 / mm.x;
#ifdef OWN
    gBack = vec3(slant, 1); gHere = at;
#endif
    vec2 line2 = shake * mm.x; // in mm
    // Something that lies on a surface is out of focus by how much nearer or farther it is than what the camera focused on (z goes with 1 / distance).
    float more = wrapped > 0. ? 2.1 : 0., deep3 = layers.x + more * .8, lost = abs(focusing.z), softer = 0., soft0 = soft;
    if (!held) {
      float glassAt = abs(focusing.z + focusing.x * z - focusing.y), tableAt = abs(focusing.z + focusing.x * z * eye.z / (eye.z + deep3) - focusing.y);
      soft = clamp(soft + sqrt(focusing.w + glassAt * glassAt) - sqrt(focusing.w + lost * lost), .05, 5. * unit); softer = tableAt - lost;
    }
    float edge = cornered(B, body.xy / 2., body.z), blurry = .05 + soft * per * mm.x, light = 0., crossed = abs(dot(outward(B, body.xy / 2., body.z), line2)), blurred = blurry + crossed, gone2 = soft * loose.x * per * mm.x, unsharp = gone2 + crossed, part = soft * loose.y * loose.z;
    vec2 F = (P + (P1 - P) * smoothstep(-1.3, -2.6, edge) - frontAt.xy) / frontAt.zw; // the paint is under the glass
    vec4 made = painted(F, line2 / frontAt.zw, max(0., log2(blurry * 1.3 * float(textureSize(front, 0).x) / frontAt.z)), loose.x > 0. ? blurry / frontAt.zw : vec2(0));
    float wrap = wrapped > 0. ? clamp(.5 - (edge - 2.1) / blurred / 2., 0., 1.) * clamp(.5 + (edge + .45) / blurred / 2., 0., 1.) : 0.;
    float onPhone = made.a * (1. - wrap), inside = smoothstep(-.9, -1.5, edge);
    float lit = ambient * lamp[c], bareLight = 0.;
    if (onPhone > 0.) {
      vec2 G = (B + body.xy / 2.) / body.xy; bool on = G == clamp(G, 0., 1.) && inside > 0.;
      vec2 push = vec2(0), tip = vec2(0), facing = vec2(0); float gone = 0., dirty = 0., grain = 0., line = 0., gap = 0., under = 0., fold = 0., side3 = 0., thin = 0., wall = 0., dirtUnder = 0.;
#ifdef OWN
      float glints = 0.;
#endif
      // Liquid lies on top of everything else: what is below is seen through its slopes.
      vec4 pool = vec4(0), pool2 = vec4(0); vec2 bank = vec2(0);
      if (on && fluid.w >= 0.) {
        float far = max(0., log2(blurry * 1.2 * float(textureSize(wet, 0).x) / body.x)); int most = shake == vec2(0) ? 3 : STEPS;
        for (int t = 0; t < most; t++) { vec2 at3 = G + line2 / body.xy * (float(t) / float(most - 1) * 2. - 1.); pool += textureLod(wet, at3, far) / float(most); pool2 += textureLod(wet2, at3, far) / float(most); }
        bank = (pool.xy * 255. - 128.) / 127.; bank *= abs(bank) * 2.;
        vec2 bends = bank * (.5 + .5 * pool.z * 2.) * (1. + SPLIT(.05) * (cf - 1.)); // in mm: the glass is thick, so a drop enlarges the picture, down to its pixels
        push += bends / mm.x; G = clamp(G + bends / body.xy, 0., 1.); F += bends / frontAt.zw;
        if (made.a > .99) made = painted(clamp(F, 0., 1.), line2 / frontAt.zw, max(0., log2(blurry * 1.3 * float(textureSize(front, 0).x) / frontAt.z)), loose.x > 0. ? blurry / frontAt.zw : vec2(0));
      }
      if (on) {
        // Most of the glass has no crack or scratch within a millimetre or two: there is nothing to look up.
        ivec2 mmAt = ivec2(G * body.xy); vec2 Gd = G, Gs = G; if (moved != vec4(0)) { Gd = folded(G - moved.xy); Gs = folded(G - moved.zw); } bool wideBlur = blurry * .55 + length(line2) > .8; int many = length(line2) > .1 ? 16 : 6;
        float dots = float(textureSize(grime, 0).x) / body.x, copy = log2(max(1., gone2 * 1.5 * dots)); vec4 g = vec4(0);
        if (shake == vec2(0)) g = textureLod(grime, Gd, copy); else for (int t = 0; t < STEPS; t++) g += textureLod(grime, Gd + line2 / body.xy * step9(t), copy) / float(STEPS);
        dirty = min(1., g.r * prints + g.g * .3 * prints * prints); grain = g.b * crumbs;
        if (scratched > 0. && (wideBlur || texelFetch(nearScratches, ivec2(Gs * body.xy), 0).r > 0.)) {
          float v = 0.; for (int t = 0; t < many; t++) v += texture(scratches, Gs + haze6(t, many, blurry, mm.x) / body.xy).r / float(many); float way = texelFetch(scratches, ivec2(Gs * vec2(textureSize(scratches, 0))), 0).g * 3.14159;
          vec2 to = burst > 0. ? normalize(spot.xy - at + .01) : toLight;
          line = v * smoothstep(1. - scratched - .12, 1. - scratched + .2, v + .05); line *= .35 + 1.6 * pow(abs(sin(way - atan(to.y, to.x))), 10.);
        }
        if (filmed) {
          vec4 f = vec4(0); vec2 t = 2.2 / (body.xy * 8.), n = vec2(0); int turns = shake == vec2(0) ? 1 : 6;
          for (int i = 0; i < turns; i++) { vec2 K = turns == 1 ? G : G + line2 / body.xy * (float(i) - 2.5) / 2.5; f += textureLod(film, K, copy) / float(turns); n += vec2(textureLod(film, K + vec2(t.x, 0), copy).r - textureLod(film, K - vec2(t.x, 0), copy).r, textureLod(film, K + vec2(0, t.y), copy).r - textureLod(film, K - vec2(0, t.y), copy).r) / float(turns); }
          gap = f.r; dirtUnder = f.g * filthy; fold = f.b; under = f.a > .52 && gap > 0. ? (1. - f.a) * 1.7 : 0.; push += n * vec2(6., 8.); side3 = (n.x * .7 + n.y) * 1.7; if (f.a < .5) line *= .3;
        }
        if (broken) { // as unsharp as the rest of the photo
          vec4 k = vec4(0., 0., 128. / 255., 128. / 255.); if (wideBlur || texelFetch(nearCracks, mmAt, 0).r > 0.) {
#ifdef OWN
            if (inRoom()) glints = glint(G, body.xy, blurry);
#endif
            k = vec4(0); for (int t = 0; t < many; t++) k += texture(cracks, G + haze6(t, many, blurry, mm.x) / body.xy) / float(many); } vec2 n = (k.ba * 255. - 128.) / 127.; thin = k.r; wall = k.g; facing = n * min(1., thin * 2.);
          ivec2 most = textureSize(pieces, 0) - 1; vec2 g = G * vec2(most + 1) - .5, f = fract(g); ivec2 g0 = ivec2(floor(g)); float there = 0.;
          for (int n = 0; n < 4; n++) { ivec2 o = ivec2(n & 1, n >> 1); vec2 raw = texelFetch(pieces, clamp(g0 + o, ivec2(0), most), 0).rg; float part = (o.x == 1 ? f.x : 1. - f.x) * (o.y == 1 ? f.y : 1. - f.y); if (raw.x + raw.y > .001) { tip += part * (raw * 255. - 128.) / 127.; there += part; } }
          tip /= max(there, .01); gone = smoothstep(.62, .42, there); tip *= 1. - gone;
          push += facing * .12 * thin * (1. + SPLIT(.16) * (cf - 1.)) / mm.x + tip * 1.5;
        }
      }
      line *= 1. - .75 * pool.a; dirty *= 1. - .6 * pool.a; thin *= 1. - .3 * pool.a; // wet scratches nearly vanish
      float across1 = blurry + abs(dot(outward(P1, shown.zw / 2. + black, max(body.w + .3, .6)), line2)), across2 = blurry + abs(dot(outward(P2, shown.zw / 2., body.w), line2));
      float open = clamp(.5 - cornered(P1, shown.zw / 2. + black, max(body.w + .3, .6)) / across1 / 2., 0., 1.) * (hole.z > 0. ? clamp(.5 + (length(P1 - hole.xy) - hole.z) / (blurry + abs(dot(normalize(P1 - hole.xy + 1e-4), line2))) / 2., 0., 1.) : 1.); // where there is no paint
      float inScreen = open * clamp(.5 - cornered(P2, shown.zw / 2., body.w) / across2 / 2., 0., 1.), glass = 0., near = 0., around = 0., haze = 0., through = 0.;
      if (on) { vec2 S = uv / shown.xy; around = textureLod(glow, S, 1.)[c] * dim; haze = textureLod(glow, S, 3.5)[c] * dim; } // the screen's own light, close by and further off, travelling in the glass
      if (inScreen > 0.) {
        float b = soft * per * .95, sum = 0.;
        for (int t = 0; t < 4; t++) {
          float m = (t & 1) == 1 ? 1. : -1., k = (t & 2) == 2 ? 1. : -1., along = (float(t) - 1.5) / 1.5;
          vec2 at4 = uv + push + vec2(m + k * .225, k - m * .225) * b + shake * along;
          sum += texelFetch(screen, ivec2(clamp(at4, vec2(0), shown.xy - 1.) * pics), 0)[c];
        }
        // Four looks are enough for a little blur. With more of it they would show as four pictures.
        float wild = smoothstep(1., 1.8, max(length(shake) / per, soft) / unit);
        if (wild > 0.) {
          float all = 0., turnsAt = atan(shake.y, shake.x) + .4; int most = 12 + int(12. * smoothstep(2., 4., (length(shake) / per + soft) / unit));
          for (int t = 0; t < most; t++) {
            float a = float(t) * 2.39996 + turnsAt, along = (float((t * 5) % most) + .5) / float(most) * 2. - 1.;
            all += texelFetch(screen, ivec2(clamp(uv + push + vec2(cos(a), sin(a)) * sqrt((float(t) + .5) / float(most)) * soft * per * 1.3 + shake * along, vec2(0), shown.xy - 1.) * pics), 0)[c];
          }
          sum = mix(sum, all * 4. / float(most), wild);
        }
        near = sum / 4. * inScreen;
        // Inside a crack the picture is still there: dimmer, from a little further along, and each colour from somewhere else.
        if (thin > .01) for (int t = 0; t < 3; t++) through += texelFetch(screen, ivec2(clamp(uv + facing * (.35 + .22 * float(t)) * (1. + SPLIT(.3) * (cf - 1.)) / mm.x, vec2(0), shown.xy - 1.) * pics), 0)[c] * inScreen * dim / 3.;
        // Its pixels: three coloured bars each, or the scattered dots of an OLED. Where they are finer than the sensor they drown.
        if (pool.a > 0.) pper *= 1. - .5 * pool.a * smoothstep(0., .12, pool.z);
        vec2 p = (uv + push) * panel; float sigma = soft * pper * .62 * (1.2 - .42 * fine), // a sharper lens shows more of them
           clear = exp(-19.7 * (pper * pper / 12. / dense / dense + sigma * sigma + dot(shake, shake) * panel * panel * .1)), stripes;
        if (!oled) stripes = 1.65 * clear * wave(p.x - cf / 3.) + .7 * clear * wave(p.y);
        else if (c == 1) stripes = clear * (.35 * wave(p.x) + 1.1 * wave(p.y));
        else stripes = .5 * sqrt(clear) * (wave((p.x + p.y + cf / 2.) / 2.) + .4 * wave((p.x - p.y + cf / 2.) / 2.)) - clear * (.35 * wave(p.x) + 1.2 * wave(p.y));
        stripes *= min(1.25, fine * 1.4) * lift * (oled ? .68 : 1.);
#ifdef OWN
        if (optic > 0.) { // the waves this grid is made of, each as strong as the lens and a dot of the sensor leave it. Too fine for them: an even colour. Nearly as fine as the sensor: the sensor makes the wide waves itself
          float far4 = min(abs(loose.y), 1.) * soft, near4 = soft - far4, spread4 = (near4 * near4 + .25 * far4 * far4) * pper * pper + dot(shake, shake) * panel * panel / 3.,
                kept = exp(-19.7 * spread4), dot4 = 3.1415927 * pper / dense, sees = sin(max(dot4, 1e-3)) / max(dot4, 1e-3), one4 = kept * max(0., sees), half4 = .5 * dot4, sees2 = sin(max(half4, 1e-3)) / max(half4, 1e-3), two4 = sqrt(kept) * sees2 * sees2;
          vec2 lit5 = 3.1415927 * vec2(dotWide[c], dotTall[c]), first4 = 2. * sin(lit5) / lit5 * one4, half5 = .5 * lit5, whole5 = sin(half5) / half5; float diag4 = 2. * whole5.x * whole5.y * two4;
          vec2 q5 = p - (optic < 1.5 ? vec2((2. * cf + 1.) / 6., .5) : optic < 2.5 ? c == 1 ? vec2(.75) : vec2(.25) : c == 1 ? vec2(.5, .25) : vec2(.5, .75)); // the older OLED: a flat green bar in every pixel, below it by turns a red or a blue one
          if (optic < 1.5 || c == 1) stripes = (1. + first4.x * wave(q5.x)) * (1. + first4.y * wave(q5.y)) - 1.;
          else { if (c == 2) q5.x += 1.; stripes = diag4 * (wave((q5.x + q5.y) / 2.) + wave((q5.x - q5.y) / 2.)) + first4.x * wave(q5.x) + first4.y * wave(q5.y); }
          stripes *= fine;
        }
#endif
        float angled = side.w * (.5 + .9 * dot(c0, lean));
        glass = (sum / 4. * max(0., 1. + stripes) * (1. + side[c] * angled) + wash) * inScreen * dim * (1. + tip.y * .05);
      }
      vec2 look = vec2(flip > 0. ? 1. - at.x / size.x : at.x / size.x, 1. - at.y / size.y) + roomAt + push * .004 + tip * .055 + facing * .1;
      look += (vec2(gap) - .5) * step(.001, gap) * vec2(.05, .09) * gap; // a film that isn't flat bends the reflection
#ifdef OWN
      if (inRoom()) gBack.xy += 2. * wavy(B);
#endif
      float seen = mirrored(look, part, 0., c) * GLASSY, shine = .35 * near + .1 * spill[c];
      // Whoever takes the photo is mirrored in it: a head, shoulders, and hands around a phone, all out of focus.
      float greasy = 0., hides = 0.;
#ifdef OWN
      if (inRoom()) greasy = rubbed(B);
#endif
      if (who.w > 0.) {
        vec2 m = (at - who.xy) / who.z + push * .5 + tip * 26. + facing * 30., b = m * who.w; m.x *= flip > 0. ? 1. : -1.; b.x = m.x * who.w;
#if defined(OWN) && defined(SIDED)
        if (inRoom()) { // where the mirrored ray passes the lens, and the head 250 mm behind it, as in the tracer
          vec3 to4 = gBack, from4 = vec3(P, 0) - eye; float k4 = -dot(to4, camF); if (k4 < .05) { m = b = vec2(9999); } else {
          vec3 h4 = from4 + to4 * dot(from4, camF) / k4, g4 = from4 + to4 * (dot(from4, camF) + 250.) / k4; m = vec2(dot(h4, camR), -dot(h4, camU)) + push * .5 + tip * 26. + facing * 30.; b = vec2(dot(g4, camR) - heldAt.x + 20., -dot(g4, camU)) + (push * .5 + tip * 26. + facing * 30.) * who.w; }
        }
#endif
#ifndef HELD
#define HELD vec4(20, 58, 37, 75)
#define ITSLAMP vec2(38, 2)
#define ITSLENS 0.
#define HANDLIT 5. * (.55 + .45 * smoothstep(0., -14., hand)) * mix(1., .3, smoothstep(100., 200., m.y))
#endif
        vec2 a4 = m - HELD.xy; a4 = vec2(20, 58) + a4 - vec2(sign(a4.x) * (HELD.z - 37.), 0);
        float phone2 = cornered(m - HELD.xy, HELD.zw, 9.), hand = min(oval(a4 - vec2(60, 98), vec2(21, 40)), oval(a4 - vec2(-20, 104), vec2(17, 34))); hand = min(hand, min(limb(a4, vec2(66, 120), vec2(190, 380), 31.), limb(a4, vec2(-26, 125), vec2(-170, 390), 31.)));
#ifdef OWN
        vec2 grip = vec2(999); if (inRoom()) { grip = gripping(m - heldAt.xy, heldAt.zw); hand = grip.x; }
#endif
        float head = min(oval(b - vec2(6, -96), vec2(74, 106)), min(oval(b - vec2(-72, -88), vec2(13, 27)), oval(b - vec2(84, -88), vec2(13, 27)))), hair = min(oval(b - vec2(4, -142), vec2(80, 74)), oval(b - vec2(22, -176), vec2(66, 48))), trunk = min(oval(b - vec2(0, 270), vec2(232, 165)), limb(b, vec2(4, -20), vec2(4, 120), 48.));
        if (min(min(head, hair - 5.6), min(trunk, min(hand, phone2))) < 9.) { // somebody is here
        hair += 11. * (lumps(b / 34. + 60.) - .5);
        vec3 skin = vec3(.42, .26, .18), body3 = mix(vec3(.05, .055, .065), vec3(.035), step(.5, rays.x));
        float more = (soft * loose.x + length(jolt) * .5) / who.z, solid = 1. - smoothstep(-7. - more, 9. + more, min(min(head, hair), min(trunk, min(hand, phone2))));
        float paint = body3[c]; paint = mix(paint, skin[c] * (.16 + .3 * smoothstep(-150., 0., b.y)), 1. - smoothstep(-14., 14., head)); paint = mix(paint, .03, (1. - smoothstep(-9., 9., hair)) * smoothstep(-72., -96., b.y)); paint = mix(paint, skin[c] * HANDLIT, 1. - smoothstep(-6., 6., hand)); paint = mix(paint, .012 + .5 * exp(-squared((phone2 + 1.) / 2.2)) * smoothstep(30., -30., m.y) + .35 * exp(-dot(m - ITSLAMP, m - ITSLAMP) / 20.) + ITSLENS, 1. - smoothstep(-4., 4., phone2));
#ifdef OWN
        paint = mix(paint, skin[c] * (.13 + .15 * smoothstep(-7., 0., grip.y)), 1. - smoothstep(-3. - more, 3. + more, grip.y));
#endif
        hides = solid; seen *= 1. - solid;
        glass += gloss * GLASSY * solid * paint * (.5 * ambient * lamp[c] + 1.4 * spill[c]);
        }
      }
#ifdef OWN
      if (greasy > .004) seen = mix(seen, greasySeen(c) * GLASSY * (1. - .85 * hides), greasy); // as wide as grease scatters in the tracer
#endif
      float dry = seen; seen *= 1. - pool.a; // the wet surface has a mirror image of its own, below
      seen *= 1. - .92 * gone; dirty *= 1. - gone;
      // Paint and metal wear off at the edges, most of all at the corners.
      float base = pow(made[c] / max(made.a, .01), 2.2);
      base = mix(base, oled ? .0045 : c == 2 ? .012 : .0085, open); // the display's own black, not that of the paint
      if (worn > 0. && edge > -1.1) {
        vec2 q = abs(B) - body.xy / 2. + body.z; float corner2 = smoothstep(-6., 1., min(q.x, q.y)), n2 = lumps(B * .55 + 31.), n3 = lumps(B * 2.7 + 9.);
        float bare = smoothstep(.70 - .12 * min(1., unsharp), .76 + .12 * min(1., unsharp), n2 * .55 + n3 * .3 + .34 * worn * (.45 + .55 * corner2)) * smoothstep(-1.05, -.55, edge);
        base = mix(base, .33 + .25 * n3, bare * .85) * (1. - .5 * worn * smoothstep(.5, .75, lumps(B * vec2(1.3, 1.3) + 77.)) * (1. - bare));
      }
      glass += base * (1. - inScreen) * (PAINTED * lit + .9 * fall + .25 * spill[c]);
      // Grease blurs the picture under it and glows next to bright parts.
      glass = mix(glass, around * inScreen, .62 * dirty) * (1. - .1 * dirty) + dirty * .13 * haze;
      if (gone > 0.) glass = mix(glass, mix((.006 + .03 * pow(lumps(B * vec2(.9, 1.6) + 5.), 3.)) * lit + .02 * fall, glass * .7 + .012 * lit, inScreen), gone); // the bare display, without glass
      glass *= (1. - under) * (1. - .06 * gap) * (1. - .05 * dirty) * (gap > 0. ? 1. - .035 * cf : 1.); // an old film is yellowish
      glass += mirror * seen * mix(.25, 1., inside) * (1. - .5 * dirty) * (1. + .5 * tip.x) + dirty * (.05 * lit + .05 * mirror * SOFTEST + .07 * fall + .12 * glare + .035 * spill[c]) + .004 * lit + glare;
#ifdef OWN
      if (inRoom()) glass = mix(glass, .19 * 2. * lit, seamDust(B, edge) * (1. - pool.a));
#endif
      // Air under the film: a second mirror, rainbow rings where it is thinnest, a bright and a dark side.
      if (gap > 0.) {
        glass += mirror * seen * 1.3 * gap + gap * gap * (.028 * lit + .05 * fall + .1 * spill[c] - .12 * near) + gap * .012 * lit;
        glass += .011 * smoothstep(.1, .2, gap) * smoothstep(.75, .55, gap) * (1. + wave(gap * 4. - cf * .22)) * (lit + .25 * spill[c] + .4 * fall);
        glass += max(-.6 * glass, clamp(side3, -1., 1.) * (mix(.05, .12, fold) * lit + .09 * near + .04 * spill[c] + .16 * fall + .9 * mirror * seen));
        glass += fold * (.12 * lit + .3 * shine + .3 * fall + .5 * glare + .6 * mirror * seen);
      }
      // A scratch throws the screen's light sideways: dark over a bright picture on one side, bright over a dark one.
      glass = glass * (1. - .6 * min(1., line)) + min(1.6, line) * (.34 * around + .3 * haze);
      glass += line * (.035 * lit + .1 * shine + .1 * fall + .55 * glare + .9 * mirror * seen + .05 * mirror * SOFTEST);
      float bits = min(1., grain * .8 + dirtUnder * step(.01, gap + fold + dirtUnder));
      if (bits > 0.) glass = glass * (1. - .86 * bits) + bits * (DUST[c] * (.26 * lit + .4 * fall) + .1 * shine);
#ifdef OWN
      if (glints > 0.) { float all4 = 0.; for (int j = 0; j < 3; j++) all4 = max(all4, textureLod(glow, clamp(uv / shown.xy, 0., 1.), 1.)[j]); float e4 = glints * inScreen * smoothstep(.03, .25, all4); glass = mix(glass, dim * mix(textureLod(glow, clamp(uv / shown.xy, 0., 1.), 1.)[c], all4, .75) * 1.55, .85 * e4); }
#endif
      if (thin + wall > 0.) {
        // A crack mirrors the dark around the phone instead of letting the picture through: a dark line on a bright screen.
        vec2 to = burst > 0. ? normalize(spot.xy - at + .01) : toLight; float up = max(dot(facing, to), 0.), spark = up * up * up * up;
        float pale = smoothstep(.12, .4, base) * (1. - inScreen); vec2 across = normalize(facing + 1e-4), on2 = vec2(-across.y, across.x), p2 = uv * panel;
        // A hairline is about as wide as a pixel: crossing the rows of them it breaks up into beads.
        float bead = 1. - .5 * inScreen * smoothstep(.5, .12, thin) * (.5 + .5 * wave((p2.y + .5 * p2.x) / 4.));
        glass *= 1. - mix(.96, .3, pale) * thin * bead; // in white paint the light goes round it
        // The wall lets some of the screen through, in streaks that run along it.
        if (thin > 0.) { float streak = lumps(vec2(dot(P, across) * 11., dot(P, on2) * .9) + 40.);
        glass += thin * through * (.01 + .42 * streak * streak); }
        // Crushed glass is frosted: it glows softly in the colours of the picture around it.
        glass += wall * thin * inScreen * (.13 * around + .07 * haze);
        // Now and then a splinter enlarges a single red, green or blue bar of the screen.
        uvec3 fleck = pcg(uvec3(uvec2(max(p2, 0.) * vec2(1., .34)), 77u)); if ((fleck.x >> 8u) % 600u == 0u && thin > .35 && inScreen > .9) glass += (int(fleck.y >> 9u) % 3 == c ? 1.3 : -.5 * glass) * around * thin;
        // What is rough in it catches the light of the room, which makes it white on a dark screen.
        glass += wall * (1. - .5 * pale) * (1. + .07 * (cf - 1.)) * ((mix(.3, .2, inScreen * min(1., near * 2.)) + .5 * up + .4 * spark) * (1. + wall) * (lit + 1.3 * fall) + .7 * glare + .09 * spill[c] + 1.6 * mirror * seen);
        // A smooth one is a mirror: a dark line that flares up where it bends towards the lamp, or towards the screen's light.
        float smoothed = thin * (1. - wall) * (1. - .7 * pale);
        glass += smoothed * pow(up, 22.) * (1.5 * lit + 3. * fall + 1.5 * glare);
        float sends = dot(across * min(1., length(facing) * 1.6), normalize(uv / shown.xy - .5 + vec2(.31, -.47)));
        glass += smoothed * smoothstep(.965, 1., sends) * (.6 * around + .25 * haze);
      }
      if (pool.a + pool2.r + pool2.b > .002) {
        float steep = length(bank), deep = pool.z * 2., facing2 = 1. / sqrt(1. + steep * steep), fresnel = .025 + .975 * pow(1. - facing2, 5.), cloudy = 1. - exp(-3.2 * pool2.r);
        float through = pow(max(fluid[c], .004), fluid.w * (8. * deep + (1.6 + 11. * tide) * pool2.b)); // Beer and Lambert: thicker is darker
        glass = mix(glass, (.55 * around + .45 * haze) * mix(.12, 1., inScreen) + .12 * glass, cloudy) * through * (1. - .45 * smoothstep(.35, 1.4, steep) * pool.a);
        glass += cloudy * pow(fluid[c], fluid.w * 7.) * (.075 * lit + .16 * fall + .05 * spill[c] + .05 * mirror * SOFTEST); // soft light from the milky part
        // Its mirror: the room and the lamp turn up small in every drop, the flash as a point.
        float seen2 = mirrored(look + bank * vec2(flip > 0. ? -.3 : .3, -.3), part, .8, c), rough = 1. - min(.9, .7 * min(1., pool2.b + cloudy * .5) + .3 * tide * pool2.b);
        glass += pool.a * rough * mirror * mix(dry, seen2, min(1., steep * 4.)) * min(9., fresnel / .032);
        vec2 to2 = (spot.xy - at) / size.x; float lampAt = exp(-dot(bank + toLight * .62, bank + toLight * .62) / .022), flashAt = exp(-dot(bank + to2 * .7, bank + to2 * .7) / .006) * smoothstep(.03, .12, steep);
        glass += pool.a * rough * (1.3 * lampAt * lit + 5. * flashAt * fall);
        glass += pool.a * max(0., dot(bank, toLight)) * (.05 * lit + .05 * around); // light gathered at the far side
        glass = glass * (1. - .22 * pool2.g) + pool2.g * (.05 * lit + .1 * fall + .1 * around) + smoothstep(.12, .3, pool2.g) * smoothstep(.6, .3, pool2.g) * (.09 * lit + .12 * fall + .06 * haze); // bubbles
        glass = glass * (1. - (.2 + .3 * tide) * pool2.b) + (1. + .6 * tide) * pool2.b * mix(1., fluid[c], min(1., fluid.w * 2.5)) * (.1 * lit + .16 * fall + .05 * haze); // dried rims
      }
      light += glass * onPhone;
    }
    if (onPhone < 1.) {
      float around2 = 0., bare2 = 1. - onPhone - wrap;
      if (held) {
        float there = behindIt(at, part, c);
        around2 = (there * warmth[c] * ambient * .95 + fall * .02 * min(1., there));
      } else {
        // The surface is as deep as the phone's back, or its case's. Where they touch hardly any light gets in; further out there is only the soft shadow.
        // Far away more of it falls on one dot, so it is averaged.
        float wider = per * mm.x * sqrt(max(0., pow(lie.z / z, 4.) - 1.)) * .5;
        vec2 S = B + slant * deep3; float low = cornered(S, body.xy / 2., body.z);
        float touching = exp(-outside(cornered(S, body.xy / 2. + more - layers.w * .4, body.z), unsharp) / .9);
        float shade = (1. - .78 * exp(-outside(cornered(S - shadow.xy, body.xy / 2. + more, body.z), unsharp) / 3.2)) * (1. - .8 * touching), dull = length(vec2(max(0., (soft0 * loose.x + softer) * per * mm.x * 1.25), wider)), paint = ground(LAID(P + slant * deep3), dull, c);
        float hidden = 1.;
#ifdef OWN
        if (inRoom()) { // a whole room lights it from everywhere: what the phone stands in the way of is missing, and more so on the side away from the light
          vec2 near4 = vec2(outside(cornered(S, body.xy / 2. + more, body.z), unsharp), outside(cornered(S - shadow.xy, body.xy / 2. + more, body.z), unsharp)), open4 = .5 + .5 * near4 / sqrt(near4 * near4 + deep3 * deep3 + .01);
          shade = sqrt(open4.x * open4.y) * (1. - .5 * touching) * unevenly(P + slant * deep3);
          if (uneven.x != 0.) shade *= 1. - .38 * smoothstep(1.3 * deep3, -.9 * deep3, cornered(S + toLight * deep3 * .9, body.xy / 2. + more, body.z)); // new tables: most of the light comes from one side, as the traced rays show
        }
        if (burst > 0.) { vec2 over = S + (flashIn.xy + off - S) * deep3 / (flashIn.z + deep3); hidden = 1. - .85 * (1. - smoothstep(-.2 - dull, .2 + dull, cornered(over, body.xy / 2., body.z))); } // the phone's own shadow, on the side away from the flash
#endif
        vec3 bumps = vec3(1, 1, 0), lean3 = vec3(0); float polish = 0.;
        if (rough > 0.) {
          bumps = reliefOf(LAID(P + slant * deep3), dull, normalize(vec3((FOOT - at) * per * mm.x, eye.z)), normalize(vec3(-slant, 1)), lean3);
          if (lean3.z > 0.) { // lacquer mirrors the room and the flash as the phone's glass does, only less clearly
            vec2 look2 = vec2(flip > 0. ? 1. - at.x / size.x : at.x / size.x, 1. - at.y / size.y) + roomAt + lean3.xy * .5, away = (at - spot.xy) / size.x - lean3.xy * .9;
            polish = lean3.z * (1. - .8 * touching) * (mirror * .8 * mirrored(look2, 0., 1.6, c) + burst * (.5 * exp(-dot(away, away) / .004) + .12 * exp(-dot(away, away) / .04)));
          }
        }
#ifdef OWN
        if (inRoom() && rough > 0.) { // new photos: the whole room instead of one lamp and a picture of the wall; what the flash leaves stays
          vec2 fold4 = creased(P + slant * deep3); lean3.xy -= fold4; bumps.x *= clamp(1. - .87 * dot(fold4, toLight), .4, 1.6); bumps.y *= clamp(1. - dot(fold4, normalize(FOOT - at + .001)) * .6, .5, 1.5);
          vec2 away = (at - spot.xy) / size.x - lean3.xy * .9; bumps.z = 0.;
          float dark4 = 1. - .92 * smoothstep(1.5 + dull, -1.5 - dull, cornered(S + slant * deep3, body.xy / 2. + more, body.z)); // close to the phone it mirrors the phone's own edge, not the room
          polish = (1. - .8 * touching) * (dark4 * sheenOf(lean3.xy, normalize(vec3(slant, -1)), c) * mirror / .045 + lean3.z * burst * (.5 * exp(-dot(away, away) / .004) + .12 * exp(-dot(away, away) / .04)));
        }
#endif
        around2 = polish + bumps.z * shade * lit + paint * (bumps.x * shade * lit * LIGHTEST * (1. + grad.x * c0.x * 2. + grad.y * c0.y * 1.5) + bumps.y * fall * hidden * (1. - .45 * exp(-outside(low, unsharp) / 2.)) * (1. - .6 * touching) + .05 * spill[c] * exp(-outside(low, unsharp) / 9.));
      }
      if (wrap > 0.) { // a case: clear and yellowed, or solid rubber
        vec2 q = abs(B) - body.xy / 2. + body.z, out2 = (q.x > 0. && q.y > 0. ? normalize(q) : q.x > q.y ? vec2(1, 0) : vec2(0, 1)) * sign(B); float t = clamp((edge + .45) / 2.55, 0., 1.), slope = (t - .35) * 1.6, toward = dot(out2, toLight), glint = unsharp > 0. ? sqrt(.0169 + .14 * unsharp * unsharp) : .13, spark = .13 / glint * exp(-squared((slope - .55 * toward) / glint)) * (.45 + .55 * max(0., toward + .35));
        float grime2 = smoothstep(.45, .8, lumps(B * .5 + 50.)) * worn;
        float shell = wrapped > 1.5 ? coat[c] * (RUBBER(lit) * (.5 + .4 * toward * slope) + .5 * fall + .4 * spill[c]) * (1. + .5 * grime2) : around2 * coat[c] * mix(.95, .55, smoothstep(.25, 0., t) + smoothstep(.8, 1., t)) * (1. - .35 * grime2) + coat[c] * (.05 * lit + .16 * spill[c] * (1. - t));
        light += wrap * (shell + spark * (wrapped > 1.5 ? .05 : .3) * (lit + .8 * fall));
      }
      // The side of the phone, or of its case: rounded off towards the back.
      if (edge > -1.5 && edge < 16.) {
        float haze3 = unsharp > 0. ? .5 * unsharp / max(length(slant) * deep3, .4) : 0., best = 1e3, deepest = 1e3, at5 = 0.;
        for (int n = 0; n <= 10; n++) {
          float t = float(n) / 10., inset = layers.w * pow(max(0., t - .35) / .65, 2.2); vec2 b3 = B + slant * t * deep3; float d = cornered(b3, body.xy / 2. + more - inset, body.z + more);
          if (more == 0. && d < blurred) { vec2 f3 = (b3 * (1. + inset * 2. / body.xy) - off - frontAt.xy) / frontAt.zw; d = max(d, blurred * (1. - 2. * textureLod(front, f3, 0.).a)); } // some are a little bent, as their front shows
          deepest = min(deepest, d);
          if (best > 0. && d < best) { float was = best; best = d; at5 = d < 0. && was < 1e2 ? t - .1 * d / (d - was) : t; }
        }
        float there = unsharp > 0. ? clamp(clamp(.5 - deepest / blurred / 2., 0., 1.) - onPhone - wrap, 0., bare2) : clamp(.5 - best / blurred / 2., 0., 1.) * bare2;
        if (there > 0.) {
          vec2 q = abs(B) - body.xy / 2. + body.z, out3 = (q.x > 0. && q.y > 0. ? normalize(q) : q.x > q.y ? vec2(1, 0) : vec2(0, 1)) * sign(B);
          float turned = dot(out3, toLight), up2 = 1. - at5, own2 = wrapped > 1.5 ? coat[c] : wrapped > 0. ? .35 * coat[c] + .3 * flank[c] : flank[c];
          float wall2 = own2 * (lit * (.35 + .55 * max(0., turned) + .25 * up2) * mix(1., .35, smoothstep(.5, 1., at5)) + fall * .35 * up2 + .1 * spill[c] * up2)
            + (.02 + .16 * own2) * (haze3 > 0. ? .07 / sqrt(.0049 + haze3 * haze3) * exp(-(at5 - .2) * (at5 - .2) / (.0049 + haze3 * haze3)) + .05 / sqrt(.01 + haze3 * haze3) * exp(-(at5 - .52) * (at5 - .52) / (.01 + haze3 * haze3)) : exp(-squared((at5 - .2) / .07)) + .5 * exp(-squared((at5 - .52) / .1))) * lit * (.4 + .9 * max(0., turned)) * (wrapped > 1.5 ? .35 : 1.);
          around2 = mix(around2, wall2, there / max(bare2, .001));
        }
      }
#ifdef OWN
      if (inRoom() && wrapped > 1.5) around2 = mix(around2, coat[c] * .45 * lit, clamp(.5 - (edge + .3) / blurred / 2., 0., 1.)); // between a phone with curved ends and its rubber case one sees the inside of the case, not the table
#endif
      bareLight = bare2 * around2; light += bareLight;
    }
    if (fist.w > 0.) { // the hand that holds it: fingertips over one edge, the rest behind the phone
      vec2 h = vec2(401.5 / HANDW + B.x * fist.z * fist.x, (786. + (B.y - fist.y) * 4.8) / 1400.), move = line2 * vec2(fist.z * fist.x, 4.8 / 1400.); float reach = max(abs(move.x), abs(move.y));
      if (h.x > -reach && h.y > -reach && h.x < 1. + reach && h.y < 1. + reach) {
        vec2 t = h * vec2(HANDW, 1400); float front2 = max(onPhone, wrap), tips = t.x > 200. && t.x < 262. && t.y > 300. && t.y < 660. ? 1. : 0.;
        float close = tips * textureLod(hand, h + vec2((HANDW - 284.) / HANDW - .006, -.004), 4.5).a, lamp2 = 1.5 * lit + 1.1 * fall + .3 * spill[c] * exp(-outside(edge, unsharp) / 7.);
        if (loose.x == 0. && shake == vec2(0)) {
          float sharp2 = log2(max(1., soft)); vec4 k = t.x > HANDW - 87. && t.y < 700. ? vec4(0) : texture(hand, h, sharp2); // the hand, and right of it in the picture once more its fingertips
          if (fist.w < 2. && t.y < 250.) k *= 0.; // on a short phone this finger ends behind it
          k = mix(k, tips * texture(hand, h + vec2((HANDW - 284.) / HANDW, 0), sharp2), front2);
          light *= 1. - .45 * close * front2 * (1. - k.a);
          light = mix(light, pow(k[c] / max(k.a, .01), 2.2) * lamp2, k.a);
        } else { // the same, but where edges are wide the order counts: what is behind, the hand, the phone, the fingertips
          float sharp2 = log2(max(1., soft * loose.x * 1.2)); vec2 under2 = vec2(0), over = vec2(0); // how bright, how much of it
          int turns = shake == vec2(0) ? 1 : STEPS;
          for (int i = 0; i < turns; i++) {
            vec2 h2 = turns == 1 ? h : h + move * step9(i), t2 = h2 * vec2(HANDW, 1400); if (h2 != clamp(h2, 0., 1.)) continue;
            vec4 k = (t2.x > HANDW - 87. && t2.y < 700.) || (fist.w < 2. && t2.y < 250.) ? vec4(0) : textureLod(hand, h2, sharp2); under2 += vec2(pow(k[c] / max(k.a, .01), 2.2) * k.a, k.a) / float(turns);
            if (t2.x > 200. && t2.x < 262. && t2.y > 300. && t2.y < 660.) { k = textureLod(hand, h2 + vec2((HANDW - 284.) / HANDW, 0), sharp2); over += vec2(pow(k[c] / max(k.a, .01), 2.2) * k.a, k.a) / float(turns); }
          }
          light = (light - bareLight) * (1. - .45 * close * (1. - over.y)) * (1. - over.y) + front2 * over.x * lamp2 + bareLight * (1. - under2.y) + (1. - front2) * under2.x * lamp2;
        }
      }
    }
    // Light arrives in single photons, so there is noise of its own; then that of the electronics: every dot, every row, a few stuck dots.
    light *= vig * gain;
#ifdef OWN
    // A ghost: a little of a very bright light bounces between the faces of the lens and lands straight across the middle of the picture.
    if (ghost.g > 0.) {
      vec2 there = size - at;
      if (burst > 0.) { float r = length(there - spot.xy) / size.x; light += ghost[c] * burst * spot.w * gain * (exp(-pow(r / .0065, 4.)) + .12 * exp(-r / .012)); }
      if (held) { // lamps behind the phone, where it doesn't hide them
        vec3 q2 = vec3(there, 1); q2 = vec3(dot(H0, q2), dot(H1, q2), dot(H2, q2)); vec2 away2 = abs((q2.xy / q2.z - shown.xy / 2.) * mm.x + off) - body.xy / 2.;
        if (max(away2.x, away2.y) > 0.) light += ghost[c] * .008 * max(0., behindIt(there, 0., 1) - 5.) * gain;
      }
    }
#endif
    vec2 g = bell(pcg(uvec3(uvec2(dot2), seed))), own = bell(pcg(uvec3(uvec2(dot2), 7u))), row = bell(pcg(uvec3(uint(dot2.y), 3u, seed)));
#ifdef OWN
    row = bell(pcg(uvec3(uint(dot2.x), 3u, seed))); // held upright, the rows of the sensor stand on end
    float lifted = 1. + (shading[c] - 1.) * r2 * faults.x; // the lens leaves the corners darker; the phone makes them brighter again, and their noise with them
    light = light * (1. + .008 * own.x) + g.x * sqrt(noisy.x * lifted * lifted + noisy.y * light * lifted) + row.x * flaws.x * lifted;
#else
    light = light * (1. + .008 * own.x) + g.x * sqrt(noisy.x + noisy.y * light) + row.x * flaws.x;
#endif
    if (own.y > 4.35) light += flaws.y * (own.y - 4.1);
    light = min(max(0., light), flaws.z); // a full dot can't hold more
    result = uint(min(65535., sqrt(floor(light / flaws.w + .5) * flaws.w) * PACK));
  }
}`;
// Half as large, as light (`power` turns the stored value into it) and with soft weights, so that even much enlarged it shows no squares.
const HALVE = `${HEAD} uniform sampler2D from; uniform float level, power; out vec4 result;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy) * 2, most = textureSize(from, int(level)) - 1; vec4 sum = vec4(0);
  for (int y = -1; y < 3; y++) for (int x = -1; x < 3; x++) sum += pow(texelFetch(from, clamp(p + ivec2(x, y), ivec2(0), most), int(level)), vec4(power)) * float((x == 0 || x == 1 ? 3 : 1) * (y == 0 || y == 1 ? 3 : 1));
  result = pow(sum / 64., vec4(1. / power));
}`;
// Every dot knows one colour; the other two are guessed from its neighbours (Malvar, He and Cutler, 2004), as cameras do. Then four dots make a pixel.
const DEVELOP = `${HEAD} uniform usampler2D from; uniform vec3 white; uniform float full, dense; uniform vec2 offset; out uvec4 result;
float m[64];
float M(int x, int y) { return m[y * 8 + x]; }
void main() {
  vec2 middle = (gl_FragCoord.xy + offset) * dense - .5, part = mix(vec2(.5), fract(middle), .35); ivec2 base = ivec2(floor(middle)) - 2, most = textureSize(from, 0) - 1;
  for (int y = 0; y < 6; y++) for (int x = 0; x < 6; x++) { ivec2 p = base + ivec2(x, y); p = ivec2(p.x < 0 ? -p.x : p.x > most.x ? 2 * most.x - p.x : p.x, p.y < 0 ? -p.y : p.y > most.y ? 2 * most.y - p.y : p.y); float v = float(texelFetch(from, p, 0).r) / PACK; m[y * 8 + x] = v * v; }
  vec3 sum = vec3(0);
  for (int y = 2; y < 4; y++) for (int x = 2; x < 4; x++) {
    float me = M(x, y), n1 = M(x, y - 1), s1 = M(x, y + 1), w1 = M(x - 1, y), e1 = M(x + 1, y), v2 = M(x, y - 2) + M(x, y + 2), h2 = M(x - 2, y) + M(x + 2, y), di = M(x - 1, y - 1) + M(x + 1, y - 1) + M(x - 1, y + 1) + M(x + 1, y + 1);
    float across = (5. * me + 4. * (w1 + e1) - h2 - di + .5 * v2) / 8., down = (5. * me + 4. * (n1 + s1) - v2 - di + .5 * h2) / 8.; vec3 v;
    ivec2 odd = (base + ivec2(x, y) + 2) & 1;
    if (((odd.x + odd.y) & 1) == 1) v = odd.y == 0 ? vec3(across, me, down) : vec3(down, me, across);
    else { float g = (4. * me + 2. * (n1 + s1 + w1 + e1) - v2 - h2) / 8., o = (6. * me + 2. * di - 1.5 * (v2 + h2)) / 8.; v = odd.y == 0 ? vec3(me, g, o) : vec3(o, g, me); }
    sum += max(v, 0.) * (x == 2 ? 1. - part.x : part.x) * (y == 2 ? 1. - part.y : part.y);
  }
  float top = full * min(white.r, min(white.g, white.b));
  result = uvec4(min(vec3(65535), sqrt(min(sum * white, vec3(top))) * PACK), 0);
}`;
// Light that spreads in the lens: a small copy, blurred a little and a lot.
const SMALL = `${HEAD} uniform usampler2D from; out uvec4 result;
void main() { ivec2 at = ivec2(gl_FragCoord.xy) * 20, most = textureSize(from, 0) - 1; vec3 sum = vec3(0); for (int y = 2; y < 20; y += 5) for (int x = 2; x < 20; x += 5) { vec3 v = vec3(texelFetch(from, min(at + ivec2(x, y), most), 0).rgb) / PACK; sum += v * v; } result = uvec4(sqrt(sum / 16.) * PACK, 0); }`;
const SPREAD = `${HEAD} uniform usampler2D from; uniform ivec2 way; uniform float wide; out uvec4 result;
void main() { ivec2 at = ivec2(gl_FragCoord.xy), most = textureSize(from, 0) - 1; int r = int(ceil(wide * 2.5)); vec3 sum = vec3(0); float all = 0.; for (int i = -r; i <= r; i++) { float k = exp(-.5 * float(i * i) / wide / wide); vec3 v = vec3(texelFetch(from, clamp(at + way * i, ivec2(0), most), 0).rgb) / PACK; sum += v * v * k; all += k; } result = uvec4(sqrt(sum / all) * PACK, 0); }`;
// What the camera's software does: a curve, smoothing (colour more than brightness: hence the smeary blotches), sharpening.
const TONE = `${HEAD} uniform usampler2D from, near, wide; uniform vec2 bloom, offset; uniform float block;
#ifdef OWN
uniform float lift;
#endif
out uvec4 result;
vec3 soft(usampler2D t, vec2 p) { ivec2 most = textureSize(t, 0) - 1; p = clamp(p, vec2(0), vec2(most)); ivec2 i = ivec2(p); vec2 f = p - vec2(i); vec3 s = vec3(0); for (int k = 0; k < 4; k++) { ivec2 o = ivec2(k & 1, k >> 1); vec3 v = vec3(texelFetch(t, min(i + o, most), 0).rgb) / PACK; s += v * v * (o.x == 1 ? f.x : 1. - f.x) * (o.y == 1 ? f.y : 1. - f.y); } return s; }
void main() {
  vec3 x = vec3(texelFetch(from, ivec2(gl_FragCoord.xy), 0).rgb) / PACK; vec2 p = (gl_FragCoord.xy + offset) / block - .5; x = x * x + bloom.x * soft(near, p) + bloom.y * soft(wide, p);
#ifdef OWN
  // Several exposures put together: what is dark, and dark around it, gets brighter. As it looks at the surroundings, bright things get a faint halo.
  if (lift > 1.) { vec3 l3 = vec3(.2126, .7152, .0722); float around = dot(soft(near, p) * .6 + soft(wide, p) * .4, l3), place = exp(mix(log(around + .002), log(dot(x, l3) + .002), .3)); x *= clamp(pow(.3 / place, .55), 1., lift); }
#endif
  x = mix(x, .55 + .45 * (1. - exp(-(x - .55) / .5)), step(.55, x)); vec3 g = pow(x, vec3(1. / 2.2)); g = clamp(g - .055 * sin((g - .06) * 6.2831853) * step(.06, g), 0., 1.);
  float l = dot(g, vec3(.299, .587, .114)); result = uvec4(vec3(l, (g.b - l) * .564 + .5, (g.r - l) * .713 + .5) * 65535., 0);
}`;
const CLEAN = `${HEAD} uniform usampler2D from; uniform vec4 limit; uniform float stride; out uvec4 result;
void main() { ivec2 at = ivec2(gl_FragCoord.xy), most = textureSize(from, 0) - 1; vec3 me = vec3(texelFetch(from, at, 0).rgb) / 65535.; float s = me.x * 1.2, k = 1.2, all = 0.; vec2 c = vec2(0);
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec3 v = vec3(texelFetch(from, clamp(at + ivec2(x, y) * int(stride), ivec2(0), most), 0).rgb) / 65535.; if (abs(v.x - me.x) < limit.x) { s += v.x; k++; } float g = exp(-float(x * x + y * y) / limit.y); c += v.yz * g; all += g; }
  result = uvec4(vec3(s / k * limit.z + me.x * limit.w, c / all) * 65535., 0); }`;
// The same with grain of a chosen size: what is left of the noise is spread over its neighbours (knit: how wide), but not across edges.
// specks: a lone dot may not stand out from the eight around it.
const CLEAN_OWN = CLEAN.replace("uniform float stride;", "uniform float stride, knit, specks;").replace("float s = me.x", `if (specks > 0.) { float lo = 1., hi = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) if (x != 0 || y != 0) { float v = float(texelFetch(from, clamp(at + ivec2(x, y) * int(stride), ivec2(0), most), 0).r) / 65535.; lo = min(lo, v); hi = max(hi, v); }
    float mid = (lo + hi) / 2., room = (hi - lo) / 2. * (1. - .5 * specks); me.x = mix(me.x, clamp(me.x, mid - room, mid + room), specks); } float s = me.x`).replace("vec2 c = vec2(0);", "vec2 c = vec2(0), t = vec2(me.x, 1);").replace("{ s += v.x; k++; }", "{ s += v.x; k++; if (knit > 0. && x * x + y * y > 0) t += vec2(v.x, 1) * exp(-float(x * x + y * y) / knit); }").replace("me.x * limit.w", "t.x / t.y * limit.w");
// Evens out the colour alone, for noise at a high ISO. It stops at edges larger than blots.x and takes blots.y of the colour noise away.
const CALM = `${HEAD} uniform usampler2D from; uniform float stride; uniform vec2 blots; out uvec4 result;
void main() { ivec2 at = ivec2(gl_FragCoord.xy), most = textureSize(from, 0) - 1; uvec3 dot0 = texelFetch(from, at, 0).rgb; vec3 me = vec3(dot0) / 65535.; float all = 0.; vec2 c = vec2(0);
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec3 v = vec3(texelFetch(from, clamp(at + ivec2(x, y) * int(stride), ivec2(0), most), 0).rgb) / 65535.; float g = exp(-float(x * x + y * y) / 6. - squared((v.x - me.x) / blots.x)); c += v.yz * g; all += g; }
  result = uvec4(dot0.r, uvec2(mix(me.yz, c / all, blots.y) * 65535. + .5), 0); }`;
const SHARPEN = `${HEAD} uniform usampler2D from; uniform vec2 much, halo, offset; uniform float tall; out vec4 result;
void main() { ivec2 at = ivec2(gl_FragCoord.x, tall > 0. ? tall - gl_FragCoord.y : gl_FragCoord.y) + ivec2(offset), most = textureSize(from, 0) - 1; vec3 me = vec3(texelFetch(from, at, 0).rgb) / 65535.; float s = 0., all = 0.;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { float g = exp(-float(x * x + y * y) / 2.7); s += float(texelFetch(from, clamp(at + ivec2(x, y), ivec2(0), most), 0).r) / 65535. * g; all += g; }
  float l = me.x + clamp((me.x - s / all) * much.x, -halo.x, halo.y), b = (me.y - .5) * much.y, r = (me.z - .5) * much.y; result = vec4(l + 1.402 * r, l - .344 * b - .714 * r, l + 1.772 * b, 1); }`;

// Some phones (Lumia 520) end up with a brightness grain that differs from dot to dot, finer than anything that went through the steps before. grain: how strong, and where this piece begins.
const SHARPEN_OWN = SHARPEN.replace("uniform float tall;", "uniform float tall; uniform vec4 grain;").replace("result = vec4(l +", `uvec3 v = uvec3(uvec2(gl_FragCoord.x, tall > 0. ? tall - gl_FragCoord.y : gl_FragCoord.y) + uvec2(grain.yz), uint(grain.w)); v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x;
  l += grain.x * sqrt(-2. * log((float(v.x >> 8u) + .5) / 16777216.)) * cos(6.2831853 * float(v.y >> 8u) / 16777216.); result = vec4(l +`);

// For a photo in full size, which is worked on in strips. The light that spreads in the lens, straight from the dots of the sensor.
const BLOOM = `${HEAD} uniform usampler2D from; uniform vec3 white; uniform float full, dense, block; out uvec4 result;
float L(ivec2 p) { float v = float(texelFetch(from, p, 0).r) / PACK; return v * v; }
void main() { ivec2 most = textureSize(from, 0) / 2 - 1; vec3 sum = vec3(0); float top = full * min(white.r, min(white.g, white.b));
  for (int y = 0; y < 6; y++) for (int x = 0; x < 6; x++) { ivec2 p = min(ivec2((floor(gl_FragCoord.xy) + (vec2(x, y) + .5) / 6.) * block * dense / 2.), most) * 2; sum += min(vec3(L(p), (L(p + ivec2(1, 0)) + L(p + ivec2(0, 1))) / 2., L(p + 1)) * white, vec3(top)); }
  result = uvec4(sqrt(sum / 36.) * PACK, 0); }`;
// A smaller photo is the big one made smaller: every dot is the mean of those it covers. The offset is where the strip begins, in dots of the big one.
const SHRINK = `${HEAD} uniform usampler2D from; uniform vec2 offset; uniform float times; out uvec4 result;
void main() { vec2 a = offset + floor(gl_FragCoord.xy) * times, b = a + times; ivec2 most = textureSize(from, 0) - 1, i = ivec2(floor(a)), j = ivec2(ceil(b)); vec3 sum = vec3(0); float all = 0.;
  for (int y = i.y; y < j.y; y++) for (int x = i.x; x < j.x; x++) { vec2 k = min(b, vec2(x, y) + 1.) - max(a, vec2(x, y)); float part = max(k.x, 0.) * max(k.y, 0.); sum += vec3(texelFetch(from, clamp(ivec2(x, y), ivec2(0), most), 0).rgb) * part; all += part; }
  result = uvec4(sum / all + .5, 0); }`;

let chip = null, chipRest;
// Building the programs takes a moment. The browser can do that by itself meanwhile, as long as nobody asks how it went.
let plainOnly = false; // this device could not build the phone's sides: then every photo has plain ones
function startChip() {
  if (chip && !chip.gl.isContextLost()) return chip;
  const canvas = document.createElement("canvas"), gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
  if (!gl) return null;
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"); // the layer draws into such textures
  gl.bindVertexArray(gl.createVertexArray());
  chip = { canvas, gl, programs: {}, kept: new Map(), frame: gl.createFramebuffer(), targets: {} };
  for (const id of [plainOnly ? "SENSOR" : "SENSOR_EDGE", "HALVE", "DEVELOP", "SMALL", "SPREAD", "TONE", "CLEAN", "SHARPEN"]) buildProgram(id);
  return chip;
}
// A chosen camera has faults and habits of its own, so it gets programs of its own. The automatic ones stay as they were, to the last digit.
const ownWay = text => text.replace("#define PACK", "#define OWN\n#define PACK");
// With the buttons and ports of the phone's sides: again programs of their own.
const edgeProgram = id => ({ SENSOR_EDGE: () => sidesInSensor(SENSOR), SENSOR_OWN_EDGE: () => ownWay(sidesInSensor(SENSOR)), }[id] || (() => tracerFor(id.split("_"))))();
function buildProgram(id) {
  const { gl, programs } = chip, text = { LIQUID: HEAD + LIQUID, LIQUID_READY: HEAD + LIQUID_READY, SENSOR, HALVE, DEVELOP, SMALL, SPREAD, TONE, CLEAN, CALM, SHARPEN, BLOOM, SHRINK, TRACE, NOISY, SOFTEN, EXPOSE, EXPOSE_GHOST: id === "EXPOSE_GHOST" && withGhost(EXPOSE), EXPOSE_GLASS: id === "EXPOSE_GLASS" && withStray(withGhost(EXPOSE)), CLEAN_OWN, SHARPEN_OWN, SENSOR_OWN: ownWay(SENSOR), TONE_OWN: ownWay(TONE), ...LAYER_PROGRAMS }[id] || edgeProgram(id), p = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, LAYER_PROGRAMS[`${id}_VS`] || VERTEX], [gl.FRAGMENT_SHADER, text]]) { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(p, s); }
  gl.linkProgram(p);
  return programs[id] = { id, p, at: {}, checked: false, lines: text.split("\n").length };
}
const picturesIn = p => { const { gl } = chip, kinds = [gl.SAMPLER_2D, gl.SAMPLER_2D_ARRAY, gl.UNSIGNED_INT_SAMPLER_2D, gl.INT_SAMPLER_2D, gl.SAMPLER_3D, gl.SAMPLER_CUBE]; let sum = 0; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const it = gl.getActiveUniform(p, i); if (it && kinds.includes(it.type)) sum += it.size; } return sum; };
function checkProgram(it) {
  const { gl } = chip, { p } = it;
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) {
    const [vertex, fragment] = gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)?.trim() || (gl.getShaderParameter(s, gl.COMPILE_STATUS) ? "compiled" : "failed without a reason"));
    throw new Error(`The camera didn't start (${it.id}). Link: ${gl.getProgramInfoLog(p)?.trim().replace(/\.$/, "") || "no reason given"}. Vertex shader: ${vertex}. Fragment shader: ${fragment}. Pictures allowed: ${gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)}.`);
  }
  it.checked = true;
}
// The first ray traced photo has to wait for its programs, on a phone for a good while. This tells the page what is going on (`news`, see app.js) and, where the browser can, leaves it usable meanwhile.
let news = () => {};
const WHAT_IT_DOES = { NOISY: "finds the grainy places", SOFTEN: "smooths the light", EXPOSE: "turns light into sensor dots", EXPOSE_GHOST: "sensor dots, with lens reflections" };
const whatItDoes = (id, layer) => WHAT_IT_DOES[id] || (layer ? "follows light through the spill" : "follows light around the phone");
async function getPrograms(ids, layer) {
  const mine = chip, { gl, programs } = mine, missing = ids.filter(id => !programs[id]?.checked);
  if (!missing.length) return;
  const later = gl.getExtension("KHR_parallel_shader_compile"), begun = performance.now(), chipName = gl.getExtension("WEBGL_debug_renderer_info"), rest = () => new Promise(done => setTimeout(done, 60));
  const about = [String(gl.getParameter(chipName ? chipName.UNMASKED_RENDERER_WEBGL : gl.RENDERER)), `${gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)} textures allowed`];
  let ready = 0;
  const tell = (id, more = "") => news({ step: "compile", part: ready / missing.length, text: `${ready + 1} of ${missing.length}: ${whatItDoes(id, layer)}`, detail: [programs[id] ? `${id}, ${programs[id].lines} lines` : id, more, ...about].filter(Boolean) });
  if (later) for (const id of missing) if (!programs[id]) { tell(id, "handing it to the graphics chip"); await rest(); if (chip !== mine) return; programs[id] || buildProgram(id); }
  for (const id of missing) {
    if (!later) { tell(id, "the page may stand still until it is done"); await rest(); if (chip !== mine) return; programs[id] || buildProgram(id); }
    else while (chip === mine && !gl.isContextLost() && !gl.getProgramParameter(programs[id].p, later.COMPLETION_STATUS_KHR)) { tell(id, `${((performance.now() - begun) / 1000).toFixed(0)} s so far`); await rest(); }
    if (chip !== mine || gl.isContextLost()) return; // whoever opens it again starts over
    if (!programs[id].checked) checkProgram(programs[id]);
    ready++; news({ step: "compile", part: ready / missing.length, text: `${ready} of ${missing.length} done`, detail: [`${id}: ${picturesIn(programs[id].p)} textures`, ...about] });
  }
}
function openChip() {
  if (!startChip()) return null;
  for (const [id, it] of Object.entries(chip.programs)) if (!it.checked) {
    try { checkProgram(it); } catch (e) {
      if (id !== "SENSOR_EDGE") throw e;
      console.warn(e); plainOnly = true; chip.gl.deleteProgram(it.p); delete chip.programs[id]; checkProgram(buildProgram("SENSOR"));
    }
  }
  return chip;
}
let snapWorks; // on this device at all; asked once
const canSnap = () => snapWorks ??= (() => { try { return Boolean(openChip()); } catch (e) { console.error(e); return false; } })();
// Gives the memory back, which phones need, but keeps the programs.
function restChip() {
  if (!chip || chip.gl.isContextLost()) { chip = null; return; }
  const { gl, kept, targets, canvas } = chip;
  for (const list of kept.values()) for (const { t } of list) gl.deleteTexture(t);
  for (const { t } of Object.values(targets)) gl.deleteTexture(t);
  for (const t of Object.values(chip.layer || {})) if (typeof t === "object") gl.deleteTexture(t);
  kept.clear(); chip.targets = {}; chip.poured = chip.layer = null; canvas.width = canvas.height = 1;
}

// A picture on the chip. Kept under its name until `room` newer ones of its kind came.
function texture(kind, name, source, { w, h, format = "RGBA8", linear = true, repeat = false, room = 1, small = false, power = 0, levels = 2, turns = false } = {}) {
  const { gl, kept } = chip, old = kept.get(kind) || [], found = old.find(t => t.name === name);
  if (found) return found.t;
  while (old.length >= room) gl.deleteTexture(old.shift().t);
  const t = gl.createTexture(), layout = { RGBA8: gl.RGBA, SRGB8_ALPHA8: gl.RGBA, RG8: gl.RG, R8: gl.RED }[format], how = linear ? gl.LINEAR : gl.NEAREST, wrap = repeat ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE; // mirrored: no seam
  gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, small === true);
  if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl[format], w, h, 0, layout, gl.UNSIGNED_BYTE, source); else gl.texImage2D(gl.TEXTURE_2D, 0, gl[format], layout, gl.UNSIGNED_BYTE, source);
  if (small) gl.generateMipmap(gl.TEXTURE_2D);
  if (power) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, levels);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, small || power ? gl.LINEAR_MIPMAP_LINEAR : how], [gl.TEXTURE_MAG_FILTER, how], [gl.TEXTURE_WRAP_S, turns ? gl.REPEAT : wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  if (power) halve(t, source.naturalWidth || source.width, source.naturalHeight || source.height, power, levels);
  old.push({ name, t }); kept.set(kind, old);
  return t;
}
function halve(t, w, h, power, levels = 2) {
  const { gl } = chip, full = (gl.activeTexture(gl.TEXTURE15), [w, h]);
  for (const level of Array.from({ length: levels }, (_, i) => i + 1)) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, level, gl.RGBA8, full[0] >> level, full[1] >> level, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); }
  for (const level of Array.from({ length: levels }, (_, i) => i + 1)) {
    const to = target(`half${level}`, w >> level, h >> level, "RGBA8");
    run("HALVE", to, { from: t }, { level: level - 1, power });
    gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, t); gl.copyTexSubImage2D(gl.TEXTURE_2D, level, 0, 0, 0, 0, w >> level, h >> level);
  }
}
function target(id, w, h, format = "RGBA16UI", levels = 1) {
  const { gl, targets } = chip, old = targets[id];
  if (old && old.w === w && old.h === h) return old;
  if (old) gl.deleteTexture(old.t);
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, levels, gl[format], w, h);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, levels > 1 ? gl.LINEAR : gl.NEAREST);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  return targets[id] = { t, w, h };
}
function run(id, to, textures, values = {}) {
  const { gl, programs, frame, canvas } = chip, it = programs[id] || buildProgram(id), { p, at } = it, where = name => at[name] ??= gl.getUniformLocation(p, name);
  if (!it.checked) checkProgram(it);
  gl.useProgram(p);
  Object.entries(textures).forEach(([name, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(t.sheets ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, t); gl.uniform1i(where(name), i); });
  for (const [name, v] of Object.entries(values)) {
    if (name === "lines" || name === "knobs" || name === "outCurve" || name === "finish" || name === "panes" || name === "glows" || name === "creases") gl.uniform4fv(gl.getUniformLocation(p, name), v); else if (name === "seed") gl.uniform1ui(where(name), v); else if (name === "way") gl.uniform2iv(where(name), v);
    else if (Array.isArray(v)) gl[`uniform${v.length}fv`](where(name), v); else if (typeof v === "boolean") gl.uniform1i(where(name), v ? 1 : 0); else gl.uniform1f(where(name), v);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, to && frame);
  if (to) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, to.t, 0);
  gl.viewport(0, 0, to ? to.w : canvas.width, to ? to.h : canvas.height);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// The liquid on a glass of bw x bh mm. It stays on the chip until one of its settings changes.
function pourLiquid(liquid, bw, bh, toX = 0, toY = 0) {
  const { gl } = chip, w = Math.ceil(bw * LIQUID_DOTS), h = Math.ceil(bh * LIQUID_DOTS), levels = Math.floor(Math.log2(Math.max(w, h))) + 1;
  const { tint_rgb, tint_strength, ...shape } = { ...liquid, scattering: clearIfPale(liquid) }, name = JSON.stringify([shape, bw, bh, toX, toY]), one = target("wet", w, h, "RGBA8", levels), two = target("wet2", w, h, "RGBA8", levels);
  if (chip.poured !== name) {
    const raw = target("liquid", w, h), random = dice(liquid.seed ^ 0x6a09e667), splash = liquid.pattern_mode === "directional_spatter", turn = (splash ? liquid.flow_angle : liquid.angle) * Math.PI / 180, down = [-Math.sin(turn), Math.cos(turn)], fall = (liquid.angle - liquid.flow_angle) * Math.PI / 180, loose = liquid.spread_radius < 100 ? 0.5 : 0.1;
    const x = (random() - 0.5) * bw * loose + toX, y = (random() - 0.5) * bh * loose + toY;
    run("LIQUID", raw, {}, {
      area: [bw, bh], down, centre: [x * down[1] - y * down[0], x * down[0] + y * down[1]], seed: liquid.seed, mode: Object.keys(LIQUID_MODES).indexOf(liquid.pattern_mode), spread: liquid.spread_radius, many: liquid.droplet_density,
      thick: liquid.thickness, feather: liquid.edge_feather, bubbles: liquid.bubble_density, drying: liquid.drying, scatter: shape.scattering,
      pull: splash ? [-Math.sin(fall), Math.cos(fall)] : [0, 1], residue: liquid.residue_ring, bridge: liquid.bridge_strength, sag: liquid.gravity_sag, stretch: liquid.elongation, lobes: liquid.lobe_asymmetry, taper: liquid.tail_taper,
    });
    for (const [part, to] of [one, two].entries()) {
      run("LIQUID_READY", to, { from: raw.t }, { part });
      gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, to.t); gl.generateMipmap(gl.TEXTURE_2D);
    }
    chip.poured = name;
  }
  return [one.t, two.t];
}

// ---------- the photo ----------

const loadingParts = {};
let besideKept = null; // the last table with something on it
// A photo of a table goes on beyond its edges as its mirror image. This draws it twice as wide and high that way, so that what lies on it is there only once. slopes: it holds slopes instead of colours, and those turn round in a mirror.
function goneOn(image, slopes = false) {
  const wide = image.naturalWidth, high = image.naturalHeight, less = Math.min(1, (ios ? 1200 : 2000) / wide), w = Math.round(wide * less), h = Math.round(high * less), [canvas, ctx] = newCanvas(2 * w, 2 * h);
  for (const [i, j] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const [part, draw] = newCanvas(w, h); draw.translate(i ? w : 0, j ? h : 0); draw.scale(i ? -1 : 1, j ? -1 : 1); draw.drawImage(image, 0, 0, w, h); draw.setTransform(1, 0, 0, 1, 0, 0);
    if (slopes && (i || j)) { draw.globalCompositeOperation = "difference"; draw.fillStyle = i && j ? "#ff0" : i ? "#f00" : "#0f0"; draw.fillRect(0, 0, w, h); }
    ctx.drawImage(part, w / 2 + i * w, h / 2 + j * h);
  }
  return [canvas, ctx];
}
const loadPart = path => loadingParts[path] ||= new Promise((resolve, reject) => {
  const script = document.createElement("script");
  script.src = path;
  script.onload = resolve;
  script.onerror = () => { delete loadingParts[path]; script.remove(); reject(new Error("A part of the page didn't load. Check the internet connection.")); };
  document.head.append(script);
});
async function greyOf(src) {
  const image = await loadImage(src), w = image.naturalWidth, h = image.naturalHeight, [canvas, ctx] = newCanvas(w, h, true), grey = new Uint8Array(w * h);
  ctx.drawImage(image, 0, 0);
  const { data } = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < grey.length; i++) grey[i] = data[i * 4];
  canvas.width = canvas.height = 0;
  return { data: grey, w, h };
}

// Breaking and soiling the glass takes a moment, so it happens in a few workers, and the last results are kept.
const glassTeam = [], glassKept = new Map();
let glassScans, glassUrl, glassMany;
function glassWork(kind, args) {
  glassMany ||= ios ? 2 : Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1));
  glassUrl ||= URL.createObjectURL(new Blob([`${breakGlass};${scratchGlass};${dirtyGlass}; let scans; onmessage = ({ data: { kind, args, scans: sent } }) => { if (sent) { scans = sent; return; } const made = kind === "cracks" ? breakGlass(...args) : kind === "scratches" ? scratchGlass(...args) : dirtyGlass(...args.slice(0, 5), scans, ...args.slice(5), kind === "foil"); postMessage(made, Object.values(made).filter(ArrayBuffer.isView).map(a => a.buffer)); };`], { type: "text/javascript" }));
  let mate = glassTeam.reduce((best, one) => !best || one.jobs.length < best.jobs.length ? one : best, null);
  if (!mate || (mate.jobs.length && glassTeam.length < glassMany)) {
    mate = { worker: new Worker(glassUrl), jobs: [], scans: false };
    const own = mate;
    mate.worker.onmessage = e => own.jobs.shift().resolve(e.data);
    mate.worker.onerror = e => { e.preventDefault(); own.worker.terminate(); glassTeam.splice(glassTeam.indexOf(own), 1); for (const { reject } of own.jobs.splice(0)) reject(new Error("The photo couldn't be taken.")); };
    glassTeam.push(mate);
  }
  if ((kind === "dirt" || kind === "foil") && !mate.scans) { mate.worker.postMessage({ scans: glassScans }); mate.scans = true; }
  return new Promise((resolve, reject) => { mate.jobs.push({ resolve, reject }); mate.worker.postMessage({ kind, args }); });
}
async function makeDirt(kind, args) {
  await Promise.all(SCANS.map(id => loadPart(`glass/${id}.js`)));
  glassScans ||= Object.fromEntries(await Promise.all(SCANS.map(async id => [id, await greyOf(GLASS[id])])));
  glassMany ||= ios ? 2 : Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1));
  const bands = await Promise.all(Array.from({ length: glassMany }, (_, i) => glassWork(kind, [...args, i / glassMany, (i + 1) / glassMany]))), { w, h, about } = bands[0], whole = { w, h, about };
  for (const layer of ["grime", "film"]) {
    whole[layer] = bands[0][layer] && new Uint8Array(w * h * 4);
    if (whole[layer]) for (const band of bands) whole[layer].set(band[layer], band.top * w * 4);
  }
  return whole;
}
function glassPart(kind, args) {
  const name = `${kind} ${args.join()}`;
  if (!glassKept.has(name)) {
    const same = [...glassKept.keys()].filter(old => old.startsWith(`${kind} `));
    for (const old of same.slice(0, same.length - (ios ? 0 : 2))) glassKept.delete(old);
    const making = (kind === "dirt" || kind === "foil" ? makeDirt(kind, args) : glassWork(kind, args)).then(made => ({ name, made }));
    making.catch(() => glassKept.delete(name));
    glassKept.set(name, making);
  }
  return glassKept.get(name);
}

// While a hit is being dragged its cracks are made with half the detail: the same ones, three times sooner.
function cracksFor({ seeds, set, crack, hits, quick }, bw, bh) {
  const args = [seeds.cracks, bw, bh, set.cracks / 100, ...(crack || hits ? [JSON.stringify({ kind: crack, hits })] : [])];
  return glassPart("cracks", quick && hits && !glassKept.has(`cracks ${args.join()}`) ? [...args, 7] : args);
}

// Where something is, or next to it.
function spreadOut({ near, nw, nh }) {
  const out = new Uint8Array(nw * nh);
  for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) if (near[y * nw + x]) for (let j = Math.max(0, y - 1); j <= Math.min(nh - 1, y + 1); j++) for (let i = Math.max(0, x - 1); i <= Math.min(nw - 1, x + 1); i++) out[j * nw + i] = 255;
  return out;
}

// How a phone sets itself: the shutter as long as it usually goes, then more ISO, then the longest it dares. What is still missing stays dark.
// A white screen shines with about 250 cd/m²; at ISO S a picture is white at 78 / S lux seconds (ISO 12232).
// Most of them know only these ISO numbers; `anyIso` marks those that use every one in between.
// How long real phones kept the shutter open for how much light (`holds` in cameras.js: ISO times seconds, seconds). In between evenly in doublings; in more light only the time gets shorter, in less it stays.
function heldOpen(steps, light) {
  const first = steps[0], last = steps[steps.length - 1];
  if (light <= first[0]) return first[1] * light / first[0];
  if (light >= last[0]) return last[1];
  const i = steps.findIndex(([n]) => n >= light), [a, p] = steps[i - 1], [b, q] = steps[i];
  return p * (q / p) ** (Math.log(light / a) / Math.log(b / a));
}
const ISO_STEPS = [10, 12, 16, 20, 25, 32, 40, 50, 64, 80, 100, 125, 160, 200, 250, 320, 400, 500, 640, 800, 1000, 1250, 1600, 2000, 2500, 3200];
function exposure({ f, white = 250, iso: [least, most], shutter: [usual, longest], waits, flashIso, catches, frames = 1, anyIso, holds }, gain, burst) {
  const need = 120 * f * f * gain / white;
  let time = Math.min(need / least, usual), iso = need / time;
  if (burst && flashIso) { iso = flashIso; time = need / iso; } // some always flash at the same ISO
  else if (holds) { time = heldOpen(holds, need); iso = need / time; if (iso < least) { iso = least; time = need / iso; } } // as its own photos say
  else if (iso > waits) { time = Math.min(longest, need / waits); iso = need / time; } // some first take longer, then go on with the ISO
  if (iso > most) { iso = most; time = Math.min(longest, need / iso); }
  else if (!anyIso && !(burst && flashIso)) {
    const steps = [least, ...ISO_STEPS.filter(step => step > least && step < most), most];
    iso = steps.reduce((best, step) => Math.abs(Math.log(step / iso)) < Math.abs(Math.log(best / iso)) ? step : best);
    if (need / iso > longest) iso = steps.find(step => need / step <= longest) ?? most;
    time = Math.min(longest, need / iso);
  }
  return { iso, time, reached: Math.min(1, iso * time / need), photons: 1500 * catches * frames * 78 / iso }; // caught on each square micrometre where the picture is white
}
// What it does with several photos: null is one photo. Without a choice: HDR on phones that always use it. No phone starts night mode by itself with a lit screen in front of it.
const LIFTS = { hdr: 2, night: 4.4 }; // how much brighter it may make what is dark. Night Sight goes up to 2.2 times further than the usual photo (Google, 2019); the 2 is a guess
const modesOf = own => ["one", ...(own.hdr ? ["hdr"] : []), ...(own.night ? ["night"] : [])];
function modeOf(own, id) {
  const now = modesOf(own).includes(id) ? id : own.hdr === "always" ? "hdr" : "one";
  return now === "one" ? null : now;
}
// How far a hand moves the picture while the shutter is open, in dots: the old rule says 1 / focal length (as on 35 mm film) blurs by 0.03 mm.
// `steady`: how many times longer it may stay open with the lens or sensor moving against that, in doublings. Under a third of a dot nobody sees.
function trembling({ lens35, steady = 0 }, { time }, w, luck) {
  const far = time * lens35 * 0.03 / 24 * w * (0.2 + 0.8 * luck) / 2 ** steady;
  return far < 0.35 ? 0 : far;
}
// The noise of the electronics falls as the ISO rises: a number, or [ISO, electrons] where it was measured.
function readAt(read, iso) {
  if (!Array.isArray(read)) return read;
  const next = read.findIndex(([at]) => at >= iso);
  if (next < 1) return next ? read[read.length - 1][1] : read[0][1];
  const [a, b] = [read[next - 1], read[next]], part = Math.log(iso / a[0]) / Math.log(b[0] / a[0]);
  return a[1] + (b[1] - a[1]) * part;
}
// A lens that can't focus sees everything sharp only from some way off. In pixels of the photo.
const unfocused = ({ fixed, lens, f }, away, lens35) => fixed ? 0.35 * lens35 * lens / f * Math.max(0, 1 / away - 1 / fixed) : 0;
// Where the middle of the outermost stripes is in the photo of a patterned surface: left, top, right, bottom.
const PATTERNS = {
  cloth: [53 / 1040, 38 / 1352, 984 / 1040, 1342 / 1352], redcheck: [79 / 1040, 85 / 1352, 964 / 1040, 1254 / 1352], bluecheck: [79 / 1040, 85 / 1352, 964 / 1040, 1254 / 1352], plaid: [50 / 1040, 48 / 1352, 879 / 1040, 1294 / 1352],
  linen: [70 / 1040, 45 / 1352, 939 / 1040, 1300 / 1352], stripes: [201 / 1040, 0, 989 / 1040, 1], redlines: [46 / 1040, 69 / 1352, 984 / 1040, 1280 / 1352], gumolit: [267 / 1040, 203 / 1352, 720 / 1040, 1299 / 1352], cerata: [0.22, 0.15, 0.79, 1],
};
// How far the back is rounded off, in mm, estimated from how these phones are shaped: flat ones least, the ones with a curved back most.
const BACKS = { gingerbread: 2.4, nexus4: 1.2, galaxyS3: 2.2, nexus5: 2, nexus5lollipop: 2, nexus5x: 2, galaxyS4: 1.6, galaxyS6: 1, lgG2: 2.6, galaxyS8: 2.2, oneui: 2, galaxyS24: 0.6 };
const area = points => Math.abs(points.reduce((sum, [x, y], i) => { const [u, v] = points[(i + 1) % points.length]; return sum + x * v - u * y; }, 0)) / 2;

// The order matters: old pictures were drawn from one seed in exactly this order.
const LOTS = "leanWay lean yawWay yaw far back backBy zoom wide tall top aside burst gain toward bend bendWay shakeAt missWay miss focusX focusY focusAtX focusAtY behindX behindY roomX roomY flip bandWide bandAt bandTilt shift spotX spotY spotWide ray ray1 ray2 ray3 shadowX shadowY gradX gradY".split(" ");
function lots(seed) {
  const random = dice(seed), all = {};
  for (const name of LOTS) all[name] = name === "backBy" && all.back >= 0.6 ? 0 : random();
  return all;
}

// The dirt and the foil come from one stroke of work, unless one of them was made anew without the other.
async function dirtAndFoil(seeds, foiled, [bw, bh], holes, how) {
  foiled = foiled && (how || true);
  if (!foiled || seeds.dirt === seeds.foil) return glassPart("dirt", [seeds.dirt, bw, bh, foiled, holes]);
  const [dirt, foil] = await Promise.all([glassPart("dirt", [seeds.dirt, bw, bh, false, holes]), glassPart("foil", [seeds.foil, bw, bh, foiled, holes])]);
  return { name: dirt.name, foilName: foil.name, made: { ...dirt.made, film: foil.made.film, about: foil.made.about } };
}

// ---------- photos in full size ----------

// Waits until the chip has done what it was given, so that a phone doesn't take one long piece of work for a crash.
async function chipDone() {
  const { gl } = chip, fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  while (!gl.isContextLost() && gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) await new Promise(done => setTimeout(done, 1));
  gl.deleteSync(fence);
  if (gl.isContextLost()) throw new Error("The graphics chip ran out of memory. Try again.");
}
async function inStrips(id, to, textures, values) {
  const { gl } = chip;
  if (gl.getError() === gl.OUT_OF_MEMORY) throw new Error("The graphics chip ran out of memory. Try again.");
  const strip = Math.ceil(2e6 / to.w);
  for (let y = 0; y < to.h; y += strip) {
    gl.enable(gl.SCISSOR_TEST); gl.scissor(0, y, to.w, strip);
    run(id, to, textures, values);
    gl.disable(gl.SCISSOR_TEST);
    await chipDone();
  }
}
// From the dots of the sensor to the finished pixels, a strip at a time. Every strip begins a little early, for whatever looks at its neighbours.
async function develop({ w, h, dense, block, white, full, bloom, limit, twice, knit, blots, specks = 0, lift = 1, sharpen, raw, near, wide, out: [ow, oh], times, from: [x0, y0], cut: [l, r, t, b] }) {
  const { gl } = chip, left = Math.round(ow * l), top = Math.round(oh * t), width = Math.round(ow * (1 - l - r)), height = Math.round(oh * (1 - t - b)), data = new Uint8Array(width * height * 4), smaller = times > 1.0001, ahead = 2, more = blots?.[2] ? 38 : blots ? 18 : 8;
  if (!smaller) [x0, y0] = [Math.round(x0), Math.round(y0)];
  const strip = Math.max(16, Math.floor(512 / times));
  for (let y = 0; y < height; y += strip) {
    // In the photo that is saved; then what that takes of the big one.
    const rows = Math.min(strip, height - y), a = Math.max(0, top + y - ahead), z = Math.min(oh, top + y + rows + ahead), sx = Math.max(0, Math.floor(x0) - more), ex = Math.min(w, Math.ceil(x0 + ow * times) + more), sy = Math.max(0, Math.floor(y0 + a * times) - more), ey = Math.min(h, Math.ceil(y0 + z * times) + more);
    let one = target("one", ex - sx, ey - sy), two = target("two", ex - sx, ey - sy);
    run("DEVELOP", one, { from: raw.t }, { white, full, dense, offset: [sx, sy] });
    run("TONE_OWN", two, { from: one.t, near: near.t, wide: wide.t }, { bloom, offset: [sx, sy], block, lift });
    run("CLEAN_OWN", one, { from: two.t }, { limit, stride: 1, knit, specks });
    if (twice) { run("CLEAN_OWN", two, { from: one.t }, { limit: [limit[0] * twice, ...limit.slice(1)], stride: 2, knit: 0, specks: 0 }); [one, two] = [two, one]; }
    if (blots) { run("CALM", two, { from: one.t }, { stride: 4, blots: blots.slice(0, 2) }); [one, two] = [two, one]; }
    if (blots?.[2]) { run("CALM", two, { from: one.t }, { stride: 9, blots: [blots[0], blots[2]] }); [one, two] = [two, one]; } // and in wider patches
    let skip = [x0 + left - sx, y0 + top + y - sy];
    if (smaller) { two = target("less", ow, z - a); run("SHRINK", two, { from: one.t }, { offset: [x0 - sx, y0 + a * times - sy], times }); one = two; skip = [left, top + y - a]; }
    const ready = target("ready", width, rows, "RGBA8");
    run(sharpen.grain ? "SHARPEN_OWN" : "SHARPEN", ready, { from: one.t }, { ...sharpen, ...(sharpen.grain && { grain: [sharpen.grain[0], left, y + top, sharpen.grain[3]] }), offset: skip, tall: 0 });
    await chipDone();
    gl.bindFramebuffer(gl.FRAMEBUFFER, chip.frame);
    gl.pixelStorei(gl.PACK_ALIGNMENT, 1);
    gl.readPixels(0, 0, width, rows, gl.RGBA, gl.UNSIGNED_BYTE, data.subarray(y * width * 4, (y + rows) * width * 4));
  }
  for (const id of ["raw", "all", "loose", "soft0", "soft1", "one", "two", "less", "ready"]) if (chip.targets[id]) { gl.deleteTexture(chip.targets[id].t); delete chip.targets[id]; }
  return { width, height, data };
}

// A photo in full size takes the chip for itself: meanwhile the others wait.
// `hurry`: somebody drags something, so a ray traced photo may stop early.
let chipBusy = null, hurry = false, lastLayer = null;
const RAYS = { drag: 4, dragPhone: 2, photo: 6, phone: 4 }; // for every dot of the sensor; noisy places get more, see traceSensor
async function photograph(canvas, snap, phone) {
  const turn = {};
  try { return await takePhoto(canvas, snap, phone, turn); } catch (error) { if (snap.traced) news({ failed: error.message }); throw error; } finally { turn.over?.(); if (snap.traced) news({ over: true }); }
}
async function takePhoto(canvas, snap, phone, turn) {
  canSnap(); // first find out whether this device can do the sides
  if (!snap.laid?.startsWith(snap.surface)) snap = { ...snap, laid: snap.surface };
  const { seeds, set, flash, held, year } = snap, { fine } = snap, seenRoom = held && snap.room == null && /-v\d+$/.test(snap.laid) ? AROUND.flatMap(([name], i) => name === VIEWS[snap.surface][snap.laid.split("-v")[1] - 1][0] ? [i] : []) : null, roomNow = (seenRoom ? seenRoom[seeds.light % seenRoom.length] : snap.room ?? seeds.light) % ROOMS.length, pictured = ROOMS[roomNow], paintNow = snap.paint ?? snap.glass & 1, plain = FRONTS[phone], front = snap.edges && !plainOnly && hasSides(phone) ? { ...plain, size: widestOf(phone) } : plain, [bw, bh, round] = front.size, corner = front.corner || 0, holes = front.holes.map(([x, y, ...rest]) => [x, y - plain.size[1] / 2, ...rest]), [panel, ppi, drawn = panel] = PANELS[phone], [thick, glassy, below, blackX, blackY, side, paleSide = side] = DEPTHS[phone];
  const allRound = snap.metered && (snap.camera || snap.traced) ? AROUND[roomNow] : null; // new photos stand in a whole room
  const tracing = snap.traced && ["NOISY", "SOFTEN", "EXPOSE", ...(snap.lenses && LENS_OF[snap.camera] ? ["EXPOSE_GLASS"] : allRound ? ["EXPOSE_GHOST"] : []), tracerName({ edges: Boolean(snap.edges) && !plainOnly && hasSides(phone), around: allRound, dry: !snap.layer, cased: snap.cover !== "none", hand: snap.hand, glass: snap.lenses && LENS_OF[snap.camera] })], firstTrace = tracing && tracing.some(id => !chip?.programs[id]?.checked);
  if (firstTrace) news({ begin: ["pictures", ...(snap.layer ? ["spill"] : []), "compile", ...(snap.quick ? [] : ["trace"])] });
  const [grime, broken, scratched, , roomImage] = await Promise.all([
    dirtAndFoil(seeds, set.film > 0, [bw, bh], holes, snap.corner != null || fine.lift != null ? `${snap.corner ?? ""},${fine.lift ?? ""}` : ""), set.cracks > 0 && cracksFor(snap, bw, bh), glassPart("scratches", [seeds.dirt ^ 77, bw, bh]), loadPart(`surfaces/${snap.laid}.js`).catch(async error => {
      if (held || snap.surface === "cloth") throw error;
      await loadPart("surfaces/cloth.js"); // no internet, and this place was never opened here
      snap = { ...snap, surface: "cloth", laid: "cloth" };
      say("This place needs internet the first time. Until then it's the tablecloth.");
    }), loadImage(pictured.src),
    allRound && loadPart(`rooms/${allRound[0]}.js`),
  ]);
  const roundImage = allRound && await loadImage(PLACES[allRound[0]].src);
  const edges = Boolean(snap.edges) && !plainOnly && hasSides(phone);
  const keysLit = snap.keys ? snap.keys === "on" : (seeds.light >>> 3) % 10 < 3; // they go dark again two seconds after a touch
  let surfaceImage = await loadImage(SURFACES[snap.laid].src), surfaceName = snap.laid;
  if (snap.beside && !held) { // it lies on the table, so it is drawn into the photo of the table and gets its light and its blur
    await loadPart(`beside/${snap.beside}.js`);
    const { box: [x, y, wide, high], src } = BESIDE[snap.beside], put = dice(seeds.place ^ 0x3c6ef372); put(); put();
    const on = put() < 0.6 ? 0 : Math.PI, swing = (put() - 0.5) * 0.7, name = `${snap.laid} ${snap.beside} ${seeds.place} ${bw}`;
    if (besideKept?.name !== name) {
      const [canvas, ctx] = goneOn(surfaceImage), dots = canvas.width / 2 / (SURFACES[snap.laid].wide || 200);
      ctx.translate(canvas.width / 2, canvas.height / 2); ctx.scale(dots, dots); ctx.rotate(lyingAt(seeds.place) * Math.PI / 180 + on + swing);
      const thing = await loadImage(src), at = [x + BESIDE_OUT[snap.beside] + bw / 2 - 35, y, wide, high]; ctx.drawImage(thing, ...at); besideKept = { name, canvas };
      if (SURFACES[snap.laid].relief) { // the grain of the table doesn't go on over it
        const [relief, bumps] = goneOn(await loadImage(SURFACES[snap.laid].relief), true), [flat, draw] = newCanvas(thing.naturalWidth, thing.naturalHeight), k = relief.width / 2 / (SURFACES[snap.laid].wide || 200);
        draw.drawImage(thing, 0, 0); draw.globalCompositeOperation = "source-in"; draw.fillStyle = "rgb(128,128,110)"; draw.fillRect(0, 0, flat.width, flat.height);
        bumps.translate(relief.width / 2, relief.height / 2); bumps.scale(k, k); bumps.rotate(lyingAt(seeds.place) * Math.PI / 180 + on + swing); bumps.drawImage(flat, ...at); besideKept.relief = relief;
      }
    }
    surfaceImage = besideKept.canvas; surfaceName = name;
  }
  // A sharper photo of the place behind, for when the focus lands there.
  if (held && (set.blur > 0 || CAMERA_PHONES[snap.camera]?.fixed)) await loadPart(`surfaces/${snap.laid}-sharp.js`);
  let reliefImage = SURFACES[snap.laid].relief && await loadImage(SURFACES[snap.laid].relief);
  const once = surfaceName !== snap.laid ? 2 : 1; if (once > 1 && reliefImage) reliefImage = besideKept.relief;
  const sharpImage = SURFACES[`${snap.laid}Sharp`] && await loadImage(SURFACES[`${snap.laid}Sharp`].src);
  const holds = HANDS[snap.hand && snap.whose || 0];
  const handImage = snap.hand && await loadPart(`glass/${holds.file}.js`).then(() => loadImage(GLASS[holds.file])), handShape = snap.hand && snap.traced && await loadPart(`glass/${holds.file}-relief.js`).then(() => loadImage(GLASS[`${holds.file}Relief`]));
  if (front.art) await loadPart(`glass/front-${front.art.name}.js`);
  // While somebody drags, only the camera moves: `still` keeps what the screen and the front looked like, `into` gets the picture.
  const still = snap.still || {}, face = still.face ??= front.art ? { canvas: await loadImage(GLASS[`front-${front.art.name}`]), at: front.art.at } : drawFront(phone, paintNow, keysLit, edges), tall = PHONES[phone].oneui ? canvas.width / 9 * 20 : PHONES[phone].tall;
  // What was spilled takes a second or two to work out; while something is dragged the last one stays.
  const { traced } = snap, rim = snap.cover === "none" ? 0 : 2.1, outer = [bw + 2 * rim, bh + 2 * rim], high3 = thick + 0.8 * rim; let layerFlat = null, layerHere = null;
  if (edges) bowOf(phone, face.canvas, face.at); // measured while the picture is still there
  const outCurve = edges && curveOf(phone, high3, { cased: rim > 0, straight: Boolean(snap.layer) });
  const strips = edges && stripsOf(phone, paintNow && front.paint?.[1] ? paleSide : side, Boolean(paintNow), snap.cover !== "none");
  if (traced) {
    if (firstTrace && snap.layer) { news({ step: "spill", text: "how it lands, spreads and runs over the edge" }); await new Promise(done => setTimeout(done, 60)); }
    const how = snap.layer && layerFor(outer, high3, snap.layer), placed = !how ? emptyLayer(outer, high3) : snap.quick && lastLayer && !LAYER_KEPT.has(JSON.stringify(how)) ? lastLayer : lastLayer = await computeLayer(how), hung = how ? drapeOver(placed, front.size, rim) : placed;
    layerFlat = how && !held && FABRICS.includes(snap.surface) ? sunkInto(hung, snap.layer) : hung; layerHere = overLip(layerFlat, front.size, rim, strips || null);
    if (firstTrace) { if (!openChip()) throw new Error("This browser can't take photos of the screen."); clearTimeout(chipRest); await getPrograms(tracing, Boolean(snap.layer)); }
  }
  while (chipBusy) await chipBusy;
  if (snap.whole || traced && !snap.quick) chipBusy = new Promise(done => { turn.over = () => { chipBusy = null; done(); }; });
  if (!openChip()) throw new Error("This browser can't take photos of the screen.");
  clearTimeout(chipRest);
  const { gl } = chip, W = canvas.width, H = canvas.height, own = CAMERA_PHONES[snap.camera], whole = own && snap.whole; // whole: every dot of the sensor, or that part of them
  const camera = own ? { w: Math.min(1536, own.pixels > 2200 ? 1440 : own.pixels), ...own.look, ...(whole ? wholeLook(own) : {}) } : CAMERAS.find(({ to }) => year <= to), w = whole ? Math.round(own.pixels * whole) : snap.quick ? Math.round(camera.w * snap.quick / 12) * 12 : camera.w, h = own ? Math.round(w * longOf(own) / own.pixels) : w * 4 / 3, mm = panel / ppi * 25.4 / W, unit = whole ? w / camera.w : 1;
  // The photo it saves is cut from the middle of what the sensor sees. Whoever takes it sees only that on the display.
  const size = own && sizeOf(own, snap.size), kept = size ? cutOf(own, size) : { w: 1, h: 1 }, cw = w * kept.w, ch = h * kept.h, cx0 = (w - cw) / 2, cy0 = (h - ch) / 2;
  // Chance, a whole set of it for each seed: the angle, the light, the place and the camera each look only at their own.
  const A = lots(seeds.angle), B = lots(seeds.light), N = lots(seeds.camera), {behindX, behindY} = lots(seeds.place), spread = (r, n) => (r * 2 - 1) * n, between = (r, a, b) => a + r * (b - a), sign = (r, v) => r < v ? 1 : -1, clamp = (n, a, b) => Math.min(b, Math.max(a, n));

  // ---------- where the camera is ----------
  const { lean, yaw, roll } = aim(seeds.angle, set.tilt, set.turn, snap.aimed);
  const cl = Math.cos(lean), sl = Math.sin(lean), cy = Math.cos(yaw), sy = Math.sin(yaw), cr = Math.cos(roll), sr = Math.sin(roll), bad = settings.snapBad / 100;
  const from = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [x * W / 2, y * H / 2]), back = A.back < 0.6 ? between(A.backBy, 0.76, 0.9) : 1; // from further away the whole phone is in the picture
  const lookFrom = D => (X, Y) => { const x = X * cy, z1 = -X * sy, y = Y * cl - z1 * sl, z = D - (Y * sl + z1 * cl); return [(x * cr - y * sr) / z, (x * sr + y * cr) / z, z]; };
  const frame = D => {
    const look = lookFrom(D), ends = from.map(([x, y]) => look(x, y)), box = i => [Math.min(...ends.map(p => p[i])), Math.max(...ends.map(p => p[i]))], [x0, x1] = box(0), [y0, y1] = box(1);
    // Held up, the hand is below the picture. The status bar is always in it; the bottom is sometimes cut off, and so may be a side.
    let zoom = ch * between(A.zoom, 0.84, 1.02 + bad * 0.12) / (y1 - y0);
    if (held) zoom = Math.max(cw * between(A.wide, 0.66, 0.84) / (x1 - x0), ch * between(A.tall, 1.03, 1.08) / (y1 - y0));
    zoom = Math.min(zoom, cw * (0.93 + bad * 0.06) / (x1 - x0));
    if (snap.hand) zoom = Math.min(zoom, cw * (0.5 + 0.16 * (seeds.angle % 97) / 97) / (x1 - x0));
    if (back < 1) zoom = Math.min(zoom, ch * back * (H * mm / bh + 0.08) / (y1 - y0));
    return { ends, zoom, x0, x1, y0, y1 };
  };
  // A real lens sees a fixed angle, so to fill its picture it has to be this close, unless it can't focus there.
  let D = between(A.far, 1.5, 2.1) * H;
  const lens35 = own && w * own.lens35 / (own.long > own.pixels * 1.6 ? 21.2 : 26); // its focal length in pixels of the photo: 26 mm is the short side of a 35 mm picture cut to 4:3, 21.2 of one cut to 16:9
  if (own) for (let i = 0; i < 6; i++) D = Math.max(D * lens35 / frame(D).zoom, own.nearest / mm, 0.62 * H);
  let { ends, x0, x1, y0, y1, zoom } = frame(D);
  const usual = D;
  if (set.far !== 100) { // nearer or farther with the same lens, but never through the phone
    D = Math.max(D * set.far / 100, 1.3 * bh / 2 / mm * Math.hypot(Math.sin(lean), Math.sin(yaw)), 0.3 * H);
    ({ ends, x0, x1, y0, y1 } = frame(D));
  }
  const spare = ch - (y1 - y0) * zoom, top = cy0 + (spare > 0.05 * ch ? spare * (held ? between(A.top, 0.8, 0.95) * (snap.hand ? 0.45 : 1) : between(A.top, 0.4, 0.6)) : between(A.top, 0.012, 0.045) * ch), near = set.near / 100;
  let left = (w - (x1 - x0) * zoom) / 2 + spread(A.aside, (held ? 0.05 : 0.02) + bad * 0.045) * cw - x0 * zoom, up = top - y0 * zoom;
  const nearer = n => [zoom * n, w / 2 + (left - w / 2) * n + set.left / 100 * w, h / 2 + (up - h / 2) * n + set.up / 100 * h];
  let closer = near;
  // The photo of the hand ends at the wrist, 128 mm below the phone. Aimed by hand, the picture gets no wider than that: an arm can't end in the air.
  if (snap.hand && (holds.long < 126 || fine.handUp || set.far !== 100 || Math.abs(set.turn) > 45 || snap.aimed?.high != null || snap.aimed?.side != null)) {
    const wrist = [-45, -30, -15, 0, 15, 30, 45].map(x => lookFrom(D)(x / mm, (bh / 2 + holds.long - (fine.handUp || 0)) / mm)), seen = n => { const [z1, l1, u1] = nearer(n); return wrist.some(([x, y, z]) => z > 0 && x * z1 + l1 > cx0 && x * z1 + l1 < w - cx0 && y * z1 + u1 > cy0 && y * z1 + u1 < h - cy0); };
    while (closer < 12 && seen(closer)) closer *= 1.03;
  }
  [zoom, left, up] = nearer(closer);
  const at = ends.map(([x, y]) => [x * zoom + left, y * zoom + up]);
  const rows = at.flatMap(([x, y], i) => { const u = from[i][0] + W / 2, v = from[i][1] + H / 2; return [[x, y, 1, 0, 0, 0, -x * u, -y * u, u], [0, 0, 0, x, y, 1, -x * v, -y * v, v]]; });
  for (let i = 0; i < 8; i++) {
    let best = i;
    for (let j = i; j < 8; j++) if (Math.abs(rows[j][i]) > Math.abs(rows[best][i])) best = j;
    [rows[i], rows[best]] = [rows[best], rows[i]];
    for (let j = 0; j < 8; j++) if (j !== i) { const by = rows[j][i] / rows[i][i]; for (let n = i; n < 9; n++) rows[j][n] -= by * rows[i][n]; }
  }
  const [ha, hb, hc, hd, he, hf, hg, hi] = rows.map((row, i) => row[8] / row[i]), per = W / Math.hypot(at[1][0] - at[0][0], at[1][1] - at[0][1]); // screen pixels in a photo pixel

  // Where the camera is mirrored: straight across from it. As far behind the glass as the camera is in front of it.
  const mx = -sy / (cy * cl), my = sl / cl, me = [(mx * cr - my * sr) * zoom + left, (mx * sr + my * cr) * zoom + up], half = zoom / (2 * D * mm), away = 2 * D * mm;
  const coats = [[0.05, 0.12, 0.42], [0.5, 0.03, 0.04], [0.55, 0.2, 0.32], [0.04, 0.3, 0.28], [0.35, 0.3, 0.5]], coat = snap.natural && snap.cover !== "none" && !(snap.cover === "colour" && snap.coat) ? caseOf(snap) : { none: [0, 0, 0], clear: [0.94, 0.86, 0.6], black: [0.018, 0.018, 0.02], colour: snap.coat ? lightOf(snap.coat) : coats[snap.glass % coats.length] }[snap.cover];

  // The flash of a chosen camera sits where it does on that phone (`lamp`), so it turns and tilts with it. Everything in mm, from the middle of the screen, z towards the camera.
  const eyeAt = [-sy * cl * D * mm, sl * D * mm, cy * cl * D * mm], onPhoto = ([x, y]) => { const [u, v] = lookFrom(D)(x / mm, y / mm); return [u * zoom + left, v * zoom + up]; };
  const flashAt = ([right, down]) => { const u = -right * cr + down * sr, v = right * sr + down * cr; return [eyeAt[0] + u * cy + v * sy * sl, eyeAt[1] + v * cl, eyeAt[2] + u * sy - v * cy * sl]; }; // seen from the front, left and right change places
  const bounce = ([x, y, z]) => { const part = eyeAt[2] / (eyeAt[2] + z); return [eyeAt[0] + (x - eyeAt[0]) * part, eyeAt[1] + (y - eyeAt[1]) * part]; }; // the point of the glass that mirrors it into the lens
  let lit = null;
  if (flash && own?.lamp) {
    const { at: [fx, fy], form = "one", size: big = 3, way = [1, 0] } = own.lamp;
    let from3 = flashAt([fx, fy]), spotAt = onPhoto(bounce(from3)), hit = 1;
    if (fine.flashX != null || fine.flashY != null) { // moved by hand: the flash is wherever it has to be for that
      spotAt = [fine.flashX != null ? w * fine.flashX / 100 : spotAt[0], fine.flashY != null ? h * fine.flashY / 100 : spotAt[1]];
      const z = hg * spotAt[0] + hi * spotAt[1] + 1, P = [((ha * spotAt[0] + hb * spotAt[1] + hc) / z - W / 2) * mm, ((hd * spotAt[0] + he * spotAt[1] + hf) / z - H / 2) * mm], part = eyeAt[2] / (eyeAt[2] + from3[2]);
      from3 = [eyeAt[0] + (P[0] - eyeAt[0]) / part, eyeAt[1] + (P[1] - eyeAt[1]) / part, from3[2]];
    } else {
      const P = bounce(from3), qx = Math.abs(P[0] + front.off[0]) - bw / 2 + round, qy = Math.abs(P[1] + front.off[1]) - bh / 2 + round, outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - round;
      hit = clamp(0.5 - outside / big, 0, 1);
    }
    const along = big / 2 * (form === "tube" || form === "two" ? 1 : 0), [px1, py1] = onPhoto(bounce(flashAt([fx, fy]))), [px2, py2] = onPhoto(bounce(flashAt([fx + way[0] * along, fy + way[1] * along]))), [px3] = onPhoto(bounce(flashAt([fx + big / 2, fy]))), [, py4] = onPhoto(bounce(flashAt([fx + big / 2, fy])));
    lit = { from3, spot: [...spotAt, 1, hit], foot: onPhoto(from3), form: [px2 - px1, py2 - py1, form === "one" || form === "ring" ? Math.hypot(px3 - px1, py4 - py1) : 0, form === "two" ? 1 : 0] };
  }

  // ---------- light ----------
  const [small, smallCtx] = still.small ? [still.small] : drawn === W && !set.dead ? [canvas] : newCanvas(drawn, Math.round(H * drawn / W));
  if (smallCtx) { smallCtx.imageSmoothingQuality = "high"; smallCtx.drawImage(canvas, 0, 0, small.width, small.height); } // as many pixels as that phone really has
  if (set.dead > 0 && smallCtx) breakDisplay(smallCtx, seeds.display ^ 0x3c6ef372, set.dead / 100, OLED.includes(phone), (fine.deadX != null || fine.deadY != null ? [[(fine.deadX ?? 50) / 100 * bw, (fine.deadY ?? 50) / 100 * bh, 1, false, fine.deadX != null]] : broken ? broken.made.hits : [[bw * 0.95, bh * 0.35, 1]]).map(([x, y, force, star, chosen]) => [(x - bw / 2 - front.off[0]) / (W * mm) + 0.5, (y - bh / 2 - front.off[1]) / (H * mm) + 0.5, force, star, chosen]), drawn / (W * mm), snap.broke);
  const dots = still.dots ||= (([tiny, tinyCtx]) => {
    tinyCtx.imageSmoothingQuality = "high";
    tinyCtx.drawImage(small, 0, 0, 24, 48);
    return tinyCtx.getImageData(0, 0, 24, 48).data;
  })(newCanvas(24, 48)), spill = [0, 0, 0], oled = OLED.includes(phone), dark = set.room < 40;
  for (let i = 0; i < dots.length; i++) if (i % 4 < 3) spill[i % 4] += (dots[i] / 255) ** 2.2 / 1152;
  // Everything is counted in white screens. For new photos that is as bright as this phone's screen really is, so beside a dim one the room is brighter, and the camera needs longer.
  const screenNow = screenOf(phone), glowNow = fine.glow != null ? fine.glow / 100 : ownGlow(phone, luxOf(set.room, (traced || allRound) && !held ? 1300 : 700)), shines = snap.optics ? (screenNow.min + (screenNow.max - screenNow.min) * glowNow) / 250 : 1;
  const mean = (spill[0] + spill[1] + spill[2]) / 3, ambient = Math.exp(Math.log(0.001) + set.room / 100 * Math.log((traced || allRound) && !held ? 1300 : 700)) / shines, lampNow = snap.lamp ? lightOf(snap.lamp).map((n, _, all) => n / (0.2126 * all[0] + 0.7152 * all[1] + 0.0722 * all[2] + 0.02)) : pictured.light, lamp = lampNow.map((n, c) => n * [1 + 0.0022 * set.warm, 1, 1 - 0.0038 * set.warm][c]);
  const burst = flash && own?.flash !== 0 ? between(B.burst, 1.1, 2.6) * (own?.flash || 1) / shines : 0, mirror = 0.045 * ambient * set.mirror / 33, covered = own ? clamp(0.4 + 0.75 * area(at) / (w * h), 0.45, 0.97) : 0.81, scene = own ? covered * mean + (1 - covered) * (ambient + burst * 0.7) * 0.25 + (burst ? 0.05 : 0) : 0.81 * mean + 0.22 * (ambient + burst * 0.7) * 0.22 + (flash ? 0.05 : 0);
  const metered = snap.metered && Boolean(own || traced), meters = snap.metered && own?.meters, exposeFor = scene3 => (scene => clamp(meters ? meters[0] * between(N.gain, 0.95, 1.05) / (scene + 0.003) ** meters[1] : between(N.gain, 0.4, 0.52) / (scene + 0.03) ** 0.72, meters ? 0.1 : 0.42, own ? 40 / shines : year < 2014 ? 5.5 : 8) * 2 ** (set.expose / 40))(scene3 * shines) * shines; // the rule of the camera: how bright it makes a scene of that brightness
  let gain = exposeFor(scene);
  // Newer phones put several exposures together so that bright parts keep their drawing; older ones let them burn out.
  const mode = own && !burst ? modeOf(own, snap.mode) : null, range = !own ? 0 : mode ? Math.max(4, own.look.full) : own.hdr === "always" ? 1.8 : own.look.full; // with the flash they take one photo
  let film = null; // how it gets that much light: shutter and ISO
  const expose = seen => {
    gain = exposeFor(seen);
    if (own) gain = Math.min(gain, Math.max(range >= 4 ? 0.95 : range >= 2.5 ? 1.15 : range >= 2 ? 1.4 : 9, 0.42) * 2 ** (set.expose / 40));
    if (traced && burst && !metered) gain = Math.min(gain, 0.9 / (burst * 0.8 + ambient) * 2 ** (set.expose / 40)); // metered on what the flash lights, as phones do
    if (mode === "night") gain *= 2.5; // it stays open longer for the dark, and the screen gets too bright; how much longer is a guess
    const shot1 = { ...own, holds: snap.lenses && own?.holds };
    film = own && exposure(mode === "night" ? { ...shot1, white: 250 * shines, frames: own.night } : mode === "hdr" ? { ...shot1, white: 250 * shines, frames: Math.max(3, own.frames || 1) } : { ...shot1, white: 250 * shines, frames: 1 }, gain, burst);
    if (film) gain *= film.reached;
  };
  expose(scene);
  const white = [0, 1, 2].map(c => { const t = (mean * 1.2 * [0.96, 1, 1.05][c] + ambient * 0.3 * lamp[c] + burst * 0.1) / (mean * 1.2 + ambient * 0.3 + burst * 0.1); return camera.tint[c] / t ** (camera.adapts ?? 0.6); });
  const viewed = Math.abs(lean) + Math.abs(yaw), toward = fine.lampTurn != null ? fine.lampTurn * Math.PI / 180 : between(B.toward, -2.6, -0.5), iso = dark && !flash ? 3 : set.room < 80 ? 1.5 : 1, grain = (set.grain / 50) ** 2;
  const onTable = tableOf(snap, seeds, toward, ambient / (ambient + burst * 0.5));

  // ---------- lens and pixels ----------
  const size1 = snap.quick || 1; // while something is dragged the photo is that much smaller
  // Held up, the place behind is far away. Focus that misses the phone mostly lands there, which makes it sharper; or it lands in front.
  // How much blur of the phone means that it landed all the way there follows from the lens; f/2 with 4 mm is a usual one.
  const behindFocus = own?.fixed || snap.focus || (seeds.camera >>> 7) % 4 < 3 ? 1 : -1, allTheWay = 0.35 * (own ? lens35 * own.lens / own.f : w * 2) * Math.max(0.0005, 1 / (D * mm) - 1 / 2500);
  // How soft something gets that is nearer or farther than the focus, and where the focus is; `middle` belongs to the middle of the screen, D away.
  const wide2 = own ? own.lens / own.f : year < 2013 ? 1.4 : year < 2016 ? 1.9 : year < 2020 ? 2.3 : 3.2; // how wide the lens opens, in mm: usual ones of that time
  const reach = 0.35 * (own ? lens35 : w) * wide2 / (D * mm), middle = hg * left + hi * up + 1, focusX = snap.focus && !snap.focus.behind ? snap.focus.x : between(N.focusAtX, 0.25, 0.75), focusY = snap.focus && !snap.focus.behind ? snap.focus.y : between(N.focusAtY, 0.2, 0.8);
  const lying = (fine.lay ?? lyingAt(seeds.place)) * Math.PI / 180;
  // What is left of the lens's faults once the phone has corrected them. Without numbers for that phone: what is usual.
  const leaves = own?.leaves || {}, bend = leaves.bend ?? between(N.bend, 0.012, 0.03) * (N.bendWay < 0.8 ? 1 : -0.4), missed = (snap.focus?.behind && held ? Math.min(2.4 * unit, allTheWay / size1) : 2.4 * unit * (set.blur / 100) ** 1.5) * size1 + (own ? unfocused(own, D * mm, lens35) : 0), poor = own ? camera.soft || 0 : 0, soft = 0.12 * unit + missed + poor, uneven = 0.1 * unit + (own ? missed : soft) * 1.6, shakeAt = fine.shakeWay != null ? fine.shakeWay * Math.PI / 180 : N.shakeAt * Math.PI;
  const sharp = held && missed > 0 && behindFocus > 0 ? SURFACES[`${snap.laid}Sharp`] : null;
  const see = (x, y) => { const cx = x / w - 0.5, c2 = (y - h / 2) / w, lens = 1 + bend * (cx * cx + c2 * c2 - 0.35), px = (cx * lens + 0.5) * w, py = c2 * lens * w + h / 2, z = hg * px + hi * py + 1; return [(ha * px + hb * py + hc) / z, (hd * px + he * py + hf) / z]; };
  // Cameras differ in how many dots they have. Where two of them are nearly as wide as a pixel of the screen, wide bent waves appear.
  const oC = see(w / 2, h / 2), oX = see(w / 2 + 1, h / 2), oY = see(w / 2, h / 2 + 1), ax = oX[0] - oC[0], ay = oX[1] - oC[1], ex = oY[0] - oC[0], ey = oY[1] - oC[1], turnedBy = ax * ey - ay * ex, pitch = Math.hypot(oX[0] - oC[0], oX[1] - oC[1]) * panel / W, miss = sign(N.missWay, 0.5) * between(N.miss, 0.006, 0.035), dense = whole ? own.pixels / w : own ? Math.min(2.3, own.pixels / camera.w) : pitch < 0.8 ? 2 : pitch < 1.32 ? 2 * pitch * (1 + miss) : pitch < 2.6 ? pitch * (1 + miss) : 2;

  // Noise: for a real camera from the light its dots catch, otherwise as was usual that year.
  const old = own ? own.look.old : year < 2015;
  let sx, sy2, shot, read;
  const settle = () => {
    const trembles = own && !snap.shakeSet && !set.shake ? trembling(own, film, camera.w, dice(seeds.camera ^ 0x51ab3c7d)()) : 0, shaken = (set.shake / 33 * 1.4 + trembles) * per * size1 * unit, caught = own && film.photons * own.area * 1e6 / (whole ? own.pixels * longOf(own) : camera.w * dense * camera.w * longOf(own) / own.pixels * dense);
    sx = Math.cos(shakeAt) * shaken; sy2 = Math.sin(shakeAt) * shaken;
    shot = own ? grain / caught : camera.shot * gain * iso * grain; read = own ? grain * (readAt(own.read, film.iso) / caught) ** 2 : camera.read * gain * gain * iso * iso * grain;
  };
  settle();

  const id = glassNo => glassNo ? glassNo.name : "", tex = {}, blank = [128, 128, 128, 255];
  tex.screen = texture("screen", still, small, { format: "SRGB8_ALPHA8", linear: false });
  if (chip.kept.get("glow")?.some(({ name }) => name === still)) tex.glow = texture("glow", still);
  else {
    const [soft2, softCtx] = newCanvas(128, 256);
    softCtx.imageSmoothingQuality = "high"; softCtx.drawImage(small, 0, 0, 128, 256);
    tex.glow = texture("glow", still, soft2, { format: "SRGB8_ALPHA8", small: true }); soft2.width = soft2.height = 0;
  }
  if (snap.still) still.small = small; else if (smallCtx) small.width = small.height = 0;
  const standing = edges ? raisedKey(phone, eyeAt, snap.still ? 0.1 : 0.01) : "";
  if (standing) raiseFront(phone, face.canvas, paintNow, eyeAt);
  tex.front = texture("front", `${phone} ${paintNow} ${keysLit}${edges ? " edges" : ""}${standing && ` ${standing}`}`, face.canvas, { small: true });
  if (!front.art && !snap.still) face.canvas.width = face.canvas.height = 0;
  tex.surface = texture(once > 1 ? "beside" : "surface", surfaceName, surfaceImage, { room: 2, repeat: true, power: held ? 3 : 2.2 });
  const relief = !held && reliefImage;
  tex.sharper = relief ? texture("sharper", once > 1 ? `${surfaceName} relief` : `${snap.laid} relief`, relief, { small: true }) : sharp ? texture("sharper", snap.laid, sharpImage, { repeat: true }) : texture("noSharper", "", new Uint8Array(4), { w: 1, h: 1 });
  tex.room = allRound ? texture("round", allRound[0], roundImage, { room: 1, power: 4, levels: 10, turns: true }) : texture("room", roomNow, roomImage, { room: 2, power: 3 });
  if (!traced) tex.grime = texture("grime", grime.name, grime.made.grime, { ...grime.made, small: "data" });
  if (!traced) tex.film = grime.made.film ? texture("film", grime.foilName || grime.name, grime.made.film, { ...grime.made, small: "data" }) : texture("noFilm", "", new Uint8Array(4), { w: 1, h: 1 });
  tex.cracks = broken ? texture("cracks", id(broken), broken.made.map, broken.made) : texture("noCracks", "", new Uint8Array(blank), { w: 1, h: 1 });
  tex.pieces = broken ? texture("pieces", id(broken), broken.made.pieces, { w: broken.made.pw, h: broken.made.ph, format: "RG8", linear: false }) : texture("noPieces", "", new Uint8Array(blank.slice(2)), { w: 1, h: 1, format: "RG8" });
  tex.scratches = texture("scratches", scratched.name, scratched.made.map, { ...scratched.made, format: "RG8" });

  for (const [name, part] of [["nearCracks", broken], ["nearScratches", scratched]]) tex[name] = texture(name, id(part), part ? part.made.wide ??= spreadOut(part.made) : new Uint8Array(1), { w: part ? part.made.nw : 1, h: part ? part.made.nh : 1, format: "R8", linear: false });
  if (edges) { // two maps of the same size become one, because a shader may only have sixteen
    const one = broken?.made?.wide, two = scratched?.made?.wide, nw = scratched?.made?.nw || broken?.made?.nw || 1, nh = scratched?.made?.nh || broken?.made?.nh || 1, both = new Uint8Array(2 * nw * nh);
    for (let o = 0; o < nw * nh; o++) { both[2 * o] = one?.[o] || 0; both[2 * o + 1] = two?.[o] || 0; }
    delete tex.nearCracks; delete tex.nearScratches;
    tex.nears = texture("nears", `${id(broken)} ${id(scratched)}`, both, { w: nw, h: nh, format: "RG8", linear: false });
    tex.strips = texture("strips", strips.name, strips.data, { w: strips.w, h: strips.h, small: "data" });
  }
  tex.hand = handShape ? texture("solidHand", holds.file, besideEachOther(handImage, handShape, holds.wide), { small: true }) : snap.hand ? texture("hand", holds.file, handImage, { small: true }) : texture("noHand", "", new Uint8Array(4), { w: 1, h: 1 });

  if (snap.liquid) [tex.wet, tex.wet2] = pourLiquid(snap.liquid, bw, bh, fine.wetX || 0, fine.wetY || 0); else tex.wet = tex.wet2 = texture("dry", "", new Uint8Array([128, 128, 0, 0]), { w: 1, h: 1 });

  if (!whole && (chip.canvas.width !== w || chip.canvas.height !== h)) { chip.canvas.width = w; chip.canvas.height = h; }
  const a = !whole && target("a", w, h), b = !whole && target("b", w, h), block = 20 * unit, mw = Math.ceil(w / block), mh = Math.ceil(h / block), s1 = target("s1", mw, mh), s2 = target("s2", mw, mh), s3 = target("s3", mw, mh), s4 = target("s4", mw, mh);
  const dotsOf = target("raw", Math.round(w * dense), Math.round(h * dense), "R16UI"), full = own ? range : year < 2014 ? 1.5 : year < 2019 ? 2.4 : 4;
  // The room is turned so that what the old picture showed, its window or lamp, stands where the light comes from. A phone held up leans back in it: by 50 degrees, a guess.
  const leans = held ? 50 * Math.PI / 180 : 0, turnedTo = allRound && allRound[1] - Math.atan2(Math.cos(toward), -Math.sin(toward)) / (2 * Math.PI), around = allRound ? [turnedTo, Math.cos(leans), Math.sin(leans), PLACES[allRound[0]].top] : [0, 1, 0, 0];
  // Mirrored, its right side stays on the right. Without a chosen camera: a middling phone with its lens in the corner.
  const [backW, backH, lensX, lensY] = own?.back || [70, 145, 13, 14], heldAt = [lensX - backW / 2, backH / 2 - lensY, backW / 2, backH / 2], itsLamp = own?.lamp ? [-own.lamp.at[0], own.lamp.at[1]] : own ? [0, -400] : [-12, 0];
  // A film never lies quite flat, glass nearly does.
  const swipes = [(seeds.dirt >>> 4) % 997, (seeds.dirt >>> 14) % 991, Math.min(0.75, 0.05 + 0.6 * set.prints / 100), set.film > 0 ? 0.005 : 0.0006];
  const late = () => ({ // what depends on shutter and ISO
    band: [snap.optics ? flicker(screenNow, glowNow, film?.time || 1 / 50) * set.bands / 50 : set.bands / 250, own?.readout ? own.readout / 1000 * (snap.optics && screenNow.hz || (oled ? 240 : 60)) : between(N.bandWide, 1.2, 3.6), fine.bandAt != null ? fine.bandAt / 100 : N.bandAt, spread(N.bandTilt, 0.03)],
    shake: [sx, sy2], jolt: [(sx * ey - sy2 * ex) / turnedBy, (ax * sy2 - ay * sx) / turnedBy], gain, noisy: [read, shot], flaws: [Math.sqrt(read) * (own?.stripes != null ? readAt(own.stripes, film.iso) : old ? 0.16 : 0.07), (own?.hot ?? (old ? 0.5 : 0.1)) * (own ? Math.min(6, film.iso / 200) : iso * gain) * grain * 0.1, full, full / (old ? 1023 : 4095)], ...(own && { faults: [1 / (0.25 + (h / w) ** 2 / 4), (leaves.dim ?? 0.32) + (leaves.dusk || 0) * clamp(Math.log2(film.iso / own.iso[0]) / 4, 0, 1), leaves.corner ?? 0.12] }),
  });
  const seenBy = {
    ...late(),
    ...(edges && { bowed: snap.cover === "none" ? bowOf(phone, face.canvas, face.at) : 0, fitted: [plain.size[0] / bw, plain.size[1] / bh], outCurve, curveDeep: high3, finish: finishOf(phone), foc: zoom, lampDir: [0.866 * Math.cos(toward), 0.866 * Math.sin(toward), 0.5], roomLight: [1, 1, 1].map(n => n * ambient * set.mirror / 33), camR: [cr * cy - sr * sy * sl, -sr * cl, cr * sy + sr * cy * sl], camU: [sr * cy + cr * sy * sl, cr * cl, sr * sy - cr * cy * sl].map(n => -n), camF: [sy * cl, -sl, -cy * cl] }),
    eye: [-sy * cl * D * mm, sl * D * mm, cy * cl * D * mm], layers: [thick, glassy, below, held ? 2.6 : snap.cover === "none" ? BACKS[phone] ?? 1.6 : 1], black: [blackX, blackY], flank: [1, 3, 5].map(i => (parseInt((paintNow && front.paint?.[1] ? paleSide : side).slice(i, i + 2), 16) / 255) ** 2.2),
    size: [w, h], H0: [ha, hb, hc], H1: [hd, he, hf], H2: [hg, hi, 1], body: [bw, bh, round, corner], frontAt: face.at, off: front.off, hole: front.hole ? [front.hole[0], front.hole[1] - tall * mm / 2, front.hole[2]] : [0, 0, 0], shown: [W, H, W * mm, H * mm], px: [W, panel, drawn], mm: [mm, 0], per, bend, oled, held, filmed: set.film > 0, broken: Boolean(broken),
    focus: [soft, spread(N.focusX, uneven), spread(N.focusY, uneven), 0], focusAt: [focusX, focusY], loose: [(missed + poor) / soft, missed / soft * behindFocus, 1 / allTheWay], beyond: [0, sharp ? sharp.top : 0], roll: [cr, sr], behind: [spread(behindX, 0.06), spread(behindY, 0.05)], roomAt: [fine.roomX != null ? fine.roomX / 100 : between(B.roomX, -0.1, 0.1), fine.roomY != null ? fine.roomY / 100 : between(B.roomY, -0.1, 0.12)], moved: [(fine.dirtX || 0) / bw, (fine.dirtY || 0) / bh, (fine.scratchX || 0) / bw, (fine.scratchY || 0) / bh], slid: [fine.layX || 0, fine.layY || 0], broad: (SURFACES[snap.laid].wide || 200) * once, rough: relief ? 1 : 0, flip: B.flip < 0.5 ? 1 : 0,
    whole: PATTERNS[snap.laid] || [0, 0, 1, 1], focusing: held ? [0, 0, 0, 1] : [reach / middle, reach * (hg * w * focusX + hi * h * focusY + 1) / middle, missed * behindFocus, (0.12 * unit + poor) ** 2], lie: [Math.cos(lying), Math.sin(lying), middle], ...(own && { handWide: holds.wide, ...onTable, around, heldAt, itsLamp, swipes, lensLong: zoom, tinted: leaves.tint ? [leaves.tint[0], 0, leaves.tint[1]] : [0, 0, 0], shading: own.shading || [1, 1, 1], ghost: own.ghost || [0, 0, 0], apart: (leaves.fringe || [0, -1.5, 0, 1.5]).map(n => n / own.pixels / Math.hypot(0.5, h / w / 2)) }),
    optic: snap.optics ? !oled ? 1 : phone === "galaxyS3" ? 3 : 2 : 0, dotWide: screenNow.dots, dotTall: [0, 1, 2].map(c => screenNow.tall?.[c] ?? screenNow.tall ?? screenNow.dots[c]),
    side: [...(oled ? (B.shift < 0.5 ? [-0.5, 0.05, 0.4] : [-0.25, 0.24, 0.05]) : [0.1, 0, -0.12]), viewed], lean: [Math.sign(yaw), Math.sign(-lean)], wash: oled ? 0.0004 : 0.0011 + 0.012 * viewed,
    lamp, spill, warmth: [(1 + 0.0022 * set.warm) / 1.11, 1, (1 - 0.0038 * set.warm) / 0.81], ambient, mirror, roomTop: pictured.top, surfaceTop: SURFACES[snap.laid].top || 1, burst, spot: lit ? lit.spot : [fine.flashX != null ? w * fine.flashX / 100 : w * (0.5 + spread(B.spotX, 0.22)) + yaw * w * 0.9, fine.flashY != null ? h * fine.flashY / 100 : h * clamp(0.36 + spread(B.spotY, 0.16) - lean * 0.8, 0.12, 0.8), between(B.spotWide, 0.8, 1.25), 0], ...(own && { flashIn: lit ? lit.from3 : [0, 0, eyeAt[2]], foot: lit ? lit.foot : [w / 2, h / 2], flashForm: lit ? lit.form : [0, 0, 0, 0] }), rays: [B.ray, between(B.ray1, 0.2, 1), between(B.ray2, 0.2, 1), between(B.ray3, 0.2, 1)],
    shadow: [spread(B.shadowX, 2.5), between(B.shadowY, 0.5, 3.5), 0], grad: allRound ? [0, 0] : [spread(B.gradX, 0.35), spread(B.gradY, 0.3)], toLight: [Math.cos(toward), Math.sin(toward)], fine: set.waves / 50, unit, lift: pitch * unit < 1.32 ? 1 : 2.1, fluid: snap.liquid ? [...snap.liquid.tint_rgb, snap.liquid.tint_strength] : [1, 1, 1, -1], tide: snap.liquid?.residue_ring || 0, dense, who: [me[0], me[1], half, set.you > 0 ? (away + 250) / away : 0], fist: [341 / holds.wide / (bw + (snap.cover === "none" ? 0 : 4)), bh / 2 + (snap.cover === "none" ? 0 : 2) - (fine.handUp || 0), snap.left ? -1 : 1, snap.hand ? bh > 143 ? 2 : 1 : 0], gloss: 0.045 * set.mirror / 33 * set.you / 60, coat, worn: set.worn / 100, wrapped: { none: 0, clear: 1, black: 2, colour: 2 }[snap.cover], seed: seeds.camera >>> 0,
    prints: set.prints / 100, crumbs: set.crumbs / 100, scratched: set.scratches / 100, filthy: set.film / 100,
  };
  let hurried = false;
  // The viewfinder: a tiny picture of what is in front of the lens, as the light it really is. The camera measures that and only then sets shutter and ISO.
  const finder = metered && target("finder", Math.min(96, Math.round(w * dense)), Math.round(Math.min(96, Math.round(w * dense)) * h / w), "R16UI"), glance = gain / 4, room16 = (3.2 * 0.999) ** 2;
  const inFinder = finder && { dense: finder.w / w, gain: glance, noisy: [0, 0], flaws: [0, 0, room16, 1e-5], shake: [0, 0] };
  const lookThrough = () => {
    const { w: fw, h: fh } = finder, dots = new Uint32Array(fw * fh * 4), sums = [];
    gl.bindFramebuffer(gl.FRAMEBUFFER, chip.frame); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, finder.t, 0);
    gl.pixelStorei(gl.PACK_ALIGNMENT, 1); gl.readPixels(0, 0, fw, fh, gl.RGBA_INTEGER, gl.UNSIGNED_INT, dots);
    const light = (x, y) => (dots[4 * (y * fw + x)] / (65535 / 3.2)) ** 2 / glance, x0 = Math.max(0, Math.floor(cx0 / w * fw / 2) * 2), y0 = Math.max(0, Math.floor(cy0 / h * fh / 2) * 2);
    for (let y = y0; y + 1 < fh - y0; y += 2) for (let x = x0; x + 1 < fw - x0; x += 2) sums.push(0.2126 * light(x, y) + 0.3576 * (light(x + 1, y) + light(x, y + 1)) + 0.0722 * light(x + 1, y + 1));
    // What is too bright counts as white only, however bright it is: a full dot can't tell. So it goes a little up and looks again, as in a real camera.
    let seen = sums.reduce((a, b) => a + b, 0) / sums.length;
    for (let i = 0; i < 12; i++) { expose(seen); const next = sums.reduce((a, b) => a + Math.min(b, 1 / gain), 0) / sums.length; if (Math.abs(next / seen - 1) < 0.01) break; seen = next; }
    expose(seen); settle(); Object.assign(seenBy, late());
    return seen;
  };
  if (finder && !traced) { run(`${own ? "SENSOR_OWN" : "SENSOR"}${edges ? "_EDGE" : ""}`, finder, tex, { ...seenBy, ...inFinder, jolt: [0, 0] }); lookThrough(); }
  if (traced) {
    // Everything in mm, the way the tracer has it: x down the phone, y to its right, z up from the table.
    const box = layerFlat.surface.solid, turned3 = ([x, y, z]) => [y, x, z], intoTrace = ([x, y, z]) => [(box[0] + box[2]) / 2 + y + front.off[1], (box[1] + box[3]) / 2 + x + front.off[0], box[4] + z], right = [cr * cy - sr * sy * sl, -sr * cl, cr * sy + sr * cy * sl], downwards = [sr * cy + cr * sy * sl, cr * cl, sr * sy - cr * cy * sl], eye3 = intoTrace(eyeAt);
    // How far off it is sharp follows from how unsharp the phone is and how wide this lens opens.
    const focusOnPhone = D * mm * middle / (hg * w * focusX + hi * h * focusY + 1), sharpAt = 1 / Math.max(1e-5, 1 / focusOnPhone - behindFocus * missed / (reach * D * mm)), farthest = 1 / (0.25 + (h / w) ** 2 / 4);
    const few = n => +n.toPrecision(snap.quick ? 2 : 5), glass = snap.lenses && own ? lensFor(snap.camera, own, { half: Math.hypot(w, h) / 2, zoom: Math.max(zoom, lens35), own35: lens35, away: few(sharpAt) }) : null;
    // The flash in the mirror of the glass is the one lamp bright enough. From how bright it makes what it lights: twice as far away, 4.5 % of it, summed over all the dots it covers.
    const stray = () => glass && !snap.quick && burst && lit?.spot[3] > 0 ? strayLight({ ...glass, pitch: glass.pitch / dense }, dotsOf.w, dotsOf.h, { x: (lit.spot[0] - w / 2) * dense, y: (lit.spot[1] - h / 2) * dense, light: [0.9, 1, 1.12].map(n => n * 0.045 * Math.PI / 4 * burst * lit.spot[3] * (zoom * dense) ** 2) }, COATED(own.from), { pause: () => new Promise(done => setTimeout(done)) }).catch(() => null) : null;
    const used = Object.fromEntries(["screen", "glow", "front", "surface", "sharper", "room", "cracks", "pieces", "scratches"].map(name => [name, tex[name]])), { name: _, uWet: _2, ...layerMaps } = placeLayer(layerHere, snap.layer || {}), soaks = layerHere.surface.wet ? 1 : 0;
    used.stuck = stuckTogether(`${grime.name} ${grime.foilName || ""} ${soaks ? layerHere.name : ""}`, grime.made, grime.made.film, layerHere.surface);
    const going = part => { if (!snap.quick) news({ step: "trace", part, text: `${Math.round(part * 100)}%${part < 0.5 ? ", everywhere once" : ", again where it is still grainy"}`, detail: [`${dotsOf.w} × ${dotsOf.h} dots`] }); };
    const maps = { ...used, ...layerMaps, ...(edges && { strips: tex.strips, hand: tex.hand }) }, traceValues = () => ({ ...(glass && { glass: glass.packed ||= packLens(glass), glassNow: [glass.surfaces.length, glass.sensor, glass.end, glass.pupil], glassMost: glass.most }), soaked: soaks, handWide: holds.wide, ...onTable,
      ...(edges && { knobs: knobsOf(strips, front.size, rim, high3, outCurve), outCurve, finish: seenBy.finish, curveDeep: high3, uDry: snap.layer ? 0 : 1, fist: seenBy.fist, uBow: rim || snap.layer ? 0 : bowOf(phone, face.canvas, face.at) }),
      ...layerValues(layerHere, snap.layer), uPhone: [round + rim, 0, 0, 0], more: rim, worn: set.worn / 100, fabric: FABRICS.includes(snap.surface) ? 1 : 0, wrapped: seenBy.wrapped, coat, uGround: held ? 0 : 1, uHeld: held ? 1 : 0, uSeed: seeds.camera % 65536,
      size: [w, h], H0: seenBy.H0, H1: seenBy.H1, H2: seenBy.H2, eye: eye3, camR: turned3(right), camU: turned3(downwards.map(n => -n)), camF: turned3([sy * cl, -sl, -cy * cl]), lensNow: [wide2 / 2, sharpAt], poorly: 0.12 * unit + poor, cornerly: (leaves.corner ?? 0.12) * unit, farthest, apart: own ? seenBy.apart : [0, -0.0011 / farthest, 0, 0.0011 / farthest], shake: [sx, sy2], foc: zoom, per, bend, dense, mm: [mm, 0],
      body: seenBy.body, off: front.off, frontAt: face.at, layers: [thick, glassy, below, 0], black: [blackX, blackY], shown: seenBy.shown, px: seenBy.px, hole: seenBy.hole, flank: seenBy.flank, fine: set.waves / 50, band: seenBy.band,
      optic: seenBy.optic, dotWide: seenBy.dotWide, dotTall: seenBy.dotTall, taker: [metered && set.you > 0 ? set.you / 60 : 0, B.ray], around, ...(allRound && { panes: new Float32Array(PLACES[allRound[0]].panes), glows: new Float32Array(PLACES[allRound[0]].glows.flatMap((n, i) => i % 3 === 2 ? [n, 0] : [n])) }), reflects: set.mirror / 33, heldAt, itsLamp, swipes, ghost: own?.ghost || [0, 0, 0], spot: seenBy.spot, flashForm: seenBy.flashForm || [0, 0, 0, 0], rays: seenBy.rays, oled, side: seenBy.side, lean: seenBy.lean, uLit: lamp.map(n => n * ambient), uRoomLight: [1, 1, 1].map(n => n * ambient * set.mirror / 33), roomTop: pictured.top, roomAt: seenBy.roomAt, flip: seenBy.flip, spill, lampDir: turned3([0.866 * Math.cos(toward), 0.866 * Math.sin(toward), 0.5]), burst,
      flashAt: lit ? intoTrace(lit.from3) : eye3.map((n, i) => n + 10 * turned3(right)[i] - 7 * turned3(downwards)[i]), // a chosen camera has it where it really is
      lie: [Math.cos(lying), Math.sin(lying), 0], slid: seenBy.slid, broad: seenBy.broad, rough: seenBy.rough, whole: seenBy.whole, surfaceTop: seenBy.surfaceTop, warmth: seenBy.warmth, roll: [cr, sr], behind: seenBy.behind,
      moved: seenBy.moved, prints: seenBy.prints, crumbs: seenBy.crumbs, scratched: seenBy.scratched, filthy: seenBy.filthy, uBroken: broken ? 1 : 0, uFilmed: set.film > 0 ? 1 : 0,
      gain, noisy: [read, shot], flaws: seenBy.flaws, seed: seenBy.seed, upright: own ? 1 : 0, faults: own ? seenBy.faults : [farthest, 0.32, 0], tinted: own ? seenBy.tinted : [0, 0, 0], shading: own ? seenBy.shading : [1, 1, 1],
    });
    if (finder) { await traceSensor(finder, maps, { ...traceValues(), ...inFinder }, 6, { quick: true }); lookThrough(); }
    ({ hurried } = await traceSensor(dotsOf, maps, { ...traceValues(), stray: stray() }, snap.quick ? touch ? RAYS.dragPhone : RAYS.drag : (whole ? 2 : 1) * (touch ? RAYS.phone : RAYS.photo), { quick: Boolean(snap.quick), patient: Boolean(snap.patient), going }));
    if (!whole) run("DEVELOP", a, { from: dotsOf.t }, { white, full, dense, offset: [0, 0] });
  } else if (whole) await inStrips(edges ? "SENSOR_OWN_EDGE" : "SENSOR_OWN", dotsOf, tex, seenBy);
  else {
    run(`${own ? "SENSOR_OWN" : "SENSOR"}${edges ? "_EDGE" : ""}`, dotsOf, tex, seenBy);
    run("DEVELOP", a, { from: dotsOf.t }, { white, full, dense, offset: [0, 0] });
  }
  if (whole) run("BLOOM", s1, { from: dotsOf.t }, { white, full, dense, block }); else run("SMALL", s1, { from: a.t });
  run("SPREAD", s2, { from: s1.t }, { way: [1, 0], wide: 1.2 }); run("SPREAD", s3, { from: s2.t }, { way: [0, 1], wide: 1.2 });
  run("SPREAD", s2, { from: s1.t }, { way: [1, 0], wide: 6.1 }); run("SPREAD", s4, { from: s2.t }, { way: [0, 1], wide: 6.1 });
  const steps = film ? Math.log2(film.iso / own.iso[0]) : 0, kept0 = camera.flattens?.[3] ? clamp(camera.flattens[2] - camera.flattens[3] * steps, 0.05, 1) : camera.flattens?.[2] ?? 0.18; // how much stays unsmoothed, less with every doubling of the ISO
  const bloom = [0.018 + 0.03 * bad, 0.022 + 0.05 * bad], limit = [clamp(Math.sqrt(read + shot * 0.12) * 0.95 * camera.smear, 0.008, camera.flattens?.[0] ?? 0.117), Math.max(0.001, camera.flattens?.[1] ?? (gain > 2 ? 6 : 3.4)) /* 0 divided by 0 made the Nokia's photos green on some graphics chips */, 1 - kept0, kept0];
  const sharpen = { much: [camera.sharp * (camera.softens && film ? (film.iso / own.iso[0]) ** -camera.softens : 1), camera.color], halo: camera.halo || [0.147, 0.147], ...(camera.grain && film && { grain: [camera.grain[0] / 255 * 2 ** (camera.grain[1] * Math.max(0, steps)), 0, 0, seeds.camera % 65521] }) };
  const lift = mode ? LIFTS[mode] : 1;
  const knit = camera.knit ? camera.knit[0] + camera.knit[1] * Math.max(0, steps) : 0;
  const specks = camera.specks ? clamp(steps * camera.specks, 0, 1) : 0; // lone dots it takes away as the ISO rises
  const blotted = camera.calms && film ? clamp(camera.calms.length ? camera.calms[0] + steps * camera.calms[1] : steps * camera.calms, 0, 1) : 0, blots = blotted && [camera.calms[2] || 0.06, blotted, clamp((camera.calms[3] || 0) * steps, 0, 1)]; // colour noise it takes away as the ISO rises
  if (!whole) {
    run(own ? "TONE_OWN" : "TONE", b, { from: a.t, near: s3.t, wide: s4.t }, { bloom, offset: [0, 0], block: 20, ...(own && { lift }) });
    run(own ? "CLEAN_OWN" : "CLEAN", a, { from: b.t }, { limit, stride: 1, ...(own && { knit, specks }) });
    let one = a, two = b;
    if (own && camera.twice) { run("CLEAN_OWN", two, { from: one.t }, { limit: [limit[0] * camera.twice, ...limit.slice(1)], stride: 2, knit: 0, specks: 0 }); [one, two] = [two, one]; }
    if (blots) { run("CALM", two, { from: one.t }, { stride: 2, blots: blots.slice(0, 2) }); [one, two] = [two, one]; }
    if (blots?.[2]) { run("CALM", two, { from: one.t }, { stride: 5, blots: [blots[0], blots[2]] }); [one, two] = [two, one]; }
    run(sharpen.grain ? "SHARPEN_OWN" : "SHARPEN", null, { from: one.t }, { ...sharpen, offset: [0, 0], tall: h });
  }
  if (gl.isContextLost()) throw new Error("The graphics chip ran out of memory. Try again.");
  // A careless crop takes a different bit off every side.
  const cut = dice(seeds.angle ^ 0x1f83d9ab), most = set.trim / 100, [l, r, t, b2] = [0.17, 0.17, 0.2, 0.24].map(n => most * n * cut() ** 0.7);
  let pixels = null;
  if (whole) pixels = await develop({ w, h, dense, block, white, full, bloom, limit, twice: camera.twice, knit, blots, specks, lift, sharpen, raw: dotsOf, near: s3, wide: s4, out: [size.w, size.h].map(n => Math.round(n * Math.min(1, kept.times * whole))), times: Math.max(1, kept.times * whole), from: [cx0, cy0], cut: [l, r, t, b2] });
  else {
    const into = snap.into || canvas;
    into.width = Math.round(cw * (1 - l - r));
    into.height = Math.round(ch * (1 - t - b2));
    into.getContext("2d").drawImage(chip.canvas, -Math.round(cx0 + cw * l), -Math.round(cy0 + ch * t));
  }
  chipRest = setTimeout(restChip, 15000); // phones need the memory
  // For whoever aims the camera: how far it is, in cm, and what is at a point of the picture (both from 0 to 1).
  const uncut = (x, y) => [(cx0 + cw * (l + x * (1 - l - r))) / w, (cy0 + ch * (t + y * (1 - t - b2))) / h];
  const fence = snap.quick && gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (fence) gl.flush();
  const drawnNow = () => { if (gl.isContextLost()) return true; const now = gl.clientWaitSync(fence, 0, 0) !== gl.TIMEOUT_EXPIRED; if (now) gl.deleteSync(fence); return now; };
  // Places on the glass, in mm from its upper left corner, and where they are in the picture.
  const { hits = null } = broken ? broken.made : {}, look = lookFrom(D), part2 = (x, y) => [((x - cx0) / cw - l) / (1 - l - r), ((y - cy0) / ch - t) / (1 - t - b2)];
  const toPicture = (x, y) => { const [u, v] = look((x - bw / 2 - front.off[0]) / mm, (y - bh / 2 - front.off[1]) / mm); return part2(u * zoom + left, v * zoom + up); };
  const toGlass = (x, y) => { const [cx, cy2] = uncut(x, y), [X, Y] = see(cx * w, cy2 * h); return [(X - W / 2) * mm + bw / 2 + front.off[0], (Y - H / 2) * mm + bh / 2 + front.off[1]]; };
  return { hurried, pixels, film, gain, scene, spot: lit && [lit.spot[0] / w * 100, lit.spot[1] / h * 100, lit.spot[3]], fired: burst > 0, bias: set.expose / 40, drawnNow, hits, toPicture, toGlass, bw, bh, foil: grime.made.about, lamp: lampNow, room: roomNow, paint: paintNow, keysLit, coat, glow: Math.round(glowNow * 100), dead: broken ? [broken.made.hits[0][0] / bw * 100, broken.made.hits[0][1] / bh * 100] : [95, 35], cm: D * mm / 10, usual: usual * mm / 10, uncut, onPhone: (x, y) => { const [cx, cy2] = uncut(x, y), [X, Y] = see(cx * w, cy2 * h); return Math.abs((X - W / 2) * mm) < bw / 2 + 2 && Math.abs((Y - H / 2) * mm) < bh / 2 + 2; } };
}
