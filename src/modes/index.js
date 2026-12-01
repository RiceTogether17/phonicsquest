/**
 * PhonicsQuest – Mode Registry
 * Maps mode keys to their setup/cleanup functions.
 *
 * Each mode carries a `subskill` tag that describes the specific phonological
 * or phonics skill being practised. This tag can be used for reporting,
 * adaptive routing, and teacher-facing labels.
 *
 * Recommended play order for phonemic awareness:
 *   oralBlend → first → last → middle → soundCount → missing → segment
 */

import {
  setupBlend,
  cleanup as cleanupBlend,
  getCurrentWord as getBlendWord,
  speedRoundRecentIds,
} from './blend.js';
import {
  setupClassicBlend,
  cleanup as cleanupClassic,
  getCurrentWord as getClassicWord,
} from './classicBlend.js';
import {
  setupHearChoose,
  cleanup as cleanupHear,
  getCurrentWord as getHearWord,
} from './hearChoose.js';
import {
  setupSegment,
  cleanup as cleanupSegment,
  getCurrentWord as getSegmentWord,
} from './segment.js';
import {
  setupMissingSound,
  cleanup as cleanupMissing,
  getCurrentWord as getMissingWord,
} from './missingSound.js';
import {
  setupFirstSound,
  cleanup as cleanupFirst,
  getCurrentWord as getFirstWord,
} from './firstSound.js';
import {
  setupLastSound,
  cleanup as cleanupLast,
  getCurrentWord as getLastWord,
} from './lastSound.js';
import {
  setupMiddleSound,
  cleanup as cleanupMiddle,
  getCurrentWord as getMiddleWord,
} from './middleSound.js';
import {
  setupOralBlend,
  cleanup as cleanupOralBlend,
  getCurrentWord as getOralBlendWord,
} from './oralBlend.js';
import {
  setupSoundCount,
  cleanup as cleanupSoundCount,
  getCurrentWord as getSoundCountWord,
} from './soundCount.js';
import {
  setupTrainCarriages,
  cleanup as cleanupTrain,
  getCurrentWord as getTrainWord,
} from './trainCarriages.js';
import {
  setupSyllableClap,
  cleanup as cleanupSyllable,
  getCurrentWord as getSyllableWord,
} from './syllableClap.js';
import {
  setupWordSort,
  cleanup as cleanupWordSort,
  getCurrentWord as getWordSortWord,
} from './wordSortMode.js';
import {
  setupReadAndTap,
  cleanup as cleanupReadTap,
  getCurrentWord as getReadTapWord,
} from './readAndTapMode.js';
import {
  setupFluencySprint,
  cleanup as cleanupFluency,
  getCurrentWord as getFluencyWord,
} from './fluencySprintMode.js';
import {
  setupSoundHunt,
  cleanup as cleanupSoundHunt,
  getCurrentWord as getSoundHuntWord,
} from './soundHunt.js';
import {
  setupOddOneOut,
  cleanup as cleanupOddOneOut,
  getCurrentWord as getOddOneOutWord,
} from './oddOneOut.js';
import {
  setupWordCount,
  cleanup as cleanupWordCount,
  getCurrentWord as getWordCountWord,
} from './wordCountMode.js';
import {
  setupOralSegment,
  cleanup as cleanupOralSegment,
  getCurrentWord as getOralSegmentWord,
} from './oralSegment.js';
import {
  setupListenAndSpell,
  cleanup as cleanupListenAndSpell,
  getCurrentWord as getListenAndSpellWord,
} from './listenAndSpellMode.js';

/**
 * @typedef {Object} Mode
 * @property {string} key
 * @property {string} name
 * @property {string} desc
 * @property {string} icon
 * @property {string} group     – UI grouping: 'blend' | 'phonemic' | 'reading'
 * @property {string} subskill  – specific skill tag for reporting/routing
 * @property {'final'|'selfAssess'} resultPolicy
 *   How onResult(correct) should be treated by the app shell:
 *   'final'      – the mode delivers a single, committed outcome (e.g. after
 *                  its own in-round two-try flow). Record it exactly once and
 *                  advance — never bounce back for an app-level retry.
 *   'selfAssess' – the child self-reports (Yes / Not yet) and can genuinely
 *                  re-attempt the same word, so the first "Not yet" gets a
 *                  gentle nudge with nothing recorded.
 * @property {import('../modules/evidence.js').EvidenceLevel} evidenceCeiling
 *   The strongest evidence this mode can produce on its own, regardless of
 *   how cleanly the child answers (see modules/evidence.js). A self-assessed
 *   blend tops out at 'exposure' because the app says the word first; a mode
 *   that speaks the target before showing print tops out at 'guided'. Only an
 *   adult verdict can exceed a mode's ceiling.
 * @property {(word: import('../data/words.js').Word, els: Record<string, HTMLElement | null>) => void} setup
 * @property {() => void} cleanup
 * @property {() => import('../data/words.js').Word | null} getCurrentWord
 * @property {() => string[]} [recentUnscoredWords]  ids of words just shown without a
 *   result (Blend It's speed round), for the word picker to pass over
 */

/** @type {Record<string, Mode>} */
export const MODES = {
  // ── Blending ──────────────────────────────────────────────────────────
  blend: {
    key: 'blend',
    name: 'Blend It!',
    desc: 'Step by step — for new decoders',
    icon: '🎯',
    group: 'blend',
    subskill: 'phoneme-blending',
    resultPolicy: 'selfAssess',
    evidenceCeiling: 'exposure',
    setup: setupBlend,
    cleanup: cleanupBlend,
    getCurrentWord: getBlendWord,
    recentUnscoredWords: speedRoundRecentIds,
  },
  classicBlend: {
    key: 'classicBlend',
    name: 'Listen & Blend',
    desc: 'Free mode — for confident learners',
    icon: '🔊',
    group: 'blend',
    subskill: 'phoneme-blending',
    resultPolicy: 'selfAssess',
    evidenceCeiling: 'exposure',
    setup: setupClassicBlend,
    cleanup: cleanupClassic,
    getCurrentWord: getClassicWord,
  },
  // ── Pure phonemic awareness (sound only, no print required) ───────────
  oralBlend: {
    key: 'oralBlend',
    name: 'Oral Blend',
    desc: 'Blend sounds — no letters needed!',
    icon: '👂',
    group: 'phonemic',
    subskill: 'oral-blending',
    resultPolicy: 'final',
    evidenceCeiling: 'independent',
    setup: setupOralBlend,
    cleanup: cleanupOralBlend,
    getCurrentWord: getOralBlendWord,
  },
  first: {
    key: 'first',
    name: 'First Sound',
    desc: 'What starts it?',
    icon: '🚀',
    group: 'phonemic',
    subskill: 'initial-phoneme',
    resultPolicy: 'final',
    evidenceCeiling: 'independent',
    setup: setupFirstSound,
    cleanup: cleanupFirst,
    getCurrentWord: getFirstWord,
  },
  last: {
    key: 'last',
    name: 'Last Sound',
    desc: 'What ends it?',
    icon: '🏁',
    group: 'phonemic',
    subskill: 'final-phoneme',
    resultPolicy: 'final',
    evidenceCeiling: 'independent',
    setup: setupLastSound,
    cleanup: cleanupLast,
    getCurrentWord: getLastWord,
  },
  middle: {
    key: 'middle',
    name: 'Middle Sound',
    desc: 'Find the vowel!',
    icon: '🎯',
    group: 'phonemic',
    subskill: 'medial-vowel',
    resultPolicy: 'final',
    evidenceCeiling: 'independent',
    setup: setupMiddleSound,
    cleanup: cleanupMiddle,
    getCurrentWord: getMiddleWord,
  },
  soundCount: {
    key: 'soundCount',
    name: 'Count the Sounds',
    desc: 'How many sounds in the word?',
    icon: '🔢',
    group: 'phonemic',
    subskill: 'phoneme-segmenting',
    resultPolicy: 'final',
    evidenceCeiling: 'independent',
    setup: setupSoundCount,
    cleanup: cleanupSoundCount,
    getCurrentWord: getSoundCountWord,
  },
  oralSegment: {
    key: 'oralSegment',
    name: 'Tap the Sounds',
    desc: 'Tap once for every sound — no letters!',
    icon: '🥁',
    group: 'phonemic',
    subskill: 'oral-phoneme-segmenting',
    resultPolicy: 'final',
    evidenceCeiling: 'independent',
    setup: setupOralSegment,
    cleanup: cleanupOralSegment,
    getCurrentWord: getOralSegmentWord,
  },
  train: {
    key: 'train',
    name: 'Train Carriages',
    desc: 'Collect words that start with the same sound',
    icon: '🚂',
    group: 'phonemic',
    subskill: 'initial-phoneme-collection',
    resultPolicy: 'final',
    evidenceCeiling: 'independent',
    setup: setupTrainCarriages,
    cleanup: cleanupTrain,
    getCurrentWord: getTrainWord,
  },
  oddOneOut: {
    key: 'oddOneOut',
    name: 'Odd One Out',
    desc: "Which word doesn't belong?",
    icon: '🕵️',
    group: 'phonemic',
    subskill: 'initial-phoneme-discrimination',
    resultPolicy: 'final',
    evidenceCeiling: 'independent',
    setup: setupOddOneOut,
    cleanup: cleanupOddOneOut,
    getCurrentWord: getOddOneOutWord,
  },
  wordCount: {
    key: 'wordCount',
    name: 'Count the Words',
    desc: 'How many words in the sentence?',
    icon: '🖐️',
    group: 'phonemic',
    subskill: 'sentence-word-counting',
    resultPolicy: 'final',
    evidenceCeiling: 'independent',
    setup: setupWordCount,
    cleanup: cleanupWordCount,
    getCurrentWord: getWordCountWord,
  },
  syllable: {
    key: 'syllable',
    name: 'Clap the Syllables',
    desc: 'How many beats in the word?',
    icon: '👏',
    group: 'phonemic',
    subskill: 'syllable-counting',
    resultPolicy: 'final',
    evidenceCeiling: 'independent',
    setup: setupSyllableClap,
    cleanup: cleanupSyllable,
    getCurrentWord: getSyllableWord,
  },
  // ── Sound-to-print bridge (phonics application) ───────────────────────
  soundHunt: {
    key: 'soundHunt',
    name: 'Sound Hunt',
    desc: 'Hear the sound — tap the letter!',
    icon: '🔎',
    group: 'phonemic',
    subskill: 'sound-letter-recognition',
    resultPolicy: 'final',
    evidenceCeiling: 'independent',
    setup: setupSoundHunt,
    cleanup: cleanupSoundHunt,
    getCurrentWord: getSoundHuntWord,
  },
  hear: {
    key: 'hear',
    name: 'Hear & Choose',
    desc: 'Match the word you hear',
    icon: '🔊',
    group: 'phonemic',
    subskill: 'auditory-word-discrimination',
    resultPolicy: 'final',
    // The target word is spoken before the child chooses, so a correct tap
    // shows auditory-to-print matching, not independent decoding. Real
    // evidence — capped at `guided` so it can't be reported as decoding
    // the child did unaided.
    evidenceCeiling: 'guided',
    setup: setupHearChoose,
    cleanup: cleanupHear,
    getCurrentWord: getHearWord,
  },
  missing: {
    key: 'missing',
    name: 'Missing Sound',
    desc: 'Which sound is missing?',
    icon: '🔍',
    group: 'phonemic',
    subskill: 'phoneme-completion',
    resultPolicy: 'final',
    evidenceCeiling: 'independent',
    setup: setupMissingSound,
    cleanup: cleanupMissing,
    getCurrentWord: getMissingWord,
  },
  segment: {
    key: 'segment',
    name: 'Segment It',
    desc: 'Group letters into sounds',
    icon: '✂️',
    group: 'phonemic',
    subskill: 'grapheme-segmenting',
    resultPolicy: 'final',
    evidenceCeiling: 'independent',
    setup: setupSegment,
    cleanup: cleanupSegment,
    getCurrentWord: getSegmentWord,
  },
  // ── Reading practice (connected text & automaticity) ──────────────────
  wordSort: {
    key: 'wordSort',
    name: 'Word Sort',
    desc: 'Sort words by their sound pattern',
    icon: '🗂️',
    group: 'reading',
    subskill: 'pattern-sorting',
    resultPolicy: 'final',
    evidenceCeiling: 'independent',
    setup: setupWordSort,
    cleanup: cleanupWordSort,
    getCurrentWord: getWordSortWord,
  },
  readAndTap: {
    key: 'readAndTap',
    name: 'Read & Tap',
    desc: 'Find the word inside a sentence',
    icon: '👆',
    group: 'reading',
    subskill: 'sentence-word-location',
    resultPolicy: 'final',
    // The mode reads the whole sentence aloud and then speaks the target
    // before the child taps — its own instruction is "Tap the word you
    // hear". That is auditory-to-print matching, not independent reading.
    evidenceCeiling: 'guided',
    setup: setupReadAndTap,
    cleanup: cleanupReadTap,
    getCurrentWord: getReadTapWord,
  },
  fluencySprint: {
    key: 'fluencySprint',
    name: 'Fluency Sprint',
    // The activity speaks a word and the child taps its printed match — it
    // is rapid word RECOGNITION, not reading aloud. "Read fast — beat the
    // clock!" described neither the action nor a goal we want to set for
    // early readers.
    desc: 'Hear it, spot it — keep up the pace!',
    icon: '⚡',
    group: 'reading',
    subskill: 'word-recognition-fluency',
    resultPolicy: 'final',
    // Same shape as Hear & Choose: the target is spoken before the printed
    // options appear, so a correct tap shows auditory-to-print matching
    // rather than decoding the child did unaided.
    evidenceCeiling: 'guided',
    setup: setupFluencySprint,
    cleanup: cleanupFluency,
    getCurrentWord: getFluencyWord,
  },
  listenAndSpell: {
    key: 'listenAndSpell',
    name: 'Listen & Spell',
    desc: 'Hear the word — build it sound by sound',
    icon: '✏️',
    group: 'reading',
    subskill: 'phoneme-grapheme-encoding',
    resultPolicy: 'final',
    // The only mode in the bank that asks the child to PRODUCE print rather
    // than pick it. Hear & Choose and Fluency Sprint are capped at `guided`
    // because the answer is on screen among the options; here the bank holds
    // graphemes, never the word, so the child has to select and order them.
    // That is encoding, and a clean first attempt is evidence of it.
    evidenceCeiling: 'independent',
    setup: setupListenAndSpell,
    cleanup: cleanupListenAndSpell,
    getCurrentWord: getListenAndSpellWord,
  },
};

export function getModeList() {
  return Object.values(MODES);
}
