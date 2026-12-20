/**
 * Odd One Out Mode  (Phonemic Awareness — Initial-Phoneme Discrimination)
 *
 * A "Which Doesn't Belong?" activity:
 * three picture cards share the same first sound and one distractor does
 * not — the child works out which one doesn't belong.
 *
 * Core loop:
 * 1. Show 4 picture cards (emoji only — the printed words would let the
 *    child compare first LETTERS visually instead of first SOUNDS)
 * 2. The app names each card in sequence, like the classroom teacher does
 * 3. Child taps the card whose first sound is different
 * 4. Reveal: word labels appear, and the odd word plays with its first
 *    sound so the contrast with the target sound is audible
 *
 * The inverse of Train Carriages (collect the matchers): here the child
 * must REJECT the matchers and isolate the outlier — a harder
 * discrimination task, so it sits after Train in the play order.
 */

import { renderWordArtwork } from '../components/wordArtwork.js';
import { audio } from '../modules/audio.js';
import { WORDS, shuffleArray } from '../data/words.js';
import { firstPhoneme, firstSoundKey, isFirstSoundTarget } from './phonemePosition.js';
import { PICTURE_GROUP, sameStageWords } from '../modules/pictureWordBank.js';
import { getFirstSoundDistractors, isFarContrast, isHeldSound } from './firstSound.js';
import { createChoiceRound } from './choiceRound.js';
import { renderWordImage } from '../components/phonemeDisplay.js';

let _currentWord = null;
let _round = null;
let _namingTimer = 0;
/** Each card button's word, for naming the cards with a stretched first sound. */
const _cardWords = new WeakMap();

/**
 * @param {import('../data/words.js').Word} word
 * @param {object} els
 */
export function setupOddOneOut(word, els) {
  _currentWord = word;

  // Same-stage pool, phoneme-tagged words only (sight words carry no
  // usable first-sound information).
  // The cards are pictures, so every card needs one that shows its word:
  // a frog for "hop" would be named "frog" and judged on /f/.
  const stagePool = sameStageWords(word, WORDS).filter(
    (w) =>
      Array.isArray(w.graphemes) &&
      w.graphemes.length >= 2 &&
      !w.noPicture &&
      isFirstSoundTarget(w),
  );
  const roundData = pickOddOneOutRound(
    word,
    stagePool,
    // A picture-words round stays in the picture bank: every card is a
    // picture the child has just named.
    (word.group === PICTURE_GROUP ? stagePool : WORDS).filter(
      (w) => !w.noPicture && isFirstSoundTarget(w),
    ),
    { farFirst: Boolean(els.farContrasts) },
  );
  if (!roundData) {
    // Vanishingly rare (a first grapheme with no second exemplar in the
    // whole bank). Don't strand the child on a blank screen — record
    // nothing punitive and let the framework advance to the next word.
    els.modeArea.innerHTML = '';
    els.modeInstruction.textContent = 'No matching pictures. Tap Skip for another word.';
    els.btnCheck.style.display = 'none';
    els.btnSkip.style.display = '';
    return;
  }
  const cards = shuffleArray([
    ...roundData.matches.map((w) => ({ word: w, isOdd: false })),
    { word: roundData.odd, isOdd: true },
  ]);

  // Hide the word image frame entirely — the pictures live on the choice
  // cards, so an empty stage box just wastes vertical space.
  renderWordImage(word, els.wordEmoji, false, { omit: true });
  els.wordDisplay.innerHTML = '';
  els.phonemeRow.innerHTML = '';
  els.modeInstruction.textContent = 'Tap the picture that starts with a different sound.';

  els.modeArea.innerHTML = /* html */ `
    <div class="odd-one-out">
      <button class="ooo-replay btn btn--ghost btn--sm" type="button">
        🔊 Hear the words again
      </button>
      <p class="ooo-audio-note" role="status" hidden></p>
      <div class="choice-grid choice-grid--emoji" role="group" aria-label="Tap the word that starts with a different sound"></div>
    </div>
  `;

  const grid = els.modeArea.querySelector('.choice-grid');
  for (const card of cards) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-btn choice-btn--emoji giri-picture-choice';
    btn.dataset.correct = String(card.isOdd);
    btn.setAttribute('aria-label', `Card: ${card.word.word}`);
    btn.innerHTML = `
      <span class="choice-btn-emoji" aria-hidden="true"></span>
      <span class="choice-btn-word choice-btn-word--hidden">${card.word.word}</span>
    `;
    renderWordArtwork(btn.querySelector('.choice-btn-emoji'), card.word);
    btn.addEventListener('click', () => {
      if (!canNameCards(grid)) return;
      _round?.handleTap(card.isOdd, btn);
    });
    _cardWords.set(btn, card.word);
    grid.appendChild(btn);
  }

  // A manual replay supersedes the delayed automatic start.
  const initial = ++_namingTimer;
  const nameCards = () => _nameCardsInSequence(grid);
  els.modeArea.querySelector('.ooo-replay')?.addEventListener('click', nameCards);

  _round = createChoiceRound({
    modeArea: els.modeArea,
    grid,
    onResult: els.onResult,
    retryHint: 'Say each word slowly — listen to the very first sound.',
    // After a wrong tap, name the cards again the way a teacher would,
    // stretching each first sound into its word: "mmmm… moon".
    onRetry: () => {
      const retry = ++_namingTimer;
      setTimeout(() => {
        if (retry === _namingTimer) _nameCardsInSequence(grid, { stretch: true });
      }, 200);
    },
    onReveal: () => _revealAnswer(roundData.odd, els),
  });

  els.btnCheck.style.display = 'none';
  els.btnSayIt.style.display = 'none';
  els.btnSkip.style.display = '';

  if (canNameCards(grid))
    setTimeout(() => {
      if (initial === _namingTimer) nameCards();
    }, 400);
}

// Only a disabled voice or missing speech API makes this round unanswerable.
// An interrupted utterance or a missing end event is inconclusive.
function canNameCards(grid) {
  if (
    audio.isTeachingAudioAvailable() &&
    typeof window.speechSynthesis?.speak === 'function' &&
    typeof SpeechSynthesisUtterance === 'function'
  )
    return true;
  const note = grid.parentElement?.querySelector('.ooo-audio-note');
  if (note) {
    note.textContent = 'Sound unavailable. Check your voice settings, replay or skip this word.';
    note.hidden = false;
  }
  return false;
}

/**
 * Speak each card's word in visual (grid) order, briefly highlighting the
 * card being named — the digital stand-in for the teacher pointing at
 * each picture. Word length varies, so pacing is driven by each TTS
 * utterance finishing rather than a fixed stride.
 */
function _nameCardsInSequence(grid, { stretch = false } = {}) {
  const token = ++_namingTimer; // cancels any naming pass still running
  const btns = [...grid.querySelectorAll('.choice-btn')];
  const note = grid.parentElement?.querySelector('.ooo-audio-note');
  if (!canNameCards(grid)) return;
  let uncertain = false;
  const failed = () => {
    if (token !== _namingTimer || !grid.isConnected) return;
    uncertain = true;
    if (!canNameCards(grid)) return;
    if (note) {
      note.textContent = 'Missed a word? Tap “Hear the words again” or choose a picture.';
      note.hidden = false;
    }
  };

  (async () => {
    for (const btn of btns) {
      if (token !== _namingTimer || !btn.isConnected) return;
      const wordText = btn.getAttribute('aria-label')?.replace('Card: ', '') ?? '';
      btn.classList.add('previewing');
      try {
        const card = _cardWords.get(btn);
        if (stretch && card) {
          const { grapheme, type, sound } = firstPhoneme(card);
          await audio.sayStretchedOnset(grapheme, type, {
            word: card.word,
            held: isHeldSound(sound ?? grapheme),
          });
        } else {
          let timedOut = false;
          const played = await audio.speakWordArticulated(wordText, () => {
            timedOut = true;
          });
          if (played === false) {
            failed();
            // Keep naming on Safari when only onend was missing. Do not
            // interrupt a help prompt that superseded this utterance.
            if (!timedOut) return;
          }
        }
      } catch {
        failed();
        return;
      } finally {
        btn.classList.remove('previewing');
      }
      await new Promise((r) => setTimeout(r, 350));
    }
    if (token === _namingTimer && !stretch && !uncertain) {
      if (note) note.hidden = true;
    }
  })();
}

/** Reveal: show the word labels and contrast the odd word's first sound. */
function _revealAnswer(oddWord, els) {
  _namingTimer++;
  els.modeArea
    .querySelectorAll('.choice-btn-word--hidden')
    .forEach((el) => el.classList.remove('choice-btn-word--hidden'));

  setTimeout(async () => {
    await audio.speakWord(oddWord.word);
    await new Promise((r) => setTimeout(r, 300));
    // The contrast is the odd word's first SOUND — /k/ for "crab", not /kr/.
    const { grapheme, type } = firstPhoneme(oddWord);
    await audio.speakPhoneme(grapheme, type, { word: oddWord.word, index: 0 });
  }, 300);
}

/**
 * Build one Odd One Out round: the sequenced word + 2 more words sharing
 * its first phoneme, plus 1 odd word with a different (ideally
 * confusable) first sound.
 *
 * Exposed un-underscored so tests can drive the picker directly.
 *
 * @param {import('../data/words.js').Word} word    the round's target word
 * @param {import('../data/words.js').Word[]} pool  same-stage candidates
 * @param {import('../data/words.js').Word[]} [fullList]  fallback pool
 * The classroom original works with "two or three" matching cards, so a
 * round with only 2 matches (3 cards total) is still valid when a stage
 * is sparse.
 *
 * @returns {{ matches: Word[], odd: Word } | null}
 */
export function pickOddOneOutRound(word, pool, fullList = WORDS, { farFirst = false } = {}) {
  // Match on the first PHONEME, not the first tile. Comparing tiles let a
  // round be built from clap / clip / clop with "crab" as the odd one —
  // and all four of those start with /k/, so the question had no answer.
  //
  // And compare the SOUND, not the spelling: "kit" starts with the same /k/
  // as "cat", "cent" does not (it starts /s/), and "ape" does not start
  // like "ash".
  const target = firstSoundKey(word);
  const seen = new Set([word.id]);

  // Two more same-first-sound words; fall back to the full word bank so
  // a sparse stage can't produce an unplayable 2-card round.
  const matches = [word];
  for (const source of [pool, fullList]) {
    for (const w of shuffleArray(source)) {
      if (matches.length >= 3) break;
      if (seen.has(w.id) || firstSoundKey(w) !== target) continue;
      if (!Array.isArray(w.graphemes) || w.graphemes.length < 2) continue;
      matches.push(w);
      seen.add(w.id);
    }
  }

  // Odd word: prefer a confusion-pair first sound so the discrimination
  // is instructionally meaningful, then any different first sound.
  const confusable = new Set(
    getFirstSoundDistractors(
      firstPhoneme(word).grapheme,
      firstPhoneme(word).type,
      word.level ?? 3,
    ).map((d) => d.grapheme),
  );
  const differs = (w) =>
    Array.isArray(w.graphemes) && w.graphemes.length >= 2 && firstSoundKey(w) !== target;
  // A beginner's first trip round the sounds: the odd word sounds nothing
  // like the others (/m/ words against a /t/ word), so the round is about
  // hearing a first sound at all, not about a close pair.
  const far = (w) => differs(w) && isFarContrast(target, firstSoundKey(w));
  const odd =
    (farFirst
      ? (shuffleArray(pool).find((w) => !seen.has(w.id) && far(w)) ??
        shuffleArray(fullList).find((w) => !seen.has(w.id) && far(w)))
      : null) ??
    pool.find((w) => !seen.has(w.id) && differs(w) && confusable.has(firstPhoneme(w).grapheme)) ??
    pool.find((w) => !seen.has(w.id) && differs(w)) ??
    fullList.find((w) => !seen.has(w.id) && differs(w));

  if (matches.length < 2 || !odd) return null;
  return { matches, odd };
}

export function getCurrentWord() {
  return _currentWord;
}

export function cleanup() {
  _currentWord = null;
  _round = null;
  _namingTimer++;
}
