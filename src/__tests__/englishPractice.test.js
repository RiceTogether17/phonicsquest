import { it, expect } from 'vitest';
import { store } from '../modules/store.js';
import { practicePlan, skillReport } from '../modes/englishPractice.js';
import { highlightEvidence, tappedSpan } from '../modes/passageCoach.js';
import { getSummaryScoreLine } from '../modes/clozeSessionSummary.js';
import {
  modelSentence,
  validExample,
  vaultShelf,
  recordVaultWords,
  shelfHtml,
} from '../modes/vaultReview.js';
import { questionHtml } from '../modes/englishCoach.js';
import { GRAMMAR_MCQ_ITEMS } from '../data/grammarMcq.js';

it('favours different contexts and avoids replaying the original question', () => {
  const pool = ['first', 'seen', 'fresh', 'another', 'fresh'].map((seedId) => ({
    category: 'verbs',
    seedId,
    q: seedId,
    answer: seedId === 'another' ? 'melted' : 'ran',
  }));
  const stats = { verbs: { correct: 0, total: 1, misses: ['melted'] } };
  expect(practicePlan(stats, [pool[0]], pool, ['seen']).items.map((item) => item.q)).toEqual([
    'another',
    'fresh',
    'seen',
  ]);
  expect(practicePlan(stats, pool, pool)).toBeNull();
  expect(skillReport(stats, () => '<script>', true)).toContain('Check again');
  expect(skillReport(stats, () => '<script>', true)).not.toContain('<script>');
});
it('links authored subject clues to the verb in the served grammar bank', () => {
  const items = Object.values(GRAMMAR_MCQ_ITEMS)
    .flat()
    .filter((q) => q.agreementCue);
  expect(items.length).toBeGreaterThan(10);
  for (const item of items) {
    expect(questionHtml(item, true, true).toLowerCase()).toContain(
      '<mark>' + item.agreementCue.toLowerCase() + '</mark>',
    );
  }
});
it('marks the tapped alternative next to the active gap, without matching part of a word', () => {
  expect(tappedSpan({ acceptableSpans: ['tree', 'a dark cloud'] }, 'cloud')).toBe('a dark cloud');
  const root = document.createElement('div');
  root.innerHTML =
    '<p class="guide-evidence"><mark>rain</mark></p><div id="cloze-passage"><span>train rain</span><button data-blank="0"></button><span> train rain</span><button data-blank="1"></button></div>';
  highlightEvidence(root, 1);
  expect(root.querySelector('.passage-evidence').parentElement).toBe(
    root.querySelectorAll('span')[1],
  );
});
it('does not turn a zero first score into credit for a later completed passage', () => {
  expect(
    getSummaryScoreLine({ blankCorrect: 0, blankTotal: 3, passageCorrect: 1, passageTotal: 1 }),
  ).toBe('0/3');
});
const passage = {
  answers: ['cat', 'chased', 'mouse'],
  text: 'It was late. The ___ ___ the ___. Then it slept.',
};
it('reconstructs an entire model sentence even for neighbouring gaps', () => {
  for (const word of passage.answers)
    expect(modelSentence(passage, word)).toBe('The cat chased the mouse.');
});
it('requires the target word in a new context for self-checking', () => {
  expect(validExample('The cat chased the mouse!', 'cat', modelSentence(passage, 'cat'))).toBe(
    false,
  );
  expect(validExample('I love caterpillars', 'cat', '')).toBe(false);
  expect(validExample('Cat.', 'cat', '')).toBe(false);
  expect(validExample('My cat is black.', 'cat', '')).toBe(true);
});
it('uses a single spaced result per word and restricts the shelf to that grade', () => {
  store.set('srsSchedule', {});
  recordVaultWords('contextInference', ['cat', 'cat', 'mouse'], (i) => i !== 0);
  recordVaultWords('contextInference', ['mouse'], () => true);
  const schedule = store.get('srsSchedule');
  expect(schedule.contextinference__cat.wrong).toBe(1);
  expect(schedule.contextinference__mouse.repetitions).toBe(1);
  const bank = { contextInference: { p1: [passage] } };
  expect(vaultShelf(bank, 'p2', schedule)).toHaveLength(0);
  expect(shelfHtml(vaultShelf(bank, 'p1', schedule))).toContain('My words · 2');
  store.set('srsSchedule', {});
});
