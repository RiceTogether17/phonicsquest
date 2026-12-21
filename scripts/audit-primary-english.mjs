// Run with node scripts/audit-primary-english.mjs. Language judgements still need a teacher.
import { GRAMMAR_MCQ_ITEMS } from '../src/data/grammarMcq.js';
import { VOCAB_MCQ_ITEMS } from '../src/data/vocabMcq.js';
import { passages } from '../src/data/passages.js';
import { vocabPassages } from '../src/data/vocabPassages.js';
import { tokenizePassage, evaluateClueSelection, huntableClue } from '../src/modes/clueEngine.js';
const errors = [];
const fail = (item, issue) => errors.push([item.id, issue]);
for (const [name, bank] of Object.entries({
  grammar: GRAMMAR_MCQ_ITEMS,
  vocabulary: VOCAB_MCQ_ITEMS,
})) {
  const questions = new Map();
  const items = Object.values(bank).flat();
  for (const item of items) {
    const { q, choices, answer, optionExplanations } = item;
    if (
      !q.trim() ||
      !answer ||
      !choices.includes(answer) ||
      new Set(choices.map((x) => x.trim().toLowerCase())).size !== choices.length
    )
      fail(item, 'invalid key or choices');
    if (!choices.every((x) => optionExplanations?.[x]?.trim())) fail(item, 'missing explanation');
    const key = q.trim().toLowerCase();
    if (questions.has(key) && questions.get(key) !== answer)
      fail(item, 'different keys for the same stem: ' + q);
    questions.set(key, answer);
  }
  console.log(name, items.length, 'served rows,', questions.size, 'different stems');
}
for (const [name, bank] of Object.entries({ castle: passages, vault: vocabPassages })) {
  const items = Object.values(bank).flatMap((group) => Object.values(group).flat());
  let gaps = 0,
    hunts = 0;
  for (const item of items) {
    const { text, answers, wordBank } = item;
    const bankCopy = [...wordBank];
    if (text.split('___').length - 1 !== answers.length) fail(item, 'gap count');
    const words = tokenizePassage(text).filter((t) => t.type === 'word');
    answers.forEach((word, i) => {
      gaps++;
      const index = bankCopy.indexOf(word);
      if (index < 0) fail(item, 'word bank cannot fill ' + word);
      else bankCopy.splice(index, 1);
      const clue = huntableClue(item, i);
      if (!clue) return;
      hunts++;
      if (!words.some((t) => evaluateClueSelection(t.value, clue) === 'strong'))
        fail(item, 'no selectable strong clue for ' + (i + 1));
    });
  }
  console.log(name, items.length, 'passages,', gaps, 'gaps,', hunts, 'clue hunts');
}
if (errors.length) {
  console.error(errors.length, 'problems', errors.slice(0, 20));
  process.exitCode = 1;
}
