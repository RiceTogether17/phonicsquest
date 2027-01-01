/**
 * Extra vocabulary MCQ rows, added on top of the rows each builder in
 * ../vocabMcq.js already rotates through, so every category has enough
 * different questions at each level for real practice.
 *
 * Kept in its own chunk (see vite.config.js) so the main vocabulary bank
 * stays inside its lazy-chunk budget.
 */
import { LOWER_ROWS } from './lower.js';
import { UPPER_WORD_ROWS } from './upperWords.js';
import { UPPER_TOPIC_ROWS } from './upperTopics.js';
import { UPPER_THEME_ROWS } from './upperThemes.js';
import { GRADE_SPECIFIC_VOCAB } from './gradeSpecific.js';

const LEVEL_ORDER = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'];

// Each pair develops the same skill with a different reading demand.
const GRADE_ROWS = {
  contextInference: [
    ['P1', 'The ice in my cup turned into water. It ___.', 'melted', ['froze', 'flew', 'grew'], [
      'Ice melts when it changes into water.', 'Water freezes when it becomes ice.', 'Flew means moved through the air.', 'Grew means became bigger.',
    ], ['turned into water']],
    ['P1', 'The kitten could not get out of the box. It was ___ inside.', 'trapped', ['asleep', 'hungry', 'soft'], [
      'Trapped means unable to get out.', 'Asleep means resting with eyes shut.', 'Hungry means needing food.', 'Soft tells us how the fur feels.',
    ], ['could not get out']],
    ['P2', 'Alya could see through the glass. When she breathed on it, the glass became ___ and she could no longer see through it clearly.', 'misty', ['clear', 'loud', 'dry'], [
      'Tiny drops from her breath made the view misty.', 'Clear glass lets her see through it easily.', 'Loud describes a sound.', 'Her breath left water on the glass.',
    ], ['could no longer see through it clearly']],
    ['P2', 'We searched every pocket for the key. What a ___ to find it just before the bus came!', 'relief', ['pity', 'shame', 'problem'], [
      'Relief is the feeling when a worry ends.', 'A pity is something disappointing.', 'A shame would be an unhappy outcome.', 'Finding the key solved the problem.',
    ], ['just before the bus came']],
    ['P3', 'The stallholder returned the extra dollar I had given her. I thanked her for her ___.', 'honesty', ['greed', 'carelessness', 'impatience'], [
      'Returning money she could have kept shows honesty.', 'Greed would make her want to keep the money.', 'She noticed the extra coin and acted carefully.', 'There is no sign that she disliked waiting.',
    ], ['returned the extra dollar']],
    ['P3', 'The path split in two. We stood at the junction, ___ about which way to go.', 'uncertain', ['certain', 'delighted', 'proud'], [
      'They could not decide which path to take.', 'Certain means sure of the choice.', 'Delighted means very happy.', 'Proud describes satisfaction in an achievement.',
    ], ['which way to go']],
    ['P4', 'Three pupils described the lost bag differently. Their accounts were ___, so the teacher asked to see a photograph.', 'inconsistent', ['identical', 'unanimous', 'unchanged'], [
      'The different descriptions do not agree.', 'Identical accounts would match.', 'Unanimous describes complete agreement among people.', 'Unchanged compares something with its earlier state.',
    ], ['differently']],
    ['P4', 'The garden received no rain for weeks. Only the plants beside the leaking tap continued to ___.', 'thrive', ['wither', 'decay', 'shrivel'], [
      'The water helped these plants grow well.', 'Wither means lose strength and droop.', 'Decay means rot.', 'Shrivel means dry up and become smaller.',
    ], ['beside the leaking tap']],
    ['P5', 'The first timetable was marked ___ because several coaches had yet to confirm their availability.', 'provisional', ['permanent', 'binding', 'final'], [
      'A provisional timetable may change when the coaches reply.', 'Permanent arrangements are meant to last.', 'Binding arrangements must be followed.', 'A final timetable would be settled.',
    ], ['had yet to confirm']],
    ['P5', 'Though the notice was brief, it gave every detail we needed. It was ___.', 'concise', ['vague', 'repetitive', 'incomplete'], [
      'Concise writing communicates clearly in few words.', 'Vague writing leaves the meaning unclear.', 'Repetitive writing says the same thing again.', 'Incomplete writing leaves out necessary details.',
    ], ['brief', 'every detail']],
    ['P6', 'Two witnesses gave the same account independently. The second statement therefore ___ the first.', 'corroborated', ['contradicted', 'retracted', 'distorted'], [
      'Independent evidence corroborates an account by supporting it.', 'Contradicted would mean the accounts disagreed.', 'Retracted means withdrew an earlier statement.', 'Distorted suggests the facts were changed.',
    ], ['the same account independently']],
    ['P6', 'The study found a link but could not establish a cause. The editor asked the writer to ___ the claim by stating this limitation.', 'qualify', ['substantiate', 'exaggerate', 'withdraw'], [
      'To qualify a claim is to limit its scope or certainty.', 'Substantiate means provide supporting evidence.', 'Exaggerate would make the claim stronger than the evidence.', 'Withdraw would remove the claim entirely.',
    ], ['could not establish a cause']],
  ],
};

/** All raw rows by plan category: [levels, q, answer, distractors, explanations, clueWords?][]. */
export const VOCAB_EXTRA_ROWS = mergeRowSets([LOWER_ROWS, UPPER_WORD_ROWS, UPPER_TOPIC_ROWS, UPPER_THEME_ROWS, GRADE_ROWS, GRADE_SPECIFIC_VOCAB]);

function mergeRowSets(sets) {
  const out = {};
  for (const set of sets) {
    for (const [category, rows] of Object.entries(set)) {
      out[category] = [...(out[category] || []), ...rows];
    }
  }
  return out;
}

/** 'P2-P4' → ['P2', 'P3', 'P4']. */
export function levelsInRange(range) {
  const [from, to = from] = String(range).split('-');
  const start = LEVEL_ORDER.indexOf(from);
  const end = LEVEL_ORDER.indexOf(to);
  if (start < 0 || end < start) return [];
  return LEVEL_ORDER.slice(start, end + 1);
}

/**
 * The extra questions for one category at one level, as plain specs:
 * { q, answer, distractors, optionExplanations }.
 * optionExplanations is keyed by choice text, answer first.
 */
export function extraVocabSpecs(category, level) {
  return (VOCAB_EXTRA_ROWS[category] || [])
    .filter(([range]) => levelsInRange(range).includes(level))
    .map(([range, q, answer, distractors, explanations, clueWords]) => {
      const choices = [answer, ...distractors];
      return {
        q,
        answer,
        gradeFocus: range === level,
        distractors: [...distractors],
        ...(clueWords ? { clueWords } : {}),
        optionExplanations: Object.fromEntries(choices.map((c, i) => [c, explanations[i]])),
      };
    });
}
