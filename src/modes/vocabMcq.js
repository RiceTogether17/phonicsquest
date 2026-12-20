import { MCQ_ROUND_SIZE } from '../constants.js';
import { attachReadAloudButton } from '../components/readAloudButton.js';
import { renderMcqQuickStart } from './mcqBrowserShell.js';
import { questMastery } from '../modules/questMastery.js';
import { getDefaultPracticeLevel, isRecommendedLevel } from '../modules/practiceDefaults.js';
import { gamification } from '../modules/gamification.js';
import { store } from '../modules/store.js';
import { VOCAB_MCQ_ITEMS, VOCAB_MCQ_LEVELS, buildVocabMcqLevel } from '../data/vocabMcq.js';
import { VOCAB_CATEGORIES, VOCAB_CATEGORY_KEYS } from '../data/vocabCategories.js';
import { checkPostAttempt } from '../modules/remediationRouter.js';
import { freshPractice, getDueReviews, recordMcqAttempt } from '../modules/mcqReviewLane.js';
import { getWordGloss } from '../data/vocabGlosses.js';
import { VOCAB_TOPICS, getVocabTopic, topicWords } from '../data/vocabTopics.js';
import {
  buildTopicQuiz,
  exampleSentence,
  getTopicProgress,
  isWordLearned,
  recordTopicAnswer,
} from '../modules/vocabTopicQuiz.js';
import { escapeHtml, escapeAttr } from '../utils/escapeHtml.js';
import { html } from '../utils/html.js';
import { attachMcqAnswerLadder, attachGiriHint } from './mcqFeedback.js';
import {
  filterMcqItemsForDifficulty,
  MCQ_DIFFICULTIES,
  renderMcqDifficultyToggle,
} from './mcqDifficulty.js';

function _getVocabTip(category) {
  const cat = VOCAB_CATEGORIES[category] || {};
  return {
    rule:
      cat.rule ||
      `${cat.label || category} vocabulary questions test word meaning and usage in context.`,
    example: cat.example || 'Choose the word that best fits the sentence.',
    tip:
      cat.tip ||
      'Read the whole sentence carefully and test each option to find which sounds natural.',
  };
}

let _container = null;
let _onGoHome = null;
let _items = [];
let _idx = 0;
let _correct = 0;
let _scope = { level: null, category: null, label: 'All Skills', difficulty: 'normal' };
let _difficulty = 'normal';

let _streak = 0;
let _maxStreak = 0;
let _missed = [];
let _isRecovery = false;
let _sessionSkillStats = {}; // category -> { correct, total }
let _ruleCardsShown = 0; // teach-cards shown this session (capped)

/** Max rule cards to interleave per mixed session — a tutor teaches a few
 *  new things per sitting, not every concept at once. */
const MAX_RULE_CARDS_PER_SESSION = 3;

function _lessonKey(category) {
  return `vmcq:${category}`;
}

const RETEACH_AFTER_DAYS = 14;
const RETEACH_BELOW_SCORE = 0.6;

/**
 * "Taught" is not forever. A rule card counts as taught while the lesson is
 * recent OR the skill's mastery holds up; a pupil who is weak on a skill two
 * weeks after the lesson gets re-taught, the way a tutor would re-open the
 * rule before drilling on.
 */
function _hasBeenTaught(category) {
  const seenAt = (store.get('lessonsSeen') || {})[_lessonKey(category)];
  if (!seenAt) return false;
  const recentDays = (Date.now() - Date.parse(seenAt)) / 86_400_000;
  if (recentDays < RETEACH_AFTER_DAYS) return true;
  return questMastery.getSkillScore('vocabMcq', category) >= RETEACH_BELOW_SCORE;
}

function _markTaught(category) {
  const seen = { ...(store.get('lessonsSeen') || {}) };
  // Always refresh the timestamp — a re-teach restarts the recency window.
  seen[_lessonKey(category)] = new Date().toISOString();
  store.set('lessonsSeen', seen);
}

export function initVocabMcq(container, onGoHome) {
  _container = container;
  _onGoHome = onGoHome;
}

export function cleanupVocabMcq() {
  if (_container) _container.innerHTML = '';
}

export function getAllItems(bank = VOCAB_MCQ_ITEMS) {
  return VOCAB_MCQ_LEVELS.flatMap((level) => bank[level] || []);
}

export function getItemsForScope({ level = null, category = null } = {}, bank = VOCAB_MCQ_ITEMS) {
  const source = level ? bank[level] || [] : getAllItems(bank);
  return category ? source.filter((item) => item.category === category) : source;
}

export function countItemsForScope(scope = {}, bank = VOCAB_MCQ_ITEMS) {
  return getItemsForScope(scope, bank).length;
}

export function getCategoryCounts(bank = VOCAB_MCQ_ITEMS, categories = VOCAB_CATEGORY_KEYS) {
  return categories.map((category) => {
    const levels = {};
    let total = 0;
    for (const level of VOCAB_MCQ_LEVELS) {
      const count = countItemsForScope({ level, category }, bank);
      levels[level] = count;
      total += count;
    }
    return { category, total, levels };
  });
}

export function getLevelCounts(bank = VOCAB_MCQ_ITEMS, levels = VOCAB_MCQ_LEVELS) {
  return levels.map((level) => ({ level, total: countItemsForScope({ level }, bank) }));
}

function _categoryLabel(key) {
  return VOCAB_CATEGORIES[key]?.label || key;
}

function _scopeLabel(scope) {
  const left = scope.level || null;
  const right = scope.category ? _categoryLabel(scope.category) : null;
  return [left, right].filter(Boolean).join(' · ') || 'All Skills';
}

export function showVocabMcqBrowser() {
  if (!_container) return;

  const levelCounts = getLevelCounts();
  const categoryCounts = getCategoryCounts();
  let selectedLevel = _scope.level || getDefaultPracticeLevel();
  let selectedDifficulty = _scope.difficulty || _difficulty || 'normal';

  const render = () => {
    _container.innerHTML = `
      <div class="sfq-browser mcq-browser">
        <p class="sfq-instruction">Pick your level and how much support you want, then practise one vocabulary skill at a time — or mix them all together.</p>

        ${renderMcqQuickStart({
          prefix: 'vmcq',
          level: selectedLevel,
          recommended: isRecommendedLevel(selectedLevel),
          chooserHtml: `<section class="mcq-browser-section">
          <h3 class="mcq-browser-heading">Step 1 · Select Level</h3>
          <div class="sfq-browser-grid mcq-level-grid">
            ${levelCounts
              .map(
                ({ level, total }) => `
              <button class="sfq-level-btn mcq-level-card ${level === selectedLevel ? 'mcq-level-card--active' : ''}" data-pick-level="${level}">
                ${isRecommendedLevel(level) ? '<span class="mcq-level-rec" aria-label="Recommended level">⭐ For you</span>' : ''}
                <span class="sfq-level-name">${level}</span>
                <span class="mcq-count-badge">${total} items</span>
              </button>
            `,
              )
              .join('')}
          </div>
        </section>

        <section class="mcq-browser-section">
          <h3 class="mcq-browser-heading">Step 2 · Choose Support</h3>
          ${renderMcqDifficultyToggle({ selected: selectedDifficulty, prefix: 'vmcq' })}
        </section>

        <section class="mcq-browser-section">
          <h3 class="mcq-browser-heading">Step 3 · ${selectedLevel} Vocabulary Concepts</h3>
          <p class="mcq-browser-hint">New to a skill? Tap its card — you'll see the rule and an example before the questions begin.</p>
          <div class="sfq-actions">
            <button class="btn btn--primary" id="vmcq-start-level">Start ${selectedLevel} (All Skills)</button>
          </div>
          <div class="mcq-skill-grid">
            ${categoryCounts
              .map(({ category, levels }) => {
                const count = levels[selectedLevel] || 0;
                const meta = VOCAB_CATEGORIES[category] || {
                  icon: '📘',
                  label: category,
                  desc: '',
                };

                if (!count) {
                  return `
                  <button class="mcq-skill-card mcq-skill-card--disabled" disabled>
                    <div class="mcq-skill-title">${meta.icon} ${meta.label}</div>
                    <p class="mcq-skill-sub">Coming soon for ${selectedLevel}</p>
                  </button>`;
                }

                return `
                <button class="mcq-skill-card" data-scope-level="${selectedLevel}" data-scope-category="${category}">
                  <div class="mcq-skill-title">${meta.icon} ${meta.label}</div>
                  <p class="mcq-skill-sub">${meta.desc || ''}</p>
                  <p class="mcq-skill-sub"><span class="mcq-count-badge">${count} items in ${selectedLevel}</span></p>
                </button>`;
              })
              .join('')}
          </div>
        </section>`,
        })}

        ${_renderTopicSection(selectedLevel)}

        <div class="sfq-actions"><button class="btn btn--ghost" id="vmcq-home">← Home</button></div>
      </div>`;

    _container.querySelector('#vmcq-quick-start')?.addEventListener('click', () => {
      _startScope({ level: selectedLevel, category: null, difficulty: selectedDifficulty });
    });

    _container.querySelectorAll('[data-pick-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedLevel = btn.dataset.pickLevel;
        render();
      });
    });

    _container.querySelectorAll('[data-vmcq-difficulty]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedDifficulty = btn.dataset.vmcqDifficulty;
        render();
      });
    });

    _container.querySelector('#vmcq-start-level')?.addEventListener('click', () => {
      _startScope({ level: selectedLevel, category: null, difficulty: selectedDifficulty });
    });

    _container.querySelectorAll('[data-scope-level][data-scope-category]').forEach((btn) => {
      btn.addEventListener('click', () => {
        _startScope({
          level: btn.dataset.scopeLevel,
          category: btn.dataset.scopeCategory,
          difficulty: selectedDifficulty,
        });
      });
    });

    _container.querySelectorAll('[data-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        _renderTopicLesson(getVocabTopic(btn.dataset.topic), selectedLevel, selectedDifficulty);
      });
    });

    _container.querySelector('#vmcq-home')?.addEventListener('click', () => _onGoHome?.());
  };

  render();
}

function _topicsForLevel(level) {
  return VOCAB_TOPICS.filter((t) => !level || t.levels.includes(level));
}

function _renderTopicSection(level) {
  const topics = _topicsForLevel(level);
  const body = topics.length
    ? `<div class="mcq-skill-grid vt-topic-grid">
        ${topics
          .map((t) => {
            const { learned, total } = getTopicProgress(t);
            const done = learned === total;
            return `
            <button class="mcq-skill-card vt-topic-card" data-topic="${escapeAttr(t.id)}" aria-label="${escapeAttr(`${t.label}: ${learned} of ${total} words learned`)}">
              <div class="mcq-skill-title">${t.icon} ${escapeHtml(t.label)}</div>
              <p class="mcq-skill-sub"><span class="mcq-count-badge">${done ? '✅ ' : ''}${learned}/${total} words learned</span></p>
            </button>`;
          })
          .join('')}
      </div>`
    : `<p class="mcq-browser-hint">Topic word sets start at P4. Choose P4, P5 or P6 above to see them.</p>`;
  return `
    <section class="mcq-browser-section" aria-labelledby="vt-topics-heading">
      <h3 class="mcq-browser-heading" id="vt-topics-heading">📚 Learn Words by Topic</h3>
      <p class="mcq-browser-hint">Pick a topic. First read the 12 words and what they mean, then answer a question on each one: fill in the blank first, then find the word closest in meaning. A word is learned once you get it right twice.</p>
      ${body}
    </section>`;
}

const TOPIC_GROUP_LABELS = {
  noun: 'Naming words (nouns)',
  verb: 'Doing words (verbs)',
  adjective: 'Describing words (adjectives)',
  saying: 'Sayings',
};

function _renderTopicLesson(topic, level, difficulty) {
  if (!_container || !topic) return showVocabMcqBrowser();
  const words = topicWords(topic);
  const groups = [...new Set(words.map((w) => w.group))];
  const { learned, total } = getTopicProgress(topic);
  const wordRow = (w) => html`
    <li class="vt-word">
      <button type="button" class="vt-say-btn" data-say="${w.word}" aria-label="${`Hear ${w.word}`}">🔊</button>
      <span class="vt-word-text"><strong>${w.word}</strong>${isWordLearned(topic.id, w.word) ? ' ✅' : ''} — ${w.meaning}<br><em>${exampleSentence(w)}</em></span>
    </li>`;
  const groupBlock = (g) => html`
    <div class="mcq-rule-section">
      <p class="mcq-rule-label">${TOPIC_GROUP_LABELS[g] || g}</p>
      <ul class="vt-word-list">${words.filter((w) => w.group === g).map(wordRow)}</ul>
    </div>`;
  _container.innerHTML = html`
    <div class="mcq-rule-card vt-lesson" role="region" aria-label="${`Words for ${topic.label}`}">
      <div class="mcq-rule-icon">${topic.icon}</div>
      <h2 class="mcq-rule-title">${topic.label}</h2>
      <p class="mcq-rule-intro">Read each word, what it means and how it is used. Tap 🔊 to hear it. Then try the quiz. (${learned}/${total} learned)</p>
      ${groups.map(groupBlock)}
      <div class="sfq-actions">
        <button class="btn btn--primary" id="vt-start">Start the quiz →</button>
        <button class="btn btn--ghost" id="vt-back">← Back to topics</button>
      </div>
    </div>`.toString();

  // Open the word card at its first word, not wherever the topic list was scrolled to.
  for (let el = _container; el; el = el.parentElement) el.scrollTop = 0;
  window.scrollTo?.(0, 0);

  _container.querySelectorAll('[data-say]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const entry = words.find((w) => w.word === btn.dataset.say);
      if (!entry) return;
      try {
        const { audio } = await import('../modules/audio.js');
        audio.cancelSpeech?.();
        await audio.speakText(`${entry.word}. ${entry.meaning}. ${exampleSentence(entry)}`);
      } catch {
        /* no voice on this device: the words are still on screen */
      }
    });
  });
  _container
    .querySelector('#vt-start')
    ?.addEventListener('click', () => _startTopic(topic, level, difficulty));
  _container.querySelector('#vt-back')?.addEventListener('click', () => showVocabMcqBrowser());
}

function _startTopic(topic, level, difficulty = _difficulty) {
  _difficulty = MCQ_DIFFICULTIES[difficulty]?.key || 'normal';
  _scope = { level, category: null, topic: topic.id, label: topic.label, difficulty: _difficulty };
  _items = buildTopicQuiz(topic, { level });
  _idx = 0;
  _correct = 0;
  _streak = 0;
  _maxStreak = 0;
  _missed = [];
  _sessionSkillStats = {};
  _isRecovery = false;
  _ruleCardsShown = MAX_RULE_CARDS_PER_SESSION; // the word card was the lesson
  _renderQuestion();
}

function _adaptiveShuffle(items) {
  return [...items].sort((a, b) => {
    const sa = questMastery.getSkillScore('vocabMcq', a.category);
    const sb = questMastery.getSkillScore('vocabMcq', b.category);
    return sa - sb + (Math.random() - 0.5) * 0.3;
  });
}

function _startScope({
  level = null,
  category = null,
  label = '',
  difficulty = _difficulty,
  topic = null,
} = {}) {
  if (topic && getVocabTopic(topic)) return _startTopic(getVocabTopic(topic), level, difficulty);
  _difficulty = MCQ_DIFFICULTIES[difficulty]?.key || 'normal';
  _scope = {
    level,
    category,
    label: label || _scopeLabel({ level, category }),
    difficulty: _difficulty,
  };

  // Rebuild items fresh each session so the random seed varies (not frozen at module load).
  const freshBank = level
    ? { [level]: buildVocabMcqLevel(level) }
    : Object.fromEntries(VOCAB_MCQ_LEVELS.map((l) => [l, VOCAB_MCQ_ITEMS[l]]));
  _items = _adaptiveShuffle(
    filterMcqItemsForDifficulty(getItemsForScope({ level, category }, freshBank), {
      level,
      difficulty: _difficulty,
    }),
  );

  // Paper Mode sets its own length; everything else gets a finishable round
  // rather than the whole bank. See MCQ_ROUND_SIZE in constants.js.
  const limit = store.get('paperItemLimit');
  store.set('paperItemLimit', null);
  const roundSize = limit || MCQ_ROUND_SIZE;
  const gradeIndex = VOCAB_MCQ_LEVELS.indexOf(level);
  _items = freshPractice(
    'vocabMcq',
    _items,
    VOCAB_MCQ_ITEMS[VOCAB_MCQ_LEVELS[gradeIndex - 1]],
    gradeIndex < 0 ? [] : VOCAB_MCQ_ITEMS[VOCAB_MCQ_LEVELS[gradeIndex + 1]],
  ).slice(0, roundSize);

  // A tutor opens with yesterday's corrections: questions missed in earlier
  // sessions that are due again lead the round (same scope only).
  const dueReviews = getDueReviews('vocabMcq', { level, category });
  if (dueReviews.length) {
    const reviewSeeds = new Set(dueReviews.map((review) => review.seedId));
    _items = [...dueReviews, ..._items.filter((it) => !reviewSeeds.has(it.seedId))].slice(
      0,
      roundSize,
    );
  }

  _idx = 0;
  _correct = 0;
  _streak = 0;
  _maxStreak = 0;
  _missed = [];
  _sessionSkillStats = {};
  _isRecovery = false;
  _ruleCardsShown = 0;
  if (_scope.category && !_isRecovery) {
    _renderRuleCard(_scope.category, () => _renderQuestion());
  } else {
    _renderQuestion();
  }
}

function _startRecovery() {
  _items = _adaptiveShuffle(_missed);
  _idx = 0;
  _correct = 0;
  _streak = 0;
  _maxStreak = 0;
  _missed = [];
  _sessionSkillStats = {};
  _isRecovery = true;
  _ruleCardsShown = MAX_RULE_CARDS_PER_SESSION; // recovery rounds don't re-teach
  _renderQuestion();
}

export function startVocabMcqLevel(level, difficulty = _difficulty) {
  if (!_container) return;
  _startScope({ level, category: null, label: level, difficulty });
}

function _streakBadge() {
  if (_streak < 2) return '';
  const icon = _streak >= 10 ? '🔥' : _streak >= 5 ? '⚡' : '✨';
  return `<span class="mcq-streak" aria-label="${_streak} in a row">${icon} ${_streak}</span>`;
}

function _renderClueWords(item) {
  if (!item.clueWords || item.clueWords.length === 0) return '';
  return `
    <div class="mcq-clue-words">
      <strong>🔍 Clue words:</strong>
      ${item.clueWords.map((w) => `<span class="mcq-clue-chip">${escapeHtml(w)}</span>`).join(' ')}
    </div>
  `;
}

/** Explicit task instruction, the way a teacher frames a question before pupils
 *  attempt it. Fill-in-the-blank stems and direct questions need different framing. */
function _taskInstruction(item) {
  if (item.taskInstruction) return item.taskInstruction;
  return /___/.test(item.q || '')
    ? 'Read the whole sentence first, then choose the word that fits the blank.'
    : 'Read the question carefully, then choose the best answer.';
}

/** The stem, with the tested word underlined for closest-meaning questions. */
function _questionHtml(item) {
  const q = item.q || '';
  const safe = (item.underline || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = safe ? new RegExp(`\\b${safe}\\b`).exec(q) : null;
  if (!m) return escapeHtml(q);
  const at = m.index;
  const end = at + item.underline.length;
  return `${escapeHtml(q.slice(0, at))}<u class="vmcq-underline">${escapeHtml(item.underline)}</u>${escapeHtml(q.slice(end))}`;
}

function _renderQuestion() {
  if (!_container) return;
  const item = _items[_idx];
  if (!item) return _renderDone();

  // Teach before practice: the first time this profile meets a category in a
  // mixed session, show its rule card first (scoped sessions teach at start).
  if (
    !item.topic &&
    !_hasBeenTaught(item.category) &&
    _ruleCardsShown < MAX_RULE_CARDS_PER_SESSION
  ) {
    return _renderRuleCard(item.category, () => _renderQuestion());
  }

  const progressPct = Math.round((_idx / _items.length) * 100);
  const roundLabel = _isRecovery ? `Recovery · ${_scope.label}` : _scope.label;

  // Shuffle choices at render time so position doesn't become a memory cue on replays.
  const displayChoices = [...item.choices].sort(() => Math.random() - 0.5);

  _container.innerHTML = `
    <div class="mcq-game" role="region" aria-label="Vocabulary question ${_idx + 1} of ${_items.length}">
      <div class="sfq-header">
        <span class="sfq-badge">${_isRecovery ? '🔄' : '📖'} ${escapeHtml(roundLabel)}</span>
        ${_streakBadge()}
        <span class="sfq-progress" aria-label="Question ${_idx + 1} of ${_items.length}">${_idx + 1}/${_items.length}</span>
      </div>
      <div class="sq-progress-bar"><div class="sq-progress-fill" style="width:${progressPct}%"></div></div>
      <p class="mcq-category-tag">${item.isReview ? '🔄 Review · ' : ''}${escapeHtml(_categoryLabel(item.category))}${_difficulty === 'challenge' ? ' · PSLE Challenge' : ''}</p>
      ${_difficulty === 'guided' && item.explain ? `<div class="mcq-learn-tip"><strong>📖 Before you answer:</strong> ${item.explain}</div>` : ''}
      <p class="mcq-task-instruction">${_taskInstruction(item)}</p>
      <p class="sfq-instruction">${_questionHtml(item)}</p>
      ${_difficulty === 'guided' ? _renderClueWords(item) : ''}
      <div class="pt-choices" role="group" aria-label="Answer choices">
        ${displayChoices.map((c) => `<button class="pt-choice-btn" data-choice="${escapeAttr(c)}" aria-label="Choose ${escapeAttr(c)}">${escapeHtml(c)}</button>`).join('')}
      </div>
      <div class="mcq-tools" id="vmcq-tools"></div>
      <button class="mcq-hint-btn" id="vmcq-rule-hint" aria-expanded="false">💡 Stuck? Show the rule</button>
      <div class="mcq-hint-panel" id="vmcq-hint-panel" hidden></div>
      <p class="pt-grammar-hint" id="vmcq-hint" role="status" aria-live="polite"></p>
      <div class="vmcq-next-wrap" id="vmcq-next-wrap" style="display:none">
        <button class="btn btn--primary vmcq-next-btn" id="vmcq-next" aria-label="Next question"></button>
      </div>
    </div>`;

  // Reading the stem must not be what a grammar question tests.
  attachReadAloudButton(_container.querySelector('#vmcq-tools'), () => ({
    question: item.q,
    choices: displayChoices,
  }));

  const nextWrap = _container.querySelector('#vmcq-next-wrap');
  const nextBtn = _container.querySelector('#vmcq-next');
  if (nextBtn) {
    const isLast = _idx + 1 >= _items.length;
    nextBtn.textContent = isLast ? 'See Results →' : 'Next →';
    nextBtn.setAttribute('aria-label', isLast ? 'See results' : 'Next question');
    nextBtn.addEventListener('click', () => {
      _idx += 1;
      _renderQuestion();
    });
  }

  attachMcqAnswerLadder({
    root: _container,
    item,
    feedbackEl: _container.querySelector('#vmcq-hint'),
    nextWrap,
    nextBtn,
    mode: 'vocabMcq',
    domain: 'vocab',
    skillLabel: _categoryLabel(item.category),
    level: _scope.level || item.level,
    showClueWords: _difficulty !== 'challenge',
    tip: _getVocabTip(item.category),

    // The mark is the first attempt — see the note in mcqFeedback.js.
    onFirstAttempt: (ok) => {
      if (ok) {
        _correct += 1;
        _streak += 1;
        _maxStreak = Math.max(_maxStreak, _streak);
        gamification.recordCorrect();
      } else {
        _streak = 0;
        _missed.push(item);
        gamification.recordWrong();
      }

      const stat =
        _sessionSkillStats[item.category] ||
        (_sessionSkillStats[item.category] = { correct: 0, total: 0 });
      stat.total += 1;
      if (ok) stat.correct += 1;

      if (item.topic) recordTopicAnswer(item.topic, item.topicWord || item.answer, ok);
      questMastery.updateSkill('vocabMcq', item.category, ok);
      // Misses enter the spaced-review lane; recovered items leave it.
      // Recovery rounds hold the review box: answering correctly seconds
      // after the miss shows recall with help, not retention.
      recordMcqAttempt('vocabMcq', item, ok, Date.now(), { promote: !_isRecovery });
      questMastery.recordAttempt({
        quest: 'vocabMcq',
        skill: item.category,
        correct: ok,
        level: _scope.level || 'Mixed',
      });
    },

    extraHtml: (_chosen, ok) => {
      // Teach the word itself on every reveal — a right guess is not yet
      // knowledge, and a wrong answer deserves the actual meaning.
      const gloss = item.topicMeaning || getWordGloss(item.answer);
      const glossWord = item.topicWord || item.answer;
      let html = gloss
        ? `<p class="tf-section tf-section--wordcard"><span class="tf-section__icon" aria-hidden="true">📖</span> <strong>${escapeHtml(glossWord)}</strong> — ${escapeHtml(gloss)}</p>`
        : '';
      if (ok) return html;
      const suggestion = checkPostAttempt('vocabMcq', item.category, false);
      if (suggestion && suggestion.type === 'redirect') {
        html += `<p class="tf-section tf-section--redirect"><span class="tf-section__icon" aria-hidden="true">🧭</span> ${escapeHtml(suggestion.message)}</p>`;
      }
      return html;
    },
  });

  const ruleHintBtn = _container.querySelector('#vmcq-rule-hint');
  const ruleHintPanel = _container.querySelector('#vmcq-hint-panel');
  if (ruleHintBtn && ruleHintPanel) {
    ruleHintBtn.addEventListener('click', () => {
      const wasHidden = ruleHintPanel.hidden;
      ruleHintPanel.hidden = !wasHidden;
      ruleHintBtn.setAttribute('aria-expanded', String(wasHidden));
      ruleHintBtn.textContent = wasHidden ? '💡 Hide the rule' : '💡 Stuck? Show the rule';
      if (wasHidden) {
        const tip = _getVocabTip(item.category);
        ruleHintPanel.innerHTML = `
          <p class="mcq-hint-rule"><strong>Rule:</strong> ${escapeHtml(tip.rule)}</p>
          <p class="mcq-hint-eg"><em>${escapeHtml(tip.example)}</em></p>
          <p class="mcq-hint-tip">${escapeHtml(tip.tip)}</p>`;
        attachGiriHint(ruleHintPanel, {
          item,
          categoryLabel: VOCAB_CATEGORIES[item.category]?.label || item.category,
          level: _scope.level || item.level,
        });
      }
    });
  }
}

// Per-skill breakdown for this session, sorted weakest-first so the child
// can see at a glance which concepts to revisit. Only shown when more than
// one category was practised (a single-skill session needs no breakdown).
function _renderSkillBreakdown() {
  const entries = Object.entries(_sessionSkillStats).filter(([, s]) => s.total > 0);
  if (entries.length === 0) return '';

  const rows = entries
    .map(([cat, s]) => ({
      cat,
      pct: Math.round((s.correct / s.total) * 100),
      correct: s.correct,
      total: s.total,
    }))
    .sort((a, b) => a.pct - b.pct)
    .map(({ cat, pct, correct, total }) => {
      const barColour =
        pct >= 70
          ? 'var(--color-success)'
          : pct >= 40
            ? 'var(--color-primary)'
            : 'var(--color-error)';
      return `
        <tr class="sq-skill-table-row ${pct < 50 ? 'sq-skill-table-row--weak' : ''}">
          <th scope="row" class="sq-skill-name">${escapeHtml(_categoryLabel(cat))}</th>
          <td class="sq-skill-score">${correct}/${total}</td>
          <td><div class="sq-skill-track" aria-hidden="true"><div class="sq-skill-bar" style="width:${pct}%;background:${barColour}"></div></div></td>
          <td class="sq-skill-pct">${pct}%${pct < 50 ? ' · weak' : ''}</td>
        </tr>`;
    })
    .join('');

  return `<h4 class="sq-skills-heading">Skill breakdown</h4><table class="sq-skills-table"><thead><tr><th>Skill</th><th>Score</th><th>Progress</th><th>Accuracy</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function _renderRuleCard(category, onStart) {
  _ruleCardsShown += 1;
  _markTaught(category);
  const tip = _getVocabTip(category);
  const meta = VOCAB_CATEGORIES[category] || { icon: '📖', label: category };
  _container.innerHTML = `
    <div class="mcq-rule-card" role="region" aria-label="Vocabulary rule for ${escapeAttr(meta.label)}">
      <div class="mcq-rule-icon">${meta.icon}</div>
      <h2 class="mcq-rule-title">${escapeHtml(meta.label)}</h2>
      <p class="mcq-rule-intro">A quick lesson before you practise — read it once, then try the questions.</p>
      <div class="mcq-rule-body">
        <div class="mcq-rule-section">
          <p class="mcq-rule-label">📖 Rule</p>
          <p class="mcq-rule-text">${escapeHtml(tip.rule)}</p>
        </div>
        <div class="mcq-rule-section">
          <p class="mcq-rule-label">✏️ Example</p>
          <p class="mcq-rule-example">${escapeHtml(tip.example)}</p>
        </div>
        <div class="mcq-rule-section">
          <p class="mcq-rule-label">💡 Tip</p>
          <p class="mcq-rule-tip">${escapeHtml(tip.tip)}</p>
        </div>
      </div>
      <div class="sfq-actions">
        <button class="btn btn--primary" id="mcq-rule-start">Got it — start quiz →</button>
        <button class="btn btn--ghost" id="mcq-rule-skip">I know this rule — skip →</button>
      </div>
    </div>`;
  _container.querySelector('#mcq-rule-start')?.addEventListener('click', onStart);
  _container.querySelector('#mcq-rule-skip')?.addEventListener('click', onStart);
}

function _renderDone() {
  const total = _items.length;

  // Edge case: no items were ever served (bad scope/filter). Go back to menu instead of showing a 1-star, 0/0 result.
  if (total === 0) {
    showVocabMcqBrowser();
    return;
  }

  const accuracy = Math.round((_correct / total) * 100);
  const stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : accuracy > 0 ? 1 : 0;
  // Allow another recovery attempt even after a recovery round, so a struggling learner
  // isn't left with no way to retry the questions they got wrong.
  const hasMissed = _missed.length > 0;

  // A teacher always names the next step, not just the score.
  const nextSteps = [];
  if (hasMissed) {
    nextSteps.push(
      `Start with the Recovery Round — it replays only the ${_missed.length} question${_missed.length === 1 ? '' : 's'} you missed, while they are still fresh in your mind.`,
    );
  }
  if (accuracy < 70 && _difficulty !== 'guided') {
    nextSteps.push(
      'If this round felt hard, switch to Learn mode — you will see each rule before you answer.',
    );
  } else if (accuracy >= 90 && _difficulty !== 'challenge' && !hasMissed) {
    nextSteps.push(
      'You have mastered this round — try PSLE Challenge mode for exam-style questions without clue words.',
    );
  }
  const nextStepHtml = nextSteps.length
    ? `<p class="mcq-next-step">🧑‍🏫 <strong>Teacher's tip:</strong> ${nextSteps.join(' ')}</p>`
    : '';

  const skillRows = _renderSkillBreakdown();

  let focusTip = '';
  if (accuracy < 70) {
    const statEntries = Object.entries(_sessionSkillStats).filter(([, s]) => s.total > 0);
    if (statEntries.length > 0) {
      const [weakCat] = statEntries.sort(
        ([, a], [, b]) => a.correct / a.total - b.correct / b.total,
      )[0];
      const weakTip = _getVocabTip(weakCat);
      const weakMeta = VOCAB_CATEGORIES[weakCat] || { icon: '📖', label: weakCat };
      focusTip = `
        <div class="mcq-focus-tip">
          <p class="mcq-focus-tip-heading">${weakMeta.icon} Focus area: ${escapeHtml(weakMeta.label)}</p>
          <p class="mcq-focus-tip-rule">${escapeHtml(weakTip.rule)}</p>
          <p class="mcq-focus-tip-eg"><em>${escapeHtml(weakTip.example)}</em></p>
          <p class="mcq-focus-tip-tip">${escapeHtml(weakTip.tip)}</p>
        </div>`;
    }
  }

  _container.innerHTML = `
    <div class="sfq-browser" role="region" aria-label="Vocabulary MCQ results">
      <h2 class="sfq-title">${_isRecovery ? '🔄 Recovery Round Complete' : 'Vocabulary MCQ Complete'}</h2>
      <div class="sfq-stars" aria-label="${stars} stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
      <p class="sfq-instruction">${_correct}/${total} correct · ${accuracy}%</p>
      ${_maxStreak >= 3 ? `<p class="sfq-instruction">${_maxStreak >= 10 ? '🔥' : _maxStreak >= 5 ? '⚡' : '✨'} Best streak: ${_maxStreak} in a row</p>` : ''}
      <p class="sfq-instruction">${accuracy >= 90 ? 'Outstanding!' : accuracy >= 70 ? 'Great work — keep practising!' : accuracy > 0 ? 'Good effort — mistakes are how we learn!' : 'Keep trying — you can do it!'}</p>
      ${_topicDoneHtml()}${skillRows}${focusTip}${nextStepHtml}
      <div class="sfq-actions">
        ${hasMissed ? `<button class="btn btn--primary" id="vmcq-recovery">🔄 Recovery Round (${_missed.length})</button>` : ''}
        <button class="btn ${hasMissed ? 'btn--ghost' : 'btn--primary'}" id="vmcq-replay">Replay</button>
        ${_scope.topic ? '<button class="btn btn--ghost" id="vt-words">📚 See the words again</button>' : ''}
        <button class="btn btn--ghost" id="vmcq-menu">Back to Skill Menu</button>
      </div>
    </div>`;

  if (hasMissed)
    _container.querySelector('#vmcq-recovery')?.addEventListener('click', () => _startRecovery());
  _container.querySelector('#vmcq-replay')?.addEventListener('click', () => _startScope(_scope));
  _container.querySelector('#vmcq-menu')?.addEventListener('click', () => showVocabMcqBrowser());
  _container
    .querySelector('#vt-words')
    ?.addEventListener('click', () =>
      _renderTopicLesson(getVocabTopic(_scope.topic), _scope.level, _difficulty),
    );
}

function _topicDoneHtml() {
  const topic = _scope.topic ? getVocabTopic(_scope.topic) : null;
  if (!topic) return '';
  const { learned, total } = getTopicProgress(topic);
  const next =
    learned === total
      ? 'You have learned every word in this topic. Try using three of them in your next piece of writing.'
      : 'Play again: words you got right come back inside a sentence, so you practise using them.';
  return `<p class="mcq-next-step">📚 <strong>${escapeHtml(topic.label)}:</strong> ${learned}/${total} words learned. ${escapeHtml(next)}</p>`;
}
