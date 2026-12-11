/**
 * PhonicsQuest — Phonemic-Awareness Target Sequencer
 *
 * Drives word selection for First Sound, Last Sound and Middle Sound modes
 * so a child encounters each target phoneme as a *set* of exemplars before
 * the ladder advances.
 *
 * Design (phonics-educator hat):
 *
 *   • Within a stage, the target ladder is the alphabetical list of
 *     sounds that actually appear at the relevant position (first /
 *     last / middle). First and Last Sound group by sound, not spelling:
 *     cat, kit and clap share one /k/ rung. So in a Short-A stage, First Sound cycles
 *     /b/ → /c/ → /d/ → /f/ → /h/ → … using the initial consonants
 *     present in that stage's pool, in alphabetical order.
 *
 *   • For each target, the child sees WORDS_PER_TARGET exemplars
 *     (3 for First/Last Sound, 4 for Middle Sound — vowels carry more
 *     phonemic load). Exemplars are picked alphabetically by the whole
 *     word so the teacher gets a predictable order to narrate.
 *
 *   • Big-idea coverage is achieved at the *curriculum* level, not the
 *     session level: as the child works Short A → Short E → Short I →
 *     Short O → Short U stages, every common initial consonant gets
 *     paired with every short vowel in medial position, and every
 *     common final consonant is rehearsed. After all five short-vowel
 *     stages the child has heard the whole CVC phoneme matrix.
 *
 *   • When a stage has only one grapheme at the target position
 *     (Middle Sound in a single-vowel stage like Short A — every word
 *     has /a/ in the middle), the "ladder" collapses to one rung and
 *     we simply cycle the pool alphabetically by word.
 *
 *   • Recently-shown words are skipped so the same exemplar doesn't
 *     come back twice in a row when the pool wraps.
 *
 *   • The Picture words stage (children who cannot read yet) is the one
 *     exception to a-b-c order: its first-sound ladder starts with sounds
 *     that can be held ("mmmm", "ssss") and leaves short vowels to last;
 *     see EASY_FIRST_SOUND_ORDER.
 *
 * No DOM, no store reads — everything is passed in, so tests cover all
 * branches with fixtures.
 */

import {
  firstPhoneme,
  lastPhoneme,
  firstSoundKey,
  lastSoundKey,
  isFirstSoundTarget,
  isLastSoundTarget,
} from '../modes/phonemePosition.js';
import { PICTURE_GROUP } from './pictureWordBank.js';

// Train Carriages is round-based — the mode itself shows 4–6 cards per
// target — so the sequencer hands the framework one word per round, just
// to drive the alphabetical target advancement.
const WORDS_PER_TARGET = { first: 3, last: 3, middle: 4, train: 1 };
const RECENT_LOOKBACK = 10;

/**
 * First-sound order for the Picture words stage, easiest to hear first.
 *
 * Sounds that can be held for as long as you like come first: a child can
 * hear "mmmm" at the front of "moon" far more easily than the quick pop
 * of /b/ in "bus". Then the softer two-letter and gliding sounds, then the
 * quick stop sounds, and short vowels last, because a vowel at the start of
 * a word blends into the rest and is the hardest to pull out. Sounds not
 * listed keep a-b-c order after these.
 */
export const EASY_FIRST_SOUND_ORDER = [
  '/m/',
  '/s/',
  '/f/',
  '/l/',
  '/n/',
  '/sh/',
  '/r/',
  '/v/',
  '/z/',
  '/w/',
  '/h/',
  '/y/',
  '/ch/',
  '/j/',
  '/th/',
  '/b/',
  '/d/',
  '/p/',
  '/t/',
  '/g/',
  '/k/',
  '/a/',
  '/e/',
  '/i/',
  '/o/',
  '/u/',
];

/**
 * A stage whose words at the child's level are fewer than this is served
 * its whole word set instead (the same rule the adaptive picker uses).
 */
const MIN_STAGE_POOL = 8;

/**
 * Word groups that never belong in a sound game: sight words, and words
 * built from prefixes, suffixes or several syllables, whose sounds can't be
 * picked out one at a time.
 */
export const PA_EXCLUDED_GROUPS = new Set([
  'sight-highfreq',
  'multisyllable',
  'prefixes',
  'suffixes-advanced',
]);

/**
 * @typedef {object} PaSequencerState
 * @property {string[]|null} targets             alphabetical ladder of target graphemes for the current pool
 * @property {number}        targetIdx           index of current target on the ladder
 * @property {string[]}      wordsForTargetSeen  word ids already shown for the current target
 * @property {string[]}      history             session-wide list of word ids shown
 * @property {string|null}   key                 mode::group key — sequencer resets when this changes
 * @property {number}        laps                full trips round the ladder so far (0 on the first)
 */

/** Build a blank sequencer state. */
export function createPaSequencerState() {
  return {
    targets: null,
    targetIdx: 0,
    wordsForTargetSeen: [],
    history: [],
    key: null,
    laps: 0,
  };
}

/** Return 'first' | 'last' | 'middle' for the PA modes; null otherwise. */
export function paPositionForMode(mode) {
  // Sound Hunt and Odd One Out are first-sound games too: both should walk
  // the same alphabetical target ladder so every initial letter-sound gets
  // systematic coverage instead of adaptive bouncing.
  if (mode === 'first' || mode === 'train' || mode === 'soundHunt' || mode === 'oddOneOut')
    return 'first';
  if (mode === 'last') return 'last';
  if (mode === 'middle') return 'middle';
  return null;
}

/**
 * Pick the grapheme at the "target position" inside a word.
 *
 * For 'middle' on words with an even grapheme count we take the slot just
 * left of centre — for a CVCC word like "belt" (b-e-l-t) the medial vowel
 * lives at index 1, not index 2. The middleSound mode already prefers
 * vowel slots, so this just stays consistent with how that mode picks
 * the target tile (see middleSound.js `_findMidIdx`).
 */
function targetIndexOf(word, position) {
  const gs = word.graphemes;
  const types = Array.isArray(word.types) ? word.types : [];
  if (position === 'first') return 0;
  if (position === 'last') {
    // The last tile that makes a sound: "cake" ends in /k/, not a silent e.
    for (let i = gs.length - 1; i >= 0; i--) if (types[i] !== 'se') return i;
    return gs.length - 1;
  }
  // middle — prefer the leftmost vowel between the first and last sounds,
  // then any vowel; if no type info, fall back to centre.
  const interior = types.findIndex((t, i) => i > 0 && i < types.length - 1 && VOWEL_TYPES.has(t));
  if (interior >= 0) return interior;
  const vowelIdx = types.findIndex((t) => VOWEL_TYPES.has(t));
  if (vowelIdx >= 0) return vowelIdx;
  return Math.floor((gs.length - 1) / 2);
}

const VOWEL_TYPES = new Set(['sv', 'lv', 'rc', 'dp']);

/**
 * Middle Sound only makes sense when a vowel sits between the first and last
 * sounds. "ash" is a-sh: its vowel IS the first sound, so asking for the
 * middle of a two-sound word quizzes First Sound under the wrong name.
 * Mirrors hasInteriorVowel in progress.js, which the adaptive picker uses.
 */
function hasInteriorVowel(word) {
  const types = Array.isArray(word.types) ? word.types : [];
  if (types.length <= 2) return false;
  return types.slice(1, -1).some((t) => VOWEL_TYPES.has(t));
}

/**
 * What a ladder rung groups words by.
 *
 * First and Last Sound group by SOUND, so "cat", "kit" and "clap" sit on
 * one /k/ rung instead of three rungs (c, k, cl) that all teach the same
 * sound. Middle Sound keeps the vowel tile, as before.
 */
function targetKeyOf(word, position) {
  if (position === 'first') return firstSoundKey(word);
  if (position === 'last') return lastSoundKey(word);
  return word.graphemes[targetIndexOf(word, position)];
}

/** How a rung's words spell its sound, used to put the ladder in a-b-c order. */
function targetSpellingOf(word, position) {
  if (position === 'first') return firstPhoneme(word).grapheme;
  if (position === 'last') return lastPhoneme(word).grapheme;
  return word.graphemes[targetIndexOf(word, position)];
}

/**
 * Does this word suit the game's question?
 *
 * First-sound games (First Sound, Train Carriages, Sound Hunt, Odd One Out)
 * ask only about consonants and short vowels; see isFirstSoundTarget. Sound
 * Hunt shows the LETTER for the sound, so its word must also begin with that
 * letter: "know" starts with /n/ but not with an n. Last Sound needs one
 * last sound, so not "fox" (x is /k/ + /s/).
 *
 * @param {import('../data/words.js').Word} word
 * @param {string} mode
 * @returns {boolean}
 */
export function suitsSoundGame(word, mode) {
  const position = paPositionForMode(mode);
  if (position === 'first') {
    if (!isFirstSoundTarget(word)) return false;
    if (mode === 'soundHunt') {
      return String(word.word).toLowerCase().startsWith(firstPhoneme(word).grapheme);
    }
    return true;
  }
  if (position === 'last') return isLastSoundTarget(word);
  return true;
}

/**
 * Build the candidate pool from the master word list, honouring group +
 * level filters. Words must have at least 2 graphemes to be eligible (no
 * single-grapheme sight words in a PA exercise).
 *
 * A word whose target tile does not make its spelling's usual sound is left
 * out. The answer buttons are labelled and voiced by spelling, so the middle
 * of "bush" would be a "u" button playing the u of "bus", and the middle of
 * "rule" a "u" button saying "you" beside an "oo" distractor that is the
 * sound the child actually heard. Tricky (sight) words are left out for the
 * same reason: "who" does not start with the /w/ its "wh" button plays.
 */
/** Games whose answer choices are pictures: every word needs a true one. */
const PICTURE_CHOICE_MODES = new Set(['oddOneOut', 'train']);

function buildPool(wordList, group, maxLevel, position, mode) {
  return wordList.filter(
    (w) =>
      (!group || w.group === group) &&
      (typeof maxLevel !== 'number' || (w.level ?? 1) <= maxLevel) &&
      Array.isArray(w.graphemes) &&
      w.graphemes.length >= 2 &&
      !PA_EXCLUDED_GROUPS.has(w.group) &&
      (position !== 'middle' || hasInteriorVowel(w)) &&
      !w.phonemeKeys?.[targetIndexOf(w, position)] &&
      !(PICTURE_CHOICE_MODES.has(mode) && w.noPicture) &&
      suitsSoundGame(w, mode),
  );
}

function resetLadder(state) {
  state.targets = null;
  state.targetIdx = 0;
  state.wordsForTargetSeen = [];
  state.history = [];
  state.laps = 0;
}

/** Move to the next rung, counting a lap each time the ladder wraps round. */
function advance(state) {
  state.targetIdx = (state.targetIdx + 1) % state.targets.length;
  state.wordsForTargetSeen = [];
  if (state.targetIdx === 0) state.laps = (state.laps ?? 0) + 1;
}

/** Put a ladder's sounds in order: easiest first for picture words, else a-b-c. */
function orderTargets(keys, spellingOf, position, group) {
  const abc = (a, b) => spellingOf.get(a).localeCompare(spellingOf.get(b)) || a.localeCompare(b);
  if (position !== 'first' || group !== PICTURE_GROUP) return keys.sort(abc);
  const rank = (k) => {
    const i = EASY_FIRST_SOUND_ORDER.indexOf(k);
    return i < 0 ? EASY_FIRST_SOUND_ORDER.length : i;
  };
  return keys.sort((a, b) => rank(a) - rank(b) || abc(a, b));
}

/**
 * Return the next word for the active PA mode, advancing the sequencer
 * state in place.
 *
 * @param {PaSequencerState} state
 * @param {object}  opts
 * @param {string}  opts.mode       'first' | 'last' | 'middle'
 * @param {string=} opts.group      curriculum group key (e.g. 'short-a')
 * @param {number=} opts.maxLevel   highest curriculum level allowed
 * @param {Array}   opts.wordList   master word list (injected so tests can swap it in)
 * @param {Array=}  opts.groupWords the stage's own words, when the stage is not a word group
 * @returns {object|null}           the chosen word, or null if no pool
 */
export function nextPaWord(state, { mode, group, maxLevel, wordList, groupWords }) {
  const position = paPositionForMode(mode);
  if (!position) return null;

  // Reset the ladder if the mode/group key changed since the last call —
  // the previous ladder targets no longer apply to a different stage.
  const key = `${mode}::${group ?? ''}`;
  if (state.key !== key) {
    resetLadder(state);
    state.key = key;
  }

  // Most stages (cvc-a, ccvc-mixed, long-a-ae …) are not word groups: their
  // words are worked out by the progress module and handed in as
  // groupWords. Matching the stage name against word.group found nothing
  // for those stages, so they silently skipped the ladder.
  let pool;
  if (groupWords) {
    pool = buildPool(groupWords, null, maxLevel, position, mode);
    if (pool.length < MIN_STAGE_POOL) {
      const whole = buildPool(groupWords, null, undefined, position, mode);
      if (whole.length > pool.length) pool = whole;
    }
  } else {
    pool = buildPool(wordList, group, maxLevel, position, mode);
  }
  if (pool.length === 0) return null;

  if (!state.targets) {
    // One rung per sound, in a-b-c order of the sound's first spelling.
    const spellingOf = new Map();
    for (const w of pool) {
      const key = targetKeyOf(w, position);
      const spelling = targetSpellingOf(w, position);
      const known = spellingOf.get(key);
      if (known === undefined || spelling.localeCompare(known) < 0) spellingOf.set(key, spelling);
    }
    state.targets = orderTargets([...spellingOf.keys()], spellingOf, position, group);
    state.targetIdx = 0;
    state.wordsForTargetSeen = [];
  }

  const quota = WORDS_PER_TARGET[mode] ?? 3;
  const recent = state.history.slice(-RECENT_LOOKBACK);

  // Two passes around the ladder: first pass tries to honour both the
  // per-target quota AND the "not recently shown" rule. If we make it all
  // the way around without finding anything fresh, second pass relaxes the
  // recent-lookback so we never return null on a non-empty pool.
  for (let relax = 0; relax < 2; relax++) {
    for (let step = 0; step < state.targets.length; step++) {
      const target = state.targets[state.targetIdx];
      const candidates = pool
        .filter((w) => targetKeyOf(w, position) === target)
        .sort((a, b) => a.word.localeCompare(b.word));

      const capacity = Math.min(quota, candidates.length);
      if (state.wordsForTargetSeen.length >= capacity) {
        // Quota met for this target — advance.
        advance(state);
        continue;
      }

      const fresh = candidates.find(
        (w) => !state.wordsForTargetSeen.includes(w.id) && (relax === 1 || !recent.includes(w.id)),
      );
      if (fresh) {
        state.wordsForTargetSeen.push(fresh.id);
        state.history.push(fresh.id);
        return fresh;
      }
      // No fresh candidate at this target — advance ladder.
      advance(state);
    }
    // Completed a full lap without returning — relax and try again.
  }

  // Absolute fallback: take any pool word so the session never stalls.
  const fallback = pool[0];
  state.history.push(fallback.id);
  return fallback;
}
