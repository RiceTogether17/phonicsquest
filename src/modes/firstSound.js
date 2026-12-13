/**
 * First Sound Mode  (Phonemic Awareness — Initial Phoneme Identification)
 *
 * Core loop:
 * 1. Show the word image/emoji (but NOT the word text)
 * 2. Play the word audio
 * 3. Show 4 SOUND-FIRST choices (speaker icon + /phoneme/ notation, with
 *    each option auto-played in sequence) — never bare uppercase letters
 * 4. Child identifies the initial phoneme
 * 5. Reveal full word + play first phoneme then full word
 *
 * Distractor strategy: prefer phonemes that children commonly confuse with
 * the target (e.g. /b/ vs /p/, /d/ vs /t/, /f/ vs /th/) before falling back
 * to same-type or any-type phonemes from the word list.
 */

import { renderPhonemes, renderWordImage } from '../components/phonemeDisplay.js';
import { renderRevealMouthCue, clearRevealMouthCue } from '../components/mouthCue.js';
import { renderPhonemeChoiceGrid, cancelChoicePreviews } from '../components/phonemeChoice.js';
import { createChoiceRound, playMistakeSound } from './choiceRound.js';
import { diagnosePhonicsSlip } from '../modules/phonicsDiagnosis.js';
import { buildWordAnimation } from '../components/wheel.js';
import { audio } from '../modules/audio.js';
import { WORDS, shuffleArray } from '../data/words.js';
import { firstPhoneme, soundDistinctPicker, isFirstSoundTarget } from './phonemePosition.js';

/**
 * Common phoneme confusion pairs for initial consonants and short vowels.
 * Keyed by the grapheme string; values are the most confusable alternatives.
 */
const CONFUSION_MAP = {
  // Stop consonant pairs (voicing & place)
  b: ['p', 'd'],
  p: ['b', 't'],
  d: ['b', 't'],
  t: ['d', 'k'],
  k: ['g', 't'],
  c: ['g', 't'], // "c" spells the same /k/ — cat, and every cl-/cr- blend
  g: ['k', 'd'],
  // Fricative / affricate confusions
  f: ['th', 'v'],
  v: ['f', 'b'],
  th: ['f', 'd'],
  s: ['z', 'sh'],
  z: ['s', 'j'],
  sh: ['s', 'ch'],
  ch: ['sh', 'j'],
  j: ['ch', 'g'],
  // Nasal / liquid
  m: ['n', 'b'],
  n: ['m', 'ng'],
  ng: ['n', 'm'],
  r: ['w', 'l'],
  w: ['r', 'v'],
  l: ['r', 'n'],
  // Short vowel confusions (medial, but also appear as first grapheme in some words)
  a: ['u', 'o'],
  e: ['i', 'a'],
  i: ['e', 'a'],
  o: ['u', 'a'],
  u: ['a', 'o'],
};

/**
 * Three families of first sound, by how they are made:
 *   held  - can be stretched for as long as you like ("mmmm", "ssss")
 *   quick - a short pop that can't be held (/b/, /t/, /ch/)
 *   vowel - a short vowel
 * Anything else (/h/, /w/, /y/) is its own family.
 */
const HELD_SOUNDS = new Set(['m', 's', 'f', 'l', 'n', 'sh', 'r', 'v', 'z', 'th']);
const QUICK_SOUNDS = new Set(['b', 'd', 'p', 't', 'g', 'k', 'ch', 'j']);
const SHORT_VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);
const SAME_SOUND_SPELLINGS = { c: 'k', ck: 'k', wh: 'w', ph: 'f' };

/** A sound's plain name from a spelling ('c') or a sound key ('/k/'): 'k'. */
export function soundName(spellingOrKey) {
  const bare = String(spellingOrKey ?? '')
    .replace(/\//g, '')
    .split(':')[0]
    .toLowerCase();
  return SAME_SOUND_SPELLINGS[bare] ?? bare;
}

function soundFamily(name) {
  if (HELD_SOUNDS.has(name)) return 'held';
  if (QUICK_SOUNDS.has(name)) return 'quick';
  if (SHORT_VOWELS.has(name)) return 'vowel';
  return 'other';
}

/** Can this first sound be stretched in a hint ("mmmm… moon")? Vowels can too. */
export function isHeldSound(spellingOrKey) {
  const name = soundName(spellingOrKey);
  return HELD_SOUNDS.has(name) || SHORT_VOWELS.has(name);
}

/**
 * Are two first sounds easy to tell apart? They must come from different
 * families (a held sound against a quick one) and not be a pair children
 * often mix up. Used for a beginner's first trip round the sounds, before
 * the close pairs (/b/ and /p/, /f/ and /v/) come in.
 */
export function isFarContrast(a, b) {
  const x = soundName(a);
  const y = soundName(b);
  if (!x || !y || x === y) return false;
  if (soundFamily(x) === soundFamily(y)) return false;
  return !(CONFUSION_MAP[x]?.includes(y) || CONFUSION_MAP[y]?.includes(x));
}

/** Sounds offered as easy-to-tell-apart choices, with their tile types. */
const FAR_CHOICES = [
  ['m', 'c'],
  ['s', 'c'],
  ['f', 'c'],
  ['l', 'c'],
  ['n', 'c'],
  ['sh', 'd'],
  ['t', 'c'],
  ['p', 'c'],
  ['b', 'c'],
  ['d', 'c'],
  ['g', 'c'],
  ['c', 'c'],
];

let currentWord = null;
let round = null;

/**
 * Set up First Sound mode for a word.
 * @param {import('../data/words.js').Word} word
 * @param {object} els  DOM element references
 */
export function setupFirstSound(word, els) {
  currentWord = word;

  renderWordImage(word, els.wordEmoji, true);
  els.wordDisplay.innerHTML = '';
  els.phonemeRow.innerHTML = '';

  els.modeInstruction.textContent = "Say the word slowly… what's the FIRST sound?";

  // The first PHONEME, not the first tile: "clamp" is stored cl|a|mp, but
  // a blend is two sounds, so the FIRST sound is /k/ — not /kl/.
  const { grapheme: firstGrapheme, type: firstType, sound: firstSound } = firstPhoneme(word);

  const distractorGraphemes = getFirstSoundDistractors(
    firstGrapheme,
    firstType,
    word.level,
    firstSound,
    { farFirst: Boolean(els.farContrasts) },
  );
  const distractors = shuffleArray(distractorGraphemes).slice(0, 3);

  // Early-stage learners (Phase 1–2 words) get the choices in alphabetical
  // order so the teacher/parent can cover initial sounds systematically and
  // the child has a stable scanning frame. From Phase 3 onward we shuffle
  // so finding the answer is a genuine auditory discrimination task again.
  const baseChoices = [
    { grapheme: firstGrapheme, type: firstType, sound: firstSound, correct: true },
    ...distractors.map((g) => ({ grapheme: g.grapheme, type: g.type, correct: false })),
  ];
  const choices =
    (word.level ?? 1) <= 2
      ? [...baseChoices].sort((a, b) => a.grapheme.localeCompare(b.grapheme))
      : shuffleArray(baseChoices);

  // Play the target word FIRST and wait for it to finish before previewing
  // the choice phonemes — overlapping the two makes the question unlistenable
  // for young children who are still building auditory discrimination.
  // We gate on BOTH the TTS promise AND a word-length-proportional wall-clock
  // floor: some browsers (notably iOS Safari) resolve the speak Promise before
  // the audio buffer actually finishes outputting, so the TTS signal alone
  // isn't reliable on every device.
  const wordPlayed = _waitForWordAudio(word);

  renderPhonemeChoiceGrid(els.modeArea, choices, {
    onChoose: (choice, btn) => round?.handleTap(choice.correct, btn, choice),
    autoPlayAfter: wordPlayed,
    autoPlayDelay: 600, // pause after the word so the child can re-attune to phoneme listening
    autoPlayStride: 800,
  });

  round = createChoiceRound({
    modeArea: els.modeArea,
    grid: els.modeArea.querySelector('.choice-grid'),
    onResult: els.onResult,
    retryHint: 'Listen for the very FIRST sound.',
    diagnose: (choice) =>
      diagnosePhonicsSlip({
        word,
        position: 'first',
        target: { grapheme: firstGrapheme, type: firstType },
        chosen: choice,
      }),
    // The hint a teacher gives: show the mouth shape and stretch the first
    // sound into the word ("mmmm… moon", "b-b-b… bus"). It gives the sound,
    // not the letter, so the child still has to find which button it is.
    onRetry: () => {
      renderRevealMouthCue(word, 0, els, { phoneme: firstGrapheme });
      cancelChoicePreviews();
      audio
        .sayStretchedOnset(firstGrapheme, firstType, {
          word: word.word,
          held: isHeldSound(firstSound ?? firstGrapheme),
        })
        .catch(() => {});
    },
    onReveal: ({ mistake }) => _revealAnswer(word, els, firstGrapheme, firstType, mistake),
  });

  els.btnCheck.style.display = 'none';
  els.btnSayIt.style.display = '';
  els.btnSkip.style.display = '';
}

/**
 * Resolve only when the target-word audio is genuinely done playing.
 *
 * Combines the TTS promise (which reports completion based on the
 * SpeechSynthesis `onend` event) with a wall-clock floor derived from
 * word length. On some browsers `onend` fires before the audio actually
 * leaves the speaker — the floor catches that case so the choice phonemes
 * never bleed into the end of the word.
 */
function _waitForWordAudio(wordData) {
  const text = wordData?.word ?? String(wordData ?? '');
  // Always articulated for PA prompts — the segmented "stretched" path
  // would reveal the answer (it literally plays /c/-/a/-/t/ for "cat",
  // which IS the first/last/middle sound the child is being asked to
  // identify). Articulated mode slows the whole word right down without
  // segmenting it, which is exactly what classroom teachers do.
  return new Promise((resolve) => {
    setTimeout(() => {
      const ttsDone = audio.speakWordTwiceClear(text).catch(() => {});
      // At ~0.55 rate the audio is roughly 45% longer than the default
      // 0.8 path, so the wall-clock floor grows accordingly. Some
      // browsers resolve onend early so the floor is the real guard.
      // Two utterances (articulated + near-natural repeat) plus the pause
      // between them — the floor covers the whole double-say.
      const minHoldMs = Math.max(2600, text.length * 340 + 900);
      const floorHold = new Promise((r) => setTimeout(r, minHoldMs));
      Promise.all([ttsDone, floorHold]).finally(resolve);
    }, 350);
  });
}

/** Reveal the full word: animation + labelled phoneme tiles + audio. */
function _revealAnswer(word, els, firstGrapheme, firstType, mistake = null) {
  renderWordImage(word, els.wordEmoji, true, { reveal: true });
  buildWordAnimation(word, els.wordDisplay);
  // Ring the opening tile — this mode asks for the FIRST sound, so the
  // reveal should show which one that was. For a blend the tile is "cl",
  // which is where the /k/ lives even though it is not only the /k/.
  renderPhonemes(word, els.phonemeRow, {
    showDiacritics: true,
    showLabels: true,
    targetIndex: 0,
  });
  // The mouth cue is for the SOUND: "cl" has no single mouth shape, /k/ does.
  renderRevealMouthCue(word, 0, els, { phoneme: firstGrapheme });

  setTimeout(async () => {
    await playMistakeSound(mistake);
    await audio.speakPhoneme(firstGrapheme, firstType, { word: word.word, index: 0 });
    await new Promise((r) => setTimeout(r, 300));
    await audio.speakWord(word.word);
  }, 300);
}

/**
 * Get distractor first-sounds.
 *
 * Priority:
 *   1. Phonemes the child is most likely to confuse with the target (CONFUSION_MAP).
 *   2. Other phonemes of the same type from the word list.
 *   3. Any phoneme from the word list (fallback).
 */
export function getFirstSoundDistractors(
  correctGrapheme,
  correctType,
  maxLevel = 3,
  correctSound = null,
  { farFirst = false } = {},
) {
  // Keyed by the SOUND each choice shows, not the letter: c and k are both
  // /k/, and a soft g is /j/. Letter keys let a round show /k/ twice, one of
  // them "wrong". See soundKeys.
  const { add, distractors } = soundDistinctPicker(correctGrapheme, correctType, correctSound);

  // A beginner's first trip round the sounds: only choices that sound
  // nothing like the answer (/m/ against /t/, /p/, /g/). The close pairs
  // come in from the second trip.
  if (farFirst) {
    const target = correctSound ?? correctGrapheme;
    for (const [g, t] of shuffleArray(FAR_CHOICES)) {
      if (isFarContrast(target, g)) add(g, t);
      if (distractors.length >= 3) return distractors;
    }
  }

  // Tier 1: confusion-pair phonemes — the most instructionally useful distractors
  const confusionTargets = CONFUSION_MAP[correctGrapheme.toLowerCase()] ?? [];
  for (const cg of confusionTargets) {
    // Find this grapheme in the word list to get its type; otherwise the
    // answer's type is a reasonable approximation.
    const match = WORDS.find((w) => w.level <= maxLevel && firstPhoneme(w).grapheme === cg);
    add(cg, match ? firstPhoneme(match).type : correctType);
    if (distractors.length >= 3) break;
  }

  // Tiers 2 and 3 only draw from words a first-sound game may ask about, so
  // a long vowel ("ai", "ee") or an x is never offered as a choice either.
  // Tier 2: same-type phonemes from the word list
  if (distractors.length < 3) {
    for (const word of shuffleArray(
      WORDS.filter((w) => w.level <= maxLevel && isFirstSoundTarget(w)),
    )) {
      const { grapheme: g, type: t, sound } = firstPhoneme(word);
      if (t === correctType && add(g, t, sound) && distractors.length >= 6) break;
    }
  }

  // Tier 3: any phoneme (fallback)
  if (distractors.length < 3) {
    for (const word of shuffleArray(
      WORDS.filter((w) => w.level <= maxLevel && isFirstSoundTarget(w)),
    )) {
      const { grapheme: g, type: t, sound } = firstPhoneme(word);
      if (add(g, t, sound) && distractors.length >= 6) break;
    }
  }

  // Tier 4: static pad so the question can never render with fewer than
  // 3 distractors — a 1–2 option grid is un-failable and counts toward
  // mastery all the same.
  if (distractors.length < 3) {
    for (const g of ['s', 't', 'm', 'p', 'n', 'd']) {
      add(g, 'c');
      if (distractors.length >= 3) break;
    }
  }

  return distractors;
}

export function getCurrentWord() {
  return currentWord;
}

export function cleanup() {
  clearRevealMouthCue();
  currentWord = null;
  round = null;
  cancelChoicePreviews();
}
