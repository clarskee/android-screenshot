"use strict";

// Every phone is a real one, with its own Android version, icons, emoji and dates.
// `to` is how long people still used it with that version, a few years for most: an estimate.
// Sizes are in dp: the screen is `wide` dp across. `right` lists the status bar from the
// right edge inwards, as [part, space before it].
const ERAS = [
  ["2.3", "Android 2.3 (2011)"], ["4", "Android 4.0–4.3 (2013)"], ["4.4", "Android 4.4 (2014)"],
  ["5", "Android 5–7 (2015–2017)"], ["8", "Android 8–9 (2018–2019)"], ["10", "Android 10 (2020)"],
  ["12", "Android 12 and newer"],
];

const OLD_APPS = ["facebook", "whatsapp", "gmail"], MATERIAL = ["error", "sync", "missed_call", "voicemail", "chat", "download", "upload"];
const THREE = [["back", 0.222], ["home", 0.5], ["recent", 0.778]];
const SAMSUNG_FONTS = ["Phone", "Phone", "Phone", "Choco", "Choco", "Cool", "Rosemary"];

const PHONES = {
  gingerbread: {
    name: "Android 2.3", screen: 800, sdcard: true, era: "2.3", from: "2011-02-10", to: "2013-03-31", icons: "gb", wide: 320, tall: 1800, bar: 25,
    font: "Droid", networks: ["h", "g3", "e"], file: "dashes", chat: false,
    clock: { size: 14.3, weight: 700, color: "#fff", drop: 0.4 }, battery: "steps", notifications: ["missed_call", "sync", "chat", "voicemail", "error", "gmail"],
    right: [["clock", 6], ["alarm", 10.8], ["battery", 11.8], ["signal", 9.5], ["network", 3], ["wifi", 4], ["extras", 6]],
    note: { left: 6, pitch: 25.4, box: 25 },
  },
  nexus4: {
    name: "Nexus 4", screen: 1280, era: "4", from: "2013-07-30", to: "2014-06-30", icons: "jb", emoji: "jb", wide: 360, tall: 1920, bar: 25, nav: 48,
    networks: ["h", "h", "g3", "e"], file: "dashes", buttons: THREE,
    clock: { size: 16, weight: 400, color: "#33b5e5" }, battery: "steps", apps: OLD_APPS, notifications: ["image", "missed_call", "sync", "chat", "voicemail", "error", "gmail"],
    right: [["clock", 6], ["battery", 6], ["signal", 4], ["wifi", 1], ["extras", 3]], over: true,
    note: { left: 4, pitch: 24, box: 20 }, navDim: 0.7,
  },
  galaxyS3: {
    name: "Galaxy S III", screen: 1280, sdcard: true, era: "4", from: "2013-11-15", to: "2017-06-30", icons: "m0", emoji: "m0", wide: 360, tall: 1920, bar: 25,
    fonts: SAMSUNG_FONTS, networks: ["h", "hp", "g3", "e"], file: "dashes",
    clock: { size: 17, weight: 400, color: "#fff" }, percent: { size: 12.5, weight: 400, color: "#fff" }, battery: "steps", apps: OLD_APPS,
    notifications: ["image", "jb:missed_call", "jb:sync", "jb:voicemail", "jb:gmail"],
    right: [["clock", 7], ["battery", 5], ["percent", -0.6], ["signal", -0.6], ["wifi", 1], ["extras", 3]], over: true,
    note: { left: 3.5, pitch: 24, box: 19.6 }, dim: 0.78,
  },
  nexus5: {
    name: "Nexus 5", screen: 1920, era: "4.4", from: "2013-12-01", to: "2015-12-31", icons: "kk", emoji: "kk", wide: 360, tall: 1920, bar: 25, nav: 48,
    networks: ["lte", "h", "g3"], file: "dashes", buttons: THREE,
    clock: { size: 16, weight: 400, color: "#fff" }, battery: { w: 10.5, h: 16, cap: 0.105, back: 0.4 }, apps: OLD_APPS,
    notifications: ["image", "jb:missed_call", "jb:sync", "jb:chat", "jb:voicemail", "jb:gmail"],
    right: [["clock", 6], ["battery", 5.2], ["signal", 3.5], ["wifi", -4], ["extras", 4]], over: true,
    note: { left: 9, pitch: 23.5, box: 18 }, dim: 0.75, navDim: 0.7,
  },
  nexus5lollipop: {
    name: "Nexus 5", screen: 1920, era: "5", from: "2015-03-20", to: "2016-12-31", icons: "l", emoji: "l", wide: 360, tall: 1920, bar: 24, nav: 48,
    networks: ["lte", "h", "g3"], file: "dashes", buttons: THREE,
    clock: { size: 14, weight: 500, color: "#fff", drop: 0.4 }, battery: { w: 9, h: 14.5, cap: 0.105, back: 0.3 }, apps: OLD_APPS, notifications: ["image", ...MATERIAL],
    right: [["clock", 8], ["battery", 7.5], ["signal", 7], ["network", 0], ["wifi", 0.4], ["extras", 3]],
    note: { left: 8, pitch: 24, box: 17 }, dim: 0.9,
  },
  nexus5x: {
    name: "Nexus 5X", screen: 1920, era: "5", from: "2017-01-10", to: "2018-06-30", icons: "n", emoji: "n", wide: 411, tall: 1920, bar: 24, nav: 48,
    networks: ["lte", "lte", "h"], file: "compact", buttons: THREE,
    clock: { size: 14, weight: 500, color: "#fff", drop: 0.4 }, battery: { w: 9, h: 14.5, cap: 0.105, back: 0.3 }, apps: [...OLD_APPS, "instagram"], notifications: ["image", ...MATERIAL],
    right: [["clock", 8], ["battery", 7.5], ["signal", 7], ["network", 0], ["wifi", 0.4], ["extras", 3]],
    note: { left: 8, pitch: 24, box: 17 }, dim: 0.9,
  },
  galaxyS4: {
    name: "Galaxy S4", screen: 1920, sdcard: true, era: "5", from: "2015-03-15", to: "2018-12-31", icons: "jf", emoji: "jf", wide: 360, tall: 1920, bar: 25,
    fonts: SAMSUNG_FONTS, networks: ["lte", "h", "hp", "g3"], file: "dashes",
    clock: { size: 17, weight: 400, color: "#fff", drop: 0.1 }, percent: { size: 12, weight: 400, color: "#fff", drop: 0.4 }, battery: { w: 11, h: 15.6, cap: 0.13, back: 0.4 }, apps: OLD_APPS,
    notifications: ["image", ...MATERIAL], right: [["clock", 7], ["battery", 6.8], ["percent", 2.9], ["signal", 5], ["wifi", 1.2], ["extras", 4]], over: true,
    note: { left: 9.8, pitch: 23.7, box: 18.6 }, dim: 0.8,
  },
  galaxyS6: {
    name: "Galaxy S6", screen: 2560, era: "5", from: "2017-03-20", to: "2021-12-31", icons: "zf", emoji: "zf", wide: 360, tall: 1920, bar: 24,
    fonts: SAMSUNG_FONTS, networks: ["lte", "lte", "hp", "h"], file: "compact",
    clock: { size: 15, weight: 400, color: "#fff", drop: 0.7 }, percent: { size: 15.6, weight: 400, color: "#fff", drop: 0.7 }, battery: { w: 9, h: 13.3, cap: 0.13, back: 0.4 }, apps: [...OLD_APPS, "instagram", "snapchat"],
    notifications: ["jf:image", ...MATERIAL], right: [["clock", 7.5], ["battery", 6.8], ["percent", 2.6], ["signal", 8.9], ["network", 0], ["wifi", 1], ["extras", 3]],
    note: { left: 8.5, pitch: 24, box: 15 }, dim: 0.9,
  },
  huawei: {
    name: "Huawei", screen: 1280, sdcard: true, era: "5", from: "2016-06-01", to: "2020-12-31", icons: "hw", emoji: "hw", wide: 360, tall: 1920, bar: 24, nav: 36,
    networks: ["lte", "g4", "h", "g3"], file: "compact", themes: true, buttonsFrom: "l", buttons: [["back", 0.278], ["home", 0.5], ["recent", 0.722]],
    navBg: "#000", navColor: "#b4b4b4", carrier: true,
    colors: { light: { bg: "#fff", icon: "#757575" }, dark: { bg: "#000", bar: "#484848", icon: "#d8d8d8" } },
    clock: { size: 13.2, weight: 400, drop: 0.45 }, percent: { size: 13.9, weight: 400, drop: 0.7 }, battery: "layers", apps: [...OLD_APPS, "instagram"], notifications: ["image", ...MATERIAL],
    right: [["clock", 6], ["battery", 2.7], ["percent", 2.4], ["sim2", 4.6], ["signal", 3.6], ["wifi", 2.9], ["extras", 2]], over: true,
    note: { left: 0, pitch: 18, box: 13 }, scale: { battery: 1.06 },
  },
  huaweiDual: {
    name: "Huawei dual SIM", screen: 1280, sdcard: true, era: "5", from: "2016-06-01", to: "2020-12-31", icons: "hw", emoji: "hw", wide: 360, tall: 1920, bar: 24, nav: 47,
    networks: ["lte", "g4", "h", "g3"], file: "compact", themes: true, buttonsFrom: "l", buttons: [["back", 0.278], ["home", 0.5], ["recent", 0.722]],
    navBg: "#000", navColor: "#b4b4b4", carrier: true, dual: true,
    colors: { light: { bg: "#fff", icon: "#757575" }, dark: { bg: "#000", bar: "#484848", icon: "#d8d8d8" } },
    clock: { size: 13.2, weight: 400, drop: 0.45 }, percent: { size: 13.9, weight: 400, drop: 0.7 }, battery: "layers", apps: [...OLD_APPS, "instagram"], notifications: ["image", ...MATERIAL],
    right: [["clock", 6], ["battery", 2.7], ["percent", 2.4], ["sim2", 4.6], ["signal", 3.6], ["wifi", 2.9], ["extras", 2]], over: true,
    note: { left: 0, pitch: 18, box: 13 }, scale: { battery: 1.06 },
  },
  lgG2: {
    name: "LG G2", screen: 1920, era: "5", from: "2015-04-01", to: "2018-12-31", icons: "lg", emoji: "lg", wide: 360, tall: 1920, bar: 25, nav: 48,
    networks: ["lte", "h", "hp", "g3"], file: "dashes", buttons: THREE,
    clock: { size: 18, weight: 400, color: "#fff" }, percent: { size: 13.3, weight: 400, color: "#fff" }, battery: "steps", apps: OLD_APPS, notifications: ["n:image", ...MATERIAL],
    right: [["clock", 7.3], ["battery", 0.2], ["percent", 2.6], ["signal", 1.4], ["wifi", -10.5], ["extras", 1]], over: true,
    note: { left: 5, pitch: 24, box: 19 },
  },
  pixel2: {
    name: "Pixel 2", screen: 1920, era: "8", from: "2018-01-10", to: "2019-06-30", icons: "o", emoji: "o", wide: 411, tall: 1920, bar: 24, nav: 48,
    networks: ["lte", "lte", "h"], file: "compact", themes: true, homeRing: true, buttons: [["back", 0.224], ["home", 0.5], ["recent", 0.776]],
    clock: { size: 14, weight: 500, drop: 0.3 }, percent: { size: 14, weight: 500, drop: 0.3 }, battery: { w: 8.5, h: 13, cap: 0.105, back: 0.3 }, apps: [...OLD_APPS, "instagram", "youtube"], notifications: ["image", ...MATERIAL],
    right: [["clock", 16], ["battery", 7.8], ["percent", 4], ["signal", 6.4], ["network", 0], ["wifi", 1], ["extras", 3.4]],
    note: { left: 17.5, pitch: 24.3, box: 17 },
  },
  pixel3: {
    name: "Pixel 3", screen: 2160, era: "8", from: "2018-11-05", to: "2020-06-30", icons: "p", emoji: "p", wide: 393, tall: 2160, bar: 24, nav: 48,
    networks: ["lte", "lte", "h"], file: "compact", themes: true, pill: true,
    clock: { size: 14, weight: 500, left: 14, drop: 0.2 }, percent: { size: 14, weight: 500, drop: 0.2 }, battery: { w: 8, h: 13, cap: 0.105, back: 0.3, round: 0.06 }, apps: [...OLD_APPS, "instagram", "youtube"], notifications: ["image", ...MATERIAL],
    right: [["percent", 14.7], ["battery", 4], ["signal", 6], ["network", 0], ["wifi", 1], ["extras", 3]],
    note: { left: 10.4, pitch: 22, box: 15.3 }, scale: { extras: 0.88 },
  },
  galaxyS8: {
    name: "Galaxy S8", screen: 2220, jpg: true, sdcard: true, era: "8", from: "2018-05-01", to: "2022-06-30", icons: "dl", emoji: "dl", wide: 360, tall: 2220, bar: 24, nav: 42,
    fonts: SAMSUNG_FONTS.map(font => font === "Phone" ? "Condensed" : font), networks: ["lte", "lte", "hp", "h"], file: "samsung", themes: true, buttons: [["recent", 0.22], ["home", 0.5], ["back", 0.78]],
    clock: { size: 14, weight: 400, spacing: -0.5 }, percent: { size: 14, weight: 400, spacing: -0.5 }, battery: { w: 7, h: 10.7, cap: 0.13, back: 0.4 }, apps: [...OLD_APPS, "instagram", "snapchat"], notifications: ["jf:image", ...MATERIAL], navLight: "#f0f0f0",
    right: [["clock", 18], ["battery", 3.6], ["percent", 3.4], ["signal", 2.4], ["network", 0], ["wifi", 0], ["extras", 2]],
    mid: 10.4, note: { left: 16, pitch: 16, box: 12 }, scale: { wifi: 0.88, signal: 0.9, extras: 0.88 },
  },
  redmi: {
    name: "Redmi Note 5", screen: 2160, sdcard: true, era: "8", from: "2019-03-10", to: "2022-12-31", icons: "mi", emoji: "p", wide: 393, tall: 2160, bar: 24, nav: 48,
    networks: ["4G", "4G", "H", "3G"], file: "miui", themes: true, buttons: [["recent", 0.294], ["home", 0.5], ["back", 0.709]], navLight: "#fff",
    clock: { size: 10, weight: 700, left: 13, drop: 0.8 }, percent: { size: 9.7, weight: 600, drop: 0.1 }, battery: "frames", apps: [...OLD_APPS, "instagram", "youtube"], notifications: ["n:image", ...MATERIAL],
    right: [["percent", 12.8], ["battery", -0.5], ["signal", 0.8], ["network", 2], ["wifi", -0.2], ["extras", 0.7]],
    mid: 11.7, note: { left: 9, pitch: 20, box: 14 },
  },
  p40lite: {
    name: "Huawei P40 Lite", screen: 2310, jpg: true, era: "10", from: "2020-03-25", to: "2023-12-31", icons: "hw10", wide: 360, tall: 2310, bar: 34, mid: 20.667,
    networks: ["g4"], file: "samsung", themes: true, wifiOnly: true, stayHome: true,
    colors: { light: { bg: "#fff", icon: "#626262" }, dark: { bg: "#000", icon: "#e5e5e5" } },
    clock: { size: 11.9, weight: 400, drop: 0.6 }, percent: { size: 11.9, weight: 400, drop: 0.6 }, battery: "emui10", apps: ["facebook", "whatsapp", "instagram"], notifications: ["image", ...MATERIAL],
    right: [["clock", 20], ["battery", 2.4], ["percent", 2.6], ["extras", 0]], operator: { left: 52.6, room: 66.4, size: 9.1 },
    note: { left: 1.2, pitch: 15, box: 12 }, scale: { extras: 1.09 },
  },
  oneui: { name: "Galaxy S10", screen: 2280, jpg: true, era: "10", from: "2020-01-15", to: "2022-06-30", emoji: "s10", file: "samsung", oneui: true, themes: true },
  pixel6: {
    name: "Pixel 6", screen: 2400, era: "12", from: "2021-11-05", to: "2023-06-30", icons: "s", emoji: "s", wide: 411, tall: 2400, bar: 49, mid: 23.7, gesture: { w: 72, h: 2, up: 7 },
    networks: ["g5", "lte", "lte"], file: "compact", themes: true,
    clock: { size: 14, weight: 500, left: 19 }, percent: { size: 14, weight: 500 }, battery: "outline", apps: [...OLD_APPS, "instagram", "youtube", "tiktok", "spotify", "discord"], notifications: ["n:image", ...MATERIAL],
    right: [["percent", 28.5], ["battery", 3.7], ["signal", 5.5], ["network", 2], ["wifi", 0.6], ["extras", 5]],
    font: "Google", scale: { wifi: 0.62, signal: 0.62, extras: 0.82 }, note: { left: 9, pitch: 22, box: 17 },
  },
  pixel8: {
    name: "Pixel 8", screen: 2400, era: "12", from: "2023-11-01", to: "2025-06-30", icons: "u", emoji: "u", wide: 411, tall: 2400, bar: 49, mid: 23.3, gesture: { w: 99, h: 4, up: 11 },
    networks: ["g5", "g5", "lte"], file: "compact", themes: true,
    clock: { size: 12.5, weight: 500, left: 35.7 }, percent: { size: 12.7, weight: 500 }, battery: "outline", apps: [...OLD_APPS, "instagram", "youtube", "tiktok", "x", "spotify", "discord"], notifications: ["n:image", ...MATERIAL],
    right: [["percent", 35.4], ["battery", 3.6], ["signal", 6.5], ["network", 2], ["wifi", 0.6], ["extras", 6]],
    font: "Google", scale: { wifi: 0.575, signal: 0.575, network: 0.85, extras: 0.82, battery: 0.9 }, note: { left: 13, pitch: 22, box: 17 },
  },
  galaxyS24: {
    name: "Galaxy S24", screen: 2340, jpg: true, era: "12", from: "2024-02-05", to: "2025-12-31", icons: "e1", emoji: "e1", wide: 360, tall: 2340, bar: 32, mid: 18.5, gesture: { w: 126, h: 4, up: 7.6 }, nav: 15,
    networks: ["g5", "g5", "lte"], file: "samsung", themes: true, navLight: "#fff",
    clock: { size: 13.9, weight: 400, left: 22 }, percent: { size: 14.6, weight: 400 }, battery: "samsung", apps: [...OLD_APPS, "instagram", "youtube", "tiktok", "x", "snapchat", "spotify"], notifications: ["n:image", ...MATERIAL],
    right: [["battery", 22.5], ["percent", 1.6], ["signal", 3.8], ["network", 1], ["wifi", 0.4], ["extras", 1.6]],
    scale: { signal: 0.88, wifi: 0.9, network: 0.9, extras: 0.9 }, note: { left: 4.5, pitch: 15.8, box: 12.6 },
  },
};
