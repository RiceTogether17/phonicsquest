import { beforeAll, describe, expect, it, vi } from 'vitest';
import { WORDS } from '../src/data/words.js';
import { PICTURE_GROUP, getPictureWords } from '../src/modules/pictureWordBank.js';
import {
  EASY_FIRST_SOUND_ORDER,
  createPaSequencerState,
  nextPaWord,
} from '../src/modules/paTargetSequencer.js';
import { firstSoundKey } from '../src/modes/phonemePosition.js';
import {
  getFirstSoundDistractors,
  isFarContrast,
  isHeldSound,
  soundName,
} from '../src/modes/firstSound.js';
import { pickTrainRound } from '../src/modes/trainCarriages.js';
import { pickOddOneOutRound } from '../src/modes/oddOneOut.js';
import { loadPictureWords } from '../src/modes/nameItFirst.js';
import { audio } from '../src/modules/audio.js';
import { store } from '../src/modules/store.js';

beforeAll(async () => {
  await loadPictureWords();
});

/** Walk the sequencer and list each new first sound in the order it comes. */
function soundOrder(group, groupWords, mode = 'first') {
  const state = createPaSequencerState();
  const order = [];
  for (let i = 0; i < 400 && state.laps === 0; i++) {
    const w = nextPaWord(state, { mode, group, maxLevel: 9, wordList: WORDS, groupWords });
    const key = firstSoundKey(w);
    if (order[order.length - 1] !== key && !order.includes(key)) order.push(key);
  }
  return order;
}

describe('the easier first-sound order in Picture words', () => {
  it('starts with sounds that can be held and leaves short vowels to last', () => {
    const order = soundOrder(PICTURE_GROUP, getPictureWords());
    expect(order.slice(0, 3)).toEqual(['/m/', '/s/', '/f/']);
    const firstQuick = order.indexOf('/b/');
    for (const held of ['/m/', '/s/', '/f/', '/l/', '/n/', '/sh/', '/r/']) {
      expect(order.indexOf(held)).toBeLessThan(firstQuick);
    }
    const vowels = ['/a/', '/e/', '/o/'].map((k) => order.indexOf(k));
    const lastConsonant = Math.max(
      ...order.filter((k) => !['/a/', '/e/', '/o/'].includes(k)).map((k) => order.indexOf(k)),
    );
    for (const v of vowels) expect(v).toBeGreaterThan(lastConsonant);
  });

  it('follows EASY_FIRST_SOUND_ORDER for every sound in the bank', () => {
    const order = soundOrder(PICTURE_GROUP, getPictureWords());
    const ranks = order.map((k) => EASY_FIRST_SOUND_ORDER.indexOf(k));
    expect(ranks.every((r) => r >= 0)).toBe(true);
    expect([...ranks].sort((a, b) => a - b)).toEqual(ranks);
  });

  it('keeps a-b-c order in ordinary stages and in Last Sound', () => {
    const order = soundOrder('short-a', undefined);
    expect(order.length).toBeGreaterThan(3);
    expect(order.slice(0, 3)).toEqual(['/a/', '/b/', '/k/']); // a, b, c (by spelling)
    const state = createPaSequencerState();
    const w = nextPaWord(state, {
      mode: 'last',
      group: PICTURE_GROUP,
      maxLevel: 9,
      wordList: WORDS,
      groupWords: getPictureWords(),
    });
    expect(w).toBeTruthy();
    expect(state.targets[0]).not.toBe('/m/');
  });

  it('counts a lap once the ladder wraps, and starts again at zero on a new stage', () => {
    const state = createPaSequencerState();
    expect(state.laps).toBe(0);
    const opts = {
      mode: 'first',
      group: PICTURE_GROUP,
      maxLevel: 9,
      wordList: WORDS,
      groupWords: getPictureWords(),
    };
    let guard = 0;
    while (state.laps === 0 && guard++ < 400) nextPaWord(state, opts);
    expect(state.laps).toBe(1);
    nextPaWord(state, { ...opts, mode: 'train' });
    expect(state.laps).toBe(0);
  });
});

describe('easy-to-tell-apart sounds', () => {
  it('treats c and k as one sound name', () => {
    expect(soundName('c')).toBe('k');
    expect(soundName('/k/')).toBe('k');
    expect(soundName('wh')).toBe('w');
  });

  it('pairs a held sound with a quick one, never a close pair', () => {
    expect(isFarContrast('m', 't')).toBe(true);
    expect(isFarContrast('/s/', '/k/')).toBe(true);
    expect(isFarContrast('a', 'm')).toBe(true);
    expect(isFarContrast('b', 'p')).toBe(false); // same family
    expect(isFarContrast('f', 'v')).toBe(false); // same family
    expect(isFarContrast('m', 'b')).toBe(false); // a known mix-up
    expect(isFarContrast('v', 'b')).toBe(false); // a known mix-up
    expect(isFarContrast('sh', 'ch')).toBe(false); // a known mix-up
    expect(isFarContrast('c', 'k')).toBe(false); // the same sound
  });

  it('knows which sounds can be held', () => {
    for (const s of ['m', 's', 'sh', 'f', 'a', 'o']) expect(isHeldSound(s)).toBe(true);
    for (const s of ['b', 't', 'c', 'ch', 'j']) expect(isHeldSound(s)).toBe(false);
  });

  it('First Sound offers only far-apart choices on the first lap', () => {
    for (const [g, t] of [
      ['m', 'c'],
      ['b', 'c'],
      ['sh', 'd'],
      ['c', 'c'],
      ['a', 'sv'],
    ]) {
      for (let i = 0; i < 20; i++) {
        const ds = getFirstSoundDistractors(g, t, 1, null, { farFirst: true });
        expect(ds).toHaveLength(3);
        for (const d of ds) expect(isFarContrast(g, d.grapheme)).toBe(true);
      }
    }
  });

  it('still offers the close pairs when not on the first lap', () => {
    const ds = getFirstSoundDistractors('b', 'c', 1).map((d) => d.grapheme);
    expect(ds).toEqual(expect.arrayContaining(['p', 'd']));
  });

  it('Train Carriages picks far-apart wrong cards on the first lap', () => {
    const pool = getPictureWords();
    for (let i = 0; i < 20; i++) {
      const round = pickTrainRound('m', 'c', pool, { farFirst: true });
      expect(round.matches.length).toBeGreaterThanOrEqual(3);
      expect(round.distractors).toHaveLength(3);
      for (const w of round.distractors) expect(isFarContrast('/m/', firstSoundKey(w))).toBe(true);
    }
  });

  it('Odd One Out picks a far-apart odd card on the first lap', () => {
    const pool = getPictureWords();
    const moon = pool.find((w) => w.word === 'moon');
    for (let i = 0; i < 20; i++) {
      const round = pickOddOneOutRound(moon, pool, pool, { farFirst: true });
      expect(isFarContrast('/m/', firstSoundKey(round.odd))).toBe(true);
    }
  });
});

describe('the stretched first-sound hint', () => {
  it('holds a held sound once, then says the word', async () => {
    store.set('teachingAudioEnabled', true);
    const buf = { duration: 0.7 };
    const played = [];
    vi.spyOn(audio, '_phonemeBuffer').mockResolvedValue(buf);
    vi.spyOn(audio, '_playHeld').mockImplementation(async (b, extra) => {
      played.push(['held', b, extra]);
    });
    vi.spyOn(audio, '_playPhonemeAudio').mockImplementation(async (k) => played.push(['pop', k]));
    vi.spyOn(audio, '_delay').mockResolvedValue();
    vi.spyOn(audio, 'speakWord').mockImplementation(async (w) => played.push(['word', w]));

    await audio.sayStretchedOnset('m', 'c', { word: 'moon', held: true });
    expect(played.map((p) => p[0])).toEqual(['held', 'word']);
    expect(played[0][2]).toBeGreaterThan(0.3);
    expect(played[1][1]).toBe('moon');

    played.length = 0;
    await audio.sayStretchedOnset('b', 'c', { word: 'bus', held: false });
    expect(played).toEqual([
      ['pop', 'b'],
      ['pop', 'b'],
      ['pop', 'b'],
      ['word', 'bus'],
    ]);
    vi.restoreAllMocks();
  });
});
