"use strict";

// Things a phone puts on the screen by itself: toasts, the low battery warning and the screenshot taken just before.
// Words, sizes and colours come from each phone's own system files, see CREDITS.md.

const TOASTS = ["Zapisano zdjęcie", "Brak połączenia z internetem", "Naciśnij ponownie, aby wyjść"];

// How each phone has them. Phones that aren't here don't, or theirs couldn't be found.
const LOW_BATTERY = {
  gingerbread: "dialog", nexus4: "dialog", nexus5: "dialog", galaxyS3: "dialog", galaxyS4: "dialog",
  nexus5lollipop: "top", nexus5x: "top", pixel2: "top", pixel3: "top", galaxyS6: "top", galaxyS8: "top", oneui: "top", pixel6: "top", pixel8: "top",
};
const LAST_SHOT = { nexus4: "ticker", nexus5: "ticker", galaxyS3: "ticker", pixel3: "top", p40lite: "corner", pixel6: "corner", pixel8: "corner" };

// ---------- which of them are there ----------

// At most settings.limit of them at once, and never two in the same place. What was picked by hand always stays.
function choosePopups(phone, wanted, manual, roll, limit) {
  const place = {
    banner: "top",
    shade: "top",
    call: "top",
    rcb: "top",
    volume: SIDE_PANELS.includes(phone) ? "side" : /^(gingerbread|nexus4|nexus5|galaxyS3|huawei|huaweiDual)$/.test(phone) ? "middle" : "top",
    low: LOW_BATTERY[phone] === "dialog" ? "middle" : "top",
    toast: "bottom",
    keyboard: "bottom",
    tint: "over",
    lastShot: { ticker: "bar", top: "top", corner: "bottom" }[LAST_SHOT[phone]],
  };
  const byHand = wanted.filter(id => manual.includes(id)), others = wanted.filter(id => !manual.includes(id));
  const chosen = new Set(byHand), taken = new Set(byHand.map(id => place[id]));
  const turn = Math.floor(roll * others.length);
  for (const id of [...others.slice(turn), ...others.slice(0, turn)]) {
    if (chosen.size >= limit || taken.has(place[id])) continue;
    chosen.add(id);
    taken.add(place[id]);
  }
  return chosen;
}

// The battery at every screenshot. The one with the warning lands on 15%, and the others follow from it.
function batteryLevels({ start, drain, tethered }, steps, settings, phone) {
  const charges = steps.map(step => step.charge);
  let lowAt = LOW_BATTERY[phone] ? steps.findIndex(step => step.manual?.low === "yes") : -1, level = start.battery;
  if (lowAt < 0 && LOW_BATTERY[phone] && !tethered) lowAt = steps.findIndex(step => step.lowRoll < settings.lowChance);
  if (lowAt >= 0) {
    level = 15;
    for (let i = lowAt; i >= 0; i--) {
      if (i === lowAt || level - charges[i] < 16) charges[i] = 0;
      level = Math.min(100, level + steps[i].gap * drain - charges[i]);
    }
  }
  return steps.map((step, i) => {
    level = i === lowAt ? 15 : Math.min(100, level - step.gap * drain + charges[i]);
    const rescued = level < 4; // it would have died, so somebody plugged it in
    if (rescued) level = step.rescue;
    return { level, charged: rescued || charges[i] > 0, low: i === lowAt };
  });
}

// ---------- drawing ----------

function drawExtras(ctx, view, top, height) {
  const pen = popupPen(ctx, view), screen = { ctx, view, wide: OUT_W / pen.k, bar: top / pen.k, tall: height / pen.k, dark: view.theme === "dark" };
  if (screen.tall < 300) return;
  ctx.save();
  if (view.lastShot && LAST_SHOT[view.phone] === "corner" && screen.tall > 420) SHOT_CORNERS[view.phone](pen, screen);
  if (view.lastShot && LAST_SHOT[view.phone] === "top") {
    const picture = smallCopy(ctx.canvas, 200, true);
    drawNotice(ctx, view, on => drawBanner(on, view, top, {
      app: "System", icon: ICONS.p?.image?.src ? ICONS.p.image : NOTIFICATIONS.image, color: "#5e7b88", title: "Zrzut ekranu został zapisany", text: "Kliknij, by zobaczyć zrzut ekranu",
      when: true, picture, actions: ["Udostępnij", "Edytuj", "Usuń"],
    }));
  }
  if (view.low && LOW_BATTERY[view.phone] === "dialog") lowDialog(pen, screen);
  else if (view.low) drawNotice(ctx, view, on => lowBanner(popupPen(on, view), { ...screen, ctx: on }, top));
  if (view.toast) drawToast(pen, screen);
  ctx.restore();
}

// The screen so far, made small in steps so that it stays smooth. square: only the middle of it.
function smallCopy(from, width, square) {
  const side = Math.min(from.width, from.height);
  let [x, y, w, h] = square ? [(from.width - side) / 2, (from.height - side) / 2, side, side] : [0, 0, from.width, from.height];
  const ratio = h / w;
  do {
    const next = Math.max(width, Math.ceil(w / 2)), [canvas, ctx] = newCanvas(next, Math.round(next * ratio));
    ctx.drawImage(from, x, y, w, h, 0, 0, canvas.width, canvas.height);
    [from, x, y, w, h] = [canvas, 0, 0, canvas.width, canvas.height];
  } while (w > width);
  return from;
}

// ---------- toasts ----------

const TOAST_SHADOW = "rgba(0,0,0,.73)";
const oldToast = (asset, more = {}) => ({ asset, size: 14, ink: "#ffffff", up: 64, glow: true, ...more });
const roundToast = more => ({ size: 14, ink: "rgba(0,0,0,.87)", box: "rgba(238,238,238,.9)", radius: 22, pad: [24, 15], up: 64, ...more });
const samsungToast = (asset, size, more = {}) => ({ asset, size, ink: "#fafafa", pad: [21, 15], least: 17, up: 64, ...more });
const pixelToast = dark => ({ size: 14, ink: dark ? "#e1e3e5" : "#191c1e", box: dark ? "#191c1e" : "#f0f0f3", radius: 28, pad: [16, 12], up: 48, inset: 24, app: true, lift: 2 });
const TOAST_LOOKS = {
  gingerbread: () => oldToast("t_g"),
  nexus4: () => oldToast("t_j"),
  nexus5: () => oldToast("t_k", { font: "Condensed" }),
  galaxyS3: () => oldToast("t_s3"),
  nexus5lollipop: () => oldToast("t_l", { font: "Condensed" }),
  nexus5x: () => oldToast("t_l", { font: "Condensed" }),
  galaxyS4: () => samsungToast("t_s4", 15, { pad: [23, 15], weight: 300 }),
  galaxyS6: () => samsungToast("t_s6", 14),
  galaxyS8: () => samsungToast("t_s8", 14),
  lgG2: () => oldToast("t_lg", { up: 72, glow: false }),
  huawei: () => oldToast("t_hw", { size: 12, glow: false }),
  huaweiDual: () => oldToast("t_hw", { size: 12, glow: false }),
  pixel2: () => roundToast(),
  pixel3: () => roundToast(),
  redmi: () => roundToast(),
  p40lite: dark => ({ size: 14, ink: dark ? "#ffffff" : "rgba(0,0,0,.9)", box: dark ? "#404040" : "rgba(217,217,217,.95)", radius: 18, pad: [16, 8], tall: 36, least: 100, most: 228, up: 64 }),
  oneui: () => ({ size: 16, ink: "#fafafa", box: "rgba(102,102,102,.9)", radius: 22, pad: [20, 9], tall: 44, up: 64 }),
  pixel6: dark => pixelToast(dark),
  pixel8: dark => ({ ...pixelToast(dark), box: dark ? "#191c1e" : "#fcfcff" }),
  galaxyS24: () => ({ size: 16, ink: "#fafaff", box: "rgba(90,90,93,.9)", radius: 22, pad: [20, 9], tall: 44, up: 64 }),
};

function drawToast(pen, { ctx, view, wide, tall, dark }) {
  const { k } = pen, look = TOAST_LOOKS[view.phone](dark), { size, ink, weight = 400, most = 300 } = look;
  const family = look.font && view.font === "Phone" ? look.font : view.font, styled = { ...view, font: family };
  const asset = look.asset && EXTRAS[look.asset], px = asset && asset.w / images.get(asset).naturalWidth;
  const [padX, padY] = look.pad || [asset.pad[0] * px, asset.pad[2] * px], padBottom = look.pad ? padY : asset.pad[3] * px;
  const icon = look.app ? 24 + 10 : 0;
  ctx.font = `${weight} ${size * k}px ${family}`;
  ctx.textAlign = "left";
  const measure = line => richText(ctx, styled, line, size * k) / k;
  let lines = wrap(measure, view.toast, Math.min(most, wide - 32) - 2 * padX - icon);
  if (lines.length > 2) lines = [lines[0], lines.slice(1).join(" ")];
  lines = lines.map(line => shorten(measure, line, wide - 32 - 2 * padX - icon));
  const line = size * 1.327, words = Math.max(...lines.map(measure)), block = Math.max(lines.length * line, look.least && !look.tall ? look.least : 0);
  const w = Math.max(words + icon + 2 * padX, look.tall && look.least || 0, asset ? asset.w * 0.6 : 0);
  const h = Math.max(block + padY + padBottom, look.app ? 44 : 0, look.tall || 0, asset ? asset.h : 0);
  const nav = PHONES[view.phone].nav ?? (view.phone === "oneui" ? 48 : 0);
  const x = (wide - w) / 2, y = tall - Math.max(nav, look.inset || 0) - look.up - h;
  if (asset) pen.patch(asset, x, y, w, h);
  else pen.box(x, y, w, h, look.radius, look.box, look.lift || 0);
  if (look.app) roundIcon(ctx, view.time < new Date(2020, 9, 13) ? POPUPS.orca : EXTRAS.orca21, x + padX, y + (h - 24) / 2, 24, k);
  const from = x + padX + icon + (w - 2 * padX - icon - words) / 2, first = y + padY + (h - padY - padBottom - lines.length * line) / 2;
  ctx.save();
  if (look.glow) Object.assign(ctx, { shadowColor: TOAST_SHADOW, shadowBlur: 3.3 });
  ctx.font = `${weight} ${size * k}px ${family}`;
  ctx.fillStyle = ink;
  lines.forEach((text, i) => richText(ctx, styled, text, size * k, from * k, (first + i * line + size * 1.056) * k, ink));
  ctx.restore();
}

function roundIcon(ctx, asset, x, y, size, k) {
  ctx.save();
  ctx.beginPath();
  ctx.arc((x + size / 2) * k, (y + size / 2) * k, size / 2 * k, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(images.get(asset), x * k, y * k, size * k, size * k);
  ctx.restore();
}

// ---------- the previous screenshot ----------

// A picture of the screen with round corners.
function preview(pen, ctx, shot, x, y, w, h, radius) {
  const path = pen.box(x, y, w, h, radius, "#000");
  ctx.save();
  ctx.clip(path);
  ctx.drawImage(shot, x * pen.k, y * pen.k, w * pen.k, h * pen.k);
  ctx.restore();
}

const SHOT_CORNERS = {
  p40lite(pen, { ctx, wide, tall }) {
    const shot = smallCopy(ctx.canvas, 270), w = wide * 0.25, h = w * shot.height / shot.width, x = 8 + 3, y = tall - 40 - h;
    pen.patch(EXTRAS.p40_shadow, x - 3, y - 3, w + 8, h + 7.75);
    preview(pen, ctx, shot, x, y, w, h, 8); // the corners of its frame
  },
  pixel6(pen, screen) {
    chipsCorner(pen, screen, { left: 16, up: 8, radius: 24, inner: 20, bar: { up: 0, h: 56, radius: 18 }, chip: { h: 40, radius: 8, icon: 18, end: 12 }, chipColor: "#d1e5f4", chipInk: "#191c1e", surface: screen.dark ? "#2e3133" : "#fcfcff" });
  },
  pixel8(pen, screen) {
    chipsCorner(pen, screen, { left: 16, up: 14, radius: 16, inner: 12, bar: { up: 6, h: 64, radius: 20 }, chip: { h: 48, radius: 16, icon: 24, end: 16 }, ...(screen.dark
      ? { chipColor: "#b5cad7", chipInk: "#20333d", surface: "#37393b" } : { chipColor: "#4e616c", chipInk: "#ffffff", surface: "#fcfcff" }) });
  },
};

// Android 12 and later: the picture in the corner, and what can be done with it on a bar beside it.
function chipsCorner(pen, { ctx, view, wide, tall }, { left, up, radius, inner, bar, chip, chipColor, chipInk, surface }) {
  const shot = smallCopy(ctx.canvas, 270), floor = tall - 24, w = 80, h = w * shot.height / shot.width;
  const chips = [["Udostępnij", EXTRAS.sh_share], ["Edytuj", EXTRAS.sh_edit]].map(([label, icon]) => {
    ctx.font = `500 ${14 * pen.k}px ${view.font}`;
    return { label, icon, w: 12 + chip.icon + 8 + ctx.measureText(label).width / pen.k + chip.end };
  });
  const from = left + w + 8, end = Math.min(wide - 8, from + chips.reduce((sum, item) => sum + 8 + item.w, 0) + 8), y = floor - bar.up - bar.h;
  pen.box(8, y, end - 8, bar.h, bar.radius, surface, 4);
  let x = from;
  for (const { label, icon, w: long } of chips) {
    x += 8;
    const cy = y + bar.h / 2;
    pen.box(x, cy - chip.h / 2, long, chip.h, chip.radius, chipColor);
    pen.middle(icon, x + 12 + chip.icon / 2, cy, chipInk, chip.icon);
    pen.text(label, x + 12 + chip.icon + 8, cy - 14 * 0.6635, 14, chipInk, { weight: 500 });
    x += long;
  }
  const bottom = floor - up;
  pen.box(left, bottom - h - 8, w + 8, h + 8, radius, surface, 8);
  preview(pen, ctx, shot, left + 4, bottom - h - 4, w, h, inner);
}

// Android 4: for a moment the whole bar says that it is being saved.
function drawTicker(ctx, view, k, mid) {
  const phone = PHONES[view.phone], { asset } = notificationAsset(phone, "image"), scale = Math.min(1, 25 / Math.max(asset.w, asset.h));
  ctx.globalAlpha = 1;
  const w = asset.w * scale * k, h = asset.h * scale * k;
  ctx.drawImage(recolour(asset, null), (6 + 12.5) * k - w / 2, mid - h / 2, w, h);
  ctx.font = `400 ${14 * k}px ${view.font}`;
  ctx.fillStyle = "#fff";
  ctx.textAlign = "left";
  ctx.fillText("Zapisywanie zrzutu ekranu...", (6 + 25 + 4) * k, mid + 14 * 0.355 * k);
}

// ---------- low battery ----------

function lowDialog(pen, screen) {
  const { ctx, wide, bar, tall, view } = screen, nav = PHONES[view.phone].nav || 0, { k } = pen;
  ctx.fillStyle = "rgba(0,0,0,.6)";
  ctx.fillRect(0, Math.round(bar * k), OUT_W, Math.round((tall - nav) * k) - Math.round(bar * k));
  LOW_DIALOGS[view.phone](pen, { ...screen, middle: h => bar + (tall - nav - bar - h) / 2, percent: `${view.battery}%` });
}

const LINE = 1.327; // the height of a line of text, in text sizes

function holoLow(pen, { wide, middle, percent }, bg, warn, picture) {
  const pad = 8, w = wide * 0.95, x = (wide - w) / 2, left = x + pad, inner = w - 2 * pad, line = 18 * LINE;
  const body = 16 + 2 * line + 16 + picture.h + 16, h = 2 * pad + 64 + 2 + body + 1 + 48, y = middle(h);
  pen.patch(POPUPS[bg], x, y, w, h);
  pen.icon(warn, left + 16, y + pad + 16);
  pen.text("Podłącz ładowarkę", left + 16 + 32 + 8, y + pad + 32 - 22 * 0.6635, 22, "#33b5e5");
  let at = y + pad + 64;
  pen.box(left, at, inner, 2, 0, "#33b5e5");
  at += 2 + 16;
  pen.text("Bateria wkrótce się rozładuje.", left + 16, at, 18, "#fff");
  pen.text(`Pozostało: ${percent}`, left + 16, at + line, 18, "#fff");
  pen.icon(picture, wide / 2 - picture.w / 2, at + 2 * line + 16);
  at += body - 16;
  pen.box(left, at, inner, 1, 0, "rgba(255,255,255,.15)");
  pen.box(wide / 2 - 0.5, at + 1 + 8, 1, 32, 0, "rgba(255,255,255,.15)");
  const words = at + 1 + 24 - 14 * 0.6635;
  pen.text("Użycie baterii", left + inner / 4, words, 14, "#fff", { align: "center" });
  pen.text("OK", left + inner * 3 / 4, words, 14, "#fff", { align: "center" });
}

const LOW_DIALOGS = {
  gingerbread(pen, { wide, middle, percent }) {
    const w = wide * 0.9, x = (wide - w) / 2 + 9, inner = w - 12, cx = x + inner / 2, left = x + 19 / 1.5, line = 18 * LINE;
    const pic = EXTRAS.d_g_pic, title = Math.max(54, 10 + 9 + 22 * LINE + 10), foot = 23 / 1.5;
    const body = 5 + 2 * line + 6.7 + 6.7 + pic.h + 10 + 5, buttons = 4 + 48 + foot, h = title + body + buttons, y = middle(h);
    pen.patch(EXTRAS.d_g_top, x, y, inner, title);
    pen.patch(EXTRAS.d_g_mid, x, y + title, inner, body);
    pen.patch(EXTRAS.d_g_end, x, y + title + body, inner, buttons);
    pen.icon(EXTRAS.d_g_warn, left + 6, y + 10 + 6);
    pen.text("Podłącz ładowarkę", left + 6 + 32 + 10, y + 10 + 6 + 16 - 22 * 0.6635, 22, "#fff");
    const at = y + title + 5;
    pen.text("Bateria się rozładowuje:", left + 19, at, 18, "#fff");
    pen.text(`Pozostało: ${percent} lub mniej.`, left + 19, at + line, 18, "#fff");
    pen.icon(pic, cx - pic.w / 2, at + 2 * line + 13.4);
    const top = y + title + body + 4, half = (inner - 2 * 19 / 1.5 - 4) / 2;
    ["OK", "Użycie baterii"].forEach((label, i) => {
      const bx = left + 2 + i * half;
      pen.patch(EXTRAS.d_g_btn, bx, top, half, 48);
      pen.text(label, bx + half / 2, top + 22.5 - 14 * 0.6635, 14, "#000", { align: "center" });
    });
  },
  nexus4: (pen, screen) => holoLow(pen, screen, "j_bg", EXTRAS.d_j_warn, EXTRAS.d_j_pic),
  nexus5: (pen, screen) => holoLow(pen, screen, "k_bg", EXTRAS.d_k_warn, EXTRAS.d_k_pic),
  galaxyS3(pen, { wide, middle, percent }) {
    const pad = 6.5, w = wide - 16, x = 8, left = x + pad, inner = w - 2 * pad, line = 18 * LINE, pic = EXTRAS.d_s3_pic;
    const title = 48, body = 16 + line + 16 + pic.h + 16, h = pad + title + body + 47 + pad, y = middle(h);
    pen.patch(EXTRAS.d_s3_top, x, y, w, pad + title);
    pen.patch(EXTRAS.d_s3_mid, x, y + pad + title, w, body);
    pen.patch(EXTRAS.d_s3_end, x, y + pad + title + body, w, 47 + pad);
    pen.icon(EXTRAS.d_s3_warn, left + 8, y + pad + 8);
    pen.text("Podłącz ładowarkę", left + 8 + 32 + 8, y + pad + 24 - 21 * 0.6635, 21, "#f5f5f5");
    const at = y + pad + title + 16;
    pen.text(`Pozostało ${percent}`, left + 16, at, 18, "#fff");
    pen.icon(pic, wide / 2 - pic.w / 2, at + line + 16);
    const top = y + pad + title + body + 4, half = (inner - 8) / 2;
    ["Użycie baterii", "OK"].forEach((label, i) => {
      const bx = left + 4 + i * half;
      pen.patch(EXTRAS.d_s3_btn, bx + 1, top, half - 2, 39);
      pen.text(label, bx + half / 2, top + 19.5 - 17 * 0.6635, 17, "#000", { weight: 700, align: "center" });
    });
  },
  galaxyS4(pen, { wide, middle, percent }) {
    const w = 334, x = (wide - w) / 2, line = 18 * LINE, pic = EXTRAS.d_s4_pic, light = { weight: 300 };
    const title = 24 + 18 * LINE, body = 22 + line + 16 + pic.h + 22, h = title + body + 48 + 16, y = middle(h);
    pen.box(x, y, w, h, 2, "#fafafa", 12);
    // Too long for one line, so Android sets it smaller.
    pen.text("Niski poziom naładowania baterii", x + 24, y + 24, 18, "#000", { weight: 500, room: w - 48 });
    pen.text(`Pozostało ${percent}`, x + 24, y + title + 22, 18, "#000", light);
    pen.icon(pic, wide / 2 - pic.w / 2, y + title + 22 + line + 16);
    const words = y + title + body + 24 - 15 * 0.6635;
    const ok = pen.text("OK", x + w - 16 - 16, words, 15, "#000", { weight: 500, align: "right" });
    pen.text("Użycie baterii", x + w - 16 - 16 - Math.max(ok, 16) - 32, words, 15, "#000", { weight: 500, align: "right" });
  },
};

const SAVER_TEXT = "Naładuj telefon lub dotknij tutaj, aby włączyć Tryb oszczędzania energii.";

function lowBanner(pen, screen, top) {
  const { ctx, view, bar, wide, dark } = screen, { phone } = view, percent = `${view.battery}%`, left = `Pozostało ${percent}`;
  if (phone === "galaxyS6" || phone === "galaxyS8") return samsungLow(pen, view, wide);
  if (phone === "nexus5lollipop") return lollipopLow(pen, wide, left);
  if (phone === "pixel6") return materialYouLow(pen, screen, "Bateria może się wkrótce wyczerpać", left, ["Włączyć Oszczędzanie baterii?"]);
  if (phone === "pixel8") {
    return materialYouLow(pen, screen, "Włączyć Oszczędzanie baterii?", `Masz już tylko ${percent} baterii. Oszczędzanie baterii uruchamia ciemny motyw, ogranicza aktywność w tle i opóźnia powiadomienia.`, ["Nie, dziękuję", "Włącz"]);
  }
  const plain = { icon: EXTRAS.low, title: "Niski poziom baterii", text: left, app: "System Android", color: "#db3b06", actionColor: "#ce2e00", actions: ["Włącz oszczędzanie baterii"] };
  drawBanner(ctx, view, top, {
    nexus5x: plain,
    pixel2: plain,
    pixel3: { ...plain, app: "Ustawienia", title: "Bateria może się wkrótce wyczerpać", color: "#dd3901", actionColor: "#dd3901", actions: ["Włączyć Oszczędzanie baterii?"] },
    oneui: { ...plain, icon: EXTRAS.low_s10, app: "Pielęgnacja urządzenia", title: `Naładowanie baterii ${percent}`, text: SAVER_TEXT, color: dark ? "#f4511e" : "#db3600", actionColor: dark ? "#f4511e" : "#db3600", actions: ["Zamknij"] },
  }[phone]);
}

// Android 5: the sign in a circle, and its button under a line.
function lollipopLow(pen, wide, text) {
  pen.box(8, 0, wide - 16, 10 + 30 * LINE + 10 + 1 + 48 + 8, [0, 2], "#ffffff", 8);
  pen.dot(40, 32, 20, "#f4511e");
  pen.middle(EXTRAS.low, 40, 32, "#ffffff", 18);
  pen.text("Niski poziom baterii", 72, 10, 16, "#212121");
  pen.text(text, 72, 10 + 16 * LINE, 14, "#737373");
  const y = 10 + 30 * LINE + 10;
  pen.box(72, y, wide - 80, 1, 0, "rgba(0,0,0,.16)");
  pen.text("WŁĄCZ OSZCZĘDZANIE BATERII", 72, y + 1 + 24 - 13 * 0.6635, 13, "rgba(0,0,0,.54)", { weight: 500, room: wide - 88 });
}

function samsungLow(pen, view, wide) {
  const old = view.phone === "galaxyS6", color = old ? "#d73803" : "#e90101", head = old ? 10 + 11 * LINE / 2 : 16, title = head + (old ? 11 * LINE / 2 : 12);
  const text = title + 15 * LINE + 2, size = 13, body = old ? "Naładuj urządzenie lub dotknij tutaj, aby włączyć Tryb oszczędzania energii." : SAVER_TEXT;
  const lines = pen.lines(body, size, wide - 48, 2), end = text + lines.length * size * LINE, button = 38;
  pen.box(0, 0, wide, end + 4 + button + (old ? 0 : 6), 0, "#fafafa", 8);
  pen.middle(EXTRAS.low, 24 + 7, head, color, 14);
  pen.text("System Android", 24 + 14 + 5, head - 11 * 0.6635, 11, color);
  pen.text(`Naładowanie baterii ${view.battery}%`, 24, title, 15, "#252525");
  lines.forEach((line, i) => pen.text(line, 24, text + i * size * LINE, size, "#515151"));
  pen.text("Zamknij", wide - (old ? 20 : 24), end + 4 + button / 2 - 14 * 0.6635, 14, color, { weight: 700, align: "right" });
}

// Android 12 and later: no app name, and room for the button under the text.
function materialYouLow(pen, { view, wide, bar, dark }, title, text, actions) {
  const x = 16, y = bar + 8, w = wide - 32, ink = dark ? "#e1e3e5" : "#191c1e", grey = dark ? "#c0c7cd" : "#40484d", red = dark ? "#f4511e" : "#d23a08", surface = dark ? "#2e3133" : "#fcfcff";
  pen.box(x, y, w, 88 - 20 + 60, 28, surface, 8);
  pen.dot(x + 28, y + 44, 12, red);
  pen.middle(EXTRAS.low, x + 28, y + 44, surface, 16);
  const from = x + 52, right = x + w - 16, room = right - from - 24 - 12, line = y + (88 - 28 * LINE - 2) / 2;
  pen.text(title, from, line, 14, ink, { weight: 500, room });
  pen.text(text, from, line + 14 * LINE + 2, 14, grey, { room });
  pen.dot(right - 12, y + 44, 12, dark ? "#454749" : "#e1e3e5");
  pen.middle(POPUPS.s_more, right - 12, y + 44, ink);
  let at = from;
  for (const label of actions) at += pen.text(label, at, y + 68 + 30 - 14 * 0.6635, 14, red, { weight: 500 }) + 28;
}
