"use strict";

// Scribbles over messages, faces and names, drawn like the pens people had for it. Colours, widths and
// the way each line is put down come from the apps themselves (see CREDITS.md).

const PEN_FROM = new Date(2014, 9, 1);        // drawing on photos came to Messenger
const RAINBOW_FROM = new Date(2017, 10, 15);  // the first version seen with the rainbow brush

const RAINBOW_SLIDER = Array.from({ length: 12 }, (_, i) => `hsl(${i * 30} 100% 50%)`);
const MESSENGER_COLORS = ["#ffffff", "#000000", "#0084ff", "#19f1ce", "#ffff00", "#f13525", "#ff6c56", "#ff4186", "#773aff", "#121ca8", "#3bd1ff", "#bbff00", "#5ad539", "#ff9b21"];

// The phones' own screenshot editors. The first colour is the one already chosen when it opens. Widths in dp, or px of the picture.
const MARKUP = { colors: ["#00b0ff", "#000000", "#ff5252", "#ffc400", "#00e676", "#d500f9", "#fafafa"], dp: [8] };
const PHONE_PENS = {
  galaxyS8: { colors: ["#0338d0"], px: [10] },
  oneui: { colors: ["#ff2e1f", "#ffd015", "#64c60b", "#0289fe", "#de35ff", "#000000"], px: [10] },
  galaxyS24: { colors: ["#1447ff", "#ff3636", "#ffcb30", "#f7eb00", "#2febd2", "#3396ff", "#9933ff", "#252525"], px: [40, 10] },
  redmi: { colors: ["#ff7427", "#ff2f2f", "#0072ff", "#fa21fa", "#ffc000", "#2aea2a", "#0bdfff"], dp: [4.333, 13.333] },
  pixel3: MARKUP, pixel6: MARKUP, pixel8: MARKUP,
};

const SCRIBBLES = { rainbow: "Messenger's rainbow", messenger: "Messenger, one colour", phone: "The phone's own pen" };
const scribblesFor = (phone, time) => [
  ...(time >= RAINBOW_FROM ? ["rainbow"] : []),
  ...(time >= PEN_FROM ? ["messenger"] : []),
  ...(PHONE_PENS[phone] ? ["phone"] : []),
];

function scribbleFor({ roll, rainbowRoll, penRoll, seed }, phone, time, wanted) {
  const all = scribblesFor(phone, time), others = all.filter(id => id !== "rainbow");
  let kind = null;
  if (wanted !== undefined) kind = all.includes(wanted) ? wanted : null;
  else if (roll < settings.scribbleChance) {
    kind = all.includes("rainbow") && rainbowRoll < settings.rainbowChance ? "rainbow" : others[Math.floor(penRoll * others.length)] || null;
  }
  return kind && { kind, seed };
}

// Always the same numbers for the same seed, so a screenshot keeps its scribble when something else changes.
function seeded(seed) {
  return () => {
    seed = seed + 0x6d2b79f5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// What is on the screenshot that somebody might want to hide: filled in while it is being drawn.
let spots = [];
const spot = (kind, x, y, w, h, round = false) => { spots.push({ kind, x, y, w, h, round }); };
const canScribble = view => Boolean(view.chat || view.banner || view.facebook || ["messenger", "instagram", "story", "whatsapp"].includes(view.frame?.id) || view.frame?.id === "snapchat" && view.frame.app.bar || view.frame?.id === "twitter" && view.time < new Date("2014-01-01"));

function penFor({ phone, time, chat }, kind, random) {
  const { wide = 360, tall, screen } = PHONES[phone], dp = OUT_W / wide;
  const weighted = (list, first) => random() < first ? list[0] : list[Math.floor(random() * list.length)];
  // The brush puts its dots 3 of the phone's own pixels apart, so phones with fewer pixels have a longer rainbow.
  if (kind === "rainbow") return { rainbow: true, width: weighted([12, 6, 18, 28], 0.6) * dp, gap: 3 * (tall ? tall / screen : 1) };
  if (kind === "phone") {
    const pen = PHONE_PENS[phone], color = weighted(pen.colors, 0.5);
    return { color, width: pen.px ? weighted(pen.px, 0.5) : weighted(pen.dp, 0.4) * dp };
  }
  if (time < RAINBOW_FROM) return { color: random() < 0.55 && !chat?.message ? "#0084ff" : RAINBOW_SLIDER[Math.floor(random() * 6)], // blue would not show on a blue message
    width: (random() < 0.6 ? 12 : 6 + random() * 20) * dp };
  return { color: random() < 0.3 ? "#000000" : MESSENGER_COLORS.filter(color => color !== "#0084ff" || !chat?.message)[Math.floor(random() * 13)],
    width: weighted([12, 6, 18, 28], 0.6) * dp };
}

// Where a finger goes to rub something out: the points a touch screen would report, sparse where it moves fast.
function rub({ x, y, w, h, round }, width, random) {
  const jitter = size => (random() - 0.5) * size, turns = [], loops = random() < 0.25;
  const spill = width * 0.25, left = x - spill, right = x + w + spill, cy = y + h / 2;
  const reach = at => { // half the height to cover there
    const half = Math.max(h / 2 - width * 0.3, width * 0.2);
    if (!round) return half;
    const off = Math.min(1, Math.abs(at - x - w / 2) / (w / 2 + spill));
    return Math.max(half * Math.sqrt(1 - off * off), width * 0.15);
  };
  if (!round && !loops && h < width * 2.4 && w > h * 2 && random() < 0.6) {
    // To and fro along the line.
    const rows = Math.max(2, Math.ceil(h / width / 0.8)) + (random() < 0.4 ? 1 : 0), half = reach(x);
    for (let i = 0; i <= rows; i++) {
      const at = cy - half + 2 * half * i / rows;
      turns.push([(i % 2 ? right : left) + jitter(width * 1.2), at + jitter(width * 0.35)]);
    }
  } else {
    const pitch = width * (loops ? 0.5 : 0.42 + random() * 0.3), lean = Math.min(h * 0.35, width) * (random() < 0.8 ? 1 : -1);
    let up = random() < 0.5, pace = 1;
    for (let at = left; at <= right + pitch; at += pitch * pace) {
      pace = Math.max(0.6, Math.min(1.6, pace + jitter(0.7))); // now closer together, now further apart
      const half = reach(at), way = up ? -1 : 1;
      if (loops) turns.push([at - width * 0.7 * way, cy + jitter(half * 0.3)]);
      turns.push([at - way * lean / 2 + jitter(width * 0.2), cy + way * half + jitter(width * 0.5 + half * 0.35)]);
      up = !up;
    }
  }
  // Round corners between the turns; the finger is slowest where it turns.
  const points = [turns[0]], step = 34 + random() * 22;
  for (let i = 0; i < turns.length - 1; i++) {
    const [a, b, c, d] = [turns[i - 1] || turns[i], turns[i], turns[i + 1], turns[i + 2] || turns[i + 1]];
    const n = Math.max(3, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let j = 1; j <= n; j++) {
      const t = (1 - Math.cos(Math.PI * j / n)) / 2;
      points.push([0, 1].map(axis => (2 * b[axis] + (c[axis] - a[axis]) * t + (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * t * t
        + (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * t ** 3) / 2));
    }
  }
  return points;
}

// Messenger's RainbowBrush: a round dot at every third pixel from one touch to the next. The first is red,
// and each one after it is a degree further round the colour wheel.
function rainbowLine(ctx, points, { width, gap }) {
  let hue = 0;
  const dot = (x, y) => {
    ctx.fillStyle = `hsl(${hue} 100% 50%)`;
    ctx.beginPath();
    ctx.arc(x, y, width / 2, 0, Math.PI * 2);
    ctx.fill();
    hue = (hue + 1) % 360;
  };
  for (let i = 1; i < points.length; i++) {
    const [[x, y], [toX, toY]] = [points[i - 1], points[i]], n = Math.floor(Math.hypot(toX - x, toY - y) / gap);
    dot(x, y);
    for (let j = 0; j < n; j++) dot(x + (toX - x) * j / n, y + (toY - y) * j / n);
  }
}

// The other pens: one line with round ends, curved from the middle of one step to the middle of the next.
function plainLine(ctx, points, { width, color }) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1], [toX, toY] = points[i];
    ctx.quadraticCurveTo(x, y, (x + toX) / 2, (y + toY) / 2);
  }
  ctx.lineTo(...points[points.length - 1]);
  ctx.stroke();
}

function drawScribble(canvas, view) {
  if (!view.scribble || !spots.length) return;
  const random = seeded(view.scribble.seed), pen = penFor(view, view.scribble.kind, random), ctx = canvas.getContext("2d");
  const weights = { message: 5, face: 3, name: 2, caption: 2 }, order = random();
  // One thing to hide, or sometimes everything of that message.
  let hide = spots;
  if (random() > 0.3) {
    let left = order * spots.reduce((sum, { kind }) => sum + weights[kind], 0);
    hide = [spots.find(({ kind }) => (left -= weights[kind]) < 0) || spots[0]];
  } else if (spots.some(({ kind }) => kind === "message")) hide = spots.filter(({ kind }) => kind !== "caption");
  ctx.save();
  for (const place of hide) (pen.rainbow ? rainbowLine : plainLine)(ctx, rub(place, pen.width, random), pen);
  ctx.restore();
}
