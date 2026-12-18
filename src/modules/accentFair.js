/**
 * PhonicsQuest — accent-fair marking of spoken words.
 *
 * A child reading in Singapore English often says "three" as "tree", "this"
 * as "dis" and "with" as "wit", and may soften the last sound of a cluster
 * ("fast" as "fas"). Those are features of the accent, not reading errors:
 * the child decoded the word and said it the way they and the adults around
 * them say it. Marking them wrong teaches a child that their accent is a
 * mistake and tells the adult a decoding problem exists where none does.
 *
 * Evidence and guidance behind the rules:
 *   - Singapore English commonly realises /θ/ as [t] and /ð/ as [d]
 *     (Deterding's descriptions of Singapore English; Deterding, Ahn &
 *     Sangster 2026 on accent features in assessment).
 *   - England's phonics screening check guidance tells markers to accept a
 *     child's regional pronunciation of a real word.
 *   - Where children's dialect differs from the teaching accent, the
 *     difference did not harm their learning of new words (Williams et al.
 *     2020), which supports accepting it rather than correcting it.
 *
 * What is NOT accepted automatically:
 *   - a changed vowel. "Ship" for "sheep" is a real decoding slip as often
 *     as it is accent, and a speech recogniser cannot tell which.
 *   - a dropped final sound. Singapore English often softens the end of a
 *     cluster ("fas" for "fast"), but "ten" for "tent" is also exactly the
 *     slip the CVCC lessons teach out of. That one stays with the adult,
 *     who can hear which it is; the adult note below says so.
 *
 * Pure: a list of spoken forms to accept, plus a matcher.
 */

/** Words whose th is voiced /ð/: a Singapore English speaker may say d. */
const VOICED_TH = new Set([
  'the',
  'this',
  'that',
  'these',
  'those',
  'they',
  'them',
  'their',
  'there',
  'then',
  'than',
  'with',
  'mother',
  'father',
  'brother',
  'other',
  'together',
  'weather',
  'feather',
  'either',
]);

/**
 * Spoken forms of `target` that an accent-fair marker accepts, other than
 * the target itself.
 *
 * @param {string} target
 * @returns {Set<string>}
 */
export function accentVariants(target) {
  const word = String(target ?? '')
    .toLowerCase()
    .trim();
  const out = new Set();
  if (!word || !/^[a-z]+$/.test(word)) return out;

  if (word.includes('th')) {
    const stop = VOICED_TH.has(word) ? 'd' : 't';
    const swapped = word.replace(/th/g, stop);
    out.add(swapped);
    // "with" is said "wit" by many speakers whichever way it is voiced.
    if (word === 'with') out.add('wit');
  }
  out.delete(word);
  return out;
}

/**
 * Did the child say the target, allowing for accent?
 *
 * @param {string} heard   one recogniser transcript (one word)
 * @param {string} target
 * @returns {boolean}
 */
export function isAccentMatch(heard, target) {
  const h = String(heard ?? '')
    .toLowerCase()
    .trim();
  return !!h && accentVariants(target).has(h);
}

/**
 * The line an adult reads beside a made-up word they are marking by ear.
 * A made-up word has no "right" pronunciation for the accent to bend, so
 * the adult is asked to compare the child with how the child says a real
 * word with the same sound.
 *
 * @param {string} word  the made-up word on screen
 * @returns {string}
 */
export function accentNoteFor(word) {
  const w = String(word ?? '').toLowerCase();
  if (w.includes('th')) {
    return 'If the child says t or d for th, ask them to say "thin". If that comes out as "tin" too, it is their accent: count it as right.';
  }
  return "Count the child's own accent as right, including a softened last sound if they say real words that way too. Mark only a sound that does not match the letters.";
}
