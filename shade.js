"use strict";

// The notification shade, caught while it was being pulled down. Sizes, colours and icons are from Android 9 and
// from the Galaxy S8's own system files, and so is the way it moves, see CREDITS.md.

// head: the quick settings, strip: the row of small icons under them that every notification is in until there is room for it.
const SHADES = {
  galaxyS8: { head: 95, gap: 0, strip: 32, side: 0, card: 82, dim: 0.62, power: 1, tiles: ["wifi", "sound", "bluetooth", "rotate", "torch", "plane"] },
  pixel3: { head: 176, gap: 4, strip: 32, side: 4, card: 92, dim: 0.7, power: 0.8, tiles: ["wifi", "bluetooth", "dnd", "torch", "rotate", "saver"] },
};
const MONTHS_OF = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];
// What the apps told Android to colour their icon with. The rest get the colour the system uses for itself.
const NOTICE_COLORS = {
  messenger: "#0084ff", facebook: "#3b5998", whatsapp: "#075e54", instagram: "#262626", youtube: "#ff0000", gmail: "#db4437", email: "#db4437",
  snapchat: "#757575", missed_call: "#2a56c6", voicemail: "#2a56c6", chat: "#2a56c6",
};

// How far down the finger is, in dp, and what that does: the share of the way the panel has come, and how dark the rest is.
function shadeAt(look, pulled, notices) {
  const start = look.strip - (look.strip - 24) / 2, end = look.head + look.gap + look.strip, finger = start + (end - start) * pulled;
  const most = end + notices * look.card, reach = finger / most * 1.2 - 0.2;
  const dark = reach <= 0 ? 0 : 1 - 0.5 * (1 - Math.cos(Math.PI * (1 - reach) ** 2));
  return { up: pulled - 1, dark: dark ** look.power * look.dim };
}

function drawPulledShade(ctx, view) {
  const look = SHADES[view.phone], phone = PHONES[view.phone], k = screenScale(view), wide = OUT_W / k, pen = popupPen(ctx, view);
  const names = (view.chat || view.banner) && !view.notifications.includes("messenger") ? ["messenger", ...view.notifications] : [...view.notifications];
  if (!names.length) names.push("image");
  const { up, dark } = shadeAt(look, view.shade, names.length);
  ctx.fillStyle = `rgba(0,0,0,${dark})`;
  ctx.fillRect(0, 0, OUT_W, ctx.canvas.height);
  const icon = name => SHADE_ICONS[name], stripTop = (look.head + look.gap) * (1 + up), date = new Date(view.time);
  const day = `${["niedz.", "pon.", "wt.", "śr.", "czw.", "pt.", "sob."][date.getDay()]}, ${date.getDate()} ${MONTHS_OF[date.getMonth()]}`;
  const on = { wifi: view.wifi > 0, sound: !view.extras.includes("silent") && !view.extras.includes("vibrate"), bluetooth: view.extras.includes("bluetooth"), dnd: false, rotate: view.shadeRotates, torch: false, plane: false, saver: false };

  // The strip with the icons, which the quick settings slide over.
  const strip = (pitch, first, size, right) => names.slice(0, 7).forEach((name, i) => {
    const { asset } = notificationAsset(phone, name), cx = first + pitch * i;
    if (!asset || cx + size / 2 > right) return;
    const img = images.get(asset), [bx, by, bw, bh] = asset.box || [0, 0, asset.w, asset.h], natural = img.naturalWidth / asset.w, scale = size / Math.max(bw, bh);
    const color = keepsColour(name, view.time) || /^(jf|n):/.test(name) && !phone.themes ? null : NOTICE_COLORS[name] || "#607d8b";
    ctx.drawImage(recolour(asset, color, true), bx * natural, by * natural, bw * natural, bh * natural, (cx - bw * scale / 2) * k, (stripTop + look.strip / 2 - bh * scale / 2) * k, bw * scale * k, bh * scale * k);
  });

  ctx.save();
  if (view.phone === "galaxyS8") {
    const ink = "#252525", words = { size: 13, weight: 700 };
    pen.box(0, 0, wide, stripTop + look.strip, 0, "#fafafa", 3);
    ctx.font = `${words.weight} ${words.size * k}px Condensed`;
    ctx.fillStyle = "rgba(37,37,37,.85)";
    let x = wide - 24;
    for (const text of ["WYCZYŚĆ", "USTAW. POWIADAMIANIA"]) {
      x -= ctx.measureText(text).width / k;
      ctx.fillText(text, x * k, (stripTop + 16 + words.size * 0.356) * k);
      x -= 30;
    }
    strip(18, 24 + 9, 13, x + 24);
    ctx.translate(0, look.head * up * k);
    pen.box(0, 0, wide, look.head, 0, "#fafafa");
    ctx.fillStyle = "#d0d0d0";
    ctx.fillRect(0, look.head * k - 1, OUT_W, 2);
    const line = 22.9 + 14 * 0.356, put = (text, left, alpha) => {
      ctx.font = `400 ${14 * k}px Condensed`;
      ctx.fillStyle = ink;
      ctx.globalAlpha = alpha;
      ctx.fillText(text, left * k, line * k);
      ctx.globalAlpha = 1;
      return left + ctx.measureText(text).width / k;
    };
    const after = put(clock(view), 24, 1);
    ctx.fillStyle = "rgba(37,37,37,.4)";
    ctx.fillRect(Math.round((after + 8) * k) - 1, 18 * k, 2, 11 * k);
    put(day, after + 16, 0.8);
    pen.middle(icon("s8_gear"), wide - 38, 22, "#656565");
    const step = (wide - 38 - 38) / (look.tiles.length - 1);
    look.tiles.forEach((name, i) => {
      const kind = name === "wifi" ? view.wifi && view.wifi < 4 ? `wifi${view.wifi}` : "wifi" : name === "sound" && !on.sound ? view.extras.includes("silent") ? "mute" : "vibrate" : name;
      pen.middle(icon(`s8_${kind}`), 38 + step * i, 60, on[name] || kind === "vibrate" ? "#56c0e5" : name === "plane" ? "#252525" : "#bababa", 38);
    });
    pen.middle(icon("s8_handle"), wide / 2, 87, "#505050");
  } else {
    const card = wide - 2 * look.side;
    pen.box(look.side, stripTop, card, look.strip, 8, "#fff", 3);
    strip(17.5, look.side + 19.4, 11.5, wide - 16);
    ctx.translate(0, look.head * up * k);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, -2 * k, OUT_W, 50 * k);
    const under = ctx.createLinearGradient(0, 48 * k, 0, 174 * k);
    under.addColorStop(0, "#000");
    under.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = under;
    ctx.fillRect(0, 48 * k, OUT_W, 126 * k);
    pen.box(look.side, 48, card, 128, 8, "#fff", 2);
    // Its own clock and battery, and the signal under them.
    const bare = { ...view, notifications: [], chat: null, extras: [], showPercent: true };
    drawPhoneBar(ctx, bare, { icon: "#ffffff" }, { ...phone, mid: 24.5, right: [["percent", 14.7], ["battery", 4]] });
    drawPhoneBar(ctx, { ...bare, extras: view.extras }, { icon: "#606060" }, { ...phone, mid: 66.5, clock: { ...phone.clock, left: 0 }, right: phone.right.filter(([part]) => !["percent", "battery"].includes(part)).map((part, i) => i ? part : ["signal", 15.4]) });
    pen.text(day, 14.7, 65 - 12 * 0.7, 12, "#212121");
    const first = look.side + 17.8 + 24, step = (wide - 2 * first) / 5;
    look.tiles.forEach((name, i) => {
      const cx = first + step * i, kind = name === "wifi" ? `wifi${view.wifi || 4}` : name;
      pen.box(cx - 22, 114.3 - 22, 44, 44, 22, on[name] ? "#1a73e8" : "#dadada");
      pen.middle(icon(`p_${kind}`), cx, 114.3, on[name] ? "#ffffff" : "#606060", 24);
    });
    pen.box(wide / 2 - 12, 156.2, 24, 4, 2, "#e5e5e5");
  }
  ctx.restore();
}
