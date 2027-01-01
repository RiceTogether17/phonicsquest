/**
 * Illustrations for the shared Giri teaching-card component.
 * Atlas cells are curated illustrations from Samurice Dino Slash. The
 * alphabetical keys match the row-major order of the sheet; add a new sheet
 * for future batches rather than moving cells children may have cached.
 */
import atlasUrl from '../assets/giri-card-art.webp';
import { wordPicture } from '../data/words.js';

const COLUMNS = 8;
const KEYS = [
  'bag',
  'bat',
  'bed',
  'bike',
  'boat',
  'bone',
  'box',
  'bud',
  'bug',
  'bus',
  'cake',
  'can',
  'cat',
  'chip',
  'coat',
  'crab',
  'cup',
  'dog',
  'duck',
  'fan',
  'feet',
  'fish',
  'flag',
  'fox',
  'frog',
  'gift',
  'goat',
  'hand',
  'hat',
  'hen',
  'jam',
  'jet',
  'kit',
  'kite',
  'lake',
  'leg',
  'lip',
  'log',
  'man',
  'map',
  'mat',
  'moon',
  'mop',
  'mud',
  'nest',
  'net',
  'nose',
  'nut',
  'pan',
  'pen',
  'pig',
  'pin',
  'pond',
  'pot',
  'rain',
  'rat',
  'road',
  'rose',
  'seed',
  'shed',
  'ship',
  'shop',
  'stamp',
  'stump',
  'sun',
  'tap',
  'top',
  'van',
  'web',
  'wig',
  'yak',
  'zip',
];
const ROWS = Math.ceil(KEYS.length / COLUMNS);
const cells = new Map(KEYS.map((key, i) => [key, i]));

export function hasWordArtwork(word) {
  return Boolean(word && (cells.has(word.word) || wordPicture(word)));
}

/**
 * Put the illustration in a decorative node; the caller owns the semantic
 * label and may turn it off entirely if the activity is listening-only.
 *
 * @param {HTMLElement} host
 * @param {import('../data/words.js').Word} word
 * @param {() => void} [onMissing]
 * @returns {boolean}
 */
export function renderWordArtwork(host, word, onMissing) {
  const emoji = wordPicture(word);
  const index = word && cells.get(word.word);
  host.replaceChildren();
  if (index == null) {
    host.textContent = emoji;
    return Boolean(emoji);
  }

  const crop = document.createElement('span');
  crop.className = 'phonics-art-tile';
  crop.setAttribute('aria-hidden', 'true');
  const image = document.createElement('img');
  image.alt = '';
  image.decoding = 'async';
  image.draggable = false;
  image.style.width = `${COLUMNS * 100}%`;
  image.style.height = `${ROWS * 100}%`;
  image.style.left = `-${(index % COLUMNS) * 100}%`;
  image.style.top = `-${Math.floor(index / COLUMNS) * 100}%`;
  image.addEventListener(
    'error',
    () => {
      // A disconnected tile belongs to a previous word, not the active card.
      if (crop.parentNode !== host) return;
      host.textContent = emoji;
      if (!emoji) onMissing?.();
    },
    { once: true },
  );
  crop.append(image);
  host.append(crop);
  image.src = atlasUrl;
  return true;
}
