/**
 * PhonicsQuest – Grammar MCQ Item Bank
 *
 * Data is generated from level/category blueprints so we can maintain
 * broad category coverage and consistent schema quality at scale.
 */

import { inferQuestionContextType } from './mcqItemMetadata.js';
import { CLUE_CATEGORIES, deriveClueWords, deriveMcqDifficulty, mcqSeedKey } from './mcqItemFeatures.js';
import { makeFallbackOptionExplanations } from './mcqOptionExplanations.js';
import { GRAMMAR_TIPS } from './grammarTips.js';
import { P1_PRONOUN_EXPLANATIONS, makeSimplePastExplanations } from './earlyGrammarExplanations.js';
import { getStrandLevel } from './spiralGrammar.js';
import { MIN_QUESTIONS_PER_SCOPE, contextualizeMcqQuestion, varyMcqNames } from './practiceExpansion.js';
import { extraGrammarSpecs } from './grammarMcqExtra/index.js';

export const GRAMMAR_MCQ_LEVELS = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'];

const LEVEL_CATEGORY_PLAN = {
  P1: ['articles', 'pronouns', 'demonstratives', 'whQuestions', 'svAgreement', 'simplePast', 'presentCont', 'prepositions', 'possessives', 'quantifiers'],
  P2: ['articles', 'pronouns', 'reflexivePronouns', 'svAgreement', 'simplePast', 'presentCont', 'prepositions', 'connectors', 'countableUncountable', 'futureTense', 'whQuestions', 'demonstratives', 'pastCont', 'quantifiers', 'possessives', 'homophones'],
  P3: ['articles', 'pronouns', 'svAgreement', 'simplePast', 'presentCont', 'pastCont', 'prepositions', 'connectors', 'conjunctions', 'comparatives', 'modals', 'tagQuestions', 'compoundIndefinite', 'quantifiers', 'possessives', 'reflexivePronouns', 'whQuestions', 'futureTense', 'presentPerfect', 'tenseAwareness', 'countableUncountable', 'adjAdverbs', 'auxiliaries', 'superlatives', 'demonstratives', 'homophones', 'wordForms'],
  P4: ['svAgreement', 'presentPerfect', 'pastCont', 'futureTense', 'prepositions', 'connectors', 'quantifiers', 'adjAdverbs', 'auxiliaries', 'conjunctions', 'possessives', 'reflexivePronouns', 'whQuestions', 'countableUncountable', 'pronouns', 'tagQuestions', 'compoundIndefinite', 'simplePast', 'presentCont', 'perfectContinuousTenses', 'pastPerfect', 'modals', 'comparatives', 'conditionals', 'tenseAwareness', 'superlatives', 'gerundInfinitive', 'homophones', 'wordForms', 'punctuation'],
  P5: ['svAgreement', 'tenseAwareness', 'presentPerfect', 'pastPerfect', 'perfectContinuousTenses', 'conditionals', 'passiveVoice', 'relativeClauses', 'reportedSpeech', 'modals', 'quantifiers', 'mixedGrammar', 'pastCont', 'reflexivePronouns', 'futureTense', 'countableUncountable', 'adjAdverbs', 'auxiliaries', 'tagQuestions', 'compoundIndefinite', 'simplePast', 'presentCont', 'comparatives', 'prepositions', 'connectors', 'conjunctions', 'superlatives', 'gerundInfinitive', 'homophones', 'wordForms', 'punctuation', 'nounClauses'],
  P6: ['tenseAwareness', 'pastPerfect', 'perfectContinuousTenses', 'conditionals', 'passiveVoice', 'relativeClauses', 'reportedSpeech', 'modals', 'inversion', 'auxiliaries', 'connectors', 'mixedGrammar', 'pastCont', 'quantifiers', 'reflexivePronouns', 'futureTense', 'presentPerfect', 'countableUncountable', 'adjAdverbs', 'tagQuestions', 'compoundIndefinite', 'simplePast', 'presentCont', 'prepositions', 'conjunctions', 'svAgreement', 'superlatives', 'gerundInfinitive', 'comparatives', 'homophones', 'wordForms', 'punctuation', 'nounClauses'],
};

const _SUBJECTS = ['The pupil', 'My brother', 'Our teacher', 'The class monitor', 'The twins', 'The players', 'Her cousin', 'The science team'];
const _PLACES = ['in the canteen', 'at the void deck', 'near the school gate', 'in the library', 'at East Coast Park', 'beside the hall', 'on the field', 'at the community club'];

function rotate(arr, idx) {
  if (!arr || arr.length === 0) return [undefined, undefined, []];
  return arr[idx % arr.length];
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildChoices(answer, distractors) {
  // Filter out any distractor that duplicates the answer, then take up to 3.
  const unique = distractors.filter(d => d !== answer).slice(0, 3);
  return shuffle([answer, ...unique]);
}

/**
 * A builder for a skill whose questions all live in the hand-written extra
 * rows: it rotates through them, so the skill needs no inline seed list.
 */
function extraRowsBuilder(category, subskill, explain) {
  return (level, i) => {
    const specs = extraGrammarSpecs(category, level);
    const spec = specs[i % specs.length];
    return {
      subskill,
      q: spec.q,
      choices: buildChoices(spec.answer, spec.distractors),
      answer: spec.answer,
      explain,
      optionExplanations: spec.optionExplanations,
      gradeFocus: spec.gradeFocus,
    };
  };
}

const GRAMMAR_BUILDERS = {
  punctuation: extraRowsBuilder(
    'punctuation',
    'capitals_punctuation',
    'Names of people, places, days, months and languages begin with a capital letter. Commas separate list items and opening parts; speech marks hold the exact words spoken; apostrophes show ownership or missing letters.',
  ),
  nounClauses: extraRowsBuilder(
    'nounClauses',
    'noun_clause',
    'A noun clause is a group of words with its own subject and verb that does the job of a noun. "That" brings in a complete fact, "whether" a yes or no question, and "what" stands for a missing thing. Hidden questions use statement order.',
  ),
  articles(level, i) {
    const rows = [
      ['___ hour had passed, but the team had not given up.', 'An', ['A', 'The', 'Some'], {
        'An': '"An" is correct. The "h" in "hour" is silent, so the word starts with a vowel sound. It sounds just like "our".',
        'A': '"A" is used before consonant sounds, but "hour" starts with a vowel sound because the "h" is silent.',
        'The': '"The" is for a specific noun already known to both speaker and listener, not a first mention.',
        'Some': '"Some" is for plural or uncountable nouns, not a single countable hour.',
      }],
      ['Priya found ___ umbrella leaning against the classroom door.', 'an', ['a', 'the', 'some'], {
        'an': '"An" is correct because "umbrella" starts with a vowel sound, the "u" in "up".',
        'a': '"A" is used before consonant sounds, but "umbrella" starts with a vowel sound.',
        'the': '"The" would mean a specific umbrella already known to the listener, but this is a first mention.',
        'some': '"Some" is for plural or uncountable nouns, not a single umbrella.',
      }],
      ['The coach shared ___ useful tip just before the match began.', 'a', ['an', 'the', 'some'], {
        'a': '"A" is correct. "Useful" is spelled with a "u", but say it out loud: it starts with a "you" sound. That is a consonant sound, so we use "a".',
        'an': '"An" goes before vowel sounds. Say "useful" out loud: it starts with a "you" sound, which is a consonant sound, so "an" does not fit.',
        'the': '"The" would suggest a specific tip already known, but this is new advice.',
        'some': '"Some" is for plural or uncountable nouns, not a single tip.',
      }],
      ['I saw ___ eagle gliding slowly above the field.', 'an', ['a', 'the', 'some'], {
        'an': '"An" is correct because "eagle" starts with a vowel sound, the "ee" in "eat".',
        'a': '"A" is used before consonant sounds, but "eagle" begins with a vowel sound.',
        'the': '"The" would mean a specific eagle already mentioned, but this is a first sighting.',
        'some': '"Some" is for plural or uncountable nouns, not one eagle.',
      }],
      ['That was ___ excellent answer — the class was impressed.', 'an', ['a', 'the', 'some'], {
        'an': '"An" is correct because "excellent" starts with a vowel sound, the "e" in "egg".',
        'a': '"A" is used before consonant sounds, but "excellent" starts with a vowel sound.',
        'the': '"The" would point to a specific answer already known to both speaker and listener.',
        'some': '"Some" is for plural or uncountable nouns, not a single answer.',
      }],
      ['Mum left ___ orange on the counter as a snack.', 'an', ['a', 'the', 'some'], {
        'an': '"An" is correct because "orange" starts with a vowel sound, the "o" in "on".',
        'a': '"A" is used before consonant sounds, but "orange" starts with a vowel sound.',
        'the': '"The" would mean a specific orange already known to both speaker and listener.',
        'some': '"Some" is for plural or uncountable nouns, not one orange.',
      }],
      // Audit 2026-09-19, finding 11: both "a" and "the" were possible, since
      // nothing established whether a specific ruler was meant. "any ruler will
      // do" makes it indefinite.
      ['Please pass me ___ ruler — any ruler will do — so I can draw a margin.', 'a', ['an', 'the', 'some'], {
        'a': '"A" is correct: "any ruler will do" means no particular ruler, and "ruler" starts with the consonant sound "r".',
        'an': '"An" is used before vowel sounds, but "ruler" begins with the consonant sound "r".',
        'the': '"The" would point to one specific ruler, but "any ruler will do" says it does not matter which.',
        'some': '"Some" is for plural or uncountable nouns, not one ruler.',
      }],
      ['___ uniform with the school crest hung in the display case.', 'A', ['An', 'The', 'Some'], {
        'A': '"A" is correct. "Uniform" is spelled with a "u", but say it out loud: it starts with a "you" sound. That is a consonant sound, so we use "a".',
        'An': '"An" goes before vowel sounds. Say "uniform" out loud: it starts with a "you" sound, which is a consonant sound, so "an" does not fit.',
        'The': '"The" would mean a specific uniform already known to everyone, but this is a first mention.',
        'Some': '"Some" is for plural or uncountable nouns, not a single uniform.',
      }],
      ['She gave ___ honest answer to a tricky question.', 'an', ['a', 'the', 'some'], {
        'an': '"An" is correct. The "h" in "honest" is silent, so the first sound you hear is the vowel "o", as in "on".',
        'a': '"A" is used before consonant sounds, but the "h" in "honest" is silent, making it start with a vowel sound.',
        'the': '"The" would point to a specific answer already known to both speaker and listener.',
        'some': '"Some" is for plural or uncountable nouns, not one answer.',
      }],
      ['He found ___ empty seat near the library window.', 'an', ['a', 'the', 'some'], {
        'an': '"An" is correct because "empty" starts with a vowel sound, the "e" in "egg".',
        'a': '"A" is used before consonant sounds, but "empty" begins with a vowel sound.',
        'the': '"The" would suggest a specific seat already known, but this is a first mention.',
        'some': '"Some" is for plural or uncountable nouns, not one seat.',
      }],
      ['The class planted ___ mango seedling in the school garden.', 'a', ['an', 'the', 'some'], {
        'a': '"A" is correct because "mango" starts with the consonant sound "m".',
        'an': '"An" is used before vowel sounds, but "mango" begins with the consonant sound "m".',
        'the': '"The" would mean a specific seedling already mentioned, but this is a new one.',
        'some': '"Some" is for plural or uncountable nouns, not a single seedling.',
      }],
      ['We heard ___ unusual noise coming from the storeroom.', 'an', ['a', 'the', 'some'], {
        'an': '"An" is correct because "unusual" starts with a vowel sound, the "u" in "up".',
        'a': '"A" is used before consonant sounds, but "unusual" begins with a vowel sound.',
        'the': '"The" would mean a specific noise already known, but this is an unexpected new sound.',
        'some': '"Some" is for plural or uncountable nouns, not one noise.',
      }],
      ['Jake slipped ___ extra pen into his pencil case just in case.', 'an', ['a', 'the', 'some'], {
        'an': '"An" is correct because "extra" starts with a vowel sound, the "e" in "egg".',
        'a': '"A" is used before consonant sounds, but "extra" begins with a vowel sound.',
        'the': '"The" would point to a specific pen already known, but Jake is just adding one more.',
        'some': '"Some" is for plural or uncountable nouns, not one pen.',
      }],
      ['Each pupil received ___ ice-cream treat after Sports Day.', 'an', ['a', 'the', 'some'], {
        'an': '"An" is correct because "ice-cream" starts with a vowel sound, the long "i" that sounds like "eye".',
        'a': '"A" is used before consonant sounds, but "ice-cream" begins with a vowel sound.',
        'the': '"The" would mean a specific treat already known to everyone, but this is simply one treat per pupil.',
        'some': '"Some" is for plural or uncountable nouns, not a single treat.',
      }],
      ['The new pupil gave ___ interesting talk about her home country.', 'an', ['a', 'the', 'some'], {
        'an': '"An" is correct because "interesting" starts with a vowel sound, the "i" in "in".',
        'a': '"A" is used before consonant sounds, but "interesting" begins with a vowel sound.',
        'the': '"The" would mean a specific talk already known, but this is simply one talk she gave.',
        'some': '"Some" is for plural or uncountable nouns, not one talk.',
      }],
      ['The principal made ___ announcement about the upcoming camp.', 'an', ['a', 'the', 'some'], {
        'an': '"An" is correct because "announcement" starts with a vowel sound, a soft "uh" like the "a" in "about".',
        'a': '"A" is used before consonant sounds, but "announcement" begins with a vowel sound.',
        'the': '"The" would mean a specific announcement already known, but this is new information.',
        'some': '"Some" is for plural or uncountable nouns, not one announcement.',
      }],
      ['___ Sun rises in the east and sets in the west every day.', 'The', ['A', 'An', 'Some'], {
        'The': '"The" is correct because there is only one Sun, making it a unique noun that always takes "the".',
        'A': '"A" is for any one of many things, but there is only one Sun, so it must be "the".',
        'An': '"An" is used before vowel sounds with singular nouns, but the Sun is unique and always takes "the".',
        'Some': '"Some" is for plural or uncountable nouns; the Sun is a unique singular noun.',
      }],
      ['My father is ___ engineer who works in Jurong Island.', 'an', ['a', 'the', 'some'], {
        'an': '"An" is correct because "engineer" starts with a vowel sound, the "e" in "egg".',
        'a': '"A" is used before consonant sounds, but "engineer" begins with a vowel sound.',
        'the': '"The" would mean a specific, unique engineer already known, but this is just introducing his job.',
        'some': '"Some" is for plural or uncountable nouns, not one engineer.',
      }],
      ['Mdm Siti is ___ principal of our school this year.', 'the', ['a', 'an', 'some'], {
        'the': '"The" is correct because there is only one principal of the school, making it a unique role.',
        'a': '"A" would suggest one of several principals, but a school has only one principal at a time.',
        'an': '"An" is used before vowel sounds, but "principal" starts with the consonant sound "p", and there is only one principal anyway.',
        'some': '"Some" is for plural or uncountable nouns, not a unique role like school principal.',
      }],
      ['Would you like ___ ice-cold water after your PE lesson?', 'some', ['a', 'an', 'the'], {
        'some': '"Some" is correct because water is an uncountable noun, and "some" is used in polite offers.',
        'a': '"A" is used with singular countable nouns; water is uncountable, so "a" does not fit.',
        'an': '"An" is used before vowel sounds with singular countable nouns; water is uncountable.',
        'the': '"The" would mean a specific water already known, but this is a general offer.',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return {
      subskill: 'article_choice',
      q,
      choices: buildChoices(answer, ds),
      answer,
      explain: 'Use "a" before a consonant sound and "an" before a vowel sound. Listen to the first sound, not the first letter: "a useful tip" (u sounds like "you") and "an hour" (the h is silent).',
      optionExplanations,
    };
  },
  pronouns(level, i) {
    const p1Rows = [
      ['Tom is my friend. ___ likes to play football with me.', 'He', ['She', 'It', 'They']],
      ['Sara and I went to the park. ___ played on the swings.', 'We', ['I', 'They', 'She']],
      ['Look at the bird in the cage. ___ is so colourful!', 'It', ['He', 'She', 'They']],
      ['The boys forgot their bags. The teacher reminded ___.', 'them', ['they', 'their', 'theirs']],
      ['Don\'t eat the bread. ___ has turned mouldy.', 'It', ['He', 'She', 'They']],
      ['My dog loves to run. ___ chases every ball in the park.', 'It', ['He', 'She', 'They']],
      ['Aunty Sue baked some cookies. ___ put them on the table for us.', 'She', ['He', 'It', 'They']],
      ['The twins like football. ___ practise every Saturday morning.', 'They', ['He', 'She', 'It']],
      ['Mum and I went to the market. ___ bought fresh fruit.', 'We', ['They', 'I', 'She']],
      ['Dad called my sister and ___. We had to come inside.', 'me', ['I', 'my', 'mine']],
      ['My sister lost her pencil. I lent ___ mine for the rest of the lesson.', 'her', ['she', 'hers', 'herself']],
      ['The kitten knocked over the cup. ___ fell off the table.', 'It', ['He', 'She', 'They']],
      ['Our class won the quiz. The teacher praised ___.', 'us', ['we', 'our', 'ours']],
      ['Bala and I were late, so ___ ran to the classroom together.', 'we', ['us', 'they', 'them']],
      ['Mum bought a new lunchbox and ___ is blue and yellow.', 'it', ['he', 'she', 'they']],
      ['The children sat at the void deck because ___ were tired.', 'they', ['them', 'we', 'it']],
      ['My brother forgot his umbrella, so I passed ___ mine.', 'him', ['he', 'his', 'them']],
      ['Siti left her bag at the canteen, so the teacher kept ___ safe.', 'it', ['her', 'she', 'hers']],
      ['The teacher asked Bala and ___ to clean the board.', 'me', ['I', 'we', 'they']],
      ['Can you help ___? I cannot open my locker.', 'me', ['I', 'my', 'mine']],
    ];
    const upperRows = [
      ['The girls were late, so ___ apologised to the teacher.', 'they', ['them', 'their', 'theirs'], {
        'they': '"They" is correct because it is the subject pronoun doing the action of apologising.',
        'them': '"Them" is an object pronoun — it receives an action — but the girls are doing the apologising.',
        'their': '"Their" is a possessive adjective (e.g. "their bags"), not a pronoun that performs an action.',
        'theirs': '"Theirs" is a possessive pronoun used to show ownership, not to perform an action.',
      }],
      ['Mr Tan called Ali and me, so he spoke to ___.', 'us', ['we', 'our', 'ours'], {
        'us': '"Us" is correct because it is the object pronoun — we are receiving the action of being spoken to.',
        'we': '"We" is a subject pronoun; after "to" as the receiver of an action, the object pronoun "us" is needed.',
        'our': '"Our" is a possessive adjective (e.g. "our books"), not an object pronoun.',
        'ours': '"Ours" is a possessive pronoun showing ownership, not an object pronoun.',
      }],
      ['That sketchbook belongs to Mei. It is ___.', 'hers', ['her', 'she', 'herself'], {
        'hers': '"Hers" is correct because it is a possessive pronoun that stands alone without a noun after it.',
        'her': '"Her" is a possessive adjective used before a noun (e.g. "her book"), but no noun follows here.',
        'she': '"She" is a subject pronoun, not used to show ownership.',
        'herself': '"Herself" is a reflexive pronoun for emphasis or when subject and object are the same person.',
      }],
      ['Please pass the worksheet to Dan and ___.', 'me', ['I', 'my', 'mine'], {
        'me': '"Me" is correct because it is the object pronoun — the worksheet is being passed to me.',
        'I': '"I" is a subject pronoun used when doing an action; after "to", the object pronoun "me" is needed.',
        'my': '"My" is a possessive adjective (e.g. "my worksheet"), not an object pronoun.',
        'mine': '"Mine" is a possessive pronoun standing alone; it is not used after "to" as an object.',
      }],
      ['The volunteers worked hard, and the principal thanked ___ warmly.', 'them', ['they', 'their', 'theirs'], {
        'them': '"Them" is correct because it is the object pronoun — the volunteers are being thanked.',
        'they': '"They" is a subject pronoun for when people do an action, but here they receive the thanks.',
        'their': '"Their" is a possessive adjective showing ownership, not an object pronoun.',
        'theirs': '"Theirs" is a possessive pronoun showing ownership, not used after a verb as an object.',
      }],
      ['My brother and ___ share the same room at home.', 'I', ['me', 'my', 'mine'], {
        'I': '"I" is correct because "my brother and I" is the subject doing the action of sharing.',
        'me': '"Me" is an object pronoun; as part of the subject doing the action, "I" is needed.',
        'my': '"My" is a possessive adjective, not a pronoun that can perform an action.',
        'mine': '"Mine" is a possessive pronoun showing ownership, not a subject pronoun.',
      }],
      ['The new uniform belongs to my cousin — it is ___.', 'his', ['he', 'him', 'himself'], {
        'his': '"His" is correct because it is a possessive pronoun that stands alone to show ownership.',
        'he': '"He" is a subject pronoun, not used to show ownership.',
        'him': '"Him" is an object pronoun, not used to show ownership.',
        'himself': '"Himself" is a reflexive pronoun for emphasis or reflexive actions, not for possession.',
      }],
      ['Sarah lent me her novel, so I returned it to ___ this morning.', 'her', ['she', 'hers', 'herself'], {
        'her': '"Her" is correct because it is the object pronoun — Sarah is the receiver after the preposition "to".',
        'she': '"She" is a subject pronoun; after the preposition "to", the object pronoun "her" is needed.',
        'hers': '"Hers" is a possessive pronoun standing alone; it is not used after a preposition like "to".',
        'herself': '"Herself" is a reflexive pronoun used when subject and object are the same person.',
      }],
      ['The committee made ___ decision after a long discussion.', 'its', ['it', 'their', 'theirs'], {
        'its': '"Its" is correct because "committee" is a singular collective noun, so the possessive adjective "its" is used.',
        'it': '"It" is a subject or object pronoun, not a possessive adjective before a noun like "decision".',
        'their': '"Their" is for plural subjects, but "committee" is treated as a singular noun here.',
        'theirs': '"Theirs" is a possessive pronoun that stands alone and cannot come before a noun like "decision".',
      }],
      ['Between Daniel and ___, who do you think will win the quiz?', 'me', ['I', 'my', 'mine'], {
        'me': '"Me" is correct because after the preposition "between", the object pronoun is always used.',
        'I': '"I" is a subject pronoun; after the preposition "between", the object pronoun "me" is needed.',
        'my': '"My" is a possessive adjective, not the pronoun needed after a preposition.',
        'mine': '"Mine" is a possessive pronoun showing ownership, not used after a preposition like "between".',
      }],
    ];
    const rows = level === 'P1' ? p1Rows : upperRows;
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'pronoun_form', q, choices: buildChoices(answer, ds), answer, explain: 'Subject pronouns (I, he, she, we, they) do the action. Object pronouns (me, him, her, us, them) receive it. After prepositions and as objects, use the object form — e.g. "between Daniel and me", "thanked them".',
      optionExplanations };
  },
  reflexivePronouns(level, i) {
    const rows = [
      ['We can do this ___. We do not need your help.', 'ourselves', ['himself', 'yourselves', 'themselves'], {
        'ourselves': '"Ourselves" is correct because the subject is "we", so the reflexive pronoun must be "ourselves".',
        'himself': '"Himself" matches "he", not "we".',
        'yourselves': '"Yourselves" matches "you (plural)", not "we".',
        'themselves': '"Themselves" matches "they", not "we".',
      }],
      ['"You only have ___ to blame," Mother scolded my sister and me.', 'yourselves', ['yourself', 'ourselves', 'themselves'], {
        'yourselves': '"Yourselves" is correct because "you" here refers to two people (my sister and me), so the plural reflexive is needed.',
        'yourself': '"Yourself" is for a single person being addressed, but two people are being scolded here.',
        'ourselves': '"Ourselves" matches "we", not "you (plural)".',
        'themselves': '"Themselves" matches "they", not "you (plural)".',
      }],
      ['Lin Lin made the cake all by ___ — she is very proud.', 'herself', ['himself', 'themselves', 'yourselves'], {
        'herself': '"Herself" is correct because the subject is "she" (Lin Lin), so the reflexive pronoun is "herself".',
        'himself': '"Himself" matches "he", not "she".',
        'themselves': '"Themselves" matches "they", not "she".',
        'yourselves': '"Yourselves" matches "you (plural)", not "she".',
      }],
      ['The boys built the tree house ___ over the weekend.', 'themselves', ['ourselves', 'himself', 'herself'], {
        'themselves': '"Themselves" is correct because the subject is "the boys" (plural, they), so the reflexive is "themselves".',
        'ourselves': '"Ourselves" matches "we", not "they".',
        'himself': '"Himself" is singular for one male, but "the boys" is plural.',
        'herself': '"Herself" matches "she", not a group of boys.',
      }],
      ['I taught ___ how to ride a bicycle last year.', 'myself', ['himself', 'ourselves', 'themselves'], {
        'myself': '"Myself" is correct because the subject is "I", so the reflexive pronoun is "myself".',
        'himself': '"Himself" matches "he", not "I".',
        'ourselves': '"Ourselves" matches "we", not "I".',
        'themselves': '"Themselves" matches "they", not "I".',
      }],
      ['The cat groomed ___ patiently in the sunshine.', 'itself', ['himself', 'themselves', 'herself'], {
        'itself': '"Itself" is correct because the subject is "the cat" (a thing), so the reflexive pronoun is "itself".',
        'himself': '"Himself" is used for a male person, not an animal referred to as "it".',
        'themselves': '"Themselves" matches "they", not "it".',
        'herself': '"Herself" is used for a female person, not an animal referred to as "it".',
      }],
      ['Mr Lim, please help ___ to the snacks on the table.', 'yourself', ['himself', 'themselves', 'ourselves'], {
        'yourself': '"Yourself" is correct because Mr Lim is being addressed as "you" (singular), so the reflexive is "yourself".',
        'himself': '"Himself" would be used if the sentence said "Mr Lim helped himself", not when speaking directly to him.',
        'themselves': '"Themselves" matches "they", not "you (singular)".',
        'ourselves': '"Ourselves" matches "we", not "you (singular)".',
      }],
      ['Tim could not lift the heavy box by ___, so he asked his brother for help.', 'himself', ['themselves', 'yourself', 'itself'], {
        'himself': '"Himself" is correct because the subject is "Tim" (he), so the reflexive pronoun is "himself".',
        'themselves': '"Themselves" matches "they", not "he".',
        'yourself': '"Yourself" matches "you", not "he".',
        'itself': '"Itself" matches "it" (a thing), not "he".',
      }],
      ['The girls poured ___ a glass of juice each before assembly.', 'themselves', ['herself', 'ourselves', 'yourselves'], {
        'themselves': '"Themselves" is correct because the subject is "the girls" (they), so the reflexive is "themselves".',
        'herself': '"Herself" is singular for one female, but "the girls" is plural.',
        'ourselves': '"Ourselves" matches "we", not "they".',
        'yourselves': '"Yourselves" matches "you (plural)", not "they".',
      }],
      ['"Do not blame ___, Ali — it was not your fault," said Mother.', 'yourself', ['himself', 'yourselves', 'itself'], {
        'yourself': '"Yourself" is correct because Ali is being addressed as "you" (singular), so the reflexive is "yourself".',
        'himself': '"Himself" would be used if the sentence talked about Ali in the third person, not when speaking to him.',
        'yourselves': '"Yourselves" is for "you" referring to more than one person, but only Ali is being addressed.',
        'itself': '"Itself" matches "it" (a thing), not "you".',
      }],
      ['The new boy introduced ___ to the whole class with a calm, confident voice.', 'himself', ['herself', 'themselves', 'myself'], {
        'himself': '"Himself" is correct because the subject is "the new boy" (he), so the reflexive pronoun is "himself".',
        'herself': '"Herself" matches "she", not "he".',
        'themselves': '"Themselves" matches "they", not "he".',
        'myself': '"Myself" matches "I", not "he".',
      }],
      ['After the long walk, we treated ___ to ice cream at the void deck.', 'ourselves', ['themselves', 'yourselves', 'myself'], {
        'ourselves': '"Ourselves" is correct because the subject is "we", so the reflexive pronoun is "ourselves".',
        'themselves': '"Themselves" matches "they", not "we".',
        'yourselves': '"Yourselves" matches "you (plural)", not "we".',
        'myself': '"Myself" matches "I", not "we".',
      }],
      ['The robot can repair ___ when one of its parts is damaged.', 'itself', ['himself', 'themselves', 'herself'], {
        'itself': '"Itself" is correct because the subject is "the robot" (a thing, referred to as "it"), so the reflexive is "itself".',
        'himself': '"Himself" is for a male person, not a robot referred to as "it".',
        'themselves': '"Themselves" matches "they", not "it".',
        'herself': '"Herself" is for a female person, not a robot referred to as "it".',
      }],
      ['Hannah baked the loaf of bread ___ for the school bake sale.', 'herself', ['themselves', 'yourself', 'ourselves'], {
        'herself': '"Herself" is correct because the subject is "Hannah" (she), so the reflexive pronoun is "herself".',
        'themselves': '"Themselves" matches "they", not "she".',
        'yourself': '"Yourself" matches "you", not "she".',
        'ourselves': '"Ourselves" matches "we", not "she".',
      }],
      ['Sarah and Mia found ___ a quiet corner of the library to study.', 'themselves', ['herself', 'yourself', 'ourselves'], {
        'themselves': '"Themselves" is correct because the subject is "Sarah and Mia" (they), so the reflexive is "themselves".',
        'herself': '"Herself" is singular for one female, but "Sarah and Mia" is plural.',
        'yourself': '"Yourself" matches "you", not "they".',
        'ourselves': '"Ourselves" matches "we", not "they".',
      }],
      ['Have you ever asked ___ why the sky looks blue, Daniel?', 'yourself', ['himself', 'yourselves', 'themselves'], {
        'yourself': '"Yourself" is correct because Daniel is addressed as "you" (singular), so the reflexive is "yourself".',
        'himself': '"Himself" would be used if referring to Daniel in the third person, not when speaking to him.',
        'yourselves': '"Yourselves" is for "you" referring to more than one person, but only Daniel is addressed.',
        'themselves': '"Themselves" matches "they", not "you (singular)".',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return {
      subskill: 'reflexive_pronoun_form',
      q,
      choices: buildChoices(answer, ds),
      answer,
      explain: 'A reflexive pronoun (-self/-selves) matches the subject — I→myself, we→ourselves, they→themselves, he→himself, you (plural)→yourselves.',
      optionExplanations,
    };
  },
  tagQuestions(level, i) {
    const rows = [
      ['Andy is joining us for recess, ___ he?', 'isn\'t', ['is', 'does', 'doesn\'t'], {
        'isn\'t': '"Isn\'t" is correct because the statement is positive ("is joining"), so the tag must be negative.',
        'is': '"Is" would make a positive tag after a positive statement — tags must reverse polarity.',
        'does': '"Does" is the wrong auxiliary — the main verb uses "is", so the tag must also use "is".',
        'doesn\'t': '"Doesn\'t" is the wrong auxiliary — the main verb uses "is", so the tag must also use "is".',
      }],
      ['You have watched this movie before, ___ you?', 'haven\'t', ['did', 'have', 'didn\'t'], {
        'haven\'t': '"Haven\'t" is correct because the statement is positive ("have watched"), so the tag must be negative using the same auxiliary "have".',
        'did': '"Did" is the wrong auxiliary — the main verb uses "have watched" (present perfect), not simple past.',
        'have': '"Have" would make a positive tag after a positive statement — tags must reverse polarity.',
        'didn\'t': '"Didn\'t" is the wrong auxiliary — the main verb uses "have" (present perfect), not "did" (simple past).',
      }],
      ['They will join the swim team, ___ they?', 'won\'t', ['will', 'do', 'don\'t'], {
        'won\'t': '"Won\'t" is correct because the statement is positive ("will join"), so the tag must be negative using "will".',
        'will': '"Will" would make a positive tag after a positive statement — tags must reverse polarity.',
        'do': '"Do" is the wrong auxiliary — the main verb uses "will", so the tag must also use "will".',
        'don\'t': '"Don\'t" is the wrong auxiliary — the main verb uses "will", so the tag must also use "will".',
      }],
      ['She does not eat seafood, ___ she?', 'does', ['doesn\'t', 'is', 'isn\'t'], {
        'does': '"Does" is correct because the statement is negative ("does not eat"), so the tag must be positive.',
        'doesn\'t': '"Doesn\'t" would make a negative tag after a negative statement — tags must reverse polarity.',
        'is': '"Is" is the wrong auxiliary — the main verb uses "does", so the tag must also use "does".',
        'isn\'t': '"Isn\'t" is the wrong auxiliary — the main verb uses "does", so the tag must also use "does".',
      }],
      ['We must finish this by Friday, ___ we?', 'mustn\'t', ['must', 'do', 'don\'t'], {
        'mustn\'t': '"Mustn\'t" is correct because the statement is positive ("must finish"), so the tag must be negative using the same auxiliary "must".',
        'must': '"Must" would make a positive tag after a positive statement — tags must reverse polarity.',
        'do': '"Do" is the wrong auxiliary — the main verb uses "must", so the tag must also use "must".',
        'don\'t': '"Don\'t" is the wrong auxiliary — the main verb uses "must", so the tag must also use "must".',
      }],
      ['The twins are not in the team, ___ they?', 'are', ['aren\'t', 'is', 'isn\'t'], {
        'are': '"Are" is correct because the statement is negative ("are not"), so the tag must be positive using "are".',
        'aren\'t': '"Aren\'t" would make a negative tag after a negative statement — tags must reverse polarity.',
        'is': '"Is" is wrong — "the twins" is plural, so the auxiliary must be "are", not "is".',
        'isn\'t': '"Isn\'t" is wrong — "the twins" is plural, so the auxiliary must be "are", not "is".',
      }],
      ['Your sister can swim very well, ___ she?', 'can\'t', ['can', 'does', 'doesn\'t'], {
        'can\'t': '"Can\'t" is correct because the statement is positive ("can swim"), so the tag must be negative using "can".',
        'can': '"Can" would make a positive tag after a positive statement — tags must reverse polarity.',
        'does': '"Does" is the wrong auxiliary — the main verb uses "can", so the tag must also use "can".',
        'doesn\'t': '"Doesn\'t" is the wrong auxiliary — the main verb uses "can", so the tag must also use "can".',
      }],
      ['He should bring his calculator tomorrow, ___ he?', 'shouldn\'t', ['should', 'does', 'doesn\'t'], {
        'shouldn\'t': '"Shouldn\'t" is correct because the statement is positive ("should bring"), so the tag must be negative using "should".',
        'should': '"Should" would make a positive tag after a positive statement — tags must reverse polarity.',
        'does': '"Does" is the wrong auxiliary — the main verb uses "should", so the tag must also use "should".',
        'doesn\'t': '"Doesn\'t" is the wrong auxiliary — the main verb uses "should", so the tag must also use "should".',
      }],
      ['They were practising in the hall after school, ___ they?', 'weren\'t', ['were', 'are', 'aren\'t'], {
        'weren\'t': '"Weren\'t" is correct because the statement is positive ("were practising"), so the tag must be negative using "were".',
        'were': '"Were" would make a positive tag after a positive statement — tags must reverse polarity.',
        'are': '"Are" is the wrong tense — the statement uses past "were", so the tag must also use "were".',
        'aren\'t': '"Aren\'t" is the wrong tense — the statement uses past "were", so the tag must also use "were".',
      }],
      ['It was a tiring P.E. lesson, ___ it?', 'wasn\'t', ['was', 'is', 'isn\'t'], {
        'wasn\'t': '"Wasn\'t" is correct because the statement is positive ("was"), so the tag must be negative using "was".',
        'was': '"Was" would make a positive tag after a positive statement — tags must reverse polarity.',
        'is': '"Is" is the wrong tense — the statement uses past "was", so the tag must also use "was".',
        'isn\'t': '"Isn\'t" is the wrong tense — the statement uses past "was", so the tag must also use "was".',
      }],
      ['Mei has already done her homework, ___ she?', 'hasn\'t', ['has', 'didn\'t', 'doesn\'t'], {
        'hasn\'t': '"Hasn\'t" is correct because the statement is positive ("has done"), so the tag must be negative using "has".',
        'has': '"Has" would make a positive tag after a positive statement — tags must reverse polarity.',
        'didn\'t': '"Didn\'t" is the wrong auxiliary — the statement uses "has done", so the tag must also use "has".',
        'doesn\'t': '"Doesn\'t" is the wrong auxiliary — the statement uses "has done", so the tag must also use "has".',
      }],
      ['We had finished the test before the bell rang, ___ we?', 'hadn\'t', ['had', 'did', 'didn\'t'], {
        'hadn\'t': '"Hadn\'t" is correct because the statement is positive ("had finished"), so the tag must be negative using "had".',
        'had': '"Had" would make a positive tag after a positive statement — tags must reverse polarity.',
        'did': '"Did" is the wrong auxiliary — the main verb uses "had" (past perfect), so the tag must also use "had".',
        'didn\'t': '"Didn\'t" is the wrong auxiliary — the main verb uses "had" (past perfect), so the tag must also use "had".',
      }],
      ['The kittens are playing in the garden, ___ they?', 'aren\'t', ['are', 'is', 'isn\'t'], {
        'aren\'t': '"Aren\'t" is correct because the statement is positive ("are playing"), so the tag must be negative using "are".',
        'are': '"Are" would make a positive tag after a positive statement — tags must reverse polarity.',
        'is': '"Is" is wrong — "the kittens" is plural, so the auxiliary must be "are", not "is".',
        'isn\'t': '"Isn\'t" is wrong — "the kittens" is plural, so the auxiliary must be "are", not "is".',
      }],
      ['Father has fixed the broken chair, ___ he?', 'hasn\'t', ['has', 'does', 'doesn\'t'], {
        'hasn\'t': '"Hasn\'t" is correct because the statement is positive ("has fixed"), so the tag must be negative using "has".',
        'has': '"Has" would make a positive tag after a positive statement — tags must reverse polarity.',
        'does': '"Does" is the wrong auxiliary — the main verb uses "has" (present perfect), so the tag must also use "has".',
        'doesn\'t': '"Doesn\'t" is the wrong auxiliary — the main verb uses "has" (present perfect), so the tag must also use "has".',
      }],
      ['Aunty Lin would prefer chicken rice, ___ she?', 'wouldn\'t', ['would', 'does', 'doesn\'t'], {
        'wouldn\'t': '"Wouldn\'t" is correct because the statement is positive ("would prefer"), so the tag must be negative using "would".',
        'would': '"Would" would make a positive tag after a positive statement — tags must reverse polarity.',
        'does': '"Does" is the wrong auxiliary — the main verb uses "would", so the tag must also use "would".',
        'doesn\'t': '"Doesn\'t" is the wrong auxiliary — the main verb uses "would", so the tag must also use "would".',
      }],
      ['Your brother could not find his keys, ___ he?', 'could', ['couldn\'t', 'can', 'can\'t'], {
        'could': '"Could" is correct because the statement is negative ("could not find"), so the tag must be positive using "could".',
        'couldn\'t': '"Couldn\'t" would make a negative tag after a negative statement — tags must reverse polarity.',
        'can': '"Can" is the wrong tense — the statement uses past "could", so the tag must also use "could".',
        'can\'t': '"Can\'t" is the wrong tense — the statement uses past "could", so the tag must also use "could".',
      }],
      ['The bus will arrive at eight, ___ it?', 'won\'t', ['will', 'does', 'doesn\'t'], {
        'won\'t': '"Won\'t" is correct because the statement is positive ("will arrive"), so the tag must be negative using "will".',
        'will': '"Will" would make a positive tag after a positive statement — tags must reverse polarity.',
        'does': '"Does" is the wrong auxiliary — the main verb uses "will", so the tag must also use "will".',
        'doesn\'t': '"Doesn\'t" is the wrong auxiliary — the main verb uses "will", so the tag must also use "will".',
      }],
      ['You have been to the science centre before, ___ you?', 'haven\'t', ['have', 'did', 'didn\'t'], {
        'haven\'t': '"Haven\'t" is correct because the statement is positive ("have been"), so the tag must be negative using "have".',
        'have': '"Have" would make a positive tag after a positive statement — tags must reverse polarity.',
        'did': '"Did" is the wrong auxiliary — the main verb uses "have" (present perfect), so the tag must also use "have".',
        'didn\'t': '"Didn\'t" is the wrong auxiliary — the main verb uses "have" (present perfect), so the tag must also use "have".',
      }],
      ['It was raining when you left school, ___ it?', 'wasn\'t', ['was', 'is', 'isn\'t'], {
        'wasn\'t': '"Wasn\'t" is correct because the statement is positive ("was raining"), so the tag must be negative using "was".',
        'was': '"Was" would make a positive tag after a positive statement — tags must reverse polarity.',
        'is': '"Is" is the wrong tense — the statement uses past "was", so the tag must also use "was".',
        'isn\'t': '"Isn\'t" is the wrong tense — the statement uses past "was", so the tag must also use "was".',
      }],
      ['We need not bring our art files today, ___ we?', 'need', ['needn\'t', 'do', 'don\'t'], {
        'need': '"Need" is correct because the statement is negative ("need not"), so the tag must be positive using "need".',
        'needn\'t': '"Needn\'t" would make a negative tag after a negative statement — tags must reverse polarity.',
        'do': '"Do" is the wrong auxiliary — the main verb uses "need", so the tag must also use "need".',
        'don\'t': '"Don\'t" is the wrong auxiliary — the main verb uses "need", so the tag must also use "need".',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return {
      subskill: 'tag_question_form',
      q,
      choices: buildChoices(answer, ds),
      answer,
      explain: 'A tag question reverses the polarity of the main verb — positive statement → negative tag (and vice versa). Use the same auxiliary (is/are, do/does, have/has, will, must...).',
      optionExplanations,
    };
  },
  compoundIndefinite(level, i) {
    const rows = [
      ['I must have dropped my key ___. I cannot seem to find it.', 'somewhere', ['nowhere', 'anywhere', 'everywhere'], {
        'somewhere': '"Somewhere" is correct because the key was dropped in an unknown but specific place that exists.',
        'nowhere': '"Nowhere" means no place at all, but the key was dropped somewhere — the speaker just does not know where.',
        'anywhere': '"Anywhere" is used in questions or negative sentences to mean any place; this is a positive statement.',
        'everywhere': '"Everywhere" means in all places, which does not fit — the key was lost in one particular spot.',
      }],
      ['Is there ___ at home? The lights are off.', 'anyone', ['no one', 'someone', 'everyone'], {
        'anyone': '"Anyone" is correct because this is a question asking if any person (unspecified) is present.',
        'no one': '"No one" makes a negative statement, but the sentence is a question — use "anyone" in questions.',
        'someone': '"Someone" suggests a specific unknown person, but in a question we use "anyone" to leave the answer open.',
        'everyone': '"Everyone" means all people, which is too broad for a question about whether any person is home.',
      }],
      ['There is ___ to do — the room is spotless.', 'nothing', ['anything', 'something', 'everything'], {
        'nothing': '"Nothing" is correct because the room is spotless, meaning there is no task at all to do.',
        'anything': '"Anything" is used in questions or negatives (e.g. "there is not anything"), not in a positive statement.',
        'something': '"Something" implies a task exists, but the room is described as spotless — there is no task.',
        'everything': '"Everything" means all things need to be done, which contradicts the room being spotless.',
      }],
      ['I want to go ___ quiet for the holidays.', 'somewhere', ['nowhere', 'anywhere', 'everywhere'], {
        'somewhere': '"Somewhere" is correct because the speaker wants a real but unspecified quiet place.',
        'nowhere': '"Nowhere" means no place at all, but the speaker wants to go to a place — just not a specific one.',
        'anywhere': '"Anywhere" is used in questions or negatives; here the speaker has a positive desire to go to a place.',
        'everywhere': '"Everywhere" means all places, which contradicts wanting a single quiet destination.',
      }],
      ['___ in the class enjoys art lessons — even the shy ones.', 'Everyone', ['No one', 'Anyone', 'Someone'], {
        'Everyone': '"Everyone" is correct because the sentence says all pupils in the class enjoy art, with no exceptions.',
        'No one': '"No one" means not a single person enjoys art, which contradicts the meaning.',
        'Anyone': '"Anyone" is used in questions or conditionals, not to make a positive statement about all members.',
        'Someone': '"Someone" means an unknown individual, but the sentence talks about the whole class without exception.',
      }],
      ['I looked ___ for my glasses but they were on my head.', 'everywhere', ['nowhere', 'somewhere', 'anywhere'], {
        'everywhere': '"Everywhere" is correct because the speaker searched in all possible places.',
        'nowhere': '"Nowhere" means the speaker did not look anywhere, but the sentence says they searched.',
        'somewhere': '"Somewhere" means a single unknown place, but the speaker looked in all places.',
        'anywhere': '"Anywhere" is used in questions or negative sentences, not positive statements about a thorough search.',
      }],
      ['Did you see ___ suspicious near the school gate just now?', 'anything', ['something', 'nothing', 'everything'], {
        'anything': '"Anything" is correct because this is a question asking whether something (unspecified) was seen.',
        'something': '"Something" implies the speaker is fairly sure something suspicious was there; "anything" is more neutral in questions.',
        'nothing': '"Nothing" is negative and turns the question into a statement rather than a genuine question.',
        'everything': '"Everything" means all things, which is too broad for asking about one suspicious object or person.',
      }],
      ['___ knocked at the door, but I could not see who it was through the peephole.', 'Someone', ['No one', 'Anyone', 'Everyone'], {
        'Someone': '"Someone" is correct because a real but unknown person knocked — the speaker heard it.',
        'No one': '"No one" means nobody knocked, which contradicts the sound at the door.',
        'Anyone': '"Anyone" is used in questions or conditionals, not to introduce a real unknown person in a statement.',
        'Everyone': '"Everyone" means all people knocked, which is not possible — only one unknown person knocked.',
      }],
      ['There is ___ in the snack jar — I finished it yesterday.', 'nothing', ['anything', 'something', 'everywhere'], {
        'nothing': '"Nothing" is correct because the speaker confirms the jar is empty.',
        'anything': '"Anything" is used in questions or negatives (e.g. "there is not anything"); this is a positive statement.',
        'something': '"Something" would mean food remains, but the speaker says it was all finished.',
        'everywhere': '"Everywhere" is a place word and cannot describe the contents of a jar.',
      }],
      ['We searched ___ for the missing hamster and finally found it under the sofa.', 'everywhere', ['somewhere', 'anywhere', 'nowhere'], {
        'everywhere': '"Everywhere" is correct because the team searched in all possible places until they found it.',
        'somewhere': '"Somewhere" means one unknown place, but the sentence shows they searched all around.',
        'anywhere': '"Anywhere" is used in questions or negatives, not positive statements about a thorough search.',
        'nowhere': '"Nowhere" would mean they did not search at all, which contradicts finding the hamster.',
      }],
      ['___ in the room felt the sudden chill when Mum opened the window.', 'Everyone', ['Anyone', 'Someone', 'No one'], {
        'Everyone': '"Everyone" is correct because all people in the room felt the chill without exception.',
        'Anyone': '"Anyone" is used in questions or conditionals, not to make a positive statement about all people.',
        'Someone': '"Someone" means only one unknown person felt it, but the sentence implies all people did.',
        'No one': '"No one" would mean nobody felt the chill, which contradicts the meaning of the sentence.',
      }],
      ['Has ___ told you about the change in the timetable yet?', 'anyone', ['someone', 'everyone', 'no one'], {
        'anyone': '"Anyone" is correct because this is a question asking whether any person (unspecified) has told you.',
        'someone': '"Someone" suggests the speaker is fairly sure a specific person told you; "anyone" is more neutral in questions.',
        'everyone': '"Everyone" means all people told you, which is too broad for a simple question.',
        'no one': '"No one" turns the question into a negative statement rather than a genuine question.',
      }],
      ['I do not know ___ in this new class — please introduce me to your friends.', 'anyone', ['someone', 'everyone', 'no one'], {
        'anyone': '"Anyone" is correct because the negative "do not know" pairs with "anyone" — not knowing any person.',
        'someone': '"Someone" is used in positive statements; after a negative verb, "anyone" is needed.',
        'everyone': '"Everyone" means all people, which is too specific for a general "I know nobody" situation.',
        'no one': '"No one" would create a double negative with "do not know", making it grammatically incorrect.',
      }],
      ['___ has been moved on my desk — my pencil case is in the wrong spot!', 'Something', ['Nothing', 'Anything', 'Everything'], {
        'Something': '"Something" is correct because the speaker notices a real but unspecified object has been moved.',
        'Nothing': '"Nothing" means no item was moved, but the pencil case is clearly in the wrong spot.',
        'Anything': '"Anything" is used in questions or negatives, not positive statements about a specific observation.',
        'Everything': '"Everything" means all items were moved, but the speaker only mentions the pencil case.',
      }],
      ['The shop was so quiet that there was ___ inside except the cashier.', 'no one', ['someone', 'anyone', 'everyone'], {
        'no one': '"No one" is correct because the shop was empty of customers — only the cashier was there.',
        'someone': '"Someone" implies a specific unknown person was present, but the shop was described as nearly empty.',
        'anyone': '"Anyone" is used in questions or after negatives (e.g. "there was not anyone"), not in a positive statement.',
        'everyone': '"Everyone" means all people were there, which contradicts the description of a quiet, empty shop.',
      }],
      ['Let us go ___ peaceful and read a book together this afternoon.', 'somewhere', ['anywhere', 'nowhere', 'everywhere'], {
        'somewhere': '"Somewhere" is correct because the speaker wants to find a real but unspecified peaceful place.',
        'anywhere': '"Anywhere" suggests any place will do; "somewhere" fits better because the speaker has a specific quality in mind.',
        'nowhere': '"Nowhere" means no place at all, but the speaker wants to go to a place.',
        'everywhere': '"Everywhere" means all places, which contradicts looking for a single peaceful spot.',
      }],
      ['The playground was empty — there was ___ in sight on such a hot afternoon.', 'no one', ['anyone', 'someone', 'everyone'], {
        'no one': '"No one" is correct because the playground was empty — not a single person was visible.',
        'anyone': '"Anyone" is used in questions or after negatives; this is a positive statement confirming emptiness.',
        'someone': '"Someone" implies a specific unknown person was there, but the playground was described as empty.',
        'everyone': '"Everyone" means all people were visible, which contradicts the playground being empty.',
      }],
      ['After the storm, the debris had blown ___ — the field, the carpark, even the rooftop.', 'everywhere', ['somewhere', 'anywhere', 'nowhere'], {
        'everywhere': '"Everywhere" is correct because the examples (field, carpark, rooftop) show debris was in all places.',
        'somewhere': '"Somewhere" means one unknown place, but the examples show debris spread to many places.',
        'anywhere': '"Anywhere" is used in questions or negatives, not positive statements about wide distribution.',
        'nowhere': '"Nowhere" would mean the debris did not spread, which contradicts the examples given.',
      }],
      ['The librarian checked all the shelves but could not find the book ___.', 'anywhere', ['somewhere', 'nowhere', 'everywhere'], {
        'anywhere': '"Anywhere" is correct because "could not find" is a negative context, so "anywhere" fits — the book was not in any place.',
        'somewhere': '"Somewhere" implies the book is in one unknown place; the sentence says it was not found anywhere.',
        'nowhere': '"Nowhere" would create a double negative with "could not find", making it grammatically incorrect.',
        'everywhere': '"Everywhere" means all places, but the sentence is about failing to find the book, not confirming it is everywhere.',
      }],
      ['The park was so dark that Mum said there was ___ safe to sit.', 'nowhere', ['somewhere', 'anywhere', 'everywhere'], {
        'nowhere': '"Nowhere" is correct because there was no safe place at all — the park was too dark.',
        'somewhere': '"Somewhere" implies a safe place existed, but the sentence says there was none.',
        'anywhere': '"Anywhere" is used in questions or after negatives (e.g. "there was not anywhere safe"); the sentence uses a positive structure.',
        'everywhere': '"Everywhere" means all places, which contradicts the idea that no safe spot could be found.',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return {
      subskill: 'compound_pronoun_choice',
      q,
      choices: buildChoices(answer, ds),
      answer,
      explain: 'some- = unknown but exists; any- = unspecified (in questions/negatives); no- = none; every- = all.',
      optionExplanations,
    };
  },
  demonstratives(level, i) {
    const rows = [
      ['I like this toy. I do not like ___ one over there.', 'that', ['this', 'these', 'those'], {
        'that': '"That" is correct because "over there" signals the toy is far away, and "that" is singular for one far thing.',
        'this': '"This" is for something near the speaker, but "over there" tells us the toy is far away.',
        'these': '"These" is plural for many near things, but the toy is one single thing far away.',
        'those': '"Those" is plural for many far things, but only one toy is described.',
      }],
      ['"___ is my pencil," said Mimi as she held it in her hand.', 'This', ['That', 'These', 'Those'], {
        'This': '"This" is correct because Mimi is holding the pencil — it is near (in her hand), and it is one item.',
        'That': '"That" is for something far from the speaker, but Mimi is holding the pencil.',
        'These': '"These" is plural for many near things, but there is only one pencil.',
        'Those': '"Those" is plural for many far things, but there is only one pencil and it is near.',
      }],
      ['Look at ___ apples on the table in front of us. They are red and shiny.', 'these', ['this', 'that', 'those'], {
        'these': '"These" is correct because the apples are on the table right in front of us (near), and they are more than one.',
        'this': '"This" is singular for one near thing, but there are multiple apples.',
        'that': '"That" is singular for one far thing, but the apples are near and there are more than one.',
        'those': '"Those" is for things far away, but the table is right in front of us.',
      }],
      ['Can you see ___ birds flying high in the sky?', 'those', ['this', 'that', 'these'], {
        'those': '"Those" is correct because the birds are high in the sky (far away), and they are more than one.',
        'this': '"This" is singular for one near thing, but the birds are far away and there are more than one.',
        'that': '"That" is singular for one far thing, but there are multiple birds.',
        'these': '"These" is for things near the speaker, but the birds are high in the sky, far away.',
      }],
      ['"Pass me ___ book on your desk, please," asked the teacher.', 'that', ['this', 'these', 'those'], {
        'that': '"That" is correct because the book is on the pupil\'s desk, away from the teacher who is asking.',
        'this': '"This" is for something near the speaker (the teacher), but the book is on the pupil\'s desk.',
        'these': '"These" is plural for many near things, but only one book is mentioned and it is far from the teacher.',
        'those': '"Those" is plural for many far things, but only one book is described.',
      }],
      ['"___ shoes here are mine. The ones over there are yours."', 'These', ['That', 'Those', 'This'], {
        'These': '"These" is correct because the shoes are near the speaker ("here") and there are more than one.',
        'That': '"That" is singular for one far thing, but the shoes are near ("here") and there are more than one.',
        'Those': '"Those" is for things far away, but "here" tells us the shoes are near the speaker.',
        'This': '"This" is singular for one near thing, but "shoes" is plural.',
      }],
      ['"___ is the way to the science lab — follow the corridor to the end and turn left," the prefect told us.', 'This', ['That', 'These', 'Those'], {
        'This': '"This" is correct because the prefect is pointing to a method or route being demonstrated right now.',
        'That': '"That" is for something distant or previously mentioned; the prefect is showing the route right now.',
        'These': '"These" is plural for many near things; "the way" is a single concept.',
        'Those': '"Those" is plural for many far things; "the way" is a single concept being described now.',
      }],
      ['Could you please hand me ___ scissors over there on the cupboard?', 'those', ['this', 'that', 'these'], {
        'those': '"Those" is correct because the scissors are on the cupboard (far from the speaker) and scissors is treated as plural.',
        'this': '"This" is singular for one near thing; the scissors are far away and treated as plural.',
        'that': '"That" is singular for one far thing; scissors is treated as plural.',
        'these': '"These" is for things near the speaker, but the scissors are over there on the cupboard.',
      }],
      ['"___ cookies that I am holding are still warm — try one!"', 'These', ['That', 'Those', 'This'], {
        'These': '"These" is correct because the cookies are in the speaker\'s hands (near) and there are more than one.',
        'That': '"That" is singular for one far thing, but the cookies are near and there are more than one.',
        'Those': '"Those" is for things far away, but the speaker is holding the cookies.',
        'This': '"This" is singular for one near thing, but "cookies" is plural.',
      }],
      ['Look! ___ butterfly near the window is much smaller than ours.', 'That', ['This', 'These', 'Those'], {
        'That': '"That" is correct because the butterfly is near the window (away from the speaker) and it is one butterfly.',
        'This': '"This" is for something near the speaker; the butterfly is by the window, away from the speaker.',
        'These': '"These" is plural for many near things; only one butterfly is described.',
        'Those': '"Those" is plural for many far things; only one butterfly is described.',
      }],
      ['"___ is how you fold the paper into a boat," Mrs Lee told the class.', 'This', ['That', 'These', 'Those'], {
        'This': '"This" is correct because Mrs Lee is demonstrating the method right now, in front of the class.',
        'That': '"That" is for something distant or already past; the demonstration is happening right now.',
        'These': '"These" is plural for many near things; the method being shown is a single concept.',
        'Those': '"Those" is plural for many far things; the method is being shown right now.',
      }],
      ['___ little boy beside me is my younger brother Tim.', 'This', ['That', 'These', 'Those'], {
        'This': '"This" is correct because the boy is beside the speaker (near) and it is one person.',
        'That': '"That" is for something far from the speaker; the boy is standing right beside the speaker.',
        'These': '"These" is plural for many near things; only one boy is described.',
        'Those': '"Those" is plural for many far things; only one boy is near.',
      }],
      ['"Please stack ___ chairs here against the wall before the parents arrive," said the teacher, pointing to the chairs beside her.', 'these', ['those', 'this', 'that'], {
        'these': '"These" is correct because the teacher is pointing to chairs beside her (near) and there are more than one.',
        'those': '"Those" is for things far from the speaker; the chairs are beside the teacher.',
        'this': '"This" is singular for one near thing, but "chairs" is plural.',
        'that': '"That" is singular for one far thing; the chairs are near and plural.',
      }],
      ['"___ pupil by the window — please sit up straight," the teacher said.', 'That', ['This', 'These', 'Those'], {
        'That': '"That" is correct because the pupil is at the window, away from the teacher, and it is one person.',
        'This': '"This" is for someone near the speaker; the pupil is away by the window.',
        'These': '"These" is plural for many near things; only one pupil is referred to.',
        'Those': '"Those" is plural for many far things; only one pupil is referred to.',
      }],
      ['Look at ___ clouds in the distance. I think it might rain later.', 'those', ['these', 'this', 'that'], {
        'those': '"Those" is correct because the clouds are in the distance (far away) and there are more than one.',
        'these': '"These" is for things near the speaker; the clouds are in the distance.',
        'this': '"This" is singular for one near thing; the clouds are far away and plural.',
        'that': '"That" is singular for one far thing; there are multiple clouds.',
      }],
      ['___ shoes near the door belong to my older brother.', 'Those', ['These', 'This', 'That'], {
        'Those': '"Those" is correct because the shoes are near the door (away from the speaker) and there are more than one.',
        'These': '"These" is for things near the speaker; the shoes are by the door, away from the speaker.',
        'This': '"This" is singular for one near thing; the shoes are far and plural.',
        'That': '"That" is singular for one far thing; there are multiple shoes.',
      }],
      ['Can you pass me ___ stapler on the table right in front of you?', 'that', ['this', 'these', 'those'], {
        'that': '"That" is correct because the stapler is in front of the person being addressed (away from the speaker asking) and it is one item.',
        'this': '"This" is for something near the speaker, but the stapler is on the table in front of the listener.',
        'these': '"These" is plural for many near things; only one stapler is mentioned.',
        'those': '"Those" is plural for many far things; only one stapler is mentioned.',
      }],
      ['___ two boys standing beside the flagpole are in my class.', 'Those', ['These', 'That', 'This'], {
        'Those': '"Those" is correct because the boys are beside the flagpole (far from the speaker) and there are two of them.',
        'These': '"These" is for things near the speaker; the boys are by the flagpole, away from the speaker.',
        'That': '"That" is singular for one far thing; there are two boys.',
        'This': '"This" is singular for one near thing; the boys are far away and there are two of them.',
      }],
      ['I bought ___ new eraser at the school bookshop just now.', 'this', ['that', 'these', 'those'], {
        'this': '"This" is correct because the speaker just bought the eraser and is likely holding or showing it (near), and it is one item.',
        'that': '"That" is for something far from the speaker; the eraser was just bought and is near.',
        'these': '"These" is plural for many near things; only one eraser is mentioned.',
        'those': '"Those" is plural for many far things; only one eraser is described.',
      }],
      ['___ worksheet that Teacher handed out yesterday was very challenging.', 'That', ['This', 'Those', 'These'], {
        'That': '"That" is correct because the worksheet was handed out yesterday (it is past, treated as distant) and it is one worksheet.',
        'This': '"This" is for something near or current; the worksheet is from yesterday, treated as a more distant reference.',
        'Those': '"Those" is plural for many far things; only one worksheet is mentioned.',
        'These': '"These" is plural for many near things; only one worksheet is described.',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return {
      subskill: 'demonstrative_choice',
      q,
      choices: buildChoices(answer, ds),
      answer,
      explain: 'Use "this/these" for things near, "that/those" for things far. Use the singular form for one and the plural form for many.',
      optionExplanations,
    };
  },
  whQuestions(level, i) {
    const rows = [
      ['"___ did you perform this magic trick? Please show me," Fred asked.', 'How', ['When', 'What', 'Where'], {
        'How': '"How" is correct because Fred wants to know the method or manner in which the trick was done.',
        'When': '"When" asks about time, not the method of performing a trick.',
        'What': '"What" asks about a thing or action, not the manner or method.',
        'Where': '"Where" asks about a place, not the method of doing something.',
      }],
      ['"___ are you today? I hope you are feeling much better," my teacher said to me.', 'How', ['Why', 'What', 'Which'], {
        'How': '"How" is correct because the teacher is asking about the speaker\'s condition or state.',
        'Why': '"Why" asks for a reason; the teacher is asking about health, not why something happened.',
        'What': '"What" asks about a thing; "how are you" is a fixed greeting asking about one\'s wellbeing.',
        'Which': '"Which" asks for a choice from a set, not about a person\'s condition.',
      }],
      ['"___ is your birthday party? I want to know the date," Sara asked.', 'When', ['Where', 'How', 'Who'], {
        'When': '"When" is correct because Sara wants to know the date or time of the party.',
        'Where': '"Where" asks about a place, but Sara says she wants to know the date.',
        'How': '"How" asks about manner or condition, not the date of an event.',
        'Who': '"Who" asks about a person, not when an event takes place.',
      }],
      ['"___ do you keep your school bag at home?" asked Mum.', 'Where', ['When', 'How', 'Why'], {
        'Where': '"Where" is correct because Mum wants to know the location or place where the bag is kept.',
        'When': '"When" asks about time, not the location of the bag.',
        'How': '"How" asks about the manner of keeping, not the physical location.',
        'Why': '"Why" asks for a reason, not a location.',
      }],
      ['"___ are you wearing a raincoat? It is not raining," Tom asked.', 'Why', ['How', 'When', 'Where'], {
        'Why': '"Why" is correct because Tom wants to know the reason for wearing a raincoat when it is not raining.',
        'How': '"How" asks about the manner of wearing, not the reason.',
        'When': '"When" asks about time, not the reason for an action.',
        'Where': '"Where" asks about place, not the reason for wearing something.',
      }],
      ['"___ of these three animals is the largest — the blue whale, the elephant, or the giraffe?" the teacher asked.', 'Which', ['How', 'When', 'Whose'], {
        'Which': '"Which" is correct because the question asks for a selection from a specific set of three named animals.',
        'How': '"How" asks about manner or degree, not a choice between named options.',
        'When': '"When" asks about time, not a choice between animals.',
        'Whose': '"Whose" asks about ownership, not a selection from a list.',
      }],
      ['"___ did you go on your school holiday last December?" Aunt Mei asked.', 'Where', ['When', 'How', 'Why'], {
        'Where': '"Where" is correct because Aunt Mei wants to know the place visited during the holiday.',
        'When': '"When" asks about time, but the sentence already gives the time ("last December").',
        'How': '"How" asks about manner or condition, not the destination.',
        'Why': '"Why" asks for a reason, not a place.',
      }],
      ['"___ is the new student who joined our class today?" Daniel whispered.', 'Who', ['What', 'Which', 'Whose'], {
        'Who': '"Who" is correct because Daniel wants to know the identity of the new person.',
        'What': '"What" asks about a thing or action, not the identity of a person.',
        'Which': '"Which" asks for a choice from a specific set, not the identity of a new person.',
        'Whose': '"Whose" asks about ownership, not who a person is.',
      }],
      ['"___ pencil case is this on the floor near the door?" the teacher asked.', 'Whose', ['Who', 'Which', 'What'], {
        'Whose': '"Whose" is correct because the teacher wants to know who the pencil case belongs to.',
        'Who': '"Who" asks about a person, not ownership of an object.',
        'Which': '"Which" asks for a selection from a set, not who owns something.',
        'What': '"What" asks about a thing or action, not the owner of the pencil case.',
      }],
      ['"___ many books did you borrow from the school library yesterday?" the librarian asked politely.', 'How', ['What', 'When', 'Which'], {
        'How': '"How" is correct because "how many" is the fixed phrase for asking about quantity.',
        'What': '"What many" is not a grammatical phrase — the correct form is "how many".',
        'When': '"When" asks about time, not the number of books.',
        'Which': '"Which many" is not grammatical — only "how many" asks about quantity.',
      }],
      ['"___ do you spell \'necessary\'?" the teacher asked the class.', 'How', ['What', 'When', 'Where'], {
        'How': '"How" is correct because "how do you spell" is the fixed phrase for asking about spelling.',
        'What': '"What do you spell" is not the natural phrase — we say "how do you spell" a word.',
        'When': '"When" asks about time, not the spelling of a word.',
        'Where': '"Where" asks about place, not the spelling of a word.',
      }],
      ['"___ gave you permission to leave the classroom?" the prefect asked sternly.', 'Who', ['What', 'Which', 'Whose'], {
        'Who': '"Who" is correct because the prefect wants to know the identity of the person who gave permission.',
        'What': '"What" asks about a thing, not the identity of a person who gave permission.',
        'Which': '"Which" asks for a selection from a specific set, not the identity of a person.',
        'Whose': '"Whose" asks about ownership, not who performed the action of giving permission.',
      }],
      ['"___ of these three colours would you like for your name card?" asked the art teacher.', 'Which', ['What', 'Whose', 'How'], {
        'Which': '"Which" is correct because the question selects from the set of three colours offered.',
        'What': '"What" is not used before "of these three colours" — "which" selects from a stated set.',
        'Whose': '"Whose" asks about ownership, not a choice of colour.',
        'How': '"How" asks about manner or degree, not a selection from a set.',
      }],
      ['"___ is the science lab? I cannot find it," the new student said.', 'Where', ['When', 'Why', 'How'], {
        'Where': '"Where" is correct because the student wants to know the location of the science lab.',
        'When': '"When" asks about time, not the location of a room.',
        'Why': '"Why" asks for a reason, not a location.',
        'How': '"How" asks about manner or condition, not the physical location of a place.',
      }],
      ['"___ did you arrive late today, Sam?" the teacher asked with concern.', 'Why', ['How', 'When', 'Where'], {
        'Why': '"Why" is correct because the teacher wants to know the reason for Sam\'s lateness.',
        'How': '"How" asks about the manner of arriving, not the reason for being late.',
        'When': '"When" asks about the time of arrival, not the reason for being late.',
        'Where': '"Where" asks about a place, not the reason for lateness.',
      }],
      ['"___ time does the school bus arrive at the bus stop?" Ali asked.', 'What', ['When', 'Where', 'Which'], {
        'What': '"What" is correct because "what time" is the fixed phrase for asking about a specific time.',
        'When': '"When" can ask about time but "what time" is the more precise and natural phrase here.',
        'Where': '"Where time" is not grammatical — "where" asks about a place, not a time.',
        'Which': '"Which time" could work with a specific list, but "what time" is the natural way to ask about bus arrival.',
      }],
      ['"___ long does it take you to walk from your home to school?" asked the teacher.', 'How', ['What', 'When', 'Why'], {
        'How': '"How" is correct because "how long" is the fixed phrase for asking about duration.',
        'What': '"What long" is not grammatical — "how long" is the correct phrase for asking about duration.',
        'When': '"When" asks about a point in time, not a duration or length of time.',
        'Why': '"Why long" is not grammatical — "why" asks for a reason, not a duration.',
      }],
      ['"___ book is this? It does not have a name written on it," said the teacher.', 'Whose', ['Who', 'Which', 'What'], {
        'Whose': '"Whose" is correct because the teacher wants to know who the book belongs to.',
        'Who': '"Who" asks about a person\'s identity, not who owns the book.',
        'Which': '"Which book" would ask for a selection from a set, not who owns an item.',
        'What': '"What book" asks about the type or title, not the owner.',
      }],
      ['"___ is your grandmother? I heard she was not feeling well," said Auntie.', 'How', ['What', 'Who', 'Where'], {
        'How': '"How" is correct because Auntie wants to know the grandmother\'s condition or state of health.',
        'What': '"What" asks about a thing, not a person\'s health condition.',
        'Who': '"Who" asks about identity; here the identity is already known — Auntie is asking about her wellbeing.',
        'Where': '"Where" asks about a place, not someone\'s health.',
      }],
      ['"___ is Sports Day this year — before or after the June holidays?" the pupil asked.', 'When', ['What', 'Where', 'Which'], {
        'When': '"When" is correct because the pupil is asking about the time of Sports Day — "before or after the June holidays" is a time clue.',
        'What': '"What" asks about a thing or its identity, not when an event takes place.',
        'Where': '"Where" asks about a place, but the clue "before or after the holidays" points to time.',
        'Which': '"Which" asks for a selection from a specific set, not the timing of an event.',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return {
      subskill: 'wh_question_word',
      q,
      choices: buildChoices(answer, ds),
      answer,
      explain: 'who = person; whose = ownership; what = thing or action; which = choice from a set; when = time; where = place; why = reason; how = manner or degree. Look at what the answer in the sentence is about.',
      optionExplanations,
    };
  },
  svAgreement(level, i) {
    const rows = [
      ['The captain of the team ___ early every day.', 'arrives', ['arrive', 'are arriving', 'arriving'], {
        'arrives': '"Arrives" is correct because the true subject is "the captain" (singular), not "the team".',
        'arrive': '"Arrive" is for plural subjects, but the true subject here is "the captain" (singular).',
        'are arriving': '"Are" goes with a plural subject, but the true subject "the captain" is singular.',
        'arriving': '"Arriving" alone cannot be the main verb — it needs a helper like "is".',
      }, 'The captain'],
      ['My cousins ___ badminton after school.', 'play', ['plays', 'has played', 'is playing'], {
        'play': '"Play" is correct because "cousins" is plural, so the base form without -s is used.',
        'plays': '"Plays" is for a singular subject (he/she/it), but "cousins" is plural.',
        'has played': '"Has" goes with a singular subject (he/she/it), but "cousins" is plural.',
        'is playing': '"Is playing" uses a singular auxiliary "is", but "cousins" is plural.',
      }, 'My cousins'],
      ['There ___ two packets of rice on the shelf.', 'are', ['is', 'was', 'has'], {
        'are': '"Are" is correct because the real subject is "two packets" (plural), which comes after "there".',
        'is': '"Is" is for singular subjects, but "two packets" is plural.',
        'was': '"Was" is singular past tense, but "two packets" is plural and the sentence is present.',
        'has': '"Has" is for present perfect or possession, not for the verb "to be" here.',
      }, 'two packets'],
      ['Neither the coach nor the players ___ careless today.', 'are', ['is', 'was', 'be'], {
        'are': '"Are" is correct because with "neither...nor", the verb agrees with the subject closest to it — "the players" (plural).',
        'is': '"Is" agrees with a singular subject, but "the players" (the nearer subject) is plural.',
        'was': '"Was" is singular past tense, but the sentence is in the present.',
        'be': '"Be" is a base form and cannot be used as a main verb without a helper.',
      }, 'the players'],
      ['Each student ___ a name tag for the camp.', 'has', ['have', 'are having', 'having'], {
        'has': '"Has" is correct because "each" always takes a singular verb.',
        'have': '"Have" is for plural subjects; "each student" is always treated as singular.',
        'are having': '"Are" goes with plural subjects, but "each student" is always singular.',
        'having': '"Having" alone cannot be the main verb — it needs a helper like "is".',
      }, 'Each student'],
      ['One of the pupils ___ a birthday today.', 'has', ['have', 'are having', 'having'], {
        'has': '"Has" is correct because the true subject is "one" (singular), not "the pupils".',
        'have': '"Have" is for plural subjects, but "one" is singular.',
        'are having': '"Are" requires a plural subject here. Find the single person or thing the verb goes with.',
        'having': '"Having" alone cannot be the main verb — it needs a helper like "is".',
      }, 'One'],
      // Audit 2026-09-19, finding 11: the stem was "Both the teacher and the
      // principal ___ the new timetable." with both "support" and "supported"
      // offered and no time context to choose between them. "supported" was
      // marked wrong for a defensible answer. The clause now fixes the time.
      ['Both the teacher and the principal ___ the new timetable, which begins this Monday.', 'support', ['supports', 'has supported', 'is supporting'], {
        'support': '"Support" is correct because "both...and" joins two people, making the subject plural.',
        'supports': '"Supports" is for singular subjects, but "both the teacher and the principal" is plural.',
        'has supported': '"Has" goes with a singular subject, but "both the teacher and the principal" is plural.',
        'is supporting': '"Is supporting" uses a singular auxiliary "is", but the subject is plural.',
      }, 'Both the teacher and the principal'],
      ['A box of crayons ___ been left in the art room.', 'has', ['have', 'are', 'having'], {
        'has': '"Has" is correct because the true subject is "a box" (singular), not "crayons".',
        'have': '"Have" is for plural subjects, but the true subject "a box" is singular.',
        'are': '"Are" is plural, and "are been" is not a verb form English uses.',
        'having': '"Having" alone cannot be the main verb — it needs a helper like "is".',
      }, 'A box'],
      ['Either the twins or their older sister ___ staying to help.', 'is', ['are', 'were', 'be'], {
        'is': '"Is" is correct because with "either...or", the verb agrees with the nearer subject — "their older sister" (singular).',
        'are': '"Are" is for plural subjects, but "their older sister" (the nearer subject) is singular.',
        'were': '"Were" is plural past tense, but the sentence is in the present.',
        'be': '"Be" is a base form and cannot be used as a main verb without a helper.',
      }, 'their older sister'],
      // Audit 2026-09-19, finding 11: "is" and "was" were both offered with no
      // tense clue in the stem, so "was" was a defensible answer marked wrong.
      // "we leave on Friday" now settles it.
      ['The news about the school trip ___ very exciting — we leave on Friday!', 'is', ['are', 'were', 'be'], {
        'is': '"Is" is correct because "news" is an uncountable noun that is always singular, even though it ends in -s.',
        'are': '"Are" is for plural subjects, but "news" is always singular even though it ends in -s.',
        'were': '"Were" is the plural past form, but "news" is always singular.',
        'be': '"Be" is a base form and cannot be used as a main verb without a helper.',
      }, 'The news'],
      ['Not a single pupil ___ absent on Picture Day last week.', 'was', ['were', 'is', 'are'], {
        'was': '"Was" is correct because "not a single pupil" is singular and Picture Day is a past event.',
        'were': '"Were" is for plural subjects, but "not a single pupil" refers to one person at a time.',
        'is': '"Is" is present singular, but Picture Day is described as a past event.',
        'are': '"Are" is present plural, but the sentence refers to a past event with a singular subject.',
      }, 'Not a single pupil'],
      ['Mathematics ___ her favourite subject at school.', 'is', ['are', 'were', 'be'], {
        'is': '"Is" is correct because subjects ending in -ics (Mathematics, Physics) are treated as singular.',
        'are': '"Are" is for plural subjects, but Mathematics is treated as a singular subject.',
        'were': '"Were" is the plural past form, but Mathematics is treated as a singular subject.',
        'be': '"Be" is a base form and cannot be used as a main verb without a helper.',
      }, 'Mathematics'],
      ['The pair of scissors ___ on the craft table.', 'is', ['are', 'were', 'be'], {
        'is': '"Is" is correct because the true subject is "the pair" (singular), not "scissors".',
        'are': '"Are" is for plural subjects, but "the pair" is singular.',
        'were': '"Were" is plural past tense, but the sentence describes a present situation.',
        'be': '"Be" is a base form and cannot be used as a main verb without a helper.',
      }, 'The pair'],
      ['Everyone on the bus ___ to arrive by seven.', 'needs', ['need', 'have needed', 'needing'], {
        'needs': '"Needs" is correct because "everyone" is always treated as singular.',
        'need': '"Need" is for plural subjects or I/you, but "everyone" is always singular.',
        'have needed': '"Have" goes with plural subjects, but "everyone" is always singular.',
        'needing': '"Needing" alone cannot be the main verb — it needs a helper like "is".',
      }, 'Everyone'],
      ['Yesterday, the committee ___ its decision after a long discussion.', 'made', ['make', 'makes', 'making'], {
        'made': '"Made" is correct because the sentence describes a completed past action.',
        'make': '"Make" is base form present, but "yesterday" points to a past event.',
        'makes': '"Makes" is present singular, but the action has already been completed in the past.',
        'making': '"Making" alone cannot be the main verb — it needs a helper like "is" or "was".',
      }, 'the committee'],
      ['The number of students who passed the test ___ very encouraging.', 'is', ['are', 'were', 'have been'], {
        'is': '"Is" is correct because "the number" is the subject, which is singular.',
        'are': '"Are" fits "a number of students" (meaning many), but "the number" is a singular subject.',
        'were': '"Were" is plural past, but "the number" is singular and the sentence is present.',
        'have been': '"Have been" is for plural subjects, but "the number" is singular.',
      }, 'The number'],
      ['Right now, one of the boys ___ playing football on the school field.', 'is', ['are', 'were', 'have'], {
        'is': '"Is" is correct because "one" is singular, and "right now" needs the present.',
        'are': '"Are" is for plural subjects, but "one" refers to a single boy.',
        'were': '"Were" is plural past, but "right now" tells us the action is happening at present.',
        'have': '"Have" is for plural subjects in perfect tense, which does not fit this sentence.',
      }, 'one'],
      ['Physics ___ my favourite subject this year.', 'is', ['are', 'were', 'have been'], {
        'is': '"Is" is correct because subjects ending in -ics (Physics, Mathematics) are treated as singular.',
        'are': '"Are" is for plural subjects, but Physics is treated as singular.',
        'were': '"Were" is plural past, but the sentence is in the present.',
        'have been': '"Have been" is for plural subjects in perfect tense, but Physics is singular.',
      }, 'Physics'],
      ['The audience ___ clapping loudly when the concert ended yesterday.', 'was', ['be', 'is', 'are'], {
        'was': '"Was" is correct because the writer treats the audience as one group in the past.',
        'be': '"Be" is the base form; it cannot follow the subject directly as the main verb.',
        'is': '"Is" is present tense, but the concert has already ended.',
        'are': '"Are" is present plural, but the sentence describes a past event.',
      }, 'The audience'],
      ['None of the birthday cake ___ been eaten yet.', 'has', ['have', 'are', 'were'], {
        'has': '"Has" is correct because "cake" here is an uncountable amount, so "none of the cake" is singular.',
        'have': '"Have" is for plural subjects, but "none of the cake" is a single, uncountable amount.',
        'are': '"Are" is plural, and "are been" is not a verb form English uses.',
        'were': '"Were" is plural past, and "were been" is not a verb form English uses.',
      }, 'None of the birthday cake'],
      ['Ali is the top scorer in his class. Each of his test papers ___ a mark above ninety.', 'has', ['have', 'are having', 'having'], {
        'has': '"Has" is correct because "each" takes a singular verb, regardless of the noun that follows.',
        'have': '"Have" is for plural subjects; "each" is always singular.',
        'are having': '"Are" requires a plural subject here. Find the single person or thing the verb goes with.',
        'having': '"Having" alone cannot be the main verb — it needs a helper like "is".',
      }, 'Each'],
      ['The school has many CCAs. Neither the chess teacher nor the art teacher ___ enough helpers right now.', 'has', ['have', 'are having', 'having'], {
        'has': '"Has" is correct because with "neither...nor", the verb agrees with the nearer subject — "the art teacher" (singular).',
        'have': '"Have" is for plural subjects, but "the art teacher" (the nearer subject) is singular.',
        'are having': '"Are" requires a plural subject here. Find the single person or thing the verb goes with.',
        'having': '"Having" alone cannot be the main verb — it needs a helper like "is".',
      }, 'the art teacher'],
      ['Mei loves science experiments. Every classmate ___ excited about her volcano model right now.', 'is', ['are', 'were', 'be'], {
        'is': '"Is" is correct because "every classmate" takes a singular verb.',
        'are': '"Are" would need "all the pupils" (plural) to be correct.',
        'were': '"Were" is past tense, but the sentence is in the present.',
        'be': '"Be" is a base form and cannot be used as a main verb without a helper.',
      }, 'Every classmate'],
    ];
    const [q, answer, ds, optionExplanations, agreementCue] = rotate(rows, i);
    return { subskill: 'agreement', q, choices: buildChoices(answer, ds), answer, explain: 'Find the subject and check the time. A group can act as one unit or as individual members.',
      optionExplanations, agreementCue };
  },
  simplePast(level, i) {
    const p1Rows = [
      ['Yesterday, I ___ to the library to borrow books.', 'went', ['go', 'gone', 'goes']],
      ['Yesterday, Jean ___ her bicycle to the park.', 'rode', ['ride', 'rides', 'riding']],
      ['Last weekend, Mum ___ a chocolate cake for my birthday.', 'baked', ['bake', 'bakes', 'baking']],
      ['As a young boy, Grandfather ___ in this river.', 'swam', ['swim', 'swims', 'swum']],
      ['Last night, Dad ___ us a bedtime story.', 'told', ['tell', 'tells', 'telling']],
      ['Yesterday, we ___ pizza at the food court.', 'ate', ['eat', 'eats', 'eating']],
      ['Yesterday, I ___ my teeth before going to school.', 'brushed', ['brush', 'brushes', 'is brushing']],
      ['Last night, Mei ___ a picture of her family.', 'drew', ['draw', 'draws', 'is drawing']],
      ['This morning, we ___ a cartoon before breakfast.', 'watched', ['watch', 'watches', 'is watching']],
      ['Yesterday, Grandma ___ me a red packet at the void deck.', 'gave', ['give', 'gives', 'is giving']],
      ['Yesterday morning, Mum ___ me to school because it was raining.', 'drove', ['drive', 'drives', 'is driving']],
      ['Just now, Ahmad ___ the ball and scored a goal.', 'caught', ['catch', 'catches', 'is catching']],
      ['This morning, the whole school ___ around the field for PE.', 'ran', ['run', 'runs', 'is running']],
      ['Yesterday, I ___ two glasses of cold water after recess.', 'drank', ['drink', 'drinks', 'is drinking']],
      ['Last night, we ___ happy birthday to my little sister.', 'sang', ['sing', 'sings', 'is singing']],
      ['This morning, Dad ___ new stationery for me at the bookshop.', 'bought', ['buy', 'buys', 'is buying']],
      ['Yesterday, Siti ___ her friend carry the books to the classroom.', 'helped', ['help', 'helps', 'is helping']],
      ['Just now, I ___ my water bottle and it spilled on the floor.', 'dropped', ['drop', 'drops', 'is dropping']],
      ['This morning, the prefect ___ the school gate for the teachers.', 'opened', ['open', 'opens', 'is opening']],
      ['Yesterday during recess, Raju ___ the ball against the wall.', 'kicked', ['kick', 'kicks', 'is kicking']],
    ];
    const p2Rows = [
      ['I was studying in my bedroom when I ___ a loud noise.', 'heard', ['hear', 'hears', 'was hearing']],
      ['My mother ___ a lot while watching a sad movie just now.', 'cried', ['cry', 'cries', 'crying']],
      ['Just a moment ago, the wind ___ and toppled the tree.', 'blew', ['blow', 'blows', 'is blowing']],
      ['Last week, our class ___ a small project for the science fair.', 'built', ['build', 'builds', 'building']],
      ['Yesterday morning, the rain ___ very heavily.', 'fell', ['fall', 'falls', 'is falling']],
      ['Our class ___ first place in the inter-school quiz last term.', 'won', ['win', 'wins', 'winning']],
      ['The librarian ___ ten new books on the display shelf last week.', 'placed', ['place', 'places', 'is placing']],
      ['Everyone ___ when the magician pulled the rabbit from the hat.', 'clapped', ['clap', 'claps', 'clapping']],
      ['The coach ___ the team captain after the final whistle.', 'congratulated', ['congratulate', 'congratulates', 'congratulating']],
      ['It ___ raining suddenly during our outdoor lesson last Thursday.', 'started', ['start', 'starts', 'is starting']],
      ['The puppy ___ at the door the whole time we were out yesterday.', 'waited', ['wait', 'waits', 'is waiting']],
    ];
    const upperRows = [
      ['Yesterday, we ___ the art display before lunch.', 'visited', ['visit', 'visits', 'visiting'], {
        'visited': '"Visited" is correct because "yesterday" signals a completed past action, so we use simple past.',
        'visit': '"Visit" is base form present, but "yesterday" tells us the action is already done.',
        'visits': '"Visits" is present tense for he/she/it, but "yesterday" requires the past tense.',
        'visiting': '"Visiting" alone cannot be the main verb — it needs a helper like "was" or "were".',
      }],
      ['Last Friday, she ___ her wallet at home.', 'left', ['leave', 'leaves', 'leaving'], {
        'left': '"Left" is correct because "last Friday" signals a completed past action, and "leave" is irregular (leave → left).',
        'leave': '"Leave" is base form present; "last Friday" tells us the action happened in the past.',
        'leaves': '"Leaves" is present tense for he/she/it; the time marker "last Friday" requires past tense.',
        'leaving': '"Leaving" alone cannot be the main verb — it needs a helper like "was".',
      }],
      ['Two days ago, they ___ the heavy box upstairs.', 'carried', ['carry', 'carries', 'carrying'], {
        'carried': '"Carried" is correct because "two days ago" signals a past action; regular verbs add -ied when ending in a consonant + y.',
        'carry': '"Carry" is base form present; "two days ago" tells us to use past tense.',
        'carries': '"Carries" is present tense for he/she/it; "two days ago" requires past tense.',
        'carrying': '"Carrying" alone cannot be the main verb — it needs a helper like "was" or "were".',
      }],
      ['Last night, Father ___ us a story about courage.', 'told', ['tell', 'tells', 'telling'], {
        'told': '"Told" is correct because "last night" signals a past action, and "tell" is irregular (tell → told).',
        'tell': '"Tell" is base form present; "last night" tells us the action is already done.',
        'tells': '"Tells" is present tense for he/she/it; "last night" requires past tense.',
        'telling': '"Telling" alone cannot be the main verb — it needs a helper like "was".',
      }],
      ['During the last fire drill, all the pupils ___ calmly to the assembly area.', 'walked', ['walk', 'walks', 'walking'], {
        'walked': '"Walked" is correct because "the last fire drill" points to a past event; regular verbs add -ed.',
        'walk': '"Walk" is base form present; "the last fire drill" tells us the action is in the past.',
        'walks': '"Walks" is present tense for he/she/it; the past event requires past tense.',
        'walking': '"Walking" alone cannot be the main verb — it needs a helper like "were".',
      }],
      ['When the bell rang earlier this morning, the prefect ___ the door open for us.', 'held', ['hold', 'holds', 'is holding'], {
        'held': '"Held" is correct because the bell rang in the past, and "hold" is irregular (hold → held).',
        'hold': '"Hold" is base form present; "when the bell rang" tells us the action is already done.',
        'holds': '"Holds" is present tense for he/she/it; the past context requires past tense.',
        'is holding': '"Is holding" is present continuous, but the action happened when the bell rang earlier.',
      }],
      ['Three days ago, our librarian ___ a new shipment of storybooks.', 'received', ['receive', 'receives', 'is receiving'], {
        'received': '"Received" is correct because "three days ago" signals a past action; regular verbs add -d.',
        'receive': '"Receive" is base form present; "three days ago" tells us to use past tense.',
        'receives': '"Receives" is present tense for he/she/it; the past time marker requires past tense.',
        'is receiving': '"Is receiving" is present continuous, but the action was already completed three days ago.',
      }],
      ['Last weekend, my grandparents ___ all the way from Penang to visit us.', 'drove', ['drive', 'drives', 'driving'], {
        'drove': '"Drove" is correct because "last weekend" signals a past action, and "drive" is irregular (drive → drove).',
        'drive': '"Drive" is base form present; "last weekend" tells us the action is already done.',
        'drives': '"Drives" is present tense for he/she/it; "last weekend" requires past tense.',
        'driving': '"Driving" alone cannot be the main verb — it needs a helper like "were".',
      }],
      ['Yesterday afternoon, the painter ___ the entire fence in just two hours.', 'painted', ['paints', 'paint', 'painting'], {
        'painted': '"Painted" is correct because "yesterday afternoon" signals a completed past action.',
        'paints': '"Paints" is present tense for he/she/it; "yesterday afternoon" requires past tense.',
        'paint': '"Paint" is base form present; "yesterday afternoon" tells us to use past tense.',
        'painting': '"Painting" alone cannot be the main verb — it needs a helper like "was".',
      }],
      ['Just before assembly began, the principal ___ that the swimming meet was postponed.', 'announced', ['announces', 'announce', 'is announcing'], {
        'announced': '"Announced" is correct because "just before assembly began" places the action in the past.',
        'announces': '"Announces" is present tense for he/she/it; the past time clause requires past tense.',
        'announce': '"Announce" is base form present; the past time clause tells us to use past tense.',
        'is announcing': '"Is announcing" is present continuous, but the action happened before assembly in the past.',
      }],
      ['A moment ago, lightning ___ the old tree beside the field.', 'struck', ['strike', 'strikes', 'is striking'], {
        'struck': '"Struck" is correct because "a moment ago" signals a completed past action, and "strike" is irregular (strike → struck).',
        'strike': '"Strike" is base form present; "a moment ago" tells us the action already happened.',
        'strikes': '"Strikes" is present tense; "a moment ago" requires the past tense.',
        'is striking': '"Is striking" is present continuous, but the lightning has already struck.',
      }],
      ['Last term, our class ___ money for the animal shelter.', 'raised', ['raise', 'raises', 'is raising'], {
        'raised': '"Raised" is correct because "last term" signals a completed past action; regular verbs add -d.',
        'raise': '"Raise" is base form present; "last term" tells us the action is in the past.',
        'raises': '"Raises" is present tense for he/she/it; "last term" requires past tense.',
        'is raising': '"Is raising" is present continuous, but the fundraising finished last term.',
      }],
      ['The audience ___ loudly as the curtains closed last night.', 'cheered', ['cheer', 'cheers', 'is cheering'], {
        'cheered': '"Cheered" is correct because "last night" places the action in the past; regular verbs add -ed.',
        'cheer': '"Cheer" is base form present; "last night" tells us to use past tense.',
        'cheers': '"Cheers" is present tense; the event happened last night.',
        'is cheering': '"Is cheering" is present continuous, but the performance ended last night.',
      }],
      ['During yesterday\'s rehearsal, the choir ___ the school song twice.', 'sang', ['sing', 'sings', 'singing'], {
        'sang': '"Sang" is correct because the rehearsal was yesterday, and "sing" is irregular (sing → sang).',
        'sing': '"Sing" is base form present; "yesterday" tells us the action is finished.',
        'sings': '"Sings" is present tense for he/she/it; "yesterday" requires past tense.',
        'singing': '"Singing" alone cannot be the main verb — it needs a helper like "was".',
      }],
      ['The gardener ___ the hedges neatly before the open house last week.', 'trimmed', ['trim', 'trims', 'is trimming'], {
        'trimmed': '"Trimmed" is correct because "last week" signals a completed action; short verbs double the final consonant before -ed.',
        'trim': '"Trim" is base form present; "last week" tells us the work is done.',
        'trims': '"Trims" is present tense; "last week" requires past tense.',
        'is trimming': '"Is trimming" is present continuous, but the trimming finished last week.',
      }],
      ['Earlier today, Zara ___ her library card somewhere in the canteen.', 'lost', ['lose', 'loses', 'is losing'], {
        'lost': '"Lost" is correct because "earlier today" points to a completed past action, and "lose" is irregular (lose → lost).',
        'lose': '"Lose" is base form present; "earlier today" tells us it already happened.',
        'loses': '"Loses" is present tense for he/she/it; the action is already over.',
        'is losing': '"Is losing" is present continuous, but the card went missing earlier today.',
      }],
    ];
    const rows = level === 'P1' ? p1Rows : level === 'P2' ? p2Rows : upperRows;
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'past_tense_form', q, choices: buildChoices(answer, ds), answer, explain: 'Time markers like yesterday, last week, just now, and ago signal simple past. Regular verbs add -ed (baked, walked). Irregular verbs change form (go→went, eat→ate, blow→blew, win→won) — these must be memorised.',
      optionExplanations };
  },
  presentCont(level, i) {
    const rows = [
      ['Look! The children ___ across the hall.', 'are running', ['run', 'ran', 'is running'], {
        'are running': '"Are running" is correct because "Look!" signals an action happening right now, and "the children" is plural.',
        'run': '"Run" is simple present for habits; "Look!" tells us the action is in progress at this very moment.',
        'ran': '"Ran" is simple past; "Look!" tells us the action is happening now, not in the past.',
        'is running': '"Is running" uses a singular auxiliary; "the children" is plural and needs "are".',
      }],
      ['Right now, my mother ___ dinner for everyone.', 'is cooking', ['cooks', 'cooked', 'are cooking'], {
        'is cooking': '"Is cooking" is correct because "right now" signals an action in progress, and "my mother" is singular.',
        'cooks': '"Cooks" is simple present for habits; "right now" tells us the action is ongoing at this moment.',
        'cooked': '"Cooked" is simple past; "right now" tells us the action is still happening.',
        'are cooking': '"Are cooking" uses a plural auxiliary; "my mother" is singular and needs "is".',
      }],
      ['At the moment, I ___ my spelling corrections.', 'am checking', ['check', 'checked', 'is checking'], {
        'am checking': '"Am checking" is correct because "at the moment" signals an action in progress, and "I" takes "am".',
        'check': '"Check" is simple present for habits; "at the moment" tells us the action is ongoing right now.',
        'checked': '"Checked" is simple past; "at the moment" tells us the action is still happening.',
        'is checking': '"Is checking" uses the auxiliary for he/she/it; "I" must use "am".',
      }],
      ['Listen! The choir ___ the final chorus.', 'is singing', ['sing', 'sang', 'are singing'], {
        'is singing': '"Is singing" is correct because "Listen!" signals an action in progress, and "the choir" is a singular collective noun.',
        'sing': '"Sing" is simple present for habits; "Listen!" tells us we can hear the singing right now.',
        'sang': '"Sang" is simple past; "Listen!" tells us the action is happening at this very moment.',
        'are singing': '"Are singing" uses a plural auxiliary; "the choir" is treated as a singular collective noun.',
      }],
      ['Sshh — the baby ___ in the pram.', 'is sleeping', ['sleep', 'sleeps', 'are sleeping'], {
        'is sleeping': '"Is sleeping" is correct because "Sshh" signals the action is ongoing right now, and "the baby" is singular.',
        'sleep': '"Sleep" is the base form; with a singular subject and an ongoing action, "is sleeping" is needed.',
        'sleeps': '"Sleeps" is simple present for a routine, not an action happening at this very moment.',
        'are sleeping': '"Are sleeping" uses a plural auxiliary; "the baby" is singular and needs "is".',
      }],
      ['The technicians ___ the new projector right now.', 'are installing', ['installs', 'install', 'is installing'], {
        'are installing': '"Are installing" is correct because "right now" signals an ongoing action, and "the technicians" is plural.',
        'installs': '"Installs" is simple present for he/she/it; "the technicians" is plural.',
        'install': '"Install" is simple present base form for habits; "right now" signals an action in progress.',
        'is installing': '"Is installing" uses a singular auxiliary; "the technicians" is plural and needs "are".',
      }],
      ['Look outside! It ___ heavily again.', 'is raining', ['rains', 'rained', 'are raining'], {
        'is raining': '"Is raining" is correct because "Look outside!" signals an action in progress, and "it" is singular.',
        'rains': '"Rains" is simple present for a regular pattern; "Look outside!" signals it is raining right now.',
        'rained': '"Rained" is simple past; "Look outside!" tells us the rain is happening at this moment.',
        'are raining': '"Are raining" uses a plural auxiliary; "it" is singular and needs "is".',
      }],
      ['The art teacher ___ a beautiful mural at this very moment.', 'is painting', ['paints', 'painted', 'are painting'], {
        'is painting': '"Is painting" is correct because "at this very moment" signals an ongoing action, and "the art teacher" is singular.',
        'paints': '"Paints" is simple present for a habit or routine, not an action in progress at this moment.',
        'painted': '"Painted" is simple past; "at this very moment" tells us the painting is still ongoing.',
        'are painting': '"Are painting" uses a plural auxiliary; "the art teacher" is singular and needs "is".',
      }],
      ['Right now, our librarian ___ the new books on the shelves.', 'is arranging', ['arranges', 'arrange', 'are arranging'], {
        'is arranging': '"Is arranging" is correct because "right now" signals an ongoing action, and "our librarian" is singular.',
        'arranges': '"Arranges" is simple present for a habit; "right now" signals the action is in progress.',
        'arrange': '"Arrange" is base form for plural/general subjects; "our librarian" is singular.',
        'are arranging': '"Are arranging" uses a plural auxiliary; "our librarian" is singular and needs "is".',
      }],
      ['Look — the puppies ___ in the playpen!', 'are tumbling', ['tumbles', 'tumble', 'is tumbling'], {
        'are tumbling': '"Are tumbling" is correct because "Look" signals an action in progress, and "the puppies" is plural.',
        'tumbles': '"Tumbles" is simple present for he/she/it; "the puppies" is plural.',
        'tumble': '"Tumble" is base form simple present for habits; "Look" signals the action is happening right now.',
        'is tumbling': '"Is tumbling" uses a singular auxiliary; "the puppies" is plural and needs "are".',
      }],
      ['Look! The cat ___ on top of the HDB letterbox.', 'is sitting', ['sit', 'sat', 'are sitting'], {
        'is sitting': '"Is sitting" is correct because "Look!" signals an action in progress, and "the cat" is singular.',
        'sit': '"Sit" is base form simple present for habits; "Look!" signals the action is happening right now.',
        'sat': '"Sat" is simple past; "Look!" tells us the action is happening at this moment.',
        'are sitting': '"Are sitting" uses a plural auxiliary; "the cat" is singular and needs "is".',
      }],
      ['Right now, Father ___ the dishes after dinner.', 'is washing', ['washes', 'washed', 'are washing'], {
        'is washing': '"Is washing" is correct because "right now" signals an ongoing action, and "Father" is singular.',
        'washes': '"Washes" is simple present for a habit; "right now" signals the action is in progress at this moment.',
        'washed': '"Washed" is simple past; "right now" tells us the washing is still happening.',
        'are washing': '"Are washing" uses a plural auxiliary; "Father" is singular and needs "is".',
      }],
      ['Listen! The teacher ___ the instructions for the game.', 'is reading', ['read', 'reads', 'are reading'], {
        'is reading': '"Is reading" is correct because "Listen!" signals an action in progress, and "the teacher" is singular.',
        'read': '"Read" is base form simple present for habits; "Listen!" signals the reading is happening right now.',
        'reads': '"Reads" is simple present for a routine, not an action in progress at this moment.',
        'are reading': '"Are reading" uses a plural auxiliary; "the teacher" is singular and needs "is".',
      }],
      ['At the moment, the boys ___ their shoes before PE.', 'are tying', ['ties', 'tie', 'is tying'], {
        'are tying': '"Are tying" is correct because "at the moment" signals an ongoing action, and "the boys" is plural.',
        'ties': '"Ties" is simple present for he/she/it; "the boys" is plural.',
        'tie': '"Tie" is base form for habits; "at the moment" signals the action is in progress.',
        'is tying': '"Is tying" uses a singular auxiliary; "the boys" is plural and needs "are".',
      }],
      ['Look! My little sister ___ the cat with a ribbon.', 'is chasing', ['chases', 'chased', 'are chasing'], {
        'is chasing': '"Is chasing" is correct because "Look!" signals an action in progress, and "my little sister" is singular.',
        'chases': '"Chases" is simple present for a habit; "Look!" signals the chasing is happening right now.',
        'chased': '"Chased" is simple past; "Look!" tells us the action is still happening.',
        'are chasing': '"Are chasing" uses a plural auxiliary; "my little sister" is singular and needs "is".',
      }],
      ['Right now, the canteen auntie ___ fresh noodles for us.', 'is frying', ['fries', 'fried', 'are frying'], {
        'is frying': '"Is frying" is correct because "right now" signals an ongoing action, and "the canteen auntie" is singular.',
        'fries': '"Fries" is simple present for a habit; "right now" signals the frying is in progress.',
        'fried': '"Fried" is simple past; "right now" tells us the frying is still happening.',
        'are frying': '"Are frying" uses a plural auxiliary; "the canteen auntie" is singular and needs "is".',
      }],
      ['Look! The twins ___ the void deck for the party.', 'are sweeping', ['sweep', 'swept', 'is sweeping'], {
        'are sweeping': '"Are sweeping" is correct because "Look!" signals an ongoing action, and "the twins" is plural.',
        'sweep': '"Sweep" is base form simple present for habits; "Look!" signals the action is happening right now.',
        'swept': '"Swept" is simple past; "Look!" tells us the action is still in progress.',
        'is sweeping': '"Is sweeping" uses a singular auxiliary; "the twins" is plural and needs "are".',
      }],
      ['At the moment, our class ___ a thank-you card for the teacher.', 'is making', ['make', 'made', 'are making'], {
        'is making': '"Is making" is correct because "at the moment" signals an ongoing action, and "our class" is a singular collective noun.',
        'make': '"Make" is base form for habits; "at the moment" signals the making is in progress.',
        'made': '"Made" is simple past; "at the moment" tells us the action is still happening.',
        'are making': '"Are making" uses a plural auxiliary; "our class" is treated as singular and needs "is".',
      }],
      ['Listen! The birds ___ outside the classroom window.', 'are chirping', ['chirp', 'chirped', 'is chirping'], {
        'are chirping': '"Are chirping" is correct because "Listen!" signals an ongoing action, and "the birds" is plural.',
        'chirp': '"Chirp" is base form simple present for habits; "Listen!" signals the chirping is happening right now.',
        'chirped': '"Chirped" is simple past; "Listen!" tells us the chirping is still going on.',
        'is chirping': '"Is chirping" uses a singular auxiliary; "the birds" is plural and needs "are".',
      }],
      ['Right now, Mum ___ the MRT to meet us at Jurong East.', 'is taking', ['take', 'took', 'are taking'], {
        'is taking': '"Is taking" is correct because "right now" signals an ongoing action, and "Mum" is singular.',
        'take': '"Take" is base form for habits; "right now" signals the journey is in progress.',
        'took': '"Took" is simple past; "right now" tells us the action is still happening.',
        'are taking': '"Are taking" uses a plural auxiliary; "Mum" is singular and needs "is".',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'present_continuous', q, choices: buildChoices(answer, ds), answer, explain: 'Use present continuous for actions happening now. Form: am/is/are + verb-ing. "I" → am, he/she/it → is, we/they/plural → are.', optionExplanations };
  },
  prepositions(level, i) {
    const p1Rows = [
      ['Gavin fell asleep ___ the sofa.', 'on', ['in', 'into', 'onto'], {
        'on': '"On" is correct because Gavin is resting on the surface of the sofa.',
        'in': '"In" is for enclosed spaces; a sofa is a surface, not an enclosed space.',
        'into': '"Into" shows movement going inside something; Gavin is resting on a surface.',
        'onto': '"Onto" shows movement up onto a surface; Gavin has already settled and is now asleep.',
      }],
      ['The ball rolled away and fell ___ a drain.', 'into', ['to', 'on', 'over'], {
        'into': '"Into" is correct because the ball moved and ended up inside the enclosed drain.',
        'to': '"To" shows direction of movement but does not capture entering the drain.',
        'on': '"On" is for resting on a surface; the ball fell inside the drain, not on top of it.',
        'over': '"Over" means the ball passed above or across the drain, not that it fell inside.',
      }],
      ['Holly has to attend a lesson ___ 8 o\'clock in the morning.', 'at', ['in', 'on', 'by'], {
        'at': '"At" is correct because it is used with specific clock times.',
        'in': '"In" is used with months or years, not specific clock times.',
        'on': '"On" is used with days or dates, not clock times.',
        'by': '"By" means not later than 8 o\'clock; the sentence states the lesson starts exactly at that time.',
      }],
      ['It was very hot, so we sat ___ the shade where it was cooler.', 'in', ['on', 'with', 'below'], {
        'in': '"In" is correct because shade is an area that surrounds or encloses you.',
        'on': '"On" is for surfaces; you sit inside the shade, not on top of it.',
        'with': '"With" expresses accompaniment, not location in an area.',
        'below': '"Below" shows something is lower down; shade is an area you are inside, not below.',
      }],
      ['My bag is ___ the table, on top of the tabletop next to my books.', 'on', ['in', 'into', 'between'], {
        'on': '"On" is correct because the bag rests on the surface of the table.',
        'in': '"In" is for enclosed spaces; the table is a surface, not a container.',
        'into': '"Into" shows movement entering something; the bag is resting still.',
        'between': '"Between" refers to position between two things; the bag is on the table surface.',
      }],
      ['The cat is hiding ___ the chair, below the seat.', 'under', ['above', 'across', 'into'], {
        'under': '"Under" is correct because the cat is below the chair — "below the seat" tells us so.',
        'above': '"Above" means higher than the chair; the cat is hidden below it.',
        'across': '"Across" means on the other side of or over a distance; the cat is directly below.',
        'into': '"Into" shows movement entering something; the cat is staying still below the seat.',
      }],
      ['The children ran from their classroom ___ the playground.', 'to', ['at', 'on', 'in'], {
        'to': '"To" is correct because the children are moving in the direction of the playground.',
        'at': '"At" shows a fixed location; the children are moving towards, not already at, the playground.',
        'on': '"On" is for a surface; the movement is towards the playground.',
        'in': '"In" is for being inside an area; the children are heading towards the playground.',
      }],
      ['She unzipped her bag, put her storybook ___ it and zipped it up again.', 'in', ['on', 'at', 'under'], {
        'in': '"In" is correct because the storybook is placed inside the bag.',
        'on': '"On" would leave the book outside the bag. She unzips the bag to put the book inside.',
        'at': '"At" shows a point or location, not placement inside a container.',
        'under': '"Under" means below; the book is placed inside the bag, not beneath it.',
      }],
      ['The kite flew high ___ the trees in the park.', 'above', ['under', 'below', 'behind'], {
        'above': '"Above" is correct because the kite is at a higher position than the trees.',
        'under': '"Under" means lower than the trees; the kite is flying high.',
        'below': '"Below" also means lower than the trees; the kite is flying high.',
        'behind': '"Behind" means at the back of the trees; the kite is higher, not behind.',
      }],
      ['We live ___ the sixth floor of the apartment block.', 'on', ['at', 'in', 'above'], {
        'on': '"On" is correct because floor levels in a building always use "on" (e.g. on the third floor).',
        'at': '"At" is used for specific addresses or general locations, not specific floor levels.',
        'in': '"In" is for enclosed spaces; for floor levels, "on" is the correct preposition.',
        'above': '"Above" means higher than the sixth floor; the family lives on the sixth floor.',
      }],
      ['Dad parked the car ___ the shopping centre.', 'at', ['in', 'on', 'above'], {
        'at': '"At" is correct because it refers to a general location or point — the shopping centre is treated as a destination.',
        'in': '"In" could mean inside the building; "at" is more natural for the general location.',
        'on': '"On" is for surfaces or floor levels, not a general location like a shopping centre.',
        'above': '"Above" would mean the car floated over the shopping centre, which is impossible.',
      }],
      ['The bird perched ___ the branch and sang a sweet song.', 'on', ['at', 'in', 'under'], {
        'on': '"On" is correct because the bird rested on the surface of the branch.',
        'at': '"At" shows a general point or location, not contact with a surface like a branch.',
        'in': '"In" is for enclosed spaces; a branch is a surface, not a container.',
        'under': '"Under" would mean the bird is below the branch; it is sitting on top of it.',
      }],
      ['She waited ___ the bus stop for almost twenty minutes.', 'at', ['in', 'on', 'into'], {
        'at': '"At" is correct because a bus stop is a fixed point or location.',
        'in': '"In" is for enclosed spaces; a bus stop is an open point, not an enclosure.',
        'on': '"On" is for surfaces; a bus stop is a location, not a surface.',
        'into': '"Into" shows movement entering something; she was standing still while she waited.',
      }],
      ['The dog sat ___ the two children in the photograph, with one child on each side of it.', 'between', ['among', 'beside', 'behind'], {
        'between': '"Between" is correct because it is used when something is in the middle of exactly two things.',
        'among': '"Among" is for being in the middle of three or more things; only two children are mentioned.',
        'beside': '"Beside" means next to one side; "between" means in the middle of both children.',
        'behind': '"Behind" means at the back; the dog is in the middle of the two children.',
      }],
      ['The kitten is sleeping ___ the void deck bench, in the shade below the seat.', 'under', ['through', 'above', 'into'], {
        'under': '"Under" is correct because the kitten is below the bench — "below the seat" tells us so.',
        'through': '"Through" means passing from one side to the other; the kitten is lying still.',
        'above': '"Above" means higher than the bench; the kitten is below it.',
        'into': '"Into" shows movement entering something; the kitten is stationary below the bench.',
      }],
      ['We must line up ___ the classroom door before we go in.', 'at', ['on', 'in', 'over'], {
        'at': '"At" is correct because the door is a specific point or location.',
        'on': '"On" is for surfaces; a door is a location point, not a surface to stand on.',
        'in': '"In" is for enclosed spaces; the pupils are outside in front of the door.',
        'over': '"Over" means above the door; the pupils are standing at the door.',
      }],
      ['Grandma keeps her glasses ___ her purse.', 'in', ['on', 'at', 'under'], {
        'in': '"In" is correct because a purse is a container and the glasses are stored inside it.',
        'on': '"On" is for surfaces; a purse is a container, so "in" is needed.',
        'at': '"At" shows a location or point; it cannot be used to describe storage inside a container.',
        'under': '"Under" means below; the glasses are inside the purse, not beneath it.',
      }],
      ['The ball landed ___ the two flowerpots, right in the gap in the middle.', 'between', ['above', 'behind', 'beside'], {
        'between': '"Between" is correct because the ball is in the middle space of exactly two flowerpots.',
        'above': '"Above" means higher than both pots; the ball landed at ground level between them.',
        'behind': '"Behind" means at the back of the pots; the ball landed in the middle space between them.',
        'beside': '"Beside" means next to one pot; "between" means in the middle of both.',
      }],
      ['My little brother sat ___ me on the MRT, so we could share my storybook.', 'beside', ['above', 'into', 'behind'], {
        'beside': '"Beside" is correct because it means next to someone, on one side.',
        'above': '"Above" would mean he floated above; he is seated next to the speaker.',
        'into': '"Into" shows movement entering; they are already seated and stationary.',
        'behind': '"Behind" means at the back; he is seated next to the speaker, not behind.',
      }],
      ['School starts ___ seven thirty in the morning.', 'at', ['on', 'in', 'by'], {
        'at': '"At" is correct because it is always used with specific clock times.',
        'on': '"On" is used with days or dates, not clock times.',
        'in': '"In" is used with months or years, not specific clock times.',
        'by': '"By" means not later than 7.30 a.m.; the sentence states school starts exactly at that time.',
      }],
    ];
    const p2Rows = [
      ['The cyclist took shelter ___ the bridge as it was raining.', 'under', ['at', 'on', 'above'], {
        'under': '"Under" is correct because the cyclist moved to the space below the bridge for shelter.',
        'at': '"At" shows a general location; the cyclist went specifically below the bridge.',
        'on': '"On" would mean the cyclist went on top of the bridge; they went beneath it.',
        'above': '"Above" would mean above the bridge; shelter from rain is found below it.',
      }],
      ['Joe kicked the ball so hard that it flew ___ the fence.', 'over', ['above', 'across', 'through'], {
        'over': '"Over" is correct because the ball travelled up and past the top of the fence.',
        'above': '"Above" means higher than the fence without necessarily passing it; "over" shows the ball cleared it.',
        'across': '"Across" means from one side to the other of a flat surface; a fence is a vertical barrier.',
        'through': '"Through" means passing inside or between gaps; the ball went over the top of the fence.',
      }],
      ['It is dangerous to dash ___ the road without watching out for traffic.', 'across', ['along', 'over', 'through'], {
        'across': '"Across" is correct because you move from one side of the road to the other side.',
        'along': '"Along" means moving in the same direction as the road, not crossing it.',
        'over': '"Over" implies going above the road; you cross a road by going "across" it.',
        'through': '"Through" means passing inside something; you go "across" a road, not through it.',
      }],
      ['Emily wandered ___ a street she did not recognise.', 'down', ['off', 'between', 'among'], {
        'down': '"Down" is correct because you walk along the length of a street (go down the street).',
        'off': '"Off" means away from something, not along a street.',
        'between': '"Between" needs two things on either side; one street cannot be walked "between".',
        'among': '"Among" is for being in the middle of a group of things; it does not describe movement along a street.',
      }],
      ['Tall buildings stood all ___ her.', 'around', ['beside', 'across', 'towards'], {
        'around': '"Around" is correct because the buildings were on all sides of Emily.',
        'beside': '"Beside" means next to one side only; "around" captures all sides.',
        'across': '"Across" means on the opposite side; the buildings were on all sides.',
        'towards': '"Towards" shows direction of movement; the buildings are in a fixed position surrounding her.',
      }],
      ['She decided to head ___ the park to find her way home.', 'towards', ['among', 'beside', 'off'], {
        'towards': '"Towards" is correct because she is moving in the direction of the park.',
        'among': '"Among" means being in the middle of a group; it does not describe movement in a direction.',
        'beside': '"Beside" means next to something; "towards" shows the direction of travel.',
        'off': '"Off" means away from something; here she is moving in the direction of the park.',
      }],
      ['The train went ___ a long tunnel before reaching the next station.', 'through', ['over', 'across', 'along'], {
        'through': '"Through" is correct because the train entered and passed all the way inside the tunnel.',
        'over': '"Over" means passing above the tunnel; the train went inside it.',
        'across': '"Across" means from one side to the other of a flat surface; a tunnel is enclosed.',
        'along': '"Along" means beside or parallel to something; the train went inside the tunnel.',
      }],
      ['The rabbit hopped ___ the fence and landed on the soft grass.', 'over', ['across', 'through', 'into'], {
        'over': '"Over" is correct because the rabbit jumped up and cleared the top of the fence.',
        'across': '"Across" means moving from one side of a flat surface to the other; a fence is a vertical barrier.',
        'through': '"Through" means passing inside or between gaps; the rabbit cleared the top of the fence.',
        'into': '"Into" means entering an enclosed space; the rabbit landed on grass after clearing the fence.',
      }],
      ['The cat jumped ___ the open box and sat down inside.', 'into', ['onto', 'over', 'through'], {
        'into': '"Into" is correct because the cat moved and ended up inside the box.',
        'onto': '"Onto" means moving on top of the surface; the cat went inside the box.',
        'over': '"Over" means passing above the box; the cat entered and sat inside it.',
        'through': '"Through" means passing all the way inside and out the other side; the cat stayed inside.',
      }],
      ['We walked ___ the pavement beside the busy road, all the way to the bus stop.', 'along', ['into', 'through', 'around'], {
        'along': '"Along" is correct because you walk the length of the pavement, in the same direction as the road.',
        'into': '"Into" means entering something; the pavement is a path you follow, not a place you enter.',
        'through': '"Through" means passing inside something; you walk "along" a road.',
        'around': '"Around" means in a circular path; you walk in a straight line along the road.',
      }],
      ['She slid ___ the chair to make room for the new pupil.', 'off', ['over', 'across', 'below'], {
        'off': '"Off" is correct because she moved away from and down from the chair.',
        'over': '"Over" means above or passing to the other side; she moved down from the chair.',
        'across': '"Across" means from one side to the other; she moved off the seat entirely.',
        'below': '"Below" means at a lower level; "off" captures the movement away from the chair.',
      }],
    ];
    const upperRows = [
      ['Please place the attendance file ___ the principal\'s desk.', 'on', ['in', 'under', 'between'], {
        'on': '"On" is correct because the file is placed on the surface of the desk.',
        'in': '"In" is for enclosed containers; a desk is a surface.',
        'under': '"Under" would mean below the desk; it should be placed on top.',
        'between': '"Between" refers to position between two objects; the file goes on the desk surface.',
      }],
      ['We reached school ___ 7.20 a.m. today.', 'at', ['on', 'in', 'for'], {
        'at': '"At" is correct because it is used with specific clock times.',
        'on': '"On" is used with days or dates, not clock times.',
        'in': '"In" is used with months or years, not specific clock times.',
        'for': '"For" tells how long something lasts ("for ten minutes"), not the time it happens.',
      }],
      ['The football rolled ___ the bench, so we had to crawl below it to get it back.', 'under', ['above', 'across', 'toward'], {
        'under': '"Under" is correct because the ball rolled below and beneath the bench.',
        'above': '"Above" means higher than the bench; the ball rolled below it.',
        'across': '"Across" means from one side to the other; the ball rolled below the bench.',
        'toward': '"Toward" shows direction of movement; the ball went under the bench, not just towards it.',
      }],
      ['They walked ___ the bridge to the science centre.', 'across', ['behind', 'inside', 'with'], {
        'across': '"Across" is correct because they crossed from one end of the bridge to the other.',
        'behind': '"Behind" means at the back of the bridge; they walked over its length.',
        'inside': '"Inside" means within an enclosed space; they walked over the bridge.',
        'with': '"With" shows accompaniment, not movement over a bridge.',
      }],
      ['The pupils hung their paintings ___ the display wall of the multipurpose hall.', 'on', ['in', 'at', 'into'], {
        'on': '"On" is correct because the paintings are attached to the surface of the wall.',
        'in': '"In" is for enclosed spaces; a wall is a surface.',
        'at': '"At" points to a general location, not attachment to a surface.',
        'into': '"Into" shows movement entering; the paintings rest on the wall, not inside it.',
      }],
      ['Pass the message ___ Mrs Lim before recess, please.', 'to', ['at', 'for', 'with'], {
        'to': '"To" is correct because the message is being directed towards Mrs Lim as the receiver.',
        'at': '"At" shows location, not the recipient of a message.',
        'for': '"For" shows purpose or benefit; "pass to" indicates giving something to someone.',
        'with': '"With" shows accompaniment, not delivering a message to someone.',
      }],
      ['The new mural was painted ___ several talented seniors over the holidays.', 'by', ['for', 'with', 'from'], {
        'by': '"By" is correct because it shows the agent (the doers) in a passive sentence.',
        'for': '"For" shows purpose or benefit; "by" identifies who performed the action.',
        'with': '"With" shows using a tool; "by" identifies the people who did the painting.',
        'from': '"From" shows origin or source, not the doer of a passive action.',
      }],
      ['The library is open ___ 8 a.m. to 4 p.m. every weekday.', 'from', ['for', 'since', 'until'], {
        'from': '"From" is correct because "from…to" gives the start and end of a time range.',
        'for': '"For" is used with a duration (e.g. for two hours); here a specific start and end are given.',
        'since': '"Since" marks the starting point without an end; "from…to" gives both start and end.',
        'until': '"Until" marks an end point; "from" marks the start, so "from…to" is the correct pair.',
      }],
      ['We must hand in the project ___ Friday at the latest.', 'by', ['until', 'at', 'on'], {
        'by': '"By" is correct because it means the project must be submitted no later than Friday.',
        'until': '"Until" means up to a continuous point in time; "by" is used for deadlines.',
        'at': '"At" is for clock times or locations, not deadlines.',
        'on': '"On Friday" states the day; "by Friday" sets a deadline — these have different meanings.',
      }],
      ['The class chairperson stood ___ the principal and the vice-principal during the photograph, with one on each side.', 'between', ['among', 'beside', 'with'], {
        'between': '"Between" is correct because the chairperson is in the middle of exactly two people.',
        'among': '"Among" is for being in the middle of three or more people; only two people are mentioned.',
        'beside': '"Beside" means next to one person; "between" means in the middle of both.',
        'with': '"With" shows accompaniment but does not describe position between two people.',
      }],
      ['The seminar ran ___ two hours without a single break.', 'for', ['since', 'by', 'until'], {
        'for': '"For" is correct because it goes with a length of time — "two hours" is a duration.',
        'since': '"Since" goes with a starting point (since Monday), not a length of time.',
        'by': '"By" marks a deadline, not how long something lasts.',
        'until': '"Until" marks the end point of an action, not its duration.',
      }],
      ['The pupils have been rehearsing ___ the start of the month.', 'since', ['for', 'from', 'by'], {
        'since': '"Since" is correct because it marks the starting point of an action that is still continuing.',
        'for': '"For" goes with a duration (for three weeks), not a starting point.',
        'from': '"From" needs a matching "to" or "until" to show a time range.',
        'by': '"By" marks a deadline; the rehearsals are ongoing, not due.',
      }],
      ['Please stay inside the hall ___ the storm passes.', 'until', ['by', 'since', 'for'], {
        'until': '"Until" is correct because the waiting continues up to the moment the storm passes.',
        'by': '"By" marks a deadline for completing something, not continuous waiting.',
        'since': '"Since" marks a starting point in the past, not a future end point.',
        'for': '"For" needs a length of time (for an hour), not an event.',
      }],
      ['The noticeboard hangs ___ the two classroom doors.', 'between', ['among', 'along', 'across'], {
        'between': '"Between" is correct because there are exactly two doors.',
        'among': '"Among" is used for three or more things, but there are only two doors.',
        'along': '"Along" describes movement or position following a line, not a spot separating two things.',
        'across': '"Across" means from one side to the other, not in the middle of two objects.',
      }],
      ['The prize money was divided equally ___ the four winning teams.', 'among', ['within', 'along', 'beside'], {
        'among': '"Among" is correct because the money is divided across more than two groups.',
        'within': '"Within" means inside the limits of one thing, not sharing across several groups.',
        'along': '"Along" describes position following a line, not sharing.',
        'beside': '"Beside" means next to, which does not fit dividing money.',
      }],
      ['The lost kitten crawled out from ___ the cupboard.', 'behind', ['above', 'across', 'along'], {
        'behind': '"Behind" is correct because the kitten was hidden at the back of the cupboard.',
        'above': '"Above" means higher than — a kitten cannot crawl out from the air over a cupboard.',
        'across': '"Across" means from one side to the other, which does not describe a hiding spot.',
        'along': '"Along" follows a line or path, which does not fit coming out of a hiding place.',
      }],
    ];
    const rows = level === 'P1' ? p1Rows : level === 'P2' ? p2Rows : upperRows;
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'preposition_use', q, choices: buildChoices(answer, ds), answer, explain: 'Place: on (surface), in (enclosed), at (point/location), between (two), among (many). Movement: into, onto, across, through, over, along. Time: at (clock time), on (date/day), in (month/year), by (deadline), from…to (range).', optionExplanations };
  },
  possessives(level, i) {
    const rows = [
      ['This is not my bottle. It is ___.', 'hers', ['her', 'she', 'herself'], {
        'hers': '"Hers" is correct because it is a possessive pronoun that stands alone — no noun follows.',
        'her': '"Her" is a possessive adjective used before a noun (e.g. "her bottle"), but no noun follows here.',
        'she': '"She" is a subject pronoun, not used to show ownership.',
        'herself': '"Herself" is a reflexive pronoun, not a possessive pronoun.',
      }],
      ['The boys forgot ___ PE shirts in class.', 'their', ['there', 'they', 'theirs'], {
        'their': '"Their" is correct because it is a possessive adjective that comes before the noun "PE shirts".',
        'there': '"There" is a place word, not a possessive adjective.',
        'they': '"They" is a subject pronoun, not a possessive adjective.',
        'theirs': '"Theirs" is a possessive pronoun that stands alone; it cannot come before a noun like "PE shirts".',
      }],
      ['That laptop belongs to my parents. It is ___.', 'theirs', ['their', 'them', 'they'], {
        'theirs': '"Theirs" is correct because it is a possessive pronoun that stands alone to show ownership.',
        'their': '"Their" is a possessive adjective used before a noun; no noun follows here.',
        'them': '"Them" is an object pronoun, not a possessive pronoun.',
        'they': '"They" is a subject pronoun, not used to show ownership.',
      }],
      ['I borrowed ___ ruler because mine was missing.', 'his', ['he', 'him', 'himself'], {
        'his': '"His" is correct because it is a possessive adjective that comes before the noun "ruler".',
        'he': '"He" is a subject pronoun, not a possessive adjective.',
        'him': '"Him" is an object pronoun, not a possessive adjective.',
        'himself': '"Himself" is a reflexive pronoun, not a possessive adjective.',
      }],
      ['The cat washed ___ paws after the long nap on the sofa.', 'its', ['it\'s', 'their', 'his'], {
        'its': '"Its" is correct because it is a possessive adjective showing the paws belong to the cat (singular, a thing).',
        'it\'s': '"It\'s" means "it is" — never use an apostrophe when showing ownership with "its".',
        'their': '"Their" is for plural owners; the cat is one animal.',
        'his': '"His" is for a male person; a cat is usually referred to as "it".',
      }],
      ['My sister and I take turns walking ___ dog every evening.', 'our', ['ours', 'us', 'we'], {
        'our': '"Our" is correct because it is a possessive adjective that comes before the noun "dog".',
        'ours': '"Ours" is a possessive pronoun that stands alone; it cannot come before a noun like "dog".',
        'us': '"Us" is an object pronoun, not a possessive adjective.',
        'we': '"We" is a subject pronoun, not a possessive adjective.',
      }],
      ['"Is this jacket ___, Aunt Mei?" I asked at the door.', 'yours', ['your', 'you', 'yourself'], {
        'yours': '"Yours" is correct because it is a possessive pronoun that stands alone — no noun follows.',
        'your': '"Your" is a possessive adjective used before a noun (e.g. "your jacket"), but no noun follows here.',
        'you': '"You" is a subject or object pronoun, not a possessive pronoun.',
        'yourself': '"Yourself" is a reflexive pronoun, not a possessive pronoun.',
      }],
      ['Dan said the spare key on the table is ___.', 'his', ['he', 'him', 'himself'], {
        'his': '"His" is correct because it is a possessive pronoun that stands alone to show the key belongs to Dan.',
        'he': '"He" is a subject pronoun, not used to show ownership.',
        'him': '"Him" is an object pronoun, not a possessive pronoun.',
        'himself': '"Himself" is a reflexive pronoun, not a possessive pronoun.',
      }],
      ['Daniel and Mei brought ___ projects to school in clear folders.', 'their', ['theirs', 'them', 'they'], {
        'their': '"Their" is correct because it is a possessive adjective coming before the noun "projects".',
        'theirs': '"Theirs" is a possessive pronoun that stands alone; it cannot come before a noun like "projects".',
        'them': '"Them" is an object pronoun, not a possessive adjective.',
        'they': '"They" is a subject pronoun, not a possessive adjective.',
      }],
      ['Each student must label ___ exercise book before the lesson begins.', 'his or her', ['theirs', 'them', 'their\'s'], {
        'his or her': '"His or her" is correct because "each student" is singular, so we use a singular possessive — "his or her" covers both genders.',
        'theirs': '"Theirs" is a possessive pronoun that stands alone; it cannot come before a noun like "exercise book".',
        'them': '"Them" is an object pronoun, not a possessive adjective.',
        'their\'s': '"Their\'s" is not a real word — possessive pronouns never take an apostrophe.',
      }],
      ['That blue water bottle is not mine. It is ___.', 'his', ['he', 'him', 'himself'], {
        'his': '"His" is correct because it is a possessive pronoun that stands alone — no noun follows.',
        'he': '"He" is a subject pronoun, not used to show ownership.',
        'him': '"Him" is an object pronoun, not a possessive pronoun.',
        'himself': '"Himself" is a reflexive pronoun, not a possessive pronoun.',
      }],
      ['Mei forgot her umbrella, so I lent her ___.', 'mine', ['my', 'me', 'myself'], {
        'mine': '"Mine" is correct because it is a possessive pronoun that stands alone — no noun follows.',
        'my': '"My" is a possessive adjective used before a noun (e.g. "my umbrella"), but no noun follows here.',
        'me': '"Me" is an object pronoun, not a possessive pronoun.',
        'myself': '"Myself" is a reflexive pronoun, not a possessive pronoun.',
      }],
      ['The girls packed ___ own snacks for the school trip.', 'their', ['theirs', 'them', 'they'], {
        'their': '"Their" is correct because it is a possessive adjective coming before "own snacks".',
        'theirs': '"Theirs" is a possessive pronoun that stands alone; it cannot come before "own snacks".',
        'them': '"Them" is an object pronoun, not a possessive adjective.',
        'they': '"They" is a subject pronoun, not a possessive adjective.',
      }],
      ['The dog wagged ___ tail when it heard the doorbell.', 'its', ["it's", 'their', 'his'], {
        'its': '"Its" is correct because it is a possessive adjective showing the tail belongs to the dog.',
        "it's": '"It\'s" means "it is" — never use an apostrophe when showing ownership with "its".',
        'their': '"Their" is for plural owners; the dog is one animal.',
        'his': '"His" is for a male person; a dog is usually referred to as "it".',
      }],
      ['"Is this storybook ___, or does it belong to the class?" the teacher asked Siti.', 'yours', ['your', 'you', 'yourself'], {
        'yours': '"Yours" is correct because it is a possessive pronoun that stands alone — no noun follows.',
        'your': '"Your" is a possessive adjective used before a noun (e.g. "your storybook"), but no noun follows here.',
        'you': '"You" is a subject or object pronoun, not a possessive pronoun.',
        'yourself': '"Yourself" is a reflexive pronoun, not a possessive pronoun.',
      }],
      ['My sister and I share ___ bedroom at home.', 'our', ['ours', 'us', 'we'], {
        'our': '"Our" is correct because it is a possessive adjective that comes before the noun "bedroom".',
        'ours': '"Ours" is a possessive pronoun that stands alone; it cannot come before a noun like "bedroom".',
        'us': '"Us" is an object pronoun, not a possessive adjective.',
        'we': '"We" is a subject pronoun, not a possessive adjective.',
      }],
      ['Tom left ___ lunchbox in the canteen by mistake.', 'his', ['he', 'him', 'himself'], {
        'his': '"His" is correct because it is a possessive adjective that comes before "lunchbox".',
        'he': '"He" is a subject pronoun, not a possessive adjective.',
        'him': '"Him" is an object pronoun, not a possessive adjective.',
        'himself': '"Himself" is a reflexive pronoun, not a possessive adjective.',
      }],
      ['The red pencil case on the floor is not Mei\'s. ___ is blue, and it is still in her bag.', 'Hers', ['Her', 'She', 'Herself'], {
        'Hers': '"Hers" is correct because it is a possessive pronoun that stands alone — it means "her pencil case".',
        'Her': '"Her" is a possessive adjective used before a noun (e.g. "her pencil case"), but no noun follows here.',
        'She': '"She" is a subject pronoun, not used to show ownership.',
        'Herself': '"Herself" is a reflexive pronoun, not a possessive pronoun.',
      }],
      ['My classmates finished ___ project before the deadline.', 'their', ['theirs', 'them', 'they'], {
        'their': '"Their" is correct because it is a possessive adjective coming before the noun "project".',
        'theirs': '"Theirs" is a possessive pronoun that stands alone; it cannot come before a noun like "project".',
        'them': '"Them" is an object pronoun, not a possessive adjective.',
        'they': '"They" is a subject pronoun, not a possessive adjective.',
      }],
      ['Grandma made these kueh herself. They are all ___.', 'hers', ['her', 'she', 'herself'], {
        'hers': '"Hers" is correct because it is a possessive pronoun that stands alone — no noun follows.',
        'her': '"Her" is a possessive adjective used before a noun (e.g. "her kueh"), but no noun follows here.',
        'she': '"She" is a subject pronoun, not used to show ownership.',
        'herself': '"Herself" is a reflexive pronoun for emphasis or reflexive actions, not a possessive pronoun.',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'possessive_forms', q, choices: buildChoices(answer, ds), answer, explain: 'Possessive adjectives (my, your, his, her, its, our, their) come before a noun. Possessive pronouns (mine, yours, his, hers, ours, theirs) stand alone. Never use an apostrophe in "its" when showing ownership.', optionExplanations };
  },
  quantifiers(level, i) {
    const p1Rows = [
      ['I looked into the refrigerator. There wasn\'t ___ juice left.', 'any', ['a few', 'many', 'a little'], {
        'any': '"Any" is correct because after a negative ("wasn\'t"), we use "any" with uncountable nouns like juice.',
        'a few': '"A few" is for countable nouns; juice is uncountable.',
        'many': '"Many" is for countable nouns in questions or negatives; juice is uncountable.',
        'a little': '"A little" means a small amount — it implies some juice remains, but the sentence says none is left.',
      }],
      ['There is no ___ soup left after Dan finished the whole pot.', 'more', ['any', 'much', 'many'], {
        'more': '"No more" is the correct fixed phrase meaning there is none left.',
        'any': '"No any" is not grammatical — "no more" is the correct phrase.',
        'much': '"No much" is not grammatical — "much" is used with "not" (not much), not "no".',
        'many': '"No many" is not grammatical, and soup is uncountable so "many" does not fit anyway.',
      }],
      ['After a tiring day, Mother had ___ rest when she came home.', 'some', ['any', 'many', 'few'], {
        'some': '"Some" is correct because Mother did get an amount of rest — it is a positive statement.',
        'any': '"Any" is used in questions or negatives; the sentence is a positive statement.',
        'many': '"Many" is for countable nouns; rest is uncountable.',
        'few': '"Few" is for countable nouns; rest is uncountable.',
      }],
      ['There wasn\'t ___ juice left. I only had half a glass of it.', 'much', ['some', 'little', 'few'], {
        'much': '"Much" is correct because after a negative ("wasn\'t"), we use "much" with uncountable nouns like juice.',
        'some': '"Some" is used in positive statements; "wasn\'t some" is not the natural negative form.',
        'little': '"Little" means almost none; it is used in positive sentences, not after "wasn\'t".',
        'few': '"Few" is for countable nouns; juice is uncountable.',
      }],
      ['I bought ___ apples at the market for our breakfast.', 'some', ['any', 'much', 'a little'], {
        'some': '"Some" is correct because it is a positive statement about an unspecified number of apples.',
        'any': '"Any" is used in questions or negatives; this is a positive statement.',
        'much': '"Much" is for uncountable nouns; apples are countable.',
        'a little': '"A little" is for uncountable nouns; apples are countable.',
      }],
      ['How ___ pencils do you have in your pencil case?', 'many', ['much', 'a little', 'less'], {
        'many': '"Many" is correct because pencils are countable and "how many" asks about a countable quantity.',
        'much': '"Much" is for uncountable nouns; pencils are countable — use "how many".',
        'a little': '"A little" is for uncountable nouns and does not fit with "how".',
        'less': '"Less" is for uncountable nouns in comparisons; the question asks about a countable quantity.',
      }],
      ['We only had ___ time left, so we hurried to the bus stop.', 'a little', ['a few', 'many', 'much'], {
        'a little': '"A little" is correct because time is uncountable and "a little" means a small but sufficient amount.',
        'a few': '"A few" is for countable nouns; time is uncountable.',
        'many': '"Many" is for countable nouns; time is uncountable.',
        'much': '"Much" is used in questions or negatives; the sentence is a positive statement.',
      }],
      ['There are ___ children waiting outside — about twenty of them.', 'many', ['much', 'a little', 'a lot'], {
        'many': '"Many" is correct because children are countable and about twenty of them is a large number.',
        'much': '"Much" is for uncountable nouns; children are countable.',
        'a little': '"A little" is for uncountable nouns; children are countable.',
        'a lot': '"A lot" needs "of" before a noun — we say "a lot of children".',
      }],
      ['I drank ___ water after the long run because I was very thirsty.', 'some', ['any', 'many', 'much'], {
        'some': '"Some" is correct because it is a positive statement about an unspecified amount of water.',
        'any': '"Any" is used in questions or negatives; this is a positive statement.',
        'many': '"Many" is for countable nouns; water is uncountable.',
        'much': '"Much" is used in questions or negatives; the sentence is a positive statement.',
      }],
      ['Only ___ seats are left in the hall — let us sit down quickly.', 'a few', ['a little', 'much', 'less'], {
        'a few': '"A few" is correct because seats are countable and "a few" means a small number still exists.',
        'a little': '"A little" is for uncountable nouns; seats are countable.',
        'much': '"Much" is for uncountable nouns; seats are countable.',
        'less': '"Less" is for uncountable nouns in comparisons; seats are countable.',
      }],
      ['Can I have ___ more time to finish my drawing?', 'a little', ['a few', 'many', 'much'], {
        'a little': '"A little" is correct because time is uncountable and "a little more time" means a small extra amount.',
        'a few': '"A few" is for countable nouns; time is uncountable.',
        'many': '"Many" is for countable nouns; time is uncountable.',
        'much': '"A much more time" is not grammatical — "a little more time" is the natural phrase.',
      }],
      ['There were ___ clouds in the sky, so we stayed outside to play.', 'few', ['little', 'much', 'many'], {
        'few': '"Few" (without "a") is correct because it means almost no clouds — emphasising there were hardly any, justifying staying outside.',
        'little': '"Little" is for uncountable nouns; clouds are countable.',
        'much': '"Much" is for uncountable nouns; clouds are countable.',
        'many': '"Many" would mean a lot of clouds, but the sentence implies there were hardly any.',
      }],
      ['He ate ___ biscuits but saved the rest for his sister.', 'some', ['any', 'much', 'a little'], {
        'some': '"Some" is correct because it is a positive statement — he ate an unspecified number of biscuits.',
        'any': '"Any" is used in questions or negatives; this is a positive statement.',
        'much': '"Much" is for uncountable nouns; biscuits are countable.',
        'a little': '"A little" is for uncountable nouns; biscuits are countable.',
      }],
      ['Would you like ___ more rice from the canteen?', 'some', ['a few', 'much', 'many'], {
        'some': '"Some" is correct in polite offers and requests, even though the sentence is a question.',
        'a few': '"A few" is for countable nouns; rice is uncountable.',
        'much': '"Much" suggests asking about a large amount; "some" is the polite, natural phrasing.',
        'many': '"Many" is for countable nouns; rice is uncountable.',
      }],
      ['There are ___ pupils waiting at the bus stop after school.', 'a few', ['a little', 'much', 'any'], {
        'a few': '"A few" is correct because pupils are countable and "a few" means a small number are waiting.',
        'a little': '"A little" is for uncountable nouns; pupils are countable.',
        'much': '"Much" is for uncountable nouns; pupils are countable.',
        'any': '"Any" is used in questions or negatives; this is a positive statement.',
      }],
      ['We do not have ___ time left before the bell rings.', 'much', ['many', 'a few', 'some'], {
        'much': '"Much" is correct because time is uncountable and "not much" is the standard negative phrase.',
        'many': '"Many" is for countable nouns; time is uncountable.',
        'a few': '"A few" is for countable nouns; time is uncountable.',
        'some': '"Some" is for positive statements; after "do not have", "much" is the correct choice.',
      }],
      ['She was not very thirsty, so she drank only ___ water.', 'a little', ['a few', 'many', 'much'], {
        'a little': '"A little" is correct because water is uncountable and "a little" means a small amount — she was not very thirsty.',
        'a few': '"A few" is for countable nouns; water is uncountable.',
        'many': '"Many" is for countable nouns; water is uncountable.',
        'much': '"Only much" is not English; "much" is mostly used in questions and negatives.',
      }],
      ['Are there ___ seats left on the MRT?', 'any', ['a lot', 'much', 'a little'], {
        'any': '"Any" is correct because this is a question about countable seats.',
        'a lot': '"A lot" needs "of" before a noun — we say "a lot of seats".',
        'much': '"Much" is for uncountable nouns; seats are countable.',
        'a little': '"A little" is for uncountable nouns; seats are countable.',
      }],
      ['___ of my friends live in HDB flats near the school.', 'Many', ['Much', 'A little', 'Any'], {
        'Many': '"Many" is correct because friends are countable and "many of my friends" means a large number.',
        'Much': '"Much" is for uncountable nouns; friends are countable.',
        'A little': '"A little" is for uncountable nouns; friends are countable.',
        'Any': '"Any" is used in questions or negatives; this is a positive statement.',
      }],
      ['I only have ___ coins left in my wallet for the canteen.', 'a few', ['a little', 'much', 'many'], {
        'a few': '"A few" is correct because coins are countable and "a few" means a small number remains.',
        'a little': '"A little" is for uncountable nouns; coins are countable.',
        'much': '"Much" is for uncountable nouns; coins are countable.',
        'many': '"Many" suggests a large number; "a few" indicates just a small number left.',
      }],
    ];
    const upperRows = [
      ['There are ___ marbles in this small pouch.', 'few', ['little', 'much', 'less'], {
        'few': '"Few" (without "a") is correct because marbles are countable and "few" stresses the very small number.',
        'little': '"Little" is for uncountable nouns; marbles are countable.',
        'much': '"Much" is for uncountable nouns; marbles are countable.',
        'less': '"Less" is for uncountable nouns in comparisons; marbles are countable.',
      }],
      ['How ___ sugar should we add to this drink?', 'much', ['many', 'few', 'several'], {
        'much': '"Much" is correct because sugar is uncountable and "how much" asks about quantity.',
        'many': '"Many" is for countable nouns; sugar is uncountable — use "how much".',
        'few': '"Few" is for countable nouns; sugar is uncountable.',
        'several': '"Several" is for countable nouns; sugar is uncountable and does not fit with "how".',
      }],
      ['Only ___ pupils were absent during rehearsal.', 'a few', ['a little', 'much', 'less'], {
        'a few': '"A few" is correct because pupils are countable and "a few" means a small number were absent.',
        'a little': '"A little" is for uncountable nouns; pupils are countable.',
        'much': '"Much" is for uncountable nouns; pupils are countable.',
        'less': '"Less" is for uncountable nouns in comparisons; pupils are countable.',
      }],
      ['We have ___ water left, so refill the bottle.', 'little', ['few', 'many', 'several'], {
        'little': '"Little" (without "a") is correct because water is uncountable and "little" stresses there is almost none — hence the need to refill.',
        'few': '"Few" is for countable nouns; water is uncountable.',
        'many': '"Many" is for countable nouns; water is uncountable.',
        'several': '"Several" is for countable nouns; water is uncountable.',
      }],
      ['The volunteers prepared ___ packets of dried noodles for the food drive.', 'several', ['much', 'a little', 'less'], {
        'several': '"Several" is correct because packets are countable and "several" means more than two but not a huge number.',
        'much': '"Much" is for uncountable nouns; packets are countable.',
        'a little': '"A little" is for uncountable nouns; packets are countable.',
        'less': '"Less" is for uncountable nouns in comparisons; packets are countable.',
      }],
      ['The dietitian advised him to add ___ salt to his meals and rely on herbs for flavour instead.', 'less', ['fewer', 'many', 'several'], {
        'less': '"Less" is correct because salt is uncountable and "less" is used with uncountable nouns for comparisons.',
        'fewer': '"Fewer" is for countable nouns; salt is uncountable — use "less".',
        'many': '"Many" is for countable nouns; salt is uncountable.',
        'several': '"Several" is for countable nouns; salt is uncountable.',
      }],
      ['Take ___ time as you need to finish the paper.', 'as much', ['as many', 'how much', 'how many'], {
        'as much': '"As much" is correct because time is uncountable and "as much … as you need" expresses sufficient quantity.',
        'as many': '"As many" is for countable nouns; time is uncountable.',
        'how much': '"How much" forms a question; this sentence is not asking a question.',
        'how many': '"How many" forms a question about countable nouns; this sentence is a statement.',
      }],
      ['Mr Lee asked, "How ___ chairs do we still need for the parents?"', 'many', ['much', 'a little', 'less'], {
        'many': '"Many" is correct because chairs are countable and "how many" asks about quantity of countable things.',
        'much': '"Much" is for uncountable nouns; chairs are countable — use "how many".',
        'a little': '"A little" is for uncountable nouns; chairs are countable and this is a question.',
        'less': '"Less" is for uncountable nouns in comparisons; chairs are countable.',
      }],
      ['There has been ___ rainfall this month than last month.', 'less', ['fewer', 'many', 'several'], {
        'less': '"Less" is correct because rainfall is uncountable and "less" compares uncountable quantities.',
        'fewer': '"Fewer" is for countable nouns; rainfall is uncountable — use "less".',
        'many': '"Many" is for countable nouns; rainfall is uncountable.',
        'several': '"Several" is for countable nouns; rainfall is uncountable.',
      }],
      ['___ of the homework was done on the bus ride home.', 'Most', ['Many', 'Several', 'A few'], {
        'Most': '"Most" is correct because homework is uncountable and "most of the homework" means the largest part.',
        'Many': '"Many" is for countable nouns; homework is uncountable.',
        'Several': '"Several" is for countable nouns; homework is uncountable.',
        'A few': '"A few" is for countable nouns; homework is uncountable.',
      }],
      ['There is not ___ ink left in the printer, so print only what you need.', 'much', ['many', 'few', 'several'], {
        'much': '"Much" is correct because ink is uncountable, and "not much" means a small amount.',
        'many': '"Many" is for countable nouns (many pens); ink cannot be counted.',
        'few': '"Few" is for countable plurals; ink is uncountable.',
        'several': '"Several" counts individual items; ink is a substance, not items.',
      }],
      ['___ of the water in the tank had evaporated by the afternoon.', 'Much', ['Many', 'Few', 'Several'], {
        'Much': '"Much" is correct because water is uncountable, so we say "much of the water".',
        'Many': '"Many" is for countable nouns; water cannot be counted one by one.',
        'Few': '"Few" is for countable plurals; water is uncountable.',
        'Several': '"Several" counts separate items; water is a substance.',
      }],
      ['He has read ___ book in the class library — all forty of them.', 'every', ['all', 'most', 'some'], {
        'every': '"Every" is correct because it goes with a singular noun ("every book") and means all of them one by one.',
        'all': '"All" needs a plural noun — "all books", not "all book".',
        'most': '"Most" needs a plural noun and would also contradict "all forty of them".',
        'some': '"Some" needs a plural noun and means only part of the collection.',
      }],
      ['There are ___ mistakes in your final draft — well done!', 'very few', ['very little', 'very much', 'not much'], {
        'very few': '"Very few" is correct because mistakes are countable, and the praise tells us there are almost none.',
        'very little': '"Very little" is for uncountable nouns (very little time), not countable mistakes.',
        'very much': '"Very much" is for uncountable nouns and does not fit before a plural noun.',
        'not much': '"Not much" is for uncountable nouns; mistakes can be counted, so use "few".',
      }],
      ['___ pupil in the hall received a commemorative badge.', 'Each', ['All', 'Both', 'Many'], {
        'Each': '"Each" is correct because it goes with a singular noun ("each pupil") and means every one individually.',
        'All': '"All" needs a plural noun — "all pupils", not "all pupil".',
        'Both': '"Both" is for exactly two people and needs a plural noun.',
        'Many': '"Many" needs a plural noun — "many pupils".',
      }],
      ['We need ___ more volunteers — at least ten — for the carnival booth.', 'many', ['much', 'little', 'a little'], {
        'many': '"Many" is correct because volunteers are countable and "at least ten" shows a large number is needed.',
        'much': '"Much" is for uncountable nouns; volunteers can be counted.',
        'little': '"Little" is for uncountable nouns and means almost none — the opposite of what is needed.',
        'a little': '"A little" is for uncountable nouns (a little water), not people.',
      }],
    ];
    const rows = level === 'P1' ? p1Rows : upperRows;
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'quantifier_choice', q, choices: buildChoices(answer, ds), answer, explain: 'Countable nouns (chairs, pupils) → many/few/a few/several. Uncountable nouns (water, time, sugar) → much/little/a little/less. In positive statements use "some"; in questions/negatives use "any"/"much"/"many".', optionExplanations };
  },
  connectors(level, i) {
    const p2Rows = [
      ['Mandy and Ken can walk ___ take the bus to school.', 'or', ['nor', 'and', 'but'], {
        'or': '"Or" is correct because it presents two alternative choices.',
        'nor': '"Nor" is used in "neither…nor" for two negatives; the sentence presents two positive options.',
        'and': '"And" adds both options together; "or" presents them as alternatives.',
        'but': '"But" contrasts two ideas; walking and taking the bus are simply two choices, not contrasts.',
      }],
      ['We took off our coats ___ it was warm inside the building.', 'as', ['so', 'but', 'or'], {
        'as': '"As" is correct because it gives the reason (it was warm) for taking off the coats.',
        'so': '"So" shows result — it would mean the warmth caused something else, reversing the logic.',
        'but': '"But" contrasts two ideas; the warmth is the reason for removing coats, not a contrast.',
        'or': '"Or" offers a choice between two things; the warmth is the reason, not an alternative.',
      }],
      ['The fire broke out ___ the store was just about to open.', 'when', ['so', 'but', 'because'], {
        'when': '"When" is correct because it links two events happening at the same time.',
        'so': '"So" shows result; the fire breaking out was not caused by the store opening.',
        'but': '"But" contrasts two ideas; these are two simultaneous events, not a contrast.',
        'because': '"Because" gives a reason; the fire did not break out because the store was opening.',
      }],
      ['You can enter only ___ you have an entry pass.', 'if', ['as', 'while', 'until'], {
        'if': '"If" is correct because it introduces a condition — entry depends on having a pass.',
        'as': '"As" gives a reason or shows two things happening simultaneously; the pass is a condition, not a reason.',
        'while': '"While" shows two actions happening at the same time; the pass is a condition for entry.',
        'until': '"Until" means up to a point in time; the pass is a condition, not a time reference.',
      }],
      ['Shake the bottle well ___ you pour out the sauce.', 'before', ['as', 'when', 'after'], {
        'before': '"Before" is correct because shaking must happen first, then pouring.',
        'as': '"As" shows two actions happening at the same time; shaking must be done first.',
        'when': '"When" links simultaneous or triggered events; shaking should be completed before pouring.',
        'after': '"After" would reverse the order — shaking must happen before, not after, pouring.',
      }],
      ['I kept ringing the doorbell ___ someone finally opened the door.', 'until', ['since', 'unless', 'while'], {
        'until': '"Until" is correct because the ringing continued up to the point when the door opened.',
        'since': '"Since" marks a starting point; the ringing stopped when the door opened.',
        'unless': '"Unless" introduces a negative condition; the ringing was about duration, not a condition.',
        'while': '"While" shows two things happening at the same time; the ringing stopped when the door opened.',
      }],
      ['She wore a raincoat ___ she knew it might drizzle later.', 'because', ['but', 'or', 'when'], {
        'because': '"Because" is correct because knowing it might drizzle is the reason for wearing the raincoat.',
        'but': '"But" contrasts two ideas; the knowing is the cause, not a contrast.',
        'or': '"Or" presents alternatives; the sentence explains a cause and effect.',
        'when': '"When" links events in time; here the knowing is the reason for wearing the raincoat.',
      }],
      ['He was ill, ___ he still came to school for the important test.', 'but', ['and', 'so', 'because'], {
        'but': '"But" is correct because it shows contrast — being ill and still coming to school are unexpected opposites.',
        'and': '"And" adds both facts together without showing the surprising contrast.',
        'so': '"So" would mean his illness caused him to come — which reverses the logic.',
        'because': '"Because" would mean he came to school because he was ill — which is illogical.',
      }],
      ['The teacher waited ___ the whole class was quiet.', 'until', ['since', 'while', 'as'], {
        'until': '"Until" is correct because the waiting continued up to the point when the class became quiet.',
        'since': '"Since" marks a starting point; the waiting stopped when the class became quiet.',
        'while': '"While" shows simultaneous actions; the class became quiet after the waiting, not during it.',
        'as': '"As" shows simultaneous events or reason; the waiting lasted until the class was quiet.',
      }],
      ['Read the passage carefully ___ you try to answer the questions.', 'before', ['after', 'when', 'so'], {
        'before': '"Before" is correct because reading should be completed first, then questions answered.',
        'after': '"After" would reverse the order — reading the passage should come first.',
        'when': '"When" links simultaneous or triggered events; reading should be done first.',
        'so': '"So" shows result; this sentence is about the sequence of two actions.',
      }],
      ['The shop was closed, ___ we went home without buying anything.', 'so', ['but', 'and', 'because'], {
        'so': '"So" is correct because the shop being closed is the cause, and going home is the result.',
        'but': '"But" contrasts two ideas; here the closure directly caused the outcome.',
        'and': '"And" simply adds the two facts without showing the cause-and-effect link.',
        'because': '"Because" reverses the logic — going home is the result of the closure, not the reason for it.',
      }],
    ];
    const upperRows = [
      ['The sky darkened, ___ we packed our raincoats.', 'so', ['but', 'or', 'because'], {
        'so': '"So" is correct because the darkening sky is the cause and packing the raincoats is the result.',
        'but': '"But" contrasts two ideas; darkening caused the packing — it is cause and effect.',
        'or': '"Or" presents alternatives; the sentence shows a cause-and-effect relationship.',
        'because': '"Because" reverses the logic — packing is the result of the dark sky, not the reason for it.',
      }],
      ['She was tired, ___ she still completed her corrections.', 'but', ['and', 'so', 'because'], {
        'but': '"But" is correct because it shows contrast — being tired yet still completing the work.',
        'and': '"And" adds both facts without showing the surprising contrast between tiredness and completion.',
        'so': '"So" would mean she completed the corrections because she was tired — which is illogical.',
        'because': '"Because" would mean she was tired because she completed the corrections — reversing the logic.',
      }],
      ['Pack your bottle ___ your worksheet before camp.', 'and', ['but', 'or', 'because'], {
        'and': '"And" is correct because both the bottle and the worksheet need to be packed — two things added together.',
        'but': '"But" contrasts two ideas; packing both items is not a contrast.',
        'or': '"Or" presents alternatives; both items should be packed, not one or the other.',
        'because': '"Because" gives a reason; the sentence is simply listing two things to pack.',
      }],
      ['He revised carefully ___ he wanted to improve.', 'because', ['but', 'so', 'or'], {
        'because': '"Because" is correct because wanting to improve is the reason for revising carefully.',
        'but': '"But" contrasts two ideas; wanting to improve and revising carefully are connected by cause.',
        'so': '"So" reverses the logic — revising carefully is the result of wanting to improve.',
        'or': '"Or" presents alternatives; the sentence shows a cause-and-effect relationship.',
      }],
      ['We must hurry, ___ we will miss the last bus.', 'or', ['so', 'and', 'but'], {
        'or': '"Or" is correct because it introduces a negative consequence if the condition is not met.',
        'so': '"So" would mean hurrying causes missing the bus — which reverses the logic.',
        'and': '"And" would mean both hurrying and missing the bus happen together — not logical.',
        'but': '"But" contrasts two ideas; the sentence is about consequence, not contrast.',
      }],
      ['The teacher praised Mei ___ she had spotted the missing comma.', 'because', ['but', 'so', 'or'], {
        'because': '"Because" is correct because spotting the comma is the reason for the praise.',
        'but': '"But" contrasts two ideas; spotting the comma caused the praise — it is a reason.',
        'so': '"So" reverses the logic — the praise is the result of spotting the comma.',
        'or': '"Or" presents alternatives; the sentence shows a cause-and-effect relationship.',
      }],
      ['I love both salads ___ stir-fried vegetables for lunch.', 'and', ['or', 'but', 'so'], {
        'and': '"And" is correct because "both…and" is a fixed pair that adds two things together.',
        'or': '"Both…or" is not a grammatical pair — "both…and" is the correct construction.',
        'but': '"But" contrasts two ideas; "both…and" adds them together.',
        'so': '"So" shows result; the sentence is about liking two things equally.',
      }],
      ['Wear sunscreen, ___ you will get sunburnt at the beach.', 'or', ['so', 'because', 'and'], {
        'or': '"Or" is correct because it introduces a negative consequence if the instruction is not followed.',
        'so': '"So" would mean wearing sunscreen causes sunburn — which reverses the logic.',
        'because': '"Because" would give a reason; the sentence warns of a consequence if sunscreen is not worn.',
        'and': '"And" would mean wearing sunscreen and getting sunburnt happen together — illogical.',
      }],
      ['She studied for the test, ___ she still felt nervous on the day.', 'but', ['so', 'and', 'because'], {
        'but': '"But" is correct because it shows contrast — studying does not always prevent nervousness.',
        'so': '"So" would mean studying caused her nervousness — which reverses the logic.',
        'and': '"And" adds two facts without showing the surprising contrast.',
        'because': '"Because" would mean she was nervous because she studied — which is illogical.',
      }],
      ['The lift was broken, ___ we used the stairs to reach the fifth floor.', 'so', ['but', 'or', 'because'], {
        'so': '"So" is correct because the broken lift is the cause and using the stairs is the result.',
        'but': '"But" contrasts two ideas; the broken lift directly caused using the stairs.',
        'or': '"Or" presents alternatives; the sentence shows a cause-and-effect relationship.',
        'because': '"Because" reverses the logic — using the stairs is the result, not the reason.',
      }],
      ['Wei studied hard every night this week. ___, he felt confident when the test day arrived.', 'As a result', ['However', 'Nevertheless', 'Although'], {
        'As a result': '"As a result" is correct because hard studying is the cause and confidence is the outcome.',
        'However': '"However" introduces a contrast or unexpected turn; here the result logically follows the effort.',
        'Nevertheless': '"Nevertheless" means "despite that" — the sentence shows a logical positive result, not a contrast.',
        'Although': '"Although" introduces a concession within one sentence; this connector links two separate sentences as cause and result.',
      }],
      ['Rina practised her speech many times. ___, she still felt nervous standing in front of the audience.', 'However', ['Therefore', 'As a result', 'Furthermore'], {
        'However': '"However" is correct because it introduces a contrast — much practice did not prevent nervousness.',
        'Therefore': '"Therefore" shows a logical result; nervousness is the unexpected outcome, not a logical one.',
        'As a result': '"As a result" shows a logical consequence; nervousness is an unexpected contrast to all the practice.',
        'Furthermore': '"Furthermore" adds more supporting information; it does not introduce a contrast.',
      }],
      ['Ali finished his homework early. He spent the extra time reading ___ he wanted to improve his vocabulary.', 'because', ['but', 'or', 'so'], {
        'because': '"Because" is correct because wanting to improve vocabulary is the reason for reading.',
        'but': '"But" contrasts two ideas; the extra reading was done for a positive reason, not in contrast.',
        'or': '"Or" presents alternatives; the sentence gives the reason for reading.',
        'so': '"So" reverses the logic — reading is the result of wanting to improve, not the cause.',
      }],
    ];
    const rows = (level === 'P1' || level === 'P2') ? p2Rows : upperRows;
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'connector_logic', q, choices: buildChoices(answer, ds), answer, explain: 'Choose the connector that matches the relationship between the two ideas — choice (or), reason (because/as), time (before/when/until), condition (if), contrast (but).', optionExplanations };
  },
  countableUncountable(level, i) {
    const rows = [
      ['There is ___ rice left in the cooker.', 'some', ['many', 'few', 'an'], {
        'some': '"Some" is correct because rice is uncountable and "some" works in a positive statement about an unspecified amount.',
        'many': '"Many" is for countable nouns; rice is uncountable.',
        'few': '"Few" is for countable nouns; rice is uncountable.',
        'an': '"An" is for a single countable noun before a vowel sound; rice is uncountable.',
      }],
      ['How ___ oranges did Grandma buy?', 'many', ['much', 'little', 'less'], {
        'many': '"Many" is correct because oranges are countable and "how many" asks about countable quantity.',
        'much': '"Much" is for uncountable nouns; oranges are countable — use "how many".',
        'little': '"Little" is for uncountable nouns; oranges are countable.',
        'less': '"Less" is for uncountable nouns in comparisons; oranges are countable.',
      }],
      ['Please add ___ flour to the bowl.', 'a little', ['a few', 'many', 'several'], {
        'a little': '"A little" is correct because flour is uncountable and "a little" means a small amount.',
        'a few': '"A few" is for countable nouns; flour is uncountable.',
        'many': '"Many" is for countable nouns; flour is uncountable.',
        'several': '"Several" is for countable nouns; flour is uncountable.',
      }],
      ['We need ___ chairs for the visitors.', 'a few', ['a little', 'much', 'less'], {
        'a few': '"A few" is correct because chairs are countable and "a few" means a small number is needed.',
        'a little': '"A little" is for uncountable nouns; chairs are countable.',
        'much': '"Much" is for uncountable nouns; chairs are countable.',
        'less': '"Less" is for uncountable nouns in comparisons; chairs are countable.',
      }],
      ['There is too ___ noise in the corridor — please be quieter.', 'much', ['many', 'few', 'several'], {
        'much': '"Much" is correct because noise is uncountable and "too much" means an excessive amount.',
        'many': '"Many" is for countable nouns; noise is uncountable.',
        'few': '"Few" is for countable nouns; noise is uncountable.',
        'several': '"Several" is for countable nouns; noise is uncountable.',
      }],
      ['I have ___ friends who play the violin.', 'many', ['much', 'a little', 'less'], {
        'many': '"Many" is correct because friends are countable and "many" means a large number.',
        'much': '"Much" is for uncountable nouns; friends are countable.',
        'a little': '"A little" is for uncountable nouns; friends are countable.',
        'less': '"Less" is for uncountable nouns in comparisons; friends are countable.',
      }],
      ['The recipe calls for ___ sugar, just enough to balance the lemon.', 'a little', ['a few', 'many', 'several'], {
        'a little': '"A little" is correct because sugar is uncountable and "a little" means a small but sufficient amount.',
        'a few': '"A few" is for countable nouns; sugar is uncountable.',
        'many': '"Many" is for countable nouns; sugar is uncountable.',
        'several': '"Several" is for countable nouns; sugar is uncountable.',
      }],
      ['We bought ___ bottles of water for the camp trip.', 'several', ['a little', 'much', 'less'], {
        'several': '"Several" is correct because bottles are countable and "several" means more than two.',
        'a little': '"A little" is for uncountable nouns; bottles are countable.',
        'much': '"Much" is for uncountable nouns; bottles are countable.',
        'less': '"Less" is for uncountable nouns in comparisons; bottles are countable.',
      }],
      ['There is ___ time before the bell rings — hurry up!', 'little', ['few', 'many', 'several'], {
        'little': '"Little" (without "a") is correct because time is uncountable and "little" stresses there is almost none — hence the need to hurry.',
        'few': '"Few" is for countable nouns; time is uncountable.',
        'many': '"Many" is for countable nouns; time is uncountable.',
        'several': '"Several" is for countable nouns; time is uncountable.',
      }],
      ['Only ___ pupils were absent on the school photo day.', 'a few', ['a little', 'much', 'less'], {
        'a few': '"A few" is correct because pupils are countable and "a few" means a small number were absent.',
        'a little': '"A little" is for uncountable nouns; pupils are countable.',
        'much': '"Much" is for uncountable nouns; pupils are countable.',
        'less': '"Less" is for uncountable nouns in comparisons; pupils are countable.',
      }],
      ['The teacher gave us ___ advice before the oral examination.', 'some', ['a', 'an', 'many'], {
        'some': '"Some" is correct because "advice" is uncountable — it never takes "a/an" or a number.',
        'a': '"A" is for singular countable nouns; we cannot say "an advice".',
        'an': '"An" is for singular countable nouns starting with a vowel sound; "advice" is uncountable.',
        'many': '"Many" is for countable plurals (many tips); "advice" is uncountable.',
      }],
      ['How ___ luggage are you checking in for the flight?', 'much', ['many', 'few', 'a few'], {
        'much': '"Much" is correct because "luggage" is uncountable — we count bags, not luggage.',
        'many': '"Many" is for countable nouns; "luggage" has no plural form.',
        'few': '"Few" is for countable plurals; "luggage" is uncountable.',
        'a few': '"A few" is for countable plurals (a few bags); "luggage" is uncountable.',
      }],
      ['There are ___ slices of watermelon left on the tray.', 'a few', ['a little', 'much', 'little'], {
        'a few': '"A few" is correct because "slices" are countable — cutting food into slices makes it countable.',
        'a little': '"A little" is for uncountable nouns (a little watermelon), not counted slices.',
        'much': '"Much" is for uncountable nouns and questions/negatives; slices are countable.',
        'little': '"Little" is for uncountable nouns; slices can be counted.',
      }],
      ['Grandpa had ___ patience left after waiting a whole hour.', 'little', ['few', 'a few', 'many'], {
        'little': '"Little" is correct because "patience" is uncountable and "little" means almost none.',
        'few': '"Few" is for countable plurals; patience cannot be counted.',
        'a few': '"A few" is for countable plurals; patience is uncountable.',
        'many': '"Many" is for countable plurals; patience is uncountable.',
      }],
      ['The waiter brought us ___ glasses of iced tea.', 'several', ['much', 'a little', 'little'], {
        'several': '"Several" is correct because "glasses" are countable — pouring a drink into glasses makes it countable.',
        'much': '"Much" is for uncountable nouns (much tea), not counted glasses.',
        'a little': '"A little" is for uncountable nouns; glasses can be counted.',
        'little': '"Little" is for uncountable nouns; glasses can be counted.',
      }],
      ['There is only ___ shampoo left in the bottle.', 'a little', ['a few', 'many', 'several'], {
        'a little': '"A little" is correct because "shampoo" is uncountable — a small amount remains.',
        'a few': '"A few" is for countable plurals (a few bottles); shampoo itself is uncountable.',
        'many': '"Many" is for countable plurals; shampoo is uncountable.',
        'several': '"Several" counts separate items; shampoo is a substance.',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'countability', q, choices: buildChoices(answer, ds), answer, explain: 'Countable nouns (chairs, bottles, pupils) → many/few/a few/several. Uncountable nouns (rice, noise, time, flour, sugar) → much/little/a little.', optionExplanations };
  },
  futureTense(level, i) {
    const rows = [
      ['Tomorrow, our class ___ the heritage gallery.', 'will visit', ['visit', 'visited', 'has visited'], {
        'will visit': '"Will visit" is correct because "tomorrow" signals a future action and "will + verb" expresses a straightforward future plan.',
        'visit': '"Visit" is base form simple present; "tomorrow" tells us the action has not happened yet.',
        'visited': '"Visited" is simple past; "tomorrow" signals the action is in the future.',
        'has visited': '"Has visited" is present perfect for a completed action; "tomorrow" shows the visit has not happened yet.',
      }],
      ['I think it ___ later in the afternoon.', 'will rain', ['rains', 'rained', 'is raining'], {
        'will rain': '"Will rain" is correct because "I think" signals a prediction about the future.',
        'rains': '"Rains" is simple present for a regular pattern; "I think" signals this is a future prediction.',
        'rained': '"Rained" is simple past; the sentence is about what might happen later today.',
        'is raining': '"Is raining" is present continuous; it is not raining now — this is a prediction for later.',
      }],
      ['The coach says we ___ extra drills next week.', 'will have', ['have', 'had', 'having'], {
        'will have': '"Will have" is correct because "next week" signals a future event.',
        'have': '"Have" is simple present; "next week" tells us this has not happened yet.',
        'had': '"Had" is simple past; "next week" is in the future.',
        'having': '"Having" alone cannot be the main verb — it needs a helper like "are".',
      }],
      ['Do not worry. I ___ you after CCA.', 'will call', ['call', 'called', 'am calling'], {
        'will call': '"Will call" is correct because this is a spontaneous promise made at the moment of speaking.',
        'call': '"Call" is base form; for a promise made now, "will call" is needed.',
        'called': '"Called" is simple past; this is a future promise, not a past action.',
        'am calling': '"Am calling" is for an action happening right now; the call will happen after CCA.',
      }],
      ['Next term, the new student ___ our table-tennis team.', 'will join', ['has joined', 'joined', 'joining'], {
        'will join': '"Will join" is correct because "next term" signals a future event.',
        'has joined': '"Has joined" means it has already happened; "next term" is still to come.',
        'joined': '"Joined" is simple past; "next term" is in the future.',
        'joining': '"Joining" alone cannot be the main verb — it needs a helper like "is".',
      }],
      ['"___ you help me carry these books, please?" asked Mrs Lim.', 'Will', ['Did', 'Are', 'Do'], {
        'Will': '"Will" is correct because "will you…?" is used for polite requests about a future action.',
        'Did': '"Did" forms a simple past question; Mrs Lim is asking for help now, not asking about the past.',
        'Are': '"Are" forms a present continuous question about what someone is doing; the request is about a future action.',
        'Do': '"Do" forms a simple present question about habits; the request is about a future action.',
      }],
      ['Mum says we ___ for dinner at Grandpa\'s on Sunday.', 'will go', ['going', 'went', 'have gone'], {
        'will go': '"Will go" is correct because "on Sunday" signals a future event and "will" expresses this plan.',
        'going': '"Going" alone cannot be the main verb — it needs a helper like "are".',
        'went': '"Went" is simple past; "on Sunday" is a future time.',
        'have gone': '"Have gone" is present perfect for a completed action; "on Sunday" is in the future.',
      }],
      ['Look at those clouds — it ___ heavily in a few minutes.', 'is going to rain', ['rains', 'rained', 'has rained'], {
        'is going to rain': '"Is going to rain" is correct because we can see evidence of rain (dark clouds), signalling an imminent future event.',
        'rains': '"Rains" is simple present for regular patterns; the clouds are evidence the rain is about to happen.',
        'rained': '"Rained" is simple past; the rain has not happened yet.',
        'has rained': '"Has rained" is present perfect for a recently completed action; the rain has not started yet.',
      }],
      ['Hold on a second — I ___ the door for you.', 'will open', ['open', 'opened', 'am opening'], {
        'will open': '"Will open" is correct because this is a spontaneous offer or decision made at the moment of speaking.',
        'open': '"Open" is base form; for a spontaneous offer made at this moment, "will open" is needed.',
        'opened': '"Opened" is simple past; the action will happen in a moment, not in the past.',
        'am opening': '"Am opening" is for an action already in progress; the opening will happen in a moment.',
      }],
      ['By tomorrow morning, my brother ___ his last exam paper.', 'will have finished', ['finishes', 'finished', 'has finished'], {
        'will have finished': '"Will have finished" is correct because "by tomorrow morning" means the paper will be done before that future time — the future perfect.',
        'finishes': '"Finishes" is simple present; "by tomorrow morning" points to a future event.',
        'finished': '"Finished" is simple past; "by tomorrow morning" is in the future.',
        'has finished': '"Has finished" is present perfect for past-linked completion; the exam ends in the future.',
      }],
      ['Sam has bought all the ingredients — he ___ laksa for dinner tonight.', 'is going to cook', ['cooks', 'cooked', 'will cooking'], {
        'is going to cook': '"Is going to cook" is correct because buying the ingredients is evidence of a definite plan.',
        'cooks': '"Cooks" is simple present for habits; the bought ingredients show a definite future plan.',
        'cooked': '"Cooked" is simple past; Sam is planning to cook tonight.',
        'will cooking': '"Will cooking" is not grammatical — "will" is always followed by the base form of the verb.',
      }],
      ['I think the cinema doors ___ a little late tomorrow because of the long queue.', 'will open', ['have opened', 'opened', 'opening'], {
        'will open': '"Will open" is correct because "I think" introduces a prediction about tomorrow.',
        'have opened': '"Have opened" is present perfect for something already done; tomorrow has not come yet.',
        'opened': '"Opened" is simple past; "tomorrow" is in the future.',
        'opening': '"Opening" alone cannot be the main verb — it needs a helper like "are".',
      }],
      ['Look at that enormous wave — it ___ the sandcastle!', 'is going to knock over', ['knocks over', 'knocked over', 'has knocked over'], {
        'is going to knock over': '"Is going to knock over" is correct because we can see the approaching wave — clear evidence of an imminent event.',
        'knocks over': '"Knocks over" is simple present for habitual actions; the wave is about to knock it over right now.',
        'knocked over': '"Knocked over" is simple past; the knocking has not happened yet.',
        'has knocked over': '"Has knocked over" is present perfect; the wave has not knocked the castle yet.',
      }],
      ['I promise I ___ your secret — not a word to anyone.', 'will keep', ['keep', 'kept', 'am keeping'], {
        'will keep': '"Will keep" is correct because "I promise…will" is the standard formula for making a promise.',
        'keep': '"Keep" is base form; when making a promise, "I will keep" is the natural phrasing.',
        'kept': '"Kept" is simple past; the promise is about future behaviour.',
        'am keeping': '"Am keeping" is present continuous; the promise refers to future action.',
      }],
      ['Next month, we ___ our family in Penang during the June school holidays.', 'are visiting', ['visit', 'visited', 'have visited'], {
        'are visiting': '"Are visiting" is correct because "next month" shows a future trip that is already arranged.',
        'visit': '"Visit" is simple present for habits; "next month" signals one planned future trip.',
        'visited': '"Visited" is simple past; the holidays are in the future.',
        'have visited': '"Have visited" is present perfect for past experience; the holidays have not happened yet.',
      }],
      ['"___ you be joining the astronomy club this term?" the teacher asked Daniel.', 'Will', ['Did', 'Do', 'Are'], {
        'Will': '"Will" is correct because the teacher is asking about a future plan or intention.',
        'Did': '"Did" forms a past question; the teacher is asking about joining this term (future).',
        'Do': '"Do" forms a present habit question; the teacher is asking about a future plan.',
        'Are': '"Are" forms a present continuous question; "will" is the more natural form when asking about future decisions.',
      }],
      ['The school canteen ___ a new section for healthy snacks next month.', 'is going to have', ['has', 'had', 'having'], {
        'is going to have': '"Is going to have" is correct because "next month" signals a future plan, and "going to" suggests a decision or plan is in place.',
        'has': '"Has" is simple present or present perfect auxiliary; "next month" is in the future.',
        'had': '"Had" is simple past; "next month" is in the future.',
        'having': '"Having" alone cannot be the main verb — it needs a helper like "is".',
      }],
      ['My flight ___ at six in the morning, so I need to wake up very early.', 'departs', ['has departed', 'departed', 'departing'], {
        'departs': '"Departs" is correct because scheduled timetable events (flights, trains) use simple present even for the future.',
        'has departed': '"Has departed" means the flight has already left; she still needs to wake up early for it.',
        'departed': '"Departed" is simple past; the flight has not happened yet.',
        'departing': '"Departing" alone cannot be the main verb — it needs a helper like "is".',
      }],
      ['By next year, the new community centre ___ its doors to the public.', 'will have opened', ['opens', 'opened', 'has opened'], {
        'will have opened': '"Will have opened" is correct because "by next year" means the opening will be finished before that future time — the future perfect.',
        'opens': '"Opens" is simple present; "by next year" points to something completed before a future time.',
        'opened': '"Opened" is simple past; the community centre has not opened yet.',
        'has opened': '"Has opened" means it is already open now; "by next year" looks ahead to the future.',
      }],
      ['I already told Mrs Tan — we ___ the performance for her birthday celebration next Friday.', 'are performing', ['perform', 'performed', 'will performing'], {
        'are performing': '"Are performing" is correct because "already told" and "next Friday" signal a fixed, pre-arranged future event.',
        'perform': '"Perform" is base form; for a fixed arrangement, "are performing" is the natural choice.',
        'performed': '"Performed" is simple past; the performance is scheduled for next Friday.',
        'will performing': '"Will performing" is not grammatical — "will" must be followed by the base form, not "performing".',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'future_forms', q, choices: buildChoices(answer, ds), answer, explain: '"Will + verb" for predictions, promises, and spontaneous decisions. "Going to + verb" for plans with evidence. Present continuous for fixed arrangements. Simple present for timetabled events.', optionExplanations };
  },
  conjunctions(level, i) {
    const lowerRows = [
      ['Would you prefer noodles ___ rice for lunch?', 'or', ['and', 'but', 'because'], {
        'or': '"Or" is correct because it presents a choice between two options.',
        'and': '"And" would mean both noodles and rice together; "or" asks which one you prefer.',
        'but': '"But" contrasts two ideas; noodles and rice are simply two choices, not a contrast.',
        'because': '"Because" gives a reason; the sentence is asking for a preference, not a reason.',
      }],
      ['He stayed quiet ___ he was unsure of the answer.', 'because', ['or', 'but', 'so'], {
        'because': '"Because" is correct because being unsure is the reason for staying quiet.',
        'or': '"Or" presents alternatives; the sentence is about a cause and its effect.',
        'but': '"But" contrasts two ideas; being unsure and staying quiet are cause and effect, not a contrast.',
        'so': '"So" reverses the logic — staying quiet is the result of being unsure, not the cause.',
      }],
      ['Pack an extra jacket, ___ the mountain evenings can be surprisingly cold.', 'for', ['yet', 'or', 'and'], {
        'for': '"For" is correct because it gives the reason for packing a jacket (a more formal "because").',
        'yet': '"Yet" contrasts two ideas; the sentence gives a reason, not a contrast.',
        'or': '"Or" presents alternatives; the sentence gives the reason for an action.',
        'and': '"And" adds two facts together without capturing the cause-and-reason relationship.',
      }],
      ['She practised daily, ___ she improved steadily.', 'so', ['or', 'because', 'but'], {
        'so': '"So" is correct because daily practice is the cause, and steady improvement is the result.',
        'or': '"Or" presents alternatives; the sentence shows cause and effect.',
        'because': '"Because" reverses the logic — improvement is the result of practice, not the reason for it.',
        'but': '"But" contrasts; practising and improving are logically connected, not contrasting.',
      }],
      ['The kitten was hungry ___ tired after the long ride home.', 'and', ['or', 'but', 'so'], {
        'and': '"And" is correct because both hunger and tiredness describe the kitten — two qualities added together.',
        'or': '"Or" presents alternatives; the kitten was both hungry and tired.',
        'but': '"But" contrasts; hunger and tiredness after a long ride are not in contrast.',
        'so': '"So" would mean hunger caused tiredness; both are separate qualities.',
      }],
      ['Choose the blue file ___ the red one — they hold the same number of pages.', 'or', ['so', 'and', 'because'], {
        'or': '"Or" is correct because it presents a choice between the blue file and the red one.',
        'so': '"So" would show result; the sentence is offering a choice, not a consequence.',
        'and': '"And" would mean both files must be chosen; "or" offers one as an alternative.',
        'because': '"Because" gives a reason; the sentence is about choosing one option.',
      }],
      ['He woke up early, ___ he still missed the school bus.', 'yet', ['so', 'and', 'because'], {
        'yet': '"Yet" is correct because it shows a surprising contrast — waking early did not prevent missing the bus.',
        'so': '"So" would mean waking early caused him to miss the bus — which is illogical.',
        'and': '"And" adds both facts without capturing the unexpected contrast.',
        'because': '"Because" would mean he missed the bus because he woke early — illogical.',
      }],
      ['Wash your hands carefully ___ you finish playing outside.', 'after', ['so', 'or', 'yet'], {
        'after': '"After" is correct because it shows sequence — finishing playing comes first, then washing hands.',
        'so': '"So" shows result; the sentence is about time sequence, not cause and effect.',
        'or': '"Or" presents alternatives; the sentence shows a time sequence.',
        'yet': '"Yet" contrasts; the sentence is about the order of two actions.',
      }],
      ['I left early ___ I would not be caught in the storm.', 'so that', ['because', 'or', 'but'], {
        'so that': '"So that" is correct because it introduces the purpose — leaving early was done to achieve a goal.',
        'because': '"Because" gives a reason in the past; "so that" expresses future purpose or intention.',
        'or': '"Or" presents alternatives; the sentence explains the purpose of leaving early.',
        'but': '"But" contrasts; leaving early and avoiding the storm are purpose and outcome, not a contrast.',
      }],
      ['The volunteers were patient ___ kind to every visitor in the booth.', 'and', ['but', 'or', 'so'], {
        'and': '"And" is correct because both patience and kindness describe the volunteers — two qualities added together.',
        'but': '"But" contrasts; patience and kindness are both positive qualities of the volunteers.',
        'or': '"Or" presents alternatives; the volunteers were both patient and kind.',
        'so': '"So" would mean patience caused kindness; both are separate qualities.',
      }],
      ['Finish your homework first, ___ then you may watch television.', 'and', ['but', 'or', 'so'], {
        'and': '"And" is correct because it joins two steps that happen in order — homework first, then television.',
        'but': '"But" shows contrast, but these two ideas agree with each other.',
        'or': '"Or" offers a choice, but both actions are meant to happen.',
        'so': '"So" shows a result; here we are simply adding the next step.',
      }],
      ['We stayed indoors ___ the haze was very bad.', 'because', ['although', 'or', 'but'], {
        'because': '"Because" is correct — the bad haze is the reason for staying indoors.',
        'although': '"Although" signals contrast, but staying in during haze is expected, not surprising.',
        'or': '"Or" offers a choice, but the sentence gives a reason.',
        'but': '"But" shows contrast; the second part explains the first, so use "because".',
      }],
      ['Look both ways ___ you cross the road.', 'before', ['after', 'until', 'so'], {
        'before': '"Before" is correct because checking for traffic must happen earlier than crossing.',
        'after': '"After" would mean looking once you have already crossed — too late to be safe.',
        'until': '"Until" means up to a point in time, which does not fit this safety rule.',
        'so': '"So" shows a result, not the order of two actions.',
      }],
      ['The soup was hot, ___ it was not too spicy for me.', 'but', ['and', 'so', 'or'], {
        'but': '"But" is correct because the second part contrasts with what you might expect from the first.',
        'and': '"And" simply adds information; the sentence needs a contrast word.',
        'so': '"So" shows a result; being hot does not cause being not spicy.',
        'or': '"Or" offers a choice, but the sentence describes the same bowl of soup.',
      }],
      ['Wait here ___ the rain stops.', 'until', ['before', 'so', 'and'], {
        'until': '"Until" is correct because the waiting continues up to the moment the rain stops.',
        'before': '"Before" would mean waiting must finish earlier than the rain stopping, which makes no sense.',
        'so': '"So" shows a result and cannot join these two actions in time.',
        'and': '"And" simply adds ideas; the sentence needs a time connector.',
      }],
      ['He saved his pocket money ___ he could buy a gift for Mum.', 'so that', ['although', 'or', 'before'], {
        'so that': '"So that" is correct because it introduces the purpose of saving the money.',
        'although': '"Although" signals contrast, but buying a gift is the goal, not a surprise.',
        'or': '"Or" offers a choice, but the second part explains why he saved.',
        'before': '"Before" orders two events in time; the sentence expresses purpose instead.',
      }],
    ];
    const upperRows = [
      ['The proposal was well-researched; ___, it was approved without changes.', 'consequently', ['nevertheless', 'however', 'although'], {
        'consequently': '"Consequently" is correct because approval is the logical result of being well-researched.',
        'nevertheless': '"Nevertheless" means "despite that" and introduces a contrast; here the result follows logically.',
        'however': '"However" introduces a contrast or unexpected point; approval is the expected outcome.',
        'although': '"Although" introduces a concession; this sentence shows a direct cause-and-effect relationship.',
      }],
      ['She trained hard throughout the year. ___, she did not qualify for the finals.', 'Nevertheless', ['Therefore', 'Furthermore', 'Consequently'], {
        'Nevertheless': '"Nevertheless" is correct because it introduces an unexpected contrast — training hard did not lead to qualification.',
        'Therefore': '"Therefore" shows a logical result; not qualifying is an unexpected outcome, not a logical one.',
        'Furthermore': '"Furthermore" adds more supporting information; it does not introduce a contrast.',
        'Consequently': '"Consequently" shows a logical result; the unexpected failure calls for a contrast word.',
      }],
      ['The talk was long; ___, every pupil stayed attentive throughout.', 'nonetheless', ['otherwise', 'therefore', 'subsequently'], {
        'nonetheless': '"Nonetheless" is correct because it introduces a contrast — the length of the talk did not prevent attentiveness.',
        'otherwise': '"Otherwise" means "if not"; the sentence is about a contrast between length and attention.',
        'therefore': '"Therefore" shows a logical result; attentiveness despite a long talk is an unexpected contrast.',
        'subsequently': '"Subsequently" means "afterwards in time"; the sentence is about contrast, not time sequence.',
      }],
      ['___ he struggled with comprehension early in the year, he scored well in English.', 'Although', ['Nevertheless', 'Consequently', 'Furthermore'], {
        'Although': '"Although" is correct because it introduces a concession — he scored well in spite of the earlier struggle.',
        'Nevertheless': '"Nevertheless" links two separate sentences and cannot introduce this dependent clause.',
        'Consequently': '"Consequently" shows a logical result; the sentence expresses a contrast, not a result.',
        'Furthermore': '"Furthermore" adds supporting information; the sentence contrasts early struggle with final success.',
      }],
      ['The hall was packed; ___, latecomers had to stand at the back.', 'as a result', ['in contrast', 'on the other hand', 'nonetheless'], {
        'as a result': '"As a result" is correct because the packed hall is the cause and standing at the back is the outcome.',
        'in contrast': '"In contrast" introduces a difference; the two clauses are cause and effect.',
        'on the other hand': '"On the other hand" introduces an alternative viewpoint; the sentence shows cause and effect.',
        'nonetheless': '"Nonetheless" introduces a contrast; having to stand at the back is the expected result of the hall being packed.',
      }],
      ['The first plan failed. ___, the team drafted a revised proposal overnight.', 'Subsequently', ['Nevertheless', 'Furthermore', 'Similarly'], {
        'Subsequently': '"Subsequently" is correct because it shows the revised proposal came after the failure — a time sequence.',
        'Nevertheless': '"Nevertheless" introduces a contrast; drafting a new proposal follows naturally from the failure.',
        'Furthermore': '"Furthermore" adds more supporting information on the same side; the sentence shows two events in sequence.',
        'Similarly': '"Similarly" compares two alike things; the second sentence follows on from the first rather than matching it.',
      }],
      ['The campsite looked beautiful; ___, it was far too remote for young children.', 'however', ['therefore', 'furthermore', 'subsequently'], {
        'however': '"However" is correct because it introduces a contrast — beauty versus being too remote.',
        'therefore': '"Therefore" shows a logical result; the remoteness is not a result of the beauty.',
        'furthermore': '"Furthermore" adds information on the same side; the sentence contrasts two opposing qualities.',
        'subsequently': '"Subsequently" means "afterwards in time"; the sentence is about a contrast, not a time sequence.',
      }],
      ['She prepared thoroughly ___ she still felt nervous before the speech.', 'although', ['consequently', 'furthermore', 'nonetheless'], {
        'although': '"Although" is correct because it introduces a concession within one sentence — despite preparation, nervousness remained.',
        'consequently': '"Consequently" shows a logical result; nervousness despite preparation is a contrast, not a result.',
        'furthermore': '"Furthermore" adds more supporting information; the sentence contrasts preparation with nervousness.',
        'nonetheless': '"Nonetheless" links two separate sentences; "although" works within a single clause.',
      }],
      ['The evidence was incomplete; ___, the committee deferred its decision.', 'therefore', ['however', 'furthermore', 'subsequently'], {
        'therefore': '"Therefore" is correct because incomplete evidence is the cause and deferring the decision is the logical result.',
        'however': '"However" introduces a contrast; deferring the decision is the expected consequence of incomplete evidence.',
        'furthermore': '"Furthermore" adds more information on the same side; the sentence shows a cause-and-effect relationship.',
        'subsequently': '"Subsequently" means "afterwards in time"; "therefore" better captures the logical cause-and-effect link.',
      }],
      ['The new system saves time. ___, it reduces the risk of human error.', 'Furthermore', ['Nevertheless', 'Consequently', 'However'], {
        'Furthermore': '"Furthermore" is correct because it adds another positive benefit to the first — both saving time and reducing errors.',
        'Nevertheless': '"Nevertheless" introduces a contrast; both points are positive benefits of the same system.',
        'Consequently': '"Consequently" shows a result; reducing error is an additional benefit, not a result of saving time.',
        'However': '"However" introduces a contrast; the sentence adds another point on the same side.',
      }],
      ['The road was flooded; ___, all buses were diverted to the expressway.', 'hence', ['moreover', 'besides', 'likewise'], {
        'hence': '"Hence" is correct because the diversion is a direct result of the flooding.',
        'moreover': '"Moreover" adds a further point; it does not show cause and effect.',
        'besides': '"Besides" adds an extra reason, not a consequence.',
        'likewise': '"Likewise" compares two similar things; the sentence needs a result word.',
      }],
      ['The two proposals differ in cost; ___, they share the same overall goal.', 'nevertheless', ['therefore', 'consequently', 'hence'], {
        'nevertheless': '"Nevertheless" is correct because the second part contrasts with the difference described first.',
        'therefore': '"Therefore" shows a result, but sharing a goal is not caused by differing costs.',
        'consequently': '"Consequently" signals cause and effect, which does not link these two facts.',
        'hence': '"Hence" also shows result; the sentence needs a contrast connector.',
      }],
      ['Bring an umbrella ___ the weather turns bad during the hike.', 'in case', ['so that', 'as though', 'now that'], {
        'in case': '"In case" is correct because the umbrella is a precaution against something that might happen.',
        'so that': '"So that" expresses purpose — but the umbrella does not make the weather turn bad.',
        'as though': '"As though" compares to an imagined situation, which does not fit a precaution.',
        'now that': '"Now that" means "because now", but the bad weather has not happened yet.',
      }],
      ['___ the results were announced, the pupils rushed to the noticeboard.', 'As soon as', ['Even though', 'As if', 'In case'], {
        'As soon as': '"As soon as" is correct because the rushing happened immediately after the announcement.',
        'Even though': '"Even though" signals contrast, but there is nothing surprising here.',
        'As if': '"As if" compares to an imagined situation, not a moment in time.',
        'In case': '"In case" introduces a precaution, not the timing of an event.',
      }],
      ['He speaks ___ he had lived in London for years, yet he has never left Singapore.', 'as though', ['so that', 'in case', 'as long as'], {
        'as though': '"As though" is correct because it compares his speech to an imagined situation that is not true.',
        'so that': '"So that" expresses purpose, but the sentence describes a comparison.',
        'in case': '"In case" introduces a precaution, which does not fit here.',
        'as long as': '"As long as" sets a condition, but no condition is being made.',
      }],
      ['You may borrow my notes ___ you return them before Friday.', 'as long as', ['as though', 'in case', 'even though'], {
        'as long as': '"As long as" is correct because it sets the condition for borrowing the notes.',
        'as though': '"As though" compares to an imagined situation, not a condition.',
        'in case': '"In case" is for precautions; returning the notes is a requirement, not a precaution.',
        'even though': '"Even though" signals contrast, but the second part is a condition, not a surprise.',
      }],
    ];
    const rows = (level === 'P5' || level === 'P6') ? upperRows : lowerRows;
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'conjunction_function', q, choices: buildChoices(answer, ds), answer, explain: 'and = adds; but/yet = contrast; or = choice; so/so that = result/purpose; because/for = reason; after/before/when = time sequence. Check whether the two clauses agree or contrast, and what relationship connects them.', optionExplanations };
  },
  comparatives(level, i) {
    const rows = [
      ['This puzzle is ___ than yesterday\'s puzzle.', 'harder', ['hard', 'hardest', 'more hard'], {
        'harder': '"Harder" is correct because "hard" is a short adjective, so add -er to compare two things.',
        'hard': '"Hard" is the base form, not the comparative — add -er to compare two things.',
        'hardest': '"Hardest" is the superlative for three or more; only two puzzles are being compared.',
        'more hard': '"More hard" is incorrect — short adjectives like "hard" use -er, not "more".',
      }],
      ['The new route is ___ than the old one.', 'shorter', ['short', 'shortest', 'more short'], {
        'shorter': '"Shorter" is correct because "short" is a short adjective, so add -er to compare two routes.',
        'short': '"Short" is the base form, not the comparative — add -er to compare two things.',
        'shortest': '"Shortest" is the superlative for three or more; only two routes are being compared.',
        'more short': '"More short" is incorrect — short adjectives like "short" use -er, not "more".',
      }],
      ['A cheetah is ___ than a rabbit.', 'faster', ['fast', 'fastest', 'more fast'], {
        'faster': '"Faster" is correct because "fast" is a short adjective, so add -er to compare two animals.',
        'fast': '"Fast" is the base form, not the comparative — add -er when comparing.',
        'fastest': '"Fastest" is the superlative for three or more; only two animals are compared.',
        'more fast': '"More fast" is incorrect — short adjectives like "fast" use -er, not "more".',
      }],
      ['Today is ___ than Monday.', 'hotter', ['hot', 'hottest', 'more hot'], {
        'hotter': '"Hotter" is correct because "hot" is a short CVC adjective — double the final consonant and add -er.',
        'hot': '"Hot" is the base form, not the comparative — double the "t" and add -er.',
        'hottest': '"Hottest" is the superlative for three or more; only two days are compared.',
        'more hot': '"More hot" is incorrect — short adjectives like "hot" use -er (hotter), not "more".',
      }],
      ['Mei is ___ than Daniel at solving riddles.', 'better', ['gooder', 'best', 'more good'], {
        'better': '"Better" is correct because "good" is an irregular comparative — good → better.',
        'gooder': '"Gooder" is not a real word — "good" has an irregular comparative form: "better".',
        'best': '"Best" is the superlative of "good"; only two people are being compared.',
        'more good': '"More good" is incorrect — "good" has an irregular form: "better".',
      }],
      ['The river near my grandmother\'s village is ___ than the canal beside our school.', 'wider', ['widest', 'wide', 'more wide'], {
        'wider': '"Wider" is correct because "wide" is a short adjective ending in -e, so just add -r.',
        'widest': '"Widest" is the superlative for three or more; only two bodies of water are compared.',
        'wide': '"Wide" is the base form, not the comparative — add -r to compare two things.',
        'more wide': '"More wide" is incorrect — short adjectives like "wide" use -r (wider), not "more".',
      }],
      ['Maths homework usually feels ___ than the science project to me.', 'easier', ['easy', 'easiest', 'more easy'], {
        'easier': '"Easier" is correct because "easy" ends in a consonant + y — change y to i and add -er.',
        'easy': '"Easy" is the base form, not the comparative — change y to i and add -er.',
        'easiest': '"Easiest" is the superlative for three or more; only two pieces of homework are compared.',
        'more easy': '"More easy" is incorrect — adjectives ending in -y use -ier (easier), not "more".',
      }],
      ['This year\'s school musical is ___ than last year\'s play.', 'more entertaining', ['entertaining', 'most entertaining', 'more entertainingly'], {
        'more entertaining': '"More entertaining" is correct because "entertaining" is a long adjective — use "more" to compare.',
        'entertaining': '"Entertaining" is the base form, not the comparative — long adjectives need "more" before them.',
        'most entertaining': '"Most entertaining" is the superlative for three or more; only two shows are compared.',
        'more entertainingly': '"More entertainingly" is an adverb form; an adjective is needed after "is".',
      }],
      ['My cousin is ___ than I am, even though he is two years younger.', 'taller', ['tall', 'tallest', 'more tall'], {
        'taller': '"Taller" is correct because "tall" is a short adjective, so add -er to compare two people.',
        'tall': '"Tall" is the base form, not the comparative — add -er when comparing.',
        'tallest': '"Tallest" is the superlative for three or more; only two people are compared.',
        'more tall': '"More tall" is incorrect — short adjectives like "tall" use -er, not "more".',
      }],
      ['Walking home is ___ than waiting for the late bus.', 'quicker', ['quick', 'quickest', 'more quick'], {
        'quicker': '"Quicker" is correct because "quick" is a short adjective, so add -er to compare two options.',
        'quick': '"Quick" is the base form, not the comparative — add -er when comparing.',
        'quickest': '"Quickest" is the superlative for three or more; only two options are compared.',
        'more quick': '"More quick" is incorrect — short adjectives like "quick" use -er, not "more".',
      }],
      ['My new schoolbag is ___ than my old one, so it is easier to carry.', 'lighter', ['light', 'lightest', 'more light'], {
        'lighter': '"Lighter" is correct because "light" is a short adjective, so add -er to compare two bags.',
        'light': '"Light" is the base form, not the comparative — add -er when comparing.',
        'lightest': '"Lightest" is the superlative for three or more; only two bags are compared.',
        'more light': '"More light" is incorrect — short adjectives like "light" use -er, not "more".',
      }],
      ['The second attempt was ___ than the first because we had more practice.', 'better', ['good', 'best', 'more good'], {
        'better': '"Better" is correct — more practice improved the second attempt, and "good" has an irregular comparative: good → better.',
        'good': '"Good" is the base form, not the comparative — "good" has an irregular form: "better".',
        'best': '"Best" is the superlative of "good"; only two attempts are being compared.',
        'more good': '"More good" is incorrect — "good" has an irregular form: "better".',
      }],
      ['The library near Grandma\'s house is ___ from our school than the one in our estate.', 'farther', ['far', 'farthest', 'more far'], {
        'farther': '"Farther" is correct because "far" has an irregular comparative — far → farther (for distance).',
        'far': '"Far" is the base form, not the comparative — "far" has an irregular form: "farther".',
        'farthest': '"Farthest" is the superlative for three or more; only two libraries are being compared.',
        'more far': '"More far" is incorrect — "far" has an irregular form: "farther".',
      }],
      ['My school bag feels ___ on Fridays when I bring all my books home.', 'heavier', ['heavy', 'heaviest', 'more heavy'], {
        'heavier': '"Heavier" is correct because "heavy" ends in consonant + y — change y to i and add -er.',
        'heavy': '"Heavy" is the base form, not the comparative — change y to i and add -er.',
        'heaviest': '"Heaviest" is the superlative; only the bag on Fridays versus other days is implied.',
        'more heavy': '"More heavy" is incorrect — adjectives ending in -y use -ier (heavier), not "more".',
      }],
      ['We should be ___ with the science equipment than we were last week.', 'more careful', ['careful', 'most careful', 'more carefully'], {
        'more careful': '"More careful" is correct because "careful" is a long adjective — use "more" to compare.',
        'careful': '"Careful" is the base form, not the comparative — long adjectives need "more" before them.',
        'most careful': '"Most careful" is the superlative for three or more comparisons.',
        'more carefully': '"More carefully" is an adverb describing an action; an adjective is needed after "be".',
      }],
      ['After joining the debate club, Priya became ___ than before when speaking in front of the class.', 'more confident', ['confident', 'most confident', 'more confidently'], {
        'more confident': '"More confident" is correct because "confident" is a long adjective — use "more" to compare.',
        'confident': '"Confident" is the base form, not the comparative — long adjectives need "more" before them.',
        'most confident': '"Most confident" is the superlative for three or more; this compares Priya before and after joining.',
        'more confidently': '"More confidently" is an adverb describing how she speaks; an adjective is needed after "became".',
      }],
      ['The hawker stall near the bus stop is ___ than the café inside the shopping mall.', 'less expensive', ['expensive', 'least expensive', 'lesser expensive'], {
        'less expensive': '"Less expensive" is correct because it is the comparative for a long adjective when showing a lower degree.',
        'expensive': '"Expensive" is the base form, not the comparative — use "less expensive" to compare.',
        'least expensive': '"Least expensive" is the superlative for three or more; only two places are compared.',
        'lesser expensive': '"Lesser expensive" is not grammatical — "less" is the correct word before adjectives.',
      }],
      ['The canteen\'s replacement drinks machine is ___ than the one that broke down last term.', 'newer', ['new', 'newest', 'more new'], {
        'newer': '"Newer" is correct because "new" is a short adjective, so add -er to compare two machines.',
        'new': '"New" is the base form, not the comparative — add -er when comparing.',
        'newest': '"Newest" is the superlative for three or more; the old machine and new machine are compared.',
        'more new': '"More new" is incorrect — short adjectives like "new" use -er, not "more".',
      }],
      ['On clear nights, the moon looks ___ than usual from the rooftop garden.', 'brighter', ['bright', 'brightest', 'more bright'], {
        'brighter': '"Brighter" is correct because "bright" is a short adjective, so add -er to compare.',
        'bright': '"Bright" is the base form, not the comparative — add -er when comparing.',
        'brightest': '"Brightest" is the superlative for three or more comparisons.',
        'more bright': '"More bright" is incorrect — short adjectives like "bright" use -er, not "more".',
      }],
      ['Taking the MRT is ___ than taking the bus during the morning rush hour.', 'more convenient', ['convenient', 'most convenient', 'convenientest'], {
        'more convenient': '"More convenient" is correct because "convenient" is a long adjective — use "more" to compare.',
        'convenient': '"Convenient" is the base form, not the comparative — long adjectives need "more" before them.',
        'most convenient': '"Most convenient" is the superlative for three or more; only two transport options are compared.',
        'convenientest': '"Convenientest" is not a real word — long adjectives use "more convenient".',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'comparative_forms', q, choices: buildChoices(answer, ds), answer, explain: 'Short adjectives (one syllable): add -er (harder, taller). Adjectives ending in -y: change y to i and add -er (easier). Long adjectives: use "more" (more confident). Irregular: good → better, bad → worse, far → farther.', optionExplanations };
  },
  superlatives(level, i) {
    const rows = [
      ['Mount Everest is the ___ mountain in the world.', 'highest', ['higher', 'high', 'more high'], {
        'highest': '"Highest" is correct because it is the superlative of "high" — comparing Everest to all mountains.',
        'higher': '"Higher" is a comparative for comparing two things; the world has more than two mountains.',
        'high': '"High" is the base form; a superlative is needed to compare among all mountains.',
        'more high': '"More high" is not correct — short adjectives use -est for superlatives, not "most".',
      }],
      ['Of all my classmates, Aisha runs the ___.', 'fastest', ['faster', 'fast', 'most fast'], {
        'fastest': '"Fastest" is correct because it is the superlative of "fast" — comparing Aisha to all classmates.',
        'faster': '"Faster" is a comparative for two things; "of all my classmates" means more than two.',
        'fast': '"Fast" is the base form; a superlative is needed to compare across all classmates.',
        'most fast': '"Most fast" is not correct — short adjectives use -est for superlatives.',
      }],
      ['That bakery sells the ___ pastries in our neighbourhood.', 'best', ['better', 'goodest', 'most good'], {
        'best': '"Best" is correct because it is the irregular superlative of "good" — comparing across all bakeries.',
        'better': '"Better" is the comparative of "good"; the neighbourhood has more than two bakeries.',
        'goodest': '"Goodest" is not a real word — "good" has an irregular superlative: "best".',
        'most good': '"Most good" is not correct — "good" has an irregular form: "best".',
      }],
      ['Of all the parts of the journey, this is the ___ — we are nearly there.', 'easiest', ['easier', 'most easiest', 'most easy'], {
        'easiest': '"Easiest" is correct because "of all the parts" compares every part — and "easy" changes y to i before -est.',
        'easier': '"Easier" is a comparative for two things; "of all the parts" compares many.',
        'most easiest': '"Most easiest" uses two superlatives at once; "easiest" already means "most easy".',
        'most easy': '"Most easy" is not correct — adjectives ending in -y use -iest for superlatives.',
      }],
      ['The blue whale is the ___ animal that has ever lived.', 'largest', ['larger', 'large', 'more large'], {
        'largest': '"Largest" is correct because it is the superlative of "large" — comparing the whale to all animals.',
        'larger': '"Larger" is a comparative for two things; the sentence compares the whale to all animals ever.',
        'large': '"Large" is the base form; a superlative is needed.',
        'more large': '"More large" is not correct — short adjectives use -est for superlatives.',
      }],
      ['Mrs Lee is the ___ teacher I have met — she greets every pupil by name.', 'kindest', ['kinder', 'kind', 'most kindest'], {
        'kindest': '"Kindest" is correct because it is the superlative of "kind" — comparing her to all teachers met.',
        'kinder': '"Kinder" is a comparative for two people; the speaker has met more than two teachers.',
        'kind': '"Kind" is the base form; a superlative is needed to compare across all teachers.',
        'most kindest': '"Most kindest" uses two superlatives at once; "kindest" already means "most kind".',
      }],
      ['Among the three brothers, Tom is the ___.', 'tallest', ['taller', 'tall', 'most tall'], {
        'tallest': '"Tallest" is correct because it is the superlative of "tall" — comparing among three brothers.',
        'taller': '"Taller" is a comparative for two people; three brothers are being compared.',
        'tall': '"Tall" is the base form; a superlative is needed when comparing among three.',
        'most tall': '"Most tall" is not correct — short adjectives use -est for superlatives.',
      }],
      ['This rollercoaster is the ___ ride in the entire amusement park.', 'most exciting', ['more exciting', 'exciting', 'excitingest'], {
        'most exciting': '"Most exciting" is correct because "exciting" is a long adjective — use "most" for superlatives.',
        'more exciting': '"More exciting" is a comparative for two things; all rides in the park are being compared.',
        'exciting': '"Exciting" is the base form; a superlative is needed to compare across all rides.',
        'excitingest': '"Excitingest" is not a real word — long adjectives use "most" for superlatives.',
      }],
      ['The Sahara is the ___ hot desert on Earth.', 'largest', ['larger', 'large', 'more large'], {
        'largest': '"Largest" is correct because it is the superlative of "large" — comparing the Sahara to all hot deserts.',
        'larger': '"Larger" is a comparative for two things; Earth has more than two hot deserts.',
        'large': '"Large" is the base form; a superlative is needed.',
        'more large': '"More large" is not correct — short adjectives use -est for superlatives.',
      }],
      ['Mei chose the ___ book on the shelf to read first because it looked short.', 'thinnest', ['thinner', 'thin', 'most thin'], {
        'thinnest': '"Thinnest" is correct because "thin" is a short CVC adjective — double the final consonant and add -est.',
        'thinner': '"Thinner" is a comparative for two things; all books on the shelf are being compared.',
        'thin': '"Thin" is the base form; a superlative is needed to compare across all books.',
        'most thin': '"Most thin" is not correct — short CVC adjectives like "thin" use -nest for superlatives.',
      }],
      ['Of all the cakes Mum has ever baked, this one is the ___.', 'most delicious', ['more delicious', 'delicious', 'deliciousest'], {
        'most delicious': '"Most delicious" is correct because "delicious" is a long adjective — use "most" for superlatives.',
        'more delicious': '"More delicious" is a comparative for two things; all cakes ever baked are being compared.',
        'delicious': '"Delicious" is the base form; a superlative is needed to compare across all cakes.',
        'deliciousest': '"Deliciousest" is not a real word — long adjectives use "most delicious".',
      }],
      ['Daniel is the ___ player on the team — he never gives up.', 'most determined', ['more determined', 'determined', 'determinedest'], {
        'most determined': '"Most determined" is correct because "determined" is a long adjective — use "most" for superlatives.',
        'more determined': '"More determined" is a comparative for two people; the whole team is being compared.',
        'determined': '"Determined" is the base form; a superlative is needed to compare across all players.',
        'determinedest': '"Determinedest" is not a real word — long adjectives use "most determined".',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'superlative_forms', q, choices: buildChoices(answer, ds), answer, explain: 'Use the + superlative to compare three or more. Short adjectives: add -est (highest, tallest). Long adjectives: the most + adjective. Irregular: good → best, bad → worst.', optionExplanations };
  },
  modals(level, i) {
    const lowerRows = [
      ['You ___ submit the form by Friday — late forms will not be accepted.', 'must', ['might', 'could', 'would'], {
        'must': '"Must" is correct because there is a strong obligation — the form has a deadline.',
        'might': '"Might" suggests possibility, not a strong obligation.',
        'could': '"Could" suggests ability or a mild possibility, not a requirement.',
        'would': '"Would" is used for willingness or hypothetical situations, not obligation.',
      }],
      ['May I borrow your marker? Yes, you ___.', 'may', ['must', 'should', 'would'], {
        'may': '"May" is correct because it grants permission in a polite, formal way.',
        'must': '"Must" expresses obligation, not permission to do something.',
        'should': '"Should" gives advice; the response grants permission, not advice.',
        'would': '"Would" is for willingness or hypotheticals, not granting permission.',
      }],
      ['If you feel unwell, you ___ see the school nurse.', 'should', ['might', 'would', 'can\'t'], {
        'should': '"Should" is correct because it gives advice about what the right action is.',
        'might': '"Might" suggests possibility; "should" is needed to give a recommendation.',
        'would': '"Would" is for hypotheticals; the sentence is giving direct advice.',
        'can\'t': '"Can\'t" means not able to or not allowed; the sentence is giving a recommendation, not a prohibition.',
      }],
      ['The sign says we ___ run in the corridor.', 'must not', ['should', 'might', 'could'], {
        'must not': '"Must not" is correct because a sign creates a strict prohibition — running is not allowed.',
        'should': '"Should" gives advice; a sign with a rule is a prohibition, needing "must not".',
        'might': '"Might" suggests possibility; the sentence states a firm rule.',
        'could': '"Could" suggests ability; the sentence is about a rule forbidding an action.',
      }],
      ['"___ you please hold the door for the smaller pupils?" asked Mrs Tan.', 'Could', ['Should', 'Must', 'Ought'], {
        'Could': '"Could" is correct because it is used for polite requests.',
        'Should': '"Should" gives advice or obligation; Mrs Tan is making a polite request, not giving advice.',
        'Must': '"Must" is a strong obligation; a polite request uses "could".',
        'Ought': '"Ought" needs "to" and gives advice — it is not used for polite requests.',
      }],
      ['You ___ bring your spelling book tomorrow because we have a test.', 'have to', ['could', 'might', 'would'], {
        'have to': '"Have to" is correct because the test creates an external requirement — it is necessary.',
        'could': '"Could" suggests ability or possibility, not a requirement.',
        'might': '"Might" suggests possibility, not a firm requirement.',
        'would': '"Would" is for willingness or hypotheticals, not external obligation.',
      }],
      ['Young children ___ hold an adult\'s hand when they cross a busy road — it is the rule.', 'must', ['might', 'would', 'did'], {
        'must': '"Must" is correct because the sentence states a rule that has to be followed.',
        'might': '"Might" only says there is a chance; a rule says it has to happen.',
        'would': '"Would" is for imagined or polite situations, not for a rule.',
        'did': '"Did" is past tense; a rule like this applies every time, now.',
      }],
      ['It looks a little cloudy, but I am not sure — it ___ rain later in the afternoon.', 'might', ['must', 'can', 'should'], {
        'might': '"Might" is correct because "I am not sure" tells us rain is possible but not certain.',
        'must': '"Must" expresses logical certainty; "I am not sure" shows the speaker is uncertain.',
        'can': '"Can" is about ability or what is generally possible, not a guess about this afternoon.',
        'should': '"Should" gives advice or expectation; the sentence expresses possibility, not advice.',
      }],
      ['You ___ be tired after such a long walk. Sit down for a while.', 'must', ['can', 'might', 'will'], {
        'must': '"Must" is correct because it expresses a logical deduction — a long walk almost certainly causes tiredness.',
        'can': '"Can" is about ability; the sentence is making a logical deduction about how you feel.',
        'might': '"Might" expresses mere possibility; "must" shows the speaker is fairly certain.',
        'will': '"Will" is about a certain future action; "must" is needed for a present logical deduction.',
      }],
      ['I ___ swim across the entire pool by myself now!', 'can', ['must', 'should', 'may'], {
        'can': '"Can" is correct because it expresses ability — the speaker is able to swim across.',
        'must': '"Must" expresses obligation; the sentence is about ability.',
        'should': '"Should" gives advice; the sentence is about a newly acquired ability.',
        'may': '"May" relates to permission; the sentence is about ability, not permission.',
      }],
      ['You ___ water the plants today; I have already done it.', 'need not', ['must', 'should', 'shall'], {
        'need not': '"Need not" is correct because the task is already done, so there is no necessity.',
        'must': '"Must" expresses obligation, but the second part removes the need entirely.',
        'should': '"Should" gives advice to do it, which contradicts "I have already done it".',
        'shall': '"Shall" expresses a promise or future action, which does not fit here.',
      }],
      ['___ we go to the library together after school?', 'Shall', ['Must', 'Might', 'Ought'], {
        'Shall': '"Shall" is correct because "Shall we…?" is the natural way to make a friendly suggestion.',
        'Must': '"Must we…?" questions an obligation, which sounds reluctant rather than inviting.',
        'Might': '"Might we…?" is very formal permission-seeking, not a suggestion between friends.',
        'Ought': '"Ought" needs "to" ("ought we to go") and gives advice, not an invitation.',
      }],
      ['When I was six, I ___ already ride a bicycle without training wheels.', 'could', ['can', 'may', 'must'], {
        'could': '"Could" is correct because it describes an ability in the past ("when I was six").',
        'can': '"Can" is present ability, but the sentence is about the past.',
        'may': '"May" expresses permission or possibility, not ability.',
        'must': '"Must" expresses obligation, not what someone was able to do.',
      }],
      ['Visitors ___ sign in at the office before entering the school.', 'must', ['might', 'would', 'shall'], {
        'must': '"Must" is correct because signing in is a school rule — an obligation.',
        'might': '"Might" expresses possibility, but rules are not optional.',
        'would': '"Would" is for hypothetical or polite requests, not rules.',
        'shall': '"Shall" is used for offers and formal promises, not stating rules about others.',
      }],
      ['You ___ eat in the computer lab — it is against the rules.', 'must not', ['need not', 'might not', 'would not'], {
        'must not': '"Must not" is correct because it expresses prohibition — the rule forbids it.',
        'need not': '"Need not" means it is not necessary, but the rule makes it forbidden, not optional.',
        'might not': '"Might not" expresses possibility, not prohibition.',
        'would not': '"Would not" describes unwillingness, not a rule.',
      }],
      ['___ you like some ice water while you wait?', 'Would', ['Should', 'Must', 'Might'], {
        'Would': '"Would" is correct because "Would you like…?" is the polite way to make an offer.',
        'Should': '"Should you like…" is not how offers are made in modern English.',
        'Must': '"Must you like…?" questions an obligation, which makes no sense for an offer.',
        'Might': '"Might you like…" is unusual and overly formal for a simple offer.',
      }],
    ];
    const upperRows = [
      ['She ___ her calculator at home — she had to borrow one for the test.', 'must have left', ['should leave', 'must leave', 'could leave'], {
        'must have left': '"Must have left" is correct because "had to borrow" provides strong evidence for a past logical deduction.',
        'should leave': '"Should leave" is present or future advice; the situation calls for a past deduction.',
        'must leave': '"Must leave" is present or future obligation; the calculator was forgotten in the past.',
        'could leave': '"Could leave" suggests present ability or permission; a past deduction needs "must have + past participle".',
      }],
      ['You ___ told me earlier — I would have waited for you.', 'should have', ['should', 'must have', 'could'], {
        'should have': '"Should have" is correct because it expresses a past regret — the right action was not taken.',
        'should': '"Should" is present advice; the situation is about a past action that did not happen.',
        'must have': '"Must have" expresses a past logical deduction, not a regret about what should have been done.',
        'could': '"Could" is present possibility; the sentence needs past modal "should have".',
      }],
      ['He looks pale; he ___ been unwell since the start of the week.', 'must have', ['should have', 'could have', 'would have'], {
        'must have': '"Must have" is correct because looking pale is strong evidence for a past logical deduction.',
        'should have': '"Should have" expresses regret about a past action; the sentence is making a deduction based on evidence.',
        'could have': '"Could have" expresses past possibility; "must have" shows logical certainty based on evidence.',
        'would have': '"Would have" is for hypothetical past results; the sentence is making a present deduction.',
      }],
      ['We ___ finished the whole project by now if the printer had not broken down.', 'could have', ['could', 'must have', 'should'], {
        'could have': '"Could have" is correct because it expresses a hypothetical past ability — the project could have been done under different circumstances.',
        'could': '"Could" is present ability; the sentence is about a past hypothetical situation.',
        'must have': '"Must have" expresses past logical certainty; the sentence is about an unfulfilled possibility.',
        'should': '"Should" is present advice; the sentence is about a past hypothetical.',
      }],
      ['She ___ left without saying goodbye — that is so unlike her.', 'cannot have', ['could not', 'must not have', 'should not'], {
        'cannot have': '"Cannot have" is correct because it expresses strong past disbelief — it seems impossible she left without saying goodbye.',
        'could not': '"Could not" expresses past inability; the sentence is about disbelief, not inability.',
        'must not have': '"Must not have" expresses a prohibition in the past; the sentence is about logical disbelief.',
        'should not': '"Should not" is present advice; the sentence is making a past deduction.',
      }],
      ['If only I ___ studied harder, I might have scored better.', 'had', ['have', 'would have', 'could'], {
        'had': '"Had" is correct because "if only I had studied" is the third conditional — a regret about a past action that did not happen.',
        'have': '"Have" is present perfect; the third conditional if-clause needs "had + past participle".',
        'would have': '"Would have" belongs in the result clause, not the if-clause.',
        'could': '"Could" is present ability; the if-clause of the third conditional needs "had".',
      }],
      ['You ___ not have borrowed the book without asking — it is not yours.', 'should', ['must', 'could', 'might'], {
        'should': '"Should not have" is correct because it expresses that a past action was wrong — a moral reproach.',
        'must': '"Must not have" expresses prohibition; "should not have" is more appropriate for moral reproach.',
        'could': '"Could not have" expresses past impossibility; the sentence is about doing the wrong thing.',
        'might': '"Might not have" suggests uncertainty; the sentence firmly states the action was wrong.',
      }],
      ['They ___ arrived already, but their bus is still stuck in traffic.', 'should have', ['must have', 'should', 'would'], {
        'should have': '"Should have" is correct because they were expected to arrive by now, but they have not — the bus is stuck.',
        'must have': '"Must have" means you are sure it happened; but the bus is still stuck, so they have not arrived.',
        'should': '"Should arrived" is not English; "should" needs "have" before a past participle.',
        'would': '"Would arrived" is not English; "would" needs "have" before a past participle.',
      }],
      ['I ___ have imagined it — the lights really did flicker on their own.', 'could not', ['must not', 'should not', 'would not'], {
        'could not': '"Could not have" is correct because it means it was impossible for the speaker to have imagined the flickering.',
        'must not': '"Must not have" expresses a past prohibition; the sentence is about impossibility.',
        'should not': '"Should not have" expresses moral reproach; the sentence is about whether imagining was possible.',
        'would not': '"Would not have" expresses unwillingness in the past; the sentence is about impossibility.',
      }],
      ['He ___ have known about the change in the timetable; he was absent that day.', 'might not', ['need not', 'should not', 'could'], {
        'might not': '"Might not have" is correct because being absent suggests it is possible he did not know — expressing uncertainty.',
        'need not': '"Need not have" means something was done but was unnecessary; it does not guess at what he knew.',
        'should not': '"Should not have" expresses moral reproach; the sentence speculates about what he knew.',
        'could': '"Could" is present ability; the sentence needs a past modal form.',
      }],
      ['I am not sure where my keys are; I ___ dropped them in the taxi.', 'might have', ['might', 'may', 'will'], {
        'might have': '"Might have" is correct because it expresses a possible explanation for something in the past.',
        'might': '"Might" alone needs a base verb ("might drop"); the dropping already happened, so use "might have dropped".',
        'may': '"May" alone cannot come before "dropped" — a past guess needs "may have dropped".',
        'will': '"Will" points to the future, but the keys are already missing.',
      }],
      ['Look how wet the ground is — it ___ rained heavily overnight.', 'must have', ['must', 'should have', 'would'], {
        'must have': '"Must have" is correct because the wet ground is strong evidence for a logical conclusion about the past.',
        'must': '"Must" alone needs a base verb ("must rain"); the rain already fell, so use "must have rained".',
        'should have': '"Should have" criticises a missed duty; rain has no duties.',
        'would': '"Would" alone cannot come before "rained" and does not express deduction.',
      }],
      ['You ___ have crossed against the red light; it was extremely dangerous.', 'should not', ['must not', 'need not', 'may not'], {
        'should not': '"Should not have" is correct because it criticises a past action that was wrong.',
        'must not': '"Must not have" expresses a deduction that something did not happen — but we know the crossing happened.',
        'need not': '"Need not have" means it was unnecessary, which is too mild for something dangerous.',
        'may not': '"May not have" expresses uncertainty about the past, but the event is not in doubt.',
      }],
      ['She ___ have submitted the essay on time if she had planned her week better.', 'would', ['will', 'shall', 'can'], {
        'would': '"Would have" is correct in an unreal past conditional — the planning did not happen, so neither did the submission.',
        'will': '"Will have" is future perfect, but this imagined situation is in the past.',
        'shall': '"Shall have" is not used in past conditionals.',
        'can': '"Can have" cannot express an imagined past result; use "would have" or "could have".',
      }],
      ['He ___ have taken my umbrella by mistake — ours look identical.', 'may', ['will', 'shall', 'ought'], {
        'may': '"May have" is correct because it suggests a possible explanation for a past event.',
        'will': '"Will have" expresses a confident prediction, not a tentative guess.',
        'shall': '"Shall have" is not used for guessing about the past.',
        'ought': '"Ought" needs "to" ("ought to have") and gives criticism or advice, not a guess.',
      }],
      ['They ___ have missed the announcement; they were in the hall when it was made.', 'cannot', ['must', 'should', 'need'], {
        'cannot': '"Cannot have" is correct because the evidence makes the missed announcement impossible.',
        'must': '"Must have missed" would conclude that they DID miss it, which the evidence rules out.',
        'should': '"Should have missed" criticises them for not missing it, which makes no sense.',
        'need': '"Need have" is not used in positive statements like this.',
      }],
    ];
    const rows = (level === 'P5' || level === 'P6') ? upperRows : lowerRows;
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'modal_meaning', q, choices: buildChoices(answer, ds), answer, explain: 'must = strong obligation or logical certainty; should = advice; may/can = permission; might/could = possibility; must not = prohibition; have to = external obligation. Read the context to decide the strength and type of meaning needed.', optionExplanations };
  },
  presentPerfect(level, i) {
    const rows = [
      ['She ___ her assignment already.', 'has completed', ['completed', 'had completed', 'is completing'], {
        'has completed': '"Has completed" is correct because "already" signals a past action with a present result.',
        'completed': '"Completed" is simple past pinned to a specific past time, but "already" points to a present-connected result.',
        'had completed': '"Had completed" is past perfect for something done before another past event, but no second past event is mentioned.',
        'is completing': '"Is completing" is present continuous for an ongoing action, but "already" tells us it is finished.',
      }],
      ['We ___ this museum before.', 'have visited', ['visited', 'had visited', 'are visiting'], {
        'have visited': '"Have visited" is correct because "before" signals past experience that is still relevant now.',
        'visited': '"Visited" is simple past at a specific time, but "before" connects the experience to the present.',
        'had visited': '"Had visited" is past perfect for something done before another past event, but no past event is mentioned.',
        'are visiting': '"Are visiting" is present continuous for an ongoing action, but "before" tells us it already happened.',
      }],
      ['The boys ___ their shoes, so they are ready.', 'have polished', ['polished', 'had polished', 'are polishing'], {
        'have polished': '"Have polished" is correct because the result (they are ready) is visible in the present.',
        'polished': '"Polished" is simple past at a specific time, but the consequence "so they are ready" links it to now.',
        'had polished': '"Had polished" is past perfect for something before another past event; "so they are ready" is present.',
        'are polishing': '"Are polishing" is present continuous for an ongoing action, but the result shows it is done.',
      }],
      ['He ___ his wallet, so he cannot pay now.', 'has lost', ['lost', 'had lost', 'is losing'], {
        'has lost': '"Has lost" is correct because losing the wallet affects the present — he cannot pay now.',
        'lost': '"Lost" is simple past at a specific time, but the present consequence "he cannot pay now" requires present perfect.',
        'had lost': '"Had lost" is past perfect for something before another past event, but the consequence is in the present.',
        'is losing': '"Is losing" is present continuous for an ongoing action, but "he cannot pay now" shows it is already done.',
      }],
      ['I ___ the new librarian three times this week.', 'have met', ['met', 'had met', 'am meeting'], {
        'have met': '"Have met" is correct because "this week" is still ongoing and the meetings connect to the present.',
        'met': '"Met" is simple past at a specific finished time, but "this week" has not ended yet.',
        'had met': '"Had met" is past perfect for something before a past event; "this week" is still in progress.',
        'am meeting': '"Am meeting" is present continuous for an action in progress now, but the three meetings are already done.',
      }],
      ['My grandmother ___ in this town since she was a child.', 'has lived', ['lived', 'had lived', 'is living'], {
        'has lived': '"Has lived" is correct because "since she was a child" shows an action that started in the past and continues now.',
        'lived': '"Lived" is simple past for a finished period; "since" shows Grandma still lives there now.',
        'had lived': '"Had lived" is past perfect for something before a past event; Grandma still lives there now.',
        'is living': '"Is living" is present continuous, but "since she was a child" shows a long ongoing action needing present perfect.',
      }],
      ['The volunteers ___ over fifty bags of donations so far.', 'have packed', ['packed', 'had packed', 'are packing'], {
        'have packed': '"Have packed" is correct because "so far" signals ongoing work with results up to the present.',
        'packed': '"Packed" is simple past at a specific time, but "so far" links the work to the present.',
        'had packed': '"Had packed" is past perfect for something before a past event; "so far" points to the present.',
        'are packing': '"Are packing" is present continuous for an action in progress; "so far" counts completed bags.',
      }],
      ['Our teacher ___ the test papers, so we will know our scores tomorrow.', 'has marked', ['marked', 'had marked', 'was marking'], {
        'has marked': '"Has marked" is correct because the marking is complete and the result affects tomorrow.',
        'marked': '"Marked" is simple past at a specific time, but the future consequence "we will know tomorrow" links it to now.',
        'had marked': '"Had marked" is past perfect for something before a past event; the consequence is still in the future.',
        'was marking': '"Was marking" is past continuous for an action in progress in the past, but the marking is already done.',
      }],
      ['I ___ to Penang twice and would happily go again.', 'have travelled', ['travelled', 'had travelled', 'am travelling'], {
        'have travelled': '"Have travelled" is correct because "twice" counts past experiences that are still relevant to the speaker now.',
        'travelled': '"Travelled" is simple past at a specific time, but "twice" here refers to life experience linked to the present.',
        'had travelled': '"Had travelled" is past perfect for something before another past event; no past reference point is given here.',
        'am travelling': '"Am travelling" is present continuous for an action happening now, but the two trips are already done.',
      }],
      ['The cleaners ___ the corridor, so please walk carefully on the wet floor.', 'have just mopped', ['just mop', 'just mopping', 'were mopping'], {
        'have just mopped': '"Have just mopped" is correct because "just" signals a very recent action with a visible present result.',
        'just mop': '"Just mop" is base form; "just" with a present result requires the present perfect form.',
        'just mopping': '"Just mopping" alone cannot be the main verb — it needs a helper like "are".',
        'were mopping': '"Were mopping" is past continuous for an action in progress in the past, but the result (wet floor) is present.',
      }],
      ['She ___ her room since Monday — it has become a mess.', 'has not tidied', ['did not tidy', 'is not tidying', 'had not tidied'], {
        'has not tidied': '"Has not tidied" is correct because "since Monday" shows the untidied state continues up to now.',
        'did not tidy': '"Did not tidy" is simple past negative at a specific time; "since Monday" requires present perfect.',
        'is not tidying': '"Is not tidying" is present continuous; "since Monday" shows a state lasting from the past to now.',
        'had not tidied': '"Had not tidied" is past perfect negative for something before a past event; the mess exists now.',
      }],
      ['The technician ___ the broken projector, so the lesson can begin.', 'has fixed', ['fixed', 'had fixed', 'is fixing'], {
        'has fixed': '"Has fixed" is correct because the fixing is done and the present result is that the lesson can begin.',
        'fixed': '"Fixed" is simple past at a specific time, but the present consequence "the lesson can begin" requires present perfect.',
        'had fixed': '"Had fixed" is past perfect for something before a past event; the consequence is in the present.',
        'is fixing': '"Is fixing" is present continuous for an ongoing action, but "the lesson can begin" shows it is done.',
      }],
      ['The students ___ already submitted their science projects.', 'have', ['has', 'had', 'are'], {
        'have': '"Have" is correct because "the students" is plural and "already" signals present perfect.',
        'has': '"Has" is for singular subjects (he/she/it), but "the students" is plural.',
        'had': '"Had" forms past perfect for something before a past event; "already" here points to a current state.',
        'are': '"Are" is for present continuous, but the sentence needs a present perfect auxiliary.',
      }],
      ['Mr Tan ___ not yet received the permission slips from all parents.', 'has', ['have', 'had', 'was'], {
        'has': '"Has" is correct because "Mr Tan" is singular and "not yet" signals present perfect.',
        'have': '"Have" is for plural subjects (I/you/we/they), but "Mr Tan" is singular.',
        'had': '"Had" forms past perfect for something before a past event; "not yet" points to the present.',
        'was': '"Was" is a simple past linking verb, not a present perfect auxiliary.',
      }],
      ['We ___ never seen such a beautiful display at the science fair.', 'have', ['has', 'had', 'were'], {
        'have': '"Have" is correct because "we" is plural and "never" signals a life-experience present perfect.',
        'has': '"Has" is for singular subjects (he/she/it), but "we" is plural.',
        'had': '"Had" forms past perfect for something before a past event; "never" here is a life-experience marker.',
        'were': '"Were" is a past linking verb, not a present perfect auxiliary.',
      }],
      ['___ you ever tried chilli crab at a hawker centre?', 'Have', ['Has', 'Had', 'Did'], {
        'Have': '"Have" is correct because "you" takes "have" and "ever" signals a present perfect question about experience.',
        'Has': '"Has" is for he/she/it; "you" always takes "have" in present perfect.',
        'Had': '"Had" forms past perfect for something before a past event; "ever" here asks about life experience.',
        'Did': '"Did" forms a simple past question at a specific time; "ever" here asks about any time up to now.',
      }],
      ['The library ___ just introduced a new self-borrowing machine.', 'has', ['have', 'had', 'was'], {
        'has': '"Has" is correct because "the library" is singular and "just" signals a very recent present perfect action.',
        'have': '"Have" is for plural subjects (I/you/we/they), but "the library" is singular.',
        'had': '"Had" forms past perfect for something before a past event; "just" here points to the present.',
        'was': '"Was" is a past linking verb, not a present perfect auxiliary.',
      }],
      ['My grandmother ___ lived in the same flat since 1985.', 'has', ['have', 'had', 'is'], {
        'has': '"Has" is correct because "my grandmother" is singular and "since 1985" signals an action continuing to the present.',
        'have': '"Have" is for plural subjects; "my grandmother" is singular.',
        'had': '"Had" forms past perfect for something before a past event; "since 1985" connects to the present.',
        'is': '"Is" forms present continuous, but "since 1985" signals a long ongoing state needing present perfect.',
      }],
      ['The players ___ not trained since the last public holiday.', 'have', ['has', 'had', 'were'], {
        'have': '"Have" is correct because "the players" is plural and "since" signals an ongoing state up to the present.',
        'has': '"Has" is for singular subjects; "the players" is plural.',
        'had': '"Had" forms past perfect for something before a past event; "since" connects to the present.',
        'were': '"Were" is a past linking verb, not a present perfect auxiliary.',
      }],
      ['The bus ___ just left, so we will have to wait for the next one.', 'has', ['have', 'had', 'was'], {
        'has': '"Has" is correct because "the bus" is singular and "just" signals a very recent present perfect action.',
        'have': '"Have" is for plural subjects; "the bus" is singular.',
        'had': '"Had" forms past perfect for something before a past event; "just" here connects to the present.',
        'was': '"Was" is a past linking verb, not a present perfect auxiliary.',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'present_perfect', q, choices: buildChoices(answer, ds), answer, explain: 'Present perfect links a past action to the present result.',
      optionExplanations };
  },
  pastCont(level, i) {
    const rows = [
      ['At 8 p.m., we ___ for the oral exam.', 'were revising', ['revised', 'have revised', 'are revising'], {
        'were revising': '"Were revising" is correct because "at 8 p.m." shows a specific past time when the action was in progress.',
        'revised': '"Revised" is simple past for a completed action; "at 8 p.m." shows the action was ongoing at that time.',
        'have revised': '"Have revised" is present perfect; the sentence describes what was happening at a specific past moment.',
        'are revising': '"Are revising" is present continuous; "at 8 p.m." signals a past time, not now.',
      }],
      ['While I was washing dishes, my brother ___ the floor.', 'was mopping', ['were mopping', 'has mopped', 'is mopping'], {
        'was mopping': '"Was mopping" is correct because two actions were in progress at the same past time.',
        'were mopping': '"Were" goes with plural subjects, but "my brother" is one person — use "was mopping".',
        'has mopped': '"Has mopped" is present perfect; the sentence describes simultaneous past actions.',
        'is mopping': '"Is mopping" is present continuous; "while I was washing" sets the scene in the past.',
      }],
      ['They ___ when the principal entered.', 'were talking', ['talked', 'have talked', 'are talking'], {
        'were talking': '"Were talking" is correct because the talking was already in progress when the principal entered (a single completed action).',
        'talked': '"Talked" is simple past, but it does not show the action was ongoing when interrupted.',
        'have talked': '"Have talked" is present perfect; the sentence describes a past scene that was interrupted.',
        'are talking': '"Are talking" is present continuous; the sentence is set in the past.',
      }],
      ['At that moment, the class ___ a video.', 'was watching', ['watched', 'has watched', 'is watching'], {
        'was watching': '"Was watching" is correct because "at that moment" shows a specific past time when the action was in progress.',
        'watched': '"Watched" is simple past; "at that moment" shows the action was ongoing at that instant.',
        'has watched': '"Has watched" is present perfect; the sentence describes what was happening at a past moment.',
        'is watching': '"Is watching" is present continuous; "at that moment" signals a past time.',
      }],
      ['I ___ to my favourite song when the doorbell rang.', 'was listening', ['listened', 'have listened', 'am listening'], {
        'was listening': '"Was listening" is correct because it shows an ongoing action that was interrupted by the doorbell.',
        'listened': '"Listened" is simple past; it does not show the action was in progress when the doorbell rang.',
        'have listened': '"Have listened" is present perfect; the sentence describes a past scene.',
        'am listening': '"Am listening" is present continuous; "when the doorbell rang" sets the scene in the past.',
      }],
      ['The students ___ quietly in the library when the alarm sounded.', 'were reading', ['read', 'have read', 'are reading'], {
        'were reading': '"Were reading" is correct because it shows an ongoing action that was interrupted by the alarm.',
        'read': '"Read" is simple past; it does not show the reading was in progress when the alarm interrupted.',
        'have read': '"Have read" is present perfect; the sentence describes a past scene.',
        'are reading': '"Are reading" is present continuous; "when the alarm sounded" sets the scene in the past.',
      }],
      ['At 3 p.m. yesterday, my parents ___ groceries at the supermarket.', 'were buying', ['bought', 'have bought', 'are buying'], {
        'were buying': '"Were buying" is correct because "at 3 p.m. yesterday" shows a specific past time when the action was in progress.',
        'bought': '"Bought" is simple past; "at 3 p.m." shows the action was ongoing at that specific time.',
        'have bought': '"Have bought" is present perfect; the sentence places the action at a specific past time.',
        'are buying': '"Are buying" is present continuous; "yesterday" signals the action is in the past.',
      }],
      ['While the coach ___ the strategy, the team listened carefully.', 'was explaining', ['were explaining', 'has explained', 'is explaining'], {
        'was explaining': '"Was explaining" is correct because the explaining was in progress while the team listened.',
        'were explaining': '"Were" goes with plural subjects, but "the coach" is one person — use "was explaining".',
        'has explained': '"Has explained" is present perfect; the sentence describes simultaneous past actions.',
        'is explaining': '"Is explaining" is present continuous; "the team listened" signals a past context.',
      }],
      ['It ___ heavily when we boarded the bus this morning.', 'was raining', ['rained', 'has rained', 'is raining'], {
        'was raining': '"Was raining" is correct because the rain was already in progress when we boarded (a completed action).',
        'rained': '"Rained" is simple past; it does not show the rain was ongoing at the moment of boarding.',
        'has rained': '"Has rained" is present perfect; the sentence describes a past scene this morning.',
        'is raining': '"Is raining" is present continuous; "when we boarded" sets the scene in the past.',
      }],
      ['Sarah ___ a postcard to her cousin when the phone rang.', 'was writing', ['wrote', 'has written', 'is writing'], {
        'was writing': '"Was writing" is correct because the writing was in progress when the phone interrupted.',
        'wrote': '"Wrote" is simple past; it does not show the writing was ongoing when interrupted.',
        'has written': '"Has written" is present perfect; the sentence describes a past interruption.',
        'is writing': '"Is writing" is present continuous; "when the phone rang" sets the scene in the past.',
      }],
      ['The little kittens ___ in the warm sunshine when I found them.', 'were sleeping', ['slept', 'have slept', 'are sleeping'], {
        'were sleeping': '"Were sleeping" is correct because the kittens were already asleep when the speaker found them.',
        'slept': '"Slept" is simple past; it does not show the sleeping was in progress at the time of discovery.',
        'have slept': '"Have slept" is present perfect; the sentence describes a past scene.',
        'are sleeping': '"Are sleeping" is present continuous; "when I found them" sets the scene in the past.',
      }],
      ['While Father ___ the car, Mother prepared lunch.', 'was washing', ['were washing', 'has washed', 'is washing'], {
        'was washing': '"Was washing" is correct because the washing was in progress while Mother prepared lunch.',
        'were washing': '"Were" goes with plural subjects, but "Father" is one person — use "was washing".',
        'has washed': '"Has washed" is present perfect; the sentence describes simultaneous past actions.',
        'is washing': '"Is washing" is present continuous; "Mother prepared lunch" sets the scene in the past.',
      }],
      ['The boys ___ a ball in the courtyard when the teacher called them in.', 'were kicking', ['kicked', 'have kicked', 'are kicking'], {
        'were kicking': '"Were kicking" is correct because the kicking was in progress when the teacher interrupted.',
        'kicked': '"Kicked" is simple past; it does not show the action was ongoing when interrupted.',
        'have kicked': '"Have kicked" is present perfect; the sentence describes a past interruption.',
        'are kicking': '"Are kicking" is present continuous; "when the teacher called" sets the scene in the past.',
      }],
      ['My mother ___ laksa when the guests arrived early.', 'was preparing', ['prepared', 'has prepared', 'is preparing'], {
        'was preparing': '"Was preparing" is correct because the preparation was in progress when the guests arrived.',
        'prepared': '"Prepared" is simple past; it does not show the cooking was ongoing when the guests arrived.',
        'has prepared': '"Has prepared" is present perfect; the sentence describes a past interruption.',
        'is preparing': '"Is preparing" is present continuous; "when the guests arrived" sets the scene in the past.',
      }],
      ['The pupils ___ their projects while the principal observed the lesson.', 'were presenting', ['was presenting', 'have presented', 'are presenting'], {
        'were presenting': '"Were presenting" is correct because the presenting was in progress while the principal watched.',
        'was presenting': '"Was" goes with a singular subject, but "the pupils" is plural — use "were presenting".',
        'have presented': '"Have presented" is present perfect; the sentence describes simultaneous past actions.',
        'are presenting': '"Are presenting" is present continuous; "while the principal observed" sets the scene in the past.',
      }],
      ['It ___ lightly when we arrived at Bishan Park.', 'was drizzling', ['drizzled', 'has drizzled', 'is drizzling'], {
        'was drizzling': '"Was drizzling" is correct because the drizzle was already in progress when we arrived.',
        'drizzled': '"Drizzled" is simple past; it does not show the drizzle was ongoing at the moment of arrival.',
        'has drizzled': '"Has drizzled" is present perfect; the sentence describes a past scene.',
        'is drizzling': '"Is drizzling" is present continuous; "when we arrived" sets the scene in the past.',
      }],
      ['Priya ___ in her sketchbook when the lights suddenly went out.', 'was sketching', ['sketched', 'has sketched', 'is sketching'], {
        'was sketching': '"Was sketching" is correct because the sketching was in progress when the lights went out.',
        'sketched': '"Sketched" is simple past; it does not show the action was ongoing when interrupted.',
        'has sketched': '"Has sketched" is present perfect; the sentence describes a past interruption.',
        'is sketching': '"Is sketching" is present continuous; "when the lights went out" sets the scene in the past.',
      }],
      ['The vendors ___ their stalls when the security guard made his rounds.', 'were packing up', ['packed up', 'have packed up', 'are packing up'], {
        'were packing up': '"Were packing up" is correct because the packing was in progress during the security rounds.',
        'packed up': '"Packed up" is simple past; it does not show the action was ongoing during that time.',
        'have packed up': '"Have packed up" is present perfect; the sentence describes a simultaneous past scene.',
        'are packing up': '"Are packing up" is present continuous; "when the security guard made his rounds" sets the scene in the past.',
      }],
      ['He ___ along the park connector when he spotted a monitor lizard.', 'was cycling', ['cycled', 'has cycled', 'is cycling'], {
        'was cycling': '"Was cycling" is correct because the cycling was in progress when he spotted the lizard.',
        'cycled': '"Cycled" is simple past; it does not show the action was ongoing when he spotted the lizard.',
        'has cycled': '"Has cycled" is present perfect; the sentence describes a past interruption.',
        'is cycling': '"Is cycling" is present continuous; "when he spotted" sets the scene in the past.',
      }],
      ['The toddlers ___ while their parents attended the school briefing.', 'were napping', ['was napping', 'have napped', 'are napping'], {
        'were napping': '"Were napping" is correct because the napping was in progress while the parents attended.',
        'was napping': '"Was" goes with a singular subject, but "the toddlers" is plural — use "were napping".',
        'have napped': '"Have napped" is present perfect; the sentence describes simultaneous past actions.',
        'are napping': '"Are napping" is present continuous; "while their parents attended" sets the scene in the past.',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'past_continuous', q, choices: buildChoices(answer, ds), answer, explain: 'Past continuous (was/were + verb-ing) shows an action in progress at a past moment. It is often used with "when" (interrupted action) or "while" (simultaneous actions).', optionExplanations };
  },
  adjAdverbs(level, i) {
    const rows = [
      ['The speaker explained the rule ___.', 'clearly', ['clear', 'clearest', 'more clear'], {
        'clearly': '"Clearly" is correct because it is an adverb describing how the speaker explained — modifying the verb.',
        'clear': '"Clear" is an adjective used to describe a noun; here it must describe the verb "explained".',
        'clearest': '"Clearest" is a superlative adjective; an adverb is needed to describe how explaining was done.',
        'more clear': '"More clear" is a comparative adjective; an adverb is needed to describe the action.',
      }],
      ['After the race, the runners looked ___.', 'tired', ['tiredly', 'more tiredly', 'tiring'], {
        'tired': '"Tired" is correct because "looked" is a linking verb, and adjectives follow linking verbs to describe the subject.',
        'tiredly': '"Tiredly" is an adverb; after a linking verb like "looked", an adjective is needed.',
        'more tiredly': '"More tiredly" is an adverb; linking verbs require adjectives, not adverbs.',
        'tiring': '"Tiring" means causing tiredness in others; "tired" describes how the runners themselves felt.',
      }],
      ['Please answer the question ___.', 'politely', ['polite', 'politer', 'politeness'], {
        'politely': '"Politely" is correct because it is an adverb describing how to answer — modifying the verb.',
        'polite': '"Polite" is an adjective for describing a noun; here it must describe the verb "answer".',
        'politer': '"Politer" is a comparative adjective; an adverb is needed to describe the action.',
        'politeness': '"Politeness" is a noun, not an adverb or adjective.',
      }],
      ['The soup tastes ___.', 'delicious', ['deliciously', 'more deliciously', 'deliciousness'], {
        'delicious': '"Delicious" is correct because "tastes" is a linking verb, and adjectives follow linking verbs to describe the subject.',
        'deliciously': '"Deliciously" is an adverb; after a linking verb like "tastes", an adjective is needed.',
        'more deliciously': '"More deliciously" is an adverb; linking verbs require adjectives.',
        'deliciousness': '"Deliciousness" is a noun, not an adjective.',
      }],
      ['Aisha sings ___ in the school choir.', 'beautifully', ['beautiful', 'beautifuller', 'beautifulness'], {
        'beautifully': '"Beautifully" is correct because it is an adverb describing how Aisha sings — modifying the verb.',
        'beautiful': '"Beautiful" is an adjective for describing nouns; here it must describe the verb "sings".',
        'beautifuller': '"Beautifuller" is not a real word — "beautiful" has an irregular comparative: "more beautiful".',
        'beautifulness': '"Beautifulness" is not a standard noun; the adverb form "beautifully" is needed here.',
      }],
      ['The puppy seemed ___ after its long nap.', 'happy', ['happily', 'more happily', 'happiness'], {
        'happy': '"Happy" is correct because "seemed" is a linking verb, and adjectives follow linking verbs to describe the subject.',
        'happily': '"Happily" is an adverb; after a linking verb like "seemed", an adjective is needed.',
        'more happily': '"More happily" is an adverb; linking verbs require adjectives.',
        'happiness': '"Happiness" is a noun, not an adjective.',
      }],
      ['The chef chopped the vegetables ___ before adding them to the pot.', 'quickly', ['quick', 'quickest', 'more quick'], {
        'quickly': '"Quickly" is correct because it is an adverb describing how the chopping was done — modifying the verb.',
        'quick': '"Quick" is an adjective; here the word must describe the action of chopping.',
        'quickest': '"Quickest" is a superlative adjective; an adverb is needed to describe the action.',
        'more quick': '"More quick" is a comparative adjective; an adverb is needed to describe the verb.',
      }],
      ['The new perfume smells ___.', 'sweet', ['sweetly', 'more sweetly', 'sweetness'], {
        'sweet': '"Sweet" is correct because "smells" is a linking verb, and adjectives follow linking verbs to describe the subject.',
        'sweetly': '"Sweetly" is an adverb; after a linking verb like "smells", an adjective is needed.',
        'more sweetly': '"More sweetly" is an adverb; linking verbs require adjectives.',
        'sweetness': '"Sweetness" is a noun, not an adjective.',
      }],
      ['The driver took the corner ___ to avoid an accident.', 'carefully', ['careful', 'carefuler', 'carefulness'], {
        'carefully': '"Carefully" is correct because it is an adverb describing how the driver took the corner — modifying the verb.',
        'careful': '"Careful" is an adjective; here the word must describe the action of taking the corner.',
        'carefuler': '"Carefuler" is not a real word — the comparative of "careful" is "more careful".',
        'carefulness': '"Carefulness" is a noun, not an adverb.',
      }],
      ['The kitten felt ___ in its cosy basket.', 'safe', ['safely', 'more safely', 'safeness'], {
        'safe': '"Safe" is correct because "felt" is a linking verb, and adjectives follow linking verbs to describe the subject.',
        'safely': '"Safely" is an adverb; after a linking verb like "felt", an adjective is needed.',
        'more safely': '"More safely" is an adverb; linking verbs require adjectives.',
        'safeness': '"Safeness" is a noun, not an adjective.',
      }],
      ['Mrs Tan explained the question ___ so even the youngest pupils understood.', 'patiently', ['patient', 'patientness', 'more patient'], {
        'patiently': '"Patiently" is correct because it is an adverb describing how Mrs Tan explained — modifying the verb.',
        'patient': '"Patient" is an adjective for nouns; here the word must describe the action of explaining.',
        'patientness': '"Patientness" is not a standard word; the correct noun is "patience".',
        'more patient': '"More patient" is a comparative adjective; an adverb is needed to describe the verb.',
      }],
      ['The fresh fruit looked ___ on the breakfast tray.', 'appetising', ['appetisingly', 'more appetisingly', 'appetisement'], {
        'appetising': '"Appetising" is correct because "looked" is a linking verb, and adjectives follow linking verbs to describe the subject.',
        'appetisingly': '"Appetisingly" is an adverb; after a linking verb like "looked", an adjective is needed.',
        'more appetisingly': '"More appetisingly" is an adverb; linking verbs require adjectives.',
        'appetisement': '"Appetisement" is not a real word.',
      }],
      ['The lemonade tasted ___ on such a hot afternoon.', 'refreshing', ['refreshingly', 'refreshed', 'more refreshingly'], {
        'refreshing': '"Refreshing" is correct because "tasted" is a linking verb, and adjectives follow linking verbs to describe the subject.',
        'refreshingly': '"Refreshingly" is an adverb; after a linking verb like "tasted", an adjective is needed.',
        'refreshed': '"Refreshed" describes how people feel after drinking; "refreshing" describes the drink itself.',
        'more refreshingly': '"More refreshingly" is an adverb; linking verbs require adjectives.',
      }],
      ['The prefect spoke ___ into the microphone so the whole hall could hear.', 'clearly', ['clear', 'clearer', 'clearness'], {
        'clearly': '"Clearly" is correct because it is an adverb describing how the prefect spoke — modifying the verb.',
        'clear': '"Clear" is an adjective; here the word must describe the action of speaking.',
        'clearer': '"Clearer" is a comparative adjective; an adverb is needed to describe the verb.',
        'clearness': '"Clearness" is a noun, not an adverb.',
      }],
      ['After the long hike, every pupil felt ___.', 'exhausted', ['exhaustedly', 'more exhaustedly', 'exhaustion'], {
        'exhausted': '"Exhausted" is correct because "felt" is a linking verb, and adjectives follow linking verbs to describe the subject.',
        'exhaustedly': '"Exhaustedly" is not a standard adverb; after the linking verb "felt", an adjective is needed.',
        'more exhaustedly': '"More exhaustedly" is not standard; the linking verb requires an adjective.',
        'exhaustion': '"Exhaustion" is a noun, not an adjective.',
      }],
      ['She folded the origami crane ___ so that every crease was perfect.', 'neatly', ['neat', 'neater', 'neatness'], {
        'neatly': '"Neatly" is correct because it is an adverb describing how she folded — modifying the verb.',
        'neat': '"Neat" is an adjective; here the word must describe the action of folding.',
        'neater': '"Neater" is a comparative adjective; an adverb is needed to describe the verb.',
        'neatness': '"Neatness" is a noun, not an adverb.',
      }],
      ['The curry my aunt cooked smelled ___ when we opened the front door.', 'wonderful', ['wonderfully', 'more wonderfully', 'wonderfulness'], {
        'wonderful': '"Wonderful" is correct because "smelled" is a linking verb, and adjectives follow linking verbs to describe the subject.',
        'wonderfully': '"Wonderfully" is an adverb; after a linking verb like "smelled", an adjective is needed.',
        'more wonderfully': '"More wonderfully" is an adverb; linking verbs require adjectives.',
        'wonderfulness': '"Wonderfulness" is a noun, not an adjective.',
      }],
      ['The injured bird hopped ___ across the grass before flying away.', 'awkwardly', ['awkward', 'more awkward', 'awkwardness'], {
        'awkwardly': '"Awkwardly" is correct because it is an adverb describing how the bird hopped — modifying the verb.',
        'awkward': '"Awkward" is an adjective; here the word must describe the action of hopping.',
        'more awkward': '"More awkward" is a comparative adjective; an adverb is needed to describe the verb.',
        'awkwardness': '"Awkwardness" is a noun, not an adverb.',
      }],
      ['The water in the swimming pool felt ___ after the blazing afternoon sun.', 'cool', ['coolly', 'more coolly', 'coolness'], {
        'cool': '"Cool" is correct because "felt" is a linking verb, and adjectives follow linking verbs to describe the subject.',
        'coolly': '"Coolly" is an adverb meaning in a calm manner; after a linking verb like "felt", an adjective is needed.',
        'more coolly': '"More coolly" is an adverb; linking verbs require adjectives.',
        'coolness': '"Coolness" is a noun, not an adjective.',
      }],
      ['He answered every question on the quiz ___ and scored full marks.', 'correctly', ['correct', 'correcter', 'correctness'], {
        'correctly': '"Correctly" is correct because it is an adverb describing how he answered — modifying the verb.',
        'correct': '"Correct" is an adjective; here the word must describe the action of answering.',
        'correcter': '"Correcter" is not a standard word — the comparative of "correct" is "more correct".',
        'correctness': '"Correctness" is a noun, not an adverb.',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'adjective_adverb_choice', q, choices: buildChoices(answer, ds), answer, explain: 'Adjectives describe nouns and follow linking verbs (looks/feels/smells/tastes/seems). Adverbs describe verbs and often end in -ly. After "look/feel/smell/taste/seem", use an adjective.', optionExplanations };
  },
  auxiliaries(level, i) {
    const rows = [
      ['___ you finished your corrections yet?', 'Have', ['Do', 'Did', 'Are'], {
        'Have': '"Have" is correct because "yet" signals present perfect, and "you" takes "have".',
        'Do': '"Do" forms a simple present question; "yet" signals present perfect.',
        'Did': '"Did" forms a simple past question; "yet" signals present perfect.',
        'Are': '"Are" forms a present continuous question; "yet" with "finished" signals present perfect.',
      }],
      ['Why ___ the players so quiet today?', 'are', ['is', 'was', 'has'], {
        'are': '"Are" is correct because "the players" is plural and the sentence is in the present.',
        'is': '"Is" is for singular subjects; "the players" is plural.',
        'was': '"Was" is singular past tense; "today" signals the present.',
        'has': '"Has" forms present perfect; the sentence is a simple present question about a current state.',
      }],
      ['___ she submit the file yesterday?', 'Did', ['Does', 'Do', 'Has'], {
        'Did': '"Did" is correct because "yesterday" signals simple past, and "did" is used for all subjects in simple past questions.',
        'Does': '"Does" forms a simple present question; "yesterday" signals simple past.',
        'Do': '"Do" forms a simple present question; "yesterday" signals simple past.',
        'Has': '"Has" forms a present perfect question; "yesterday" pins the action to a specific past time.',
      }],
      ['How many chapters ___ you read so far?', 'have', ['has', 'had', 'are'], {
        'have': '"Have" is correct because "so far" signals present perfect, and "you" takes "have".',
        'has': '"Has" is for he/she/it; "you" always takes "have" in present perfect.',
        'had': '"Had" forms past perfect; "so far" signals an ongoing connection to the present.',
        'are': '"Are" forms a present continuous question; "so far" signals present perfect.',
      }],
      ['Where ___ you going after the assembly?', 'are', ['is', 'do', 'have'], {
        'are': '"Are" is correct because "going" signals present continuous, and "you" takes "are".',
        'is': '"Is" is for he/she/it in present continuous; "you" takes "are".',
        'do': '"Do" forms a simple present question; "going" signals present continuous.',
        'have': '"Have" forms a present perfect question; "going" signals present continuous.',
      }],
      ['___ the teacher already explained the new topic?', 'Has', ['Have', 'Did', 'Was'], {
        'Has': '"Has" is correct because "already" signals present perfect, and "the teacher" (he/she) takes "has".',
        'Have': '"Have" is for I/you/we/they; "the teacher" is singular third person.',
        'Did': '"Did" forms a simple past question; "already" here signals present perfect.',
        'Was': '"Was" forms a past continuous or past linking question; "already" with a past participle signals present perfect.',
      }],
      ['Why ___ Jenny crying when I saw her in the canteen?', 'was', ['is', 'has', 'did'], {
        'was': '"Was" is correct because "when I saw her" sets the scene in the past, and "crying" signals past continuous.',
        'is': '"Is" forms a present continuous question; "when I saw her" signals the past.',
        'has': '"Has" forms a present perfect question; the past continuous is needed for an action in progress when another happened.',
        'did': '"Did" forms a simple past question; "crying" requires the continuous form "was crying".',
      }],
      ['When ___ the exhibition open last weekend?', 'did', ['does', 'has', 'is'], {
        'did': '"Did" is correct because "last weekend" signals simple past.',
        'does': '"Does" forms a simple present question; "last weekend" signals simple past.',
        'has': '"Has" forms a present perfect question; "last weekend" pins the action to a specific past time.',
        'is': '"Is" forms a present continuous question; "last weekend" signals simple past.',
      }],
      ['___ your father reading the newspaper at the moment?', 'Is', ['Has', 'Did', 'Do'], {
        'Is': '"Is" is correct because "at the moment" signals present continuous, and "your father" (he) takes "is".',
        'Has': '"Has" forms a present perfect question; "at the moment" signals an ongoing present action.',
        'Did': '"Did" forms a simple past question; "at the moment" signals the present.',
        'Do': '"Do" forms a simple present question; "reading at the moment" requires present continuous.',
      }],
      ['How long ___ you been waiting for the bus today?', 'have', ['has', 'are', 'did'], {
        'have': '"Have" is correct because "how long…been" signals present perfect continuous, and "you" takes "have".',
        'has': '"Has" is for he/she/it; "you" always takes "have" in perfect tenses.',
        'are': '"Are" forms a present continuous question; "how long…been" signals present perfect continuous.',
        'did': '"Did" forms a simple past question; "how long…been" signals present perfect continuous.',
      }],
      ['___ they bring their swimming kit yesterday?', 'Did', ['Do', 'Have', 'Are'], {
        'Did': '"Did" is correct because "yesterday" signals simple past, and "did" is used for all subjects.',
        'Do': '"Do" forms a simple present question; "yesterday" signals simple past.',
        'Have': '"Have" forms a present perfect question; "yesterday" pins the action to a specific past time.',
        'Are': '"Are" forms a present continuous question; "yesterday" signals simple past.',
      }],
      ['What ___ the librarian say about the missing book?', 'did', ['does', 'is', 'has'], {
        'did': '"Did" is correct because the question is about something said in the past.',
        'does': '"Does" forms a simple present question; the question is about a past statement.',
        'is': '"Is" forms a present continuous or linking question; the question is about a past statement.',
        'has': '"Has" forms a present perfect question; the simple past "did" is needed for a specific past event.',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'aux_question_forms', q, choices: buildChoices(answer, ds), answer, explain: 'Match the auxiliary to the tense: Did (simple past), Do/Does (simple present), Is/Are/Was/Were (continuous), Have/Has/Had (perfect), Will (future). The auxiliary must also agree with the subject in number and person.', optionExplanations };
  },
  tenseAwareness(level, i) {
    const p3Rows = [
      ['She practises daily, so she usually ___ well in performances.', 'performs', ['performed', 'is performing', 'has performed'], {
        'performs': '"Performs" is correct because "usually" signals a present habit, so simple present is needed.',
        'performed': '"Performed" is simple past; "usually" points to a regular present habit, not a past event.',
        'is performing': '"Is performing" is for an action happening right now, not a regular habit.',
        'has performed': '"Has performed" shows a past action with a present result, but "usually" signals a routine habit.',
      }],
      ['Right now, my cousin ___ a documentary about marine animals.', 'is watching', ['watches', 'watched', 'will watch'], {
        'is watching': '"Is watching" is correct because "right now" signals an action happening at this very moment.',
        'watches': '"Watches" is simple present for habits; "right now" tells us the action is in progress.',
        'watched': '"Watched" is simple past; "right now" tells us the action is still happening.',
        'will watch': '"Will watch" is future tense; "right now" tells us the action is happening at this moment.',
      }],
      ['Last weekend, the team ___ in the pouring rain.', 'trained', ['trains', 'is training', 'has trained'], {
        'trained': '"Trained" is correct because "last weekend" is a past time marker for a completed action.',
        'trains': '"Trains" is simple present; "last weekend" tells us the action is already in the past.',
        'is training': '"Is training" is present continuous; "last weekend" tells us the action is done.',
        'has trained': '"Has trained" links a past action to the present, but "last weekend" pins it to a specific past time.',
      }],
      ['When the alarm rang, the children ___ in the corridor.', 'were playing', ['are playing', 'play', 'have played'], {
        'were playing': '"Were playing" is correct because it shows an action that was already in progress when another past event happened.',
        'are playing': '"Are playing" is present continuous; "when the alarm rang" sets the scene in the past.',
        'play': '"Play" is simple present; the sentence is set in the past with "when the alarm rang".',
        'have played': '"Have played" is present perfect, but the sentence describes a past scene set off by "when the alarm rang".',
      }],
      ['We ___ this museum twice, so the layout is familiar to us.', 'have visited', ['visited', 'were visiting', 'visit'], {
        'have visited': '"Have visited" is correct because "twice" counts past visits that still explain our familiarity now.',
        'visited': '"Visited" is simple past pinned to a specific time, but no specific time is given here — the focus is on present familiarity.',
        'were visiting': '"Were visiting" is past continuous for an action in progress, but the sentence counts completed visits.',
        'visit': '"Visit" is simple present for habits; the sentence talks about past experiences, not a current habit.',
      }],
      ['Every evening, Father ___ the dog at the park near our block.', 'walks', ['walked', 'is walking', 'will walk'], {
        'walks': '"Walks" is correct because "every evening" signals a regular habit in the simple present.',
        'walked': '"Walked" is simple past; "every evening" signals an ongoing present routine.',
        'is walking': '"Is walking" is for an action happening right now, not a regular evening routine.',
        'will walk': '"Will walk" is future tense; "every evening" points to an established present habit.',
      }],
      ['Tomorrow, our class ___ the science centre.', 'will visit', ['visiting', 'visited', 'has visited'], {
        'will visit': '"Will visit" is correct because "tomorrow" signals a future action.',
        'visiting': '"Visiting" alone cannot be the main verb — it needs a helper like "is".',
        'visited': '"Visited" is simple past; "tomorrow" tells us the action is in the future.',
        'has visited': '"Has visited" means it has already happened; "tomorrow" is still to come.',
      }],
      ['Look! Those sparrows ___ at the crumbs near the canteen.', 'are pecking', ['peck', 'pecked', 'have pecked'], {
        'are pecking': '"Are pecking" is correct because "Look!" signals an action happening at this very moment.',
        'peck': '"Peck" is simple present for habits; "Look!" tells us the action is in progress right now.',
        'pecked': '"Pecked" is simple past; "Look!" tells us the action is currently happening.',
        'have pecked': '"Have pecked" is present perfect for past actions with present results; "Look!" points to an ongoing action.',
      }],
      ['My little sister ___ her spelling list at the moment, so please keep quiet.', 'is reciting', ['recites', 'recited', 'will recite'], {
        'is reciting': '"Is reciting" is correct because "at the moment" signals an action in progress right now.',
        'recites': '"Recites" is simple present for habits; "at the moment" points to an action happening now.',
        'recited': '"Recited" is simple past; "at the moment" tells us the action is still going on.',
        'will recite': '"Will recite" is future tense; "at the moment" means the action has already begun.',
      }],
      ['Two years ago, our family ___ to a flat near the MRT station.', 'moved', ['moves', 'is moving', 'has moved'], {
        'moved': '"Moved" is correct because "two years ago" pins the action to a finished time in the past.',
        'moves': '"Moves" is simple present for habits; "two years ago" places the action in the past.',
        'is moving': '"Is moving" is present continuous; "two years ago" tells us the move is over.',
        'has moved': '"Has moved" is present perfect, which cannot be used with a finished past time like "two years ago".',
      }],
      ['The pupils ___ their books away when the visitor walked in.', 'were packing', ['pack', 'are packing', 'have packed'], {
        'were packing': '"Were packing" is correct because the packing was already in progress when the visitor walked in.',
        'pack': '"Pack" is simple present; "walked in" sets the scene in the past.',
        'are packing': '"Are packing" is present continuous; "walked in" sets the scene in the past.',
        'have packed': '"Have packed" is present perfect; both events here happened in the past.',
      }],
      ['My uncle ___ in that bakery since it opened five years ago.', 'has worked', ['works', 'worked', 'is working'], {
        'has worked': '"Has worked" is correct because "since it opened" links a past starting point to the present.',
        'works': '"Works" is simple present, but "since" needs a perfect tense to show the action began in the past and continues.',
        'worked': '"Worked" is simple past, which would mean he no longer works there — "since" shows it continues.',
        'is working': '"Is working" describes only right now; "since it opened" covers the whole period up to now.',
      }],
      ['Water ___ at one hundred degrees Celsius.', 'boils', ['boiled', 'is boiling', 'will boil'], {
        'boils': '"Boils" is correct because scientific facts always use the simple present.',
        'boiled': '"Boiled" is simple past; a scientific fact is always true, so simple present is needed.',
        'is boiling': '"Is boiling" describes water boiling right now, not a general fact.',
        'will boil': '"Will boil" is future tense; facts that are always true take the simple present.',
      }],
      ['Hurry! The bus ___ at the interchange in five minutes.', 'is arriving', ['arrived', 'arrives every day', 'has arrived'], {
        'is arriving': '"Is arriving" is correct because present continuous can describe a fixed arrangement in the near future.',
        'arrived': '"Arrived" is simple past; "in five minutes" points to the near future.',
        'arrives every day': '"Arrives every day" describes a general timetable habit, but the sentence is about this one arrival.',
        'has arrived': '"Has arrived" means the bus is already here, but "in five minutes" says it is still on the way.',
      }],
    ];
    const upperRows = [
      ['By the time we reached the hall, the programme ___.', 'had started', ['has started', 'was starting', 'starts'], {
        'had started': '"Had started" is correct because the programme beginning was earlier than our arrival in the past.',
        'has started': '"Has started" is present perfect; both events are in the past, so past perfect is needed.',
        'was starting': '"Was starting" is past continuous for an action in progress, but here the programme had already begun.',
        'starts': '"Starts" is simple present; the sentence describes two past events in sequence.',
      }],
      ['She practises daily, so she usually ___ well.', 'performs', ['performed', 'is performing', 'has performed'], {
        'performs': '"Performs" is correct because "usually" signals a present habit.',
        'performed': '"Performed" is simple past; "usually" points to a current routine.',
        'is performing': '"Is performing" is for an action happening right now, not a regular habit.',
        'has performed': '"Has performed" links a past action to now, but "usually" signals a routine habit.',
      }],
      ['We ___ for twenty minutes before the rain stopped.', 'had been waiting', ['have waited', 'are waiting', 'have been waiting'], {
        'had been waiting': '"Had been waiting" is correct because it shows an action that continued up to another past event.',
        'have waited': '"Have waited" is present perfect; the rain stopping is a finished past event.',
        'are waiting': '"Are waiting" is present continuous; the sentence describes a past scene before the rain stopped.',
        'have been waiting': '"Have been waiting" reaches up to now; the waiting ended in the past, when the rain stopped.',
      }],
      ['Next month, they ___ the same project for a year.', 'will have done', ['have done', 'did', 'do'], {
        'will have done': '"Will have done" is correct because "next month" is future, and the action will be completed by then.',
        'have done': '"Have done" is present perfect, not future perfect — "next month" places this in the future.',
        'did': '"Did" is simple past; "next month" tells us the event has not happened yet.',
        'do': '"Do" is simple present; "next month" requires a future form.',
      }],
      ["Whenever I visit Singapore, I always ___ at my grandmother's house.", 'stay', ['stayed', 'have stayed', 'will stay'], {
        'stay': '"Stay" is correct because "whenever" and "always" signal a recurring present habit.',
        'stayed': '"Stayed" is simple past; "whenever...always" signals an ongoing habit, not a single past event.',
        'have stayed': '"Have stayed" is present perfect for past experiences; "whenever...always" signals a current habit.',
        'will stay': '"Will stay" is future tense, but "whenever I visit" describes a current routine.',
      }],
      ['Right now, my cousin ___ a documentary about marine animals.', 'is watching', ['watches', 'watched', 'will watch'], {
        'is watching': '"Is watching" is correct because "right now" signals an action in progress at this moment.',
        'watches': '"Watches" is for habits; "right now" tells us the action is happening at this very moment.',
        'watched': '"Watched" is simple past; "right now" tells us the action is still ongoing.',
        'will watch': '"Will watch" is future; "right now" tells us the action is happening now.',
      }],
      ['By next Friday, the construction team ___ the new bridge.', 'will have finished', ['finished', 'has finished', 'will finish'], {
        'will have finished': '"Will have finished" is correct because "by next Friday" shows completion before a future deadline.',
        'finished': '"Finished" is simple past; "by next Friday" places the completion in the future.',
        'has finished': '"Has finished" is present perfect; "by next Friday" requires future perfect.',
        'will finish': '"Will finish" is simple future, but "by next Friday" signals completion before a deadline, needing future perfect.',
      }],
      ['Every morning before the bell rang, the children ___ in the courtyard.', 'gathered', ['gather', 'are gathering', 'have gathered'], {
        'gathered': '"Gathered" is correct because "before the bell rang" sets a past routine.',
        'gather': '"Gather" is simple present; the past time clause tells us to use past tense.',
        'are gathering': '"Are gathering" is present continuous; "before the bell rang" places this in the past.',
        'have gathered': '"Have gathered" is present perfect; the past time clause requires past tense.',
      }],
      ['Look! That little boy ___ his ice cream all over his shirt.', 'has spilled', ['spilled', 'spills', 'will spill'], {
        'has spilled': '"Has spilled" is correct because the spill just happened and we can still see the result now.',
        'spilled': '"Spilled" is simple past pinned to a specific moment, but "Look!" suggests the result is visible right now.',
        'spills': '"Spills" is simple present for habits; "Look!" points to a just-completed action with a visible result.',
        'will spill': '"Will spill" is future; "Look!" tells us the action has already happened.',
      }],
      ['When I called Sarah last night, she ___ a long bath.', 'was taking', ['took', 'has taken', 'takes'], {
        'was taking': '"Was taking" is correct because the bath was already in progress when the phone call interrupted.',
        'took': '"Took" is simple past, but it does not show that the bath was ongoing when the call happened.',
        'has taken': '"Has taken" is present perfect; the sentence is set entirely in the past.',
        'takes': '"Takes" is simple present; "last night" tells us both events are in the past.',
      }],
      ['By the time you arrive, I ___ dinner already.', 'will have cooked', ['cooked', 'cook', 'have cooked'], {
        'will have cooked': '"Will have cooked" is correct because "by the time you arrive" shows the cooking will be done before a future event.',
        'cooked': '"Cooked" is simple past; "by the time you arrive" is a future event.',
        'cook': '"Cook" is simple present; "by the time you arrive" requires a future perfect form.',
        'have cooked': '"Have cooked" is present perfect; "by the time you arrive" places this completion in the future.',
      }],
      ['Father ___ to work by train every day for the past ten years.', 'has been going', ['goes', 'went', 'is going'], {
        'has been going': '"Has been going" is correct because the action started in the past and is still continuing now.',
        'goes': '"Goes" is simple present for habits, but "for the past ten years" shows the action has been ongoing since the past.',
        'went': '"Went" is simple past for a completed action, but Father still takes the train, so the action is ongoing.',
        'is going': '"Is going" is present continuous for right now, but "for the past ten years" shows a long ongoing action.',
      }],
    ];
    const rows = level === 'P3' ? p3Rows : upperRows;
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'tense_selection', q, choices: buildChoices(answer, ds), answer, explain: 'Look for time signals: right now/at this moment = present continuous; yesterday/last week = simple past; every day/usually = simple present; when X happened, Y was happening = past continuous; since/already/just = present perfect; by the time/before = past perfect.',
      optionExplanations };
  },
  pastPerfect(level, i) {
    const rows = [
      ['The train had left before we ___ the station.', 'reached', ['reach', 'have reached', 'are reaching'], {
        'reached': '"Reached" is correct because it is the second past action — the train left first, then we arrived.',
        'reach': '"Reach" is base form present; the sentence describes two past events in sequence.',
        'have reached': '"Have reached" is present perfect; both events are in the past, so simple past is needed here.',
        'are reaching': '"Are reaching" is present continuous; the sentence is set entirely in the past.',
      }],
      ['She ___ her notes before the quiz began.', 'had revised', ['has revised', 'revises', 'was revising'], {
        'had revised': '"Had revised" is correct because revising was completed before the quiz began. ("She revised her notes before the quiz began" is also correct English.)',
        'has revised': '"Has revised" is present perfect; both events are in the past.',
        'revises': '"Revises" is simple present; "the quiz began" sets the scene in the past.',
        'was revising': '"Was revising" shows ongoing action; "before the quiz began" suggests the revision was completed first.',
      }],
      ['By 6 p.m., they ___ all the banners.', 'had hung', ['have hung', 'hung', 'were hanging'], {
        'had hung': '"Had hung" is correct because "by 6 p.m." is a past deadline — the action was completed before that point.',
        'have hung': '"Have hung" is present perfect; "by 6 p.m." refers to a past deadline.',
        'hung': '"Hung" is simple past; "by 6 p.m." signals completion before a past deadline, needing past perfect.',
        'were hanging': '"Were hanging" shows an action in progress; "by 6 p.m." suggests completion before that time.',
      }],
      ['He was hungry because he ___ breakfast.', 'had skipped', ['has skipped', 'skips', 'is skipping'], {
        'had skipped': '"Had skipped" is correct because skipping breakfast happened before the past state of being hungry.',
        'has skipped': '"Has skipped" is present perfect; both events are in the past.',
        'skips': '"Skips" is simple present; "he was hungry" sets the scene in the past.',
        'is skipping': '"Is skipping" is present continuous; the sentence is set entirely in the past.',
      }],
      ['When I switched on the television, the news ___ already.', 'had ended', ['has ended', 'ended', 'was ending'], {
        'had ended': '"Had ended" is correct because the news ending happened before the past action of switching on the TV.',
        'has ended': '"Has ended" is present perfect; both events are in the past.',
        'ended': '"Ended" is simple past; "had ended" is needed to show the ending happened before switching on the TV.',
        'was ending': '"Was ending" shows an action in progress; "already" suggests the ending was complete by then.',
      }],
      ['The audience ___ when the play finally began at 8 p.m.', 'had been waiting', ['has been waiting', 'waited', 'is waiting'], {
        'had been waiting': '"Had been waiting" is correct because it shows ongoing action before the past event of the play beginning.',
        'has been waiting': '"Has been waiting" is present perfect continuous; both events are in the past.',
        'waited': '"Waited" is simple past; it does not show the duration of waiting before the play began.',
        'is waiting': '"Is waiting" is present continuous; "when the play finally began" sets the scene in the past.',
      }],
      ['By the time the fire engines arrived, neighbours ___ the small fire.', 'had put out', ['have put out', 'put out', 'were putting out'], {
        'had put out': '"Had put out" is correct because the neighbours extinguished the fire before the fire engines arrived.',
        'have put out': '"Have put out" is present perfect; both events are in the past.',
        'put out': '"Put out" is simple past; "had put out" is needed to show the action happened before the fire engines arrived.',
        'were putting out': '"Were putting out" shows action in progress; the past perfect shows it was already done by then.',
      }],
      ['Lin felt embarrassed because she ___ the wrong jersey to the match.', 'had brought', ['has brought', 'brought', 'is bringing'], {
        'had brought': '"Had brought" is correct because the wrong jersey was brought before the past state of feeling embarrassed.',
        'has brought': '"Has brought" is present perfect; both events are in the past.',
        'brought': '"Brought" is simple past; "had brought" is needed to show the earlier past cause.',
        'is bringing': '"Is bringing" is present continuous; the sentence is set entirely in the past.',
      }],
      ['We ___ for the keys for an hour when Father finally found them in the car.', 'had searched', ['have searched', 'searched', 'are searching'], {
        'had searched': '"Had searched" is correct because the searching was ongoing for an hour before the past event of Father finding the keys.',
        'have searched': '"Have searched" is present perfect; both events are in the past.',
        'searched': '"Searched" is simple past; it does not show the one-hour duration before Father found them.',
        'are searching': '"Are searching" is present continuous; the sentence is set entirely in the past.',
      }],
      ['The dog wagged its tail because it ___ its owner from a distance.', 'had spotted', ['has spotted', 'spots', 'is spotting'], {
        'had spotted': '"Had spotted" is correct because spotting the owner happened before the past action of wagging the tail.',
        'has spotted': '"Has spotted" is present perfect; both events are in the past.',
        'spots': '"Spots" is simple present; the sentence is set in the past.',
        'is spotting': '"Is spotting" is present continuous; the sentence is set entirely in the past.',
      }],
      ['The shop assistant explained that the last set ___ minutes earlier.', 'had been sold', ['has been sold', 'was sold', 'is being sold'], {
        'had been sold': '"Had been sold" is correct because the selling happened before the past action of explaining.',
        'has been sold': '"Has been sold" is present perfect passive; both events are in the past.',
        'was sold': '"Was sold" is simple past passive; "had been sold" is needed to show it happened before the explanation.',
        'is being sold': '"Is being sold" is present continuous passive; the sentence is set entirely in the past.',
      }],
      ['Once the storm ___, we went outside to check the garden.', 'had passed', ['has passed', 'passes', 'is passing'], {
        'had passed': '"Had passed" is correct because the storm ending is the earlier past event before we went outside. ("Once the storm passed" is also correct English.)',
        'has passed': '"Has passed" is present perfect; both events are in the past.',
        'passes': '"Passes" is simple present; "we went outside" sets the scene in the past.',
        'is passing': '"Is passing" is present continuous; the sentence is set entirely in the past.',
      }],
      ['By the time we got to the stall, the char kway teow ___ out.', 'had sold', ['has sold', 'sold', 'was selling'], {
        'had sold': '"Had sold out" is correct because selling out happened before the past event of us arriving.',
        'has sold': '"Has sold" is present perfect; both events are in the past.',
        'sold': '"Sold" is simple past; "had sold" is needed to show it happened before we arrived.',
        'was selling': '"Was selling" shows an action in progress; the past perfect shows the selling was already done.',
      }],
      ['She was nervous because she ___ in front of such a large audience before.', 'had never performed', ['has never performed', 'never performed', 'was never performing'], {
        'had never performed': '"Had never performed" is correct because the lack of experience is the earlier past cause of her nervousness.',
        'has never performed': '"Has never performed" is present perfect; both events are in the past.',
        'never performed': '"Never performed" is simple past without "had"; the past perfect is needed for the earlier past event.',
        'was never performing': '"Was never performing" is past continuous; the past perfect is needed to show she had no prior experience.',
      }],
      ['When Father came home, we ___ already washed the dishes after dinner.', 'had', ['have', 'has', 'were'], {
        'had': '"Had" is correct because "had already washed" (past perfect) shows the washing happened before Father came home.',
        'have': '"Have" makes the present perfect; both events are in the past, so "had" is needed.',
        'has': '"Has" is singular present perfect; the subject is "we" and both events are in the past.',
        'were': '"Were" would need an -ing verb, and "already" shows the dishes were finished, not in progress.',
      }],
      ['The teacher noticed that someone ___ all the art supplies from the cupboard.', 'had taken', ['has taken', 'took', 'was taking'], {
        'had taken': '"Had taken" is correct because removing the supplies happened before the past event of the teacher noticing.',
        'has taken': '"Has taken" is present perfect; both events are in the past.',
        'took': '"Took" is simple past; "had taken" is needed to show the earlier past action.',
        'was taking': '"Was taking" shows action in progress; the past perfect shows the taking was already done.',
      }],
      ['After the pupils ___ their essays, the teacher collected the booklets.', 'had completed', ['have completed', 'complete', 'are completing'], {
        'had completed': '"Had completed" is correct because completing the essays is the earlier past action before the teacher collected them. ("After the pupils completed" is also correct English.)',
        'have completed': '"Have completed" is present perfect; both events are in the past.',
        'complete': '"Complete" is simple present; "the teacher collected" sets the scene in the past.',
        'are completing': '"Are completing" is present continuous; the sentence is set entirely in the past.',
      }],
      ['He could not board the bus because he ___ his EZ-Link card at home.', 'had left', ['has left', 'left', 'is leaving'], {
        'had left': '"Had left" is correct because forgetting the card happened before the past state of being unable to board.',
        'has left': '"Has left" is present perfect; both events are in the past.',
        'left': '"Left" is simple past; "had left" is needed to show the earlier past cause.',
        'is leaving': '"Is leaving" is present continuous; the sentence is set entirely in the past.',
      }],
      ['By the time the guests arrived, Grandma ___ enough curry puffs for everyone.', 'had prepared', ['has prepared', 'prepared', 'was preparing'], {
        'had prepared': '"Had prepared" is correct because the preparation was completed before the past event of the guests arriving.',
        'has prepared': '"Has prepared" is present perfect; both events are in the past.',
        'prepared': '"Prepared" is simple past; "had prepared" is needed to show completion before the guests arrived.',
        'was preparing': '"Was preparing" shows action in progress; the past perfect shows the preparation was already done.',
      }],
      ['The referee blew the whistle because a player ___ the boundary line.', 'had crossed', ['has crossed', 'crossed', 'is crossing'], {
        'had crossed': '"Had crossed" is correct because crossing the line is the earlier past cause of the referee blowing the whistle.',
        'has crossed': '"Has crossed" is present perfect; both events are in the past.',
        'crossed': '"Crossed" is simple past; "had crossed" is needed to show the earlier past cause.',
        'is crossing': '"Is crossing" is present continuous; the sentence is set entirely in the past.',
      }],
      ['Rina was very hungry at lunch. She realised she ___ her breakfast by mistake that morning.', 'had skipped', ['has skipped', 'skipped', 'was skipping'], {
        'had skipped': '"Had skipped" is correct because skipping breakfast happened before the past state of being hungry.',
        'has skipped': '"Has skipped" is present perfect; both events are in the past.',
        'skipped': '"Skipped" is simple past; "had skipped" is needed to show the earlier past cause of hunger.',
        'was skipping': '"Was skipping" shows action in progress; the past perfect shows a completed action.',
      }],
      ['Wei could not find his calculator during the test. He thought he ___ it at home.', 'had left', ['has left', 'left', 'is leaving'], {
        'had left': '"Had left" is correct because leaving the calculator happened before the past state of not finding it.',
        'has left': '"Has left" is present perfect; both events are in the past.',
        'left': '"Left" is simple past; "had left" is needed to show the earlier past cause.',
        'is leaving': '"Is leaving" is present continuous; the sentence is set entirely in the past.',
      }],
      ['Priya smiled when she saw her results. She ___ worked harder than ever before that term.', 'had', ['has', 'have', 'was'], {
        'had': '"Had" is correct because "had worked harder" forms the past perfect — the working happened before the past event of seeing results.',
        'has': '"Has" forms present perfect; both events are in the past.',
        'have': '"Have" forms present perfect and is for I/you/we/they; "she" takes "has" or "had".',
        'was': '"Was" forms past continuous; "worked" is a past participle needing "had" for past perfect.',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'past_perfect_sequence', q, choices: buildChoices(answer, ds), answer, explain: 'Past perfect (had + past participle) shows the earlier of two past events. Look for "by the time", "before", "when", "after", and "because" as clues to sequence.', optionExplanations };
  },
  perfectContinuousTenses(level, i) {
    const rows = [
      ['By noon, we ___ for two hours.', 'had been practising', ['have practised', 'practised', 'are practising'], {
        'had been practising': '"Had been practising" is correct because "by noon" shows a past deadline, and the action was ongoing up to that point — past perfect continuous.',
        'have practised': '"Have practised" is present perfect; "by noon" with a past reference needs past perfect continuous.',
        'practised': '"Practised" is simple past; it does not show the two-hour duration leading up to noon.',
        'are practising': '"Are practising" is present continuous; the sentence describes a past scene at noon.',
      }],
      ['She looks tired because she ___ non-stop since dawn.', 'has been working', ['worked', 'had worked', 'was working'], {
        'has been working': '"Has been working" is correct because "since dawn" shows an action that started in the past and is still continuing now.',
        'worked': '"Worked" is simple past; "since dawn" shows the action is still ongoing.',
        'had worked': '"Had worked" is past perfect; the tiredness exists now, so present perfect continuous is needed.',
        'was working': '"Was working" is past continuous; "since dawn" shows an action still continuing to the present.',
      }],
      ['They ___ in this neighbourhood for ten years now.', 'have been living', ['lived', 'had lived', 'are living'], {
        'have been living': '"Have been living" is correct because "for ten years" shows an action that started in the past and continues now.',
        'lived': '"Lived" is simple past for a completed action; "for ten years" shows they still live there.',
        'had lived': '"Had lived" is past perfect for something before another past event; they still live there now.',
        'are living': '"Are living" is present continuous; "for ten years" shows ongoing duration needing perfect continuous.',
      }],
      ['By next week, he ___ at this task for a month.', 'will have been working', ['has worked', 'worked', 'is working'], {
        'will have been working': '"Will have been working" is correct because "by next week" is a future deadline, and the action spans a month — future perfect continuous.',
        'has worked': '"Has worked" is present perfect; "by next week" places the completion in the future.',
        'worked': '"Worked" is simple past; "by next week" is a future reference.',
        'is working': '"Is working" is present continuous; "by next week" signals a future perfect duration.',
      }],
      ['I ___ the same novel for three days because it is so long.', 'have been reading', ['read', 'had read', 'was reading'], {
        'have been reading': '"Have been reading" is correct because "for three days" shows an action that started in the past and is still ongoing.',
        'read': '"Read" is simple past; "for three days" shows the reading is still in progress.',
        'had read': '"Had read" is past perfect; the reading is still continuing now.',
        'was reading': '"Was reading" is past continuous; "for three days" shows ongoing duration to the present.',
      }],
      ['The children ___ in the rain for an hour before their mother called them in.', 'had been playing', ['have been playing', 'has been playing', 'are playing'], {
        'had been playing': '"Had been playing" is correct because the playing was ongoing for an hour before the past event of the mother calling them.',
        'have been playing': '"Have been playing" reaches up to now; the playing ended in the past, when their mother called.',
        'has been playing': '"Has" goes with a singular subject, and the playing ended in the past anyway.',
        'are playing': '"Are playing" is present continuous; the sentence describes a past scene.',
      }],
      ['By the time the concert ends tonight, the band ___ for nearly four hours.', 'will have been performing', ['has performed', 'performed', 'will perform'], {
        'will have been performing': '"Will have been performing" is correct because "by the time the concert ends" is a future point, and the performance spans four hours — future perfect continuous.',
        'has performed': '"Has performed" is present perfect; the concert is in the future.',
        'performed': '"Performed" is simple past; "by the time the concert ends tonight" is in the future.',
        'will perform': '"Will perform" is simple future; it does not show the four-hour duration.',
      }],
      ['Mei ___ piano lessons since she was six years old.', 'has been taking', ['took', 'had taken', 'will take'], {
        'has been taking': '"Has been taking" is correct because "since she was six" shows an action that started in the past and is still continuing.',
        'took': '"Took" is simple past for a completed action; "since she was six" shows she still takes lessons.',
        'had taken': '"Had taken" is past perfect; Mei still takes lessons now.',
        'will take': '"Will take" is future; "since she was six" shows the action has already been ongoing.',
      }],
      ['When Mother finally came home, the dog ___ at the door for ages.', 'had been waiting', ['has been waiting', 'waited', 'is waiting'], {
        'had been waiting': '"Had been waiting" is correct because the waiting was ongoing for a long time before the past event of Mother coming home.',
        'has been waiting': '"Has been waiting" is present perfect continuous; both events are in the past.',
        'waited': '"Waited" is simple past; it does not show the duration of waiting before Mother arrived.',
        'is waiting': '"Is waiting" is present continuous; "when Mother finally came home" sets the scene in the past.',
      }],
      ['Our class ___ for the field trip ever since the term began.', 'has been preparing', ['prepared', 'had prepared', 'is preparing'], {
        'has been preparing': '"Has been preparing" is correct because "ever since the term began" shows an action ongoing from the past to the present.',
        'prepared': '"Prepared" is simple past for a completed action; "ever since" shows the preparation is still continuing.',
        'had prepared': '"Had prepared" is past perfect; the preparation is still ongoing now.',
        'is preparing': '"Is preparing" is present continuous; "ever since the term began" shows duration needing perfect continuous.',
      }],
      ['The rain ___ steadily for two days now, and the field is flooded.', 'has been falling', ['fell', 'had fallen', 'falls'], {
        'has been falling': '"Has been falling" is correct because "for two days now" shows ongoing duration from the past to the present.',
        'fell': '"Fell" is simple past; "now" shows the rain is still falling.',
        'had fallen': '"Had fallen" is past perfect; "now" shows the rain is still falling at the present moment.',
        'falls': '"Falls" is simple present for habits; "for two days" shows duration needing perfect continuous.',
      }],
      ['By the end of this month, she ___ in the gym every weekend for half a year.', 'will have been training', ['has trained', 'is training', 'trains'], {
        'will have been training': '"Will have been training" is correct because "by the end of this month" is a future deadline, and the training spans six months — future perfect continuous.',
        'has trained': '"Has trained" is present perfect; "by the end of this month" places the completion in the future.',
        'is training': '"Is training" is present continuous; it does not show the six-month duration up to a future point.',
        'trains': '"Trains" is simple present for habits; the sentence describes a span of time up to a future deadline.',
      }],
      ['The construction workers ___ on the MRT extension for over three years.', 'have been working', ['worked', 'had worked', 'are working'], {
        'have been working': '"Have been working" is correct because "for over three years" shows an action that started in the past and is still ongoing.',
        'worked': '"Worked" is simple past for a completed action; the work is still ongoing.',
        'had worked': '"Had worked" is past perfect; the work is still in progress now.',
        'are working': '"Are working" is present continuous; "for over three years" shows duration needing perfect continuous.',
      }],
      ['By the time the match ends tonight, both teams ___ for more than ninety minutes.', 'will have been playing', ['have played', 'played', 'will play'], {
        'will have been playing': '"Will have been playing" is correct because "by the time the match ends tonight" is a future point, and the play spans ninety minutes — future perfect continuous.',
        'have played': '"Have played" is present perfect; the match ending is in the future.',
        'played': '"Played" is simple past; the match is happening in the future.',
        'will play': '"Will play" is simple future; it does not show the ninety-minute duration.',
      }],
      ['She ___ Mandarin at the community centre since Primary Three.', 'has been learning', ['learned', 'had learned', 'will learn'], {
        'has been learning': '"Has been learning" is correct because "since Primary Three" shows an action ongoing from the past to the present.',
        'learned': '"Learned" is simple past for a completed action; "since" shows she still learns Mandarin.',
        'had learned': '"Had learned" is past perfect; the learning is still continuing now.',
        'will learn': '"Will learn" is future; "since Primary Three" shows the action has already been ongoing.',
      }],
      ['When the bell finally rang, the pupils ___ the same maths problem for forty minutes.', 'had been solving', ['have been solving', 'solved', 'are solving'], {
        'had been solving': '"Had been solving" is correct because the solving was ongoing for forty minutes before the past event of the bell ringing.',
        'have been solving': '"Have been solving" is present perfect continuous; both events are in the past.',
        'solved': '"Solved" is simple past; it does not show the forty-minute duration before the bell rang.',
        'are solving': '"Are solving" is present continuous; "when the bell finally rang" sets the scene in the past.',
      }],
      ['I feel dizzy because I ___ in the sun for too long without water.', 'have been standing', ['stood', 'had stood', 'am standing'], {
        'have been standing': '"Have been standing" is correct because "for too long" shows ongoing action that explains the present dizziness.',
        'stood': '"Stood" is simple past; the standing is still ongoing and causes current dizziness.',
        'had stood': '"Had stood" is past perfect; the dizziness exists now, so present perfect continuous is needed.',
        'am standing': '"Am standing" is present continuous; "for too long" shows duration needing perfect continuous.',
      }],
      ['By his next birthday, he ___ the violin for a full decade.', 'will have been playing', ['has played', 'is playing', 'will play'], {
        'will have been playing': '"Will have been playing" is correct because "by his next birthday" is a future deadline, and playing the violin spans ten years — future perfect continuous.',
        'has played': '"Has played" is present perfect; "by his next birthday" places the completion in the future.',
        'is playing': '"Is playing" is present continuous; the sentence describes a ten-year span up to a future point.',
        'will play': '"Will play" is simple future; it does not show the ten-year duration.',
      }],
      ['The volunteers ___ meals for the elderly residents since early this morning.', 'have been preparing', ['prepared', 'had prepared', 'were preparing'], {
        'have been preparing': '"Have been preparing" is correct because "since early this morning" shows an action ongoing from the past to the present.',
        'prepared': '"Prepared" is simple past; "since this morning" shows the preparation is still in progress.',
        'had prepared': '"Had prepared" is past perfect; the preparation is still continuing now.',
        'were preparing': '"Were preparing" is past continuous for a specific past moment; "since this morning" shows ongoing duration to the present.',
      }],
      ['When Mum checked on us at midnight, we ___ the same board game for hours.', 'had been playing', ['have been playing', 'played', 'were playing'], {
        'had been playing': '"Had been playing" is correct because the game was ongoing for hours before the past event of Mum checking.',
        'have been playing': '"Have been playing" is present perfect continuous; both events are in the past.',
        'played': '"Played" is simple past; it does not show the hours of play before Mum arrived.',
        'were playing': '"Were playing" is past continuous; it does not show the extended duration before the past event.',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'perfect_continuous', q, choices: buildChoices(answer, ds), answer, explain: 'Perfect continuous tenses show duration. Present: has/have been + verb-ing (for/since). Past: had been + verb-ing (before a past event). Future: will have been + verb-ing (by a future point).', optionExplanations };
  },
  conditionals(level, i) {
    const rows = [
      ['If you heat ice, it ___ into water.', 'melts', ['melted', 'would melt', 'has melted'], {
        'melts': '"Melts" is correct because this is a zero conditional — a scientific fact, using simple present in both clauses.',
        'melted': '"Melted" is simple past; facts and natural laws use simple present in zero conditionals.',
        'would melt': '"Would melt" belongs with an imagined "if" clause in the past tense ("If you heated ice…"); here the "if" clause is present.',
        'has melted': '"Has melted" is present perfect, which does not fit a general scientific truth.',
      }],
      ['If it rains this afternoon, we ___ indoors.', 'will stay', ['stayed', 'stay', 'have stayed'], {
        'will stay': '"Will stay" is correct because this is a first conditional — a real possibility in the future.',
        'stayed': '"Stayed" is simple past; the consequence of future rain should use "will + verb".',
        'stay': '"Stay" alone fits zero conditionals (facts), but this is a likely future scenario needing "will".',
        'have stayed': '"Have stayed" is present perfect, which does not fit a future consequence.',
      }],
      ['If she had left earlier, she ___ the bus.', 'would have caught', ['catches', 'will catch', 'has caught'], {
        'would have caught': '"Would have caught" is correct because this is a third conditional — an impossible past situation.',
        'catches': '"Catches" is simple present; the third conditional needs "would have + past participle".',
        'will catch': '"Will catch" is future; the third conditional is about an impossible past, not the future.',
        'has caught': '"Has caught" is present perfect; the third conditional needs "would have + past participle".',
      }],
      ['If I were class chairperson, I ___ clearer notices.', 'would write', ['write', 'wrote', 'will write'], {
        'would write': '"Would write" is correct because this is a second conditional — an imaginary present situation.',
        'write': '"Write" alone fits zero conditionals (facts), but this imaginary scenario needs "would + verb".',
        'wrote': '"Wrote" is simple past; the second conditional result clause needs "would + base verb".',
        'will write': '"Will write" is first conditional for real future possibilities; "if I were" signals an imaginary scenario.',
      }],
      ['If plants do not get sunlight, they ___ poorly.', 'grow', ['grew', 'would grow', 'have grown'], {
        'grow': '"Grow" is correct because this is a zero conditional — a general truth about nature.',
        'grew': '"Grew" is simple past; zero conditionals use simple present for timeless facts.',
        'would grow': '"Would grow" belongs with an imagined "if" clause in the past tense ("If plants did not get…"); here the "if" clause is present.',
        'have grown': '"Have grown" is present perfect, which does not fit a general scientific truth.',
      }],
      ['If we finish the exam early, we ___ at our answers carefully.', 'will look', ['looked', 'look', 'have looked'], {
        'will look': '"Will look" is correct because this is a first conditional — a real possibility in the near future.',
        'looked': '"Looked" is simple past; the first conditional result clause needs "will + base verb".',
        'look': '"Look" alone fits zero conditionals (facts), but this realistic scenario needs "will".',
        'have looked': '"Have looked" is present perfect, which does not fit a future consequence.',
      }],
      ['If Tom had remembered the umbrella, he ___ wet on the way home.', 'would not have got', ['will not get', 'does not get', 'has not got'], {
        'would not have got': '"Would not have got" is correct because this is a third conditional — an impossible past regret.',
        'will not get': '"Will not get" is future; the third conditional is about an impossible past scenario.',
        'does not get': '"Does not get" is simple present; the third conditional needs "would not have + past participle".',
        'has not got': '"Has not got" is present perfect; the third conditional needs "would not have + past participle".',
      }],
      ['If I ___ a superpower, I would choose the ability to fly.', 'had', ['have', 'will have', 'will had'], {
        'had': '"Had" is correct because this is a second conditional if-clause — an imaginary present wish.',
        'have': '"Have" is simple present, but "I would choose" in the result clause signals an imaginary scenario needing "had".',
        'will have': '"Will have" is future; the second conditional if-clause uses simple past (had) for imaginary situations.',
        'will had': '"Will had" is not a valid verb form in English.',
      }],
      ['Water boils at 100°C if you ___ it long enough.', 'heat', ['heated', 'will heat', 'have heated'], {
        'heat': '"Heat" is correct because this is a zero conditional — a scientific fact using simple present.',
        'heated': '"Heated" is simple past; zero conditionals use simple present for timeless facts.',
        'will heat': '"Will heat" is first conditional for future possibilities; this is a fixed scientific truth.',
        'have heated': '"Have heated" is present perfect, which does not fit a general scientific truth.',
      }],
      ['If the band practises every weekend, they ___ steady progress.', 'will make', ['made', 'would make', 'have made'], {
        'will make': '"Will make" is correct because this is a first conditional — a real future outcome if the condition is met.',
        'made': '"Made" is simple past; the first conditional result clause needs "will + base verb".',
        'would make': '"Would make" belongs with an imagined "if" clause in the past tense ("If the band practised…"); here the "if" clause is present.',
        'have made': '"Have made" is present perfect, which does not fit a future consequence.',
      }],
      ['If we had not missed the train, we ___ the concert.', 'would have caught', ['will catch', 'catch', 'are catching'], {
        'would have caught': '"Would have caught" is correct because this is a third conditional — an impossible past situation.',
        'will catch': '"Will catch" is future; the third conditional is about a past impossibility.',
        'catch': '"Catch" is simple present; the third conditional needs "would have + past participle".',
        'are catching': '"Are catching" is present continuous; the third conditional is about a past regret.',
      }],
      ['If our teacher ___ here today, she would explain the homework.', 'were', ['is', 'will be', 'has been'], {
        'were': '"Were" is correct because this is a second conditional — an imaginary present situation (she is not here).',
        'is': '"Is" is simple present; "she would explain" in the result clause signals an imaginary scenario needing "were".',
        'will be': '"Will be" is future; the second conditional if-clause uses "were" for imaginary present situations.',
        'has been': '"Has been" is present perfect; the second conditional if-clause needs "were".',
      }],
      ['If metal gets wet, it ___ to rust over time.', 'starts', ['started', 'would start', 'has started'], {
        'starts': '"Starts" is correct because this is a zero conditional — a general truth about metal.',
        'started': '"Started" is simple past; zero conditionals use simple present for timeless facts.',
        'would start': '"Would start" belongs with an imagined "if" clause in the past tense ("If metal got wet…"); here the "if" clause is present.',
        'has started': '"Has started" is present perfect, which does not fit a general scientific truth.',
      }],
      ['If I study hard this term, I ___ my grade in Mathematics.', 'will improve', ['improve', 'improved', 'have improved'], {
        'will improve': '"Will improve" is correct because this is a first conditional — a real and likely future outcome.',
        'improve': '"Improve" alone fits zero conditionals (facts), but this realistic future goal needs "will".',
        'improved': '"Improved" is simple past; the first conditional result clause needs "will + base verb".',
        'have improved': '"Have improved" is present perfect, which does not fit a future consequence.',
      }],
      ['If it ___ on the day of the race, the organisers will move it indoors.', 'rains', ['rained', 'will rain', 'has rained'], {
        'rains': '"Rains" is correct because in a first conditional if-clause, simple present is used even for a future condition.',
        'rained': '"Rained" is simple past; first conditional if-clauses use simple present, not past.',
        'will rain': '"Will rain" is not used in the if-clause of a first conditional — use simple present instead.',
        'has rained': '"Has rained" is present perfect, which does not fit the if-clause of a first conditional.',
      }],
      ['If she ___ the right bus, she would not have arrived late.', 'had taken', ['took', 'takes', 'has taken'], {
        'had taken': '"Had taken" is correct because this is a third conditional if-clause — a past action that did not happen.',
        'took': '"Took" is simple past; the third conditional if-clause needs "had + past participle".',
        'takes': '"Takes" is simple present; the third conditional if-clause needs "had + past participle".',
        'has taken': '"Has taken" is present perfect; the third conditional if-clause needs "had + past participle".',
      }],
      ['If the library ___ open on Sundays, more pupils would visit.', 'were', ['is', 'will be', 'has been'], {
        'were': '"Were" is correct because this is a second conditional — an imaginary present situation.',
        'is': '"Is" is simple present; "more pupils would visit" signals an imaginary scenario needing "were".',
        'will be': '"Will be" is future; the second conditional if-clause uses "were" for unreal present situations.',
        'has been': '"Has been" is present perfect; the second conditional if-clause needs "were".',
      }],
      ['If you freeze water, it ___ into ice.', 'turns', ['turned', 'would turn', 'has turned'], {
        'turns': '"Turns" is correct because this is a zero conditional — a scientific fact using simple present.',
        'turned': '"Turned" is simple past; zero conditionals use simple present for timeless facts.',
        'would turn': '"Would turn" belongs with an imagined "if" clause in the past tense ("If you froze water…"); here the "if" clause is present.',
        'has turned': '"Has turned" is present perfect, which does not fit a general scientific truth.',
      }],
      ['If I ___ taller, I would join the basketball team without hesitation.', 'were', ['am', 'will be', 'had'], {
        'were': '"Were" is correct because this is a second conditional — an imaginary present wish (I am not taller).',
        'am': '"Am" is simple present; "I would join" in the result clause signals an imaginary scenario needing "were".',
        'will be': '"Will be" is future; the second conditional if-clause uses "were" for imaginary present situations.',
        'had': '"Had" needs a noun after it ("If I had a ball"); with an adjective like "taller" we need a form of "be".',
      }],
      ['If the team had trained harder, they ___ the inter-school finals.', 'would have reached', ['will reach', 'reach', 'have reached'], {
        'would have reached': '"Would have reached" is correct because this is a third conditional — a past opportunity that was missed.',
        'will reach': '"Will reach" is future; the third conditional is about a past impossibility.',
        'reach': '"Reach" is simple present; the third conditional result clause needs "would have + past participle".',
        'have reached': '"Have reached" is present perfect; the third conditional result clause needs "would have + past participle".',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'if_clauses', q, choices: buildChoices(answer, ds), answer, explain: 'Match the if-clause type with the correct result verb form.',
      optionExplanations };
  },
  passiveVoice(level, i) {
    const rows = [
      ['The science models ___ by the P5 pupils.', 'were built', ['built', 'are building', 'have built'], {
        'were built': '"Were built" is correct because the models received the action (passive voice) in the past, and "by the P5 pupils" confirms they are passive.',
        'built': '"Built" alone is an active past tense; the passive needs "were built" to show the models received the action.',
        'are building': '"Are building" is active present continuous — the P5 pupils are the subject doing the action, which reverses the meaning.',
        'have built': '"Have built" is active present perfect — the P5 pupils are still the active subject.',
      }],
      ['The report ___ by the committee tomorrow.', 'will be reviewed', ['reviews', 'reviewed', 'has reviewed'], {
        'will be reviewed': '"Will be reviewed" is correct because the report receives the action (passive) and "tomorrow" signals the future.',
        'reviews': '"Reviews" is active present simple; the passive future needs "will be + past participle".',
        'reviewed': '"Reviewed" is simple past active; "tomorrow" signals the future.',
        'has reviewed': '"Has reviewed" is active present perfect; the report receives the action, not performs it.',
      }],
      ['The hall ___ before the event started.', 'had been cleaned', ['cleaned', 'was cleaning', 'has cleaned'], {
        'had been cleaned': '"Had been cleaned" is correct because the cleaning (passive) happened before the earlier past event of the event starting.',
        'cleaned': '"Cleaned" is active simple past; the passive past perfect "had been cleaned" is needed.',
        'was cleaning': '"Was cleaning" is active past continuous — someone was doing the cleaning, which reverses the meaning.',
        'has cleaned': '"Has cleaned" is active present perfect; both events are in the past.',
      }],
      ['The safety rules ___ to all new students.', 'are explained', ['explain', 'explained', 'have explained'], {
        'are explained': '"Are explained" is correct because the rules receive the action (passive) as a regular present practice.',
        'explain': '"Explain" is active base form; the passive present needs "are explained".',
        'explained': '"Explained" is active past; the present passive is needed for an ongoing practice.',
        'have explained': '"Have explained" is active present perfect; the rules receive the explanation.',
      }],
      ['The classroom windows ___ every Friday afternoon.', 'are wiped', ['wipe', 'wiped', 'have wiped'], {
        'are wiped': '"Are wiped" is correct because the windows receive the action (passive) as a regular routine.',
        'wipe': '"Wipe" is active base form; the passive present needs "are wiped".',
        'wiped': '"Wiped" is active past; the present passive is needed for a regular routine.',
        'have wiped': '"Have wiped" is active present perfect; the windows receive the action.',
      }],
      ['The lost wallet ___ to the front office yesterday.', 'was returned', ['returned', 'has returned', 'is returning'], {
        'was returned': '"Was returned" is correct because the wallet received the action (passive) in the past.',
        'returned': '"Returned" is active past; the passive "was returned" is needed since the wallet received the action.',
        'has returned': '"Has returned" is active present perfect; "yesterday" pins the action to a specific past time.',
        'is returning': '"Is returning" is active present continuous; the wallet received the action in the past.',
      }],
      ['By tomorrow noon, all the prizes ___.', 'will have been packed', ['will pack', 'pack', 'has packed'], {
        'will have been packed': '"Will have been packed" is correct because the prizes receive the action (passive future perfect) — completed by a future deadline.',
        'will pack': '"Will pack" is active future; the prizes receive the action, not perform it.',
        'pack': '"Pack" is active base form; the passive future perfect is needed.',
        'has packed': '"Has packed" is active present perfect; "by tomorrow noon" places the action in the future.',
      }],
      ['Each year, thousands of trees ___ along the new highway.', 'are planted', ['plant', 'planted', 'have planted'], {
        'are planted': '"Are planted" is correct because the trees receive the action (passive) as a regular annual practice.',
        'plant': '"Plant" is active base form; the passive present is needed since the trees receive the action.',
        'planted': '"Planted" is active past; the present passive is needed for an annual routine.',
        'have planted': '"Have planted" is active present perfect; the trees receive the action.',
      }],
      ['The new gym ___ since January and is now ready to use.', 'has been built', ['built', 'is building', 'will build'], {
        'has been built': '"Has been built" is correct because the gym received the action (passive present perfect) starting in January.',
        'built': '"Built" alone is active past; the passive present perfect "has been built" is needed.',
        'is building': '"Is building" is active present continuous — someone is the doer, which reverses the meaning.',
        'will build': '"Will build" is active future; the gym has already been completed.',
      }],
      ['When we arrived, the food ___ already.', 'had been served', ['has been served', 'served', 'is serving'], {
        'had been served': '"Had been served" is correct because the food received the action (passive) before the past event of our arrival.',
        'has been served': '"Has been served" is passive present perfect; both events are in the past.',
        'served': '"Served" is active past; the passive past perfect "had been served" is needed.',
        'is serving': '"Is serving" is active present continuous — the doer is the subject, which reverses the meaning.',
      }],
      ['The library books ___ by the volunteers right now.', 'are being sorted', ['sort', 'sorted', 'have sorted'], {
        'are being sorted': '"Are being sorted" is correct because the books receive the ongoing action (passive present continuous) right now.',
        'sort': '"Sort" is active base form; the passive present continuous is needed.',
        'sorted': '"Sorted" is active past; "right now" signals the action is ongoing.',
        'have sorted': '"Have sorted" is active present perfect; the books receive the action right now.',
      }],
      ['The award ___ to the most improved player every year.', 'is given', ['gives', 'gave', 'has given'], {
        'is given': '"Is given" is correct because the award receives the action (passive) as a regular annual event.',
        'gives': '"Gives" is active present simple; the award is the receiver, not the giver.',
        'gave': '"Gave" is active past; the present passive is needed for an annual routine.',
        'has given': '"Has given" is active present perfect; the award receives the action.',
      }],
      ['The new community centre ___ officially opened by the Member of Parliament last Saturday.', 'was', ['is', 'has been', 'were'], {
        'was': '"Was" is correct because the community centre received the action (passive simple past: was + opened) last Saturday.',
        'is': '"Is" is present tense; "last Saturday" signals the action is in the past.',
        'has been': '"Has been" is present perfect; "last Saturday" pins the action to a specific past time.',
        'were': '"Were" is plural past; "the new community centre" is singular.',
      }],
      ['Every year, all our textbooks ___ collected by the form teacher in November.', 'are', ['is', 'was', 'be'], {
        'are': '"Are" is correct because the textbooks receive the action (passive: are + collected), and "every year" is a routine.',
        'is': '"Is" is singular; "all our textbooks" is plural.',
        'was': '"Was" is singular, but "all our textbooks" is plural.',
        'be': '"Be" is the base form; it cannot follow the subject directly as the main verb.',
      }],
      ['The injured stray cat ___ rescued by a group of volunteers near Toa Payoh.', 'was', ['is', 'were', 'had been'], {
        'was': '"Was" is correct because the cat received the action (passive simple past: was + rescued).',
        'is': '"Is" is present tense; the rescue was a completed past event.',
        'were': '"Were" is plural past; "the injured stray cat" is singular.',
        'had been': '"Had been" is past perfect passive; a simple past passive is more natural here.',
      }],
      ['The prize-winners ___ announced after the closing ceremony last Friday.', 'were', ['was', 'are', 'have been'], {
        'were': '"Were" is correct because the prize-winners received the action (passive simple past: were + announced) after the ceremony.',
        'was': '"Was" is singular past; "the prize-winners" is plural.',
        'are': '"Are" is present; the announcement was a completed past event.',
        'have been': '"Have been" is present perfect; the simple past passive "were announced" is needed for a completed past event.',
      }],
      ['The examination timetable ___ been posted on the school notice board.', 'has', ['have', 'had', 'was'], {
        'has': '"Has" is correct because "the examination timetable" is singular and "been posted" signals present perfect passive.',
        'have': '"Have" is for plural subjects; "the examination timetable" is singular.',
        'had': '"Had" forms past perfect; the context suggests present perfect — the timetable is likely still there.',
        'was': '"Was" forms simple past or past continuous; "been posted" needs a perfect auxiliary like "has".',
      }],
      ['The students were told that their compositions ___ be marked by Friday.', 'would be', ['will be', 'are being', 'had been'], {
        'would be': '"Would be" is correct because the sentence reports what was said in the past — reported speech shifts "will" to "would".',
        'will be': '"Will be" is direct future; in reported speech after "were told", "will" shifts to "would".',
        'are being': '"Are being" is present continuous passive; the marking is a future event in reported speech.',
        'had been': '"Had been" is past perfect passive; the marking is a future event, not a past one.',
      }],
      ['By the time the referee blew the whistle, the result ___ already been decided.', 'had', ['has', 'have', 'was'], {
        'had': '"Had" is correct because "had already been decided" is past perfect passive — the result was decided before the past event of the whistle.',
        'has': '"Has" forms present perfect; both events are in the past.',
        'have': '"Have" is for plural subjects; "the result" is singular.',
        'was': '"Was" forms simple past or past continuous; "been decided" needs "had" for past perfect passive.',
      }],
      ['Fresh flowers ___ delivered to the school office every Monday morning.', 'are', ['is', 'were', 'have been'], {
        'are': '"Are" is correct because fresh flowers receive the action (passive: are + delivered) as a regular weekly routine.',
        'is': '"Is" is singular; "fresh flowers" is plural.',
        'were': '"Were" is past; the sentence describes a current regular practice.',
        'have been': '"Have been" forms present perfect; the simple present passive "are delivered" is needed for a routine.',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'passive_forms', q, choices: buildChoices(answer, ds), answer, explain: 'Passive voice: the subject receives the action. Form: am/is/are/was/were/has been/had been + past participle. The doer is introduced by "by".', optionExplanations };
  },
  relativeClauses(level, i) {
    const rows = [
      ['The teacher ___ guided us is retiring this year.', 'who', ['which', 'whose', 'whom'], {
        'who': '"Who" is correct because the relative clause refers to a person (the teacher) as the subject.',
        'which': '"Which" is for things, not people.',
        'whose': '"Whose" shows possession; the clause is about the teacher as the subject, not what the teacher owns.',
        'whom': '"Whom" is for a person as the object; here the teacher is the subject of "guided".',
      }],
      ['This is the book ___ cover was torn.', 'whose', ['who', 'which', 'whom'], {
        'whose': '"Whose" is correct because it shows possession — the cover belongs to the book.',
        'who': '"Who" is for people; "whose" is needed to show ownership of a thing.',
        'which': '"Which" introduces a clause about the thing itself, not a possessive clause about its cover.',
        'whom': '"Whom" is for a person as the object; the clause needs a possessive pronoun.',
      }],
      ['The park ___ we visited has a new playground.', 'that', ['who', 'whose', 'whom'], {
        'that': '"That" is correct because it introduces a relative clause about a thing (the park).',
        'who': '"Who" is for people; the park is a place.',
        'whose': '"Whose" shows possession; the clause is about the park as the object of "visited".',
        'whom': '"Whom" is for a person as the object; the park is not a person.',
      }],
      ['The scientist to ___ we wrote replied kindly.', 'whom', ['who', 'which', 'whose'], {
        'whom': '"Whom" is correct because after the preposition "to", the object form of "who" is needed.',
        'who': '"Who" is a subject pronoun; after the preposition "to", the object form "whom" is needed.',
        'which': '"Which" is for things; the scientist is a person.',
        'whose': '"Whose" shows possession; the clause is about the scientist as the object after "to".',
      }],
      ['The dog, ___ tail kept wagging, was clearly excited to see us.', 'whose', ['who', 'which', 'whom'], {
        'whose': '"Whose" is correct because it shows possession — the tail belongs to the dog.',
        'who': '"Who" is for people as a subject or object; "whose" is needed to show ownership.',
        'which': '"Which" introduces a non-possessive clause about the thing; the clause describes the dog\'s tail.',
        'whom': '"Whom" is for a person as the object; the clause needs a possessive pronoun.',
      }],
      ['Mrs Lee, ___ teaches us mathematics, also runs the chess club.', 'who', ['which', 'whose', 'whom'], {
        'who': '"Who" is correct because Mrs Lee is a person and she is the subject of "teaches".',
        'which': '"Which" is for things, not people.',
        'whose': '"Whose" shows possession; the clause is about what Mrs Lee does, not what she owns.',
        'whom': '"Whom" is for a person as the object; Mrs Lee is the subject of "teaches".',
      }],
      ['The bicycle ___ I borrowed has a flat tyre.', 'that', ['who', 'whose', 'whom'], {
        'that': '"That" is correct because it introduces a relative clause about a thing (the bicycle).',
        'who': '"Who" is for people; the bicycle is a thing.',
        'whose': '"Whose" shows possession; the clause is about the bicycle as the object of "borrowed".',
        'whom': '"Whom" is for a person as the object; the bicycle is not a person.',
      }],
      ['The girl with ___ I shared my umbrella thanked me politely.', 'whom', ['who', 'which', 'whose'], {
        'whom': '"Whom" is correct because after the preposition "with", the object form is needed.',
        'who': '"Who" is a subject pronoun; after the preposition "with", the object form "whom" is needed.',
        'which': '"Which" is for things; the girl is a person.',
        'whose': '"Whose" shows possession; the clause is about the girl as the object after "with".',
      }],
      ['The museum ___ opened last year is very popular with families.', 'which', ['who', 'whose', 'whom'], {
        'which': '"Which" is correct because it introduces a relative clause about a thing (the museum).',
        'who': '"Who" is for people; the museum is a thing.',
        'whose': '"Whose" shows possession; the clause is about the museum as the subject of "opened".',
        'whom': '"Whom" is for a person as the object; the museum is a thing.',
      }],
      ['I met the author ___ wrote my favourite picture book.', 'who', ['which', 'whose', 'whom'], {
        'who': '"Who" is correct because the author is a person and is the subject of "wrote".',
        'which': '"Which" is for things; the author is a person.',
        'whose': '"Whose" shows possession; the clause is about what the author did, not what the author owns.',
        'whom': '"Whom" is for a person as the object; the author is the subject of "wrote".',
      }],
      ['This is the corridor ___ floor was newly polished.', 'whose', ['who', 'which', 'whom'], {
        'whose': '"Whose" is correct because it shows possession — the floor belongs to the corridor.',
        'who': '"Who" is for people; "whose" is used for things showing possession.',
        'which': '"Which" introduces a non-possessive clause; the clause needs to show the floor belongs to the corridor.',
        'whom': '"Whom" is for a person as the object; the clause needs a possessive pronoun.',
      }],
      ['The volunteers, most of ___ are seniors, run the soup kitchen on weekends.', 'whom', ['who', 'which', 'whose'], {
        'whom': '"Whom" is correct because after the preposition "of", the object form is needed for people.',
        'who': '"Who" is a subject pronoun; after "of", the object form "whom" is needed.',
        'which': '"Which" is for things; the volunteers are people.',
        'whose': '"Whose" shows possession; the clause is about the volunteers as the object after "of".',
      }],
      ['The cleaner ___ mops our classroom every morning always greets us cheerfully.', 'who', ['which', 'whose', 'whom'], {
        'who': '"Who" is correct because the cleaner is a person and is the subject of "mops".',
        'which': '"Which" is for things; the cleaner is a person.',
        'whose': '"Whose" shows possession; the clause is about what the cleaner does.',
        'whom': '"Whom" is for a person as the object; the cleaner is the subject of "mops".',
      }],
      ['The laptop ___ the school lent me has a cracked screen.', 'that', ['who', 'whose', 'whom'], {
        'that': '"That" is correct because it introduces a relative clause about a thing (the laptop).',
        'who': '"Who" is for people; the laptop is a thing.',
        'whose': '"Whose" shows possession; the clause is about the laptop as the object of "lent".',
        'whom': '"Whom" is for a person as the object; the laptop is not a person.',
      }],
      ['The prefect ___ badge was missing reported it to the teacher immediately.', 'whose', ["who's", 'that', 'which'], {
        'whose': '"Whose" is correct because it shows possession — the badge belongs to the prefect.',
        "who's": '"Who\'s" means "who is" — not a possessive pronoun.',
        'that': '"That" introduces a relative clause about the thing or person as a subject or object; the clause needs to show ownership of the badge.',
        'which': '"Which" is for things; "whose" is needed to show possession.',
      }],
      ['She is the author to ___ the school sent a letter of appreciation.', 'whom', ['who', 'which', 'whose'], {
        'whom': '"Whom" is correct because after the preposition "to", the object form is needed for a person.',
        'who': '"Who" is a subject pronoun; after "to", the object form "whom" is needed.',
        'which': '"Which" is for things; the author is a person.',
        'whose': '"Whose" shows possession; the clause is about the author as the object after "to".',
      }],
      ['The hawker stall ___ always has a long queue serves the best chicken rice in the neighbourhood.', 'that', ['who', 'whom', 'whose'], {
        'that': '"That" is correct because it introduces a relative clause about a thing (the hawker stall).',
        'who': '"Who" is for people; the hawker stall is a place.',
        'whom': '"Whom" is for a person as the object; the stall is not a person.',
        'whose': '"Whose" shows possession; the clause is about the stall as the subject of "has".',
      }],
      ['My neighbour, ___ moved in last month, works as a doctor at SGH.', 'who', ['which', 'whom', 'whose'], {
        'who': '"Who" is correct because the neighbour is a person and is the subject of "moved in".',
        'which': '"Which" is for things; the neighbour is a person.',
        'whom': '"Whom" is for a person as the object; the neighbour is the subject of "moved in".',
        'whose': '"Whose" shows possession; the clause is about what the neighbour did.',
      }],
      ['The trophy, ___ was donated by a former student, is displayed in the school foyer.', 'which', ['that', 'who', 'whose'], {
        'which': '"Which" is correct because it introduces a non-restrictive relative clause about a thing (the trophy).',
        'that': '"That" is for restrictive clauses; a non-restrictive clause with commas uses "which".',
        'who': '"Who" is for people; the trophy is a thing.',
        'whose': '"Whose" shows possession; the clause is about the trophy as the subject of "was donated".',
      }],
      ['The volunteer ___ they had been waiting for finally arrived with boxes of supplies.', 'whom', ['who', 'which', 'whose'], {
        'whom': '"Whom" is correct because the volunteer is the object of "waiting for" — a preposition at the end of the clause.',
        'who': '"Who" is a subject pronoun; the volunteer is the object after the preposition "for".',
        'which': '"Which" is for things; the volunteer is a person.',
        'whose': '"Whose" shows possession; the clause is about the volunteer as the object of "for".',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'relative_pronouns', q, choices: buildChoices(answer, ds), answer, explain: 'who = person as subject; whom = person as object or after preposition; whose = possession; which = thing (non-restrictive); that = thing or person (restrictive).', optionExplanations };
  },
  reportedSpeech(level, i) {
    // Review 2026-10-08. Moving the tense back is optional when what was said
    // is still true ("She said she has finished" can be fine), and a past
    // tense need not become past perfect ("She asked where I hid it" is
    // correct). So an unshifted distractor is only wrong when the sentence
    // pins the time — each stem now carries that clue ("the day before",
    // "yesterday afternoon", "a month later") — and no row offers the simple
    // past beside a past-perfect key.
    const rows = [
      ['At lunchtime, Mum phoned to say that she ___ home late that evening.', 'would be', ['is', 'was', 'has been'], {
        'would be': '"Would be" is correct: Mum said "I will be home late this evening". She was talking about later that day, so when we report it, "will" becomes "would".',
        'is': '"Is" talks about now, but Mum meant later — she phoned at lunchtime, before the evening came.',
        'was': '"Was" says she had already been home late, but she phoned at lunchtime, before the evening came.',
        'has been': '"Has been" says it has already happened, but Mum was talking about later that evening.',
      }],
      ['The coach told us that we ___ to bring water bottles.', 'had to', ['having to', 'has to', 'are having to'], {
        'had to': '"Had to" is correct: the coach said "You have to bring water bottles". After "told us", "have to" moves back to "had to".',
        'having to': '"Having to" is not a complete verb — "we having to" needs a helper. Use "had to".',
        'has to': '"Has to" goes with he, she or it. The subject here is "we".',
        'are having to': '"Are having to" describes something going on for a short while right now. The coach was giving an instruction, and "have to" becomes "had to" after "told us".',
      }],
      ['During Maths yesterday, Alicia said that she ___ the worksheet already.', 'had finished', ['has finished', 'will finish', 'is finishing'], {
        'had finished': '"Had finished" is correct: Alicia said "I have finished". We are reporting it a day later, so "have finished" moves back to "had finished".',
        'has finished': '"Has finished" is what Alicia said at the time, but she said it yesterday. After "said", it moves back to "had finished".',
        'will finish': '"Will finish" is about the future, but "already" tells us the worksheet was done.',
        'is finishing': '"Is finishing" means still working on it, but "already" tells us it was done.',
      }],
      ['At last Monday\'s meeting, he asked whether I ___ the notice.', 'had read', ['have read', 'reading', 'am reading'], {
        'had read': '"Had read" is correct: his question was "Have you read the notice?" Because he asked it last Monday, "have read" moves back to "had read".',
        'have read': '"Have read" is the tense of his original question. He asked it last Monday, so after "asked" it moves back to "had read".',
        'reading': '"Reading" cannot be the verb on its own — "I reading" needs a helper such as "had" or "was".',
        'am reading': '"Am reading" means right now, but the question was asked at last Monday\'s meeting.',
      }],
      ['The principal announced that the school ___ a charity drive the following week.', 'would hold', ['will hold', 'holds', 'has held'], {
        'would hold': '"Would hold" is correct: the principal said "We will hold a charity drive next week". Reported, "will" becomes "would" and "next week" becomes "the following week".',
        'will hold': '"Will hold" is what the principal said, but "the following week" shows we are reporting it later. "Will" moves back to "would".',
        'holds': '"Holds" is for now or every time. The drive was planned for one future week, so the reported form is "would hold".',
        'has held': '"Has held" says the drive is already over, but it was planned for "the following week".',
      }],
      ['Tom said that his sister ___ to swim when she was four.', 'had learnt', ['has learnt', 'learns', 'is learning'], {
        'had learnt': '"Had learnt" is correct: she learnt long before Tom told us, so we use the past perfect. ("Tom said that his sister learnt to swim" is also correct English.)',
        'has learnt': '"Has learnt" cannot go with a finished time like "when she was four".',
        'learns': '"Learns" is for now or every day, but "when she was four" is in the past.',
        'is learning': '"Is learning" means she is learning now, but "when she was four" is in the past.',
      }],
      ['The librarian reminded us that the books ___ by Friday.', 'had to be returned', ['have returned', 'are returned', 'were returning'], {
        'had to be returned': '"Had to be returned" is correct: the rule was "The books must be returned by Friday". People return books, so we need "be returned", and after "reminded us", "must" becomes "had to".',
        'have returned': '"Have returned" makes the books do the returning, as if they walked back. People return books, so we need "be returned".',
        'are returned': '"Are returned" says what usually happens, not what we must do. The librarian was giving a rule.',
        'were returning': '"Were returning" makes the books move back on their own. People return books.',
      }],
      ['Mei explained that she ___ the dance steps every morning before last week\'s concert.', 'had practised', ['has practised', 'practising', 'will practise'], {
        'had practised': '"Had practised" is correct: the practising happened before the concert, and the concert was over when Mei explained. ("Mei explained that she practised…" is also correct English.)',
        'has practised': '"Has practised" reaches up to now, but the practising stopped before last week\'s concert.',
        'practising': '"Practising" cannot be the verb on its own — "she practising" needs a helper.',
        'will practise': '"Will practise" is about the future, but the concert was last week. It is already over.',
      }],
      ['Father told the children that they ___ noise after 9 p.m.', 'should not make', ['should not making', 'should not to make', 'not to make'], {
        'should not make': '"Should not make" is correct: after a helping verb like "should", we use the base verb "make".',
        'should not making': 'After "should", the verb stays in its base form: "should not make", not "making".',
        'should not to make': '"Should" is never followed by "to". We say "should not make".',
        'not to make': '"Not to make" fits straight after "told the children" ("Father told the children not to make noise"). After "that they", the sentence needs a full verb such as "should not make".',
      }],
      ['On yesterday\'s hike, the guide warned us that the path ___ very slippery because it had rained all morning.', 'was', ['were', 'is', 'will be'], {
        'was': '"Was" is correct: the guide was warning us about the path during yesterday\'s hike, so after "warned us" we use the past tense.',
        'were': '"Were" goes with more than one. "The path" is one path, so it takes "was".',
        'is': '"Is" talks about the path today, but the warning was about the path during yesterday\'s hike.',
        'will be': '"Will be" points to later, but the rain had already fallen, so the path was slippery right then.',
      }],
      ['The doctor said that I ___ plenty of water every day.', 'should drink', ['drinking', 'will drink', 'have drunk'], {
        'should drink': '"Should drink" is correct: the doctor was giving advice, and "should" is the word for advice.',
        'drinking': '"Drinking" cannot be the verb on its own — "I drinking" needs a helper.',
        'will drink': '"Will drink" turns it into a guess about what I will do. The doctor was giving advice, which needs "should".',
        'have drunk': '"Have drunk" says it is already done, but advice is about what to do "every day".',
      }],
      ['She asked me where I ___ the spare key the day before.', 'had hidden', ['have hidden', 'hidden', 'am hiding'], {
        'had hidden': '"Had hidden" is correct: the hiding happened "the day before" she asked, so it is the earlier of two past times.',
        'have hidden': '"Have hidden" cannot go with a finished time like "the day before".',
        'hidden': '"Hidden" needs a helper — "I hidden" is not a sentence. Use "had hidden".',
        'am hiding': '"Am hiding" means right now, but the hiding happened the day before.',
      }],
      ['The teacher asked me what I ___ in my project report the week before.', 'had written', ['have written', 'had wrote', 'am writing'], {
        'had written': '"Had written" is correct: the writing happened "the week before" the teacher asked, so it is the earlier past action.',
        'have written': '"Have written" cannot go with a finished time like "the week before".',
        'had wrote': '"Wrote" is the simple past. After "had", we need the past participle "written".',
        'am writing': '"Am writing" means right now, but the writing was done the week before.',
      }],
      ['When I visited my aunt last year, she told me that she ___ the trophy on her shelf ever since she won it.', 'had kept', ['has kept', 'kept', 'was keeping'], {
        'had kept': '"Had kept" is correct: "ever since" needs a perfect tense, and she told me during last year\'s visit, so we use "had kept".',
        'has kept': '"Has kept" reaches up to today, but she told me this during last year\'s visit. After "told me", it moves back to "had kept".',
        'kept': '"Ever since" needs a perfect tense, with "has" or "had". "Kept" on its own cannot go with "ever since".',
        'was keeping': '"Ever since" needs a perfect tense. "Was keeping" describes one moment, not a time stretching from the win to the visit.',
      }],
      ['The coach asked us what time ___ the next day.', 'we were leaving', ['are we leaving', 'were we leaving', 'we will leave'], {
        'we were leaving': '"We were leaving" is correct: a reported question is not a real question any more, so the subject comes first ("we were"), and "the next day" tells us the tense moves back.',
        'are we leaving': '"Are we leaving" is the order for a real question. In a reported question, the subject comes first: "we were leaving".',
        'were we leaving': '"Were we leaving" has the right tense but question order. In a reported question, the subject comes first: "we were leaving".',
        'we will leave': '"Will" goes with "tomorrow". "The next day" shows we are reporting the question later, so "will" cannot stay.',
      }],
      ['Mrs Tan told the class ___ the hall quietly after the performance.', 'to leave', ['leaving', 'that leaving', 'leave'], {
        'to leave': '"To leave" is correct: to report an instruction, we use "told" + the person + "to" + verb ("told the class to leave").',
        'leaving': 'After "told the class", an instruction takes "to leave", not "leaving".',
        'that leaving': '"That" would need a full clause with a subject and a verb ("that they should leave"). "That leaving" is not a sentence.',
        'leave': 'After "told the class", we need "to" before the verb: "told the class to leave".',
      }],
      ['He mentioned that his father ___ him to the airport that morning.', 'had driven', ['has driven', 'had drove', 'drives'], {
        'had driven': '"Had driven" is correct: the drive happened that morning, before he mentioned it. ("…his father drove him…" is also correct English.)',
        'has driven': '"Has driven" cannot go with a finished time like "that morning".',
        'had drove': '"Drove" is the simple past. After "had", we need the past participle "driven".',
        'drives': '"Drives" is for now or every day, but "that morning" is in the past.',
      }],
      ['The pupils asked when the new science lab ___ ready, and it finally opened a month later.', 'would be', ['will be', 'is', 'has been'], {
        'would be': '"Would be" is correct: the pupils asked "When will the lab be ready?" The lab has since opened, so we look back and "will" becomes "would".',
        'will be': '"Will be" points to the future, but the lab already opened a month later. Looking back, "will" becomes "would".',
        'is': '"Is" talks about now, but the pupils were asking about a time that was still to come.',
        'has been': '"Has been" says the lab was already ready when they asked, but it only opened a month later.',
      }],
      ['The prefect told the younger pupils ___ in the corridor during recess.', 'not to run', ['not run', 'do not run', 'to not running'], {
        'not to run': '"Not to run" is correct: the prefect said "Don\'t run!", and a reported "don\'t" becomes "not to".',
        'not run': 'An instruction after "told the younger pupils" needs "to": "not to run".',
        'do not run': '"Do not run" is what the prefect actually said. Without quotation marks, it becomes "told them not to run".',
        'to not running': 'After "to" we use the base verb "run", not "running", and "not" comes before "to": "not to run".',
      }],
      ['Yesterday afternoon, my brother said that he ___ the reply email before dinner.', 'would send', ['will send', 'sends', 'has sent'], {
        'would send': '"Would send" is correct: he said "I will send it before dinner". He said it yesterday, so "will" moves back to "would".',
        'will send': '"Will send" points to the future, but he said this yesterday afternoon and that dinner is over. "Will" moves back to "would".',
        'sends': '"Sends" is for now or every day, but he was talking about one email before one dinner.',
        'has sent': '"Has sent" says it was already done, but he was talking about sending it later, before dinner.',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'speech_reporting', q, choices: buildChoices(answer, ds), answer, explain: 'When we report what someone said, the tense usually moves one step back: will → would, have → had, is → was. Time words like "the day before" and "that evening" show the words are being reported later.', optionExplanations };
  },
  inversion(level, i) {
    // Review 2026-10-08: "has she noticed", "is Mr Lim" and "has she been"
    // made correct sentences, so each was replaced with a form that is wrong.
    const rows = [
      ['Rarely ___ such a neat project display.', 'have we seen', ['we have seen', 'we saw', 'had we see'], {
        'have we seen': '"Have we seen" is correct: when a sentence starts with "Rarely", the helping verb comes before the subject, as in a question.',
        'we have seen': 'The tense is right, but after "Rarely" at the start, "have" must come before "we": "have we seen".',
        'we saw': '"We saw" keeps the normal order. After "Rarely" at the start, we need a helper before the subject: "have we seen".',
        'had we see': 'After "had", the verb must be the past participle "seen", not "see".',
      }],
      ['Not only ___ the plan clear, but it was practical too.', 'was', ['is', 'were', 'has'], {
        'was': '"Was" is correct: after "Not only", "was" comes before "the plan", and it matches "it was practical" in the second half.',
        'is': '"Is" is present, but the second half says "it was practical", so both halves need the past.',
        'were': '"Were" goes with more than one. "The plan" is one thing, so it takes "was".',
        'has': '"Has the plan clear" is not a complete idea. The sentence describes the plan, so it needs "was".',
      }],
      ['Hardly ___ when the bell rang.', 'had we sat down', ['we had sat down', 'we sit down', 'have we sat down'], {
        'had we sat down': '"Had we sat down" is correct: "Hardly … when" uses the past perfect, and after "Hardly" the helper "had" comes before "we".',
        'we had sat down': 'The tense is right, but after "Hardly" at the start, "had" must come before "we": "had we sat down".',
        'we sit down': '"Sit" is present, but the bell "rang" in the past. "Hardly … when" needs "had we sat down".',
        'have we sat down': '"Have" makes the present perfect, but the bell "rang" in the past. The earlier past action needs "had".',
      }],
      ['Only after checking the data ___ the error.', 'did she notice', ['she noticed', 'did she noticed', 'she notices'], {
        'did she notice': '"Did she notice" is correct: after "Only after …" at the start, we use question order, so "did" comes before "she".',
        'she noticed': '"She noticed" keeps the normal order. After "Only after …" at the start, we need "did she notice".',
        'did she noticed': 'After "did", the verb goes back to its base form: "did she notice", not "noticed".',
        'she notices': '"She notices" is present and keeps the normal order. The sentence needs "did she notice".',
      }],
      ['Never ___ such a vivid double rainbow before that afternoon.', 'had I seen', ['I had seen', 'I saw', 'have I see'], {
        'had I seen': '"Had I seen" is correct: "before that afternoon" means up to a past moment, so we need "had", and after "Never" it comes before "I".',
        'I had seen': 'The tense is right, but after "Never" at the start, "had" must come before "I": "had I seen".',
        'I saw': '"I saw" keeps the normal order. After "Never" at the start, we need a helper before "I", and "before that afternoon" needs "had seen".',
        'have I see': 'After "have", the verb must be "seen", not "see". And "before that afternoon" needs "had", not "have".',
      }],
      ['Seldom ___ as generous to the volunteers as he was last weekend.', 'was Mr Lim', ['Mr Lim was', 'were Mr Lim', 'has Mr Lim'], {
        'was Mr Lim': '"Was Mr Lim" is correct: after "Seldom" at the start, the verb "was" comes before the subject "Mr Lim".',
        'Mr Lim was': 'After "Seldom" at the start, the verb must come before the subject: "was Mr Lim".',
        'were Mr Lim': '"Were" goes with more than one. Mr Lim is one person, so we need "was".',
        'has Mr Lim': '"Has Mr Lim as generous" is missing a verb, so it does not make a sentence. We need "was Mr Lim".',
      }],
      ['No sooner ___ the door than the cat darted out.', 'had I opened', ['I had opened', 'I opened', 'have I opened'], {
        'had I opened': '"Had I opened" is correct: "No sooner … than" uses the past perfect, and after "No sooner" the helper "had" comes before "I".',
        'I had opened': 'The tense is right, but after "No sooner" at the start, "had" must come before "I".',
        'I opened': '"No sooner … than" needs the past perfect with the helper first: "had I opened".',
        'have I opened': '"Have" makes the present perfect, but the cat "darted" out in the past. The earlier past action needs "had".',
      }],
      ['Under no circumstances ___ the laboratory unsupervised.', 'should pupils enter', ['pupils should enter', 'pupils enter', 'pupils entered'], {
        'should pupils enter': '"Should pupils enter" is correct: after "Under no circumstances" at the start, the helper "should" comes before the subject "pupils".',
        'pupils should enter': 'The words are right but in the wrong order. After "Under no circumstances", "should" must come before "pupils".',
        'pupils enter': 'After "Under no circumstances" at the start, we need a helper before the subject, such as "should pupils enter".',
        'pupils entered': '"Pupils entered" is past and keeps the normal order. This is a rule, and it needs "should pupils enter".',
      }],
      ['Little ___ that the surprise party was for him.', 'did Daniel know', ['Daniel knew', 'Daniel did know', 'Daniel has known'], {
        'did Daniel know': '"Did Daniel know" is correct: "Little" at the start means "not at all", and it needs question order: "did Daniel know".',
        'Daniel knew': '"Daniel knew" keeps the normal order. After "Little" at the start, we need "did Daniel know".',
        'Daniel did know': 'The words are right but in the wrong order. After "Little", "did" must come before "Daniel".',
        'Daniel has known': '"Has known" is present perfect and keeps the normal order. The party "was" in the past, so we need "did Daniel know".',
      }],
      ['So loud ___ that I had to cover my ears immediately.', 'was the thunder', ['the thunder was', 'the thunder is', 'thunder had been'], {
        'was the thunder': '"Was the thunder" is correct: when "So" + a describing word starts the sentence, the verb comes before the subject.',
        'the thunder was': 'After "So loud" at the start, the verb must come before the subject: "was the thunder".',
        'the thunder is': '"Is" is present, but "I had to cover my ears" is past. The order is also wrong after "So loud".',
        'thunder had been': 'After "So loud" at the start, the verb must come before the subject, and "thunder" needs "the" here.',
      }],
      ['Only when the rain stopped ___ to head home.', 'did we decide', ['we decided', 'we had decided', 'we decide'], {
        'did we decide': '"Did we decide" is correct: after "Only when …" at the start, the main part of the sentence uses question order.',
        'we decided': '"We decided" keeps the normal order. After "Only when …" at the start, we need "did we decide".',
        'we had decided': 'This keeps the normal order, and "had decided" would put the deciding before the rain stopped.',
        'we decide': '"Decide" is present, but the rain "stopped" in the past. The order is also wrong.',
      }],
      ['Not until the last student left ___ to lock up the classroom.', 'did the teacher begin', ['the teacher began', 'the teacher begins', 'began the teacher'], {
        'did the teacher begin': '"Did the teacher begin" is correct: after "Not until …" at the start, we use question order with "did".',
        'the teacher began': '"The teacher began" keeps the normal order. After "Not until …" at the start, we need "did the teacher begin".',
        'the teacher begins': '"Begins" is present, but the student "left" in the past. The order is also wrong.',
        'began the teacher': 'An ordinary verb like "began" cannot jump in front of the subject. We use "did" instead: "did the teacher begin".',
      }],
      ['So exhausted ___ after the hike that she fell asleep at the dinner table.', 'was Priya', ['Priya was', 'Priya is', 'Priya had been'], {
        'was Priya': '"Was Priya" is correct: when "So" + a describing word starts the sentence, "was" comes before the subject.',
        'Priya was': 'After "So exhausted" at the start, the verb must come before the subject: "was Priya".',
        'Priya is': '"Is" is present, but she "fell asleep" in the past. The order is also wrong.',
        'Priya had been': 'After "So exhausted" at the start, the helper must come before the subject. "Priya had been" keeps the normal order.',
      }],
      ['Only after finishing her corrections ___ allowed to go for recess.', 'was she', ['she was', 'she is', 'she has been'], {
        'was she': '"Was she" is correct: after "Only after …" at the start, the verb comes before the subject.',
        'she was': 'After "Only after …" at the start, the verb must come before the subject: "was she".',
        'she is': '"She is" keeps the normal order. After "Only after …", the verb must come first.',
        'she has been': '"She has been" keeps the normal order. After "Only after …", the helper must come before "she".',
      }],
      ['No sooner ___ our seats than the lights in the hall went out.', 'had we taken', ['we had taken', 'we took', 'have we taken'], {
        'had we taken': '"Had we taken" is correct: "No sooner … than" uses the past perfect, with "had" before "we".',
        'we had taken': 'The tense is right, but after "No sooner" at the start, "had" must come before "we".',
        'we took': '"No sooner … than" needs the past perfect with the helper first: "had we taken".',
        'have we taken': '"Have" makes the present perfect, but the lights "went out" in the past. We need "had".',
      }],
      ['Not only ___ the speech well, but she also received a standing ovation.', 'did she deliver', ['she delivered', 'she did deliver', 'has she delivered'], {
        'did she deliver': '"Did she deliver" is correct: after "Not only" at the start, we use question order with "did".',
        'she delivered': '"She delivered" keeps the normal order. After "Not only" at the start, we need "did she deliver".',
        'she did deliver': 'The words are right but in the wrong order. "Did" must come before "she".',
        'has she delivered': '"Has" makes the present perfect, but she "received" the ovation in the past. Both halves need the past.',
      }],
      ['Seldom ___ the canteen as quiet as it was during the examination period.', 'have I found', ['I have found', 'I found', 'I find'], {
        'have I found': '"Have I found" is correct: after "Seldom" at the start, the helper "have" comes before "I".',
        'I have found': 'The tense is right, but after "Seldom" at the start, "have" must come before "I".',
        'I found': '"I found" keeps the normal order. After "Seldom" at the start, we need a helper before the subject.',
        'I find': '"I find" keeps the normal order. After "Seldom" at the start, we need a helper before the subject.',
      }],
      ['Under no circumstances ___ the examination hall once the paper has begun.', 'are pupils to re-enter', ['pupils are to re-enter', 'pupils re-enter', 'pupils should re-enter'], {
        'are pupils to re-enter': '"Are pupils to re-enter" is correct: after "Under no circumstances" at the start, "are" comes before "pupils". "Are to" here means "must".',
        'pupils are to re-enter': 'The words are right but in the wrong order. After "Under no circumstances", "are" must come before "pupils".',
        'pupils re-enter': 'After "Under no circumstances" at the start, we need a helper before the subject.',
        'pupils should re-enter': '"Should" would work, but it must come before "pupils": "should pupils re-enter".',
      }],
      ['Hardly ___ my eyes when the alarm went off again.', 'had I closed', ['I had closed', 'I closed', 'have I closed'], {
        'had I closed': '"Had I closed" is correct: "Hardly … when" uses the past perfect, with "had" before "I".',
        'I had closed': 'The tense is right, but after "Hardly" at the start, "had" must come before "I".',
        'I closed': '"Hardly … when" needs the past perfect with the helper first: "had I closed".',
        'have I closed': '"Have" makes the present perfect, but the alarm "went off" in the past. We need "had".',
      }],
      ['Only when the last volunteer had left ___ how much work had been done.', 'did we appreciate', ['we appreciated', 'we did appreciate', 'have we appreciated'], {
        'did we appreciate': '"Did we appreciate" is correct: after "Only when …" at the start, we use question order with "did".',
        'we appreciated': '"We appreciated" keeps the normal order. After "Only when …", we need "did we appreciate".',
        'we did appreciate': 'The words are right but in the wrong order. "Did" must come before "we".',
        'have we appreciated': '"Have" makes the present perfect, but the volunteer "had left" in the past. We need "did".',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'inversion_patterns', q, choices: buildChoices(answer, ds), answer, explain: 'When a sentence starts with a "not" or "only" word (Never, Rarely, Seldom, Hardly, No sooner, Only when, Not only), put the helping verb before the subject, as in a question.', optionExplanations };
  },
  homophones(level, i) {
    const rows = [
      ['Please put ___ bags under the desk before the test begins.', 'your', ['you\'re', 'yore', 'yours'], {
        'your': '"Your" is correct because it is a possessive adjective showing the bags belong to the person addressed.',
        'you\'re': '"You\'re" means "you are" — not a possessive adjective.',
        'yore': '"Yore" is an old word meaning "long ago" — not a possessive adjective.',
        'yours': '"Yours" is a possessive pronoun that stands alone; it cannot come before a noun like "bags".',
      }],
      ['The cat licked ___ paw and then curled up to sleep.', 'its', ['it\'s', 'hers', 'their'], {
        'its': '"Its" is correct because it is a possessive adjective showing the paw belongs to the cat.',
        'it\'s': '"It\'s" means "it is" or "it has" — never use an apostrophe for possession with "its".',
        'hers': '"Hers" stands alone and never comes before a noun like "paw".',
        'their': '"Their" is for plural owners; the cat is one animal.',
      }],
      ['___ going to rain this afternoon, so bring an umbrella.', 'It\'s', ['Its', 'It\'ll', 'There\'s'], {
        'It\'s': '"It\'s" is correct because it means "it is" — "it is going to rain".',
        'Its': '"Its" is a possessive adjective showing ownership; no noun follows here.',
        'It\'ll': '"It\'ll" means "it will" — "it will going to rain" is not grammatical.',
        'There\'s': '"There\'s" means "there is" — it cannot replace "it is" in this sentence.',
      }],
      ['The boys left ___ water bottles on the field after PE.', 'their', ['there', 'they\'re', 'theirs'], {
        'their': '"Their" is correct because it is a possessive adjective showing the bottles belong to the boys.',
        'there': '"There" is a place word (over there) or used with "there is/are".',
        'they\'re': '"They\'re" means "they are" — not a possessive adjective.',
        'theirs': '"Theirs" is a possessive pronoun that stands alone; it cannot come before a noun.',
      }],
      ['"___ the art room? I cannot find it," the new student asked.', 'Where\'s', ['Wares', 'Wears', 'Whereas'], {
        'Where\'s': '"Where\'s" is correct because it means "where is" — asking about the location of the art room.',
        'Wares': '"Wares" means goods for sale — unrelated to asking about location.',
        'Wears': '"Wears" means to wear clothing — unrelated to asking about location.',
        'Whereas': '"Whereas" is a conjunction meaning "on the other hand" — not used to ask where something is.',
      }],
      ['The teacher is pleased because ___ all focused during the lesson.', 'they\'re', ['their', 'there', 'theirs'], {
        'they\'re': '"They\'re" is correct because it means "they are" — "they are all focused".',
        'their': '"Their" is a possessive adjective; no noun follows here.',
        'there': '"There" is a place word; it does not replace "they are".',
        'theirs': '"Theirs" is a possessive pronoun showing ownership; it cannot replace "they are".',
      }],
      ['Place the books over ___, next to the reading corner.', 'there', ['their', 'they\'re', 'hear'], {
        'there': '"There" is correct because it refers to a specific place (next to the reading corner).',
        'their': '"Their" is a possessive adjective; it cannot indicate a location.',
        'they\'re': '"They\'re" means "they are" — not a place word.',
        'hear': '"Hear" is what you do with your ears; it sounds like "here" but is not a place word.',
      }],
      ['___ a long way from here to the community library.', 'It\'s', ['Its', 'It\'ll', 'There\'s'], {
        'It\'s': '"It\'s" is correct because it means "it is" — "it is a long way".',
        'Its': '"Its" is a possessive adjective; no ownership is being shown here.',
        'It\'ll': '"It\'ll" means "it will" — "it will a long way" is not grammatical.',
        'There\'s': '"There\'s" means "there is" — it cannot replace "it is" in this sentence.',
      }],
      ['Do you know ___ backpack this is? It has no name tag.', 'whose', ['who\'s', 'whos', 'who'], {
        'whose': '"Whose" is correct because it asks about ownership — who does the backpack belong to?',
        'who\'s': '"Who\'s" means "who is" or "who has" — not asking about ownership.',
        'whos': '"Whos" is not a real word.',
        'who': '"Who" asks about the identity of a person, not ownership of an object.',
      }],
      ['"___ your favourite book so far?" the librarian asked.', 'What\'s', ['Whats', 'What\'re', 'Whatever'], {
        'What\'s': '"What\'s" is correct because it means "what is" — "what is your favourite book?"',
        'Whats': '"Whats" is not a real word — the contraction needs an apostrophe.',
        'What\'re': '"What\'re" means "what are" — "what are your favourite book" is grammatically wrong.',
        'Whatever': '"Whatever" means "anything that" — not used to ask a direct question.',
      }],
      ['___ going to be the class chairperson this term?', 'Who\'s', ['Whose', 'Whos', 'Who'], {
        'Who\'s': '"Who\'s" is correct because it means "who is" — "who is going to be the chairperson?"',
        'Whose': '"Whose" asks about ownership; the question is about who will be chairperson, not ownership.',
        'Whos': '"Whos" is not a real word — the contraction needs an apostrophe.',
        'Who': '"Who" alone without the verb would leave the sentence incomplete — "who\'s" (who is) is needed.',
      }],
      ['The team collected all ___ equipment before leaving the field.', 'its', ['it\'s', 'their', 'theirs'], {
        'its': '"Its" is correct because it is a possessive adjective showing the equipment belongs to the team.',
        'it\'s': '"It\'s" means "it is" or "it has" — not a possessive adjective.',
        'their': '"Their" is for multiple separate owners; "team" is a singular collective noun.',
        'theirs': '"Theirs" stands alone and cannot come before a noun like "equipment".',
      }],
      ['She wore ___ new school shoes for the first time on Monday.', 'her', ['hers', 'she\'s', 'herself'], {
        'her': '"Her" is correct because it is a possessive adjective coming before the noun "new school shoes".',
        'hers': '"Hers" is a possessive pronoun that stands alone; it cannot come before a noun.',
        'she\'s': '"She\'s" means "she is" or "she has" — not a possessive adjective.',
        'herself': '"Herself" is a reflexive pronoun, not a possessive adjective.',
      }],
      ['We packed ___ lunches the night before the excursion.', 'our', ['ours', 'we\'re', 'hour'], {
        'our': '"Our" is correct because it is a possessive adjective coming before the noun "lunches".',
        'ours': '"Ours" is a possessive pronoun that stands alone; it cannot come before a noun.',
        'we\'re': '"We\'re" means "we are" — not a possessive adjective.',
        'hour': '"Hour" means a unit of time — it sounds like "our" but has a completely different meaning.',
      }],
      ['___ been three weeks since the class started the project.', 'It\'s', ['Its', 'It', 'It\'ll'], {
        'It\'s': '"It\'s" is correct because it means "it has" here — "it has been three weeks".',
        'Its': '"Its" is a possessive adjective; no ownership is being shown here.',
        'It': '"It" alone has no auxiliary verb — "it has been" needs "It\'s".',
        'It\'ll': '"It\'ll" means "it will" — "it will been" is not grammatical.',
      }],
      ['The guide showed us ___ to find the emergency exits.', 'where', ['were', 'wear', 'there'], {
        'where': '"Where" is correct because it means "the place at which" — the guide showed the location of the exits.',
        'were': '"Were" is a past tense of "to be"; it does not show location.',
        'wear': '"Wear" means to put on clothing — unrelated to showing a location.',
        'there': '"There" is a place marker; "where to find" is the correct phrase for showing location.',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return {
      subskill: 'homophones',
      q,
      choices: buildChoices(answer, ds),
      answer,
      explain: 'Homophones sound the same but are spelled differently. its = belonging to it; it\'s = it is/it has. their = belonging to them; there = place; they\'re = they are. your = belonging to you; you\'re = you are. whose = belonging to whom; who\'s = who is.',
      optionExplanations,
    };
  },
  wordForms(level, i) {
    const rows = [
      ['The judges were impressed by the ___ of her piano performance.', 'brilliance', ['brilliant', 'brilliantly', 'brillianted'], {
        'brilliance': '"Brilliance" is correct because after "the" and "of", a noun is needed.',
        'brilliant': '"Brilliant" is an adjective describing a noun; after "the…of", a noun is needed.',
        'brilliantly': '"Brilliantly" is an adverb; after "the…of", a noun is needed.',
        'brillianted': '"Brillianted" is not a real word.',
      }],
      ['The school counsellor encouraged the pupils to be ___ of their own feelings.', 'aware', ['awareness', 'awared', 'unaware'], {
        'aware': '"Aware" is correct because after "to be", an adjective is needed to describe the pupils.',
        'awareness': '"Awareness" is a noun; after "to be", an adjective like "aware" is needed.',
        'awared': '"Awared" is not a real word.',
        'unaware': '"Unaware" means not knowing; the counsellor is encouraging pupils to be conscious, not unaware.',
      }],
      ['The committee made a ___ to plant more trees along the school path.', 'decision', ['decide', 'decisive', 'decisively'], {
        'decision': '"Decision" is correct because after "a" and before "to", a noun is needed.',
        'decide': '"Decide" is a verb; after "a", a noun is needed.',
        'decisive': '"Decisive" is an adjective; after "a…to", a noun is needed.',
        'decisively': '"Decisively" is an adverb; after "a…to", a noun is needed.',
      }],
      ['He spoke ___ when addressing the crowd at the assembly.', 'confidently', ['confident', 'confidence', 'confide'], {
        'confidently': '"Confidently" is correct because it is an adverb describing how he spoke — modifying the verb.',
        'confident': '"Confident" is an adjective; here the word must describe the action of speaking.',
        'confidence': '"Confidence" is a noun; an adverb is needed to describe the verb.',
        'confide': '"Confide" is a verb meaning to share a secret; it does not describe how someone speaks.',
      }],
      ['The ___ of the volunteers was evident from the start.', 'dedication', ['dedicated', 'dedicatedly', 'dedicate'], {
        'dedication': '"Dedication" is correct because after "the" and before "of", a noun is needed.',
        'dedicated': '"Dedicated" is an adjective; after "the…of", a noun is needed.',
        'dedicatedly': '"Dedicatedly" is an adverb; after "the…of", a noun is needed.',
        'dedicate': '"Dedicate" is a verb; after "the…of", a noun is needed.',
      }],
      ['Her ___ response impressed the panel of judges.', 'creative', ['creation', 'creatively', 'creativity'], {
        'creative': '"Creative" is correct because it is an adjective describing the noun "response".',
        'creation': '"Creation" is a noun; before "response", an adjective is needed.',
        'creatively': '"Creatively" is an adverb; before a noun like "response", an adjective is needed.',
        'creativity': '"Creativity" is a noun; before "response", an adjective is needed.',
      }],
      ['The ___ of the new facilities was announced at the school open day.', 'completion', ['complete', 'completely', 'completed'], {
        'completion': '"Completion" is correct because after "the" and before "of", a noun is needed.',
        'complete': '"Complete" is an adjective or verb; after "the…of", a noun is needed.',
        'completely': '"Completely" is an adverb; after "the…of", a noun is needed.',
        'completed': '"Completed" is a past tense verb or adjective; after "the…of", a noun is needed.',
      }],
      ['The athlete trained with great ___ to prepare for the national competition.', 'determination', ['determined', 'determinedly', 'determine'], {
        'determination': '"Determination" is correct because after "great", a noun is needed.',
        'determined': '"Determined" is an adjective; after "great", a noun is needed.',
        'determinedly': '"Determinedly" is an adverb; after "great", a noun is needed.',
        'determine': '"Determine" is a verb; after "great", a noun is needed.',
      }],
      ['The audience applauded ___ at the end of the performance.', 'enthusiastically', ['enthusiastic', 'enthusiasm', 'enthuse'], {
        'enthusiastically': '"Enthusiastically" is correct because it is an adverb describing how the audience applauded.',
        'enthusiastic': '"Enthusiastic" is an adjective; here the word must describe the verb "applauded".',
        'enthusiasm': '"Enthusiasm" is a noun; an adverb is needed to describe the verb.',
        'enthuse': '"Enthuse" is a verb; an adverb is needed to describe how the audience applauded.',
      }],
      ['The doctor explained that the patient\'s ___ was remarkable.', 'recovery', ['recover', 'recovered', 'recoverable'], {
        'recovery': '"Recovery" is correct because after a possessive ("patient\'s") and before "was", a noun is needed.',
        'recover': '"Recover" is a verb; after a possessive, a noun is needed.',
        'recovered': '"Recovered" is a past tense verb or adjective; after "the patient\'s", a noun is needed.',
        'recoverable': '"Recoverable" is an adjective; after the possessive, a noun is needed.',
      }],
      ['The principal reminded pupils that ___ is key to doing well.', 'perseverance', ['persevere', 'perseverant', 'persevering'], {
        'perseverance': '"Perseverance" is correct because after "that" and before "is", a noun (the subject) is needed.',
        'persevere': '"Persevere" is a verb; a noun is needed as the subject of "is key".',
        'perseverant': '"Perseverant" is not a standard adjective — "persevering" or "persistent" would be used instead.',
        'persevering': '"Persevering" is an adjective or gerund; "perseverance" is the correct noun form here.',
      }],
      ['The science teacher gave a clear ___ of how photosynthesis works.', 'explanation', ['explain', 'explainable', 'explanatory'], {
        'explanation': '"Explanation" is correct because after "a clear" and before "of", a noun is needed.',
        'explain': '"Explain" is a verb; after "a clear…of", a noun is needed.',
        'explainable': '"Explainable" is an adjective; after "a clear…of", a noun is needed.',
        'explanatory': '"Explanatory" is an adjective meaning "serving to explain"; a noun is needed after "a clear".',
      }],
      ['The committee was ___ about the new timetable changes.', 'optimistic', ['optimism', 'optimistically', 'optimist'], {
        'optimistic': '"Optimistic" is correct because after "was", an adjective is needed to describe the committee.',
        'optimism': '"Optimism" is a noun; after "was", an adjective is needed.',
        'optimistically': '"Optimistically" is an adverb; after the linking verb "was", an adjective is needed.',
        'optimist': '"Optimist" is a noun for a person; after "was", an adjective is needed.',
      }],
      ['The ___ of the event was handled by a team of senior pupils.', 'organisation', ['organise', 'organised', 'organisational'], {
        'organisation': '"Organisation" is correct because after "the" and before "of", a noun is needed.',
        'organise': '"Organise" is a verb; after "the…of", a noun is needed.',
        'organised': '"Organised" is a past tense verb or adjective; after "the…of", a noun is needed.',
        'organisational': '"Organisational" is an adjective; after "the…of", a noun is needed.',
      }],
      ['She spoke with great ___ despite being the youngest speaker.', 'maturity', ['mature', 'maturely', 'maturing'], {
        'maturity': '"Maturity" is correct because after "great", a noun is needed.',
        'mature': '"Mature" is an adjective or verb; after "great", a noun is needed.',
        'maturely': '"Maturely" is an adverb; after "great", a noun is needed.',
        'maturing': '"Maturing" is a verb form or adjective; after "great", a noun is needed.',
      }],
      ['The ___ between the two teams was intense throughout the final match.', 'competition', ['compete', 'competitive', 'competitively'], {
        'competition': '"Competition" is correct because after "the" and before "between", a noun is needed.',
        'compete': '"Compete" is a verb; after "the…between", a noun is needed.',
        'competitive': '"Competitive" is an adjective; after "the…between", a noun is needed.',
        'competitively': '"Competitively" is an adverb; after "the…between", a noun is needed.',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return {
      subskill: 'word_forms',
      q,
      choices: buildChoices(answer, ds),
      answer,
      explain: 'Word forms: nouns name things (dedication, completion); adjectives describe nouns (dedicated, complete); adverbs describe verbs/adjectives (dedicatedly, completely); verbs show action (dedicate, complete). Identify the role the blank plays in the sentence before choosing the form.',
      optionExplanations,
    };
  },
  gerundInfinitive(level, i) {
    const rows = [
      ['She enjoys ___ the piano for an hour every evening.', 'playing', ['play', 'to play', 'played'], {
        'playing': '"Playing" is correct because "enjoy" always takes a gerund (-ing form).',
        'play': '"Play" is base form; after "enjoy", the gerund "playing" is needed.',
        'to play': '"To play" is an infinitive; "enjoy" never takes an infinitive — it takes a gerund.',
        'played': '"Played" is simple past; after "enjoy", a gerund is needed.',
      }],
      ['We managed ___ the last bus just in time.', 'to catch', ['catching', 'caught', 'catch'], {
        'to catch': '"To catch" is correct because "manage" always takes an infinitive (to + verb).',
        'catching': '"Catching" is a gerund; "manage" always takes an infinitive.',
        'caught': '"Caught" is simple past; after "managed", an infinitive is needed.',
        'catch': '"Catch" is base form; "manage" takes "to + verb", not the base form alone.',
      }],
      ['He decided ___ in the school play this year.', 'to take part', ['taking part', 'took part', 'take part'], {
        'to take part': '"To take part" is correct because "decide" always takes an infinitive.',
        'taking part': '"Taking part" is a gerund; "decide" takes an infinitive, not a gerund.',
        'took part': '"Took part" is simple past; after "decided", an infinitive is needed.',
        'take part': '"Take part" is base form; "decide" takes "to + verb", not the base form alone.',
      }],
      ['Please finish ___ your worksheet before the bell rings.', 'doing', ['to do', 'done', 'did'], {
        'doing': '"Doing" is correct because "finish" always takes a gerund (-ing form).',
        'to do': '"To do" is an infinitive; "finish" never takes an infinitive — it takes a gerund.',
        'done': '"Done" is a past participle; after "finish", a gerund is needed.',
        'did': '"Did" is simple past; after "finish", a gerund is needed.',
      }],
      ['Mei hopes ___ a doctor when she grows up.', 'to become', ['becoming', 'become', 'became'], {
        'to become': '"To become" is correct because "hope" always takes an infinitive.',
        'becoming': '"Becoming" is a gerund; "hope" takes an infinitive, not a gerund.',
        'become': '"Become" is base form; "hope" takes "to + verb", not the base form alone.',
        'became': '"Became" is simple past; after "hopes", an infinitive is needed.',
      }],
      ['I remember ___ my water bottle this morning — it is safely in my bag.', 'packing', ['to pack', 'packed', 'pack'], {
        'packing': '"Packing" is correct because "remember + gerund" means recalling a past action (I remember doing it — it happened).',
        'to pack': '"To pack" would mean I remember that I need to pack it — a future obligation, but the speaker says it is already in the bag.',
        'packed': '"Packed" is simple past; "remember" here needs the gerund to show a recalled past action.',
        'pack': '"Pack" is base form; "remember" takes a gerund to recall a past action.',
      }],
      ['He stopped ___ the view before continuing the hike.', 'to admire', ['admiring', 'admired', 'admire'], {
        'to admire': '"To admire" is correct because "stop + infinitive" means he paused in order to do something else.',
        'admiring': '"Admiring" would mean he stopped the action of admiring — but here he paused the hike to look.',
        'admired': '"Admired" is simple past; "stop" here takes an infinitive to show purpose.',
        'admire': '"Admire" is base form; "stopped to admire" is the correct phrase for stopping in order to do something.',
      }],
      ['The coach suggested ___ earlier to warm up properly.', 'arriving', ['to arrive', 'arrived', 'arrive'], {
        'arriving': '"Arriving" is correct because "suggest" always takes a gerund.',
        'to arrive': '"To arrive" is an infinitive; "suggest" never takes an infinitive — it takes a gerund.',
        'arrived': '"Arrived" is simple past; after "suggested", a gerund is needed.',
        'arrive': '"Arrive" is base form; "suggest" takes a gerund, not the base form alone.',
      }],
      ['She agreed ___ the class presentation on behalf of the group.', 'to give', ['giving', 'gave', 'give'], {
        'to give': '"To give" is correct because "agree" always takes an infinitive.',
        'giving': '"Giving" is a gerund; "agree" takes an infinitive, not a gerund.',
        'gave': '"Gave" is simple past; after "agreed", an infinitive is needed.',
        'give': '"Give" is base form; "agree" takes "to + verb", not the base form alone.',
      }],
      ['They avoided ___ the busy road during the morning rush.', 'crossing', ['to cross', 'crossed', 'cross'], {
        'crossing': '"Crossing" is correct because "avoid" always takes a gerund.',
        'to cross': '"To cross" is an infinitive; "avoid" never takes an infinitive — it takes a gerund.',
        'crossed': '"Crossed" is simple past; after "avoided", a gerund is needed.',
        'cross': '"Cross" is base form; "avoid" takes a gerund, not the base form alone.',
      }],
      ['My brother plans ___ computing at the polytechnic next year.', 'to study', ['studying', 'studied', 'study'], {
        'to study': '"To study" is correct because "plan" always takes an infinitive.',
        'studying': '"Studying" is a gerund; "plan" takes an infinitive, not a gerund.',
        'studied': '"Studied" is simple past; after "plans", an infinitive is needed.',
        'study': '"Study" is base form; "plan" takes "to + verb", not the base form alone.',
      }],
      ['Instead of ___ the escalator, they climbed the stairs for exercise.', 'taking', ['take', 'to take', 'taken'], {
        'taking': '"Taking" is correct because after a preposition ("of"), a gerund is always needed.',
        'take': '"Take" is base form; after the preposition "of", a gerund is required.',
        'to take': '"To take" is an infinitive; after a preposition, a gerund (not an infinitive) is needed.',
        'taken': '"Taken" is a past participle; after the preposition "of", a gerund is needed.',
      }],
      ['The class kept ___ questions even after the lesson ended.', 'asking', ['to ask', 'asked', 'ask'], {
        'asking': '"Asking" is correct because "keep" always takes a gerund.',
        'to ask': '"To ask" is an infinitive; "keep" takes a gerund, not an infinitive.',
        'asked': '"Asked" is simple past; after "kept", a gerund is needed.',
        'ask': '"Ask" is base form; "keep" takes a gerund, not the base form alone.',
      }],
      ['He forgot ___ his PE kit at home, so he borrowed a spare set.', 'to bring', ['bringing', 'brought', 'bring'], {
        'to bring': '"To bring" is correct because "forget + infinitive" means he failed to do something — he did not remember to bring it.',
        'bringing': '"Bringing" would mean he forgot an action he had already done; here he failed to do the action.',
        'brought': '"Brought" is simple past; "forget" here takes an infinitive.',
        'bring': '"Bring" is base form; "forgot to + verb" is the correct pattern.',
      }],
      ['The volunteers offered ___ the elderly residents to the community hall.', 'to escort', ['escorting', 'escorted', 'escort'], {
        'to escort': '"To escort" is correct because "offer" always takes an infinitive.',
        'escorting': '"Escorting" is a gerund; "offer" takes an infinitive, not a gerund.',
        'escorted': '"Escorted" is simple past; after "offered", an infinitive is needed.',
        'escort': '"Escort" is base form; "offer" takes "to + verb", not the base form alone.',
      }],
      ['She practises ___ her lines for the drama every night before bed.', 'reciting', ['to recite', 'recited', 'recite'], {
        'reciting': '"Reciting" is correct because "practise" always takes a gerund.',
        'to recite': '"To recite" is an infinitive; "practise" never takes an infinitive — it takes a gerund.',
        'recited': '"Recited" is simple past; after "practises", a gerund is needed.',
        'recite': '"Recite" is base form; "practise" takes a gerund, not the base form alone.',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return {
      subskill: 'gerund_infinitive',
      q,
      choices: buildChoices(answer, ds),
      answer,
      explain: 'Certain verbs take gerunds (-ing forms), others take infinitives (to + verb). Some, like "stop" and "remember", change meaning depending on which is used.',
      optionExplanations,
    };
  },
  mixedGrammar(level, i) {
    const rows = [
      ['Neither the prefect nor the players ___ responsible for the delay.', 'were', ['was', 'is', 'has'], {
        'were': '"Were" is correct: with "neither … nor", the verb agrees with the nearer subject, "the players", which is plural.',
        'was': '"Was" would agree with "the prefect", but the verb follows the nearer subject, "the players".',
        'is': '"Is" is for one, but the nearer subject, "the players", is more than one.',
        'has': '"Has responsible" is not English. We need a form of "be": "were responsible".',
      }],
      ['By next June, she ___ this school for six years.', 'will have attended', ['has attended', 'attended', 'attends'], {
        'will have attended': '"Will have attended" is correct: "By next June" looks ahead to a future point and counts the years up to it.',
        'has attended': '"Has attended" counts up to now, but "By next June" points to the future.',
        'attended': '"Attended" is past, but "next June" is in the future.',
        'attends': '"Attends" is for now or every day. "By next June … for six years" needs "will have attended".',
      }],
      ['The worksheet, ___ was printed yesterday, is already outdated.', 'which', ['who', 'whom', 'whose'], {
        'which': '"Which" is correct: it stands for the worksheet, a thing, and it begins the extra information between the commas.',
        'who': '"Who" is for people, but a worksheet is a thing.',
        'whom': '"Whom" is for people, but a worksheet is a thing.',
        'whose': '"Whose" shows belonging and needs a noun after it, like "whose pages". Here the word stands for the worksheet itself.',
      }],
      ['If they had checked the map earlier, they ___ lost.', 'would not have got', ['do not get', 'will not get', 'have not got'], {
        'would not have got': '"Would not have got" is correct: "If they had checked" imagines a past that did not happen, so the result is "would have" + past participle.',
        'do not get': '"Do not get" is present, but "If they had checked" is about the past.',
        'will not get': '"Will not get" is for a real future. This sentence imagines a past that did not happen.',
        'have not got': '"Have not got" describes now. After "If they had …", the result needs "would not have got".',
      }],
      ['Hardly anyone ___ that the old library would close so suddenly.', 'expected', ['expects', 'has expected', 'is expecting'], {
        'expected': '"Expected" is correct: "would close" shows the sentence looks back at the past, so the main verb is past too. ("had expected" would also be correct.)',
        'expects': '"Expects" is present, but "would close" shows the sentence looks back at the past.',
        'has expected': '"Has expected" reaches up to now, which does not match "would close". Looking back, we use "expected".',
        'is expecting': '"Is expecting" is about now, but "would close" looks back at the past.',
      }],
      ['The athletes, most of ___ are still teenagers, set a new national record.', 'whom', ['who', 'which', 'whose'], {
        'whom': '"Whom" is correct: it stands for the athletes, who are people, and it comes straight after the word "of".',
        'who': 'Straight after a word like "of", we use "whom", not "who": "most of whom".',
        'which': '"Which" is for things, but athletes are people.',
        'whose': '"Whose" shows belonging and needs a noun after it, like "whose coach". There is no noun here.',
      }],
      ['Either Lisa or her brothers ___ going to lead the orientation tour.', 'are', ['is', 'was', 'has'], {
        'are': '"Are" is correct: with "either … or", the verb agrees with the nearer subject, "her brothers", which is plural.',
        'is': '"Is" would agree with "Lisa", but the verb follows the nearer subject, "her brothers".',
        'was': '"Was" is for one, but the nearer subject, "her brothers", is more than one.',
        'has': '"Has going" is not English. "Going to" needs a form of "be": "are going".',
      }],
      ['By the time the festival ends tonight, the dancers ___ for nearly five hours.', 'will have been performing', ['have performed', 'performed', 'will perform'], {
        'will have been performing': '"Will have been performing" is correct: "By the time … tonight" looks ahead, and "for nearly five hours" counts how long they keep going up to then.',
        'have performed': '"Have performed" counts up to now, but the festival ends tonight, in the future.',
        'performed': '"Performed" is past, but the festival ends tonight, in the future.',
        'will perform': '"Will perform" says what will happen. "By the time" and "for nearly five hours" need a form that counts up to that point: "will have been performing".',
      }],
      // Review 2026-10-08: "The lost kitten returned to its owner" is correct
      // English (the kitten can go back by itself). "by a kind passer-by"
      // names who did it, which makes the passive necessary.
      ['The lost kitten ___ to its owner by a kind passer-by who read the number on its collar.', 'was returned', ['returned', 'has returned', 'is returning'], {
        'was returned': '"Was returned" is correct: "by a kind passer-by" tells us someone else did the returning, so we need the passive "was returned".',
        'returned': '"Returned" would mean the kitten went back by itself, but "by a kind passer-by" shows someone else took it back.',
        'has returned': '"Has returned" makes the kitten do the action. "By a kind passer-by" needs the passive "was returned".',
        'is returning': '"Is returning" is about now, and it makes the kitten do the action. "By a kind passer-by" needs "was returned".',
      }],
      ['Should it ___ tomorrow, the outdoor lesson will move to the hall.', 'rain', ['rains', 'rained', 'is raining'], {
        'rain': '"Rain" is correct: "Should it rain" means "If it rains". After "should", the verb stays in its base form.',
        'rains': 'After "should", the verb has no -s: "should it rain".',
        'rained': 'After "should", the verb stays in its base form: "rain", not "rained".',
        'is raining': 'After "should", we use the base verb "rain", not "is raining".',
      }],
      ['The book ___ I was reading at lunch belongs to my elder sister.', 'that', ['who', 'whose', 'whom'], {
        'that': '"That" is correct: it stands for the book, a thing. ("Which" would also be correct here.)',
        'who': '"Who" is for people, but a book is a thing.',
        'whose': '"Whose" shows belonging and needs a noun after it. Here the word stands for the book itself.',
        'whom': '"Whom" is for people, but a book is a thing.',
      }],
      ['Mei said that she ___ how to swim before she turned six.', 'had learnt', ['has learnt', 'learns', 'is learning'], {
        'had learnt': '"Had learnt" is correct: she learnt before she turned six, long before she said it, so we use the past perfect. ("Mei said that she learnt…" is also correct English.)',
        'has learnt': '"Has learnt" cannot go with a finished time like "before she turned six".',
        'learns': '"Learns" is for now or every day, but "before she turned six" is in the past.',
        'is learning': '"Is learning" means now, but "before she turned six" is in the past.',
      }],
    ];
    const [q, answer, ds, optionExplanations] = rotate(rows, i);
    return { subskill: 'exam_mix', q, choices: buildChoices(answer, ds), answer, explain: 'Use every clue in the sentence — the subject, the time words and the linking words — to choose the right form.', optionExplanations };
  },
};

/**
 * Keep one item per seed question, renumbering ids so they stay contiguous.
 *
 * Each category is generated by rotating through a fixed list of authored
 * sentences, so asking for 101 items from a list of ~18 produces every
 * sentence about six times. Those copies used to be disguised by a
 * scene-setting wrapper; without the wrapper they are simply repeats, and a
 * child working through a category would meet the same sentence again and
 * again.
 *
 * So the bank now reports what it actually holds. The remedy for a thin
 * category is more authored sentences in its builder — not more copies of
 * the ones already there.
 *
 * @template {{ seedId: string, id: string }} T
 * @param {T[]} items
 * @returns {T[]}
 */
function dedupeBySeed(items) {
  const seen = new Set();
  const out = [];
  for (const item of items) {
    if (seen.has(item.seedId)) continue;
    seen.add(item.seedId);
    out.push(item);
  }
  // Ids carry a sequence number; renumber so gaps don't appear after culling.
  return out.map((item, i) => ({
    ...item,
    id: item.id.replace(/\d+$/, String(i + 1).padStart(3, '0')),
  }));
}

/**
 * Give the early-years items that had no per-option feedback their own: P1
 * pronouns name the word the pronoun stands for; simple past names the time
 * clue and what each other verb form is. Applied before name variation.
 */
function withEarlyExplanations(spec, category) {
  if (spec.optionExplanations) return spec;
  if (category === 'pronouns' && P1_PRONOUN_EXPLANATIONS[spec.q]) {
    return { ...spec, optionExplanations: P1_PRONOUN_EXPLANATIONS[spec.q] };
  }
  if (category === 'simplePast') {
    return { ...spec, optionExplanations: makeSimplePastExplanations(spec) };
  }
  return spec;
}

function buildLevel(level) {
  const categories = LEVEL_CATEGORY_PLAN[level];
  const items = [];
  const sessionSeed = Math.floor(Math.random() * 10);

  const makeItem = (category, spec, localOffset) => {
    const indefinite = category === 'articles' &&
      /^(a|an)$/i.test(spec.answer) && spec.choices.some(choice => /^the$/i.test(choice)) &&
      !/^choose (?:a or an|the indefinite article)/i.test(spec.q);
    const teachingStem = /^If you feel unwell, you ___ see the school nurse\.$/.test(spec.q)
      ? `Choose the modal that gives advice: ${spec.q}`
      : spec.q;
    const variant = contextualizeMcqQuestion(indefinite ? `Choose a or an: ${teachingStem}` : teachingStem);
    const item = {
      id: `g-${level.toLowerCase()}-${category}-${String(localOffset + 1).padStart(3, '0')}`,
      level,
      category,
      subskill: spec.subskill,
      // Difficulty comes from the seed's own demands (choice closeness,
      // reading load) — never from its position in the rotation.
      difficulty: deriveMcqDifficulty({ q: spec.q, answer: spec.answer, choices: spec.choices, level }),
      // One identity per seed question: wrapper frames and pupil-name swaps
      // do not create a "new" question for review scheduling or analytics.
      seedId: `g:${mcqSeedKey({ q: spec.q, category, answer: spec.answer })}`,
      q: variant.question,
      questionType: variant.questionType,
      choices: spec.choices,
      answer: spec.answer,
      explain: spec.explain,
    };
    // Prefer builder-authored per-choice explanations; otherwise fall back to
    // generic ones built from the category rule so every wrong answer teaches.
    item.optionExplanations = spec.optionExplanations
      || makeFallbackOptionExplanations(item.answer, item.choices, GRAMMAR_TIPS[category]);
    if (indefinite || teachingStem !== spec.q) item.editorialUpdate = true;
    if (spec.gradeFocus) item.gradeFocus = true;
    if (spec.agreementCue) item.agreementCue = spec.agreementCue;
    if (spec.clueWords) {
      item.clueWords = spec.clueWords;
    } else if (CLUE_CATEGORIES.has(category)) {
      // Derive the evidence words a teacher would underline (time markers,
      // quantity words, comparison signals) for guided mode and cues.
      const derived = deriveClueWords(spec.q);
      if (derived.length) item.clueWords = derived;
    }
    if (spec.reasoning) item.reasoning = spec.reasoning;
    // A strand like Simple Past spans six years of teaching points. Tag the
    // item with the spiral step it actually belongs to, so a P4 pupil is
    // taught "Simple Past vs Past Continuous" rather than the P1 intro rule.
    const step = getStrandLevel(category, level);
    if (step) {
      item.spiralStep = `${category}:${level}`;
      item.spiralLabel = step.label;
    }
    // Context type reflects the seed sentence, not the presentation wrapper
    // (some wrappers add a sentence of their own).
    item.contextType = inferQuestionContextType(spec.q);
    return item;
  };

  for (const category of categories) {
    for (let localOffset = 0; localOffset < MIN_QUESTIONS_PER_SCOPE; localOffset += 1) {
      const localIndex = sessionSeed + localOffset;
      const spec = varyMcqNames(withEarlyExplanations(GRAMMAR_BUILDERS[category](level, localIndex), category), localOffset);
      items.push(makeItem(category, spec, localOffset));
    }
    // Extra hand-written rows for this skill and level. They share the
    // builder's subskill and rule explanation, and carry their own feedback
    // for every choice.
    const extras = extraGrammarSpecs(category, level);
    if (extras.length) {
      const { subskill, explain } = GRAMMAR_BUILDERS[category](level, 0);
      extras.forEach((extra, k) => {
        const spec = {
          subskill,
          q: extra.q,
          choices: buildChoices(extra.answer, extra.distractors),
          answer: extra.answer,
          explain,
          optionExplanations: extra.optionExplanations,
          gradeFocus: extra.gradeFocus,
        };
        items.push(makeItem(category, spec, MIN_QUESTIONS_PER_SCOPE + k));
      });
    }
  }

  return dedupeBySeed(items);
}

export const GRAMMAR_MCQ_ITEMS = Object.fromEntries(
  GRAMMAR_MCQ_LEVELS.map(level => [level, buildLevel(level)]),
);

/** Build a fresh item set for one level with a new random seed — call this each session. */
export function buildGrammarMcqLevel(level) {
  return buildLevel(level);
}
