"use strict";

// More apps a picture can be open in. Sizes (dp), colours, icons and words are from the apps themselves:
// Snapchat 4.0 (2013) and 9.36 (2016), Instagram 6.11 (2014), 7.14 (2016) and 10.5 (2017),
// WhatsApp 2.9, 2.11, 2.17 and 2.21, Twitter 3.3 (2012) and 6.32 (2017), YouTube 11.45 (2016) and 13.46 (2018).
Object.assign(FRAMES, {
  snapchat: { name: "Snapchat", when: [["2013-12-01", "2018-02-01"]] },
  instagram: { name: "Instagram post", when: [["2014-01-01", "2018-01-01"]] },
  story: { name: "Instagram story", when: [["2016-08-02", "2018-01-01"]] },
  whatsapp: { name: "WhatsApp", when: [["2012-12-01", "2022-10-01"]] },
  twitter: { name: "Twitter", when: [["2011-12-08", "2013-04-01"], ["2016-01-01", "2017-06-15"]] },
  youtube: { name: "YouTube", when: [["2016-05-03", "2017-03-01"], ["2017-10-01", "2019-03-01"]] },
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
    videos: sample(VIDEOS, 5), subbed: chance(0.3), dark: chance(0.25), ad: chance(0.4), views: int(900, 4200000), subs: int(120, 890000), up: Math.random(), length: int(45, 900), at: 0.05 + Math.random() * 0.8, thumbs: sample([...AVATAR_IDS.landscape, ...AVATAR_IDS.car, ...AVATAR_IDS.motorcycle], 4),
  };
}
const thousands = n => String(n).replace(/\B(?=(\d{3})+$)/g, " ");
// "261 tys. wyświetleń", the way the lists count.
const shortViews = n => `${n < 1e6 ? `${Math.floor(n / 1000)} tys.` : `${String(Math.floor(n / 1e5) / 10).replace(".", ",")} mln`} wyświetleń`;
// "2,2 tys.", "52 tys.", "1,4 mln"
const shortCount = n => n < 1000 ? String(n) : n < 1e4 ? `${String(Math.floor(n / 100) / 10).replace(".", ",")} tys.` : shortViews(n).replace(" wyświetleń", "");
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
  // Cuts a title that needs too many lines, wide: the room in dp.
  const twoLines = (words, size, wide, most = 2) => {
    ctx.font = `400 ${size * k}px Phone`;
    const count = t => {
      let lines = 1, at = 0;
      for (const word of t.split(/(?<= )/)) {
        if (at && at + ctx.measureText(word.trimEnd()).width > wide * k) { lines++; at = 0; }
        at += ctx.measureText(word).width;
      }
      return lines;
    };
    if (count(words) <= most) return words;
    while (count(`${words}…`) > most) words = words.slice(0, -1).trimEnd();
    return `${words}…`;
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

  if (frame.id === "youtube" && time >= new Date("2017-10-01")) {
    // The page with named buttons, by the layout files of YouTube 13.46 and a Polish screenshot of September 2018.
    const dark = app.dark && time >= new Date("2018-09-06"), tall = W * 9 / 16, [[title, channel], ...next] = app.videos;
    const back = dark ? "#282828" : "#fff", ink = dark ? "#fff" : "#131313", soft = dark ? "#aaaaaa" : "#606060", icon = "#909090", rule = dark ? "rgba(255,255,255,.118)" : "rgba(0,0,0,.118)";
    // Android's line heights, with and without the space it leaves above and below.
    const lineOf = size => size * 1.327, tightOf = size => size * 1.172;
    box(back, 0, 0, W, H);
    box("#000", 0, 0, W, tall);
    place(photo, 0, 0, W, tall, false);
    box("rgba(0,0,0,.6)", 0, 0, W, tall);
    put("yt_chevron", 28, 26);
    const cast = frame.cast ? 52 : 0;
    if (cast) put("yt_cast", W - 62, 26);
    put("yt_add", W - 114 - cast, 26);
    put("yt_reshare", W - 62 - cast, 26);
    put("yt_more", W - 19, 26);
    put("yt_play18", W / 2, tall / 2);
    put(app.up < 0.7 ? "yt_skip_off" : "yt_skip", W / 2 - 112, tall / 2);
    ctx.save();
    ctx.translate(2 * (W / 2 + 112) * k, 0);
    ctx.scale(-1, 1);
    put("yt_skip", W / 2 + 112, tall / 2);
    ctx.restore();
    put("yt_full", W - 20, tall - 25.8);
    write(minutes(Math.round(app.length * app.at)), 16, tall - 25.8 + 12 * 0.356, 12, "#fff");
    write(minutes(app.length), W - 40, tall - 25.8 + 12 * 0.356, 12, "#fff", { align: "right" });
    box("rgba(255,255,255,.2)", 0, tall - 2, W, 2);
    box("rgba(255,255,255,.8)", 0, tall - 2, W * Math.min(1, app.at + 0.19), 2);
    const knob = 6 + (W - 12) * app.at;
    box("#ff0000", 0, tall - 2, knob, 2);
    pill("#ff0000", knob - 6, tall - 7, 12, 12, 6);

    let line = tall + 14;
    const name = twoLines(title, 16, W - 68);
    line = flow([[name, ink]], 16, line + 16 * 0.128, 16, tightOf(16) * 1.2, W - 52) - tightOf(16) * 0.2 + 16 * 0.027 + 4;
    put("yt_down", W - 24, tall + 26, icon);
    text(`${thousands(app.views)} ${app.views === 1 ? "wyświetlenie" : "wyświetleń"}`, 16, line, 12, soft);
    line += lineOf(12) + 1;
    const likes = Math.round(app.views * (0.004 + app.up * 0.02)), column = (W - 28) / 4;
    [["yt_like", shortCount(likes)], ["yt_dislike", shortCount(Math.round(likes * 0.06))], ["yt_row_share", "Udostępnij"], ["yt_save", time < new Date("2018-07-15") ? "Dodaj do" : "Zapisz"]].forEach(([image, words], i) => {
      put(image, 14 + column * (i + 0.5), line + 24, icon);
      text(words, 14 + column * (i + 0.5), line + 40.6, 12, soft, { align: "center" });
    });
    line += 52 + lineOf(12);
    box(rule, 0, line + 1, W, 1);
    box(rule, 0, line + 54, W, 1);
    round(face, 32, line + 28, 32);
    const right = app.subbed ? W - 64 : W - 16, said = write(app.subbed ? "SUBSKRYBUJESZ" : "SUBSKRYBUJ", right, line + 28 + 14 * 0.356, 14, app.subbed ? (dark ? "#717171" : "#909090") : "#ff0000", { weight: 500, align: "right" });
    const mark = APP_ICONS.yt_mark.w;
    put(app.subbed ? "yt_marked" : "yt_mark", right - said - 8 - mark / 2, line + 28);
    if (app.subbed) put(app.up > 0.5 ? "yt_bell" : "yt_bell_off", W - 28, line + 28, dark ? "#fff" : "#606060");
    const room = right - said - 8 - mark - 8 - 4 - 60, first = line + 28 - (lineOf(16) + lineOf(12)) / 2;
    text(channel, 60, first, 16, ink, { width: room });
    text(`${shortCount(app.subs)} ${app.subs < 1000 && [2, 3, 4].includes(app.subs % 10) && ![12, 13, 14].includes(app.subs % 100) ? "subskrypcje" : "subskrypcji"}`, 60, first + lineOf(16), 12, soft, { width: room });
    line += 56;
    const mid = line + 28.9;
    write("Następny", 16, mid + 14 * 0.342, 14, soft);
    write("Autoodtwarzanie", W - 67.6, mid + 14 * 0.342, 14, soft, { align: "right" });
    const on = app.whole < 0.7;
    pill(on ? "rgba(11,131,229,.4)" : dark ? "#5b5b5b" : "#b9b9b9", W - 51, mid - 7, 31, 14, 7);
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.35)";
    ctx.shadowBlur = 2 * k;
    ctx.shadowOffsetY = k;
    pill(on ? "#0b83e5" : dark ? "#bdbdbd" : "#f1f1f1", on ? W - 39 : W - 53, mid - 10, 20, 20, 10);
    ctx.restore();
    line += 48.8;
    app.thumbs.forEach((id, i) => {
      const y = line + 8;
      if (y > H) return;
      place(images.get(id), 16, y, 160, 89, true);
      const long = minutes(63 + (app.length * (i + 3) * 7) % 1500);
      ctx.font = `300 ${12 * k}px Phone`;
      const t = ctx.measureText(long).width / k + 8;
      pill("rgba(0,0,0,.8)", 168 - t, y + 80 - 14.1, t, 14.1, 2);
      write(long, 164, y + 80 - 14.1 + 12 * 0.9277, 12, "#fff", { weight: 300, align: "right" });
      const under = flow([[twoLines(next[i][0], 14, W - 42 - 192, 3), ink]], 192, y, 14, tightOf(14), W - 42) + 3;
      text(next[i][1], 192, under, 12, soft, { tight: true, width: W - 42 - 192 });
      text(shortViews(1200 + (app.views * (i + 5)) % 1900000), 192, under + tightOf(12), 12, soft, { tight: true, width: W - 42 - 192 });
      put("yt_dots", W - 17.4, y + 14.9, icon);
      line += 104.9;
    });
    return;
  }

  // YouTube, paused, with the controls over the video. Positions are measured from screenshots of May 2016.
  const tall = W * 9 / 16, ink = "#333333", soft = "#757575", line1 = "#cccccc", [[title, channel], ...next] = app.videos;
  box("#fff", 0, 0, W, H);
  box("#000", 0, 0, W, tall);
  place(photo, 0, 0, W, tall, false);
  fade(0, 56, [[0, "rgba(0,0,0,.627)"], [0.8, "rgba(0,0,0,.063)"], [1, "rgba(0,0,0,0)"]]);
  fade(tall - 50, tall, [[0, "rgba(0,0,0,0)"], [0.2, "rgba(0,0,0,.063)"], [1, "rgba(0,0,0,.627)"]]);
  put("yt_collapse", 28.5, 21.5);
  const cast = frame.cast ? 52.4 : 0; // the other buttons make room for it
  if (cast) put("yt_cast", W - 62, 26);
  put("yt_add", W - 114.5 - cast, 26);
  put("yt_reshare", W - 62 - cast, 26);
  put("yt_more", W - 19.5, 26);
  put("yt_play", W / 2, tall / 2);
  put(app.up < 0.7 ? "yt_prev_off" : "yt_prev", W / 2 - 90, tall / 2); // greyed out on the first video
  ctx.save(); // the next button is the same picture, mirrored
  ctx.translate(2 * (W / 2 + 90) * k, 0);
  ctx.scale(-1, 1);
  put("yt_prev", W / 2 + 90, tall / 2);
  ctx.restore();
  put("yt_full", W - 20, tall - 21);
  // The time bar, by the app's own rules: a margin on both sides with the times in it.
  const y = tall - 21, room12 = W - 40, long12 = minutes(app.length), whole = time < new Date("2016-05-20") && long12.length < 5 ? `0${long12}` : long12;
  ctx.font = `400 ${12 * k}px Phone`;
  const side = ctx.measureText(whole).width / k + 24.7, wide = room12 - 2 * side;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.314)";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetX = ctx.shadowOffsetY = 1;
  write(minutes(Math.round(app.length * app.at)), side * 3 / 7, y + 4.3, 12, "#fff", { align: "center" });
  write(whole, room12 - side * 3 / 7, y + 4.3, 12, "#fff", { align: "center" });
  ctx.restore();
  box("rgba(255,255,255,.3)", side, y - 1, wide, 2);
  box("rgba(255,255,255,.8)", side, y - 1, wide * Math.min(1, app.at + 0.19), 2);
  box("#e62117", side, y - 1, wide * app.at, 2);
  pill("#e62117", side + wide * app.at - 6, y - 6, 12, 12, 6);

  const under = flow([[twoLines(title, 20, W - 64), ink]], 16, tall + 37.4 - 20 * 0.9277, 20, 23.7, W - 48) + 20 * 0.9277 - 23.7; // the last line of the title
  put("yt_down", W - 22.8, tall + 31.3);
  let line = under + (under > tall + 40 ? 27 : 32);
  write(`${thousands(app.views)} ${app.views === 1 ? "wyświetlenie" : "wyświetleń"}`, 16, line - 0.3, 14, "#666666");
  line += 27;
  const likes = Math.round(app.views * (0.004 + app.up * 0.02));
  let at = 34;
  for (const [name, count, dy] of [["yt_like", likes, -5.3], ["yt_dislike", Math.round(likes * 0.06), 0.7]]) {
    put(name, at, line + dy);
    at += 18 + write(thousands(count), at + 18, line + 3.9, 14, soft) + 34;
  }
  put("yt_row_share", at - 6, line - 1.3, soft);
  line += 32.6;
  box(line1, 0, line, W, 1);
  round(face, 36, line + 36.5, 40);
  const said = write(app.subbed ? "Subskrybujesz" : "Subskrybuj", W - 32, line + 42.3, 14, app.subbed ? soft : "#e62117", { align: "right" });
  put(app.subbed ? "yt_subbed" : "yt_sub", W - 32 - said - 8 - 7, line + 37.1);
  // The number of subscribers goes on a second line when the button leaves too little room.
  const room = W - 72 - 32 - said - 22 - 24, fans = `${thousands(app.subs)} subskrybentów`;
  ctx.font = `400 ${14 * k}px Phone`;
  const lines = ctx.measureText(fans).width / k > room ? [thousands(app.subs), "subskrybentów"] : [fans], up = (lines.length - 1) * 8.2;
  write(channel, 72, line + 33.7 - up, 16, ink, { width: room });
  lines.forEach((words, i) => write(words, 72, line + 53.3 - up + i * 16.4, 14, "#999999"));
  line += 72;
  box(line1, 0, line, W, 1);
  write("Następny", 16, line + 33.7, 18, ink);
  write("Autoodtwarzanie", W - 62.7, line + 33.7, 18, ink, { align: "right" });
  pill(app.whole < 0.7 ? "#c6d9fb" : "#b9b9b9", W - 51.3, line + 23.6, 31, 14, 7);
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.35)";
  ctx.shadowBlur = 2 * k;
  ctx.shadowOffsetY = k;
  if (app.whole < 0.7) pill("#4285f4", W - 39.3, line + 20.6, 20, 20, 10);
  else pill("#f1f1f1", W - 53.3, line + 20.6, 20, 20, 10);
  ctx.restore();
  line += 60;
  app.thumbs.forEach((id, i) => {
    if (line > H) return;
    place(images.get(id), 16, line, 128, 71, true);
    const long = minutes(63 + (app.length * (i + 3) * 7) % 1500);
    ctx.font = `400 ${12 * k}px Phone`;
    const t = ctx.measureText(long).width / k + 8;
    pill("rgba(0,0,0,.8)", 136 - t, line + 38.7, t, 24.3, 2);
    ctx.strokeStyle = "rgba(255,255,255,.3)";
    ctx.lineWidth = k;
    ctx.beginPath();
    roundRect(ctx, (136 - t + 0.5) * k, top + (line + 39.2) * k, (t - 1) * k, 23.3 * k, 2 * k);
    ctx.stroke();
    write(long, 132, line + 55.2, 12, "#fff", { align: "right" });
    const last = flow([[twoLines(next[i][0], 14, W - 196), ink]], 160, line + 12.8 - 14 * 0.9277, 14, 16.5, W - 36) + 14 * 0.9277 - 16.5;
    let from = 160;
    if (i === 1 && app.ad) { // the second one was often an advertisement
      ctx.font = `400 ${12 * k}px Phone`;
      const b = ctx.measureText("Reklama").width / k + 10;
      pill("#e8bb35", 160, last + 6.2, b, 14.5, 2);
      write("Reklama", 165, last + 17.6, 12, "#fff");
      from += b + 6;
    }
    write(next[i][1], from, last + 18.5, 14, soft, { width: W - 40 - from });
    write(shortViews(1200 + (app.views * (i + 5)) % 1900000), 160, last + 34.8, 14, soft, { width: W - 176 });
    put("yt_dots", W - 24, line + 16.1, "#848484");
    line += 86.5;
    if (i) return;
    box(line1, 0, line + 1.5, W, 1);
    line += 10;
  });
}
