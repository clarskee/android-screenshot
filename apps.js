"use strict";

// More apps a picture can be open in. Sizes (dp), colours, icons and words are from the apps themselves:
// Snapchat 4.0 (2013) and 9.36 (2016), Instagram 6.11 (2014), 7.14 (2016) and 10.5 (2017),
// WhatsApp 2.9, 2.11, 2.17 and 2.21, Twitter 3.3 (2012) and 6.32 (2017), YouTube 10.18 (2015).
Object.assign(FRAMES, {
  snapchat: { name: "Snapchat", when: [["2013-12-01", "2018-02-01"]] },
  instagram: { name: "Instagram post", when: [["2014-01-01", "2018-01-01"]] },
  story: { name: "Instagram story", when: [["2016-08-02", "2018-01-01"]] },
  whatsapp: { name: "WhatsApp", when: [["2012-12-01", "2022-10-01"]] },
  twitter: { name: "Twitter", when: [["2011-12-08", "2013-04-01"], ["2016-01-01", "2017-06-15"]] },
  youtube: { name: "YouTube", when: [["2014-11-01", "2017-08-29"]] },
});
const NEW_FRAMES = ["snapchat", "instagram", "story", "whatsapp", "twitter", "youtube"];

const SNAPS = ["nuda", "xDDD", "pozdro z lekcji", "co ja robie ze swoim zyciem", "wtorek", "kiedy weekend", "siema", "nie pytajcie", "mama mnie zabije", "help", "omg", "ale faza", "patrz na to", "dzien jak co dzien", "polska B", "znowu to samo", "jak zyc", "i co teraz", "spac mi sie chce", "matma :(", "nie screenuj", "widze ze screenujesz", "no hej", "idziemy na kebsa?", "zimno w cholere", "kto byl ten wie"];
const NICKS = ["kasiulaa", "mati_official_pl", "_wiktoriaa", "kubaaa.xd", "seba_z_osiedla", "zuziaaak", "patryk.bmw", "ola_olaa_", "natalka.exe", "bartek_na_silce", "misia.pysia", "damianek_wrc", "julkaaa__", "grubyy_pl", "weronka.x", "kamil_z_4b"];
const POSTS = ["mood 😂😂", "poniedziałek be like", "takie tam 😜", "oznacz kogoś kto tak ma 😂", "bez kitu ja", "kto też tak ma? 👇", "no i pięknie", "#polishgirl #polishboy #instagood #like4like", "pozdro dla kumatych", "życie 💪", "wspomnienia ❤", "nie mam pytań"];
const REPLIES = ["hahahaha", "😂😂😂", "ja", "płacze", "dokładnie tak", "mega", "to ty", "obs za obs?", "❤❤", "nie wierze xd", "stare", "sztos"];
const TWEETS = ["Nie mogę przestać się śmiać", "To jest złoto", "Polska w jednym obrazku", "Dzień dobry wszystkim oprócz autora tego obrazka", "I jak tu nie kochać internetu", "Ja w poniedziałek rano", "Bez komentarza", "Znalezione w sieci", "Moja mama mi to wysłała", "Ktoś wytłumaczy?", "Dobranoc", "Kto to zrobił i dlaczego"];
const VIDEOS = [["ŚMIESZNE FILMIKI 2015 #37 | SPRÓBUJ SIĘ NIE ZAŚMIAĆ", "Śmieszne Filmy PL"], ["Typowy Seba na siłowni", "Seba TV"], ["Jak zostać memem w 5 minut (PORADNIK)", "PoradnikowoPL"], ["Minecraft PL #112 - Zgubiłem diamenty :(", "xXKubaPlayerXx"], ["NAJLEPSZE WPADKI TV 2015", "Wpadki i Wypadki"], ["Kebab za 5 zł vs kebab za 50 zł", "Głodny Bartek"], ["Dlaczego moja mama nie lubi memów", "Mati Vlog"], ["Wypad na działkę z chłopakami | VLOG #8", "Mati Vlog"], ["Tuning Golfa 3 za 200 zł", "GarażPL"], ["10 rzeczy, których nie wiesz o ziemniakach", "Ciekawostki PL"]];

function randomApp() {
  const [nick, reply1, reply2] = sample(NICKS, 3);
  return {
    snap: pick(SNAPS), snapAt: 0.3 + Math.random() * 0.5, bar: chance(0.85), seconds: int(1, 9), left: Math.random(), whole: Math.random(),
    nick, replies: [[reply1, pick(REPLIES)], [reply2, pick(REPLIES)]], post: pick(POSTS), likes: chance(0.6) ? int(3, 240) : int(241, 9900), comments: int(3, 260), hours: int(1, 23), parts: int(1, 7), part: Math.random(),
    chat: chance(0.3) ? "Ty" : null, media: int(1, 180), mediaMore: int(0, 60),
    tweet: pick(TWEETS), retweets: int(0, 900), hearts: int(1, 2400), location: chance(0.4) ? pick(["Warszawa", "Kraków", "Łódź", "Radom", "Sosnowiec"]) : null,
    videos: sample(VIDEOS, 5), views: int(900, 4200000), subs: int(120, 890000), up: Math.random(), length: int(45, 900), at: 0.05 + Math.random() * 0.8, thumbs: sample([...AVATAR_IDS.landscape, ...AVATAR_IDS.car, ...AVATAR_IDS.motorcycle], 4),
  };
}
const thousands = n => String(n).replace(/\B(?=(\d{3})+$)/g, " ");
const minutes = s => `${Math.floor(s / 60)}:${pad(s % 60)}`;

// The colour behind the status bar; Android could not colour it before version 5.
function appBar(id, time, phone) {
  const lollipop = !["2.3", "4", "4.4"].includes(PHONES[phone].era);
  if (id === "instagram" && lollipop) return time < new Date("2016-05-11") ? "#0f4973" : "#b2b2b2";
  return id === "twitter" && time < new Date("2014-01-01") ? null : "#000";
}
// Apps that took the whole screen, so there was no status bar.
const hidesBar = view => ["snapchat", "story"].includes(view.frame?.id);

// H, W: the size of the app's part of the screen in dp.
function drawApp(ctx, view, photo, { k, top, W, H, box, pill, write, art }) {
  const { frame } = view, { app } = frame, time = view.time, big = photo.naturalHeight / photo.naturalWidth;
  // cx, cy: the middle of the icon.
  const put = (name, cx, cy, color, size = 1) => {
    const a = APP_ICONS[name], w = a.w * k * size, h = a.h * k * size;
    ctx.drawImage(color ? recolour(a, color, true) : images.get(a), cx * k - w / 2, top + cy * k - h / 2, w, h);
  };
  // Text the way Android places it: y is the top of its line.
  const text = (words, x, y, size, color, look = {}) => write(words, x, y + size * (look.tight ? 0.9277 : 1.056), size, color, look);
  const within = (x, y, w, h, draw) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(Math.round(x * k), Math.round(top + y * k), Math.round(w * k), Math.round(h * k));
    ctx.clip();
    draw();
    ctx.restore();
  };
  // cover: fill the area and lose the edges; otherwise the whole picture in the middle.
  const place = (picture, x, y, w, h, cover) => {
    const pw = picture.naturalWidth, ph = picture.naturalHeight, scale = Math[cover ? "max" : "min"](w / pw, h / ph);
    within(x, y, w, h, () => ctx.drawImage(picture, (x + (w - pw * scale) / 2) * k, top + (y + (h - ph * scale) / 2) * k, pw * scale * k, ph * scale * k));
  };
  const round = (picture, cx, cy, size) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx * k, top + cy * k, size / 2 * k, 0, 2 * Math.PI);
    ctx.clip();
    ctx.drawImage(picture, (cx - size / 2) * k, top + (cy - size / 2) * k, size * k, size * k);
    ctx.restore();
  };
  const fade = (y1, y2, stops) => {
    const shade = ctx.createLinearGradient(0, top + y1 * k, 0, top + y2 * k);
    for (const [at, color] of stops) shade.addColorStop(at, color);
    ctx.fillStyle = shade;
    ctx.fillRect(0, Math.round(top + y1 * k), OUT_W, Math.round((y2 - y1) * k));
  };
  const face = images.get(frame.avatar);
  // Words of different weights and colours after each other, broken into lines. Gives back where they end.
  const flow = (parts, x, y, size, step, right) => {
    let at = x;
    for (const [words, color, weight = 400] of parts) for (const word of words.split(/(?<= )/)) {
      ctx.font = `${weight} ${size * k}px Phone`;
      const w = ctx.measureText(word.trimEnd()).width / k;
      if (at + w > right && at > x) { at = x; y += step; }
      write(word, at, y + size * 0.9277, size, color, { weight });
      at += ctx.measureText(word).width / k;
    }
    return y + step;
  };
  const people = app.replies.map(([who, words]) => [who, words]);

  if (frame.id === "snapchat") {
    box("#000", 0, 0, W, H);
    place(photo, 0, 0, W, H, big >= 1);
    const late = time >= new Date("2016-01-01");
    if (app.bar) {
      const size = late ? 15 : 16, [above, below, side] = late ? [4, 5, 6] : [2, 4, 10], h = size * 1.327 + above + below, y = Math.min(H * app.snapAt, H - h - 60);
      box(late ? "rgba(0,0,0,.6)" : "rgba(34,34,34,.667)", 0, y, W, h);
      text(app.snap, W / 2, y + above, size, "#fff", { align: "center", width: W - 2 * side });
      spot("caption", side * k, top + y * k, OUT_W - 2 * side * k, h * k);
    }
    if (!late) {
      pill("rgba(34,34,34,.667)", W - 45, 10, 35, 35, 5);
      write(String(app.seconds), W - 27.5, 27.5 + 7, 20, "#fff", { align: "center" });
      return;
    }
    // The ring is all the snaps of a story, the pie inside it this one.
    const cx = (W - 21.5) * k, cy = top + 21.5 * k, start = -Math.PI / 2, r = 6.5 * Math.SQRT2;
    ctx.fillStyle = ctx.strokeStyle = "rgba(0,0,0,.2)";
    ctx.beginPath();
    ctx.arc(cx, cy, 9 * k, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = ctx.fillStyle = "#fff";
    ctx.lineWidth = 3 * k;
    ctx.beginPath();
    ctx.arc(cx, cy, r * k, start + app.whole * 2 * Math.PI, start + 2 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 4 * Math.SQRT2 * k, start + app.left * 2 * Math.PI, start + 2 * Math.PI);
    ctx.fill();
    return;
  }

  if (frame.id === "story") {
    box("#363636", 0, 0, W, H);
    place(photo, 0, 0, W, H, big >= 1.25);
    fade(0, 70, [[0, "rgba(0,0,0,.15)"], [1, "rgba(0,0,0,0)"]]);
    fade(H - 70, H, [[0, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,.15)"]]);
    const part = Math.floor(app.part * app.parts), gap = 2, long = (W - 12 - gap * (app.parts - 1)) / app.parts;
    for (let i = 0; i < app.parts; i++) {
      pill("rgba(255,255,255,.4)", 6 + i * (long + gap), 8, long, 2, 1);
      if (i <= part) pill("#fff", 6 + i * (long + gap), 8, long * (i < part ? 1 : 0.1 + app.left * 0.85), 2, 1);
    }
    round(face, 27, 33, 30);
    spot("face", 12 * k, top + 18 * k, 30 * k, 30 * k, true);
    ctx.save();
    Object.assign(ctx, { shadowColor: "rgba(0,0,0,.4)", shadowBlur: 8 * k });
    const y = 33 - 14 * 1.172 / 2, name = text(app.nick, 54, y, 14, "#fff", { weight: 700, tight: true });
    spot("name", 54 * k, top + (y - 2) * k, name * k, 20 * k);
    text(`${app.hours} godz.`, 54 + name + 6, y, 14, "rgba(255,255,255,.7)", { weight: 700, tight: true });
    text("Wyślij wiadomość", 12, H - 24 - 14 * 1.327 / 2, 14, "#fff");
    put("ig17_more", W - 26, H - 24, "#ffffff");
    ctx.restore();
    return;
  }

  if (frame.id === "instagram") {
    const old = time < new Date("2015-10-20"), blue = time < new Date("2016-05-11"), set = old ? "ig14_" : blue ? "ig16_" : "ig17_";
    const ink = old ? "#2d5b81" : blue ? "#125688" : "#262626", plain = blue ? "#4b4f54" : "#262626", grey = old ? "#a5a9ac" : blue ? "#a5a7aa" : "#999999", pad_ = old ? 16 : 14;
    box("#fff", 0, 0, W, H);
    // The post. Until August 2015 everything was square; later from 4:5 to 1.91:1.
    const head = 44, y0 = head + 52, tall = W * (old ? 1 : clamp(big, 1 / 1.91, 1.25));
    round(face, old ? 26 : 26, head + 26, old ? 36 : 30);
    spot("face", (old ? 8 : 11) * k, top + (head + (old ? 8 : 11)) * k, (old ? 36 : 30) * k, (old ? 36 : 30) * k, true);
    const nameX = old ? 52 : 49, named = text(app.nick, nameX, head + 26 - 14 * 1.172 / 2, 14, ink, { weight: blue ? 500 : 700, tight: true });
    spot("name", nameX * k, top + (head + 16) * k, named * k, 20 * k);
    if (blue) {
      const age = `${app.hours} godz.`, wide = write(age, W - (old ? 8 : 11), head + 26 + 4.2, 12, grey, { align: "right" });
      put(`${set}clock`, W - (old ? 8 : 11) - wide - 10, head + 26, old ? null : null);
    } else put("ig17_more", W - 24, head + 26, "#262626");
    if (!old) box("#e6e6e6", 0, y0 - 1 / k, W, 1 / k);
    place(photo, 0, y0, W, tall, big > 0.7 && big < 1.4 || !old);
    let y = y0 + tall;
    const buttons = mid => {
      if (old) {
        put("ig14_like", 28, mid);
        put("ig14_comment", 76, mid);
        put("ig14_more", W - 24, mid);
      } else if (blue) {
        put("ig16_like", 12 + 14.5, mid);
        put("ig16_comment", 49 + 9 + 14, mid);
        put("ig16_share", 95 + 9 + 14, mid);
        put("ig16_more", W - 26, mid);
      } else {
        put("ig17_like", 26, mid, "#262626");
        put("ig17_comment", 66, mid, "#262626");
        put("ig17_share", 106, mid, "#262626");
        if (time >= new Date("2016-12-14")) put("ig17_save", W - 26, mid, "#262626");
      }
    };
    if (old) y += 12;
    else {
      buttons(y + 22);
      box("#e6e6e6", 14, y + 43, W - 28, 1 / k);
      y += 52;
    }
    put(`${set}heart`, pad_ + 5, y + 8.5, old ? null : ink);
    text(`${thousands(app.likes)} polubień`, pad_ + 14, y, 14, ink, { weight: blue ? 500 : 700, tight: true });
    y += old ? 28 : 23;
    const line = 14 * 1.172 + 4, caption = lastEmoji([app.post.replace(/^.*?(\p{Extended_Pictographic}[\p{Extended_Pictographic}\uFE0F]*)?$/u, "$1")], PHONES[view.phone].emoji, 0);
    const words = app.post.replace(/\s*[\p{Extended_Pictographic}\uFE0F]+\s*$/u, "") + (caption ? ` ${caption}` : "");
    y = flow([[`${app.nick} `, ink, blue ? 500 : 700], [words, plain]], pad_, y, 14, line, W - pad_) + (old ? 4 : 2);
    text(old ? `zobacz wszystkie ${app.comments} komentarzy` : `Zobacz wszystkie komentarze: ${app.comments}`, pad_, y, 14, grey, { tight: true });
    y += line + 2;
    for (const [who, said] of people) y = flow([[`${who} `, ink, blue ? 500 : 700], [/\p{Extended_Pictographic}/u.test(said) ? "hahaha" : said, plain]], pad_, y, 14, line, W - pad_) + 2;
    if (old) {
      buttons(y + 26);
      box("#c9cbcd", 0, y + 52, W, 1 / k);
    } else if (!blue) text(`${app.hours} godz. temu`, pad_, y + 4, 10, grey);
    // The bar over it: one photo, opened from a profile or a link.
    box(old ? "#2e5e86" : blue ? "#125688" : "#fafafa", 0, 0, W, head);
    put(`${set}back`, 22, 22, blue ? null : "#262626");
    text("Zdjęcie", 56, 22 - 18 * 1.327 / 2 - 1, 18, blue ? "#fff" : "#262626", { weight: 500 });
    if (blue) put(`${set}refresh`, W - 22, 22);
    else box("rgba(0,0,0,.15)", 0, head, W, 1 / k);
    return;
  }

  if (frame.id === "whatsapp") {
    box("#000", 0, 0, W, H);
    place(photo, 0, 0, W, H, false);
    const sent = new Date(time - frame.ago * 60000), clock_ = `${pad(sent.getHours())}:${pad(sent.getMinutes())}`, who = app.chat || frame.friend;
    const today = sent.toDateString() === new Date(time).toDateString();
    if (time < new Date("2015-04-15")) {
      box("rgba(0,0,0,.6)", 0, 0, W, 48);
      put("wa13_back", 8, 24);
      put("wa13_logo", 32, 24);
      const name = text(frame.friend, 56, 3.5, 18, "#fff", { width: W - 170 });
      text(`${who} o ${clock_}`, 56, 24.5, 14, "#ccc", { width: W - 170 });
      spot("name", 56 * k, top + 6 * k, name * k, 20 * k);
      put("wa13_more", W - 20, 24);
      put(time < new Date("2014-02-01") ? "wa14_forward" : "wa14_forward", W - 68, 24);
      box("rgba(0,0,0,.6)", 0, H - 48, W, 48);
      const y = H - 24, half = 40;
      put("wa13_all", 40, y);
      put(app.media > 1 ? "wa13_left" : "wa13_left_off", W / 2 - half - 24, y);
      put(app.mediaMore ? "wa13_right" : "wa13_right_off", W / 2 + half + 24, y);
      put("wa13_share", W - 40, y);
      text(`${app.media} Z ${app.media + app.mediaMore}`, W / 2, y - 16 * 1.327 / 2, 16, "rgba(255,255,255,.4)", { align: "center" });
      return;
    }
    const later = time >= new Date("2020-06-01");
    if (later) box("rgba(11,20,26,.6)", 0, 0, W, 56);
    else fade(0, 150, [[0, "rgba(0,0,0,.4)"], [1, "rgba(0,0,0,0)"]]);
    put(later ? "wa21_back" : "ab_back", 28, 28, "#ffffff");
    const name = text(who, later ? 72 : 60, 28 - (18 * 1.327 + 14 * 1.327) / 2, 18, "#fff", { weight: 500, width: W - 230 });
    spot("name", (later ? 72 : 60) * k, top + 8 * k, name * k, 20 * k);
    text(`${today ? "Dzisiaj" : "Wczoraj"}, ${clock_}`, later ? 72 : 60, 28 - 1.5, 14, "rgba(255,255,255,.7)");
    put("ab_more", W - 20, 28, "#ffffff");
    put(later ? "wa21_forward" : "wa_forward", W - 64, 28);
    put(later ? "wa21_star" : "wa_star", W - 112, 28);
    return;
  }

  if (frame.id === "twitter") {
    if (time < new Date("2014-01-01")) {
      box("#fff", 0, 0, W, H);
      const text14 = `@${app.nick.replace(/\./g, "_")}`;
      place(face, 10, 54, 48, 48, true);
      spot("face", 10 * k, top + 54 * k, 48 * k, 48 * k);
      const name = text(frame.friend, 68, 58, 16, "#333", { weight: 700 });
      spot("name", 68 * k, top + 59 * k, name * k, 20 * k);
      text(text14, 68, 58 + 16 * 1.327, 12, "#999");
      let y = 112;
      ctx.font = `400 ${18 * k}px Phone`;
      y = flow([[app.tweet, "#333"], [` pic.twitter.com/${frame.short}`, "#2477b3"]], 10, y + 1, 18, 18 * 1.327 * 1.2, W - 10);
      const sent = new Date(time - frame.ago * 60000);
      text(`${pad(sent.getHours())}:${pad(sent.getMinutes())}, ${sent.getDate()} ${MONTHS[sent.getMonth()]} ${String(sent.getFullYear()).slice(2)}`, 10, y, 12, "#999");
      y += 12 * 1.327 + 12;
      const room = Math.max(60, H - 48 - y - 10), w = Math.min(W - 20, room / big);
      place(photo, 10, y, w, w * big, false);
      box("#f6f6f6", 0, H - 48, W, 48);
      box("#ddd", 0, H - 49, W, 1);
      ["reply", "rt", "fave", "share"].forEach((name, i) => put(`tw12_${name}`, W / 4 * (i + 0.5), H - 24));
      const tile = images.get(APP_ICONS.tw12_tile);
      for (let x = 0; x < W; x += APP_ICONS.tw12_tile.w) ctx.drawImage(tile, x * k, top, APP_ICONS.tw12_tile.w * k + 1, 44 * k);
      text("Tweet", 10, 22 - 16 * 1.327 / 2, 16, "#fff", { weight: 700 });
      put("tw12_search", W - 66, 22);
      put("tw12_tweet", W - 22, 22);
      return;
    }
    box("#000", 0, 0, W, H);
    place(photo, 0, 0, W, H, false);
    put("ab_back", 28, 28, "#ffffff");
    put("ab_more", W - 20, 28, "#ffffff");
    const slot = (W - 22 - 48) / 3;
    ["reply", "rt", "heart"].forEach((name, i) => {
      put(`tw17_${name}`, 10 + slot * i + 24, H - 24);
      if (i) text(thousands(i === 1 ? app.retweets : app.hearts), 10 + slot * i + 46, H - 24 - 14 * 1.327 / 2, 14, "#fff");
    });
    put("tw17_share", W - 12 - 24, H - 24);
    return;
  }

  // YouTube, paused, with the controls over the video.
  const tall = W * 9 / 16, ink = "#333333", soft = "#757575", [[title, channel], ...next] = app.videos;
  box("#fff", 0, 0, W, H);
  box("#000", 0, 0, W, tall);
  place(photo, 0, 0, W, tall, false);
  fade(0, 56, [[0, "rgba(0,0,0,.627)"], [0.8, "rgba(0,0,0,.063)"], [1, "rgba(0,0,0,0)"]]);
  fade(tall - 50, tall, [[0, "rgba(0,0,0,0)"], [0.2, "rgba(0,0,0,.063)"], [1, "rgba(0,0,0,.627)"]]);
  put("yt_collapse", APP_ICONS.yt_collapse.w / 2, APP_ICONS.yt_collapse.h / 2);
  let at = W;
  for (const name of ["more", "share", "add"]) {
    put(`yt_${name}`, at - APP_ICONS[`yt_${name}`].w / 2, APP_ICONS[`yt_${name}`].h / 2);
    at -= APP_ICONS[`yt_${name}`].w;
  }
  put("yt_play", W / 2, tall / 2);
  const off = APP_ICONS.yt_play.w / 2 + 16 + 32 + APP_ICONS.yt_prev.w / 2;
  put("yt_prev", W / 2 - off, tall / 2);
  put("yt_next", W / 2 + off, tall / 2);
  put("yt_full", W - 24, tall - 20);
  const now = Math.round(app.length * app.at), y = tall - 20, from = 14 + write(minutes(now), 14, y + 4.2, 12, "#fff") + 12, end = W - 48 - 6;
  const total = write(minutes(app.length), end, y + 4.2, 12, "#fff", { align: "right" }), to = end - total - 12;
  box("rgba(255,255,255,.3)", from, y - 1, to - from, 2);
  box("rgba(255,255,255,.5)", from, y - 1, (to - from) * Math.min(1, app.at + 0.15), 2);
  box("#e62117", from, y - 1, (to - from) * app.at, 2);
  pill("#e62117", from + (to - from) * app.at - 6, y - 6, 12, 12, 6);

  let line = tall + 12;
  line = flow([[title, ink]], 12, line, 16, 20, W - 48);
  put("yt_down", W - 24, tall + 22, null);
  text(`${thousands(app.views)} ${app.views === 1 ? "wyświetlenie" : "wyświetleń"}`, 12, line + 2, 12, soft);
  line += 12 * 1.327 + 10;
  const likes = Math.round(app.views * (0.004 + app.up * 0.02)), w = APP_ICONS.yt_like.w;
  put("yt_like", 12 + w / 2, line + 12);
  const counted = write(thousands(likes), 12 + w + 6, line + 17, 14, "#999", { weight: 500 });
  put("yt_dislike", 12 + w + 6 + counted + 16 + w / 2, line + 12);
  write(thousands(Math.round(likes * 0.06)), 12 + 2 * w + counted + 28, line + 17, 14, "#999", { weight: 500 });
  line += 36;
  box("#e1e1e1", 0, line, W, 1);
  round(face, 28, line + 28, 32);
  text(channel, 56, line + 10, 16, ink, { weight: 500, width: W - 200 });
  text(`${thousands(app.subs)} subskrybentów`, 56, line + 10 + 16 * 1.327, 12, "#666");
  const mark = APP_ICONS.yt_sub, said = write("SUBSKRYBUJ", W - 12, line + 33, 14, "#e62117", { weight: 500, align: "right" });
  put("yt_sub", W - 12 - said - 8 - mark.w / 2, line + 28);
  line += 56;
  box("#e1e1e1", 0, line, W, 1);
  line += 1;
  text("Następne", 12, line + 12, 14, soft, { weight: 500 });
  line += 40;
  app.thumbs.forEach((id, i) => {
    const wide = (W - 28 - 10) * 0.4, high = wide * 9 / 16, x = 14 + wide + 10;
    if (line > H) return;
    place(images.get(id), 14, line, wide, high, true);
    const long = minutes(63 + (app.length * (i + 3) * 7) % 1500);
    ctx.font = `500 ${12 * k}px Phone`;
    const t = ctx.measureText(long).width / k + 6;
    box("rgba(0,0,0,.7)", 14 + wide - t - 4, line + high - 20, t, 16);
    write(long, 14 + wide - 7, line + high - 8, 12, "#fff", { weight: 500, align: "right" });
    const under = flow([[next[i][0], ink]], x, line, 14, 17, W - 40);
    write(next[i][1], x, under + 11, 12, soft, { width: W - 40 - x });
    write(`${thousands(1200 + (app.views * (i + 5)) % 900000)} wyświetleń`, x, under + 27, 12, soft);
    line += Math.max(high, under + 32 - line) + 20;
  });
}
