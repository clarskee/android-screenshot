"use strict";

// What years in a pocket leave on the glass: fingerprints, smears and crumbs, and an old protective film with dirt caught under it.
// The dirt itself is scanned (glass/*.js); this lays it out, 8 dots to the millimetre. Self-contained: it runs in a worker.
// Several workers share the work: each makes the rows between `from` and `to` (0 to 1) of the same glass.
function dirtyGlass(seed, bw, bh, foiled, holes, scans, from = 0, to = 1, onlyFoil = false) {
  const WAVE = Float32Array.from({ length: 4096 }, (_, i) => Math.cos(i / 4096 * 2 * Math.PI)), wave = turns => WAVE[(turns * 4096 + 4096 * 64) & 4095];
  const clamp = (n, min, max) => n < min ? min : n > max ? max : n, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const Q = 8, gw = Math.ceil(bw * Q), gh = Math.ceil(bh * Q), top = Math.round(gh * from), end = Math.round(gh * to), hypot = (a, b) => Math.sqrt(a * a + b * b);
  const [asked, long] = typeof foiled === "string" ? foiled.split(",").map(n => n === "" ? null : Number(n)) : []; // which corner comes off, and how far, where somebody chose it
  let glassState = seed >>> 0, about = null;
  const luck = () => { glassState = glassState + 0x6d2b79f5 | 0; let t = Math.imul(glassState ^ glassState >>> 15, 1 | glassState); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const some = (a, b) => a + luck() * (b - a);
  const cornered = (x, y, hw, hh, r) => { const qx = Math.abs(x) - hw + r, qy = Math.abs(y) - hh + r; return hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; };
  // A real scan laid on the glass: `size` is its width in millimetres, turned and moved by chance. Around it there is nothing, or the scan again.
  const lay = (scan, size, { turn = luck() * 6.283, x: ox = luck() * size, y: oy = luck() * size, tiled = true, mix = false, tall = size * scan.h / scan.w } = {}) => {
    const c = Math.cos(turn) / Q, s = Math.sin(turn) / Q, kx = scan.w / size, ky = scan.h / tall, { data, w: tw, h: th } = scan;
    return (x, y) => {
      let u = ((x - gw / 2) * c + (y - gh / 2) * s + ox) * kx, v = ((y - gh / 2) * c - (x - gw / 2) * s + oy) * ky;
      if (tiled) {
        const tu = Math.floor(u / tw), tv = Math.floor(v / th), mixed = mix ? Math.imul(tu * 73 + tv * 179 + 11, 2654435761) >>> 28 : 0; // each repeat is turned another way
        u -= tu * tw; v -= tv * th;
        if (mixed & 1) u = tw - 0.01 - u;
        if (mixed & 2) v = th - 0.01 - v;
        if (mixed & 4) { const t = u; u = v; v = t; }
      } else if (u < 0 || v < 0 || u >= tw - 1 || v >= th - 1) return 0;
      const iu = Math.min(u | 0, tw - 1), iv = Math.min(v | 0, th - 1), ju = iu + 1 < tw ? iu + 1 : 0, jv = iv + 1 < th ? iv + 1 : 0, fu = u - iu, fv = v - iv;
      return ((data[iv * tw + iu] * (1 - fu) + data[iv * tw + ju] * fu) * (1 - fv) + (data[jv * tw + iu] * (1 - fu) + data[jv * tw + ju] * fu) * fv) / 255;
    };
  };
  const grime = onlyFoil ? null : new Uint8Array(gw * (end - top) * 4), film = foiled && new Uint8Array(gw * (end - top) * 4); // grime: fingerprints, smears, crumbs on top; film: air under it, dirt under it, shiny folds, where it is
  const soften = (source, r) => { // twice a box
    const pass = new Uint8Array(source.length), n = 2 * r + 1;
    for (let again = 0; again < 2; again++) {
      for (let y = 0; y < gh; y++) { const o = y * gw; let t = 0; for (let x = -r; x <= r; x++) t += source[o + clamp(x, 0, gw - 1)]; for (let x = 0; x < gw; x++) { pass[o + x] = t / n + 0.5; t += source[o + Math.min(gw - 1, x + r + 1)] - source[o + Math.max(0, x - r)]; } }
      for (let x = 0; x < gw; x++) { let t = 0; for (let y = -r; y <= r; y++) t += pass[clamp(y, 0, gh - 1) * gw + x]; for (let y = 0; y < gh; y++) { source[y * gw + x] = t / n + 0.5; t += pass[Math.min(gh - 1, y + r + 1) * gw + x] - pass[Math.max(0, y - r) * gw + x]; } }
    }
  };
  {
    const { prints, smear, crumbs, dust } = scans;
    const finger = lay(prints, some(85, 110)), wipe = lay(smear, some(60, 95), { tiled: false, turn: some(-0.6, 0.6), x: some(25, 45), y: some(20, 60) }), speck = lay(crumbs, some(26, 38), { mix: true }), powder = lay(dust, some(55, 80));
    const patchA = luck() * 9, patchB = luck() * 9, patch = (x, y) => 0.5 + 0.28 * wave(x / Q * 0.021 + patchA + 0.35 * wave(y / Q * 0.017 + patchB)) + 0.22 * wave(y / Q * 0.03 - x / Q * 0.013 + patchB);
    // Where people touch: the keyboard, the middle right for the thumb. Swipes wipe the prints into streaks.
    const right = luck() < 0.8 ? 1 : 0, bump = (x, y, cx, cy, wx, wy) => Math.exp(-(((x - cx) / wx) ** 2) - ((y - cy) / wy) ** 2), acrossA = Float64Array.from({ length: gw }, (_, x) => bump(x / gw, 0.8, 0.5, 0.8, 0.6, 0.15)), acrossB = acrossA.map((_, x) => bump(x / gw, 0.5, right ? 0.72 : 0.28, 0.5, 0.3, 0.25));
    const rw = (gw + 1) >> 1, rh = (gh + 1) >> 1, rubbed = new Uint8Array(rw * rh), smear2 = lay(smear, some(30, 45));
    for (let i = 0, all = Math.floor(some(3, 9)); i < all; i++) { // a thumb turns around the lower corner
      const R = some(0.5, 0.95) * bw, px = right ? bw * some(0.95, 1.15) : bw * some(-0.15, 0.05), py = bh * some(0.72, 0.95), a0 = some(2.7, 3.5), a1 = a0 + some(0.5, 1.1), wide = some(4, 7.5), much = some(0.35, 1), lanes = luck() * 9;
      if (!onlyFoil) for (let y = Math.max(0, (top >> 1) - 1); y < Math.min(rh, (end >> 1) + 1); y++) for (let x = 0; x < rw; x++) {
        const X = (x * 2 / Q - px) * (right ? 1 : -1), Y = y * 2 / Q - py, off = Math.abs(hypot(X, Y) - R);
        if (off > wide) continue;
        let a = Math.atan2(Y, X); if (a < 0) a += 6.283;
        const v = 255 * much * smooth(wide, wide * 0.55, off) * smooth(a0, a0 + 0.12, a) * smooth(a1, a1 - 0.45, a) * (0.62 + 0.38 * wave((hypot(X, Y) - R) * 0.9 + lanes + 0.2 * wave(a)));
        if (v > rubbed[y * rw + x]) rubbed[y * rw + x] = v;
      }
    }
    if (!onlyFoil) for (let y = top, n = 0; y < end; y++) for (let x = 0, downA = bump(0.5, y / gh, 0.5, 0.8, 0.6, 0.15), downB = bump(0, y / gh, 0, 0.5, 0.3, 0.25); x < gw; x++, n += 4) {
      const f = finger(x, y) * (0.45 + 0.75 * Math.min(1, acrossA[x] * downA + acrossB[x] * downB)), p = speck(x, y), rub = rubbed[(y >> 1) * rw + (x >> 1)] / 255;
      grime[n] = 255 * Math.min(1, 1.2 * f * f * (1 - 0.7 * rub) + 0.1 * powder(x, y) + (rub && rub * (0.1 + 0.42 * smear2(x, y))));
      grime[n + 1] = 255 * wipe(x, y);
      if (p > 0.45) grime[n + 2] = 255 * Math.min(1, (p - 0.45) * 2.2) * smooth(0.2, 0.75, patch(x, y));
    }
    if (foiled) {
      // An old film: not quite straight, with crumbs and hairs caught under it, air around the big ones, gunk along the edge and a corner coming off.
      const under = lay(crumbs, some(11, 16), { mix: true }), hw = bw / 2 - some(1.2, 2.4), hh = bh / 2 - some(1.5, 4), sx = some(-0.9, 0.9), sy = some(-1.2, 1.2), skew = some(-0.012, 0.012), wob = luck() * 6, r = some(2, 5);
      const byChance = Math.floor(luck() * 4), cornerAt = asked ?? byChance, lift = [cornerAt & 1 ? 1 : -1, cornerAt & 2 ? 1 : -1], usual = some(14, 34), lifted = long ?? usual, torn = luck() < 0.45 ? some(5, 17) : 0, tear = [-lift[0], luck() < 0.5 ? lift[1] : -lift[1]], filth = 1, back = luck() < 0.45 ? some(9, 21) : 0; // how much of the corner is folded over
      const creases = Array.from({ length: Math.floor(some(1, 4)) }, (_, i) => { const at = i === 0; return [at ? lift[0] * bw * some(0.15, 0.45) : some(-0.4, 0.4) * bw, at ? lift[1] * bh * some(0.25, 0.45) : some(-0.45, 0.45) * bh, Math.atan2(lift[1] * bh, lift[0] * bw) + 1.57 + some(-0.5, 0.5), some(5, 17), some(-0.025, 0.025)]; });
      about = [cornerAt, lifted];
      // Air: round bubbles, each held open by a bit of dust in its middle, and tunnels that crept in from the edge.
      const pockets = new Uint8Array(gw * gh), specks = new Uint8Array(gw * gh);
      const blot = (cx, cy, r, much) => { // dust: a small uneven spot
        const a = luck() * 6.283, flat = some(0.45, 1), c = Math.cos(a), s = Math.sin(a), R = Math.ceil(r + 1), p = luck();
        for (let y = Math.max(0, Math.floor(cy) - R); y <= Math.min(gh - 1, cy + R); y++) for (let x = Math.max(0, Math.floor(cx) - R); x <= Math.min(gw - 1, cx + R); x++) {
          const u = (x - cx) * c + (y - cy) * s, v = ((y - cy) * c - (x - cx) * s) / flat, on = clamp(r * (1 + 0.25 * wave(Math.atan2(v, u) / 2.094 + p)) - hypot(u, v) + 0.5, 0, 1) * much;
          if (on > specks[y * gw + x]) specks[y * gw + x] = on;
        }
      };
      const dome = (cx, cy, r, high) => {
        const a = luck() * 6.283, flat = some(0.72, 1), c = Math.cos(a), s = Math.sin(a), R = Math.ceil(r * 1.25), p = luck(), q = luck();
        for (let y = Math.max(0, Math.floor(cy) - R); y <= Math.min(gh - 1, cy + R); y++) for (let x = Math.max(0, Math.floor(cx) - R); x <= Math.min(gw - 1, cx + R); x++) {
          const u = (x - cx) * c + (y - cy) * s, v = ((y - cy) * c - (x - cx) * s) / flat, turn = Math.atan2(v, u) / 6.283, d = hypot(u, v) / (r * (1 + 0.09 * wave(turn * 2 + p) + 0.06 * wave(turn * 3 + q)));
          if (d < 1) { const t = high * Math.sqrt(1 - d * d); if (t > pockets[y * gw + x]) pockets[y * gw + x] = t; }
        }
      };
      for (let i = 0, all = some(16, 60); i < all; i++) {
        const x = luck() * gw, y = luck() * gh, r = Math.exp(some(-1, 0.95) + (luck() < 0.12 ? 0.5 : 0)) * Q;
        dome(x, y, r, clamp(70 + r * 7, 0, 220));
        blot(x + some(-0.15, 0.15) * r, y + some(-0.15, 0.15) * r, some(0.5, 1.9), 235);
        if (luck() < 0.3) dome(x + r * some(-1.3, 1.3), y + r * some(-1.3, 1.3), r * some(0.3, 0.7), 110);
      }
      for (let i = 0, all = Math.floor(some(3, 10)); i < all; i++) {
        const side = luck() < 0.5; let x = side ? (luck() < 0.5 ? 1.5 * Q : gw - 1.5 * Q) : luck() * gw, y = side ? luck() * gh : (luck() < 0.5 ? 2 * Q : gh - 2 * Q), way = Math.atan2(gh / 2 - y, gw / 2 - x) + some(-0.9, 0.9), wide = some(0.4, 1.1) * Q;
        for (let s = 0, long = some(3, 15) * Q; s < long; s += wide * 0.35) { way += some(-0.16, 0.16); x += Math.cos(way) * wide * 0.35; y += Math.sin(way) * wide * 0.35; dome(x, y, wide * (1 - 0.6 * s / long), 130); if (luck() < 0.12) blot(x, y, some(0.4, 1.1), 200); }
      }
      for (let i = 0, all = some(500, 1500); i < all; i++) { const x = luck() * gw, y = luck() * gh; if (patch(x, y) > luck() * 0.9) blot(x, y, 0.25 + 0.9 * luck() ** 4, some(110, 230)); }
      // Hairs: they keep a thin channel of air open along both sides.
      const hairs = new Uint8Array(gw * gh);
      for (let i = 0, all = Math.floor(some(1, 6)); i < all; i++) {
        let x = luck() * gw, y = luck() * gh, way = luck() * 6.283, turn = some(-0.006, 0.006);
        for (let s = 0, long = some(60, 380); s < long; s += 0.5) {
          turn = turn * 0.995 + some(-0.0007, 0.0007); way += turn; x += Math.cos(way) * 0.5; y += Math.sin(way) * 0.5;
          const ix = x | 0, iy = y | 0;
          if (ix < 2 || iy < 2 || ix >= gw - 2 || iy >= gh - 2) continue;
          const n = iy * gw + ix, fx = x - ix, fy = y - iy;
          for (const [o, k] of [[0, (1 - fx) * (1 - fy)], [1, fx * (1 - fy)], [gw, (1 - fx) * fy], [gw + 1, fx * fy]]) hairs[n + o] = Math.max(hairs[n + o], 235 * k);
          for (let j = -2; j <= 2; j++) for (let q = -2; q <= 2; q++) pockets[n + j * gw + q] = Math.max(pockets[n + j * gw + q], 60);
        }
      }
      soften(pockets, 1);
      for (let y = top, n = top * gw, m = 0; y < end; y++) for (let x = 0; x < gw; x++, n++, m += 4) {
        let dirt = 0, fold = 0;
        const X = x / Q - bw / 2 - sx, Y = y / Q - bh / 2 - sy, px = X + Y * skew, py = Y - X * skew;
        let d = cornered(px, py, hw, hh, r); // below 0 on the film
        if (torn) { const t = (px * tear[0] - hw) * 0.8 + (py * tear[1] - hh) * 0.6 + torn + 1.1 * wave(px * 0.045 + wob) + 0.5 * wave(py * 0.13 + wob * 2) + 0.25 * wave((px + py) * 0.4); if (t > -3) d = Math.max(d, t); }
        let flap = 9, over = 0; // the folded part lies mirrored on the rest
        if (back) {
          over = (px * lift[0] - hw) * 0.75 + (py * lift[1] - hh) * 0.66 + back + 0.5 * wave((px * lift[0] - py * lift[1]) * 0.03 + wob);
          if (over > 0) d = Math.max(d, over); else flap = cornered(px - 2 * over * 0.75 * lift[0], py - 2 * over * 0.66 * lift[1], hw, hh, r);
        }
        for (const [hx, hy, w2, h2, r2] of holes) d = Math.max(d, -cornered(x / Q - bw / 2 - hx, y / Q - bh / 2 - hy, w2, h2, r2)); // cut out around the speaker and the button
        const pow = powder(x, y), crumb = smooth(0.35, 0.65, under(x, y)) * smooth(0.6, 0.85, patch(y, x));
        if (d < 0) {
          const off = (px * lift[0] - hw) * 0.75 + (py * lift[1] - hh) * 0.66 + lifted + 1.6 * wave((px * lift[0] - py * lift[1]) * 0.018 + wob) + 0.7 * wave(px * 0.07 + wob), raised = smooth(-1.5, 5, off);
          const rim = smooth(-2.2, -0.2, d) * (0.45 + 0.55 * wave((px + py) * 0.021 + wob)) * 0.55; // the edge doesn't stick well either
          const bubble = pockets[n] / 255;
          film[m + 3] = 255;
          film[m] = 255 * Math.max(raised * (0.22 + 0.78 * smooth(0, lifted, off) ** 1.4), bubble, rim, 0.08);
          const crease = Math.exp(-(((off - lifted * 0.55 - 0.8 * wave(py * 0.03 + wob)) / 0.9) ** 2)) + 0.6 * Math.exp(-(((off - 1) / 0.5) ** 2)); // where it is folded it shines
          for (const [cx, cy, ca, long, bend] of creases) { // where it was bent it stays white
            const u = (px - cx) * Math.cos(ca) + (py - cy) * Math.sin(ca), v = (py - cy) * Math.cos(ca) - (px - cx) * Math.sin(ca) - bend * u * u;
            if (Math.abs(v) < 1 && Math.abs(u) < long) { const t = Math.exp(-((v / 0.13) ** 2)) * (1 - (u / long) ** 2) * (0.6 + 0.4 * wave(u * 0.31 + cx)); fold = Math.max(fold, 235 * t); film[m] = Math.max(film[m], 120 * Math.exp(-((v / 0.4) ** 2)) * (1 - (u / long) ** 2)); }
          }
          if (crease > 0.03) fold = Math.max(fold, 255 * Math.min(1, crease) * (0.6 + 0.4 * wave((px * lift[0] - py * lift[1]) * 0.04 + wob)));
          if (flap < 0) { // two layers, round and shiny at the fold
            const round = smooth(-3.2, 0, over);
            film[m] = 255 * (0.62 + 0.38 * round);
            fold = Math.max(fold * 0.5, 255 * Math.exp(-(((over + 0.9) / 0.45) ** 2)) * (0.7 + 0.3 * wave((px * lift[0] - py * lift[1]) * 0.05)), 215 * smooth(-0.35, -0.05, flap));
          } else if (flap < 5) film[m + 3] = 255 - 120 * Math.exp(-flap / 1.3); // its shadow
          dirt = 255 * Math.min(1, Math.max(crumb * 0.9, specks[n] / 255, hairs[n] / 255, raised * smooth(0.42, 0.8, pow) * 0.75));
        }
        const gunk = d < 0 ? Math.exp(d / 0.55) : Math.exp(-d / 0.3);
        if (gunk > 0.02) dirt = Math.min(255, dirt + 255 * gunk * filth * smooth(0.15, 0.6, pow + 0.12 * wave((px - py) * 0.05 + wob)) * 0.8);
        if (Math.abs(d) < 0.16) fold = Math.max(fold, 150 * (1 - Math.abs(d) / 0.16));
        film[m + 1] = dirt;
        film[m + 2] = fold;
      }
    }
  }
  return { grime, film, about, w: gw, h: gh, top };
}
