"use strict";

// The phones a photo of the screen can be taken with. Each is its main camera on the back, as it works by itself.
// Where the numbers come from is in CREDITS.md. In short: resolution, focal length, aperture, ISO and shutter were read from photos
// taken with that phone (the Nokia writes none of it down); sensor sizes are published, or worked out from the published format.
// `look` was measured against original photos for the Nokia 6300, K800i, iPhone 4, 5s and 7, Galaxy S II, S III, S5 and S7, Lumia 520, Pixel 2 and P20 lite only. For the others it follows what
// reviews say about their colours, noise and sharpening, so it is an estimate, and so is `catches`, except for the Galaxy S7 and iPhone 7.
// What stands after "guessed" was found nowhere.
// In `look`: smear, how much alike neighbours must be to be smoothed together; flattens, the most of that, how wide colours are smoothed, and how much is left as it was;
//   a fourth number in flattens: how much less is left with every doubling of the ISO; calms as [at the lowest ISO, more with every doubling, edges it stops at, the same in wider patches with every doubling]
//   knit, how coarse the grain is at the lowest ISO, and how much coarser with every doubling;
//   grain: a brightness grain from dot to dot on top of it all, in steps of 255 at the lowest ISO, and how many doublings it grows with each doubling of the ISO
//   calms, how fast it takes colour noise away as the ISO rises; halo, how far sharpening may go too dark and too bright; softens, how much less it sharpens as the ISO rises.
//   pixels: the short side of its pictures      area: of the sensor, mm²           lens, lens35: focal length, really and as on 35 mm film
//   iso: lowest and highest it picks itself     shutter: the longest it likes to use, and the longest it ever does, in seconds
//   holds: [ISO times seconds, seconds] steps: how long it really kept the shutter open for how much light, read from the notes in original photos. Only where that came closer to people left out than the rule from `iso` and `shutter`
//   anyIso: it uses every number in between, not only the usual steps
//   catches: how much of the light the dots turn into signal      frames: photos it puts together      read: noise of the electronics, in electrons per dot, or [ISO, electrons] where measured
//   specks: how fast it takes away lone dots as the ISO rises (1 = all of them at twice the lowest ISO)
//   stripes: noise shared by a whole row, beside `read`, or [ISO, how much] where measured      hot: how strongly stuck dots glow (0.1 usual, 0.5 on old phones)
//   meters: [target, how fully it evens out bright and dark pictures (1 = fully)], where measured; else like all the others
//   readout: how long it takes to read one photo, row by row, in ms; with that a screen's flicker makes that many dark bands
//   hdr: "always", or only from the menu      night: how many photos its night mode puts together (published: Pixel 2, Pixel 6, S23 Ultra; the 9 is a guess)
//   steady: doublings of the shutter time its stabiliser is good for (that it has one is published, the 3 is a guess)
//   ghost: red, green, blue of the spot a very bright light leaves on the other side of the picture. Only phones it was reported for; how strong is a guess. None on the iPhone 7: ten of its night photos show nothing there
//   nearest: closest it can focus, mm           fixed: it can't focus at all; sharp from about twice this far on
//   leaves: what is left of the lens's faults in the finished photo. bend: how much straight lines bow; fringe: how many dots red and blue lie too far out, [a, b] each: a * r - b * r³, with r = 1 in the corner; dim, corner: how much darker and softer the corners are; dusk: how much darker still at 16 times the lowest ISO
//     tint: how much stronger red and blue are in the corners
//   shading: how many times brighter the phone has to make red, green and blue in the corners
//   sizes: what its camera app offered: short side, long side, the menu's own words (none known: empty). "start": what it begins with. "unsure": seen only in photos from that phone, or in one weak source.
//   long: the long side of the sensor, if it isn't 4/3 of `pixels`
//   jpeg: quality of its files (tables: the phone's own, read from originals), most bytes per dot, across: colour halved only sideways
//   back: the phone's width and height, and how far its main lens is from the left and the top edge, seen from the back, mm; for its own mirror image in the glass.
//     Sizes: as published, from memory. Lens published (Apple's drawings): iPhone 13, 15 Pro. Guessed: Nokia 6300, Lumia 520, A52. All others measured on the same photo as the flash, within about 2 mm; the S7's on an S7 edge.
//   lamp: where the flash is. at: mm to the right of the main lens and down from it, seen from the back with the phone upright.
//     Published (Apple's drawings): iPhone 13, 15 Pro. Measured on one photo of the back, scaled by the phone's published width: all the others; the S7's on an S7 edge, the A52's roughly (within 3 mm), on a small A52 5G in a shop window. That the iPhone 11's main lens is the lower one and the A52's the middle one is from memory.
//     form: "one" LED (or several behind one lens, the usual), "two" side by side, a "ring" or field of them, a "tube" (xenon); size: mm across, or between the two; way: which way it lies.
//     A size that isn't written is 3, a guess.
//   flash: strength beside an ordinary LED      from: on sale since      file: how it names its pictures
const CAMERA_PHONES = {
  // Nokia 6300, from 30 untouched originals. Measured: jpeg, and by fitting: catches, stripes, smear, flattens, calms, sharp, halo, soft, leaves (fringe, corner).
  // Its files don't say which ISO they were taken at: calm, middling and noisy photos were taken for 100, 200 and 400, which is a guess.
  nokia6300: { back: [43.6, 106.4, 21.8, 15], name: "Nokia 6300", file: "Imagen3", from: "2007-01-01", pixels: 1200, area: 9.3, lens: 3.7, lens35: 37, f: 2.8, iso: [100, 400], anyIso: true, shutter: [1 / 15, 1 / 8], meters: [0.241, 1.0], catches: 0.12, read: 2, stripes: 0.45, nearest: 0, fixed: 900, flash: 0,
    leaves: { bend: 0.012, fringe: [2.7, 1.6, -2.8, -2], corner: 1.1 },
    jpeg: { steps: [88], most: 9, tables: [[8, 6, 5, 5, 6, 7, 7, 6, 7, 8, 11, 9, 8, 8, 8, 11, 10, 10, 11, 12, 19, 24, 28, 19, 14, 18, 17, 23, 35, 31, 26, 27, 24, 27, 29, 29, 26, 33, 42, 33, 31, 38, 44, 46, 42, 39, 53, 39, 27, 30, 50, 50, 50, 47, 54, 58, 54, 37, 44, 58, 48, 50, 49, 48], [8, 8, 8, 11, 10, 11, 23, 12, 12, 23, 48, 32, 27, 32, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48]], across: "down" },
    sizes: [[1200, 1600, "2 MP", "start"], [960, 1280, "", "unsure"], [600, 800, "", "unsure"], [480, 640, "", "unsure"], [240, 320, "", "unsure"]],
    look: { old: true, full: 1.3, smear: 3.5, sharp: 1.8, halo: [0.05, 0.04], flattens: [0.4, 0, 0.05, -0.03], calms: [0, 0.12, 0.08, 0], specks: 1, color: 0.88, tint: [1.02, 1, 0.93], adapts: 0.5, soft: 0.8 }, guessed: ["area", "lens", "lens35", "f", "iso", "shutter", "read", "fixed", "bend"] },
  // K800i, from 34 untouched originals. Measured: iso, shutter, waits, flashIso, jpeg, and by fitting: catches, read, smear, flattens, sharp, halo, softens, soft.
  // Published: pixels, f. Estimated: full, color, tint, adapts, nearest, flash (the photos show too many different things to tell).
  k800i: { back: [47, 105, 14.5, 28.5], lamp: { at: [-12.4, 6.7], form: "tube", size: 13, way: [0, 1] }, name: "Sony Ericsson K800i", file: "DSCn5", from: "2006-07-01", pixels: 1536, area: 15.5, lens: 4.6, lens35: 35, f: 2.8, iso: [80, 640], shutter: [1 / 30, 1 / 8], waits: 200, flashIso: 400, jpeg: { steps: [95, 90, 88, 75], most: 0.3, across: true }, meters: [0.3, 0.84], catches: 0.2, read: 3, nearest: 100, flash: 2.6,
    sizes: [[1536, 2048, "3 MP", "start"], [1224, 1632, "2 MP"], [960, 1280, "1 MP"], [480, 640, "VGA"]],
    look: { old: true, full: 1.35, smear: 7, flattens: [0.5, 2.3, 0.02], sharp: 1.55, halo: [0.012, 0.05], softens: 0.8, knit: [0.33, 0.01], color: 1.12, tint: [1, 1, 0.98], adapts: 0.62, soft: 1.32 },
    leaves: { fringe: [2.6, 2.6, -4, -4.9], corner: 0 }, guessed: ["area", "lens", "lens35"] },
  iphone4: { back: [58.6, 115.2, 7.5, 8], lamp: { at: [6.2, 0.2], size: 2.7 }, hdr: "menu", name: "iPhone 4", file: "IMG_n4", from: "2010-06-24", pixels: 1936, long: 2592, area: 15.5, lens: 3.85, lens35: 29, f: 2.8, iso: [80, 1000], shutter: [1 / 15, 1 / 15], catches: 0.45, read: 5, stripes: [[200, 0.05], [640, 0.22], [1000, 0.27]], meters: [0.24, 1], nearest: 80, flash: 0.8,
    jpeg: { steps: [96], most: 9, tables: [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 4, 2, 2, 2, 2, 2, 4, 3, 3, 2, 4, 5, 5, 6, 6, 5, 5, 5, 5, 6, 7, 9, 7, 6, 6, 8, 6, 5, 5, 8, 10, 8, 8, 9, 9, 10, 10, 10, 6, 7, 11, 12, 11, 10, 12, 9, 10, 10, 9], [1, 1, 1, 2, 2, 2, 4, 2, 2, 4, 9, 6, 5, 6, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9]] },
    // bend: Imaging Resource, 0.4 % pincushion, fringes too small to matter. dim: 7 photos of even surfaces. tint: 30 ordinary photos (on even surfaces red can be 23 % stronger in the corners, blue 14 %)
    leaves: { bend: -0.0058, fringe: [0, 0, 0, 0], dim: 0.09, tint: [0.11, 0] },
    look: { old: true, full: 1.4, soft: 0.45, twice: 0.04, smear: 3, flattens: [0.35, 40, 0.95, 0.11], knit: [0.38, 0.06], sharp: 1.9, halo: [0.016, 0.02], softens: 0.33, calms: [0.5, 0.1, 0.15, 0.3], color: 1.24, tint: [1, 1.008, 0.975], adapts: 0.68 },
    whole: { soft: 0.65, twice: 0.06, smear: 3, flattens: [0.35, 40, 0.95, 0.12], knit: [0.35, 0.05], sharp: 1.8, halo: [0.015, 0.018], softens: 0.35, calms: [0.25, 0.18, 0.08, 0.05] }, guessed: ["read"] },
  // S II, from 16 untouched originals (fewer than wanted; 2 above ISO 200). Measured: jpeg, meters. By fitting: soft to halo, leaves (fringe, corner). Estimated: full, color, tint, adapts, flash, catches.
  s2: { back: [66.1, 125.3, 25.8, 10.5], lamp: { at: [8.3, -2] }, name: "Samsung Galaxy S II", file: "date", from: "2011-05-02", pixels: 2448, area: 15.5, lens: 4.03, lens35: 30.7, f: 2.65, iso: [40, 400], shutter: [1 / 20, 1 / 17], meters: [0.194, 0.77], catches: 0.8, read: 5, nearest: 80, flash: 0.9,
    sizes: [[2448, 3264, "8M", "start"], [1968, 3264, "W6.5M"], [1536, 2048, "3.2M"], [1232, 2048, "W2.4M"], [480, 800, "W0.4M"], [480, 640, "0.3M"]],
    leaves: { bend: 0.0029, fringe: [0.81, 0.29, 0.54, 0.33], corner: 0.44, dim: 0.15 }, // Imaging Resource, on the American version: 0.2 % barrel
    jpeg: { steps: [96], most: 9, across: true, tables: [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 4, 3, 3, 3, 3, 3, 2, 2, 3, 4, 3, 3, 4, 4, 4, 4, 4, 2, 3, 5, 5, 4, 4, 5, 4, 4, 4, 4], [1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 4, 3, 2, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4]] },
    look: { old: true, full: 1.5, soft: 0.286, smear: 3.6, flattens: [0.35, 10, 0.818, 0.029], calms: [1.0, 0.177, 0.06, 0], knit: [1.36, 0.03], sharp: 2.4, halo: [0.022, 0.021], specks: 0.12, color: 1.09, tint: [1.035, 0.99, 1], adapts: 0.58 },
    whole: { soft: 0.571, smear: 4.0, flattens: [0.35, 10, 0.967, 0.074], calms: [0.558, 0.137, 0.06, 0], knit: [2.46, 0.03], sharp: 3.2, halo: [0.035, 0.037], specks: 0.12, twice: 0.3 }, guessed: ["read", "leaves.dim"] },
  // S III, from 17 untouched originals (fewer than wanted; 3 above ISO 200). Measured: jpeg, meters. By fitting: soft to halo, leaves (fringe, corner). Estimated: full, color, tint, adapts, flash, catches.
  s3: { back: [70.6, 136.6, 35.3, 13], lamp: { at: [-15.4, 0.3] }, hdr: "menu", name: "Samsung Galaxy S III", file: "date", from: "2012-05-29", pixels: 2448, area: 15.9, lens: 3.7, lens35: 27.8, f: 2.6, iso: [80, 1000], shutter: [1 / 17, 1 / 15], meters: [0.305, 0.97], catches: 0.85, read: 4.5, nearest: 80, flash: 0.9,
    sizes: [[2448, 3264, "8M", "start"], [1836, 3264, "W6M"], [1536, 2048, "3.2M"], [1152, 2048, "W2.4M"], [720, 1280, "W0.9M"], [480, 640, "0.3M"]],
    leaves: { bend: 0.005, fringe: [0.44, 0.37, 0.49, 0.57], dim: 0.48, corner: 0.36 }, // DxOMark: 0.35 % (which way is a guess), hardly any fringes, corners 17 % darker (read as brightness in the photo)
    jpeg: { steps: [96], most: 9, across: true, tables: [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 3, 2, 2, 2, 2, 2, 4, 3, 3, 2, 3, 5, 4, 5, 5, 5, 4, 4, 4, 5, 6, 7, 6, 5, 5, 7, 6, 4, 4, 6, 9, 6, 7, 8, 8, 8, 8, 8, 5, 6, 9, 10, 9, 8, 10, 7, 8, 8, 8], [1, 1, 1, 2, 2, 2, 4, 2, 2, 4, 8, 5, 4, 5, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8]] },
    look: { old: true, full: 1.6, soft: 0.3, smear: 3.9, flattens: [0.35, 10, 0.846, 0.043], calms: [0.409, 0.187, 0.06, 0], knit: [1.32, 0.03], sharp: 2.4, halo: [0.03, 0.033], specks: 0.12, color: 1.06, tint: [1.02, 0.985, 1.02], adapts: 0.6 },
    whole: { soft: 0.531, smear: 5.9, flattens: [0.35, 10, 0.835, 0.09], calms: [0.482, 0.148, 0.06, 0], knit: [2.03, 0.03], sharp: 3.2, halo: [0.041, 0.049], specks: 0.12, twice: 0.3 }, guessed: ["read"] },
  // Lumia 520, from 31 untouched originals. Measured: jpeg, meters, and that its grain goes from dot to dot at high ISO. By fitting: soft to halo, leaves (fringe, corner). Estimated: full, color, tint, adapts, catches.
  lumia520: { back: [64, 119.9, 32, 14], name: "Nokia Lumia 520", file: "WP_day_001", from: "2013-04-01", pixels: 1936, long: 2592, area: 9.7, lens: 2.9, lens35: 28, f: 2.4, iso: [100, 800], shutter: [1 / 15, 1 / 7.5], holds: [[0.25, 0.002315], [0.5, 0.004629], [1, 0.008759], [2, 0.01752], [4, 0.02], [8, 0.0201], [16, 0.0402], [32, 0.05002], [64, 0.0631], [128, 0.1262]], meters: [0.244, 0.96], catches: 0.8, read: 4.5, nearest: 100, flash: 0,
    sizes: [[1456, 2592, "16:9", "start"], [1936, 2592, "4:3"]],
    leaves: { fringe: [0.09, 0.1, 0.54, 0.21], corner: 0.15, dim: 0.15 },
    jpeg: { steps: [96], most: 9, tables: [[2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 2, 2, 2, 2, 2, 4, 3, 2, 2, 2, 2, 5, 4, 4, 3, 4, 6, 5, 6, 6, 6, 5, 6, 6, 6, 7, 9, 8, 6, 7, 9, 7, 6, 6, 8, 11, 8, 9, 10, 10, 10, 10, 10, 6, 8, 11, 12, 11, 10, 12, 9, 10, 10, 10], [2, 2, 2, 2, 2, 2, 5, 3, 3, 5, 10, 7, 6, 7, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10]] },
    look: { old: true, full: 1.5, soft: 0.65, smear: 8, flattens: [0.35, 10, 0.42, 0.08], calms: [0.75, 0.17, 0.06, 0.05], knit: [0.6, 0], grain: [0.65, 0.65], sharp: 2.4, halo: [0.035, 0.045], specks: 0.12, color: 1, tint: [1, 1, 0.98], adapts: 0.6 },
    whole: { soft: 0.714, smear: 9, flattens: [0.35, 10, 0.55, 0.07], calms: [0.65, 0.14, 0.06, 0.03], knit: [0.6, 0], grain: [0.85, 0.7], sharp: 3.2, halo: [0.036, 0.05], specks: 0.12, twice: 0.3 }, guessed: ["read", "leaves.dim"] },
  // iPhone 5s, from 21 untouched originals (four more were zoomed or saved again and left out). Measured: jpeg, meters. By fitting: soft to halo, leaves (fringe, corner). Estimated: full, color, tint, adapts, flash, catches.
  iphone5s: { back: [58.6, 123.8, 9.3, 6.5], lamp: { at: [9.5, 0], form: "two", size: 2.2, way: [0, 1] }, hdr: "menu", name: "iPhone 5s", file: "IMG_n4", from: "2013-10-25", pixels: 2448, area: 17.9, lens: 4.12, lens35: 30, f: 2.2, iso: [32, 2500], shutter: [1 / 24, 1 / 15], holds: [[0.25, 0.008333], [0.5, 0.01492], [1, 0.02985], [2, 0.03333], [4, 0.03333], [8, 0.03333], [16, 0.05882], [32, 0.06262], [64, 0.06262], [128, 0.06667]], meters: [0.222, 0.95], catches: 0.95, read: 3, nearest: 80, flash: 1.1,
    sizes: [[2448, 3264, "Photo", "start"], [2448, 2448, "Square", "unsure"]],
    leaves: { bend: -0.0043, dim: 0.48, fringe: [0.49, 0.55, -0.16, -0.79], corner: 0.21 }, // DxOMark: 0.3 % pincushion, corners 16.7 % darker (read as brightness in the photo)
    jpeg: { steps: [96], most: 9, tables: [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 4, 2, 2, 2, 2, 2, 4, 3, 3, 2, 4, 5, 5, 6, 6, 5, 5, 5, 5, 6, 7, 9, 7, 6, 6, 8, 6, 5, 5, 8, 10, 8, 8, 9, 9, 10, 10, 10, 6, 7, 11, 12, 11, 10, 12, 9, 10, 10, 9], [1, 1, 1, 2, 2, 2, 4, 2, 2, 4, 9, 6, 5, 6, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9]] },
    look: { full: 2, soft: 0.345, smear: 4.3, flattens: [0.35, 10, 0.733, 0.049], calms: [0.01, 0.15, 0.06, 0], knit: [0.57, 0.22], sharp: 2.4, halo: [0.023, 0.021], specks: 0.12, color: 1.08, tint: [1, 1, 0.99], adapts: 0.68 },
    whole: { soft: 0.074, smear: 5.5, flattens: [0.35, 10, 1.0, 0.107], calms: [0.0, 0.226, 0.06, 0], knit: [1.46, 0.45], sharp: 3.2, halo: [0.02, 0.018], specks: 0.12, twice: 0.3 }, guessed: ["read"] },
  // Galaxy S5, from 26 untouched originals. Measured: jpeg, meters. By fitting: soft to halo, leaves (fringe, corner). Estimated: full, color, tint, adapts, flash, catches.
  s5: { back: [72.5, 142, 36, 14], lamp: { at: [-3.8, 13.9] }, hdr: "menu", name: "Samsung Galaxy S5", file: "date", from: "2014-04-11", pixels: 2988, long: 5312, area: 19.9, lens: 4.8, lens35: 31, f: 2.2, iso: [40, 2000], shutter: [1 / 30, 1 / 15], meters: [0.255, 0.91], catches: 1, read: 2.6, readout: 31.3, nearest: 80, flash: 1,
    sizes: [[2988, 5312, "W16M", "start"], [2988, 3984, "12M"], [2976, 2976, "9M"], [2448, 3264, "8M"], [1836, 3264, "W6M"]],
    leaves: { fringe: [0.3, 0.24, 0.27, 0.4], corner: 0.22, dim: 0.15 },
    jpeg: { steps: [96], most: 9, tables: [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 3, 2, 2, 2, 2, 2, 4, 3, 3, 2, 3, 5, 4, 5, 5, 5, 4, 4, 4, 5, 6, 7, 6, 5, 5, 7, 6, 4, 4, 6, 9, 6, 7, 8, 8, 8, 8, 8, 5, 6, 9, 10, 9, 8, 10, 7, 8, 8, 8], [1, 1, 1, 2, 2, 2, 4, 2, 2, 4, 8, 5, 4, 5, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8]] },
    look: { full: 2.2, soft: 0.489, smear: 5.5, flattens: [0.35, 10, 0.274, 0.064], calms: [0.365, 0.131, 0.06, 0], knit: [0.27, 0.13], sharp: 2.4, halo: [0.026, 0.019], specks: 0.12, color: 1.14, tint: [1, 1, 0.99], adapts: 0.58 },
    whole: { soft: 0.769, smear: 5.5, flattens: [0.35, 10, 0.742, 0.091], calms: [0.436, 0.16, 0.06, 0], knit: [1.06, -0.03], sharp: 3.2, halo: [0.034, 0.04], specks: 0.12, twice: 0.3 }, guessed: ["read", "leaves.dim"] },
  // S7, from 2 raw files and 29 untouched originals. Read from 541: iso, shutter. In 28 of 29: jpeg. From the raws' own noise data (4500 and 6900 electrons at ISO 50, two phones): catches, their middle.
  // By fitting: smear, flattens, sharp, halo, softens; above ISO 250 to five photos only. Estimated: full, color, tint, adapts, flash.
  s7: { back: [69.6, 142.4, 34.8, 18], lamp: { at: [14.1, -3.2] }, hdr: "menu", steady: 3, name: "Samsung Galaxy S7", file: "date", from: "2016-03-11", pixels: 3024, area: 23.9, lens: 4.2, lens35: 26, f: 1.7, iso: [40, 1250], shutter: [1 / 50, 1 / 10], holds: [[0.25, 0.007685], [0.5, 0.01], [1, 0.01414], [2, 0.02], [4, 0.02], [8, 0.04], [16, 0.07237], [32, 0.1], [64, 0.1]], jpeg: { steps: [96], most: 9 }, meters: [0.251, 0.93], catches: 1.25, read: [[50, 8.9], [100, 5.8], [200, 4.5], [318, 4]], readout: 31.5, nearest: 100, flash: 1,
    sizes: [[3024, 4032, "4:3 (12M)", "start"], [2160, 2880, "4:3 (6.2M)"], [2268, 4032, "16:9 (9.1M)"], [1440, 2560, "16:9 (3.7M)"], [3024, 3024, "1:1 (9.1M)"], [2160, 2160, "1:1 (4.7M)"]],
    look: { full: 2.6, smear: 3.6, flattens: [0.35, 5, 0.2], sharp: 2.8, halo: [0.045, 0.085], softens: 0.45, calms: 0.15, color: 1.17, tint: [1.02, 1, 0.97], adapts: 0.5 },
    leaves: { bend: 0.003, fringe: [0.8, 0.6, -0.25, -0.45], dim: 0.15, corner: 0.2 },
    whole: { soft: 0.4, twice: 0.2, smear: 6, flattens: [0.35, 12, 0.55], knit: [0.35, 0.1], sharp: 3.8, halo: [0.045, 0.075], softens: 0.35, calms: 0.15 }, guessed: ["leaves.dim", "leaves.bend"] },
  iphone7: { back: [67.1, 138.3, 10.7, 9.4], lamp: { at: [12.5, 0], size: 4 }, hdr: "menu", steady: 3, name: "iPhone 7", file: "IMG_n4", from: "2016-09-16", pixels: 3024, area: 18.2, lens: 3.99, lens35: 28, f: 1.8, iso: [20, 640], shutter: [1 / 16, 1 / 4], holds: [[0.25, 0.01], [0.5, 0.01703], [1, 0.0303], [2, 0.0378], [4, 0.05882], [8, 0.09535], [16, 0.1429], [32, 0.25]], meters: [0.204, 0.86], catches: 0.69, read: [[25, 1.57], [50, 1.13], [100, 0.9], [640, 0.95]], stripes: 0.03, hot: 0, shading: [3.16, 3.16, 3.16], nearest: 80, flash: 1.3,
    jpeg: { steps: [94], most: 9, tables: [[2, 2, 2, 2, 2, 2, 3, 2, 2, 3, 4, 2, 3, 3, 4, 5, 4, 4, 4, 4, 5, 6, 5, 5, 5, 5, 5, 6, 7, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 9, 9, 9, 9, 9, 9, 10, 10, 10, 10, 10, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12], [2, 2, 2, 3, 3, 3, 5, 3, 3, 5, 12, 8, 7, 8, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12]] },
    sizes: [[3024, 4032, "Photo", "start"], [3024, 3024, "Square", "unsure"]],
    look: { full: 2.6, soft: 0.22, smear: 4, flattens: [0.35, 14, 0.75], knit: [0.68, 0.1], sharp: 2.5, halo: [0.05, 0.045], softens: 0.38, calms: 0.45, specks: 0.1, color: 1.08, tint: [1.015, 1, 0.97], adapts: 0.54 },
    leaves: { bend: 0.003, fringe: [0, 0, 0, 0], dim: 0.15, corner: 0.22 },
    whole: { soft: 0.05, twice: 0.1, smear: 3, flattens: [0.35, 18, 0.53], knit: [2, 4], sharp: 2.6, halo: [0.055, 0.055], softens: 0.4, calms: 0.45, specks: 0.3 }, guessed: ["leaves.dim", "leaves.bend"] },
  // Noise from 13 of 16 untouched originals (10 tuned, 3 kept for checking), at ISO 100 to 191: above that it is a guess. Fringes and exposure from all 16.
  redmi4: { back: [76, 151, 38, 19.7], lamp: { at: [0, 10.3], form: "two", size: 2.4, way: [1, 0] }, hdr: "menu", name: "Xiaomi Redmi Note 4", file: "IMG_date", from: "2017-01-01", pixels: 3120, long: 4208, area: 16.3, lens: 3.57, lens35: 26, f: 2, iso: [100, 2800], anyIso: true, shutter: [1 / 33, 1 / 20], holds: [[0.25, 0.002216], [0.5, 0.004432], [1, 0.008865], [2, 0.01231], [4, 0.02462], [8, 0.03], [16, 0.03232], [32, 0.04166]], catches: 0.95, read: 3, nearest: 100, readout: 32.4, flash: 1.1, meters: [0.18, 0.98],
    sizes: [[2368, 4208, "16:9", "start"], [3120, 4160, "4:3", "unsure"]],
    leaves: { fringe: [-0.3, -0.58, 1.52, 1.71], corner: 0.34, dim: 0.15 },
    jpeg: { steps: [96], most: 9, across: true, tables: [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 1, 1, 2, 2, 4, 4, 3, 2, 3, 3, 4, 6, 5, 5, 4, 4, 5, 6, 7, 9, 8, 6, 5, 6, 5, 6, 7, 6, 8, 8, 8, 9, 9, 9, 9, 10, 7, 8, 11, 9, 9, 7, 12, 9, 7, 7, 7], [1, 1, 1, 2, 2, 2, 5, 3, 3, 5, 8, 7, 6, 7, 8, 8, 8, 8, 8, 7, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8]] },
    look: { full: 2, soft: 0.49, smear: 6.4, flattens: [0.35, 10, 0.124, 0.102], calms: [1.0, 0.171, 0.06, 0], knit: [0.09, -0.12], sharp: 2.4, halo: [0.029, 0.027], specks: 0.12, color: 1.06, tint: [1, 1, 1], adapts: 0.6 },
    whole: { soft: 0.267, smear: 5.5, flattens: [0.35, 10, 0.405, 0.072], calms: [1.0, 0.087, 0.06, 0], knit: [0.55, -0.08], sharp: 3.2, halo: [0.026, 0.028], specks: 0.12, twice: 0.3 }, guessed: ["read", "leaves.dim"] },
  pixel2: { back: [69.7, 145.7, 21, 9], lamp: { at: [-10.5, 0] }, hdr: "always", night: 15, steady: 3, name: "Google Pixel 2", file: "IMG_date", from: "2017-10-19", pixels: 3024, area: 23.9, lens: 4.442, lens35: 27, f: 1.8, iso: [46, 1600], anyIso: true, shutter: [1 / 24, 1 / 15], meters: [0.212, 0.88], catches: 1.05, read: [[50, 4.2], [100, 2.95], [200, 2.4], [400, 2]], readout: 32.2, frames: 9, nearest: 100, flash: 1,
    shading: [3.94, 3.24, 2.97], // from the map inside one of its raw files
    jpeg: { tables: [[2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 2, 2, 2, 2, 2, 4, 3, 2, 2, 2, 2, 5, 4, 4, 3, 4, 6, 5, 6, 6, 6, 5, 6, 6, 6, 7, 9, 8, 6, 7, 9, 7, 6, 6, 8, 11, 8, 9, 10, 10, 10, 10, 10, 6, 8, 11, 12, 11, 10, 12, 9, 10, 10, 10], [2, 2, 2, 2, 2, 2, 5, 3, 3, 5, 10, 7, 6, 7, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10]], steps: [96], most: 9 },
    leaves: { bend: 0, fringe: [0.6, 0.4, 0, 0], corner: 1.1 },
    look: { full: 4, soft: 0.4, smear: 3, sharp: 2.9, halo: [0.04, 0.042], flattens: [0.12, 0.3, 1, 0.04], knit: [0.42, 0.1], color: 1.1, tint: [1, 1, 1], adapts: 0.72 },
    whole: { soft: 0.55, smear: 3, sharp: 6, halo: [0.035, 0.045], flattens: [0.12, 0.3, 1, 0.03], calms: [0.22, -0.12, 0.06, 0], knit: [0.95, 0.06] }, guessed: [] },
  // P20 lite, from 24 untouched originals (three more were zoomed in the phone and left out). Measured: jpeg; in 22 of 27 the table is written in the wrong order, by the phone itself.
  // By fitting: smear, flattens, calms, knit, sharp, halo, soft, leaves (fringe, corner); above ISO 640 to one photo only. Estimated: full, color, tint, adapts, flash, catches.
  p20lite: { back: [71.2, 148.6, 11, 10.6], lamp: { at: [0, 18.4] }, hdr: "menu", name: "Huawei P20 lite", file: "IMG_date", from: "2018-03-27", pixels: 3456, area: 19.3, lens: 3.81, lens35: 26, f: 2.2, iso: [50, 2500], shutter: [1 / 50, 1 / 12], holds: [[0.25, 0.006413], [0.5, 0.007852], [1, 0.01], [2, 0.02], [4, 0.03], [8, 0.03], [16, 0.04], [32, 0.05]], meters: [0.277, 0.98], catches: 0.95, read: 2.8, nearest: 80, flash: 0.9,
    jpeg: { steps: [96], most: 9, tables: [[2, 1, 1, 2, 2, 4, 5, 6, 1, 1, 1, 2, 3, 6, 6, 6, 1, 1, 2, 2, 4, 6, 7, 6, 1, 2, 2, 3, 5, 9, 8, 6, 2, 2, 4, 6, 7, 11, 10, 8, 2, 4, 6, 6, 8, 10, 11, 9, 5, 6, 8, 9, 10, 12, 12, 10, 7, 9, 10, 10, 11, 10, 10, 10], [2, 2, 2, 5, 10, 10, 10, 10, 2, 2, 3, 7, 10, 10, 10, 10, 2, 3, 6, 10, 10, 10, 10, 10, 5, 7, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10]] },
    leaves: { bend: 0.003, fringe: [0.36, 0, 0.05, 0.05], dim: 0.15, corner: 0.3 },
    look: { full: 2.2, soft: 0.35, smear: 4, flattens: [0.35, 8, 0.4, 0.06], calms: [0.35, 0.1, 0.06, 0.03], knit: [0.7, 0.05], specks: 0.12, sharp: 2.2, halo: [0.045, 0.035], color: 1.08, tint: [0.99, 1, 1.015], adapts: 0.6 },
    whole: { soft: 0.55, twice: 0.3, smear: 6.5, flattens: [0.35, 10, 0.68, 0.078], calms: [0.3, 0.12, 0.06, 0.04], knit: [0.75, 0.03], sharp: 3.2, halo: [0.055, 0.05] }, guessed: ["read", "leaves.dim", "leaves.bend"] },
  p30pro: { back: [73.4, 158, 12.9, 23], lamp: { at: [12.9, -12.3] }, hdr: "always", night: 9, steady: 3, name: "Huawei P30 Pro", file: "IMG_date", from: "2019-03-26", pixels: 2736, area: 38, lens: 5.56, lens35: 27, f: 1.6, iso: [50, 1000], shutter: [1 / 50, 1 / 25], catches: 1.45, read: 1.8, frames: 4, nearest: 100, flash: 1.1,
    sizes: [[2736, 3648, "[4:3] 10MP", "start"], [1680, 3648, "Full screen", "unsure"]],
    look: { full: 4, smear: 1.5, sharp: 1.3, color: 1.14, tint: [1.01, 1, 0.99], adapts: 0.6 }, guessed: ["read", "frames", "nearest"] },
  redmi8: { back: [76.4, 161.4, 38, 21.7], lamp: { at: [11.7, -7.7] }, hdr: "menu", night: 9, name: "Xiaomi Redmi Note 8 Pro", file: "IMG_date", from: "2019-08-29", pixels: 3472, long: 4624, area: 41, lens: 5.43, lens35: 26, f: 1.89, iso: [100, 6400], anyIso: true, shutter: [1 / 50, 1 / 16], catches: 1, read: 2, frames: 2, readout: 29.7, nearest: 100, flash: 1,
    sizes: [[3472, 4624, "4:3", "start"], [2600, 4624, "16:9", "unsure"]],
    look: { full: 2.8, smear: 1.4, sharp: 1.6, color: 1.1, tint: [1.015, 1, 0.98], adapts: 0.56 }, guessed: ["read", "frames", "nearest"] },
  iphone11: { back: [75.7, 150.9, 11.3, 27], lamp: { at: [12.1, -7], size: 4 }, hdr: "always", night: 9, steady: 3, ghost: [0.05, 0.3, 0.13], name: "iPhone 11", file: "IMG_n4", from: "2019-09-20", pixels: 3024, area: 23.9, lens: 4.25, lens35: 26, f: 1.8, iso: [20, 1000], shutter: [1 / 30, 1 / 15], holds: [[0.25, 0.008034], [0.5, 0.008264], [1, 0.009869], [2, 0.01667], [4, 0.01667], [8, 0.02], [16, 0.03333], [32, 0.03333]], catches: 1.1, read: 1.8, frames: 4, nearest: 100, flash: 1.3,
    sizes: [[3024, 4032, "4:3", "start"], [2268, 4032, "16:9", "unsure"]],
    leaves: { bend: 0.0015, dim: 0.43, dusk: 0.67 }, // measured by connect testlab on the iPhone 11 Pro
    look: { full: 4, smear: 1.1, sharp: 1.15, color: 1.14, tint: [1.01, 1, 0.98], adapts: 0.54 }, guessed: ["read", "frames", "nearest"] },
  a52: { back: [75.1, 159.9, 13, 27], lamp: { at: [17.5, 11] }, hdr: "menu", night: 9, steady: 3, name: "Samsung Galaxy A52", file: "date", from: "2021-03-26", pixels: 3468, area: 41, lens: 5.23, lens35: 25, f: 1.8, iso: [25, 800], shutter: [1 / 50, 1 / 25], catches: 1, read: 1.8, frames: 3, nearest: 100, flash: 1,
    sizes: [[3468, 4624, "3:4", "start"], [2604, 4624, "9:16", "unsure"], [2084, 4624, "Full", "unsure"]],
    leaves: { bend: 0.003, dim: 0.35, dusk: 0.5 }, // measured by connect testlab on the A52 5G
    look: { full: 3.4, smear: 1.4, sharp: 1.6, color: 1.2, tint: [1, 1, 1.005], adapts: 0.58 }, guessed: ["read", "frames", "nearest"] },
  iphone13: { back: [71.5, 146.7, 24.24, 24.24], lamp: { at: [1.9, -14.2], size: 4 }, hdr: "always", night: 9, steady: 3, ghost: [0.05, 0.3, 0.13], name: "iPhone 13", file: "IMG_n4", from: "2021-09-24", pixels: 3024, area: 35.2, lens: 5.1, lens35: 26, f: 1.6, iso: [32, 1000], shutter: [1 / 50, 1 / 30], catches: 1.15, read: 1.6, frames: 5, nearest: 150, flash: 1.2,
    look: { full: 4, smear: 1, sharp: 1.35, color: 1.12, tint: [1.01, 1, 0.98], adapts: 0.54 }, guessed: ["read", "frames", "nearest"] },
  pixel6: { back: [74.8, 158.6, 15.1, 19.6], lamp: { at: [42.8, 0] }, hdr: "always", night: 15, steady: 3, ghost: [0.05, 0.3, 0.13], name: "Google Pixel 6", file: "PXL_utc", from: "2021-10-28", pixels: 3072, long: 4080, area: 72.2, lens: 6.81, lens35: 24, f: 1.85, iso: [30, 1700], anyIso: true, shutter: [1 / 42, 1 / 24], catches: 1.1, read: 1.6, frames: 6, nearest: 160, flash: 1,
    look: { full: 4, smear: 1, sharp: 1.6, color: 1.1, tint: [1, 1, 1], adapts: 0.72 }, guessed: ["read", "frames", "nearest"] },
  s23u: { back: [78.1, 163.4, 14.2, 30.6], lamp: { at: [17, -8.6], size: 3.5 }, hdr: "always", night: 30, steady: 3, name: "Samsung Galaxy S23 Ultra", file: "date", from: "2023-02-17", pixels: 3000, area: 71.9, lens: 6.3, lens35: 23, f: 1.7, iso: [10, 1000], shutter: [1 / 25, 1 / 8], catches: 1.15, read: 1.5, frames: 6, nearest: 240, flash: 1.1,
    sizes: [[3000, 4000, "3:4", "start"], [2252, 4000, "9:16"], [2992, 2992, "1:1"], [1868, 4000, "Full"]],
    look: { full: 4.4, smear: 1.3, sharp: 1.7, color: 1.16, tint: [1.01, 1, 0.975], adapts: 0.42 }, guessed: ["read", "frames", "nearest"] },
  iphone15p: { back: [70.6, 146.6, 14.17, 33.41], lamp: { at: [18, -23.2], form: "ring", size: 5 }, hdr: "always", night: 9, steady: 3, ghost: [0.05, 0.3, 0.13], name: "iPhone 15 Pro", file: "IMG_n4", from: "2023-09-22", pixels: 4284, area: 72.6, lens: 6.765, lens35: 24, f: 1.78, iso: [25, 1600], shutter: [1 / 50, 1 / 25], catches: 1.15, read: 1.5, frames: 6, nearest: 240, flash: 1.2,
    sizes: [[4284, 5712, "24 MP", "start"], [3024, 4032, "12 MP"]],
    look: { full: 4.4, smear: 0.9, sharp: 1.25, color: 1.16, tint: [1.01, 1, 0.985], adapts: 0.56 }, guessed: ["read", "frames", "nearest"] },
};
// What was on sale by then, newest first; and what came later.
function camerasBy(time) {
  const all = Object.entries(CAMERA_PHONES).sort(([, a], [, b]) => b.from.localeCompare(a.from)), out = ([, { from }]) => new Date(from).getTime() <= time;
  return { out: all.filter(out), later: all.filter(one => !out(one)).reverse() };
}

// ---------- photo sizes ----------
// Upright, like all photos here: short side first. The sensor's long side is 4/3 of the short one unless it says `long`.
const longOf = own => own.long || Math.round(own.pixels * 4 / 3);
const sizesOf = own => own.sizes || [[own.pixels, longOf(own), ""]];
// The chosen size, or the one that phone starts with.
function sizeOf(own, id) {
  const all = sizesOf(own).map(([w, h, label, how]) => ({ id: `${h}x${w}`, w, h, label, start: how === "start", unsure: how === "unsure" }));
  return all.find(size => size.id === id) || all.find(({ start }) => start) || all[0];
}
// What of the sensor goes into it, and how many of its dots make one of the photo.
function cutOf(own, { w, h }) {
  const most = Math.min(own.pixels / w, longOf(own) / h), times = most < 1.02 ? 1 : most; // a few dots less are cut off, not squeezed in
  return { w: w * times / own.pixels, h: h * times / longOf(own), times };
}
// In full size the software works on single dots, so it needs other numbers than for the small picture shown while editing. Up to 2000 dots both are the same.
// Measured for the S7. The others get its numbers, as much stronger or weaker as their `look` says: an estimate until they are measured too.
//   soft: how far the lens blurs, in dots      twice: how much of the smoothing is done again more widely, against larger blotches
function wholeLook({ pixels, look, whole }) {
  if (whole || pixels < 2000) return whole || {};
  const { whole: s7 } = CAMERA_PHONES.s7, sharp = look.sharp / 1.35, smear = look.smear / 1.6; // what the S7 had before it was measured
  return { ...s7, smear: s7.smear * smear, sharp: s7.sharp * sharp, halo: s7.halo.map(most => most * sharp) };
}
