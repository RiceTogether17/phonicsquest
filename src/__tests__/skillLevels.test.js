import { describe, it, expect } from 'vitest';
import {
  skillLevel,
  levelLabel,
  levelNowLine,
  SKILL_LEVELS,
  SECURE_MIN_INDEPENDENT,
} from '../modules/skillLevels.js';

describe('skillLevel', () => {
  it('is "starting" with no score or no answers behind it', () => {
    expect(skillLevel({ pct: null })).toBe('starting');
    expect(skillLevel({ pct: 90, attempts: 0 })).toBe('starting');
    expect(skillLevel()).toBe('starting');
  });

  it('keeps work done only with support at "with-help", however high the score', () => {
    expect(skillLevel({ pct: 100, attempts: 30, independentAttempts: 0 })).toBe('with-help');
  });

  it('is "with-help" below 55', () => {
    expect(skillLevel({ pct: 54, attempts: 20, independentAttempts: 20 })).toBe('with-help');
  });

  it('is "mostly" from 55 up to the secure line', () => {
    expect(skillLevel({ pct: 55, attempts: 20, independentAttempts: 20 })).toBe('mostly');
    expect(skillLevel({ pct: 79, attempts: 20, independentAttempts: 20 })).toBe('mostly');
  });

  it('needs enough answers given on their own to be "secure"', () => {
    const few = SECURE_MIN_INDEPENDENT - 1;
    expect(skillLevel({ pct: 95, attempts: few, independentAttempts: few })).toBe('mostly');
    expect(
      skillLevel({
        pct: 80,
        attempts: SECURE_MIN_INDEPENDENT,
        independentAttempts: SECURE_MIN_INDEPENDENT,
      }),
    ).toBe('secure');
  });

  it('never calls a skill secure when the unaided count is unknown', () => {
    expect(skillLevel({ pct: 100 })).toBe('mostly');
  });
});

describe('level wording', () => {
  it('has a label and a sentence for every level', () => {
    for (const level of SKILL_LEVELS) {
      expect(levelLabel(level)).toBeTruthy();
      expect(levelNowLine(level, 'Ali')).toMatch(/^Ali /);
    }
  });

  it('falls back to the first level for an unknown key', () => {
    expect(levelLabel('nope')).toBe(levelLabel('starting'));
  });
});
