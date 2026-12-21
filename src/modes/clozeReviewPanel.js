import { escapeHtml } from '../utils/escapeHtml.js';

function review(row) {
  const correct = row.status === 'Correct';
  const clue = row.missedClue || row.clue;
  // Label each explanation so a child knows which one is about their answer.
  const why = [
    ['Why wrong', row.whyWrong],
    ['Why right', row.whyRight],
  ].filter(([, text]) => text);
  const tip = row.examTip || row.nextStepPrompt;
  return `<details class="review-entry" ${correct ? '' : 'open'}>
 <summary>${correct ? '✓' : '↺'} Blank ${escapeHtml(row.blank)} · ${escapeHtml(row.studentAnswer)}${correct ? '' : ' → ' + escapeHtml(row.correctAnswer)}</summary>
 <p><strong>${escapeHtml(row.skillLabel)}</strong> · ${escapeHtml(row.passageTitle)}</p>
 ${clue && clue !== '—' ? `<p>${row.missedClue ? '<strong>Missed clue:</strong>' : 'Clue ·'} <strong>${escapeHtml(clue)}</strong> ${escapeHtml(row.clueTypeLabel || '')}</p>` : ''}
 ${(why.length ? why : [['', row.explanation]])
   .filter(([, text]) => text)
   .map(([label, text]) => `<p>${label ? `<strong>${label}:</strong> ` : ''}${escapeHtml(text)}</p>`)
   .join('')}
 ${tip ? `<p><strong>Next time</strong> · ${escapeHtml(tip)}</p>` : ''}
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
