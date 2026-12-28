"use strict";

// What is on the four edges of a phone: keys, sockets, trays, antenna lines. Everything in mm. Where each number comes from: camera-research/sides.
// A part: kind, edge (L and R as seen from the front, T, B), middle along that edge (from the top, or from the left), length, width (front to back),
// how deep below the glass its middle is, how far it stands out (or goes in, below 0), how round its ends are, colour.
// A colour can be two: of the dark and of the light phone; "same" is the phone's own.
// A list after the colour: how much is cut off the corners at a slant, towards the front and towards the back.
// real: width and height the places were measured on, if the front is drawn in another size. open: what a soft case leaves open; edge, middle, length, from which depth to which, how round.
// How deep the holes and sockets go was not to be found, so that is guessed for all of them (the numbers below 0); so are their dark colours.
const SIDES = (() => {
  const hole = "#0a0a0b", matte = ["#3a4049", "#777a7d"], rows = (edge, along, deep, wide, step, lines) => lines.flatMap(([at, many]) => Array.from({ length: many }, (_, i) => ["grille", edge, along + (i - (many - 1) / 2) * step, wide, wide, deep + at, -0.6, wide / 2, hole])), slots = (edge, along, deep, wide, high, step, many) => Array.from({ length: many }, (_, i) => ["grille", edge, along + (i - (many - 1) / 2) * step, wide, high, deep, -0.6, wide / 2, hole]);
  // The tongue with the contacts inside a socket: along, depth, length and width as seen on the photos. How far in it begins and how bright it is are guessed.
  const tongue = (along, deep, long, wide, colour = "#8a8c90") => ["tongue", "B", along, long, wide, deep, -0.8, wide / 2, colour];
  return {
    // Measured on photos of all four edges and on the official pictures, about 0.3 mm exact; SIM tray and upper microphone 0.5. The openings are those of a Spigen Ultra Hybrid, a rubber frame: no plain clear case was found.
    nexus5: {
      real: [69.17, 137.84], parts: [
        ["key", "L", 37.4, 22, 1.95, 3.6, 0.5, 0.97, "#626465"], ["key", "R", 21.9, 9, 1.95, 3.6, 0.5, 0.97, "#626465"], ["tray", "R", 36, 15.9, 2, 3.6, 0, 1, "same"], ["pin", "R", 44.9, 0.6, 0.6, 3.6, -0.6, 0.3, hole],
        ["jack", "T", 22, 3.85, 3.85, 5.15, -1.5, 1.93, hole], ["mic", "T", 49.9, 0.75, 0.75, 2.8, -0.6, 0.38, hole], ["usb", "B", 34.6, 7.25, 2.2, 4.55, -1.5, 0.5, "#111112", [0, 0.7]], tongue(34.6, 4.05, 3.3, 0.16),
        ...rows("B", 18.2, 2.75, 0.9, 1.89, [[-0.95, 5], [0, 6], [0.95, 5]]), ...rows("B", 51, 2.75, 0.9, 1.89, [[-0.95, 5], [0, 6], [0.95, 5]]),
      ],
      open: [["T", 22, 6.6, 1.85, 8.45, 3.3], ["T", 49.9, 2.5, 1.55, 4.05, 1.25], ["B", 34.6, 14.7, 1.6, 11.6, 0.8], ["B", 18.2, 10, 0.75, 4.75, 2], ["B", 51, 10, 0.75, 4.75, 2]],
    },
    // Measured the same way. The openings are those of a clear case (1 mm exact), its front rim is whole above them.
    galaxyS6: {
      parts: [ // The matte band the keys lie in reflects 0.4 of what the polished metal does (measured on the white one, taken over for the black one). Polished: how wide the bright edge of a key is.
        ...["L", "R"].map(edge => ["band", edge, 71.45, 118.7, 2.9, 3.45, 0, 1.45, matte]),
        ...[["L", 25.35], ["L", 39.75], ["R", 55.45]].map(([edge, at]) => ["key", edge, at, 9.35, 1.55, 3.4, 0.3, 0.78, matte, 0.35]), ["tray", "R", 72.55, 17.5, 2.4, 3, 0, 1.2, "same"], ["pin", "R", 65, 1, 1, 3, -0.6, 0.5, hole],
        ...["T", "B"].flatMap(edge => [10.1, 60.4].map(at => ["line", edge, at, 1.62, 6.8, 3.4, 0, 0, ["#c2c7d0", "#868686"]])),
        ["ir", "T", 35.4, 3, 1.95, 3.4, 0, 0.97, hole], ["mic", "T", 43.9, 1, 1, 4.05, -0.6, 0.5, hole],
        ["ring", "B", 15.45, 4.3, 4.3, 3.7, 0, 2.15, ["#5b616d", "#a9abad"]], ["ring", "B", 35.15, 7.85, 3, 4.1, 0, 0.7, ["#5b616d", "#a9abad"]], ["jack", "B", 15.45, 3.65, 3.65, 3.7, -1.5, 1.83, hole], ["usb", "B", 35.15, 7.2, 2.35, 4.1, -1.5, 0.3, hole, [1, 0]], tongue(35.15, 4.55, 2.7, 0.16), ["mic", "B", 45.7, 1, 1, 4.25, -0.6, 0.5, hole], ...rows("B", 53.3, 3.4, 1.02, 1.51, [[-0.85, 5], [0.85, 5]]),
      ],
      open: [["T", 35.4, 6, 1.25, 5.55, 2.15], ["T", 43.9, 3, 2.55, 5.55, 1.5], ["B", 15.45, 8.3, 1.2, 9.4, 1], ["B", 35.15, 13, 1.2, 9.4, 1], ["B", 51, 14.8, 1.2, 9.4, 1]],
    },
    // The rest was measured the same way by the photos and press pictures named in CREDITS.md: about 0.5 to 1 mm exact along the edge, 0.3 in size, 0.5 in depth.
    // Measured are places, sizes and how far keys stand out. Guessed: that trays and lines are level with the edge, and the colour numbers of lines and rings (their shade is as seen).
    gingerbread: { real: [63, 123.9], parts: [
      ["key", "R", 27, 11.5, 2.85, 4.95, 0.4, 0.5, "same"], ["slot", "L", 40.2, 22.2, 2.5, 4.8, -0.5, 0.5, "#060607"], ["key", "L", 40.5, 21.3, 2.3, 4.8, 0.5, 0.5, "#5d5e63"], ["notch", "T", 31.3, 10, 1.04, 4.6, -0.5, 0.3, "#0c0c0e", [0, 0.6]],
      ["usb", "B", 31.6, 8, 2.8, 7.1, -1.5, 0.3, hole, [1, 0]], ["mic", "B", 39, 1.35, 1.4, 6.4, -0.6, 0.7, hole], ["jack", "B", 48.25, 4, 3.9, 7.3, -1.5, 1.95, hole],
      ["flap", "B", 48.3, 6.3, 8.2, 5.8, 0, 1.6, "#060607", 3.7],
    ] },
    nexus4: { real: [68.7, 133.9], parts: [ // how far the power key stands out: guessed, as the other one
      ["key", "R", 25.9, 10.6, 2.4, 4.4, 0.5, 1.2, "#b9babd"], ["key", "L", 42.2, 22.05, 2.33, 4.45, 0.5, 1.16, "#b9babd"], ["tray", "L", 82.1, 16.3, 2.24, 4.35, 0, 1.12, "same"], ["pin", "L", 73.1, 0.86, 0.86, 4.35, -0.6, 0.43, hole],
      ["mic", "T", 53, 1.36, 1.36, 3.55, -0.6, 0.68, hole], ["jack", "T", 15.55, 3.8, 3.9, 5.7, -1.5, 1.9, hole], ["screw", "B", 10.9, 2.95, 3, 4.8, -0.5, 1.5, "#36373a"], ["screw", "B", 57.25, 3, 3.05, 4.75, -0.5, 1.5, "#36373a"], ["torx", "B", 10.9, 2, 2, 4.8, 0, 1, "#c9c4be"], ["torx", "B", 57.25, 2, 2, 4.75, 0, 1, "#c9c4be"],
      ["usb", "B", 34, 7.4, 2.5, 4.65, -1.5, 0.3, hole, [1, 0]], tongue(34, 4.85, 3.5, 0.25), ["mic", "B", 45.9, 1.2, 1.25, 4.4, -0.6, 0.6, hole],
    ] },
    nexus5x: { real: [72.6, 147], parts: [
      ["key", "R", 43.8, 10.25, 2.1, 3.4, 0.47, 0.2, "same"], ["key", "R", 69.8, 22.25, 2.1, 3.45, 0.47, 0.2, "same"], ["tray", "L", 38.2, 14.05, 2.15, 3.35, 0, 0.2, "same"], ["pin", "L", 32.5, 1.1, 1, 3.4, -0.6, 0.5, hole],
      ["mic", "T", 52, 0.95, 0.95, 2.5, -0.6, 0.48, hole], ["usb", "B", 36.15, 8.6, 2.85, 4.05, -1.5, 1.1, hole], tongue(36.15, 4.05, 6.3, 0.7, "#5d5e61"), ["mic", "B", 51.2, 0.95, 0.95, 2.45, -0.6, 0.48, hole], ["jack", "B", 58.6, 3.8, 3.85, 4.6, -1.5, 1.9, hole],
    ] },
    pixel2: { real: [69.7, 145.7], parts: [ // its antenna lines are small plugs beside the glass
      ["key", "R", 42.8, 10.2, 2.24, 3.55, 0.45, 1.12, "same"], ["key", "R", 69.8, 20.3, 2.12, 3.65, 0.45, 1.06, "same"], ["tray", "L", 26.3, 16.1, 2.6, 3.5, 0, 1.3, "same"], ["pin", "L", 33.15, 1.2, 1.3, 3.45, -0.6, 0.6, hole],
      ...[["R", 12.25], ["R", 133.15], ["L", 12.45], ["L", 40.7], ["T", 50.95], ["B", 12.5], ["B", 57.3]].map(([edge, at]) => ["line", edge, at, edge === "B" ? 2.05 : 1.6, 0.8, 0.45, 0, 0, "#6b6c6f"]),
      ["mic", "T", 21.25, 1.05, 1.1, 3.35, -0.6, 0.53, hole], ["mic", "B", 21.35, 0.85, 0.95, 3.65, -0.6, 0.43, hole], ["usb", "B", 34.95, 8.4, 2.65, 3.65, -1.5, 1.33, hole], tongue(34.95, 3.65, 6.5, 0.85),
    ] },
    pixel3: { real: [68.2, 145.6], parts: [
      ["key", "R", 36.1, 10.25, 2.15, 4, 0.55, 1.07, "same"], ["key", "R", 61, 20.3, 2.25, 4, 0.45, 1.13, "same"], ["usb", "B", 34.1, 8.45, 2.8, 3.9, -1.5, 1.4, hole], tongue(34.1, 3.9, 6.6, 0.85, "#4a4744"), ["tray", "B", 15.85, 15.1, 2.95, 3.9, 0, 1.47, "same"], ["pin", "B", 21.95, 1, 1, 3.9, -0.6, 0.5, hole],
      ["mic", "T", 56.05, 1.3, 1.2, 3.9, -0.6, 0.6, hole],
    ] },
    pixel6: { real: [74.8, 158.6], parts: [
      ["key", "R", 44.95, 10.15, 2.55, 4.05, 0.5, 1.27, "#0b0b0d"], ["key", "R", 68, 20.1, 2.55, 4.05, 0.5, 1.27, "#0b0b0d"], ["tray", "L", 118.35, 15.5, 2.95, 4.05, 0, 1.47, "same"], ["pin", "L", 112.05, 1.1, 1.1, 4.05, -0.6, 0.55, hole],
      ...[["R", 21.6, "#3f4042"], ["R", 139, "#313334"], ["L", 21.6, "#363637"], ["L", 139, "#38393c"], ["T", 20.2, "#3d3e3e"], ["T", 54.75, "#363838"], ["B", 47.5, "#363838"]].map(([edge, at, ink]) => ["line", edge, at, edge === "B" ? 2.2 : 1.7, 6.3, 3.95, 0, 0, ink]),
      ["mic", "T", 15, 1, 1.1, 3.8, -0.6, 0.5, hole], ["speaker", "B", 55.15, 11.6, 1.45, 4.55, -0.6, 0.72, hole], ["speaker", "B", 19.55, 11.6, 1.35, 4.6, -0.6, 0.68, hole], ["ring", "B", 37.35, 9.4, 3.4, 4.7, 0, 1.7, "#2c2d30"], ["usb", "B", 37.4, 8.3, 2.65, 4.65, -1.5, 1.32, hole], tongue(37.4, 4.7, 6.1, 0.45),
    ] },
    pixel8: { real: [70.8, 150.5], parts: [ // not drawn: the extra window on top of the American one, only its place is known
      ["key", "R", 45.1, 10.3, 2.6, 3.6, 0.6, 1.3, "same"], ["key", "R", 68.4, 20.5, 2.55, 3.6, 0.5, 1.27, "same"], ["tray", "L", 109.15, 15.15, 2.6, 4, 0, 1.3, "same"], ["pin", "L", 102.2, 0.76, 0.76, 4.15, -0.6, 0.38, hole],
      ...[["R", 10], ["R", 33.75], ["R", 136.55], ["L", 136.45], ["L", 32.85], ["L", 9.3], ["T", 35.55], ["B", 43.6]].map(([edge, at]) => ["line", edge, at, "TB".includes(edge) ? 1.6 : 1.25, 6, 3.2, 0, 0, "#3c3d40"]),
      ["mic", "T", 11.7, 0.8, 0.87, 3.55, -0.6, 0.4, hole], ["speaker", "B", 52.8, 11.55, 1.4, 3.9, -0.6, 0.7, hole], ["speaker", "B", 18.2, 11.6, 1.4, 3.95, -0.6, 0.7, hole], ["usb", "B", 35.55, 8.05, 2.65, 4.15, -1.5, 1.32, hole], tongue(35.55, 4.15, 6.3, 0.8, "#3c3c3e"),
    ] },
    lgG2: { real: [70.9, 138.5], parts: [ // its keys are on the back
      ["tray", "L", 28.1, 15.2, 1.3, 4.35, 0, 0.5, "same"], ["pin", "L", 19.6, 1.05, 0.9, 4.5, -0.6, 0.45, hole], ["ir", "T", 20.45, 1.8, 1.75, 4.8, 0, 0.88, hole], ["mic", "T", 50.9, 0.95, 0.95, 4.5, -0.6, 0.47, hole],
      ["jack", "B", 13.6, 4, 3.9, 5.55, -1.5, 1.95, hole], ["usb", "B", 35.15, 7.45, 2.6, 5.05, -1.5, 0.4, hole], tongue(35.15, 5.55, 2.9, 0.12), ...[21.45, 49.2].flatMap(at => rows("B", at, 5.4, 0.45, 1.4, [[-1, 6], [-0.5, 7], [0, 6], [0.5, 7], [1, 6]])),
    ] },
    galaxyS3: { parts: [
      ["key", "L", 46.9, 19.4, 2, 4.1, 0.3, 1, "same"], ["key", "R", 38.5, 9.9, 2, 4.2, 0.3, 1, "same"], ["ring", "T", 25, 5, 5, 5.3, 0, 2.5, ["#1b2433", "#d9dbdc"]], ["jack", "T", 25, 3.7, 3.7, 5.3, -1.5, 1.85, hole], ["mic", "T", 47.6, 0.73, 0.73, 2.7, -0.6, 0.36, hole], ["notch", "T", 35.3, 9.3, 0.62, 4.4, -0.5, 0.2, "#10141c"],
      ["usb", "B", 35.3, 7.3, 2.1, 4.8, -1.5, 0.3, hole, [1, 0]], tongue(35.3, 4.9, 3.3, 0.3, "#a9a8a2"), ["mic", "B", 49.7, 0.73, 0.73, 2.7, -0.6, 0.36, hole],
    ] },
    galaxyS4: { parts: [ // jack, microphone and window on top: two photos differ by 1.5 mm
      ["key", "L", 32.1, 24.2, 2, 3, 0.35, 1, "same"], ["key", "R", 37, 12.5, 2, 3, 0.35, 1, "same"], ["jack", "T", 17.3, 3.8, 3.8, 4.3, -1.5, 1.9, hole], ["mic", "T", 23.8, 0.82, 0.85, 3.4, -0.6, 0.41, hole], ["ir", "T", 47.5, 2, 2, 3.6, 0, 1, hole],
      ["usb", "B", 34.8, 7.6, 3.1, 4.6, -1.5, 0.3, hole, [1.1, 0]], ["mic", "B", 22.6, 0.97, 0.95, 3.5, -0.6, 0.47, hole],
    ] },
    galaxyS8: { parts: [
      ["key", "L", 35.9, 20.9, 1.6, 3.7, 0.58, 0.8, "same"], ["key", "L", 59.8, 9.9, 1.6, 3.7, 0.58, 0.8, "same"], ["key", "R", 51.5, 9.9, 1.6, 3.7, 0.58, 0.8, "same"], ["tray", "T", 18.8, 18.6, 3, 3.9, 0, 1.5, "same"], ["pin", "T", 26.9, 1, 1, 4, -0.6, 0.5, hole], ["mic", "T", 58, 1, 1, 3.3, -0.6, 0.5, hole],
      ...[["T", 8.2], ["T", 59.8], ["B", 9.8], ["B", 58.7]].map(([edge, at]) => ["line", edge, at, 1.63, 8, 4, 0, 0, "#3a3e47"]),
      ["ring", "B", 34.2, 9.4, 3.5, 5.2, 0, 1.75, "#3a3e47"], ["usb", "B", 34.2, 8.5, 2.6, 5.2, -1.5, 1.3, hole], tongue(34.2, 5.2, 6, 0.45), ["jack", "B", 18.3, 3.6, 3.6, 4.6, -1.5, 1.8, hole], ["mic", "B", 45.1, 0.96, 0.96, 3.8, -0.6, 0.48, hole], ...slots("B", 52.9, 4.3, 1.05, 2.2, 1.56, 5),
    ] },
    oneui: { parts: [ // the depths on top and bottom are guessed, and that the socket is in the middle
      ["key", "R", 37, 19, 1.6, 3.5, 0.55, 0.8, "same"], ["key", "R", 61.6, 10.1, 1.6, 3.5, 0.55, 0.8, "same"], ["line", "R", 12.4, 1.45, 2.2, 2.6, 0, 0, "#2d313a"], ["line", "L", 12.6, 1.4, 2.2, 2.6, 0, 0, "#2d313a"],
      ["tray", "T", 17.3, 19.1, 1.8, 2.4, 0, 0.9, "same"], ["pin", "T", 25.6, 0.98, 0.86, 2.4, -0.6, 0.43, hole], ["line", "T", 28.8, 1.15, 5.5, 4, 0, 0, "#2d313a"], ["mic", "T", 48.8, 1.15, 1.1, 2.6, -0.6, 0.55, hole],
      ["line", "B", 58.6, 1.5, 5.5, 4, 0, 0, "#2d313a"], ["line", "B", 11, 1.66, 5.5, 4, 0, 0, "#2d313a"], ...slots("B", 52.2, 2.8, 1.15, 1.8, 1.58, 6), ["ring", "B", 34.6, 9.5, 2.7, 3, 0, 1.35, "#2d313a"], ["usb", "B", 34.6, 8.6, 2.1, 3, -1.5, 1.05, hole], ["mic", "B", 20.5, 1.1, 1.1, 2.7, -0.6, 0.55, hole],
    ] },
    galaxyS24: { parts: [
      ["key", "R", 36.6, 20, 2.6, 3.6, 0.6, 1.3, "same"], ["key", "R", 61.6, 10.9, 2.6, 3.6, 0.6, 1.3, "same"], ...[["R", 12.4], ["L", 12.4], ["L", 134.6], ["T", 23.7], ["B", 10], ["B", 57.9]].map(([edge, at]) => ["line", edge, at, "LR".includes(edge) ? 0.85 : 1, 7.6, 3.8, 0, 0, "#4c4e53"]),
      ["mic", "T", 43.5, 1.18, 1.18, 3.3, -0.6, 0.59, hole], ["mic", "T", 47.9, 1.18, 1.18, 3.3, -0.6, 0.59, hole], ["speaker", "B", 51.7, 9, 1.3, 4, -0.6, 0.65, hole], ["ring", "B", 35.5, 9.4, 3.4, 3.9, 0, 1.7, "#4c4e53"], ["usb", "B", 35.5, 8.4, 2.8, 3.9, -1.5, 1.4, hole], tongue(35.5, 4.1, 6.1, 0.5),
      ["mic", "B", 28.4, 1.14, 1.14, 3.7, -0.6, 0.57, hole], ["tray", "B", 18.5, 14.7, 2.8, 3.6, 0, 1.4, "same"], ["pin", "B", 12.6, 1.14, 1.14, 3.5, -0.6, 0.57, hole],
    ] },
    huawei: { parts: [ // side lines 1.5 mm exact
      ["key", "R", 40.9, 18.8, 2.4, 3.8, 0.5, 1.2, "same"], ["key", "R", 59.7, 6.8, 2.4, 3.8, 0.5, 1.2, "same"], ...[["R", 10.4], ["L", 12.4], ["B", 10.2], ["B", 65.8]].map(([edge, at]) => ["line", edge, at, 1.5, 7, 3.8, 0, 0, "#1b1d21"]),
      ["tray", "L", 27.3, 19.1, 2.4, 3.9, 0, 1.2, "same"], ["pin", "L", 35.7, 1.14, 1.1, 3.9, -0.6, 0.55, hole], ["jack", "T", 45.5, 3.9, 3.9, 4.4, -1.5, 1.95, hole], ["mic", "T", 63.3, 1, 1, 4.3, -0.6, 0.5, hole],
      ...rows("B", 18.5, 4.4, 1.65, 2.38, [[0, 5]]), ...rows("B", 54.6, 4.4, 1.65, 2.34, [[0, 5]]), ["usb", "B", 36.6, 7.7, 2.6, 4.1, -1.5, 0.3, hole, [1, 0]], tongue(36.6, 3.9, 3.35, 0.35, "#6a6b6c"),
    ] },
    p40lite: { parts: [ // the power key reads fingerprints and lies a little deeper than the edge; tray 1.5 mm exact
      ["key", "R", 43.4, 18.3, 1.7, 3.1, 0.45, 0.85, "same"], ["finger", "R", 68.6, 14.5, 3, 3.1, 0, 1.5, "same"], ["tray", "L", 21.4, 15, 2, 3.3, 0, 1, "same"], ["pin", "L", 29.9, 1.14, 1.2, 2.8, -0.6, 0.57, hole], ["mic", "T", 45.6, 1.45, 1.3, 2.6, -0.6, 0.65, hole],
      ...rows("B", 61, 3.9, 1.75, 2.72, [[0, 5]]), ["mic", "B", 47.2, 1.45, 1.45, 2.7, -0.6, 0.72, hole], ["usb", "B", 38, 9.3, 3.1, 3.7, -1.5, 1.55, hole], ["jack", "B", 18.9, 4.2, 4.3, 3.7, -1.5, 2.1, hole],
    ] },
    // A Redmi Note 5: the one with these measures and no notch. Tray 1.5 mm exact; the lines on the left are taken from the right.
    redmi: { parts: [
      ["key", "R", 41.9, 22, 1.4, 3.1, 0.45, 0.7, "same"], ["key", "R", 63.9, 10.2, 1.4, 3.1, 0.45, 0.7, "same"], ...["L", "R"].flatMap(edge => [8.4, 149.9].map(at => ["line", edge, at, 0.38, 7, 3.5, 0, 0, "#8d9094"])),
      ["tray", "L", 36.4, 16.7, 2, 3.6, 0, 1, "same"], ["pin", "L", 43.9, 0.85, 0.9, 3.6, -0.6, 0.43, hole], ["ir", "T", 50.9, 1.87, 1.87, 3.7, 0, 0.93, hole], ["mic", "T", 46.6, 1.18, 1.18, 3.6, -0.6, 0.59, hole],
      ["jack", "B", 13.3, 3.6, 3.4, 4.4, -1.5, 1.7, hole], ["mic", "B", 24.2, 1.64, 1.64, 4.1, -0.6, 0.82, hole], ["usb", "B", 37.6, 7.5, 2.3, 4, -1.5, 0.3, hole, [0.9, 0]], ...rows("B", 56.5, 3.7, 1.7, 2.63, [[0, 6]]),
    ] },
  };
})();
SIDES.nexus5lollipop = SIDES.nexus5; SIDES.huaweiDual = SIDES.huawei;
// What a soft case leaves open on a phone whose case was not found: the margins of the measured Galaxy S6 case. A guess. Beside the charging socket the openings go through to the back, elsewhere they are closed all round.
function openOf(phone) {
  const { parts, open } = SIDES[phone]; if (open) return open;
  const room = { jack: 2.3, usb: 2.9, speaker: 0.75, grille: 0.75, mic: 1, ir: 1.5, finger: 1.5 }, thick = DEPTHS[phone][0], socket = parts.find(part => part[0] === "usb")[1], made = [];
  for (const edge of "LRTB") {
    const spans = parts.filter(part => part[1] === edge && room[part[0]]).map(([kind, , along, length, width, at]) => [along - length / 2 - room[kind], along + length / 2 + room[kind], at - width / 2 - 1.1, at + width / 2 + 1.1]).sort((a, b) => a[0] - b[0]), joined = [];
    for (const span of spans) { const last = joined[joined.length - 1]; if (last && span[0] < last[1] + 1.2) { last[1] = Math.max(last[1], span[1]); last[2] = Math.min(last[2], span[2]); last[3] = Math.max(last[3], span[3]); } else joined.push(span); }
    for (const [from, to, near, far] of joined) made.push(edge === socket ? [edge, (from + to) / 2, to - from, 1.2, thick + 2.6, 1] : [edge, (from + to) / 2, to - from, Math.max(1, near), far, 9]);
  }
  return made;
}

// The edges are painted as eight strips under each other: left, right, top, bottom of the phone, then of its case.
// Red, green and blue are the colour (case: dirt, yellowing, opening), alpha is the height above the plain edge.
const STRIP = { long: 168, deep: 12, dots: 10, steps: 50 };
// How a soft case is made around each kind: open around sockets, a raised pad over keys, closed over the rest. How much wider an opening is than its socket: an estimate.
const hasSides = phone => Boolean(SIDES[phone]);
// The phone at its widest. The front pictures of some are only as large as the glass, while the sides stand out round it: there the published size (`real`) counts.
function widestOf(phone) {
  const [w, h, round] = FRONTS[phone].size, { real } = SIDES[phone];
  return real ? [...real, round + (real[0] - w) / 2] : [w, h, round];
}

// The dots in the back of the Galaxy S4, which also show on its edge. Their distance is measured on two photos of the dark one (0.65 mm), how bright they are is estimated.
const MESH = { galaxyS4: { from: 5.05, step: 0.65, colour: "#d4d8df" } };
const stripsKept = new Map();
function stripsOf(phone, plain, pale, cased) {
  const name = `${phone} ${plain} ${pale} ${cased}`;
  if (stripsKept.has(name)) return stripsKept.get(name);
  const { long, deep, dots, steps } = STRIP, w = long * dots, high = deep * dots, h = high * 8, data = new Uint8Array(w * h * 4), rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), open = openOf(phone), [bw, bh, round0] = widestOf(phone), knobs = [];
  const domed = FINISHES[phone].domed ? 1 : 0, { parts } = SIDES[phone], taper = taperOf(phone), bored = FINISHES[phone].zones.some(([, material]) => ["blasted", "coated", "polished", "lacquer"].includes(material)); // drilled into metal or into a coat like it
  const zones = FINISHES[phone].zones.map(([until, material, colour]) => [Array.isArray(until) ? until : [until, until], rgb(Array.isArray(colour) ? colour[pale ? 1 : 0] : colour), material === "seam"]);
  const colourAt = (row, along, at) => { const end = row > 1 ? 1 : nearEnd(Math.min(along, bh - along), round0, taper); return (zones.find(([[side, short]]) => at < side + (short - side) * end) || zones[zones.length - 1]); };
  for (let row = 0; row < 8; row++) for (let y = 0; y < high; y++) for (let x = 0; x < w; x++) { const o = 4 * ((row * high + y) * w + x), [, ink, groove] = row < 4 ? colourAt(row, x / dots, (y + 0.5) / dots) : [0, [0, 0, 0]]; data[o] = ink[0]; data[o + 1] = ink[1]; data[o + 2] = ink[2]; data[o + 3] = groove ? 123 : 128; }
  const stamp = (row, along, at, length, width, round, reach, paint, cut = [0, 0]) => { // calls paint for every dot within `reach` mm, with how far outside the shape it is
    const top = row * high, x0 = Math.max(0, Math.floor((along - length / 2 - reach) * dots)), x1 = Math.min(w - 1, Math.ceil((along + length / 2 + reach) * dots)), y0 = Math.max(0, Math.floor((at - width / 2 - reach) * dots)), y1 = Math.min(high - 1, Math.ceil((at + width / 2 + reach) * dots)), r = Math.min(round, width / 2, length / 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const a = Math.abs((x + 0.5) / dots - along) - length / 2 + r, b = Math.abs((y + 0.5) / dots - at) - width / 2 + r, across = (y + 0.5) / dots - at, off = across < 0 ? cut[0] : cut[1], d = Math.max(Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r, off ? (Math.abs((x + 0.5) / dots - along) - length / 2 + Math.abs(across) - width / 2 + off) * Math.SQRT1_2 : -9);
      if (d < reach) paint(4 * ((top + y) * w + x), d);
    }
  }, soft = (d, wide) => Math.min(1, Math.max(0, 0.5 - d / wide)), heightOf = mm => Math.min(255, Math.max(0, Math.round(128 + mm * steps)));
  const mix = (o, colour, part) => { for (let i = 0; i < 3; i++) data[o + i] = Math.round(data[o + i] + (colour[i] - data[o + i]) * part); };
  for (const [kind, edge, along, length, width, at, out, round, colour, cut] of parts) {
    const row = "LRTB".indexOf(edge), own = colourAt(row, along, at)[1], ink = colour === "same" ? own : rgb(Array.isArray(colour) ? colour[pale ? 1 : 0] : colour);
    if (out > 0) { // a key in its slot: a dark gap around it, edges rounded off
      stamp(row, along, at, length, width, round, 0.4, (o, d) => { const on = soft(d, 0.12), gap = soft(d - 0.17, 0.12) - on; mix(o, [6, 6, 7], Math.max(0, gap) * 0.9); mix(o, ink, on); if (cut > 0) mix(o, own.map(v => Math.min(255, v * 1.15 + 35)), on * soft(-cut - d, 0.12)); data[o + 3] = Math.max(data[o + 3], heightOf(domed ? soft(d, 0.12) * (out - 0.8 * out * Math.max(0, 1 + 2 * d / width) ** 2) : out * Math.min(1, Math.max(0, -d / 0.3 + 0.1)) ** 0.5)); });
      knobs.push([row, along, length, at, width, out, round, domed]);
    } else if (kind === "tongue") stamp(row, along, at, length, width, round, 0.15, (o, d) => { const on = soft(d, 0.12); mix(o, ink, on); data[o + 3] = Math.round(data[o + 3] + (heightOf(out) - data[o + 3]) * on); });
    else if (out < -0.2) stamp(row, along, at, length, width, round, 0.3, (o, d) => { // a socket: a thin bright rim, dark inside
      const on = soft(d, 0.12); mix(o, own.map(v => Math.min(255, v * 1.25 + 10)), soft(Math.abs(d) - 0.08, 0.15) * 0.5); mix(o, ink, on); data[o + 3] = Math.min(data[o + 3], heightOf(out * on));
      // Inside: the metal lining of a socket, and the back wall of the hole, which light from the front reaches. Seen on the photos; how bright and wide is estimated.
      const below = (Math.floor(o / 4 / w) % high + 0.5) / dots - at, wall = soft(Math.abs(d + 0.1) - 0.08, 0.12) * Math.min(1, Math.max(0, below / (width / 2) * 1.6 - 0.5));
      if (kind === "usb") { const metal = soft(Math.abs(d + 0.3) - 0.05, 0.12) * (below > 0 ? 1 : 0.6); mix(o, [226, 226, 228], metal * 0.9); data[o + 3] = Math.round(data[o + 3] + (heightOf(-0.5) - data[o + 3]) * metal); }
      if (bored && wall > 0) { mix(o, own, wall * 0.85); data[o + 3] = Math.round(data[o + 3] + (128 - data[o + 3]) * wall); }
    }, cut); else if (kind === "tray" || kind === "finger") stamp(row, along, at, length, width, round, 0.2, (o, d) => { const seam = soft(Math.abs(d) - 0.04, 0.12); mix(o, [8, 8, 9], seam * 0.85); data[o + 3] = Math.min(data[o + 3], heightOf(-0.1 * seam)); });
    else if (kind === "flap") stamp(row, along, at, length, width, round, 0.3, (o, d) => { if ((Math.floor(o / 4 / w) % high + 0.5) / dots > cut) { const line = soft(Math.abs(d) - 0.1, 0.12); mix(o, ink, line * 0.9); data[o + 3] = Math.min(data[o + 3], heightOf(-0.1 * line)); } }); // the outline of a lid that ends at a seam
    else if (kind === "torx") stamp(row, along, at, length, width, round, 0, o => { // the six points of a screw head
      const x = (o / 4 % w + 0.5) / dots - along, y = (Math.floor(o / 4 / w) % high + 0.5) / dots - at; mix(o, ink, soft(Math.hypot(x, y) - length / 2 * (0.78 + 0.22 * Math.cos(6 * Math.atan2(y, x))), 0.12)); });
    else stamp(row, along, at, length, width, round, 0.15, (o, d) => mix(o, ink, soft(d, 0.12))); // level with the edge: a line, a window, a screw
  }
  const pads = [], back = MESH[phone];
  if (back && !pale) for (let row = 0; row < 4; row++) for (let y = Math.ceil(back.from * dots); y < high; y++) for (let x = 0; x < w; x++) { // rows of dots, every other one half a step along
    const line = Math.floor((y / dots - back.from) / (back.step / 2)), o = 4 * ((row * high + y) * w + x), a = ((x / dots / back.step + line / 2) % 1 - 0.5) * back.step, b = ((y / dots - back.from) / (back.step / 2) % 1 - 0.5) * back.step / 2;
    if (data[o + 3] === 128) mix(o, rgb(back.colour), soft(Math.hypot(a, b) - 0.15, 0.12));
  }
  if (cased) for (const [kind, edge, along, length, width, at, , round] of parts) {
    const row = 4 + "LRTB".indexOf(edge); if (kind !== "key") continue;
    const dirt = (o, d, most) => { data[o] = Math.max(data[o], Math.round(255 * most * Math.exp(-(d * d) / 0.12))); data[o + 1] = Math.max(data[o + 1], Math.round(200 * Math.exp(-Math.max(0, d) / 0.9))); };
    stamp(row, along, at, length + 1.65, width + 1, 1.2, 3, (o, d) => { data[o + 3] = Math.max(data[o + 3], heightOf(0.5 * soft(d, 0.7))); dirt(o, d, 0.8); }); pads.push([row, along, length + 1.65, at, width + 1, 0.5, 1.2]);
  }
  if (cased) for (const [edge, along, length, from, to, round] of open) stamp(4 + "LRTB".indexOf(edge), along, (from + to) / 2, length, to - from, round, 3, (o, d) => {
    const on = soft(d, 0.3); data[o + 3] = Math.min(data[o + 3], heightOf(-2.5 * on)); data[o + 2] = Math.max(data[o + 2], Math.round(255 * on)); data[o] = Math.max(data[o], Math.round(255 * Math.exp(-(d * d) / 0.12))); data[o + 1] = Math.max(data[o + 1], Math.round(200 * Math.exp(-Math.max(0, d) / 0.9)));
  });
  const made = { name, data, w, h, knobs: cased ? pads : knobs };
  if (stripsKept.size > 3) stripsKept.delete(stripsKept.keys().next().value);
  stripsKept.set(name, made);
  return made;
}
// Keys and pads as blocks for the ray tracer: middle and half size in its own directions (x down the phone, y to its right), then from where to where they reach up, how round their ends are and which way they point.
const EDGE_BLOCKS = 6;
function knobsOf({ knobs }, [bw, bh], rim, top, curve) {
  const list = new Float32Array(EDGE_BLOCKS * 8);
  knobs.slice(0, EDGE_BLOCKS).forEach(([row, along, length, at, width, out, round, domed], i) => {
    const edge = row % 4, side = edge < 2, far = (side ? bw : bh) / 2 + rim - curveAt(curve, top, at, side ? 0 : 1), middle = (edge % 2 ? 1 : -1) * (far + out / 2 - 0.4), along0 = along - (side ? bh : bw) / 2, thin = out / 2 + 0.4;
    list.set(side ? [along0, middle, length / 2, thin] : [middle, along0, thin, length / 2], i * 8); list.set([top - at - width / 2, top - at + width / 2, round, side ? domed ? 2 : 1 : 0], i * 8 + 4);
  });
  return list;
}

// The short sides of some phones are bent, as their front shows: how much shorter the phone is y mm beside its middle, divided by y².
const bowsKept = {};
function bowOf(phone, image, at) {
  if (bowsKept[phone] != null || !(image.naturalWidth || image.width)) return bowsKept[phone] || 0;
  const [bw] = FRONTS[phone].size, off = FRONTS[phone].off, [canvas, ctx] = newCanvas(3, 2000);
  for (const [i, x] of [-0.3, 0, 0.3].entries()) ctx.drawImage(image, (x * bw - off[0] - at[0]) / at[2] * (image.naturalWidth || image.width), 0, 1, image.naturalHeight || image.height, i, 0, 1, 2000);
  const { data } = ctx.getImageData(0, 0, 3, 2000), end = (i, from, step) => { let y = from; while (y >= 0 && y < 2000 && data[4 * (y * 3 + i) + 3] < 128) y += step; return Math.abs(y - from) / 2000 * at[3]; };
  const drop = [[0, 1], [1999, -1]].map(([from, step]) => (end(0, from, step) + end(2, from, step)) / 2 - end(1, from, step));
  return bowsKept[phone] = Math.max(0, (drop[0] + drop[1]) / 2) / (0.3 * bw) ** 2;
}

// How much of a case's rim is left at a place on it (0 to 1): less where a socket is cut out. b: from the middle, right and down.
function rimLeft({ data, w }, [bw, bh, round], bx, by) {
  const qx = Math.abs(bx) - bw / 2 + round, qy = Math.abs(by) - bh / 2 + round, side = qx > qy, row = 4 + (side ? bx > 0 ? 1 : 0 : by > 0 ? 3 : 2), along = side ? by + bh / 2 : bx + bw / 2, x = Math.min(w - 1, Math.max(0, Math.floor(along * STRIP.dots)));
  return 1 - Math.min(1, Math.max(0, (128 - data[4 * ((row * STRIP.deep * STRIP.dots + 3) * w + x) + 3]) / STRIP.steps / 2));
}

// ---------- in the shaders ----------
const STRIP_LOOK = `${SHAPE_LOOK}${FINISH_LOOK}
uniform sampler2D strips; uniform vec2 fitted; // fitted: how large the drawn front is beside the whole phone
const vec2 STRIP = vec2(${STRIP.long}., ${STRIP.deep}.);
// b: from the middle of the phone, to the right and down. deep: below the glass. row: 0 for the phone, 4 for its case.
vec4 stripAt(vec2 b, vec2 half2, float round2, float deep, float row, float far) {
  vec2 q = abs(b) - half2 + round2; bool side = q.x > q.y; row += side ? (b.x > 0. ? 1. : 0.) : (b.y > 0. ? 3. : 2.); float along = side ? b.y + half2.y : b.x + half2.x, keep = .06 * exp2(far);
  return textureLod(strips, vec2(along / STRIP.x, (row + clamp(deep / STRIP.y, min(.45, keep / STRIP.y + .001), 1. - min(.45, keep / STRIP.y + .001))) / 8.), far);
}
float riseOf(vec4 k) { return (k.a * 255. - 128.) / ${STRIP.steps}.; }
`;
// Changes a piece of a shader, and says so if that piece is no longer there.
const changed1 = (text, pairs) => pairs.reduce((all, [from, to]) => { if (all.split(from).length !== 2) throw new Error(`The sides don't fit the shader: ${from.slice(0, 60)}`); return all.replace(from, () => to); }, text);
const sidesInSensor = text => changed1(text, [
  ["uniform sampler2D nearCracks, nearScratches, front", "uniform sampler2D nears, front"],
  ["texelFetch(nearScratches, ivec2(Gs * body.xy), 0).r", "texelFetch(nears, ivec2(Gs * body.xy), 0).g"], ["texelFetch(nearCracks, mmAt, 0).r", "texelFetch(nears, mmAt, 0).r"],
  ["float oval(vec2 p", `${STRIP_LOOK}
// How far a point is from the side, with what stands out of it or is cut into it. d: from the plain side.
float sided(vec2 b3, float inset, float more, float deep, float far, float d) {
  if (abs(d) > 3.) return d;
  float up3 = riseOf(stripAt(b3, body.xy / 2., body.z, deep, more > 0. ? 4. : 0., far));
  return up3 > .03 ? min(d, cornered(b3, body.xy / 2. + more - inset, body.z + more) - up3) : more > 0. && up3 < -1.2 ? d - max(up3, -more) : d;
}
${AROUND_LOOK}
float oval(vec2 p`],
  // Where the rim of a case is cut open its outer edge steps back.
  ["float wrap = wrapped > 0. ? clamp(.5 - (edge - 2.1)", "vec2 half3 = body.xy / 2.; float far3 = clamp(log2(blurred * 13.), 0., 3.), open3 = 0., pad3 = 0.; vec4 grubby = vec4(0); if (wrapped > 0. && edge > -1.5 && edge < 4.) { grubby = stripAt(B, half3, body.z, layers.x * .5, 4., far3); pad3 = max(0., riseOf(grubby)); open3 = max(0., -riseOf(stripAt(B, half3, body.z, .3, 4., far3))); }\n    float wrap = wrapped > 0. ? clamp(.5 - (edge - 2.1 + min(open3, 2.1))"],
  ["float low = cornered(S, body.xy / 2., body.z);", "float under3 = more > 0. ? 0. : .75 * inwards(layers.x * .96, endness(S, half3, body.z)), low = cornered(S, half3, body.z) + under3; if (low < 12.) low -= max(0., riseOf(stripAt(S, half3, body.z, layers.x * .5, wrapped > 0. ? 4. : 0., 1.)));"],
  ["(1. - .35 * grime2) + coat[c]", "(1. - .35 * grime2) * (1. - .55 * grubby.r * (.25 + worn)) * mix(1., pow(coat[c], .8), grubby.g * (.3 + worn)) + coat[c]"],
  ["exp(-outside(cornered(S - shadow.xy, body.xy / 2. + more, body.z), unsharp) / 3.2)", "exp(-outside(cornered(S - shadow.xy, half3 + more, body.z) + under3, unsharp) / 3.2)"], // a curved back lets light in under it
  ["exp(-outside(cornered(S, body.xy / 2. + more - layers.w * .4, body.z), unsharp) / .9)", "exp(-outside(cornered(S, half3 + more - layers.w * .4, body.z) + under3, unsharp) / .9)"],
  // The front pictures of some phones show their keys too, but flat: here the front ends where the body does.
  ["float onPhone = made.a * (1. - wrap)", "made *= clamp(.5 - (edge + .04 + (wrapped > 0. ? 0. : inwards(mix(finish[0].x, finish[0].y, nearEnd(B, half3, body.z)), endness(B, half3, body.z)))) / blurred / 2., 0., 1.); float onPhone = made.a * (1. - wrap)"],
  ["for (int n = 0; n <= 10; n++) {\n          float t = float(n) / 10.,", "int many3 = more > 0. ? 80 : 28; float each3 = 1. / float(many3), into3 = -1.; for (int n = 0; n <= many3; n++) {\n          float t = float(n) * each3,"],
  ["if (edge > -1.5 && edge < 16.) {\n        float haze3", "if (edge > -1.5 && edge < max(16., 2. + length(slant) * deep3)) {\n        float haze3"], // seen from low down the side reaches further
  ["vec2 f3 = (b3 * (1. + inset * 2. / body.xy) - off", "vec2 f3 = (b3 * (1. + inset * 2. / body.xy) * fitted - off"], // the front picture may be smaller than the phone
  // The curve of the side comes from shape.js, as in the tracer.
  ["inset = layers.w * pow(max(0., t - .35) / .65, 2.2); vec2 b3 = B + slant * t * deep3; float d", "inset = inwards(t * deep3, endness(B + slant * t * deep3, half3, body.z)); vec2 b3 = B + slant * t * deep3; float d"],
  ["mix(1., .35, smoothstep(.5, 1., at5))", "mix(1., .3, smoothstep(0., .85, tilt3)) * (1. + .3 * max(0., -tilt3))"],
  ["t - .1 * d / (d - was)", "t - each3 * d / (d - was)"],
  [": clamp(.5 - best / blurred / 2., 0., 1.) * bare2;", ": clamp(.5 - deepest / blurred / 2., 0., 1.) * bare2;"], // no light through the side between two steps
  ["if (best > 0. && d < best)", "if (more > 0. && into3 < 0. && d < 0.) into3 = t; d = sided(b3, inset, more, t * deep3, far3, d);\n          deepest = min(deepest, d);\n          if (best > 0. && d < best)"],
  ["float there = unsharp > 0. ? clamp(clamp(.5 - deepest", `if (best < 0. && (unsharp <= 0. || more == 0.)) { float a3 = max(0., ceil(at5 / each3 - .001) - 1.) * each3, z3 = a3 + each3; // where exactly it meets the side
          for (int n = 0; n < 6; n++) { float t = (a3 + z3) / 2., inset = inwards(t * deep3, endness(B + slant * t * deep3, half3, body.z)); vec2 b3 = B + slant * t * deep3; float d3 = cornered(b3, body.xy / 2. + more - inset, body.z + more);
            if (more == 0. && d3 < blurred) d3 = max(d3, blurred * (1. - 2. * textureLod(front, (b3 * (1. + inset * 2. / body.xy) * fitted - off - frontAt.xy) / frontAt.zw, 0.).a)); // bent ends
            if (sided(b3, inset, more, t * deep3, far3, d3) < 0.) z3 = t; else a3 = t; }
          at5 = z3; }
        if (into3 >= 0. && unsharp <= 0. && at5 > into3 - each3) for (int n = 0; n <= 24; n++) { // the thin corner of the case above an opening, which the steps can miss
          float t = into3 + each3 * (float(n) / 12. - 1.), inset = inwards(t * deep3, endness(B + slant * t * deep3, half3, body.z)); if (t >= at5 && best < 0.) break; vec2 b3 = B + slant * t * deep3;
          float d = sided(b3, inset, more, t * deep3, far3, cornered(b3, body.xy / 2. + more - inset, body.z + more)); if (d < 0.) { at5 = t; best = min(best, d); deepest = min(deepest, d); break; } }
        float there = unsharp > 0. ? clamp(clamp(.5 - deepest`],
  ["own2 = wrapped > 1.5 ? coat[c] : wrapped > 0. ? .35 * coat[c] + .3 * flank[c] : flank[c];", `own2, sunk3 = 1., glad3 = 0., mirror3 = 0., matt3 = 1., plain3 = 0., tilt3 = curved(at5 * deep3, endness(B + slant * at5 * deep3, half3, body.z)).y; tilt3 /= sqrt(1. + tilt3 * tilt3); // -1: facing the front, 1: the back
          { float t3 = at5 * deep3, far4 = max(far3, 0.); vec2 b4 = B + slant * t3, along3 = vec2(-out3.y, out3.x); if (abs(along3.x) > .5) along3 *= sign(along3.x); else along3 *= sign(along3.y);
            vec4 own3 = stripAt(b4, half3, body.z, t3, 0., far4), shell3 = more > 0. ? stripAt(b4, half3, body.z, t3, 4., far4) : own3; bool gap3 = more > 0. && riseOf(shell3) < -1.2; float row3 = more > 0. && !gap3 ? 4. : 0., up3 = riseOf(row3 > 0. ? shell3 : own3), e3 = .12 * exp2(far4);
            float least3 = more == 0. || gap3 ? 0. : -9.; vec2 lean3 = vec2(max(least3, riseOf(stripAt(b4 + along3 * e3, half3, body.z, t3, row3, far4))) - max(least3, riseOf(stripAt(b4 - along3 * e3, half3, body.z, t3, row3, far4))), max(least3, riseOf(stripAt(b4, half3, body.z, t3 + e3, row3, far4))) - max(least3, riseOf(stripAt(b4, half3, body.z, t3 - e3, row3, far4)))) / (2. * e3); /* the brim of a hole does not lean */
            lean3 = clamp(lean3, -1.5, 1.5) * (up3 < -.02 ? .15 : 1.); turned = dot(normalize(out3 - along3 * lean3.x * .8), toLight); glad3 = lean3.y; sunk3 = exp(min(0., up3) * 1.4) * (gap3 ? .6 : 1.);
            float body3 = pow(own3[c], 2.2), dirt3 = shell3.r * (.25 + worn);
            own2 = gap3 || more == 0. ? body3 : wrapped > 1.5 ? coat[c] * (1. + .25 * dirt3) : (.35 * coat[c] + .3 * body3) * (1. - .5 * dirt3) * mix(1., pow(coat[c], .8), shell3.g * (.3 + worn));
            if (gap3 || more == 0.) { plain3 = 1.; float hollow3 = riseOf(own3); vec3 fin3 = hollow3 > .15 ? vec3(finish[${ZONES}].z, abs(finish[${ZONES}].w), 0) : finishAt(t3, nearEnd(b4, half3, body.z)); if (hollow3 < -.15) { fin3 = vec3(0, .4, 0);
                /* look on into the hole, as the tracer does: its far wall, and the tongue with the contacts, which begins less deep */
                float in5 = 1. / max(-dot(slant, out3), .15 * sqrt(1. + dot(slant, slant))), s5 = -hollow3 * in5; vec4 q5 = stripAt(b4 + slant * s5, half3, body.z, t3 + s5, 0., far4);
                body3 = riseOf(q5) < -.15 ? pow(q5[c], 2.2) * .5 : min(flank[c] * .12, .02);
                s5 = .8 * in5; q5 = stripAt(b4 + slant * s5, half3, body.z, t3 + s5, 0., far4); float r5 = riseOf(q5); if (r5 > -1.1 && r5 < -.6 && max(q5.r, q5.g) > .15) body3 = pow(q5[c], 2.2) * .6; own2 = body3; sunk3 = .6; }
              body3 *= grainOf(vec2(dot(b4, along3), t3), fin3, .5 * blurred);
              if (fin3.z > .5) body3 *= 1. + .55 * (lumps(vec2(dot(b4, along3) * .2, t3 * 5.)) - .5);
              vec2 round5 = max(abs(b4) - half3 + 1.5 * body.z, 0.), nor3 = round5.x + round5.y > 0. ? normalize(round5 * round5 + 1e-6) * sign(b4) : out3; nor3 = normalize(nor3 + vec2(abs(nor3.y) * 2. * bowed * b4.x, 0)); /* no jump where a corner begins, and the bend of the short sides */
              vec3 N3 = normalize(vec3(nor3 - along3 * lean3.x * .8, 0) + vec3(nor3 * (sqrt(1. - tilt3 * tilt3) - 1.), -tilt3 + .7 * lean3.y)), D3 = normalize(vec3(slant, -1)), R3 = reflect(D3, N3); float near3 = clamp(-dot(D3, N3), .02, 1.), f0 = mix(.04, body3, fin3.x), f3 = f0 + (max(1. - fin3.y, f0) - f0) * pow(1. - near3, 5.), e4 = aroundOf(R3, fin3.y, c);
              if (R3.z < 3. * fin3.y) { float down3 = max(.2, layers.x - t3), far5 = min(120., down3 * length(R3.xy) / max(-R3.z, .7 * fin3.y + .001)), low3 = .5 - .5 * tanh(1.2 * R3.z / (1.98 * fin3.y + .01)); /* a rough side sees some of the table even when it looks level */ e4 = mix(e4, held ? surfaceTop * pow(textureLod(surface, vec2(.5) + behind, 6.)[c], 3.) * ambient : ground(P + slant * t3 + out3 * far5, 1. + far5 * (.1 + fin3.y), c) * lit * 1.1 * (1. - .75 * exp(-far5 / 3.)), low3); }
              float w3 = fin3.y * fin3.y * 4. + .004; mirror3 = f3 * (e4 + min(8., fall * exp(-2. * (1. - max(0., dot(R3, -D3))) / w3) / w3)); mirror3 *= 1. - (hollow3 < -.15 ? .85 : .92 * smoothstep(-.02, -.08, hollow3) * smoothstep(-.2, -.12, riseOf(stripAt(b4, half3, body.z, t3, 0., far4 + 2.)))); /* a seam, not the brim of a hole */ matt3 = 1. - fin3.x; } }`],
  ["float wall2 = own2 * (", "float wall2 = mirror3 + own2 * matt3 * ("],
  ["+ .1 * spill[c] * up2)\n", "+ .1 * spill[c] * up2) * sunk3 * (1. + .35 * clamp(glad3, -1., 1.)) + (.012 + .05 * spill[c]) * clamp(glad3, 0., 1.)\n"],
  ["* lit * (.4 + .9 * max(0., turned)) * (wrapped > 1.5", "* (1. - plain3) * sunk3 * (1. + .8 * clamp(glad3, -1., 1.)) * lit * (.4 + .9 * max(0., turned)) * (wrapped > 1.5"],
  // Fingertips lie on top of a key, so they are pushed out by it.
  ["vec2 h = vec2(401.5 / HANDW + B.x", "float push3 = edge > -4. && edge < 8. ? max(0., riseOf(stripAt(B, half3, body.z, layers.x * .5, wrapped > 0. ? 4. : 0., 4.))) : 0.; vec2 h = vec2(401.5 / HANDW + (B.x - sign(B.x) * push3)"],
]).replace("deepest = min(deepest, d);\n          if (more > 0. && into3", "if (more > 0. && into3");
const sidesInTracer = text => changed1(text, [
  ["const float N_GL=1.52", `${STRIP_LOOK}uniform vec4 knobs[${EDGE_BLOCKS * 2}]; uniform float uBow; uniform sampler2D hand; uniform float handWide; uniform vec4 fist;\nconst float N_GL=1.52`],
  ["float hitBox(vec3 p,vec3 d,out vec3 n){", `vec2 fromMiddle(vec3 p){ return (p.xy-.5*(uBox.xy+uBox.zw)).yx; }
float riseAt(vec3 p,float row){ return riseOf(stripAt(fromMiddle(p),body.xy*.5,body.z,uTop.x-p.z,row,0.)); }
float hitInner(vec3 p,vec3 d,out vec3 n);
// A key: rounded ends, and its outer edges rounded off a little. a, b: where the ray enters and leaves the block around it.
void onKey(vec3 p,vec3 d,vec4 k,vec4 z,float a,float b,vec3 m,inout float t,inout vec3 n){
  bool s=z.w>.5; vec3 o=p-vec3(k.xy,.5*(z.x+z.y)); vec2 h=vec2(s?k.z:k.w,.5*(z.y-z.x)),q=s?o.xz:o.yz,e=s?d.xz:d.yz,w,y; float r=min(z.z,min(h.x,h.y)),l=max(length(e),1e-4),u=a,g=1.;
  for(int j=0;j<16;j++){ y=q+e*u; w=abs(y)-h+r; g=length(max(w,0.))+min(max(w.x,w.y),0.)-r; if(g<.004) break; u+=g/l; if(u>b) return; }
  if(g>.02||u>=t) return;
  w=max(w.x,w.y)>0.?max(w,0.):w.x>w.y?vec2(1,0):vec2(0,1); w=normalize(w)*vec2(y.x<0.?-1.:1.,y.y<0.?-1.:1.);
  vec3 side=s?vec3(w.x,0,w.y):vec3(0,w.x,w.y),face=s?vec3(0,sign(k.y),0):vec3(sign(k.x),0,0); float in1=(s?k.w:k.z)-dot(o+d*u,face); bool top=in1<.004;
  n=normalize(mix(top?side:face,top?face:side,.5+.5*clamp((top?-g:in1)/(z.w>1.5?h.y:.25),0.,1.))); t=u; }
// The body: its outline from above, drawn in by the curve of shape.js, with bent short sides on some phones. Walked, because it is round everywhere.
float outline(vec2 q){ return rbox(vec2(q.x+(q.x<0.?-1.:1.)*uBow*q.y*q.y,q.y),.5*(uBox.zw-uBox.xy),uPhone.x); }
float shapeAt(vec3 x){ vec2 q=x.xy-.5*(uBox.xy+uBox.zw); return outline(q)+inwards(uTop.x-x.z,endness(q.yx,.5*(uBox.wz-uBox.yx),uPhone.x)); }
float hitShape(vec3 p,vec3 d,out vec3 n){ float a,b,g; n=vec3(0,0,1); if(uTop.x<=0.||!slab(p,d,vec3(uBox.xy,0.),vec3(uBox.zw,uTop.x),a,b,n)) return 1e9;
  float l=length(d.xy)+3.*abs(d.z),t=max(a,0.),t0=t; g=shapeAt(p+d*t); if(g<0.) return a>0.?a:1e9; // onto the flat front or back; or it began inside
  for(int i=0;i<56*uOne;i++){ t0=t; t+=max(g/l,.012); if(t>b) return 1e9; g=shapeAt(p+d*t); if(g<0.) break; }
  if(g>=0.) return 1e9; for(int i=0;i<6*uOne;i++){ float k=.5*(t0+t); if(shapeAt(p+d*k)<0.) t=k; else t0=k; }
  vec3 x=p+d*t0; vec2 q=x.xy-.5*(uBox.xy+uBox.zw),h=.5*(uBox.zw-uBox.xy)-uPhone.x,w=max(abs(q)-h,0.),o=w.x+w.y>0.?normalize(w):abs(q.x)-h.x>abs(q.y)-h.y?vec2(1,0):vec2(0,1);
  o*=vec2(q.x<0.?-1.:1.,q.y<0.?-1.:1.); o.y+=abs(o.x)*2.*uBow*q.y; n=normalize(vec3(o,-curved(uTop.x-x.z,endness(q.yx,.5*(uBox.wz-uBox.yx),uPhone.x)).y)); if(dot(n,d)>-1e-3) n=normalize(n-d*(dot(n,d)+.002)); return t0; }
// A ray that goes in where the case is cut open: on to the phone, to the wall of the cut, or out again at the back or the side.
float outerEdge(vec3 p){ return rbox(p.xy-.5*(uBox.xy+uBox.zw),.5*(uBox.zw-uBox.xy),uPhone.x); }
bool inCut(vec3 p){ return outerEdge(p)>-more&&riseAt(p,4.)<-1.2; } // behind it lie the phone and, under that, the back of the case
float throughCut(vec3 p,vec3 d,float t,inout vec3 n){ float a,b; vec3 m; float u=hitInner(p,d,m); if(!slab(p,d,vec3(uBox.xy,0.),vec3(uBox.zw,uTop.x),a,b,n)) return 1e9;
  float last=min(u,b),g=t,h=-1.; for(int i=1;i<=32*uOne;i++){ float k=mix(t,last,float(i)/32.-.001); if(!inCut(p+d*k)){ h=k; break; } g=k; }
  if(h<0.){ n=m; return u<1e8?u:1e9; }
  for(int i=0;i<7*uOne;i++){ float k=.5*(g+h); if(!inCut(p+d*k)) h=k; else g=k; }
  vec3 y=p+d*h; vec2 q=abs(y.xy-.5*(uBox.xy+uBox.zw))-.5*(uBox.zw-uBox.xy); vec3 w=q.x>q.y?vec3(0,.12,0):vec3(.12,0,0),v=vec3(0,0,.12);
  n=-w*(riseAt(y+w,4.)-riseAt(y-w,4.))-v*(riseAt(y+v,4.)-riseAt(y-v,4.)); if(outerEdge(y)<=-more) { vec2 g2=y.xy-.5*(uBox.xy+uBox.zw); n=q.x>q.y?vec3(sign(g2.x),0,0):vec3(0,sign(g2.y),0); } n=dot(n,n)<1e-12?-d:normalize(n); if(dot(n,d)>-.02) n=-d; return g; }
float hitBox(vec3 p,vec3 d,out vec3 n){ float t=hitShape(p,d,n),a,b; vec3 m; if(uTop.x<=0.||!slab(p,d,vec3(uBox.xy-.7,0.),vec3(uBox.zw+.7,uTop.x),a,b,m)) return t;
  vec3 c=vec3(.5*(uBox.xy+uBox.zw),0.);
  for(int i=0;i<${EDGE_BLOCKS}*uOne;i++){ vec4 k=knobs[2*i],z=knobs[2*i+1]; if(k.z<=0.) break; if(slab(p-c,d,vec3(k.xy-k.zw,z.x),vec3(k.xy+k.zw,z.y),a,b,m)&&a>0.&&a<t) onKey(p-c,d,k,z,a,b,m,t,n); }
  if(more>0.){ float e=rbox(p.xy-c.xy,.5*(uBox.zw-uBox.xy),uPhone.x); // light on its way out of an opening meets the phone and the case above it
    if(e<0.&&e>-more&&p.z<uTop.x&&riseAt(p,4.)<-1.2) return throughCut(p,d,0.,n);
    if(t<1e8&&n.z<.5&&n.z>-.5&&riseAt(p+d*t,4.)<-1.2) t=throughCut(p,d,t,n); }
  return t; }
// The phone or its case, with its keys as blocks and its openings really open.
float hitInner(vec3 p,vec3 d,out vec3 n){ float a,b; n=vec3(0,0,1); if(!slab(p,d,vec3(uBox.xy+more,.8*more),vec3(uBox.zw-more,uTop.x),a,b,n)||a<=0.) return 1e9; return a; }
float hitPlain(vec3 p,vec3 d,out vec3 n){`],
  ["float lipAt(vec3 p){ float e=rbox(p.xy-.5*(uBox.xy+uBox.zw),.5*(uBox.zw-uBox.xy)-more,uPhone.x-more);", "float lipAt(vec3 p){ float e=rbox(p.xy-.5*(uBox.xy+uBox.zw),.5*(uBox.zw-uBox.xy)-more,uPhone.x-more); { vec4 k=stripAt(fromMiddle(p),body.xy*.5,body.z,.3,4.,1.); e+=clamp(-riseOf(k),0.,2.); }"],
  ["if(more>0.&&(bn.z<.5||edge>-.45)) return sleeve(p,bn,d,ni,crisp,B,alb,n,F);", `if(more>0.&&(bn.z<.5||edge>-.45)&&!(bn.z<.5&&edge<.3&&uTop.x-p.z<=uTop.x-.8*more)) { vec3 em=sleeve(p,bn,d,ni,crisp,B,alb,n,F); if(p.z<uTop.x-.4&&riseAt(p,4.)<-.4){ dull=true; em=min(em,vec3(1.2)); } return em; } // the faces of a cut are matt
  if(bn.z<.5){ float z=uTop.x-p.z; vec4 k=stripAt(B,body.xy*.5,body.z,z,0.,0.); alb=pow(k.rgb,vec3(2.2)); float r=riseOf(k);
    if(r<-.15){ vec3 x=p+d*(-r/max(-dot(d,bn),.15)); vec4 q=stripAt(bodyAt(x),body.xy*.5,body.z,uTop.x-x.z,0.,0.); alb=riseOf(q)<-.15?pow(q.rgb,vec3(2.2))*.35:min(flank*.12,vec3(.02));
      x=p+d*(.8/max(-dot(d,bn),.15)); q=stripAt(bodyAt(x),body.xy*.5,body.z,uTop.x-x.z,0.,0.); r=riseOf(q); if(r>-1.1&&r<-.6&&max(q.r,q.g)>.15) alb=pow(q.rgb,vec3(2.2))*.4; /* the tongue with the contacts, which begins less deep */ F=vec3(0); dull=true; return vec3(0); } }`],
  ["sl+=out2*w*w;", "if(more>0.||inwards(0.,0.)<.01) sl+=out2*w*w; else if(bn.z<.999) sl+=bn.yx/max(bn.z,.25); else { float near5=max(0.,-shapeAt(p-vec3(0,0,.001))),in5=max(.4,inwards(0.,endness(B,body.xy*.5,body.z))),lean5=-curved(0.,endness(B,body.xy*.5,body.z)).y; sl+=out2/max(lean5,.5)*exp(-near5*near5/(.12*in5*in5)); } /* the glass begins to bend a little before its edge, sooner the further it curves (how soon is estimated) */"],
  ["  if(bn.z<.5){ float t=clamp(1.-(uTop.x-p.z)/.7,0.,1.); n=normalize(bn+vec3(0,0,t*t));", `  { float z=uTop.x-p.z,end=nearEnd(B,body.xy*.5,body.z); if(bn.z<.5||bn.z<.999&&z>mix(finish[0].x,finish[0].y,end)){
    vec4 k=stripAt(B,body.xy*.5,body.z,z,0.,0.); vec3 base=pow(k.rgb,vec3(2.2)),fin=riseOf(k)>.15?vec3(finish[${ZONES}].z,abs(finish[${ZONES}].w),0):finishAt(z,end); if(more>0.) fin.x*=.5;
    vec3 along=normalize(vec3(-bn.y,bn.x,1e-5)); if(crisp) gGrain=grainOf(vec2(dot(p,along),z),fin,.7*max(gDot.x,gDot.y)); if(fin.z>.5) base*=1.+.55*(lumps(vec2(dot(p,along)*.2,z*5.))-.5);
    alb=base; if(!crisp) return vec3(0);
    n=fin.z>.5?bn+normalize(cross(bn,along))*gauss().x*fin.y+along*gauss().x*.03:bn+vec3(gauss(),gauss().x)*fin.y*.7; n=normalize(n); if(dot(d,n)>-1e-3) n=bn;
    float c=clamp(-dot(d,n),1e-3,1.); F=mix(vec3(fres(c,ni,1.5)),base+(1.-base)*pow(1.-c,5.),fin.x); alb*=1.-fin.x; float groove5=smoothstep(-.02,-.08,riseOf(k)); F*=1.-.92*groove5; alb*=1.-.6*groove5; dull=dull||fin.y>.04; return vec3(0); } }
  if(bn.z<.5){ float t=more>0.||inwards(0.,0.)<.01?clamp(1.-(uTop.x-p.z)/.7,0.,1.):0.; n=normalize(bn+vec3(0,0,t*t));`],
  ["vec3 sleeve(vec3 p,vec3 bn", "bool cutAt(vec3 x,vec2 C,vec2 h){ return rbox(x.xy,h,uPhone.x)>-more-.05&&riseAt(vec3(x.xy+C,x.z),4.)<-1.2; }\nvec3 sleeve(vec3 p,vec3 bn"],
  ["alb=vec3(0);\n  for(int i=0;i<5*uOne;i++)", "alb=vec3(0); vec4 grubby=stripAt(B,body.xy*.5,body.z,uTop.x-p.z,4.,0.); T*=(1.-.55*grubby.r*(.25+worn))*mix(vec3(1),pow(coat,vec3(.8)),grubby.g*(.3+worn));\n  for(int i=0;i<5*uOne;i++)"],
  // Where the case is cut open the silicone ends: seen from inside, the cut mirrors flat light and lets steep light out.
  ["T*=pow(coat,vec3(l/9.)); x+=t*l;", `{ float s=-1.,u=0.; for(int j=1;j<=10*uOne;j++){ float k=l*float(j)/10.; if(cutAt(x+t*k,C,h)){ s=k; break; } u=k; }
      if(s>=0.&&!cutAt(x,C,h)){ for(int j=0;j<6*uOne;j++){ float k=.5*(s+u); if(cutAt(x+t*k,C,h)) s=k; else u=k; }
        vec3 y=vec3(x.xy+C,x.z)+t*s,w=abs(x.x)-h.x>abs(x.y)-h.y?vec3(0,.12,0):vec3(.12,0,0); m=w*(riseAt(y+w,4.)-riseAt(y-w,4.))+vec3(0,0,.12)*(riseAt(y+vec3(0,0,.12),4.)-riseAt(y-vec3(0,0,.12),4.)); m=dot(m,m)<1e-12?-t:normalize(m); if(dot(t,m)>-.02) m=-t;
        T*=pow(coat,vec3(s/9.)); x+=t*u; vec3 o=refract(t,m,1.41); if(dot(o,o)<.5||rnd()<fres(-dot(t,m),1.41,1.)){ t=reflect(t,m); x+=m*.02; continue; }
        float v=meet(x,o,h-more,uPhone.x-more,back,uTop.x); if(v<1e8){ y=vec3(x.xy+C,x.z)+o*v; vec4 q=stripAt(fromMiddle(y),body.xy*.5,body.z,uTop.x-y.z,0.,0.); alb=T*(pow(q.rgb,vec3(2.2))*(riseOf(q)<-.15?.35:1.2)+.01); break; }
        if(o.z<-.02){ place(vec3(x.xy+C-o.xy*x.z/o.z,0.),vec3(0,0,-1),1.,alb,a,b); alb*=T; break; } alb+=coat*.012; return T*min(roomSeen(o),vec3(1.2)); } }
    T*=pow(coat,vec3(l/9.)); x+=t*l;`],
  ["alb=T*(under2?flank*.3+.02:flank*1.2+.02); break;", "vec3 own3=pow(stripAt(x.yx,body.xy*.5,body.z,uTop.x-x.z,0.,0.).rgb,vec3(2.2)); alb=T*(under2?flank*.3+.02:own3*1.2+.02); break;"],
  // The hand that holds it: its photo laid over an estimated relief of it (glass/hand-relief.js), so that light really meets it.
  // The grain of the metal goes with the light that isn't smoothed afterwards, or it would run together into blots.
  ["if(dull) A+=min(e,vec3(4)); else sharp+=e;", "if(dull){ e=min(e,vec3(4)); A+=e; sharp+=(gGrain-1.)*e; } else sharp+=e;"],
  ["A+=c*lit(p,n,bn); offer(p+bn*1e-3,frame(bn,cosine()),c,5,1.);", "{ vec3 e=c*lit(p,n,bn); A+=e; sharp+=(gGrain-1.)*e; } offer(p+bn*1e-3,frame(bn,cosine()),c,5,1.);"],
  ["int hitTop(inout vec3 p,vec3 d,out vec4 q){", `bool skin=false,eyeRay=false,offSkin=false; vec2 skinAt; // offSkin: this light leaves the hand, whose own shadows are in the photo already

vec2 onHand(vec3 x){ vec2 B=fromMiddle(x); return vec2(401.5/handWide+B.x*fist.z*fist.x,(786.+(B.y-fist.y)*4.8)/1400.); }
vec4 handPhoto(vec2 h,float l){ return textureLod(hand,vec2(clamp(h.x,.002,.996)*.5,h.y),l); }
vec3 handShape(vec2 h){ return textureLod(hand,vec2(.5+.5*clamp(h.x,.002,.998),h.y),0.).rgb; }
bool noHand(vec2 h){ vec2 t=h*vec2(handWide,1400); return h!=clamp(h,0.,1.)||t.x>handWide-87.&&t.y<700.||fist.w<2.&&t.y<250.; } // on a short phone the uppermost finger ends behind it
float hitHand(vec3 p,vec3 d,out vec3 n){ n=vec3(0,0,1); if(fist.w<=0.) return 1e9; float a=0.,b=1e9; /* light */ const float LOW=-26.,HIGH=16.;
  if(abs(d.z)>1e-5){ float u=(uTop.x+HIGH-p.z)/d.z,v=(uTop.x+LOW-p.z)/d.z; a=max(0.,min(u,v)); b=max(u,v); } else if(p.z>uTop.x+HIGH||p.z<uTop.x+LOW) return 1e9;
  b=min(b,a+130.); if(b<=0.) return 1e9; float t=a,t0=a,g=1.; vec2 h; bool met=false;
  for(int i=0;i<44*uOne;i++){ vec3 x=p+d*t; h=onHand(x); g=noHand(h)?9.:x.z-uTop.x-(handShape(h).r*60.-40.); if(g<0.&&g>-13.&&(t>8.||g<-1.5)){ met=true; break; } t0=t; t+=max(abs(g)*.45,.35+.004*(t-a)); if(t>b) break; }
  if(!met) return 1e9; for(int i=0;i<6*uOne;i++){ float k=.5*(t0+t); vec3 x=p+d*k; vec2 h1=onHand(x); if(!noHand(h1)&&x.z-uTop.x-(handShape(h1).r*60.-40.)<0.) t=k; else t0=k; }
  h=onHand(p+d*t); if(handPhoto(h,0.).a<=rnd()) return 1e9;
  skinAt=h; vec2 f=(handShape(h).gb*255.-128.)/127.; f.x*=fist.z; n=normalize(vec3(f.y,f.x,sqrt(max(.02,1.-dot(f,f))))); return max(0.,t-.02); }
// What the camera sees is the photo itself, unbent: its outline is truer than the relief. On the phone only the fingertips, and those lie on top of a key.
float seeHand(vec3 p,vec3 d,bool onIt,out vec3 n){ n=vec3(0,0,1); if(fist.w<=0.||d.z>-.02) return 1e9; vec3 x=p+d*(uTop.x-p.z)/d.z; vec2 B=fromMiddle(x); float e=rbox(B,body.xy*.5,body.z),push3=e>-4.&&e<8.?max(0.,riseOf(stripAt(B,body.xy*.5,body.z,layers.x*.5,more>0.?4.:0.,4.))):0.;
  x.y-=sign(B.x)*push3; vec2 h=onHand(x),t=h*vec2(handWide,1400); if(h!=clamp(h,0.,1.)) return 1e9; bool tips=t.x>200.&&t.x<262.&&t.y>300.&&t.y<660.; if(onIt?!tips:noHand(h)) return 1e9;
  skinAt=onIt?h+vec2((handWide-284.)/handWide,0):h; bool seam=!onIt&&handWide<900.&&t.y>322.&&t.y<795.&&(abs(t.x-223.)<13.||abs(t.x-577.)<11.); if(!seam&&handPhoto(skinAt,0.).a<=rnd()) return 1e9; vec3 k=handShape(h); vec2 f=(k.gb*255.-128.)/127.*.6; f.x*=fist.z; n=normalize(vec3(f.y,f.x,sqrt(1.-dot(f,f))));
  return (uTop.x+max(k.r*60.-40.,onIt?1.:-26.)-p.z)/d.z; }
int hitTop(inout vec3 p,vec3 d,out vec4 q){`],
  ["int k0=hitTop(p,d,q);", "eyeRay=true; int k0=hitTop(p,d,q); eyeRay=false;"],
  ["float tB=hitWhole(p,d,n),tG=", "float tB=hitWhole(p,d,n); skin=false; if(eyeRay) offSkin=false; { float tH=eyeRay?seeHand(p,d,tB<1e8,z):offSkin?1e9:hitHand(p,d,z); if(tH<tB||eyeRay&&tH<1e8){ skin=true; p+=d*tH; bN=z; return 3; } } float tG="],
  ["  vec2 B=bodyAt(p); float edge=rbox(B,body.xy*.5,body.z); bool wet=ni>1.1; n=bn; F=vec3(0); alb=flank;", `  offSkin=skin; if(skin){ vec4 k=handPhoto(skinAt,3.5); alb=1.15*pow(k.rgb/max(k.a,.01),vec3(2.2)); n=bn; F=vec3(0); dull=true; if(!crisp){ alb=max(alb,vec3(.26,.13,.1)); return vec3(0); } /* behind the phone the photo shows no skin */
    k=handPhoto(skinAt,0.); if(k.a<.3) return vec3(0); return (1.15*pow(k.rgb/max(k.a,.01),vec3(2.2))-alb)*(.8*uLit+.6*burst); } /* pores and hairs go past the smoothing of the light */
  vec2 B=bodyAt(p); float edge=rbox(B,body.xy*.5,body.z); bool wet=ni>1.1; n=bn; F=vec3(0); alb=flank;`],
]);
// Where nothing is spilled, all that follows light through a liquid can go. What is left starts several times faster.
const dryTracer = text => changed1(text, [
  ["bool march(vec3 p,vec3 d,float ta,float tb,out float th){", "bool march(vec3 p,vec3 d,float ta,float tb,out float th){ th=0.; return false; }\nbool marchWet(vec3 p,vec3 d,float ta,float tb,out float th){"],
  ["  if(tT<1e8){ up=true; p=lift(p)+d*tT;", "  if(false){ up=true; p=lift(p)+d*tT;"],
  ["  else { gWide=1.;\n    grain(q,p);", "  else if(false){ gWide=1.;\n    grain(q,p);"],
  ["    else if(m==1){ q=Q(p); float sg=0.", "    else if(m<0){ q=Q(p); float sg=0."],
  ["    else { p+=d*max(0.,-2.*dot(d,p-bb.xyz)); n=(p-bb.xyz)/bb.w; if(inter(d,n,1.,N_FL)){ m=1; p+=n*1e-3; } }\n    if(b>3)", "    if(b>3)"],
]);
// The same without a case.
const bareTracer = text => changed1(text, [["uniform float more, worn, fabric, wrapped;", "const float more=0.,wrapped=0.; uniform float worn, fabric;"]]);
// The photo of the hand and its relief next to each other, because a shader can only have so many pictures.
function besideEachOther(photo, shape, wide) {
  const [canvas, ctx] = newCanvas(2 * wide, 1400); ctx.drawImage(photo, 0, 0, wide, 1400); ctx.drawImage(shape, wide, 0, wide, 1400);
  return canvas;
}
// Without a hand, its code can go too.
const handless = text => changed1(text, [
  ["uniform sampler2D hand; uniform float handWide; uniform vec4 fist;", "uniform float handWide; const vec4 fist=vec4(0);"], // nor does its picture take up one of the sixteen
  ["return textureLod(hand,vec2(clamp(h.x,.002,.996)*.5,h.y),l);", "return vec4(0);"], ["return textureLod(hand,vec2(.5+.5*clamp(h.x,.002,.998),h.y),0.).rgb;", "return vec3(0);"],
]);
// The tracer with only what this photo needs: DRY without a liquid, BARE without a case, FREE without a hand; GLASS with a real lens (tracer.js).
const tracerFor = without => [["ROUND", wholeRoom], ["DRY", dryTracer], ["BARE", bareTracer], ["FREE", handless], ["GLASS", glassTracer]].reduce((text, [word, change]) => without.includes(word) ? change(text) : text, without.includes("EDGE") ? sidesInTracer(TRACE) : TRACE);
