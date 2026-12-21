import { escapeHtml } from '../utils/escapeHtml.js';
import { strategy } from './englishCoach.js';

// Select new contexts at the same grade. Prefer an unseen question on the same word.
export function practicePlan(stats, round, pool, seen = []) {
  const used = new Set(round.map((item) => item.seedId));
  const read = new Set(seen);
  const targets = Object.entries(stats)
    .filter(([, s]) => s.total > s.correct)
    .sort(
      ([, a], [, b]) =>
        b.total - b.correct - (a.total - a.correct) || a.correct / a.total - b.correct / b.total,
    );
  for (const [category, stat] of targets) {
    const candidates = pool.filter(
      (item) => item.category === category && item.seedId && !used.has(item.seedId),
    );
    const score = (item) =>
      (read.has(item.seedId) ? 0 : 2) + (stat.misses?.includes(item.answer) ? 1 : 0);
    const items = [];
    for (const item of candidates.sort((a, b) => score(b) - score(a))) {
      if (
        used.has(item.seedId) ||
        round.some((q) => q.q === item.q) ||
        items.some((q) => q.q === item.q)
      )
        continue;
      used.add(item.seedId);
      items.push(item);
      if (items.length === 3) break;
    }
    if (items.length) return { category, items };
  }
  return null;
}

export function skillReport(stats, label, vocab) {
  const rows = Object.entries(stats)
    .filter(([, s]) => s.total)
    .sort(([, a], [, b]) => a.correct / a.total - b.correct / b.total);
  if (!rows.length) return '';
  return `<section class="practice-report"><h4 class="sq-skills-heading">Skill breakdown</h4>
 <p>First tries in this round. Open a skill for a teaching tip.</p>
 ${rows
   .map(([key, s]) => {
     const percent = Math.round((100 * s.correct) / s.total);
     const name = escapeHtml(label(key));
     const action =
       s.total < 3
         ? 'Check again'
         : percent < 50
           ? 'Teach again'
           : percent < 85
             ? 'Practise'
             : 'Try a new context';
     return `<details><summary><span>${name}</span> <b>${s.correct}/${s.total} · ${percent}%</b></summary>
 <p><strong>${action}</strong> · ${escapeHtml(strategy(key, vocab))}</p>
 ${s.example ? `<p>${escapeHtml(s.example.q)}</p><p>Your choice · ${escapeHtml(s.example.chosen)}<br>Answer · <b>${escapeHtml(s.example.answer)}</b></p>` : ''}</details>`;
   })
   .join('')}</section>`;
}

export function attachPracticeReport(root, title, level) {
  const report = root.querySelector('.practice-report');
  if (!report) return;
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'btn btn--ghost btn--sm';
  copy.textContent = 'Copy learning report';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  report.append(copy, status);
  const lines = [
    title + ' · ' + level,
    'First attempts this round',
    ...Array.from(report.querySelectorAll('details'), (row) =>
      Array.from(row.children, (el) => el.textContent).join('\n'),
    ),
  ];
  copy.addEventListener('click', async () => {
    const text = lines.join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Report copied.';
    } catch {
      status.textContent = 'Select and copy your report below.';
      const fallback = document.createElement('textarea');
      fallback.readOnly = true;
      fallback.value = text;
      fallback.setAttribute('aria-label', 'Learning report');
      status.append(fallback);
      fallback.select();
    }
  });
}
