/**
 * PhonicsQuest — creatures for the new-word check.
 *
 * Each creature has a made-up name the child has never seen. The child
 * meets it several times in a short story they read themselves and spells
 * it once, then days later spells it again and picks it out of three. That
 * tells the adult whether reading and spelling a new word a few times is
 * enough for this child to store its spelling (Share's self-teaching idea; Share 1999, 2004; Cunningham
 * 2006). It is a practice check, not a diagnosis.
 *
 * Rules every entry follows (the tests hold them):
 *   - the name appears 4 to 6 times in the story (Share 1999 used 4–6);
 *   - every other story word is readable at the entry's story phase, or is
 *     one of NEW_WORD_HEART_WORDS;
 *   - `soundAlike` is a different spelling of the same sounds (the
 *     homophone foil), and `lookAlike` changes or moves one letter so it
 *     looks close but sounds different (the visual foil);
 *   - the name is never spoken by the app. Hearing it would let a child
 *     pass on sound alone, and a computer voice reads made-up words badly.
 *   - `practise` names two real words from the story for the two-way round.
 *
 * Names and stories are original to PhonicsQuest.
 */

/** Tricky words a story may use at any phase. */
export const NEW_WORD_HEART_WORDS = Object.freeze([
  'the', 'a', 'is', 'to', 'i', 'he', 'she', 'we', 'has', 'his', 'was',
  'said', 'of', 'my', 'you', 'are', 'do', 'no', 'so', 'be', 'me', 'go',
]);

/**
 * Which story phase a child's lesson phase reads at. Children below phase 2
 * still read CVC words with help, so they start on the first band.
 * @type {Readonly<Record<number, string>>}
 */
export const LESSON_PHASE_TO_STORY_PHASE = Object.freeze({
  1: 'short-ou',
  2: 'short-ou',
  3: 'short-ou',
  4: 'short-digraphs',
  5: 'short-digraphs',
  6: 'long-u',
  7: 'digraphs',
  8: 'diphthongs',
  9: 'advanced-vowel',
  10: 'bridge',
});

/**
 * @typedef {object} NewWordCreature
 * @property {string} id
 * @property {string} name        the made-up word, capitalised
 * @property {string} soundAlike  same sounds, other spelling
 * @property {string} lookAlike   close in print, different sounds
 * @property {string} storyPhase  STORY_PHASES id the story is written for
 * @property {string} picture     emoji shown beside the story
 * @property {string} who         how the check question names it, e.g. "the bug"
 * @property {string[]} story     sentences, in order
 * @property {[string, string]} practise  two real story words for the two-way round
 */

/** @type {ReadonlyArray<NewWordCreature>} */
export const NEW_WORD_CREATURES = Object.freeze([
  // ── CVC band ────────────────────────────────────────────────────────────
  {
    id: 'kaz',
    name: 'Kaz',
    soundAlike: 'Caz',
    lookAlike: 'Kaf',
    storyPhase: 'short-ou',
    picture: '🐞',
    who: 'the red bug',
    story: [
      'Kaz is a big red bug.',
      'Kaz can hop on a log.',
      'Kaz had a nap in the sun.',
      'I fed Kaz a nut.',
      'Kaz is fun!',
    ],
    practise: ['bug', 'nut'],
  },
  {
    id: 'kov',
    name: 'Kov',
    soundAlike: 'Cov',
    lookAlike: 'Kog',
    storyPhase: 'short-ou',
    picture: '🐶',
    who: 'the pup',
    story: [
      'Kov is a pup.',
      'Kov sat on a red mat.',
      'Kov dug in the mud.',
      'Mum got Kov wet.',
      'Kov ran to bed.',
    ],
    practise: ['pup', 'mud'],
  },
  // ── Blends and short digraphs ───────────────────────────────────────────
  {
    id: 'plock',
    name: 'Plock',
    soundAlike: 'Plok',
    lookAlike: 'Plick',
    storyPhase: 'short-digraphs',
    picture: '🐸',
    who: 'the frog',
    story: [
      'Plock is a fat frog.',
      'Plock can jump and swim.',
      'Plock sits on a rock in the pond.',
      'Plock gets a bug. Snap!',
      'Plock is glad.',
    ],
    practise: ['frog', 'pond'],
  },
  {
    id: 'shoff',
    name: 'Shoff',
    soundAlike: 'Shof',
    lookAlike: 'Shiff',
    storyPhase: 'short-digraphs',
    picture: '🐟',
    who: 'the fish',
    story: [
      'Shoff is a fish.',
      'Shoff swims in a big tank.',
      'Shoff has a red fin.',
      'Shoff can flip and dash.',
      'Shoff is the best fish.',
    ],
    practise: ['fish', 'tank'],
  },
  // ── Long vowels ─────────────────────────────────────────────────────────
  {
    id: 'taib',
    name: 'Taib',
    soundAlike: 'Tabe',
    lookAlike: 'Tiab',
    storyPhase: 'long-u',
    picture: '🐌',
    who: 'the snail',
    story: [
      'Taib is a snail.',
      'Taib is slow on the green leaf.',
      'Taib likes the rain.',
      'When the sun is hot, Taib hides in its shell.',
      'Sleep well, Taib!',
    ],
    practise: ['snail', 'rain'],
  },
  {
    id: 'groam',
    name: 'Groam',
    soundAlike: 'Grome',
    lookAlike: 'Graom',
    storyPhase: 'long-u',
    picture: '🐐',
    who: 'the goat',
    story: [
      'Groam is a goat on a hill.',
      'Groam eats the green weeds.',
      'Groam likes to play in the rain.',
      'At night, Groam sleeps in the shed.',
      'Groam dreams of weeds.',
    ],
    practise: ['goat', 'sleeps'],
  },
  // ── R-controlled vowels and tch, dge, ph ────────────────────────────────
  {
    id: 'snirk',
    name: 'Snirk',
    soundAlike: 'Snurk',
    lookAlike: 'Snirt',
    storyPhase: 'digraphs',
    picture: '🦈',
    who: 'the shark',
    story: [
      'Snirk is a shark.',
      'Snirk swims far in the dark sea.',
      'Snirk has sharp teeth.',
      'But Snirk is not a mean shark.',
      'Snirk likes to play with the fish.',
    ],
    practise: ['shark', 'dark'],
  },
  {
    id: 'glotch',
    name: 'Glotch',
    soundAlike: 'Gloch',
    lookAlike: 'Glatch',
    storyPhase: 'digraphs',
    picture: '🐊',
    who: 'the crocodile in the ditch',
    story: [
      'Glotch is in a ditch.',
      'Glotch can snatch a fish with a big snap.',
      'Glotch sits on the edge of the bridge.',
      'Then Glotch takes a nap.',
      'Shh! Let Glotch sleep.',
    ],
    practise: ['ditch', 'bridge'],
  },
  // ── Diphthongs ──────────────────────────────────────────────────────────
  {
    id: 'floip',
    name: 'Floip',
    soundAlike: 'Floyp',
    lookAlike: 'Fliop',
    storyPhase: 'diphthongs',
    picture: '🤖',
    who: 'the toy robot',
    story: [
      'Floip is a toy robot.',
      'Floip makes a loud sound.',
      'Floip can point and count to ten.',
      'The boys and girls enjoy Floip.',
      'Floip is the best toy in town.',
    ],
    practise: ['sound', 'count'],
  },
  {
    id: 'shrout',
    name: 'Shrout',
    soundAlike: 'Shrowt',
    lookAlike: 'Shrot',
    storyPhase: 'diphthongs',
    picture: '🦉',
    who: 'the owl',
    story: [
      'Shrout is an owl.',
      'Shrout sits on a branch at night.',
      'Shrout looks down at the ground.',
      'Shrout hoots out loud.',
      'In the morning, Shrout goes to sleep.',
    ],
    practise: ['owl', 'ground'],
  },
  // ── Advanced vowels ─────────────────────────────────────────────────────
  {
    id: 'blaun',
    name: 'Blaun',
    soundAlike: 'Blawn',
    lookAlike: 'Bluan',
    storyPhase: 'advanced-vowel',
    picture: '🦌',
    who: 'the fawn',
    story: [
      'Blaun is a fawn with brown fur.',
      'Blaun plays on the lawn at dawn.',
      'Blaun is shy, so Blaun hides near a tree.',
      'A bear stomps by, but Blaun stays still.',
      'Blaun is safe.',
    ],
    practise: ['lawn', 'bear'],
  },
  // ── Bridge: two syllables ───────────────────────────────────────────────
  {
    id: 'fendle',
    name: 'Fendle',
    soundAlike: 'Fendel',
    lookAlike: 'Fenlde',
    storyPhase: 'bridge',
    picture: '🐲',
    who: 'the little dragon',
    story: [
      'Fendle is a little dragon.',
      'Fendle cannot fly yet, but Fendle can jump.',
      'Fendle is in a castle on a hill.',
      'Every morning, Fendle tries and tries.',
      'Soon, Fendle will fly over the forest.',
    ],
    practise: ['dragon', 'forest'],
  },
]);

/**
 * The made-up names, lowercased, for checks that must never speak them.
 * @type {ReadonlySet<string>}
 */
export const NEW_WORD_NAMES = new Set(
  NEW_WORD_CREATURES.flatMap((c) => [c.name, c.soundAlike, c.lookAlike].map((w) => w.toLowerCase())),
);
