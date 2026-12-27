"use strict";

// What a camera writes into its photos besides the picture. EXIF_OF (exifs.js) has the fields of each phone, read from original photos.
// Fields that couldn't be known here (its maker's own notes, a place, serial numbers, owners) are never written.
const EXIF_TYPES = { byte: [1, 1], text: [2, 1], short: [3, 2], long: [4, 4], ratio: [5, 8], raw: [7, 1], sratio: [10, 8] };

// A number as the nearest fraction with small numbers, as iPhones write them.
function asFraction(n, most = 1e5) {
  const sign = n < 0 ? -1 : 1; let x = Math.abs(n), a = Math.floor(x), [p0, q0, p, q] = [1, 0, a, 1];
  while (Math.abs(x - a) > 1e-9 && Math.abs(p / q - Math.abs(n)) > 1e-7) {
    x = 1 / (x - a); a = Math.floor(x);
    if (a * q + q0 > most) break;
    [p0, q0, p, q] = [p, q, a * p + p0, a * q + q0];
  }
  return [sign * p, q];
}

// seen: what photograph() gave back; w, h: the dots of the finished file as they are stored. Gives the bytes, or null.
function exifFor({ time, snapped }, seen, w, h) {
  const own = EXIF_OF[snapped.camera];
  if (!own || !seen.film) return null;
  const { film: { iso, time: t }, fired, bias, cm } = seen, d = new Date(time), two = n => String(n).padStart(2, "0"), away = -d.getTimezoneOffset();
  const speed = -Math.log2(t), of = (n, whole) => whole ? [Math.round(n * whole), whole] : asFraction(n);
  const values = {
    date: () => `${d.getFullYear()}:${two(d.getMonth() + 1)}:${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`,
    zone: () => `${away < 0 ? "-" : "+"}${two(Math.floor(Math.abs(away) / 60))}:${two(Math.abs(away) % 60)}`,
    shutter: (whole, step = 1) => whole ? [Math.round(t * whole / step) * step, whole] : [1, Math.round(1 / t)],
    iso: () => Math.round(iso), speed: whole => of(speed, whole), slow: whole => of(-speed, whole), bias: whole => of(bias, whole),
    bright: whole => of(own.wide + speed - Math.log2(iso / 3.125), whole), // follows from the others (APEX)
    flash: (no, yes) => fired ? yes : no, away: whole => of(cm / 100, whole),
    width: () => w, height: () => h, turned: () => own.turned ? 6 : 1,
    // The version that original photos from that time have; none if there are none from the year before it.
    software: () => typeof own.software === "string" ? own.software : own.software?.filter(([from]) => { const age = time - new Date(from); return age >= 0 && age < 400 * 864e5; }).pop()?.[1],
  };
  const fill = list => list.map(([tag, type, value, ...how]) => [tag, type, typeof value === "string" && value[0] === "@" ? values[value.slice(1)](...how) : value]).filter(([, , value]) => value != null && !(Array.isArray(value) && value.some(n => !Number.isFinite(n))));
  const main = fill(own.main), more = fill(own.more), index = own.index ? [[1, "text", "R98"], [2, "raw", [48, 49, 48, 48]]] : null;
  const out = [], little = own.little, put = (n, size, at = out.length) => { for (let i = 0; i < size; i++) out[at + i] = n >>> 8 * (little ? i : size - 1 - i) & 255; };
  const bytes = (type, value) => {
    const start = out.length;
    if (type === "text") { for (const c of value) out.push(c.charCodeAt(0) & 127); out.push(0); }
    else if (type === "raw") out.push(...value);
    else for (const n of [value].flat(Infinity)) put(n, type.endsWith("ratio") ? 4 : EXIF_TYPES[type][1]);
    return out.splice(start);
  };
  const list = fields => { // gives where the value of each field is
    const at = {}, all = [...fields].sort((a, b) => a[0] - b[0]);
    put(all.length, 2);
    const table = out.length; let after = table + all.length * 12 + 4;
    const datas = all.map(([, type, value]) => bytes(type, value));
    all.forEach(([tag, type], i) => { const [code, size] = EXIF_TYPES[type]; put(tag, 2); put(code, 2); put(datas[i].length / size, 4); at[tag] = out.length; if (datas[i].length > 4) { put(after, 4); after += datas[i].length + datas[i].length % 2; } else out.push(...datas[i], ...Array(4 - datas[i].length).fill(0)); });
    put(0, 4);
    for (const data of datas) if (data.length > 4) out.push(...data, ...(data.length % 2 ? [0] : []));
    return at;
  };
  out.push(...(little ? [0x49, 0x49] : [0x4d, 0x4d])); put(42, 2); put(8, 4);
  const first = list(more.length ? [...main, [0x8769, "long", 0]] : main);
  if (more.length) {
    put(out.length, 4, first[0x8769]);
    const second = list(index ? [...more, [0xa005, "long", 0]] : more);
    if (index) { put(out.length, 4, second[0xa005]); list(index); }
  }
  return Uint8Array.from([0x45, 0x78, 0x69, 0x66, 0, 0, ...out]);
}
// Many phones store an upright photo lying on its side, with a note to turn it.
function onItsSide({ width, height, data }) {
  const from = new Uint32Array(data.buffer, data.byteOffset, width * height), to = new Uint32Array(width * height);
  for (let y = 0, p = 0; y < width; y++) for (let x = 0, at = width - 1 - y; x < height; x++, at += width) to[p++] = from[at];
  return { width: height, height: width, data: new Uint8Array(to.buffer) };
}
