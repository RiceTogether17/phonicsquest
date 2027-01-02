import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SIGHT_SENTENCES } from '../data/sightSentences.js';
import { STORIES } from '../data/stories.js';

const dir = resolve(import.meta.dirname, '../../public/images');

describe('Giri reading art', () => {
  it('has a unique optimised WebP for every sentence and story', () => {
    const groups = [
      [
        'sight-sentences',
        Object.values(SIGHT_SENTENCES)
          .flat()
          .map((s) => s.img),
        150,
      ],
      ['stories', STORIES.map((s) => s.illustration), 82],
    ];
    const hashes = new Set();
    let bytes = 0;
    for (const [folder, files, count] of groups) {
      expect(files).toHaveLength(count);
      expect(new Set(files).size).toBe(count);
      expect(readdirSync(resolve(dir, folder)).sort()).toEqual([...files].sort());
      for (const file of files) {
        expect(file).toMatch(/\.webp$/);
        const image = readFileSync(resolve(dir, folder, file));
        expect(image.toString('ascii', 0, 4)).toBe('RIFF');
        expect(image.toString('ascii', 8, 12)).toBe('WEBP');
        expect(image.length).toBeLessThan(65000);
        hashes.add(createHash('sha256').update(image).digest('hex'));
        bytes += image.length;
      }
    }
    expect(hashes.size).toBe(232);
    expect(bytes).toBeLessThan(10_000_000);
  });
});
