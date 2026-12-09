/**
 * Vocabulary by topic: builds a quiz round from a topic's word set and keeps
 * track of which words the child has learned.
 *
 * Teaching order for each word: first "which word means …?" (recognise the
 * meaning), and once the child has got a word right, the word in a sentence
 * (use it in context). Choices for both kinds come from the same group of
 * four words in the topic (same part of speech), so the child must know the
 * meaning and cannot rule choices out by word class.
 *
 * A word counts as learned after two right first answers, the latest one
 * right. Progress is kept in the store key `vocabTopicWords`.
 */
import { store } from './store.js';
import { topicWords } from '../data/vocabTopics.js';

const KEY = 'vocabTopicWords';
const LEARNED_AFTER = 2;

function _shuffle(arr, rng) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function _read() {
  const log = store.get(KEY);
  return log && typeof log === 'object' ? log : {};
}

/** Progress for one word: { right, wrong, last } or null. */
export function getWordProgress(topicId, word) {
  return _read()[topicId]?.[word] || null;
}

export function isWordLearned(topicId, word) {
  const p = getWordProgress(topicId, word);
  return Boolean(p && p.right >= LEARNED_AFTER && p.last === true);
}

/** { learned, total } for a topic. */
export function getTopicProgress(topic) {
  const words = topicWords(topic);
  const learned = words.filter((w) => isWordLearned(topic.id, w.word)).length;
  return { learned, total: words.length };
}

/** Record the first answer to one question about a word. */
export function recordTopicAnswer(topicId, word, ok) {
  if (!topicId || !word) return;
  const log = { ..._read() };
  const topic = { ...(log[topicId] || {}) };
  const prev = topic[word] || { right: 0, wrong: 0 };
  topic[word] = {
    right: prev.right + (ok ? 1 : 0),
    wrong: prev.wrong + (ok ? 0 : 1),
    last: Boolean(ok),
  };
  log[topicId] = topic;
  store.set(KEY, log);
}

/** The sentence with the word written in, for the word card. */
export function exampleSentence(entry) {
  return entry.sentence.replace('___', entry.word);
}

function _sameGroupOthers(entry, words, rng) {
  const sameGroup = words.filter((w) => w.group === entry.group && w.word !== entry.word);
  return _shuffle(sameGroup, rng).slice(0, 3);
}

function _meaningItem(topic, entry, words, level, rng) {
  // Same part of speech only: "a set of pages" must not be answerable just
  // by spotting the one naming word among three doing words.
  const others = _sameGroupOthers(entry, words, rng);
  const choices = _shuffle([entry, ...others], rng);
  const kind = entry.group === 'saying' ? 'saying' : 'word';
  return {
    id: `vt-${topic.id}-${entry.word}-meaning`,
    level,
    category: 'definitionMatch',
    subskill: 'topic_vocabulary',
    seedId: `vt:${topic.id}:${entry.word}:meaning`,
    q: `Which ${kind} means "${entry.meaning}"?`,
    questionType: 'question-response',
    choices: choices.map((c) => c.word),
    answer: entry.word,
    explain: `Topic words: ${topic.label}. Match the meaning to the word.`,
    optionExplanations: Object.fromEntries(
      choices.map((c) => [
        c.word,
        c.word === entry.word
          ? `"${c.word}" is correct. It means ${c.meaning}.`
          : `"${c.word}" means ${c.meaning}.`,
      ]),
    ),
    topic: topic.id,
    topicMeaning: entry.meaning,
    contextType: 'definition',
  };
}

function _sentenceItem(topic, entry, words, level, rng) {
  const others = _sameGroupOthers(entry, words, rng);
  const choices = _shuffle([entry, ...others], rng);
  return {
    id: `vt-${topic.id}-${entry.word}-sentence`,
    level,
    category: 'contextInference',
    subskill: 'topic_vocabulary',
    seedId: `vt:${topic.id}:${entry.word}:sentence`,
    q: entry.sentence,
    questionType: 'sentence-completion',
    choices: choices.map((c) => c.word),
    answer: entry.word,
    explain: `Topic words: ${topic.label}. Read the whole sentence and find the clue.`,
    optionExplanations: Object.fromEntries(
      choices.map((c) => [
        c.word,
        c.word === entry.word
          ? `"${c.word}" is correct. It means ${c.meaning}, which fits this sentence.`
          : `"${c.word}" means ${c.meaning}. That does not fit here.`,
      ]),
    ),
    topic: topic.id,
    topicMeaning: entry.meaning,
    contextType: 'sentence',
  };
}

/**
 * One round: every word in the topic once. A word the child has never got
 * right is asked by meaning; a word they have got right is asked in a
 * sentence. With { mode: 'meaning' | 'sentence' } every word uses that kind.
 */
export function buildTopicQuiz(topic, { level = null, rng = Math.random, mode = null } = {}) {
  const words = topicWords(topic);
  const items = words.map((entry) => {
    const seen = getWordProgress(topic.id, entry.word);
    const kind = mode || (seen && seen.right > 0 ? 'sentence' : 'meaning');
    return kind === 'sentence'
      ? _sentenceItem(topic, entry, words, level, rng)
      : _meaningItem(topic, entry, words, level, rng);
  });
  return _shuffle(items, rng);
}
