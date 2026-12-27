// Custom minimalist 183-day passport/calendar stamp icon for id-kitas-183 (#f5f3ec ink on #225443 emerald with #c9963b accent).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function distToBox(px, py, x1, y1, x2, y2) {
  const dTop = distToSegment(px, py, x1, y1, x2, y1);
  const dBot = distToSegment(px, py, x1, y2, x2, y2);
  const dLeft = distToSegment(px, py, x1, y1, x1, y2);
  const dRight = distToSegment(px, py, x2, y1, x2, y2);
  return Math.min(dTop, dBot, dLeft, dRight);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.038;
  const dotR = n * 0.052;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // Outer calendar/passport frame
      const dFrame = distToBox(u, v, n * 0.20, n * 0.24, n * 0.80, n * 0.78);
      // Top binding ticks
      const dPin1 = distToSegment(u, v, n * 0.34, n * 0.16, n * 0.34, n * 0.28);
      const dPin2 = distToSegment(u, v, n * 0.66, n * 0.16, n * 0.66, n * 0.28);
      // Horizontal header bar
      const dHeader = distToSegment(u, v, n * 0.20, n * 0.38, n * 0.80, n * 0.38);
      // Progress bar inside card + 183 marker tick
      const dBar = distToSegment(u, v, n * 0.30, n * 0.56, n * 0.70, n * 0.56);
      const dTick = distToSegment(u, v, n * 0.60, n * 0.48, n * 0.60, n * 0.66);
      const dDot = Math.hypot(u - n * 0.60, v - n * 0.56);
      const isLine = Math.min(dFrame, dPin1, dPin2, dHeader, dBar) < stroke || dTick < stroke * 0.85;
      const isDot = dDot < dotR;
      const color = isDot ? 0xc9963b : isLine ? 0xf5f3ec : 0x225443;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
