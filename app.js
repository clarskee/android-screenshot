"use strict";

// Layout is in units: the screen is 922 units wide, measured from a real screenshot.
const OUT_W = 1080, U = OUT_W / 922;
const STATUS_H = Math.round(77 * U), NAV_H = Math.round(123 * U), SCREEN_H = Math.round(2048 * U);
const PX = 0.7477;                      // one Samsung icon pixel (3x density) in units
const ICON_TOP = 31.5, MID = 48.5;

const THEMES = {
  light: { bg: "#ffffff", clock: "#0f0f0f", icon: "#484848", nav: "#8c8c8c" },
  dark: { bg: "#000000", clock: "#f5f5f5", icon: "#e1e1e1", nav: "#aaaaaa" },
};

// ---------- phones and moments ----------
// A phone keeps its model, carrier, notifications, font and theme. Each screenshot adds a "step": how much
// time passed since the previous one and what happened meanwhile. describe() replays the steps
// in order, so moving a screenshot changes its time, battery and messages to match.

const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = list => list[int(0, list.length - 1)];
const chance = p => Math.random() < p;
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const pad = n => String(n).padStart(2, "0");

function sample(list, n) {
  const pool = [...list];
  return Array.from({ length: n }, () => pool.splice(int(0, pool.length - 1), 1)[0]);
}

// A moment from the time this phone was in use.
// Facebook's Mother's Day flower, "Thankful", came on 5 May 2016 and stayed on the posts that got it.
const FLOWER_FROM = new Date(2016, 4, 5);
const STAY_HOME_TO = new Date(2020, 6, 1); // operators called themselves #ZostanWDomu in spring 2020

function randomStart(phone) {
  const [from, to] = [PHONES[phone].from, PHONES[phone].to].map(day => new Date(`${day}T12:00`).getTime());
  const date = new Date(int(from, to));
  date.setHours(int(0, 23), int(0, 59), 0, 0);
  return { time: date.getTime(), battery: int(12, 100) };
}

function randomPhone(eras, avoid) {
  const allowed = ERAS.map(([id]) => id).filter(id => eras.includes(id));
  const models = era => Object.keys(PHONES).filter(id => PHONES[id].era === era && id !== avoid);
  const choices = (allowed.length ? allowed : ERAS.map(([id]) => id)).filter(era => models(era).length);
  return choices.length ? pick(models(pick(choices))) : avoid;
}

const CARRIERS = ["Play", "Orange", "Plus", "T-Mobile"];

function randomProfile(eras, id = randomPhone(eras), start = randomStart(id)) {
  const phone = PHONES[id];
  if (phone.oneui) return { phone: id, font: "Phone", glass: randomGlass(), ...oneUiProfile(id, start) };
  const extras = [];
  if (chance(0.45)) extras.push(pick(["silent", "vibrate"]));
  if (chance(0.3)) extras.push("alarm");
  if (chance(0.25)) extras.push("bluetooth");
  // Samsung and LG put NFC to the right of Bluetooth, Huawei to the left.
  if (ICONS[phone.icons].nfc && chance(0.4)) extras.splice(phone.icons === "hw10" || !extras.includes("bluetooth") ? extras.length : -1, 0, "nfc");
  const [carrier, carrier2] = sample(CARRIERS, 2);
  const apps = sample(phone.apps || [], Math.min((phone.apps || []).length, int(0, 2)));
  const special = appsFor(start.time);
  if (phone.sdcard && chance(0.3)) special.push("sdcard");
  const tethered = Boolean(ICONS[phone.icons].usb) && chance(0.12); // sharing its internet over USB, so also charging
  if (tethered) special.push("usb");
  const others = sample([...new Set([...phone.notifications, ...apps])], int(0, 4));
  const notifications = sample([...special, ...others], special.length + others.length);
  return {
    phone: id,
    glass: randomGlass(), // of its screen, in photos of it
    font: phone.fonts ? pick(phone.fonts) : phone.font || "Phone",
    start,
    drain: tethered ? -0.15 : 0.06 + Math.random() * 0.08,
    tethered,
    showPercent: Boolean(phone.percent) && chance(0.75),
    dark: chance(0.5),
    signal: int(1, 4),
    wifiOn: phone.wifiOnly || chance(0.7),
    stayHomeRoll: Math.random() * 100,
    stayHomeCarrier: pick(["PLAY", "T-Mobile", "Plus"]), // the networks reported to have shown it
    wifi: int(1, 4),
    network: pick(phone.networks),
    extras,
    carrier,
    carrier2,
    secondSignal: phone.dual ? int(1, 4) : 0,
    notifications,
  };
}

// Pou came out in August 2012. Pokemon GO's status bar icons are from its 2017 and 2019 versions.
function appsFor(time) {
  const apps = [], from = (...date) => time >= new Date(...date);
  if (from(2012, 7, 25) && chance(0.35)) apps.push(pick(["pou_food", "pou_health", "pou_soap", "pou_light_on", "pou_light_off"]));
  if (from(2017, 5, 5) && !from(2021, 0) && chance(0.35)) apps.push(from(2019, 0) ? "pokemon_go_2019" : "pokemon_go_2017");
  return apps;
}

function oneUiProfile(id, start) {
  const network = pick(["lte", "lte", "lte_plus", "4g", "4g", "4g_plus", "5g", "h_plus", "h", "3g", "e"]);
  const extras = [];
  if (chance(0.3)) extras.push("alarm");
  if (chance(0.4)) extras.push("nfc");
  if (chance(0.25)) extras.push("bluetooth");
  if (chance(0.15)) extras.push("location");
  if (chance(0.45)) extras.push(pick(["silent", "vibrate"]));
  return {
    start,
    drain: 0.06 + Math.random() * 0.08, // percent per minute
    showPercent: chance(0.5),
    dark: chance(0.5),
    signal: int(1, 4),
    wifiOn: chance(0.75),
    wifi: int(1, 4),
    network,
    volte: /lte|4g|5g/.test(network) && chance(0.85) ? pick(["volte", "volte1", "volte2"]) : null,
    extras,
    temperature: int(-9, 34),
    notifications: sample([...Object.keys(NOTIFICATIONS).filter(name => name !== "x"), "temperature", "temperature"], int(2, 6))
      .filter((name, i, all) => all.indexOf(name) === i).concat(appsFor(start.time)).slice(-6),
    more: chance(0.7),
  };
}

// The "ministranci" group: an altar boy, then the priest.
const ALTAR_BOYS = ["Kuba", "Kacper", "Szymon", "Filip", "Wiktor", "Bartek", "Mateusz", "Oskar", "Dawid", "Igor", "Maciek", "Patryk"];
const PRIESTS = ["Andrzej", "Marek", "Krzysztof", "Tadeusz", "Zbigniew", "Piotr", "Jan", "Kazimierz", "Ryszard", "Jerzy"];
const altarText = ({ boy, priest }, second) => second ? `Ksiadz ${priest}: chlopcy kultury troche` : `${boy}: lubie dupe`;

const EMOJI_ENDINGS = ["😂", "😂😂", "❤", "😍", "😭", "😎", "😡", "👍", "🔥", "🙈", "💩", "🎉", "😘", "😉", "😜", "💪", "🍺", "😁", "🙏",
  "👌", "🤔", "🙄", "🤣", "🤣🤣", "🤦", "🥺", "🥳", "🫠"];
const CAPTIONS = [
  ["", "Oznacz kumpla"], ["", "Kto pamięta?"], ["", "Udostępnij jeśli też tak masz"], ["", "Prawda czy nie?"], ["", "Tak było"],
  ["", "Oznacz kogoś kto tak robi"], ["", "Poniedziałek"], ["", "Klasyk"], ["📦 ", "SKLEP link w komentarzu"], ["", "Lajk jeśli się zgadzasz"],
];
const lastEmoji = (list, set, roll) => {
  const known = list.filter(text => [...text].every(char => EMOJI.sets[set]?.[char]));
  return known.length ? known[Math.floor(roll * known.length)] : "";
};

const AVATAR_IDS = Object.fromEntries(Object.entries(AVATARS)
  .map(([category, list]) => [category, list.map((_, i) => `${category}/${i}`)]));

function randomAvatar(group) {
  // A group picture is never a single person's face.
  const people = ["person", "phoneCall", "historical", "footballer"], apart = ["phoneCall", "church", "sruba"];
  if (!group && chance(0.06)) return "phoneCall/0";
  const categories = Object.keys(AVATARS).filter(name => !apart.includes(name) && (!group || !people.includes(name)));
  return pick(AVATAR_IDS[pick(categories)]);
}

function randomGap() {
  const roll = Math.random();
  return roll < 0.65 ? int(1, 9) : roll < 0.9 ? int(10, 50) : int(60, 240);
}

// The parts of a step that "Reroll" may change without disturbing later screenshots.
function randomEvents() {
  return {
    second: int(0, 59),
    signalShift: int(-1, 1),
    wifiShift: int(-1, 1),
    activity: pick(["in", "out", "inout", "no_inout"]),
    messageRoll: Math.random() * 100, // a message arrives when this is below the chosen chance
    sameChat: chance(0.65),
    readRoll: Math.random(),
    extraUnread: chance(0.7) ? 1 : int(2, 4),
    chat: {
      groupRoll: Math.random() * 100,
      frenchRoll: Math.random() * 100,
      avatar: chance(0.07) ? SRUBA : randomAvatar(false),
      groupAvatar: randomAvatar(true),
      altar: { roll: Math.random() * 100, boy: pick(ALTAR_BOYS), priest: pick(PRIESTS), second: chance(0.5), avatar: pick(AVATAR_IDS.church) },
      left: chance(0.25),
      height: 0.08 + Math.random() * 0.7,
    },
    talk: randomTalk(),
    volumeRoll: Math.random() * 100,
    volumeLevel: Math.random(),
    bannerRoll: Math.random() * 100,
    slideRoll: Math.random() * 100,
    slide: Math.random(), // how far it has come
    shadeRoll: Math.random() * 100,
    shadePull: Math.random(), // how far down the finger is
    shadeRotates: chance(0.5),
    callRoll: Math.random() * 100,
    caller: randomCaller(),
    rcbRoll: Math.random() * 100,
    rcbPick: Math.random(),
    lowRoll: Math.random() * 100,
    toastRoll: Math.random() * 100,
    toastPick: Math.random(),
    lastShotRoll: Math.random() * 100,
    tintRoll: Math.random() * 100,
    keyboardRoll: Math.random() * 100,
    keyboardCapital: chance(0.6), // an empty field starts with a capital letter
    keyboardWords: { capital: sample(FIRST_WORDS, 3), small: sample(NEXT_WORDS, 3) },
    limitRoll: Math.random(), // which of them stay when there are too many
    others: [randomMember().name, randomMember().name], // more people in a group without a name
    scribble: { roll: Math.random() * 100, rainbowRoll: Math.random() * 100, penRoll: Math.random(), seed: int(1, 2 ** 31) },
    pickUpRoll: Math.random(),
    flowerRoll: Math.random() * 100,
    scroll: Math.random(), // how far a long operator name has scrolled
    writer: randomMember(), // in a group
    sender: randomSender(), // alone
    srubaName: pick(SRUBA_NAMES),
    emojiRoll: Math.random(), // below 0.45: the message ends with an emoji
    emojiPick: Math.random(),
    facebookRoll: Math.random() * 100,
    facebook: {
      caption: pick(CAPTIONS),
      emojiPick: Math.random(),
      reactions: ["like", ...sample(["love", "haha", "haha", "wow", "sad", "angry"], 2).filter((name, i, all) => all.indexOf(name) === i)],
      count: chance(0.7) ? int(12, 990) : `${int(1, 48)},${int(1, 9)} tys.`,
      comments: int(2, 340),
      shares: int(1, 120),
      mine: chance(0.55) ? pick(["haha", "haha", "like", "love", "wow"]) : null,
    },
  };
}

function randomStep() {
  const gap = randomGap(); // minutes
  return {
    gap,
    charge: gap >= 30 && chance(0.25) ? int(10, 45) : 0,
    switchWifi: gap >= 20 && chance(0.3),
    rescue: int(25, 60), // charged by this much if the battery would have died
    ...randomEvents(),
    ...randomPicture(),
  };
}

// What happened to the picture itself: where it is open, its watermark and its compression.
function randomPicture() {
  return {
    frame: randomFrame(),
    markRoll: Math.random() * 100,
    markPick: Math.random(),
    passRolls: Array.from({ length: 6 }, Math.random),
    crunchRoll: Math.random() * 100,
    crunchRolls: Array.from({ length: 3 }, Math.random),
    cropRoll: Math.random() * 100,
    crop: randomCrop(),
    insideRoll: Math.random() * 100, // the picture is a screenshot already
    insidePick: Math.random(),
    snapRoll: Math.random() * 100, // photographed off the screen
    snap: randomSnap(),
  };
}

// The picture of Śruba always has his name.
const whoWrites = (step, { group, avatar, sender = step.sender, srubaName = step.srubaName }) => group ? step.writer : avatar === SRUBA ? { name: srubaName, sex: "m" } : sender;
// A picture chosen by hand that shows somebody is that person's, so the chat isn't a group.
const onePerson = avatar => ["person", "phoneCall", "historical", "footballer", "sruba", "own"].includes(avatar.split("/")[0]);

// A picture chosen for one screenshot belongs to the whole chat, also where it started earlier.
function describe(profile, steps, settings) {
  const views = replay(profile, steps, settings, []);
  if (!steps.some(({ manual }) => manual?.avatar || manual?.name)) return views;
  const faces = [], names = [];
  steps.forEach(({ manual }, i) => {
    if (manual?.avatar) faces[views[i].from] = manual.avatar;
    if (manual?.name) names[views[i].from] = manual.name;
  });
  steps = steps.map((step, i) => ({
    ...step,
    ...(names[i] ? { sender: { ...step.sender, name: names[i] }, srubaName: names[i] } : {}),
    ...(step.manual?.name ? { writer: { ...step.writer, name: step.manual.name } } : {}), // in a group everybody has their own
  }));
  return replay(profile, steps, settings, faces, views.altar);
}

// altar: the screenshot where the "ministranci" group starts. With more than one screenshot
// the boy's message is on that one and the priest's on the next.
function replay(profile, steps, settings, faces, altar = -1) {
  const phone = PHONES[profile.phone];
  let { time } = profile.start;
  const batteries = batteryLevels(profile, steps, settings, profile.phone);
  let { wifiOn } = profile;
  let chat = null, found = -1;
  const views = steps.map((step, i) => {
    time += step.gap * 60000;
    if (step.switchWifi && !phone.wifiOnly) wifiOn = !wifiOn;

    let message = null;
    const talk = () => {
      const said = talkText(step.talk, time, chat, whoWrites(step, chat));
      chat = { ...chat, mood: said.mood };
      message = chat.group ? `${step.writer.name}: ${said.text}` : said.text;
      const ending = step.emojiRoll < 0.45 && lastEmoji(EMOJI_ENDINGS, phone.emoji, step.emojiPick);
      if (chat.avatar === "phoneCall/0" && step.pickUpRoll < 0.9) message = "odbierz";
      else if (ending) message += ` ${ending}`;
    };
    const reply = altar !== null && steps.length > 1 && i === altar + 1;
    if (altar !== null && altar >= 0 && (i === altar || reply)) {
      const { altar: boys, left, height, frenchRoll } = steps[altar].chat, { sender, srubaName } = steps[altar], face = faces[altar];
      chat = { from: altar, sender, srubaName, group: !face || !onePerson(face), avatar: face || boys.avatar, french: frenchRoll < settings.frenchChance, left, height, unread: reply ? 2 : 1 };
      if (face) talk(); // another picture: no longer the altar boys
      else message = altarText(boys, reply || (steps.length === 1 && boys.second));
    } else if (settings.messages && phone.chat !== false && step.messageRoll < settings.messageChance) {
      if (chat && step.sameChat) {
        chat = { ...chat, unread: chat.unread + step.extraUnread };
      } else {
        const face = faces[i], group = step.chat.groupRoll < settings.groupChance && !(face && onePerson(face));
        if (group && found < 0 && step.chat.altar.roll < settings.altarChance) found = i;
        chat = {
          from: i,
          sender: step.sender,
          srubaName: step.srubaName,
          group,
          avatar: face || (group ? step.chat.groupAvatar : step.chat.avatar),
          french: step.chat.frenchRoll < settings.frenchChance,
          left: step.chat.left,
          height: step.chat.height,
          unread: 1,
        };
      }
      talk();
    } else if (chat && step.readRoll < (step.gap >= 10 ? 0.75 : 0.4)) {
      chat = null; // read it
    }

    const { manual = {} } = step; // values the user typed in
    let shown = manual.message === undefined ? chat && { ...chat, message }
      : manual.message && { from: i, group: false, avatar: faces[i] || step.chat.avatar, left: step.chat.left, height: step.chat.height, unread: 1, ...chat, message: manual.message };
    // What else is on the screen. When it is too much, some of it stays away.
    const battery = batteries[i], asked = (field, roll) => manual[field] === undefined ? roll : manual[field] !== "no" && manual[field] !== "none" && manual[field] !== "" && manual[field] !== false;
    const date = new Date(manual.time || time + step.second * 1000);
    const wants = {
      banner: hasBanners(profile.phone) && asked("banner", settings.messages && !manual.message && step.bannerRoll < settings.bannerChance),
      volume: asked("volume", step.volumeRoll < settings.volumeChance),
      call: CALL_PHONES.includes(profile.phone) && asked("call", step.callRoll < settings.callChance),
      rcb: hasAlerts(profile.phone, date) && asked("rcb", step.rcbRoll < settings.rcbChance),
      low: Boolean(LOW_BATTERY[profile.phone]) && asked("low", battery.low),
      toast: asked("toast", step.toastRoll < settings.toastChance),
      tint: TINT_PHONES.includes(profile.phone) && asked("tint", isNight(date) && step.tintRoll < settings.tintChance),
      keyboard: hasKeyboard(profile.phone) && asked("keyboard", step.keyboardRoll < settings.keyboardChance),
      shade: Boolean(SHADES[profile.phone]) && asked("shade", step.shadeRoll < settings.shadeChance),
      lastShot: Boolean(LAST_SHOT[profile.phone]) && asked("lastShot", step.lastShotRoll < settings.lastShotChance),
    };
    const there = choosePopups(profile.phone, Object.keys(wants).filter(id => wants[id]), Object.keys(manual), step.limitRoll, settings.limit);
    // The same message as a pop-up instead of a chat head.
    let banner = null;
    if (there.has("banner")) {
      const isNew = shown && shown.message, group = Boolean(isNew && shown.group), avatar = isNew ? shown.avatar : faces[i] || step.chat.avatar;
      const ministranci = avatar.startsWith("church/");
      banner = {
        from: isNew ? shown.from : i,
        group,
        avatar,
        name: ministranci ? "ministranci" : group ? [step.writer.name, ...step.others.filter(name => name !== step.writer.name)].join(", ") : whoWrites(step, { ...(isNew ? shown : {}), avatar }).name,
        message: manual.banner || (isNew ? shown.message : talkText(step.talk, time, { avatar }, whoWrites(step, { avatar })).text),
      };
      shown = null;
    }
    const notches = volumeSteps(profile.phone);
    let volume = there.has("volume") ? manual.volume === undefined ? step.volumeLevel : manual.volume / 100 : null;
    if (volume !== null) volume = Math.round(volume * notches) / notches;
    // This photo viewer looked like this from the start of reactions until about 2019.
    const post = date >= FACEBOOK_FROM && date < FACEBOOK_TO
      && (manual.opened ? manual.opened === "facebook" : appsWanted(step).find(name => frameFits(name, date)) === "facebook") && step.facebook;
    const [before, caption] = post ? post.caption : [];
    const first = post && lastEmoji([before.trim()], phone.emoji, 0);
    return {
      time: date.getTime(),
      hour: date.getHours(),
      minute: date.getMinutes(),
      battery: manual.battery ?? Math.min(there.has("low") ? 15 : 100, Math.round(battery.level)),
      charging: manual.charging ?? (!there.has("low") && (battery.charged || Boolean(profile.tethered)) && battery.level < 99),
      facebook: post && {
        ...post,
        reactions: date >= FLOWER_FROM && step.flowerRoll < settings.flowerChance
          ? [post.reactions[0], "thankful", ...post.reactions.slice(1, 2)] : post.reactions,
        caption: `${first ? `${first} ` : ""}${caption}${before ? "" : ` ${lastEmoji(["😂", "😂😂", "👍", "🔥", "😜", "😍", "🙈", "😭"], phone.emoji, post.emojiPick)}`}`,
      },
      signal: manual.signal ?? clamp(profile.signal + step.signalShift, 1, 4),
      wifi: manual.wifi ?? (wifiOn ? clamp(profile.wifi + step.wifiShift, 1, 4) : 0),
      activity: step.activity,
      ...(phone.stayHome && date < STAY_HOME_TO && profile.stayHomeRoll < settings.stayHomeChance
        ? { carrier: `${profile.stayHomeCarrier} #ZostanWDomu` } : {}),
      ...(manual.carrier ? { carrier: manual.carrier } : {}),
      scroll: step.scroll,
      writer: (banner ? banner.group : shown?.group) ? step.writer.name : null,
      from: banner ? banner.from : shown ? shown.from : i, // where this chat started
      chat: shown,
      banner,
      slide: SLIDES[profile.phone] && asked("slide", step.slideRoll < settings.slideChance) ? step.slide : null,
      shade: there.has("shade") ? 0.35 + step.shadePull * 0.65 : null,
      shadeRotates: step.shadeRotates,
      volume,
      call: there.has("call") ? manual.call === undefined ? step.caller : manual.call === "private" ? "" : manual.call : null,
      rcb: there.has("rcb") ? manual.rcb || rcbText(date, step.rcbPick) : null,
      low: there.has("low"),
      toast: there.has("toast") ? manual.toast || TOASTS[Math.floor(step.toastPick * TOASTS.length)] : null,
      lastShot: there.has("lastShot"),
      tint: there.has("tint"),
      keyboard: there.has("keyboard") ? step.keyboardCapital ? "capital" : "small" : null,
      keyboardWords: step.keyboardWords,
      scribble: scribbleFor(step.scribble, profile.phone, date, manual.scribble),
    };
  });
  views.altar = altar >= 0 ? altar : null; // null: there is none, so don't look again
  return altar === -1 && found >= 0 ? replay(profile, steps, settings, faces, Math.max(0, Math.min(found, steps.length - 2))) : views;
}

const FACEBOOK_FROM = new Date(2016, 2, 1), FACEBOOK_TO = new Date(2020, 0, 1);

// Each phone names its screenshots the way its own software did,
// and so do Messenger and Facebook when a picture is saved from them.
const APP_FILES = {
  gallery: ["Gallery", "miui.gallery", "android.gallery3d"], facebook: ["Facebook", "facebook.katana"],
  snapchat: ["Snapchat", "snapchat.android"], instagram: ["Instagram", "instagram.android"], story: ["Instagram", "instagram.android"], whatsapp: ["WhatsApp", "whatsapp"], twitter: ["Twitter", "twitter.android"], youtube: ["YouTube", "google.android.youtube", "android.youtube"],
  messenger: ["Messenger", "facebook.orca"], link: ["Messenger", "facebook.orca"], web: ["Chrome", "android.chrome", "android.chrome"], jbzd: ["Chrome", "android.chrome", "android.chrome"], google: ["Chrome", "android.chrome", "android.chrome"],
};
function fileName({ time, phone, facebook, frame, passes = [], pictureId, snapped }) {
  const [label, miui, huawei] = APP_FILES[frame ? frame.id : facebook ? "facebook" : "gallery"];
  const app = passes.length && passes[passes.length - 1].app;
  if (app === "messenger") return `received_${pictureId}.jpeg`;
  if (app === "facebook") return `FB_IMG_${time + pictureId % 1000}.jpg`;
  const type = PHONES[phone].jpg ? "jpg" : "png";
  const d = new Date(time), day = [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())];
  const clock = [pad(d.getHours()), pad(d.getMinutes()), pad(d.getSeconds())];
  if (snapped) { // the other phone's camera named it
    const names = CAMERA_PHONES[snapped.camera]?.file || (snapped.samsung ? "date" : "IMG_date"), utc = new Date(time).toISOString().replace(/\D/g, "");
    const parts = { date: `${day.join("")}_${clock.join("")}`, day: day.join(""), utc: `${utc.slice(0, 8)}_${utc.slice(8, 14)}${pad(pictureId % 1000).padStart(3, "0")}`, n4: String(pictureId % 8999 + 101).padStart(4, "0"), n5: String(pictureId % 1900 + 12).padStart(5, "0"), n3: String(pictureId % 90 + 1).padStart(3, "0") };
    return names.replace(/date|day|utc|n[345]/, name => parts[name]) + (/^(DSC|IMG_n)/.test(names) ? ".JPG" : ".jpg");
  }
  const style = PHONES[phone].file, dashes = [...day, ...clock].join("-");
  if (style === "dashes") return `Screenshot_${dashes}.${type}`;
  if (style === "miui") return `Screenshot_${dashes}-${String(time / 1000 % 997 | 0).padStart(3, "0")}_com.${miui}.${type}`;
  if (style === "compact") return `Screenshot_${day.join("")}-${clock.join("")}.${type}`;
  if (phone === "p40lite") return `Screenshot_${day.join("")}_${clock.join("")}_com.${huawei}.${type}`;
  return `Screenshot_${day.join("")}_${clock.join("")}_${label}.${type}`;
}

// ---------- drawing ----------

const touch = matchMedia("(pointer: coarse)").matches;
// iPads say they are Macs, but Macs have no touch screen.
const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const canShare = (() => {
  try {
    return navigator.canShare({ files: [new File(["x"], "x.jpg", { type: "image/jpeg" })] });
  } catch {
    return false;
  }
})();
const images = new Map();

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read image"));
    img.src = src;
  });
}

async function loadAssets() {
  const font = new FontFace("Phone", `url(${FONT})`, { weight: "100 900", stretch: "75% 100%" });
  const others = [["Droid", "Droid", "400"], ["Droid", "DroidBold", "700"], ["Choco", "Choco", "400"], ["Cool", "Cool", "400"], ["Rosemary", "Rosemary", "400"], ["Condensed", "Condensed", "400"], ["Google", "Google", "500"]]
    .map(([family, file, weight]) => new FontFace(family, `url(${PHONE_FONTS[file]})`, { weight }));
  others.push(new FontFace("Site", `url(${JBZD_FONTS.regular})`, { weight: "400" }), new FontFace("Site", `url(${JBZD_FONTS.bold})`, { weight: "700" }), new FontFace("SiteIcons", `url(${JBZD_FONTS.icons})`));
  others.push(new FontFace("Keys", `url(${KEYBOARD_FONT})`));
  for (const face of await Promise.all([font, ...others].map(face => face.load()))) document.fonts.add(face);
  await Promise.all([...Object.values(MARKS), ...Object.values(JBZD), ...Object.values(POPUPS), ...Object.values(SHADE_ICONS), ...Object.values(EXTRAS), ...Object.values(ALERTS), ...Object.values(KEYBOARD), ...Object.values(APP_ICONS), ...Object.values(SYSTEM), ...Object.values(NOTIFICATIONS), ...Object.values(ICONS).flatMap(set => Object.values(set))]
    .map(async asset => images.set(asset, await loadImage(asset.src))));
}

function newCanvas(w, h, read = false) { // read: its pixels are wanted back soon, so they stay off the graphics chip
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = read ? canvas.getContext("2d", { willReadFrequently: true }) : canvas.getContext("2d"); // saying "false" is not the same as saying nothing: Chrome then draws differently
  ctx.imageSmoothingQuality = "high";
  return [canvas, ctx];
}

// Draws an asset (or its trimmed box) in one flat colour, keeping its transparency.
function drawIcon(ctx, asset, x, y, w, h, color, alpha = 1) {
  const img = images.get(asset);
  const [bx, by, bw, bh] = asset.box || [0, 0, asset.w, asset.h];
  const k = img.naturalWidth / asset.w;
  const left = Math.floor(x * U), top = Math.floor(y * U);
  const [tile, t] = newCanvas(Math.ceil(w * U) + 2, Math.ceil(h * U) + 2);
  t.drawImage(img, bx * k, by * k, bw * k, bh * k, x * U - left, y * U - top, w * U, h * U);
  t.globalCompositeOperation = "source-in";
  t.fillStyle = color;
  t.fillRect(0, 0, tile.width, tile.height);
  ctx.globalAlpha = alpha;
  ctx.drawImage(tile, left, top);
  ctx.globalAlpha = 1;
}

function drawText(ctx, text, x, y, font, size, color, align) {
  ctx.font = `${font} ${size * U}px Phone`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(text, x * U, y * U);
  return ctx.measureText(text).width / U;
}

function drawBattery(ctx, right, level, color) {
  const w = 24 * PX, x = right - w;
  const icon = (name, alpha) =>
    drawIcon(ctx, SYSTEM[name], x, ICON_TOP, w, 42 * PX, color, alpha);
  // Same steps as Samsung's own battery drawable: cap, middle (15-95%), base.
  icon("battery_top", level >= 96 ? 1 : 0.4);
  icon("battery_bottom", 1);
  const l = Math.round(x * U), r = Math.round(right * U);
  const top = Math.round((ICON_TOP + 10 * PX) * U), bottom = Math.round((ICON_TOP + 33 * PX) * U);
  const fill = Math.min(1, Math.max(0, (level - 15) / 80));
  const split = bottom - Math.round((bottom - top) * fill);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.4;
  ctx.fillRect(l, top, r - l, split - top);
  ctx.globalAlpha = 1;
  ctx.fillRect(l, split, r - l, bottom - split);
  return x;
}

function wrap(measure, text, width) {
  const lines = [];
  for (const word of text.split(" ")) {
    const longer = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
    if (lines.length && measure(longer) <= width) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

// Draws a stretchable picture (Android's 9-patch): only the pixels from x1 to x2 and y1 to y2 stretch.
function drawPatch(ctx, asset, [x1, x2, y1, y2], x, y, w, h, k) {
  const img = images.get(asset), iw = img.naturalWidth, ih = img.naturalHeight, s = asset.w / iw * k;
  const xs = [[0, x1, x, x1 * s], [x1, x2 - x1, x + x1 * s, w - (iw - x2 + x1) * s], [x2, iw - x2, x + w - (iw - x2) * s, (iw - x2) * s]];
  const ys = [[0, y1, y, y1 * s], [y1, y2 - y1, y + y1 * s, h - (ih - y2 + y1) * s], [y2, ih - y2, y + h - (ih - y2) * s, (ih - y2) * s]];
  const cut = list => list.map(([from, size, to, long]) => [from, size, Math.round(to), Math.round(to + long) - Math.round(to)]);
  for (const [sx, sw, dx, dw] of cut(xs)) for (const [sy, sh, dy, dh] of cut(ys)) {
    if (dw > 0 && dh > 0) ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  }
}

function shorten(measure, text, width) {
  if (measure(text) <= width) return text;
  let chars = [...text];
  while (chars.length && measure(`${chars.join("").trimEnd()}…`) > width) chars = chars.slice(0, -1);
  return `${chars.join("").trimEnd()}…`;
}

// The redesigned Messenger reached everyone on 13 November 2013.
const NEW_MESSENGER = new Date(2013, 10, 13);

// Messenger chat head, in dp from Facebook's own layouts: a 63 dp picture in a 78 dp box that
// hangs 15 dp over the edge of the screen. Checked against screenshots from 2013, 2016 and 2020.
function drawChat(ctx, view, top, room) {
  const { chat } = view, k = OUT_W / (PHONES[view.phone].wide || 360), old = view.time < NEW_MESSENGER;
  const side = chat.left ? -1 : 1, radius = 31.5 * k;
  const x = chat.left ? 24 * k : OUT_W - 24 * k;
  const y = top + Math.max(39 * k, Math.min(room - 39 * k, room * chat.height));

  const shadow = on => {
    ctx.shadowColor = on ? "rgba(0,0,0,.45)" : "transparent";
    ctx.shadowBlur = on ? 3.8 * k : 0;
    ctx.shadowOffsetY = on ? 1.5 * k : 0;
  };
  const circle = (cx, cy, r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
  };

  ctx.save();
  if (chat.message && old) {
    // One bold line, at most 180 dp wide with its edges.
    const size = 15 * k, { bubble, bubbleLeft } = ICONS.chat2013, near = 15.5 * k, far = 23 * k; // far: the side with the arrow
    ctx.font = `700 ${size}px ${view.font}`;
    ctx.textAlign = "left";
    const measure = line => richText(ctx, view, line, size);
    const text = shorten(measure, chat.message, 180 * k - near - far), w = measure(text) + near + far, h = bubble.h * k;
    const left = chat.left ? 58 * k : OUT_W - 58 * k - w, bubbleTop = y - 18 * k;
    drawPatch(ctx, chat.left ? bubbleLeft : bubble, chat.left ? [28, 65, 9, 62] : [13, 50, 9, 62], left, bubbleTop, w, h, k);
    ctx.fillStyle = "#fff";
    ctx.shadowColor = "#000";
    ctx.shadowBlur = 0.25 * k;
    ctx.shadowOffsetY = -1;
    richText(ctx, view, text, size, left + (chat.left ? far : near), bubbleTop + 7 * k + size * 1.056, "#fff");
    spot("message", left + (chat.left ? far : near), bubbleTop + 7 * k, measure(text), size * 1.33);
    shadow(false);
  } else if (chat.message) {
    const size = 16 * k, line = 18.7 * k;
    ctx.font = `400 ${size}px ${view.font}`;
    ctx.textAlign = "left";
    const measure = text => richText(ctx, view, text, size), wide = 190 * k;
    let lines = wrap(measure, chat.message, wide);
    if (lines.length > 2) lines = [lines[0], lines.slice(1).join(" ")];
    lines = lines.map(text => shorten(measure, text, wide));
    const w = Math.max(...lines.map(measure)) + 18.3 * k;
    const h = lines.length * line + 16.4 * k, r = 2.3 * k;
    const near = x - side * (radius + 14 * k); // bubble edge facing the avatar
    const left = chat.left ? near : near - w, bubbleTop = y - 1.1 * k - h / 2;
    const arrow = [[0, -10.3], [5.7, -4.2], [0, 1.9]].map(([dx, dy]) => [near + side * dx * k, y + dy * k]);
    shadow(true);
    const blue = ctx.createLinearGradient(0, bubbleTop, 0, bubbleTop + h);
    blue.addColorStop(0, "#0084ff");
    blue.addColorStop(1, "#007df2");
    ctx.fillStyle = blue;
    ctx.beginPath();
    ctx.moveTo(left + r, bubbleTop);
    ctx.arcTo(left + w, bubbleTop, left + w, bubbleTop + h, r);
    if (!chat.left) for (const point of arrow) ctx.lineTo(...point);
    ctx.arcTo(left + w, bubbleTop + h, left, bubbleTop + h, r);
    ctx.arcTo(left, bubbleTop + h, left, bubbleTop, r);
    if (chat.left) for (const point of arrow.reverse()) ctx.lineTo(...point);
    ctx.arcTo(left, bubbleTop, left + w, bubbleTop, r);
    ctx.closePath();
    ctx.fill();
    shadow(false);
    ctx.fillStyle = "#fff";
    lines.forEach((text, i) => richText(ctx, view, text, size, left + 9.15 * k, bubbleTop + 23.6 * k + i * line, "#fff"));
    spot("message", left + 9.15 * k, bubbleTop + 8.2 * k, w - 18.3 * k, lines.length * line);
    const sender = chat.group && lines[0].indexOf(":") + 1;
    if (sender) spot("name", left + 9.15 * k, bubbleTop + 8.2 * k, measure(lines[0].slice(0, sender)), line);
  }
  spot("face", x - radius, y - radius, radius * 2, radius * 2, true);

  shadow(!old); // the old one has its shadow in the picture
  ctx.fillStyle = "#fff";
  circle(x, y, radius);
  ctx.fill();
  shadow(false);
  ctx.save();
  circle(x, y, radius);
  ctx.clip();
  ctx.drawImage(images.get(chat.avatar), x - radius, y - radius, radius * 2, radius * 2);
  if (chat.french) {
    // Three equal stripes; colours and strength worked out from Facebook's own filtered picture.
    ["rgba(32,81,213,.655)", "rgba(255,255,255,.5)", "rgba(255,40,37,.655)"].forEach((color, i) => {
      const from = Math.round(x - radius + radius * 2 / 3 * i), to = Math.round(x - radius + radius * 2 / 3 * (i + 1));
      ctx.fillStyle = color;
      ctx.fillRect(from, y - radius, to - from, radius * 2);
    });
  }
  ctx.restore();

  ctx.textAlign = "center";
  if (old) {
    const { overlay, badge } = ICONS.chat2013, size = 11.5 * k;
    ctx.drawImage(images.get(overlay), x - 39 * k, y - 39 * k, 78 * k, 78 * k);
    ctx.font = `700 ${size}px Phone`;
    const w = Math.max(badge.w * k, ctx.measureText(chat.unread).width + 11 * k);
    const left = chat.left ? x + 31 * k - w : x - 31 * k;
    drawPatch(ctx, badge, [15, 23, 10, 35], left, y - 33 * k, w, badge.h * k, k);
    ctx.fillStyle = "#fff";
    ctx.fillText(chat.unread, left + w / 2, y - 33 * k + badge.h * k / 2 + size * 0.342);
  } else {
    ctx.fillStyle = "#f43d32";
    circle(x - side * 22 * k, y - 24 * k, 9 * k);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `700 ${12 * k}px Phone`;
    ctx.fillText(chat.unread, x - side * 22 * k, y - 19.8 * k);
  }
  ctx.restore();
}

function drawStatusBar(ctx, phone, theme) {
  // Right side, from the battery leftwards.
  let x = drawBattery(ctx, 882, phone.battery, theme.icon);
  if (phone.showPercent) {
    x -= 5;
    x -= drawText(ctx, `${phone.battery}%`, x, 58, "500", 25, theme.icon, "right");
  }
  x -= 7;
  const system = (...names) => {
    const w = SYSTEM[names[0]].w * PX;
    x -= w;
    for (const name of names) {
      drawIcon(ctx, SYSTEM[name], x, ICON_TOP, w, 42 * PX, theme.icon);
    }
  };
  system(`signal${phone.signal}`);
  if (!phone.wifi) system(phone.network, `data_${phone.activity}`);
  if (phone.volte) system(phone.volte);
  if (phone.wifi) system(`wifi${phone.wifi}`, `wifi_${phone.activity}`);
  for (const name of phone.extras) system(name);

  // Left side: clock, notifications, "more" dot.
  const time = `${pad(phone.hour)}:${pad(phone.minute)}`;
  let center = 41 + drawText(ctx, time, 41, 61, "400", 34, theme.clock, "left") + 30;
  // Notifications belong to the phone; only an unread chat adds its Messenger icon.
  const notifications = phone.chat && !phone.notifications.includes("messenger")
    ? ["messenger", ...phone.notifications]
    : phone.notifications;
  for (const name of notifications) {
    if (name === "temperature") {
      drawText(ctx, `${phone.temperature}°`, center, 57, "condensed 600", 23, theme.icon, "center");
    } else {
      const asset = NOTIFICATIONS[name] || ICONS.apps[name], [, , bw, bh] = asset.box || [0, 0, asset.w, asset.h];
      const k = 26 / Math.max(bw, bh), w = bw * k, h = bh * k;
      drawIcon(ctx, asset, center - w / 2, MID - h / 2, w, h, theme.icon);
    }
    center += 40;
  }
  if (phone.more) {
    ctx.fillStyle = theme.icon;
    ctx.beginPath();
    ctx.arc(center * U, MID * U, 5 * U, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawScreenshot(photo, phone, theme, layout) {
  const pw = photo.naturalWidth, ph = photo.naturalHeight;
  let room = SCREEN_H - STATUS_H - NAV_H;
  let scale = Math.min(OUT_W / pw, room / ph);
  if (layout === "fit") {
    scale = OUT_W / pw;
    room = Math.max(1, Math.round(ph * scale));
  }
  const [canvas, ctx] = newCanvas(OUT_W, STATUS_H + room + NAV_H);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const w = Math.round(pw * scale), h = Math.round(ph * scale);
  if (phone.frame) drawFrame(ctx, phone, photo, OUT_W / 360, hidesBar(phone) ? 0 : STATUS_H, STATUS_H + room);
  else ctx.drawImage(photo, Math.round((OUT_W - w) / 2), STATUS_H + Math.round((room - h) / 2), w, h);

  if (phone.frame?.bar && !hidesBar(phone)) {
    ctx.fillStyle = phone.frame.bar;
    ctx.fillRect(0, 0, OUT_W, STATUS_H);
  }
  if (phone.chat) drawChat(ctx, phone, STATUS_H, room);
  if (!hidesBar(phone)) drawStatusBar(ctx, phone, theme);
  const navY = (STATUS_H + room) / U + 60, size = 54;
  for (const [name, x] of [["recent", 208], ["home", 466], ["back", 726]]) {
    const arrow = name === "back" && closingArrow(phone, canvas.height), side = arrow ? arrow.w * 3 / U : size;
    drawIcon(ctx, arrow || SYSTEM[name], x - side / 2, navY - side / 2, side, side, theme.nav);
  }
  if (phone.keyboard) drawKeyboard(ctx, phone, canvas.height);
  drawPopups(ctx, phone, STATUS_H, canvas.height);
  return canvas;
}

// ---------- the other phones ----------

const EXTRA_EMOJI = /([\u{1F300}-\u{1FAFF}\u2764])/u;
const BATTERY_OUTLINE = "M3.5,2 v0 H1.33 C0.6,2 0,2.6 0,3.33 V13v5.67 C0,19.4 0.6,20 1.33,20 h9.33 C11.4,20 12,19.4 12,18.67 V13V3.33 C12,2.6 11.4,2 10.67,2 H8.5 V0 H3.5 z M2,18v-7V4h8v9v5H2L2,18z";

// An icon keeps red, green and other real colours; only its white or grey parts are recoloured.
const recoloured = new Map();
function roundRect(path, x, y, w, h, r) { // Safari has its own only since version 16
  r = Math.min(r, w / 2, h / 2);
  path.moveTo(x + r, y);
  path.arcTo(x + w, y, x + w, y + h, r);
  path.arcTo(x + w, y + h, x, y + h, r);
  path.arcTo(x, y + h, x, y, r);
  path.arcTo(x, y, x + w, y, r);
  path.closePath();
}

function recolour(asset, color, solid) { // solid: every colour becomes this one
  if (!color) return images.get(asset);
  const key = `${color} ${solid ? 1 : 0}`;
  if (!recoloured.has(asset)) recoloured.set(asset, new Map());
  const known = recoloured.get(asset);
  if (!known.has(key)) {
    const img = images.get(asset), [tile, t] = newCanvas(img.naturalWidth, img.naturalHeight);
    t.fillStyle = color;
    t.fillRect(0, 0, 1, 1);
    const [r, g, b] = t.getImageData(0, 0, 1, 1).data;
    t.clearRect(0, 0, 1, 1);
    t.drawImage(img, 0, 0);
    const pixels = t.getImageData(0, 0, tile.width, tile.height), d = pixels.data;
    for (let i = 0; i < d.length; i += 4) {
      if (!solid && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) > 60) continue;
      d[i] = r; d[i + 1] = g; d[i + 2] = b;
    }
    t.putImageData(pixels, 0, 0);
    known.set(key, tile);
  }
  return known.get(key);
}

const emojiKey = (set, char) => `emoji/${set}/${char}`;

// Text with the phone's own emoji. Returns its width; draws only when x is given.
function richText(ctx, view, text, size, x, y, color) {
  let width = 0;
  const set = PHONES[view.phone].emoji;
  for (const part of text.split(EXTRA_EMOJI)) {
    if (!part || part === "\ufe0f") continue;
    const image = images.get(emojiKey(set, part));
    if (image) {
      if (x !== undefined) {
        const s = size * 1.17;
        if (EMOJI.mono.includes(set)) {
          const [tile, t] = newCanvas(64, 64);
          t.drawImage(image, 0, 0);
          t.globalCompositeOperation = "source-in";
          t.fillStyle = color;
          t.fillRect(0, 0, 64, 64);
          ctx.drawImage(tile, x + width, y - size * 0.95, s, s);
        } else ctx.drawImage(image, x + width, y - size * 0.95, s, s);
      }
      width += size * 1.22;
    } else {
      if (x !== undefined) ctx.fillText(part, x + width, y);
      width += ctx.measureText(part).width;
    }
  }
  return width;
}

function drawPhoneBar(ctx, view, colors, phone = PHONES[view.phone]) {
  const k = OUT_W / phone.wide, set = ICONS[phone.icons];
  const mid = (phone.mid || phone.bar / 2) * k, family = view.font;
  const icon = colors.icon;
  const note = phone.note, scales = phone.scale || {};
  let x = OUT_W;
  ctx.save();
  if (phone.dim) { // these phones draw the whole bar slightly see-through
    ctx.globalAlpha = phone.dim;
  }

  const put = (asset, left, tint = icon, center = mid, scale = 1) => {
    const pad = (asset.pad || 0) / 2 * k * scale, w = asset.w * k * scale, h = asset.h * k * scale;
    ctx.drawImage(recolour(asset, tint), left + pad, center - h / 2, w, h);
  };
  const width = asset => (asset.w + (asset.pad || 0)) * k;
  const place = (asset, space, scale = 1) => {
    x -= width(asset) * scale + space * k;
    put(asset, x, icon, mid, scale);
  };
  const write = (text, style, left, baseline = mid) => {
    const size = style.size * k;
    ctx.font = `${style.weight} ${size}px ${family}`;
    ctx.fillStyle = style.color || icon || "#fff";
    ctx.textAlign = "left";
    ctx.letterSpacing = `${(style.spacing || 0) * k}px`;
    const w = ctx.measureText(text).width;
    const at = left === undefined ? (x -= w) : left;
    ctx.fillText(text, at, baseline + size * 0.355 + (style.drop || 0) * k);
    ctx.letterSpacing = "0px";
    return w;
  };

  if (view.lastShot && LAST_SHOT[view.phone] === "ticker") {
    drawTicker(ctx, view, k, mid);
    ctx.restore();
    return;
  }

  const battery = space => {
    x -= space * k;
    const level = view.battery, style = phone.battery;
    if (style === "steps") {
      const kind = view.charging && set.charge100 ? "charge" : "battery";
      const steps = Object.keys(set).filter(name => name.startsWith(kind)).map(name => Number(name.slice(kind.length)));
      steps.sort((a, b) => a - b);
      const step = phone.icons === "m0" // Samsung names each picture after the highest level it stands for
        ? steps.find(value => value >= level) ?? 100
        : steps.reduce((a, b) => Math.abs(b - level) < Math.abs(a - level) ? b : a);
      const asset = set[kind + step];
      x -= width(asset);
      put(asset, x);
    } else if (style === "layers") {
      // Huawei: a frame, a filling and a bolt on top of each other.
      const fills = Object.keys(set).filter(name => name.startsWith("fill")).map(name => Number(name.slice(4)));
      const step = fills.reduce((a, b) => Math.abs(b - level) < Math.abs(a - level) ? b : a);
      x -= width(set.frame) * scales.battery;
      const layer = (asset, tint) => put(asset, x, tint, mid, scales.battery);
      layer(set.frame);
      if (view.charging) layer(set[`fill${Math.max(step, 20)}`], "#7ed321");
      else layer(set[`fill${step}`]);
      if (view.charging) layer(set.flash);
    } else if (style === "emui10") {
      // The filling grows in steps of 10%; measured on real screenshots, in pixels of a 1080 wide screen.
      const px = k / 3, step = Math.ceil(level / 10) * 10;
      x = Math.round(x - 66 * px);
      put(set.frame, x);
      ctx.fillStyle = view.charging ? "#7ed321" : level <= 10 ? "#eb3a32" : level <= 20 ? "#f99b27" : icon;
      ctx.beginPath();
      roundRect(ctx, x + 5.5 * px, mid - 10 * px, 0.458 * step * px, 21 * px, 1.2 * px);
      ctx.fill();
      if (view.charging) put(set.flash, x - 6 * px);
    } else if (style === "frames") {
      const asset = set[(view.charging ? "charge" : "battery") + (view.theme === "light" ? "_dark" : "")];
      const img = images.get(asset), size = img.naturalHeight / asset.frames;
      const w = asset.w * k, h = asset.h / asset.frames * k;
      x -= w;
      ctx.drawImage(img, 0, size * Math.round(level / 100 * (asset.frames - 1)), img.naturalWidth, size, x, mid - h / 2, w, h);
      if (view.charging) place(set.bolt, -1.5, 0.75);
    } else if (style === "samsung") {
      const { battery_top: top, battery_bottom: bottom } = SYSTEM, s = 0.3 * k, w = 24 * s, h = 36 * s;
      const y = mid - h / 2, color = icon || "#fff";
      x -= w;
      const cap = (asset, alpha) => {
        ctx.globalAlpha = alpha * (phone.dim || 1);
        ctx.drawImage(recolour(asset, color), x, y, w, h);
      };
      cap(top, level >= 96 ? 1 : 0.4);
      cap(bottom, 1);
      const a = Math.round(y + 10 * s), b = Math.round(y + 33 * s), split = b - Math.round((b - a) * clamp((level - 15) / 80, 0, 1));
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.4;
      ctx.fillRect(x, a, w, split - a);
      ctx.globalAlpha = phone.dim || 1;
      ctx.fillRect(x, split, w, b - split);
    } else if (style === "outline") {
      // Android 12's own battery shape, on its 12 by 20 grid, 13 dp tall.
      const s = 13 / 20 * k * (scales.battery || 1);
      x -= 12 * s;
      ctx.save();
      ctx.translate(x, mid - 10 * s);
      ctx.scale(s, s);
      ctx.fillStyle = icon || "#fff";
      ctx.fill(new Path2D(BATTERY_OUTLINE));
      const top = 18 - 14 * level / 100;
      ctx.fillRect(1.9, top, 8.2, 18.1 - top);
      ctx.restore();
    } else {
      // Android draws this battery in code: a cap over the middle half, filled from the bottom.
      const w = Math.round(style.w * k), h = Math.round(style.h * k), cap = Math.floor(h * style.cap), top = Math.round(mid - h / 2);
      x = Math.round(x - w);
      const shape = new Path2D(), r = (style.round || 0) * h;
      shape.rect(x + Math.round(w / 4), top, w - 2 * Math.round(w / 4), cap + r);
      roundRect(shape, x, top + cap, w, h - cap, r);
      const full = level >= 96 ? 1 : level <= 4 ? 0 : level / 100;
      const from = full === 1 ? top : top + cap + (h - cap) * (1 - full);
      const paint = (alpha, y, height) => {
        const [tile, t] = newCanvas(w + 2, h + 2);
        t.translate(-x, -top);
        t.beginPath();
        t.rect(x, y, w, height);
        t.clip();
        t.fillStyle = level <= 15 && phone.wide === 360 ? "#f4511e" : icon || "#fff";
        t.fill(shape);
        ctx.globalAlpha = alpha * (phone.dim || 1);
        ctx.drawImage(tile, x, top);
        ctx.globalAlpha = phone.dim || 1;
      };
      paint(style.back, top, from - top);
      paint(1, from, top + h - from);
    }
  };

  // Samsung shows data going in and out under the network name.
  const dataArrows = (left, scale) => {
    const arrows = set[`data_${view.activity}`] || set[`arrows_${view.activity}`];
    if (arrows) put(arrows, left, icon, mid, scale);
  };

  const signal = (level, space, withNetwork) => {
    const asset = set[`signal${level}`];
    place(asset, withNetwork && phone.carrier && !view.secondSignal ? 1.6 : space, scales.signal);
    if (!withNetwork || view.wifi) return;
    const network = set[view.network];
    if (network && phone.over) {
      // Older bars put the network type at the top left of the signal strength.
      if (phone.icons === "m0" || phone.icons === "jf") {
        x -= width(network);
        put(network, x);
        dataArrows(x);
      } else {
        const wide = Math.max(width(asset), width(network));
        const shift = phone.icons === "hw" ? width(network) * 0.1 : wide - width(asset);
        x -= shift;
        put(network, x);
      }
    }
  };

  const bold = { size: 11, weight: 700 };
  for (const [part, space] of phone.right) {
    if (part === "clock") {
      if (phone.clock.left) continue;
      x -= space * k;
      write(clock(view), phone.clock);
    } else if (part === "battery") battery(space);
    else if (part === "percent") {
      if (view.showPercent) x -= space * k, write(`${view.battery}%`, phone.percent);
      else if (phone.right[0] === phone.right.find(item => item[0] === "percent")) x -= space * k;
    } else if (part === "signal") signal(view.signal, space, true);
    else if (part === "sim2") {
      if (view.secondSignal) signal(view.secondSignal, space, false);
    } else if (part === "network") {
      if (view.wifi) continue;
      if (set[view.network]) place(set[view.network], space, scales.network), dataArrows(x, scales.network);
      else if (phone.icons === "mi") x -= space * k, write(view.network, bold);
    } else if (part === "wifi") {
      if (!view.wifi) continue;
      place(set[`wifi${view.wifi}`], space, scales.wifi);
      const arrows = set[`arrows_${view.activity}`];
      if (arrows) put(arrows, x, icon, mid, scales.wifi);
    } else if (part === "alarm") {
      if (view.extras.includes("alarm") && set.alarm) place(set.alarm, space);
    } else if (part === "extras") {
      const alarmElsewhere = phone.right.some(item => item[0] === "alarm");
      for (const name of view.extras) {
        if (set[name] && !(name === "alarm" && alarmElsewhere)) place(set[name], space, scales.extras);
      }
    }
  }

  // Left side: clock or carrier, then notifications.
  const limit = x - 8 * k;
  let left = note.left * k;
  if (phone.clock.left) left = phone.clock.left * k + write(clock(view), phone.clock, phone.clock.left * k) + note.left * k;
  if (phone.carrier) {
    left = 6 * k;
    if (view.secondSignal) {
      const small = { size: 8.4, weight: 400, drop: 0.2 };
      left += Math.max(write(view.carrier.toUpperCase(), small, left, mid - 5.5 * k), write(view.carrier2, small, left, mid + 5.5 * k)) + 3 * k;
    } else left += write(view.carrier.toUpperCase(), { ...phone.clock, size: 12.6 }, left) + 5 * k;
  }
  if (phone.operator) {
    // EMUI 10: the operator, signal and Wi-Fi sit on the left. Long names get 68 dp: cut short, or caught scrolling by.
    const { left: from, room, size } = phone.operator, style = { size, weight: 400, drop: 0.35 }, space = room * k;
    ctx.font = `400 ${size * k}px ${family}`;
    const long = ctx.measureText(view.carrier).width - space;
    if (long <= 0) left = from * k + write(view.carrier, style, from * k);
    else {
      let text = view.carrier, shift = Math.min(1, (view.scroll - 0.25) * 2) * long;
      if (view.scroll < 0.25) {
        shift = 0;
        while (ctx.measureText(`${text}…`).width > space) text = text.slice(0, -1);
        text += "…";
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(from * k, 0, space, phone.bar * k);
      ctx.clip();
      write(text, style, from * k - shift);
      ctx.restore();
      left = (from + space / k - 4.7) * k;
    }
    left += 4.7 * k;
    put(set[`signal${view.signal}`], left - 4.6 * k);
    left += 16.9 * k;
    put(set[`wifi${view.wifi}`], left);
    put(set[`arrows_${view.activity}`], left);
    left += 15.75 * k + note.left * k;
  }
  const box = note.box * k, pitch = note.pitch * k;
  const names = view.chat && !view.notifications.includes("messenger") ? ["messenger", ...view.notifications] : view.notifications;
  for (const name of names) {
    if (left + box > limit) break;
    const { asset, own } = notificationAsset(phone, name);
    if (!asset) continue;
    const img = images.get(asset), [bx, by, bw, bh] = asset.box || [0, 0, asset.w, asset.h];
    const natural = img.naturalWidth / asset.w, scale = own ? box / Math.max(asset.w, asset.h) : box * 0.88 / Math.max(bw, bh);
    const w = bw * scale, h = bh * scale;
    const from = recolour(asset, own && !phone.themes && !name.startsWith("pokemon") || keepsColour(name, view.time) ? null : icon || "#fff", name in ICONS.apps);
    ctx.drawImage(from, bx * natural, by * natural, bw * natural, bh * natural, left + (box - w) / 2, mid - h / 2, w, h);
    left += pitch;
  }
  ctx.restore();
}

// Until its 2018 update, Pou was an old-style app, so even new phones left its icons in colour.
const keepsColour = (name, time) => name.startsWith("pou_") && time < new Date(2018, 10, 1);

// "jb:sync" borrows an icon from the phone set jb; other names are the phone's own or the shared ones.
function notificationAsset(phone, name) {
  if (name === "messenger") return { asset: ICONS.fb.messenger, own: true };
  if (ICONS.apps[name]) return { asset: ICONS.apps[name], own: true };
  const [from, item] = name.includes(":") ? name.split(":") : [phone.icons, name];
  if (ICONS[from][item]?.src) return { asset: ICONS[from][item], own: true };
  return { asset: NOTIFICATIONS[name], own: false };
}

function drawPhoneButtons(ctx, view, colors, height) {
  const phone = PHONES[view.phone], k = OUT_W / phone.wide;
  const nav = (phone.nav || 0) * k, y = height - nav / 2, color = phone.navColor || colors.nav || "#fff";
  if (nav) {
    ctx.fillStyle = view.theme === "light" && phone.navLight ? phone.navLight : phone.navBg || colors.bg;
    ctx.fillRect(0, height - nav, OUT_W, nav);
  }
  const bar = (w, h, cy) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    roundRect(ctx, OUT_W / 2 - w * k / 2, cy - h * k / 2, w * k, h * k, h * k / 2);
    ctx.fill();
  };
  if (phone.gesture) return bar(phone.gesture.w, phone.gesture.h, height - phone.gesture.up * k);
  if (phone.pill) return bar(28, 10, y);
  ctx.globalAlpha = phone.navDim || 1;
  for (const [name, at] of phone.buttons || []) {
    // Back points down while the keyboard is open.
    const asset = name === "back" && closingArrow(view, height) || ICONS[phone.buttonsFrom || phone.icons][name], w = asset.w * k, h = asset.h * k;
    ctx.save();
    ctx.translate(at * OUT_W, y);
    if (name === "back" && turnsBack(view, height)) ctx.rotate(-Math.PI / 2);
    ctx.drawImage(recolour(asset, phone.themes ? color : null), -w / 2, -h / 2, w, h);
    ctx.restore();
    if (name === "home" && phone.homeRing) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 0.9 * k;
      ctx.beginPath();
      ctx.arc(at * OUT_W, y, 8.7 * k, 0, 2 * Math.PI);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

// Facebook's photo viewer, 2016 to 2019. Distances are from the bottom of the content.
const REACTIONS = {
  like: ["Lubię to!", "#5890ff"], love: ["Super", "#f25268"], haha: ["Ha ha", "#f0ba15"],
  wow: ["Wow", "#f0ba15"], sad: ["Przykro mi", "#f0ba15"], angry: ["Wrr", "#f7714b"],
};

function drawFacebook(ctx, view, top, bottom) {
  const line = view.time >= new Date(2017, 7, 15) ? "_line" : ""; // the redesign with outlined buttons
  const post = view.facebook, k = OUT_W / 360, fb = ICONS.fb, family = view.font;
  const put = (asset, cx, cy, size) => ctx.drawImage(images.get(asset), cx * k - size * k / 2, cy - size * k / 2, size * k, size * k);
  const write = (text, x, y, weight, size, color, align = "left") => {
    ctx.font = `${weight} ${size * k}px ${family}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(text, x * k, y);
  };
  put(fb.menu, 336, top + 24 * k, 24);

  const shade = ctx.createLinearGradient(0, bottom - 130 * k, 0, bottom);
  shade.addColorStop(0, "rgba(0,0,0,0)");
  shade.addColorStop(0.35, "rgba(0,0,0,.65)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, bottom - 130 * k, OUT_W, 130 * k);

  ctx.font = `400 ${14 * k}px ${family}`;
  ctx.fillStyle = "#fff";
  ctx.textAlign = "left";
  richText(ctx, view, post.caption, 14 * k, 24 * k, bottom - 94.1 * k, "#fff");
  spot("caption", 24 * k, bottom - 107 * k, richText(ctx, view, post.caption, 14 * k), 17 * k);

  const counts = bottom - 66.1 * k;
  post.reactions.forEach((name, i) => put(fb[`r_${name}`], 20 + i * 16, counts, 16));
  write(String(post.count), 27 + post.reactions.length * 16 - 11, counts + 4 * k, 700, 12, "#fff");
  ctx.letterSpacing = `${0.1 * k}px`;
  write(`Komentarze: ${post.comments} • Udostępniono ${post.shares} ${post.shares === 1 ? "raz" : "razy"}`, 348, counts + 4 * k, 700, 12.1, "#fff", "right");
  ctx.letterSpacing = "0px";
  ctx.fillStyle = "#4a4a4a";
  ctx.fillRect(12 * k, bottom - 42 * k, OUT_W - 24 * k, Math.round(k));

  const row = bottom - 21.1 * k;
  const [label, color] = post.mine ? REACTIONS[post.mine] : ["Lubię to!", "#fff"];
  put(post.mine ? fb[`r_${post.mine}`] : fb[`like${line}`], 49, row, 20);
  write(label, 65, row + 4 * k, 700, 12, color);
  put(fb[`comment${line}`], 157, row, 20);
  write("Dodaj...", 173, row + 4 * k, 700, 12, "#fff");
  put(fb[`share${line}`], 260, row, 20);
  write("Udostępnij", 276, row + 4 * k, 700, 12, "#fff");
}

function phoneColors(phone, theme) {
  if (phone.colors) return { ...phone.colors[theme] };
  if (!phone.themes) return { bg: "#000", icon: null, nav: "#fff" };
  return theme === "light" ? { bg: "#fff", icon: "#5a5a5a", nav: "#666" } : { bg: "#000", icon: "#fff", nav: "#fff" };
}

function drawPhone(photo, view) {
  const phone = PHONES[view.phone], k = OUT_W / phone.wide, colors = phoneColors(phone, view.theme);
  const bar = Math.round(phone.bar * k), nav = Math.round((phone.nav || 0) * k);
  const pw = photo.naturalWidth, ph = photo.naturalHeight, fit = view.layout === "fit" && !view.facebook;
  let room = phone.tall - bar - nav;
  if (fit) room = Math.max(1, Math.round(ph * OUT_W / pw));
  const height = bar + room + nav, scale = fit ? OUT_W / pw : Math.min(OUT_W / pw, room / ph);
  const [canvas, ctx] = newCanvas(OUT_W, height);
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, OUT_W, height);
  const w = Math.round(pw * scale), h = Math.round(ph * scale);
  if (view.frame) drawFrame(ctx, view, photo, k, hidesBar(view) ? 0 : bar, height - nav);
  else ctx.drawImage(photo, Math.round((OUT_W - w) / 2), bar + Math.round((room - h) / 2), w, h);
  if (view.facebook) drawFacebook(ctx, view, bar, height - nav);
  if ((view.frame?.bar || colors.bar) && !hidesBar(view)) {
    ctx.fillStyle = view.frame?.bar || colors.bar;
    ctx.fillRect(0, 0, OUT_W, bar);
  }
  if (view.chat) drawChat(ctx, view, bar, room);
  drawShadeBelowBar(ctx, view);
  if (!hidesBar(view) && view.shade == null) drawPhoneBar(ctx, view, colors);
  drawPhoneButtons(ctx, view, colors, height);
  if (view.keyboard) drawKeyboard(ctx, view, height);
  if (view.shade != null) drawPulledShade(ctx, view);
  drawPopups(ctx, view, bar, height);
  return canvas;
}

// ---------- zip (stored, since JPEGs are already compressed) ----------

const CRC = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n;
});

async function makeZip(files) {
  const parts = [], directory = [];
  let offset = 0, directorySize = 0;
  for (const { name, blob } of files) {
    const data = new Uint8Array(await blob.arrayBuffer());
    const nameBytes = new TextEncoder().encode(name);
    let crc = -1;
    for (const byte of data) crc = CRC[(crc ^ byte) & 255] ^ (crc >>> 8);
    crc = (crc ^ -1) >>> 0;

    const shared = new DataView(new ArrayBuffer(26));
    shared.setUint16(0, 20, true);
    shared.setUint16(8, 0x21, true); // 1980-01-01
    shared.setUint32(10, crc, true);
    shared.setUint32(14, data.length, true);
    shared.setUint32(18, data.length, true);
    shared.setUint16(22, nameBytes.length, true);

    const tail = new DataView(new ArrayBuffer(14));
    tail.setUint32(10, offset, true);
    const entry = [new Uint8Array([80, 75, 1, 2, 20, 0]), shared.buffer, tail.buffer, nameBytes];
    directory.push(...entry);
    directorySize += 6 + 26 + 14 + nameBytes.length;

    parts.push(new Uint8Array([80, 75, 3, 4]), shared.buffer, nameBytes, data);
    offset += 30 + nameBytes.length + data.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, directorySize, true);
  end.setUint32(16, offset, true);
  return new Blob([...parts, ...directory, end.buffer], { type: "application/zip" });
}

// ---------- state ----------

const $ = id => document.getElementById(id);
const DEFAULTS = { layout: "full", theme: "light", messages: true, messageChance: 40, groupChance: 35, dirtyChance: 15, typoChance: 25, bannerChance: 10, slideChance: 20, shadeChance: 5, jbzdChance: 5, snapChance: 5, snapBad: 50, volumeChance: 5, lowChance: 5, callChance: 5, rcbChance: 5, toastChance: 5, lastShotChance: 5, keyboardChance: 5, tintChance: 10, limit: 1, scribbleChance: 10, rainbowChance: 50, cropChance: 10, insideChance: 5, facebookChance: 10, messengerChance: 5, snapchatChance: 5, instagramChance: 5, storyChance: 5, whatsappChance: 5, twitterChance: 5, youtubeChance: 5, castChance: 30, webChance: 5, googleChance: 5, markChance: 20, trips: 1, crunchChance: 25, flowerChance: 10, frenchChance: 15, altarChance: 1, stayHomeChance: 60, eras: ERAS.map(([id]) => id) };
const settings = { ...DEFAULTS, ...readSettings() };
// The app sliders used to give much less than they said, so what was still at its old default goes to the new one.
const OLD_DEFAULTS = { jbzdChance: 10, facebookChance: 30, messengerChance: 15, snapchatChance: 8, instagramChance: 8, whatsappChance: 8, webChance: 15, googleChance: 10 };
if (settings.version !== 2) for (const [id, old] of Object.entries(OLD_DEFAULTS)) if (settings[id] === old) settings[id] = DEFAULTS[id];
settings.version = 2;
settings.eras = DEFAULTS.eras.filter(id => settings.eras.includes(id));
if (!settings.eras.length) settings.eras = DEFAULTS.eras;
let phones = [];          // { profile, shots, section, ... } in page order
const selected = new Set();
let viewing = null;       // the shot open in the viewer
let dragging = null;
let version = 0;
let ready;

function readSettings() {
  try {
    return JSON.parse(localStorage.getItem("settings")) || {};
  } catch {
    return {};
  }
}

function writeSettings() {
  try {
    localStorage.setItem("settings", JSON.stringify(settings));
  } catch { /* private browsing: just don't remember */ }
}

const allShots = () => phones.flatMap(phone => phone.shots);
const phoneOf = shot => phones.find(phone => phone.shots.includes(shot));

// ---------- undo ----------

const known = new Set();  // every screenshot whose memory isn't freed yet
let past = [];
let ahead = []; // what was undone, for redo
let afresh = false; // the fields show what undo brought back, even the one in use

const asItIs = () => phones.map(phone => ({ phone, profile: phone.profile, shots: phone.shots.map(shot => [shot, shot.step, shot.photo, shot.run]) }));
function remember() {
  past.push(asItIs());
  past = past.slice(-30);
  ahead = [];
  free();
}

function goTo(before) {
  phones = before.map(({ phone, profile, shots }) => {
    for (const [shot, step, photo, run] of shots) Object.assign(shot, { step, photo, run });
    return Object.assign(phone, { profile, shots: shots.map(([shot]) => shot) });
  });
  typing = null;
  afresh = true;
  update();
  afresh = false;
}
function undo() { if (past.length) { ahead.push(asItIs()); goTo(past.pop()); } }
function redo() { if (ahead.length) { past.push(asItIs()); goTo(ahead.pop()); } }

// Lets go of removed photos once undo can't bring them back.
function free() {
  const used = new Set([...allShots(), ...[...past, ...ahead].flat().flatMap(({ shots }) => shots.map(([shot]) => shot))]);
  for (const shot of known) {
    if (used.has(shot)) continue;
    known.delete(shot);
    URL.revokeObjectURL(shot.url);
    for (const photo of [shot.photo, ...shot.earlier]) photo?.close?.();
    shot.crunched?.photo.close();
  }
}

// ---------- what the sliders ask for ----------

// Everything on the sliders that only some phones or years have, and where it fits.
const FITS = {
  crop: (phone, time) => canCrop(phone, time), shade: phone => Boolean(SHADES[phone]), call: phone => CALL_PHONES.includes(phone),
  rcb: (phone, time) => hasAlerts(phone, new Date(time)), low: phone => Boolean(LOW_BATTERY[phone]), lastShot: phone => Boolean(LAST_SHOT[phone]),
  keyboard: phone => hasKeyboard(phone), tint: (phone, time) => TINT_PHONES.includes(phone) && isNight(new Date(time)), banner: phone => hasBanners(phone),
};
// What this screenshot should have by its dice, as tests of a phone and a moment. only: just what this slider asks for.
function wishesOf(step, only) {
  const wishes = [], [app] = appsWanted(step), { manual = {} } = step;
  if (app && !manual.opened && (!only || only === `${app}Chance`)) wishes.push((phone, time) => frameFits(app, time));
  for (const [id, fits] of Object.entries(FITS)) {
    if (only && only !== `${id}Chance` || manual[id] !== undefined || id === "banner" && !settings.messages) continue;
    if (step[`${id}Roll`] < settings[`${id}Chance`]) wishes.push(fits);
  }
  return wishes;
}
// How many of the wishes come true on this phone from this moment on.
function granted(phone, start, steps, wishes) {
  let time = start, n = 0;
  steps.forEach((step, i) => {
    time += step.gap * 60000;
    const moment = step.manual?.time || time + step.second * 1000;
    for (const fits of wishes[i]) if (fits(phone, moment)) n++;
  });
  return n;
}
// A random phone and moment on which as much of it as possible is real. Without this a slider at 10% gave far less
// for anything that few phones or years had.
function profileFor(steps, { id, avoid, only } = {}) {
  const wishes = steps.map(step => wishesOf(step, only)), all = wishes.flat().length;
  let best = null;
  for (let i = 0; i < 200; i++) {
    const phone = id || randomPhone(settings.eras, avoid), start = randomStart(phone), n = all && granted(phone, start.time, steps, wishes);
    if (!best || n > best.n) best = { phone, start, n };
    if (best.n === all) break;
  }
  // A phone that shares its internet over USB charges, so it never warns about its battery.
  const low = LOW_BATTERY[best.phone] && steps.some(step => step.lowRoll < settings.lowChance);
  let profile;
  do profile = randomProfile(settings.eras, best.phone, best.start); while (low && profile.tethered);
  return profile;
}
// After a slider moved: phones that can't show what it now asks for become others that can, unless somebody chose them.
function refit(slider) {
  const poor = phones.map(phone => {
    const steps = phone.shots.map(shot => shot.step), wishes = steps.map(step => wishesOf(step, slider)), { profile } = phone;
    if (!wishes.flat().length || steps.some(step => step.manual?.time)) return null;
    const n = granted(profile.phone, profile.start.time, steps, wishes);
    if (n === wishes.flat().length) return null;
    const next = profileFor(steps, { only: slider, id: profile.chosen ? profile.phone : undefined });
    return granted(next.phone, next.start.time, steps, wishes) > n && { phone, profile: profile.chosen ? { ...profile, start: next.start } : next };
  }).filter(Boolean);
  if (!poor.length) return;
  remember();
  for (const { phone, profile } of poor) phone.profile = profile;
  update();
}

// ---------- actions ----------

// What was locked in Edit survives a reroll: it is written down as it looks now, so nothing it was made from can change it.
function keptOf(shot) {
  const manual = shot.step.manual, locks = manual?.snapLocks, s = shot.view?.snapped;
  if (!locks?.length || !s) return undefined;
  const kept = { snapped: "yes", snapLocks: locks, snapSeeds: {}, snapSet: {} };
  for (const part of locks) {
    const [, sliders, menus] = PARTS[part];
    kept.snapSeeds[part] = s.seeds[part];
    for (const id of sliders) if (!DERIVED.includes(id) || manual.snapSet?.[id] != null) kept.snapSet[id] = s.set[id]; // the slant follows from the seed
    for (const field of menus) {
      if (field === "snapHand" && !s.held) continue;
      kept[field] = { snapSurface: s.surface, snapHand: s.hand ? "yes" : "no", snapLight: s.light, snapFlash: s.flash ? "yes" : "no", snapLiquid: s.liquid, snapLayer: s.layer, snapTrace: manual.snapTrace, snapCamera: manual.snapCamera, snapFocus: manual.snapFocus }[field] ?? manual[field];
      if (kept[field] === undefined) delete kept[field];
    }
  }
  return kept;
}
const freshStep = shot => { const manual = keptOf(shot); return { ...randomStep(), ...(manual && { manual }) }; };

function newPhone(shots, avoid) {
  for (const shot of shots) shot.step = freshStep(shot);
  return { profile: profileFor(shots.map(shot => shot.step), { avoid }), shots, ...phoneElements() };
}

// Puts these shots together on one new phone, where the first of them was.
function moveToNewPhone(shots) {
  const chosen = new Set(shots);
  const ordered = allShots().filter(shot => chosen.has(shot));
  if (!ordered.length) return;
  remember();
  const from = phoneOf(ordered[0]), at = phones.indexOf(from);
  const before = from.shots.slice(0, from.shots.indexOf(ordered[0]));
  for (const phone of phones) phone.shots = phone.shots.filter(shot => !chosen.has(shot));
  phones.splice(before.length ? at + 1 : at, 0, newPhone(ordered, from.profile.phone));
  update();
}

// Everything on these phones becomes random again; the photos stay grouped as they are.
function randomise(list) {
  remember();
  for (const phone of list) {
    for (const shot of phone.shots) shot.step = freshStep(shot);
    phone.profile = profileFor(phone.shots.map(shot => shot.step), { avoid: phone.profile.phone });
  }
  update();
}

function chooseModel(phone, model) {
  remember();
  phone.profile = { ...profileFor(phone.shots.map(shot => shot.step), { id: model }), chosen: true };
  update();
}

function onePhoneEach() {
  remember();
  let last;
  phones = allShots().map(shot => {
    const phone = newPhone([shot], last);
    last = phone.profile.phone;
    return phone;
  });
  update();
}

// Same phone, different moment. The screenshots after it keep their own times.
function reroll(shot) {
  remember();
  const phone = phoneOf(shot), { shots } = phone;
  const next = shots[shots.indexOf(shot) + 1];
  if (next) {
    const total = shot.step.gap + next.step.gap;
    const options = Array.from({ length: total - 1 }, (_, i) => i + 1);
    const others = options.filter(gap => gap !== shot.step.gap);
    shot.step = { ...shot.step, ...randomEvents(), ...randomPicture(), manual: keptOf(shot), gap: pick(others.length ? others : options) };
    next.step = { ...next.step, gap: total - shot.step.gap };
  } else {
    shot.step = freshStep(shot);
    if (shots.length === 1) phone.profile = { ...phone.profile, start: profileFor([shot.step], { id: phone.profile.phone }).start };
  }
  update();
}

function removeShots(shots) {
  remember();
  for (const phone of phones) phone.shots = phone.shots.filter(shot => !shots.includes(shot));
  for (const shot of shots) selected.delete(shot);
  update();
}

function moveShot(shot, phone, index) {
  const from = phoneOf(shot), old = from.shots.indexOf(shot);
  if (from === phone && (index === old || index === old + 1)) return;
  remember();
  if (from === phone && old < index) index--;
  from.shots.splice(old, 1);
  phone.shots.splice(index, 0, shot);
  update();
}

// A later phone than the one a screenshot was taken on.
function laterProfile(time, avoid) {
  const later = ids => ids.filter(id => new Date(PHONES[id].to) > time);
  const ids = Object.keys(PHONES), mine = later(ids.filter(id => settings.eras.includes(PHONES[id].era)));
  const options = mine.length ? mine : later(ids), others = options.filter(id => id !== avoid);
  const id = others.length ? pick(others) : options[0] || avoid;
  let profile;
  for (let i = 0; i < 60; i++) {
    profile = randomProfile(settings.eras, id);
    if (profile.start.time > time) return profile;
  }
  return { ...profile, start: { ...profile.start, time: time + int(60, 20000) * 60000 } };
}

// The finished screenshots become the photos: somebody else opens them, screenshots them and sends them on.
async function rerun(shots) {
  if (busy) return;
  busy = true;
  document.body.classList.add("rerunning");
  try {
    const chosen = new Set(), pictures = new Map();
    await inParallel(shots.map(shot => async () => {
      await ensure(shot);
      if (shot.blob) pictures.set(shot, await openPhoto(shot.blob));
    }));
    const now = allShots();
    for (const shot of shots) if (pictures.has(shot) && now.includes(shot)) chosen.add(shot);
    if (!chosen.size) return;
    remember();
    for (const phone of [...phones]) {
      const picked = phone.shots.filter(shot => chosen.has(shot));
      if (!picked.length) continue;
      const profile = laterProfile(Math.max(...picked.map(shot => shot.view.time)), phone.profile.phone);
      for (const shot of picked) {
        shot.earlier.push(shot.photo);
        Object.assign(shot, { photo: pictures.get(shot), run: ++runs, step: randomStep() });
      }
      if (picked.length === phone.shots.length) phone.profile = profile;
      else {
        phone.shots = phone.shots.filter(shot => !chosen.has(shot));
        phones.splice(phones.indexOf(phone) + 1, 0, { profile, shots: picked, ...phoneElements() });
      }
    }
    await update();
  } catch (error) {
    say(error.message);
  } finally {
    busy = false;
    document.body.classList.remove("rerunning");
  }
}
let busy = false, runs = 0;

// Runs jobs a few at a time.
async function inParallel(jobs, width = ios ? 1 : touch ? 2 : 4) {
  const left = [...jobs];
  await Promise.all(Array.from({ length: width }, async () => {
    while (left.length) await left.shift()();
  }));
}

// Photos are only ever drawn 1080 wide, so shrink them once instead of on every change.
async function openPhoto(file) {
  try {
    if (ios) return await openLightly(file);
    let photo = await createImageBitmap(file, { imageOrientation: "from-image" });
    if (photo.width > OUT_W) {
      const full = photo, size = { resizeWidth: OUT_W, resizeHeight: Math.max(1, Math.round(full.height * OUT_W / full.width)) };
      photo = await createImageBitmap(full, { ...size, resizeQuality: "high" });
      full.close();
    }
    return Object.assign(photo, { naturalWidth: photo.width, naturalHeight: photo.height });
  } catch { // SVG, or an older browser
    const url = URL.createObjectURL(file);
    try {
      const photo = await loadImage(url), w = photo.naturalWidth, h = photo.naturalHeight;
      if (!w) throw new Error("No size");
      if (w <= OUT_W) return photo;
      const [small, ctx] = newCanvas(OUT_W, Math.max(1, Math.round(h * OUT_W / w)));
      ctx.drawImage(photo, 0, 0, small.width, small.height);
      return Object.assign(small, { naturalWidth: small.width, naturalHeight: small.height });
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

// An iPhone photo can have 48 million pixels. createImageBitmap unpacks all of them, and Safari closes pages that use
// that much memory; drawn from an <img> it can read the photo at a smaller size.
async function openLightly(file) {
  const url = URL.createObjectURL(file);
  let image, canvas;
  try {
    image = await loadImage(url);
    const w = image.naturalWidth, h = image.naturalHeight, scale = Math.min(1, OUT_W / w);
    if (!w) throw new Error("No size");
    let ctx;
    [canvas, ctx] = newCanvas(Math.round(w * scale), Math.max(1, Math.round(h * scale)));
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const photo = await createImageBitmap(canvas);
    return Object.assign(photo, { naturalWidth: photo.width, naturalHeight: photo.height });
  } finally {
    if (canvas) canvas.width = canvas.height = 0;
    if (image) image.src = "data:,"; // lets go of the full photo now, not some time later
    URL.revokeObjectURL(url);
  }
}

// On iPhones and iPads one heavy job at a time: opening a photo or drawing a screenshot.
let turnBefore = Promise.resolve();
function inTurn(what, job) {
  if (!ios) return job();
  const mine = turnBefore.then(async () => {
    note(what);
    try { return await job(); } finally { note(null); }
  });
  turnBefore = mine.catch(() => {});
  return mine;
}

// Safari doesn't say why it closed a page. This remembers what was going on, on this device only, to show after the reload.
function note(what) {
  try {
    if (what) localStorage.setItem("doing", JSON.stringify({ what, at: Date.now() }));
    else localStorage.removeItem("doing");
  } catch { /* storage is off */ }
}
function afterCrash() {
  let last;
  try { last = JSON.parse(localStorage.getItem("doing")); } catch { /* storage is off */ }
  note(null);
  if (last && Date.now() - last.at < 120000) say(`Safari closed the page while ${last.what}. Try fewer photos at once. If it happens again, send a screenshot of this message.`);
}
addEventListener("pagehide", () => note(null)); // closed by hand

// The screenshots appear at once and fill in as their photos open.
async function addFiles(files) {
  if (!files.length) return;
  const added = files.map(newShot), failed = [];
  past = []; ahead = []; // undo must not take new photos away
  const last = phones[phones.length - 1];
  if (last) last.shots.push(...added);
  else phones.push(newPhone(added));
  update();
  await inParallel(added.map((shot, i) => async () => {
    try {
      const { name, size } = files[i], megabytes = (size / 1e6).toFixed(1);
      const photo = await inTurn(`opening photo ${i + 1} of ${files.length} (${name.split(".").pop()}, ${megabytes} MB)`, () => openPhoto(files[i]));
      if (known.has(shot)) shot.photo = photo;
      else photo.close?.(); // removed meanwhile
    } catch {
      failed.push(shot);
    }
    shot.opened();
  }));
  if (!failed.length) return;
  for (const phone of phones) phone.shots = phone.shots.filter(shot => !failed.includes(shot));
  for (const shot of failed) selected.delete(shot);
  past = [];
  free();
  update();
  say(`Can't open ${files.filter((_, i) => failed.includes(added[i])).map(file => file.name).join(", ")}`);
}

// ---------- making the images ----------

function plan(those = phones) {
  for (const phone of those) {
    const views = viewsOf(phone.profile, phone.shots.map(shot => shot.step));
    phone.shots.forEach((shot, i) => {
      const { step } = shot, view = views[i], asked = step.manual?.inside;
      const inside = asked ? asked === "yes" : step.insideRoll < settings.insideChance;
      shot.view = { ...view, run: shot.run, inside: inside ? insideOf(step, view) : null };
      shot.wanted = JSON.stringify(shot.view);
    });
  }
}

const snapped = (step, manual) => (manual.snapped ? manual.snapped === "yes" : step.snapRoll < settings.snapChance) && canSnap();
// Everything there is to know about the screenshots of one phone.
function viewsOf(fullProfile, steps) {
  const moments = describe(fullProfile, steps, settings), { dark, ...profile } = fullProfile;
  const theme = !PHONES[profile.phone].themes ? "dark" : settings.theme === "random" ? (dark ? "dark" : "light") : settings.theme;
  return steps.map((step, i) => {
    // Facebook's photo viewer is always black.
    const { passRolls, crunchRoll, crunchRolls, manual = {} } = step, { time, facebook } = moments[i];
    const marks = marksFor(step, time, manual), frame = facebook ? null : frameFor(step, time, { ...manual, phone: profile.phone, ...(moments[i].chat || moments[i].banner ? { avatar: null, name: null } : {}) }, marks);
    return {
      ...profile, ...moments[i], frame,
      theme: facebook ? "dark" : frame ? frameTheme(frame, time) : theme, layout: frame || snapped(step, manual) ? "full" : settings.layout,
      marks,
      passes: manual.passes || (CAMERA_PHONES[manual.snapCamera] && snapped(step, manual)) && [] || passesFor(settings.trips, PHONES[profile.phone].screen, time, passRolls),
      crunch: crunchRoll < settings.crunchChance ? photoPasses(time, crunchRolls) : [],
      crop: !snapped(step, manual) && canCrop(profile.phone, time) && (manual.crop ? manual.crop === "yes" : step.cropRoll < settings.cropChance) ? step.crop : null,
      snapped: snapped(step, manual) ? snapFor(step.snap, manual, time, profile.glass) : null,
      pictureId: 1e15 + Math.floor(passRolls[5] * 8e15), // like the number in Messenger's file names
    };
  });
}

// The screenshot that somebody else had already taken: on another phone, up to two years earlier.
// It is kept with the step, so it stays the same until a reroll or a much earlier date.
function insideOf(step, { phone, time }) {
  if (!step.inside || step.inside.profile.start.time >= time) {
    const day = 864e5, starts = id => new Date(PHONES[id].from).getTime();
    const ids = Object.keys(PHONES).filter(id => id !== phone && starts(id) < time - day);
    const recent = ids.filter(id => new Date(PHONES[id].to).getTime() > time - 730 * day), known = recent.length ? recent : ids;
    if (!known.length) return null;
    const id = known[Math.floor(step.insidePick * known.length)], profile = randomProfile(settings.eras, id);
    const last = Math.min(new Date(PHONES[id].to).getTime(), time - day), first = Math.max(starts(id), Math.min(last - day, time - 730 * day));
    const moment = new Date(first + Math.random() * (last - first));
    moment.setHours(int(0, 23), int(0, 59), 0, 0);
    if (moment.getTime() >= time) moment.setTime(time - day);
    step.inside = { profile: { ...profile, start: { ...profile.start, time: moment.getTime() } }, step: { ...randomStep(), gap: 0, charge: 0 } };
  }
  const { marks, crunch, passes, ...view } = viewsOf(step.inside.profile, [step.inside.step])[0];
  return view; // the watermark and the compression are on the picture already
}

// ---------- cropped badly ----------

// Phones that could crop a screenshot themselves: Samsung since the S7, Huawei, Xiaomi, and Android 9 on the Pixels.
const CROP_PHONES = ["galaxyS6", "galaxyS8", "oneui", "galaxyS24", "redmi", "huawei", "huaweiDual", "p40lite", "pixel3", "pixel6", "pixel8"];
const canCrop = (phone, time) => CROP_PHONES.includes(phone) && time >= new Date(phone.startsWith("pixel") ? "2018-08-06" : "2017-01-01");

// How much is cut off, in dp. A bad crop leaves part of the status bar or the buttons, or takes some of the picture.
function randomCrop() {
  const edge = (little, much) => pick([0, 0, Math.random() * little, Math.random() * little, little + Math.random() * much]);
  const side = () => chance(0.75) ? 0 : 1 + Math.random() * 9;
  const crop = { top: edge(26, 34), bottom: edge(44, 40), left: side(), right: side() };
  if (crop.top + crop.bottom < 12) crop[pick(["top", "bottom"])] = 8 + Math.random() * 14;
  return crop;
}

function cropCanvas(canvas, crop, phone) {
  const k = OUT_W / (phone.wide || 360), [top, bottom, left, right] = ["top", "bottom", "left", "right"].map(side => Math.round(crop[side] * k));
  const w = canvas.width - left - right, h = canvas.height - top - bottom;
  if (h < canvas.height / 3) return; // a very low picture: nothing worth keeping would be left
  const part = canvas.getContext("2d").getImageData(left, top, w, h);
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d").putImageData(part, 0, 0);
}

const loadedEmoji = new Set();
async function loadEmoji(set) {
  if (!set || loadedEmoji.has(set)) return;
  await Promise.all(Object.entries(EMOJI.sets[set]).map(async ([char, src]) => images.set(emojiKey(set, char), await loadImage(src))));
  loadedEmoji.add(set);
}

// The photo as it goes into the screenshot: sometimes with a watermark, or already compressed a few times.
async function photoFor(shot, { marks, crunch, run, inside }) {
  if (!crunch.length && !marks.length && !inside) return shot.photo;
  const key = JSON.stringify([marks, crunch, run, inside]);
  if (shot.crunched?.key === key) return shot.crunched.photo;
  const { naturalWidth: width, naturalHeight: height } = shot.photo;
  let canvas = Object.assign(document.createElement("canvas"), { width, height });
  canvas.getContext("2d").drawImage(shot.photo, 0, 0);
  for (const mark of marks) drawMark(canvas, mark);
  let picture;
  try {
    if (inside) { // somebody screenshotted it before
      await loadPictures(inside);
      const first = canvas;
      canvas = drawView(Object.assign(first, { naturalWidth: first.width, naturalHeight: first.height }), inside);
      first.width = first.height = 0;
    }
    if (crunch.length) ({ picture } = await passAround(canvas, crunch));
    else picture = await createImageBitmap(canvas);
  } catch { // too large for this browser: use it as it is
    return shot.photo;
  }
  canvas.width = canvas.height = 0;
  shot.crunched?.photo.close();
  shot.crunched = { key, photo: Object.assign(picture, { naturalWidth: picture.width, naturalHeight: picture.height }) };
  return picture;
}

// `canvas` may also be bare pixels: a photo in full size, which not every browser could hold in a canvas.
async function toFile(canvas, view, seen) {
  const { phone, passes, snapped } = view;
  try {
    if (passes.length) {
      const { blob, picture } = await passAround(canvas.data ? await createImageBitmap(await toFile(canvas, { ...view, passes: [] })) : canvas, passes);
      picture.close();
      return blob;
    }
    if (snapped) {
      // Some cameras choose how much to compress, so that every photo takes about as much room.
      const { steps, most, across, tables } = CAMERA_PHONES[snapped.camera]?.jpeg || { steps: [88] };
      let file;
      let exif = null;
      if (canvas.data && seen) { // straight from the camera
        if (EXIF_OF[snapped.camera]?.turned) canvas = onItsSide(canvas);
        exif = exifFor(view, seen, canvas.width, canvas.height);
      }
      if (canvas.data) canvas.again = steps.length > 1;
      for (const step of steps) if ((file = await encodeJpeg(canvas, tables || qualityTables(step), across, exif)).size <= most * canvas.width * canvas.height) break;
      return file;
    }
    if (PHONES[phone].jpg) return await encodeJpeg(canvas, qualityTables(100));
    return await new Promise(done => canvas.toBlob(done, "image/png"));
  } catch {
    return null;
  }
}

// Draws the shot unless its image is already up to date.
function ensure(shot) {
  shot.work ||= make(shot).finally(() => { shot.work = null; });
  return shot.work;
}

// The profile pictures and emoji a screenshot needs.
async function loadPictures(view) {
  for (const avatar of [view.chat?.avatar, view.banner?.avatar, ...(view.frame?.pictures || [])]) {
    if (!avatar || images.has(avatar)) continue;
    images.set(avatar, await loadImage(faceSource(avatar)));
  }
  await loadEmoji(PHONES[view.phone].emoji);
}

// The whole screenshot.
function drawView(photo, view) {
  spots = [];
  const canvas = PHONES[view.phone].oneui
    ? drawScreenshot(photo, view, THEMES[view.theme], view.layout)
    : drawPhone(photo, view);
  drawScribble(canvas, view);
  if (view.crop) cropCanvas(canvas, view.crop, PHONES[view.phone]);
  return canvas;
}

// The picture in the viewer. While a slider moves, a canvas stands in for it: that saves compressing pictures nobody keeps.
function hideLive() { const live = $("live"); live.hidden = true; live.width = live.height = 0; $("large").hidden = false; }
function sizeLive(part) { // as large as the finished picture will be, of which it has this part of the dots
  const live = $("live"), { paddingLeft, paddingRight, paddingTop, paddingBottom } = getComputedStyle($("stage")), wide = $("stage").clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight) - (matchMedia("(max-width: 700px)").matches ? 0 : 100), tall = $("stage").clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom);
  const fit = Math.min(1, wide / live.width * part, tall / live.height * part) / part;
  live.style.width = `${live.width * fit}px`; live.style.height = `${live.height * fit}px`;
  live.hidden = false; $("large").hidden = true;
}
function showLarge(url) {
  const large = $("large");
  large.src = url;
  if (!$("live").hidden) large.decode().catch(() => {}).then(() => { if (large.src === url && !sliding) hideLive(); });
}

async function make(shot) {
  await Promise.all([ready, shot.opening]);
  while (shot.photo && shot.made !== shot.wanted) {
    const { view, wanted } = shot;
    const blob = await inTurn(`drawing ${PHONES[view.phone].name} (${view.frame?.id || (view.facebook ? "facebook" : "gallery")}, ${allShots().length} in all)`, async () => {
      await loadPictures(view);
      const canvas = drawView(await photoFor(shot, view), view);
      const small = view.snapped && !view.snapped.byChance && CAMERA_PHONES[view.snapped.camera]?.pixels < 2000; // so few dots that the real photo is made right away
      if (view.snapped) shot.seen = await photograph(canvas, small ? { ...view.snapped, whole: 1 } : view.snapped, view.phone);
      if (shot.seen?.hurried) { canvas.width = canvas.height = 0; return "again"; } // somebody dragged something meanwhile
      const file = await toFile(small ? shot.seen.pixels : canvas, view, small && shot.seen);
      if (small) shot.seen.pixels = null;
      canvas.width = canvas.height = 0; // Safari holds on to canvas memory otherwise
      return file;
    });
    if (blob === "again") { while (sliding || following) await nextFrame(); hurry = false; continue; }
    if (!blob) throw new Error("A photo is too tall for this browser. Use Full screen in Settings.");
    if (shot.wanted !== wanted) continue; // changed meanwhile
    const old = shot.url;
    shot.blob = blob;
    shot.url = shot.img.src = URL.createObjectURL(blob);
    shot.made = wanted;
    shot.tile.classList.remove("busy");
    if (viewing === shot) { showLarge(shot.url); keepStart(); if (!$("edit").hidden) showEdit(); }
    URL.revokeObjectURL(old);
  }
}

async function update() {
  const mine = ++version;
  phones = phones.filter(phone => phone.shots.length);
  plan();
  layOut();
  say("");
  if (!making) $("making").hidden = true;
  const todo = allShots().filter(shot => shot.made !== shot.wanted);
  for (const shot of todo) shot.tile.classList.add("busy");
  // What is on screen comes first.
  const seen = new Set(todo.filter(shot => {
    const box = shot.tile.getBoundingClientRect();
    return shot === viewing || box.bottom > 0 && box.top < innerHeight;
  }));
  todo.sort((a, b) => seen.has(b) - seen.has(a));
  const bar = $("progress");
  let done = 0;
  bar.max = todo.length || 1;
  bar.value = 0;
  bar.hidden = true;
  setTimeout(() => { if (mine === version && done < todo.length) bar.hidden = false; }, 250);
  try {
    await inParallel(todo.map(shot => async () => {
      if (mine !== version) return;
      await ensure(shot);
      if (mine === version) bar.value = ++done;
    }));
  } catch (error) {
    if (mine === version) say(error.message);
  }
  if (mine === version) bar.hidden = true;
  if (viewing && !sliding && viewing.made === viewing.wanted && !$("live").hidden) showLarge(viewing.url); // a slider went back to where it was
}

let soon;
function updateSoon() {
  clearTimeout(soon);
  if (sliding && viewing?.view.snapped) { follow(); return; } // letting go makes the real one
  soon = setTimeout(update, 60);
}

// While a finger drags, a small picture follows it: only that photo, only what the camera sees anew, one at a time and always the latest.
let sketch = null; // the finished screen, for as long as only the photo of it changes
let following = false, behind = false;
let part = touch ? 0.36 : 0.5, most = 0.5, slow = 0, fast = 0; // how much of the full size, what is too much for this device, and how many in a row were late or early
const nextFrame = () => new Promise(requestAnimationFrame);
async function follow() {
  behind = true;
  hurry = true;
  if (following) return;
  following = true;
  try {
    while (behind && sliding && viewing) {
      behind = false;
      const shot = viewing, begun = performance.now();
      plan([phoneOf(shot)]);
      const { view } = shot, s = view.snapped;
      if (!s) break;
      showEdit();
      let fresh = false;
      const seen = await inTurn("following a finger", async () => {
        const key = JSON.stringify([{ ...view, snapped: null }, s.set.dead, s.set.cracks, s.seeds, s.glass, s.set.dead && s.hits, s.crack, s.broke, s.fine.deadX, s.fine.deadY, s.paint, s.keys]);
        if (sketch?.key !== key) {
          dropSketch();
          await loadPictures(view);
          sketch = { key, canvas: drawView(await photoFor(shot, view), view), still: {} };
          fresh = true;
        }
        return photograph(sketch.canvas, { ...s, quick: part, still: sketch.still, into: $("live") }, view.phone);
      });
      if (viewing !== shot) break;
      shot.seen = seen;
      if (sliding) sizeLive(part);
      showRings();
      do await nextFrame(); while (!seen.drawnNow() && performance.now() - begun < 1000);
      // As many dots as this device can draw in time. The first one also gets everything ready, so it says little.
      const took = performance.now() - begun;
      slow = took > (fresh ? 250 : 45) ? slow + 1 : 0;
      fast = took < 25 ? fast + 1 : 0;
      const least = ringGrip ? 0.4 : 0.15; // new cracks take their time whatever the size
      if ((took > 90 && slow || slow > 2) && part > least) { if (!ringGrip) most = Math.min(most, part * 0.9); part = Math.max(least, part * Math.min(0.8, Math.sqrt(33 / took))); slow = 0; }
      else if (fast > 20 && part < most) { part = Math.min(most, part * 1.2); fast = 0; }
    }
  } catch (error) { say(error.message); } finally { following = false; hurry = false; }
}
function dropSketch() {
  for (const canvas of [sketch?.canvas, sketch?.still.small]) if (canvas) canvas.width = canvas.height = 0;
  sketch = null;
}

// ---------- saving ----------

// While somebody edits, the photo is 1440 dots wide. The one that is saved has every dot that camera's photos have.
function original(shot) {
  return shot.finishing ||= finish(shot).finally(() => { shot.finishing = null; });
}
async function finish(shot) {
  await ensure(shot);
  const { view, made } = shot, own = !view.snapped?.byChance && CAMERA_PHONES[view.snapped?.camera]; // an automatic one stays as large as it always was
  if (!shot.blob || !own || own.pixels < 2000) return shot.blob;
  if (shot.full?.made === made) return shot.full.blob;
  const { w, h } = sizeOf(own, view.snapped.size), most = openChip()?.gl.getParameter(chip.gl.MAX_TEXTURE_SIZE) || 0;
  let blob = null, got = null;
  for (const part of [1, 0.75, 0.5]) {
    const whole = Math.min(part, most / longOf(own));
    try {
      blob = await inTurn(`a photo of ${Math.round(w * whole)} x ${Math.round(h * whole)}`, async () => {
        await loadPictures(view);
        const canvas = drawView(await photoFor(shot, view), view);
        try {
          const seen = await photograph(canvas, { ...view.snapped, whole, patient: true }, view.phone), { pixels } = seen;
          got = [pixels.width, pixels.height];
          return await toFile(pixels, view, seen);
        } finally { canvas.width = canvas.height = 0; }
      });
    } catch (error) { console.error(error); }
    if (blob) break;
  }
  const cut = view.snapped.set.trim > 0 || view.passes.length;
  if (!blob) say(`This device couldn't make the photo in full size (${h} × ${w}), so it's saved smaller.`);
  else if (!cut && (got[0] < w || got[1] < h)) say(`This device couldn't manage ${h} × ${w}, so the photo is ${got.reverse().join(" × ")}.`);
  blob ||= shot.blob;
  if (shot.made === made) shot.full = { made, blob };
  return blob;
}
// Sent in Messenger: smaller, and compressed once more.
async function sent(blob) {
  const { blob: file, picture } = await passAround(await createImageBitmap(blob, { imageOrientation: "from-image" }), [messengerPass(2048)]);
  picture.close();
  return file;
}
// Photos taken with a chosen camera can be large, so there is a choice. Gives "original", "sent" or null.
function askSize(shots) {
  const large = shots.filter(({ view }) => !view?.snapped?.byChance && CAMERA_PHONES[view?.snapped?.camera]);
  if (!large.length) return Promise.resolve("original");
  const sizes = new Set(large.map(({ view: { snapped: s } }) => { const { w, h } = sizeOf(CAMERA_PHONES[s.camera], s.size); return `${h} × ${w}`; }));
  $("originalNote").textContent = sizes.size === 1 ? `${[...sizes][0]}, as that camera saves it` : "Each as its camera saves it";
  if (ios && shots.length <= 3) (async () => { for (const shot of shots) await original(shot); })().catch(() => {}); // iOS only lets a picture be shared right after a tap
  const dialog = $("saveSize");
  dialog.showModal();
  return new Promise(done => {
    $("saveOriginal").onclick = () => { done("original"); dialog.close(); };
    $("saveSent").onclick = () => { done("sent"); dialog.close(); };
    $("saveCancel").onclick = () => dialog.close();
    dialog.onclose = () => done(null);
  });
}
$("saveSize").onclick = e => { if (e.target === $("saveSize")) $("saveSize").close(); };

async function filesFor(shots, size = "original") {
  const used = new Set(), files = [];
  for (const shot of shots) {
    let blob = await original(shot);
    if (!blob) continue; // the photo couldn't be opened
    if (size === "sent") blob = await sent(blob);
    const named = size === "sent" ? { ...shot.view, passes: [{ app: "messenger" }] } : shot.view;
    let name = fileName(named);
    for (let n = 1; used.has(name); n++) name = fileName(named).replace(/\.\w+$/, `_${n}$&`);
    used.add(name);
    files.push({ name, blob });
  }
  return files;
}

const wait = ms => new Promise(done => setTimeout(done, ms));

function saveFile(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

// iPhone and iPad: the share sheet, which has "Save Images" for Photos.
// Android: separate pictures, so they land in the gallery. Computers: one ZIP.
async function download(shots) {
  if (ios && canShare) return share(shots);
  try {
    const size = await askSize(shots);
    if (!size) return;
    const files = await filesFor(shots, size);
    if (ios) holdToSave(shots[0], files[0]?.blob);
    else if (files.length === 1) saveFile(files[0].blob, files[0].name);
    else if (touch) {
      for (const { blob, name } of files) {
        saveFile(blob, name);
        await wait(300);
      }
    } else saveFile(await makeZip(files), "Screenshots.zip");
  } catch (error) {
    say(error.message);
  }
}

// Without a share sheet (such as inside Messenger's own browser) iOS can still save a picture by holding it.
function holdToSave(shot, blob) {
  view(shot);
  if (blob && blob !== shot.blob) { const url = URL.createObjectURL(blob); showLarge(url); setTimeout(() => URL.revokeObjectURL(url), 60000); }
  $("tip").hidden = false;
}

async function share(shots) {
  let size;
  try {
    size = await askSize(shots);
    if (!size) return;
    const files = (await filesFor(shots, size)).map(({ name, blob }) => new File([blob], name, { type: blob.type }));
    await navigator.share({ files });
  } catch (error) {
    if (error.name === "AbortError") return; // closed the sheet
    if (error.name === "NotAllowedError") say("The pictures are ready now. Tap again to save.");
    else if (ios) holdToSave(shots[0], size && shots[0].full?.blob);
    else say("Sharing didn't work. Use Download instead.");
  }
}

// ---------- page ----------

function element(tag, className, ...children) {
  const node = document.createElement(tag);
  node.className = className;
  node.append(...children);
  return node;
}

function iconButton(icon, label, onclick) {
  const button = element("button", "icon");
  button.type = "button";
  button.title = label;
  button.setAttribute("aria-label", label);
  button.innerHTML = `<svg aria-hidden="true"><use href="#${icon}"/></svg>`;
  button.onclick = onclick;
  return button;
}

// What a ray traced photo is busy with. The first one gets the whole list, because its programs have to be compiled; later ones only a line, and only if they take a while.
const MAKING = { pictures: "Loading pictures of the room and the table", spill: "Working out the spill", compile: "Compiling shaders, first time only", trace: "Tracing light" };
let making = null;
news = ({ begin, step, part, text = "", detail = [], failed, over }) => {
  const box = $("making"), now = performance.now();
  if (over) { clearTimeout(making?.late); clearInterval(making?.tick); if (!making?.failed) box.hidden = true; making = null; return; }
  if (failed) { if (making) making.failed = true; if (!making && !$("viewer").open) return; box.hidden = false; box.querySelector("ol").textContent = ""; box.querySelector("b").hidden = false; box.querySelector("b").textContent = "That didn't work"; box.querySelector("p").textContent = failed; return; }
  if (begin) { clearInterval(making?.tick); making = { all: true, steps: begin.map(id => ({ id })), begun: now }; making.steps[0].begun = now; making.tick = setInterval(showMaking, 250); }
  making ||= { steps: [{ id: step, begun: now }], begun: now, late: setTimeout(() => { if (making) { making.shown = true; showMaking(); } }, 500) };
  if (step) {
    const at = making.steps.findIndex(s => s.id === step);
    making.steps.forEach((s, i) => { if (i < at && !s.done) { s.begun ??= now; s.done = now; } });
    if (at >= 0) Object.assign(making.steps[at], { begun: making.steps[at].begun ?? now, part, text }, part >= 1 && { done: now });
    making.detail = detail;
  }
  showMaking();
};
function showMaking() {
  if (!making || making.failed || !making.all && !making.shown) return;
  const box = $("making"), place = $("viewer").open ? $("stage") : $("status").parentNode, [title, list, small] = box.children, secs = ms => `${(ms / 1000).toFixed(1)} s`, now = performance.now();
  if (box.parentNode !== place) place === $("stage") ? place.append(box) : $("status").after(box);
  title.textContent = making.all ? "Getting the ray tracer ready" : ""; title.hidden = !making.all;
  while (list.children.length > making.steps.length) list.lastChild.remove();
  making.steps.forEach((s, i) => {
    const row = list.children[i] || list.appendChild(element("li", "", element("span"), element("em"), element("small"))), [name, time, more] = row.children, state = s.done ? "done" : s.begun ? "now" : "";
    if (row.className !== state) row.className = state;
    name.textContent = MAKING[s.id]; time.textContent = s.begun ? secs((s.done || now) - s.begun) : ""; more.textContent = s.done ? "" : s.text || "";
    row.style.setProperty("--part", s.done ? 1 : s.part || 0);
  });
  small.textContent = making.all ? (making.detail || []).join(" · ") : "";
  box.hidden = false;
}

function say(text) {
  $("status").textContent = text;
}

function phoneElements() {
  const model = element("select", "model", ...ERAS.map(([era, label]) => {
    const group = element("optgroup", "", ...Object.keys(PHONES).filter(id => PHONES[id].era === era).map(id => new Option(PHONES[id].name, id)));
    group.label = label;
    return group;
  }));
  model.setAttribute("aria-label", "Phone model");
  const detail = element("span", "detail"), grid = element("div", "grid");
  const change = element("button", "text change", element("span", "", "Random phone"));
  change.type = "button";
  change.title = "Random phone";
  change.insertAdjacentHTML("afterbegin", '<svg aria-hidden="true"><use href="#i-reroll"/></svg>');
  const section = element("section", "phone", element("header", "", model, change, detail), grid);
  const mine = () => phones.find(phone => phone.section === section);
  model.onchange = () => chooseModel(mine(), model.value);
  change.onclick = () => randomise([mine()]);
  return { section, model, detail, grid };
}

let lastChecked = null;

function newShot() {
  const img = element("img", "");
  img.alt = "";
  img.draggable = false;
  img.decoding = "sync"; // swaps without a white flash
  const open = element("button", "open", img);
  open.type = "button";
  const check = element("input", "check");
  check.type = "checkbox";
  const time = element("span", "time");
  const shot = { img, open, check, time, step: randomStep(), run: 0, earlier: [] };
  shot.opening = new Promise(done => { shot.opened = done; });
  known.add(shot);
  shot.tile = element("div", "tile", open, element("label", "pick", check), element("div", "actions", time,
    iconButton("i-reroll", "Reroll: same phone, different moment", () => reroll(shot)),
    iconButton("i-phone", "Put on its own phone", () => moveToNewPhone([shot])),
    iconButton("i-download", ios ? "Save" : "Download", () => download([shot]))));
  open.onclick = () => view(shot);
  check.onclick = e => {
    // Shift selects everything between this one and the last one.
    const shots = allShots(), from = e.shiftKey ? shots.indexOf(lastChecked) : -1, to = shots.indexOf(shot);
    const range = from < 0 ? [shot] : shots.slice(Math.min(from, to), Math.max(from, to) + 1);
    for (const one of range) check.checked ? selected.add(one) : selected.delete(one);
    lastChecked = shot;
    layOut();
  };

  shot.tile.draggable = !touch; // it would get in the way of scrolling and holding
  shot.tile.ondragstart = e => {
    dragging = shot;
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", "");
    shot.tile.classList.add("dragged");
  };
  shot.tile.ondragend = () => {
    dragging = null;
    shot.tile.classList.remove("dragged");
    clearDropMarks();
  };
  return shot;
}

function clearDropMarks() {
  for (const node of document.querySelectorAll(".before, .after")) node.classList.remove("before", "after");
}

// Where a dragged screenshot would land.
function dropTarget(e) {
  const tile = e.target.closest?.(".tile"), section = e.target.closest?.(".phone");
  const phone = phones.find(p => p.section === section);
  if (!phone) return null;
  const index = phone.shots.findIndex(shot => shot.tile === tile);
  if (index < 0) return { phone, index: phone.shots.length, tile: phone.shots[phone.shots.length - 1].tile, side: "after" };
  const box = tile.getBoundingClientRect(), after = e.clientX > box.left + box.width / 2;
  return { phone, index: index + after, tile, side: after ? "after" : "before" };
}

// Keeps existing nodes, so images don't flash; then gives focus back to where it was.
function layOut() {
  const focused = document.activeElement, shots = allShots();
  document.body.classList.toggle("empty", !shots.length);
  document.body.classList.toggle("selecting", selected.size > 0);
  $("phones").replaceChildren(...phones.map((phone, i) => {
    phone.model.value = phone.profile.phone;
    phone.section.classList.toggle("single", phone.shots.length === 1);
    const first = clock(phone.shots[0].view), last = clock(phone.shots[phone.shots.length - 1].view);
    const day = new Date(phone.shots[0].view.time).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    phone.detail.textContent = `${day}, ${first === last ? first : `${first} to ${last}`}`;
    phone.grid.replaceChildren(...phone.shots.map(shot => shot.tile));
    return phone.section;
  }));
  for (const shot of shots) {
    const time = clock(shot.view);
    shot.time.textContent = time;
    shot.open.setAttribute("aria-label", `Open screenshot from ${time}`);
    shot.check.setAttribute("aria-label", `Select screenshot from ${time}`);
    shot.check.checked = selected.has(shot);
    shot.tile.classList.toggle("selected", selected.has(shot));
  }
  $("count").textContent = `${selected.size} selected`;
  $("summary").textContent = `${shots.length} ${shots.length === 1 ? "photo" : "photos"} on ${phones.length} ${phones.length === 1 ? "phone" : "phones"}`;
  $("newForAll").hidden = phones.length < 2;
  $("onePhoneEach").hidden = phones.length === shots.length;
  $("undo").disabled = $("viewUndo").disabled = $("editUndo").disabled = !past.length;
  $("editRedo").disabled = !ahead.length;
  if (focused?.isConnected && focused !== document.activeElement) focused.focus({ preventScroll: true });
  if (viewing && !shots.includes(viewing)) $("viewer").close();
  else if (viewing) showDetails();
}

const clock = view => `${pad(view.hour)}:${pad(view.minute)}`;

function view(shot) {
  $("tip").hidden = true;
  viewing = shot;
  hideLive();
  if (shot.url) showLarge(shot.url);
  else $("large").removeAttribute("src");
  showDetails();
  if (!$("viewer").open) $("viewer").showModal();
}

function showDetails() {
  const shots = allShots(), phone = phoneOf(viewing), at = phone.shots.indexOf(viewing);
  const { view } = viewing;
  $("where").textContent = `${PHONES[view.phone].name}, ${clock(view)}, ${view.battery}%`;
  if (!$("edit").hidden) showEdit();
  $("large").alt = `Screenshot from ${clock(view)}`;
  $("previous").disabled = viewing === shots[0];
  $("next").disabled = viewing === shots[shots.length - 1];
  $("earlier").disabled = at === 0;
  $("later").disabled = at === phone.shots.length - 1;
}

function turn(by) {
  const shots = allShots(), shot = shots[shots.indexOf(viewing) + by];
  if (shot) view(shot);
}

function nudge(by) {
  const phone = phoneOf(viewing), at = phone.shots.indexOf(viewing);
  moveShot(viewing, phone, by < 0 ? at - 1 : at + 2);
}

const CHANCES = ["snapChance", "castChance", "jbzdChance", "cropChance", "insideChance", "scribbleChance", "rainbowChance", "bannerChance", "slideChance", "shadeChance", "volumeChance", "lowChance", "callChance", "rcbChance", "toastChance", "lastShotChance", "keyboardChance", "tintChance", "dirtyChance", "typoChance", "messageChance", "groupChance", "facebookChance", "flowerChance", "frenchChance", "altarChance", "stayHomeChance", "crunchChance", "messengerChance", ...NEW_FRAMES.map(id => `${id}Chance`), "webChance", "googleChance", "markChance"];

const tripsText = n => n ? `${n} ${n === 1 ? "time" : "times"}` : "never, original file";

function showSettings() {
  $("layout").value = settings.layout;
  $("theme").value = settings.theme;
  $("trips").value = settings.trips;
  $("tripsText").textContent = tripsText(settings.trips);
  if (document.activeElement !== $("limit")) $("limit").value = settings.limit;
  $("messages").checked = settings.messages;
  for (const box of document.querySelectorAll("[data-era]")) box.checked = settings.eras.includes(box.dataset.era);
  $("snapBad").value = settings.snapBad;
  $("snapBadText").textContent = `${settings.snapBad}%`;
  for (const id of CHANCES) {
    $(id).value = settings[id];
    $(id).disabled = ["messageChance", "groupChance", "altarChance", "frenchChance", "dirtyChance", "typoChance", "bannerChance"].includes(id) && !settings.messages;
    $(`${id}Text`).textContent = `${settings[id]}%`;
  }
}

$("eras").append(...ERAS.map(([id, label]) => {
  const box = element("input", "");
  box.type = "checkbox";
  box.dataset.era = id;
  box.onchange = () => {
    const eras = ERAS.map(([era]) => era).filter(era => era === id ? box.checked : settings.eras.includes(era));
    if (eras.length) settings.eras = eras; // at least one stays on
    showSettings();
    writeSettings();
    // Phones from an era that was just switched off become new phones.
    remember();
    for (const phone of phones) {
      if (!settings.eras.includes(PHONES[phone.profile.phone].era)) phone.profile = profileFor(phone.shots.map(shot => shot.step));
    }
    update();
  };
  return element("label", "", label, box);
}));

$("limit").oninput = () => {
  const n = $("limit").valueAsNumber;
  if (!(n >= 0)) return;
  settings.limit = Math.min(5, Math.floor(n));
  updateSoon();
};
$("limit").onchange = () => { $("limit").value = settings.limit; writeSettings(); };

for (const id of ["layout", "theme", "trips", "messages", "snapBad", ...CHANCES]) {
  const input = $(id);
  input.oninput = () => {
    settings[id] = input.type === "checkbox" ? input.checked : input.type === "range" ? Number(input.value) : input.value;
    showSettings();
    updateSoon();
  };
  input.onchange = () => {
    writeSettings();
    if (CHANCES.includes(id)) refit(id);
  };
}

$("files").onchange = e => {
  const files = [...e.target.files];
  e.target.value = "";
  addFiles(files);
};
for (const button of document.querySelectorAll("[data-add]")) button.onclick = () => $("files").click();
$("reset").onclick = () => {
  Object.assign(settings, DEFAULTS);
  showSettings();
  writeSettings();
  update();
};
function toggleSettings(open = $("settings").hidden) {
  $("settings").hidden = !open;
  document.body.classList.toggle("settingsOpen", open);
  $("openSettings").setAttribute("aria-expanded", open);
  if (!open) $("openSettings").focus();
}
$("openSettings").onclick = () => toggleSettings();
$("closeSettings").onclick = () => toggleSettings(false);
$("undo").onclick = $("viewUndo").onclick = $("editUndo").onclick = undo;
$("editRedo").onclick = redo;
$("rerunAll").onclick = () => rerun(allShots());
$("selectedRerun").onclick = () => rerun(chosen());
$("viewRerun").onclick = () => rerun([viewing]);
$("randomAll").onclick = () => randomise(phones);
$("onePhoneEach").onclick = onePhoneEach;
$("newForAll").onclick = () => moveToNewPhone(allShots());
$("downloadAll").onclick = () => download(allShots());
$("shareAll").onclick = () => share(allShots());

const chosen = () => allShots().filter(shot => selected.has(shot));
const unselect = () => { selected.clear(); layOut(); };
$("selectAll").onclick = () => { for (const shot of allShots()) selected.add(shot); layOut(); };
$("unselect").onclick = unselect;
$("selectedPhone").onclick = () => { const shots = chosen(); selected.clear(); moveToNewPhone(shots); };
$("selectedDownload").onclick = () => download(chosen());
$("selectedShare").onclick = () => share(chosen());
$("selectedRemove").onclick = () => removeShots(chosen());

$("close").onclick = () => $("viewer").close();
$("viewer").onclose = () => { viewing = null; toggleEdit(false); };
$("viewer").onclick = e => { if ($("edit").hidden && (e.target === $("viewer") || e.target === $("stage"))) $("viewer").close(); };
$("viewer").oncancel = e => { if (e.target === $("viewer") && !$("find").hidden) { e.preventDefault(); toggleFind(false); } };
$("viewer").onkeydown = e => {
  if (e.target.matches("#edit *, #editBar *")) return;
  if (e.key === "ArrowLeft") turn(-1);
  if (e.key === "ArrowRight") turn(1);
  if (e.key.toLowerCase() === "r" && !e.ctrlKey && !e.metaKey) reroll(viewing);
};
$("previous").onclick = () => turn(-1);
$("next").onclick = () => turn(1);
$("earlier").onclick = () => nudge(-1);
$("later").onclick = () => nudge(1);
$("viewReroll").onclick = () => reroll(viewing);
$("viewPhone").onclick = () => moveToNewPhone([viewing]);
$("viewDownload").onclick = () => download([viewing]);
$("viewShare").onclick = () => share([viewing]);
$("viewRemove").onclick = () => {
  // Stay in the viewer, on the next photo.
  const shot = viewing, shots = allShots(), at = shots.indexOf(shot), next = shots[at + 1] || shots[at - 1];
  if (next) view(next);
  else $("viewer").close();
  removeShots([shot]);
};
// On iOS saving is the share sheet, so one button is enough.
for (const id of ["shareAll", "selectedShare", "viewShare"]) $(id).hidden = !canShare || ios;
if (ios) {
  for (const id of ["downloadAll", "selectedDownload", "viewDownload"]) $(id).querySelector("span").textContent = id === "downloadAll" ? "Save all" : "Save";
}
document.body.classList.toggle("touch", touch);

// Swipe sideways in the viewer; leaves pinching and holding alone.
let swipe = null;
$("stage").addEventListener("touchstart", e => {
  swipe = !aiming() && !showsHits() && e.touches.length === 1 && (window.visualViewport?.scale ?? 1) < 1.05 ? e.touches[0] : null;
}, { passive: true });
$("stage").addEventListener("touchend", e => {
  if (!swipe) return;
  const x = e.changedTouches[0].clientX - swipe.clientX, y = e.changedTouches[0].clientY - swipe.clientY;
  swipe = null;
  if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) turn(x < 0 ? 1 : -1);
}, { passive: true });

document.addEventListener("keydown", e => {
  if ($("faces").open || e.target.matches("select, input:not([type=checkbox], [type=range])")) return;
  const key = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && (key === "z" || key === "y")) {
    e.preventDefault();
    if (key === "y" || e.shiftKey) redo(); else undo();
  } else if (e.key === "Escape" && !viewing) {
    if (!$("settings").hidden) toggleSettings(false);
    else if (selected.size) unselect();
  }
});
const takeFiles = files => $("faces").open ? cropFace(files[0]) : addFiles(files);
document.addEventListener("paste", e => takeFiles([...e.clipboardData.files]));
document.addEventListener("dragover", e => {
  if (!dragging) {
    e.preventDefault();
    document.body.classList.add("dropping");
    return;
  }
  clearDropMarks();
  const target = dropTarget(e);
  if (!target) return;
  e.preventDefault();
  target.tile.classList.add(target.side);
});
document.addEventListener("dragleave", e => {
  if (!e.relatedTarget) document.body.classList.remove("dropping");
});
document.addEventListener("drop", e => {
  e.preventDefault();
  document.body.classList.remove("dropping");
  if (!dragging) return takeFiles([...e.dataTransfer.files]);
  const target = dropTarget(e);
  if (target) moveShot(dragging, target.phone, target.index);
});

showSettings();
ready = loadAssets();
if (ios) afterCrash();
ready.catch(() => say("The icons didn't load. Reload the page."));
ready.then(() => setTimeout(() => { if (settings.snapChance > 0) try { startChip(); } catch (e) { console.error(e); } }, 300), () => {}); // the camera gets ready before the first photo

// ---------- editing one screenshot by hand ----------

const manualOf = shot => shot.step.manual || {};
let sliding = false; // a finger is on one of the sliders for the photo
let typing = null; // the field being typed in: undo takes back all of it at once
function setManual(field, value) {
  if (typing !== field) remember();
  typing = field;
  viewing.step = { ...viewing.step, manual: { ...manualOf(viewing), [field]: value } };
  updateSoon();
}
// An app from another time: the date moves to a day when it looked like that, if possible one of this phone's own.
function openIn(id) {
  const { view } = viewing, manual = { ...manualOf(viewing), opened: id };
  remember();
  typing = null;
  if (id !== "gallery" && !frameFits(id, view.time)) {
    const day = 864e5, at = text => new Date(`${text}T12:00`).getTime(), { from, to } = PHONES[view.phone];
    const spans = FRAMES[id].when.map(([a, b]) => [at(a), at(b) - day]), own = spans.map(([a, b]) => [Math.max(a, at(from)), Math.min(b, at(to))]).filter(([a, b]) => a <= b);
    const far = ([a, b]) => Math.abs(clamp(view.time, a, b) - view.time), [span] = (own.length ? own : spans).sort((a, b) => far(a) - far(b));
    const date = new Date(int(...span)), old = new Date(view.time);
    date.setHours(old.getHours(), old.getMinutes(), 0, 0);
    manual.time = date.getTime();
  }
  viewing.step = { ...viewing.step, manual };
  updateSoon();
}
// "2016–2020", for apps that don't fit the date.
const yearsOf = id => {
  const { when } = FRAMES[id], first = when[0][0].slice(0, 4), last = Math.min(new Date(new Date(when[when.length - 1][1]) - 864e5).getFullYear(), new Date().getFullYear());
  return first === String(last) ? first : `${first}–${last}`;
};
// Only what works here is shown. Who searches for the rest reads why it isn't.
function allow(id, works, why) {
  const row = $(id).closest(".row"), note = row.querySelector("small") || row.appendChild(document.createElement("small"));
  $(id).disabled = !works;
  row.classList.toggle("off", !works);
  note.textContent = works ? "" : why;
}
const onlyOn = ids => ids.length > 3 ? "Not on this phone: its real look wasn't found" : `Only on ${ids.map(id => PHONES[id].name).join(" and ")}`;
const localTime = time => {
  const d = new Date(time);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

function toggleEdit(open = $("edit").hidden) {
  $("edit").hidden = !open;
  $("viewer").classList.toggle("editing", open);
  $("viewEdit").setAttribute("aria-expanded", open);
  $("editBar").hidden = !open;
  if (!open && !following) dropSketch();
  $("large").draggable = !open; // a finger on it aims the camera instead of carrying it off
  toggleFind(false);
  compare(false);
  letGo();
  showHint();
  if (open) { showEdit(); $("editClose").focus({ preventScroll: true }); } else start = null;
}

$("editPhone").append(...Object.entries(PHONES).map(([id, { name }]) => new Option(name, id)));
$("toasts").append(...TOASTS.map(text => new Option("", text)));
$("editMark").append(...Object.entries(MARK_NAMES).map(([id, name]) => new Option(name, id)));

function showEdit() {
  const { view } = viewing, manual = manualOf(viewing);
  const set = (id, value) => { if (afresh || document.activeElement !== $(id)) $(id).value = value; };
  set("editPhone", view.phone);
  set("editTime", localTime(view.time));
  set("editBattery", view.battery);
  showValue($("editBattery-now"), `${view.battery}%`);
  $("editCharging").checked = view.charging;
  set("editSignal", view.signal);
  set("editWifi", view.wifi);
  allow("editCarrier", Boolean(PHONES[view.phone].carrier || view.carrier), "This phone doesn't show it");
  set("editCarrier", view.carrier || "");
  set("editMessage", view.chat?.message || "");
  allow("editMessage", PHONES[view.phone].chat !== false, "Not on this phone: Messenger had no chat heads yet");
  allow("editBanner", hasBanners(view.phone), "From Android 5");
  set("editBanner", view.banner?.message || "");
  showFace();
  allow("editName", showsName(view), "Shows in pop-ups, group chats, Messenger, WhatsApp and old Twitter");
  set("editName", showsName(view) ? shownName(view) : "");
  allow("editSlide", hasNotice(view), "Needs a pop-up, call or alert first");
  $("editSlide").value = view.slide == null ? "no" : "yes";
  allow("editShade", Boolean(SHADES[view.phone]), onlyOn(Object.keys(SHADES)));
  $("editShade").value = view.shade == null ? "no" : "yes";
  set("editVolume", view.volume === null ? "none" : Math.round(view.volume * 4) * 25);
  allow("editCall", CALL_PHONES.includes(view.phone), hasBanners(view.phone) ? onlyOn(CALL_PHONES) : "From Android 5: before that a call covered the screen");
  set("editCall", view.call == null ? "" : callerName(view.phone, view.call));
  allow("editRcb", hasAlerts(view.phone, new Date(view.time)), RCB_PHONES.includes(view.phone) ? "From 12 December 2018" : "Not on this phone");
  set("editRcb", view.rcb || "");
  $("alerts").replaceChildren(...[0, 0.3, 0.6, 0.9].map(roll => new Option("", rcbText(new Date(view.time), roll))));
  allow("editLow", Boolean(LOW_BATTERY[view.phone]), onlyOn(Object.keys(LOW_BATTERY)));
  $("editLow").value = view.low ? "yes" : "no";
  set("editToast", view.toast || "");
  allow("editLastShot", Boolean(LAST_SHOT[view.phone]), "This phone hides it, or its real look wasn't found");
  allow("editTint", TINT_PHONES.includes(view.phone), "Newer phones leave it out of screenshots");
  $("editTint").value = view.tint ? "yes" : "no";
  allow("editKeyboard", hasKeyboard(view.phone), "Not on this phone: its real look wasn't found");
  $("editKeyboard").value = view.keyboard ? "yes" : "no";
  allow("editCrop", canCrop(view.phone, view.time), CROP_PHONES.includes(view.phone) ? "This phone couldn't crop yet on that date" : "This phone couldn't crop screenshots");
  $("editCrop").value = view.crop ? "yes" : "no";
  $("editSnapped").value = view.snapped ? "yes" : "no";
  for (const id of ["editCamera", "editSurface", "editLight", "editGlass", "editCase", "editFlash", "editEdges", "editTrace", "liquidPreset", "layerPreset", ...Object.keys(KNOBS).map(id => `knob-${id}`)]) allow(id, Boolean(view.snapped), "For a photo of the screen");
  showCameras(view, manual.snapCamera, view.snapped);
  showSizes(view.snapped);
  showModes(view.snapped);
  allow("editFlash", Boolean(view.snapped) && CAMERA_PHONES[view.snapped.camera]?.flash !== 0, view.snapped ? "This camera has none" : "For a photo of the screen");
  set("editSurface", view.snapped?.surface || "table");
  set("editGlass", view.snapped?.kind || "clean");
  if (view.snapped?.held && view.snapped.focus?.behind) allow("knob-blur", false, "The room behind is in focus");
  allow("editHand", Boolean(view.snapped?.held), "For a phone that is held up");
  set("editHand", view.snapped?.hand ? "yes" : "no");
  set("editCase", view.snapped?.cover || "none");
  set("editEdges", view.snapped?.edges ? "yes" : "no");
  set("editLight", view.snapped?.light || "day");
  $("editFlash").value = view.snapped?.flash ? "yes" : "no";
  allow("editSnapped", snapWorks !== false, "Not in this browser");
  $("editSnapped").closest(".row").hidden = !view.snapped; // until then a button offers it
  for (const button of $("edit").querySelectorAll(".makePhoto")) { button.disabled = snapWorks === false; button.textContent = snapWorks === false ? "Not in this browser" : "Make it a photo of the screen"; }
  for (const node of $("edit").querySelectorAll(".offer")) node.hidden = Boolean(view.snapped);
  for (const node of $("edit").querySelectorAll(".photo")) node.hidden = !view.snapped;
  showLiquid(view.snapped?.liquid);
  showLayer(view.snapped?.layer);
  if (view.snapped) {
    for (const id in KNOBS) { const input = $(`knob-${id}`), value = pickedBy(id, view.snapped); if (afresh || document.activeElement !== input) input.value = value; showValue($(`knob-${id}-now`), knobText(id, value)); }
    showAim();
    showPicks(view, view.snapped);
    showRings();
    showParts();
    $("breakAgain").disabled = !view.snapped.set.cracks && !view.snapped.set.film;
  }
  $("knobsReset").hidden = !view.snapped || !manual.snapSet || !Object.keys(manual.snapSet).length;
  $("editInside").value = view.inside ? "yes" : "no";
  $("editLastShot").value = view.lastShot ? "yes" : "no";
  allow("editScribble", canScribble(view), "Nothing to hide here");
  $("editScribble").replaceChildren(new Option("None", "none"),
    ...canScribble(view) ? scribblesFor(view.phone, view.time).map(id => new Option(SCRIBBLES[id], id)) : []);
  $("editScribble").value = canScribble(view) && view.scribble?.kind || "none";
  // Every app; one from another time says when that was, and choosing it moves the date.
  $("editOpened").replaceChildren(new Option("Gallery", "gallery"), ...Object.entries(FRAMES)
    .map(([id, { name }]) => new Option(frameFits(id, view.time) ? name : `${name} (${yearsOf(id)})`, id)));
  $("editOpened").value = view.facebook ? "facebook" : view.frame?.id || "gallery";
  allow("editUrl", ["web", "link"].includes(view.frame?.id), "For Chrome and links in Messenger");
  set("editUrl", view.frame?.url || "");
  set("editMark", view.marks[0] || "none");
  $("route").replaceChildren(...view.passes.map((pass, i) => {
    const chip = element("button", "chip", `${pass.app === "facebook" ? "Facebook" : "Messenger"} ${pass.limit}`);
    chip.type = "button";
    chip.title = "Take this one out";
    chip.setAttribute("aria-label", `Take out ${chip.textContent}`);
    chip.onclick = () => setRoute(route().filter((_, at) => at !== i));
    return chip;
  }));
  $("routeEmpty").hidden = view.passes.length > 0;
  $("editReset").disabled = !Object.keys(manual).length;
  tidy();
  keepStart();
}

// ---------- the panel: tabs, More, search, putting one thing back ----------
let tab = "phone";
const opened = new Set(); // the groups whose More is open
const panes = [...$("edit").querySelectorAll(".pane")], groups = [...$("edit").querySelectorAll(".group")];
const nameOf = row => row.dataset.name || row.querySelector("label, span, h3").textContent;
const plain = text => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ł", "l");
function showValue(button, text) { button.dataset.now = text; button.replaceChildren(icon("undo"), String(text)); }
function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", `#i-${name}`);
  svg.setAttribute("aria-hidden", "true");
  svg.append(use);
  return svg;
}
// What was set by hand for this row. Without it, chance decides again.
function changed({ dataset: { field, knob, liquid, layer } }) {
  const manual = manualOf(viewing);
  if (field) return manual[field] !== undefined;
  if (knob) return manual.snapSet?.[knob] !== undefined;
  if (layer) { const own = viewing.view.snapped?.layer; return Boolean(own && layerBase && own[layer] !== layerBase[layer]); }
  const now = viewing.view.snapped?.liquid;
  return Boolean(liquid && now && liquidBase && now[liquid] !== liquidBase[liquid]);
}
function putBack({ dataset: { field, knob, liquid, layer } }) {
  typing = null;
  if (field === "name" || field === "avatar") { remember(); setPerson({ [field]: undefined }); }
  else if (knob) { const { [knob]: _, ...rest } = manualOf(viewing).snapSet; setManual("snapSet", rest); }
  else if (liquid) setLiquid({ ...liquidNow(), [liquid]: liquidBase[liquid] });
  else if (layer) setLayer({ ...layerNow(), [layer]: layerBase[layer] });
  else { remember(); const { [field]: _, ...rest } = manualOf(viewing); viewing.step = { ...viewing.step, manual: Object.keys(rest).length ? rest : undefined }; }
  typing = null;
  afresh = true;
  try { update(); } finally { afresh = false; }
}
function tidy() {
  const find = $("find").hidden ? "" : plain($("findText").value.trim()), hits = row => plain(`${nameOf(row)} ${row.dataset.words || ""} ${row.closest(".group").querySelector("h3").textContent}`).includes(find);
  $("edit").classList.toggle("finding", Boolean(find));
  $("tabs").hidden = !$("find").hidden;
  for (const row of $("edit").querySelectorAll(".row, .group[data-field]")) {
    const back = row.querySelector(".back"), on = changed(row);
    if (back) {
      const name = nameOf(row);
      back.classList.toggle("changed", on);
      if (back.classList.contains("val")) { back.disabled = !on; back.setAttribute("aria-label", on ? `${back.dataset.now}. Put back: ${name}` : `${name}: ${back.dataset.now}`); }
      else { back.hidden = !on; back.setAttribute("aria-label", `Put back: ${name}`); }
      back.title = on ? "Put back" : "";
    }
    row.classList.toggle("miss", Boolean(find) && !hits(row));
  }
  for (const group of groups) {
    const rows = [...group.querySelectorAll(".row")], shows = row => !row.hidden && !row.classList.contains("miss") && (find || !row.classList.contains("off")) && !row.parentNode.closest("[hidden]:not(.extra, .group, .pane)"), extra = group.querySelector(".extra"), more = group.querySelector(".more");
    group.hidden = rows.length ? !rows.some(shows) : group.classList.contains("miss");
    if (!extra) continue;
    const open = Boolean(find) || opened.has(group), names = [...extra.querySelectorAll(".row")].filter(row => shows(row)).map(row => nameOf(row).toLowerCase());
    extra.hidden = !open;
    more.hidden = Boolean(find) || !names.length;
    more.setAttribute("aria-expanded", open);
    more.replaceChildren(open ? "Less" : "More", element("small", "", open ? "" : names.join(", ")));
  }
  for (const pane of panes) pane.hidden = find ? ![...pane.querySelectorAll(".group")].some(group => !group.hidden) : pane.id !== `pane-${tab}`;
  showHint();
  $("findNone").hidden = !find || panes.some(pane => !pane.hidden);
  for (const button of $("tabs").children) { const on = button.id === `tab-${tab}`; button.setAttribute("aria-selected", on); button.tabIndex = on ? 0 : -1; }
}
function chooseTab(id) {
  tab = id;
  tidy();
  $("editBody").scrollTop = 0;
  const button = $(`tab-${id}`), strip = $("tabs"); // not scrollIntoView: it moves the page too
  strip.scrollLeft = button.offsetLeft - strip.offsetLeft - (strip.clientWidth - button.offsetWidth) / 2;
}
for (const button of $("tabs").children) button.onclick = () => chooseTab(button.id.slice(4));
$("tabs").onkeydown = e => {
  const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key], all = [...$("tabs").children];
  if (!by) return;
  e.preventDefault();
  const next = all[(all.findIndex(button => button.id === `tab-${tab}`) + by + all.length) % all.length];
  next.click(); next.focus({ preventScroll: true });
};
for (const group of groups) {
  const more = group.querySelector(".more");
  if (more) more.onclick = () => { if (!opened.delete(group)) opened.add(group); tidy(); };
}
$("edit").addEventListener("click", e => {
  const back = e.target.closest(".back"), row = back?.closest("[data-field], [data-knob], [data-liquid], [data-layer]");
  if (row && changed(row)) putBack(row);
});
for (const button of $("edit").querySelectorAll(".makePhoto")) button.onclick = () => { typing = null; setManual("snapped", "yes"); };
function toggleFind(open) {
  if (open === !$("find").hidden) return;
  $("find").hidden = !open;
  $("findText").value = "";
  if (viewing) tidy();
  if (open) $("findText").focus();
}
$("findOpen").onclick = () => toggleFind($("find").hidden);
$("findClose").onclick = () => { toggleFind(false); $("findOpen").focus({ preventScroll: true }); };
$("findText").onkeydown = e => { if (e.key === "Escape") { e.preventDefault(); $("findClose").click(); } };
$("findText").oninput = () => { tidy(); $("editBody").scrollTop = 0; };

// Hold to compare: the picture as it was when Edit was opened on it.
let start = null; // { shot, step, photo, blob }
function keepStart() {
  const shot = viewing;
  if (!shot || $("edit").hidden) return;
  if (start?.shot !== shot) { compare(false); start = { shot, step: shot.step, photo: shot.photo, blob: null }; }
  if (!start.blob && shot.made && shot.made === shot.wanted && shot.step === start.step && shot.photo === start.photo) start.blob = shot.blob;
  $("compare").disabled = !start.blob || start.blob === shot.blob;
}
function compare(on) {
  const before = $("asBefore");
  if (on === !before.hidden || on && (!start?.blob || $("compare").disabled)) return;
  if (on) before.src = URL.createObjectURL(start.blob);
  else { URL.revokeObjectURL(before.src); before.removeAttribute("src"); }
  before.hidden = !on;
  showRings();
  $("stage").classList.toggle("comparing", on);
}
$("compare").onpointerdown = e => { if (e.button) return; $("compare").setPointerCapture(e.pointerId); compare(true); };
for (const end of ["onpointerup", "onpointercancel", "onlostpointercapture", "onblur"]) $("compare")[end] = () => compare(false);
$("compare").onkeydown = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); compare(true); } };
$("compare").onkeyup = () => compare(false);
$("compare").oncontextmenu = e => e.preventDefault();

// The view catches up a moment later, so quick taps build on what was typed in.
const route = () => manualOf(viewing).passes || viewing.view.passes;
function setRoute(passes) {
  typing = null;
  setManual("passes", passes);
}

$("viewEdit").onclick = () => toggleEdit();
$("editClose").onclick = () => toggleEdit(false);
$("edit").onsubmit = e => e.preventDefault();
for (const event of ["focusin", "pointerdown"]) $("edit").addEventListener(event, () => { typing = null; });
$("editPhone").onchange = e => chooseModel(phoneOf(viewing), e.target.value);
$("editTime").onchange = e => { const time = new Date(e.target.value).getTime(); if (time) setManual("time", time); };
$("editBattery").oninput = e => { showValue($("editBattery-now"), `${e.target.value}%`); setManual("battery", e.target.valueAsNumber); };
$("editCharging").onchange = e => setManual("charging", e.target.checked);
$("editSignal").onchange = e => setManual("signal", Number(e.target.value));
$("editWifi").onchange = e => setManual("wifi", Number(e.target.value));
$("editCarrier").oninput = e => setManual("carrier", e.target.value);
$("editMessage").oninput = e => setManual("message", e.target.value);
$("editName").oninput = e => setName(e.target.value.trim());
$("editSnapped").onchange = e => setManual("snapped", e.target.value);
$("editSurface").replaceChildren(...[["Lying on", LYING_ON], ["Held up in", HELD_IN]].map(([label, places]) => {
  const group = element("optgroup", "", ...Object.entries(places).map(([id, name]) => new Option(name, id)));
  group.label = label;
  return group;
}));
$("editCase").replaceChildren(...Object.entries(COVERS).map(([id, name]) => new Option(name, id)));
$("editHand").onchange = e => setManual("snapHand", e.target.value);
$("editEdges").onchange = e => setManual("snapEdges", e.target.value);
$("editCase").onchange = e => setManual("snapCase", e.target.value);
$("editGlass").replaceChildren(...Object.entries(GLASS_NAMES).map(([id, name]) => new Option(name, id)));
// Choosing a kind of glass or light starts its sliders afresh.
const without = ids => Object.fromEntries(Object.entries(manualOf(viewing).snapSet || {}).filter(([id]) => !ids.includes(id)));
$("editGlass").onchange = e => { const rest = without(["cracks", "scratches", "prints", "crumbs", "film", "dead"]); setManual("snapGlass", e.target.value); viewing.step.manual.snapSet = rest; };
$("editLight").onchange = e => { const rest = without(["room"]); setManual("snapLight", e.target.value); viewing.step.manual.snapSet = rest; };
// Degrees and centimetres where they mean something.
const knobText = (id, value) => ["high", "side", "turn", "lay", "lampTurn", "shakeWay"].includes(id) ? `${Math.round(value)}°` : id === "far" ? viewing.seen ? `${Math.round(viewing.seen.usual * value / 100)} cm` : `${value}%` : ["layX", "layY", "handUp", "dirtX", "dirtY", "scratchX", "scratchY", "lift", "wetX", "wetY"].includes(id) ? `${Math.round(value)} mm` : Math.round(value);
function setKnobs(values) {
  const set = { ...manualOf(viewing).snapSet, ...values };
  if ("tilt" in values) for (const id of AIMED) delete set[id]; // the slant decides again where the camera is
  setManual("snapSet", set);
}
// A slider, its name, and its number: tapping a changed number puts it back.
function slider(place, id, name, min, max, step, oninput) {
  const alone = place.parentNode.matches(".group") && ["cracks", "film", "dead"].includes(place.dataset.knob); // the heading already says what it is
  const input = element("input", ""), now = element("button", "val back"), label = element("label", "", alone ? "Amount" : name);
  if (alone) input.setAttribute("aria-label", name);
  place.dataset.name = name;
  Object.assign(input, { type: "range", id, min, max, step });
  label.htmlFor = id;
  now.type = "button";
  now.id = `${id}-now`;
  input.oninput = () => oninput(input, now);
  place.classList.add("row", "slider");
  place.append(label, input, now);
}
for (const [id, [, name, min, max]] of Object.entries(KNOBS))
  slider($("edit").querySelector(`[data-knob=${id}]`), `knob-${id}`, name, min, max, 1, (input, now) => { showValue(now, knobText(id, input.valueAsNumber)); setKnobs({ [id]: input.valueAsNumber }); });
// ---------- one thing anew, the rest as it was ----------
const locksOf = shot => manualOf(shot).snapLocks || [];
// Gives these parts new seeds. Their sliders and menus go back to chance where that is what makes them different; how much is broken stays.
function anew(parts, whole = true) {
  const manual = { ...manualOf(viewing) }, s = viewing.view.snapped, set = { ...manual.snapSet };
  parts = parts.filter(part => !locksOf(viewing).includes(part));
  if (!s || !parts.length) return;
  manual.snapSeeds = { ...manual.snapSeeds };
  for (const part of parts) {
    manual.snapSeeds[part] = int(1, 2 ** 31);
    for (const id of PARTS[part][1]) if (DERIVED.includes(id)) delete set[id];
    if (part === "cracks") delete manual.snapHits;
    if (part === "foil") delete manual.snapFoil;
    if (whole && ["angle", "light", "camera"].includes(part)) {
      for (const id of PARTS[part][1]) delete set[id];
      for (const field of PARTS[part][2]) if (!["snapCamera", "snapSize", "snapMode", "snapTrace"].includes(field)) delete manual[field];
    }
    if ((part === "light" || part === "place") && !parts.includes("camera")) set.blur ??= s.set.blur; // a camera sees less sharply in the dark, but only the light was asked for
    if (part === "place") {
      const [here] = [LYING_ON, HELD_IN].filter(places => s.surface in places);
      manual.snapSurface = pick(Object.keys(here).filter(id => id !== s.surface)); // lying stays lying: a hand doesn't appear by itself
      if (s.surface !== "street" && manual.snapSurface !== "street") manual.snapLight ??= s.light; // the same light in another place
    }
    if (part === "camera") delete manual.snapFocus;
    if (part === "liquid") manual.snapLiquid = s.liquid ? { ...s.liquid, seed: int(0, 999999) } : liquidOf(pick(Object.keys(LIQUIDS)), int(0, 999999));
    if (part === "layer") manual.snapLayer = s.layer ? { ...s.layer, seed: int(0, 999999) } : layerOf("fresh", int(0, 999999));
    const amount = { cracks: "cracks", foil: "film", display: "dead" }[part];
    if (whole && amount && !s.set[amount]) set[amount] = int(45, 90); // there was none yet
  }
  manual.snapSet = set;
  remember();
  typing = null;
  viewing.step = { ...viewing.step, manual };
  updateSoon();
}
for (const [part, [name]] of Object.entries(PARTS)) {
  const again = element("button", "", icon("reroll"), "New"), lock = element("button", "lock", "Lock");
  again.type = lock.type = "button";
  again.id = `new-${part}`; lock.id = `lock-${part}`;
  again.setAttribute("aria-label", `New: ${name}`);
  again.onclick = () => anew([part]);
  lock.onclick = () => { typing = null; const now = locksOf(viewing); setManual("snapLocks", now.includes(part) ? now.filter(one => one !== part) : [...now, part]); showParts(); };
  const head = element("span", "photo", again, lock);
  $("edit").querySelector(`[data-part=${part}] .head`).append(head);
}
function showParts() {
  const locks = locksOf(viewing);
  for (const part of Object.keys(PARTS)) {
    const on = locks.includes(part), lock = $(`lock-${part}`);
    lock.textContent = on ? "Locked" : "Lock";
    lock.setAttribute("aria-pressed", on);
    lock.setAttribute("aria-label", `${on ? "Unlock" : "Lock"}: ${PARTS[part][0]}`);
    $(`new-${part}`).disabled = on;
  }
}
$("snapAgain").onclick = () => anew(["angle", "light", "camera"], false);
$("breakAgain").onclick = () => anew(OF_GLASS, false);

// ---------- what chance picked, and changing it ----------
const ROOM_NAMES = ["Big window and a lamp", "Curtains, evening", "Small spotlights", "Window at sunset", "Lamp on the wall", "Window to the garden", "Arched windows", "Hanging lamp", "Window with dark curtains", "Ceiling panel, dark curtains", "Strip lights", "Square ceiling light"];
$("editBeside").append(...Object.entries(BESIDE_NAMES).map(([id, name]) => new Option(name, id)));
$("editRoom").append(...ROOM_NAMES.map((name, i) => new Option(name, i)));
$("editCrack").append(...Object.entries(CRACK_KINDS).map(([id, name]) => new Option(name, id)));
$("editCrack").prepend(new Option("By chance", ""));
// Some things are only known once the photo is drawn.
const pickedBy = (id, s) => id in s.fine || !viewing.seen ? s.set[id] : id === "glow" ? viewing.seen.glow ?? s.set[id] : id === "lift" ? viewing.seen.foil?.[1] ?? s.set[id] : id === "deadX" ? viewing.seen.dead[0] : id === "deadY" ? viewing.seen.dead[1] : viewing.seen.spot && (id === "flashX" || id === "flashY") ? Math.round(Math.min(100, Math.max(0, viewing.seen.spot[id === "flashX" ? 0 : 1]))) : s.set[id];
const hexFrom = light => { const top = Math.max(...light, 0.001); return hexOf(light.map(n => Math.max(0, n / top) ** (1 / 2.2))); };
function showPicks(view, s) {
  const { set } = s, seen = viewing.seen || {}, held = "For a phone that lies on something", put = (id, value) => { if (afresh || document.activeElement !== $(id)) $(id).value = value; };
  const only = (ids, works, why) => { if (!works) for (const id of ids) allow(id, false, why); };
  for (const id of ["editCoat", "editPaint", "editKeys", "editSide", "editRoom", "editLamp", "editCrack", "hitSize", "editFoil", "editBroken", "editBeside"]) allow(id, true, "");
  only(["knob-lay", "knob-layX", "knob-layY", "editBeside"], !s.held, held); put("editBeside", s.beside || "none");
  only(["editSide", "knob-handUp"], s.hand, "For a hand that holds it");
  only(["knob-flashX", "knob-flashY"], s.flash, "Needs the flash");
  only(["knob-roomX", "knob-roomY", "editRoom"], set.mirror > 0, "Needs reflections");
  only(["knob-bandAt"], set.bands > 0, "Needs dark bands");
  only(["knob-glow"], s.optics, "For newly made photos");
  only(["knob-shakeWay"], set.shake > 0, "Needs a shaken photo");
  only(["knob-dirtX", "knob-dirtY"], set.prints > 0 || set.crumbs > 0, "Needs dirt");
  only(["knob-scratchX", "knob-scratchY"], set.scratches > 0, "Needs scratches");
  only(["editFoil", "knob-lift"], set.film > 0, "Needs foil");
  only(["editBroken", "knob-deadX", "knob-deadY"], set.dead > 0, "Needs a broken display");
  only(["knob-wetX", "knob-wetY"], s.liquid, "Needs liquid");
  only(["editCrack", "hitSize"], set.cracks > 0, "Needs cracks");
  only(["editCoat"], s.cover === "colour", "For a coloured case");
  only(["editPaint"], FRONTS[view.phone].paint?.[1], "This phone has one colour here");
  only(["editKeys"], FRONTS[view.phone].parts?.some(([kind]) => ["menu", "back", "recent"].includes(kind)), "This phone has no such buttons");
  $("editTrace").value = s.traced ? "yes" : "no";
  only(["editTrace"], !s.layer, "The spill needs it");
  if (s.traced) only(["editHand", "editSide", "knob-handUp", "knob-you", "liquidPreset", "knob-wetX", "knob-wetY", ...(s.camera ? [] : ["knob-flashX", "knob-flashY"])], false, "Not when ray traced");
  put("editSide", s.left ? "left" : "right"); put("editCrack", s.crack || ""); put("editBroken", s.broke || "");
  if (seen.lamp) { put("editRoom", seen.room); put("editLamp", s.lamp || hexFrom(seen.lamp)); put("editCoat", s.coat || hexFrom(seen.coat)); put("editPaint", seen.paint); put("editKeys", seen.keysLit ? "on" : "off"); put("editFoil", seen.foil?.[0] ?? 0); }
}
for (const [id, field, number] of [["editCoat", "snapCoat"], ["editPaint", "snapPaint", true], ["editKeys", "snapKeys"], ["editSide", "snapSide"], ["editBeside", "snapBeside"], ["editRoom", "snapRoom", true], ["editLamp", "snapLamp"], ["editFoil", "snapFoil", true], ["editBroken", "snapBroken"]])
  $(id)[$(id).type === "color" ? "oninput" : "onchange"] = e => setManual(field, number ? Number(e.target.value) : e.target.value || undefined);
$("editCrack").onchange = e => { const kind = e.target.value || undefined; typing = null; setManual("snapCrack", kind); viewing.step.manual.snapHits = undefined; typing = null; };

// ---------- the places it was hit: rings on the picture ----------
let chosenHit = 0;
const hitsNow = () => { const s = viewing?.view.snapped; return s?.set.cracks > 0 && (s.hits || viewing.seen?.hits) || []; };
const showsHits = () => !$("edit").hidden && tab === "damage" && $("find").hidden && Boolean(viewing?.view.snapped) && $("asBefore").hidden;
function setHits(hits) { hinted.add("hit"); $("hint").hidden = true; setManual("snapHits", hits.map(([x, y, force, star]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10, Math.round(force * 100) / 100, star])); showRings(); }
function showRings() {
  const on = showsHits() && viewing.seen, hits = on ? hitsNow() : [], stage = $("stage").getBoundingClientRect(), box = shownPicture().getBoundingClientRect();
  chosenHit = Math.min(chosenHit, Math.max(0, hits.length - 1));
  while ($("rings").children.length > hits.length) $("rings").lastChild.remove();
  hits.forEach((hit, i) => {
    let ring = $("rings").children[i];
    if (!ring) { ring = element("button", "ring"); ring.type = "button"; ring.onkeydown = moveByKey; $("rings").append(ring); }
    const [x, y] = viewing.seen.toPicture(hit[0], hit[1]);
    ring.style.left = `${box.x - stage.x + x * box.width}px`; ring.style.top = `${box.y - stage.y + y * box.height}px`;
    ring.hidden = x < 0 || y < 0 || x > 1 || y > 1;
    ring.setAttribute("aria-label", `Hit ${i + 1} of ${hits.length}. Drag it, or move it with the arrow keys`);
    ring.setAttribute("aria-pressed", i === chosenHit);
  });
  $("hitActs").hidden = !on;
  $("hitRemove").disabled = hits.length < 2;
  $("hitAdd").disabled = hits.length >= 8;
  $("hitRow").hidden = !hits.length;
  if (hits.length) { if (document.activeElement !== $("hitSize") || afresh) $("hitSize").value = hits[chosenHit][2] * 100; showValue($("hitSize-now"), Math.round(hits[chosenHit][2] * 100)); }
}
const within = (x, y) => [clamp(x, 0.6, viewing.seen.bw - 0.6), clamp(y, 0.6, viewing.seen.bh - 0.6)];
function moveByKey(e) {
  const by = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
  if (!by) return;
  e.preventDefault(); e.stopPropagation();
  chosenHit = [...$("rings").children].indexOf(e.currentTarget);
  setHits(hitsNow().map((hit, i) => i === chosenHit ? [...within(hit[0] + by[0], hit[1] + by[1]), hit[2], hit[3]] : hit));
}
function addHit(x, y) {
  const { bw, bh } = viewing.seen, inner = Math.min(x, bw - x) > 6 && Math.min(y, bh - y) > 6, hits = hitsNow(), none = !hits.length;
  if (hits.length >= 8) return;
  typing = null;
  chosenHit = hits.length;
  if (none) { remember(); typing = "snapHits"; const manual = manualOf(viewing); viewing.step = { ...viewing.step, manual: { ...manual, snapSet: { ...manual.snapSet, cracks: 60 } } }; } // there were no cracks yet
  setHits([...hits, [...within(x, y), none ? 1 : 0.6, inner]]);
  typing = null;
}
let ringGrip = null;
$("stage").addEventListener("pointerdown", e => {
  if (!showsHits() || !viewing.seen || e.button || ringGrip) return;
  const ring = e.target.closest(".ring");
  if (!ring && e.target.closest("button")) return;
  const box = shownPicture().getBoundingClientRect(), at = [(e.clientX - box.x) / box.width, (e.clientY - box.y) / box.height];
  ringGrip = { id: e.pointerId, index: ring ? [...$("rings").children].indexOf(ring) : -1, box, seen: viewing.seen, from: viewing.seen.toGlass(...at), hits: hitsNow(), x: e.clientX, y: e.clientY, moved: false };
  if (!ring) return;
  e.preventDefault();
  $("stage").setPointerCapture(e.pointerId);
  chosenHit = ringGrip.index;
  typing = null;
  showRings();
});
$("stage").addEventListener("pointermove", e => {
  if (ringGrip?.id !== e.pointerId || !(ringGrip.moved ||= Math.hypot(e.clientX - ringGrip.x, e.clientY - ringGrip.y) > 5) || ringGrip.index < 0) return;
  const { box, seen, from, hits, index } = ringGrip, now = seen.toGlass((e.clientX - box.x) / box.width, (e.clientY - box.y) / box.height);
  sliding = true;
  setHits(hits.map((hit, i) => i === index ? [...within(hit[0] + now[0] - from[0], hit[1] + now[1] - from[1]), hit[2], hit[3]] : hit));
});
for (const end of ["pointerup", "pointercancel"]) $("stage").addEventListener(end, e => {
  if (ringGrip?.id !== e.pointerId) return;
  const { index, moved, from, seen } = ringGrip;
  ringGrip = null;
  if (moved || index >= 0) { typing = null; return; }
  if (end === "pointerup" && from[0] > 0 && from[1] > 0 && from[0] < seen.bw && from[1] < seen.bh) addHit(...from);
});
$("hitSize").oninput = e => { const force = e.target.valueAsNumber / 100; if (typing !== "snapHits") typing = null; setHits(hitsNow().map((hit, i) => i === chosenHit ? [hit[0], hit[1], force, hit[3]] : hit)); };
$("hitAdd").onclick = () => { const { bw, bh } = viewing.seen, at = [[0.5, 0.3], [0.3, 0.6], [0.7, 0.75], [0.6, 0.5], [0.25, 0.2], [0.75, 0.15], [0.4, 0.85], [0.5, 0.65]][hitsNow().length] || [0.5, 0.5]; addHit(at[0] * bw, at[1] * bh); };
$("hitRemove").onclick = () => { typing = null; const hits = hitsNow().filter((_, i) => i !== chosenHit); chosenHit = 0; setHits(hits); typing = null; };
addEventListener("resize", () => { if (!$("edit").hidden) showRings(); });

// ---------- moving the camera ----------
const ANGLES = {
  above: ["From above", { high: 0, side: 0, turn: 0, far: 110, near: 100 }], side: ["From the side", { high: 14, side: 48, turn: 0, far: 108, near: 100 }],
  bed: ["Lying in bed", { high: 34, side: -14, turn: 62, far: 85, near: 100 }], close: ["Close-up", { high: 30, side: 12, turn: 0, far: 55, near: 115 }],
};
$("angles").append(...[["was", ["As it was", {}]], ...Object.entries(ANGLES)].map(([id, [name, values]]) => {
  const button = element("button", "", name);
  button.type = "button";
  button.id = `angle-${id}`;
  button.onclick = () => { const set = { ...manualOf(viewing).snapSet }; typing = null; for (const id of PARTS.angle[1]) delete set[id]; setManual("snapSet", { ...set, ...values, ...(id !== "was" && { left: 0, up: 0 }) }); typing = null; };
  return button;
}));
function showAim() {
  const mine = manualOf(viewing).snapSet || {}, is = values => Object.entries(values).every(([id, n]) => mine[id] === n);
  for (const button of $("angles").children) { const id = button.id.slice(6); button.setAttribute("aria-pressed", id === "was" ? !PARTS.angle[1].some(one => mine[one] !== undefined) : is(ANGLES[id][1]) && !mine.left && !mine.up); }
  const focus = view => view?.behind ? "What is behind" : view ? "Where you tapped" : "By chance";
  $("focusNow").textContent = CAMERA_PHONES[viewing.view.snapped.camera]?.fixed ? "This camera can't focus" : focus(manualOf(viewing).snapFocus);
}
// On the Camera tab the picture itself is the handle: drag to look around, pinch or scroll to zoom, two fingers to turn and move, tap to focus.
const aiming = () => !$("edit").hidden && tab === "camera" && $("find").hidden && Boolean(viewing?.view.snapped);
const shownPicture = () => $("live").hidden ? $("large") : $("live");
const hinted = new Set();
function showHint() {
  const on = aiming(), hits = showsHits();
  $("stage").classList.toggle("aiming", on || hits);
  $("stage").classList.toggle("hitting", hits);
  $("hint").hidden = !(on && !hinted.has("aim") || hits && !hinted.has("hit"));
  showRings();
  $("hint").textContent = hits ? "Tap the glass where it was hit. Drag a ring to move it" : touch ? "Drag to look around, pinch to zoom, tap to focus" : "Drag to look around, scroll to zoom, click to focus";
}
const touching = new Map();
let grip = null, wheelEnd;
const wrapped = degrees => (degrees % 360 + 540) % 360 - 180;
function hold(moved) { // starts afresh from where the fingers are now
  const s = viewing.view.snapped, points = [...touching.values()], [a, b] = points;
  grip = { shot: viewing, set: { ...s.set, ...manualOf(viewing).snapSet }, at: points.map(p => ({ ...p })), moved, time: performance.now(), size: b && Math.hypot(b.x - a.x, b.y - a.y), way: b && Math.atan2(b.y - a.y, b.x - a.x), box: shownPicture().getBoundingClientRect() };
}
$("stage").addEventListener("pointerdown", e => {
  if (!aiming() || e.button || e.target.closest("button") || touching.size > 1) return;
  e.preventDefault();
  if (!touching.size) typing = null;
  $("stage").setPointerCapture(e.pointerId);
  touching.set(e.pointerId, { x: e.clientX, y: e.clientY });
  hold(Boolean(grip?.moved) || touching.size > 1);
});
$("stage").addEventListener("pointermove", e => {
  if (!grip || !touching.has(e.pointerId)) return;
  if (grip.shot !== viewing) return letGo();
  touching.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const [a, b] = touching.values(), [a0, b0] = grip.at, dx = a.x - a0.x, dy = a.y - a0.y, limit = (id, n) => clamp(Math.round(n * 10) / 10, KNOBS[id][2], KNOBS[id][3]);
  if (!grip.moved && Math.hypot(dx, dy) < 6) return;
  grip.moved = sliding = true;
  hinted.add("aim"); $("hint").hidden = true;
  const { set, box } = grip;
  if (!b) setKnobs({ high: limit("high", set.high - dy / box.height * 110), side: limit("side", set.side + dx / box.width * 90) });
  else setKnobs({
    near: limit("near", set.near * Math.hypot(b.x - a.x, b.y - a.y) / Math.max(20, grip.size)), turn: Math.round(wrapped(set.turn + wrapped((Math.atan2(b.y - a.y, b.x - a.x) - grip.way) * 180 / Math.PI)) * 10) / 10,
    left: limit("left", set.left + ((a.x + b.x - a0.x - b0.x) / 2) / box.width * 100), up: limit("up", set.up + ((a.y + b.y - a0.y - b0.y) / 2) / box.height * 100),
  });
});
function letGo() { touching.clear(); grip = null; $("focusRing").hidden = true; }
function lift(e) {
  if (!touching.delete(e.pointerId) || !grip) return;
  if (touching.size) { hold(true); return; }
  const { moved, time, box, shot } = grip;
  grip = null;
  if (moved) typing = null; // the listener on the window draws the real one
  else if (e.type === "pointerup" && shot === viewing && performance.now() - time < 600) focusOn((e.clientX - box.x) / box.width, (e.clientY - box.y) / box.height, e.clientX, e.clientY);
}
for (const end of ["pointerup", "pointercancel"]) $("stage").addEventListener(end, lift);
// The camera focuses there. Behind a phone that is held up is the room: then the phone gets soft.
function focusOn(x, y, clientX, clientY) {
  const seen = viewing.seen, s = viewing.view.snapped;
  if (!seen || CAMERA_PHONES[s.camera]?.fixed || x < 0 || y < 0 || x > 1 || y > 1) return;
  const [cx, cy] = seen.uncut(x, y), behind = s.held && !seen.onPhone(x, y), stage = $("stage").getBoundingClientRect(), set = { ...manualOf(viewing).snapSet, blur: 8 };
  hinted.add("aim"); $("hint").hidden = true;
  Object.assign($("focusRing").style, { left: `${clientX - stage.x}px`, top: `${clientY - stage.y}px` });
  $("focusRing").hidden = false;
  clearTimeout(focusOn.soon);
  focusOn.soon = setTimeout(() => { $("focusRing").hidden = true; }, 900);
  remember();
  typing = null;
  viewing.step = { ...viewing.step, manual: { ...manualOf(viewing), snapSet: set, snapFocus: behind ? { behind: true } : { x: Math.round(cx * 1e3) / 1e3, y: Math.round(cy * 1e3) / 1e3 } } };
  updateSoon();
}
$("stage").addEventListener("wheel", e => {
  if (!aiming()) return;
  e.preventDefault();
  hinted.add("aim"); $("hint").hidden = true;
  clearTimeout(wheelEnd);
  if (typing !== "snapSet") typing = null;
  sliding = true;
  const near = manualOf(viewing).snapSet?.near ?? viewing.view.snapped.set.near;
  setKnobs({ near: clamp(Math.round(near * Math.exp(-e.deltaY * (e.deltaMode ? 16 : 1) / 700) * 10) / 10, KNOBS.near[2], KNOBS.near[3]) });
  wheelEnd = setTimeout(() => { typing = null; sliding = false; updateSoon(); }, 350);
}, { passive: false });
$("stage").addEventListener("contextmenu", e => { if (aiming()) e.preventDefault(); });

// Another picture on the same screen. The camera looks at it afresh: its brightness and colours follow what it now sees.
$("swapPicture").onclick = () => $("swapFile").click();
$("swapFile").onchange = async e => {
  const [file] = e.target.files, shot = viewing;
  e.target.value = "";
  if (!file || !shot) return;
  $("swapPicture").disabled = true;
  try {
    const photo = await inTurn(`opening ${file.name.split(".").pop()}`, () => openPhoto(file));
    if (!allShots().includes(shot)) { photo.close?.(); return; }
    remember();
    typing = null;
    shot.earlier.push(shot.photo); // undo may want it back
    Object.assign(shot, { photo, run: ++runs });
    await update();
  } catch { say(`Can't open ${file.name}`); } finally { $("swapPicture").disabled = false; }
};
// ---------- a drink spilled over it ----------
const layerNow = () => viewing.view.snapped.layer;
let layerBase = null; // what the chosen spill is, to put single sliders back to
function setLayer(layer, fresh = true) { if (fresh) typing = null; viewing.view.snapped.layer = layer; setManual("snapLayer", layer); }
function showLayer(layer) {
  $("layerOn").hidden = !layer;
  $("layerPreset").value = layer ? layer.kind : "none";
  if (!layer) return;
  layerBase = layerOf(layer.kind, layer.seed);
  for (const [id, [, , , , text]] of Object.entries(LAYER_KNOBS)) { const input = $(`layer-${id}`); if (afresh || document.activeElement !== input) input.value = layer[id]; showValue($(`layer-${id}-now`), text(layer[id])); }
  $("layerType").value = layer.state;
}
$("layerPreset").replaceChildren(new Option("None", "none"), ...Object.entries(LAYER_PRESETS).map(([id, { name }]) => new Option(name, id)));
for (const [place, text] of [["#layer h3", "title"], ["label[for=layerPreset]", "preset"], ["#layerAgain", "again"], ["label[for=layerType]", "type"]]) document.querySelector(place).textContent = LAYER_NAMES[text];
$("layerType").replaceChildren(...LAYER_TYPES.map((name, i) => new Option(name, i)));
for (const [id, [name, min, max, step]] of Object.entries(LAYER_KNOBS)) {
  const place = $("layerKnobs").appendChild(element("div", "")); place.dataset.layer = id;
  slider(place, `layer-${id}`, name, min, max, step, input => { setLayer({ ...layerNow(), [id]: input.valueAsNumber }, false); showLayer(layerNow()); });
}
$("layerPreset").onchange = e => { setLayer(e.target.value === "none" ? null : layerOf(e.target.value, layerNow()?.seed ?? int(0, 999999))); showLayer(layerNow()); };
$("layerType").onchange = e => { setLayer({ ...layerNow(), state: Number(e.target.value) }); showLayer(layerNow()); };
$("layerAgain").onclick = () => setLayer({ ...layerNow(), seed: int(0, 999999) });

// ---------- liquid on the glass ----------
const hexOf = rgb => `#${rgb.map(n => Math.round(n * 255).toString(16).padStart(2, "0")).join("")}`;
const sameLiquid = (a, b) => LIQUID_FIELDS.every(field => field === "seed" || JSON.stringify(a[field]) === JSON.stringify(b[field])); // another splash of the same is still the same preset
const liquidNow = () => viewing.view.snapped.liquid;
let liquidShown = ""; // the preset picked in the list
let liquidBase = null; // what that preset is, to put single sliders back to
function sayLiquid(text, bad = false) { $("liquidSay").textContent = text; $("liquidSay").classList.toggle("bad", bad); }
function setLiquid(liquid, fresh = true) { if (fresh) typing = null; viewing.view.snapped.liquid = liquid; setManual("snapLiquid", liquid); }
function listLiquids() {
  const group = (label, options) => { const node = element("optgroup", "", ...options); node.label = label; return node; }, own = savedLiquids();
  $("liquidPreset").replaceChildren(new Option("None", "none"), group("Ready", Object.entries(LIQUIDS).map(([id, { name }]) => new Option(name, id))), ...(own.length ? [group("Yours", own.map(({ name }) => new Option(name, `own:${name}`)))] : []));
}
function showLiquid(liquid) {
  $("liquidOn").hidden = !liquid;
  for (const id of ["liquidDownload", "liquidCopy"]) $(id).disabled = !liquid;
  const fits = value => { const made = value.startsWith("own:") ? savedLiquids().find(({ name }) => `own:${name}` === value)?.liquid : LIQUIDS[value] && liquidOf(value, 0); return made && sameLiquid(made, liquid); };
  $("liquidPreset").querySelector("[value=changed]")?.remove();
  if (!liquid) liquidShown = "none";
  else if (!fits(liquidShown)) liquidShown = [...$("liquidPreset").options].map(({ value }) => value).find(fits) || "changed";
  if (liquidShown !== "changed") liquidBase = liquid;
  if (liquidShown === "changed") $("liquidPreset").append(new Option("Your own settings", "changed"));
  $("liquidPreset").value = liquidShown;
  $("liquidDelete").hidden = !liquidShown.startsWith("own:");
  if (!liquid) return;
  $("liquidMode").value = liquid.pattern_mode;
  for (const [id, [, , , step]] of Object.entries(LIQUID_KNOBS)) { const input = $(`liquid-${id}`); if (afresh || document.activeElement !== input) input.value = liquid[id]; showValue($(`liquid-${id}-now`), step === 1 ? liquid[id] : Math.round(liquid[id] * 100)); }
  for (const id of SPLASH_ONLY) $(`liquid-${id}`).parentNode.hidden = liquid.pattern_mode !== "directional_spatter";
  $("liquidTint").value = hexOf(liquid.tint_rgb);
}
listLiquids();
$("liquidMode").replaceChildren(...Object.entries(LIQUID_MODES).map(([id, name]) => new Option(name, id)));
for (const [id, [name, min, max, step]] of Object.entries(LIQUID_KNOBS)) {
  const place = $("edit").querySelector(`[data-liquid=${id}]`) || $("liquidKnobs").appendChild(element("div", ""));
  place.dataset.liquid = id;
  slider(place, `liquid-${id}`, name, min, max, step, input => { setLiquid({ ...liquidNow(), [id]: input.valueAsNumber }, false); showLiquid(liquidNow()); });
}
$("liquidPreset").onchange = e => {
  const id = e.target.value, seed = liquidNow()?.seed ?? int(0, 999999);
  sayLiquid("");
  if (id === "changed") return;
  liquidShown = id;
  setLiquid(id === "none" ? null : id.startsWith("own:") ? savedLiquids().find(({ name }) => `own:${name}` === id)?.liquid || null : liquidOf(id, seed));
  showLiquid(liquidNow());
};
$("liquidMode").onchange = e => { setLiquid({ ...liquidNow(), pattern_mode: e.target.value }); showLiquid(liquidNow()); };
$("liquidTint").oninput = e => setLiquid({ ...liquidNow(), tint_rgb: [1, 3, 5].map(at => Math.round(parseInt(e.target.value.slice(at, at + 2), 16) / 255 * 1000) / 1000) }, false);
$("liquidSave").onclick = () => {
  const name = $("liquidName").value.trim();
  if (!name) { sayLiquid("Give it a name first.", true); $("liquidName").focus(); return; }
  if (!storeLiquids([...savedLiquids().filter(one => one.name !== name), { name, liquid: liquidNow() }])) { sayLiquid("This browser doesn't let the site save anything. Download the .json instead.", true); return; }
  liquidShown = `own:${name}`;
  $("liquidName").value = "";
  listLiquids(); showLiquid(liquidNow());
  sayLiquid(`Saved as ${name}, in this browser.`);
};
$("liquidName").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); $("liquidSave").click(); } };
$("liquidDelete").onclick = () => {
  const name = liquidShown.slice(4);
  storeLiquids(savedLiquids().filter(one => one.name !== name));
  liquidShown = "changed";
  listLiquids(); showLiquid(liquidNow());
  sayLiquid(`${name} is deleted.`);
};
$("liquidDownload").onclick = () => saveFile(new Blob([liquidJson(liquidNow())], { type: "application/json" }), `liquid-${liquidShown.replace(/^own:/, "").replace(/[^\p{L}\p{N}_-]+/gu, "-") || "preset"}.json`);
$("liquidCopy").onclick = async () => {
  const text = liquidJson(liquidNow());
  try { await navigator.clipboard.writeText(text); sayLiquid("Copied."); } catch { $("liquidText").value = text; $("liquidText").select(); sayLiquid("Copying isn't allowed here. The JSON is in the box: copy it from there."); }
};
function useLiquid(text) {
  try { const liquid = readLiquid(text); setLiquid(liquid); showLiquid(liquid); sayLiquid("Loaded. Save it to keep it in the list."); } catch (e) { sayLiquid(e.message, true); }
}
$("liquidUse").onclick = () => useLiquid($("liquidText").value);
$("liquidUpload").onclick = () => $("liquidFile").click();
$("liquidFile").onchange = async e => {
  const [file] = e.target.files;
  if (!file) return;
  const text = file.size > 20000 ? " ".repeat(20001) : await file.text();
  e.target.value = "";
  if (viewing?.view.snapped) useLiquid(text);
};
$("liquidSchema").textContent = ['schema_version: "1.1" or "1.0" (required)', `pattern_mode: ${Object.keys(LIQUID_MODES).join(" | ")}`, ...Object.entries(LIQUID_KNOBS).map(([id, [, min, max, step]]) => `${id}: ${min} to ${max}${step === 1 ? ", whole" : ""}`), "tint_rgb: [red, green, blue], each 0 to 1", "", "Missing fields come from Water; those new in 1.1 are 0.", "Pale liquids stay clear: only condensation can be cloudy white.", "Numbers out of range are moved into it."].join("\n");

// The small photo is too coarse for the wavy lines.
$("edit").addEventListener("pointerdown", e => { sliding = Boolean(viewing.view.snapped) && e.target.type === "range" && e.target.id !== "knob-waves"; });
for (const end of ["pointerup", "pointercancel", "blur"]) addEventListener(end, () => {
  if (!sliding) return;
  sliding = false;
  updateSoon();
});
$("knobsReset").onclick = () => { typing = null; setManual("snapSet", {}); };
$("editSurface").onchange = e => setManual("snapSurface", e.target.value);
// A camera newer than the photo is only there for who wants it.
function showCameras({ time }, chosen, snapped) {
  const { out, later } = camerasBy(time), group = (label, list, year) => { const node = element("optgroup", "", ...list.map(([id, { name, from }]) => new Option(year ? `${name} (${from.slice(0, 4)})` : name, id))); node.label = label; return node; };
  $("editCamera").replaceChildren(new Option(snapped?.byChance ? `Automatic: ${CAMERA_PHONES[snapped.camera].name}` : "Automatic, by year", ""), group("On sale by then", out), ...(later.length ? [group("Not out yet on that date", later, true)] : []));
  $("editCamera").value = CAMERA_PHONES[chosen] ? chosen : "";
}
// Only what that phone's own camera app offered. Without a choice there is no menu.
function showSizes(snapped) {
  const own = !snapped?.byChance && CAMERA_PHONES[snapped?.camera], all = own ? sizesOf(own).map(([w, h]) => sizeOf(own, `${h}x${w}`)) : [];
  $("editSize").replaceChildren(...all.map(({ id, w, h, label, unsure }) => new Option(`${label ? `${label}, ` : ""}${h} × ${w}${unsure ? " (not certain)" : ""}`, id)));
  if (own) $("editSize").value = snapped.size;
  $("sizeRow").classList.toggle("none", all.length < 2);
}
const MODE_NAMES = { one: "Single photo", hdr: "HDR", night: "Night mode" };
function showModes(snapped) {
  const own = !snapped?.byChance && CAMERA_PHONES[snapped?.camera], all = own ? modesOf(own) : [];
  $("editMode").replaceChildren(...all.map(id => new Option(MODE_NAMES[id], id)));
  if (own) $("editMode").value = snapped.flash && own.flash !== 0 ? "one" : modeOf(own, snapped.mode) || "one";
  $("modeRow").classList.toggle("none", all.length < 2);
  allow("editMode", !(snapped?.flash && own?.flash !== 0), "With the flash it takes one photo");
}
$("editMode").onchange = e => setManual("snapMode", e.target.value);
$("editTrace").onchange = e => setManual("snapTrace", e.target.value);
$("editSize").onchange = e => setManual("snapSize", e.target.value);
$("editCamera").onchange = e => setManual("snapCamera", e.target.value || undefined);
$("editFlash").onchange = e => setManual("snapFlash", e.target.value);
$("editBanner").oninput = e => setManual("banner", e.target.value);
$("editSlide").onchange = e => setManual("slide", e.target.value);
$("editShade").onchange = e => setManual("shade", e.target.value);
$("editVolume").onchange = e => setManual("volume", e.target.value === "none" ? "none" : Number(e.target.value));
$("editCall").oninput = e => { const name = e.target.value.trim(); setManual("call", /^numer prywatny$/i.test(name) ? "private" : name); };
$("editRcb").oninput = e => setManual("rcb", e.target.value.trim());
$("editLow").onchange = e => setManual("low", e.target.value);
$("editToast").oninput = e => setManual("toast", e.target.value.trim());
$("editTint").onchange = e => setManual("tint", e.target.value);
$("editCrop").onchange = e => setManual("crop", e.target.value);
$("editInside").onchange = e => setManual("inside", e.target.value);
$("editKeyboard").onchange = e => setManual("keyboard", e.target.value);
$("editLastShot").onchange = e => setManual("lastShot", e.target.value);
$("editOpened").onchange = e => openIn(e.target.value);
$("editUrl").oninput = e => setManual("url", e.target.value.trim());
$("editScribble").onchange = e => setManual("scribble", e.target.value);
$("editMark").onchange = e => setManual("mark", e.target.value);
$("addMessenger").onclick = () => setRoute([...route(), messengerPass(route().length ? pick(SCREENS) : PHONES[viewing.view.phone].screen)]);
$("addFacebook").onclick = () => setRoute([...route(), facebookPass(viewing.view.time, Math.random())]);
$("addSmall").onclick = () => setRoute([...route(), messengerPass(960)]);
$("editReset").onclick = () => {
  remember();
  typing = null;
  viewing.step = { ...viewing.step, manual: keptOf(viewing) };
  document.activeElement.blur();
  update();
};

// What was tapped before this script was in (see index.html).
document.removeEventListener("click", early.listen);
document.querySelector("#start [data-add]").textContent = "Choose photos";
if ($("files").files.length) $("files").onchange({ target: $("files") });
for (const button of early.taps) button.click();
