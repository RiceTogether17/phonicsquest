/**
 * Blend It word audit.
 *
 * A teacher leads a class through Blend It from one screen, so every word in
 * every stage is read aloud by a room of children. This file guards what a
 * full check of the stages found wrong:
 *
 *  - a stage must not use a spelling the class has not been taught yet
 *    ("shred" in Phase 2 needs sh; "race" in Long A needs soft c);
 *  - every tile must play a recorded sound, and the right one (the n in
 *    "bank" is /ng/; the s in "nose" is /z/);
 *  - a vowel that breaks its own rule (bush, pull) cannot be sounded out;
 *  - a stage must have enough words at the child's level to practise with
 *    (Soft c and g at level 1 used to be the single word "gem");
 *  - the tiles must spell the word as it is written (no "-ing").
 */
import { describe, it, expect, vi } from 'vitest';

import { WORDS, phonemeNotation, spokenForm } from '../data/words.js';
import { CURRICULUM, PHASES } from '../data/curriculum.js';
import { progress, isStageHiddenForMode } from '../modules/progress.js';
import { getStagesForMode } from '../modules/phonicsProgression.js';
import { tileSoundKeys } from '../modules/audio.js';
import { renderPhonemes, diacriticFor } from '../components/phonemeDisplay.js';

// Blend It's own audio is silenced; tileSoundKeys stays real.
vi.mock('../modules/audio.js', async (importOriginal) => {
  const real = await importOriginal();
  const audio = {
    speakPhoneme: vi.fn(async () => {}),
    speakChunk: vi.fn(async () => {}),
    speakWord: vi.fn(async () => {}),
  };
  return { ...real, audio };
});

const STAGES = getStagesForMode('blend', CURRICULUM, PHASES).filter(
  (s) => !isStageHiddenForMode(s.group, 'blend'),
);

/** Every word Blend It can show for a stage, at any level. */
const blendPool = (stage, maxLevel = 99) =>
  progress.getAdaptivePool(100000, { group: stage.group, mode: 'blend', maxLevel });

const byId = (id) => WORDS.find((w) => w.id === id);

const FIRST_DIGRAPHS = new Set(['sh', 'ch', 'th', 'wh', 'ck', 'ng', 'll', 'ss', 'ff', 'zz']);

/**
 * The phase that first teaches a tile, from the curriculum's phase order:
 * 1 CVC, 2 initial blends, 3 final blends, 4 digraphs, 5 CCVCC, 6 long
 * vowels, 7 r-controlled / tch / dge / ph / soft c and g, 8 oi ou aw,
 * 9 suffixes, 10 prefixes and long words. 99 = taught nowhere.
 */
function phaseTaught(grapheme, type) {
  const g = String(grapheme).toLowerCase().replace(/^-/, '');
  switch (type) {
    case 'c':
      if (g.length === 1) return 1;
      if (/^(.)\1$/.test(g)) return 4; // doubled letters, one sound
      return 99;
    case 'sv':
      if ('aeiou'.includes(g) && g.length === 1) return 1;
      return g === 'oo' ? 6 : 99;
    case 'bl':
      return /sh|th|ch|ph|wh/.test(g) ? 4 : 2;
    case 'd':
      if (FIRST_DIGRAPHS.has(g)) return 4;
      if (['tch', 'dge', 'ph', 'se'].includes(g)) return 7;
      return 99;
    case 'lv':
    case 'se':
      return 6;
    case 'rc':
    case 'soft_c':
    case 'soft_g':
      return 7;
    case 'dp':
      return 8;
    case 'sf':
      return 9;
    case 'p':
      return 10;
    default:
      return 99;
  }
}

describe('Blend It stages only use what has been taught', () => {
  it.each(STAGES.map((s) => [s.id, s]))('%s', (_id, stage) => {
    const early = [];
    for (const word of blendPool(stage)) {
      word.graphemes.forEach((g, i) => {
        let taught = phaseTaught(g, word.types[i]);
        // A spelling no stage teaches as a rule ("sc" in science) is fine in
        // the last phase, which teaches long words one by one.
        if (taught === 99 && word.phonemeKeys?.[i]) taught = 10;
        if (taught > stage.phase) early.push(`${word.word} (${g}, phase ${taught})`);
      });
    }
    expect(early, `${stage.id} is Phase ${stage.phase}`).toEqual([]);
  });

  it('keeps the soft c / g words for their own stage', () => {
    const longA = STAGES.find((s) => s.id === 'long-a-ae');
    const words = blendPool(longA).map((w) => w.word);
    expect(words).toContain('cake');
    expect(words).not.toContain('race');
    const soft = blendPool(STAGES.find((s) => s.id === 'cons-soft-cg')).map((w) => w.word);
    expect(soft).toEqual(expect.arrayContaining(['race', 'ice', 'huge', 'gem']));
    expect(soft).not.toContain('voice'); // oi comes a phase later
    expect(soft).not.toContain('science'); // a Phase 10 word
  });
});

describe('Blend It never asks a class to sound out an exception', () => {
  it('leaves out sight words and vowels that break their rule', () => {
    for (const stage of STAGES) {
      for (const word of blendPool(stage)) {
        expect(word.pattern, word.word).not.toBe('sight');
        expect(word.irregularVowel ?? false, `${word.word} in ${stage.id}`).toBe(false);
      }
    }
  });
});

describe('every tile plays the right recorded sound', () => {
  const allBlendWords = [
    ...new Map(STAGES.flatMap((s) => blendPool(s)).map((w) => [w.id, w])).values(),
  ];

  it('no tile falls back to the device voice', () => {
    const voiced = [];
    for (const word of allBlendWords) {
      word.graphemes.forEach((g, i) => {
        const keys = tileSoundKeys(g, word.types[i], {
          word: word.word,
          index: i,
          prevGrapheme: i ? word.graphemes[i - 1] : null,
        });
        if (!keys) voiced.push(`${word.word}: ${g}`);
      });
    }
    expect(voiced).toEqual([]);
  });

  it('plays /ng/ for the n in nk (bank is b-a-ng-k)', () => {
    const nk = allBlendWords.filter((w) => w.graphemes.includes('nk'));
    expect(nk.length).toBeGreaterThan(10);
    for (const word of nk) {
      const i = word.graphemes.indexOf('nk');
      expect(tileSoundKeys('nk', word.types[i], { word: word.word, index: i }), word.word).toEqual([
        'ng',
        'k',
      ]);
    }
  });

  it.each(['nose', 'rose', 'pose', 'fuse', 'use', 'noise'])('the s in "%s" says /z/', (id) => {
    const word = byId(id);
    const i = word.graphemes.findIndex((g) => g === 's' || g === 'se');
    expect(tileSoundKeys(word.graphemes[i], word.types[i], { word: word.word, index: i })).toEqual([
      'z',
    ]);
    expect(word.phonemes[i]).toBe('/z/');
  });

  it('prints the same -ed sound it plays', () => {
    expect(byId('jumped').phonemes.at(-1)).toBe('/t/');
    expect(byId('filled').phonemes.at(-1)).toBe('/d/');
    expect(byId('landed').phonemes.slice(-2)).toEqual(['/ɪ/', '/d/']);
  });

  it('a tile typed long plays a long sound ("unable" says ay)', () => {
    expect(byId('unable').types[1]).toBe('lv');
    expect(phonemeNotation('a', 'lv')).toEqual(['/a/']);
  });
});

describe('the voice says the word the tiles teach', () => {
  // Spellings with two pronunciations. A bank word that has one must tell the
  // voice which, or "read" can come out as the past tense /red/.
  const TWO_WAYS = ['read', 'lead', 'row', 'sow', 'bow', 'tear', 'wind', 'close', 'live', 'wound'];

  it('every two-way spelling in Blend It carries a spoken form', () => {
    const ids = new Set(STAGES.flatMap((s) => blendPool(s)).map((w) => w.word.toLowerCase()));
    for (const w of TWO_WAYS) {
      if (ids.has(w)) expect(spokenForm(w), w).not.toBe(w);
    }
    expect(spokenForm('read')).toBe('reed');
    expect(spokenForm('cat')).toBe('cat');
  });
});

describe('words fit for a class to read aloud', () => {
  // Slang, words few children know, and words with nothing to picture.
  // Taken out after the full check; listed so they are not added back.
  const LEFT_OUT = [
    'sup',
    'yep',
    'gal',
    'mod',
    'rep',
    'kip',
    'vim',
    'dub',
    'nub',
    'cud',
    'bob',
    'pock',
    'beck',
    'muck',
    'mull',
    'prim',
    'glob',
    'funk',
    'hulk',
    'dean',
    'rue',
    'flue',
    'muse',
  ];

  it('none of the left-out words is back in the bank', () => {
    const bank = new Set(WORDS.map((w) => w.word));
    expect(LEFT_OUT.filter((w) => bank.has(w))).toEqual([]);
  });

  it('"bow" is not taught as /ow/ next to a picture of a ribbon', () => {
    expect(WORDS.find((w) => w.word === 'bow' && w.group === 'diphthongs')).toBeUndefined();
  });

  it('each stage lists a word once, and the tiles spell the word', () => {
    for (const stage of STAGES) {
      const pool = blendPool(stage);
      const words = pool.map((w) => w.word.toLowerCase());
      expect(new Set(words).size, stage.id).toBe(words.length);
      for (const w of pool) {
        expect(w.graphemes.join('').replace(/-/g, '').toLowerCase(), w.id).toBe(
          w.word.toLowerCase(),
        );
        expect(w.graphemes.length, w.id).toBe(w.types.length);
      }
    }
  });
});

describe('a fresh class has enough words in every stage', () => {
  it.each([1, 2])('at difficulty %i', (level) => {
    const thin = [];
    for (const stage of STAGES) {
      const all = blendPool(stage).length;
      const atLevel = blendPool(stage, level).length;
      if (atLevel < Math.min(8, all)) thin.push(`${stage.id}: ${atLevel} of ${all}`);
    }
    expect(thin).toEqual([]);
  });
});

describe('what the tiles show', () => {
  it('a suffix tile shows its letters without the dash', () => {
    document.body.innerHTML = '<div id="row"></div>';
    const row = document.getElementById('row');
    renderPhonemes(byId('jumping'), row);
    const shown = [...row.querySelectorAll('.phoneme-symbol')].map((s) => s.textContent);
    expect(shown.join('')).toBe('jumping');
    expect(shown).not.toContain('-ing');
  });

  it('the vowel mark follows the sound the tile plays', () => {
    const at = (id, g) => diacriticFor(byId(id), byId(id).graphemes.indexOf(g));
    expect(at('cat', 'a')).toBe('ă');
    expect(at('cake', 'a')).toBe('ā');
    expect(at('unable', 'a')).toBe('ā'); // was marked short
    expect(at('bush', 'u')).toBe(''); // says the oo of book, not the u of cup
    expect(at('redo', 'o')).toBe(''); // says oo, not the o of home
    expect(at('lovable', 'o')).toBe(''); // a mark for a different letter would confuse
  });
});

describe('Blend It step by step', () => {
  async function mount(id) {
    const { setupBlend } = await import('../modes/blend.js');
    const { store } = await import('../modules/store.js');
    store.set('autoplay', false);
    store.set('blendSpeedRound', false);
    document.body.innerHTML = `
      <div id="mode-instruction"></div><div id="phoneme-row"></div>
      <div id="word-display"></div><div class="word-image-wrap"><span id="word-emoji"></span></div>
      <div id="mode-area"></div>
      <button id="btn-check"></button><button id="btn-say"></button><button id="btn-skip"></button>`;
    const $ = (s) => document.getElementById(s);
    const els = {
      modeInstruction: $('mode-instruction'),
      phonemeRow: $('phoneme-row'),
      wordDisplay: $('word-display'),
      wordEmoji: $('word-emoji'),
      modeArea: $('mode-area'),
      btnCheck: $('btn-check'),
      btnSayIt: $('btn-say'),
      btnSkip: $('btn-skip'),
      onResult: () => {},
    };
    setupBlend(byId(id), els);
    return els;
  }

  // Each reveal plays its sound, then waits 200 ms before redrawing.
  const press = async () => {
    document.getElementById('btn-reveal-next').click();
    await new Promise((r) => setTimeout(r, 300));
  };

  it('a silent e never needs a press of its own ("cake" is three sounds)', async () => {
    await mount('cake');
    expect(document.querySelectorAll('.step-dot').length).toBe(3);
    await press(); // c
    await press(); // a
    expect(document.getElementById('btn-reveal-next').textContent).toContain('Last Sound');
    await press(); // k, and the e turns over with it
    expect(document.getElementById('btn-reveal-next')).toBeNull();
    expect(document.getElementById('btn-blend-now')).not.toBeNull();
    const shown = [...document.querySelectorAll('#phoneme-row .phoneme-symbol')].map(
      (s) => s.textContent,
    );
    expect(shown).toEqual(['c', 'a', 'k', 'e']);
  });
});
