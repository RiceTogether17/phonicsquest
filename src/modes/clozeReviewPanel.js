import { escapeHtml } from '../utils/escapeHtml.js';

function labelledLine([label, text]) {
  const lead = label ? `<strong>${label}:</strong> ` : '';
  return `<p>${lead}${escapeHtml(text)}</p>`;
}

function review(row) {
  const correct = row.status === 'Correct';
  const clue = row.missedClue || row.clue;
  const clueLabel = row.missedClue ? '<strong>Missed clue:</strong>' : 'Clue ·';
  // Label each explanation so a child knows which one is about their answer.
  const why = [];
  if (row.whyWrong) why.push(['Why wrong', row.whyWrong]);
  if (row.whyRight) why.push(['Why right', row.whyRight]);
  if (!why.length && row.explanation) why.push(['', row.explanation]);
  const tip = row.examTip || row.nextStepPrompt;
  const clueText = `<strong>${escapeHtml(clue)}</strong> ${escapeHtml(row.clueTypeLabel || '')}`;
  const clueHtml = clue && clue !== '—' ? `<p>${clueLabel} ${clueText}</p>` : '';
  const tipHtml = tip ? `<p><strong>Next time</strong> · ${escapeHtml(tip)}</p>` : '';
  return `<details class="review-entry" ${correct ? '' : 'open'}>
 <summary>${correct ? '✓' : '↺'} Blank ${escapeHtml(row.blank)} · ${escapeHtml(row.studentAnswer)}${correct ? '' : ' → ' + escapeHtml(row.correctAnswer)}</summary>
 <p><strong>${escapeHtml(row.skillLabel)}</strong> · ${escapeHtml(row.passageTitle)}</p>
 ${clueHtml}
 ${why.map(labelledLine).join('')}
 ${tipHtml}
 </details>`;
}

export function showAnswerReviewPanel({ host, title = 'Answer Review', rows = [], onContinue }) {
  if (!host) return;
  host.querySelector('#cloze-answer-review')?.remove();
  const overlay = document.createElement('dialog');
  overlay.id = 'cloze-answer-review';
  overlay.className = 'clue-explanation-overlay';
  overlay.setAttribute('aria-labelledby', 'review-title');
  const correct = rows.filter((r) => r.status === 'Correct').length;
  overlay.innerHTML = `<div class="clue-explanation-card">
 <h3 class="clue-explanation-title" id="review-title">${escapeHtml(title)} · ${correct}/${rows.length}</h3>
 <div class="clue-explanation-body">${rows.map(review).join('')}</div>
 <button class="btn btn--primary" id="cloze-answer-review-next">Continue →</button>
 </div>`;
  host.appendChild(overlay);
  const finish = () => {
    overlay.remove();
    onContinue?.();
  };
  overlay.querySelector('#cloze-answer-review-next').addEventListener('click', finish);
  overlay.addEventListener('cancel', (e) => {
    e.preventDefault();
    finish();
  });
  overlay.showModal?.();
  overlay.querySelector('summary')?.focus();
}
