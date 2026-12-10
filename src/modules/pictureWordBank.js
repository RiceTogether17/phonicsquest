/**
 * PhonicsQuest — the "Picture words" stage of the pre-reading sound games.
 *
 * The words themselves live in data/pictureWords.js, which is loaded only
 * when a picture-words game starts (loadPictureWords in modes/nameItFirst.js),
 * so they add nothing to app start-up. Until then `getPictureWords()` is
 * empty.
 */

/** The stage key, used where a curriculum stage would put its group. */
export const PICTURE_GROUP = 'picture-words';

/** The pre-reading sound games that offer the Picture words stage. */
export const PICTURE_WORD_MODES = new Set([
  'first',
  'last',
  'middle',
  'oralBlend',
  'soundCount',
  'oralSegment',
  'oddOneOut',
  'train',
]);

let bank = [];

/** The picture words, or [] before they have loaded. */
export function getPictureWords() {
  return bank;
}

/** Called once by the loader in modes/nameItFirst.js. */
export function setPictureWords(words) {
  bank = words;
}

/**
 * The words a round's other cards come from: the word's own stage. Picture
 * words take theirs from the picture bank, every other word from its group
 * in the main word bank.
 *
 * @param {{group?: string}} word
 * @param {Array<{group?: string}>} allWords  the main word bank
 */
export function sameStageWords(word, allWords) {
  if (word?.group === PICTURE_GROUP) return bank;
  return allWords.filter((w) => w.group === word?.group);
}
