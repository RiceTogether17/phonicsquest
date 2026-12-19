import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.hoisted(() => {
  globalThis.speechSynthesis = {
    getVoices: () => [],
    addEventListener: () => {},
    speak: () => {},
    cancel: () => {},
  };
  globalThis.SpeechSynthesisUtterance = class {
    constructor(text) {
      this.text = text;
    }
    addEventListener() {}
  };
});

const { NEW_WORD_CREATURES, NEW_WORD_HEART_WORDS, NEW_WORD_NAMES, LESSON_PHASE_TO_STORY_PHASE } =
  await import('../data/newWordCreatures.js');
const { isWordDecodable, cleanToken, STORY_PHASES } = await import('../modules/decodability.js');
const { soundMap } = await import('../modules/soundMap.js');
const { WORDS } = await import('../data/words.js');
const nwc = await import('../modules/newWordCheck.js');

const DAY = 24 * 60 * 60 * 1000;

describe('new-word creatures', () => {
  const realWords = new Set(WORDS.map((w) => w.word.toLowerCase()));

  it.each(NEW_WORD_CREATURES.map((c) => [c.id, c]))('%s: story follows the rules', (_id, c) => {
    const name = c.name.toLowerCase();
    let count = 0;
    const hard = [];
    for (const sentence of c.story) {
      for (const token of sentence.split(/\s+/)) {
        const w = cleanToken(token);
        if (!w) continue;
        if (w === name) count += 1;
        else if (!NEW_WORD_HEART_WORDS.includes(w) && !isWordDecodable(w, c.storyPhase))
          hard.push(w);
      }
    }
    expect(count).toBeGreaterThanOrEqual(4);
    expect(count).toBeLessThanOrEqual(6);
    expect(hard).toEqual([]);
    expect(isWordDecodable(name, c.storyPhase)).toBe(true);
    for (const p of c.practise) expect(c.story.join(' ').toLowerCase()).toContain(p);
  });

  it.each(NEW_WORD_CREATURES.map((c) => [c.id, c]))(
    '%s: names are made up and foils fit',
    (_id, c) => {
      const words = [c.name, c.soundAlike, c.lookAlike].map((w) => w.toLowerCase());
      for (const w of words) expect(realWords.has(w)).toBe(false);
      expect(new Set(words).size).toBe(3);
      // The sound-alike says the same sounds; the look-alike does not. An
      // unstressed vowel is weak whatever letter spells it (Fendle, Fendel).
      const sounds = (w) =>
        soundMap(w)
          .parts.flatMap((p) => p.sounds)
          .join(' ')
          .replace(/\/ə\/ \/l\/$/, '/e/ /l/');
      expect(sounds(c.soundAlike)).toBe(sounds(c.name));
      expect(sounds(c.lookAlike)).not.toBe(sounds(c.name));
    },
  );

  it('every lesson phase maps to a real story phase with a creature at or below it', () => {
    const ids = STORY_PHASES.map((p) => p.id);
    for (const phase of Object.values(LESSON_PHASE_TO_STORY_PHASE)) {
      expect(ids).toContain(phase);
      const c = nwc.pickCreature(phase, []);
      expect(ids.indexOf(c.storyPhase)).toBeLessThanOrEqual(ids.indexOf(phase));
    }
  });

  it('names set holds every name and foil', () => {
    expect(NEW_WORD_NAMES.has('kaz')).toBe(true);
    expect(NEW_WORD_NAMES.has('caz')).toBe(true);
  });
});

describe('new-word check logic', () => {
  beforeEach(() => localStorage.clear());

  it('picks an unmet creature at the child phase, then the one met longest ago', () => {
    const first = nwc.pickCreature('short-ou', []);
    expect(first.storyPhase).toBe('short-ou');
    const second = nwc.pickCreature('short-ou', [{ id: first.id, metAt: 1 }]);
    expect(second.id).not.toBe(first.id);
    const again = nwc.pickCreature('short-ou', [
      { id: 'kaz', metAt: 5 },
      { id: 'kov', metAt: 2 },
    ]);
    expect(again.id).toBe('kov');
  });

  it('is due only from the next day, and not once checked', () => {
    const met = new Date(2026, 11, 18, 9).getTime();
    const rec = { id: 'kaz', metAt: met };
    expect(nwc.isCheckDue(rec, met + 60 * 60 * 1000)).toBe(false);
    expect(nwc.isCheckDue(rec, met + DAY)).toBe(true);
    expect(nwc.isCheckDue({ ...rec, checkedAt: met + DAY }, met + 2 * DAY)).toBe(false);
  });

  it('scores spellings as exact, sound-alike or other', () => {
    const kaz = nwc.creatureById('kaz');
    expect(nwc.scoreSpelling('kaz', kaz)).toBe('exact');
    expect(nwc.scoreSpelling('Caz', kaz)).toBe('soundAlike');
    expect(nwc.scoreSpelling('kas', kaz)).toBe('other');
  });

  it('offers the name and both foils once each', () => {
    const opts = nwc.checkOptions(nwc.creatureById('kaz'), () => 0.3);
    expect(opts.map((o) => o.kind).sort()).toEqual(['lookAlike', 'right', 'soundAlike']);
  });

  it('builds tiles from the word plus two other letters', () => {
    const bank = nwc.tileBank('kaz', ['Caz', 'Kaf'], () => 0.5);
    expect(bank).toHaveLength(5);
    expect(bank).toEqual(expect.arrayContaining(['k', 'a', 'z', 'c', 'f']));
  });

  it('summarises for the adult and always says it is not a diagnosis', () => {
    expect(nwc.childSummary([]).lines.join(' ')).toContain('not a diagnosis');
    const recs = [1, 2, 3].map((i) => ({
      id: 'kaz',
      metAt: i,
      checkedAt: i + 1,
      picked: i === 1 ? 'soundAlike' : 'right',
      spelled: i === 3 ? 'exact' : 'soundAlike',
      spelledWithTiles: i === 3,
    }));
    const s = nwc.childSummary(recs);
    expect(s.pickedRight).toBe(2);
    expect(s.spelledExact).toBe(1);
    expect(s.spelledExactWithTiles).toBe(1);
    const text = s.lines.join(' ');
    // Spelling and recognition are reported on separate lines.
    expect(s.lines.find((l) => l.startsWith('Spelling'))).toContain('1 of 3');
    expect(s.lines.find((l) => l.startsWith('Finding'))).toContain('2 of 3');
    expect(text).toContain('letter tiles');
    expect(text).toContain('usually remembers');
    expect(text).toContain('right sounds with other letters');
  });

  it('keeps records per device storage and survives bad data', () => {
    nwc.saveRecords([{ id: 'kaz', metAt: 1 }]);
    expect(nwc.loadRecords()).toEqual([{ id: 'kaz', metAt: 1 }]);
    localStorage.setItem('new_word_checks', '{bad');
    expect(nwc.loadRecords()).toEqual([]);
  });
});

describe('new-word check panel', () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.innerHTML = '';
  });

  it('runs the meeting, never speaks the name, and saves the meeting', async () => {
    const { audio } = await import('../modules/audio.js');
    const spoken = vi.spyOn(audio, 'speakWord').mockResolvedValue(undefined);
    const { mountNewWordCheck } = await import('../components/panels/newWordCheckPanel.js');
    const host = document.createElement('div');
    document.body.appendChild(host);
    mountNewWordCheck(host);

    const click = (sel) => host.querySelector(sel).click();
    click('[data-action="start-meet"]');
    const nameBtn = host.querySelector('.nwc-name');
    expect(nameBtn).not.toBeNull();
    const name = nameBtn.textContent;
    expect(host.querySelectorAll('.nwc-name').length).toBeGreaterThanOrEqual(4);

    click('.nwc-name');
    expect(host.querySelector('.sound-map')).not.toBeNull();

    click('[data-action="to-hear"]');
    click('[data-action="say"]');
    host.querySelector('#nwc-input').value = 'x';
    click('[data-action="check-spelling"]');
    expect(host.querySelector('.nwc-feedback').textContent).toContain('The word is');
    click('[data-action="to-see"]');
    click('[data-action="say-reveal"]');
    expect(host.querySelector('.sound-map')).not.toBeNull();
    click('[data-action="to-spell-new"]');
    host.querySelector('#nwc-input').value = name.toLowerCase();
    click('[data-action="check-spelling"]');
    expect(host.textContent).toContain(`Its name is ${name}`);

    const recs = nwc.loadRecords();
    expect(recs).toHaveLength(1);
    expect(recs[0].spelledAtMeet).toBe('exact');
    for (const [word] of spoken.mock.calls) {
      expect(NEW_WORD_NAMES.has(String(word).toLowerCase())).toBe(false);
    }
    expect(spoken).toHaveBeenCalled();
  });

  it('asks for the spelling before showing any choices on the next day', async () => {
    const { mountNewWordCheck } = await import('../components/panels/newWordCheckPanel.js');
    nwc.saveRecords([{ id: 'kaz', metAt: Date.now() - 2 * DAY, spelledAtMeet: 'other' }]);
    const host = document.createElement('div');
    document.body.appendChild(host);
    mountNewWordCheck(host);

    host.querySelector('[data-action="start-check"]').click();
    // Spelling first: no choices, and none of the three spellings on screen.
    expect(host.querySelector('#nwc-input')).not.toBeNull();
    expect(host.querySelectorAll('.nwc-option')).toHaveLength(0);
    for (const w of ['Kaz', 'Caz', 'Kaf']) expect(host.textContent).not.toContain(w);
    host.querySelector('[data-action="tile"]').click();
    host.querySelector('#nwc-input').value = 'caz';
    host.querySelector('[data-action="check-spelling"]').click();

    // Then the choices, still without saying which is right.
    expect(host.querySelectorAll('.nwc-option')).toHaveLength(3);
    expect(host.textContent).not.toContain('Its name is');
    expect(nwc.loadRecords()[0].checkedAt).toBeUndefined();
    host.querySelector('[data-kind="right"]').click();
    expect(host.textContent).toContain('Its name is Kaz');

    const [rec] = nwc.loadRecords();
    expect(rec.spelled).toBe('soundAlike');
    expect(rec.spelledWithTiles).toBe(true);
    expect(rec.picked).toBe('right');
    expect(rec.checkedAt).toBeGreaterThan(0);
  });
});
