/**
 * PhonicsQuest – Phoneme Display Component
 *
 * Renders the color-coded phoneme tiles with diacritics below the word display.
 */

import { DIACRITICS, phonemeKeyFor } from '../data/words.js';
import { renderGiriWordCard } from './giriWordCard.js';
import { hasWordArtwork } from './wordArtwork.js';

/**
 * Map phoneme type codes to CSS class names.
 * Exported so other sound-level visuals (soundBoxes.js) inherit exactly the
 * same colour language rather than defining a second, drifting copy.
 */
export const TYPE_CLASS = {
  c: 'consonant',
  sv: 'short-vowel',
  lv: 'long-vowel',
  d: 'digraph',
  bl: 'blend',
  se: 'silent-e',
  rc: 'r-control',
  dp: 'diphthong',
  sf: 'suffix',
  p: 'suffix', // prefix tile reuses the suffix tile colour
  soft_c: 'consonant',
  soft_g: 'consonant',
};

/** Human-readable labels for phoneme types (also used in aria-labels). */
export const TYPE_LABEL = {
  c: 'consonant',
  sv: 'short vowel',
  lv: 'long vowel',
  d: 'digraph',
  bl: 'blend',
  se: 'silent e',
  rc: 'r-controlled',
  dp: 'diphthong',
  sf: 'suffix',
  p: 'prefix',
  soft_c: 'soft c (/s/)',
  soft_g: 'soft g (/j/)',
};

/**
 * Render phoneme tiles into a container.
 * Each tile shows the grapheme, a diacritic mark, and a type label.
 *
 * @param {import('../data/words.js').Word} word
 * @param {HTMLElement} container  typically #phoneme-row
 * @param {object} [opts]
 * @param {boolean} [opts.showDiacritics=true]
 * @param {boolean} [opts.showLabels=false]
 * @param {number[]} [opts.hiddenIndices]  indices to show as "?" (for Missing Sound mode)
 * @param {number[]} [opts.revealedIndices]  only show these (for Blend mode sequential reveal)
 * @param {number|null} [opts.targetIndex]  the sound the round asked about
 *   (First / Last / Middle Sound). Ringed at reveal so the child can see
 *   *which* position they just identified — without it every tile reads
 *   equally and the position half of the skill goes unreinforced.
 */
export function renderPhonemes(word, container, opts = {}) {
  const {
    showDiacritics = true,
    showLabels = false,
    hiddenIndices = [],
    revealedIndices = null,
    targetIndex = null,
  } = opts;

  container.innerHTML = '';

  for (let i = 0; i < word.graphemes.length; i++) {
    const grapheme = word.graphemes[i];
    const type = word.types[i];
    const isHidden = hiddenIndices.includes(i);
    const isRevealed = revealedIndices === null || revealedIndices.includes(i);

    const isTarget = i === targetIndex;
    const tile = document.createElement('div');
    tile.className = `phoneme-tile${isTarget ? ' phoneme-tile--target' : ''}`;
    tile.setAttribute('role', 'listitem');
    if (isTarget) tile.dataset.target = 'true';

    // Symbol (the grapheme letter)
    const symbol = document.createElement('span');
    symbol.className = `phoneme-symbol phoneme-symbol--${TYPE_CLASS[type] || 'consonant'}`;

    if (isHidden) {
      symbol.textContent = '?';
      symbol.classList.add('phoneme-symbol--hidden');
      symbol.setAttribute('aria-label', 'missing sound');
    } else if (!isRevealed) {
      symbol.textContent = '•';
      symbol.classList.add('phoneme-symbol--unrevealed');
      symbol.setAttribute('aria-label', 'unrevealed sound');
    } else {
      // Suffix tiles are stored with a leading dash ('-ing'); inside a word
      // the dash is not a letter, and "jump-ing" is not how it is spelt.
      const shown = type === 'sf' ? String(grapheme).replace(/^-/, '') : grapheme;
      symbol.textContent = shown;
      symbol.setAttribute(
        'aria-label',
        `${shown}, ${TYPE_LABEL[type] || type}${isTarget ? ', the sound you were listening for' : ''}`,
      );
    }

    tile.appendChild(symbol);

    // Diacritic mark (for vowels)
    if (showDiacritics && isRevealed && !isHidden) {
      const text = diacriticFor(word, i);
      if (text) {
        const mark = document.createElement('span');
        mark.className = 'phoneme-diacritic';
        mark.textContent = text;
        tile.appendChild(mark);
      }
    }

    // Type label
    if (showLabels && isRevealed && !isHidden) {
      const label = document.createElement('span');
      label.className = 'phoneme-label';
      label.textContent = TYPE_LABEL[type] || '';
      tile.appendChild(label);
    }

    // Pop-in animation for revealed tiles (staggered)
    if (isRevealed && !isHidden) {
      tile.classList.add('phoneme-tile--pop');
      tile.style.animationDelay = `${i * 100}ms`;
    }

    container.appendChild(tile);
  }
}

/**
 * The short / long mark shown over a vowel tile, or ''.
 *
 * When the word says the tile differently from its spelling's rule (the u
 * in "bush", the o in "redo", the a in "unable"), the mark follows the sound
 * the tile really plays. A mark for a different vowel letter (an o that says
 * /u/ in "lovable") would only confuse, so those tiles get none.
 *
 * @param {import('../data/words.js').Word} word
 * @param {number} i
 * @returns {string}
 */
export function diacriticFor(word, i) {
  const grapheme = String(word.graphemes[i] ?? '');
  const type = word.types[i];
  const key = phonemeKeyFor(word.word, i, grapheme);
  if (key) {
    const m = /^(long_)?([aeiou])$/.exec(key);
    if (!m || m[2] !== grapheme.toLowerCase()) return '';
    return DIACRITICS[m[2]][m[1] ? 'lv' : 'sv'];
  }
  const vowelBase = grapheme.toLowerCase().replace('ee', 'e').replace('ay', 'a');
  const diacriticMap = DIACRITICS[vowelBase];
  if (!diacriticMap) return '';
  if (type === 'sv') return diacriticMap.sv;
  if (type === 'lv') return diacriticMap.lv;
  return '';
}

/**
 * Shared target card for phonics rounds. Keep the current prompt's rules:
 * picture-only prompts still get only a faithful image; a listening-only
 * prompt gets a branded back with no word, image, or accessible answer.
 * A worked example or post-answer reveal may use a full context scene.
 *
 * @param {import('../data/words.js').Word} word
 * @param {HTMLElement} emojiEl #word-emoji, kept for the existing layout and confirmation flow
 * @param {boolean} [show=true]
 * @param {{omit?: boolean, reveal?: boolean}} [opts]
 */
export function renderWordImage(word, emojiEl, show = true, opts = {}) {
  if (!emojiEl) return;
  const wrap = emojiEl.closest('.word-image-wrap');
  const visible = Boolean(word && !opts.omit);
  if (wrap) {
    wrap.classList.toggle('word-image-wrap--giri', visible);
    wrap.style.display = visible ? '' : 'none';
    wrap.setAttribute('aria-hidden', String(!visible));
    wrap.removeAttribute('aria-label');
    wrap.removeAttribute('role');
  }
  if (!visible) {
    emojiEl.replaceChildren();
    return;
  }
  const faceUp = show && (opts.reveal || hasWordArtwork(word));
  renderGiriWordCard(word, emojiEl, {
    showEmoji: faceUp,
    pose: faceUp ? (opts.reveal ? 'present' : 'point') : 'think',
  });
}
