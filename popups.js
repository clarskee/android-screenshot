// Things that pop up over the screen: the volume panel and a Messenger notification.
// Sizes (dp), colours and positions come from each phone's own system files, see CREDITS.md.

// These volume panels hang from the top edge, where they would cover a notification.
const SIDE_PANELS = ["redmi", "p40lite", "pixel3", "pixel6", "pixel8", "galaxyS24"];
const volumeSteps = phone => PHONES[phone].era === "2.3" || /^(nexus|huawei|lgG2|pixel2|galaxyS3)/.test(phone) ? 7 : 15;
const hasBanners = phone => !["2.3", "4", "4.4"].includes(PHONES[phone].era);

// Drawing in dp.
function popupPen(ctx, view) {
  const k = OUT_W / (PHONES[view.phone].wide || 360);
  const pen = {
    k,
    // Text by the top of its line, where Android puts it. Returns its width.
    text(text, x, top, size, color, { weight = 400, align = "left", room } = {}) {
      ctx.font = `${weight} ${size * k}px ${view.font}`;
      ctx.textAlign = "left";
      ctx.fillStyle = color;
      const measure = line => richText(ctx, view, line, size * k);
      const line = room ? shorten(measure, text, room * k) : text, w = measure(line);
      richText(ctx, view, line, size * k, x * k - (align === "right" ? w : align === "center" ? w / 2 : 0), (top + size * 1.056) * k, color);
      if (text === view.banner?.name) spot("name", x * k, top * k, w, size * 1.327 * k);
      else if (text === view.banner?.message) spot("message", x * k, top * k, w, size * 1.327 * k);
      return w / k;
    },
    wide(text, size, weight = 400) {
      ctx.font = `${weight} ${size * k}px ${view.font}`;
      return richText(ctx, view, text, size * k) / k;
    },
    // Text cut into at most `most` lines; the last one is shortened.
    lines(text, size, room, most, weight = 400) {
      ctx.font = `${weight} ${size * k}px ${view.font}`;
      const measure = line => richText(ctx, view, line, size * k) / k, all = wrap(measure, text, room);
      return (all.length > most ? [...all.slice(0, most - 1), all.slice(most - 1).join(" ")] : all).map(line => shorten(measure, line, room));
    },
    icon(asset, x, y, w = asset.w, tint = null) {
      ctx.drawImage(recolour(asset, tint, Boolean(tint)), x * k, y * k, w * k, asset.h * w / asset.w * k);
    },
    middle(asset, cx, cy, tint, size = asset.w) {
      pen.icon(asset, cx - size / 2, cy - asset.h * size / asset.w / 2, size, tint);
    },
    // A box with rounded corners: r is one radius, or [top, bottom]. Its shadow falls from above.
    box(x, y, w, h, r, color, shadow = 0) {
      const [a, b = a] = [r].flat().map(n => Math.min(n, w / 2, h / 2) * k), path = new Path2D();
      const left = Math.round(x * k), top = Math.round(y * k), right = Math.round((x + w) * k), bottom = Math.round((y + h) * k);
      path.moveTo(left + a, top);
      path.arcTo(right, top, right, bottom, a);
      path.arcTo(right, bottom, left, bottom, b);
      path.arcTo(left, bottom, left, top, b);
      path.arcTo(left, top, right, top, a);
      path.closePath();
      if (shadow && !card) card = { x, y, w, h, r, color, shadow };
      ctx.save();
      if (shadow) {
        ctx.save();
        const outside = new Path2D(); // so that nothing darkens a see-through box
        outside.rect(-99, -99, 9999, 9999);
        outside.addPath(path);
        ctx.clip(outside, "evenodd");
        ctx.shadowColor = "rgba(0,0,0,.3)";
        ctx.shadowBlur = shadow * 1.3 * k;
        ctx.shadowOffsetY = shadow * 0.4 * k;
        ctx.fillStyle = "#000";
        ctx.fill(path);
        ctx.restore();
      }
      ctx.fillStyle = color;
      ctx.fill(path);
      ctx.restore();
      return path;
    },
    // What is behind a frosted panel, blurred by shrinking and stretching it (Safari has no canvas blur).
    frost(path, x, y, w, h, spread) {
      const near = spread * 2, [X, Y, W, H] = [x - near, y - near, w + 2 * near, h + 2 * near].map(n => n * k);
      let from = ctx.canvas, box = [X, Y, W, H];
      for (const size of [spread / 2, spread]) {
        const [small, s] = newCanvas(Math.max(2, Math.round((w + 2 * near) / size)), Math.max(2, Math.round((h + 2 * near) / size)));
        s.drawImage(from, ...box, 0, 0, small.width, small.height);
        from = small;
        box = [0, 0, small.width, small.height];
      }
      ctx.save();
      ctx.clip(path);
      ctx.drawImage(from, ...box, X, Y, W, H);
      ctx.restore();
    },
    patch(asset, x, y, w, h) {
      drawPatch(ctx, asset, asset.stretch, x * k, y * k, w * k, h * k, k);
    },
    dot(cx, cy, r, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx * k, cy * k, r * k, 0, Math.PI * 2);
      ctx.fill();
    },
    line(x1, x2, cy, level, thick, back, color, knob) {
      const at = x1 + (x2 - x1) * level;
      pen.box(x1, cy - thick / 2, x2 - x1, thick, 0, back);
      if (level) pen.box(x1, cy - thick / 2, at - x1, thick, 0, color);
      if (knob) pen.dot(at, cy, knob, color);
      return at;
    },
    pole(cx, y1, y2, level, thick, back, color, knob) { // the same, standing up
      const at = y2 - (y2 - y1) * level;
      pen.box(cx - thick / 2, y1, thick, y2 - y1, thick / 2, back);
      if (level) pen.box(cx - thick / 2, at, thick, y2 - at, thick / 2, color);
      if (knob) pen.dot(cx, at, knob, color);
      return at;
    },
  };
  return pen;
}

// ---------- how notifications come in ----------

let card = null; // the first box with a shadow: the notification itself

// A curve like CSS cubic-bezier, from [x0, y0] to [x3, y3].
const curve = (x1, y1, x2, y2, [x0, y0] = [0, 0], [x3, y3] = [1, 1]) => x => {
  const at = (t, a, b, c, d) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
  let low = 0, high = 1;
  for (let i = 0; i < 30; i++) {
    const t = (low + high) / 2;
    if (at(t, x0, x1, x2, x3) < x) low = t;
    else high = t;
  }
  return at(low, y0, y1, y2, y3);
};
const FAST_OUT_SLOW_IN = curve(0.4, 0, 0.2, 1), SLOW_OUT_FAST_IN = curve(0.8, 0, 0.6, 1), LINEAR_OUT_SLOW_IN = curve(0, 0, 0.2, 1), ALPHA_IN = curve(0.4, 0, 1, 1);
const slowing = t => 1 - (1 - t) ** 2;
const overshoot = t => (t - 1) ** 2 * (3 * (t - 1) + 2) + 1;
// Android 6 to 8: past its place, back too far, and home.
const BOUNCE = [curve(0.45, 0, 0.4, 1.125, [0, 0], [0.5, 1.125]), curve(0.62, 1.125, 0.56, 0.975, [0.5, 1.125], [0.8, 0.975]), curve(0.88, 0.975, 0.84, 1, [0.8, 0.975], [1, 1])];
const bounce = t => BOUNCE[t < 0.5 ? 0 : t < 0.8 ? 1 : 2](t);
const spring = t => t >= 1 ? 1 : 1.4 * 2 ** (-10 * t) * Math.sin((t - Math.asin(1 / 1.4) / Math.PI) * Math.PI) + 1; // Xiaomi's

// `ms`: how long it takes. window: the whole window comes down and fades in. drop: the card falls from above the
// screen. grow: it opens from its icon. unroll: it opens downwards.
const slideWindow = { kind: "window", ms: 200 };
const slideDrop = { kind: "drop", ms: 650, ease: bounce };
const slideGrow = { kind: "grow", ms: 275, from: 16 };
const slideUnroll = { kind: "unroll", ms: 400 };
const SLIDES = {
  nexus5lollipop: slideWindow, galaxyS4: slideWindow, lgG2: slideWindow, huawei: slideWindow, huaweiDual: slideWindow,
  nexus5x: slideDrop, galaxyS6: slideDrop, galaxyS8: slideDrop, pixel2: slideDrop, redmi: { ...slideDrop, ms: 500, ease: spring },
  pixel3: slideGrow, p40lite: slideGrow, oneui: { ...slideGrow, ms: 350, from: 24 },
  pixel6: slideUnroll, pixel8: slideUnroll, galaxyS24: slideUnroll,
};
// The top of the screen gets darker behind a notification, only on these. On Android 5 it is a part of the same window.
const SHADED = ["nexus5lollipop", "galaxyS4", "lgG2", "nexus5x", "pixel2"], SHADE = 250;
const OWN_CALLS = ["galaxyS8", "oneui", "galaxyS24"]; // calls in a window of the phone app, not a notification

const hasNotice = view => Boolean(view.banner || view.rcb || (view.call != null && !OWN_CALLS.includes(view.phone))
  || (view.low && LOW_BATTERY[view.phone] === "top") || (view.lastShot && LAST_SHOT[view.phone] === "top"));

// Where the notification is `ms` after it started, and how much of it can be seen.
function slideAt({ kind, ms: length, ease, from }, { x, y, w, h }, ms, tall) {
  const t = Math.min(1, ms / length);
  if (kind === "window") {
    const move = -tall / 2 * (1 - overshoot(t)), alpha = slowing(t);
    return { move, alpha, seen: Math.max(0, Math.min(1, (y + h + move) / h)) * alpha };
  }
  if (kind === "drop") {
    const move = -(h + y) * (1 - ease(t));
    return { move, alpha: 1, seen: Math.min(1, (y + h + move) / h) };
  }
  if (kind === "unroll") {
    const open = FAST_OUT_SLOW_IN(t);
    return { box: [x, y, w, h * open], alpha: ALPHA_IN(Math.max(0, t - 0.4) / 0.6), seen: open };
  }
  const narrow = SLOW_OUT_FAST_IN(Math.min(1, (1 - t) / 0.8)), short = SLOW_OUT_FAST_IN(1 - t), top = short * h * 0.1;
  const open = [x + from * narrow, y + top, w * (0.05 + 0.95 * (1 - narrow)), h * (1 - short) + top * short - top];
  return { box: open, alpha: LINEAR_OUT_SLOW_IN(t), seen: open[2] * open[3] / (w * h) };
}

function drawShade(ctx, k, strength = 1) {
  const shade = ctx.createLinearGradient(0, 0, 0, SHADE * k);
  shade.addColorStop(0, `rgba(0,0,0,${strength / 3})`); // #55000000
  shade.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, OUT_W, SHADE * k);
}

const screenScale = view => OUT_W / (PHONES[view.phone].wide || 360);
const shadesWindow = view => SLIDES[view.phone].kind === "window" && SHADED.includes(view.phone);

// Android 7 and 8 darken what is under the status bar, so this comes before it. It takes 220 ms.
function drawShadeBelowBar(ctx, view) {
  if (!SHADED.includes(view.phone) || shadesWindow(view) || !hasNotice(view)) return;
  if (ctx.canvas.height < 300 * screenScale(view) && !view.banner && view.call == null && !view.rcb) return; // see drawExtras
  drawShade(ctx, screenScale(view), view.slide == null ? 1 : slowing(Math.min(1, slideTime(view, { x: 0, y: 0, w: 1, h: 1 }) / 220)));
}

// One of the frames (60 in a second) in which only a part of it is there.
function slideTime(view, box) {
  const slide = SLIDES[view.phone], tall = SHADED.includes(view.phone) ? SHADE : box.h, times = [];
  for (let ms = 1000 / 60; ms < slide.ms; ms += 1000 / 60) {
    const { seen } = slideAt(slide, box, ms, tall);
    if (seen > 0.9) break;
    if (seen > 0.2) times.push(ms);
  }
  return times[Math.min(times.length - 1, Math.floor(view.slide * times.length))];
}

// Draws a notification with `paint`, in its place or still on its way there.
function drawNotice(ctx, view, paint) {
  const k = screenScale(view), before = spots.length;
  if (view.slide == null) {
    if (shadesWindow(view)) drawShade(ctx, k);
    return paint(ctx);
  }
  const [layer, on] = newCanvas(OUT_W, ctx.canvas.height);
  card = null;
  if (shadesWindow(view)) drawShade(on, k);
  paint(on);
  const { x, y, w, h, r, color, shadow } = card, tall = SHADED.includes(view.phone) ? SHADE : h;
  const { move = 0, box, alpha } = slideAt(SLIDES[view.phone], card, slideTime(view, card), tall);
  ctx.save();
  if (box) {
    const inside = popupPen(ctx, view).box(...box, r, color, shadow);
    ctx.clip(inside);
  }
  ctx.globalAlpha = alpha;
  ctx.drawImage(layer, 0, Math.round(move * k));
  layer.width = layer.height = 0;
  ctx.restore();
  // Only what can be read is worth scribbling over.
  const [left, top, right, bottom] = box ? [box[0], box[1], box[0] + box[2], box[1] + box[3]].map(n => n * k) : [0, 0, OUT_W, Infinity];
  const seen = spots.splice(before).map(spot => ({ ...spot, y: spot.y + move * k }));
  spots.push(...seen.filter(spot => alpha > 0.4 && spot.y >= top && spot.y + spot.h <= bottom && spot.x >= left && spot.x + spot.w / 2 <= right));
}

// Drawn last, over everything. A picture cut to a short strip has no room for them.
function drawPopups(ctx, view, top, height) {
  const tall = height * (PHONES[view.phone].wide || 360) / OUT_W;
  if (view.banner) drawNotice(ctx, view, on => drawBanner(on, view, top));
  if (view.call != null || view.rcb) drawAlerts(ctx, view, top);
  if (view.volume != null && tall > (SIDE_PANELS.includes(view.phone) ? 420 : 240)) drawVolume(ctx, view, top, height);
  if (view.toast || view.low || view.lastShot) drawExtras(ctx, view, top, height);
  if (view.tint) drawTint(ctx);
}

// ---------- volume ----------

// Android 4: a dark box across the screen, 80 dp below the bar.
function holoPanel(pen, { level, wide, bar }, name) {
  const part = id => POPUPS[`${name}_${id}`], y = bar + 80, h = 112, cy = y + h / 2;
  pen.patch(part("bg"), 0, y, wide, h);
  pen.icon(part("ring"), 24, cy - 16);
  const x1 = 88, x2 = wide - 40;
  pen.patch(part("track"), x1, cy - 6, x2 - x1, 12);
  if (level) pen.patch(part("fill"), x1, cy - 6, (x2 - x1) * level, 12);
  pen.middle(part("thumb"), x1 + (x2 - x1) * level, cy);
}

// Android 7 and 8: a strip at the top edge, over the status bar.
function stripPanel(pen, { level, wide }, { bg, icon, ring, accent, track }) {
  pen.box(0, 0, wide, 8 + 48 + 9.4, 0, bg, 4);
  const cy = 8 + 24;
  pen.middle(ring, 4 + 24, cy, icon);
  pen.line(4 + 48 + 12, wide - 48 - 16, cy, level, 2, track, accent, 6);
  pen.middle(POPUPS.n_expand, wide - 2 - 24, cy, icon);
}

// Galaxy S6 and S8.
function touchWizPanel(pen, { level, wide }, { ring, expand, active, x1, x2 }) {
  const row = 10 + 12 + 15 * 1.327;
  pen.box(0, 0, wide, row + 32 + 16, 0, "#fafafa", 5);
  pen.text("Dzwonek", 24, 16, 15, "#252525");
  pen.middle(ring, 40, row + 16, "#919799");
  pen.line(x1, x2, row + 16, level, 2, "#c2cbce", active, 8.5);
  pen.middle(expand, wide - 32, 26, "#919799");
}

// Android 12 and later, in the colours of the default wallpaper.
function pillPanel(pen, { level, wide, tall, dark }, ring, media) {
  const surface = dark ? "#191c1e" : "#fcfcff", accent = dark ? "#c1e8ff" : "#00668b", on = dark ? "#191c1e" : "#f0f0f3";
  const w = 56, h = 56 + 206 + 49, x = wide - 8 - w, y = (tall - h - 64) / 2, cx = x + w / 2, bottom = y + 63 + 192;
  pen.box(x, y, w, h, 28, surface, 5);
  pen.dot(cx, y + 28, 21, accent);
  pen.middle(ring, cx, y + 28, on);
  pen.box(cx - 2, bottom - 192 + 22, 4, 192 - 44, 2, dark ? "#9aaebb" : "#4e616c");
  const fill = 42 + (192 - 42) * level;
  pen.box(cx - 21, bottom - fill, 42, fill, 21, accent);
  pen.middle(media, cx, bottom - fill + 21, on, 20);
  pen.middle(POPUPS.s_dots, cx, y + h - 28, accent);
  pen.box(x, y + h + 8, w, 56, 28, surface, 5);
  pen.middle(POPUPS.s_cap, cx, y + h + 36, accent);
}

const VOLUME_PANELS = {
  gingerbread(pen, { level, wide, bar, ctx }) {
    const bg = POPUPS.g_bg, [l, r, t] = bg.pad.map(n => n / 1.5), line = 18 * 1.327;
    const inner = 14 + line + 14 + 48 + 14 + 20 + 14, w = 250 + l + r, h = inner + (bg.pad[2] + bg.pad[3]) / 1.5, x = (wide - w) / 2, y = bar;
    pen.patch(bg, x, y, w, h);
    pen.text("Głośność dzwonka", wide / 2, y + t + 14, 18, "#fff", { align: "center" });
    pen.middle(POPUPS.g_ring, wide / 2, y + t + 28 + line + 24);
    const top = y + t + 42 + line + 48, left = (wide - 200) / 2, { k } = pen;
    const shade = colors => {
      const fill = ctx.createLinearGradient(0, top * k, 0, (top + 20) * k);
      [0, 0.75, 1].forEach((at, i) => fill.addColorStop(at, colors[i]));
      return fill;
    };
    pen.box(left, top, 200, 20, 5, shade(["#9d9e9d", "#5a5d5a", "#747674"]));
    ctx.save();
    ctx.beginPath();
    ctx.rect(left * k, top * k, 200 * level * k, 20 * k);
    ctx.clip();
    pen.box(left, top, 200, 20, 5, shade(["#ffd300", "#ffb600", "#ffcb00"]));
    ctx.restore();
  },
  nexus4: (pen, view) => holoPanel(pen, view, "j"),
  nexus5: (pen, view) => holoPanel(pen, view, "k"),
  galaxyS3(pen, { level, wide, bar }) {
    const pad = 6.5, y = bar + 80, h = 69 + 2 * pad, cy = y + pad + 19 + 16;
    pen.patch(POPUPS.s3_bg, 0, y, wide, h);
    pen.icon(POPUPS.s3_ring, pad + 16, cy - 16);
    const x1 = pad + 60 + 18, x2 = wide - pad - 55 - 12 - 18;
    pen.patch(POPUPS.s3_rail, x1, cy - 2.5, x2 - x1, 5);
    if (level) pen.patch(POPUPS.s3_track, x1, cy - 2.5, (x2 - x1) * level, 5);
    pen.middle(POPUPS.s3_thumb, x1 + (x2 - x1) * level, cy);
    pen.box(wide - pad - 55.5, y + pad + 19, 0.5, 32, 0, "rgba(255,255,255,.2)");
    pen.middle(POPUPS.s3_more, wide - pad - 16 - 12, cy);
  },
  nexus5lollipop(pen, { level, wide, ctx }) {
    const w = 344, x = (wide - w) / 2, h = 8 + 48 + 64 + 8, part = w - 16, cell = (part - 16) / 3;
    pen.box(x, 0, w, h, 0, "#384248", 6);
    pen.middle(POPUPS.l_ring, x + 8 + 24, 32, "#ffffff");
    pen.line(x + 8 + 48 + 8, x + w - 8 - 16, 32, level, 2, "rgba(255,255,255,.3)", "#80cbc4", 6);
    ["Żadne", "Priorytetowe", "Wszystkie"].forEach((name, i) => {
      const cx = x + 8 + cell / 2 + i * (cell + 8), color = i === 2 ? "#ffffff" : "#b0bec5";
      ctx.globalAlpha = i === 2 ? 1 : 0.7;
      pen.middle(POPUPS[`l_zen${i}`], cx, 56 + 11 + 9, color);
      pen.text(name, cx, 56 + 11 + 18 + 6, 14, color, { align: "center" });
      ctx.globalAlpha = 1;
    });
  },
  nexus5x: (pen, view) => stripPanel(pen, view, { bg: "#263238", icon: "#ffffff", ring: POPUPS.n_ring, accent: "#80cbc4", track: "rgba(255,255,255,.3)" }),
  pixel2: (pen, view) => stripPanel(pen, view, view.dark
    ? { bg: "#424242", icon: "#ffffff", ring: POPUPS.o_ring, accent: "#4285f4", track: "rgba(255,255,255,.3)" }
    : { bg: "#ffffff", icon: "#757575", ring: POPUPS.o_ring, accent: "#4285f4", track: "rgba(0,0,0,.26)" }),
  galaxyS4(pen, { level, wide }) {
    const x = 8, w = wide - 16, slider = 26.9 + 45, inner = 77, top = 12 + (inner - slider) / 2, cy = top + 26.9 + 22;
    pen.box(x, 0, w, 12 + inner + 20, 0, "#fafafa", 3);
    pen.text("Dzwonek", x + 21, top + 7, 15, "#000");
    pen.icon(POPUPS.s4_ring, x + 16, cy - 16, 32, "#3e7898");
    const x1 = x + 60 + 18, x2 = x + w - 55 - 12 - 18;
    pen.line(x1, x2, cy, level, 2, "#b4bcc0", "#00a0ce");
    pen.middle(POPUPS.s4_thumb, x1 + (x2 - x1) * level, cy, "#00a0ce");
    pen.box(x + w - 55.5, cy - 16, 0.4, 32, 0, "#c8c8c8");
    pen.middle(POPUPS.s4_more, x + w - 28, cy, "#3e7898");
  },
  galaxyS6: (pen, view) => touchWizPanel(pen, view, { ring: POPUPS.s6_ring, expand: POPUPS.s6_expand, active: "#56c0e5", x1: 76, x2: 301 }),
  galaxyS8: (pen, view) => touchWizPanel(pen, view, { ring: POPUPS.s8_ring, expand: POPUPS.s8_expand, active: "#35b1ea", x1: 71, x2: 305 }),
  huawei(pen, { level, wide, bar }) {
    const w = 286 + 16, x = (wide - w) / 2, y = bar + 80, h = 106 + 16, row = 14 * 1.327 + 6 + 16.667, top = y + 8 + 8 + (90 - row) / 2;
    pen.patch(POPUPS.k_bg, x, y, w, h);
    pen.icon(POPUPS.hw_ring, x + 8 + 16, y + h / 2 - 16);
    const left = x + 8 + 50, x1 = left + 16, x2 = x + 8 + 286 - 32 - 9 - 16, cy = top + row - 8.33;
    pen.text("Dzwonek", x1, top, 14, "#fff");
    pen.patch(POPUPS.hw_track, x1, cy - 0.333, x2 - x1, 0.667);
    pen.line(x1, x2, cy, level, 0.667, "rgba(255,255,255,0)", "#1ed7e6");
    pen.middle(POPUPS.hw_thumb, x1 + (x2 - x1) * level, cy);
    pen.middle(POPUPS.hw_expand, x + 8 + 286 - 16, y + h / 2);
  },
  lgG2(pen, { level, wide }) {
    const x = 8, w = wide - 16, cy = 32;
    pen.box(x, 0, w, 64, 0, "#fff", 3);
    pen.middle(POPUPS.g2_ring, x + 26, cy, "#5b6770");
    const x1 = x + 52, x2 = x + w - 64.5 - 16, at = pen.line(x1, x2, cy, level, 2, "rgba(0,0,0,.54)", "#009688");
    pen.middle(POPUPS.s4_thumb, at, cy, "#009688");
    pen.box(x + w - 64.5, 16, 0.5, 32, 0, "rgba(0,0,0,.12)");
    pen.middle(POPUPS.g2_set, x + w - 32, cy);
  },
  oneui(pen, { level, wide, bar, dark, ctx }) {
    const w = wide * 0.85, x = (wide - w) / 2, y = bar + 8, h = 54, cy = y + h / 2, color = dark ? "#d9d9d9" : "#252525";
    ctx.lineWidth = 0.75 * pen.k;
    ctx.strokeStyle = dark ? "#404040" : "#f0f0f0";
    ctx.stroke(pen.box(x, y, w, h, 18, dark ? "#252525" : "#fafafa", 8));
    pen.middle(POPUPS.s10_media, x + 13 + 14, cy, color);
    pen.line(x + 13 + 28 + 16, x + w - 5 - 32 - 16, cy, level, 2, dark ? "#4d4d4d" : "#d6d6d6", "#0381fe", 8.5);
    pen.middle(POPUPS.s10_expand, x + w - 5 - 16, cy, color);
  },
  redmi(pen, { level, wide, dark, ctx }) {
    // In pixels of a 1080 wide screen, checked against a real screenshot.
    const px = n => n / pen.k, x = wide - px(182), white = dark ? "#242426" : "#ffffff", empty = dark ? "#141414" : "#f2f2f2";
    pen.box(x, px(403), px(140), px(580), px(100), white, 2);
    const inside = pen.box(x + px(10), px(413), px(120), px(560), px(100), empty);
    ctx.save();
    ctx.clip(inside);
    pen.box(x + px(10), px(973 - 560 * level), px(120), px(560 * level), 0, "#0099ff");
    ctx.restore();
    pen.middle(POPUPS.mi_media, x + px(70), px(913), level > 0.12 ? "#ffffff" : dark ? "#b3b3b3" : "#666666");
    pen.box(x, px(1015), px(140), px(239), px(100), white, 2);
    pen.dot(x + px(70), px(1085), px(60), empty);
    pen.middle(POPUPS.mi_ringer_mute, x + px(70), px(1085), dark ? "#b3b3b3" : "#666666");
    pen.middle(POPUPS.mi_more, x + px(70), px(1195), dark ? "#ffffff" : null);
  },
  p40lite(pen, { level, wide, tall, dark }) {
    const w = 48, x = wide - 16 - w, y = tall * 0.2 + 8, cx = x + 24, bg = dark ? "#2a2a2a" : "#fafafa", blue = dark ? "#3f97e9" : "#007dff";
    pen.box(x, y, w, w, 8, bg, 4);
    pen.middle(POPUPS.p40_bell, cx, y + 24, blue);
    const top = y + w + 4, line = top + 8 + 200 + 8 + 24 + 8;
    pen.box(x, top, w, line - top + 48, 8, bg, 4);
    const at = pen.pole(cx, top + 28, top + 188, level, 4 / 3, dark ? "#474747" : "#e3e3e3", blue);
    pen.box(cx - 8.5, at - 8.5, 17, 17, 8.5, "#ffffff", 2);
    pen.middle(POPUPS.p40_media, cx, line - 20, blue);
    pen.box(x + 6, line, w - 12, 0.5, 0, dark ? "#474747" : "#e0e0e0");
    pen.middle(POPUPS.p40_set, cx, line + 24, dark ? "#dedede" : "#4d4d4d");
  },
  pixel3(pen, { level, wide, tall, dark }) {
    const w = 64, x = wide - 8 - w, h = 14 + 116 - 2 + 48 + 8 + 48, y = (tall - 68 - h) / 2, cx = x + 32, top = y + 68, accent = "#4285f4";
    pen.box(x, y, w, 64, 8, dark ? "#212121" : "#ffffff", 9);
    pen.middle(POPUPS.p_ring, cx, y + 32, accent);
    pen.box(x, top, w, h, 8, dark ? "#212121" : "#ffffff", 9);
    pen.box(x, top + h - 48, w, 48, [0, 8], dark ? "#444444" : "#f5f5f5");
    pen.pole(cx, top + 14 + 16, top + 14 + 100, level, 2, "rgba(66,133,244,.3)", accent, 6);
    pen.middle(POPUPS.p_media, cx, top + 14 + 114 + 24, accent);
    pen.middle(POPUPS.p_set, cx, top + h - 24, dark ? "#ffffff" : "#757575");
  },
  pixel6: (pen, view) => pillPanel(pen, view, POPUPS.s_ring, POPUPS.s_media),
  pixel8: (pen, view) => pillPanel(pen, view, POPUPS.u_ring, POPUPS.u_media),
  galaxyS24(pen, { level, wide, tall, dark, ctx }) {
    const w = 36, h = 210, x = wide - 3 - 15 - w, y = (tall - h) * 0.34, cx = x + w / 2, color = dark ? "#fafafa" : "#252525";
    const inside = pen.box(x, y, w, h, 18, "rgba(0,0,0,0)", 8);
    pen.frost(inside, x, y, w, h, 5);
    ctx.save();
    ctx.clip(inside);
    pen.box(x, y, w, h, 0, dark ? "rgba(51,51,51,.5)" : "rgba(202,202,202,.5)");
    pen.box(x, y + h * (1 - level), w, h * level, 0, dark ? "rgba(250,250,250,.25)" : "rgba(255,255,255,.95)");
    ctx.restore();
    ctx.lineWidth = 0.75 * pen.k;
    ctx.strokeStyle = dark ? "rgba(0,0,0,.2)" : "rgba(204,204,204,.15)";
    ctx.stroke(inside);
    pen.middle(POPUPS.s24_more, cx, y + 18 + 18, color, 28);
    const top = y + h - 28 - 36 + 4;
    const waves = level > 0.5 ? 2 : level ? 1 : 0; // the note moves aside for its sound waves
    pen.icon(POPUPS.s24_media_note, x + [10.6, 7.1, 6.2][waves], top, 14, color);
    if (waves) pen.icon(POPUPS.s24_media_wave_s, x + [0, 24, 23.1][waves], top, 4, color);
    if (waves > 1) pen.icon(POPUPS.s24_media_wave_l, x + 26.6, top, 5, color);
  },
};
VOLUME_PANELS.huaweiDual = VOLUME_PANELS.huawei;

function drawVolume(ctx, view, top, height) {
  const pen = popupPen(ctx, view);
  ctx.save();
  VOLUME_PANELS[view.phone](pen, { ctx, level: view.volume, wide: OUT_W / pen.k, bar: top / pen.k, tall: height / pen.k, dark: view.theme === "dark" });
  ctx.restore();
}

// ---------- the notification ----------

const ORCA_BLUE = "#0073ec"; // Messenger's #0084ff the way Android 7 darkens it for text on white, read from a real screenshot
const ACTIONS = ["Lubię to", "Odpowiedz"];

// note: something else than a message from Messenger, in the same kind of notification.
function drawBanner(ctx, view, top, note = null) {
  const pen = popupPen(ctx, view), { k } = pen, { phone } = view, { name, message, avatar } = note ? { name: note.title, message: note.text } : view.banner, wide = OUT_W / k, bar = top / k;
  const era = PHONES[phone].era, dark = view.theme === "dark" && (era === "10" || era === "12"), glyph = ICONS.fb.messenger;
  const picture = (x, y, size, round) => {
    ctx.save();
    ctx.beginPath();
    if (round) ctx.arc((x + size / 2) * k, (y + size / 2) * k, size / 2 * k, 0, Math.PI * 2);
    else ctx.rect(x * k, y * k, size * k, size * k);
    ctx.clip();
    ctx.drawImage(note ? note.picture : images.get(avatar), x * k, y * k, size * k, size * k);
    ctx.restore();
    if (!note) spot("face", x * k, y * k, size * k, size * k, true);
  };
  const logo = (cx, cy, size, color) => {
    const [bx, by, bw, bh] = glyph.box || [0, 0, glyph.w, glyph.h], scale = size / Math.max(bw, bh), n = images.get(glyph).naturalWidth / glyph.w;
    ctx.drawImage(recolour(glyph, color, true), bx * n, by * n, bw * n, bh * n, (cx - bw * scale / 2) * k, (cy - bh * scale / 2) * k, bw * scale * k, bh * scale * k);
  };
  ctx.save();
  if (era === "5" && !["nexus5x", "galaxyS6"].includes(phone)) lollipopBanner();
  else if (phone === "redmi") miuiBanner();
  else if (era === "12") conversationBanner();
  else headerBanner();
  ctx.restore();

  // Android 5: a card over the status bar.
  function lollipopBanner() {
    const samsung = phone === "galaxyS4", lg = phone === "lgG2", size = samsung ? 17 : 16, ink = samsung ? "#000000" : lg ? "#0e0e0e" : "#212121", grey = samsung ? "#435463" : lg ? "#676767" : "#737373";
    pen.box(8, 0, wide - 16, 64, [0, 2], samsung ? "#fafafa" : "#ffffff", 8);
    picture(20, 12, 40, false);
    pen.dot(8 + 64 - 8 - 8, 64 - 8 - 8, 8, "#0084ff");
    logo(56, 48, 10, "#ffffff");
    const block = (size + 14) * 1.327, first = samsung ? (64 - block) / 2 : 10 - (lg ? 2 : 0), right = wide - 16;
    const time = pen.text(clock(view), right, first + (size - 12) * 1.056, 12, grey, { align: "right" });
    pen.text(name, 72, first, size, ink, { room: right - 72 - time - 8 });
    pen.text(message, 72, first + size * 1.327, 14, grey, { room: right - 72 });
  }

  // Android 7 to 10: app name on top, picture on the right, buttons below.
  function headerBanner() {
    const look = {
      nexus5x: { y: 0, side: 0, pad: 16, icon: 18, head: 23.5, small: 12, title: 37.5, size: 14, text: 14, gap: 0.5, body: 92, pic: [36, 40], buttons: 56, strip: "#eeeeee" },
      galaxyS6: { y: 0, side: 0, pad: 24, icon: 14, head: 16, small: 11, title: 28, size: 15, text: 13, gap: 2, body: 28 + 28 * 1.327 + 2 + 9, pic: [31, 35], buttons: 32, bg: "#fafafa", ink: "#252525", grey: "#515151", faint: "#8c8c8c", end: true },
      galaxyS8: { y: 0, side: 0, pad: 24, icon: 14, head: 20, small: 11, title: 32, size: 15, text: 13, gap: 2, body: 32 + 28 * 1.327 + 2 + 8, pic: [31, 35], buttons: 32, bg: "#fafafa", ink: "#252525", grey: "#515151", faint: "#7d7d7d", end: true },
      pixel3: { y: bar + 8, side: 4, pad: 16, icon: 18, head: 25, small: 12, title: 46, size: 14, text: 14, gap: 0.5, body: 46 + 28 * 1.327 + 0.5 + 16, pic: [38, 36], buttons: 52, radius: 8, weight: 500 },
      p40lite: { y: bar + 8, side: 4, pad: 16, icon: 16, head: 22, small: 12, title: 40, size: 13, text: 13, gap: 2, body: 40 + 26 * 1.327 + 2 + 16, pic: [40, 40], buttons: 48, radius: 8, weight: 500, start: 8 },
      oneui: { y: bar + 4, side: 0, pad: 24, icon: 14, head: 25, small: 12, title: 40, size: 15, text: 13, gap: 2, body: 40 + 28 * 1.327 + 2 + 8, pic: [44, 35], buttons: 52, radius: 26, bg: "#fcfcfc", ink: "#252525", grey: "#515151", faint: "#515151", spread: true },
    };
    look.pixel2 = look.nexus5x;
    const { y, side, pad, icon, head, small, title, size, text, gap, body: shortBody, pic: [picTop, pic], buttons, strip, radius = 0, weight = 400, end, spread, start = 16 } = look[phone];
    const ink = dark ? "#e0e0e0" : look[phone].ink || "#212121", grey = dark ? "#b0b0b0" : look[phone].grey || "#757575", faint = dark ? "#b0b0b0" : look[phone].faint || "#757575";
    const blue = note ? note.color : dark ? "#4ba3ff" : ORCA_BLUE, press = note?.actionColor || blue, labels = note?.actions || ACTIONS, inks = note?.actionColors || [], x = side + pad, sign = { galaxyS6: POPUPS.s6_note, galaxyS8: POPUPS.s8_note, oneui: POPUPS.s10_note, p40lite: POPUPS.p40_note }[phone] || POPUPS.n_more;
    const right = wide - side - pad, pictured = !note || note.picture, space = right - (pictured ? pic + 8 : 0) - x;
    const lines = note?.most ? pen.lines(message, text, space, note.most) : [message], body = shortBody + (lines.length - 1) * text * 1.327;
    const inside = pen.box(side, y, wide - 2 * side, body + buttons, radius, dark ? "#252525" : look[phone].bg || "#ffffff", 8);
    if (note) pen.middle(note.icon, x + icon / 2, y + head, blue, icon);
    else logo(x + icon / 2, y + head, icon, blue);
    const line = y + head - small * 0.6635;
    let at = x + icon + 6;
    at += pen.text(note ? note.app : "Messenger", at, line, small, blue) + 2.5;
    if (!note || note.when) {
      at += pen.text("•", at, line, small, faint) + 4;
      at += pen.text("teraz", at, line, small, faint) + 2;
    }
    pen.middle(sign, at + sign.w / 2, y + head + 0.5, blue);
    if (pictured) picture(right - pic, y + picTop, pic, false);
    pen.text(name, x, y + title, size, ink, { weight, room: space });
    lines.forEach((line, i) => pen.text(line, x, y + title + size * 1.327 + gap + i * text * 1.327, text, grey, { room: space }));
    if (strip) {
      ctx.save();
      ctx.clip(inside);
      pen.box(side, y + body, wide - 2 * side, buttons, 0, strip);
      ctx.restore();
    }
    const style = { weight: end ? 700 : 500 }, middle = y + body + (spread ? 22.5 : buttons / 2) - 14 * 0.6635;
    if (spread) {
      labels.forEach((label, i) => pen.text(label, x + (right - x) * (i + 0.5) / labels.length, middle, 14, inks[i] || press, { ...style, align: "center" }));
    } else if (end) {
      let edge = wide - 24;
      for (const label of [...labels].reverse()) edge -= pen.text(label.toUpperCase(), edge, middle, 14, inks[labels.indexOf(label)] || press, { ...style, align: "right" }) + 36;
    } else {
      let from = side + start + (phone === "p40lite" ? 8 : 0);
      for (const label of labels) from += pen.text(label.toUpperCase(), from, middle, 14, inks[labels.indexOf(label)] || press, style) + (phone === "p40lite" ? 24 : 28);
    }
  }

  // MIUI shows the app's own icon instead of the picture.
  function miuiBanner() {
    const night = view.theme === "dark", h = 12.73 + 13.82 * 1.327 + 13.09 * 1.327 + 13.82;
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(0,0,0,.1)";
    ctx.stroke(pen.box(8, 8, wide - 16, h, 11.64, night ? "rgba(23,24,26,.95)" : "rgba(255,255,255,.96)", 10));
    pen.middle(note ? note.icon : view.time < new Date(2020, 9, 13) ? POPUPS.orca : EXTRAS.orca21, 8 + 60.36 / 2, 8 + h / 2, null, 36);
    const right = wide - 8 - 13.45, x = 8 + 60.36;
    const time = pen.text("teraz", right, 8 + 12.73 + 3, 10.9, night ? "rgba(255,255,255,.2)" : "rgba(0,0,0,.25)", { align: "right" });
    pen.text(name, x, 8 + 12.73, 13.82, night ? "#d6d6d6" : "#171717", { weight: 500, room: right - x - time - 8 });
    pen.text(message, x, 8 + 12.73 + 13.82 * 1.327, 13.09, night ? "rgba(255,255,255,.35)" : "rgba(0,0,0,.6)", { room: right - x });
  }

  // Android 12 and later: a conversation, with Messenger's sign on the picture.
  function conversationBanner() {
    const samsung = phone === "galaxyS24";
    const [side, radius, pic, from, padTop, badge, body, buttons] = samsung ? [10, 22, 32, 62, 16, 16, 12 + 14 * 1.327 * 2 + 2 + 8, 48] : [16, 28, 48, 80, 20, 20, 88, 60];
    const lines = note ? pen.lines(message, 14, wide - 2 * side - 16 - from - (samsung ? 20 : 24) - 12, note.most) : [message], more = (lines.length - 1) * 14 * 1.327, labels = note?.actions || ACTIONS;
    const y = bar + 8, ink = samsung ? (dark ? "#eaeaeb" : "#252528") : dark ? "#e1e3e5" : "#191c1e", grey = samsung ? ink : dark ? "#c0c7cd" : "#40484d", faint = samsung ? (dark ? "#b7b7bb" : "#636368") : grey;
    const surface = samsung ? (dark ? "rgba(58,58,61,.95)" : "rgba(252,252,255,.95)") : dark ? "#2e3133" : "#fcfcff";
    pen.box(side, y, wide - 2 * side, body + more + buttons, radius, surface, 8);
    const x = side + 16, top = y + padTop;
    picture(x, top, pic, true);
    const reach = samsung ? 18 + badge / 2 : pic + 4 - badge / 2, bx = x + reach, by = top + reach;
    pen.dot(bx, by, badge / 2, samsung ? "#ffffff" : dark ? "#2e3133" : "#fcfcff");
    pen.dot(bx, by, badge / 2 - (samsung ? 0.5 : 2), note ? note.badge : "#0084ff");
    if (note) pen.middle(note.icon, bx, by, "#ffffff", samsung ? 9 : 10);
    else logo(bx, by, samsung ? 8 : 9, "#ffffff");
    const text = side + from, right = wide - side - 16, pill = samsung ? 20 : 24, line = samsung ? y + 12 : y + (88 - 14 * 1.327 * 2 - 2) / 2, small = samsung ? 11 : 12;
    const wideName = pen.text(name, text, line, 14, ink, { weight: samsung ? 600 : 500, room: right - text - 100 });
    let at = text + wideName + 4;
    at += pen.text("•", at, line + (14 - small) * 1.056, small, faint) + 4;
    pen.text("teraz", at, line + (14 - small) * 1.056, small, faint);
    lines.forEach((words, i) => pen.text(words, text, line + 14 * 1.327 * (i + 1) + 2, 14, grey, { room: right - text - pill - 12 }));
    const cy = samsung ? y + 12 + 10 : y + 44;
    if (!samsung) pen.dot(right - 12, cy, 12, dark ? "#454749" : "#e1e3e5");
    pen.middle(samsung ? POPUPS.s24_note : POPUPS.s_more, right - pill / 2, cy, ink);
    const blue = dark ? "#8ab4ff" : samsung ? "#1b6cf7" : "#0064d1";
    const middle = y + body + more + (samsung ? 22 : 24) - 14 * 0.6635;
    let start = side + from;
    if (samsung) labels.forEach((label, i) => pen.text(label, side + (wide - 2 * side) * (i + 0.5) / labels.length, middle, 14, blue, { weight: 600, align: "center" }));
    else for (const label of labels) start += pen.text(label, start, middle, 14, blue, { weight: 500 }) + 28;
  }
}
