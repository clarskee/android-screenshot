"use strict";

// The makers' own logos, from Wikimedia Commons (Samsung wordmark.svg, LG Logo.svg: the one from before 2014, Huawei wordmark.svg). One high, around 0, 0.
// Parts: whether it is the dark face on LG's disc, where it goes, the path.
const LOGOS = {
  samsung: { wide: 6.5291, parts: [
    [false, [0.01198523, 0.0, 0.0, -0.01198523, 2.934368, -0.06078904], "m 0,0 v -11.358 h 7.982 v -11.269 c 0.025,-1.007 -0.03,-2.093 -0.203,-2.962 -0.317,-2.102 -2.314,-5.681 -7.98,-5.681 -5.632,0 -7.593,3.579 -7.933,5.681 -0.143,0.869 -0.204,1.955 -0.204,2.962 v 35.593 c 0,1.259 0.085,2.637 0.352,3.68 0.387,1.897 2.068,5.638 7.743,5.638 5.957,0 7.444,-3.944 7.785,-5.638 0.224,-1.122 0.237,-3.004 0.237,-3.004 V 9.32 h 19.613 v 2.555 c 0,0 0.089,2.666 -0.149,5.154 C 25.769,31.638 13.732,36.26 -0.07,36.26 c -13.827,0 -25.62,-4.665 -27.338,-19.231 -0.155,-1.332 -0.392,-3.728 -0.392,-5.154 v -32.742 c 0,-1.426 0.046,-2.53 0.31,-5.136 1.28,-14.207 13.593,-19.243 27.365,-19.243 13.857,0 26.085,5.036 27.387,19.243 0.231,2.606 0.255,3.71 0.286,5.136 V 0 Z m -135.235,34.165 h -19.696 v -57.613 c 0.031,-1.004 0,-2.132 -0.173,-2.959 -0.411,-1.934 -2.05,-5.656 -7.484,-5.656 -5.364,0 -7.046,3.722 -7.426,5.656 -0.197,0.827 -0.222,1.955 -0.197,2.959 v 57.613 h -19.69 V -21.66 c -0.025,-1.439 0.088,-4.379 0.173,-5.149 1.359,-14.547 12.824,-19.27 27.14,-19.27 14.344,0 25.802,4.723 27.186,19.27 0.109,0.77 0.252,3.71 0.167,5.149 z m -180.97,0 -9.825,-60.876 -9.819,60.876 h -31.771 l -1.685,-77.878 h 19.464 l 0.527,72.094 13.392,-72.094 h 19.748 l 13.404,72.094 0.529,-72.094 h 19.513 l -1.742,77.878 z m -117.631,0 -14.426,-77.878 h 21.037 l 10.871,72.094 10.61,-72.094 h 20.891 l -14.366,77.878 z m 367.435,-62.701 -18.34,62.701 h -28.9 v -77.066 h 19.118 l -1.11,64.707 19.696,-64.707 h 27.717 v 77.066 h -19.243 z m -176.838,42.433 c -0.346,1.538 -0.246,3.172 -0.067,4.026 0.557,2.493 2.232,5.212 7.058,5.212 4.498,0 7.135,-2.804 7.135,-7.012 v -4.762 h 19.2 v 5.428 c 0,16.78 -15.044,19.416 -25.936,19.416 -13.718,0 -24.921,-4.522 -26.967,-17.148 -0.541,-3.436 -0.675,-6.486 0.186,-10.378 3.336,-15.743 30.743,-20.31 34.721,-30.266 0.702,-1.886 0.501,-4.291 0.143,-5.708 -0.596,-2.591 -2.339,-5.197 -7.506,-5.197 -4.846,0 -7.763,2.786 -7.763,6.985 l -0.006,7.474 h -20.666 v -5.941 c 0,-17.215 13.484,-22.409 28.007,-22.409 13.909,0 25.397,4.753 27.24,17.637 0.879,6.657 0.216,10.993 -0.137,12.626 -3.22,16.147 -32.431,21.004 -34.642,30.017 m -253.273,0.191 c -0.377,1.57 -0.289,3.227 -0.079,4.091 0.532,2.481 2.217,5.248 7.128,5.248 4.555,0 7.237,-2.831 7.237,-7.073 v -4.82 h 19.425 v 5.471 c 0,16.941 -15.274,19.641 -26.285,19.641 -13.833,0 -25.136,-4.592 -27.204,-17.309 -0.566,-3.491 -0.663,-6.562 0.155,-10.497 3.372,-15.922 31.05,-20.526 35.077,-30.601 0.754,-1.873 0.526,-4.278 0.152,-5.75 -0.639,-2.618 -2.396,-5.261 -7.606,-5.261 -4.865,0 -7.775,2.834 -7.775,7.091 l -0.027,7.494 h -20.898 v -5.955 c 0,-17.412 13.675,-22.648 28.311,-22.648 14.071,0 25.626,4.795 27.511,17.828 0.937,6.718 0.234,11.09 -0.082,12.748 -3.287,16.345 -32.823,21.186 -35.04,30.302"]] },
  lg: { wide: 2.1200, parts: [
    [false, [0.02993116, 0.0, 0.0, -0.02993116, -6.536725, 7.888506], "M 199.679,246.85 C 208.905,246.85 216.384,254.341 216.384,263.553 C 216.384,272.782 208.905,280.26 199.679,280.26 C 190.454,280.26 182.978,272.782 182.978,263.553 C 182.978,254.341 190.454,246.85 199.679,246.85"],
    [true, [0.02993116, 0.0, 0.0, -0.02993116, -6.536725, 7.888506], "M 199.006,270.894 L 199.006,256.233 L 203.658,256.233 L 203.658,257.55 L 200.351,257.55 L 200.351,270.894 L 199.006,270.894"],
    [true, [0.02993116, 0.0, 0.0, -0.02993116, -6.536725, 7.888506], "M 194.342,266.886 C 195.445,266.886 196.353,267.782 196.353,268.888 C 196.353,270 195.445,270.898 194.342,270.898 C 193.239,270.898 192.337,270 192.337,268.888 C 192.337,267.782 193.239,266.886 194.342,266.886"],
    [true, [0.02993116, 0.0, 0.0, -0.02993116, -6.536725, 7.888506], "M 200.351,277.526 C 200.168,277.531 199.851,277.531 199.679,277.531 C 191.968,277.531 185.695,271.271 185.695,263.556 C 185.695,259.825 187.153,256.31 189.786,253.673 C 192.432,251.03 195.935,249.561 199.679,249.561 C 203.415,249.561 206.923,251.03 209.567,253.673 C 212.2,256.31 213.65,259.825 213.65,263.556 L 213.65,264.195 L 203.671,264.195 L 203.671,262.897 L 212.326,262.897 C 212.326,262.871 212.32,262.728 212.32,262.699 C 211.894,256.098 206.372,250.888 199.679,250.888 C 196.299,250.888 193.103,252.2 190.714,254.587 C 188.322,256.979 186.997,260.17 186.997,263.557 C 186.997,266.941 188.322,270.126 190.714,272.517 C 193.103,274.914 196.299,276.234 199.679,276.234 C 199.829,276.234 200.185,276.226 200.351,276.223 L 200.351,277.526"],
    [false, [0.02993116, 0.0, 0.0, -0.02993116, -6.536725, 7.888506], "M 224.74,271.906 L 229.667,271.906 L 229.667,259.376 L 237.001,259.376 L 237.001,255.203 L 224.74,255.203 L 224.74,271.906"],
    [false, [0.02993116, 0.0, 0.0, -0.02993116, -6.536725, 7.888506], "M 249.591,256.866 C 248.722,255.537 247.118,254.778 245.091,254.778 C 240.742,254.778 237.913,258.244 237.913,263.573 C 237.913,268.994 241.119,272.329 246.36,272.329 C 248.478,272.329 250.272,271.772 251.644,270.708 C 253.048,269.594 253.583,268.506 253.806,266.306 L 248.634,266.306 C 248.5,267.599 247.542,268.42 246.249,268.42 C 244.267,268.42 243.104,266.573 243.104,263.506 C 243.104,260.398 244.312,258.534 246.337,258.534 C 247.966,258.534 248.878,259.419 249.257,261.424 L 246.071,261.424 L 246.071,264.933 L 253.806,264.933 L 253.806,255.203 L 249.591,255.203 L 249.591,256.866"]] },
  huawei: { wide: 6.1565, parts: [
    [false, [0.003079807, 0.0, 0.0, 0.003079807, -3.089125, -0.5066275], "m 466.89587,324.6338 c -30.31392,-6.36959 -52.80721,-17.95691 -70.51217,-36.32403 -12.04431,-12.49476 -16.07638,-21.2485 -20.61647,-44.75901 -2.96465,-88.78002 -1.96565,-131.07157 -2.34204,-240.3780532 h 72.10019 c 0.15584,73.1294222 -5.76952,155.9465432 3.99126,229.3780532 5.24889,20.4384 15.77107,32.82302 33.50874,39.43982 18.37773,6.85556 52.66728,7.95299 75.5,2.41634 18.40232,-4.46232 31.84158,-15.90639 38.13733,-32.47546 8.14069,-81.46709 5.75072,-120.38754 6.36267,-238.7587532 h 73 c 0,0 1.20016,181.3793932 -1.84499,232.7887832 -3.44905,25.51314 -9.10165,39.29984 -21.40452,52.20569 -13.41196,14.0693 -31.72745,25.17813 -52.25045,31.69129 -20.82459,6.60888 -19.9212,6.52491 -73.5,6.83253 -48.07683,0.27604 -49.20968,0.23729 -60.12951,-2.0572 z M 3.5253809,3.1727068 H 76.525381 V 135.05076 H 239.76814 c 0.17149,-43.499998 -0.17149,-88.378055 0,-131.8780532 24.16667,-0.1749907 48.59057,0.1749801 72.75724,0 V 326.05076 h -73 v -134 H 76.525381 v 134 H 3.5253809 Z M 691.51648,325.17576 c 51.2801,-113.33594 90.83919,-200.23007 146.5089,-322.0030532 25.9101,0.165256 51.8202,-0.1652667 77.7303,0 L 1063.1005,325.17576 c -27.0965,3.76163 -42.1763,0 -80.31624,0 -11.3704,-27.47028 -21.79816,-50.66553 -31.75888,-75.12221 -50.66667,-6.7e-4 -101.33333,-0.001 -152,-0.002 l -30.81864,75.12421 c -24.30227,-1.90915 -52.94182,3.49256 -76.69026,0 z M 926.52538,191.51498 C 909.27625,149.04424 893.63071,116.22197 875.33683,71.050765 l -0.9717,-2.5 -50.83975,122.909335 c 33.90527,0.0375 79.5654,2.87011 103,0.0549 z M 1019.5254,3.1727068 c 27.4263,-1.1023455 48.3688,0 77.9385,0 l 80.9499,247.3230132 c 0.2842,-0.28419 15.666,-55.73807 34.1817,-123.23084 L 1246.2606,3.1727068 c 28.7241,-0.1737271 50.7563,0.1737265 86.1723,0 L 1410.53,249.98941 1484.9531,3.1727068 h 77.1939 L 1453.8052,325.93084 c -30.0654,0.17344 -60.1309,-0.17344 -90.1963,0 -26.3699,-78.43129 -46.426,-160.255 -73.9912,-238.134885 -24.029,81.541775 -42.8766,158.248395 -65.371,238.134885 h -89.2291 z M 1703.1419,324.95324 c -57.8352,-6.09998 -99.6323,-37.89616 -116.5889,-88.69234 -6.368,-19.07627 -9.0076,-38.329 -9.0194,-65.78646 -0.01,-22.38459 1.1834,-36.22672 4.6044,-53.42368 11.5591,-58.105985 42.5604,-95.574932 98.4025,-105.883045 75.1264,-13.8678775 95.539,-7.4599285 181.9849,-7.9950082 V 60.050765 c -44.3411,2.111273 -91.4873,-3.11491 -135.5,1.03201 -27.9312,3.15253 -47.6345,15.22938 -57.4572,35.21745 -4.6241,9.409435 -7.8189,20.952815 -8.7181,31.500335 l -0.6182,7.25 h 202.2935 v 56 h -203.3006 l 0.6529,9.96282 c 2.499,38.13379 16.9663,57.81187 48.672,66.2027 58.6051,4.34943 78.56,2.56915 153.9757,2.92003 v 55.91445 c -52.3245,-2.42844 -116.2849,-1.29962 -159.3835,-1.09752 z M 1927.5254,3.1727068 h 75 V 326.05076 h -75 z"]] },
};

// What the phones look like from the front, in millimetres. Sizes from the makers' figures (LineageOS wiki, Samsung, Google, Huawei, Xiaomi).
// The Nexus and Pixel fronts are Google's own pictures (glass/front-*.js). The others are drawn: places measured in pictures of the
// phone, except on the Galaxy S4 and P9 Lite and for the S20's camera, where they are estimated. The logo's place is measured on the S III, S6 and G2, and estimated on the S4 and P9 Lite.
// size: width, height, how round the corners are; off: how far the middle of the screen is from the middle of the phone; corner: of the screen.
// Parts: kind, how far right of the middle, how far below the top, then sizes. holes: what an old foil is cut out around.
const FRONTS = (() => {
  const bar = (y, w, h = 1.4) => [0, y, w / 2 + 1, h / 2 + 0.9, 1.5], art = (name, at, size, off, holes = [], more = {}) => ({ art: { name, at }, size, off, holes, ...more });
  const nexus5 = art("nexus5", [-34.48, -65.93, 69.07, 135.56], [67.9, 135.4, 8], [-0.09, -1.88], [[0, 6.6, 2.6, 2.6, 2.6]]);
  const p9lite = { size: [72.6, 146.8, 7.5], off: [0, -0.7], paint: ["#0b0c0e"], metal: ["#8d9096", "#4c4f55"], parts: [["speaker", 0, 6.6, 11, 1.4], ["camera", -13, 6.7, 1.7], ["sensor", 12, 6.6, 0.9], ["logo", 0, 138.8, 13.5, "huawei"]], keys: [[1, 38, 19], [1, 64, 10]], holes: [bar(6.6, 11)] };
  return {
    gingerbread: art("nexuss", [-31.4, -61.05, 62.36, 121.88], [61.5, 121.9, 13], [0.11, 0.11], [bar(8.2, 14)]),
    nexus4: art("nexus4", [-34.11, -66.06, 68.37, 132.51], [68.1, 132.4, 10], [-0.04, -0.24], [bar(1.6, 15, 2)]),
    nexus5, nexus5lollipop: nexus5,
    nexus5x: art("nexus5x", [-35.55, -71.64, 71.7, 144.65], [71, 144.6, 9], [0.06, -0.72], [bar(6.1, 26, 2), bar(138.6, 26, 2)]),
    pixel2: art("pixel2", [-34.1, -71.36, 68.77, 142.84], [68, 142.8, 8], [0.03, -0.06], [bar(8.4, 26), bar(134.9, 26)]),
    pixel3: art("pixel3", [-34.06, -73.16, 68.46, 145.18], [67.9, 145.2, 9], [0.09, 0.57], [bar(5.1, 15.5), bar(140.2, 15.5)], { corner: 5 }),
    pixel6: art("pixel6", [-37.08, -78.42, 74.72, 157.78], [74.3, 157.8, 6], [-0.09, -0.46], [], { corner: 2.6, hole: [0, 3.83, 1.9] }),
    pixel8: art("pixel8", [-34.95, -74.48, 70.44, 149.14], [70, 149.1, 9], [-0.03, -0.09], [], { corner: 7, hole: [0, 3.86, 1.9] }),
    galaxyS3: {
      size: [70.6, 136.6, 13], bow: 2.6, off: [0.1, -1.9], paint: ["#141d2c", "#eceeee"], metal: ["#5b6a80", "#1d2738"], light: ["#e2e5e8", "#8f959c"],
      parts: [["speaker", 0, 5.4, 14.9, 1.9], ["logo", 0, 9.7, 17, "samsung"], ["sensor", 11, 7.6, 1.1], ["sensor", 14.2, 7.6, 1.1], ["camera", 20.8, 7.7, 1.7], ["home", 0, 129.4, 16.4, 4.4, 1.7], ["menu", -19.2, 128.6], ["back", 20.2, 128.6]],
      keys: [[-1, 36, 20], [1, 34, 10]], holes: [bar(5.4, 14.9, 2), [0, 129.4, 9.2, 3.2, 2.4]],
    },
    galaxyS4: {
      size: [69.8, 136.6, 11], bow: 1.6, off: [0, 0.2], paint: ["#0c0e12", "#eff0f0"], metal: ["#a4a9ae", "#5c6268"], light: ["#e6e8ea", "#9ba1a6"],
      parts: [["speaker", 0, 5, 16, 1.7], ["logo", 0, 9.6, 18.8, "samsung"], ["sensor", -11.6, 5.4, 1.15], ["sensor", 10, 5.4, 1.1], ["sensor", 13.4, 5.4, 1.25], ["camera", 21.9, 6.4, 1.3], ["home", 0, 130.2, 15.6, 5, 2], ["menu", -20, 130.2], ["back", 20, 130.2]],
      keys: [[-1, 33, 20], [1, 34, 10]], holes: [bar(5, 13.5, 2), [0, 130.2, 8.8, 3.4, 2.6]],
    },
    galaxyS6: {
      size: [70.5, 143.4, 10.5], off: [0, -0.3], paint: ["#0a0f1a", "#f1f2f1"], metal: ["#8f979f", "#4a525b"], light: ["#dfe2e4", "#92989d"],
      parts: [["speaker", 0, 5.4, 13.5, 1.4], ["logo", 0, 10.9, 19, "samsung"], ["camera", 16.6, 6, 1.9], ["sensor", -13.3, 6, 0.9], ["sensor", -10.4, 6, 0.9], ["home", 0, 136.2, 15.4, 5.6, 2.7], ["recent", -19.8, 136.2], ["back", 19.8, 136.2]],
      keys: [[-1, 38, 9.5], [-1, 50, 9.5], [1, 46, 10]], holes: [bar(5.4, 11.5), [0, 136.2, 8.7, 3.7, 3.4]],
    },
    galaxyS8: {
      size: [68.1, 148.9, 9.5], off: [0, -0.2], corner: 5, paint: ["#050608"], metal: ["#4b4f57", "#17191d"],
      parts: [["speaker", 0, 5.2, 9.6, 1.1], ["camera", 13.2, 5.2, 1.6], ["sensor", 18.9, 5.2, 1], ["sensor", -19.2, 5.2, 1.5]], keys: [[-1, 33, 20], [-1, 61, 9], [1, 53, 10]], holes: [bar(5.2, 9.6)],
    },
    oneui: { size: [69.1, 151.7, 9.5], off: [0, -0.1], corner: 6.5, paint: ["#040506"], metal: ["#5a5e66", "#1c1e22"], parts: [["speaker", 0, 1.9, 11, 0.6]], hole: [0, 4.2, 2], keys: [[1, 34, 20], [1, 62, 10]], holes: [] },
    galaxyS24: { size: [70.6, 147, 11], off: [0, 0], corner: 7.5, paint: ["#040405"], metal: ["#8b8d92", "#55575c"], parts: [["speaker", 0, 1.7, 18, 0.5]], hole: [0, 3.24, 1.75], keys: [[1, 30, 17], [1, 56, 10]], holes: [] },
    lgG2: {
      size: [70.9, 138.5, 10], bow: 1.3, off: [0, -2.5], paint: ["#131416"], metal: ["#c9cbce", "#3a3c40"],
      parts: [["speaker", 0, 4.6, 15.8, 2.6], ["logo", 0, 131.5, 10.2, "lg"], ["camera", -22.2, 5.1, 1.4], ["sensor", -15.4, 5, 1], ["sensor", -10.8, 5, 0.6]], holes: [bar(4.6, 15.8, 2.8)],
    },
    huawei: p9lite, huaweiDual: p9lite,
    redmi: { size: [75.4, 158.6, 9], off: [0, -1.15], corner: 4, paint: ["#08090a"], metal: ["#33363b", "#101113"], parts: [["speaker", 0, 5.5, 9.8, 1.2], ["camera", -12.9, 5.6, 1.6], ["sensor", 19.3, 5.6, 1.2]], keys: [[1, 34, 20], [1, 60, 10]], holes: [bar(5.5, 9.8)] },
    p40lite: { size: [76.3, 159.2, 9.5], off: [0, -1.7], corner: 6.5, paint: ["#050607"], metal: ["#2f6d5c", "#143a30"], parts: [["speaker", 0, 1.8, 12, 0.6]], hole: [-29.9, 4.3, 2.4], keys: [[1, 34, 20], [1, 62, 11]], holes: [] },
  };
})();

// How deep a phone is, in mm: the whole of it, its glass (with the paint on the underside) and the picture below that.
// Then how much black shows between the paint and the picture, beside it and above it, and the colour of its side (of the pale one too).
// The first is the makers' figure. The black is measured in photos of a white Galaxy S4 and S6, and like the rest estimated for the others.
// The glass of the Nexus S is curved, so its picture lies deepest.
const DEPTHS = {
  gingerbread: [10.9, 1.1, 2.2, 0.5, 0.5, "#1b1c1f"], nexus4: [9.1, 0.8, 1.3, 0.5, 0.4, "#202124"], galaxyS3: [8.6, 0.8, 1.2, 0.5, 0.25, "#33425e", "#8d97a8"],
  nexus5: [8.6, 0.7, 1.2, 0.4, 0.4, "#1d1e20"], nexus5lollipop: [8.6, 0.7, 1.2, 0.4, 0.4, "#1d1e20"], nexus5x: [7.9, 0.7, 1.2, 0.4, 0.4, "#1f2022"],
  galaxyS4: [7.9, 0.7, 1.1, 0.65, 0.3, "#a9adb2", "#b4b8bc"], galaxyS6: [6.8, 0.6, 0.9, 0.6, 0.6, "#5b6472", "#b9bec3"], lgG2: [8.9, 0.7, 1.2, 0.5, 0.4, "#2a2b2e"],
  huawei: [7.5, 0.7, 1.4, 1.1, 0.6, "#8d9096"], huaweiDual: [7.5, 0.7, 1.4, 1.1, 0.6, "#8d9096"],
  pixel2: [7.8, 0.6, 0.9, 0.3, 0.3, "#1f2022"], pixel3: [7.9, 0.6, 0.9, 0.3, 0.3, "#1f2022"], galaxyS8: [8, 0.6, 0.85, 0.3, 0.3, "#1c1d21"],
  redmi: [8.4, 0.6, 1.2, 0.4, 0.4, "#25282d"], p40lite: [8.7, 0.6, 1.2, 0.3, 0.3, "#2f5a4f"], oneui: [7.9, 0.6, 0.85, 0.2, 0.2, "#45484e"],
  pixel6: [8.9, 0.6, 0.85, 0.2, 0.2, "#17181a"], pixel8: [8.9, 0.6, 0.85, 0.2, 0.2, "#222325"], galaxyS24: [7.6, 0.6, 0.85, 0.2, 0.2, "#6f7176"],
};

// What stands out of the glass on the Samsungs with a home button: how high, in mm. The shapes are as seen on photos from low down, the heights are estimated from them.
// wall: straight up, then the bevel, the metal ring that slopes to the button itself.
const RAISED = { galaxyS3: { wall: 0.15, bevel: 0.3, side: "#2b2c2f", bar: 0.2 }, galaxyS4: { wall: 0.15, bevel: 0.35, side: "#17171a", bar: 0.25 }, galaxyS6: { wall: 0.45, bevel: 0.15, side: "#1b1b1e", bar: 0.25 } };
const slantAt = (phone, [ex, ey, ez], x, y) => { const { size, off } = FRONTS[phone]; return [(x - off[0] - ex) / ez, (y - size[1] / 2 - off[1] - ey) / ez]; }; // how far something 1 mm high is shifted, seen from the eye
const raisedKey = (phone, eye, fine) => RAISED[phone] ? slantAt(phone, eye, 0, FRONTS[phone].size[1] / 2).map(n => Math.round(n / fine)).join() : "";
// Paints those parts of a front again as they look from there. It covers what was there, so it can be done over and over.
function raiseFront(phone, canvas, other, eye) {
  const up = RAISED[phone], front = FRONTS[phone];
  if (!up) return;
  const ctx = canvas.getContext("2d"), pale = other && front.paint[1], paint = pale || front.paint[0];
  for (const [kind, x, y, a, b, r = b] of front.parts) {
    if (kind !== "home" && kind !== "speaker") continue;
    const [sx, sy] = slantAt(phone, eye, x, y), box = (z, less, fill) => { ctx.beginPath(); roundRect(ctx, x + sx * z - a / 2 + less, y + sy * z - b / 2 + less, a - 2 * less, b - 2 * less, Math.min(Math.max(r - less, 0.1), b / 2 - less)); ctx.fillStyle = fill; ctx.fill(); };
    const steps = (from, to, draw) => { const n = Math.max(1, Math.ceil(Math.hypot(sx, sy) * (to - from) / 0.06)); for (let i = 0; i <= n; i++) draw(from + (to - from) * i / n, i / n); };
    const metal = stops => { const g = ctx.createLinearGradient(x - a / 2, 0, x + a / 2, 0); for (const [at, c] of stops) g.addColorStop(at, c); return g; };
    ctx.fillStyle = paint; ctx.fillRect(x - a / 2 - 0.6, y - b / 2 - 0.6, a + 1.2, b + 1.2);
    box(0, -0.2, pale ? "rgba(70,68,64,.4)" : "#020203"); // the gap around it
    if (kind === "speaker") {
      steps(0, up.bar, z => box(z, 0, pale ? "#8b8882" : "#77736c"));
      box(up.bar, 0.05, metal([[0, "#f2f0ec"], [0.05, "#b9b5ae"], [0.5, "#c9c6c0"], [0.95, "#b3afa8"], [1, "#f2f0ec"]]));
      const holes = Math.round((a - b) / 0.92), wide = (a - b * 1.1) / 2; ctx.fillStyle = "#12110f";
      for (let i = 0; i <= holes; i++) { ctx.beginPath(); ctx.arc(x + sx * up.bar - wide + 2 * wide * i / holes, y + sy * up.bar, 0.26, 0, 7); ctx.fill(); }
      continue;
    }
    steps(0, up.wall, z => box(z, 0, up.side));
    const ring = metal([[0, "#f6f5f2"], [0.06, "#d8d6d1"], [0.14, "#86847f"], [0.5, "#aaa8a3"], [0.86, "#86847f"], [0.94, "#e4e2de"], [1, "#f6f5f2"]]);
    steps(up.wall, up.wall + up.bevel, (z, t) => box(z, 0.45 * t, ring));
    const top = up.wall + up.bevel; box(top, 0.45, "rgba(0,0,0,.45)"); box(top, 0.52, paint);
  }
}

// Paints a front, a little larger than the phone for its side buttons. `at`: where it is, seen from the middle of the screen.
function drawFront(phone, other, lit, keyless = false) {
  const front = FRONTS[phone], [w, h, round] = front.size, M = 1.5, D = 13, [canvas, ctx] = newCanvas(Math.round((w + 2 * M) * D), Math.round((h + 2 * M) * D)), pale = other && front.paint[1], bow = front.bow || 0;
  const paint = pale || front.paint[0], [bright, dim] = pale && front.light || front.metal, box = (x, y, bw, bh, r) => { ctx.beginPath(); roundRect(ctx, x - bw / 2, y - bh / 2, bw, bh, Math.min(r, bw / 2, bh / 2)); };
  const across = (x0, x1, stops) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); for (const [at, c] of stops) g.addColorStop(at, c); return g; };
  ctx.scale(canvas.width / (w + 2 * M), canvas.height / (h + 2 * M));
  ctx.translate(M + w / 2, M);
  const outline = i => { // rounded, and on some phones the short sides are bent
    const x = w / 2 - i, top = i, end = h - i, r = round - i * 0.8, b = bow;
    ctx.beginPath();
    ctx.moveTo(-x, top + b + r); ctx.quadraticCurveTo(-x + r * 0.03, top + b * 0.75 + r * 0.03, -x + r, top + b * 0.45);
    ctx.quadraticCurveTo(0, top - b * 0.45, x - r, top + b * 0.45); ctx.quadraticCurveTo(x - r * 0.03, top + b * 0.75 + r * 0.03, x, top + b + r);
    ctx.lineTo(x, end - b - r); ctx.quadraticCurveTo(x - r * 0.03, end - b * 0.75 - r * 0.03, x - r, end - b * 0.45);
    ctx.quadraticCurveTo(0, end + b * 0.45, -x + r, end - b * 0.45); ctx.quadraticCurveTo(-x + r * 0.03, end - b * 0.75 - r * 0.03, -x, end - b - r);
    ctx.closePath();
  };
  for (const [side, y, long] of !keyless && front.keys || []) { ctx.fillStyle = dim; box(side * (w / 2 - 0.1), y + long / 2, 1.5, long, 0.5); ctx.fill(); }
  outline(0); ctx.fillStyle = keyless ? paint : across(-w / 2, w / 2, [[0, dim], [0.008, bright], [0.02, dim], [0.5, bright], [0.98, dim], [0.992, bright], [1, dim]]); ctx.fill();
  if (!keyless) { outline(0.95); ctx.fillStyle = "#020203"; ctx.fill(); } // with real sides the frame is one of them
  outline(1.15); ctx.fillStyle = paint; ctx.fill();
  outline(1.4); ctx.lineWidth = 0.12; ctx.strokeStyle = pale ? "rgba(0,0,0,.16)" : "rgba(255,255,255,.13)"; ctx.stroke();
  const ink = pale ? "#a3b2c4" : "#aab6c6";
  for (const [kind, x, y, a, b, r] of front.parts) {
    if (kind === "speaker" && phone.startsWith("galaxyS") && front.light) { // a silver bar with one row of holes
      box(x, y, a + 0.5, b + 0.5, b); ctx.fillStyle = pale ? "#d9d8d4" : "#2a2c30"; ctx.fill();
      const g = ctx.createLinearGradient(0, y - b / 2, 0, y + b / 2); for (const [at, c] of pale ? [[0, "#8f8b84"], [0.25, "#b3aea6"], [0.8, "#a19c94"], [1, "#e6e4e0"]] : [[0, "#f3f1ec"], [0.3, "#c9c6bf"], [0.8, "#b4b1aa"], [1, "#f0eee9"]]) g.addColorStop(at, c);
      box(x, y, a, b, b); ctx.fillStyle = g; ctx.fill();
      const holes = Math.round((a - b) / 0.92); ctx.fillStyle = "#1a1815";
      for (let i = 0; i <= holes; i++) { ctx.beginPath(); ctx.arc(x - (a - b * 1.1) / 2 + (a - b * 1.1) * i / holes, y, 0.24, 0, 7); ctx.fill(); }
    } else if (kind === "speaker") {
      box(x, y, a + 0.3, b + 0.3, b); ctx.fillStyle = pale ? "#b9bdc0" : "#33363a"; ctx.fill();
      box(x, y, a, b, b); ctx.fillStyle = "#060607"; ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = pale ? "#7d8185" : "#4a4d52";
      if (b > 0.9) for (let j = 0, py = y - b / 2 + 0.2; py < y + b / 2; py += 0.36, j++) for (let px = x - a / 2 + (j & 1) * 0.21; px < x + a / 2; px += 0.42) ctx.fillRect(px, py, 0.2, 0.17);
      ctx.restore();
    } else if (kind === "camera") {
      const g = ctx.createRadialGradient(x - a * 0.2, y - a * 0.25, 0, x, y, a);
      for (const [at, c] of [[0, "#27324a"], [0.22, "#0b0f18"], [0.5, "#030304"], [0.62, "#22242a"], [0.7, "#0a0a0c"], [1, pale ? "#3c3f44" : "#17181b"]]) g.addColorStop(at, c);
      ctx.beginPath(); ctx.arc(x, y, a, 0, 7); ctx.fillStyle = g; ctx.fill();
      ctx.beginPath(); ctx.arc(x - a * 0.17, y - a * 0.2, a * 0.09, 0, 7); ctx.fillStyle = "#8fa3c8"; ctx.fill();
    } else if (kind === "logo") { // metal foil under the glass
      const { wide, parts } = LOGOS[b], size = a / wide, g = ctx.createLinearGradient(-wide / 2, -0.5, wide / 2, 0.5);
      for (const [at, c] of pale ? [[0, "#86827c"], [0.5, "#989590"], [1, "#827e78"]] : [[0, "#b4b8bd"], [0.35, "#d9dcdf"], [0.6, "#a9adb2"], [1, "#cdd0d4"]]) g.addColorStop(at, c);
      ctx.save(); ctx.translate(x, y); ctx.scale(size, size);
      for (const [face, matrix, d] of parts) { const path = new Path2D(); path.addPath(new Path2D(d), new DOMMatrix(matrix)); ctx.fillStyle = face ? paint : g; ctx.fill(path); }
      ctx.restore();
    } else if (kind === "sensor") {
      ctx.beginPath(); ctx.arc(x, y, a, 0, 7); ctx.fillStyle = pale ? "#46494e" : "#1d1a22"; ctx.fill();
    } else if (kind === "home") {
      box(x, y, a + 0.3, b + 0.3, r + 0.15); ctx.fillStyle = pale ? "rgba(90,85,78,.35)" : "#050506"; ctx.fill();
      const ring = ctx.createLinearGradient(x - a / 2, y - b / 2, x + a / 2, y + b / 2); for (const [at, c] of [[0, "#8b8984"], [0.2, "#f4f2ee"], [0.45, "#bdbab4"], [0.6, "#77756f"], [0.8, "#efede9"], [1, "#a9a6a0"]]) ring.addColorStop(at, c);
      box(x, y, a, b, r); ctx.fillStyle = ring; ctx.fill();
      box(x, y, a - 0.9, b - 0.9, r - 0.35); ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fill();
      box(x, y, a - 1.05, b - 1.05, r - 0.4); ctx.fillStyle = paint; ctx.fill();
      const g = ctx.createLinearGradient(0, y - b / 2, 0, y + b / 2); g.addColorStop(0, "rgba(0,0,0,.25)"); g.addColorStop(0.5, "rgba(255,255,255,.05)"); g.addColorStop(1, "rgba(255,255,255,.12)"); ctx.fillStyle = g; ctx.fill();
    } else if (lit) { // the keys beside the home button: only to be seen while their light is on
      ctx.lineWidth = 0.32; ctx.strokeStyle = ink; ctx.beginPath();
      if (kind === "menu") { ctx.strokeRect(x - 1.9, y - 1.3, 3.8, 2.4); for (const o of [-0.5, 0.2]) { ctx.moveTo(x - 1.1, y + o); ctx.lineTo(x + 1.1, y + o); } } else if (kind === "recent") { ctx.strokeRect(x - 1.7, y - 0.6, 2.6, 1.9); ctx.moveTo(x - 0.8, y - 1.3); ctx.lineTo(x + 1.7, y - 1.3); ctx.lineTo(x + 1.7, y + 0.6); } else { ctx.moveTo(x - 0.7, y - 1.4); ctx.lineTo(x - 1.9, y - 0.6); ctx.lineTo(x - 0.7, y + 0.2); ctx.moveTo(x - 1.9, y - 0.6); ctx.lineTo(x + 0.9, y - 0.6); ctx.arc(x + 0.9, y + 0.35, 0.95, -Math.PI / 2, Math.PI / 2); ctx.lineTo(x - 0.9, y + 1.3); }
      ctx.stroke();
    }
  }
  return { canvas, at: [-(w / 2 + M) - front.off[0], -(h / 2 + M) - front.off[1], w + 2 * M, h + 2 * M] };
}
