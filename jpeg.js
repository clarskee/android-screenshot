"use strict";

// Browsers can't write a JPEG with chosen compression tables or with halved colour, which is
// what Android, Messenger and Facebook all do. This baseline encoder can. It runs in workers.
function jpegEncoder() {
  const ZIGZAG = Uint8Array.of(0, 1, 8, 16, 9, 2, 3, 10, 17, 24, 32, 25, 18, 11, 4, 5, 12, 19, 26, 33, 40, 48, 41, 34, 27, 20, 13, 6, 7, 14, 21, 28,
    35, 42, 49, 56, 57, 50, 43, 36, 29, 22, 15, 23, 30, 37, 44, 51, 58, 59, 52, 45, 38, 31, 39, 46, 53, 60, 61, 54, 47, 55, 62, 63);
  // The JPEG standard's Huffman tables: how many codes of each length, then their values.
  const DC = [[[0, 1, 5, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]],
    [[0, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]]];
  const bytes = hex => hex.match(/../g).map(x => parseInt(x, 16));
  const AC = [[[0, 2, 1, 3, 3, 2, 4, 3, 5, 5, 4, 4, 0, 0, 1, 125], bytes("01020300041105122131410613516107227114328191a1082342b1c11552d1f02433627282090a161718191a25262728292a3435363738393a434445464748494a535455565758595a636465666768696a737475767778797a838485868788898a92939495969798999aa2a3a4a5a6a7a8a9aab2b3b4b5b6b7b8b9bac2c3c4c5c6c7c8c9cad2d3d4d5d6d7d8d9dae1e2e3e4e5e6e7e8e9eaf1f2f3f4f5f6f7f8f9fa")],
    [[0, 2, 1, 2, 4, 4, 3, 4, 7, 5, 4, 4, 0, 1, 2, 119], bytes("0001020311040521310612415107617113223281081442 91a1b1c109233352f0156272d10a162434e125f11718191a262728292a35363738393a434445464748494a535455565758595a636465666768696a737475767778797a82838485868788898a92939495969798999aa2a3a4a5a6a7a8a9aab2b3b4b5b6b7b8b9bac2c3c4c5c6c7c8c9cad2d3d4d5d6d7d8d9dae2e3e4e5e6e7e8e9eaf2f3f4f5f6f7f8f9fa".replace(" ", ""))]];

  function codes([counts, values]) {
    const code = new Uint16Array(256), size = new Uint8Array(256);
    let next = 0, k = 0;
    counts.forEach((count, i) => {
      for (let n = 0; n < count; n++) { code[values[k]] = next++; size[values[k++]] = i + 1; }
      next <<= 1;
    });
    return { code, size };
  }
  const dcCodes = DC.map(codes), acCodes = AC.map(codes);

  // The fast DCT by Arai, Agui and Nakajima. Its results are scaled, which the divisors undo.
  const SCALE = [1, 1.387039845, 1.306562965, 1.175875602, 1, 0.785694958, 0.541196100, 0.275899379];
  function dct(b, at, step) {
    const v0 = b[at], v1 = b[at + step], v2 = b[at + 2 * step], v3 = b[at + 3 * step];
    const v4 = b[at + 4 * step], v5 = b[at + 5 * step], v6 = b[at + 6 * step], v7 = b[at + 7 * step];
    const s0 = v0 + v7, d0 = v0 - v7, s1 = v1 + v6, d1 = v1 - v6, s2 = v2 + v5, d2 = v2 - v5, s3 = v3 + v4, d3 = v3 - v4;
    const e0 = s0 + s3, e3 = s0 - s3, e1 = s1 + s2, e2 = s1 - s2;
    b[at] = e0 + e1;
    b[at + 4 * step] = e0 - e1;
    const z1 = (e2 + e3) * 0.707106781;
    b[at + 2 * step] = e3 + z1;
    b[at + 6 * step] = e3 - z1;
    const o0 = d3 + d2, o1 = d2 + d1, o2 = d1 + d0;
    const z5 = (o0 - o2) * 0.382683433, z2 = 0.541196100 * o0 + z5, z4 = 1.306562965 * o2 + z5, z3 = o1 * 0.707106781;
    const z11 = d0 + z3, z13 = d0 - z3;
    b[at + 5 * step] = z13 + z2;
    b[at + 3 * step] = z13 - z2;
    b[at + step] = z11 + z4;
    b[at + 7 * step] = z11 - z4;
  }

  // rgba: pixels, luma and chroma: 64 divisors each, in zigzag order. Colour is halved both ways, or with `across` only from side to side, or, if that is "down", only from top to bottom.
  // exif: what the camera wrote about the photo, instead of the usual few bytes at the start.
  return function encode({ rgba, width, height, luma, chroma, across = false, exif = null }) {
    const upright = across === "down", beside = upright ? 0 : 1, down = across && !upright ? 0 : 1, part2 = across ? 2 : 4, wide = upright ? 8 : 16, tall = down ? 16 : 8, W = Math.ceil(width / wide) * wide, H = Math.ceil(height / 16) * 16, w2 = W >> beside;
    // One row of blocks at a time: a photo of 24 million dots would need 150 MB otherwise.
    const Y = new Float32Array(W * tall), Cb = new Float32Array(w2 * 8), Cr = new Float32Array(w2 * 8);
    const read = top => {
      Cb.fill(0); Cr.fill(0);
      for (let y = 0, p = 0; y < tall; y++) {
        const row = Math.min(top + y, height - 1) * width;
        for (let x = 0; x < W; x++, p++) {
        const i = (row + (x < width ? x : width - 1)) * 4, r = rgba[i], g = rgba[i + 1], b = rgba[i + 2];
        const c = (y >> down) * w2 + (x >> beside);
        Y[p] = (0.299 * r + 0.587 * g + 0.114 * b + 0.5 | 0) - 128;
        Cb[c] += (-0.168735892 * r - 0.331264108 * g + 0.5 * b) / part2;
        Cr[c] += (0.5 * r - 0.418687589 * g - 0.081312411 * b) / part2;
        }
      }
    };

    let out = new Uint8Array(W * H / 4 + 4096), n = 0;
    const word = v => { out[n++] = v >> 8; out[n++] = v & 255; };
    const add = list => { out.set(list, n); n += list.length; };
    word(0xffd8);
    if (exif) { word(0xffe1); word(exif.length + 2); add(exif); }
    else { word(0xffe0); word(16); add([74, 70, 73, 70, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]); }
    [luma, chroma].forEach((table, i) => { word(0xffdb); word(67); add([i]); add(table); });
    word(0xffc0); word(17); add([8]); word(height); word(width); add([3, 1, upright ? 0x12 : across ? 0x21 : 0x22, 0, 2, 0x11, 1, 3, 0x11, 1]);
    [0, 1].forEach(i => [DC, AC].forEach((tables, kind) => {
      const [counts, values] = tables[i];
      word(0xffc4); word(19 + values.length); add([kind << 4 | i]); add(counts); add(values);
    }));
    word(0xffda); word(12); add([3, 1, 0, 2, 0x11, 3, 0x11, 0, 63, 0]);

    const divisors = [luma, chroma].map(table => Float32Array.from(ZIGZAG, (at, k) => 1 / (table[k] * SCALE[at >> 3] * SCALE[at & 7] * 8))); // in zigzag order
    // Up to 27 bits at a time go in; whole bytes leave two at a time, or one by one where a 255 needs its zero.
    let bits = 0, held = 0;
    function put(value, size) {
      if (held + size > 31) { const some = held + size - 31; put(value >>> some, size - some); value &= (1 << some) - 1; size = some; }
      bits = bits << size | value;
      held += size;
      while (held >= 8) {
        held -= 8;
        const byte = bits >>> held & 255;
        out[n++] = byte;
        if (byte === 255) out[n++] = 0;
      }
      bits &= (1 << held) - 1;
    }
    const block = new Float32Array(64), last = [0, 0, 0];
    function code(plane, stride, left, top, kind, part) {
      const from = top * stride + left, first = plane[from], divide = divisors[kind], dc = dcCodes[kind], ac = acCodes[kind];
      let flat = true;
      for (let y = 0, k = 0, at = from; y < 8; y++, at += stride - 8) for (let x = 0; x < 8; x++) { const v = plane[at++]; block[k++] = v; if (v !== first) flat = false; }
      if (flat) block[0] = first * 64; // one colour: nothing to transform
      else {
        for (let i = 0; i < 64; i += 8) dct(block, i, 1);
        for (let i = 0; i < 8; i++) dct(block, i, 8);
      }
      const exact0 = block[0] * divide[0], now = exact0 < 0 ? -Math.floor(0.5 - exact0) : Math.floor(exact0 + 0.5), step = now - last[part];
      last[part] = now;
      const size0 = step ? 32 - Math.clz32(Math.abs(step)) : 0;
      put(dc.code[size0], dc.size[size0]);
      if (size0) put(step < 0 ? step + (1 << size0) - 1 : step, size0);
      let run = 0;
      if (flat) run = 63;
      else for (let k = 1; k < 64; k++) {
        const exact = block[ZIGZAG[k]] * divide[k];
        if (exact < 0.5 && exact > -0.5) { run++; continue; }
        const v = exact < 0 ? -((0.5 - exact) | 0) : (exact + 0.5) | 0, size = 32 - Math.clz32(v < 0 ? -v : v);
        for (; run > 15; run -= 16) put(ac.code[0xf0], ac.size[0xf0]);
        put(ac.code[run << 4 | size] << size | (v < 0 ? v + (1 << size) - 1 : v), ac.size[run << 4 | size] + size);
        run = 0;
      }
      if (run) put(ac.code[0], ac.size[0]);
    }
    for (let y = 0; y < H; y += tall) {
      if (out.length - n < W * 64) { const more = new Uint8Array(out.length * 2 + W * 64); more.set(out); out = more; }
      read(y);
      for (let x = 0; x < W; x += wide) {
        for (let y2 = 0; y2 < tall; y2 += 8) for (let x2 = 0; x2 < wide; x2 += 8) code(Y, W, x + x2, y2, 0, 0);
        code(Cb, w2, x >> beside, 0, 1, 1); code(Cr, w2, x >> beside, 0, 1, 2);
      }
    }
    if (held) put((1 << 8 - held) - 1, 8 - held);
    word(0xffd9);
    return out.slice(0, n);
  };
}

// ---------- compression tables, in zigzag order ----------

const STANDARD = [
  [16, 11, 12, 14, 12, 10, 16, 14, 13, 14, 18, 17, 16, 19, 24, 40, 26, 24, 22, 22, 24, 49, 35, 37, 29, 40, 58, 51, 61, 60, 57, 51,
    56, 55, 64, 72, 92, 78, 64, 68, 87, 69, 55, 56, 80, 109, 81, 87, 95, 98, 103, 104, 103, 62, 77, 113, 121, 112, 100, 120, 92, 101, 103, 99],
  [17, 18, 18, 24, 21, 24, 47, 26, 26, 47, 99, 66, 56, 66, ...Array(50).fill(99)],
];
// Quality 1 to 100, the way libjpeg counts it. Android's own encoder is libjpeg too.
function qualityTables(quality) {
  const scale = quality < 50 ? 5000 / quality : 200 - 2 * quality;
  return STANDARD.map(table => table.map(v => Math.min(255, Math.max(1, Math.floor((v * scale + 50) / 100)))));
}
// Read from pictures saved from Facebook in December 2025 and January 2026.
// (The last colour number is really 267, more than a plain JPEG can hold.)
const FACEBOOK_TABLES = [
  [9, 8, 8, 16, 11, 16, 16, 15, 15, 16, 23, 17, 18, 17, 23, 24, 24, 20, 20, 24, 24, 26, 22, 24, 23, 24, 22, 26, 27, 28, 27, 29,
    29, 27, 28, 27, 28, 26, 31, 32, 31, 26, 28, 29, 31, 34, 34, 31, 29, 32, 38, 38, 38, 32, 38, 35, 35, 38, 42, 38, 42, 37, 37, 30],
  [8, 7, 7, 14, 10, 14, 12, 13, 13, 12, 19, 13, 15, 13, 19, 17, 17, 14, 14, 17, 17, 20, 15, 16, 15, 16, 15, 20, 22, 19, 18, 19,
    19, 18, 19, 22, 20, 18, 17, 15, 17, 18, 20, 21, 19, 22, 22, 19, 21, 22, 17, 19, 17, 22, 21, 22, 22, 21, 32, 35, 32, 32, 32, 255],
];

// ---------- running it ----------

const encoders = [];
let jobs = 0, encodeHere;

function startEncoder() {
  const source = `const encode = (${jpegEncoder})(); onmessage = e => { const file = encode(e.data); postMessage(file, [file.buffer]); };`;
  const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
  const worker = new Worker(url), waiting = [];
  worker.onmessage = e => waiting.shift().resolve(e.data);
  worker.onerror = e => {
    e.preventDefault();
    worker.broken = true;
    for (const { reject } of waiting.splice(0)) reject(new Error("The picture couldn't be compressed."));
  };
  return { worker, waiting };
}

async function encodeJpeg(canvas, [luma, chroma], across = false, exif = null) {
  const { width, height } = canvas; // or pixels: { width, height, data }
  const data = canvas.getContext ? canvas.getContext("2d").getImageData(0, 0, width, height).data : canvas.again ? canvas.data.slice() : canvas.data;
  const job = { rgba: data, width, height, luma, chroma, across, exif };
  let file;
  try {
    const i = jobs++ % (ios ? 1 : Math.min(4, navigator.hardwareConcurrency || 2));
    if (!encoders[i] || encoders[i].worker.broken) encoders[i] = startEncoder();
    const { worker, waiting } = encoders[i];
    file = await new Promise((resolve, reject) => {
      waiting.push({ resolve, reject });
      worker.postMessage(job, [data.buffer]); // handed over, not copied
    });
  } catch { // no workers here
    encodeHere ||= jpegEncoder();
    if (!job.rgba.length && !canvas.getContext) throw new Error("The picture couldn't be compressed.");
    if (!job.rgba.length) job.rgba = canvas.getContext("2d").getImageData(0, 0, width, height).data;
    file = encodeHere(job);
  }
  return new Blob([file], { type: "image/jpeg" });
}

// ---------- what Messenger and Facebook do to a picture ----------

// From Messenger's code (2016): the longest side is the sender's screen, from 960 to 2048 pixels,
// and larger pictures get a lower quality. Later versions still cut screenshots to 2048.
function messengerPass(screen) {
  const limit = Math.min(2048, Math.max(960, screen));
  return { app: "messenger", limit, quality: Math.floor(85 - (limit - 960) / 64) };
}

// 960 pixels in the 2013 app; 960, or 2048 in high quality, measured in 2016; 2048 now.
// The quality of 75 is a published average. When the current table came in isn't known.
function facebookPass(time, roll) {
  const year = new Date(time).getFullYear();
  if (year < 2018) return { app: "facebook", limit: year < 2014 || roll < 0.5 ? 960 : 2048, quality: 75 };
  return { app: "facebook", limit: 2048 };
}

const SCREENS = [1280, 1920, 1920, 2048]; // other people's phones

// rolls: random numbers from 0 to 1 that belong to the screenshot, so it stays the same.
// trips: how many times it was sent on. From four on, it went through somebody's old phone.
function passesFor(trips, screen, time, rolls) {
  const passes = trips ? [messengerPass(screen)] : [];
  for (let i = 1; i < trips; i++) {
    const roll = rolls[i % rolls.length];
    passes.push(i % 2 ? facebookPass(time, roll) : messengerPass(SCREENS[Math.floor(roll * SCREENS.length)]));
  }
  if (trips > 3) passes[2] = messengerPass(960);
  return passes;
}

// The photo's own life before the screenshot.
function photoPasses(time, rolls) {
  const passes = [messengerPass(rolls[0] < 0.4 ? 960 : 1280), facebookPass(time, rolls[1]), messengerPass(960)];
  return passes.slice(0, 1 + Math.floor(rolls[2] * 3));
}

// Sends a canvas through the passes. Gives the last file.
async function passAround(canvas, passes) {
  let picture = canvas, blob;
  for (const { limit, quality } of passes) {
    const scale = Math.min(1, limit / Math.max(picture.width, picture.height));
    const next = document.createElement("canvas");
    next.width = Math.max(1, Math.round(picture.width * scale));
    next.height = Math.max(1, Math.round(picture.height * scale));
    const ctx = next.getContext("2d", { willReadFrequently: true });
    ctx.imageSmoothingQuality = "high";
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, next.width, next.height);
    ctx.drawImage(picture, 0, 0, next.width, next.height);
    if (picture !== canvas) picture.close();
    blob = await encodeJpeg(next, quality ? qualityTables(quality) : FACEBOOK_TABLES);
    next.width = next.height = 0;
    picture = await createImageBitmap(blob);
  }
  return { blob, picture };
}
