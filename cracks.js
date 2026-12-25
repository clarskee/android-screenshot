"use strict";

// Breaks the glass of a phone. Nothing here is a picture: cracks run outwards from where it hit the ground, bend, fork, and
// stop at the first crack in their way; shorter ones then snap across the strips in between. The glass is 0.7 mm thick and is
// seldom cut straight down, so a crack is two thin edges with a slanted wall between them, and every piece tips a little.
// Self-contained: it runs in a worker. Sizes are in millimetres.
function breakGlass(seed, W, H, amount, DOTS = 14) {
  let state = seed >>> 0;
  const random = () => { state = state + 0x6d2b79f5 | 0; let t = Math.imul(state ^ state >>> 15, 1 | state); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const some = (a, b) => a + random() * (b - a), spread = n => some(-n, n), sign = () => random() < 0.5 ? -1 : 1, clamp = (n, a, b) => n < a ? a : n > b ? b : n;
  const CELL = 6, gw = Math.ceil(W * CELL), gh = Math.ceil(H * CELL), taken = new Uint16Array(gw * gh), cracks = [], STEP = 0.16;

  // One crack, until it runs out of force, off the glass or into another one.
  function grow(x, y, way, length, { bend = 0, wander = 0.012, fork = 0, free = 1, keep = true, power = 1 } = {}) {
    const id = cracks.length + 1, points = [x, y], forks = [];
    let turn = 0, gone = 0, hit = false, last = -1;
    const mine = [];
    while (gone < length) {
      turn = turn * 0.96 + spread(wander);
      way += (turn + bend + spread(0.05)) * STEP * 2;
      if (random() < 0.035 * STEP * 2) way += spread(0.3); // a flaw in the glass
      x += Math.cos(way) * STEP; y += Math.sin(way) * STEP; gone += STEP;
      if (x < 0 || y < 0 || x >= W || y >= H) { points.push(x, y); hit = true; break; }
      const cell = (y * CELL | 0) * gw + (x * CELL | 0);
      if (cell !== last) {
        last = cell;
        if (taken[cell] && taken[cell] !== id && gone > free) { points.push(x, y); hit = true; break; }
        if (!taken[cell]) { taken[cell] = id; mine.push(cell); }
      }
      points.push(x, y);
      if (fork && random() < fork * STEP) forks.push([x, y, way + sign() * some(0.25, 0.7), (length - gone) * some(0.3, 0.8)]);
    }
    if (!keep && !hit) { for (const cell of mine) taken[cell] = 0; return null; }
    const crack = { points, power, gone };
    cracks.push(crack);
    for (const [fx, fy, fway, left] of forks) grow(fx, fy, fway, left, { wander, fork: fork * 0.5, free: 0.9, power: power * 0.8 });
    return crack;
  }

  const hits = [], more = amount > 0.4 ? Math.floor(some(0, (amount - 0.3) * 7)) : 0;
  for (let i = 0; i <= more; i++) {
    // Phones land on a corner or an edge; the other spots are stones on the ground.
    const edge = i === 0 ? random() < 0.8 : random() < 0.35, corner = edge && random() < 0.6, across = random() < 0.65;
    let x = some(0.12, 0.88) * W, y = some(0.1, 0.9) * H;
    if (corner) { x = random() < 0.5 ? some(2, 7) : W - some(2, 7); y = random() < 0.5 ? some(3, 12) : H - some(3, 12); }
    else if (edge) { if (across) x = random() < 0.5 ? some(1, 4) : W - some(1, 4); else y = random() < 0.5 ? some(1, 4) : H - some(1, 4); }
    hits.push({ x, y, force: i ? some(0.25, 0.8) : 1 });
  }
  for (const { x, y, force } of hits) {
    const reach = (14 + 95 * amount) * force, fan = spread(0.011), count = Math.round((9 + 62 * amount * force) * some(0.8, 1.2)), first = random() * 6.283, rays = [];
    const ways = Array.from({ length: count }, (_, i) => first + (i + spread(0.42)) * 6.283 / count);
    ways.sort(() => random() - 0.5);
    ways.forEach((way, i) => {
      const long = i < 3 + 13 * amount * force, r = some(0.3, 1);
      const ray = grow(x + Math.cos(way) * r, y + Math.sin(way) * r, way, long ? reach * some(0.6, 1.7) : reach * (0.05 + 0.55 * random() ** 1.8), { bend: fan * some(0.4, 1.6), wander: 0.004, fork: long ? 0.03 : 0.015, free: 1.4, power: long ? 1 : some(0.45, 0.9) });
      if (ray) rays.push(ray);
    });
    // Hairline splinters around the spot itself.
    for (let i = 0; i < 26 + 70 * amount * force; i++) { const way = random() * 6.283, r = some(0.4, 2.2); grow(x + Math.cos(way) * r, y + Math.sin(way) * r, way + spread(0.35), some(0.8, 3 + 7 * amount * force) * random() ** 0.6, { wander: 0.012, free: 0.5, power: some(0.3, 0.75) }); }
    // The strips between them bend and snap across, closer together near the spot.
    for (const { points } of rays) {
      let next = some(1.4, 3.5);
      for (let i = 2, far = 0; i < points.length - 4; i += 2) {
        far += STEP;
        if (far < next) continue;
        const px = points[i], py = points[i + 1], away = Math.hypot(px - x, py - y);
        next = far + Math.max(1.1, away * some(0.08, 0.36));
        if (random() > 0.4 + 0.5 * amount) continue;
        const side = sign(), along = Math.atan2(points[i + 3] - points[i - 1], points[i + 2] - points[i - 2]);
        grow(px, py, along + side * (Math.PI / 2 + spread(0.35)), Math.min(26, 2.5 + away * 0.95), { bend: side * 0.25 / Math.max(4, away), wander: 0.007, free: 0.45, keep: false, power: some(0.4, 0.95) });
      }
    }
  }

  // ---------- drawing: R the thin edges, G the slanted walls, B and A which way the glass faces there ----------
  const w = Math.ceil(W * DOTS), h = Math.ceil(H * DOTS), map = new Uint8Array(w * h * 4);
  for (let i = 2; i < map.length; i += 4) map[i] = map[i + 1] = 128;
  const noise = Float32Array.from({ length: 1024 }, random), soft = t => { const i = Math.floor(t), f = t - i, s = f * f * (3 - 2 * f); return noise[i & 1023] * (1 - s) + noise[i + 1 & 1023] * s; };
  const dot = (x, y, edge, wall, nx, ny) => { // spread over the four nearest dots
    x = x * DOTS - 0.5; y = y * DOTS - 0.5;
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
      const X = ix + i, Y = iy + j;
      if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
      const k = (i ? fx : 1 - fx) * (j ? fy : 1 - fy), n = (Y * w + X) * 4, e = edge * k * 255, a = wall * k * 255;
      if (e > map[n]) map[n] = Math.min(255, e);
      if (a > map[n + 1]) map[n + 1] = Math.min(255, a);
      if (e > 24 || a > 12) { map[n + 2] = 128 + 127 * nx; map[n + 3] = 128 + 127 * ny; }
    }
  };
  const draw = ({ points, power, gone }) => {
    const at = random() * 1000, slant = spread(1), glint = random() * 1000, half = 0.5 / DOTS;
    for (let i = 0, t = 0; i < points.length - 2; i += 2) {
      const x = points[i], y = points[i + 1], dx = points[i + 2] - x, dy = points[i + 3] - y, long = Math.hypot(dx, dy) || 1e-6, nx = -dy / long, ny = dx / long;
      for (let s = 0; s < long; s += half) {
        const T = t + s, fade = Math.min(1, (gone - T) / 2.2 + 0.12) * power, lean = 0.3 * clamp(slant + 1.5 * (soft(at + T * 0.11) - 0.5) + 0.5 * (soft(at + 300 + T * 0.8) - 0.5), -1, 1);
        const px = x + dx * s / long, py = y + dy * s / long, side = lean < 0 ? -1 : 1, wide = Math.abs(lean) * Math.min(1, fade * 1.3);
        const shine = soft(glint + T * 0.35) * 0.55 + soft(glint + 500 + T * 2.6) * 0.45, bright = clamp((shine - 0.32) * 1.9, 0.06, 1);
        dot(px, py, fade * (0.3 + 0.7 * bright), 0, nx * side, ny * side);
        if (wide > 0.05) {
          const other = soft(glint + 200 + T * 1.7);
          dot(px + nx * lean * wide / Math.abs(lean), py + ny * lean * wide / Math.abs(lean), fade * (0.08 + 0.6 * other * other), 0, nx * side, ny * side);
          // The wall is not smooth: fine ribs run down it, and only some of them catch the light.
          for (let q = half; q < wide; q += half) { const rib = soft(glint + 700 + T * 7 + q * 5); dot(px + nx * side * q, py + ny * side * q, 0, fade * (0.1 + 0.9 * bright * bright * rib * rib * 1.6), nx * side, ny * side); }
        }
      }
      t += long;
    }
  };
  cracks.forEach(draw);
  for (const { x, y, force } of hits) { // crushed glass where it hit
    const r = 0.4 + 1.7 * amount * force, lumpy = random() * 1000;
    for (let i = 0; i < 160 + 1300 * amount * force; i++) {
      const way = random() * 6.283, uneven = 0.25 + 1.5 * soft(lumpy + 9 + Math.cos(way) * 2.4) * soft(lumpy + 90 + Math.sin(way) * 2.4) * 2, far = r * uneven * random() ** 0.3 * Math.sqrt(-Math.log(1 - random() * 0.97)) * 0.75, px = x + Math.cos(way) * far, py = y + Math.sin(way) * far, dir = random() * 6.283, long = some(0.08, 0.5) * (1 - far / r / 3), b = random() ** 2.2;
      for (let s = 0; s < long; s += 0.5 / DOTS) dot(px + Math.cos(dir) * s, py + Math.sin(dir) * s, 0.25 + 0.75 * b, 0.25 + 0.75 * b, Math.cos(dir + 1.57), Math.sin(dir + 1.57));
    }
  }

  // ---------- the pieces: each tips its own way, so mirrored things break at the cracks ----------
  const piece = new Int32Array(gw * gh), stack = [], tips = [[0, 0]], pieces = new Uint8Array(gw * gh * 2);
  for (let n = 0; n < piece.length; n++) {
    if (piece[n] || taken[n]) continue;
    const id = tips.length;
    let size = 0;
    piece[n] = id; stack.push(n);
    while (stack.length) {
      const at = stack.pop(), x = at % gw; size++;
      for (const to of [x ? at - 1 : -1, x < gw - 1 ? at + 1 : -1, at - gw, at + gw]) if (to >= 0 && to < piece.length && !piece[to] && !taken[to]) { piece[to] = id; stack.push(to); }
    }
    const loose = clamp(1.1 - Math.log10(size / CELL / CELL + 1) * 0.42, 0.06, 1);
    tips.push(size > gw * gh * 0.45 ? [0, 0] : [spread(1) * loose, spread(1) * loose]);
  }
  for (let pass = 0; pass < 2; pass++) for (let n = 0; n < piece.length; n++) if (!piece[n]) piece[n] = piece[n - 1] || piece[n - gw] || piece[n + 1] || piece[n + gw] || 0;
  // Around the hardest hit small pieces have fallen out: those are marked 0, 0.
  const size = new Float64Array(tips.length), sumX = new Float64Array(tips.length), sumY = new Float64Array(tips.length), gone = new Uint8Array(tips.length);
  for (let n = 0; n < piece.length; n++) { const p = piece[n]; size[p]++; sumX[p] += n % gw; sumY[p] += n / gw | 0; }
  for (let p = 1; p < tips.length; p++) if (size[p] < 6 * CELL * CELL) for (const { x, y, force } of hits) if (Math.hypot(sumX[p] / size[p] / CELL - x, sumY[p] / size[p] / CELL - y) < force * (1 + 5 * amount) && random() < 0.75 * amount) gone[p] = 1;
  for (let n = 0; n < piece.length; n++) if (gone[piece[n]]) pieces[n * 2] = pieces[n * 2 + 1] = 0; else { const [a, b] = tips[piece[n]]; pieces[n * 2] = 128 + 127 * a; pieces[n * 2 + 1] = 128 + 127 * b; }
  return { map, w, h, hit: [hits[0].x, hits[0].y], pieces, pw: gw, ph: gh, count: cracks.length };
}

// Scratches: thin, nearly straight and mostly short; a few long ones. The value says how early each shows up.
function scratchGlass(seed, W, H, DOTS = 14) {
  let state = seed >>> 0;
  const random = () => { state = state + 0x6d2b79f5 | 0; let t = Math.imul(state ^ state >>> 15, 1 | state); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const some = (a, b) => a + random() * (b - a), w = Math.ceil(W * DOTS), h = Math.ceil(H * DOTS), map = new Uint8Array(w * h * 2), main = random() * 3.14;
  for (let i = 0; i < 620; i++) {
    const deep = i % 60 === 0, together = random() < 0.25 ? Math.floor(some(2, 6)) : 1; // keys and sand leave a few side by side
    let way = random() < 0.4 ? main + some(-0.35, 0.35) : random() * 6.283;
    const X = random() * W, Y = random() * H, long = deep ? some(8, 45) : 1 + 14 * random() ** 3, bend = some(-0.012, 0.012), when = random(), start = way;
    for (let k = 0; k < together; k++) {
      let x = X + Math.cos(start + 1.57) * k * some(0.15, 0.5), y = Y + Math.sin(start + 1.57) * k * some(0.15, 0.5), skip = random() * 6;
      way = start;
      for (let s = 0; s < long; s += 0.5 / DOTS) {
        way += bend * 0.5 / DOTS; x += Math.cos(way) * 0.5 / DOTS; y += Math.sin(way) * 0.5 / DOTS;
        const ends = Math.min(1, s / 1.5, (long - s) / 1.5), ix = x * DOTS | 0, iy = y * DOTS | 0;
        if (x < 0 || y < 0 || ix >= w || iy >= h || (!deep && Math.sin(s * 1.7 + skip) > 0.8)) continue;
        const n = (iy * w + ix) * 2, v = 255 * (deep ? 0.75 + 0.25 * when : 0.12 + 0.6 * when) * ends;
        if (v > map[n]) { map[n] = v; map[n + 1] = ((way % Math.PI + Math.PI) % Math.PI) / Math.PI * 255; }
      }
    }
  }
  return { map, w, h };
}
