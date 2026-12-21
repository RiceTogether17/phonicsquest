import { VOCAB_MCQ_ITEMS } from '../data/vocabMcq.js';
import { buildCopySummaryText } from '../modes/clozeSessionSummary.js';
import { expect, it } from 'vitest';
import { questionHtml, questionCard, coachQuestion, modelLesson } from '../modes/englishCoach.js';
import { attachMcqAnswerLadder } from '../modes/mcqFeedback.js';
import { blankTarget, draftText, passageGuide, retryBlanks } from '../modes/passageCoach.js';
import { fillNextBlank } from '../modes/clozeEngine.js';

const item = {
  q: 'She waited for ___ hour.',
  answer: 'an',
  category: 'articles',
  choices: ['a', 'an', 'the'],
  explain: 'Use an because the h is silent.',
};
it('marks evidence without explaining the answer in advance', () => {
  expect(questionCard(item, 'guided')).toContain('<mark>hour</mark>');
  expect(questionCard(item, 'guided')).not.toContain(item.explain);
  expect(questionCard(item, 'normal')).not.toContain('<mark>');
  expect(questionHtml(item, true, true)).toContain('>an</strong>');
  expect(questionHtml({ ...item, q: '___ or ___?' }, true, true)).not.toContain('coach-answer');
});
it('escapes markup and treats evidence as literal text', () => {
  const html = questionHtml(
    { ...item, q: '<img> a.b axb ___', clueWords: ['a.b', 'an', '['] },
    true,
  );
  expect(html).toContain('&lt;img&gt; <mark>a.b</mark> axb');
});
it.each(['grammar', 'vocab', 'castle', 'vault'])(
  'shows a separate worked example for %s',
  (kind) => {
    expect(modelLesson(kind)).toMatch(/<details.*<summary>.*\n.*<mark>.*<b>/);
  },
);
it('holds back vocabulary cards until resolution and scores once', () => {
  const root = document.createElement('div');
  root.innerHTML =
    questionCard(item, 'normal') +
    '<button class="mcq-hint-btn"></button><div class="mcq-hint-panel" hidden></div><button data-choice="a"></button><button data-choice="an"></button><div id="feedback"></div>';
  const feedbackEl = root.querySelector('#feedback');
  const marks = [];
  attachMcqAnswerLadder({
    root,
    item,
    feedbackEl,
    mode: 'vocabMcq',
    domain: 'vocabulary',
    onFirstAttempt: (c) => marks.push(c),
    onResolved: coachQuestion(root, item, 'normal'),
    extraHtml: () => '<b>word card</b>',
  });
  root.querySelector('[data-choice=a]').click();
  expect(feedbackEl.textContent).not.toContain('word card');
  expect(root.querySelector('.coach-answer')).toBeNull();
  root.querySelector('[data-choice=an]').click();
  expect(feedbackEl.textContent).toContain('word card');
  expect(root.querySelector('.coach-answer').textContent).toBe('an');
  expect(marks).toEqual([false]);
});
it('reads only the current draft and respects a non-sequential target', () => {
  const fills = [null, null],
    bank = [
      { id: 0, word: 'tea' },
      { id: 1, word: 'hot' },
    ];
  expect(fillNextBlank(bank, fills, 0, blankTarget(fills, 1))).toBe(true);
  expect(fillNextBlank(bank, fills, 1, 1)).toBe(false);
  expect(bank[1].used).toBeFalsy();
  expect(blankTarget(fills, 1)).toBe(0);
  expect(draftText('___ ___', [null, 'tea'])).toBe('blank tea');
});
it('marks only incorrect blanks and keeps scaffolding out of exams', () => {
  const root = document.createElement('div');
  root.innerHTML =
    '<button data-blank="0"></button><button data-blank="1"></button><div id="wv-feedback" hidden></div>';
  retryBlanks(root, ['cat', 'dog'], (i) => i === 0, 'contextInference', true);
  expect(root.querySelector('[aria-invalid]').dataset.blank).toBe('1');
  expect(root.textContent).toContain('Check blank 2');
  expect(
    passageGuide({ passage: {}, exam: true, target: 0, fills: [null], results: [] }),
  ).not.toContain('How do I decide');
});
it('distinguishes an unassessed clue hunt from a zero score', () => {
  expect(buildCopySummaryText({ clueScore: null })).not.toContain('Clue score');
  expect(buildCopySummaryText({ clueScore: 0 })).toContain('Clue score: 0%');
});
it('shows authored context evidence from the passage at every primary grade', () => {
  for (const bank of Object.values(VOCAB_MCQ_ITEMS)) {
    const examples = bank.filter(
      (item) => item.category === 'contextInference' && item.clueWords?.length,
    );
    expect(examples.length).toBeGreaterThanOrEqual(2);
    for (const item of examples)
      for (const clue of item.clueWords) {
        expect(questionHtml(item, true)).toContain('<mark>' + clue + '</mark>');
        expect(questionHtml(item, false)).not.toContain('<mark>');
      }
  }
});
