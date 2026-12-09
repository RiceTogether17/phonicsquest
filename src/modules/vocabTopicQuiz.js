/**
 * Vocabulary by topic: builds a quiz round from a topic's word set and keeps
 * track of which words the child has learned.
 *
 * Questions follow the shapes children meet in school papers. First the
 * word's sentence with a blank (choose the word that fits); once the child
 * has got a word right, the same sentence with the word underlined (choose
 * the word or phrase closest in meaning). Choices always come from the same
 * group of four words in the topic (same part of speech), so the child must
 * know the meaning and cannot rule choices out by word class.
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

/**
 * Closest in meaning, as in school papers: the sentence with the word
 * underlined, and four words or phrases that could stand in its place.
 * The wrong choices stand for other words of the same group, so every
 * choice fits the grammar and only the meaning decides.
 */
function _meaningItem(topic, entry, words, level, rng) {
  const others = _sameGroupOthers(entry, words, rng);
  const choices = _shuffle([entry, ...others], rng);
  const sentence = exampleSentence(entry);
  return {
    id: `vt-${topic.id}-${entry.word}-meaning`,
    level,
    category: 'synonymContrast',
    subskill: 'topic_vocabulary',
    seedId: `vt:${topic.id}:${entry.word}:meaning`,
    q: sentence,
    underline: entry.word,
    taskInstruction: `Choose the word or phrase closest in meaning to the underlined ${entry.group === 'saying' ? 'words' : 'word'}.`,
    questionType: 'closest-meaning',
    choices: choices.map((c) => c.close),
    answer: entry.close,
    explain: `Topic words: ${topic.label}. Put each choice in place of the underlined part and keep the one that means the same.`,
    optionExplanations: Object.fromEntries(
      choices.map((c) => [
        c.close,
        c.word === entry.word
          ? `"${c.close}" is correct. "${entry.word}" means ${entry.meaning}.`
          : `"${c.close}" is closer to "${c.word}", which means ${c.meaning}.`,
      ]),
    ),
    topic: topic.id,
    topicWord: entry.word,
    topicMeaning: entry.meaning,
    contextType: 'sentence',
  };
}

/** Fill in the blank: the sentence decides between four words of one group. */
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
    topicWord: entry.word,
    topicMeaning: entry.meaning,
    contextType: 'sentence',
  };
}

/**
 * One round: every word in the topic once. A word the child has never got
 * right is asked as a fill-in-the-blank sentence; a word they have got right
 * is asked as "closest in meaning to the underlined word". With
 * { mode: 'sentence' | 'meaning' } every word uses that kind.
 */
export function buildTopicQuiz(topic, { level = null, rng = Math.random, mode = null } = {}) {
  const words = topicWords(topic);
  const items = words.map((entry) => {
    const seen = getWordProgress(topic.id, entry.word);
    const kind = mode || (seen && seen.right > 0 ? 'meaning' : 'sentence');
    return kind === 'sentence'
      ? _sentenceItem(topic, entry, words, level, rng)
      : _meaningItem(topic, entry, words, level, rng);
  });
  return _shuffle(items, rng);
}
