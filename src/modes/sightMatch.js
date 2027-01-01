/**
 * PhonicsQuest – Sight Word Match
 *
 * A card-flip memory matching game for Dolch/Fry sight words.
 * Each quest has 5 word pairs (10 cards). Flip two at a time;
 * matched pairs stay face-up. Complete all 5 pairs to win.
 *
 * Public API:
 *   initSightMatch(container, onGoHome, onLearnQuest?, onSentenceQuest?)
 *                                                      – attach to DOM container
 *   showSightBrowser()                                 – render quest picker
 *   startSightMatchQuest(quest)                        – jump straight into game
 *   cleanupSightMatch()                                – remove event listeners
 *
 * Browser shows two actions per quest: "Learn Words" (calls `onLearnQuest`
 * with the quest object) and "Play Match" (starts the matching game). Quests
 * 1–10 (the easy tier) have a third, "Sentence Stars" (calls
 * `onSentenceQuest`), which reads the words in short decodable sentences —
 * see sightSentences.js. Quests
 * also display a status badge: Not started / Studied / Completed.
 */

import { setSightArtwork } from '../components/activityArt.js';
import { creditPractice } from '../modules/practiceCredit.js';
import { SIGHT_QUESTS, TIER_LABELS, getQuestsByTier } from '../data/sightwords.js';
import { lazyModule } from './lazy.js';

// sightStoryWeave pulls the full decodable-story bank (~135 kB of data) in
// just to badge quest cards with a linked story. Loading it on browser-open
// keeps stories.js out of the startup bundle.
const storyWeaveMod = lazyModule(() => import('../modules/sightStoryWeave.js'));
import { audio } from '../modules/audio.js';
import { store } from '../modules/store.js';

const BASE = import.meta.env.BASE_URL;

// ── Module state ───────────────────────────────────────────────────────────

let _container = null;
let _onGoHome = null;
let _onLearnQuest = null; // called when child taps "Learn Words" in browser
let _onSentenceQuest = null; // called when child taps "Sentence Stars" in browser

let _activeQuest = null; // current SIGHT_QUESTS entry
let _flipped = []; // indices of currently face-up (unmatched) cards
let _matched = new Set(); // indices of matched cards
let _busy = false; // prevents double-flip during delay
let _moveCount = 0;
let _fullscreenListener = null;

// ── Public API ─────────────────────────────────────────────────────────────

export function initSightMatch(container, onGoHome, onLearnQuest, onSentenceQuest) {
  _container = container;
  _onGoHome = onGoHome;
  _onLearnQuest = onLearnQuest || null;
  _onSentenceQuest = onSentenceQuest || null;
}

export function showSightBrowser() {
  _activeQuest = null;
  _renderBrowser();
}

/**
 * Start the matching game for a specific quest, bypassing the browser.
 * Used by `sightLearn.js` when the child taps "Ready to play the matching
 * game?" so the hand-off is seamless.
 */
export function startSightMatchQuest(quest) {
  if (!quest) return;
  _startQuest(quest);
}

export function cleanupSightMatch() {
  if (_container) _container.innerHTML = '';
  _activeQuest = null;
  _flipped = [];
  _matched = new Set();
  _busy = false;
  if (_fullscreenListener) {
    document.removeEventListener('fullscreenchange', _fullscreenListener);
    _fullscreenListener = null;
  }
}

// ── Browser (quest picker) ─────────────────────────────────────────────────

async function _renderBrowser() {
  setSightArtwork('sight-words');
  if (!_container) return;

  const { getStoryForQuest } = await storyWeaveMod.load();
  if (!_container || _activeQuest) return; // navigated away while loading

  const completedQuests = store.get('sightQuestsCompleted') || {};
  const studiedQuests = store.get('sightQuestsStudied') || {};
  const sentenceQuests = store.get('sightSentencesCompleted') || {};

  const tiers = ['easy', 'medium', 'hard'];
  let html = '<div class="sm-browser">';

  for (const tier of tiers) {
    const meta = TIER_LABELS[tier];
    const quests = getQuestsByTier(tier);

    html += `
      <div class="sm-tier">
        <div class="sm-tier-header">
          <span class="sm-tier-icon">${meta.icon}</span>
          <div>
            <div class="sm-tier-label" style="color:${meta.color}">${meta.label}</div>
            <div class="sm-tier-desc">${meta.desc}</div>
          </div>
        </div>
        ${
          tier === 'hard'
            ? `
        <p class="sm-tier-note" role="note">
          ✏️ These are P4–P6 spelling words — after matching them, spot them
          misspelled in <button class="sm-tier-link" id="sm-goto-editing">Editing Quest</button>.
        </p>`
            : ''
        }
        <div class="sm-quest-grid">`;

    for (const quest of quests) {
      const done = Boolean(completedQuests[quest.id]);
      const studied = Boolean(studiedQuests[quest.id]);
      const status = done
        ? { cls: 'sm-quest-card--done', label: '✅ Completed' }
        : studied
          ? { cls: 'sm-quest-card--studied', label: '📖 Studied' }
          : { cls: 'sm-quest-card--new', label: '✨ Not started' };

      const preview = quest.words.slice(0, 3).join(' · ');
      // Every easy quest has sentences (pinned by sightSentences.test.js);
      // checked by tier so the sentence bank stays out of this bundle.
      const hasSentences = Boolean(_onSentenceQuest) && quest.tier === 'easy';
      const sentencesDone = Boolean(sentenceQuests[quest.id]);
      const linkedStory = getStoryForQuest(quest);
      const ariaQuest = `${quest.name} – words: ${quest.words.join(', ')} – ${status.label.replace(/^\W+\s*/, '')}`;

      html += `
        <div class="sm-quest-card ${status.cls}" data-quest="${quest.id}">
          <div class="sm-quest-card-head">
            <span class="sm-quest-icon" aria-hidden="true">${done ? '✅' : quest.icon}</span>
            <span class="sm-quest-name">${quest.name}</span>
            <span class="sm-quest-badge" aria-label="${status.label}">${status.label}</span>
          </div>
          <div class="sm-quest-preview" aria-hidden="true">${preview}…</div>
          ${linkedStory ? `<div class="sm-quest-story-link">📚 Spot these in “${linkedStory.title}” (Band ${linkedStory.band})</div>` : ''}
          <div class="sm-quest-actions">
            <button class="btn btn--ghost btn--sm sm-quest-action sm-quest-action--learn"
                    data-quest="${quest.id}" data-action="learn"
                    aria-label="${ariaQuest} – Learn words first">
              📖 Learn Words
            </button>
            <button class="btn btn--primary btn--sm sm-quest-action sm-quest-action--play"
                    data-quest="${quest.id}" data-action="play"
                    aria-label="${ariaQuest} – Play matching game">
              🃏 Play Match
            </button>
            ${
              hasSentences
                ? `<button class="btn btn--ghost btn--sm sm-quest-action sm-quest-action--sentences"
                    data-quest="${quest.id}" data-action="sentences"
                    aria-label="${ariaQuest} – Read the words in sentences${sentencesDone ? ' – done' : ''}">
              ${sentencesDone ? '🌟' : '⭐'} Sentence Stars${sentencesDone ? ' ✓' : ''}
            </button>`
                : ''
            }
          </div>
        </div>`;
    }

    html += '</div></div>';
  }

  html += '</div>';
  _container.innerHTML = html;

  document
    .getElementById('sm-goto-editing')
    ?.addEventListener('click', () => document.getElementById('btn-editing-quest')?.click());

  _container.querySelectorAll('.sm-quest-action').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const quest = SIGHT_QUESTS.find((q) => q.id === btn.dataset.quest);
      if (!quest) return;
      if (btn.dataset.action === 'sentences') {
        _onSentenceQuest?.(quest);
      } else if (btn.dataset.action === 'learn') {
        if (_onLearnQuest) _onLearnQuest(quest);
        else _startQuest(quest); // graceful fallback if learn isn't wired
      } else {
        _startQuest(quest);
      }
    });
  });
}

// ── Game ───────────────────────────────────────────────────────────────────

function _startQuest(quest) {
  _activeQuest = quest;
  _flipped = [];
  _matched = new Set();
  _busy = false;
  _moveCount = 0;

  // Build 10 cards: each word appears twice (as 'A' and 'B' pair)
  const cards = [];
  quest.words.forEach((word, i) => {
    cards.push({ word, pairId: i, cardId: i * 2 });
    cards.push({ word, pairId: i, cardId: i * 2 + 1 });
  });

  // Shuffle
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  _renderGame(quest, cards);
}

function _renderGame(quest, cards) {
  setSightArtwork('sight-match');
  if (!_container) return;

  let html = `
    <div class="sm-game" id="sm-game">
      <div class="sm-game-header">
        <div class="sm-game-title">${quest.icon} ${quest.name}</div>
        <div class="sm-game-words">Words: ${quest.words.join(' · ')}</div>
        <div class="sm-progress" id="sm-progress">Matches: 0 / ${quest.words.length}</div>
      </div>

      <div class="sm-card-grid" id="sm-card-grid" role="grid" aria-label="Matching cards">`;

  cards.forEach((card, idx) => {
    html += `
        <div class="sm-card" data-idx="${idx}" data-pair="${card.pairId}" data-word="${card.word}"
             role="gridcell" tabindex="0" aria-label="Card ${idx + 1}, face down">
          <div class="sm-card-inner">
            <div class="sm-card-front" aria-hidden="true">
              <span class="sm-card-number">${idx + 1}</span>
              <img src="${BASE}images/card-front.png" alt="" class="sm-card-mascot" draggable="false"/>
            </div>
            <div class="sm-card-mid" aria-hidden="true">
              <img src="${BASE}images/card-flip.png" alt="" class="sm-card-mascot" draggable="false"/>
            </div>
            <div class="sm-card-back">${card.word}</div>
          </div>
        </div>`;
  });

  html += `
      </div>

      <div class="sm-game-actions">
        <button class="btn btn--ghost btn--sm" id="sm-btn-back-to-quests">← Quests</button>
        <button class="btn btn--ghost btn--sm" id="sm-btn-fullscreen" aria-pressed="false">⛶ Full Screen</button>
        <span class="sm-moves" id="sm-moves">Moves: 0</span>
        <button class="btn btn--ghost btn--sm" id="sm-btn-quit">Menu</button>
      </div>
    </div>`;

  _container.innerHTML = html;

  // Bind card clicks
  _container.querySelectorAll('.sm-card').forEach((card) => {
    card.addEventListener('click', () => _onCardClick(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        _onCardClick(card);
      }
    });
  });

  // Graceful fallback: if a decorative card image fails to load (e.g. stale
  // cache or a deploy that's missing the asset), hide the broken <img> so the
  // card shows its gradient + number badge instead of a broken-image icon.
  _container.querySelectorAll('.sm-card-mascot').forEach((img) => {
    const hide = () => {
      img.style.display = 'none';
    };
    img.addEventListener('error', hide);
    // Catch images that already errored before this listener was attached.
    if (img.complete && img.naturalWidth === 0) hide();
  });

  document.getElementById('sm-btn-back-to-quests')?.addEventListener('click', () => {
    showSightBrowser();
  });

  document.getElementById('sm-btn-quit')?.addEventListener('click', () => {
    cleanupSightMatch();
    _onGoHome?.();
  });

  _bindFullscreenToggle();
}

function _bindFullscreenToggle() {
  const btn = document.getElementById('sm-btn-fullscreen');
  if (!btn || !document.fullscreenEnabled) {
    btn?.setAttribute('hidden', '');
    return;
  }

  const target = _container?.closest('.screen') || _container || document.documentElement;

  const syncLabel = () => {
    const active = document.fullscreenElement === target;
    btn.textContent = active ? '🗗 Exit Full Screen' : '⛶ Full Screen';
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  };

  _fullscreenListener = syncLabel;
  document.addEventListener('fullscreenchange', _fullscreenListener);
  syncLabel();

  btn.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement === target) {
        await document.exitFullscreen();
      } else {
        await target.requestFullscreen();
      }
    } catch {
      // Silent fallback when fullscreen is blocked by browser policy.
    }
  });
}

function _onCardClick(cardEl) {
  if (_busy) return;

  const idx = parseInt(cardEl.dataset.idx);
  if (_matched.has(idx)) return; // already matched
  if (_flipped.includes(idx)) return; // already face-up

  // Flip this card
  cardEl.classList.add('sm-card--flipped');
  cardEl.setAttribute('aria-label', `Card – ${cardEl.dataset.word}`);
  audio.playSfx('pop');
  audio.speakSightWord(cardEl.dataset.word);
  _flipped.push(idx);

  if (_flipped.length < 2) return;

  // Two cards face-up — check for match
  _busy = true;
  _moveCount++;
  const movesEl = document.getElementById('sm-moves');
  if (movesEl) movesEl.textContent = `Moves: ${_moveCount}`;

  const [idxA, idxB] = _flipped;
  const cardA = _container.querySelector(`.sm-card[data-idx="${idxA}"]`);
  const cardB = _container.querySelector(`.sm-card[data-idx="${idxB}"]`);

  if (cardA?.dataset.pair === cardB?.dataset.pair) {
    // Match!
    setTimeout(() => {
      cardA?.classList.add('sm-card--matched');
      cardB?.classList.add('sm-card--matched');
      cardA?.setAttribute('aria-label', `${cardA.dataset.word} – matched`);
      cardB?.setAttribute('aria-label', `${cardB.dataset.word} – matched`);
      _matched.add(idxA);
      _matched.add(idxB);
      _flipped = [];
      _busy = false;
      audio.playSfx('correct');

      const matchCount = _matched.size / 2;
      const progressEl = document.getElementById('sm-progress');
      if (progressEl)
        progressEl.textContent = `Matches: ${matchCount} / ${_activeQuest.words.length}`;

      if (_matched.size === _activeQuest.words.length * 2) {
        _onQuestComplete();
      }
    }, 400);
  } else {
    // No match — flip back after delay
    setTimeout(() => {
      cardA?.classList.remove('sm-card--flipped');
      cardB?.classList.remove('sm-card--flipped');
      cardA?.setAttribute('aria-label', `Card, face down`);
      cardB?.setAttribute('aria-label', `Card, face down`);
      _flipped = [];
      _busy = false;
      audio.playSfx('wrong');
    }, 900);
  }
}

function _onQuestComplete() {
  creditPractice('sight-words', _activeQuest.id);
  // Save completion
  const completed = store.get('sightQuestsCompleted') || {};
  completed[_activeQuest.id] = true;
  store.set('sightQuestsCompleted', completed);

  // Show celebration overlay
  const game = document.getElementById('sm-game');
  if (!game) return;

  const overlay = document.createElement('div');
  overlay.className = 'sm-complete-overlay';
  overlay.innerHTML = `
    <div class="sm-complete-panel">
      <div class="sm-complete-emoji">🎉</div>
      <h3 class="sm-complete-title">Quest Complete!</h3>
      <p class="sm-complete-sub">You matched all ${_activeQuest.words.length} sight words</p>
      <p class="sm-complete-moves">in ${_moveCount} moves</p>
      <div class="sm-complete-words">
        ${_activeQuest.words.map((w) => `<span class="sm-word-chip">${w}</span>`).join('')}
      </div>
      <div class="sm-complete-actions">
        <button class="btn btn--primary" id="sm-btn-next-quest">Next Quest →</button>
        <button class="btn btn--ghost btn--sm" id="sm-btn-replay">Play Again</button>
      </div>
    </div>`;
  game.appendChild(overlay);

  audio.playSfx('levelUp');

  document.getElementById('sm-btn-next-quest')?.addEventListener('click', () => {
    const currentIdx = SIGHT_QUESTS.findIndex((q) => q.id === _activeQuest.id);
    const next = SIGHT_QUESTS[currentIdx + 1];
    if (next) {
      _startQuest(next);
    } else {
      showSightBrowser();
    }
  });

  document.getElementById('sm-btn-replay')?.addEventListener('click', () => {
    _startQuest(_activeQuest);
  });
}
