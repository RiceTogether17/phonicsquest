/**
 * New-word check panel.
 *
 * Visit 1 (meet): the child reads a short story with a made-up creature
 * name in it. No one says the name: tapping it shows its sound map, never
 * plays it. Then a two-way round on two real story words (hear it, build
 * it; see it, say it), then the child spells the creature's name.
 *
 * Visit 2 (check, the next day or later): the child spells the name first,
 * then picks it out of three spellings, and only then sees it again.
 * Spelling comes first so the answer cannot be copied from the choices.
 *
 * The adult gets a short summary under "For grown-ups". The app never
 * speaks a creature name: see data/newWordCreatures.js for why.
 *
 * Logic lives in modules/newWordCheck.js; this file renders and listens.
 */

import { html, raw } from '../../utils/html.js';
import { modalManager } from '../../modules/modalManager.js';
import { audio } from '../../modules/audio.js';
import { soundMap, renderSoundMap } from '../../modules/soundMap.js';
import { getRecommendedStage } from '../../modules/progression.js';
import {
  loadRecords,
  saveRecords,
  storyPhaseForLesson,
  pickCreature,
  creatureById,
  pendingMeeting,
  isCheckDue,
  checkOptions,
  scoreSpelling,
  tileBank,
  childSummary,
} from '../../modules/newWordCheck.js';

export const MODAL_ID = 'modal-new-word-check';
const HOST_ID = 'new-word-check-content';

/**
 * @typedef {object} PanelState
 * @property {string} stage
 * @property {import('../../data/newWordCreatures.js').NewWordCreature|null} creature
 * @property {string[]} bank
 * @property {string} feedback
 * @property {boolean} showMap
 * @property {Array<{word:string, kind:string}>} options
 * @property {string|null} picked
 * @property {string|null} spelled   day-two spelling result, kept until the pick
 * @property {boolean} usedTiles      a letter tile was pressed for this spelling
 */

/** @type {PanelState} */
let state = blankState();
/** @type {HTMLElement|null} */
let host = null;

function blankState() {
  return {
    stage: 'home',
    creature: null,
    bank: [],
    feedback: '',
    showMap: false,
    options: [],
    picked: null,
    spelled: null,
    usedTiles: false,
  };
}

/** Open the modal on its start screen. */
export function openNewWordCheckPanel() {
  host = document.getElementById(HOST_ID);
  if (!host) return;
  state = blankState();
  if (!host.dataset.bound) {
    host.addEventListener('click', onClick);
    host.addEventListener('keydown', onKeydown);
    host.dataset.bound = '1';
  }
  render();
  modalManager.open(MODAL_ID);
}

/**
 * Render into any host (used by tests).
 * @param {HTMLElement} el
 */
export function mountNewWordCheck(el) {
  host = el;
  state = blankState();
  host.addEventListener('click', onClick);
  host.addEventListener('keydown', onKeydown);
  render();
}

function lessonStoryPhase() {
  try {
    return storyPhaseForLesson(getRecommendedStage()?.phase);
  } catch {
    return storyPhaseForLesson(1);
  }
}

// ── Rendering ──────────────────────────────────────────────────────────────

function render() {
  if (!host) return;
  const view = VIEWS[state.stage] ?? VIEWS.home;
  host.innerHTML = String(view());
  host.querySelector('[data-autofocus]')?.focus?.();
}

function mapMarkup(word) {
  return raw(renderSoundMap(soundMap(word)));
}

/** The story with each creature name as a button that shows its map. */
function storyMarkup(creature) {
  const name = creature.name.toLowerCase();
  return creature.story.map((sentence) => {
    const words = sentence.split(' ').map((token) => {
      const core = token.replace(/[^A-Za-z]/g, '');
      if (core.toLowerCase() !== name) return html`${token} `;
      const [before, after] = token.split(core);
      return html`${before}<button type="button" class="nwc-name" data-action="map" aria-label="${core}: show its sounds">${core}</button>${after} `;
    });
    return html`<p class="nwc-sentence">${words}</p>`;
  });
}

function spellBox(label) {
  return html`
    <label class="nwc-spell-label" for="nwc-input">${label}</label>
    <input id="nwc-input" class="nwc-input" type="text" inputmode="text" autocomplete="off"
      autocapitalize="off" autocorrect="off" spellcheck="false" data-autofocus />
    <div class="nwc-tiles" role="group" aria-label="Letter tiles">
      ${state.bank.map((l) => html`<button type="button" class="nwc-tile" data-action="tile" data-letter="${l}">${l}</button>`)}
      <button type="button" class="nwc-tile nwc-tile--back" data-action="back" aria-label="Delete last letter">⌫</button>
    </div>
    <button type="button" class="nwc-primary" data-action="check-spelling">Check</button>`;
}

function grownUps() {
  const s = childSummary(loadRecords());
  return html`
    <details class="nwc-grownups">
      <summary>For grown-ups</summary>
      <p>Your child reads a short story with a made-up name in it, with no one saying the name,
        and spells the name once. The next day or later, they spell it again, then pick it out of
        three spellings. This checks what stuck after reading and spelling practice, not after
        reading alone.</p>
      <p>Please let your child work the name out alone. Help with any other word in the story.</p>
      ${s.lines.map((line) => html`<p>${line}</p>`)}
    </details>`;
}

const VIEWS = {
  home() {
    const records = loadRecords();
    const pending = pendingMeeting(records);
    const pendingCreature = pending ? creatureById(pending.id) : null;
    if (pending && pendingCreature && isCheckDue(pending)) {
      return html`
        <div class="nwc">
          <p class="nwc-lead">${pendingCreature.picture} Do you remember ${pendingCreature.who}?</p>
          <button type="button" class="nwc-primary" data-action="start-check" data-autofocus>Check the name</button>
          ${grownUps()}
        </div>`;
    }
    if (pending && pendingCreature) {
      return html`
        <div class="nwc">
          <p class="nwc-lead">${pendingCreature.picture} You met ${pendingCreature.who} today.</p>
          <p>Come back tomorrow to see if you remember its name.</p>
          ${grownUps()}
        </div>`;
    }
    return html`
      <div class="nwc">
        <p class="nwc-lead">Read a story about a new creature. Can you work out its name?</p>
        <button type="button" class="nwc-primary" data-action="start-meet" data-autofocus>Read the story</button>
        ${grownUps()}
      </div>`;
  },

  story() {
    const c = state.creature;
    return html`
      <div class="nwc">
        <p class="nwc-picture" aria-hidden="true">${c.picture}</p>
        <div class="nwc-story">${storyMarkup(c)}</div>
        <p class="nwc-hint">Read the story out loud. Tap the name to see its sounds.</p>
        ${state.showMap ? html`<div class="nwc-map">${mapMarkup(c.name)}</div>` : ''}
        <button type="button" class="nwc-primary" data-action="to-hear">I read it</button>
      </div>`;
  },

  hear() {
    const word = state.creature.practise[0];
    return html`
      <div class="nwc">
        <p class="nwc-lead">Listen, then build the word.</p>
        <button type="button" class="nwc-say" data-action="say" data-word="${word}" aria-label="Hear the word">🔊 Hear it</button>
        ${
          state.feedback
            ? html`<p class="nwc-feedback" role="status">${state.feedback}</p>
              <div class="nwc-map">${mapMarkup(word)}</div>
              <button type="button" class="nwc-primary" data-action="to-see" data-autofocus>Next</button>`
            : spellBox('Build it here')
        }
      </div>`;
  },

  see() {
    const word = state.creature.practise[1];
    return html`
      <div class="nwc">
        <p class="nwc-lead">Say this word out loud.</p>
        <p class="nwc-big-word" lang="en">${word}</p>
        <button type="button" class="nwc-say" data-action="say-reveal" data-word="${word}" aria-label="Hear the word to check">🔊 Check</button>
        ${state.showMap ? html`<div class="nwc-map">${mapMarkup(word)}</div>` : ''}
        <button type="button" class="nwc-primary" data-action="to-spell-new">Next</button>
      </div>`;
  },

  spellNew() {
    const c = state.creature;
    return html`
      <div class="nwc">
        <p class="nwc-lead">${c.picture} Now spell the name of ${c.who}, without looking.</p>
        ${
          state.feedback
            ? html`<p class="nwc-feedback" role="status">${state.feedback}</p>
              <div class="nwc-map">${mapMarkup(c.name)}</div>
              <p>Come back tomorrow to see if you remember it.</p>
              <button type="button" class="nwc-primary" data-action="close" data-autofocus>Done</button>`
            : spellBox('Spell the name')
        }
      </div>`;
  },

  pick() {
    const c = state.creature;
    return html`
      <div class="nwc">
        <p class="nwc-picture" aria-hidden="true">${c.picture}</p>
        ${
          state.feedback
            ? html`<p class="nwc-feedback" role="status">${state.feedback}</p>
              <div class="nwc-map">${mapMarkup(c.name)}</div>
              ${grownUps()}
              <button type="button" class="nwc-primary" data-action="close" data-autofocus>Done</button>`
            : html`<p class="nwc-lead">Now find it. Which one is the name of ${c.who}?</p>
              <div class="nwc-options" role="group" aria-label="Choose the name">
                ${state.options.map((o) => html`<button type="button" class="nwc-option" data-action="pick" data-kind="${o.kind}">${o.word}</button>`)}
              </div>`
        }
      </div>`;
  },

  spellCheck() {
    const c = state.creature;
    return html`
      <div class="nwc">
        <p class="nwc-picture" aria-hidden="true">${c.picture}</p>
        <p class="nwc-lead">Remember ${c.who} from the story? Spell its name.</p>
        ${spellBox('Spell the name')}
      </div>`;
  },
};

// ── Events ─────────────────────────────────────────────────────────────────

function typed() {
  return /** @type {HTMLInputElement|null} */ (host?.querySelector('#nwc-input'))?.value ?? '';
}

/** @param {KeyboardEvent} e */
function onKeydown(e) {
  if (e.key === 'Enter' && /** @type {HTMLElement} */ (e.target)?.id === 'nwc-input') {
    e.preventDefault();
    checkSpelling();
  }
}

/** @param {MouseEvent} e */
function onClick(e) {
  const btn = /** @type {HTMLElement|null} */ (e.target)?.closest?.('[data-action]');
  if (!btn || !host?.contains(btn)) return;
  const action = btn.getAttribute('data-action');
  const c = state.creature;

  switch (action) {
    case 'start-meet': {
      state.creature = pickCreature(lessonStoryPhase(), loadRecords());
      go('story');
      break;
    }
    case 'map':
      state.showMap = true;
      render();
      break;
    case 'to-hear':
      state.bank = tileBank(c.practise[0]);
      go('hear');
      break;
    case 'say':
    case 'say-reveal': {
      // Only real story words reach the voice; creature names never do.
      const word = btn.getAttribute('data-word') ?? '';
      if (word && c?.practise.includes(word)) audio.speakWord(word);
      if (action === 'say-reveal') {
        state.showMap = true;
        render();
      }
      break;
    }
    case 'to-see':
      go('see');
      break;
    case 'to-spell-new':
      state.bank = tileBank(c.name, [c.soundAlike, c.lookAlike]);
      state.usedTiles = false;
      go('spellNew');
      break;
    case 'tile': {
      state.usedTiles = true;
      const input = /** @type {HTMLInputElement|null} */ (host.querySelector('#nwc-input'));
      if (input) input.value += btn.getAttribute('data-letter') ?? '';
      break;
    }
    case 'back': {
      const input = /** @type {HTMLInputElement|null} */ (host.querySelector('#nwc-input'));
      if (input) input.value = input.value.slice(0, -1);
      break;
    }
    case 'check-spelling':
      checkSpelling();
      break;
    case 'start-check': {
      const pending = pendingMeeting(loadRecords());
      state.creature = pending ? creatureById(pending.id) : null;
      if (!state.creature) return go('home');
      state.options = checkOptions(state.creature);
      state.bank = tileBank(state.creature.name, [
        state.creature.soundAlike,
        state.creature.lookAlike,
      ]);
      state.usedTiles = false;
      go('spellCheck');
      break;
    }
    case 'pick':
      if (state.feedback) break;
      state.picked = btn.getAttribute('data-kind');
      finishCheck();
      break;
    case 'close':
      modalManager.close(MODAL_ID);
      state = blankState();
      render();
      break;
    default:
      break;
  }
}

/** @param {string} stage */
function go(stage) {
  state.stage = stage;
  state.feedback = '';
  state.showMap = false;
  render();
}

function checkSpelling() {
  const c = state.creature;
  if (!c) return;
  const answer = typed().trim();
  if (!answer) return;

  if (state.stage === 'hear') {
    const word = c.practise[0];
    state.feedback =
      answer.toLowerCase() === word
        ? `Yes! You built "${word}".`
        : `Good try. The word is "${word}".`;
    return render();
  }

  const result = scoreSpelling(answer, c);
  const records = loadRecords();

  if (state.stage === 'spellNew') {
    records.push({
      id: c.id,
      metAt: Date.now(),
      spelledAtMeet: result,
      spelledAtMeetWithTiles: state.usedTiles,
    });
    saveRecords(records);
    state.feedback =
      result === 'exact' ? `Yes! Its name is ${c.name}.` : `Good try. Its name is ${c.name}.`;
    return render();
  }

  if (state.stage === 'spellCheck') {
    // Nothing is revealed yet: the choices come next and must not be
    // answered from what the child is told here.
    state.spelled = result;
    go('pick');
  }
}

/** Save both day-two answers, then show the name. */
function finishCheck() {
  const c = state.creature;
  if (!c) return;
  const records = loadRecords();
  const pending = pendingMeeting(records);
  if (pending && pending.id === c.id) {
    pending.checkedAt = Date.now();
    pending.spelled = /** @type {any} */ (state.spelled ?? 'other');
    pending.spelledWithTiles = state.usedTiles;
    pending.picked = /** @type {any} */ (state.picked ?? undefined);
    saveRecords(records);
  }
  const remembered = state.spelled === 'exact' || state.picked === 'right';
  state.feedback = remembered
    ? `You remembered! Its name is ${c.name}.`
    : `Its name is ${c.name}. New words take a few goes to stick.`;
  render();
}
