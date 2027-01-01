// Teaching targets, not estimates of the probability of a correct response.
// Within a grade's own bank, move from direct retrieval to applying a rule
// across clauses. The same question always has the same reading demand.
import { filterMcqItemsForDifficulty } from './mcqDifficulty.js';
import { practiceSeedId } from '../data/practiceSeeds.js';

// Relative positions within a skill. The overlapping bands leave room for
// revision and a modest increase in demand as mastery improves.
const challengeTargets = [0.46, 0.58, 0.62, 0.7, 0.84, 0.98];
const targets = [0.16, 0.31, 0.43, 0.56, 0.69, 0.82];
const grade = (level) => (/^p[1-6]$/i.test(level) ? Number(level[1]) : 3);
const words = (text) => String(text || '').match(/[a-z]+(?:['’-][a-z]+)*/gi) || [];
const complex =
  /\b(?:although|unless|despite|whereas|neither|either|whom|whose|however|by the time|even though|instead of|would have|had been|provided that)\b/gi;
const introductory = new Set([
  'articles',
  'pronouns',
  'simplePast',
  'svAgreement',
  'demonstratives',
  'prepositions',
  'whQuestions',
  'contextInference',
  'definitionMatch',
  'bodyPartsAnimals',
  'placeNouns',
  'actionVerbs',
  'emotionAdjectives',
  'soundVerbs',
]);
const extension = new Set([
  'proverbsSayings',
  'idiomaticExpressions',
  'scienceTechTerms',
  'socialStudiesVocab',
  'morphologicalAffix',
  'phrasalVerbs',
  'inversion',
  'reportedSpeech',
  'conditionals',
  'passiveVoice',
  'perfectContinuousTenses',
  'pastPerfect',
  'relativeClauses',
  'nounClauses',
]);
function textLoad(text) {
  const tokens = words(text);
  return (
    tokens.length +
    tokens.filter((w) => w.length >= 8).length * 2 +
    (text.match(complex) || []).length * 5
  );
}
export function mcqDemand(item) {
  const { q, choices, answer, category } = item;
  const similar = choices.some(
    (c) =>
      c !== answer &&
      c.slice(0, 3).toLowerCase() === answer.slice(0, 3).toLowerCase() &&
      answer.length >= 3,
  );
  const embedded =
    category === 'svAgreement' && /\b(?:of|nor|or|who|that)\b/i.test(q.split('___')[0]);
  return (
    textLoad(q) +
    (item.contextType === 'multi' ? 4 : 0) +
    (similar ? 3 : 0) +
    (embedded ? 6 : 0) +
    (extension.has(category) ? 6 : 0) +
    choices.reduce((s, c) => s + textLoad(c), 0) / choices.length +
    Math.min(4, Math.max(0, answer.length - 5) * 0.5)
  );
}

// Two sentences alone do not make an upper-primary question demanding.
// Include challenging single-sentence choices and reserve enough items for
// narrow skills, even when the preferred band is smaller than the round.
export function gradePool(pool, { level, difficulty, size = 10 }) {
  let preferred = filterMcqItemsForDifficulty(pool, { level, difficulty });
  const year = grade(level);
  if (difficulty === 'guided') {
    // Grade-specific questions carry their own year's vocabulary, so most
    // are rated 3. Admit them to the guided pool and let calibratedRound
    // keep only the easier ones for this band.
    const kept = new Set(preferred);
    preferred = preferred.concat(pool.filter((item) => item.gradeFocus && !kept.has(item)));
  }
  if (difficulty === 'challenge' && year >= 4) {
    const hard = new Set(preferred);
    const threshold = 15 + (year - 4) * 4;
    const varied = pool.filter((item) => {
      const load = mcqDemand(item);
      return (
        load >= threshold &&
        (hard.has(item) ||
          item.difficulty === 3 ||
          extension.has(item.category) ||
          item.clueWords?.length)
      );
    });
    if (varied.length >= size) preferred = varied;
  }
  return preferred.length >= size ? preferred : pool;
}

// Keep freshPractice's unseen-first and neighbouring-grade tie breaks.
// A category gets its own range so a short but subtle grammar item need
// not compete with a long vocabulary stem for a challenge slot.
export function calibratedRound(
  items,
  { level, difficulty = 'normal', size = 10, mastery = () => 0.5, random = Math.random },
) {
  const year = grade(level);
  const groups = new Map();
  const seeds = new Set();
  for (const item of items) {
    if (item.seedId && seeds.has(item.seedId)) continue;
    seeds.add(item.seedId);
    if (!groups.has(item.category)) groups.set(item.category, []);
    groups.get(item.category).push({ item, load: mcqDemand(item) });
  }
  const mixed = groups.size > 1;
  // Don't let a small filtered pool shorten the requested round.
  const basicCount = Array.from(groups).reduce(
    (count, [key, rows]) => count + (extension.has(key) ? 0 : rows.length),
    0,
  );
  const lanes = [];
  for (const [category, rows] of groups) {
    const skill = mastery(category);
    const shift = difficulty === 'guided' ? -0.26 : (skill - 0.5) * 0.3;
    const target =
      difficulty === 'challenge'
        ? challengeTargets[year - 1]
        : Math.max(0, Math.min(1, targets[year - 1] + shift));
    rows.sort((a, b) => a.load - b.load);
    // Guided compares a grade-specific question with the other questions
    // written for this year, so it gets the easier half of the new material.
    const authoredRows = rows.filter((row) => row.item.gradeFocus);
    for (const [i, row] of rows.entries()) {
      const distance = Math.abs(i / Math.max(1, rows.length - 1) - target);
      row.rank = distance + random() * 0.16;
      // Reserve grade-focused questions only if they fit the current band's
      // demand, especially when selecting the harder Challenge round.
      const place =
        difficulty === 'guided' && row.item.gradeFocus
          ? authoredRows.indexOf(row) / Math.max(1, authoredRows.length - 1)
          : i / Math.max(1, rows.length - 1);
      row.focusFit =
        difficulty === 'normal' || (difficulty === 'challenge' ? place >= 0.6 : place <= 0.45);
      if (
        year <= 2 &&
        difficulty !== 'challenge' &&
        ((row.item.contextType === 'multi' && words(row.item.q).length > 14) ||
          /\b(?:neither|either|whom|whose)\b/i.test(row.item.q))
      )
        row.rank += 2;
    }
    rows.sort((a, b) => Number(!!a.item.isReview) - Number(!!b.item.isReview) || a.rank - b.rank);
    // In a mixed round, reserve abstract expressions for later. An explicitly
    // chosen skill is always available, including for a pupil working ahead.
    const advanced = extension.has(category);
    if (mixed && year === 1 && advanced && basicCount >= size) continue;
    const bias =
      year <= 2
        ? advanced
          ? 0.44
          : introductory.has(category)
            ? -0.14
            : 0
        : year >= 5 && advanced
          ? -0.13
          : 0;
    const priority =
      skill +
      bias +
      random() * 0.35 -
      (difficulty === 'challenge' && year >= 4 ? Math.min(0.25, rows[0].load / 150) : 0);
    lanes.push({ rows, priority });
  }

  // Reserve most of a mixed practice round for genuinely grade-specific
  // unseen material, where the selected learning band has enough of it.
  // Round one still begins with the weakest skill; targeted revision, narrow
  // categories and an exhausted grade bank retain their existing fallback.
  const focus = (row) =>
    row.focusFit && !row.item.isReview && (row.item.gradeFocus || row.item.gradeNovel);
  const authored = (row) => focus(row) && row.item.gradeFocus;
  // Guided keeps a smaller share so its round stays easier than Practise.
  const focusGoal = Math.min(
    Math.ceil(size * (difficulty === 'guided' ? 0.5 : 0.7)),
    lanes.reduce((n, lane) => n + lane.rows.filter(focus).length, 0),
  );
  let focusCount = 0;
  const result = [];
  while (result.length < size && lanes.length) {
    const reserve = result.length > 0 && focusCount < focusGoal;
    // A grade-specific item must still be from the chosen skill and
    // difficulty pool; the within-skill order is calibrated above.
    const candidates = reserve ? lanes.filter((lane) => lane.rows.some(focus)) : lanes;
    const available = candidates.length ? candidates : lanes;
    available.sort(
      (a, b) =>
        Number(!!a.rows[0].item.isReview) - Number(!!b.rows[0].item.isReview) ||
        a.priority - b.priority,
    );
    const lane = available[0];
    lanes.splice(lanes.indexOf(lane), 1);
    let index = 0;
    if (reserve && candidates.length) {
      // Prefer originals explicitly authored for this year over incidental
      // novelty caused by a neighbouring year's different category list.
      const originalIndex = lane.rows.findIndex(authored);
      index = originalIndex >= 0 ? originalIndex : lane.rows.findIndex(focus);
    }
    const [selected] = lane.rows.splice(index, 1);
    if (focus(selected)) focusCount += 1;
    result.push(selected.item);
    if (lane.rows.length) {
      lane.priority += 0.42;
      lanes.push(lane);
    }
  }
  return result;
}

export function passageDemand(p) {
  const gaps = p.answers.length;
  const extra = Math.max(0, p.wordBank.length - gaps);
  const reach = (p.clues || []).filter(
    (c) => !c.generated && /look (?:ahead|back)|next sentence|earlier/i.test(c.prompt),
  ).length;
  return (
    textLoad(p.text) +
    3 * gaps +
    extra +
    2 * reach +
    p.answers.reduce((sum, a) => sum + textLoad(a), 0)
  );
}

// Order original texts by grade fit first. Keep all the revision passages,
// but never put an expanded wrapper ahead of its own source.
export function castleOrder(list, level, done = [], exam = false, random = Math.random) {
  const used = new Set(done);
  const seen = new Set();
  const first = [],
    revision = [];
  for (const p of [...list].sort((a, b) => Number(!!a.isVariant) - Number(!!b.isVariant))) {
    const key = practiceSeedId(p);
    if (seen.has(key)) revision.push(p);
    else {
      first.push(p);
      seen.add(key);
    }
  }
  const loadOrder = first
    .map((p) => ({ p, load: passageDemand(p) }))
    .sort((a, b) => a.load - b.load);
  const target = targets[grade(level) - 1];
  const ordered = loadOrder
    .map(({ p }, i) => {
      const percentile = i / Math.max(1, first.length - 1);
      return {
        p,
        rank:
          Math.abs(percentile - target) -
          (p.gradeFocus && (exam || !used.has(practiceSeedId(p))) ? 0.8 : 0) +
          (exam ? 0 : Number(used.has(practiceSeedId(p)))) +
          random() * 0.18,
      };
    })
    .sort((a, b) => a.rank - b.rank)
    .map((x) => x.p);
  return ordered.concat(revision);
}

// Preserve Word Vault's preference for missed words while changing the
// starting range as pupils advance. A passage outside the centre still has
// a chance to appear and completed seeds already leave the fresh pool.
export function vaultWeights(pool, level, performance = {}, exam = false) {
  const sorted = pool
    .map((p) => ({ passage: p, load: passageDemand(p) }))
    .sort((a, b) => a.load - b.load);
  const target = targets[grade(level) - 1];
  return sorted.map(({ passage, load }, i) => {
    let low = i,
      high = i;
    while (low > 0 && sorted[low - 1].load === load) low--;
    while (high < sorted.length - 1 && sorted[high + 1].load === load) high++;
    const centre = (low + high) / 2 / Math.max(1, sorted.length - 1);
    const accuracy =
      passage.answers.reduce((sum, word) => {
        const stat = performance[word.toLowerCase()];
        return sum + (stat?.attempts ? stat.correct / stat.attempts : 0.45);
      }, 0) / passage.answers.length;
    const weight =
      Math.exp(-4 * Math.abs(centre - target)) *
      (passage.gradeFocus ? 3 : 1) *
      (exam ? 1 : Math.max(0.2, 1.2 - accuracy));
    return { passage, weight };
  });
}
