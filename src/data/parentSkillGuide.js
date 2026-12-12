/**
 * Why each skill matters and a two-minute way to practise it at home, for
 * the parent report card and the WhatsApp parent update.
 *
 * Each tip needs nothing but talk, paper or a book already in the house, and
 * fits into two minutes, so it can happen at dinner or on the way to school.
 * Skills not listed fall back to their domain's lines.
 */

/** @typedef {{ why: string, tip: string }} SkillGuideEntry */

/** @type {Readonly<Record<string, SkillGuideEntry>>} */
export const SKILL_GUIDE = Object.freeze({
  articles: {
    why: 'Choosing "a", "an" or "the" correctly is one of the first things that makes a sentence sound right.',
    tip: 'Point at things around you and take turns naming them with "a" or "an": an apple, a cup, an umbrella.',
  },
  pronouns: {
    why: 'Pronouns stop writing from repeating names and make it clear who is doing what.',
    tip: 'Tell a one-line story about a family member, then ask your child to say it again using he, she or they.',
  },
  demonstratives: {
    why: '"This", "that", "these" and "those" show near and far, one and many, in one small word.',
    tip: 'Hold one object close and point at another across the room. Your child says "this ..." and "that ...".',
  },
  whQuestions: {
    why: 'Asking and answering who, what, where, when and why questions is the base of reading comprehension.',
    tip: 'After any short video or story, your child asks you one "why" question and you ask them one back.',
  },
  svAgreement: {
    why: 'Matching the verb to the subject (he runs, they run) is one of the most common slips in children\'s writing.',
    tip: 'Say a sentence about one person, like "The dog barks". Your child changes it to many: "The dogs bark".',
  },
  simplePast: {
    why: 'Telling what already happened needs past tense verbs, and many common ones are irregular (go, went).',
    tip: 'At dinner, your child tells you three things they did today. Listen for words like went, ate and saw.',
  },
  presentCont: {
    why: 'Describing what is happening right now uses "is" or "are" with an -ing word.',
    tip: 'Look out of a window together and take turns saying what someone is doing: "The man is walking."',
  },
  pastCont: {
    why: 'This tense sets the scene in stories: "It was raining when ...".',
    tip: 'Start a sentence with "I was ... when", and let your child finish it with something that suddenly happened.',
  },
  futureTense: {
    why: 'Talking about plans with "will" or "going to" comes up every day, in speech and in writing.',
    tip: 'Plan tomorrow together out loud. Your child says three sentences with "will" or "going to".',
  },
  prepositions: {
    why: 'Small words like in, on, under and at tell where and when, and they are easy to mix up.',
    tip: 'Hide a small toy and give one clue with a place word: "It is under the cushion." Then swap roles.',
  },
  quantifiers: {
    why: 'Words like some, much and many depend on whether a thing can be counted, which often trips children up.',
    tip: 'Look in the fridge together. Your child says "some" or "a few" or "a little" about three things they see.',
  },
  possessives: {
    why: 'The apostrophe in "Mia\'s bag" shows who owns something and is a common spelling slip.',
    tip: 'Pick up three things at home and ask "Whose is this?" Your child answers with a name and \'s: "It is Dad\'s."',
  },
  countableUncountable: {
    why: 'Knowing which nouns can be counted (apples) and which cannot (rice) decides many grammar answers.',
    tip: 'Name foods one by one. Your child says "can count" or "can\'t count", then says it with many or much.',
  },
  connectors: {
    why: 'Joining words like because, so and but turn short sentences into longer, clearer ones.',
    tip: 'Say half a sentence ending in "because" or "so", and let your child finish it. Then swap.',
  },
  conjunctions: {
    why: 'Joining words link ideas and show how they relate, which raises the level of writing.',
    tip: 'Give two short sentences, like "It rained. We stayed in." Your child joins them with one word.',
  },
  comparatives: {
    why: 'Comparing things (bigger, more careful) helps your child describe clearly.',
    tip: 'Pick two things in the room. Your child compares them in one sentence with an -er word or "more".',
  },
  superlatives: {
    why: 'Saying which is the most or the -est of a group makes descriptions sharper.',
    tip: 'Pick three family members. Your child says who is the tallest, the youngest or the funniest.',
  },
  homophones: {
    why: 'Words that sound alike but are spelt differently (there, their) need the meaning to choose the spelling.',
    tip: 'Say a short sentence aloud with a sound-alike word. Your child spells the right word in the air.',
  },
  punctuation: {
    why: 'Capital letters and full stops show where sentences start and end, so readers can follow.',
    tip: 'Your child writes two sentences about today, then checks for one capital and one full stop in each.',
  },
});

/** Lines for a skill the guide does not list, by domain. */
export const DOMAIN_GUIDE = Object.freeze({
  grammar: {
    why: 'Grammar helps your child say and write exactly what they mean.',
    tip: 'Have your child say one sentence about their day, then say it again in a different way.',
  },
  vocabulary: {
    why: 'Knowing more words makes reading easier and writing richer, and it helps with comprehension questions.',
    tip: 'Pick one new word from today. Your child uses it in a sentence at dinner and once more before bed.',
  },
  unknown: {
    why: 'This skill builds the English your child uses in reading, writing and speaking.',
    tip: 'Ask your child to show you one question from today in the app and explain how they got the answer.',
  },
});

/** Why telling two sounds apart matters, for the sounds section. */
export const SOUND_PAIR_WHY =
  'Hearing the difference between two sounds comes before reading and spelling words that use them.';

/**
 * A two-minute game for a pair of sounds the child mixes up.
 * @param {string} a sound in slash notation, e.g. '/s/'
 * @param {string} b
 * @param {string[]} [words] words where the mix-up happened
 */
export function soundPairTip(a, b, words = []) {
  const start = words.length ? ` Start with "${words[0]}".` : '';
  return `Say ${a} and then ${b} while your child watches your mouth and copies. Then say five words slowly and ask: ${a} or ${b}?${start}`;
}

/**
 * The guide entry for a skill: its own lines if listed, else its domain's.
 * @param {string|undefined} skill
 * @param {string|undefined} domain
 * @returns {SkillGuideEntry}
 */
export function guideFor(skill, domain) {
  if (skill && SKILL_GUIDE[skill]) return SKILL_GUIDE[skill];
  const key = domain === 'vocab' ? 'vocabulary' : domain;
  return DOMAIN_GUIDE[key] || DOMAIN_GUIDE.unknown;
}
