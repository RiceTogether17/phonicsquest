/**
 * PhonicsQuest — the sound map of a word.
 *
 * For any word, line up each group of letters with the sound it makes:
 *
 *     p    o    ti    o    n
 *    /p/  /ō/  /sh/  /ə/  /n/        po · tion        6 letters, 5 sounds
 *
 * The word bank stores "potion" as p · o · tion, with "tion" as one chunk.
 * That is right for blending, where the chunk is played as one unit, and it
 * hides two things a reader needs: that the "ti" is saying /sh/, and that
 * the "o" in it is the weak vowel /ə/. The sound map opens the chunk up.
 *
 * Why this is worth showing (see the self-teaching notes in the PR):
 * a word is stored for fast reading when its letters are linked to its
 * sounds (orthographic mapping, Ehri 2014), and older children learn longer
 * words better when shown how each syllable's letters map to its sounds
 * (Bhattacharya & Ehri 2004). Showing letters and sounds together is also
 * how a teacher maps a word on the board, in both directions.
 *
 * Weak vowels: the map marks /ə/ as weak, but marking must not ask for it.
 * A Singapore English speaker often says a full vowel there ("po-shon"),
 * which is a fair reading — see accentFair.js.
 *
 * Pure: no DOM, no store. `renderSoundMap` returns markup for the caller.
 */

import { WORDS, phonemeNotation, splitBlend, soundKeyNotation } from '../data/words.js';
import { graphemeSounds } from './phonemeColors.js';
import { deriveGraphemes } from './deriveGraphemes.js';
import { SOUND_CHOICES, otherSpellings, isNextLayer } from '../data/codeLayers.js';
import { html } from '../utils/html.js';

/**
 * @typedef {Object} SoundPart
 * @property {string} letters       the letters, as written in the word
 * @property {string[]} sounds      sounds they make, [] when silent
 * @property {'sound'|'silent'|'weak'|'heart'} kind
 * @property {boolean} [morph]      starts a word part (a suffix, or the
 *   base after a prefix), where a syllable break should fall
 */

/**
 * @typedef {Object} SoundMap
 * @property {string} word
 * @property {SoundPart[]} parts
 * @property {string[]} syllables
 * @property {number} letterCount
 * @property {number} soundCount
 * @property {Array<{letters:string, sound:string, usual:string, example:string}>} nextLayer
 *   parts spelled beyond the basic code ("ti" for /sh/), with the usual
 *   spelling of that sound, for a "this is new code" note
 */

const BY_WORD = (() => {
  const map = new Map();
  for (const w of WORDS) {
    const key = String(w.word || '').toLowerCase();
    if (key && !map.has(key)) map.set(key, w);
  }
  return map;
})();

/** Long vowel spellings, by the sound they make. */
const LONG = Object.freeze({
  a: '/ā/',
  ai: '/ā/',
  ay: '/ā/',
  eigh: '/ā/',
  ey: '/ā/',
  e: '/ē/',
  ee: '/ē/',
  ea: '/ē/',
  i: '/ī/',
  igh: '/ī/',
  ie: '/ī/',
  o: '/ō/',
  oa: '/ō/',
  oe: '/ō/',
  ow: '/ō/',
  u: '/ū/',
  ue: '/oo/',
  ew: '/oo/',
  oo: '/oo/',
  ui: '/oo/',
});

const SHORT = Object.freeze({
  a: '/a/',
  e: '/e/',
  i: '/i/',
  o: '/o/',
  u: '/u/',
  oo: '/oo/',
  ea: '/e/',
  y: '/i/',
});

const RCONTROLLED = Object.freeze({
  ar: '/ar/',
  or: '/or/',
  ore: '/or/',
  er: '/er/',
  ir: '/er/',
  ur: '/er/',
  air: '/air/',
  are: '/air/',
  ear: '/ear/',
  eer: '/ear/',
  ere: '/ear/',
});

const DIPHTHONG = Object.freeze({
  oi: '/oi/',
  oy: '/oi/',
  ou: '/ow/',
  ow: '/ow/',
  aw: '/aw/',
  au: '/aw/',
});

const WEAK = '/ə/';

/**
 * Chunks the word bank keeps whole, opened up letter by letter.
 * [letters, sound(s), kind?]. `le` is two sounds from two letters, in the
 * other order: the weak vowel comes before the l.
 */
const CHUNKS = Object.freeze({
  tion: [
    ['ti', '/sh/'],
    ['o', WEAK, 'weak'],
    ['n', '/n/'],
  ],
  cian: [
    ['ci', '/sh/'],
    ['a', WEAK, 'weak'],
    ['n', '/n/'],
  ],
  ture: [
    ['t', '/ch/'],
    ['ure', WEAK, 'weak'],
  ],
  able: [
    ['a', WEAK, 'weak'],
    ['b', '/b/'],
    ['le', [WEAK, '/l/'], 'weak'],
  ],
  ible: [
    ['i', WEAK, 'weak'],
    ['b', '/b/'],
    ['le', [WEAK, '/l/'], 'weak'],
  ],
  ble: [
    ['b', '/b/'],
    ['le', [WEAK, '/l/'], 'weak'],
  ],
  le: [['le', [WEAK, '/l/'], 'weak']],
  ing: [
    ['i', '/i/'],
    ['ng', '/ng/'],
  ],
  est: [
    ['e', '/e/'],
    ['s', '/s/'],
    ['t', '/t/'],
  ],
  ly: [
    ['l', '/l/'],
    ['y', '/ē/'],
  ],
  ful: [
    ['f', '/f/'],
    ['u', WEAK, 'weak'],
    ['l', '/l/'],
  ],
  less: [
    ['l', '/l/'],
    ['e', '/e/'],
    ['ss', '/s/'],
  ],
  ment: [
    ['m', '/m/'],
    ['e', WEAK, 'weak'],
    ['n', '/n/'],
    ['t', '/t/'],
  ],
  ness: [
    ['n', '/n/'],
    ['e', WEAK, 'weak'],
    ['ss', '/s/'],
  ],
  un: [
    ['u', '/u/'],
    ['n', '/n/'],
  ],
  re: [
    ['r', '/r/'],
    ['e', '/ē/'],
  ],
  pre: [
    ['p', '/p/'],
    ['r', '/r/'],
    ['e', '/ē/'],
  ],
  dis: [
    ['d', '/d/'],
    ['i', '/i/'],
    ['s', '/s/'],
  ],
  mis: [
    ['m', '/m/'],
    ['i', '/i/'],
    ['s', '/s/'],
  ],
  in: [
    ['i', '/i/'],
    ['n', '/n/'],
  ],
  im: [
    ['i', '/i/'],
    ['m', '/m/'],
  ],
});

/**
 * Whole-word maps for words whose letters mislead and which neither the
 * bank nor the rules above get right. "letters:sound", where sound "-" is
 * silent, "ə" is the weak vowel, "a+b" is two sounds, and a bare letter is
 * its own consonant sound. Syllables follow after a "|".
 *
 * Kept short on purpose: these are the words a P1 to P3 reader meets in
 * stories and festivals and asks about, not a dictionary.
 */
const WORD_MAPS = Object.freeze({
  christmas: 'ch:k r i:i s t:- m a:ə s | christ-mas',
  school: 's ch:k oo:oo l | school',
  chorus: 'ch:k o:or r u:ə s | cho-rus',
  echo: 'e:e ch:k o:ō | ech-o',
  stomach: 's t o:u m a:ə ch:k | stom-ach',
  castle: 'c:k a:ar s t:- le:ə+l | cas-tle',
  listen: 'l i:i s t:- e:ə n | lis-ten',
  whistle: 'wh:w i:i s t:- le:ə+l | whis-tle',
  often: 'o:o f t:- e:ə n | of-ten',
  special: 's p e:e ci:sh a:ə l | spe-cial',
  chef: 'ch:sh e:e f | chef',
  machine: 'm a:ə ch:sh i:ē n e:- | ma-chine',
  science: 'sc:s i:ī e:ə n ce:s | sci-ence',
  // The bank's whole-word sound overrides (PHONEME_OVERRIDES in words.js),
  // so the map never contradicts the word's printed sounds or its audio.
  know: 'k:- n ow:ō | know',
  because: 'b e:i c:k au:aw s:z e:- | be-cause',
  enough: 'e:i n ou:u gh:f | e-nough',
  should: 'sh ou:oo l:- d | should',
  could: 'c:k ou:oo l:- d | could',
  would: 'w ou:oo l:- d | would',
  their: 'th:th_voiced eir:air | their',
  said: 's ai:e d | said',
  come: 'c:k o:u m e:- | come',
  some: 's o:u m e:- | some',
});

/** Sounds that are consonants; anything else in a part makes it a vowel part. */
const CONSONANT_SOUNDS = new Set(
  [
    'b',
    'ch',
    'd',
    'f',
    'g',
    'h',
    'j',
    'k',
    'kw',
    'l',
    'm',
    'n',
    'ng',
    'p',
    'r',
    's',
    'sh',
    't',
    'th',
    'th_voiced',
    'v',
    'w',
    'y',
    'z',
    'zh',
  ].map((s) => `/${s}/`),
);

const SHORT_VOWEL_SOUNDS = new Set(['/a/', '/e/', '/i/', '/o/', '/u/']);

/** @param {string} sound */
const isConsonantSound = (sound) => CONSONANT_SOUNDS.has(sound);

/** @param {SoundPart} part */
const isVowelPart = (part) =>
  part.kind !== 'silent' && part.sounds.some((s) => !isConsonantSound(s));

/**
 * @param {string} letters
 * @param {string|string[]} sound
 * @param {SoundPart['kind']} [kind]
 * @returns {SoundPart}
 */
function part(letters, sound, kind) {
  const sounds = Array.isArray(sound) ? sound : sound ? [sound] : [];
  const k = kind ?? (sounds.length === 0 ? 'silent' : sounds.includes(WEAK) ? 'weak' : 'sound');
  return { letters, sounds, kind: k };
}

/** Parse a WORD_MAPS line. @returns {{parts: SoundPart[], syllables: string[]}} */
function parseWordMap(line) {
  const [body, syl = ''] = line.split('|').map((s) => s.trim());
  const parts = body.split(/\s+/).map((tok) => {
    const [letters, raw] = tok.includes(':') ? tok.split(':') : [tok, null];
    if (raw === '-') return part(letters, [], 'silent');
    if (raw === null) return part(letters, `/${letters}/`);
    const sounds = raw.split('+').map((s) => `/${s}/`);
    return part(letters, sounds);
  });
  return { parts, syllables: syl ? syl.split('-') : [] };
}

/**
 * The sound(s) of one grapheme as the word bank types it.
 * @returns {SoundPart[]}
 */
function partsForGrapheme(g, type, category, word, prevSound, prevLetter) {
  const letters = g.replace(/^-/, '');
  const lower = letters.toLowerCase();

  if (category === 'silent' || type === 'se') return [part(letters, [], 'silent')];

  // Chunks: suffixes, prefixes and the -tion family, wherever they sit.
  if (lower === 'sion') {
    const sound = /[aeiou]/.test(prevLetter || '') ? '/zh/' : '/sh/';
    return [
      part(letters.slice(0, 2), sound),
      part(letters[2], WEAK, 'weak'),
      part(letters[3], '/n/'),
    ];
  }
  if (lower === 'ed' && (type === 'sf' || g.startsWith('-'))) {
    if (prevSound === '/t/' || prevSound === '/d/') {
      return [part(letters[0], '/i/'), part(letters[1], '/d/')];
    }
    const voiceless = ['/p/', '/k/', '/f/', '/s/', '/sh/', '/ch/', '/th/'].includes(prevSound);
    return [part(letters, voiceless ? '/t/' : '/d/')];
  }
  if ((type === 'sf' || type === 'p' || lower === 'tion') && CHUNKS[lower]) {
    let i = 0;
    return CHUNKS[lower].map(([l, sound, kind]) => {
      const piece = letters.slice(i, i + l.length);
      i += l.length;
      return part(piece, sound, /** @type {any} */ (kind));
    });
  }

  // A blend tile is one sound per letter, with sh/th/ch kept whole.
  if (type === 'bl') {
    let i = 0;
    return splitBlend(letters).map((piece) => {
      const out = letters.slice(i, i + piece.length);
      i += piece.length;
      if (lower === 'nk' && piece === 'n') return part(out, '/ng/');
      return part(out, phonemeNotation(piece.toLowerCase(), 'c', word));
    });
  }

  if (lower === 'sc') return [part(letters, '/s/')];
  if (lower === 'qu') return [part(letters, ['/k/', '/w/'])];
  if (lower === 'x') return [part(letters, ['/k/', '/s/'])];

  if (category === 'schwa') return [part(letters, WEAK, 'weak')];

  let sound;
  if (type === 'lv') {
    sound = LONG[lower] ?? null;
    if (lower === 'y') sound = word.length > 3 && /[aeiou]/.test(word.slice(0, -1)) ? '/ē/' : '/ī/';
  } else if (type === 'sv') sound = SHORT[lower] ?? null;
  else if (type === 'rc') sound = RCONTROLLED[lower] ?? null;
  else if (type === 'dp') sound = DIPHTHONG[lower] ?? null;

  const sounds = sound ? [sound] : phonemeNotation(lower, type, word);
  return [part(letters, sounds, category === 'heart' ? 'heart' : undefined)];
}

/**
 * Split parts into syllables at vowel boundaries.
 *
 *   one consonant between vowels: after a short vowel it closes the first
 *     syllable (cam·el, pock·et), after any other vowel it opens the next
 *     (po·tion, ro·bot, ta·ble)
 *   a doubled consonant splits between its letters (lit·tle, rab·bit)
 *   two or more: split after the first (chil·dren, ham·ster, Christ·mas),
 *     except before a consonant + le ending (puz·zle is doubled; tum·ble)
 *   silent letters stay with the sound before them
 *   a word part boundary comes first: help·ing, cold·est, kind·ness
 *
 * @param {SoundPart[]} parts
 * @returns {string[]}
 */
export function syllablesFromParts(parts) {
  // Glue each silent part onto the part before it.
  /** @type {Array<{letters:string, vowel:boolean, short:boolean, le:boolean, double:boolean, morph:boolean}>} */
  const units = [];
  for (const p of parts) {
    if (p.kind === 'silent' && units.length) {
      units[units.length - 1].letters += p.letters;
      continue;
    }
    const lower = p.letters.toLowerCase();
    units.push({
      letters: p.letters,
      vowel: isVowelPart(p),
      short: p.sounds.length === 1 && SHORT_VOWEL_SOUNDS.has(p.sounds[0]),
      le: lower === 'le',
      double: lower.length === 2 && lower[0] === lower[1] && !/[aeiou]/.test(lower[0]),
      morph: !!p.morph,
    });
  }
  const vowelAt = units.map((u, i) => (u.vowel ? i : -1)).filter((i) => i >= 0);
  if (vowelAt.length <= 1) return [units.map((u) => u.letters).join('')];

  // cut[i] = number of letters from units[i] that stay on the left.
  /** @type {Array<{unit:number, keep:number}>} */
  const cuts = [];
  for (let v = 0; v < vowelAt.length - 1; v++) {
    const a = vowelAt[v];
    const b = vowelAt[v + 1];
    const between = b - a - 1;
    // A word part boundary wins: help·ing, rest·ed, kind·ness, un·plug.
    let morphAt = -1;
    for (let k = a + 1; k <= b; k++) if (units[k].morph) morphAt = k;
    if (morphAt > 0) {
      cuts.push({ unit: morphAt - 1, keep: units[morphAt - 1].letters.length });
    } else if (between === 0) {
      cuts.push({ unit: a, keep: units[a].letters.length });
    } else if (between === 1) {
      const c = units[a + 1];
      if (c.double) cuts.push({ unit: a + 1, keep: 1 });
      else if (units[b].le || !units[a].short)
        cuts.push({ unit: a, keep: units[a].letters.length });
      else cuts.push({ unit: a + 1, keep: c.letters.length });
    } else if (units[b].le) {
      cuts.push({ unit: b - 2, keep: units[b - 2].letters.length });
    } else {
      cuts.push({ unit: a + 1, keep: units[a + 1].letters.length });
    }
  }

  const out = [];
  let current = '';
  units.forEach((u, i) => {
    const cut = cuts.find((c) => c.unit === i);
    if (!cut) {
      current += u.letters;
      return;
    }
    current += u.letters.slice(0, cut.keep);
    out.push(current);
    current = u.letters.slice(cut.keep);
  });
  if (current) out.push(current);
  return out.filter(Boolean);
}

/** Re-case override letters to match how the word was written. */
function applyCase(parts, rawWord) {
  let i = 0;
  return parts.map((p) => {
    const letters = rawWord.slice(i, i + p.letters.length);
    i += p.letters.length;
    return { ...p, letters: letters || p.letters };
  });
}

/**
 * The sound map of a word.
 *
 * @param {string} rawWord
 * @param {{graphemes?: string[], types?: string[], phonemeKeys?: Record<number, string>}} [data] curated tiles,
 *   when the caller already has them; otherwise the bank, then a derived split
 * @returns {SoundMap|null} null when the word cannot be split
 */
export function soundMap(rawWord, data = {}) {
  const shown = String(rawWord ?? '').replace(/[^A-Za-z]/g, '');
  const word = shown.toLowerCase();
  if (!word) return null;

  /** @type {SoundPart[]} */
  let parts;
  /** @type {string[]} */
  let syllables;

  if (WORD_MAPS[word]) {
    const parsed = parseWordMap(WORD_MAPS[word]);
    parts = applyCase(parsed.parts, shown);
    syllables = applyCase(
      parsed.syllables.map((s) => part(s, [])),
      shown,
    ).map((p) => p.letters);
  } else {
    const entry = BY_WORD.get(word);
    const graphemes = data.graphemes ?? entry?.graphemes ?? deriveGraphemes(word)?.graphemes;
    const types = data.types ?? entry?.types ?? deriveGraphemes(word)?.types;
    if (!graphemes?.length || !types?.length) return null;

    // A per-word sound override names the recording the tile really plays
    // (the u in "bush", the s in "nose"); the map must say the same. Only
    // trust the bank's overrides when its tiles are the ones being mapped.
    const sameTiles =
      entry &&
      entry.graphemes?.length === graphemes.length &&
      entry.graphemes.every((g, i) => g === graphemes[i]);
    const keys = data.phonemeKeys ?? (sameTiles ? entry.phonemeKeys : undefined);
    const categories = graphemeSounds(word, graphemes, types);
    parts = [];
    let at = 0;
    graphemes.forEach((g, i) => {
      const prev = parts[parts.length - 1];
      const prevSound = prev?.sounds[prev.sounds.length - 1];
      const prevLetter = word[at - 1];
      const made = keys?.[i]
        ? [part(g.replace(/^-/, ''), soundKeyNotation(keys[i]))]
        : partsForGrapheme(g, types[i], categories[i], word, prevSound, prevLetter);
      // A suffix starts a new word part, and so does the base after a prefix.
      if (made.length && i > 0 && (types[i] === 'sf' || types[i - 1] === 'p')) made[0].morph = true;
      parts.push(...made);
      at += g.replace(/^-/, '').length;
    });
    // Consonant-le (lit-tle, ta-ble): the bank often tiles it as l + silent
    // e, which hides the weak vowel and the syllable. Show it as one "le".
    const n = parts.length;
    if (
      n >= 3 &&
      /[^aeiou]le$/.test(word) &&
      parts[n - 1].letters.toLowerCase() === 'e' &&
      parts[n - 1].kind === 'silent' &&
      parts[n - 2].letters.toLowerCase() === 'l'
    ) {
      parts.splice(n - 2, 2, part('le', [WEAK, '/l/'], 'weak'));
    }
    parts = applyCase(parts, shown);
    const curated = entry?.syllableBreakdown;
    syllables =
      typeof curated === 'string' && curated.includes('-')
        ? applyCase(
            curated.split('-').map((s) => part(s, [])),
            shown,
          ).map((p) => p.letters)
        : syllablesFromParts(parts);
  }

  if (!syllables.length) syllables = syllablesFromParts(parts);

  const nextLayer = [];
  for (const p of parts) {
    // Weak vowels and single open-syllable vowels ("a" in "station") are
    // everywhere in longer words; flagging them would bury the note that
    // matters. The note is for spellings a basic-code reader misreads.
    if (p.sounds.length !== 1 || p.kind === 'weak') continue;
    const sound = p.sounds[0];
    if (p.letters.length < 2 && !isConsonantSound(sound)) continue;
    const spelling = p.letters.toLowerCase();
    if (!isNextLayer(sound, spelling)) continue;
    const usual = SOUND_CHOICES[sound]?.[0];
    const self = SOUND_CHOICES[sound]?.find((c) => c.spelling === spelling);
    if (usual && self) {
      nextLayer.push({ letters: p.letters, sound, usual: usual.spelling, example: self.example });
    }
  }

  return {
    word: shown,
    parts,
    syllables,
    letterCount: word.length,
    soundCount: parts.reduce((n, p) => n + p.sounds.length, 0),
    nextLayer,
  };
}

/**
 * Markup for a sound map: letters over sounds, the syllable line, the
 * counts, and a note for any spelling beyond the basic code. Every value is
 * escaped. Shape is carried by text and borders, not colour, so it prints
 * and reads the same in black and white.
 *
 * @param {SoundMap|null} map
 * @returns {string}
 */
export function renderSoundMap(map) {
  if (!map) return '';
  return String(_soundMapMarkup(map));
}

/**
 * How a sound is printed for a child. Voiced th is kept apart internally
 * (it plays a different recording) but is written /th/, as the lessons do.
 * @param {string[]} sounds
 */
const shownSounds = (sounds) => sounds.map((s) => (s === '/th_voiced/' ? '/th/' : s)).join(' ');

/** @param {SoundMap} map */
function _soundMapMarkup(map) {
  const cells = map.parts.map((p) => {
    const label =
      p.kind === 'silent' ? 'silent' : shownSounds(p.sounds) + (p.kind === 'weak' ? ' weak' : '');
    return html`<li class="sm-part sm-part--${p.kind}" aria-label="${p.letters}: ${label}">
      <span class="sm-letters">${p.letters}</span>
      <span class="sm-sound">${p.kind === 'silent' ? '—' : shownSounds(p.sounds)}</span>
    </li>`;
  });
  const notes = map.nextLayer.map((n) => {
    const others = otherSpellings(n.sound, n.letters.toLowerCase(), { limit: 2 })
      .filter((c) => c.spelling !== n.usual)
      .map((c) => c.spelling);
    const also = others.length ? ` Other spellings: ${n.usual}, ${others.join(', ')}.` : '';
    return html`<li>"${n.letters}" says ${n.sound} here. The usual spelling is "${n.usual}".${also}</li>`;
  });
  const weak = map.parts.some((p) => p.kind === 'weak');
  return html`
    <div class="sound-map" data-word="${map.word}">
      <ol class="sm-parts" aria-label="Letters and the sounds they make">${cells}</ol>
      <p class="sm-syllables">
        <span class="sm-label">Syllables:</span> ${map.syllables.join(' · ')}
      </p>
      <p class="sm-counts">${map.letterCount} letters, ${map.soundCount} sounds</p>
      ${
        weak
          ? html`<p class="sm-note">ə is a weak vowel, a quick "uh". Saying the full vowel is fine too.</p>`
          : ''
      }
      ${notes.length ? html`<ul class="sm-next">${notes}</ul>` : ''}
    </div>
  `;
}
