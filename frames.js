"use strict";

// The apps a picture can be open in. Sizes are in dp, from the apps' own layouts:
// Chrome 55 to 120 (its source code), Messenger from 2013 and 2016, and, for Google Images,
// measured from real screenshots. An app is only offered for dates its design is known for.
const FRAMES = {
  facebook: { name: "Facebook post", when: [["2016-03-01", "2020-01-01"]] },
  messenger: { name: "Messenger photo", when: [["2013-04-12", "2018-01-01"]] },
  web: { name: "Chrome", when: [["2015-03-20", "2100-01-01"]] },
  link: { name: "Link in Messenger", when: [["2016-01-01", "2018-01-01"]] },
  jbzd: { name: "JBZD with comments", when: [["2021-06-01", "2022-05-01"]] },
  google: { name: "Google Images", when: [["2013-07-01", "2018-09-01"], ["2020-05-01", "2022-10-01"]] },
};
const between = (time, spans) => spans.some(([from, to]) => time >= new Date(from) && time < new Date(to));
const frameFits = (id, time) => between(time, FRAMES[id].when);

const hex = n => Array.from({ length: n }, () => "0123456789abcdef"[int(0, 15)]).join("");
const letters = n => Array.from({ length: n }, () => "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"[int(0, 61)]).join("");
const digits = n => Array.from({ length: n }, (_, i) => int(i ? 0 : 1, 9)).join("");
// Where pictures are really stored, and how their addresses look. d: the date.
const HOSTS = [
  [["2013-01-01", "2016-09-01"], d => `http://img.jbzd.pl/${d}/${hex(32)}.jpg`],
  [["2016-09-01", "2018-06-01"], d => `http://img.jbzd.pl/${d}/${hex(32)}.jpg`],
  [["2019-11-01", "2100-01-01"], d => `https://i1.jbzd.com.pl/contents/${d}/normal/${letters(32)}.jpg`],
  [["2012-01-01", "2018-01-01"], d => `http://i1.kwejk.pl/k/obrazki/${d}/${hex(32)}.jpg`],
  [["2018-01-01", "2100-01-01"], d => `https://i1.kwejk.pl/k/obrazki/${d}/${letters(16)}.jpg`],
  [["2012-01-01", "2018-06-01"], () => { const h = hex(32); return `http://img.wiocha.pl/images/${h[0]}/${h[1]}/${h}.jpg`; }],
  [["2018-06-01", "2021-01-01"], () => { const h = hex(32); return `https://img.wiocha.pl/images/${h[0]}/${h[1]}/${h}.jpg`; }],
  [["2015-12-01", "2018-06-01"], () => { const n = String(int(3725000, 3900000)); return `http://img.besty.pl/images/${n.slice(0, 3)}/${n.slice(3, 5)}/${n}.jpg`; }],
  [["2018-06-01", "2100-01-01"], () => { const n = String(int(3940000, 4150000)); return `https://img.besty.pl/images/${n.slice(0, 3)}/${n.slice(3, 5)}/${n}.jpg`; }],
  [["2010-01-01", "2016-06-01"], () => `http://i.imgur.com/${letters(7)}.jpg`],
  [["2016-06-01", "2100-01-01"], () => `https://i.imgur.com/${letters(7)}.jpg`],
  [["2014-06-01", "2100-01-01"], () => `https://scontent-waw1-1.xx.fbcdn.net/v/t1.0-9/${digits(8)}_${digits(15)}_${digits(19)}_n.jpg?oh=${hex(32)}`],
  [["2016-09-01", "2100-01-01"], () => `https://i.redd.it/${letters(12).toLowerCase()}.jpg`],
  [["2017-06-01", "2100-01-01"], () => { const h = hex(32); return `https://i.pinimg.com/736x/${h.slice(0, 2)}/${h.slice(2, 4)}/${h.slice(4, 6)}/${h}.jpg`; }],
  [["2016-06-01", "2100-01-01"], () => `https://cdn.discordapp.com/attachments/${digits(18)}/${digits(18)}/unknown.png`],
  [["2013-01-01", "2100-01-01"], () => `https://pbs.twimg.com/media/${letters(15)}.jpg`],
];
// Where Google found the picture.
const SOURCES = [
  ["jbzd.com.pl", "JBZD.com.pl"], ["kwejk.pl", "KWEJK.pl"], ["demotywatory.pl", "Demotywatory.pl"], ["www.wiocha.pl", "Wiocha.pl"],
  ["joemonster.org", "Joe Monster"], ["www.wykop.pl", "Wykop.pl"], ["besty.pl", "Besty.pl"], ["memy.pl", "Memy.pl"], ["komixxy.pl", "Komixxy.pl"], ["chamsko.pl", "Chamsko.pl"], ["paczaizm.pl", "Paczaizm.pl"], ["www.pinterest.com", "Pinterest"],
];

function randomFrame() {
  return {
    rolls: Object.fromEntries(["messenger", "web", "jbzd", "google", ...NEW_FRAMES].map(id => [id, Math.random() * 100])),
    inMessenger: chance(0.5),
    castRoll: Math.random() * 100,
    urls: HOSTS.map(([, make]) => make("DATE")),
    hostRoll: Math.random(),
    size: [pick([600, 640, 720, 800, 960, 1080, 1200]), 0],
    tabs: int(1, 42),
    source: pick(SOURCES),
    friend: randomPerson().full,
    sruba: chance(0.08) ? pick(SRUBA_NAMES) : null,
    avatar: randomAvatar(false),
    photo: int(1, 40), more: int(0, 160),
    ago: int(1, 600),
    short: letters(10),
    app: randomApp(),
    page: randomJbzd(),
    related: sample(AVATAR_IDS[pick(["landscape", "landscape", "car", "motorcycle"])], 8),
  };
}

// The apps this picture could be open in by the sliders, the luckiest first. One at 100% goes before all others.
function appsWanted(step) {
  const luck = {};
  for (const [name, roll] of [["facebook", step.facebookRoll], ...Object.entries(step.frame.rolls)]) {
    const most = settings[`${name}Chance`];
    if (roll < most) luck[name] = most === 100 ? roll / 100 - 1 : roll / most;
  }
  return Object.keys(luck).sort((a, b) => luck[a] - luck[b]);
}

// Which app this picture is open in, or null for the gallery.
function frameFor(step, time, manual, marks) {
  const { sruba } = step.frame, date = new Date(time);
  let { frame } = step;
  let id = manual.opened;
  if (id === "gallery") return null;
  if (!id) id = appsWanted(step).find(name => frameFits(name, time));
  if (!id) return null;
  if (id === "web" && !manual.opened && frame.inMessenger && frameFits("link", time)) id = "link";
  if (id === "facebook" || !frameFits(id, time)) return null;
  if (id === "jbzd") return { id, url: jbzdUrl(frame.page), page: frame.page, tabs: frame.tabs, bar: null, pictures: frame.page.comments.map(said => said.face).filter(Boolean) };
  // Only where the name stands beside the picture.
  if (sruba && ["messenger", "whatsapp", "snapchat"].includes(id)) frame = { ...frame, avatar: SRUBA, friend: sruba };
  if (manual.avatar) frame = { ...frame, avatar: manual.avatar, friend: manual.avatar === SRUBA ? step.srubaName : step.frame.friend };
  if (manual.name) frame = { ...frame, friend: manual.name };
  // A picture with a site's watermark is on that site.
  const site = marks.length ? marks[0].replace("Old", "") : "", from = SOURCES.find(([host]) => site && host.includes(site));
  const here = HOSTS.map((entry, i) => i).filter(i => site && frame.urls[i].includes(site) && between(time, [HOSTS[i][0]]));
  const known = here.length ? here.map(i => [null, i]) : HOSTS.map(([span], i) => [span, i]).filter(([span]) => between(time, [span]));
  const url = manual.url || frame.urls[known[Math.floor(frame.hostRoll * known.length)][1]].replace("DATE", `${date.getFullYear()}/${pad(date.getMonth() + 1)}`);
  const pictures = id === "messenger" ? [frame.avatar] : id === "google" ? frame.related : id === "youtube" ? [frame.avatar, ...frame.app.thumbs] : NEW_FRAMES.includes(id) ? [frame.avatar] : [];
  if (NEW_FRAMES.includes(id)) return { id, bar: appBar(id, time, manual.phone), friend: frame.friend, avatar: frame.avatar, ago: frame.ago, short: frame.short, app: frame.app, cast: id === "youtube" && frame.castRoll < settings.castChance, pictures };
  return { id, url, tabs: frame.tabs, size: frame.size, source: from || frame.source, bar: id === "google" && time >= new Date("2020-01-01") ? "#202124" : null, friend: frame.friend, avatar: frame.avatar, photo: frame.photo, more: frame.more, ago: frame.ago, pictures };
}

// Dark or light status bar, as the app made it.
function frameTheme(frame, time) {
  return ["web", "jbzd"].includes(frame.id) && time >= new Date("2018-09-05") ? "light" : "dark";
}

const MONTHS = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];

// Draws the app and the picture in it, from top to bottom (pixels).
function drawFrame(ctx, view, photo, k, top, bottom) {
  const { frame } = view, W = OUT_W / k, art = ICONS.fr, height = bottom - top;
  const box = (color, x, y, w, h) => {
    ctx.fillStyle = color;
    const l = Math.round(x * k), t = Math.round(top + y * k);
    ctx.fillRect(l, t, Math.round((x + w) * k) - l, Math.round(top + (y + h) * k) - t);
  };
  const pill = (color, x, y, w, h, r) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    roundRect(ctx, x * k, top + y * k, w * k, h * k, r * k);
    ctx.fill();
  };
  // cx, cy: the middle of the icon.
  const icon = (name, cx, cy, color, scale = 1) => {
    const a = art[name], w = a.w * k * scale, h = a.h * k * scale;
    ctx.drawImage(color ? recolour(a, color, true) : images.get(a), cx * k - w / 2, top + cy * k - h / 2, w, h);
  };
  const write = (text, x, base, size, color, { weight = 400, align = "left", width = Infinity, font = "Phone" } = {}) => {
    ctx.font = `${weight} ${size * k}px ${font}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    text = width === Infinity ? text : shorten(t => ctx.measureText(t).width, text, width * k);
    ctx.fillText(text, x * k, top + base * k);
    return ctx.measureText(text).width / k;
  };
  // Fits the photo into an area: from y1 to y2 dp, in the middle or at the top left.
  const show = (y1, y2, corner) => {
    const area = (y2 - y1) * k, scale = Math.min(OUT_W / photo.naturalWidth, area / photo.naturalHeight);
    const w = Math.round(photo.naturalWidth * scale), h = Math.round(photo.naturalHeight * scale);
    ctx.drawImage(photo, corner ? 0 : Math.round((OUT_W - w) / 2), Math.round(top + y1 * k + (corner ? 0 : (area - h) / 2)), w, h);
    return h / k;
  };
  const H = height / k;
  if (NEW_FRAMES.includes(frame.id)) return drawApp(ctx, view, photo, { k, top, W, H, box, pill, write, art });

  if (frame.id === "messenger") {
    const old = view.time < NEW_MESSENGER, band = "rgba(0,0,0,.667)";
    box("#000", 0, 0, W, H);
    show(0, H);
    box(band, 0, 0, W, 26.4);
    write(`${frame.photo} / ${frame.photo + frame.more} zdjęć`, W / 2, 18, 14, "#fff", { weight: 700, align: "center" });
    box(band, 0, H - 44, W, 44);
    const y = H - 39, picture = images.get(frame.avatar);
    ctx.save();
    ctx.beginPath();
    if (old) ctx.rect(5 * k, top + y * k, 34 * k, 34 * k);
    else ctx.arc(22 * k, top + (y + 17) * k, 17 * k, 0, 2 * Math.PI);
    ctx.clip();
    ctx.drawImage(picture, 5 * k, top + y * k, 34 * k, 34 * k);
    ctx.restore();
    const sent = new Date(view.time - frame.ago * 60000), clock = `${pad(sent.getHours())}:${pad(sent.getMinutes())}`;
    const today = sent.toDateString() === new Date(view.time).toDateString();
    const when = today ? clock : `${sent.getDate()} ${MONTHS[sent.getMonth()]}, ${clock}`;
    const name = write(frame.friend, 46, y + 13, 14, "#fff", { weight: 700, width: W - 130 });
    spot("name", 46 * k, top + (y - 1) * k, name * k, 18 * k);
    spot("face", 5 * k, top + y * k, 34 * k, 34 * k, true);
    if (old) write(when, W - 7, y + 11.5, 12, "#adadad", { align: "right" });
    else {
      write(when, 46, y + 29, 12, "#adadad");
      icon("gallerymenu", W - 16, H - 22);
    }
    return;
  }

  if (["web", "link", "jbzd"].includes(frame.id)) {
    const [scheme, rest] = frame.url.includes("://") ? frame.url.split("://") : ["https", frame.url];
    const slash = rest.indexOf("/"), host = slash < 0 ? rest : rest.slice(0, slash), path = slash < 0 ? "" : rest.slice(slash);
    const secure = scheme === "https", bar = frame.id === "link" ? 48 : 56, dark = view.time >= new Date("2017-04-19");
    const low = PHONES[view.phone].gesture ? 24 : 0; // the strip behind the gesture bar
    box(dark ? "#0e0e0e" : "#fff", 0, bar, W, H - bar);
    if (frame.id === "jbzd") {
      const scroll = jbzdScroll(frame.page, photo, W, H - low - bar); // Chrome's own bar goes away when the page moves up
      drawJbzd(ctx, view, photo, scroll ? 0 : bar + 1, H - low, scroll, { k, top, box, pill, write });
      if (scroll) return low && box("#fff", 0, H - low, W, low);
    } else show(bar, H - low, !dark);
    if (frame.id === "link") {
      box("#3b5998", 0, 0, W, 48);
      icon("msgrclose", 24, 24, "#fff");
      icon("overflow", W - 28.5, 24, "#6a7180");
      const name = path.split("?")[0].split("/").pop() || host;
      const w = frame.size[0], h = Math.round(w * photo.naturalHeight / photo.naturalWidth);
      write(`${name} (${w}×${h})`, 48, 21.5, 16, "#fff", { width: W - 48 - 57 - 12 });
      if (secure) icon("ssl", 54, 33.5, "#8a9ccd");
      write(host, secure ? 62 : 48, 37.5, 11, "#8a9ccd");
      return;
    }
    const time = view.time, modern = time >= new Date("2018-09-05");
    const text = (parts, x, right) => { // the address, cut off where the box ends
      ctx.save();
      ctx.beginPath();
      ctx.rect(x * k, top, (right - x) * k, bar * k);
      ctx.clip();
      for (const [part, color] of parts) x += write(part, x, 33.7, 16, color);
      ctx.restore();
    };
    const tabs = (name, color, cx) => {
      icon(name, cx, 28, color);
      const count = frame.tabs > 99 ? ":D" : String(frame.tabs);
      write(count, cx, 28 + (count.length > 1 ? 3.6 : 4.3), count.length > 1 ? 10 : 12, color, { weight: 700, align: "center", font: "Condensed, Phone" });
    };
    if (!modern) {
      box("#f2f2f2", 0, 0, W, 56);
      drawPatch(ctx, art.box55, [20, 22, 23, 25], 8 * k, top + 8 * k, (W - 104) * k, 40 * k, k);
      icon(secure ? "lock55" : "info55", 24, 28, secure ? "#0b8043" : "#5a5a5a");
      text(secure ? [["https", "#0b8043"], ["://", "rgba(51,51,51,.5)"], [host, "#333"], [path, "rgba(51,51,51,.5)"]] : [[host, "#333"], [path, "rgba(51,51,51,.5)"]], 40, W - 104);
      tabs("tab55", "#5a5a5a", W - 68);
      icon("menu55", W - 20, 28, "#5a5a5a");
      ctx.drawImage(images.get(art.shadow55), 0, Math.round(top + 56 * k), OUT_W, 2 * k);
      return;
    }
    const later = time >= new Date("2021-06-01"), refresh = time >= new Date("2023-09-12"), left = later ? 48 : 8, grey = "#5f6368";
    box("#fff", 0, 0, W, 56);
    if (later) icon("home100", 28, 28, grey);
    pill("#f1f3f4", left, 8, W - 100 - left, 40, 20);
    icon(refresh ? "lock120" : later ? "lock100" : time >= new Date("2020-02-04") ? "lock80" : "lock69", left + 20, 28, grey);
    text([[time >= new Date("2020-02-04") ? host.replace(/^www\./, "") : host, "#202124"], [path, grey]], left + 40, W - 108);
    tabs(later ? "tab100" : "tab69", grey, W - 68);
    icon("menu69", W - 20, 28, grey);
    if (later) box("#dadce0", 0, 56, W, 1);
    else ctx.drawImage(images.get(art.shadow69), 0, Math.round(top + 56 * k), OUT_W, 5.333 * k);
    if (low) box("#fff", 0, H - low, W, low);
    return;
  }

  // Google Images
  const [site, name] = frame.source;
  if (view.time < new Date("2015-08-15")) {
    box("#000", 0, 0, W, H);
    show(0, H);
    write(name, 14, 19, 11.4, "#fff", { weight: 700, width: W - 60 });
    icon("close", W - 19, 19, "#fff", 0.83);
    write(site.replace("www.", ""), 14, H - 16, 11.4, "#fff", { weight: 700 });
    icon("more_vert", W - 21, H - 21, "#fff", 0.83);
  } else if (view.time < new Date("2018-09-01")) {
    box("#eee", 0, 0, W, H);
    show(0, H - 95);
    ctx.fillStyle = "rgba(0,0,0,.4)";
    ctx.beginPath();
    ctx.arc((W - 28) * k, top + 29 * k, 12 * k, 0, 2 * Math.PI);
    ctx.fill();
    icon("close", W - 28, 29, "#fff", 0.67);
    box("#fff", 0, H - 95, W, 95);
    box("#ddd", 0, H - 95, W, 0.7);
    write(site, 24, H - 65, 16, "#1a0dab");
    write("Obrazy mogą podlegać prawom autorskim.", 24, H - 50, 11, "#777");
    box("#ddd", 0, H - 32, W, 0.7);
    write("Podobne obrazy", 24, H - 6.5, 14, "#212121", { weight: 500 });
  } else {
    box("#202124", 0, 0, W, H);
    const tall = Math.min(W * photo.naturalHeight / photo.naturalWidth, H - 235), y = tall;
    show(0, tall);
    for (const [name, x, cy, r, size] of [["close", 23, 23, 13, 0.75], ["share", W - 69, 26, 18, 0.75], ["bookmark_border", W - 26, 26, 18, 0.83]]) {
      ctx.fillStyle = "rgba(95,99,104,.6)";
      ctx.beginPath();
      ctx.arc(x * k, top + cy * k, r * k, 0, 2 * Math.PI);
      ctx.fill();
      icon(name, x, cy, "#fff", size);
    }
    write(name, 16, y + 28, 10.5, "#bdc1c6");
    write(`${name} - ${site.replace("www.", "")}`, 16, y + 50, 13, "#e8eaed", { width: W - 130 });
    const legal = write("Obrazy mogą podlegać prawom autorskim. ", 16, y + 75, 10, "#9aa0a6");
    write("Więcej informacji", 16 + legal, y + 75, 10, "#bdc1c6", { weight: 700 });
    pill("#e8f0fe", W - 100, y + 18, 84, 35, 17.5);
    write("Odwiedź", W - 58, y + 40, 13, "#1967d2", { font: "Google", weight: 500, align: "center" });
    write("Podobne obrazy", 16, y + 115, 13, "#e8eaed", { weight: 700 });
    const wide = (W - 24) / 2, ends = [y + 136, y + 136];
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, top, OUT_W, height);
    ctx.clip();
    frame.pictures.forEach((id, i) => {
      const picture = images.get(id), col = i % 2, high = wide * ([0, 3, 4, 7].includes(i) ? 0.91 : 0.56), s = Math.max(wide / picture.naturalWidth, high / picture.naturalHeight);
      const w = wide / s, h = high / s;
      ctx.drawImage(picture, (picture.naturalWidth - w) / 2, (picture.naturalHeight - h) / 2, w, h, (8 + col * (wide + 8)) * k, top + ends[col] * k, wide * k, high * k);
      const [from] = SOURCES[(frame.tabs + i) % SOURCES.length];
      write(from.replace("www.", ""), 12 + col * (wide + 8), ends[col] + high + 16, 9, "#9aa0a6");
      ends[col] += high + 28;
    });
    ctx.restore();
  }
}

// ---------- watermarks ----------

// The marks meme sites put on their pictures, taken from memes of those years (marks.js).
const MARK_NAMES = Object.fromEntries(Object.entries(MARKS).map(([id, { name }]) => [id, name]));
function marksFor(step, time, manual) {
  if (manual.mark === "none") return [];
  if (manual.mark) return [manual.mark];
  const fits = Object.keys(MARKS).filter(id => between(time, [MARKS[id].when]));
  return step.markRoll < settings.markChance && fits.length ? [fits[Math.floor(step.markPick * fits.length)]] : [];
}

// Each site shrank pictures to its own width first, so the mark's size follows the picture's width.
function drawMark(canvas, id) {
  const mark = MARKS[id], k = canvas.width / mark.page, ctx = canvas.getContext("2d"), w = mark.w * k, h = mark.h * k;
  if (mark.strip) { // this site adds a black strip below the picture
    const [copy, c] = newCanvas(canvas.width, canvas.height);
    c.drawImage(canvas, 0, 0);
    canvas.height += Math.round(mark.strip * k);
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(copy, 0, 0);
    copy.width = copy.height = 0;
  }
  ctx.imageSmoothingQuality = "high";
  const x = mark.center ? (canvas.width - w) / 2 : canvas.width - w - mark.right * k;
  ctx.drawImage(images.get(mark), x, mark.middle ? (canvas.height - h) / 2 : canvas.height - h - mark.bottom * k, w, h);
}
