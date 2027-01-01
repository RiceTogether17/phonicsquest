/**
 * "Name it first" — a short warm-up before a Picture words game.
 *
 * A child can only find the first sound of a picture they call by the
 * right name: a child who says "puppy" for 🐶 will not find the /d/ of
 * "dog". So before the sound game, the app shows the pictures that are
 * coming up, one at a time and large, and names each one ("This is a
 * dog."). Then the child, or the whole class, says the name.
 *
 * Nothing is scored or saved. The adult moves on when the children have
 * said it: Next, Space, Enter or the right arrow. Skip (or Escape) goes
 * straight to the game. No printed words: these games come before reading,
 * and the screen reader gets the name instead.
 */

import { renderWordArtwork } from '../components/wordArtwork.js';
import { giriInline } from '../components/mascot.js';
import { activityArtHtml } from '../components/activityArt.js';
import { audio } from '../modules/audio.js';
import { WORDS, shuffleArray, derivePhonemes } from '../data/words.js';
import { progress } from '../modules/progress.js';
import { nextPaWord, paPositionForMode } from '../modules/paTargetSequencer.js';
import { PICTURE_GROUP, getPictureWords, setPictureWords } from '../modules/pictureWordBank.js';

let loading = null;

/** Load the picture words once, with their sounds worked out. */
export function loadPictureWords() {
  loading ??= import('../data/pictureWords.js').then(({ PICTURE_WORDS }) => {
    setPictureWords(PICTURE_WORDS.map((w) => ({ ...w, phonemes: derivePhonemes(w) })));
    return getPictureWords();
  });
  return loading;
}

/** How many pictures the warm-up names before the game. */
const WARM_UP_COUNT = 6;

/**
 * Start a Picture words session for the app's current game: load the
 * words, pick the first few the game will use, name them together, then
 * start the game with those words first and in the same order.
 *
 * First, Last and Middle Sound, Odd One Out and Train Carriages take their
 * words from the planned word order, so the warm-up takes the next ones
 * from it. The other games pick freely, so a handful is chosen here.
 *
 * @param {{ _mode: string, _paSeqState: object, _pictureQueue: object[], _startGame: (g: string) => void }} app
 */
export async function startPictureWordsSession(app) {
  await loadPictureWords();
  const opts = { mode: app._mode, group: PICTURE_GROUP, maxLevel: 99 };
  let words = [];
  if (paPositionForMode(app._mode)) {
    for (let i = 0; i < WARM_UP_COUNT; i++) {
      const w = nextPaWord(app._paSeqState, {
        ...opts,
        wordList: WORDS,
        groupWords: getPictureWords(),
      });
      if (w && !words.includes(w)) words.push(w);
    }
  } else {
    words = shuffleArray(progress.getAdaptivePool(20, opts)).slice(0, WARM_UP_COUNT);
  }
  app._pictureQueue = [...words];
  runNameItFirst({ words, onDone: () => app._startGame(PICTURE_GROUP) });
}

/**
 * Put the Picture words stage at the top of a stage picker. It is always
 * open, and marked as the place to start when placement found the child
 * does not yet know the picture names.
 *
 * @param {HTMLElement} modal  the stage picker
 * @param {{ recommended: boolean, onPick: () => void }} opts
 */
export function addPictureStage(modal, { recommended, onPick }) {
  const list = modal.querySelector('.bp-stages-list');
  if (!list || list.querySelector(`[data-group="${PICTURE_GROUP}"]`)) return;
  list.insertAdjacentHTML(
    'afterbegin',
    /* html */ `<div class="bp-phase-header">Start here</div>
    <div class="bp-phase-stages">
      <button type="button" class="bp-stage${recommended ? ' bp-stage--recommended' : ''}"
              data-group="${PICTURE_GROUP}"
              aria-label="Picture words${recommended ? ' – Recommended' : ''}">
        <span class="bp-stage-icon" aria-hidden="true">🖼️</span>
        <div class="bp-stage-info">
          <div class="bp-stage-name">Picture words${recommended ? '<span class="bp-rec-badge">★ Next</span>' : ''}</div>
          <div class="bp-stage-tech">Everyday things, no letters</div>
          <div class="bp-stage-desc">Name each picture first, then play with its sounds.</div>
        </div>
      </button>
    </div>`,
  );
  list.querySelector(`[data-group="${PICTURE_GROUP}"]`).addEventListener('click', onPick);
}

/**
 * The sentence that names a picture: "This is a dog.", "This is an egg.",
 * or the word's own line where neither fits ("These are chips.").
 *
 * @param {{word: string, say?: string}} word
 * @returns {string}
 */
export function nameItLine(word) {
  if (word.say) return word.say;
  const article = /^[aeiou]/i.test(word.word) ? 'an' : 'a';
  return `This is ${article} ${word.word}.`;
}

/**
 * Show the warm-up. Calls `onDone` once, when the last picture is passed
 * or the warm-up is skipped.
 *
 * @param {object} opts
 * @param {Array<{word: string, emoji: string, say?: string}>} opts.words
 * @param {() => void} opts.onDone
 * @returns {HTMLElement|null} the overlay, or null when there was nothing to name
 */
export function runNameItFirst({ words, onDone }) {
  document.getElementById('name-it-first')?.remove();
  if (!words?.length) {
    onDone();
    return null;
  }

  const overlay = document.createElement('div');
  overlay.id = 'name-it-first';
  overlay.className = 'modal-overlay name-it';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'name-it-title');
  overlay.innerHTML = /* html */ `
    <div class="modal-panel name-it-panel">
      <h2 class="name-it-title giri-inline-heading" id="name-it-title">${activityArtHtml('name-it-first', 48)} Name it first</h2>
      <p class="name-it-step" aria-live="polite"></p>
      <div class="giri-naming-card">
        ${giriInline('holdCard', 56)}
        <div class="name-it-picture" role="img"></div>
      </div>
      <p class="name-it-turn">Your turn! Say it.</p>
      <div class="name-it-actions">
        <button type="button" class="btn btn--ghost name-it-again">🔊 Again</button>
        <button type="button" class="btn btn--primary name-it-next">Next ▶</button>
      </div>
      <button type="button" class="btn btn--ghost btn--sm name-it-skip">Skip to the game</button>
    </div>`;
  document.body.appendChild(overlay);

  const step = overlay.querySelector('.name-it-step');
  const picture = overlay.querySelector('.name-it-picture');
  const nextBtn = overlay.querySelector('.name-it-next');
  let index = 0;
  let finished = false;

  const say = () => audio.speakText(nameItLine(words[index])).catch(() => {});

  const show = () => {
    const word = words[index];
    step.textContent = `Picture ${index + 1} of ${words.length}`;
    renderWordArtwork(picture, word);
    picture.setAttribute('aria-label', word.word);
    nextBtn.textContent = index === words.length - 1 ? "Let's play ▶" : 'Next ▶';
    audio.cancelSpeech?.();
    say();
  };

  const finish = () => {
    if (finished) return;
    finished = true;
    audio.cancelSpeech?.();
    document.removeEventListener('keydown', onKey, true);
    overlay.remove();
    onDone();
  };

  const next = () => {
    if (index >= words.length - 1) return finish();
    index += 1;
    show();
  };

  function onKey(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      finish();
    } else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
      // Let a focused button other than Next do its own job on Enter/Space.
      const onOtherButton =
        e.target instanceof HTMLButtonElement && e.target !== nextBtn && e.key !== 'ArrowRight';
      if (onOtherButton) return;
      e.preventDefault();
      next();
    }
  }

  nextBtn.addEventListener('click', next);
  overlay.querySelector('.name-it-again').addEventListener('click', say);
  overlay.querySelector('.name-it-skip').addEventListener('click', finish);
  document.addEventListener('keydown', onKey, true);

  show();
  nextBtn.focus();
  return overlay;
}
