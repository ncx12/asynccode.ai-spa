import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';

const PNG_PATH = 'public/assets/brand/asyncode-linkedin-stacked-300.png';
const SVG_PATH = 'public/assets/brand/asyncode-linkedin-stacked-300.svg';

function decodePngHeader(buf: Buffer) {
  // PNG Header spec: https://www.w3.org/TR/PNG/#5PNG-file-signature
  if (!(buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E)) throw new Error('Not PNG');
  // IHDR at offset 8, 13 bytes
  const ihdrPos = buf.indexOf(Buffer.from('IHDR')) - 4;
  const w = buf.readUInt32BE(ihdrPos + 8);
  const h = buf.readUInt32BE(ihdrPos + 12);
  const colorType = buf[ihdrPos + 17];
  // Search for tRNS chunk
  const trnsChunkIdx = buf.indexOf(Buffer.from('tRNS'));
  return { w, h, colorType, hasTRNS: trnsChunkIdx !== -1 };
}

function readSvgComponentColors(svg: string) {
  return [/#0D0F14/g, /#2F5BFF/g, /#8A8F99/g].map(r => r.test(svg));
}

function noTextElements(svg: string): boolean {
  return !/<text\b/i.test(svg);
}

describe('asyncode-linkedin-stacked-300: SVG & PNG avatar', () => {
  it('SVG contains correct viewBox, colors, no text', () => {
    const svg = readFileSync(SVG_PATH, 'utf8');
    expect(/viewBox="0 0 300 300"/.test(svg)).toBe(true);
    expect(/<rect[^>]+fill=(['\"])?#?fff/i.test(svg)).toBe(true);
    const [hasBlack, hasBlue, hasGray] = readSvgComponentColors(svg);
    expect(hasBlack).toBe(true);   // #0D0F14
    expect(hasBlue).toBe(true);    // #2F5BFF
    expect(hasGray).toBe(true);    // #8A8F99
    expect(noTextElements(svg)).toBe(true);
  });
  it('PNG is 300x300, RGB, no tRNS (no alpha)', () => {
    const buf = readFileSync(PNG_PATH);
    const header = decodePngHeader(buf);
    expect(header.w).toBe(300);
    expect(header.h).toBe(300);
    expect(header.colorType).toBe(2); // 2 = RGB, no alpha
    expect(header.hasTRNS).toBe(false);
  });
  it('PNG: nonwhite pixels bbox is centered and inside radius', () => {
    const buf = readFileSync(PNG_PATH);
    // Very basic chunk parsing for IDAT data
    const png = require('pngjs').PNG.sync.read(buf);
    let minX = 299, minY = 299, maxX = 0, maxY = 0, found = 0;
    for (let y = 0; y < 300; y++) {
      for (let x = 0; x < 300; x++) {
        const i = (y * 300 + x) * 4;
        const r = png.data[i], g = png.data[i+1], b = png.data[i+2];
        if (!(r === 255 && g === 255 && b === 255)) {
          if (x < minX) minX = x; if (y < minY) minY = y;
          if (x > maxX) maxX = x; if (y > maxY) maxY = y;
          found++;
        }
      }
    }
    expect(found).toBeGreaterThan(1000);
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    expect(Math.abs(centerX - 150)).toBeLessThanOrEqual(1);
    expect(Math.abs(centerY - 150)).toBeLessThanOrEqual(1);
    // Sprawdzamy, że max od środka <= 132 px (margines 12%)
    function dist(x: number, y: number): number {
      return Math.sqrt((x-150)*(x-150)+(y-150)*(y-150));
    }
    expect(dist(minX, minY)).toBeLessThanOrEqual(132);
    expect(dist(maxX, minY)).toBeLessThanOrEqual(132);
    expect(dist(minX, maxY)).toBeLessThanOrEqual(132);
    expect(dist(maxX, maxY)).toBeLessThanOrEqual(132);
  });
});
