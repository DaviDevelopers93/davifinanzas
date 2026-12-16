// Genera los iconos PNG de DaviFinanzas sin dependencias: fondo azul primario y una hoja blanca.
// Uso: node make-icons.js
const fs = require('fs'), zlib = require('zlib');
function crc32(buf) { let c, crc = ~0; for (const b of buf) { c = (crc ^ b) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; } return ~crc >>> 0; }
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, crc]); }
function distSeg(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay; const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - ax - t * dx, py - ay - t * dy); }
const BLUE = [0, 49, 114], WHITE = [255, 255, 255];
const k = 80 / Math.SQRT2, R = 170;               // hoja = intersección de dos círculos sobre la diagonal
const c1 = [256 + k, 256 + k], c2 = [256 - k, 256 - k];
function colorAt(X, Y) {
  const leaf = Math.hypot(X - c1[0], Y - c1[1]) < R && Math.hypot(X - c2[0], Y - c2[1]) < R;
  if (!leaf) return BLUE;
  return distSeg(X, Y, 190, 322, 330, 182) < 9 ? BLUE : WHITE; // nervio central
}
function png(size) {
  const ss = 3, raw = Buffer.alloc((size * 4 + 1) * size), s = size / 512;
  for (let y = 0; y < size; y++) { raw[y * (size * 4 + 1)] = 0; for (let x = 0; x < size; x++) {
    const acc = [0, 0, 0];
    for (let i = 0; i < ss; i++) for (let j = 0; j < ss; j++) { const c = colorAt((x + (i + .5) / ss) / s, (y + (j + .5) / ss) / s); acc[0] += c[0]; acc[1] += c[1]; acc[2] += c[2]; }
    const o = y * (size * 4 + 1) + 1 + x * 4;
    raw[o] = acc[0] / ss / ss; raw[o + 1] = acc[1] / ss / ss; raw[o + 2] = acc[2] / ss / ss; raw[o + 3] = 255; } }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
for (const n of [180, 192, 512]) fs.writeFileSync(`icon-${n}.png`, png(n));
