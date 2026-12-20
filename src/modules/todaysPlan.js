/**
 * PhonicsQuest – Today's Plan (Early Reading)
 *
 * The Duolingo Daily Quests pattern, adapted for K1–P1 phonics profiles.
 * A 3-step daily card with live completion that surfaces:
 *
 *   ① 🌟 Giri's Review Lane     — clear what's due (or "all caught up")
 *   ② ⚡ Daily Challenge         — the 5-word seeded set, +50 XP
 *   ③ 🎯 Today's Warm-up         — one targeted blend session at the child's
 *                                  weakest phonics group
 *
 * Completion is derived from existing signals — no new event plumbing —
 * so step ticks update the moment the child completes the underlying task:
 *
 *   • Review Lane: due-count === 0 (queue empty), or today's capped review
 *     session finished (a backlog bigger than the cap waits for tomorrow)
 *   • Daily Challenge: isDailyChallengeComplete()
 *   • Warm-up: distinct attempts on the assigned task, or one finished book/quest
 *
 * Primary (P1–P6) profiles continue to use the richer 5-step
 * `missionToday.js` — Today's Plan only renders for early-reading bands.
 */

import { store } from './store.js';
import { progress } from './progress.js';
import { isDailyChallengeComplete, DAILY_BONUS_XP } from './dailyChallenge.js';
import { estimateMinutes } from './reviewScheduler.js';
import { getRecommendation, getDailyPlan } from './recommendations.js';
import { getCurrentJourneyStep } from '../data/journeyStages.js';
import { localYmd } from '../utils/dates.js';

/** Number of unique words the child needs to play today to complete the warm-up. */
export const WARMUP_TARGET = 3;

/**
 * Build today's 3-step plan for an early-reading profile.
 * Returns the steps + summary so the home screen can render a header
 * ("2/3 done — almost there!") and dispatch each tap.
 *
 * @returns {{
 *   steps: Array<{ id:string, num:number, icon:string, title:string, detail:string,
 *                  target:string, group?:string, done:boolean, progressLabel:string }>,
 *   done: number,
 *   total: number,
 *   complete: boolean,
 *   allCaughtUp: boolean,
 * }}
 */
export function getEarlyReadingPlan() {
  const dueCount = progress.getReviewDueCount();
  const dailyDone = isDailyChallengeComplete();
  const today = localYmd();
  let practice = store.get('earlyPractice');
  if (practice?.date !== today || !practice.task || !Array.isArray(practice.ids)) {
    practice = { date: today, task: _pickWarmup(), ids: [] };
    store.set('earlyPractice', practice);
  }

  // Step 1 — Giri's Review Lane
  const reviewedToday = store.get('reviewDoneDate') === localYmd();
  const reviewDone = dueCount === 0 || reviewedToday;
  const reviewMins = estimateMinutes(dueCount);
  const reviewStep = {
    id: 'review',
    num: 1,
    icon: '🌟',
    title: "Giri's Review Lane",
    detail:
      dueCount === 0
        ? 'All caught up — nice work!'
        : reviewedToday
          ? `Done for today — ${dueCount} saved for tomorrow`
          : `${dueCount} word${dueCount === 1 ? '' : 's'} due · about ${reviewMins} min`,
    target: 'review',
    reviewedToday,
    done: reviewDone,
    progressLabel: reviewDone ? '✓' : 'Start',
  };

  // Step 2 — Daily Challenge
  const dailyStep = {
    id: 'daily',
    num: 2,
    icon: '⚡',
    title: 'Daily Challenge',
    detail: dailyDone
      ? `Done — +${DAILY_BONUS_XP} bonus XP earned`
      : `5 words · earn ${DAILY_BONUS_XP} bonus XP`,
    target: 'daily-challenge',
    done: dailyDone,
    progressLabel: dailyDone ? '✓' : 'Start',
  };

  // Step 3 — Today's Warm-up: reuse the existing weak-skill picker so the
  // child gets the same target the home roadmap would have suggested.
  const warmup = practice.task;
  const goal = ['stories', 'sight-words'].includes(warmup.target) ? 1 : WARMUP_TARGET;
  const warmupCount = Math.min(practice.ids.length, goal);
  const warmupDone = warmupCount >= goal;
  const warmupStep = {
    id: 'warmup',
    num: 3,
    icon: warmup.icon || '🎯',
    title: warmup.title,
    detail: warmupDone ? `${goal} of ${goal} done today` : warmup.detail,
    target: warmup.target,
    group: warmup.group || undefined,
    done: warmupDone,
    progressLabel: warmupDone ? '✓' : `${warmupCount}/${goal}`,
  };

  const steps = [reviewStep, dailyStep, warmupStep];
  const done = steps.filter((s) => s.done).length;
  // "All caught up" — the entire plan is complete AND there was nothing
  // urgent to review (queue was empty from the start). Drives the cheerful
  // empty-state copy on the home card.
  const allCaughtUp = done === steps.length && dueCount === 0;

  return {
    steps,
    done,
    total: steps.length,
    complete: done === steps.length,
    allCaughtUp,
  };
}

/**
 * Pick a one-tap warm-up. Prefers the existing recommendations engine so
 * the suggestion matches what the home roadmap already surfaces (e.g.
 * weakest phonics group for emerging decoders).
 * @private
 */
/**
 * Warm-ups for the journey steps that come before (or after) phonics-group
 * work. A child still on phonemic awareness gets a listening game, not a
 * print drill; letter-sounds children get sound-to-letter matching; sight
 * word and story children continue their sequences. Blending-stage
 * children fall through to the recommendations engine, which already
 * targets their weakest phonics group.
 */
const JOURNEY_WARMUPS = {
  'phonemic-awareness': {
    icon: '👂',
    title: 'Hear the Sounds',
    detail: 'Listening ears on — no letters needed yet.',
    modes: [
      { target: 'first', label: 'First Sound' },
      { target: 'last', label: 'Last Sound' },
      { target: 'oddOneOut', label: 'Odd One Out' },
      { target: 'syllable', label: 'Clap the Syllables' },
      { target: 'middle', label: 'Middle Sound' },
    ],
  },
  'letter-sounds': {
    icon: '🔡',
    title: 'Letter Sounds',
    detail: 'Match each sound to its letter.',
    modes: [
      { target: 'soundHunt', label: 'Sound Hunt' },
      { target: 'hear', label: 'Hear & Choose' },
    ],
  },
  'sight-words': {
    icon: '🃏',
    title: 'Sight Words',
    detail: 'Flip and match the next quest.',
    modes: [{ target: 'sight-words', label: 'Card quest' }],
  },
  stories: {
    icon: '📚',
    title: 'Story Time',
    detail: 'Read a story from your shelf.',
    modes: [{ target: 'stories', label: 'Read with Giri' }],
  },
};

/** Journey-matched warm-up, or null for blending/primary steps. @private */
function _journeyWarmup(now = new Date()) {
  let step;
  try {
    step = getCurrentJourneyStep();
  } catch (_) {
    return null;
  }
  const spec = JOURNEY_WARMUPS[step?.key];
  if (!spec) return null;
  // Rotate the activity daily so the same step doesn't feel repetitive.
  const dayIndex = Math.floor(now.getTime() / 86400000);
  let modes = spec.modes;
  if (step.key === 'phonemic-awareness') {
    // Start with first sounds and syllables. Offer harder contrasts only
    // after the child has identified first sounds on three different words independently.
    const first = new Set(
      (store.get('wordHistory') || [])
        .filter((r) => r.mode === 'first' && r.correct && r.evidence === 'independent')
        .map((r) => r.wordId),
    );
    if (first.size < 3) modes = modes.filter((m) => ['first', 'syllable'].includes(m.target));
  }
  const mode = modes[dayIndex % modes.length];
  return {
    title: `${spec.title}: ${mode.label}`,
    detail: spec.detail,
    icon: spec.icon,
    target: mode.target,
    group: null,
  };
}

function _pickWarmup() {
  // The child's journey step decides the KIND of warm-up first; only
  // blending-stage children use the group-targeted recommendation engine.
  const journey = _journeyWarmup();
  if (journey) return journey;

  // Daily plan's first step is the most targeted recommendation; fall back
  // to the headline recommendation if for some reason getDailyPlan returns
  // an empty list.
  let pick;
  try {
    const plan = getDailyPlan();
    pick = Array.isArray(plan) && plan.length > 0 ? plan[0] : null;
  } catch (_) {
    pick = null;
  }
  if (!pick) {
    try {
      const rec = getRecommendation();
      pick = rec
        ? { label: rec.title, detail: rec.reason, ctaTarget: rec.ctaTarget, ctaGroup: rec.ctaGroup }
        : null;
    } catch (_) {
      pick = null;
    }
  }
  if (!pick) {
    return {
      title: 'Quick warm-up',
      detail: 'Blend three different words.',
      icon: '🎯',
      target: 'blend',
      group: null,
    };
  }

  return {
    title: pick.label || 'Quick warm-up',
    detail: pick.detail || `Play ${WARMUP_TARGET} quick rounds.`,
    icon: '🎯',
    target: pick.ctaTarget || 'blend',
    group: pick.ctaGroup || null,
  };
}

export const __TEST__ = { _pickWarmup, _journeyWarmup };
