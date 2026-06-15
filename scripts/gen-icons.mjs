// Generates Lume's PWA icons (gradient + rounded "L" glyph) without any image deps.
import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";

function crc32(buf) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = new Int32Array(256).map((_, n) => {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      return c;
    });
  }
  let c = ~0;
  for (const b of buf) c = table[(c ^ b) & 0xff] ^ (c >>> 8);
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function png(width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0; // filter: none
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// Signed distance to a rounded rectangle centered at (cx, cy)
function sdRoundRect(px, py, cx, cy, hw, hh, r) {
  const dx = Math.abs(px - cx) - (hw - r);
  const dy = Math.abs(py - cy) - (hh - r);
  const ox = Math.max(dx, 0);
  const oy = Math.max(dy, 0);
  return Math.hypot(ox, oy) + Math.min(Math.max(dx, dy), 0) - r;
}

const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (d, aa) => Math.max(0, Math.min(1, 0.5 - d / aa));

function makeIcon(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const bgTop = [13, 18, 31]; // deep navy
  const gFrom = [52, 211, 153]; // emerald
  const gTo = [56, 189, 248]; // sky
  const aa = Math.max(1.5, size / 256);

  // Glyph: bold rounded "L" built from two bars
  const u = size / 100;
  const barW = 16 * u;
  const vx = 40 * u, vyTop = 24 * u, vyBot = 76 * u; // vertical bar
  const hy = 76 * u, hxL = 32 * u, hxR = 68 * u; // horizontal bar (merges with vertical)
  const r = barW / 2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const t = (x + y) / (2 * size);
      // Background: navy with a soft gradient glow toward top-left
      const glow = Math.max(0, 1 - Math.hypot(x - size * 0.2, y - size * 0.1) / (size * 0.9));
      let rC = lerp(bgTop[0], 22, t) + glow * 18;
      let gC = lerp(bgTop[1], 26, t) + glow * 34;
      let bC = lerp(bgTop[2], 40, t) + glow * 30;

      // Gradient "L" glyph
      const dV = sdRoundRect(x, y, vx + r - barW / 2, (vyTop + vyBot) / 2, barW / 2, (vyBot - vyTop) / 2, r);
      const dH = sdRoundRect(x, y, (hxL + hxR) / 2, hy - r + barW / 2, (hxR - hxL) / 2, barW / 2, r);
      const d = Math.min(dV, dH);
      const cov = smooth(d, aa * 2);
      if (cov > 0) {
        const gt = (x / size + y / size) / 2;
        const gr = lerp(gFrom[0], gTo[0], gt);
        const gg = lerp(gFrom[1], gTo[1], gt);
        const gb = lerp(gFrom[2], gTo[2], gt);
        rC = lerp(rC, gr, cov);
        gC = lerp(gC, gg, cov);
        bC = lerp(bC, gb, cov);
      }

      rgba[i] = Math.min(255, Math.round(rC));
      rgba[i + 1] = Math.min(255, Math.round(gC));
      rgba[i + 2] = Math.min(255, Math.round(bC));
      rgba[i + 3] = 255;
    }
  }
  return png(size, size, rgba);
}

for (const [file, size] of [
  ["public/icon-192.png", 192],
  ["public/icon-512.png", 512],
  ["public/apple-touch-icon.png", 180],
]) {
  writeFileSync(file, makeIcon(size));
  console.log("wrote", file);
}
