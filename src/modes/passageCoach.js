import { escapeHtml } from '../utils/escapeHtml.js';
import { huntableClue } from './clueEngine.js';
import { strategy } from './englishCoach.js';

export function blankTarget(fills, preferred) {
  return Number.isInteger(preferred) && fills[preferred] === null ? preferred : fills.indexOf(null);
}

// Only read the learner's draft. A blank stays a blank even in practice.
export function draftText(text, words) {
  let i = 0;
  return text.replace(/___/g, () => words[i++] || 'blank');
}

export function passageGuide({
  passage,
  category,
  fills,
  target,
  locked,
  exam,
  vault,
  affix,
  results,
}) {
  const count = fills.filter((id) => id !== null).length;
  const clue = huntableClue(passage, target);
  const evidence = !exam && !locked && clue && results[target] ? clue.acceptableSpans?.[0] : '';
  const status = target < 0 ? 'Ready to check' : `Blank ${target + 1} of ${fills.length}`;
  const action = locked
    ? 'Tap a clue in the passage.'
    : target < 0
      ? 'Read it again. Tap any answer to change it.'
      : affix
        ? 'Choose a word part for the numbered gap.'
        : 'Choose a word below. Tap another blank to switch.';
  const reason =
    results[target] === 'strong'
      ? 'Clue found'
      : results[target] === 'partial'
        ? 'A stronger clue'
        : 'Look at';
  return `<div class="passage-guide" role="status">
 <div class="guide-top"><strong>${status}</strong><span>${count} filled</span></div>
 <progress max="${fills.length}" value="${count}" aria-label="Blanks filled"></progress>
 <p>${action}</p>${evidence ? `<p class="guide-evidence">${reason} · <mark>${escapeHtml(evidence)}</mark></p>` : ''}
 ${!exam && target >= 0 && !locked ? `<details><summary>How do I decide?</summary><p>${escapeHtml(strategy(category, vault))}</p></details>` : ''}</div>`;
}

export function markTarget(root, target, select) {
  for (const blank of root.querySelectorAll('[data-blank]')) {
    const idx = Number(blank.dataset.blank);
    if (
      blank.classList.contains('wv-blank--filled') ||
      blank.classList.contains('cloze-blank--filled')
    )
      continue;
    blank.setAttribute('aria-pressed', String(idx === target));
    if (!blank.textContent.trim()) blank.textContent = String(idx + 1);
    blank.addEventListener('click', () => select(idx));
  }
}

export function retryBlanks(root, answers, correct, category, vault) {
  const missed = [];
  for (const [i, answer] of answers.entries()) {
    if (correct(i, answer)) continue;
    missed.push(i + 1);
    const blank = root.querySelector('[data-blank="' + i + '"]');
    if (blank) {
      blank.setAttribute('aria-invalid', 'true');
      blank.classList.add('coach-retry');
    }
  }
  const feedback = root.querySelector(vault ? '#wv-feedback' : '#cloze-feedback');
  feedback.hidden = false;
  feedback.className = 'coach-retry-note';
  feedback.textContent = `Check ${missed.length === 1 ? 'blank' : 'blanks'} ${missed.join(', ')}. Tap an answer to change it. ${strategy(category, vault)}`;
  const first = root.querySelector('.coach-retry');
  first?.setAttribute('aria-describedby', feedback.id);
  first?.focus();
}
