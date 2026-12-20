import { beforeEach, describe, it, expect } from 'vitest';
import { store } from '../src/modules/store.js';
import { P6_PAPER2_TESTS } from '../src/data/p6Paper2Tests.js';
import { gradeShortAnswer } from '../src/modes/scoring/shortAnswerGrader.js';
import { mountPracticeTest } from '../src/modes/primaryPracticeTest.js';
import { freshPractice, recordMcqAttempt } from '../src/modules/mcqReviewLane.js';
import { WORDS } from '../src/data/words.js';
import { soundMap } from '../src/modules/soundMap.js';
import { needsSharedReading } from '../src/modules/storyGating.js';
import { getTodaysLessonView } from '../src/modules/lessonRunner.js';
import { creditPractice } from '../src/modules/practiceCredit.js';
import { isReadingBandMeasured } from '../src/modules/readingStages.js';

beforeEach(() => store.reset());

describe('evidence before progress', () => {
  it('distinguishes an assigned default from a measured band', () => {
    expect(
      isReadingBandMeasured(
        { readingBand: 'reader' },
        {
          readingBand: 'reader',
          skippedDiagnostic: true,
        },
      ),
    ).toBe(false);
  });

  it('starts at zero, pins the task and credits only matching attempts', () => {
    const lesson = getTodaysLessonView();
    expect(lesson.done).toBe(0);
    expect(lesson.steps.some((s) => s.id === 'review')).toBe(false);
    const { target } = lesson.nextStep.action;
    creditPractice('unrelated', 'dog');
    for (const id of ['cat', 'cat', 'fox']) creditPractice(target, id);
    expect(getTodaysLessonView().nextStep.progressLabel).toBe('2/3');
    creditPractice(target, 'dog');
    expect(getTodaysLessonView().done).toBe(1);
  });

  it('matches spelling and sound counts throughout the phonics bank', () => {
    const mismatches = WORDS.filter(
      (w) =>
        w.phonemes?.length &&
        w.group !== 'sight-highfreq' &&
        soundMap(w.word)?.soundCount !== w.phonemes.length,
    );
    expect(mismatches.map((w) => w.word)).toEqual([]);
  });

  it('keeps ambiguous props out of scored picture choices', () => {
    for (const name of ['ash', 'alphabet', 'action'])
      expect(WORDS.find((w) => w.id === name).noPicture).toBe(true);
  });

  it('checks individual spellings even after a Band B shelf opens', () => {
    const story = { band: 'B', targetGraphemes: ['a_e', 'ai', 'ay'] };
    store.set('groupMastery', { 'long-a-ae': 1 });
    expect(needsSharedReading(story)).toBe(true);
    store.set('groupMastery', { 'long-a-ae': 1, 'long-a-ai': 1, 'long-a-ay': 0.85 });
    expect(needsSharedReading(story)).toBe(false);
  });

  it('carries seen items across grades without switching the selected skills', () => {
    const item = { category: 'articles', seedId: 'g:test', level: 'P1' };
    recordMcqAttempt('grammarMcq', item, true);
    const next = { ...item, level: 'P2' };
    const shared = { ...next, seedId: 'g:shared' };
    const fresh = { ...next, seedId: 'g:fresh' };
    const result = freshPractice('grammarMcq', [next, shared, fresh, shared], [shared]);
    expect(result.map((i) => i.seedId)).toEqual(['g:fresh', 'g:shared', 'g:test']);
    expect(result[2].isReview).toBe(true);
  });
});

describe('Paper 2 explanation questions', () => {
  const paper = P6_PAPER2_TESTS.T1;
  const index = paper.sectionI.questions.findIndex((q) => q.q.includes('boat traffic'));
  const coral = paper.sectionI.questions[index];
  const grade = (q, value) =>
    gradeShortAnswer(value, { ...q, expected: q.model, accepts: q.acceptable });

  it('accepts the model and authored paraphrase and refers reversed meaning', () => {
    expect(grade(coral, coral.model).fraction).toBe(1);
    expect(grade(coral, 'The water becomes cloudy and the coral gets less sun.').fraction).toBe(1);
    expect(grade(coral, 'Sediment creates more sunlight.')).toMatchObject({
      fraction: 0,
      needsReview: true,
    });
    expect(grade(coral, '')).toMatchObject({ fraction: 0, needsReview: false });
  });

  it('does not award marks for isolated keywords in any of the four papers', () => {
    for (const p of Object.values(P6_PAPER2_TESTS)) {
      const questions = p.sectionI.questions.filter((q) => q.requiredGroups?.length);
      expect(questions.length).toBeGreaterThan(0);
      for (const q of questions) {
        expect(grade(q, q.requiredGroups.map((g) => g[0]).join(' ')).needsReview).toBe(true);
      }
    }
  });

  it('excludes pending answers from marks and shows the response for review', () => {
    const root = document.createElement('div');
    document.body.replaceChildren(root);
    const cleanup = mountPracticeTest(root, paper, {});
    const click = (action) => root.querySelector('[data-action="' + action + '"]').click();
    for (let i = 0; i < 8; i++) {
      click('check');
      click('next');
    }
    const answer = 'Sediment creates more sunlight.';
    root.querySelector('[data-q-key="sectionI/' + index + '"]').value = answer;
    click('check');
    expect(
      root.querySelector('[data-feedback-for="sectionI/' + index + '"]').textContent,
    ).toContain('Awaiting teacher review');
    click('finish');
    expect(root.querySelector('.ptg-summary-review').textContent).toContain('2 marks');
    expect(root.querySelector('.ptg-summary-review').textContent).toContain('At home, compare');
    expect(root.textContent).toContain(answer);
    expect(root.textContent).toContain(coral.model);
    cleanup?.();
  });
});
