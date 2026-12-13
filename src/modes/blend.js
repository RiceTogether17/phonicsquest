/**
 * Blend It! — Sequential Guided Mode  (ideal for beginners / new decoders)
 *
 * Step-by-step sound reveal with explicit scaffolding:
 * 1. Tip prompt — no picture yet (see below)
 * 2. Child presses "Next Sound" to reveal each phoneme one at a time
 * 3. Visual step-dots track progress
 * 4. After all sounds: "Your turn!" — the child says the word FIRST, with
 *    as long as they need. Nothing auto-advances here.
 * 5. "Check my word" models the blend, says the word and shows the picture
 * 6. Self-assess: did you say the same word?
 *
 * Why the picture waits: shown up front it is a second route to the answer
 * — a child sees 🐱 and says "cat" without reading a letter, and a screen
 * reader announced "Picture of cat" before the first sound. As the last
 * step it confirms the word instead of replacing the decoding.
 *
 * Why the child goes first: the app used to blend the word itself half a
 * second after the last sound (with autoplay on) and then ask "Did you
 * blend it right?". The child never had to blend. Teacher-led blending runs
 * I do → you do → check, and the "you do" is the part that builds the skill.
 *
 * Designed for parents and teachers introducing blending to new readers.
 *
 * Speed round: a teacher leading a class from one screen does not want a tap
 * per sound, a self-check and a word to choose for every word — the class
 * reads aloud and the teacher judges by ear. In the "speed" style the whole
 * word is shown at once and one press (button, Space, Enter or →) brings the
 * next word. "Sounds" (or S) models the blend when the class is stuck.
 * Nothing is scored: a class reading in chorus is not evidence about the one
 * child whose profile is open.
 */

import { renderPhonemes, renderWordImage } from '../components/phonemeDisplay.js';
import {
  mountBlendGuide,
  unmountBlendGuide,
  moveGuideTo,
  celebrateGuide,
} from '../components/giriBlendGuide.js';
import { buildWordAnimation } from '../components/wheel.js';
import { audio } from '../modules/audio.js';
import { store } from '../modules/store.js';

let currentWord = null;
let revealedCount = 0;
let blendStart = 0;
let isRevealing = false;
// Bumped each time a word is set up. A reveal or blend that is still playing
// for an earlier set-up checks it and stops, so it cannot draw its controls
// over a round the teacher has since switched to.
let _round = 0;
let _blendStyle = 'simultaneous'; // 'simultaneous' | 'cumulative'
let _speedRound = false;
let _recentSpeedWords = [];
/** How many just-read words a speed round keeps out of the next pick. */
const RECENT_SPEED_WORDS = 6;

const STYLE_LABELS = { simultaneous: '🔤 Sound by Sound', cumulative: '🔗 Build It Up' };
const STYLE_DESCRIPTIONS = {
  simultaneous: 'Play each sound on its own, then the word',
  cumulative: 'Blend each new sound with the ones before it',
};
const SPEED_DESCRIPTION =
  'Show the whole word. One press brings the next word. For reading together as a class.';

function _speedButton() {
  return `<button class="speed-btn ${_speedRound ? 'speed-btn--active' : ''}" data-blend-speed aria-pressed="${_speedRound}" aria-label="${SPEED_DESCRIPTION}" title="${SPEED_DESCRIPTION}">⚡ Speed round</button>`;
}

function _styleButtons() {
  const styles = Object.keys(STYLE_LABELS)
    .map((s) => {
      const on = !_speedRound && _blendStyle === s;
      return `<button class="speed-btn ${on ? 'speed-btn--active' : ''}" data-blend-style="${s}" aria-pressed="${on}" aria-label="${STYLE_DESCRIPTIONS[s]}" title="${STYLE_DESCRIPTIONS[s]}">${STYLE_LABELS[s]}</button>`;
    })
    .join('');
  return styles + _speedButton();
}

/**
 * Wire the style buttons. Choosing a style or the speed round can change the
 * whole layout of the round, so the word is simply set up again.
 */
function _bindStyleButtons(els, word) {
  els.modeArea.querySelectorAll('[data-blend-style]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = /** @type {HTMLElement} */ (btn).dataset.blendStyle;
      if (!_speedRound && next === _blendStyle) return;
      store.set('blendStyle', next);
      store.set('blendSpeedRound', false);
      setupBlend(word, els);
    });
  });
  els.modeArea.querySelector('[data-blend-speed]')?.addEventListener('click', () => {
    if (_speedRound) return;
    store.set('blendSpeedRound', true);
    setupBlend(word, els);
  });
}

// ── Setup ─────────────────────────────────────────────────────────────────

/**
 * @param {import('../data/words.js').Word} word
 * @param {object} els
 */
export function setupBlend(word, els) {
  currentWord = word;
  revealedCount = 0;
  blendStart = Date.now();
  isRevealing = false;
  const round = ++_round;
  _blendStyle = store.get('blendStyle') || 'simultaneous';
  _speedRound = !!store.get('blendSpeedRound');
  els.phonemeRow.classList.remove('phoneme-row--speed');

  // Hidden until the word has been blended and heard — see the header.
  renderWordImage(word, els.wordEmoji, false);
  els.wordDisplay.innerHTML = '';

  if (_speedRound) {
    _setupSpeedRound(word, els);
    return;
  }

  els.modeInstruction.textContent = 'Press "Next Sound" to hear each sound — then blend!';

  // Phoneme row: all hidden at start
  renderPhonemes(word, els.phonemeRow, { showDiacritics: true, revealedIndices: [] });

  _renderControls(els, word, 'initial');

  els.btnCheck.style.display = 'none';
  els.btnSayIt.style.display = 'none';
  els.btnSkip.style.display = '';

  if (store.get('autoplay')) {
    setTimeout(() => {
      if (round === _round) _revealNext(word, els);
    }, 700);
  }
}

// ── Controls rendering ────────────────────────────────────────────────────

/** A silent e has no sound of its own; it turns over with the tile before it. */
const _isSilentTile = (word, i) => word.types[i] === 'se';

/** Sounding tiles among the first `n` tiles (all of them by default). */
function _soundTiles(word, n = word.graphemes.length) {
  let count = 0;
  for (let i = 0; i < n; i++) if (!_isSilentTile(word, i)) count++;
  return count;
}

function _renderControls(els, word, stage) {
  // Count sounds, not tiles: "cake" is three presses, not four with the
  // last one playing silence.
  const total = _soundTiles(word);
  const done = _soundTiles(word, revealedCount);

  // Step dots
  const dots = Array.from({ length: total }, (_, i) => {
    const filled = i < done ? 'filled' : '';
    const active = i === done ? 'current' : '';
    return `<span class="step-dot ${filled} ${active}" aria-hidden="true"></span>`;
  }).join('');

  const dotsHtml = `
    <div class="step-dots" role="img" aria-label="Progress: ${done} of ${total} sounds revealed">
      ${dots}
    </div>
  `;

  if (stage === 'initial' || stage === 'revealing') {
    const remaining = total - done;
    const btnLabel =
      done === 0 ? '▶ First Sound' : remaining === 1 ? '▶ Last Sound' : '▶ Next Sound';

    // The style can only change before the first sound; the speed round can
    // be switched on at any point, so a teacher never has to wait for it.
    const styleBtns = revealedCount === 0 ? _styleButtons() : _speedButton();

    els.modeArea.innerHTML = /* html */ `
      <div class="blend-guided-wrap">
        <div class="blend-tip" id="blend-tip" aria-live="polite">
          ${
            revealedCount === 0
              ? '👂 Listen to each sound and say it out loud!'
              : `Sound ${done} of ${total} — keep going!`
          }
        </div>
        ${dotsHtml}
        ${
          styleBtns
            ? `
        <div class="speed-row" role="group" aria-label="Blending style">
          <span class="speed-label">Blend:</span>
          <div class="speed-btns">${styleBtns}</div>
        </div>
        `
            : ''
        }
        <button class="btn btn--primary btn--xl blend-next-btn" id="btn-reveal-next"
                aria-label="${btnLabel}">
          ${btnLabel}
        </button>
      </div>
    `;

    document.getElementById('btn-reveal-next')?.addEventListener('click', () => {
      _revealNext(word, els);
    });

    _bindStyleButtons(els, word);
  } else if (stage === 'blend') {
    // "Next Sound" is gone by now; the instruction has to say what to do.
    els.modeInstruction.textContent = 'You heard every sound. Now blend them into a word!';
    els.modeArea.innerHTML = /* html */ `
      <div class="blend-guided-wrap">
        <div class="blend-blend-cta" id="blend-cta" aria-live="polite">
          🗣️ Your turn! Say the sounds fast. What's the word?
        </div>
        ${dotsHtml}
        <button class="btn btn--success btn--xl" id="btn-blend-now"
                aria-label="Check my word: hear the sounds blended together">
          🔊 Check my word
        </button>
        <div class="speed-row"><div class="speed-btns">${_speedButton()}</div></div>
      </div>
    `;
    _bindStyleButtons(els, word);

    // No autoplay here, even with autoplay on: this pause is the child's
    // turn to blend. Playing the word for them is the step that used to
    // make the whole round a listening exercise.
    document.getElementById('btn-blend-now')?.addEventListener('click', () => {
      _doBlend(word, els);
    });
  } else if (stage === 'assess') {
    els.modeInstruction.textContent = 'Listen, look at the picture, and check your word.';
    els.modeArea.innerHTML = /* html */ `
      <div class="blend-guided-wrap">
        <div class="blend-assess-prompt">Did you say the same word?</div>
        ${dotsHtml}
        <div class="blend-assess-btns">
          <button class="btn btn--success btn--xl" id="btn-self-yes">Yes! ✓</button>
          <button class="btn btn--ghost btn--xl"   id="btn-self-no">Not yet</button>
        </div>
        <div class="speed-row"><div class="speed-btns">${_speedButton()}</div></div>
      </div>
    `;
    _bindStyleButtons(els, word);

    document.getElementById('btn-self-yes')?.addEventListener('click', () => {
      els.onResult(true, Date.now() - blendStart);
    });
    document.getElementById('btn-self-no')?.addEventListener('click', () => {
      els.onResult(false, Date.now() - blendStart);
    });
  }
}

// ── Speed round ───────────────────────────────────────────────────────────

function _setupSpeedRound(word, els) {
  // Nothing is scored in a speed round, so the word picker learns nothing
  // from it. The words the class has just read are handed back to it (see
  // speedRoundRecentIds) so it picks a different one. It used to skip a
  // repeat by pressing "skip" itself, which counted each skipped word in the
  // "Word N" counter on screen.
  _recentSpeedWords = [..._recentSpeedWords.filter((id) => id !== word.id), word.id].slice(
    -RECENT_SPEED_WORDS,
  );

  els.modeInstruction.textContent = 'Read the word together.';

  // The whole word at once, with its sound marks. No picture: it would give
  // the word away before anyone has read it.
  renderPhonemes(word, els.phonemeRow, { showDiacritics: true, revealedIndices: null });
  // Large enough to read from the back of a classroom.
  els.phonemeRow.classList.add('phoneme-row--speed');

  els.btnCheck.style.display = 'none';
  els.btnSayIt.style.display = 'none';
  els.btnSkip.style.display = 'none';

  els.modeArea.innerHTML = /* html */ `
    <div class="blend-guided-wrap blend-speed-wrap">
      <div class="blend-speed-actions">
        <button class="btn btn--ghost btn--xl" id="btn-speed-sounds"
                aria-label="Hear the sounds and the word" aria-keyshortcuts="S">
          🔊 Sounds
        </button>
        <button class="btn btn--primary btn--xl blend-next-btn" id="btn-speed-next"
                aria-label="Next word" aria-keyshortcuts="ArrowRight">
          Next word ▶
        </button>
      </div>
      <p class="blend-speed-keys">Keyboard: Space or → for the next word, S for the sounds.</p>
      <div class="speed-row" role="group" aria-label="Blending style">
        <span class="speed-label">Blend:</span>
        <div class="speed-btns" id="blend-speed-styles"></div>
      </div>
    </div>
  `;
  const styles = document.getElementById('blend-speed-styles');
  if (styles) styles.innerHTML = _styleButtons();

  const next = () => {
    // The shell's own "skip" moves to the next word without recording a
    // result, which is exactly what a chorus read should do.
    els.btnSkip.click();
  };
  const sounds = async () => {
    if (isRevealing) return;
    isRevealing = true;
    const round = _round;
    try {
      await _animateBlendSweep(els.phonemeRow, word, round);
      if (round !== _round) return;
      renderWordImage(word, els.wordEmoji, true, { reveal: true });
      await audio.speakWord(word.word);
    } finally {
      if (round === _round) isRevealing = false;
    }
  };

  const nextBtn = document.getElementById('btn-speed-next');
  nextBtn?.addEventListener('click', next);
  document.getElementById('btn-speed-sounds')?.addEventListener('click', sounds);
  _bindStyleButtons(els, word);

  // Keyboard shortcuts live in keyboardManager.js with the game screen's
  // others. Focus here so a screen reader lands on the main action.
  nextBtn?.focus({ preventScroll: true });
}

// ── Reveal logic ──────────────────────────────────────────────────────────

async function _revealNext(word, els) {
  if (isRevealing || revealedCount >= word.graphemes.length) return;
  isRevealing = true;
  const round = _round;

  revealedCount++;
  const idx = revealedCount - 1;
  // Turn a silent e over with the sound before it, so no press plays silence.
  while (revealedCount < word.graphemes.length && _isSilentTile(word, revealedCount)) {
    revealedCount++;
  }

  // Update phoneme display
  renderPhonemes(word, els.phonemeRow, {
    showDiacritics: true,
    revealedIndices: Array.from({ length: revealedCount }, (_, i) => i),
  });

  // Play the new sound — in cumulative (successive-blending) style each
  // reveal repeats the chunk so far, says the new sound, then blends them
  // ("li" · "s(t)" · "list") instead of playing the sound alone.
  if (_blendStyle === 'cumulative' && idx > 0) {
    await audio.speakChunk(word, idx);
    await _delay(150);
    await audio.speakPhoneme(word.graphemes[idx], word.types[idx], {
      index: idx,
      word: word.word,
      prevGrapheme: word.graphemes[idx - 1],
    });
    await _delay(150);
    await audio.speakChunk(word, idx + 1);
  } else {
    const prevGrapheme = idx > 0 ? word.graphemes[idx - 1] : null;
    await audio.speakPhoneme(word.graphemes[idx], word.types[idx], {
      index: idx,
      word: word.word,
      prevGrapheme,
    });
  }
  await _delay(200);
  if (round !== _round) return;

  isRevealing = false;

  if (revealedCount >= word.graphemes.length) {
    // All revealed → go to blend stage
    _renderControls(els, word, 'blend');
  } else {
    _renderControls(els, word, 'revealing');
    if (store.get('autoplay')) {
      await _delay(400);
      if (round === _round) _revealNext(word, els);
    }
  }
}

async function _doBlend(word, els) {
  const round = _round;
  // Show all tiles with labels
  renderPhonemes(word, els.phonemeRow, {
    showDiacritics: true,
    showLabels: true,
    revealedIndices: null,
  });

  // Animated sweep: highlight each phoneme tile in sequence
  await _animateBlendSweep(els.phonemeRow, word, round);
  if (round !== _round) return;

  // Build word animation
  buildWordAnimation(word, els.wordDisplay);

  // Brief pause then say the blended word — and only now show the picture,
  // as confirmation of the word the child has already said.
  await _delay(300);
  renderWordImage(word, els.wordEmoji, true, { reveal: true });
  await audio.speakWord(word.word);
  if (round !== _round) return;

  els.btnSayIt.style.display = '';

  _renderControls(els, word, 'assess');
}

/**
 * Animate a left-to-right highlight sweep across phoneme tiles.
 * Each tile lights up in sequence, then all glow together at the end.
 */
async function _animateBlendSweep(phonemeRow, word, round = _round) {
  const tiles = phonemeRow.querySelectorAll('.phoneme-tile');
  if (!tiles.length) return;
  // Pressing "Next word" mid-sweep sets up a new word in the same row. The
  // old sweep must stop there, or it plays the old word's sounds while
  // lighting up the new word's tiles.
  const stale = () => round !== _round;

  // Giri leads the sweep. Purely visual — the audio below still drives all
  // timing, so the guide can be removed without changing the lesson.
  mountBlendGuide(phonemeRow);
  moveGuideTo(phonemeRow, 0);

  const perTile = Math.max(200, Math.min(500, 1200 / tiles.length));

  if (_blendStyle === 'cumulative') {
    // Successive blending: each step repeats the chunk so far, says the new
    // sound, then blends them ("l · i · li", "li · s(t) · list"), with the
    // highlight bar growing as each blended chunk lands.
    if (tiles.length < 2) {
      tiles[0].classList.add('blend-highlight');
      moveGuideTo(phonemeRow, 0);
      await audio.speakPhoneme(word.graphemes[0], word.types[0], { index: 0, word: word.word });
      await _delay(perTile);
    } else {
      for (let i = 1; i < tiles.length; i++) {
        if (stale()) return;
        tiles.forEach((t, ti) => t.classList.toggle('blend-highlight', ti < i));
        await audio.speakChunk(word, i);
        await _delay(150);

        tiles.forEach((t, ti) => t.classList.toggle('blend-highlight', ti === i));
        moveGuideTo(phonemeRow, i);
        await audio.speakPhoneme(word.graphemes[i], word.types[i], {
          index: i,
          word: word.word,
          prevGrapheme: word.graphemes[i - 1],
        });
        await _delay(150);

        tiles.forEach((t, ti) => t.classList.toggle('blend-highlight', ti <= i));
        await audio.speakChunk(word, i + 1);
        await _delay(perTile);
      }
    }
    tiles.forEach((t) => t.classList.remove('blend-highlight'));
  } else {
    // Sequential highlight
    for (let i = 0; i < tiles.length; i++) {
      if (stale()) return;
      tiles[i].classList.add('blend-highlight');
      moveGuideTo(phonemeRow, i);
      const prev = i > 0 ? word.graphemes[i - 1] : null;
      await audio.speakPhoneme(word.graphemes[i], word.types[i], {
        index: i,
        word: word.word,
        prevGrapheme: prev,
      });
      await _delay(perTile);
      tiles[i].classList.remove('blend-highlight');
    }
  }

  if (stale()) return;
  // Flash all together for the "blend" moment — the whole word at once.
  tiles.forEach((t) => t.classList.add('blend-highlight-all'));
  celebrateGuide(phonemeRow);
  await _delay(400);
  tiles.forEach((t) => t.classList.remove('blend-highlight-all'));
}

const _delay = (ms) => new Promise((r) => setTimeout(r, ms));

// ── Exports ───────────────────────────────────────────────────────────────

export function getCurrentWord() {
  return currentWord;
}

/**
 * Ids of the words a speed round has just shown, for the word picker to
 * pass over. Empty outside a speed round.
 * @returns {string[]}
 */
export function speedRoundRecentIds() {
  return store.get('blendSpeedRound') ? [..._recentSpeedWords] : [];
}

export function cleanup() {
  _round++;
  document.getElementById('phoneme-row')?.classList.remove('phoneme-row--speed');
  unmountBlendGuide(document.getElementById('phoneme-row'));
  currentWord = null;
  revealedCount = 0;
  isRevealing = false;
}
