import { it, expect } from 'vitest';
import { GRAMMAR_MCQ_ITEMS as grammar } from '../data/grammarMcq.js';
import { VOCAB_MCQ_ITEMS as vocabulary } from '../data/vocabMcq.js';
import { passages } from '../data/passages.js';
import { vocabPassages } from '../data/vocabPassages.js';
import { practiceSeedId } from '../data/practiceSeeds.js';
import { wordVaultDealPool } from '../modes/wordVaultPool.js';
import {
  calibratedRound,
  gradePool,
  castleOrder,
  vaultWeights,
  mcqDemand,
  passageDemand,
} from '../modes/primaryDifficulty.js';
import { challengeLabel, filterMcqItemsForDifficulty } from '../modes/mcqDifficulty.js';
const fixed = () => 0.5;
const total = (round, measure) => round.reduce((sum, row) => sum + measure(row), 0);
function deal(items, level, difficulty, options = {}) {
  const params = { level, difficulty, size: 10, random: fixed, ...options };
  return calibratedRound(gradePool(items, params), params);
}
for (const [name, bank] of Object.entries({ grammar, vocabulary })) {
  it(name + ' keeps the grade and gives a harder challenge at every level', () => {
    for (const [level, pool] of Object.entries(bank)) {
      const learn = deal(pool, level, 'guided');
      const core = deal(pool, level, 'normal');
      const challenge = deal(pool, level, 'challenge');
      for (const round of [learn, core, challenge]) {
        expect(new Set(round.map((i) => i.seedId)).size).toBe(10);
        expect(round.every((i) => i.level === level)).toBe(true);
        expect(new Set(round.map((i) => i.category)).size).toBeGreaterThan(2);
      }
      expect(total(learn, mcqDemand), level).toBeLessThan(total(core, mcqDemand));
      expect(total(challenge, mcqDemand), level).toBeGreaterThan(total(core, mcqDemand));
    }
  });
  it(name + ' has a full same-topic fallback in narrow bands', () => {
    for (const [level, pool] of Object.entries(bank)) {
      for (const category of new Set(pool.map((i) => i.category))) {
        const items = pool.filter((i) => i.category === category);
        for (const mode of ['guided', 'challenge']) {
          const round = deal(items, level, mode);
          expect(round.length, level + category + mode).toBe(
            Math.min(10, new Set(items.map((i) => i.seedId)).size),
          );
          expect(round.every((i) => i.category === category)).toBe(true);
        }
      }
    }
  });
}
it('targets band two at P1 and P2, keeping figurative P1 work opt-in', () => {
  for (const level of ['P1', 'P2']) {
    const selected = filterMcqItemsForDifficulty(vocabulary[level], {
      level,
      difficulty: 'challenge',
    });
    expect(selected.every((i) => i.difficulty === 2)).toBe(true);
    expect(challengeLabel(level)).toBe('Challenge');
  }
  expect(challengeLabel('P6')).toBe('PSLE Challenge');
  const proverbs = vocabulary.P1.filter((i) => i.category === 'proverbsSayings');
  expect(deal(proverbs, 'P1', 'normal')).toHaveLength(10);
  expect(
    deal(vocabulary.P1, 'P1', 'normal', {
      mastery: (key) => (key === 'proverbsSayings' ? 0 : 1),
    }).some((i) => i.category === 'proverbsSayings'),
  ).toBe(false);
});
it('keeps unseen questions and the weakest skill first', () => {
  const pool = grammar.P4.map((i) => ({ ...i, isReview: i.category === 'simplePast' }));
  const result = deal(pool, 'P4', 'normal', {
    mastery: (key) => (key === 'svAgreement' ? 0.1 : 0.9),
  });
  expect(result[0].category).toBe('svAgreement');
  expect(result.some((i) => i.isReview)).toBe(false);
});
it('Cloze Castle orders unseen originals before completed seeds and variants', () => {
  const pool = passages.P1.articles;
  const first = castleOrder(pool, 'P1', [], false, fixed);
  const seed = practiceSeedId(first[0]);
  const next = castleOrder(pool, 'P1', [seed], false, fixed);
  expect(next).toHaveLength(pool.length);
  expect(practiceSeedId(next[0])).not.toBe(seed);
  const count = new Set(pool.map(practiceSeedId)).size;
  expect(new Set(next.slice(0, count).map(practiceSeedId)).size).toBe(count);
  expect(next.slice(0, count).every((p) => !p.isVariant)).toBe(true);
  expect(castleOrder(pool, 'P1', [seed], true, fixed)).toEqual(first);
});
it('grades passage demand in both activities without changing the text', () => {
  const pool = Array.from({ length: 6 }, (_, n) => ({
    id: String(n),
    answers: ['dog'],
    wordBank: ['cat', 'dog'],
    text: '___ ' + 'longer '.repeat(n),
  }));
  expect(passageDemand(castleOrder(pool, 'P1', [], false, fixed)[0])).toBeLessThan(
    passageDemand(castleOrder(pool, 'P6', [], false, fixed)[0]),
  );
  const weighted = (level) =>
    vaultWeights(pool, level).sort((a, b) => b.weight - a.weight)[0].passage;
  expect(passageDemand(weighted('p1'))).toBeLessThan(passageDemand(weighted('p6')));
});
it('offers a short authored start for the four early Word Vault extensions', () => {
  for (const cat of [
    'idiomaticExpressions',
    'proverbsSayings',
    'socialStudiesVocab',
    'scienceTechTerms',
  ]) {
    for (const level of ['p1', 'p2']) {
      const pool = wordVaultDealPool(vocabPassages[cat][level], [], practiceSeedId);
      expect(pool.length).toBeGreaterThan(0);
      expect(pool.every((p) => p.answers.length === 2 && p.clues.every((c) => !c.generated))).toBe(
        true,
      );
    }
  }
});

it('reserves seven grade-focused questions in normal fresh mixed rounds', () => {
  for (const bank of [grammar, vocabulary]) {
    for (const [level, items] of Object.entries(bank)) {
      const round = deal(items, level, 'normal');
      expect(round.filter((item) => item.gradeFocus).length, level).toBeGreaterThanOrEqual(7);
      expect(round.every((item) => item.level === level)).toBe(true);
    }
  }
});
it('gives guided rounds the easier unseen grade-focused questions at P3 to P6', () => {
  for (const bank of [grammar, vocabulary]) {
    for (const level of ['P3', 'P4', 'P5', 'P6']) {
      const learn = deal(bank[level], level, 'guided');
      const core = deal(bank[level], level, 'normal');
      const fresh = learn.filter((item) => item.gradeFocus && !item.isReview);
      expect(fresh.length, level).toBeGreaterThanOrEqual(4);
      expect(fresh.length, level).toBeLessThan(core.filter((item) => item.gradeFocus).length);
      expect(total(learn, mcqDemand), level).toBeLessThan(total(core, mcqDemand));
    }
  }
});
it('does not recycle already seen grade-focus items in place of fresh questions', () => {
  const items = vocabulary.P6.map((item) => ({ ...item, isReview: !!item.gradeFocus }));
  expect(deal(items, 'P6', 'normal').every((item) => !item.isReview)).toBe(true);
});

it('a completed grade-focused passage does not beat an unseen original', () => {
  const focus = {
    id: 'focus',
    text: 'One ___ bowl.',
    answers: ['rice'],
    wordBank: ['rice'],
    gradeFocus: true,
  };
  const unseen = {
    id: 'other',
    text: 'A much longer sentence about ___ bowls at the stall.',
    answers: ['rice'],
    wordBank: ['rice'],
  };
  expect(castleOrder([unseen, focus], 'P1', [], false, fixed)[0].id).toBe('focus');
  expect(castleOrder([unseen, focus], 'P1', ['focus'], false, fixed)[0].id).toBe('other');
});
