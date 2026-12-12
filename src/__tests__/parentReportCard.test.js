import { describe, it, expect } from 'vitest';
import {
  buildParentReportCard,
  buildWhatsAppMessage,
  buildExamRisk,
  bandForPct,
} from '../modules/parentReportCard.js';

describe('bandForPct', () => {
  it('returns red below 55%', () => {
    expect(bandForPct(0)).toBe('red');
    expect(bandForPct(40)).toBe('red');
    expect(bandForPct(54)).toBe('red');
  });

  it('returns amber between 55% and 75%', () => {
    expect(bandForPct(55)).toBe('amber');
    expect(bandForPct(70)).toBe('amber');
    expect(bandForPct(74)).toBe('amber');
  });

  it('returns green at 75% and above', () => {
    expect(bandForPct(75)).toBe('green');
    expect(bandForPct(90)).toBe('green');
  });

  it('treats null/NaN as unknown — absence of evidence is not a pass', () => {
    expect(bandForPct(null)).toBe('unknown');
    expect(bandForPct(NaN)).toBe('unknown');
  });
});

describe('buildExamRisk', () => {
  it('is unknown when there are no weak skills — nothing has been measured', () => {
    const r = buildExamRisk([]);
    expect(r.band).toBe('unknown');
    expect(r.label).toMatch(/Not enough evidence/);
    expect(r.label).not.toMatch(/Exam-ready/);
    expect(r.skills).toEqual([]);
  });

  it('bands an unmeasured skill unknown, and lets it outrank green', () => {
    const r = buildExamRisk([
      { label: 'Synonyms', pct: 90 }, // green
      { label: 'Connectors', pct: null }, // never practised
    ]);
    expect(r.skills.map((s) => s.band)).toEqual(['green', 'unknown']);
    expect(r.band).toBe('unknown');
    expect(r.summary).toContain('Connectors');
  });

  it('takes the worst band across skills', () => {
    const r = buildExamRisk([
      { label: 'Connectors', pct: 40 }, // red
      { label: 'Tense', pct: 70 }, // amber
      { label: 'Synonyms', pct: 80 }, // green
    ]);
    expect(r.band).toBe('red');
    expect(r.label).toMatch(/Needs support/);
    expect(r.summary).toContain('Connectors');
    expect(r.summary).toContain('55%');
  });

  it('returns amber when no skills are red but some are amber', () => {
    const r = buildExamRisk([
      { label: 'Tense', pct: 70 },
      { label: 'Synonyms', pct: 80 },
    ]);
    expect(r.band).toBe('amber');
    expect(r.label).toMatch(/Developing/);
    expect(r.summary).toContain('Tense');
    expect(r.summary).toContain('75%');
  });

  it('returns green when every weak skill is already secure', () => {
    const r = buildExamRisk([
      { label: 'Tense', pct: 78 },
      { label: 'Synonyms', pct: 85 },
    ]);
    expect(r.band).toBe('green');
    expect(r.summary).toMatch(/solid/i);
  });

  it('joins multiple at-risk skills with commas and "and"', () => {
    const r = buildExamRisk([
      { label: 'Connectors', pct: 30 },
      { label: 'Tense', pct: 40 },
      { label: 'Articles', pct: 50 },
    ]);
    expect(r.band).toBe('red');
    expect(r.summary).toContain('Connectors, Tense and Articles');
  });

  it('tags every skill with its individual band', () => {
    const r = buildExamRisk([
      { label: 'Connectors', pct: 40 },
      { label: 'Tense', pct: 70 },
      { label: 'Synonyms', pct: 80 },
    ]);
    expect(r.skills.map((s) => s.band)).toEqual(['red', 'amber', 'green']);
  });
});

describe('buildParentReportCard with exam risk', () => {
  it('exposes examRisk and tags each Needs Practice entry with a band', () => {
    const card = buildParentReportCard({
      profile: { name: 'Ethan', primaryGrade: 'P3' },
      weakSkills: [
        { label: 'Connectors', score: 0.4, domain: 'vocab', attempts: 20 },
        { label: 'Tense', score: 0.7, domain: 'grammar', attempts: 20 },
      ],
      strengths: [{ label: 'Synonyms', score: 0.85 }],
      recentMistakes: [],
      weekly: { days: 4, words: 25, accuracy: 0.7 },
    });

    expect(card.examRisk.band).toBe('red');
    expect(card.needsPractice).toHaveLength(2);
    expect(card.needsPractice[0].band).toBe('red');
    expect(card.needsPractice[1].band).toBe('amber');
  });

  it('reports a weak score with no attempts behind it as unmeasured, not 0%', () => {
    const card = buildParentReportCard({
      profile: { name: 'Ethan' },
      weakSkills: [{ label: 'Connectors', score: 0, domain: 'vocab', attempts: 0 }],
      strengths: [],
      recentMistakes: [],
      weekly: { days: 0, words: 0, accuracy: 0 },
    });
    expect(card.needsPractice[0].pct).toBeNull();
    expect(card.needsPractice[0].band).toBe('unknown');
    expect(card.needsPractice[0].confidence).toBe('none');
    expect(card.examRisk.band).toBe('unknown');
  });

  it('carries the sample size behind each reported score', () => {
    const card = buildParentReportCard({
      profile: { name: 'Ethan' },
      weakSkills: [
        {
          label: 'Connectors',
          score: 0.4,
          domain: 'vocab',
          attempts: 3,
          independentAttempts: 3,
          lastPractised: '2026-07-28T10:00:00.000Z',
        },
      ],
      strengths: [],
      recentMistakes: [],
      weekly: { days: 1, words: 3, accuracy: 0.4 },
    });
    expect(card.needsPractice[0].attempts).toBe(3);
    expect(card.needsPractice[0].confidence).toBe('low');
    expect(card.needsPractice[0].lastPractised).toBe('2026-07-28T10:00:00.000Z');
    // A thin sample must be visible wherever the number is quoted.
    expect(card.recommendation.detail).toContain('from just 3 answers');
  });

  it('returns an unknown band when there are no weak skills', () => {
    const card = buildParentReportCard({
      profile: { name: 'Ethan' },
      weakSkills: [],
      strengths: [{ label: 'Synonyms', score: 0.9 }],
      recentMistakes: [],
      weekly: { days: 5, words: 30, accuracy: 0.9 },
    });
    expect(card.examRisk.band).toBe('unknown');
    expect(card.needsPractice).toEqual([]);
  });
});

describe('buildWhatsAppMessage', () => {
  const card = () =>
    buildParentReportCard({
      profile: { name: 'Ethan', primaryGrade: 'P3' },
      weakSkills: [
        {
          skill: 'svAgreement',
          label: 'Subject-Verb Agreement',
          score: 0.4,
          domain: 'grammar',
          attempts: 20,
          independentAttempts: 20,
        },
      ],
      strengths: [{ skill: 'pronouns', label: 'Pronouns', score: 0.9, attempts: 15 }],
      recentMistakes: [{ word: 'although' }],
      weekly: { days: 4, words: 25, accuracy: 0.7 },
      soundConfusions: [{ sounds: ['/s/', '/sh/'], count: 4, words: ['ship'] }],
    });

  it('describes skills in plain levels, never as percentages', () => {
    const msg = buildWhatsAppMessage(card());
    const skillLines = msg.split('\n').filter((l) => !l.startsWith('This week:'));
    expect(skillLines.join('\n')).not.toMatch(/\d+%/);
    expect(msg).toContain('Pronouns (secure on their own)');
    expect(msg).toContain('Subject-Verb Agreement (doing it with help)');
  });

  it('gives why it matters, where the child is now and a 2-minute home tip', () => {
    const msg = buildWhatsAppMessage(card());
    expect(msg).toMatch(/^Why it matters: /m);
    expect(msg).toMatch(/^Now: Ethan /m);
    expect(msg).toMatch(/^2-minute home tip: /m);
  });

  it('names the exact sounds the child mixes up', () => {
    const msg = buildWhatsAppMessage(card());
    expect(msg).toContain('🔊 Sounds: hearing the difference between /s/ and /sh/');
    expect(msg).toContain('"ship"');
  });

  it('stays short enough to read on a phone', () => {
    expect(buildWhatsAppMessage(card()).split('\n').length).toBeLessThanOrEqual(10);
  });

  it('says "10 minutes" once in the practice line', () => {
    expect(buildWhatsAppMessage(card())).toContain(
      "👉 Today's 10 min: Subject-Verb Agreement (P3)",
    );
  });

  it('never tells a parent with no recorded practice that their child is ready or secure', () => {
    const msg = buildWhatsAppMessage(
      buildParentReportCard({
        profile: { name: 'Ethan' },
        weakSkills: [{ label: 'Connectors', score: 0, domain: 'vocab', attempts: 0 }],
        strengths: [],
        recentMistakes: [],
        weekly: { days: 0, words: 0, accuracy: 0 },
        soundConfusions: [],
      }),
    );
    expect(msg).not.toMatch(/Exam-ready|secure/i);
    expect(msg).toContain('Connectors (just starting)');
  });

  it("labels the generated comment as automated, not as a teacher's note", () => {
    const card = buildParentReportCard({
      profile: { name: 'Ethan' },
      weakSkills: [],
      strengths: [],
      recentMistakes: [],
      weekly: { days: 2, words: 10, accuracy: 0.8 },
    });
    const msg = buildWhatsAppMessage(card);
    expect(msg).toContain('Automated learning summary');
    expect(msg).not.toContain("Teacher's note");
  });
});

describe('the recommendation when nothing has been measured', () => {
  // The weak-skill list comes from primary-school skill mastery, so a
  // beginning reader almost always has none — and was told to do a P1–P6
  // Grammar MCQ.
  it('sends a beginning reader to a story, not to Grammar MCQ', () => {
    const card = buildParentReportCard({
      profile: { name: 'Mia', schoolLevel: 'preschool', readingBand: 'emerging-decoder' },
    });
    expect(card.recommendation.target).toBe('stories');
    expect(card.recommendation.title).toMatch(/story/i);
    expect(card.recommendation.title).not.toMatch(/Grammar/);
  });

  it('still starts a primary pupil on Grammar MCQ', () => {
    const card = buildParentReportCard({
      profile: { name: 'Ben', schoolLevel: 'primary', primaryGrade: 'P3' },
    });
    expect(card.recommendation.target).toBe('grammar-mcq');
  });
});

describe('the week in a phrase', async () => {
  const { describeWeekWork } = await import('../modules/parentReportCard.js');

  it('says nothing was answered, rather than "0% accurate"', () => {
    expect(describeWeekWork({ words: 0, accuracy: 0 })).toBe('no questions answered yet');
    const msg = buildWhatsAppMessage(
      buildParentReportCard({
        profile: { name: 'Mia' },
        weekly: { days: 0, words: 0, accuracy: 0 },
      }),
    );
    expect(msg).toContain('no questions answered yet');
    expect(msg).not.toMatch(/0% accura/);
  });

  it('reports accuracy once there is something to report', () => {
    expect(describeWeekWork({ words: 24, accuracy: 0.8 })).toBe('24 questions, 80% accurate');
    expect(describeWeekWork({ words: 1, accuracy: 1 }, { sep: ' · ', noun: 'accuracy' })).toBe(
      '1 question · 100% accuracy',
    );
  });
});

describe('plain levels and guide lines on the report card', () => {
  const base = {
    profile: { name: 'Mia', primaryGrade: 'P2' },
    recentMistakes: [],
    weekly: { days: 3, words: 20, accuracy: 0.6 },
    soundConfusions: [],
  };

  it('gives every Needs Practice skill a level and its three lines', () => {
    const card = buildParentReportCard({
      ...base,
      weakSkills: [
        {
          skill: 'simplePast',
          label: 'Simple Past Tense',
          score: 0.6,
          domain: 'grammar',
          attempts: 10,
          independentAttempts: 10,
        },
      ],
    });
    const s = card.needsPractice[0];
    expect(s.level).toBe('mostly');
    expect(s.levelLabel).toBe('Often on their own');
    expect(s.why).toMatch(/past/i);
    expect(s.now).toMatch(/^Mia /);
    expect(s.tip.length).toBeGreaterThan(20);
  });

  it('falls back to the domain lines for a skill without its own', () => {
    const card = buildParentReportCard({
      ...base,
      weakSkills: [
        {
          skill: 'idiomaticExpressions',
          label: 'Idioms',
          score: 0.3,
          domain: 'vocabulary',
          attempts: 8,
        },
      ],
    });
    expect(card.needsPractice[0].why).toMatch(/words/i);
    expect(card.needsPractice[0].tip).toBeTruthy();
  });

  it('keeps work done only with support below the top level', () => {
    const card = buildParentReportCard({
      ...base,
      weakSkills: [],
      strengths: [
        { label: 'Assisted', score: 0.95, attempts: 20, independentAttempts: 0 },
        { label: 'Thin', score: 0.95, attempts: 3 },
        { label: 'Solid', score: 0.95, attempts: 12 },
      ],
    });
    expect(card.strengths.map((s) => s.level)).toEqual(['with-help', 'mostly', 'secure']);
  });

  it('lists sound pairs with lines that name both sounds', () => {
    const card = buildParentReportCard({
      ...base,
      weakSkills: [],
      soundConfusions: [{ sounds: ['/e/', '/i/'], count: 3, words: ['pen', 'pin'] }],
    });
    expect(card.sounds).toHaveLength(1);
    expect(card.sounds[0].label).toBe('Hearing the difference between /e/ and /i/');
    expect(card.sounds[0].now).toContain('3 times');
    expect(card.sounds[0].tip).toContain('/e/ or /i/');
  });

  it('describes the focus skill in words, not a score, in the recommendation and summary', () => {
    const card = buildParentReportCard({
      ...base,
      weakSkills: [
        {
          label: 'Prepositions',
          score: 0.35,
          domain: 'grammar',
          attempts: 15,
          independentAttempts: 15,
        },
      ],
      strengths: [{ label: 'Pronouns', score: 0.9, attempts: 15 }],
    });
    expect(card.recommendation.detail).toContain('doing it with help');
    expect(card.recommendation.detail).not.toMatch(/\d+%/);
    expect(card.teacherComment).not.toMatch(/\d+%/);
  });
});
