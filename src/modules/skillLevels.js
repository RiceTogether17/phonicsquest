/**
 * Four plain levels for a skill, for grown-ups who want to know "can my
 * child do this yet?" rather than read a percentage.
 *
 * A percentage invites the wrong questions ("is 62% good?") and hides how
 * much practice sits behind it. The levels answer the question a parent
 * actually has, and they follow the evidence rules: work done with support
 * can show a child is learning a skill, but only answers given on their own
 * can move it to the top level.
 */

/** @typedef {'starting'|'with-help'|'mostly'|'secure'} SkillLevel */

/** Levels from first meeting a skill to doing it reliably alone. */
export const SKILL_LEVELS = Object.freeze(['starting', 'with-help', 'mostly', 'secure']);

/** Below this score a skill is still being done with help. */
const ON_OWN_FROM = 55;

/** At or above this score, with enough answers behind it, a skill is secure. */
const SECURE_FROM = 80;

/**
 * Answers given without help that the top level needs. Matches the point at
 * which confidenceFor() stops calling a score low-confidence.
 */
export const SECURE_MIN_INDEPENDENT = 6;

const LABELS = Object.freeze({
  starting: 'Just starting',
  'with-help': 'Doing it with help',
  mostly: 'Often on their own',
  secure: 'Secure on their own',
});

/**
 * Which level a skill is at.
 *
 * `independentAttempts` left out means the caller does not know how many
 * answers were given unaided, so the skill can reach `mostly` but never
 * `secure`. Zero means everything so far was done with support.
 *
 * @param {{ pct?: number|null, attempts?: number, independentAttempts?: number }} skill
 * @returns {SkillLevel}
 */
export function skillLevel({ pct = null, attempts, independentAttempts } = {}) {
  if (pct == null || Number.isNaN(pct) || attempts === 0) return 'starting';
  if (independentAttempts === 0) return 'with-help';
  if (pct < ON_OWN_FROM) return 'with-help';
  if (pct >= SECURE_FROM && (independentAttempts ?? 0) >= SECURE_MIN_INDEPENDENT) {
    return 'secure';
  }
  return 'mostly';
}

/** The words a grown-up sees for a level. */
export function levelLabel(level) {
  return LABELS[level] || LABELS.starting;
}

/**
 * One kind, honest sentence on where the child is with a skill.
 * @param {SkillLevel} level
 * @param {string} [name]
 */
export function levelNowLine(level, name = 'Your child') {
  switch (level) {
    case 'secure':
      return `${name} gets this right on their own, again and again.`;
    case 'mostly':
      return `${name} gets this right on their own more often than not, with the odd slip.`;
    case 'with-help':
      return `${name} is learning this and still needs a little help to get it right.`;
    default:
      return `${name} has only just started on this, so it is too early to say more.`;
  }
}
