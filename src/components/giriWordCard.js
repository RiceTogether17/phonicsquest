/**
 * PhonicsQuest – Giri word card
 *
 * Presents a word's picture as a little scene: Giri holding it up, pointing
 * at it, thinking about it, or celebrating it. Giri is otherwise only ever
 * seen in celebrations and result screens — this puts the mascot inside the
 * learning loop, where the child actually spends their time.
 *
 * Prefer reviewed chibi art, then an existing faithful picture. Use a Giri
 * context scene when no standalone picture is a reliable match.
 *
 * Pose is chosen by context: Giri presents the word, thinks while the child
 * works, and celebrates when it is solved.
 *
 * Accessibility: the picture keeps the same contract renderWordImage()
 * established — role="img" with "Picture of {word}" — and Giri is marked
 * decorative, so a screen-reader user hears the word's picture once, not a
 * description of the mascot.
 */

import { STATES } from './mascot.js';
import { GIRI_WORD_SCENES } from '../data/giriWordScenes.js';
import { renderWordArtwork } from './wordArtwork.js';

/**
 * Context → Giri pose. Keys are what the *mode* is doing, so call sites read
 * as intent ('present this word') rather than as art direction.
 */
export const CARD_POSES = Object.freeze({
  present: STATES.holdCard, // introducing the word
  think: STATES.thinking, // child is working on it
  point: STATES.pointRight, // drawing attention to the sound track
  encourage: STATES.encourage, // after a retry
  celebrate: STATES.celebrate, // solved
});

/** Poses that should not animate in (celebration handles its own motion). */
const DEFAULT_POSE = 'present';

/**
 * @typedef {object} GiriWordCardOpts
 * @property {keyof typeof CARD_POSES} [pose]
 * @property {boolean} [showEmoji]   hide all artwork for listening-first modes
 * @property {string}  [caption]     optional line under the card
 */

/**
 * Render the Giri word card into `host`.
 *
 * @param {import('../data/words.js').Word} word
 * @param {HTMLElement} host
 * @param {GiriWordCardOpts} [opts]
 */
export function renderGiriWordCard(word, host, opts = {}) {
  if (!host) return;
  host.innerHTML = '';
  if (!word) return;

  const { pose = DEFAULT_POSE, showEmoji = true, caption = '' } = opts;
  const poseSrc = CARD_POSES[pose] || CARD_POSES[DEFAULT_POSE];

  host.className = 'giri-word-card';
  host.dataset.pose = pose;

  // Giri: decorative. The picture below carries the meaning, and describing
  // the mascot on every word would be noise for a screen-reader user.
  const giri = document.createElement('img');
  giri.className = 'giri-word-card__giri';
  giri.src = poseSrc;
  giri.alt = '';
  giri.setAttribute('aria-hidden', 'true');
  giri.setAttribute('decoding', 'async');
  // A missing pose file must never leave a broken-image icon in a child's
  // lesson — drop Giri and let the picture stand alone.
  giri.addEventListener('error', () => giri.remove());
  host.appendChild(giri);

  const frame = document.createElement('div');
  frame.className = 'giri-word-card__frame';

  if (showEmoji) {
    const picture = document.createElement('span');
    picture.className = 'giri-word-card__picture';
    const hideNoPicture = () => {
      picture.classList.add('giri-word-card__picture--none');
      picture.removeAttribute('role');
      picture.removeAttribute('aria-label');
      picture.setAttribute('aria-hidden', 'true');
    };
    if (renderWordArtwork(picture, word, hideNoPicture)) {
      picture.setAttribute('role', 'img');
      picture.setAttribute('aria-label', `Picture of ${word.word}`);
    } else if (Object.hasOwn(GIRI_WORD_SCENES, word.word)) {
      const [props, sentence] = GIRI_WORD_SCENES[word.word];
      renderContextScene(frame, props, sentence);
    } else {
      hideNoPicture();
    }
    if (!frame.firstChild) frame.appendChild(picture);
  } else {
    // Listening-first modes (First Sound, Oral Blend) deliberately withhold
    // the picture so the child works from sound alone.
    const hidden = document.createElement('span');
    hidden.className = 'giri-word-card__picture giri-word-card__picture--hidden';
    hidden.textContent = '?';
    hidden.setAttribute('aria-hidden', 'true');
    frame.appendChild(hidden);
  }

  host.appendChild(frame);

  if (caption) {
    const cap = document.createElement('p');
    cap.className = 'giri-word-card__caption';
    cap.textContent = caption;
    frame.appendChild(cap);
  }
}

/**
 * The props establish the setting; the example teaches the word's meaning.
 * Only the example is announced as text, never the props as a picture of the word.
 *
 * @param {HTMLElement} frame
 * @param {string} props
 * @param {string} sentence
 */
function renderContextScene(frame, props, sentence) {
  const picture = document.createElement('span');
  picture.className = 'giri-word-card__picture giri-word-card__scene-props';
  picture.setAttribute('aria-hidden', 'true');
  picture.textContent = props;
  frame.appendChild(picture);

  const details = document.createElement('details');
  details.className = 'giri-word-card__example';
  const summary = document.createElement('summary');
  summary.textContent = 'See it in a sentence';
  details.appendChild(summary);

  const example = document.createElement('p');
  example.textContent = sentence;
  details.appendChild(example);
  frame.appendChild(details);
}

/**
 * Swap Giri's pose without rebuilding the card, so the picture doesn't flash
 * mid-interaction.
 * @param {HTMLElement} host
 * @param {keyof typeof CARD_POSES} pose
 */
export function setGiriPose(host, pose) {
  if (!host) return;
  const img = host.querySelector('.giri-word-card__giri');
  const src = CARD_POSES[pose];
  if (!img || !src) return;
  img.src = src;
  host.dataset.pose = pose;
}
