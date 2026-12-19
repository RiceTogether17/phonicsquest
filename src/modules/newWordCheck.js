/**
 * PhonicsQuest — the new-word check (pure logic).
 *
 * The child reads a short story with a made-up creature name in it several
 * times, with no one telling them the name, and spells it once. A day or
 * more later they spell it, then pick it out of three spellings. Spelling
 * comes first so it cannot be copied from the choices. Because the child
 * also spelled the name on day one, this checks reading plus spelling
 * practice, not reading alone. Children who store a new
 * word's spelling after reading it a few times are teaching themselves to
 * read (Share's self-teaching idea). Children who need many more exposures
 * are worth noticing early, because more reading of the same words, and
 * spelling them, is what helps (Share 1999, 2004; Shahar-Yames & Share
 * 2008). This is a practice check, never a diagnosis.
 *
 * Everything here is pure or touches only localStorage, so the panel stays
 * thin and the rules are testable.
 */

import { NEW_WORD_CREATURES, LESSON_PHASE_TO_STORY_PHASE } from '../data/newWordCreatures.js';
import { STORY_PHASES } from './decodability.js';
import { getProfileScopedKey } from './profiles.js';

const RECORDS_KEY_BASE = 'new_word_checks';
const RECORDS_CAP = 40;

/** Checks the child-level summary looks back over. */
export const SUMMARY_WINDOW = 6;

/** Checks needed before the summary describes a pattern. */
export const SUMMARY_MIN = 3;

/** A check is due from the next calendar day, and at least this long after. */
const MIN_GAP_MS = 12 * 60 * 60 * 1000;

/**
 * @typedef {object} NewWordRecord
 * @property {string} id            creature id
 * @property {number} metAt         ms timestamp of the story
 * @property {'exact'|'soundAlike'|'other'} [spelledAtMeet]
 * @property {number} [checkedAt]
 * @property {'right'|'soundAlike'|'lookAlike'} [picked]
 * @property {boolean} [spelledAtMeetWithTiles]
 * @property {'exact'|'soundAlike'|'other'} [spelled]   day two, asked before the choices
 * @property {boolean} [spelledWithTiles]   day two spelling used letter tiles
 */

// ── Storage ────────────────────────────────────────────────────────────────

/** @returns {NewWordRecord[]} */
export function loadRecords() {
  try {
    const raw = globalThis.localStorage?.getItem(getProfileScopedKey(RECORDS_KEY_BASE));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((r) => r && typeof r.id === 'string') : [];
  } catch {
    return [];
  }
}

/** @param {NewWordRecord[]} records */
export function saveRecords(records) {
  try {
    const kept = records.slice(-RECORDS_CAP);
    globalThis.localStorage?.setItem(getProfileScopedKey(RECORDS_KEY_BASE), JSON.stringify(kept));
  } catch {
    /* storage full or blocked: the check still runs, it just isn't kept */
  }
}

// ── Choosing a creature ────────────────────────────────────────────────────

/**
 * The story phase a child at this lesson phase reads at.
 * @param {number|string|null|undefined} lessonPhase
 * @returns {string}
 */
export function storyPhaseForLesson(lessonPhase) {
  const n = Math.round(Number(lessonPhase));
  if (!Number.isFinite(n) || n < 1) return LESSON_PHASE_TO_STORY_PHASE[1];
  return LESSON_PHASE_TO_STORY_PHASE[Math.min(n, 10)];
}

const PHASE_ORDER = STORY_PHASES.map((p) => p.id);

/**
 * A creature whose story the child can read: at their phase if one is left
 * unmet, else the nearest lower phase with one left, else the one met
 * longest ago at or below their phase.
 *
 * @param {string} storyPhase
 * @param {NewWordRecord[]} records
 * @returns {import('../data/newWordCreatures.js').NewWordCreature}
 */
export function pickCreature(storyPhase, records = []) {
  const at = Math.max(0, PHASE_ORDER.indexOf(storyPhase));
  const readable = NEW_WORD_CREATURES.filter((c) => PHASE_ORDER.indexOf(c.storyPhase) <= at);
  const pool = readable.length ? readable : [NEW_WORD_CREATURES[0]];
  const lastMet = new Map();
  for (const r of records) lastMet.set(r.id, Math.max(lastMet.get(r.id) ?? 0, r.metAt || 0));

  const unmet = pool.filter((c) => !lastMet.has(c.id));
  if (unmet.length) {
    // Highest phase first: the story should stretch them a little.
    return unmet.sort(
      (a, b) => PHASE_ORDER.indexOf(b.storyPhase) - PHASE_ORDER.indexOf(a.storyPhase),
    )[0];
  }
  return [...pool].sort((a, b) => (lastMet.get(a.id) ?? 0) - (lastMet.get(b.id) ?? 0))[0];
}

/** @param {string} id */
export function creatureById(id) {
  return NEW_WORD_CREATURES.find((c) => c.id === id) ?? null;
}

// ── Timing ─────────────────────────────────────────────────────────────────

/** @param {number} ms */
function dayKey(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

/**
 * The meeting waiting for its check, if any (the most recent unchecked one).
 * @param {NewWordRecord[]} records
 * @returns {NewWordRecord|null}
 */
export function pendingMeeting(records) {
  for (let i = records.length - 1; i >= 0; i--) {
    if (!records[i].checkedAt) return records[i];
  }
  return null;
}

/**
 * Is this meeting ready to be checked? From the next day on: a check on the
 * same day tests what is still in short-term memory, not what was stored.
 * @param {NewWordRecord|null} record
 * @param {number} [now]
 */
export function isCheckDue(record, now = Date.now()) {
  if (!record || record.checkedAt) return false;
  return now - record.metAt >= MIN_GAP_MS && dayKey(now) !== dayKey(record.metAt);
}

// ── The check itself ───────────────────────────────────────────────────────

/** @param {() => number} rng */
function shuffle(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * The three spellings to choose from, shuffled.
 * @param {import('../data/newWordCreatures.js').NewWordCreature} creature
 * @param {() => number} [rng]
 * @returns {Array<{word: string, kind: 'right'|'soundAlike'|'lookAlike'}>}
 */
export function checkOptions(creature, rng = Math.random) {
  return shuffle(
    [
      { word: creature.name, kind: 'right' },
      { word: creature.soundAlike, kind: 'soundAlike' },
      { word: creature.lookAlike, kind: 'lookAlike' },
    ],
    rng,
  );
}

/**
 * How close a typed spelling is. A sound-alike spelling ("Caz" for "Kaz")
 * shows the child heard the sounds right and has not yet stored the letters.
 * @param {string} typed
 * @param {import('../data/newWordCreatures.js').NewWordCreature} creature
 * @returns {'exact'|'soundAlike'|'other'}
 */
export function scoreSpelling(typed, creature) {
  const t = String(typed ?? '')
    .toLowerCase()
    .replace(/[^a-z]/g, '');
  if (t === creature.name.toLowerCase()) return 'exact';
  if (t === creature.soundAlike.toLowerCase()) return 'soundAlike';
  return 'other';
}

/**
 * Letter tiles for spelling a word: its letters plus two that are not in it,
 * taken from the foils first so the extra tiles are plausible.
 * @param {string} word
 * @param {string[]} [nearWords]
 * @param {() => number} [rng]
 * @returns {string[]}
 */
export function tileBank(word, nearWords = [], rng = Math.random) {
  const letters = word
    .toLowerCase()
    .replace(/[^a-z]/g, '')
    .split('');
  const extras = [];
  for (const ch of nearWords
    .join('')
    .toLowerCase()
    .replace(/[^a-z]/g, '') + 'ksmtpe') {
    if (!letters.includes(ch) && !extras.includes(ch)) extras.push(ch);
    if (extras.length === 2) break;
  }
  return shuffle([...letters, ...extras], rng);
}

// ── What it tells the adult ────────────────────────────────────────────────

/**
 * A plain summary of the last few checks for the grown-up.
 * @param {NewWordRecord[]} records
 * @returns {{checks: number, pickedRight: number, spelledExact: number, spelledExactWithTiles: number, spelledSoundAlike: number, lines: string[]}}
 */
export function childSummary(records) {
  const done = records.filter((r) => r.checkedAt).slice(-SUMMARY_WINDOW);
  const checks = done.length;
  const pickedRight = done.filter((r) => r.picked === 'right').length;
  const spelledExact = done.filter((r) => r.spelled === 'exact').length;
  const spelledExactWithTiles = done.filter(
    (r) => r.spelled === 'exact' && r.spelledWithTiles,
  ).length;
  const spelledSoundAlike = done.filter((r) => r.spelled === 'soundAlike').length;
  const lines = [];

  if (checks === 0) {
    lines.push('No checks yet. Each one takes two short visits on different days.');
  } else {
    lines.push(`Spelling (asked first): exact ${spelledExact} of ${checks} times.`);
    if (spelledExactWithTiles > 0) {
      lines.push(
        `${spelledExactWithTiles} of those used letter tiles, which show the letters, so they are easier than typing.`,
      );
    }
    lines.push(`Finding the name among three spellings: right ${pickedRight} of ${checks} times.`);
    if (checks < SUMMARY_MIN) {
      lines.push(
        `One check tells you little on its own. After ${SUMMARY_MIN} checks this shows a pattern.`,
      );
    } else if (pickedRight / checks >= 2 / 3) {
      lines.push(
        'After reading a new word a few times and spelling it once, your child usually remembers how it looks.',
      );
    } else {
      lines.push(
        'Your child may need more practice with a new word before its spelling sticks. Reading the same words in more stories, and spelling them, helps.',
      );
    }
    if (spelledSoundAlike >= 2) {
      lines.push(
        'Some spellings had the right sounds with other letters. That shows good sound skills; the letters are what still need practice.',
      );
    }
  }
  lines.push(
    'This is a practice check, not a diagnosis. If you are worried, talk to your child’s teacher.',
  );
  return { checks, pickedRight, spelledExact, spelledExactWithTiles, spelledSoundAlike, lines };
}
