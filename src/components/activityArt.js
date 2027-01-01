/**
 * Giri's illustrated activity collection. The illustrations are decorative:
 * never show the current answer, replace a label, or change the exercise.
 * Every playable mode and home destination has an individually drawn scene.
 */
const BASE = import.meta.env.BASE_URL;

export const MODE_ART = Object.freeze({
  first: 'first',
  last: 'last',
  middle: 'middle',
  oralSegment: 'tap-sounds',
  train: 'train',
  oddOneOut: 'odd-one-out',
  wordCount: 'word-count',
  syllable: 'syllables',
  soundHunt: 'sound-hunt',
  hear: 'hear-choose',
  blend: 'blend',
  classicBlend: 'listen-blend',
  segment: 'segment',
  missing: 'missing',
  wordSort: 'word-sort',
  readAndTap: 'read-tap',
  fluencySprint: 'fluency',
  listenAndSpell: 'listen-spell',
  oralBlend: 'oral-blend',
  soundCount: 'sound-count',
});

export const DESTINATION_ART = Object.freeze({
  'review-words': 'review',
  'word-workout': 'workout',
  'new-word-check': 'new-word',
  'mistakes-den': 'mistakes',
  'ask-giri': 'ask',
  'home-roadmap': 'roadmap',
  'home-parent-dashboard': 'dashboard',
  'home-manage-players': 'players',
  'home-settings': 'settings',
  'home-ai-tutor': 'tutor',
  'home-teacher-unlock': 'unlock',
  'class-lesson': 'class-lesson',
  'letter-sounds': 'letter-sounds',
  'sight-words': 'sight-words',
  stories: 'stories',
  'grammar-mcq': 'grammar',
  'vocab-mcq': 'vocabulary',
  'cloze-castle': 'cloze-castle',
  'word-vault': 'word-vault',
  'comprehension-cloze': 'comprehension-cloze',
  'listening-comp': 'listening-comp',
  'oral-practice': 'oral-practice',
  'sentence-forge': 'sentence-forge',
  synthesis: 'synthesis',
  'editing-quest': 'editing',
  'writing-quest': 'writing',
  'situational-writing': 'situational',
  'visual-text': 'visual-text',
  'open-comprehension': 'open-comprehension',
  'paper-mode': 'exam-hub',
  'p1-practice-tests': 'p1-test',
  'p2-practice-tests': 'p2-test',
  'p3-practice-tests': 'p3-test',
  'p4-practice-tests': 'p4-test',
  'p5-practice-tests': 'p5-test',
  'p6-practice-tests': 'p6-test',
  'daily-challenge': 'daily',
  'personal-best': 'trophies',
});

const TABS = { today: 'today', learn: 'learn', extra: 'extra', grownups: 'grownups' };
const SECTIONS = {
  'home-core-section': 'early-reading',
  'home-quests-section': 'school-english',
  'home-parents-section': 'parent-section',
  'home-extra-section': 'bonus-section',
};
const GROUPS = {
  language: 'group-language',
  vocab: 'group-vocab',
  sentences: 'group-sentences',
  writing: 'group-writing',
  comprehension: 'group-comprehension',
  exam: 'group-exam',
};
export const JOURNEY_ART = Object.freeze({
  'phonemic-awareness': 'journey-hear',
  'letter-sounds': 'journey-letters',
  blending: 'journey-blend',
  'sight-words': 'journey-sight',
  stories: 'journey-stories',
  primary: 'journey-primary',
});
const SCREENS = {
  roadmap: 'roadmap',
  stories: 'stories',
  'letter-sounds': 'letter-sounds',
  'sight-match': 'sight-words',
  'sentence-forge': 'sentence-forge',
  'grammar-mcq': 'grammar',
  'vocab-mcq': 'vocabulary',
  'paper-mode': 'exam-hub',
  'cloze-castle': 'cloze-castle',
  'word-vault': 'word-vault',
  'editing-quest': 'editing',
  'writing-quest': 'writing',
};

const ASSET_KEYS = new Set([
  ...Object.values(MODE_ART),
  ...Object.values(DESTINATION_ART),
  ...Object.values(TABS),
  ...Object.values(SECTIONS),
  ...Object.values(GROUPS),
  ...Object.values(JOURNEY_ART),
  'wheel',
  'lesson-today',
  'lesson-done',
  'placement',
  'session-summary',
  'bedtime',
  'sight-learn',
  'sight-match',
  'sight-sentences',
  'name-it-first',
  'exam-practice',
  'exam-test',
  'exam-review',
]);

export function activityArtUrl(key) {
  return ASSET_KEYS.has(key) ? `${BASE}images/giri-activity-v1/${key}.webp` : '';
}

export function activityArtHtml(key, size = 72, extraClass = '') {
  const src = activityArtUrl(key);
  if (!src) return '';
  return `<img class="giri-activity-art ${extraClass}" src="${src}" alt="" aria-hidden="true" draggable="false" loading="lazy" decoding="async" width="${size}" height="${size}">`;
}

function artEl(key, size, extraClass = '') {
  const src = activityArtUrl(key);
  if (!src) return null;
  const img = document.createElement('img');
  img.className = `giri-activity-art ${extraClass}`;
  img.alt = '';
  img.setAttribute('aria-hidden', 'true');
  img.draggable = false;
  img.setAttribute('loading', 'lazy');
  img.setAttribute('decoding', 'async');
  img.width = size;
  img.height = size;
  // Assign the source last so detached offscreen images remain lazy.
  img.src = src;
  return img;
}

function replaceArt(host, key, size, extraClass = '') {
  if (!host) return;
  if (host.querySelector('.giri-activity-art')?.getAttribute('src') === activityArtUrl(key)) return;
  const img = artEl(key, size, extraClass);
  if (img) host.replaceChildren(img);
}

function prependArt(host, key, size, extraClass = '') {
  if (!host || host.querySelector(':scope > .giri-activity-art')) return;
  const img = artEl(key, size, extraClass);
  if (img) host.prepend(img);
}

/** Called once for static HTML. No answer surfaces or interactive controls are replaced. */
export function decorateActivityNavigation() {
  const profileImage = document.querySelector('#screen-profiles .profile-hero img');
  if (profileImage && !profileImage.classList.contains('giri-activity-art')) {
    profileImage.replaceWith(artEl('players', 124));
  }

  for (const card of document.querySelectorAll('#screen-home .mode-card[data-mode]')) {
    replaceArt(card.querySelector('.mode-icon'), MODE_ART[card.dataset.mode], 128);
  }
  for (const [id, key] of Object.entries(DESTINATION_ART)) {
    const button = document.getElementById('btn-' + id);
    replaceArt(button?.querySelector('.stories-banner-mascot, .home-parents-btn__icon'), key, 76);
  }
  for (const [id, key] of Object.entries(TABS)) {
    replaceArt(
      document.getElementById('home-tab-' + id)?.querySelector('.home-tab__icon'),
      key,
      34,
    );
  }
  for (const [id, key] of Object.entries(SECTIONS)) {
    const header = document.getElementById(id)?.querySelector('.home-section-header');
    prependArt(header, key, 72, 'giri-section-art');
    header?.classList.add('giri-section-header');
  }
  for (const [id, key] of Object.entries(GROUPS)) {
    prependArt(document.querySelector(`#screen-home [data-group="${id}"] > summary`), key, 54);
  }
  prependArt(document.querySelector('#screen-home .home-spin-label'), 'wheel', 72);
}

/** Inactive screens remain laid out offscreen; only request an illustration when opened. */
export function decorateActivityScreen(screenId) {
  const key = SCREENS[screenId.replace(/^screen-/, '')];
  if (!key) return;
  const header = document
    .getElementById(screenId)
    ?.querySelector('.stories-screen-header, .stories-header');
  if (!header) return;
  const previous = header.querySelector(
    '.stories-screen-mascot, :scope > span[aria-hidden="true"]',
  );
  if (previous) {
    const art = artEl(key, 48, 'giri-screen-art');
    if (art) previous.replaceWith(art);
  } else if (!header.querySelector('.giri-screen-art')) {
    const art = artEl(key, 48, 'giri-screen-art');
    if (art) header.append(art);
  }
  header.classList.add('giri-screen-header');
}

/** Reuse the matching navigation scene in the active game, safely away from the answer. */
export function setGameArtwork(mode, name) {
  const host = document.getElementById('game-progress');
  if (!host || !MODE_ART[mode]) return;
  let badge = host.querySelector('.giri-game-badge');
  if (!badge) {
    badge = document.createElement('span');
    badge.className = 'giri-game-badge';
    const label = document.createElement('span');
    label.className = 'giri-game-label';
    badge.append(label);
    host.prepend(badge);
  }
  const img = badge.querySelector('img');
  if (img?.getAttribute('src') !== activityArtUrl(MODE_ART[mode])) {
    img?.remove();
    const illustration = artEl(MODE_ART[mode], 48);
    if (illustration) badge.prepend(illustration);
  }
  badge.querySelector('.giri-game-label').textContent = name;
}

export function setPrimaryArtwork(kind) {
  const host = document.getElementById('primary-placeholder-icon');
  if (!host) return;
  replaceArt(host, DESTINATION_ART[kind], 48, 'giri-screen-art');
  host.closest('.stories-screen-header')?.classList.add('giri-screen-header');
}

/** Sight Words has three activities within the same screen. */
export function setSightArtwork(key) {
  const img = document.querySelector('#screen-sight-match .giri-screen-art');
  const src = activityArtUrl(key);
  if (img && src && img.getAttribute('src') !== src) img.src = src;
}
