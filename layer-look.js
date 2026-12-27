"use strict";
// How the drink looks: its colour, its foam, and how it ends at the edge of the phone. tracer.js builds these pieces of shader into itself.
const LAYER_EDGE = `
bool level(){ return true; }
bool nearEdge(vec3 p,vec3 d,inout float nb){ return false; }
float top(vec3 p,out float h,out float far){ far=1e9; h=S(p.xy).x; return h; }
float top(vec3 p){ return S(p.xy).x; }
vec4 Q(vec3 p){ return S(p.xy); }
bool goesOver(inout vec3 p,vec3 d){ return false; }`;
const LAYER_INSIDE = `
uniform float uFoam;
float scatterAt(vec4 q,vec3 p){ return uFoam*mix(1.,clamp(q.w,.1,8.),.55); } // only foam scatters light
vec3 tintAt(vec3 p,float h){ return vec3(0); } // the colour is the same everywhere
void grain(inout vec4 q,vec3 p){}`;
const LAYER_PROGRAMS = {};
const layerKey = () => "";
const layerSheet = S => [S.ny, S.data];
function layerExtras() {}

// Colour: what a millimetre takes away of red, green and blue light.
function layerValues({ surface: S }) {
  const { colour = [0, 0, 0], foam = 0 } = S.body || {}, B = S.solid;
  return {
    uOrg: [S.x0, S.y0], uNf: [S.nx, S.ny], uSheet: [S.nx, S.ny], uDx: S.dx, uHmax: S.hmax * 1.001 + 0.01, uHigh: S.hmax * 1.001 + 0.01, uSlope: S.slope, uTop: [B[4], S.shift, S.split], uBox: B.slice(0, 4), uOneF: 1,
    uTake: colour, uFoam: 0.8 * foam, uRough: 0.08, uIor: 1.34, uFwd: 0.72, uHaze: [0.89, 1, 1.33],
  };
}
// It ends rounded at the edge of the phone, also around the corners.
function drapeOver(result, [bw, bh, round], more) {
  if (result.draped) return result.draped;
  const S = result.surface, X = S.nx, Y = S.ny, B = S.solid, dx = S.dx, data = S.data.slice(), cx = (B[0] + B[2]) / 2, cy = (B[1] + B[3]) / 2, cut = [];
  for (let j = Math.max(1, Math.ceil((S.split - S.y0) / dx)); j < Y - 1; j++) for (let i = 1; i < X - 1; i++) {
    const o = j * X + i; if (!(data[4 * o] > 0)) continue;
    const a = Math.abs(S.x0 + i * dx - cx) - bh / 2 + round, b = Math.abs(S.y0 + j * dx - S.shift - cy) - bw / 2 + round, e = Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - round, most = (more - e) * 1.6;
    if (data[4 * o] > most) { data[4 * o] = most; cut.push(o); }
  }
  for (const o of cut) { data[4 * o + 1] = (data[4 * o + 4] - data[4 * o - 4]) / 2 / dx; data[4 * o + 2] = (data[4 * (o + X)] - data[4 * (o - X)]) / 2 / dx; }
  return result.draped = { ...result, name: `${result.name} draped`, surface: { ...S, data } };
}
