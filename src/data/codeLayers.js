/**
 * PhonicsQuest — the next layer of the code.
 *
 * The lessons teach the basic code: one main spelling for each sound
 * (/sh/ is "sh", /k/ is "c" or "k"). Real words soon need more. "Station"
 * spells /sh/ with "ti", "school" spells /k/ with "ch", "head" spells the
 * short e with "ea". A child who only knows the basic code reads those
 * letters as the sounds they were taught and lands on the wrong word.
 *
 * Two tables, both in order of how often a child will meet each choice,
 * most common first, so the first extra spelling shown is the one most
 * worth learning next:
 *
 *   SOUND_CHOICES     one sound, several spellings   (spelling direction)
 *   SPELLING_CHOICES  one spelling, several sounds   (reading direction)
 *
 * `layer` says how far into the code a choice sits:
 *   1  basic code, taught in the lesson phases
 *   2  the next layer: common in P1 to P3 books, not taught as its own stage
 *   3  rarer, worth naming when it comes up, not worth drilling
 *
 * Why most common first: a spelling's most frequent sound gives a child the
 * right word most often, so it is the best first try, and the rarer sounds
 * are what to try next when the first does not make a word they know
 * (the "simplicity principle", Vousden et al. 2011; Savage et al. 2020 on
 * teaching the common mapping first and the variants after). The order
 * here is a teacher's frequency judgement for P1 to P3 reading, not a
 * corpus count.
 *
 * Sounds are written the way the rest of the app writes them (see
 * soundKeyNotation in data/words.js): /ā/ with a macron for a long vowel,
 * plain /a/ for a short one, /ə/ for the weak vowel.
 */

/**
 * @typedef {Object} CodeChoice
 * @property {string} spelling   letters, with `_e` for a split vowel (a_e)
 * @property {string} example    a common word that uses it
 * @property {1|2|3} layer
 */

/** @type {Readonly<Record<string, ReadonlyArray<CodeChoice>>>} */
export const SOUND_CHOICES = Object.freeze({
  '/sh/': [
    { spelling: 'sh', example: 'ship', layer: 1 },
    { spelling: 'ti', example: 'station', layer: 2 },
    { spelling: 'ci', example: 'special', layer: 2 },
    { spelling: 'ch', example: 'chef', layer: 3 },
  ],
  '/k/': [
    { spelling: 'c', example: 'cat', layer: 1 },
    { spelling: 'k', example: 'kit', layer: 1 },
    { spelling: 'ck', example: 'duck', layer: 1 },
    { spelling: 'ch', example: 'school', layer: 2 },
  ],
  '/ch/': [
    { spelling: 'ch', example: 'chin', layer: 1 },
    { spelling: 'tch', example: 'catch', layer: 1 },
    { spelling: 't', example: 'picture', layer: 2 },
  ],
  '/j/': [
    { spelling: 'j', example: 'jam', layer: 1 },
    { spelling: 'g', example: 'gem', layer: 1 },
    { spelling: 'dge', example: 'bridge', layer: 1 },
    { spelling: 'ge', example: 'cage', layer: 2 },
  ],
  '/s/': [
    { spelling: 's', example: 'sun', layer: 1 },
    { spelling: 'ss', example: 'miss', layer: 1 },
    { spelling: 'c', example: 'city', layer: 1 },
    { spelling: 'se', example: 'horse', layer: 2 },
    { spelling: 'sc', example: 'science', layer: 3 },
  ],
  '/f/': [
    { spelling: 'f', example: 'fun', layer: 1 },
    { spelling: 'ff', example: 'off', layer: 1 },
    { spelling: 'ph', example: 'phone', layer: 1 },
    { spelling: 'gh', example: 'laugh', layer: 3 },
  ],
  '/zh/': [
    { spelling: 's', example: 'treasure', layer: 2 },
    { spelling: 'si', example: 'vision', layer: 2 },
  ],
  '/ā/': [
    { spelling: 'a_e', example: 'cake', layer: 1 },
    { spelling: 'ai', example: 'rain', layer: 1 },
    { spelling: 'ay', example: 'play', layer: 1 },
    { spelling: 'a', example: 'apron', layer: 2 },
    { spelling: 'eigh', example: 'eight', layer: 2 },
    { spelling: 'ey', example: 'they', layer: 3 },
  ],
  '/ē/': [
    { spelling: 'ee', example: 'tree', layer: 1 },
    { spelling: 'ea', example: 'eat', layer: 1 },
    { spelling: 'e', example: 'he', layer: 1 },
    { spelling: 'y', example: 'happy', layer: 2 },
    { spelling: 'e_e', example: 'these', layer: 2 },
    { spelling: 'ie', example: 'chief', layer: 3 },
  ],
  '/ī/': [
    { spelling: 'i_e', example: 'kite', layer: 1 },
    { spelling: 'igh', example: 'night', layer: 1 },
    { spelling: 'y', example: 'cry', layer: 1 },
    { spelling: 'ie', example: 'pie', layer: 1 },
    { spelling: 'i', example: 'kind', layer: 2 },
  ],
  '/ō/': [
    { spelling: 'o_e', example: 'home', layer: 1 },
    { spelling: 'oa', example: 'boat', layer: 1 },
    { spelling: 'ow', example: 'snow', layer: 1 },
    { spelling: 'o', example: 'go', layer: 2 },
    { spelling: 'oe', example: 'toe', layer: 2 },
  ],
  '/oo/': [
    { spelling: 'oo', example: 'moon', layer: 1 },
    { spelling: 'ue', example: 'blue', layer: 1 },
    { spelling: 'ew', example: 'grew', layer: 1 },
    { spelling: 'ou', example: 'soup', layer: 2 },
    { spelling: 'ui', example: 'fruit', layer: 3 },
  ],
  '/e/': [
    { spelling: 'e', example: 'bed', layer: 1 },
    { spelling: 'ea', example: 'head', layer: 2 },
  ],
  '/u/': [
    { spelling: 'u', example: 'sun', layer: 1 },
    { spelling: 'o', example: 'son', layer: 2 },
    { spelling: 'ou', example: 'young', layer: 3 },
  ],
  '/o/': [
    { spelling: 'o', example: 'hot', layer: 1 },
    { spelling: 'a', example: 'was', layer: 2 },
  ],
  '/er/': [
    { spelling: 'er', example: 'her', layer: 1 },
    { spelling: 'ir', example: 'bird', layer: 1 },
    { spelling: 'ur', example: 'turn', layer: 1 },
    { spelling: 'ear', example: 'learn', layer: 2 },
    { spelling: 'or', example: 'word', layer: 2 },
  ],
  '/or/': [
    { spelling: 'or', example: 'fork', layer: 1 },
    { spelling: 'aw', example: 'saw', layer: 1 },
    { spelling: 'au', example: 'haul', layer: 1 },
    { spelling: 'ore', example: 'more', layer: 2 },
    { spelling: 'al', example: 'walk', layer: 2 },
  ],
  '/ə/': [
    { spelling: 'a', example: 'about', layer: 2 },
    { spelling: 'er', example: 'sister', layer: 2 },
    { spelling: 'o', example: 'lemon', layer: 2 },
    { spelling: 'e', example: 'taken', layer: 2 },
    { spelling: 'or', example: 'doctor', layer: 3 },
    { spelling: 'u', example: 'circus', layer: 3 },
  ],
});

/**
 * One spelling, the sounds it makes, most common first. The first entry is
 * the sound the lessons teach; the rest are what a reader tries next when
 * the first does not make a word they know.
 *
 * @type {Readonly<Record<string, ReadonlyArray<{sound: string, example: string, layer: 1|2|3}>>>}
 */
export const SPELLING_CHOICES = Object.freeze({
  a: [
    { sound: '/a/', example: 'cat', layer: 1 },
    { sound: '/ā/', example: 'apron', layer: 2 },
    { sound: '/ə/', example: 'about', layer: 2 },
    { sound: '/ar/', example: 'father', layer: 2 },
    { sound: '/o/', example: 'was', layer: 2 },
  ],
  e: [
    { sound: '/e/', example: 'bed', layer: 1 },
    { sound: '/ē/', example: 'he', layer: 1 },
    { sound: '/ə/', example: 'taken', layer: 2 },
  ],
  i: [
    { sound: '/i/', example: 'pig', layer: 1 },
    { sound: '/ī/', example: 'kind', layer: 2 },
  ],
  o: [
    { sound: '/o/', example: 'hot', layer: 1 },
    { sound: '/ō/', example: 'go', layer: 2 },
    { sound: '/ə/', example: 'lemon', layer: 2 },
    { sound: '/u/', example: 'son', layer: 2 },
    { sound: '/oo/', example: 'do', layer: 3 },
  ],
  u: [
    { sound: '/u/', example: 'sun', layer: 1 },
    { sound: '/ū/', example: 'unit', layer: 2 },
    { sound: '/oo/', example: 'put', layer: 2 },
  ],
  y: [
    { sound: '/y/', example: 'yes', layer: 1 },
    { sound: '/ē/', example: 'happy', layer: 2 },
    { sound: '/ī/', example: 'cry', layer: 1 },
    { sound: '/i/', example: 'gym', layer: 3 },
  ],
  c: [
    { sound: '/k/', example: 'cat', layer: 1 },
    { sound: '/s/', example: 'city', layer: 1 },
  ],
  g: [
    { sound: '/g/', example: 'got', layer: 1 },
    { sound: '/j/', example: 'gem', layer: 1 },
  ],
  s: [
    { sound: '/s/', example: 'sun', layer: 1 },
    { sound: '/z/', example: 'is', layer: 2 },
    { sound: '/zh/', example: 'treasure', layer: 3 },
  ],
  ch: [
    { sound: '/ch/', example: 'chin', layer: 1 },
    { sound: '/k/', example: 'school', layer: 2 },
    { sound: '/sh/', example: 'chef', layer: 3 },
  ],
  ea: [
    { sound: '/ē/', example: 'eat', layer: 1 },
    { sound: '/e/', example: 'head', layer: 2 },
    { sound: '/ā/', example: 'great', layer: 3 },
  ],
  ow: [
    { sound: '/ō/', example: 'snow', layer: 1 },
    { sound: '/ow/', example: 'cow', layer: 1 },
  ],
  oo: [
    { sound: '/oo/', example: 'moon', layer: 1 },
    { sound: '/oo/', example: 'book', layer: 1 },
  ],
  ou: [
    { sound: '/ow/', example: 'out', layer: 1 },
    { sound: '/oo/', example: 'soup', layer: 2 },
    { sound: '/u/', example: 'young', layer: 3 },
  ],
  ie: [
    { sound: '/ī/', example: 'pie', layer: 1 },
    { sound: '/ē/', example: 'chief', layer: 3 },
  ],
  ear: [
    { sound: '/ear/', example: 'hear', layer: 1 },
    { sound: '/er/', example: 'learn', layer: 2 },
    { sound: '/air/', example: 'bear', layer: 3 },
  ],
  ti: [{ sound: '/sh/', example: 'station', layer: 2 }],
  ci: [{ sound: '/sh/', example: 'special', layer: 2 }],
  x: [
    { sound: '/k/ /s/', example: 'fox', layer: 1 },
    { sound: '/g/ /z/', example: 'exam', layer: 3 },
  ],
});

/**
 * Other spellings of a sound, most common first, leaving out `spelling`.
 * @param {string} sound      e.g. '/sh/'
 * @param {string} spelling   the spelling already in front of the child
 * @param {{maxLayer?: number, limit?: number}} [opts]
 * @returns {CodeChoice[]}
 */
export function otherSpellings(sound, spelling, { maxLayer = 2, limit = 3 } = {}) {
  const list = SOUND_CHOICES[sound] ?? [];
  return list
    .filter((c) => c.spelling !== spelling && c.layer <= maxLayer)
    .slice(0, limit);
}

/**
 * Is this spelling of this sound beyond the basic code? True for "ti"
 * spelling /sh/, "ch" spelling /k/, "ea" spelling /e/: the places where a
 * child's first try from the lessons gives the wrong sound.
 * @param {string} sound
 * @param {string} spelling
 */
export function isNextLayer(sound, spelling) {
  const hit = (SOUND_CHOICES[sound] ?? []).find((c) => c.spelling === spelling);
  return !!hit && hit.layer >= 2;
}
