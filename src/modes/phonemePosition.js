import { phonemeNotation, soundKeyNotation } from '../data/words.js';
import {
  phonemeAudioFile,
  phonemeAudioKey,
  phonemeKeyFile,
  hasPhonemeRecording,
} from '../modules/audio.js';

/**
 * Where the first and last PHONEME of a word actually live.
 *
 * The word bank stores a consonant blend as a single grapheme tile —
 * "clamp" is cl|a|mp — because that is how the word is spelled and how the
 * tiles are drawn. But a blend is two phonemes you can hear separately;
 * that is exactly what makes it a blend rather than a digraph. "sh" is one
 * sound, "cl" is two.
 *
 * First Sound, Last Sound and Odd One Out all ask about ONE phoneme, so
 * they have to look inside the tile. The first sound of "clamp" is /k/, not
 * /kl/; the last is /p/, not /mp/. Reading the tile whole made the answer
 * to "what is the LAST sound?" a two-sound chunk sitting among single-sound
 * distractors, and made Odd One Out able to build a round where clap, clip
 * and clop are the matches and "crab" is the odd one — all four of which
 * start with /k/.
 *
 * The containing tile index is returned alongside, because the reveal still
 * rings the whole tile: the child should see WHERE in the word the sound
 * sits, and "mp" is genuinely the chunk that carries it.
 */

/**
 * Blends whose FIRST letter is not the first sound. Both are single words
 * in the bank, but a wrong answer key is a wrong answer key.
 *   know  — the k is silent, the word starts /n/
 *   shred — "shr" is the sh digraph plus /r/, so it starts /ʃ/
 */
const INITIAL_BLEND_ONSETS = {
  kn: 'n',
  shr: 'sh',
};

/**
 * @typedef {object} PositionedPhoneme
 * @property {string} grapheme  the phoneme's own spelling ('p', not 'mp')
 * @property {string} type      phoneme type, for audio + tile rendering
 * @property {number} index     index of the TILE that contains it
 * @property {string|null} sound the recording this word's tile really plays
 *   when it differs from the spelling's usual sound (the u in "rule" says
 *   /oo/, not "you"); null when the usual sound is right
 */

/**
 * The word's own sound for a whole tile, when it overrides the spelling.
 * @param {import('../data/words.js').Word} word
 * @param {number} index
 * @returns {string|null}
 */
function tileSound(word, index) {
  return word?.phonemeKeys?.[index] ?? null;
}

/**
 * Index of the last grapheme that actually MAKES a sound.
 *
 * A magic-e word is stored as c|a|k|e with types c,lv,c,se, so the last
 * *grapheme* is a silent e. Targeting it made Last Sound unanswerable:
 * speakPhoneme returns early for type 'se', so the correct choice played
 * nothing while every distractor played a real sound.
 *
 * @param {import('../data/words.js').Word} word
 * @returns {number}
 */
export function lastSoundedIdx(word) {
  const types = word?.types ?? [];
  for (let i = types.length - 1; i >= 0; i--) {
    if (types[i] !== 'se') return i;
  }
  // All-silent is not a real word shape; fall back to the final grapheme
  // rather than returning -1 and indexing off the end.
  return Math.max(0, types.length - 1);
}

/**
 * The word's first phoneme.
 * @param {import('../data/words.js').Word} word
 * @returns {PositionedPhoneme}
 */
export function firstPhoneme(word) {
  const grapheme = word?.graphemes?.[0] ?? '';
  const type = word?.types?.[0] ?? 'c';
  // "kn" is stored as a one-sound tile, not a blend, but its first sound is
  // still the /n/: the k is silent.
  const onset = INITIAL_BLEND_ONSETS[grapheme.toLowerCase()];
  if (type !== 'bl' && !onset) return { grapheme, type, index: 0, sound: tileSound(word, 0) };

  return { grapheme: onset ?? grapheme[0], type: 'c', index: 0, sound: null };
}

/**
 * The word's last phoneme, skipping any silent tail.
 * @param {import('../data/words.js').Word} word
 * @returns {PositionedPhoneme}
 */
export function lastPhoneme(word) {
  const index = lastSoundedIdx(word);
  const grapheme = word?.graphemes?.[index] ?? '';
  const type = word?.types?.[index] ?? 'c';
  if (type !== 'bl') return { grapheme, type, index, sound: tileSound(word, index) };

  // Every final blend in the bank ends in a plain consonant letter that is
  // its own last sound — st→/t/, nd→/d/, mp→/p/, nk→/k/, ps→/s/ — so the
  // last letter needs no override table the way initial blends do.
  return { grapheme: grapheme[grapheme.length - 1], type: 'c', index, sound: null };
}

/**
 * The sound a positioned phoneme makes, as one comparable string ("/k/").
 *
 * Two words start with the same sound when these match, whatever the
 * spelling: c, k and ck are all /k/, wh is /w/, ph is /f/, a soft c is /s/
 * and a soft g is /j/. Comparing spellings instead marked "kit" as NOT
 * starting like "cat".
 *
 * @param {import('../data/words.js').Word} word
 * @param {PositionedPhoneme} phoneme
 * @returns {string}
 */
function soundOf(word, { grapheme, type, sound }) {
  if (sound) return soundKeyNotation(sound);
  const notation = phonemeNotation(grapheme, type, word?.word ?? '').join('');
  // The printed notation keeps a vowel letter's spelling whether it is
  // short or long ("ash" and "ape" both print /a/), so long, r-controlled
  // and two-part vowels carry their type to stay apart from short ones.
  return LONG_VOWEL_TYPES.has(type) ? `${notation}:${type}` : notation;
}

const LONG_VOWEL_TYPES = new Set(['lv', 'rc', 'dp']);

/** The word's first sound as a comparable string: "cat" and "kit" both give "/k/". */
export function firstSoundKey(word) {
  return soundOf(word, firstPhoneme(word));
}

/** The word's last sound as a comparable string: "duck" and "milk" both give "/k/". */
export function lastSoundKey(word) {
  return soundOf(word, lastPhoneme(word));
}

/**
 * Sound types a first-sound game may ask for: a consonant, a two-letter
 * consonant sound (sh, ch, th, wh, ph) or a short vowel.
 *
 * Left out on purpose:
 *   - long vowels, vowel teams, r-controlled vowels and oi/ou/ow (ape, eat,
 *     oak, ice, arm, oil, out). A beginner hears the vowel's name and mixes
 *     it up with the letter name; these are taught later, with print.
 *   - a soft c or soft g (cent, gem). The letter does not make its usual
 *     sound, which is the wrong thing to meet in a sound game for beginners.
 *   - prefixes and suffixes, which are chunks of several sounds.
 */
const FIRST_SOUND_TYPES = new Set(['c', 'd', 'sv']);

/**
 * May this word be a target in a first-sound game (First Sound, Train
 * Carriages, Sound Hunt, Odd One Out)?
 *
 * Its first sound must be one sound of a type above. "x" is two sounds
 * (/k/ + /s/), so it never qualifies, and a tile that says something other
 * than its spelling (the word's own phonemeKeys) is left out too.
 *
 * @param {import('../data/words.js').Word} word
 * @returns {boolean}
 */
export function isFirstSoundTarget(word) {
  const first = firstPhoneme(word);
  if (first.sound || !FIRST_SOUND_TYPES.has(first.type)) return false;
  return phonemeNotation(first.grapheme, first.type, word?.word ?? '').length === 1;
}

/**
 * May this word be a target in Last Sound?
 *
 * Its last sound must be ONE sound. "fox" ends in x, which is /k/ + /s/, so
 * its last sound is /s/ and an "x" answer button would be wrong. The same
 * rule keeps out word endings that are several sounds (-ing, -tion).
 *
 * @param {import('../data/words.js').Word} word
 * @returns {boolean}
 */
export function isLastSoundTarget(word) {
  const last = lastPhoneme(word);
  if (last.sound) return true;
  return phonemeNotation(last.grapheme, last.type, word?.word ?? '').length === 1;
}

/**
 * Keys under which two choices count as the same sound. Two choices clash if
 * they share ANY key.
 *
 * Choice buttons are labelled by sound, not letter: "c" and "k" both read
 * /k/. Distractors used to be de-duplicated by letter, so a First Sound round
 * for "cat" could offer /k/ twice, one counting as wrong — a child who heard
 * the sound perfectly was marked wrong for it. Neither normalisation catches
 * everything on its own: the printed notation keeps the spelling for long
 * vowels (a / ai / ay), and the recordings keep c and k apart. So both:
 *   - n: what the button prints (c ≡ k ≡ ck, soft g ≡ j);
 *   - a: the recording the child hears (ai ≡ ay ≡ a_e, ir ≡ ur ≡ er, oy ≡ oi).
 *
 * @param {string} grapheme
 * @param {string} type
 * @returns {string[]}
 */
export function soundKeys(grapheme, type, sound = null) {
  // A word's own sound (the u in "rule" is /oo/) is what the button plays
  // and prints, so it is what has to be kept apart from the other choices.
  if (sound) return [`n:${soundKeyNotation(sound)}`, `a:${phonemeKeyFile(sound) ?? sound}`];
  const keys = [`n:${phonemeNotation(grapheme, type).join('')}`];
  const file = phonemeAudioFile(grapheme, type);
  if (file) keys.push(`a:${file}`);
  return keys;
}

/**
 * True when this spelling plays a recorded sound on its own, without any
 * word around it. A choice button has no word around it, so a spelling with
 * no recording ("eir", "oul", "et") would be handed to the device voice,
 * which reads the letters out by name.
 *
 * @param {string} grapheme
 * @param {string} type
 */
export function hasRecordedSound(grapheme, type) {
  return hasPhonemeRecording(phonemeAudioKey(grapheme, type));
}

/**
 * A distractor picker that never repeats a sound or offers the answer's.
 *
 * A wrong option is only taken when its spelling plays a recording on its
 * own, and never from a word whose tile says something other than its
 * spelling (`sound` set): out of its word, the "oul" of "could" or the "u"
 * of "rule" would play the wrong sound, or no recording at all.
 *
 * @param {string} answerGrapheme
 * @param {string} answerType
 * @param {string|null} [answerSound]  the answer word's own sound, if overridden
 * @returns {{ add: (g: string, t: string, sound?: string|null) => boolean, distractors: {grapheme: string, type: string}[] }}
 */
export function soundDistinctPicker(answerGrapheme, answerType, answerSound = null) {
  const seen = new Set(soundKeys(answerGrapheme, answerType, answerSound));
  const distractors = [];
  return {
    distractors,
    add(grapheme, type, sound = null) {
      if (sound || !hasRecordedSound(grapheme, type)) return false;
      const keys = soundKeys(grapheme, type);
      if (keys.some((k) => seen.has(k))) return false;
      keys.forEach((k) => seen.add(k));
      distractors.push({ grapheme, type });
      return true;
    },
  };
}
