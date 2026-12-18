import { describe, it, expect } from 'vitest';
import { accentVariants, isAccentMatch, accentNoteFor } from '../modules/accentFair.js';

describe('accent-fair marking', () => {
  it('accepts t for an unvoiced th', () => {
    expect(isAccentMatch('tree', 'three')).toBe(true);
    expect(isAccentMatch('tin', 'thin')).toBe(true);
    expect(isAccentMatch('bat', 'bath')).toBe(true);
  });

  it('accepts d for a voiced th, and wit for with', () => {
    expect(isAccentMatch('dis', 'this')).toBe(true);
    expect(isAccentMatch('de', 'the')).toBe(true);
    expect(isAccentMatch('wit', 'with')).toBe(true);
    expect(isAccentMatch('wid', 'with')).toBe(true);
  });

  it('does not accept a changed vowel or a dropped final sound', () => {
    expect(isAccentMatch('ship', 'sheep')).toBe(false);
    expect(isAccentMatch('ten', 'tent')).toBe(false);
    expect(isAccentMatch('fas', 'fast')).toBe(false);
  });

  it('never lists the word itself and ignores words with no th', () => {
    expect(accentVariants('three').has('three')).toBe(false);
    expect(accentVariants('cat').size).toBe(0);
    expect(accentVariants('').size).toBe(0);
    expect(isAccentMatch('', 'three')).toBe(false);
  });

  it('gives the adult a th check for a made-up th word', () => {
    expect(accentNoteFor('thop')).toContain('thin');
    expect(accentNoteFor('zaf')).toContain('accent');
  });
});
