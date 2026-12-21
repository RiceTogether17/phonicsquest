import { escapeHtml } from '../utils/escapeHtml.js';
import { getDueWords, getWordStatus, scheduleWord } from '../modules/srsScheduler.js';

function wordId(cat, word) {
  return (cat + '__' + word).toLowerCase().replace(/\s+/g, '_');
}

// A score is earned on the first submission, never by copying a model or skipping.
export function recordVaultWords(cat, answers, correct) {
  const byWord = new Map();
  answers.forEach((word, i) => {
    const id = wordId(cat, word);
    byWord.set(id, correct(i) && byWord.get(id) !== false);
  });
  for (const [id, ok] of byWord) {
    const existing = getWordStatus(id);
    if (!existing || !ok || getDueWords([id]).length) scheduleWord(id, ok);
  }
}

export function modelSentence(passage, word) {
  const i = passage.answers.indexOf(word);
  if (i < 0) return '';
  const parts = passage.text.split('___');
  const left = parts
    .slice(0, i + 1)
    .map((s, j) => (j ? passage.answers[j - 1] : '') + s)
    .join('');
  const right = parts
    .slice(i + 1)
    .map((s, j) => (j ? passage.answers[i + j] : '') + s)
    .join('');
  return (left.split(/[.!?]\s+/).pop() + word + right.split(/(?<=[.!?])\s+/)[0]).trim();
}

export function validExample(text, word, model) {
  const tidy = (s) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9'’-]+/g, ' ')
      .trim();
  const answer = tidy(text);
  const key = tidy(word);
  return (
    !!key &&
    answer !== key &&
    answer !== tidy(model) &&
    (' ' + answer + ' ').includes(' ' + key + ' ')
  );
}

export function vaultShelf(bank, level, schedule) {
  const due = new Set(getDueWords());
  const cards = new Map();
  for (const [cat, grades] of Object.entries(bank)) {
    for (const passage of grades[level] || []) {
      for (const word of passage.answers) {
        const id = wordId(cat, word);
        if (!Object.hasOwn(schedule, id)) continue;
        const previous = cards.get(id);
        const definition = passage.definitions?.[word];
        if (!previous || (!previous.definition && definition))
          cards.set(id, {
            cat,
            word,
            passage,
            definition,
            due: due.has(id),
            repetitions: schedule[id]?.repetitions || 0,
          });
      }
    }
  }
  return [...cards.values()].sort(
    (a, b) => Number(b.due) - Number(a.due) || a.word.localeCompare(b.word),
  );
}
export function shelfHtml(cards) {
  if (!cards.length) return '';
  const ready = cards.filter((c) => c.due).length;
  return `<details class="word-shelf"><summary>My words · ${cards.length} · ${ready} due</summary>
 <div class="shelf-list">${cards
   .map(
     (
       { word, passage, definition, due, repetitions },
       i,
     ) => `<details><summary>${escapeHtml(word)} · ${due ? 'Review today' : repetitions >= 3 ? '★ Remembered' : 'Learning'}</summary>
 ${definition ? `<p>${escapeHtml(definition)}</p>` : ''}
 <p>${escapeHtml(modelSentence(passage, word))}</p>
 <button class="btn btn--ghost" data-vault-card="${i}">Practise this word</button></details>`,
   )
   .join('')}</div></details>`;
}
