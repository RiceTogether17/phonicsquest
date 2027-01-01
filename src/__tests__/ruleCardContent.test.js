/**
 * A rule card teaches the grade step it is titled with, not the whole
 * category. "Countable and Uncountable – A, An and Some" used to show the
 * category's many/much/few/little example and tip under its a/an/some title.
 */
import { describe, expect, it } from 'vitest';
import { ruleCardContent } from '../modes/grammarMcq.js';
import { getGrammarTip } from '../data/grammarTips.js';

globalThis.speechSynthesis ||= {
  getVoices: () => [],
  addEventListener: () => {},
  speak: () => {},
  cancel: () => {},
  paused: false,
  resume: () => {},
};

describe('ruleCardContent', () => {
  it('teaches a, an and some on the P3 countable card', () => {
    const card = ruleCardContent('countableUncountable', 'P3');
    expect(card.title).toBe('Countable and Uncountable – A, An and Some');
    for (const text of [card.example, card.tip]) {
      expect(text).toMatch(/\ban\b/);
      expect(text).toMatch(/\bsome\b/);
      expect(text).not.toMatch(/\b(many|much|few|little)\b/);
    }
  });

  it('keeps the category example and tip where a step has none of its own', () => {
    const tip = getGrammarTip('countableUncountable');
    const card = ruleCardContent('countableUncountable', 'P2');
    expect(card.example.startsWith(tip.example)).toBe(true);
    expect(card.tip).toBe(tip.tip);
  });

  it('falls back to the category when no level is given', () => {
    const tip = getGrammarTip('articles');
    const card = ruleCardContent('articles');
    expect(card.rule).toBe(tip.rule);
    expect(card.example).toBe(tip.example);
  });
});
