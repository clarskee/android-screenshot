// Somebody calling, and the government's weather alerts (Alert RCB), as pop-ups at the top of the screen.
// Layouts, colours and words come from each phone's own call and message app (see CREDITS.md).

// Older phones covered the whole screen when somebody called. For the other missing ones no real pop-up was found.
const CALL_PHONES = ["nexus5lollipop", "nexus5x", "pixel2", "pixel3", "pixel6", "pixel8", "galaxyS8", "oneui", "galaxyS24", "redmi"];
const PRIVATE_NUMBER = { galaxyS8: "Numer prywatny", oneui: "Numer prywatny", galaxyS24: "Numer prywatny", redmi: "Numer prywatny", nexus5lollipop: "Numer prywatny" };
const CALLERS = ["Mama", "Mama", "Mama", ""]; // empty: a private number
const callerName = (phone, name) => name || PRIVATE_NUMBER[phone] || "Numer prywatny";

const RCB_FROM = new Date(2018, 11, 12); // the alerts started then; the sender's name is set by law
const RCB_PHONES = ["galaxyS8", "pixel3", "redmi", "p40lite", "oneui", "pixel6", "pixel8", "galaxyS24"];
const hasAlerts = (phone, date) => RCB_PHONES.includes(phone) && date >= RCB_FROM;
// Alerts that were really sent. {1} becomes the day of the screenshot, {2} that day and the next one.
const RCB = [
  { months: [5, 6, 7, 8, 9], text: "Uwaga! Dziś i w nocy ({2}) burze, silny wiatr, ulewny deszcz i lokalnie grad. Możliwe podtopienia. Zabezpiecz również rzeczy, które może porwać wiatr." },
  { months: [5, 6, 7, 8, 9], text: "Uwaga! Dziś ({1}) burze z gradem i silny wiatr. Możliwe przerwy w dostawie prądu. Zabezpiecz rzeczy, które może porwać wiatr." },
  { months: [5, 6, 7, 8], text: "Uwaga! Dziś ({1}) prawdopodobne burze, ulewny deszcz i silny wiatr. Możliwe podtopienia. W trakcie burzy znajdź bezpieczne schronienie." },
  { months: [6, 7, 8], text: "Uwaga! Dziś ({1}) prognozowany upał (pow. 30 st. C). Unikaj słońca, wysiłku fizycznego i odwodnienia organizmu. W przypadku pogorszenia zdrowia dzwoń pod 112." },
  { months: [9, 10], text: "Uwaga! Dziś ({1}) intensywne, nawalne opady deszczu. Możliwe podtopienia. Nie zbliżaj się do wezbranych rzek. Słuchaj poleceń służb." },
  { months: [10, 11, 12, 1, 2, 3, 4], text: "Uwaga! Dziś i jutro ({2}) silny wiatr. Możliwe przerwy w dostawie prądu i trudne warunki na drogach. Zostań w domu, jeśli możesz" },
  { months: [12, 1, 2], text: "Uwaga! Dziś ({1}) silny wiatr, zawieje i zamiecie śnieżne. Bardzo trudne warunki na drogach. Zostań w domu, jeśli możesz." },
  { months: [12, 1, 2], text: "Uwaga! Dziś i jutro ({2}) intensywne opady śniegu. Możliwe zawieje i zamiecie śnieżne, oblodzenia dróg. Zachowaj ostrożność. Śledź komunikaty pogodowe" },
  { months: [11, 12, 1, 2], text: "Uwaga! Dziś w nocy i jutro ({2}) opady marznącego deszczu i gołoledź. Uważaj na drodze i chodniku. Możliwe utrudnienia komunikacyjne" },
];
function rcbText(date, roll) {
  const fitting = RCB.filter(({ months }) => months.includes(date.getMonth() + 1));
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1), [d, m, d2, m2] = [date.getDate(), date.getMonth() + 1, next.getDate(), next.getMonth() + 1].map(pad);
  return fitting[Math.floor(roll * fitting.length)].text.replace("{1}", `${d}.${m}`).replace("{2}", m === m2 ? `${d}/${d2}.${m}` : `${d}.${m}/${d2}.${m2}`);
}

// Google's picture for somebody without one: a letter, 67% of the circle, in one of its colours picked by the name.
const TILE_COLORS = ["#db4437", "#e91e63", "#9c27b0", "#673ab7", "#3f51b5", "#4285f4", "#039be5", "#0097a7", "#009688", "#0f9d58", "#689f38", "#ef6c00", "#ff5722", "#757575"];
function letterTile(view, name, known = true) {
  const [tile, ctx] = newCanvas(192, 192);
  const hash = [...name].reduce((sum, letter) => Math.imul(sum, 31) + letter.charCodeAt(0) | 0, 0);
  ctx.fillStyle = known ? TILE_COLORS[Math.abs(hash) % TILE_COLORS.length] : "#cccccc";
  ctx.beginPath();
  ctx.arc(96, 96, 96, 0, Math.PI * 2);
  ctx.fill();
  if (!known && ["pixel6", "pixel8"].includes(view.phone)) {
    ctx.drawImage(recolour(ALERTS.nobody, "#ffffff", true), 0, 0, 192, 192);
    return tile;
  }
  ctx.font = `400 ${192 * 0.67}px ${view.font}`;
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,255,255,.54)";
  const { actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = ctx.measureText(name[0].toUpperCase());
  ctx.fillText(name[0].toUpperCase(), 96, 96 + (up - down) / 2);
  return tile;
}

function drawAlerts(ctx, view, top) {
  const call = on => {
    const pen = popupPen(on, view), screen = { ctx: on, view, wide: OUT_W / pen.k, bar: top / pen.k, dark: view.theme === "dark" };
    (CALL_LOOKS[view.phone] || googleCall)(pen, screen, callerName(view.phone, view.call), top);
  };
  ctx.save();
  if (view.rcb) drawNotice(ctx, view, on => drawRcb({ ctx: on, view }, top));
  if (view.call != null) OWN_CALLS.includes(view.phone) ? call(ctx) : drawNotice(ctx, view, call);
  ctx.restore();
}

function drawRcb({ ctx, view }, top) {
  const { phone } = view, dark = view.theme === "dark" && ["10", "12"].includes(PHONES[phone].era), samsung = { app: "Wiadomości", icon: ALERTS.sms_s10, color: dark ? "#b0b0b0" : "#757575", actions: ["Przeczytane"] };
  const google = { app: "Wiadomości", icon: ALERTS.sms_g, color: dark ? "#8ab4f8" : "#1a73e8", badge: "#1a73e8", when: true, picture: letterTile(view, "ALERT RCB"), actions: ["Oznacz jako przeczytane"] };
  const look = {
    galaxyS8: samsung, oneui: samsung,
    galaxyS24: { ...google, icon: ALERTS.sms_s24, badge: "#3e91ff", actions: samsung.actions },
    p40lite: { app: "Wiadomości", icon: ALERTS.sms_hw, color: "#6895c6", actions: ["Oznacz jako przeczytaną"] },
    redmi: { icon: ALERTS.mms_mi },
  }[phone] || google;
  drawBanner(ctx, view, top, { title: "ALERT RCB", text: view.rcb, when: true, most: 6, ...look });
}

// ---------- calls ----------

// Google's phone app used an ordinary notification.
function googleCall(pen, { ctx, view }, name, top) {
  const known = Boolean(view.call), old = view.phone === "nexus5x";
  drawBanner(ctx, view, top, {
    app: "Telefon", icon: ALERTS.call_white, title: name, text: old ? "Połączenie przychodzące" : "Połączenie",
    color: "#2a56c6", actions: ["Odrzuć", "Odbierz"], ...(old ? {} : { actionColors: ["#a52714", "#097138"], picture: letterTile(view, name, known) }),
  });
}

const CALL_LOOKS = {
  // Android 5: a card with two buttons under a line, each with its sign.
  nexus5lollipop(pen, { view, wide }, name) {
    pen.box(8, 0, wide - 16, 64 + 1 + 48 + 8, [0, 2], "#ffffff", 8);
    pen.dot(40, 32, 20, "#0288d1");
    pen.middle(ALERTS.call_white, 40, 32, null, 24);
    const time = pen.text(clock(view), wide - 16, 10 + 4 * 1.056, 12, "#737373", { align: "right" });
    pen.text(name, 72, 10, 16, "#212121", { room: wide - 16 - 72 - time - 8 });
    pen.text("Połączenie przychodzące", 72, 10 + 16 * LINE, 14, "#737373");
    pen.box(72, 64, wide - 80, 1, 0, "rgba(0,0,0,.16)");
    const half = (wide - 80) / 2, middle = 65 + 24;
    ["Odrzuć", "Odbierz"].forEach((label, i) => {
      const x = 72 + i * half + 8;
      if (i) pen.middle(ALERTS.call_white, x + 12, middle, "#757575");
      pen.text(label.toUpperCase(), i ? x + 32 : x, middle - 13 * 0.6635, 13, "rgba(0,0,0,.54)", { weight: 500 });
    });
  },
  galaxyS8(pen, { wide }, name) {
    pen.box(0, 0, wide, 108 + 40 + 37, [0, 2], "#252525", 7);
    pen.text("Połączenie przychodzące", 31, 18, 13, "#fafafa", { weight: 300 });
    pen.text(name, 31, 18 + 13 * LINE + 7, 25, "#fafafa", { weight: 700, room: wide - 62 });
    const middle = 108 + 20, half = wide / 2;
    pen.middle(ALERTS.s8_accept, 28 + 13.5, middle);
    pen.text("Odbierz", 28 + 27 + 12, middle - 14 * 0.6635, 14, "#67b54b", { weight: 700 });
    pen.middle(ALERTS.s8_reject, wide - 28 - 13.5, middle);
    pen.text("Odrzuć", wide - 28 - 27 - 12, middle - 14 * 0.6635, 14, "#e05f55", { weight: 700, align: "right" });
    pen.box(18, 148, wide - 36, 1 / pen.k, 0, "#a3a3a3");
    pen.text("WYŚLIJ WIADOMOŚĆ", half, 148 + 18.5 - 13 * 0.6635, 13, "#979797", { weight: 300, align: "center" });
  },
  oneui(pen, { wide, bar, dark }, name) {
    const side = 0, y = bar + 4, ink = dark ? "#fafafa" : "#252525", x = side + 31, head = 14 + 13 * LINE, title = head + 6, body = title + Math.max(30, 25 * LINE) + 6 + 4;
    pen.box(side, y, wide - 2 * side, body + 46 + 6, 26, dark ? "#252525" : "#f7f7f7", 7);
    pen.box(side, y, wide - 2 * side, body, 26, dark ? "#525252" : "#cccccc");
    pen.box(side + 1 / pen.k, y + 1 / pen.k, wide - 2 * side - 2 / pen.k, body - 2 / pen.k, 26, dark ? "#303030" : "#fcfcfc");
    pen.text("Połączenie przychodzące", x, y + 14, 13, ink, { weight: 300 });
    pen.icon(ALERTS.s10_expand, wide - side - 18 - 10 - 17, y + 14, 17, dark ? "#a6a6a6" : "#636363");
    pen.text(name, x, y + title, 25, ink, { weight: 300, room: wide - 2 * x });
    const middle = y + body + 23;
    pen.middle(ALERTS.s10_accept, side + 18 + 10 + 13.5, middle, "#15b76d");
    pen.text("Odbierz", side + 18 + 49, middle - 15 * 0.6635, 15, "#15b76d", { weight: 700 });
    pen.middle(ALERTS.s10_reject, wide - side - 18 - 10 - 13.5, middle, "#f64141");
    pen.text("Odrzuć", wide - side - 18 - 49, middle - 15 * 0.6635, 15, "#f64141", { weight: 700, align: "right" });
  },
  galaxyS24(pen, { wide, bar, dark }, name) {
    const side = 10, y = bar + 8, ink = dark ? "#fafaff" : "#252528", x = side + 24, card = 14 + 20, h = card + 54 + 70;
    pen.box(side, y, wide - 2 * side, h, 22, dark ? "#303030" : "#fcfcfc", 7);
    pen.text("Połączenie przychodzące", x, y + 14 + (20 - 13 * LINE) / 2, 13, ink);
    pen.text(name, x, y + card + 4 - 1, 24, ink, { weight: 600, room: wide - 2 * x });
    const row = y + card + 54, right = wide - side, middle = row + 12 + 21;
    const reject = right - 84 + 16 + 21, accept = right - 84 - 72 + 16 + 21;
    pen.dot(accept, middle, 21, dark ? "#14a866" : "#11a85f");
    pen.middle(ALERTS.s10_accept, accept, middle, "#fafaff");
    pen.dot(reject, middle, 21, "#d93e36");
    pen.middle(ALERTS.s10_reject, reject, middle, "#fafaff");
    const from = side + 20, to = right - 84 - 72 - 16, label = "Wyślij wiadomość";
    pen.box(from, middle - 17, to - from, 34, 19, dark ? "rgba(255,255,255,.1)" : "rgba(0,0,0,.05)");
    const w = Math.min(pen.wide(label, 13), to - from - 30), start = (from + to - w - 18) / 2;
    pen.text(label, start, middle - 13 * 0.6635, 13, ink, { room: w + 1 });
    pen.middle(ALERTS.s24_down, start + w + 2 + 8, middle, ink, 16);
  },
  // MIUI: only two round buttons and who it is.
  redmi(pen, { ctx, view, wide }, name) {
    const night = view.theme === "dark", y = 8, middle = y + 37.5, block = 14 * LINE + 3 + 13 * LINE;
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(0,0,0,.1)";
    ctx.stroke(pen.box(8, y, wide - 16, 75, 11.64, night ? "rgba(23,24,26,.95)" : "rgba(255,255,255,.96)", 10));
    pen.middle(ALERTS.mi_end, 8 + 16 + 36.667 / 2, middle);
    pen.middle(ALERTS.mi_answer, wide - 8 - 16 - 36.667 / 2, middle);
    pen.text(name, wide / 2, middle - block / 2, 14, night ? "#ffffff" : "#000000", { weight: 700, align: "center", room: wide - 140 });
    pen.text("Połączenie przychodzące", wide / 2, middle - block / 2 + 14 * LINE + 3, 13, night ? "rgba(255,255,255,.6)" : "rgba(0,0,0,.6)", { align: "center" });
  },
  // Android 12 and later: the system's own call notification with coloured buttons.
  pixel6(pen, { ctx, view, wide, bar, dark }, name) {
    const y = bar + 8, side = 16, ink = dark ? "#e1e3e5" : "#191c1e", grey = dark ? "#c0c7cd" : "#40484d", x = side + 80;
    pen.box(side, y, wide - 2 * side, 88 + 60, 28, dark ? "#2e3133" : "#fcfcff", 8);
    ctx.drawImage(letterTile(view, name, Boolean(view.call)), (side + 16) * pen.k, (y + 20) * pen.k, 48 * pen.k, 48 * pen.k);
    const bx = side + 16 + 42, by = y + 20 + 42;
    pen.dot(bx, by, 10, dark ? "#2e3133" : "#fcfcff");
    pen.dot(bx, by, 8, "#1a73e8");
    pen.middle(ALERTS.call_white, bx, by, null, 10);
    const line = y + (88 - 28 * LINE - 2) / 2;
    pen.text(name, x, line, 14, ink, { weight: 500, room: wide - side - 48 - x });
    pen.text("Połączenie przychodzące", x, line + 14 * LINE + 2, 14, grey, { room: wide - side - 48 - x });
    pen.dot(wide - side - 28, y + 44, 12, dark ? "#454749" : "#e1e3e5");
    pen.middle(POPUPS.s_more, wide - side - 28, y + 44, ink);
    let at = side + 80;
    for (const [icon, label, color] of [[ALERTS.s_decline, "Odrzuć", "#d93025"], [ALERTS.s_answer, "Odbierz", "#1d873b"]]) {
      const w = 16 + 20 + 6 + pen.wide(label, 14, 500) + 16, middle = y + 88 + 24;
      pen.box(at, middle - 18, w, 36, 18, color);
      pen.middle(icon, at + 26, middle, "#ffffff", 20);
      pen.text(label, at + 42, middle - 14 * 0.6635, 14, "#ffffff", { weight: 500 });
      at += w + 12;
    }
  },
};
CALL_LOOKS.pixel8 = CALL_LOOKS.pixel6;
