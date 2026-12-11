import { describe, expect, it } from 'vitest';
import { WORDS, phonemeNotation } from '../src/data/words.js';
import { CURRICULUM, PHASES } from '../src/data/curriculum.js';
import { progress } from '../src/modules/progress.js';
import { getStagesForMode } from '../src/modules/phonicsProgression.js';
import {
  createPaSequencerState,
  nextPaWord,
  suitsSoundGame,
} from '../src/modules/paTargetSequencer.js';
import {
  firstPhoneme,
  lastPhoneme,
  firstSoundKey,
  isFirstSoundTarget,
  isLastSoundTarget,
} from '../src/modes/phonemePosition.js';
import { pickTrainRound } from '../src/modes/trainCarriages.js';
import { pickOddOneOutRound } from '../src/modes/oddOneOut.js';

/**
 * Content rules for the sound games a child plays before reading:
 *   - the first sound asked about is a consonant or a short vowel, never a
 *     long vowel, a vowel team, an r-controlled vowel or oi/ou/ow;
 *   - never x, which is two sounds (/k/ + /s/), first or last;
 *   - c and k are one sound, /k/: never one right and one wrong.
 */

const FIRST_SOUND_MODES = ['first', 'train', 'soundHunt', 'oddOneOut'];
const ALLOWED_FIRST_TYPES = new Set(['c', 'd', 'sv']);

const w = (word, graphemes, types, extra = {}) => ({
  id: word,
  word,
  graphemes,
  types,
  group: 'test',
  level: 1,
  ...extra,
});

const cat = w('cat', ['c', 'a', 't'], ['c', 'sv', 'c']);
const cup = w('cup', ['c', 'u', 'p'], ['c', 'sv', 'c']);
const cot = w('cot', ['c', 'o', 't'], ['c', 'sv', 'c']);
const kit = w('kit', ['k', 'i', 't'], ['c', 'sv', 'c']);
const clap = w('clap', ['cl', 'a', 'p'], ['bl', 'sv', 'c']);
const cent = w('cent', ['c', 'e', 'n', 't'], ['soft_c', 'sv', 'c', 'c']);
const bat = w('bat', ['b', 'a', 't'], ['c', 'sv', 'c']);
const black = w('black', ['bl', 'a', 'ck'], ['bl', 'sv', 'c']);
const dog = w('dog', ['d', 'o', 'g'], ['c', 'sv', 'c']);
const gum = w('gum', ['g', 'u', 'm'], ['c', 'sv', 'c']);
const ape = w('ape', ['a', 'p', 'e'], ['lv', 'c', 'se']);
const ash = w('ash', ['a', 'sh'], ['sv', 'd']);
const fox = w('fox', ['f', 'o', 'x'], ['c', 'sv', 'c']);

describe('what counts as a first-sound target', () => {
  it('takes consonants, consonant digraphs and short vowels', () => {
    for (const word of [cat, kit, clap, bat, black, dog, ash]) {
      expect(isFirstSoundTarget(word), word.word).toBe(true);
    }
  });

  it('leaves out long vowels and letters that do not make their usual sound', () => {
    expect(isFirstSoundTarget(ape)).toBe(false);
    expect(isFirstSoundTarget(cent)).toBe(false);
  });

  it('treats c, k and a c-blend as the same /k/ sound', () => {
    expect(firstSoundKey(cat)).toBe('/k/');
    expect(firstSoundKey(kit)).toBe('/k/');
    expect(firstSoundKey(clap)).toBe('/k/');
    expect(firstSoundKey(cent)).toBe('/s/');
  });

  it('gives "know" the /n/ it starts with, not the silent k', () => {
    const know = WORDS.find((x) => x.id === 'know');
    expect(firstPhoneme(know).grapheme).toBe('n');
    // Sound Hunt shows a letter, and "know" does not start with an n.
    expect(suitsSoundGame(know, 'first')).toBe(true);
    expect(suitsSoundGame(know, 'soundHunt')).toBe(false);
  });

  it('never lets a word ending in x be a Last Sound target', () => {
    expect(isLastSoundTarget(fox)).toBe(false);
    expect(isLastSoundTarget(cat)).toBe(true);
  });
});

describe('every stage the first-sound games offer follows the rules', () => {
  for (const mode of FIRST_SOUND_MODES) {
    it(`${mode}: the planned word order runs, and every target word is allowed`, () => {
      const stages = getStagesForMode(mode, CURRICULUM, PHASES);
      expect(stages.length).toBeGreaterThan(0);
      for (const stage of stages) {
        const state = createPaSequencerState();
        const groupWords = progress.getWordsInGroup(stage.group);
        for (let i = 0; i < 30; i++) {
          const word = nextPaWord(state, {
            mode,
            group: stage.group,
            maxLevel: 3,
            wordList: WORDS,
            groupWords,
          });
          expect(word, `${mode} in ${stage.id} has no word order`).not.toBeNull();
          const first = firstPhoneme(word);
          expect(ALLOWED_FIRST_TYPES.has(first.type), `${word.word} in ${stage.id}`).toBe(true);
          expect(first.grapheme, `${word.word} in ${stage.id}`).not.toBe('x');
          expect(phonemeNotation(first.grapheme, first.type, word.word)).toHaveLength(1);
        }
      }
    });
  }

  it('Last Sound never asks about an x ending in any stage', () => {
    for (const stage of getStagesForMode('last', CURRICULUM, PHASES)) {
      const state = createPaSequencerState();
      const groupWords = progress.getWordsInGroup(stage.group);
      for (let i = 0; i < 30; i++) {
        const word = nextPaWord(state, {
          mode: 'last',
          group: stage.group,
          maxLevel: 3,
          wordList: WORDS,
          groupWords,
        });
        if (!word) break;
        expect(lastPhoneme(word).grapheme, `${word.word} in ${stage.id}`).not.toBe('x');
      }
    }
  });

  it('the fallback word picker follows the same rules', () => {
    for (const mode of FIRST_SOUND_MODES) {
      for (const word of progress.getAdaptivePool(500, { mode, maxLevel: 3 })) {
        expect(isFirstSoundTarget(word), `${mode}: ${word.word}`).toBe(true);
      }
    }
    for (const word of progress.getAdaptivePool(500, { mode: 'last', maxLevel: 3 })) {
      expect(isLastSoundTarget(word), `last: ${word.word}`).toBe(true);
    }
  });
});

describe('c and k are one sound', () => {
  it('the word order has one /k/ step for c, k and cl words', () => {
    const state = createPaSequencerState();
    const pool = [bat, cat, clap, cup, kit, dog];
    const seen = [];
    for (let i = 0; i < 8; i++) {
      seen.push(nextPaWord(state, { mode: 'first', group: 'test', wordList: pool }).word);
    }
    // b, then three /k/ words in a row, then d.
    expect(seen.slice(0, 5)).toEqual(['bat', 'cat', 'clap', 'cup', 'dog']);
    expect(state.targets).toEqual(['/b/', '/k/', '/d/']);
  });

  it('Train Carriages never makes a /k/ word a wrong card in a /k/ round', () => {
    const pool = [cat, cup, kit, clap, bat, dog, gum];
    for (let i = 0; i < 20; i++) {
      const { matches, distractors } = pickTrainRound('c', 'c', pool, {
        cardCount: 6,
        matchCount: 4,
      });
      expect(matches.map((m) => m.word).sort()).toEqual(['cat', 'clap', 'cup', 'kit']);
      for (const d of distractors) expect(firstSoundKey(d)).not.toBe('/k/');
    }
  });

  it('Train Carriages counts "black" as starting with /b/', () => {
    const { matches } = pickTrainRound('b', 'c', [bat, black, cat, dog], { cardCount: 4 });
    expect(matches.map((m) => m.word).sort()).toEqual(['bat', 'black']);
  });

  it('Odd One Out never picks a /k/ word as the odd one in a /k/ round', () => {
    for (let i = 0; i < 20; i++) {
      const round = pickOddOneOutRound(cat, [cat, cup, cot, kit, dog], [cat, cup, cot, kit, dog]);
      expect(round.odd.word).toBe('dog');
    }
  });

  it('Odd One Out does not group words whose first letters match but sounds do not', () => {
    for (let i = 0; i < 20; i++) {
      const round = pickOddOneOutRound(cat, [cat, cent, cup, cot, dog], [cat, cent, cup, cot]);
      expect(round.matches.map((m) => m.word)).not.toContain('cent');
      const ashRound = pickOddOneOutRound(ash, [ash, ape, bat], [ash, ape, bat]);
      expect(ashRound?.matches.map((m) => m.word) ?? []).not.toContain('ape');
    }
  });
});
