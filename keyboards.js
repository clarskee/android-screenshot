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
  redmi: { draw: gboard, theme: "google", back: "back_mi" },
  galaxyS4: { draw: googleKeyboard, look: "g4" },
  galaxyS3: { draw: oldSamsungKeyboard },
  galaxyS6: { draw: samsungKeyboard, look: "s6" },
  galaxyS8: { draw: samsungKeyboard, look: "s8", back: "back_dl" },
  oneui: { draw: samsungKeyboard, look: "s10", back: "back_s10" },
  galaxyS24: { draw: samsungKeyboard, look: "s24", gestures: 48 },
  lgG2: { draw: lgKeyboard, back: "back_lg" },
  huawei: { draw: swiftKey, turn: true },
  huaweiDual: { draw: swiftKey, turn: true },
  p40lite: { draw: swiftKey, opens: true },
  gingerbread: { draw: gingerbreadKeyboard },
};
const hasKeyboard = phone => phone in KEYBOARDS;

// Where the keyboard ends, in dp, and what then happens to the back button: another picture, or on Huawei a quarter turn.
const keyboardBottom = (view, height) => {
  const phone = PHONES[view.phone], k = OUT_W / (phone.wide || 360);
  return height / k - (KEYBOARDS[view.phone].gestures || (phone.oneui ? NAV_H / k : phone.nav || 0));
};
const turnsBack = (view, height) => view.keyboard && KEYBOARDS[view.phone].turn && keyboardBottom(view, height) >= 420;
const closingArrow = (view, height) => view.keyboard && KEYBOARD[KEYBOARDS[view.phone].back] && keyboardBottom(view, height) >= 420 ? KEYBOARD[KEYBOARDS[view.phone].back] : null;

// Draws it above the navigation bar, when the picture leaves room for it.
function drawKeyboard(ctx, view, height) {
  const board = KEYBOARDS[view.phone], pen = popupPen(ctx, view), bottom = keyboardBottom(view, height);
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

// Samsung's own keyboard on the Galaxy S3 (Android 4.3). Its sizes are in pixels of a 720 wide screen.
function oldSamsungKeyboard(pen, { ctx, view, bottom, capital }) {
  const top = bottom - 222, ink = "#e2e2e2", { k } = pen;
  pen.icon(KEYBOARD.s3_bg, 0, top);
  const key = (line, x, w, { label, size = capital ? 21 : 25, icon, dark, hint }) => {
    const y = top + 6 + line * 56;
    x /= 2;
    w /= 2;
    pen.patch(KEYBOARD[dark ? "s3_fn" : "s3_key"], x, y, w, 41);
    if (icon) pen.middle(KEYBOARD[`s3_${icon}`], x + w / 2, y + 20.5);
    if (label) keyText(ctx, view, k, label, x + w / 2, y + 20.5, size, ink);
    if (hint) keyText(ctx, view, k, hint, x + w - 6, y + 8, 11, ink);
  };
  const text = letter => capital ? letter.toUpperCase() : letter;
  [...KEYS[0]].forEach((c, i) => key(0, 4 + i * 72, 62, { label: text(c), hint: String((i + 1) % 10) }));
  [...KEYS[1]].forEach((c, i) => key(1, 40 + i * 72, 62, { label: text(c) }));
  key(2, 4, 86, { icon: capital ? "shifted" : "shift", dark: true });
  [...KEYS[2]].forEach((c, i) => key(2, 112 + i * 72, 62, { label: text(c) }));
  key(2, 628, 86, { icon: "del", dark: true });
  key(3, 4, 98, { label: "Sym", size: 18, dark: true });
  key(3, 112, 62, { icon: "mic", dark: true });
  key(3, 196, 326, { icon: "space" });
  key(3, 544, 62, { label: ".", size: 25 });
  key(3, 616, 98, { icon: "enter", dark: true });
}

// Samsung's keyboard since Android 7: one grid in percents of 360 x 250 dp, in the look of each year.
const SAMSUNG_LOOKS = {
  s6: { base: "#dddee1", ink: "#252525", second: "#575757", on: "#499ebd", keys: "s6" },
  s8: { base: "#dddee1", ink: "#252525", second: "#575757", on: "#499ebd", keys: "s6", bar: 41, tools: "#252525", line: "#ccc" },
  s10: { base: "#d8d8d8", ink: "rgba(37,37,37,.9)", second: "#575757", on: "#4297ff", keys: "s10", bar: 49, drop: 8, tools: "#6b6b6b" },
  s10Dark: { base: "#080808", ink: "#fafafa", second: "#e6e6e6", on: "#007bff", keys: "s10", dark: "_dark", bar: 49, drop: 8, tools: "#ccc" },
  s24: { base: "#e4e4e7", ink: "#252528", second: "#252528", on: "#376fde", key: "#fcfcff", fn: "#c9c9cc", bar: 46, tools: "#252528" },
  s24Dark: { base: "#010102", ink: "#fafaff", second: "#fafaff", on: "#578fff", key: "#2d2d30", fn: "#17171a", bar: 46, tools: "#fafaff" },
};
const SAMSUNG_TOOLS = { s8: ["mode", "smile", "sticker", "gif", "mic", "menu", "more"], s10: ["mode", "smile", "sticker", "gif", "mic", "menu", "more"], s24: ["smile", "sticker", "gif", "mic", "menu", "more"] };
function samsungKeyboard(pen, { ctx, view, board, wide, bottom, capital }) {
  const name = board.look, look = view.theme === "dark" && SAMSUNG_LOOKS[`${name}Dark`] || SAMSUNG_LOOKS[name];
  const high = 250, top = bottom - high, px = wide / 100, py = high / 100, { k } = pen, bar = look.bar || 0;
  const icon = id => KEYBOARD[`${name}_${id}`];
  pen.box(0, top - bar, wide, bar + high + (board.gestures || 0), 0, look.base);
  if (look.line) pen.box(0, top - bar, wide, 2 / 3, 0, look.line);
  const tools = SAMSUNG_TOOLS[name] || [], middle = top - bar + (look.drop || 0) + (bar - (look.drop || 0)) / 2;
  const size = { s8: 25, s10: 25, s24: 22 }[name];
  tools.forEach((id, i) => {
    const last = i === tools.length - 1, step = (wide - 44) / (tools.length - 1);
    pen.middle(icon(id), last ? wide - 23 : 22 + step * i, middle, name === "s24" && id === "smile" ? null : look.tools, id === "mode" || id === "more" ? Math.min(icon(id).w, 30) : size);
  });
  const rows = [2.6, 18.725, 38.45, 58.175, 77.9], tall = [13.4, 17, 17, 17, 17];
  const key = (line, x, w, { label, letters = 22, art, tint = look.second, fn, color = look.ink, weight }) => {
    const y = top + rows[line] * py, h = tall[line] * py, cx = (x + w / 2) * px, cy = y + h / 2;
    if (look.key) pen.box(x * px, y, w * px, h, 6, fn ? look.fn : look.key);
    else pen.patch(KEYBOARD[`${look.keys}_${fn ? "fn" : "key"}${look.dark || ""}`], x * px, y, w * px, h);
    if (art) pen.middle(icon(art), cx, cy, tint, 25);
    if (label) keyText(ctx, view, k, label, cx, cy, letters, color, weight);
  };
  const text = letter => capital ? letter.toUpperCase() : letter, letters = capital ? 20 : 22, unit = 8.1944, step = unit + 1.5278;
  [..."1234567890"].forEach((c, i) => key(0, 2.1529 + i * step, unit, { label: c, letters: 20 }));
  [...KEYS[0]].forEach((c, i) => key(1, 2.1529 + i * step, unit, { label: text(c), letters }));
  [...KEYS[1]].forEach((c, i) => key(2, 7.014 + i * step, unit, { label: text(c), letters }));
  key(3, 2.1529, 11.5278, { art: "shift", tint: capital ? look.on : look.second, fn: true });
  [...KEYS[2]].forEach((c, i) => key(3, 16.7362 + i * step, unit, { label: text(c), letters }));
  key(3, 86.319, 11.5278, { art: "del", fn: true });
  key(4, 2.1529, 13.0556, { label: "!#1", letters: 18, color: look.second, fn: true });
  if (bar) key(4, 16.7363, unit, { label: ",", letters: 26 });
  else key(4, 16.7363, unit, { art: "menu", fn: true });
  key(4, 26.4585, 47.083, { label: "Polski", letters: 12, color: look.second });
  key(4, 75.0693, unit, { label: ".", letters: 28 });
  key(4, 84.7915, 13.0556, { art: "enter", fn: true });
  if (!board.gestures) return;
  pen.middle(KEYBOARD.back_s24, wide - 35, bottom + 24, view.theme === "dark" ? "#fafafa" : "#666");
  const { w, h, up } = PHONES[view.phone].gesture;
  pen.box((wide - w) / 2, bottom + board.gestures - up - h / 2, w, h, h / 2, view.theme === "dark" ? "#fafafa" : "#666");
}

// LG's keyboard on the G2 (Android 5), in percents of the space inside its margins.
function lgKeyboard(pen, { ctx, view, wide, bottom, capital }) {
  const high = 235, top = bottom - high, { k } = pen;
  pen.patch(KEYBOARD.lg_bg, 0, top, wide, high);
  const left = wide * 0.02639, px = wide * (1 - 0.02639 - 0.02986) / 100, first = high * 0.04712, py = high * (1 - 0.04712 - 0.06283) / 100;
  const key = (line, x, w, { label, size = 20, icon, fn, tint = null }) => {
    const y = top + first + line * 26.3235 * py, h = 21.0294 * py, cx = left + (x + w / 2) * px, cy = y + h / 2;
    pen.patch(KEYBOARD[fn ? "lg_fn" : "lg_key"], left + x * px, y, w * px, h);
    if (icon) pen.middle(KEYBOARD[`lg_${icon}`], cx, cy, tint);
    if (label) keyText(ctx, view, k, label, cx, cy, size, fn ? "#fff" : "#303030");
  };
  const text = letter => capital ? letter.toUpperCase() : letter, unit = 8.67647, step = unit + 1.47059;
  [...KEYS[0]].forEach((c, i) => key(0, i * step, unit, { label: text(c) }));
  [...KEYS[1]].forEach((c, i) => key(1, 5.0735 + i * step, unit, { label: text(c) }));
  key(2, 0, 11.9853, { icon: capital ? "shifted" : "shift", fn: true });
  [...KEYS[2]].forEach((c, i) => key(2, 15.2206 + i * step, unit, { label: text(c) }));
  key(2, 88.0147, 11.9853, { icon: "del", fn: true });
  key(3, 0, 11.8382, { icon: "num", fn: true });
  key(3, 13.3088, unit, { icon: "menu", fn: true });
  key(3, 23.4559, 53.0882, { icon: "space" });
  key(3, 78.0147, unit, { label: "." });
  key(3, 88.1618, 11.8382, { icon: "enter", fn: true });
}

// Words that SwiftKey offers before anything is typed, and after a word.
const FIRST_WORDS = "Nie Tak Co No Ja A Ale To Jak Hej Siema Dobra Ok Gdzie Kiedy Czemu Czy Dzięki Spoko Już Dzisiaj Jutro Zaraz Jestem Mam Bo Haha Hahaha Dobranoc Cześć Elo Mamo Tato Kurde Właśnie Pewnie Chyba Może Idę Idziesz Będę Będziesz Masz Wiem Wiesz Jaka Jaki Który Która Czekaj Dzień Serio Ej Oki Super Kocham Zadzwoń Napisz Weź Chcesz Możesz Muszę Kto Jadę Byłem Byłam Wracam Też I W Na Za Po".split(" ");
const NEXT_WORDS = "nie to się jest i w na że co a z do jak mi już ale tak za no dzisiaj jutro teraz zaraz będę masz mam jestem jesteś było będzie dla od po bo może tylko jeszcze też mnie cię ci go ją im sobie tam tu gdzie kiedy czy o 5 10 15 minut godzinę domu szkoły szkole pracy pracę sklepu piwo wieczorem rano weekend wszystko nic coś ktoś bardzo dobrze spoko xd haha kocham wiem wiesz chcesz idę idziesz możesz muszę trochę razem później potem dobra".split(" ");

// SwiftKey with its own "Huawei" theme, as those phones came with it. Laid out like the theme's own preview picture.
function swiftKey(pen, { ctx, view, board, wide, bottom, capital }) {
  const row = 54, top = bottom - 4 * row, bar = 43, px = wide / 100, { k } = pen, grey = "#5f5f5f";
  pen.box(0, top, wide, 4 * row, 0, "#e2e2e2");
  pen.box(0, top - bar, wide, bar, 0, "#f2f2f2");
  if (board.opens) pen.middle(KEYBOARD.sk_open, 18, top - bar / 2, "#595959");
  else for (const y of [-7, 0, 7]) pen.box(-5, top - bar / 2 + y - 1.2, 15.5, 2.4, 0, "#959595");
  const write = (text, cx, y, size, color, align = "center") => {
    ctx.font = `400 ${size * k}px ${view.font}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(text, cx * k, y * k);
    ctx.textAlign = "left";
  };
  view.keyboardWords[capital ? "capital" : "small"].forEach((word, i) => write(word, wide * [0.146, 0.5, 0.846][i], top - bar / 2 + 6.4, 18, i === 1 ? "#007dff" : "#595959"));
  const key = (line, from, to, { label, hint, size = 22.6, drop = 39.9, icon, fn }) => {
    const x = from * px, w = (to - from) * px, y = top + line * row;
    pen.patch(KEYBOARD[fn ? "sk_fn" : "sk_key"], x + 2, y + 2, w - 4, row - 4);
    if (icon) pen.middle(KEYBOARD[`sk_${icon}`], x + w / 2, y + row / 2, grey, KEYBOARD[`sk_${icon}`].w * (icon === "enter" ? 0.72 : 0.8));
    if (label) write(label, x + w / 2, y + drop, size, fn ? grey : "#4d4d4d");
    if (hint) write(hint, x + w - 5.3, y + (fn ? 19.3 : 17.7), fn ? 10.5 : 13.8, fn ? "#999" : "rgba(0,0,0,.5)", "right");
  };
  const text = letter => capital ? letter.toUpperCase() : letter;
  [...KEYS[0]].forEach((c, i) => key(0, i * 10, i * 10 + 10, { label: text(c), hint: String((i + 1) % 10) }));
  [...KEYS[1]].forEach((c, i) => key(1, 5 + i * 10, 15 + i * 10, { label: text(c), hint: "@#&*-+=()"[i] }));
  key(2, 0, 13, { icon: capital ? "shifted" : "shift", fn: true });
  [...KEYS[2]].forEach((c, i) => key(2, 15 + i * 10, 25 + i * 10, { label: text(c), hint: "_$\"':;/"[i] }));
  key(2, 87, 100, { icon: "del", fn: true });
  key(3, 0, 13, { label: "123", size: 21.6, drop: 34, fn: true });
  key(3, 13, 25, { label: ",", size: 32, drop: 37, fn: true });
  key(3, 25, 75, {});
  pen.middle(KEYBOARD.sk_logo, wide / 2, top + 3 * row + 33.7, "#979797", 53.7);
  key(3, 75, 87, { label: ".", size: 32, drop: 37, hint: ",!?", fn: true });
  key(3, 87, 100, { icon: "enter", fn: true });
}

// The keyboard of Android 2.3 itself, with the sizes and the way of drawing from its source code (inches there, 160 dp each).
function gingerbreadKeyboard(pen, { ctx, view, wide, bottom, capital }) {
  const high = 46.4, step = high + 5.6, top = bottom - 9.6 - 3 * step - high, { k } = pen, part = id => KEYBOARD[`g2_${id}`];
  const pad = part("bg").pad[2] / 1.5;
  pen.patch(part("bg"), 0, top - pad, wide, bottom - top + pad);
  const key = (line, from, to, { label, size = 20.8, back = "key", icon, hint }) => {
    const x = from * wide, w = (to - from) * wide, y = top + line * step, middle = y + (high + 8 / 1.5) / 2;
    pen.patch(part(back), x, y, w, high);
    if (icon) pen.middle(part(icon), x + w / 2, middle);
    if (hint) pen.patch(part(`n${hint}`), x, y - 2 / 3, w, high);
    if (!label) return;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.73)";
    ctx.shadowBlur = 2.75 * k;
    ctx.font = `700 ${size * k}px ${view.font}`;
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff";
    ctx.fillText(label, (x + w / 2) * k, (middle + size * 0.711 * 0.55) * k);
    ctx.restore();
  };
  const text = letter => capital ? letter.toUpperCase() : letter;
  [...KEYS[0]].forEach((c, i) => key(0, i / 10, (i + 1) / 10, { label: text(c), hint: String((i + 1) % 10) }));
  [...KEYS[1]].forEach((c, i) => key(1, 0.05 + i / 10, 0.15 + i / 10, { label: text(c) }));
  key(2, 0, 0.15, { back: "off", icon: "shift" });
  [...KEYS[2]].forEach((c, i) => key(2, 0.15 + i / 10, 0.25 + i / 10, { label: text(c) }));
  key(2, 0.85, 1, { back: "fn", icon: "del" });
  key(3, 0, 0.2, { back: "fn", label: "?123", size: 13.28 });
  key(3, 0.2, 0.3, { back: "fn", label: "," });
  key(3, 0.3, 0.7, { back: "key", icon: "space" });
  key(3, 0.7, 0.8, { back: "key", label: "." });
  key(3, 0.8, 1, { back: "fn", icon: "enter" });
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
