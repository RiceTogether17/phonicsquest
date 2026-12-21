import { escapeHtml } from '../utils/escapeHtml.js';

function review(row) {
  const correct = row.status === 'Correct';
  const clue = row.missedClue || row.clue;
  const why = [row.whyWrong, row.whyRight].filter(Boolean);
  const tip = row.examTip || row.nextStepPrompt;
  return `<details class="review-entry" ${correct ? '' : 'open'}>
 <summary>${correct ? '✓' : '↺'} Blank ${escapeHtml(row.blank)} · ${escapeHtml(row.studentAnswer)}${correct ? '' : ' → ' + escapeHtml(row.correctAnswer)}</summary>
 <p><strong>${escapeHtml(row.skillLabel)}</strong> · ${escapeHtml(row.passageTitle)}</p>
 ${clue && clue !== '—' ? `<p>Clue · <b>${escapeHtml(clue)}</b> ${escapeHtml(row.clueTypeLabel || '')}</p>` : ''}
 ${(why.length ? why : [row.explanation])
   .filter(Boolean)
   .map((text) => `<p>${escapeHtml(text)}</p>`)
   .join('')}
 ${tip ? `<p><b>Next time</b> · ${escapeHtml(tip)}</p>` : ''}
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
