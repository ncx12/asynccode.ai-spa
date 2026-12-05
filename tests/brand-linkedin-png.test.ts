import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('LinkedIn brand PNG', () => {
  it('has the required PNG dimensions, opaque color type and size', () => {
    const png = readFileSync('public/assets/brand/asyncode-linkedin-300.png');

    expect(png.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    expect(png.readUInt32BE(8)).toBe(13);
    expect(png.toString('ascii', 12, 16)).toBe('IHDR');
    expect(png.readUInt32BE(16)).toBe(300);
    expect(png.readUInt32BE(20)).toBe(300);
    expect([0, 2]).toContain(png[25]);
    expect(png.length).toBeLessThan(100_000);
  });
});
