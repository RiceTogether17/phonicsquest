/**
 * Vocabulary by topic: the word sets are well formed, every sentence has one
 * answer among the choices it can be offered, and the quiz moves a child
 * from "fill in the blank" to "closest in meaning to the underlined word",
 * the two shapes vocabulary questions take in school papers.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { VOCAB_TOPICS, VOCAB_TOPIC_GROUPS, topicWords } from '../data/vocabTopics.js';

const { store } = await import('../modules/store.js');
const { buildTopicQuiz, getTopicProgress, isWordLearned, recordTopicAnswer, exampleSentence } =
  await import('../modules/vocabTopicQuiz.js');

const LEVELS = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'];

describe('topic word sets', () => {
  it('have unique ids, a label, an icon and valid levels', () => {
    const ids = VOCAB_TOPICS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of VOCAB_TOPICS) {
      expect(t.label, t.id).toBeTruthy();
      expect(t.icon, t.id).toBeTruthy();
      expect(t.levels.length, t.id).toBeGreaterThan(0);
      for (const l of t.levels) expect(LEVELS, t.id).toContain(l);
    }
  });

  it('hold 12 different words, in groups of four that share a part of speech', () => {
    for (const t of VOCAB_TOPICS) {
      const words = topicWords(t);
      expect(words.length, t.id).toBe(12);
      expect(new Set(words.map((w) => w.word.toLowerCase())).size, t.id).toBe(12);
      const counts = {};
      for (const w of words) {
        expect(VOCAB_TOPIC_GROUPS, `${t.id} ${w.word}`).toContain(w.group);
        counts[w.group] = (counts[w.group] || 0) + 1;
      }
      for (const [g, n] of Object.entries(counts)) expect(n, `${t.id} ${g}`).toBe(4);
    }
  });

  it('give every word a meaning and a sentence with exactly one gap', () => {
    const bad = [];
    for (const t of VOCAB_TOPICS) {
      for (const w of topicWords(t)) {
        const gaps = w.sentence.split('___').length - 1;
        if (!w.meaning.trim() || gaps !== 1) bad.push(`${t.id}: ${w.word}`);
        // The word must not already be written elsewhere in its own sentence.
        if (new RegExp(`\\b${w.word}\\b`, 'i').test(w.sentence))
          bad.push(`${t.id}: ${w.word} in sentence`);
        // "a ___" / "an ___" would rule choices out by their first letter
        // when the group mixes words that start with a vowel and a consonant.
        if (/\ban? ___/i.test(w.sentence)) {
          const starts = new Set(
            topicWords(t)
              .filter((o) => o.group === w.group)
              .map((o) => /^[aeiou]/i.test(o.word)),
          );
          if (starts.size > 1) bad.push(`${t.id}: ${w.word} article before gap`);
        }
        // A meaning that uses the word itself teaches nothing.
        if (new RegExp(`\\b${w.word}\\b`, 'i').test(w.meaning))
          bad.push(`${t.id}: ${w.word} in meaning`);
      }
    }
    expect(bad, bad.join('\n')).toEqual([]);
  });

  it('give every word a closest-meaning choice that does not give the word away', () => {
    const bad = [];
    for (const t of VOCAB_TOPICS) {
      const words = topicWords(t);
      if (new Set(words.map((w) => w.close)).size !== 12) bad.push(`${t.id}: repeated close`);
      for (const w of words) {
        if (typeof w.close !== 'string' || !w.close.trim()) bad.push(`${t.id}: ${w.word} no close`);
        else if (w.close.toLowerCase().includes(w.word.toLowerCase()))
          bad.push(`${t.id}: ${w.word} inside its close`);
        // "a"/"an" before the underlined word must not rule a choice out.
        if (/\ban ___/i.test(w.sentence) || /\ba ___/i.test(w.sentence)) {
          const starts = new Set(
            words.filter((o) => o.group === w.group).map((o) => /^[aeiou]/i.test(o.close)),
          );
          if (starts.size > 1)
            bad.push(`${t.id}: ${w.word} article before closest-meaning choices`);
        }
      }
    }
    expect(bad, bad.join('\n')).toEqual([]);
  });
});

describe('topic word sets by level', () => {
  const p4 = VOCAB_TOPICS.filter((t) => t.levels.includes('P4'));
  const upper = VOCAB_TOPICS.filter((t) => t.levels.includes('P5'));

  it('give P4 the common set and P5 and P6 a harder set for every topic', () => {
    expect(p4.length).toBeGreaterThan(0);
    for (const t of p4) {
      expect(t.levels, t.id).toEqual(['P4']);
      const hard = VOCAB_TOPICS.find((u) => u.id === `${t.id}-upper`);
      expect(hard, t.id).toBeTruthy();
      expect(hard.levels).toEqual(['P5', 'P6']);
      expect(hard.label).toBe(t.label);
    }
    expect(upper.length).toBe(p4.length);
  });

  it('never repeat a P4 word in the harder set of the same topic', () => {
    const bad = [];
    for (const t of p4) {
      const easy = new Set(topicWords(t).map((w) => w.word.toLowerCase()));
      const hard = VOCAB_TOPICS.find((u) => u.id === `${t.id}-upper`);
      for (const w of topicWords(hard))
        if (easy.has(w.word.toLowerCase())) bad.push(`${t.id}: ${w.word}`);
    }
    expect(bad, bad.join('\n')).toEqual([]);
  });
});

describe('topic quiz', () => {
  beforeEach(() => store.set('vocabTopicWords', {}));

  const topic = VOCAB_TOPICS[0];

  it('asks about every word once, with four different choices and feedback for each', () => {
    for (const t of VOCAB_TOPICS) {
      for (const mode of ['meaning', 'sentence']) {
        const items = buildTopicQuiz(t, { level: 'P5', mode });
        expect(items.length).toBe(12);
        expect(new Set(items.map((i) => i.answer)).size).toBe(12);
        for (const item of items) {
          expect(item.choices.length).toBe(4);
          expect(new Set(item.choices).size).toBe(4);
          expect(item.choices.filter((c) => c === item.answer).length).toBe(1);
          for (const c of item.choices) expect(item.optionExplanations[c]).toBeTruthy();
          if (mode === 'sentence') expect(item.q).toContain('___');
          else {
            expect(item.q).not.toContain('___');
            expect(item.q).toContain(item.underline);
            expect(item.taskInstruction).toMatch(/closest in meaning to the underlined/);
          }
        }
      }
    }
  });

  it('offers only same-group words as choices, so word class never gives the answer away', () => {
    for (const t of VOCAB_TOPICS) {
      const groupOf = {};
      for (const w of topicWords(t)) {
        groupOf[w.word] = w.group;
        groupOf[w.close] = w.group;
      }
      for (const mode of ['meaning', 'sentence']) {
        for (const item of buildTopicQuiz(t, { mode })) {
          for (const c of item.choices) expect(groupOf[c]).toBe(groupOf[item.topicWord]);
        }
      }
    }
  });

  it('asks fill-in-the-blank first, then closest in meaning once the word has been got right', () => {
    const first = buildTopicQuiz(topic);
    expect(first.every((i) => i.category === 'contextInference')).toBe(true);
    expect(first.some((i) => /^Which /.test(i.q))).toBe(false);
    const word = topicWords(topic)[0].word;
    recordTopicAnswer(topic.id, word, true);
    const next = buildTopicQuiz(topic);
    expect(next.find((i) => i.topicWord === word).category).toBe('synonymContrast');
  });

  it('counts a word as learned after two right answers, the latest one right', () => {
    const word = topicWords(topic)[1].word;
    recordTopicAnswer(topic.id, word, true);
    expect(isWordLearned(topic.id, word)).toBe(false);
    recordTopicAnswer(topic.id, word, true);
    expect(isWordLearned(topic.id, word)).toBe(true);
    recordTopicAnswer(topic.id, word, false);
    expect(isWordLearned(topic.id, word)).toBe(false);
    expect(getTopicProgress(topic)).toEqual({ learned: 0, total: 12 });
  });

  it('writes the word into its example sentence for the word card', () => {
    const entry = topicWords(topic)[0];
    expect(exampleSentence(entry)).toContain(entry.word);
    expect(exampleSentence(entry)).not.toContain('___');
  });
});
