/**
 * PhonicsQuest – Audio Manager
 *
 * Priority order for phoneme sounds:
 *   1. Cached Web Audio API buffer (best quality, offline)
 *   2. HTML Audio element (MP3 from /public/audio/phonemes/)
 *   3. Web Speech API TTS (fallback, always works)
 *
 * For full word pronunciation: TTS is preferred (more natural prosody).
 */

import { store } from './store.js';
import {
  TH_VOICED_WORDS,
  phonemeKeyFor,
  blendSoundKeys,
  isBankWordTiles,
  spokenForm,
} from '../data/words.js';

/** Dev-mode logging helper */
const devWarn = (...args) => {
  if (import.meta.env.DEV) console.warn('[Audio]', ...args);
};

/** Base path for phoneme MP3 files */
const BASE = import.meta.env.BASE_URL;
const PHONEME_PATH = `${BASE}audio/phonemes/`;
const SFX_PATH     = `${BASE}audio/sfx/`;
// How much longer a held sound plays in the first-sound hint ("mmmm… moon").
const HELD_EXTRA_SECONDS = 0.7;

/** Phoneme to MP3 filename mapping */
const PHONEME_FILES = {
  // Consonants
  b: 'b', c: 'c', d: 'd', f: 'f', g: 'g', h: 'h', j: 'j', k: 'k',
  l: 'l', m: 'm', n: 'n', p: 'p', r: 'r', s: 's', t: 't', v: 'v',
  w: 'w', x: 'x', y: 'y', z: 'z',
  // Digraphs — wh/ck/ll/se alias to their base consonant sound
  sh: 'sh', ch: 'ch', th: 'th', ng: 'ng',
  wh: 'w',   // "wh" makes the /w/ sound
  ck: 'c',   // "ck" makes the /k/ sound
  ll: 'l',   // "ll" makes the /l/ sound
  ss: 's',   // "ss" makes the /s/ sound
  tt: 't',   // "tt" makes the /t/ sound (doubled consonant)
  nn: 'n',   // "nn" makes the /n/ sound (doubled consonant)
  gg: 'g',   // "gg" makes the /g/ sound (doubled consonant)
  ff: 'f',   // "ff" makes the /f/ sound (doubled consonant)
  dd: 'd',   // "dd" makes the /d/ sound (doubled consonant)
  zz: 'z',   // "zz" makes the /z/ sound (doubled consonant)
  bb: 'b',   // "bb" makes the /b/ sound (doubled consonant)
  pp: 'p',   // "pp" makes the /p/ sound (doubled consonant)
  mm: 'm',   // "mm" makes the /m/ sound (doubled consonant)
  rr: 'r',   // "rr" makes the /r/ sound (doubled consonant)
  se: 's',   // "se" makes the /s/ sound
  // Late consonant spellings (Phase 7: cons-tch-dge, cons-ph). Each is an
  // alias for a sound already recorded, so they need no new MP3 — but
  // WITHOUT the alias the key falls through to _speak('tch'), and TTS
  // reads the letters out ("tee-see-aitch") instead of saying /ch/.
  tch: 'ch',  // "tch" makes the /ch/ sound (catch, fetch, pitch)
  dge: 'j',   // "dge" makes the /j/ sound (badge, bridge, judge)
  ph: 'f',    // "ph" makes the /f/ sound (phone, graph, dolphin)
  qu: 'q',    // "qu" makes the /kw/ sound (quick, queen) — q.mp3 is /kw/
  // Silent-letter digraphs. Without these the key falls through to TTS,
  // which reads the letters ("k... n") — the opposite of the lesson.
  kn: 'n',    // "kn" makes the /n/ sound (knee, knot, know) — silent k
  gn: 'n',    // "gn" makes the /n/ sound (gnat, gnome) — silent g
  wr: 'r',    // "wr" makes the /r/ sound (wrap, write) — silent w
  // R-controlled vowels
  ar: 'ar', or: 'or', er: 'er',
  ir: 'er',  // ir = same /ɜr/ sound as er
  ur: 'er',  // ur = same /ɜr/ sound as er
  // R-controlled trigraphs
  air: 'air',
  ear: 'ear',
  are: 'air', // 'are' = same /ɛr/ sound as 'air'
  // Short vowels
  a: 'a', e: 'e', i: 'i', o: 'o', u: 'u',
  // Long vowels (canonical keys)
  long_a: 'long_a', long_e: 'long_e', long_i: 'long_i',
  long_o: 'long_o', long_u: 'long_u',
  // Long-vowel spelling aliases — vowel teams map to their base long-vowel audio
  long_ai: 'long_a',  // ai  → long A sound
  long_ay: 'long_a',  // ay  → long A sound
  long_ea: 'long_e',  // ea  → long E sound
  long_ee: 'long_e',  // ee  → long E sound
  long_oa: 'long_o',  // oa  → long O sound
  long_ow: 'long_o',  // ow (long-O words: blow, snow…) → long O sound
  long_oe: 'long_o',  // oe (toe, goes) → long O sound
  long_y:  'long_i',  // final y as long i (cry, fly, sky) → long I sound
  long_ie: 'long_i',  // ie (pie, tie)                    → long I sound
  long_igh:'long_i',  // igh (night, light, high)         → long I sound
  // /uː/ and /ʊ/ have their own recordings (long_u.mp3 says /juː/ "you",
  // which is only right for the u_e split digraph: cube, cute):
  long_oo:  'long_oo',   // oo /uː/ — moon, food, zoo
  long_ue:  'long_oo',   // ue vowel team says /uː/ — blue, true, glue
  long_ew:  'long_oo',   // ew vowel team says /uː/ — flew, grew, chew
  short_oo: 'short_oo',  // oo /ʊ/ — book, look, good (and u in bush, full, pull)
  // Diphthongs  (oi covers oi+oy, ow covers ow+ou, aw covers aw+au)
  oi: 'oi', ow: 'ow', aw: 'aw',
  // Soft consonants (used only when explicitly tagged in word data)
  soft_g: 'soft_g', soft_c: 'soft_c',
  // Schwa (used in affix phoneme sequences): its own short, unstressed clip
  // in the main voice — see AUDIO_QA.md. It used to borrow short u.
  'ə': 'schwa',
  // NOTE: `th_voiced` is deliberately absent. There is only one th.mp3, and it
  // is the unvoiced /θ/. Pointing voiced th at it would play the wrong sound;
  // leaving it out routes it to the TTS fallback below, which says "the" and
  // produces a genuine /ð/. Audit 2026-09-19, finding 7.
};

/**
 * The phoneme key a grapheme plays under — the normalisation speakPhoneme
 * applies before choosing a recording. Pure, so the choice builders can ask
 * "do these two spellings make the same sound?" of the same source of truth
 * the child's ears get.
 *
 * @param {string} grapheme
 * @param {string} type
 */
export function phonemeAudioKey(grapheme, type) {
  let key = String(grapheme ?? '').toLowerCase();
  if (type === 'lv') key = `long_${key.replace('ee', 'e').replace('ay', 'a')}`;
  // 'oo' typed as a SHORT vowel is the /ʊ/ pattern (book, look, good) —
  // distinct from the long /uː/ team (moon) which is typed 'lv'.
  if (type === 'sv' && key === 'oo') key = 'short_oo';
  if (type === 'soft_c') key = 'soft_c';
  if (type === 'soft_g') key = 'soft_g';
  // Diphthongs share one recording each: oy→oi, ou→ow, au→aw.
  if (type === 'dp') key = { oy: 'oi', ou: 'ow', au: 'aw' }[key] ?? key;
  return key;
}

/**
 * The recording a grapheme plays, or null when it is not one sound (silent
 * e, an affix, a blend or a prefix played as a sequence). Two spellings that
 * share a recording — ai/ay/a_e, ir/ur/er, oy/oi — are one sound to a child.
 *
 * @param {string} grapheme
 * @param {string} type
 */
export function phonemeAudioFile(grapheme, type) {
  if (type === 'se' || type === 'sf' || type === 'bl' || type === 'p') return null;
  const key = phonemeAudioKey(grapheme, type);
  return PHONEME_FILES[key] ?? key;
}

/**
 * True when this phoneme key plays one of the recorded sounds. A key without
 * a recording falls back to the device voice, which reads letters by their
 * NAMES ("et" becomes "E T"), so nothing that teaches a sound may rely on it.
 *
 * @param {string} key
 */
export function hasPhonemeRecording(key) {
  return Object.prototype.hasOwnProperty.call(PHONEME_FILES, String(key ?? ''));
}

/**
 * The recording file a phoneme key plays ('long_ai' → 'long_a'), or null.
 * @param {string} key
 */
export function phonemeKeyFile(key) {
  return PHONEME_FILES[key] ?? null;
}

/**
 * Phoneme keys whose audio is a STAND-IN for a different sound.
 *
 * Audit 2026-09-19, finding 7. Any substitution must be declared here, so
 * `isApproximatePhonemeAudio` lets an activity that DEPENDS on the
 * distinction — minimal pairs, "which sound do you hear", sound sorting —
 * decline to present itself rather than mark a child wrong for failing to
 * hear a difference that was never played.
 *
 * The list is empty. The schwa used to play the short-u clip; it now has a
 * recording of its own (schwa.mp3, AUDIO_QA.md). Voiced th falls through to
 * TTS, which says "the" and produces an actual /ð/ rather than a near miss.
 */
export const APPROXIMATE_PHONEME_AUDIO = Object.freeze({});

/** True when this phoneme's audio is a stand-in rather than the sound itself. */
export function isApproximatePhonemeAudio(key) {
  return Object.prototype.hasOwnProperty.call(APPROXIMATE_PHONEME_AUDIO, key);
}

/**
 * Pronunciation map for PREFIX tiles (type 'p' on the word entry).
 *
 * Without this, a 'un' grapheme would fall through to `_playPhonemeAudio('un')`,
 * which lacks a PHONEME_FILES entry and would speak the literal text "un"
 * via TTS. Splitting each prefix into its real phoneme sequence makes the
 * Blend It / per-phoneme reveal mode sound correct.
 */
const PREFIX_PRONUNCIATION = {
  un:  ['u', 'n'],
  re:  ['r', 'long_e'],
  pre: ['p', 'r', 'long_e'],
  dis: ['d', 'i', 's'],
  mis: ['m', 'i', 's'],
  in:  ['i', 'n'],
  im:  ['i', 'm'],
};

/**
 * Explicit pronunciation map for affix / suffix chunks.
 *
 * Consonant+le endings, reduced-vowel suffixes, and other affixes where
 * raw text-to-speech guesses wrong (letter-name spelling or wrong vowel).
 * Each value is an array of phoneme keys to play in sequence.
 * The special key 'ə' represents the schwa sound.
 */
const AFFIX_PRONUNCIATION = {
  // Consonant + le endings → consonant, /ə/, /l/.
  //
  // Audit 2026-09-19, finding 7: these read [consonant, 'l', 'ə'], playing the
  // /l/ before the schwa. "table" is /ˈteɪ.bəl/ and "little" is /ˈlɪt.əl/ —
  // the vowel comes first and the /l/ closes the syllable. Playing it the other
  // way teaches the ending backwards. The `al`/`el` rows below already had the
  // right order, which is what made the inconsistency visible.
  ble: ['b', 'ə', 'l'],
  cle: ['c', 'ə', 'l'],
  dle: ['d', 'ə', 'l'],
  fle: ['f', 'ə', 'l'],
  gle: ['g', 'ə', 'l'],
  kle: ['k', 'ə', 'l'],
  ple: ['p', 'ə', 'l'],
  tle: ['t', 'ə', 'l'],
  zle: ['z', 'ə', 'l'],
  // Bare -le suffix (e.g. "unable" → ['un','a','b','le'])
  le:  ['ə', 'l'],
  // Schwa-reduced endings
  al: ['ə', 'l'],
  el: ['ə', 'l'],
  // Common word endings. Handed to the voice as text, short spellings like
  // "est" or "ly" come out as letter names ("E S T"), so each ending plays
  // its recorded sounds — the same sounds SUFFIX_PHONEMES in words.js counts.
  ing:  ['i', 'ng'],
  er:   ['er'],
  est:  ['e', 's', 't'],
  ly:   ['l', 'long_e'],
  ful:  ['f', 'ə', 'l'],
  less: ['l', 'e', 's'],
  ness: ['n', 'ə', 's'],
  ment: ['m', 'ə', 'n', 't'],
  able: ['ə', 'b', 'ə', 'l'],
  ible: ['ə', 'b', 'ə', 'l'],
  tion: ['sh', 'ə', 'n'],
  ture: ['ch', 'er'],
  ous:  ['ə', 's'],
};

/**
 * Sight-word pronunciation overrides.
 *
 * Sight words whose default browser-TTS pronunciation differs from how the
 * word is actually read in connected speech.  Each entry is either a
 * phoneme key (preferred, plays the cached MP3 — consistent across voices)
 * or a TTS-text override (used when no single phoneme captures the word).
 *
 * The classic offender is the article "a", which TTS reads as the letter
 * NAME /eɪ/ ("ay") rather than the schwa /ə/ ("uh") that occurs in real
 * sentences.  Keep additions narrow — most sight words speak correctly
 * with raw TTS and adding too many overrides would obscure regressions.
 */
const SIGHT_WORD_PRONUNCIATIONS = {
  a:   { phoneme: 'u' },   // schwa → use the short-u MP3 (closest cached match)
};

/**
 * TTS text overrides for affixes that should be spoken as a unit
 * but where raw text produces the wrong pronunciation.
 */
const AFFIX_TTS_OVERRIDES = {
  // Only endings with a sound that has no recording (/zh/) stay here; the
  // rest play recorded sounds from AFFIX_PRONUNCIATION.
  sion: 'zhun',
  ious: 'ee-uss',
};

/**
 * TTS text overrides for cumulative blend chunks (speakChunk) where the raw
 * partial-word spelling produces the wrong pronunciation. Keyed by the chunk
 * text (joined graphemes). Kept deliberately small — most mispronunciation
 * classes (open syllables ending in a short vowel, pending magic-e) are
 * handled structurally in speakChunk, and blanket overrides would obscure
 * regressions in the structural rules.
 */
const CHUNK_TTS_OVERRIDES = {
};

/**
 * Phonetic text for TTS fallback.
 * TTS says letter NAMES for single letters (e.g. "bee" for 'b').
 * This map gives phonetic spellings that TTS will pronounce as the sound.
 */
const PHONEME_TTS = {
  // Consonants – voiced/unvoiced pairs with a schwa where needed
  b: 'buh',  c: 'kuh',  d: 'duh',  f: 'fff',  g: 'guh',  h: 'huh',
  j: 'juh',  k: 'kuh',  l: 'lll',  m: 'mmm',  n: 'nnn',  p: 'puh',
  r: 'rrr',  s: 'sss',  t: 'tuh',  v: 'vvv',  w: 'wuh',  x: 'ks',
  y: 'yuh',  z: 'zzz',
  // Digraphs
  sh: 'shh',  ch: 'chuh',  th: 'thuh',  ng: 'ing',
  // Voiced th /ð/. "the" makes TTS produce the voiced sound; "thuh" above is
  // the unvoiced /θ/ of thin. Audit 2026-09-19, finding 7.
  th_voiced: 'the',
  wh: 'wuh',  ck: 'kuh',  ll: 'lll',  se: 'sss',
  tch: 'chuh', dge: 'juh', ph: 'fff',
  kn: 'nnn',  gn: 'nnn',  wr: 'rrr',
  ss: 'sss',  tt: 'tuh',  nn: 'nnn',  gg: 'guh',
  ff: 'fff',  dd: 'duh',  zz: 'zzz',  bb: 'buh',
  pp: 'puh',  mm: 'mmm',  rr: 'rrr',
  // Short vowels
  a: 'ah',  e: 'eh',  i: 'ih',  o: 'aw',  u: 'uh',
  // Long vowels (canonical)
  long_a: 'ay',  long_e: 'ee',  long_i: 'eye',  long_o: 'oh',  long_u: 'you',
  // Long-vowel spelling aliases — fallback TTS strings when MP3 unavailable
  long_ai: 'ay',  long_ay: 'ay',
  long_ea: 'ee',  long_ee: 'ee',
  long_oa: 'oh',  long_ow: 'oh',  long_oe: 'oh',
  long_y:  'eye', long_ie: 'eye', long_igh: 'eye',
  long_oo:  'oo',   // /uː/ as in moon, food, zoo
  short_oo: 'oo',   // /ʊ/  as in book, look, cook (closest TTS match)
  long_ue: 'oo', long_ew: 'oo',   // ue/ew vowel teams say /uː/ (blue, flew), not /juː/
  // R-controlled vowels
  ar: 'ar',  or: 'or',  er: 'err',
  ir: 'err', ur: 'err',
  // R-controlled trigraphs
  air: 'air', ear: 'ear', are: 'air',
  // Diphthongs
  oi: 'oy',  ow: 'ow',  aw: 'aw',
  // Soft consonants
  soft_g: 'juh', soft_c: 'sss',
  // Schwa (reduced unstressed vowel in affixes)
  'ə': 'uh',
};

/**
 * The recorded sounds one tile plays, in order, as speakPhoneme would play
 * them: ['f', 'l'] for the blend "fl", ['ə', 'b', 'ə', 'l'] for "able",
 * [] for a silent e. Returns null when the tile has no recording and would
 * be handed to the device voice instead.
 *
 * @param {string} grapheme
 * @param {string} type
 * @param {{word?: string, index?: number, prevGrapheme?: string|null}} [ctx]
 * @returns {string[]|null}
 */
export function tileSoundKeys(grapheme, type, ctx = {}) {
  const wordKey = phonemeKeyFor(ctx.word, ctx.index, grapheme);
  if (wordKey) return [wordKey];
  if (type === 'se') return [];
  const g = String(grapheme ?? '');
  let keys;
  if (type === 'sf') {
    const suffix = g.replace(/^-/, '').toLowerCase();
    if (AFFIX_PRONUNCIATION[suffix]) keys = [...AFFIX_PRONUNCIATION[suffix]];
    else if (suffix === 'ed') {
      let prev = ctx.prevGrapheme?.toLowerCase() ?? null;
      if (!prev && ctx.word) prev = ctx.word.toLowerCase().replace(/ed$/, '').slice(-2) || null;
      const last = prev ? prev[prev.length - 1] : '';
      if (last === 't' || last === 'd') keys = ['i', 'd'];
      else if (['p', 'k', 'f', 's', 'x'].includes(last) ||
               ['sh', 'ch', 'th', 'ck', 'ss', 'tch'].includes(prev)) keys = ['t'];
      else keys = ['d'];
    } else return null;
  } else if (type === 'bl') {
    keys = blendSoundKeys(g);
  } else if (type === 'p') {
    keys = PREFIX_PRONUNCIATION[g.toLowerCase()] ?? [...g];
  } else {
    let key = phonemeAudioKey(g, type);
    if (key === 'th' && ctx.word && TH_VOICED_WORDS.has(String(ctx.word).toLowerCase())) {
      key = 'th_voiced';
    }
    keys = [key];
  }
  // Voiced th has no recording on purpose: the voice says "the", a real /ð/.
  return keys.every((k) => k === 'th_voiced' || hasPhonemeRecording(k)) ? keys : null;
}

/** Sound effect file names */
const _SFX = {
  correct:  'reveal-sound', // reuse existing MP3
  wrong:    null,           // generated via oscillator
  reveal:   'reveal-sound',
  levelUp:  null,           // generated
  click:    null,           // generated
};

class AudioManager {
  constructor() {
    /** @type {AudioContext|null} */
    this._ctx = null;
    /** @type {Map<string, AudioBuffer>} */
    this._buffers = new Map();
    /** @type {Map<string, HTMLAudioElement>} */
    this._elements = new Map();
    this._ttsVoice = null;
    /** Bumped on every _speak and every cancelSpeech — see _speak's onset guard. */
    this._speakGeneration = 0;
    this._initTTS();
  }

  /**
   * Best-available TTS voice (or null if voices haven't loaded yet).
   * Exposed so other modules — like storyMode's Read Aloud — can apply the
   * same elaborate cross-browser fallback this module already does,
   * instead of just setting `utt.lang = 'en-GB'` and gambling on whether
   * the user's device happens to ship that locale.
   */
  getTtsVoice() {
    return this._ttsVoice;
  }

  /** Lazily create AudioContext (must be after user gesture) */
  _ensureCtx() {
    if (!this._ctx) {
      this._ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this._ctx.state === 'suspended') {
      this._ctx.resume().catch(() => {});
    }
    return this._ctx;
  }

  /**
   * Load the clearest available English TTS voice — biased hard toward
   * UK female voices so PhonicsQuest sounds consistent across devices.
   *
   * Phonics relies on accurate, well-articulated speech, so the choice
   * of voice matters as much as the audio path. The same word can sound
   * crisp from one voice and muffled from another — and a child building
   * a phonemic map of English needs the model voice to be stable.
   *
   * Selection order:
   *
   *   1. Named clearest UK FEMALE voices known to ship on each platform
   *      (Microsoft Sonia / Libby / Olivia — Edge & Windows;
   *       Google UK English Female — Chrome/Android;
   *       Kate / Serena / Stephanie (Enhanced/Premium) — macOS/iOS).
   *   2. Any en-GB voice whose first name is a known UK female (Sonia,
   *      Libby, Hazel, Olivia, Kate, Serena, Stephanie, Susan, Amy,
   *      Emma, Maisie, Hollie, Mia…).
   *   3. Any high-quality en-GB voice (Natural / Neural / Online /
   *      Enhanced / Premium / Studio / WaveNet) of any gender.
   *   4. Any en-GB voice at all.
   *   5. Fall through to the cross-locale fallback chain — premium
   *      US/AU/SG/IN voices, then absolute last resort.
   *
   * Tiers 1–4 only fire on en-GB voices, so users on platforms without
   * any UK voice installed still get a sensible non-robotic fallback.
   */
  _initTTS() {
    const isLowQuality = (v) =>
      // iOS "Compact" voices are noticeably more robotic than the default
      // ones, and "Eloquence" / novelty voices distort phoneme articulation.
      /\bcompact\b|eloquence|novelty|whisper|bahh|albert|fred|junior|kathy|ralph|trinoids|zarvox/i.test(v.name || '');

    const isEnglish   = (v) => /^en(?:[-_]|$)/i.test(v.lang || '');
    const isUkEnglish = (v) => /^en[-_]gb/i.test(v.lang || '');

    // Tier 1 — exact-name picks: the clearest UK female voices known to
    // ship on each major platform. Listed in priority order so neural
    // cloud voices win over older offline ones.
    const UK_FEMALE_NAMED = [
      // Microsoft (Windows 11 / Edge / Azure Speech) — neural, very clear
      'Microsoft Sonia Online (Natural) - English (United Kingdom)',
      'Microsoft Libby Online (Natural) - English (United Kingdom)',
      'Microsoft Olivia Online (Natural) - English (United Kingdom)',
      'Microsoft Sonia',
      'Microsoft Libby',
      'Microsoft Olivia',
      'Microsoft Hazel',
      // Google (Chrome / Android / Chrome OS)
      'Google UK English Female',
      // Apple (macOS / iOS) — Enhanced/Premium versions first
      'Kate (Enhanced)',  'Kate (Premium)',
      'Serena (Enhanced)', 'Serena (Premium)',
      'Stephanie (Enhanced)', 'Stephanie (Premium)',
      'Kate', 'Serena', 'Stephanie', 'Susan',
    ];

    // Tier 2 fallback: en-GB voices whose first name is a known UK
    // female. Catches future Microsoft Aria-style additions without
    // needing the registry to be touched, and catches platform-specific
    // naming variants ("Kate-compact" etc.) the named list misses.
    const UK_FEMALE_FIRST_NAMES = /\b(sonia|libby|hazel|olivia|maisie|ada|bella|catherine|elsie|hollie|imogen|mia|susie|kate|serena|stephanie|susan|amy|emma|aria|jenny)\b/i;

    const load = () => {
      const all = speechSynthesis.getVoices();
      if (!all.length) return;
      const voices = all.filter(v => isEnglish(v) && !isLowQuality(v));

      // Tier 1 — exact named UK female voices, highest clarity first.
      for (const name of UK_FEMALE_NAMED) {
        const v = voices.find(x => (x.name || '').includes(name));
        if (v) { this._ttsVoice = v; return; }
      }

      // Tier 2 — any en-GB voice with a known female first name.
      const ukVoices = voices.filter(isUkEnglish);
      const ukFemaleByName = ukVoices.find(v => UK_FEMALE_FIRST_NAMES.test(v.name || ''));
      if (ukFemaleByName) { this._ttsVoice = ukFemaleByName; return; }

      // Tier 3 — any premium-quality en-GB voice (cloud / enhanced).
      const ukPremium = ukVoices.find(v =>
        /natural|neural|online|wavenet|studio|enhanced|premium|hd\b/i.test(v.name)
      );
      if (ukPremium) { this._ttsVoice = ukPremium; return; }

      // Tier 4 — any en-GB voice at all.
      if (ukVoices.length) { this._ttsVoice = ukVoices[0]; return; }

      // ── Fallback chain when no UK voice is installed ────────────────

      // Cloud / neural voices in any English locale (still better than
      // robotic offline voices).
      const naturalNeural = voices.find(v => /natural|neural|online|wavenet|studio/i.test(v.name));
      if (naturalNeural) { this._ttsVoice = naturalNeural; return; }

      // Premium named female voices in other locales — kept female so
      // the model voice stays consistent in gender across fallbacks.
      const namedPreferredFemale = [
        'Samantha (Enhanced)', 'Ava (Enhanced)', 'Ava (Premium)', 'Allison (Enhanced)',
        'Samantha', 'Ava', 'Allison', 'Karen', 'Moira', 'Tessa',
        'Microsoft Aria', 'Microsoft Jenny', 'Microsoft Zira',
        'Google US English',
      ];
      for (const name of namedPreferredFemale) {
        const v = voices.find(x => (x.name || '').includes(name));
        if (v) { this._ttsVoice = v; return; }
      }

      // Any enhanced/premium voice in any English locale.
      const enhanced = voices.find(v => /enhanced|premium|hd\b/i.test(v.name));
      if (enhanced) { this._ttsVoice = enhanced; return; }

      // First voice in a clear language preference order.
      const langOrder = ['en-US', 'en-AU', 'en-SG', 'en-IN'];
      for (const lang of langOrder) {
        const v = voices.find(x => (x.lang || '').toLowerCase() === lang.toLowerCase());
        if (v) { this._ttsVoice = v; return; }
      }

      // Absolute last resort.
      this._ttsVoice = voices[0] ?? all[0] ?? null;
    };

    // Some browsers and in-app web views have no speech engine at all. The
    // app must still start there; spoken words are simply skipped.
    if (typeof speechSynthesis === 'undefined' || !speechSynthesis) return;
    if (speechSynthesis.getVoices().length) load();
    else speechSynthesis.addEventListener('voiceschanged', load);
  }

  /**
   * Speak a phoneme using MP3 → TTS fallback.
   * Maps phoneme type + grapheme to the right file.
   * @param {string} grapheme  e.g. 'a', 'sh', 'e'
   * @param {string} type      phoneme type ('sv'|'lv'|'c'|'d'|'bl'|'se')
   * @param {object} [opts]    optional context
   * @param {string} [opts.word] the full word (for context-dependent sounds)
   * @param {number} [opts.index] the tile's position in the word, so a
   *   per-word sound override finds the right tile
   * @returns {Promise<void>}
   */
  async speakPhoneme(grapheme, type, opts = {}) {
    if (!store.get('teachingAudioEnabled')) return;

    // A word can say a tile differently from its spelling's default: the u
    // in "bush", the u_e in "rule", the s in "noise". The word data names
    // the real recording; honour it here so every mode plays it, not only
    // the ones that remember to check.
    const wordKey = phonemeKeyFor(opts.word, opts.index, grapheme);
    if (wordKey) return this._playPhonemeAudio(wordKey);

    // Map grapheme + type to audio key (shared with the choice builders).
    let key = phonemeAudioKey(grapheme, type);
    if (type === 'se') return; // silent-e: no sound

    // Ensure hard /g/ for consonant 'g' — always use 'g' (hard g) audio.
    // Words like get, give, gift, girl use hard g despite preceding e/i.
    if (key === 'g' && type === 'c') key = 'g';

    // Voiced th /ð/ (that, them, with) vs unvoiced /θ/ (thin, cloth). Voicing
    // is lexical, so it needs the word, not just the grapheme. One source of
    // truth with the word data. Audit 2026-09-19, finding 7.
    if (key === 'th' && opts.word && TH_VOICED_WORDS.has(String(opts.word).toLowerCase())) {
      key = 'th_voiced';
    }

    // Diphthong: phonemeAudioKey has already normalised oy→oi, ou→ow, au→aw.
    if (type === 'dp') return this._playPhonemeAudio(key);

    // Suffix / affix tile (-ing, -ed, -er, -est, -ble, -tion, etc.)
    // For -ed: pronunciation depends on the final sound of the base word:
    //   /ɪd/ after /t/ or /d/ sounds (preceding grapheme ends with t or d)
    //   /t/  after voiceless sounds (preceding grapheme ends with p, k, f, s, x, or is sh/ch/th/ck/ss)
    //   /d/  after voiced sounds (everything else)
    if (type === 'sf') {
      const suffix = grapheme.replace(/^-/, '');

      // 1) Explicit phoneme sequence (consonant+le, schwa endings, etc.)
      //    Plays each phoneme individually so TTS never guesses wrong.
      const phonemes = AFFIX_PRONUNCIATION[suffix];
      if (phonemes) {
        for (let i = 0; i < phonemes.length; i++) {
          if (i > 0) await this._delay(80);
          await this._playPhonemeAudio(phonemes[i]);
        }
        return;
      }

      // 2) TTS text override (e.g. "tion" → "shun")
      const ttsOverride = AFFIX_TTS_OVERRIDES[suffix];
      if (ttsOverride) {
        return this._speak(ttsOverride, 0.9);
      }

      // 3) Context-dependent -ed pronunciation
      if (suffix === 'ed') {
        // Prefer the preceding grapheme tile; fall back to the base word's
        // spelling (word minus the -ed) so lesson chips and any caller that
        // knows the word still get the right variant.
        let prev = opts.prevGrapheme?.toLowerCase() ?? null;
        if (!prev && opts.word) {
          const base = opts.word.toLowerCase().replace(/ed$/, '');
          if (base) prev = base.slice(-2);
        }
        // With no word to go on (a lesson's sound button), play the plain
        // /d/ rather than hand "ed" to the voice, which may spell it.
        if (!prev) return this._playPhonemeAudio('d');
        {
          const lastChar = prev[prev.length - 1];
          // /ɪd/ after t or d (landed, melted) — an extra syllable, played
          // as cached short-i + d phonemes so every voice says it the same
          if (lastChar === 't' || lastChar === 'd') {
            await this._playPhonemeAudio('i');
            await this._delay(80);
            return this._playPhonemeAudio('d');
          }
          // /t/ after voiceless consonants (jumped, fished, kicked)
          const voicelessEndings = ['p','k','f','s','x'];
          const voicelessDigraphs = ['sh','ch','th','ck','ss','tch'];
          if (voicelessEndings.includes(lastChar) || voicelessDigraphs.includes(prev)) {
            return this._playPhonemeAudio('t');
          }
          // /d/ after voiced sounds (filled, played)
          return this._playPhonemeAudio('d');
        }
      }

      // 4) Fallback: an ending with no entry plays each letter's sound when
      // every letter has a recording, so the voice never spells it out.
      const letters = [...suffix.toLowerCase()];
      if (letters.length && letters.every((ch) => hasPhonemeRecording(ch))) {
        for (let i = 0; i < letters.length; i++) {
          if (i > 0) await this._delay(80);
          await this._playPhonemeAudio(letters[i]);
        }
        return;
      }
      return this._speak(suffix, 0.9);
    }

    // Blend components — speak each sound separately (handles 2- and 3-sound
    // blends, a digraph inside one: "shr" is /sh/ /r/, never /s/ /h/ /r/,
    // and the /ng/ of "nk")
    if (type === 'bl') {
      const parts = blendSoundKeys(grapheme);
      for (let i = 0; i < parts.length; i++) {
        if (i > 0) await this._delay(80);
        await this._playPhonemeAudio(parts[i]);
      }
      return;
    }

    // Prefix tile — play the curated phoneme sequence (un → /u/+/n/,
    // re → /r/+/ē/, pre → /p/+/r/+/ē/). Falls back to per-letter playback
    // if the prefix isn't in PREFIX_PRONUNCIATION.
    if (type === 'p') {
      const seq = PREFIX_PRONUNCIATION[grapheme.toLowerCase()];
      const sequence = seq ?? [...grapheme];
      for (let i = 0; i < sequence.length; i++) {
        if (i > 0) await this._delay(80);
        await this._playPhonemeAudio(sequence[i]);
      }
      return;
    }

    return this._playPhonemeAudio(key);
  }

  /**
   * Say a word's first sound the way a teacher hints at it, then the word.
   *
   * A sound that can be held is stretched ("mmmm… moon"); a quick sound
   * that can't be held is bounced three times ("b-b-b… bus"). The held
   * version loops the steady middle of the recording, so the sound is the
   * same recorded voice, only longer.
   *
   * @param {string} grapheme   the first sound's spelling ('m', 'sh', 'c')
   * @param {string} type       its tile type
   * @param {object} opts
   * @param {string} opts.word  the word to say after the sound
   * @param {boolean} opts.held true for a sound that can be held
   * @returns {Promise<void>}
   */
  async sayStretchedOnset(grapheme, type, { word, held }) {
    if (!store.get('teachingAudioEnabled')) return;
    let key = phonemeKeyFor(word, 0, grapheme) ?? phonemeAudioKey(grapheme, type);
    if (key === 'th' && word && TH_VOICED_WORDS.has(String(word).toLowerCase())) key = 'th_voiced';
    const buf = held ? await this._phonemeBuffer(key) : null;
    if (buf) {
      await this._playHeld(buf, HELD_EXTRA_SECONDS);
    } else {
      for (let i = 0; i < 3; i++) {
        if (i > 0) await this._delay(140);
        await this._playPhonemeAudio(key);
      }
    }
    await this._delay(250);
    if (word) await this.speakWord(word);
  }

  /** @private — the recorded buffer for a sound key, or null if there is none. */
  async _phonemeBuffer(key) {
    if (this._buffers.has(key)) return this._buffers.get(key);
    const filename = PHONEME_FILES[key];
    if (!filename) return null;
    try {
      const buf = await this._loadBuffer(`${PHONEME_PATH}${filename}.mp3`);
      this._buffers.set(key, buf);
      return buf;
    } catch {
      return null;
    }
  }

  /**
   * @private — play a recording with its steady middle looped, so it lasts
   * `extra` seconds longer, then fade it out.
   */
  _playHeld(buffer, extra) {
    return new Promise((resolve) => {
      const ctx = this._ensureCtx();
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      // 30% to 55% of the way in is the steady part of every held-sound
      // recording: past the onset, before any trailing silence.
      source.loop = true;
      source.loopStart = buffer.duration * 0.3;
      source.loopEnd = buffer.duration * 0.55;
      const total = buffer.duration + extra;
      const t0 = ctx.currentTime;
      gain.gain.setValueAtTime(0.8, t0);
      gain.gain.setValueAtTime(0.8, t0 + total - 0.12);
      gain.gain.linearRampToValueAtTime(0.0001, t0 + total);
      source.connect(gain);
      gain.connect(ctx.destination);
      source.onended = () => resolve();
      source.start(t0);
      source.stop(t0 + total);
    });
  }

  /** @private */
  async _playPhonemeAudio(key) {
    // Try cached buffer first
    if (this._buffers.has(key)) {
      return this._playBuffer(this._buffers.get(key));
    }

    // Try MP3 file
    const filename = PHONEME_FILES[key];
    if (filename) {
      try {
        const buf = await this._loadBuffer(`${PHONEME_PATH}${filename}.mp3`);
        this._buffers.set(key, buf);
        return this._playBuffer(buf);
      } catch (err) {
        devWarn(`MP3 load failed for "${key}", falling back to TTS:`, err.message);
      }
    }

    // TTS fallback – use phonetic text so TTS speaks the sound, not the letter name
    const ttsText = PHONEME_TTS[key] ?? key;
    return this._speak(ttsText, 0.9);
  }

  /**
   * Play one recorded sound by its phoneme key ('long_oo', 'sh').
   * For callers that already know the exact sound, such as a choice button
   * built from a word whose tile says something other than its spelling.
   * @param {string} key
   * @returns {Promise<void>}
   */
  async playSound(key) {
    if (!store.get('teachingAudioEnabled')) return;
    return this._playPhonemeAudio(key);
  }

  /**
   * Speak the full word naturally using TTS.
   * @param {string} word
   * @returns {Promise<void>}
   */
  speakWord(word) {
    if (!store.get('teachingAudioEnabled')) return Promise.resolve();
    // "read" and "lead" have two pronunciations; say the one the tiles teach.
    return this._speak(spokenForm(word), store.get('voiceSpeed') ?? 0.8);
  }

  /**
   * Speak an arbitrary instruction or teaching line with the configured
   * voice. Used by the mini-lesson overlay to narrate Giri's script.
   * Slightly faster floor than word playback so sentences sound natural.
   * @param {string} text
   * @returns {Promise<void>}
   */
  speakText(text) {
    if (!store.get('teachingAudioEnabled')) return Promise.resolve();
    const rate = Math.max(store.get('voiceSpeed') ?? 0.8, 0.85);
    return this._speak(text, rate);
  }

  /**
   * Speak a word at a slower, articulated rate WITHOUT segmenting.
   *
   * For First / Last / Middle Sound modes, the child has to identify
   * one phoneme in a position. Segmenting the word (speakWordStretched)
   * would reveal the answer; playing it at natural conversational
   * speed (speakWord) muddles the target sound. The middle path is
   * what classroom teachers actually do — slow the whole word right
   * down so each beat is audible, but keep it as a single coarticulated
   * utterance so the segmentation is still the child's job.
   *
   * Honours the user's voiceSpeed setting as a CEILING: a child whose
   * parent has already lowered the slider gets the lower of (0.55,
   * their setting), never faster than 0.55.
   *
   * @param {string} word
   * @param {() => void} [onTimeout] Called only for a current utterance missing its end event.
   * @returns {Promise<boolean>} Whether the utterance finished.
   */
  speakWordArticulated(word, onTimeout) {
    if (!store.get('teachingAudioEnabled')) return Promise.resolve(false);
    const userRate = store.get('voiceSpeed') ?? 0.8;
    // Neutral pitch: the playful +10% used for chatter shifts vowel
    // formants slightly, which matters when the child is trying to hear
    // WHICH vowel it is. The longer onset delay protects the first
    // consonant from engine clipping.
    return this._speak(spokenForm(word), Math.min(userRate, 0.55), { pitch: 1.0, preDelayMs: 150, onTimeout });
  }

  /**
   * Speak ONE word of a sentence as its own clearly-articulated token.
   *
   * Count the Words plays a sentence word by word, so the child hears four
   * to seven separate utterances per round instead of one. That turns three
   * small defaults of `speakWord` into a real listening problem:
   *
   *   • the 80 ms onset guard clips the opening consonant on Chrome and
   *     Android (see `_speak`) — tolerable once, but here it happens on
   *     EVERY word, and the worst-hit tokens are exactly the short function
   *     words ("the", "can", "us") the child has to notice in order to
   *     count them;
   *   • rate 0.8 renders an isolated monosyllable as a ~250 ms blip with no
   *     surrounding sentence to disambiguate it;
   *   • the playful +10% pitch shifts the vowel formants, which is the same
   *     reason `speakWordArticulated` drops back to neutral.
   *
   * So: neutral pitch, a longer onset guard, and a rate ceiling of 0.7 —
   * slower than conversation, but deliberately NOT the 0.55 stretch used
   * for phoneme work. A stretched "thuuuuh" stops sounding like a word,
   * and word counting depends on each token still being heard as a word.
   *
   * Honours the user's voiceSpeed setting as a ceiling, never faster.
   *
   * @param {string} word
   * @returns {Promise<void>}
   */
  speakSentenceWord(word) {
    if (!store.get('teachingAudioEnabled')) return Promise.resolve();
    const key = String(word || '').trim();
    // Function words carry the sight-word overrides ("a" is the schwa /ə/,
    // not the letter name /eɪ/) and standing alone is exactly where TTS
    // reaches for the letter name.
    const override = SIGHT_WORD_PRONUNCIATIONS[key] || SIGHT_WORD_PRONUNCIATIONS[key.toLowerCase()];
    if (override?.phoneme) return this._playPhonemeAudio(override.phoneme);

    const userRate = store.get('voiceSpeed') ?? 0.8;
    const rate = Math.min(userRate, 0.7);
    return this._speak(override?.tts ?? key, rate, { pitch: 1.0, preDelayMs: 150 });
  }

  /**
   * Stop any utterance still in flight.
   *
   * `_speak` cancels before it speaks, so a NEXT utterance always clears the
   * previous one — but nothing clears the last one when a mode is torn down,
   * leaving the voice talking over the screen the child just moved to.
   */
  cancelSpeech() {
    // Bump first: an utterance still inside its onset guard has not reached
    // the engine, so cancel() alone would let it start a moment later.
    this._speakGeneration++;
    if (window.speechSynthesis) {
      try { speechSynthesis.cancel(); } catch (err) { devWarn('Cancel failed:', err.message); }
    }
  }

  /**
   * Speak an instruction that contains speech sounds, e.g.
   * ['Which picture starts with', { sound: 'm' }]. Text goes through the
   * voice; each `sound` plays its recording, so the child hears /m/ and not
   * the letter name or a whole word that gives the answer away.
   * `{ sounds: ['m', 'ar'] }` plays a short run of sounds as one chunk.
   *
   * Stops early if anything else speaks or cancelSpeech runs meanwhile.
   *
   * @param {Array<string|{sound?: string, sounds?: string[]}>} parts
   * @returns {Promise<void>}
   */
  async speakWithSounds(parts) {
    if (!store.get('teachingAudioEnabled')) return;
    let expected = ++this._speakGeneration;
    for (const part of parts) {
      if (this._speakGeneration !== expected) return;
      if (typeof part === 'string') {
        const spoken = this.speakText(part);
        expected = this._speakGeneration;
        await spoken;
      } else if (part?.sound || part?.sounds?.length) {
        // One sound, or a short run of them said as one chunk ("mar").
        const run = part.sounds ?? [part.sound];
        await this._delay(150);
        for (let i = 0; i < run.length; i++) {
          if (this._speakGeneration !== expected) return;
          if (i > 0) await this._delay(60);
          await this._playPhonemeAudio(run[i]);
        }
        await this._delay(150);
      }
    }
  }

  /**
   * First, Middle and Last Sound share this automatic prompt. A newer
   * instruction or leaving the game takes priority over queued speech.
   * Keep the floor even when Safari signals completion before audio ends.
   * @param {string} word
   */
  async waitForWordAudio(word) {
    const generation = this._speakGeneration;
    await this._delay(350);
    const floor = this._delay(Math.max(2600, word.length * 340 + 900));
    if (generation !== this._speakGeneration) return floor;
    await Promise.all([this.speakWordTwiceClear(word).catch(() => {}), floor]);
  }

  /**
   * The classroom "say it twice" model for phonemic-awareness prompts:
   * once slow and fully articulated, a beat of silence, then again at a
   * gentler near-natural rate so the child hears the word both ways
   * before answering. Neutral pitch throughout.
   *
   * @param {string} word
   * @returns {Promise<void>}
   */
  async speakWordTwiceClear(word) {
    if (!store.get('teachingAudioEnabled')) return;
    const userRate = store.get('voiceSpeed') ?? 0.8;
    const first = this._speak(spokenForm(word), Math.min(userRate, 0.55), { pitch: 1.0, preDelayMs: 150 });
    const generation = this._speakGeneration;
    await first;
    await this._delay(450);
    if (generation !== this._speakGeneration || !store.get('teachingAudioEnabled')) return;
    await this._speak(spokenForm(word), Math.min(userRate, 0.7), { pitch: 1.0, preDelayMs: 80 });
  }

  /**
   * Speak a SIGHT WORD with the natural unstressed pronunciation.
   *
   * Browser TTS engines pronounce single-letter strings like "a" using the
   * letter NAME ("ay" /eɪ/) instead of the unstressed schwa /ə/ that the
   * article actually has in connected speech.  This wrecks the phonics
   * lesson: a child taps the sight-word card "a" expecting to hear the
   * sound they read, and hears the alphabet letter instead.
   *
   * Look the word up in SIGHT_WORD_PRONUNCIATIONS — entries can be either:
   *   • { phoneme: '<key>' } → play the phoneme MP3 directly
   *   • { tts: '<text>' }    → speak overridden TTS text (e.g. "uh")
   * Falls back to plain speakWord for any word with no override.
   *
   * @param {string} word
   * @returns {Promise<void>}
   */
  speakSightWord(word) {
    if (!store.get('teachingAudioEnabled')) return Promise.resolve();
    const key = String(word || '').trim();
    const override = SIGHT_WORD_PRONUNCIATIONS[key] || SIGHT_WORD_PRONUNCIATIONS[key.toLowerCase()];
    if (override?.phoneme) {
      return this._playPhonemeAudio(override.phoneme);
    }
    if (override?.tts) {
      return this._speak(override.tts, store.get('voiceSpeed') ?? 0.8);
    }
    return this.speakWord(word);
  }

  /**
   * Speak a word "stretched out" for phonemic-awareness practice.
   *
   * Plays each grapheme through the existing speakPhoneme pipeline (so
   * digraphs, blends, prefixes, suffixes all sound correct), separated by
   * short gaps small enough that the child still perceives a single word
   * — just elongated — then re-says the full word slowly so they hear the
   * sounds reassemble. This is the "ssss-aaaa-t … sat" model that
   * structured-literacy programmes use when isolating phonemes.
   *
   * Falls back to a single slow speakWord call when wordData lacks the
   * grapheme breakdown (sight words, irregulars) so callers never branch.
   *
   * @param {import('../data/words.js').Word|string} wordData
   * @returns {Promise<void>}
   */
  async speakWordStretched(wordData) {
    if (!store.get('teachingAudioEnabled')) return;

    const word      = typeof wordData === 'string' ? wordData : wordData?.word;
    const graphemes = typeof wordData === 'string' ? null     : wordData?.graphemes;
    const types     = typeof wordData === 'string' ? null     : wordData?.types;
    const slowRate  = Math.max(0.4, (store.get('voiceSpeed') ?? 0.8) * 0.7);

    if (!Array.isArray(graphemes) || graphemes.length === 0) {
      return this._speak(word || '', slowRate);
    }

    // Tight inter-phoneme gap — short enough to feel like one elongated word
    // rather than separated sounds (revealPhonemes uses 350 ms for the
    // explicit per-sound reveal in Blend It; PA needs the sounds to flow).
    const INTER_PHONEME_MS = 140;

    const overrides = typeof wordData === 'string' ? null : wordData?.phonemeKeys;
    for (let i = 0; i < graphemes.length; i++) {
      if (i > 0) await this._delay(INTER_PHONEME_MS);
      // Per-word phoneme override (e.g. the 'u' in bush/full/pull says /ʊ/,
      // not short-u) — play the named phoneme audio directly.
      if (overrides?.[i]) {
        await this._playPhonemeAudio(overrides[i]);
        continue;
      }
      await this.speakPhoneme(graphemes[i], types[i], {
        word,
        prevGrapheme: i > 0 ? graphemes[i - 1] : null,
      });
    }

    await this._delay(280);
    await this._speak(spokenForm(word), slowRate);
  }

  /**
   * Speak a cumulative "build-up" chunk for consecutive (successive)
   * blending: /c/ → "ca" → "cat". The chunk is the first
   * `endIndexExclusive` graphemes spoken as ONE blended unit at a
   * stretched rate, so "ca" sounds blended rather than spelled.
   *
   * The voice only says the chunk when it is a real bank word with the
   * same sounds ("plan" in "planet"). Every other part-word falls back to
   * tight-gap phoneme playback (the speakWordStretched model), because the
   * voice reads a string it doesn't know by its letter names ("picn",
   * "br"), with the wrong vowel ("li" → "lie"), or ignoring a magic e that
   * isn't in the chunk yet ("cak").
   *
   * @param {import('../data/words.js').Word} wordData
   * @param {number} endIndexExclusive  number of leading graphemes in the chunk
   * @returns {Promise<void>}
   */
  async speakChunk(wordData, endIndexExclusive) {
    if (!store.get('teachingAudioEnabled')) return;
    const graphemes = wordData?.graphemes;
    if (!Array.isArray(graphemes) || graphemes.length === 0) {
      return this.speakWord(wordData?.word || '');
    }

    const end = Math.max(1, Math.min(endIndexExclusive, graphemes.length));

    // Full word → natural pronunciation.
    if (end >= graphemes.length) return this.speakWord(wordData.word);

    // Single grapheme → just that phoneme.
    if (end === 1) {
      return this.speakPhoneme(graphemes[0], wordData.types?.[0], { word: wordData.word });
    }

    const chunk    = graphemes.slice(0, end).join('');
    const slowRate = Math.max(0.4, (store.get('voiceSpeed') ?? 0.8) * 0.7);

    const override = CHUNK_TTS_OVERRIDES[chunk];
    if (override) return this._speak(override, slowRate);

    // The voice may say the part-word only when it is itself a real word
    // with the same sounds ("plan" in "planet"). Any other part-word ("magn",
    // "picn", "br") is read by its letter NAMES, so it plays as recorded
    // sounds instead. The same goes for open syllables ("li" → "lie") and
    // words whose magic e is not in the chunk yet ("cak").
    const types            = wordData.types || [];
    const overridden       = Object.keys(wordData.phonemeKeys || {}).some((i) => Number(i) < end);
    const isRealWord       = !overridden && isBankWordTiles(graphemes.slice(0, end), types.slice(0, end));
    const endsInShortVowel = types[end - 1] === 'sv';
    const pendingSilentE   = types.slice(end).includes('se');

    if (isRealWord && !endsInShortVowel && !pendingSilentE && window.speechSynthesis) {
      return this._speak(chunk, slowRate);
    }

    // Tight-gap phoneme blend fallback.
    for (let i = 0; i < end; i++) {
      if (i > 0) await this._delay(80);
      if (wordData.phonemeKeys?.[i]) {
        await this._playPhonemeAudio(wordData.phonemeKeys[i]);
      } else {
        await this.speakPhoneme(graphemes[i], wordData.types[i], {
          word: wordData.word,
          prevGrapheme: i > 0 ? graphemes[i - 1] : null,
        });
      }
    }
  }

  /**
   * Reveal phonemes one-by-one for Blend It mode.
   * @param {import('../data/words.js').Word} wordData
   * @param {(index: number) => void} [onPhoneme]  called with (index) after each phoneme plays
   */
  async revealPhonemes(wordData, onPhoneme) {
    for (let i = 0; i < wordData.graphemes.length; i++) {
      const grapheme = wordData.graphemes[i];
      const type     = wordData.types[i];
      const prevGrapheme = i > 0 ? wordData.graphemes[i - 1] : null;
      onPhoneme?.(i);
      // Per-word phoneme override (see speakWordStretched).
      if (wordData.phonemeKeys?.[i]) {
        await this._playPhonemeAudio(wordData.phonemeKeys[i]);
      } else {
        await this.speakPhoneme(grapheme, type, { word: wordData.word, prevGrapheme });
      }
      await this._delay(350);
    }
    // Brief pause then say full word
    await this._delay(200);
    await this.speakWord(wordData.word);
  }

  /**
   * Whether the spoken stimulus is available right now.
   *
   * Audio-dependent tasks must consult this before presenting themselves as
   * answerable. "What sound does this word start with?" with the voice off is
   * not a hard question, it is an unanswerable one, and a wrong answer
   * recorded against it is a measurement of the setting rather than the
   * child. Audit 2026-09-19, finding 8.
   *
   * @returns {boolean}
   */
  isTeachingAudioAvailable() {
    return !!store.get('teachingAudioEnabled');
  }

  /**
   * Play a reward or interface sound effect.
   *
   * Gated on `sfxEnabled` alone. This is the only method that switch governs:
   * silencing celebrations must never silence teaching.
   */
  async playSfx(name) {
    if (!store.get('sfxEnabled')) return;
    const ctx = this._ensureCtx();

    switch (name) {
      case 'correct':
        this._playTone(ctx, 880, 0.15, 'sine');
        await this._delay(80);
        this._playTone(ctx, 1108, 0.12, 'sine');
        break;
      case 'wrong':
        this._playTone(ctx, 200, 0.2, 'sawtooth');
        break;
      case 'pop':
        this._playTone(ctx, 660, 0.08, 'sine', 0.05);
        break;
      case 'clap':
        // A hand-clap-like transient: a short, sharp burst of band-passed
        // noise with a fast decay. Much more audible (and clap-like) than the
        // faint 'pop' blip, so the Clap-the-Syllables button gives the child
        // real per-beat feedback. Falls back to a tone where the environment
        // lacks buffer/filter support (e.g. jsdom test stubs).
        try {
          const dur    = 0.09;
          const frames = Math.max(1, Math.floor(ctx.sampleRate * dur));
          const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
          const data   = buffer.getChannelData(0);
          for (let i = 0; i < frames; i++) {
            const env = Math.pow(1 - i / frames, 2.5);   // fast exponential decay
            data[i] = (Math.random() * 2 - 1) * env;
          }
          const src  = ctx.createBufferSource();
          src.buffer = buffer;
          const band = ctx.createBiquadFilter();
          band.type = 'bandpass';
          band.frequency.value = 1600;
          band.Q.value = 0.8;
          const gain = ctx.createGain();
          gain.gain.value = 0.55;
          src.connect(band);
          band.connect(gain);
          gain.connect(ctx.destination);
          src.start();
        } catch (err) {
          devWarn('Clap SFX fallback to tone:', err.message);
          this._playTone(ctx, 800, 0.25, 'triangle', 0.08);
        }
        break;
      case 'levelUp':
        for (const [freq, t] of [[523,0],[659,0.1],[784,0.2],[1047,0.3]]) {
          setTimeout(() => this._playTone(ctx, freq, 0.15, 'sine'), t * 1000);
        }
        break;
      case 'spin':
        this._playTone(ctx, 440, 0.05, 'triangle', 0.08);
        break;
      case 'reveal':
        try {
          const buf = await this._loadBuffer(`${SFX_PATH}reveal-sound.mp3`);
          this._playBuffer(buf, 0.4);
        } catch (err) {
          devWarn('Reveal SFX fallback to tone:', err.message);
          this._playTone(ctx, 523, 0.1, 'sine');
        }
        break;
      default:
        break;
    }
  }

  /** @private — Web Speech API utterance */
  _speak(text, rate = 0.8, { pitch = 1.1, preDelayMs = 80, onTimeout } = {}) {
    // Bumped by every _speak and by cancelSpeech. An utterance still inside
    // its onset guard has not reached the engine yet, so speechSynthesis
    // .cancel() has nothing to cancel — the generation is what lets the
    // queued speak() see that it has been superseded and drop itself.
    const generation = ++this._speakGeneration;
    return new Promise((resolve) => {
      if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
        resolve(false);
        return;
      }
      speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      utt.rate  = rate;
      utt.pitch = pitch;
      utt.volume = 1;
      if (this._ttsVoice) utt.voice = this._ttsVoice;
      // Setting `lang` matters even when a voice is selected: on Android the
      // voiceschanged event sometimes fires after the first utterance, so
      // lang is what nudges the engine to pick an English voice instead of
      // the device default (which may be muffled or non-English).
      utt.lang = this._ttsVoice?.lang || 'en-GB';

      let resolved = false;
      const done = (played = false) => {
        if (resolved) return;
        resolved = true;
        clearTimeout(safariFallback);
        clearInterval(safariResumeCheck);
        resolve(played && generation === this._speakGeneration);
      };

      utt.onend = () => done(true);
      utt.onerror = () => done(false);

      // Safari bug: speechSynthesis.onend can silently never fire, stalling
      // the whole playback chain. Resolve after a generous time limit based
      // on text length so the app always continues.
      const estimatedMs = Math.max(1500, Math.ceil(text.length * 80 / rate)) + 800;
      const safariFallback = setTimeout(() => {
        done(false);
        if (generation === this._speakGeneration) onTimeout?.();
      }, estimatedMs);

      // Safari iOS: synthesis silently pauses when the page loses focus or
      // another audio event fires. Poll and resume so sounds keep playing.
      const safariResumeCheck = setInterval(() => {
        if (resolved) { clearInterval(safariResumeCheck); return; }
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
      }, 250);

      // Onset guard: speaking immediately after cancel() clips the first
      // consonant on Chrome/Android — fatal for First Sound, where that
      // consonant IS the question. A short gap lets the engine settle.
      setTimeout(() => {
        // Superseded during the guard (a new utterance, or a teardown that
        // called cancelSpeech). Starting now would talk over whatever screen
        // the child is on, and nothing would be left to cancel it.
        if (generation !== this._speakGeneration) { done(); return; }
        try { speechSynthesis.speak(utt); } catch { done(false); }
      }, preDelayMs);
    });
  }

  /** @private — fetch and decode an MP3 into AudioBuffer */
  async _loadBuffer(url) {
    const ctx = this._ensureCtx();
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
    const arrayBuffer = await response.arrayBuffer();
    try {
      return await ctx.decodeAudioData(arrayBuffer);
    } catch (err) {
      devWarn(`Failed to decode audio ${url}:`, err.message);
      throw err;
    }
  }

  /** @private — play an AudioBuffer */
  _playBuffer(buffer, gainValue = 0.8) {
    return new Promise((resolve) => {
      const ctx = this._ensureCtx();
      const source = ctx.createBufferSource();
      const gain   = ctx.createGain();
      source.buffer = buffer;
      gain.gain.value = gainValue;
      source.connect(gain);
      gain.connect(ctx.destination);
      source.onended = () => resolve();
      source.start(0);
    });
  }

  /** @private — synthesize a simple tone */
  _playTone(ctx, frequency, gain = 0.1, type = 'sine', duration = 0.15) {
    const osc  = ctx.createOscillator();
    const vol  = ctx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    vol.gain.setValueAtTime(gain, ctx.currentTime);
    vol.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(vol);
    vol.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  }

  /** @private */
  _delay(ms) {
    return new Promise(r => setTimeout(r, ms));
  }

  /**
   * Preload phoneme MP3s for a word (non-blocking, best-effort).
   * Call this when a word is displayed so audio is ready.
   */
  preloadWord(wordData) {
    // Some modes (e.g. Clap the Syllables) play words from a phonological
    // pool that carries no grapheme breakdown — nothing to preload.
    if (!Array.isArray(wordData?.graphemes)) return;
    for (let i = 0; i < wordData.graphemes.length; i++) {
      const grapheme = wordData.graphemes[i];
      const type     = wordData.types[i];
      let key = grapheme.toLowerCase();
      if (type === 'lv') key = `long_${grapheme.toLowerCase()}`;
      if (type === 'soft_c') key = 'soft_c';
      if (type === 'soft_g') key = 'soft_g';
      if (type === 'dp') {
        const dipMap = { oy: 'oi', ou: 'ow', au: 'aw' };
        key = dipMap[grapheme.toLowerCase()] ?? grapheme.toLowerCase();
      }
      if (type === 'se' || this._buffers.has(key)) continue;
      const filename = PHONEME_FILES[key];
      if (filename) {
        this._loadBuffer(`${PHONEME_PATH}${filename}.mp3`)
          .then(buf => this._buffers.set(key, buf))
          .catch(err => devWarn(`Preload failed for "${key}":`, err.message));
      }
    }
  }
}

export const audio = new AudioManager();
