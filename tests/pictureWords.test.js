import { beforeAll, describe, expect, it, vi } from 'vitest';
import { PICTURE_WORDS } from '../src/data/pictureWords.js';
import { WORDS, getDistractors } from '../src/data/words.js';
import {
  PICTURE_GROUP,
  PICTURE_WORD_MODES,
  getPictureWords,
  sameStageWords,
} from '../src/modules/pictureWordBank.js';
import { progress } from '../src/modules/progress.js';
import { createPaSequencerState, nextPaWord } from '../src/modules/paTargetSequencer.js';
import {
  firstPhoneme,
  firstSoundKey,
  hasRecordedSound,
  isFirstSoundTarget,
} from '../src/modes/phonemePosition.js';
import { pickTrainRound } from '../src/modes/trainCarriages.js';
import { pickOddOneOutRound } from '../src/modes/oddOneOut.js';
import { loadPictureWords, nameItLine, runNameItFirst } from '../src/modes/nameItFirst.js';
import {
  GATE_A_ITEMS,
  derivePlacementResult,
  picturesNotYetKnown,
  skipSoundItemsIfPicturesUnknown,
} from '../src/modules/placementTest.js';

const VOWEL_TYPES = new Set(['sv', 'lv', 'rc', 'dp']);

beforeAll(async () => {
  await loadPictureWords();
});

describe('the picture word bank', () => {
  it('has about a hundred words, each once, each with its own picture', () => {
    expect(PICTURE_WORDS.length).toBeGreaterThanOrEqual(90);
    const words = PICTURE_WORDS.map((w) => w.word);
    const pictures = PICTURE_WORDS.map((w) => w.emoji);
    expect(new Set(words).size).toBe(words.length);
    expect(new Set(pictures).size).toBe(pictures.length);
    for (const w of PICTURE_WORDS) {
      expect(w.id).toBe(`pic-${w.word}`);
      expect(w.group).toBe(PICTURE_GROUP);
      expect(w.emoji, w.word).toBeTruthy();
    }
  });

  it('keeps every word to one syllable, with tiles that match their types', () => {
    for (const w of PICTURE_WORDS) {
      expect(w.graphemes.length, w.word).toBe(w.types.length);
      expect(w.graphemes.join(''), w.word).toBe(w.word);
      expect(
        w.types.filter((t) => VOWEL_TYPES.has(t)),
        w.word,
      ).toHaveLength(1);
    }
  });

  it('only uses first sounds the sound games may ask about', () => {
    for (const w of PICTURE_WORDS) {
      expect(isFirstSoundTarget(w), w.word).toBe(true);
    }
  });

  it('has a recorded sound for every tile', () => {
    for (const w of PICTURE_WORDS) {
      w.graphemes.forEach((g, i) => {
        if (w.types[i] === 'se') return;
        if (w.types[i] === 'bl') {
          // A blend plays as its letters' own sounds.
          for (const ch of g) expect(hasRecordedSound(ch, 'c'), `${w.word}: ${ch}`).toBe(true);
          return;
        }
        expect(hasRecordedSound(g, w.types[i]), `${w.word}: ${g}`).toBe(true);
      });
    }
  });

  it('covers the common first sounds', () => {
    const firsts = new Set(PICTURE_WORDS.map((w) => firstSoundKey(w)));
    for (const sound of [
      '/b/',
      '/k/',
      '/d/',
      '/f/',
      '/g/',
      '/h/',
      '/j/',
      '/l/',
      '/m/',
      '/n/',
      '/p/',
      '/r/',
      '/s/',
      '/t/',
      '/v/',
      '/w/',
      '/y/',
      '/sh/',
      '/ch/',
      '/a/',
      '/e/',
      '/o/',
    ]) {
      expect(firsts.has(sound), sound).toBe(true);
    }
  });

  it('is not part of the reading word bank', () => {
    const readingIds = new Set(WORDS.map((w) => w.id));
    for (const w of PICTURE_WORDS) expect(readingIds.has(w.id)).toBe(false);
  });
});

describe('the Picture words stage', () => {
  it('serves picture words from the stage, with their sounds worked out', () => {
    const words = progress.getWordsInGroup(PICTURE_GROUP);
    expect(words.length).toBe(PICTURE_WORDS.length);
    expect(getPictureWords().find((w) => w.word === 'frog').phonemes).toHaveLength(4);
  });

  it('runs the planned word order in every pre-reading sound game that uses it', () => {
    for (const mode of ['first', 'last', 'middle', 'oddOneOut', 'train']) {
      expect(PICTURE_WORD_MODES.has(mode)).toBe(true);
      const state = createPaSequencerState();
      for (let i = 0; i < 20; i++) {
        const word = nextPaWord(state, {
          mode,
          group: PICTURE_GROUP,
          maxLevel: 1,
          wordList: WORDS,
          groupWords: getPictureWords(),
        });
        expect(word?.group, mode).toBe(PICTURE_GROUP);
      }
    }
  });

  it('builds every picture card in a round from the picture words', () => {
    const dog = getPictureWords().find((w) => w.word === 'dog');
    const pool = sameStageWords(dog, WORDS);
    expect(pool).toBe(getPictureWords());

    const train = pickTrainRound('d', 'c', pool);
    for (const w of [...train.matches, ...train.distractors]) {
      expect(w.group).toBe(PICTURE_GROUP);
    }
    expect(train.matches.every((w) => firstPhoneme(w).grapheme === 'd')).toBe(true);

    const odd = pickOddOneOutRound(dog, pool, pool);
    for (const w of [...odd.matches, odd.odd]) expect(w.group).toBe(PICTURE_GROUP);

    const blendChoices = getDistractors(dog, 3, { requirePicture: true, pool });
    expect(blendChoices).toHaveLength(3);
    for (const w of blendChoices) expect(w.group).toBe(PICTURE_GROUP);
  });

  it('leaves a reading word stage drawing from the reading words', () => {
    const cat = WORDS.find((w) => w.id === 'cat');
    expect(sameStageWords(cat, WORDS).every((w) => w.group === cat.group)).toBe(true);
  });
});

describe('Name it first', () => {
  it('names each picture in a full sentence', () => {
    const find = (word) => PICTURE_WORDS.find((w) => w.word === word);
    expect(nameItLine(find('dog'))).toBe('This is a dog.');
    expect(nameItLine(find('egg'))).toBe('This is an egg.');
    expect(nameItLine(find('chips'))).toBe('These are chips.');
    expect(nameItLine(find('milk'))).toBe('This is milk.');
  });

  it('shows one big picture at a time, moves on with Space, and ends once', () => {
    const words = getPictureWords().slice(0, 3);
    const onDone = vi.fn();
    const overlay = runNameItFirst({ words, onDone });
    const picture = () => overlay.querySelector('.name-it-picture');

    expect(overlay.getAttribute('role')).toBe('dialog');
    expect(
      Boolean(
        picture().querySelector('.phonics-art-tile') || picture().textContent === words[0].emoji,
      ),
    ).toBe(true);
    expect(picture().getAttribute('aria-label')).toBe(words[0].word);
    // No printed word: the games before reading are picture and sound only.
    expect(overlay.textContent).not.toContain(words[0].word);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    expect(
      Boolean(
        picture().querySelector('.phonics-art-tile') || picture().textContent === words[1].emoji,
      ),
    ).toBe(true);
    overlay.querySelector('.name-it-next').click();
    expect(
      Boolean(
        picture().querySelector('.phonics-art-tile') || picture().textContent === words[2].emoji,
      ),
    ).toBe(true);
    expect(overlay.querySelector('.name-it-next').textContent).toContain("Let's play");

    overlay.querySelector('.name-it-next').click();
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(document.getElementById('name-it-first')).toBeNull();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('can be skipped with Escape', () => {
    const onDone = vi.fn();
    runNameItFirst({ words: getPictureWords().slice(0, 4), onDone });
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(document.getElementById('name-it-first')).toBeNull();
  });
});

describe('placement: picture names before sound questions', () => {
  const pictureItems = GATE_A_ITEMS.filter((i) => i.stage === 'picture-id');
  const answersFor = (tapRight, nameScore) =>
    pictureItems.map((item) =>
      item.section === 'vocab'
        ? { id: item.id, section: 'vocab', correct: tapRight }
        : item.section === 'naming'
          ? { id: item.id, section: 'naming', score: nameScore }
          : { id: item.id, section: item.section, score: 1 },
    );

  it('asks the child to say three picture names used later in the sound questions', () => {
    const naming = GATE_A_ITEMS.filter((i) => i.kind === 'name-picture');
    expect(naming.map((i) => i.word)).toEqual(['sock', 'hen', 'bus']);
    const soundPictures = JSON.stringify(
      GATE_A_ITEMS.filter((i) => i.stage === 'phonemic-awareness'),
    );
    for (const item of naming) expect(soundPictures).toContain(item.emoji);
  });

  it('skips the sound questions when the pictures are not yet known', () => {
    const results = answersFor(false, 0);
    expect(picturesNotYetKnown(results)).toBe(true);
    const index = GATE_A_ITEMS.findIndex((i) => i.stage !== 'picture-id' && i.gate === 'A');
    const left = skipSoundItemsIfPicturesUnknown(GATE_A_ITEMS, index, results);
    const stages = new Set(left.slice(index).map((i) => i.stage));
    expect(stages.has('phonemic-awareness')).toBe(false);
    expect(stages.has('letter-sounds')).toBe(false);
    expect(stages.has('blending')).toBe(false);
    expect(stages.has('known-vocab')).toBe(true);

    const result = derivePlacementResult(results);
    expect(result.startWithPictureWords).toBe(true);
    expect(result.startPrePhase).toBe('0a');
  });

  it('keeps the sound questions for a child who knows the pictures', () => {
    const results = answersFor(true, 1);
    expect(picturesNotYetKnown(results)).toBe(false);
    const index = GATE_A_ITEMS.findIndex((i) => i.stage !== 'picture-id');
    expect(skipSoundItemsIfPicturesUnknown(GATE_A_ITEMS, index, results)).toBe(GATE_A_ITEMS);
    expect(derivePlacementResult(results).startWithPictureWords).toBe(false);
  });
});
