import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, beforeEach } from 'vitest';
import { MODES } from '../modes/index.js';
import {
  MODE_ART,
  DESTINATION_ART,
  JOURNEY_ART,
  activityArtUrl,
  decorateActivityNavigation,
  setGameArtwork,
  setPrimaryArtwork,
} from '../components/activityArt.js';

const root = resolve(import.meta.dirname, '../..');
const artwork = resolve(root, 'public/images/giri-activity-v1');

beforeEach(() => {
  const doc = new DOMParser().parseFromString(
    readFileSync(resolve(root, 'index.html'), 'utf8'),
    'text/html',
  );
  document.body.innerHTML = doc.body.innerHTML;
});

describe('Giri activity artwork coverage', () => {
  it('covers every registered phonics mode and unique home activity', () => {
    expect(Object.keys(MODE_ART).sort()).toEqual(Object.keys(MODES).sort());
    const keys = [...Object.values(MODE_ART), ...Object.values(DESTINATION_ART)];
    expect(new Set(keys).size).toBe(keys.length);
    for (const key of [...keys, ...Object.values(JOURNEY_ART)]) {
      expect(existsSync(resolve(artwork, key + '.webp')), key).toBe(true);
    }
    decorateActivityNavigation();
    const cardIcons = document.querySelectorAll(
      '#screen-home :is(.mode-card,.stories-banner,.home-parents-btn)',
    );
    for (const card of cardIcons) {
      const image = card.querySelector('.giri-activity-art');
      expect(image, card.id || card.dataset.mode).not.toBeNull();
      expect(image.alt).toBe('');
      expect(image.getAttribute('aria-hidden')).toBe('true');
      expect(image.getAttribute('loading')).toBe('lazy');
    }
    expect(document.querySelectorAll('.home-tab .giri-activity-art')).toHaveLength(4);
    expect(document.querySelectorAll('.home-group__summary .giri-activity-art')).toHaveLength(6);
    // Calling the decorator again neither duplicates sections nor strips labels.
    const count = document.querySelectorAll('#screen-home .giri-activity-art').length;
    decorateActivityNavigation();
    expect(document.querySelectorAll('#screen-home .giri-activity-art')).toHaveLength(count);
  });

  it('updates decorations on a mode switch without modifying answer content or progress', () => {
    const count = document.getElementById('game-progress-count');
    count.textContent = 'Word 3';
    const answer = document.getElementById('mode-area');
    answer.textContent = 'unchanged';
    setGameArtwork('first', 'First Sound');
    expect(document.querySelector('.giri-game-badge img').getAttribute('src')).toBe(
      activityArtUrl('first'),
    );
    setGameArtwork('last', 'Last Sound');
    expect(document.querySelectorAll('.giri-game-badge')).toHaveLength(1);
    expect(document.querySelector('.giri-game-badge img').getAttribute('src')).toBe(
      activityArtUrl('last'),
    );
    expect(count.textContent).toBe('Word 3');
    expect(answer.textContent).toBe('unchanged');
    setPrimaryArtwork('synthesis');
    expect(document.querySelector('#primary-placeholder-icon img').getAttribute('src')).toBe(
      activityArtUrl('synthesis'),
    );
  });

  it('keeps the complete offline image pack under 1.4 MiB', () => {
    const files = readdirSync(artwork);
    expect(files.length).toBeGreaterThanOrEqual(80);
    expect(files.every((name) => name.endsWith('.webp'))).toBe(true);
    const total = files.reduce((sum, name) => sum + statSync(resolve(artwork, name)).size, 0);
    expect(total).toBeLessThan(1.4 * 1024 * 1024);
  });
});
