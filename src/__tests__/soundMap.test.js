import { describe, it, expect } from 'vitest';
import { soundMap, renderSoundMap, syllablesFromParts } from '../modules/soundMap.js';

const sounds = (m) => m.parts.map((p) => (p.kind === 'silent' ? '-' : p.sounds.join('+')));
const letters = (m) => m.parts.map((p) => p.letters);

describe('soundMap', () => {
  it('opens up the -tion chunk in potion', () => {
    const m = soundMap('potion');
    expect(letters(m)).toEqual(['p', 'o', 'ti', 'o', 'n']);
    expect(sounds(m)).toEqual(['/p/', '/ō/', '/sh/', '/ə/', '/n/']);
    expect(m.parts[3].kind).toBe('weak');
    expect(m.syllables).toEqual(['po', 'tion']);
    expect(m.letterCount).toBe(6);
    expect(m.soundCount).toBe(5);
  });

  it('maps Christmas with ch as /k/ and a silent t', () => {
    const m = soundMap('Christmas');
    expect(letters(m)).toEqual(['Ch', 'r', 'i', 's', 't', 'm', 'a', 's']);
    expect(sounds(m)).toEqual(['/k/', '/r/', '/i/', '/s/', '-', '/m/', '/ə/', '/s/']);
    expect(m.syllables).toEqual(['Christ', 'mas']);
    expect(m.soundCount).toBe(7);
  });

  it('keeps the bank tiles for simple words', () => {
    const m = soundMap('cat');
    expect(sounds(m)).toEqual(['/k/', '/a/', '/t/']);
    expect(m.syllables).toEqual(['cat']);
  });

  it('marks the silent e of a split vowel', () => {
    const m = soundMap('cake');
    expect(sounds(m)).toEqual(['/k/', '/ā/', '/k/', '-']);
    expect(m.soundCount).toBe(3);
  });

  it('flags spellings beyond the basic code', () => {
    const m = soundMap('station');
    expect(m.nextLayer.map((n) => [n.letters, n.sound, n.usual])).toEqual([['ti', '/sh/', 'sh']]);
    expect(soundMap('school').nextLayer[0]).toMatchObject({
      letters: 'ch',
      sound: '/k/',
      usual: 'c',
    });
  });

  it('splits syllables at the usual boundaries', () => {
    const p = (l, s) => ({ letters: l, sounds: s ? [s] : [], kind: s ? 'sound' : 'silent' });
    expect(
      syllablesFromParts([
        p('l', '/l/'),
        p('i', '/i/'),
        p('tt', '/t/'),
        { letters: 'le', sounds: ['/ə/', '/l/'], kind: 'weak' },
      ]),
    ).toEqual(['lit', 'tle']);
    expect(
      syllablesFromParts([
        p('c', '/k/'),
        p('a', '/a/'),
        p('m', '/m/'),
        p('e', '/ə/'),
        p('l', '/l/'),
      ]),
    ).toEqual(['cam', 'el']);
    expect(
      syllablesFromParts([
        p('r', '/r/'),
        p('o', '/ō/'),
        p('b', '/b/'),
        p('o', '/o/'),
        p('t', '/t/'),
      ]),
    ).toEqual(['ro', 'bot']);
  });

  it('returns null for nothing to map', () => {
    expect(soundMap('')).toBeNull();
    expect(renderSoundMap(null)).toBe('');
  });

  it('renders letters, sounds, syllables and counts as escaped text', () => {
    const out = renderSoundMap(soundMap('potion'));
    expect(out).toContain('po · tion');
    expect(out).toContain('6 letters, 5 sounds');
    expect(out).toContain('weak vowel');
    expect(out).toContain('The usual spelling is "sh"');
  });

  it('maps every word in the bank without throwing, with at least one sound', () => {
    // A wide smoke test: the sound map must cope with every curated entry.
    return import('../data/words.js').then(({ WORDS }) => {
      for (const w of WORDS) {
        const m = soundMap(w.word, { graphemes: w.graphemes, types: w.types });
        expect(m, w.word).not.toBeNull();
        expect(m.soundCount, w.word).toBeGreaterThan(0);
        expect(
          m.parts
            .map((p) => p.letters)
            .join('')
            .toLowerCase(),
          w.word,
        ).toBe(w.word.toLowerCase().replace(/[^a-z]/g, ''));
      }
    });
  });

  it('shows consonant-le as one weak syllable (lit·tle, ta·ble)', () => {
    for (const [w, syl] of [
      ['little', ['lit', 'tle']],
      ['table', ['ta', 'ble']],
      ['candle', ['can', 'dle']],
    ]) {
      const m = soundMap(w);
      const last = m.parts[m.parts.length - 1];
      expect(last.letters, w).toBe('le');
      expect(last.kind, w).toBe('weak');
      expect(m.syllables, w).toEqual(syl);
    }
  });

  it('says what the bank says for words with their own sounds', () => {
    const sounds = (w) => soundMap(w).parts.flatMap((p) => p.sounds);
    expect(sounds('bush')).toEqual(['/b/', '/oo/', '/sh/']);
    expect(sounds('said')).toEqual(['/s/', '/e/', '/d/']);
    expect(sounds('enough')).toEqual(['/i/', '/n/', '/u/', '/f/']);
    expect(sounds('nose')).toEqual(['/n/', '/ō/', '/z/']);
    // Overrides are tied to the bank's tiles, so other tiles ignore them.
    expect(
      soundMap('bush', { graphemes: ['b', 'u', 'sh'], types: ['c', 'sv', 'd'], phonemeKeys: {} })
        .parts[1].sounds,
    ).toEqual(['/u/']);
    expect(renderSoundMap(soundMap('their'))).not.toContain('th_voiced');
  });
});
