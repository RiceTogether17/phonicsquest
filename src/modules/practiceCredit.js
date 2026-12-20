import { store } from './store.js';
import { localYmd } from '../utils/dates.js';

// Store at most three distinct attempts per day, separate from accuracy.
export function creditPractice(mode, id, group = null) {
  const practice = store.get('earlyPractice');
  if (!id || practice?.date !== localYmd() || !practice.task || !Array.isArray(practice.ids))
    return;
  const { target, group: assigned } = practice.task;
  if ((target === 'first-sound' ? 'first' : target) !== mode || (assigned && assigned !== group))
    return;
  if (practice.ids.length >= 3 || practice.ids.includes(id)) return;
  store.set('earlyPractice', { ...practice, ids: [...practice.ids, id] });
}
