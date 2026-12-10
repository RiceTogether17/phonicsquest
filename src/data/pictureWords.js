/**
 * PhonicsQuest — Picture words for the pre-reading sound games
 *
 * The sound games ask a child to hear the sounds in a word they are shown
 * as a picture. That only works when the child knows what the picture is
 * called: a child who calls 🐶 "puppy" cannot find the /d/ of "dog". The
 * reading word bank was built for decoding, so many of its pictures show
 * something near the word rather than the word itself (😭 for "sob"),
 * and some words are ones a young child or a child new to English would
 * not know.
 *
 * This bank is everyday things a young child can name, each with a picture
 * that can only be that thing. It feeds the always-open "Picture words"
 * stage of the pre-reading sound games and their "Name it first" warm-up.
 *
 * Rules every entry keeps (tests/pictureWords.test.js checks them):
 *   - one syllable, so counting and blending games get the sounds right;
 *   - the first sound is a consonant, a two-letter consonant sound or a
 *     short vowel (never a long vowel or x);
 *   - every tile has a recorded sound;
 *   - no two entries share a picture.
 *
 * `say` is how the warm-up names a picture when "This is a …" would be
 * wrong English ("This is milk.", "These are chips.").
 *
 * Kept out of the main word bank on purpose: these are not reading words,
 * and this file loads only when a picture-words game starts.
 */

/** @type {Array<{id:string, word:string, emoji:string, graphemes:string[], types:string[], say?:string}>} */
const ENTRIES = [
  { id: 'pic-ant', word: 'ant', emoji: '🐜', graphemes: ['a', 'nt'], types: ['sv', 'bl'] },
  { id: 'pic-axe', word: 'axe', emoji: '🪓', graphemes: ['a', 'x', 'e'], types: ['sv', 'c', 'se'] },
  { id: 'pic-bag', word: 'bag', emoji: '👜', graphemes: ['b', 'a', 'g'], types: ['c', 'sv', 'c'] },
  { id: 'pic-bat', word: 'bat', emoji: '🦇', graphemes: ['b', 'a', 't'], types: ['c', 'sv', 'c'] },
  { id: 'pic-bed', word: 'bed', emoji: '🛏️', graphemes: ['b', 'e', 'd'], types: ['c', 'sv', 'c'] },
  { id: 'pic-bee', word: 'bee', emoji: '🐝', graphemes: ['b', 'ee'], types: ['c', 'lv'] },
  { id: 'pic-bell', word: 'bell', emoji: '🔔', graphemes: ['b', 'e', 'll'], types: ['c', 'sv', 'd'] },
  { id: 'pic-bike', word: 'bike', emoji: '🚲', graphemes: ['b', 'i', 'k', 'e'], types: ['c', 'lv', 'c', 'se'] },
  { id: 'pic-bird', word: 'bird', emoji: '🐦', graphemes: ['b', 'ir', 'd'], types: ['c', 'rc', 'c'] },
  { id: 'pic-boat', word: 'boat', emoji: '⛵', graphemes: ['b', 'oa', 't'], types: ['c', 'lv', 'c'] },
  { id: 'pic-bone', word: 'bone', emoji: '🦴', graphemes: ['b', 'o', 'n', 'e'], types: ['c', 'lv', 'c', 'se'] },
  { id: 'pic-bowl', word: 'bowl', emoji: '🥣', graphemes: ['b', 'ow', 'l'], types: ['c', 'lv', 'c'] },
  { id: 'pic-box', word: 'box', emoji: '📦', graphemes: ['b', 'o', 'x'], types: ['c', 'sv', 'c'] },
  { id: 'pic-boy', word: 'boy', emoji: '👦', graphemes: ['b', 'oy'], types: ['c', 'dp'] },
  { id: 'pic-bug', word: 'bug', emoji: '🐛', graphemes: ['b', 'u', 'g'], types: ['c', 'sv', 'c'] },
  { id: 'pic-bus', word: 'bus', emoji: '🚌', graphemes: ['b', 'u', 's'], types: ['c', 'sv', 'c'] },
  { id: 'pic-cake', word: 'cake', emoji: '🎂', graphemes: ['c', 'a', 'k', 'e'], types: ['c', 'lv', 'c', 'se'] },
  { id: 'pic-cap', word: 'cap', emoji: '🧢', graphemes: ['c', 'a', 'p'], types: ['c', 'sv', 'c'] },
  { id: 'pic-car', word: 'car', emoji: '🚗', graphemes: ['c', 'ar'], types: ['c', 'rc'] },
  { id: 'pic-cat', word: 'cat', emoji: '🐱', graphemes: ['c', 'a', 't'], types: ['c', 'sv', 'c'] },
  { id: 'pic-chick', word: 'chick', emoji: '🐤', graphemes: ['ch', 'i', 'ck'], types: ['d', 'sv', 'd'] },
  { id: 'pic-chips', word: 'chips', emoji: '🍟', graphemes: ['ch', 'i', 'p', 's'], types: ['d', 'sv', 'c', 'c'], say: 'These are chips.' },
  { id: 'pic-clock', word: 'clock', emoji: '⏰', graphemes: ['cl', 'o', 'ck'], types: ['bl', 'sv', 'd'] },
  { id: 'pic-cloud', word: 'cloud', emoji: '☁️', graphemes: ['cl', 'ou', 'd'], types: ['bl', 'dp', 'c'] },
  { id: 'pic-coat', word: 'coat', emoji: '🧥', graphemes: ['c', 'oa', 't'], types: ['c', 'lv', 'c'] },
  { id: 'pic-corn', word: 'corn', emoji: '🌽', graphemes: ['c', 'or', 'n'], types: ['c', 'rc', 'c'], say: 'This is corn.' },
  { id: 'pic-cow', word: 'cow', emoji: '🐄', graphemes: ['c', 'ow'], types: ['c', 'dp'] },
  { id: 'pic-crab', word: 'crab', emoji: '🦀', graphemes: ['cr', 'a', 'b'], types: ['bl', 'sv', 'c'] },
  { id: 'pic-dog', word: 'dog', emoji: '🐶', graphemes: ['d', 'o', 'g'], types: ['c', 'sv', 'c'] },
  { id: 'pic-dress', word: 'dress', emoji: '👗', graphemes: ['dr', 'e', 'ss'], types: ['bl', 'sv', 'd'] },
  { id: 'pic-drum', word: 'drum', emoji: '🥁', graphemes: ['dr', 'u', 'm'], types: ['bl', 'sv', 'c'] },
  { id: 'pic-duck', word: 'duck', emoji: '🦆', graphemes: ['d', 'u', 'ck'], types: ['c', 'sv', 'd'] },
  { id: 'pic-egg', word: 'egg', emoji: '🥚', graphemes: ['e', 'gg'], types: ['sv', 'd'] },
  { id: 'pic-elf', word: 'elf', emoji: '🧝', graphemes: ['e', 'lf'], types: ['sv', 'bl'] },
  { id: 'pic-fan', word: 'fan', emoji: '🪭', graphemes: ['f', 'a', 'n'], types: ['c', 'sv', 'c'] },
  { id: 'pic-fish', word: 'fish', emoji: '🐟', graphemes: ['f', 'i', 'sh'], types: ['c', 'sv', 'd'] },
  { id: 'pic-flag', word: 'flag', emoji: '🚩', graphemes: ['fl', 'a', 'g'], types: ['bl', 'sv', 'c'] },
  { id: 'pic-foot', word: 'foot', emoji: '🦶', graphemes: ['f', 'oo', 't'], types: ['c', 'sv', 'c'] },
  { id: 'pic-fox', word: 'fox', emoji: '🦊', graphemes: ['f', 'o', 'x'], types: ['c', 'sv', 'c'] },
  { id: 'pic-frog', word: 'frog', emoji: '🐸', graphemes: ['fr', 'o', 'g'], types: ['bl', 'sv', 'c'] },
  { id: 'pic-gift', word: 'gift', emoji: '🎁', graphemes: ['g', 'i', 'ft'], types: ['c', 'sv', 'bl'] },
  { id: 'pic-girl', word: 'girl', emoji: '👧', graphemes: ['g', 'ir', 'l'], types: ['c', 'rc', 'c'] },
  { id: 'pic-goat', word: 'goat', emoji: '🐐', graphemes: ['g', 'oa', 't'], types: ['c', 'lv', 'c'] },
  { id: 'pic-hand', word: 'hand', emoji: '✋', graphemes: ['h', 'a', 'nd'], types: ['c', 'sv', 'bl'] },
  { id: 'pic-hat', word: 'hat', emoji: '🎩', graphemes: ['h', 'a', 't'], types: ['c', 'sv', 'c'] },
  { id: 'pic-hen', word: 'hen', emoji: '🐔', graphemes: ['h', 'e', 'n'], types: ['c', 'sv', 'c'] },
  { id: 'pic-hook', word: 'hook', emoji: '🪝', graphemes: ['h', 'oo', 'k'], types: ['c', 'sv', 'c'] },
  { id: 'pic-hut', word: 'hut', emoji: '🛖', graphemes: ['h', 'u', 't'], types: ['c', 'sv', 'c'] },
  { id: 'pic-jar', word: 'jar', emoji: '🫙', graphemes: ['j', 'ar'], types: ['c', 'rc'] },
  { id: 'pic-king', word: 'king', emoji: '🤴', graphemes: ['k', 'i', 'ng'], types: ['c', 'sv', 'd'] },
  { id: 'pic-kite', word: 'kite', emoji: '🪁', graphemes: ['k', 'i', 't', 'e'], types: ['c', 'lv', 'c', 'se'] },
  { id: 'pic-leaf', word: 'leaf', emoji: '🍃', graphemes: ['l', 'ea', 'f'], types: ['c', 'lv', 'c'] },
  { id: 'pic-leg', word: 'leg', emoji: '🦵', graphemes: ['l', 'e', 'g'], types: ['c', 'sv', 'c'] },
  { id: 'pic-lips', word: 'lips', emoji: '👄', graphemes: ['l', 'i', 'p', 's'], types: ['c', 'sv', 'c', 'c'], say: 'These are lips.' },
  { id: 'pic-lock', word: 'lock', emoji: '🔒', graphemes: ['l', 'o', 'ck'], types: ['c', 'sv', 'd'] },
  { id: 'pic-log', word: 'log', emoji: '🪵', graphemes: ['l', 'o', 'g'], types: ['c', 'sv', 'c'] },
  { id: 'pic-man', word: 'man', emoji: '👨', graphemes: ['m', 'a', 'n'], types: ['c', 'sv', 'c'] },
  { id: 'pic-map', word: 'map', emoji: '🗺️', graphemes: ['m', 'a', 'p'], types: ['c', 'sv', 'c'] },
  { id: 'pic-milk', word: 'milk', emoji: '🥛', graphemes: ['m', 'i', 'lk'], types: ['c', 'sv', 'bl'], say: 'This is milk.' },
  { id: 'pic-moon', word: 'moon', emoji: '🌙', graphemes: ['m', 'oo', 'n'], types: ['c', 'lv', 'c'] },
  { id: 'pic-nest', word: 'nest', emoji: '🪺', graphemes: ['n', 'e', 'st'], types: ['c', 'sv', 'bl'] },
  { id: 'pic-nine', word: 'nine', emoji: '9️⃣', graphemes: ['n', 'i', 'n', 'e'], types: ['c', 'lv', 'c', 'se'] },
  { id: 'pic-nut', word: 'nut', emoji: '🥜', graphemes: ['n', 'u', 't'], types: ['c', 'sv', 'c'] },
  { id: 'pic-ox', word: 'ox', emoji: '🐂', graphemes: ['o', 'x'], types: ['sv', 'c'] },
  { id: 'pic-peach', word: 'peach', emoji: '🍑', graphemes: ['p', 'ea', 'ch'], types: ['c', 'lv', 'd'] },
  { id: 'pic-pen', word: 'pen', emoji: '🖊️', graphemes: ['p', 'e', 'n'], types: ['c', 'sv', 'c'] },
  { id: 'pic-pie', word: 'pie', emoji: '🥧', graphemes: ['p', 'ie'], types: ['c', 'lv'] },
  { id: 'pic-pig', word: 'pig', emoji: '🐷', graphemes: ['p', 'i', 'g'], types: ['c', 'sv', 'c'] },
  { id: 'pic-pin', word: 'pin', emoji: '📌', graphemes: ['p', 'i', 'n'], types: ['c', 'sv', 'c'] },
  { id: 'pic-rain', word: 'rain', emoji: '🌧️', graphemes: ['r', 'ai', 'n'], types: ['c', 'lv', 'c'], say: 'This is rain.' },
  { id: 'pic-rat', word: 'rat', emoji: '🐀', graphemes: ['r', 'a', 't'], types: ['c', 'sv', 'c'] },
  { id: 'pic-rice', word: 'rice', emoji: '🍚', graphemes: ['r', 'i', 'c', 'e'], types: ['c', 'lv', 'soft_c', 'se'], say: 'This is rice.' },
  { id: 'pic-ring', word: 'ring', emoji: '💍', graphemes: ['r', 'i', 'ng'], types: ['c', 'sv', 'd'] },
  { id: 'pic-rock', word: 'rock', emoji: '🪨', graphemes: ['r', 'o', 'ck'], types: ['c', 'sv', 'd'] },
  { id: 'pic-seal', word: 'seal', emoji: '🦭', graphemes: ['s', 'ea', 'l'], types: ['c', 'lv', 'c'] },
  { id: 'pic-shark', word: 'shark', emoji: '🦈', graphemes: ['sh', 'ar', 'k'], types: ['d', 'rc', 'c'] },
  { id: 'pic-sheep', word: 'sheep', emoji: '🐑', graphemes: ['sh', 'ee', 'p'], types: ['d', 'lv', 'c'] },
  { id: 'pic-shell', word: 'shell', emoji: '🐚', graphemes: ['sh', 'e', 'll'], types: ['d', 'sv', 'd'] },
  { id: 'pic-ship', word: 'ship', emoji: '🚢', graphemes: ['sh', 'i', 'p'], types: ['d', 'sv', 'c'] },
  { id: 'pic-shirt', word: 'shirt', emoji: '👕', graphemes: ['sh', 'ir', 't'], types: ['d', 'rc', 'c'] },
  { id: 'pic-snail', word: 'snail', emoji: '🐌', graphemes: ['sn', 'ai', 'l'], types: ['bl', 'lv', 'c'] },
  { id: 'pic-soap', word: 'soap', emoji: '🧼', graphemes: ['s', 'oa', 'p'], types: ['c', 'lv', 'c'], say: 'This is soap.' },
  { id: 'pic-sock', word: 'sock', emoji: '🧦', graphemes: ['s', 'o', 'ck'], types: ['c', 'sv', 'd'] },
  { id: 'pic-spoon', word: 'spoon', emoji: '🥄', graphemes: ['sp', 'oo', 'n'], types: ['bl', 'lv', 'c'] },
  { id: 'pic-star', word: 'star', emoji: '⭐', graphemes: ['st', 'ar'], types: ['bl', 'rc'] },
  { id: 'pic-sun', word: 'sun', emoji: '☀️', graphemes: ['s', 'u', 'n'], types: ['c', 'sv', 'c'] },
  { id: 'pic-ten', word: 'ten', emoji: '🔟', graphemes: ['t', 'e', 'n'], types: ['c', 'sv', 'c'] },
  { id: 'pic-tent', word: 'tent', emoji: '⛺', graphemes: ['t', 'e', 'nt'], types: ['c', 'sv', 'bl'] },
  { id: 'pic-tie', word: 'tie', emoji: '👔', graphemes: ['t', 'ie'], types: ['c', 'lv'] },
  { id: 'pic-tooth', word: 'tooth', emoji: '🦷', graphemes: ['t', 'oo', 'th'], types: ['c', 'lv', 'd'] },
  { id: 'pic-train', word: 'train', emoji: '🚆', graphemes: ['tr', 'ai', 'n'], types: ['bl', 'lv', 'c'] },
  { id: 'pic-tree', word: 'tree', emoji: '🌳', graphemes: ['tr', 'ee'], types: ['bl', 'lv'] },
  { id: 'pic-truck', word: 'truck', emoji: '🚚', graphemes: ['tr', 'u', 'ck'], types: ['bl', 'sv', 'd'] },
  { id: 'pic-tub', word: 'tub', emoji: '🛁', graphemes: ['t', 'u', 'b'], types: ['c', 'sv', 'c'] },
  { id: 'pic-van', word: 'van', emoji: '🚐', graphemes: ['v', 'a', 'n'], types: ['c', 'sv', 'c'] },
  { id: 'pic-vest', word: 'vest', emoji: '🦺', graphemes: ['v', 'e', 'st'], types: ['c', 'sv', 'bl'] },
  { id: 'pic-web', word: 'web', emoji: '🕸️', graphemes: ['w', 'e', 'b'], types: ['c', 'sv', 'c'] },
  { id: 'pic-whale', word: 'whale', emoji: '🐳', graphemes: ['wh', 'a', 'l', 'e'], types: ['d', 'lv', 'c', 'se'] },
  { id: 'pic-yarn', word: 'yarn', emoji: '🧶', graphemes: ['y', 'ar', 'n'], types: ['c', 'rc', 'c'], say: 'This is yarn.' },
];

export const PICTURE_WORDS = ENTRIES.map((entry) => ({
  ...entry,
  group: 'picture-words',
  level: 1,
}));
