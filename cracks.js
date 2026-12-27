"use strict";

// Breaks the glass of a phone. Nothing here is a picture, but the ways it breaks were studied in photos of real broken phones:
// a dense fan of rays from an edge or a corner that bend together, short rungs between them, a burst of white needles and
// powder where it hit, long lone arcs, and in the worst case a whole field of hatching. A crack is a slanted wall inside the
// glass, so it is a ribbon that swells and thins out. It blocks the picture; how rough it is says how white it looks in the light.
// Self-contained: it runs in a worker. Sizes are in millimetres.
// `how`, as JSON: the kind of blow, and the places it hit, where somebody chose them.
function breakGlass(seed, W, H, amount, how = "", DOTS = 14) {
  let state = seed >>> 0;
  const random = () => { state = state + 0x6d2b79f5 | 0; let t = Math.imul(state ^ state >>> 15, 1 | state); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const some = (a, b) => a + random() * (b - a), spread = n => some(-n, n), sign = () => random() < 0.5 ? -1 : 1, hypot = (a, b) => Math.sqrt(a * a + b * b), clamp = (n, a, b) => n < a ? a : n > b ? b : n;
  const CELL = 6, gw = Math.ceil(W * CELL), gh = Math.ceil(H * CELL), taken = new Uint16Array(gw * gh), cracks = [], STEP = 0.16;
  const noise = Float32Array.from({ length: 1024 }, random), soft = t => { const i = Math.floor(t), f = t - i, s = f * f * (3 - 2 * f); return noise[i & 1023] * (1 - s) + noise[i + 1 & 1023] * s; };
  // Neighbouring cracks feel the same strain in the glass, so they bend together.
  const strain = (x, y) => { const X = x / 26 + 40, Y = y / 26 + 40, i = Math.floor(X), j = Math.floor(Y), f = X - i, g = Y - j, s = f * f * (3 - 2 * f), t = g * g * (3 - 2 * g), n = (a, b) => noise[a * 37 + b * 101 & 1023]; return (n(i, j) * (1 - s) + n(i + 1, j) * s) * (1 - t) + (n(i, j + 1) * (1 - s) + n(i + 1, j + 1) * s) * t - 0.5; };

  // One crack, until it runs out of force, off the glass or into another one.
  function grow(x, y, way, length, { bend = 0, follow = 0.07, wander = 0.004, fork = 0, free = 1, keep = true, power = 1, rough = 0.5, wedge = 0 } = {}) {
    const id = cracks.length + 1, points = [x, y], forks = [], mine = [];
    let turn = 0, gone = 0, hit = false, last = -1;
    while (gone < length) {
      turn = turn * 0.97 + spread(wander);
      way += (turn + bend + follow * strain(x, y) * Math.min(1, gone / 18)) * STEP;
      if (random() < 0.09 * STEP) way += spread(0.45); // a flaw in the glass
      x += Math.cos(way) * STEP; y += Math.sin(way) * STEP; gone += STEP;
      if (x < 0 || y < 0 || x >= W || y >= H) { points.push(x, y); hit = true; break; }
      const cell = (y * CELL | 0) * gw + (x * CELL | 0);
      if (cell !== last) {
        last = cell;
        if (taken[cell] && taken[cell] !== id && gone > free) { points.push(x, y); hit = true; break; }
        if (!taken[cell]) { taken[cell] = id; mine.push(cell); }
      }
      points.push(x, y);
      if (fork && random() < fork * STEP) forks.push([x, y, way, length - gone]);
    }
    if (!keep && !hit) { for (const cell of mine) taken[cell] = 0; return null; }
    const crack = { points, power, gone, hit, rough, wedge, way };
    cracks.push(crack);
    for (const [fx, fy, fway, left] of forks) {
      const side = sign();
      if (random() < 0.45) grow(fx, fy, fway + side * some(0.3, 0.7), some(2, 9), { bend: -side * some(0.12, 0.4), follow: 0, free: 0.7, keep: false, power: power * 0.8, rough, wedge: 1 }); // a sliver: it curves back
      else grow(fx, fy, fway + side * some(0.2, 0.6), left * some(0.25, 0.8), { fork: fork * 0.6, free: 0.9, power: power * 0.8, rough, wedge: 1 });
    }
    return crack;
  }

  // Short cracks across the strip between two rays. They often go on in the next strip, a little further along.
  function rungs(rays, x, y, reach, dense) {
    for (const { points } of rays) {
      let next = some(1, 2.6);
      for (let i = 4, far = 0; i < points.length - 4; i += 2) {
        far += STEP;
        if (far < next) continue;
        const px = points[i], py = points[i + 1], away = hypot(px - x, py - y);
        next = far + Math.max(0.9, away * some(0.05, 0.2));
        if (random() > dense * Math.exp(-away / reach)) { next += away * 0.1; continue; }
        let side = sign(), way = Math.atan2(points[i + 3] - points[i - 1], points[i + 2] - points[i - 2]) + side * (Math.PI / 2 + spread(0.4)), ax = px, ay = py;
        for (let n = 0; n < 5; n++) {
          const rung = grow(ax, ay, way, Math.min(14, 1.6 + away * 0.5), { bend: side / Math.max(5, away) * some(0, 1.6), follow: 0, wander: 0.012, free: 0.4, keep: false, power: some(0.45, 0.95), rough: some(0.3, 0.9) });
          if (!rung || random() < 0.35) break;
          const p = rung.points, slip = spread(0.5), along = rung.way + Math.PI / 2;
          ax = p[p.length - 2] + Math.cos(rung.way) * 0.2 + Math.cos(along) * slip; ay = p[p.length - 1] + Math.sin(rung.way) * 0.2 + Math.sin(along) * slip; way = rung.way + spread(0.35);
          if (ax < 0 || ay < 0 || ax >= W || ay >= H) break;
        }
      }
    }
  }

  // ---------- where it hit, and how ----------
  const { kind: asked, hits: placed } = how ? JSON.parse(how) : {}, needles = [], hits = [], chance = random(), kind = asked || (chance < 0.36 ? "corner" : chance < 0.68 ? "edge" : chance < 0.84 || amount < 0.55 ? "stones" : "shattered");
  const cornerHit = () => [random() < 0.5 ? some(1, 4) : W - some(1, 4), random() < 0.5 ? some(1.5, 7) : H - some(1.5, 7)], sideHit = () => random() < 0.75 ? [random() < 0.5 ? some(0.6, 2.5) : W - some(0.6, 2.5), some(0.12, 0.88) * H] : [some(0.2, 0.8) * W, random() < 0.5 ? some(0.6, 2.5) : H - some(0.6, 2.5)];
  if (kind === "stones") { // face down on gravel: a crooked row of stars
    const n = Math.round(1 + amount * some(1.5, 5)); let x = some(0.25, 0.75) * W, y = some(0.1, 0.35) * H;
    for (let i = 0; i < n; i++) { hits.push({ x, y, force: i ? some(0.35, 0.9) : 0.9, star: true }); x = clamp(x + spread(0.22) * W, 4, W - 4); y += some(0.07, 0.24) * H; if (y > H - 5) break; }
  } else {
    const [x, y] = kind === "corner" ? cornerHit() : sideHit();
    hits.push({ x, y, force: 1 });
    for (let i = 0, more = Math.floor(some(0, amount * 3.2)); i < more; i++) { const inner = random() < 0.35, [x2, y2] = inner ? [some(0.15, 0.85) * W, some(0.1, 0.9) * H] : random() < 0.5 ? cornerHit() : sideHit(); hits.push({ x: x2, y: y2, force: some(0.2, 0.7), star: inner }); }
  }
  if (placed) hits.splice(0, hits.length, ...placed.map(([x, y, force, star]) => ({ x, y, force, star })));
  for (const { x, y, force, star } of hits) {
    const roots = random() < 0.5 ? some(1.6, 3) : 1, inward = Math.atan2(H / 2 - y, W / 2 - x), reach = (12 + 85 * amount) * force, count = Math.round((star ? 11 + 20 * amount * force : 16 + 66 * amount * force) * some(0.8, 1.25)), rays = [], open = star ? Math.PI : Math.min(x, W - x) < 8 && Math.min(y, H - y) < 8 ? 1.05 : 1.6, clump = random() * 900;
    const ways = Array.from({ length: count }, (_, i) => { const t = (i + spread(0.4)) / count * 2 - 1; return (star ? clump : inward + (open > 1.5 ? Math.abs(Math.sin(inward)) > Math.abs(Math.cos(inward)) && Math.min(y, H - y) < 4 ? Math.sign(Math.sin(inward)) * Math.PI / 2 - inward : Math.min(x, W - x) < 4 ? (Math.cos(inward) > 0 ? 0 : Math.PI) - inward : 0 : 0)) + t * open + 0.5 * (soft(clump + t * 4) - 0.5); });
    ways.sort(() => random() - 0.5);
    ways.forEach((way, i) => {
      const long = i < 2 + (star ? 4 : 17) * amount * force + 2 * force, r = some(0.2, 0.9);
      const ray = grow(clamp(x + Math.cos(way) * r, 0, W - 0.01), clamp(y + Math.sin(way) * r, 0, H - 0.01), way, long ? reach * some(0.7, 1.8) : reach * (star ? 0.05 + 0.3 * random() ** 2 : 0.15 + 0.7 * random() ** 1.3), { fork: (long ? 0.05 : 0.02) * roots, free: 1.6, power: long ? 1 : some(0.45, 0.9), rough: some(0.25, 0.8) });
      if (ray) rays.push(ray);
    });
    rungs(rays, x, y, star ? 5 + 10 * amount : 12 + 50 * amount * force, 0.6 + 0.6 * amount);
    if (star) for (let i = 0, n = Math.round(some(1, 2 + 4 * amount)); i < n; i++) { // rings around a stone, never whole
      const r = some(1.4, 3.4) * (1 + i * 0.7) * (0.5 + force * 0.6), a = random() * 6.283, way = sign();
      grow(clamp(x + Math.cos(a) * r, 0, W - 0.01), clamp(y + Math.sin(a) * r, 0, H - 0.01), a + way * 1.57, r * some(1.2, 5), { bend: way / r * some(0.8, 1.05), follow: 0, free: 99, power: some(0.5, 1), rough: 0.7 });
    }
    // The white burst of needles.
    const burst = (0.8 + 2.6 * amount) * (0.45 + 0.75 * force), way0 = random() * 900;
    for (let i = 0, n = 70 + 330 * amount * force; i < n; i++) {
      const way = random() * 6.283, r = burst * 0.7 * random() ** 1.2, long = burst * (0.15 + 1.9 * random() ** 3 * (0.3 + 1.4 * soft(way0 + way * 2.2))), a = way + spread(0.16);
      needles.push([x + Math.cos(way) * r, y + Math.sin(way) * r, a, long, some(0.03, 0.085), some(0.5, 1)]);
    }
  }
  if (kind === "shattered") { // the whole glass gave way: hatching that streams away from the hit
    const { x, y } = hits[0], cx = some(0.3, 0.7) * W, cy = clamp(y + spread(0.3) * H, 0.2 * H, 0.8 * H), wide = some(0.3, 0.5) * W, tall = some(0.18, 0.34) * H, tilt = spread(0.5);
    for (let i = 0, n = 520 * amount; i < n; i++) {
      const a = random() * 6.283, r = Math.sqrt(random()) * 1.15, u = Math.cos(a) * r * wide, v = Math.sin(a) * r * tall, px = cx + u * Math.cos(tilt) - v * Math.sin(tilt), py = cy + u * Math.sin(tilt) + v * Math.cos(tilt);
      if (px < 0 || py < 0 || px >= W || py >= H) continue;
      grow(px, py, Math.atan2(py - y, px - x) + 1.2 * strain(px * 0.7, py * 0.7) + spread(0.14), some(3, 16), { free: 0.3, power: some(0.12, 0.55) * (random() < 0.12 ? 1.5 : 1), rough: some(0.6, 1), fork: 0.12 });
    }
  }
  for (let i = 0, n = some(0, 1 + 3 * amount); i < n; i++) { const [x, y] = sideHit(); grow(x, y, Math.atan2(H / 2 - y, W / 2 - x) + spread(1), some(15, 60), { follow: 0.1, fork: 0.02, power: some(0.35, 0.7), rough: 0.25 }); } // lone long arcs
  // Along a hard-pressed crack the glass is ground to crumbs.
  for (const crack of cracks.slice()) if (crack.power > 0.75 && crack.gone > 10 && random() < 0.4 * amount) {
    const p = crack.points, n = p.length / 2, from = Math.floor(some(0, 0.6) * n), long = Math.floor(some(4, 14) / STEP);
    for (let i = from; i < Math.min(n, from + long); i++) if (random() < 0.75 * soft(i * 0.06 + from)) needles.push([p[i * 2] + spread(0.45), p[i * 2 + 1] + spread(0.45), random() * 6.283, some(0.2, 1.3), some(0.02, 0.07), some(0.3, 0.9)]);
  }

  // Strong cracks are braided: a second strand leaves, runs beside and comes back, with a sliver of loose glass between them.
  const slivers = [];
  for (const { points, power, gone } of cracks) {
    if (power < 0.6 || gone < 12) continue;
    const n = points.length / 2 - 1;
    for (let i = Math.floor(some(3, 40)); i < n - 8;) {
      const long = Math.min(n - i - 1, Math.floor(some(1.2, 3 + 7 * power * random()) / STEP));
      if (long > 6 && random() < 0.25 + 0.45 * amount) slivers.push({ points, from: i, long, wide: sign() * Math.min(0.75, long * STEP * some(0.05, 0.16)), lop: some(0.6, 1.7), dark: random() < 0.5, shine: random() ** 1.5, turn: sign(), power });
      i += long + Math.floor(some(2, 45) / (0.4 + amount));
    }
  }

  // ---------- drawing: R how much of the picture is blocked, G how white it is in the light, B and A which way it faces ----------
  const w = Math.ceil(W * DOTS), h = Math.ceil(H * DOTS), map = new Uint8Array(w * h * 4), nw = Math.ceil(W), nh = Math.ceil(H), near = new Uint8Array(nw * nh);
  new Uint32Array(map.buffer).fill(0x80800000); // facing nowhere
  // A short piece of ribbon between two points, with clean edges. The widths are half widths in dots.
  const ribbon = (x0, y0, x1, y1, r0, r1, block, white, nx, ny, clear) => {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1e-6, l = Math.sqrt(l2), most = Math.max(r0, r1) + 1;
    const X0 = Math.max(0, Math.floor(Math.min(x0, x1) - most)), X1 = Math.min(w - 1, Math.ceil(Math.max(x0, x1) + most)), Y0 = Math.max(0, Math.floor(Math.min(y0, y1) - most)), Y1 = Math.min(h - 1, Math.ceil(Math.max(y0, y1) + most));
    if (X1 < X0 || Y1 < Y0) return;
    for (let Y = Y0 / DOTS | 0; Y <= Y1 / DOTS; Y++) for (let X = X0 / DOTS | 0; X <= X1 / DOTS; X++) near[Y * nw + X] = 255;
    for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
      const px = X - x0, py = Y - y0, t = clamp((px * dx + py * dy) / l2, 0, 1), d = hypot(px - dx * t, py - dy * t), r = r0 + (r1 - r0) * t, k = clamp(r - d + 0.5, 0, 1) * Math.min(1, r * 2 + 0.15);
      if (k <= 0) continue;
      const u = (px * dy - py * dx) / l / Math.max(r, 0.5), rim = Math.min(1, Math.abs(u) ** 2 + clear), n = (Y * w + X) * 4, e = 255 * k * block * (0.35 + 0.65 * rim), s = 255 * k * white * clamp(0.62 + 0.55 * u, 0.12, 1);
      if (s > map[n + 1]) map[n + 1] = s;
      if (e > map[n]) { map[n] = e; map[n + 2] = 128 + 127 * nx; map[n + 3] = 128 + 127 * ny; }
    }
  };
  for (const { points, power, gone, hit, rough, wedge } of cracks) {
    const at = random() * 1000, side = sign(), wideAt = T => {
      const end = hit ? 1 : Math.min(1, (gone - T) / Math.min(9, gone * 0.7)), swell = Math.max(0, soft(at + T * 0.22) - 0.5) * 2, knot = Math.max(0, soft(at + 400 + T * 0.9) - 0.72) * 3.5;
      return (0.03 + power * (0.042 + 0.13 * swell * swell + 0.13 * knot * knot) + wedge * 0.14 * Math.exp(-T / 0.8)) * (0.3 + 0.7 * end);
    };
    let T = 0, r0 = wideAt(0) * DOTS;
    for (let i = 0; i < points.length - 2; i += 2) {
      const dx = points[i + 2] - points[i], dy = points[i + 3] - points[i + 1], l = hypot(dx, dy) || 1e-6;
      T += l;
      const r1 = wideAt(T) * DOTS, catches = clamp((soft(at + 200 + T * 0.3) * 0.6 + soft(at + 600 + T * 1.9) * 0.5 - 0.42) * 2.6, 0, 1), block = clamp(0.6 + 0.9 * soft(at + 800 + T * 0.45), 0, 1) * (hit ? 1 : clamp((gone - T) / 5 + 0.25, 0, 1)), turn = side * (soft(at + 100 + T * 0.12) < 0.35 ? -1 : 1);
      ribbon(points[i] * DOTS - 0.5, points[i + 1] * DOTS - 0.5, points[i + 2] * DOTS - 0.5, points[i + 3] * DOTS - 0.5, r0, r1, block, (0.14 + 0.86 * catches) * (0.5 + 0.5 * rough) * (0.5 + 0.5 * power), -dy / l * turn, dx / l * turn, 0.35 + 0.65 * soft(at + 900 + T * 0.6));
      r0 = r1;
    }
  }
  for (const { points, from, long, wide, lop, dark, shine, turn, power } of slivers) {
    let ox, oy, was = 0;
    for (let k = 0; k <= long; k++) {
      const i = (from + k) * 2, dx = points[i + 2] - points[i], dy = points[i + 3] - points[i + 1], l = hypot(dx, dy) || 1e-6, nx = -dy / l, ny = dx / l, off = wide * Math.sin(Math.PI * (k / long) ** lop) * (0.85 + 0.3 * soft(from + k * 0.2)), x = (points[i] + nx * off) * DOTS - 0.5, y = (points[i + 1] + ny * off) * DOTS - 0.5;
      if (k) {
        ribbon(ox, oy, x, y, 0.045 * power * DOTS, 0.045 * power * DOTS, 0.8, 0.25 + 0.5 * soft(from + k * 0.15), nx * turn, ny * turn, 1); // the other strand
        const half = Math.abs(off) / 2 * DOTS, cx = (points[i] + nx * off / 2) * DOTS - 0.5, cy = (points[i + 1] + ny * off / 2) * DOTS - 0.5; // the loose glass in between
        ribbon(cx - dx * DOTS, cy - dy * DOTS, cx, cy, was, half, dark ? 0.85 : 0.22, dark ? 0.06 : 0.12 + 0.5 * shine * soft(from + 300 + k * 0.25), nx * turn, ny * turn, 1);
        was = half;
      }
      ox = x; oy = y;
    }
  }
  for (const [x, y, a, long, wide, white] of needles) ribbon(x * DOTS, y * DOTS, (x + Math.cos(a) * long) * DOTS, (y + Math.sin(a) * long) * DOTS, wide * DOTS, 0.1, 0.35 + 0.5 * white, white, Math.cos(a + 1.57), Math.sin(a + 1.57), 1);
  for (const { x, y, force } of hits) { // the powder in the middle
    const r = (0.35 + 1.5 * amount) * (0.4 + 0.7 * force), lumpy = random() * 900;
    for (let i = 0; i < 90 + 900 * amount * force; i++) { const a = random() * 6.283, far = r * (0.4 + 1.1 * soft(lumpy + 9 + Math.cos(a) * 2) * soft(lumpy + 90 + Math.sin(a) * 2) * 2) * random() ** 0.7, b = random(), X = (x + Math.cos(a) * far) * DOTS, Y = (y + Math.sin(a) * far) * DOTS, c = random() * 6.283, l = some(0.3, 3); ribbon(X, Y, X + Math.cos(c) * l, Y + Math.sin(c) * l, some(0.3, 0.9), 0.3, 0.5 + 0.4 * b, 0.3 + 0.7 * b, Math.cos(c), Math.sin(c), 1); }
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
  for (let p = 1; p < tips.length; p++) if (size[p] < 6 * CELL * CELL && size[p] > 0.7 * CELL * CELL) for (const { x, y, force } of hits) if (hypot(sumX[p] / size[p] / CELL - x, sumY[p] / size[p] / CELL - y) < force * (1 + 5 * amount) && random() < 0.35 * amount) gone[p] = 1;
  for (let n = 0; n < piece.length; n++) if (gone[piece[n]]) pieces[n * 2] = pieces[n * 2 + 1] = 0; else { const [a, b] = tips[piece[n]]; pieces[n * 2] = 128 + 127 * a; pieces[n * 2 + 1] = 128 + 127 * b; }
  return { map, w, h, near, nw, nh, hit: [hits[0].x, hits[0].y], hits: hits.map(({ x, y, force, star }) => [x, y, force, Boolean(star)]), pieces, pw: gw, ph: gh, count: cracks.length };
}

// Scratches: thin, nearly straight and mostly short; a few long ones. The value says how early each shows up.
function scratchGlass(seed, W, H, DOTS = 14) {
  let state = seed >>> 0;
  const random = () => { state = state + 0x6d2b79f5 | 0; let t = Math.imul(state ^ state >>> 15, 1 | state); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const some = (a, b) => a + random() * (b - a), w = Math.ceil(W * DOTS), h = Math.ceil(H * DOTS), map = new Uint8Array(w * h * 2), nw = Math.ceil(W), nh = Math.ceil(H), near = new Uint8Array(nw * nh), main = random() * 3.14;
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
        near[(iy / DOTS | 0) * nw + (ix / DOTS | 0)] = 255;
        if (v > map[n]) { map[n] = v; map[n + 1] = ((way % Math.PI + Math.PI) % Math.PI) / Math.PI * 255; }
      }
    }
  }
  return { map, w, h, near, nw, nh };
}

// Breaks the display itself, in its own pixels: whatever photographs it then sees the ripples and the glow of a broken picture.
// `hits` are places on it from 0 to 1 (they may lie outside), `mm` is how many pixels make a millimetre.
function breakDisplay(ctx, seed, amount, oled, hits, mm, only) {
  let state = seed >>> 0;
  const random = () => { state = state + 0x6d2b79f5 | 0; let t = Math.imul(state ^ state >>> 15, 1 | state); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const some = (a, b) => a + random() * (b - a), spread = n => some(-n, n), pick = list => list[Math.floor(random() * list.length)], { width: W, height: H } = ctx.canvas, all = ctx.canvas;
  const fill = (color, x, y, w, h, alpha = 1) => { ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); ctx.globalAlpha = 1; };
  const [hx, hy] = [hits[0][0] * W, hits[0][1] * H], LINES = ["#0f2", "#0f2", "#f21", "#12f", "#12f", "#f0f", "#fe3", "#fff", "#0ef"];
  const right = hx > W / 2, share = (oled ? 0.12 : 0.14 + 0.5 * amount) * some(0.7, 1.2); // it dies from the side that was hit
  const across = (from, to) => right ? [W - to, W - from] : [from, to];

  const here = (wide, usual) => hits[0][4] ? clamp((right ? W - hx : hx) - wide / 2, 0, W - wide) : usual, clamp = (n, a, b) => Math.max(a, Math.min(b, n)); // around the place somebody chose

  if (only === "blots") ; // no lines
  else if (!oled) {
    // Drivers sit along the edge, each feeding a strip of columns. A torn one leaves them dark, white, or repeating one row.
    for (let at = here(share * W, random() < 0.4 ? some(0, 0.12) * W : 0), end = at + share * W; at < end;) {
      const wide = some(0.05, 0.2) * W, [a, b] = across(at, Math.min(at + wide, W)), what = random();
      at += wide;
      if (what < 0.4) {
        fill("#04040a", a, 0, b - a, H, 0.95);
        for (let x = a; x < b; x += 1 + random() ** 2 * 1.6 * mm) if (random() < 0.75) fill(pick(LINES), x, 0, random() < 0.85 ? 1 : some(2, 0.35 * mm), H, some(0.25, 1));
      } else if (what < 0.65) {
        fill(pick(["#e9e6ff", "#dfe8ff", "#f4f2fa"]), a, 0, b - a, H, 0.93);
        for (let y = 0; y < H;) { const tall = some(0.004, 0.13) * H; if (random() < 0.6) fill(pick(["#2a22ff", "#6a4cf0", "#a99cff"]), a + (b - a) * some(0, 0.7), y, (b - a) * some(0.15, 0.5), tall, some(0.35, 0.95)); y += tall; }
        for (let x = a; x < b; x += some(0.3, 1.5) * mm) fill(pick(["#000", "#000", "#0df", "#12f", "#0f6"]), x, 0, random() < 0.8 ? 1 : 3, H, some(0.5, 1));
      } else {
        for (let y = 0; y < H;) { const tall = some(0.004, 0.09) * H, row = Math.min(H - 1, y + random() * tall); if (random() < 0.75) ctx.drawImage(all, a, Math.floor(row), b - a, 1, a, y, b - a, tall); y += tall; }
        ctx.globalCompositeOperation = "multiply"; fill(pick(["#8f7cff", "#7ab4ff", "#ff9d8f", "#9dffc0"]), a, 0, b - a, H, 0.7); ctx.globalCompositeOperation = "source-over";
        for (let x = a; x < b; x += some(0.2, 3) * mm) fill(pick(LINES), x, 0, 1, H, some(0.4, 1));
      }
    }
    // Rows: every few of them missing, or one pixel dragged along.
    if (random() < 0.3 + 0.5 * amount) {
      const top = hits[0][1] < 0.5, tall = some(0.1, 0.25 + 0.4 * amount) * H, y0 = top ? some(0, 0.2) * H : H - tall - some(0, 0.2) * H, step = Math.max(3, Math.round(some(0.45, 1) * mm)), [a, b] = random() < 0.5 ? [0, W] : across(0, some(0.4, 0.9) * W);
      ctx.globalCompositeOperation = "multiply"; fill(pick(["#9fdcff", "#cbb4ff", "#ffffff"]), a, y0, b - a, tall); ctx.globalCompositeOperation = "source-over";
      for (let y = y0; y < y0 + tall; y += step) fill("#020206", a, y, b - a, step * 0.45, 0.88);
      for (let i = 0; i < 4 + 22 * amount; i++) { const y = Math.floor(some(y0, Math.min(H - 2, y0 + tall))), x = some(a, b), wide = some(0.1, 0.45) * W; ctx.drawImage(all, Math.min(W - 1, Math.floor(x)), y, 1, 1, x - wide / 2, y, wide, some(1, 0.7 * mm)); }
    }
  } else {
    // An OLED: strips that are stuck fully on, thin green or pink columns, a few orange rows, yellow burns.
    if (random() < 0.25 + 0.45 * amount) {
      const wide = some(0.03, 0.05 + 0.1 * amount) * W, far = here(wide, some(0.02, 0.3) * W), x = right ? W - far - wide : far, glow = ctx.createLinearGradient(x - wide * 0.7, 0, x + wide * 1.7, 0);
      for (const [at, c] of [[0, "rgba(40,255,70,0)"], [0.27, "rgba(60,255,90,.35)"], [0.3, "#c8ffd0"], [0.36, "#fff"], [0.64, "#fff"], [0.7, "#c8ffd0"], [0.73, "rgba(60,255,90,.35)"], [1, "rgba(40,255,70,0)"]]) glow.addColorStop(at, c);
      ctx.fillStyle = glow; ctx.fillRect(x - wide * 0.7, 0, wide * 2.4, H);
      if (random() < 0.7) fill("#19ff3c", x + wide * some(1.3, 1.9), 0, some(1, 0.5 * mm), H);
    }
    for (let i = 0; i < 1 + amount * 3; i++) fill(pick(["#1dff45", "#1dff45", "#ff3df2", "#fff"]), random() < 0.6 ? hx + spread(0.3) * W : random() * W, 0, random() < 0.7 ? some(1, 3) : some(3, 0.4 * mm), H, some(0.7, 1));
    for (let i = 0; i < amount * 4 - 1; i++) fill(pick(["#d98a1e", "#7a2a10", "#000"]), 0, hy + spread(0.3) * H, W, some(2, 0.35 * mm), 0.85);
    for (let i = 0; i < amount * 7; i++) { const x = hx + spread(16) * mm, y = hy + spread(28) * mm, r = some(1, 3.5) * mm, spot = ctx.createRadialGradient(x, y, 0, x, y, r); spot.addColorStop(0, "rgba(255,214,60,.75)"); spot.addColorStop(1, "rgba(255,214,60,0)"); ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = spot; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.globalCompositeOperation = "source-over"; }
  }

  // Where the layers came apart it is black. Its edge is smooth where the liquid ran, and straight where the glass inside is torn.
  if (only !== "lines") hits.slice(0, 3).forEach(([x, y, force], n) => {
    if (n && random() > amount * 0.7) return;
    const X = x * W, Y = y * H, size = (3 + 24 * amount * some(0.5, 1.15)) * force * (x < 0.12 || x > 0.88 || y < 0.1 || y > 0.9 ? 1 : 0.55) * mm, first = random() * 6.283, count = 11, lop = random() * 6.283, ends = Array.from({ length: count }, (_, i) => { const a = first + (i + spread(0.3)) * 6.283 / count, r = size * (0.5 + 0.3 * random() + 0.45 * Math.max(0, Math.cos(a - lop)) + (random() < 0.12 ? 0.4 : 0)); return [X + Math.cos(a) * r, Y + Math.sin(a) * r * 1.25, random() < 0.22]; });
    const shape = new Path2D(), half = ([a, b], [c, d]) => [(a + c) / 2, (b + d) / 2]; shape.moveTo(...half(ends[count - 1], ends[0]));
    ends.forEach((p, i) => { const to = half(p, ends[(i + 1) % count]); if (p[2]) { shape.lineTo(p[0], p[1]); shape.lineTo(...to); } else shape.quadraticCurveTo(p[0], p[1], ...to); });
    ctx.lineJoin = "round"; ctx.globalCompositeOperation = "multiply"; // it stains the light of the picture: where that is black there is nothing to see
    for (const [wide, alpha] of oled ? [[1.6, 0.25], [0.8, 0.5], [0.35, 0.9]] : [[3, 0.12], [1.7, 0.18], [0.8, 0.3]]) { ctx.globalAlpha = alpha; ctx.strokeStyle = oled ? "#8a1fb0" : "#15102e"; ctx.lineWidth = wide * mm; ctx.stroke(shape); }
    ctx.globalAlpha = 1; ctx.fillStyle = "#000"; ctx.fill(shape);
    if (oled) for (let i = 0; i < 5 + 26 * amount; i++) { // it keeps creeping: islands with a pink rim along the edge
      const [ax, ay] = pick(ends), px = ax + spread(4) * mm, py = ay + spread(4) * mm, r = some(0.1, 0.75) * mm; ctx.beginPath(); ctx.ellipse(px, py, r, r * some(0.6, 1.5), random() * 3, 0, 7); ctx.fillStyle = ctx.isPointInPath(shape, px, py) ? "#000" : "#0a0010"; ctx.strokeStyle = "#a03cc0"; ctx.lineWidth = 0.12 * mm; ctx.fill(); if (random() < 0.6) ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
  });
}
