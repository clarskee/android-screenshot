"use strict";
// Cola sprayed from a bottle: drops fly, land and run together into flat puddles. A simple model, not a flow simulation.
// Everything must stay inside the function: layer.js may turn it into text for a worker.
function LayerSim() {
  const nothing = () => null;
  const FLAVOURS = [ // strength of the colour, steepness of the edge, foam, cherry, share of the amount
    [1, 1, 0.01, 0, 1], [0.8, 1, 0.01, 0, 1], [0.9, 1, 0.01, 0, 1], [0.9, 1, 0.01, 0, 0.6], [1.5, 1.2, 0.01, 0, 1], [2.2, 1.4, 0.01, 0, 1], [3.5, 1.6, 0.01, 0, 1], [0.8, 1, 0.06, 0, 1], [0.9, 1, 0.01, 0.6, 1], [1.8, 1, 0.01, 0, 1],
  ];
  const randomOf = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  function run(settings) {
    const P = { volume: 6000, seed: 7, state: 0, minutes: 0, boxH: 10, boxL: 139, boxW: 72, boxX: 230, height: 120, speed: 2600, angle: -10, repeats: 3, tone: 0, tilt: 0, tilt2: 0, ...settings }, dx = 0.3;
    const random = randomOf(P.seed), spread = () => random() + random() + random() - 1.5, [strong, steep, cloud, cherry0, share] = FLAVOURS[P.state] || FLAVOURS[0], cherry = P.tone ? Math.min(1, P.tone / 10) : cherry0;
    // The phone in mm: x along its length, away from the bottle at x = 0; y across. The last number is its height above the table.
    const solid = [P.boxX - P.boxL / 2, -P.boxW / 2, P.boxX + P.boxL / 2, P.boxW / 2, P.boxH], inside = (x, y, m) => x > solid[0] - m && x < solid[2] + m && y > solid[1] - m && y < solid[3] + m;
    // One height map holds two pictures: the table in the lower rows, the glass `shift` mm further up. `split` lies between them.
    const half = Math.ceil((P.boxW + 60) / dx), nx = Math.ceil((P.boxL + 75) / dx), ny = 2 * half, x0 = solid[0] - 45, y0 = solid[1] - 30, shift = half * dx, split = y0 + shift - dx / 2;

    const drops = []; // [x, y, radius, on the glass]
    const bursts = Math.max(1, Math.round(P.repeats));
    for (let b = 0; b < bursts; b++) {
      const aim = spread() * 0.16, power = P.speed * (1 - 0.35 * b / bursts) * (0.95 + 0.1 * random()), many = Math.round(240 / bursts) + 12;
      for (let i = 0; i < many; i++) {
        const v = power * (0.72 + 0.33 * random() + 0.05 * spread()), up = (P.angle + 3 * spread()) * Math.PI / 180, side = aim + 0.05 * spread() * (1 + random()), vx = v * Math.cos(up), vz = v * Math.sin(up);
        const land = z => { const t = (vz + Math.sqrt(Math.max(0, vz * vz + 2 * 9810 * (P.height - z)))) / 9810; return [vx * t, vx * t * Math.tan(side)]; };
        let [x, y] = land(P.boxH), glass = inside(x, y, 0); if (!glass) [x, y] = land(0);
        const r = 0.6 + 3.4 * random() ** 3; drops.push([x, y, r, glass]);
        if (r > 1.6) for (let k = 0; k < 3; k++) { const a = 6.283 * random(), d = r * (1.8 + 3 * random()); drops.push([x + d * Math.cos(a), y + d * Math.sin(a), 0.4 + 0.5 * random(), glass]); } // what splashes off
        const runs = Math.sin(Math.max(P.tilt, P.tilt2) * Math.PI / 180) * r * r * 4; // down a slant the big ones run
        if (r > 1.8) for (let d = r / 2; d < runs; d += r / 2) drops.push([x - d, y + 0.6 * Math.sin(d / 5 + r * 9), r * (0.75 - 0.3 * d / runs), glass]);
      }
    }
    // Drops that touch flow together: each adds a soft hill, and where the sum is high enough it is wet. All grow or shrink until the amount fits.
    const EDGE = 0.36, DEEP = 1.7 * steep, amount = P.volume * share, sum = new Float32Array(nx * ny); let scale = 1, vol = 0, area = 0;
    const heightOf = s => s > EDGE ? DEEP * (1 - Math.exp(-(s - EDGE) * 1.1)) : Math.max(-0.6, (s - EDGE) * 1.87 * steep);
    for (let turn = 0; turn < 5; turn++) {
      sum.fill(0); vol = area = 0;
      for (const [x, y, r0, glass] of drops) {
        const r = 1.6 * r0 * scale, Y = y + (glass ? shift : 0), i0 = Math.max(1, Math.ceil((x - r - x0) / dx)), i1 = Math.min(nx - 2, Math.floor((x + r - x0) / dx)), j0 = Math.max(glass ? half + 1 : 1, Math.ceil((Y - r - y0) / dx)), j1 = Math.min(glass ? ny - 2 : half - 2, Math.floor((Y + r - y0) / dx));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const e = 1 - ((x0 + i * dx - x) ** 2 + (y0 + j * dx - Y) ** 2) / (r * r); if (e > 0) sum[j * nx + i] += e * e; }
      }
      for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = j * nx + i; if (!sum[o]) continue; const top = j >= half; if (inside(x0 + i * dx, y0 + j * dx - (top ? shift : 0), 0) !== top) { sum[o] = 0; continue; } if (sum[o] > EDGE) { vol += heightOf(sum[o]) * dx * dx; area += dx * dx; } }
      if (turn < 4 && vol > 0) scale *= Math.min(2, Math.max(0.5, Math.sqrt(amount / vol)));
    }
    // Four numbers for each cell: height (below 0: dry), its slope along x and along y, and how cloudy it is compared with the average.
    const data = new Float32Array(4 * nx * ny), foam = Math.exp(-P.minutes / 1.5); let hmax = 0.01, slope = 0.1;
    for (let o = 0; o < nx * ny; o++) { data[4 * o] = heightOf(sum[o]); data[4 * o + 3] = sum[o] > EDGE && sum[o] < 1 ? 1 + 6 * foam : 1; hmax = Math.max(hmax, data[4 * o]); }
    for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = 4 * (j * nx + i); if (data[o] <= -0.6) continue; const u = data[o + 1] = (data[o + 4] - data[o - 4]) / 2 / dx, v = data[o + 2] = (data[o + 4 * nx] - data[o - 4 * nx]) / 2 / dx; if (data[o] > 0) slope = Math.max(slope, Math.hypot(u, v)); }
    return {
      surface: {
        nx, ny, dx, x0, y0, data, shift, split, solid, hmax, slope, vol, area, phone: true, offset: 0, edgeAngle: 40, box: solid.slice(0, 4), slant: { angle: 0, d: [-1, 0] },
        body: { colour: [0.08 - 0.04 * cherry, 0.21 + 0.05 * cherry, 0.36 - 0.02 * cherry].map(v => v * strong), foam: cloud + 0.04 * foam },
      },
      landed: [], paths: new Float32Array(0),
      stats: { emitted: P.volume, film: vol, rendered: vol, area, hmax, clipped: 0, drift: 0, offset: 0, spilled: 0, gone: 0, loosened: 0, onCard: 0, slant: 0, parcels: drops.length, steps: 0, cell: dx, tFlight: 0, tFilm: 0, tSurface: 0, edgeAngle: 40, info: { card: "none", why: "not needed", choice: null, webgpu: "off" } },
    };
  }
  const runLater = async settings => run(settings);
  const body = nothing;
  // Fizz: small bubbles that cling to the glass or float. Each is [x, y, z, radius].
  function bubbles(S, landed, count, seed) {
    const random = randomOf(seed ^ 0x2b2b2b), out = [];
    for (let n = 0; n < 4e5 && out.length < 4 * count; n++) { const i = Math.floor(random() * S.nx), j = Math.floor(random() * S.ny), h = S.data[4 * (j * S.nx + i)], r = 0.08 + 0.2 * random() ** 2; if (h > 2.6 * r) out.push([S.x0 + i * S.dx, S.y0 + j * S.dx, random() < 0.6 ? r * 1.05 : h - 1.15 * r, r]); }
    return out;
  }
  return { run, runLater, body, bubbles, flight: nothing, makeFilm: nothing, deposit: nothing, surface: nothing, spreadRatio: () => 1 };
}
const LAYER_DEFAULTS = {
  volume: 6000, minutes: 0, seed: 7, state: 0, box: 2, boxH: 7.5, boxL: 245, boxW: 155, boxX: 230,
  height: 120, speed: 2600, angle: -10, repeats: 3, tone: 0, tilt: 0, tilt2: 0, bubbles: 40, eta: 1, // eta: viscosity, mPa s
};
