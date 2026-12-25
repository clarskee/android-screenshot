// A keyboard left open at the bottom of the screen. Sizes are in dp and come from the keyboard apps (see CREDITS.md).

const KEYBOARDS = {
  nexus4: { draw: googleKeyboard, look: "g1", back: "back_j" },
  nexus5: { draw: googleKeyboard, look: "g1", back: "back_k" },
  nexus5lollipop: { draw: googleKeyboard, look: "g4", back: "back_l" },
  nexus5x: { draw: gboard, back: "back_n", theme: "material" },
  pixel2: { draw: gboard, back: "back_n", theme: "google" },
  pixel3: { draw: gboard, theme: "google" },
  pixel6: { draw: gboard, theme: "you", icons: "g11", pills: true, gestures: 48 },
  pixel8: { draw: gboard, theme: "you14", icons: "g13", pills: true, gestures: 48 },
};
const hasKeyboard = phone => phone in KEYBOARDS;

// Draws it above the navigation bar, when the picture leaves room for it.
function drawKeyboard(ctx, view, height) {
  const board = KEYBOARDS[view.phone], pen = popupPen(ctx, view), phone = PHONES[view.phone];
  const bottom = height / pen.k - (board.gestures || phone.nav || 0);
  if (bottom < 420) return;
  board.draw(pen, { ctx, view, board, wide: OUT_W / pen.k, bottom, capital: view.keyboard === "capital" });
}

// One letter or word with its middle at cx, and its capitals centred on cy, as the old Google keyboard does.
function keyText(ctx, view, k, text, cx, cy, size, color, weight = 400, family = view.font) {
  ctx.font = `${weight} ${size * k}px ${family}`;
  ctx.textAlign = "center";
  ctx.fillStyle = color;
  ctx.fillText(text, cx * k, (cy + size * 0.711 / 2) * k);
  ctx.textAlign = "left";
}

// Google Keyboard 1.0 (2013, the holo look) and 4.0 (2014, the material look). Both share their measurements.
const GOOGLE_LOOKS = {
  g1: { weight: 700, ink: "#fff", functional: "#fff", hint: "rgba(255,255,255,.63)", hintRatio: 0.44 },
  g4: { weight: 400, ink: "#37474f", functional: "rgba(55,71,79,.8)", hint: "rgba(55,71,79,.7)", hintRatio: 0.3 },
};
function googleKeyboard(pen, { ctx, view, board, wide, bottom, capital }) {
  const name = board.look, look = GOOGLE_LOOKS[name], part = id => KEYBOARD[`${name}_${id}`], { k } = pen;
  const h = 205.6, strip = 40, top = bottom - h;
  pen.patch(part("strip"), 0, top - strip, wide, strip);
  pen.patch(part("bg"), 0, top, wide, h);
  const gapX = wide * 0.01739, gapY = h * 0.06127, row = (h * (1 - 0.02335 - 0.04669) + gapY) / 4;
  const keyH = row - gapY, first = top + h * 0.02335;
  const key = (line, from, to, { back, icon, label, size = 0.55, hint, color = look.ink, round, cutLeft = 0, cutRight = 0 }) => {
    const x = (from + cutLeft) * wide + gapX / 2, w = (to - from - cutLeft - cutRight) * wide - gapX, y = first + line * row;
    const pad = back?.pad ? Math.max(...back.pad) / 2 / (back === part("space") ? 1.5 : 1) : 0;
    if (back) pen.patch(back, x - pad, y - pad, w + 2 * pad, keyH + 2 * pad);
    if (round) pen.middle(round, x + w / 2, y + keyH / 2, null, Math.min(w, keyH));
    if (icon) pen.middle(icon, x + w / 2, y + keyH / 2);
    if (label) keyText(ctx, view, k, label, x + w / 2, y + keyH / 2, keyH * size, color, look.weight);
    if (hint) {
      const s = keyH * look.hintRatio * 0.75;
      keyText(ctx, view, k, hint, x + w - 1 - s * 0.3, y + 1 + s * 0.56, s, look.hint, look.weight);
    }
  };
  const plain = part("key"), special = part("fn"), text = letter => capital ? letter.toUpperCase() : letter;
  [...KEYS[0]].forEach((c, i) => key(0, i / 10, (i + 1) / 10, { back: plain, label: text(c), hint: String((i + 1) % 10) }));
  [...KEYS[1]].forEach((c, i) => key(1, 0.05 + i / 10, 0.15 + i / 10, { back: plain, label: text(c) }));
  key(2, 0, 0.15, { back: part("shift_off"), icon: part(capital ? "shifted" : "shift"), cutRight: 0.01 });
  [...KEYS[2]].forEach((c, i) => key(2, 0.15 + i / 10, 0.25 + i / 10, { back: plain, label: text(c) }));
  key(2, 0.85, 1, { back: special, icon: part("del"), cutLeft: 0.01 });
  key(3, 0, 0.15, { back: special, label: "?123", size: 0.34, color: look.functional });
  if (name === "g1") key(3, 0.15, 0.25, { back: special, icon: part("mic") });
  else {
    key(3, 0.15, 0.25, { label: ",", color: look.functional });
    pen.middle(part("mic"), wide - 18, top - strip / 2);
  }
  key(3, 0.25, 0.75, { back: part("space") || plain });
  key(3, 0.75, 0.85, { back: special, label: ".", color: look.functional });
  key(3, 0.85, 1, { back: special, icon: part("enter"), round: part("act") });
}

// Gboard 6 and 7, with its default look of 2017 and of the Pixels.
const GBOARD_THEMES = {
  material: { header: "#e4e7e9", base: "#eceff1", ink: "#061d28", second: "rgba(55,71,79,.7)", space: "rgba(55,71,79,.2)", accent: "#4db6ac" },
  // Material You with the default blue of Android 12 and 14, the same one as in the pop-ups.
  you: { header: "#f0f0f3", base: "#f0f0f3", ink: "#191c1e", second: "rgba(25,28,30,.8)", space: "#b5cad7", end: "#b5cad7", accent: "#c1e8ff", on: "#191c1e" },
  youDark: { header: "#191c1e", base: "#191c1e", ink: "#f0f0f3", second: "rgba(240,240,243,.8)", space: "#2e3133", end: "#4e616c", accent: "#c1e8ff", on: "#191c1e" },
  you14: { header: "#ededf0", base: "#ededf0", ink: "#191c1e", second: "rgba(25,28,30,.8)", space: "#b5cad7", end: "#b5cad7", accent: "#76d1ff", on: "#191c1e" },
  you14Dark: { header: "#1d2022", base: "#1d2022", ink: "#e1e2e5", second: "rgba(225,226,229,.8)", space: "#454749", end: "#b5cad7", accent: "#76d1ff", on: "#191c1e", onEnd: "#191c1e" },
  google: { header: "#efeff0", base: "#f7f7f8", ink: "#000", second: "rgba(0,0,0,.6)", space: "rgba(0,0,0,.1)", accent: "#4285f4" },
};
function gboard(pen, { ctx, view, board, wide, bottom, capital }) {
  if (board.pills) pen = popupPen(ctx, { ...view, font: "Keys" });
  const theme = GBOARD_THEMES[board.pills && view.theme === "dark" ? `${board.theme}Dark` : board.theme], { k } = pen, big = wide >= 400;
  const size = big ? { body: 238, letter: 27, medium: 22, label: 18, hint: 11 } : { body: 205, letter: 23, medium: 19, label: 15, hint: 10 };
  const icon = name => KEYBOARD[`${board.icons || "g7"}_${name}`] || KEYBOARD[`g11_${name}`], strong = board.pills ? 1 : 0.7;
  const top = bottom - size.body, header = 44, unit = (wide - 4) / 1000;
  pen.box(0, top - header, wide, header, 0, theme.header);
  pen.box(0, top, wide, size.body + (board.gestures || 0), 0, theme.base);
  const faded = (asset, cx, cy, w, color = theme.ink) => {
    ctx.globalAlpha = strong;
    pen.middle(asset, cx, cy, color, w);
    ctx.globalAlpha = 1;
  };
  faded(icon("menu"), 6.7 + 18, top - header / 2);
  faded(icon("mic"), wide - 18 - (board.pills ? 6 : 0), top - header / 2);
  const keys = size.body - 6 - (board.pills ? 4 : 0), line = keys * 0.762 / 3, last = keys * 0.238, y = n => top + 6 + n * line, x = at => 2 + at * unit;
  // Android centres the whole line of text, not the letter.
  const label = (text, cx, middle, px, color, weight = 400) => pen.text(text, cx, middle - px * 0.714, px, color, { weight, align: "center" });
  const text = letter => capital ? letter.toUpperCase() : letter;
  [...KEYS[0]].forEach((c, i) => {
    label(text(c), x(i * 100 + 50), y(0.5), size.letter, theme.ink);
    pen.text(String((i + 1) % 10), x(i * 100 + 100) - 2, y(0), size.hint, theme.second, { weight: 700, align: "right" });
  });
  [...KEYS[1]].forEach((c, i) => label(text(c), x(100 + i * 100), y(1.5), size.letter, theme.ink));
  [...KEYS[2]].forEach((c, i) => label(text(c), x(200 + i * 100), y(2.5), size.letter, theme.ink));
  faded(icon(capital ? "shifted" : "shift"), x(75), y(2.5));
  faded(icon("del"), x(925), y(2.5));
  const y4 = y(3), cy = y4 + last / 2, low = y4 + last - 6 - size.medium * 1.3;
  if (board.pills) {
    pen.box(x(75) - 29, cy - 18, 58, 36, 18, theme.end);
    pen.box(x(250) + 7.5, cy - 18, 500 * unit - 15, 36, 18, theme.space);
    pen.box(x(925) - 29, cy - 18, 58, 36, 18, theme.accent);
    pen.middle(icon("enter"), x(925), cy, theme.on);
  } else {
    pen.box(x(250) + 7.5, y4 + 7.5, 500 * unit - 15, last - 15, 3, theme.space);
    pen.dot(x(925), y4 + (last - 5) / 2, Math.min(38, last - 5) / 2 - 2, theme.accent);
    pen.middle(icon("enter"), x(925), y4 + (last - 5) / 2, "#fff");
  }
  ctx.globalAlpha = strong;
  if (board.pills) pen = popupPen(ctx, view);
  label("?123", x(75), cy, board.pills ? 15 : size.label, theme.onEnd || theme.ink, 500);
  if (board.pills) pen = popupPen(ctx, { ...view, font: "Keys" });
  ctx.globalAlpha = 1;
  pen.text(",", x(200), low, size.medium, theme.ink, { align: "center" });
  faded(icon("smile"), x(200), y4 + (last - 6 - size.medium * 1.172) / 2, 13);
  pen.text(".", x(800), low, size.medium, theme.ink, { align: "center" });
  if (board.gestures) gestureBar(pen, { ctx, view, wide, middle: bottom + board.gestures / 2 });
}

// With gestures, Android puts "hide the keyboard" and "change the keyboard" beside the line at the bottom.
function gestureBar(pen, { ctx, view, wide, middle }) {
  const dark = view.theme === "dark", { k } = pen, color = dark ? "#fff" : "#666";
  ctx.save();
  ctx.translate(35 * k, middle * k);
  ctx.rotate(-Math.PI / 2);
  const back = KEYBOARD.ime_back;
  ctx.drawImage(recolour(back, color, true), -back.w / 2 * k, -back.h / 2 * k, back.w * k, back.h * k);
  ctx.restore();
  pen.middle(KEYBOARD.ime_switch, wide - 35, middle, color);
  const { w, h, up } = PHONES[view.phone].gesture;
  pen.box((wide - w) / 2, middle + 24 - up - h / 2, w, h, h / 2, color);
}

// ---------- blue light filter ----------

// Twilight, the filter app from before phones had their own (those don't show in screenshots).
// It lays one colour over the whole screen: 1500 K at 40% unless somebody changed it.
const TINT_PHONES = ["nexus4", "nexus5", "nexus5lollipop", "nexus5x", "galaxyS3", "galaxyS4", "galaxyS6", "huawei", "huaweiDual", "lgG2"];
const isNight = date => date.getHours() >= 20 || date.getHours() < 6;
function drawTint(ctx) {
  ctx.fillStyle = `rgba(255,36,0,${60 / 255})`;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}
