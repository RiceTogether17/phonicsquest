/**
 * PhonicsQuest – Cloze Castle Quest Data (Grammar Cloze)
 *
 * Singapore Primary 1–6 grammar cloze passages organised by level → category.
 * Each category tests a specific grammar concept with 3 passages of 3–4 blanks.
 *
 * SPIRAL PROGRESSION MODEL
 * ────────────────────────────────────────────────────────────────────────────
 * Subject-verb agreement recurs: P1 → P2 → P3 → P4 → P5 (increasing complexity)
 * Conjunctions recur:            P2 → P3 → P5
 * Passive voice recurs:          P5 → P6
 * Tense builds:                  P2 (simplePast, presentCont) → P3 (pastCont) → P4 (future)
 * Conditionals recur:            P3 (Type 1 intro) → P5 (Types 1/2) → P6 (Types 2/3)
 * Modals recur:                  P4 (basic: should/must/may) → P5 (perfect: should have / could have)
 * Quantifiers recur:             P4 (basic: many/few/some) → P6 (complex: a great deal of / most of)
 * Countable/Uncountable recur:   P1 (a/an/some) → P2 (many/much) → P3 (a few/a little) → P4 (few/little) → P5 (fewer/less, too many/too much) → P6 (number/amount, a great deal of)
 *
 * Structure: passages[level][categoryKey] = [passage, passage, passage]
 */

// Category definitions are shared with Grammar MCQ — single source of truth.
export { GRAMMAR_CATEGORIES } from './grammarCategories.js';
import { passagesExtra } from './passagesExtra/index.js';
import { gradeGrammarPassages } from './gradeSpecificPassages.js';
import { MIN_QUESTIONS_PER_SCOPE, passageLead, contextualTitle } from './practiceExpansion.js';
import { GRAMMAR_CLOZE_ACCEPTABLE_ANSWERS, attachAcceptableAnswers } from './clozeAcceptableAnswers.js';
import { GRAMMAR_CLOZE_CLUES, attachAuthoredClues } from './clozeClues.js';

export const CLOZE_LEVEL_LABELS = {
  P1: 'Primary 1',
  P2: 'Primary 2',
  P3: 'Primary 3',
  P4: 'Primary 4',
  P5: 'Primary 5',
  P6: 'Primary 6',
};

export const CLOZE_LEVEL_ICONS = {
  P1: '🌱', P2: '🌿', P3: '🌳', P4: '🔥', P5: '💎', P6: '👑',
};

function mergePassageBanks(baseMap = {}, extraMap = {}) {
  const merged = {};
  const levelKeys = new Set([...Object.keys(baseMap), ...Object.keys(extraMap)]);

  for (const level of levelKeys) {
    const baseCategories = baseMap[level] || {};
    const extraCategories = extraMap[level] || {};
    const categoryKeys = new Set([...Object.keys(baseCategories), ...Object.keys(extraCategories)]);
    merged[level] = {};

    for (const category of categoryKeys) {
      const baseItems = Array.isArray(baseCategories[category]) ? baseCategories[category] : [];
      const extraItems = Array.isArray(extraCategories[category]) ? extraCategories[category] : [];
      merged[level][category] = [...baseItems, ...extraItems];
    }
  }

  return merged;
}

const basePassages = {
  P1: {
    articles: [
      {
        id: 'g-p1-art-01', title: 'My Family',
        text: 'I have ___ mother and ___ father. They live in ___ big house. I also have ___ older sister.',
        answers: ['a', 'a', 'a', 'an'],
        wordBank: ['a', 'a', 'a', 'an', 'the', 'an', 'the', 'a'],
        xp: 20,
        clues: [
          {
            blankIndex: 0,
            prompt: 'Which word comes right after the blank? It tells you which article to use.',
            acceptableSpans: ['mother'],
            partialSpans: [],
            clueType: 'noun-initial-consonant',
            explanation: '"mother" starts with the consonant sound "m", so we use "a" (not "an").',
          },
          {
            blankIndex: 3,
            prompt: 'Look at the word just after the blank. Does it start with a vowel or consonant sound?',
            acceptableSpans: ['older'],
            partialSpans: ['sister'],
            clueType: 'noun-initial-vowel',
            explanation: '"older" starts with the vowel sound "o", so we need "an" instead of "a".',
          },
        ],
      },
      {
        id: 'g-p1-art-02', title: 'At the Shop',
        text: 'I want ___ apple and ___ banana. ___ apple is red. ___ banana is yellow.',
        answers: ['an', 'a', 'The', 'The'],
        wordBank: ['an', 'a', 'The', 'The', 'a', 'an', 'A', 'An'],
        xp: 20,
      },
      {
        id: 'g-p1-art-03', title: 'My Classroom',
        text: 'There is ___ teacher in my class. She has ___ big desk. ___ whiteboard is on ___ wall.',
        answers: ['a', 'a', 'The', 'the'],
        wordBank: ['a', 'a', 'The', 'the', 'an', 'the', 'A', 'a'],
        xp: 20,
      },
    ],
    pronouns: [
      {
        id: 'g-p1-pro-01', title: 'My Friends',
        text: 'Tom is my friend. ___ likes to play. Sara is my friend too. ___ shares her toys. Tom, Sara and I are in the same class, so ___ play together every day.',
        answers: ['He', 'She', 'We'],
        wordBank: ['He', 'She', 'We', 'It', 'They', 'I'],
        xp: 20,
      },
      {
        id: 'g-p1-pro-02', title: 'Our Pets',
        text: 'I have a cat. ___ is fluffy. My brother has a dog. ___ is big. ___ love our pets very much.',
        answers: ['It', 'It', 'We'],
        wordBank: ['It', 'It', 'We', 'He', 'She', 'They'],
        xp: 20,
      },
      {
        id: 'g-p1-pro-03', title: 'At the Park',
        text: 'Ali and I went to the park. ___ played on the swings. Then ___ had ice cream. ___ mother called us home.',
        answers: ['We', 'we', 'His'],
        wordBank: ['We', 'we', 'His', 'They', 'he', 'My'],
        xp: 20,
      },
    ],
    svAgreement: [
      {
        id: 'g-p1-sva-01', title: 'The Playground',
        text: 'The children ___ playing. Tom ___ on the slide. The girls ___ skipping.',
        answers: ['are', 'is', 'are'],
        wordBank: ['are', 'is', 'are', 'am', 'was', 'were'],
        xp: 20,
        clues: [
          {
            blankIndex: 0,
            prompt: 'Which word tells you whether the subject is one person or many?',
            acceptableSpans: ['children'],
            partialSpans: ['The'],
            clueType: 'subject-clue',
            explanation: '"children" is plural (many), so we use "are" not "is".',
          },
          {
            blankIndex: 1,
            prompt: 'Is the subject one person or more than one person?',
            acceptableSpans: ['Tom'],
            partialSpans: [],
            clueType: 'subject-clue',
            explanation: '"Tom" is one person (singular), so we use "is".',
          },
          {
            blankIndex: 2,
            prompt: 'How many girls are there? Find the clue word.',
            acceptableSpans: ['girls'],
            partialSpans: ['The'],
            clueType: 'subject-clue',
            explanation: '"girls" is plural, so we use "are".',
          },
        ],
      },
      {
        id: 'g-p1-sva-02', title: 'Breakfast Time',
        text: 'I ___ my breakfast every morning. Mum ___ eggs for me. We ___ happy at breakfast.',
        answers: ['eat', 'cooks', 'are'],
        wordBank: ['eat', 'cooks', 'are', 'eats', 'cook', 'is'],
        xp: 20,
      },
      {
        id: 'g-p1-sva-03', title: 'My School',
        text: 'My teacher ___ very kind. The students ___ hard. I ___ in Primary 1.',
        answers: ['is', 'work', 'am'],
        wordBank: ['is', 'work', 'am', 'are', 'works', 'is'],
        xp: 20,
      },
    ],
    prepositions: [
      {
        id: 'g-p1-pre-01', title: 'Where Is It?',
        text: 'The ball is ___ the table, next to the cups. The cat is hiding ___ the chair, below the seat. The shoes are ___ the door, just a step away from it.',
        answers: ['on', 'under', 'near'],
        wordBank: ['on', 'under', 'near', 'in', 'behind', 'above'],
        xp: 20,
      },
      {
        id: 'g-p1-pre-02', title: 'Going Places',
        text: 'I go ___ school every day. We walk ___ the park. The bus stops ___ my house.',
        answers: ['to', 'through', 'near'],
        wordBank: ['to', 'through', 'near', 'at', 'into', 'by'],
        xp: 20,
      },
      {
        id: 'g-p1-pre-03', title: 'My Room',
        text: 'My bed is ___ the window. My toys are ___ a box. My books are ___ the shelf.',
        answers: ['beside', 'in', 'on'],
        wordBank: ['beside', 'in', 'on', 'under', 'behind', 'at'],
        xp: 20,
      },
    ],
    simplePast: [
      {
        id: 'g-p1-sp-01', title: 'Yesterday at School',
        text: 'Yesterday, I ___ to school early. I ___ with my friends at recess. We ___ lunch together.',
        answers: ['went', 'played', 'ate'],
        wordBank: ['went', 'played', 'ate', 'go', 'play', 'eat', 'walked', 'ran'],
        xp: 20,
        clues: [
          { blankIndex: 0, prompt: 'Tap the time word that tells us this happened before today.', acceptableSpans: ['Yesterday'], partialSpans: [], clueType: 'time-marker', explanation: '"Yesterday" tells us to use past tense. Go becomes went.' },
        ],
      },
      {
        id: 'g-p1-sp-02', title: 'My Birthday',
        text: 'Last week, Mum ___ a cake. Dad ___ me a present. I ___ very happy.',
        answers: ['baked', 'gave', 'was'],
        wordBank: ['baked', 'gave', 'was', 'bake', 'give', 'is', 'made', 'had'],
        xp: 20,
      },
      {
        id: 'g-p1-sp-03', title: 'After School',
        text: 'Yesterday, after school, I ___ home quickly. I ___ my homework. Then I ___ TV with my sister.',
        answers: ['walked', 'did', 'watched'],
        wordBank: ['walked', 'did', 'watched', 'walk', 'do', 'watch', 'ran', 'played'],
        xp: 20,
      },
    ],
    connectors: [
      {
        id: 'g-p1-con-01', title: 'My Pets',
        text: 'I have a cat ___ a dog. The cat is small ___ the dog is big. I love them ___ they are cute.',
        answers: ['and', 'but', 'because'],
        wordBank: ['and', 'but', 'because', 'or', 'so', 'then'],
        xp: 20,
        clues: [
          { blankIndex: 2, prompt: 'Tap the word that gives the reason I love them.', acceptableSpans: ['cute'], partialSpans: ['love'], clueType: 'connector-clue', explanation: '"Because" introduces a reason: I love them because they are cute.' },
        ],
      },
      {
        id: 'g-p1-con-02', title: 'Playtime',
        text: 'I like to run ___ jump. I want to play ___ it is raining. We stay inside ___ read books.',
        answers: ['and', 'but', 'and'],
        wordBank: ['and', 'but', 'and', 'or', 'so', 'because'],
        xp: 20,
      },
      {
        id: 'g-p1-con-03', title: 'At the Canteen',
        text: 'I was hungry ___ I bought some food. I wanted noodles ___ they were sold out. I chose rice ___ chicken instead.',
        answers: ['so', 'but', 'and'],
        wordBank: ['so', 'but', 'and', 'because', 'or', 'then'],
        xp: 20,
      },
    ],
    tenseAwareness: [
      {
        id: 'g-p1-ta-01', title: 'Now and Before',
        text: 'Right now, I ___ reading a book. Yesterday, I ___ to the library. Every day, I ___ breakfast at home.',
        answers: ['am', 'went', 'eat'],
        wordBank: ['am', 'went', 'eat', 'is', 'go', 'ate', 'was', 'eats'],
        xp: 20,
        clues: [
          { blankIndex: 0, prompt: 'Tap the time phrase for blank 1.', acceptableSpans: ['Right now'], partialSpans: ['reading'], clueType: 'time-marker', explanation: '"Right now" means present tense: I am reading.' },
          { blankIndex: 1, prompt: 'Tap the time word for blank 2.', acceptableSpans: ['Yesterday'], partialSpans: ['library'], clueType: 'time-marker', explanation: '"Yesterday" means past tense: I went.' },
        ],
      },
      {
        id: 'g-p1-ta-02', title: 'School Day',
        text: 'Look! My teacher ___ at the door. Last week, she ___ us a story. Every morning, we ___ the pledge.',
        answers: ['is', 'told', 'say'],
        wordBank: ['is', 'told', 'say', 'was', 'tells', 'said', 'are', 'read'],
        xp: 20,
      },
      {
        id: 'g-p1-ta-03', title: 'Weekend Fun',
        text: 'Every Saturday, I ___ swimming. Last Saturday, I ___ to the beach. Now I ___ tired but happy.',
        answers: ['go', 'went', 'am'],
        wordBank: ['go', 'went', 'am', 'goes', 'going', 'was', 'is', 'come'],
        xp: 20,
      },
    ],
    modals: [
      {
        id: 'g-p1-mod-01', title: 'What I Can Do',
        text: 'I ___ ride a bicycle. My baby sister ___ walk yet. We ___ swim in the deep pool.',
        answers: ['can', 'cannot', 'cannot'],
        wordBank: ['can', 'cannot', 'cannot', 'can', 'must', 'may'],
        xp: 20,
      },
      {
        id: 'g-p1-mod-02', title: 'School Rules',
        text: 'We ___ run in the hallway. We ___ be polite to teachers. I ___ read many books in the library.',
        answers: ['cannot', 'must', 'can'],
        wordBank: ['cannot', 'must', 'can', 'can', 'may', 'should'],
        xp: 20,
      },
      {
        id: 'g-p1-mod-03', title: 'Helping at Home',
        text: 'I ___ help Mum wash the dishes. My brother ___ cook yet. We ___ be careful with hot water.',
        answers: ['can', 'cannot', 'must'],
        wordBank: ['can', 'cannot', 'must', 'may', 'should', 'can'],
        xp: 20,
      },
    ],
    countableUncountable: [
      {
        id: 'g-p1-cu-01', title: 'At the Fruit Shop',
        text: 'I want ___ apple. Mum buys ___ oranges. We also need ___ rice for dinner.',
        answers: ['an', 'some', 'some'],
        wordBank: ['an', 'some', 'some', 'a', 'many', 'any'],
        xp: 20,
        clues: [
          { blankIndex: 0, prompt: 'Look at the word after the blank. Does it start with a vowel or consonant sound?', acceptableSpans: ['apple'], partialSpans: [], clueType: 'noun-initial-vowel', explanation: '"Apple" starts with the vowel sound "a", so we use "an" (not "a").' },
          { blankIndex: 2, prompt: 'Can you count rice? Think about whether you can say "one rice, two rices".', acceptableSpans: ['rice'], partialSpans: ['dinner'], clueType: 'mass-noun-clue', explanation: '"Rice" is uncountable — you cannot say "one rice". We use "some" with uncountable nouns.' },
        ],
      },
      {
        id: 'g-p1-cu-02', title: 'My Breakfast',
        text: 'I eat ___ egg every morning. I drink ___ milk. Mum gives me ___ banana too.',
        answers: ['an', 'some', 'a'],
        wordBank: ['an', 'some', 'a', 'a', 'many', 'an'],
        xp: 20,
        clues: [
          { blankIndex: 1, prompt: 'Can you count milk? Can you say "one milk, two milks"?', acceptableSpans: ['milk'], partialSpans: ['drink'], clueType: 'mass-noun-clue', explanation: '"Milk" is uncountable. We use "some" with uncountable nouns: some milk.' },
        ],
      },
      {
        id: 'g-p1-cu-03', title: 'In the Kitchen',
        text: 'There is ___ cup on the table. We have ___ water in the bottle. Dad cuts ___ onion for the soup.',
        answers: ['a', 'some', 'an'],
        wordBank: ['a', 'some', 'an', 'an', 'many', 'a'],
        xp: 20,
      },
      {
        id: 'g-p1-cu-04', title: 'Packing My Bag',
        text: 'I put ___ pencil in my bag. I also bring ___ paper for drawing. Mum packs ___ sandwich for recess.',
        answers: ['a', 'some', 'a'],
        wordBank: ['a', 'some', 'a', 'an', 'many', 'an'],
        xp: 20,
        grammarNotes: ['We use "a" before words that start with a consonant sound.', '"Paper" is uncountable — we say "some paper", not "a paper".', '"Sandwich" is countable — we say "a sandwich".'],
      },
      {
        id: 'g-p1-cu-05', title: 'At the Canteen',
        text: 'I buy ___ bowl of noodles. My friend has ___ bread. We share ___ juice.',
        answers: ['a', 'some', 'some'],
        wordBank: ['a', 'some', 'some', 'an', 'many', 'a'],
        xp: 20,
      },
      {
        id: 'g-p1-cu-06', title: 'My Garden',
        text: 'There is ___ flower in the pot. We pour ___ water on the plants. I see ___ ant on the leaf.',
        answers: ['a', 'some', 'an'],
        wordBank: ['a', 'some', 'an', 'an', 'many', 'a'],
        xp: 20,
        clues: [
          { blankIndex: 2, prompt: 'Look at the word after the blank. Does it start with a vowel sound?', acceptableSpans: ['ant'], partialSpans: ['leaf'], clueType: 'noun-initial-vowel', explanation: '"Ant" starts with the vowel sound "a", so we use "an".' },
        ],
      },
    ],
    possessives: [
      {
        id: 'g-p1-pos-01', title: 'Whose Is It?',
        text: 'This is ___ bag. That pencil is ___. The toy belongs to Tom. It is ___ toy.',
        answers: ['my', 'mine', 'his'],
        wordBank: ['my', 'mine', 'his', 'her', 'hers', 'your'],
        xp: 20,
        clues: [
          { blankIndex: 0, prompt: 'The blank comes before a noun. Which type of possessive goes before a noun?', acceptableSpans: ['bag'], partialSpans: ['This'], clueType: 'possessive-clue', explanation: '"My" is a possessive adjective — it goes before a noun: my bag.' },
          { blankIndex: 1, prompt: 'The blank stands alone without a noun after it. Which type of possessive stands alone?', acceptableSpans: ['pencil'], partialSpans: ['That'], clueType: 'possessive-clue', explanation: '"Mine" is a possessive pronoun — it replaces the noun: the pencil is mine.' },
        ],
      },
      {
        id: 'g-p1-pos-02', title: 'In the Classroom',
        text: '___ teacher is Mrs Tan. The blue bag is ___. Sara forgot ___ water bottle.',
        answers: ['Our', 'yours', 'her'],
        wordBank: ['Our', 'yours', 'her', 'My', 'mine', 'his'],
        xp: 20,
      },
      {
        id: 'g-p1-pos-03', title: 'Family Things',
        text: 'Dad washed ___ car. The red shoes are ___. We cleaned ___ room together.',
        answers: ['his', 'hers', 'our'],
        wordBank: ['his', 'hers', 'our', 'her', 'mine', 'their'],
        xp: 20,
      },
    ],
  },

  P2: {
    simplePast: [
      {
        id: 'g-p2-sp-01', title: 'A Trip to the Zoo',
        text: 'Last Sunday, my family ___ to the zoo. We ___ many animals. The monkeys ___ from tree to tree.',
        answers: ['went', 'saw', 'swung'],
        wordBank: ['went', 'saw', 'swung', 'go', 'see', 'swing'],
        xp: 25,
        clues: [
          {
            blankIndex: 0,
            prompt: 'Which words tell you when this happened? They show the tense.',
            acceptableSpans: ['Last Sunday'],
            partialSpans: ['Sunday'],
            clueType: 'time-marker',
            explanation: '"Last Sunday" is a past time marker — it tells us this happened in the past, so all verbs should be in simple past tense.',
          },
          {
            blankIndex: 1,
            prompt: 'The tense clue from the first sentence still applies. Can you find it?',
            acceptableSpans: ['Last Sunday'],
            partialSpans: ['Sunday'],
            clueType: 'time-marker',
            explanation: '"Last Sunday" earlier in the passage tells us to keep using simple past tense throughout.',
          },
          {
            blankIndex: 2,
            prompt: 'Same passage, same time. Which word earlier gives you the tense clue?',
            acceptableSpans: ['Last Sunday'],
            partialSpans: ['Sunday'],
            clueType: 'time-marker',
            explanation: 'The whole passage is about last Sunday, so "swung" (simple past of "swing") is correct.',
          },
        ],
      },
      {
        id: 'g-p2-sp-02', title: 'Helping Mother',
        text: 'Last night, after dinner, Tom ___ the dishes. He also ___ the floor. His mother ___ very pleased.',
        answers: ['washed', 'swept', 'was'],
        wordBank: ['washed', 'swept', 'was', 'washes', 'sweeps', 'is'],
        xp: 25,
      },
      {
        id: 'g-p2-sp-03', title: 'The Birthday Party',
        text: 'Sara ___ a birthday party last week. Her friends ___ presents. They ___ cake and played games.',
        answers: ['had', 'brought', 'ate'],
        wordBank: ['had', 'brought', 'ate', 'has', 'bring', 'eat'],
        xp: 25,
        clues: [
          {
            blankIndex: 0,
            prompt: 'Which two words tell you when the party happened?',
            acceptableSpans: ['last week'],
            partialSpans: ['week', 'last'],
            clueType: 'time-marker',
            explanation: '"last week" is a past time expression — it tells us to use simple past tense: "had".',
          },
        ],
      },
      { id: 'g-p2-sp-04', title: 'Class Clean-Up', text: 'Yesterday, the class ___ the notice board. Mei ___ old worksheets. The prefect ___ the floor after school.', answers: ['decorated', 'removed', 'swept'], wordBank: ['decorated', 'removed', 'swept', 'decorate', 'remove', 'sweep'], xp: 25 },
      { id: 'g-p2-sp-05', title: 'Visit to Grandmother', text: 'Last weekend, we ___ Grandma at her flat. She ___ us warm soup. We ___ stories after dinner.', answers: ['visited', 'served', 'shared'], wordBank: ['visited', 'served', 'shared', 'visit', 'serves', 'share'], xp: 25 },
      { id: 'g-p2-sp-06', title: 'School Excursion', text: 'Last Tuesday, our class ___ to the museum. We ___ notes about old photographs. The guide ___ our questions clearly.', answers: ['walked', 'wrote', 'answered'], wordBank: ['walked', 'wrote', 'answered', 'walk', 'write', 'answer'], xp: 25 },
    ],
    presentCont: [
      {
        id: 'g-p2-pc-01', title: 'At the Beach',
        text: 'The children ___ sandcastles now. The waves ___ crashing on the shore. Dad ___ under the umbrella.',
        answers: ['are building', 'are', 'is sitting'],
        wordBank: ['are building', 'are', 'is sitting', 'build', 'is', 'sits'],
        xp: 25,
        clues: [
          {
            blankIndex: 0,
            prompt: 'Which word tells you this is happening right at this moment?',
            acceptableSpans: ['now'],
            partialSpans: [],
            clueType: 'time-marker',
            explanation: '"now" signals present continuous tense — the action is happening right at this moment, so we use "are building".',
          },
          {
            blankIndex: 2,
            prompt: 'Is the subject one person or many? Find the name.',
            acceptableSpans: ['Dad'],
            partialSpans: [],
            clueType: 'subject-clue',
            explanation: '"Dad" is one person (singular), so we use "is sitting" not "are sitting".',
          },
        ],
      },
      {
        id: 'g-p2-pc-02', title: 'Recess Time',
        text: 'The bell has rung. Now the children ___ in the canteen. Some boys ___ football. The teacher ___ them.',
        answers: ['are eating', 'are playing', 'is watching'],
        wordBank: ['are eating', 'are playing', 'is watching', 'eat', 'play', 'watches'],
        xp: 25,
      },
      {
        id: 'g-p2-pc-03', title: 'A Busy Morning',
        text: 'Look! Mum ___ breakfast. Dad ___ the newspaper. I ___ ready for school.',
        answers: ['is cooking', 'is reading', 'am getting'],
        wordBank: ['is cooking', 'is reading', 'am getting', 'cooks', 'reads', 'get'],
        xp: 25,
        clues: [
          {
            blankIndex: 0,
            prompt: 'Find the exclamation that tells you this is happening right now.',
            acceptableSpans: ['Look'],
            partialSpans: [],
            clueType: 'time-marker',
            explanation: '"Look!" signals we are describing what is happening right now — this calls for present continuous tense: "is cooking".',
          },
        ],
      },
      { id: 'g-p2-pc-04', title: 'Morning Assembly', text: 'Right now, the pupils ___ in straight lines. The teacher ___ the announcements. Two prefects ___ the latecomers.', answers: ['are standing', 'is reading', 'are recording'], wordBank: ['are standing', 'is reading', 'are recording', 'stand', 'reads', 'record'], xp: 25 },
      { id: 'g-p2-pc-05', title: 'Art Room', text: 'At the moment, I ___ a poster for Earth Day. My friend ___ the title neatly. We ___ coloured paper on the board.', answers: ['am making', 'is writing', 'are placing'], wordBank: ['am making', 'is writing', 'are placing', 'make', 'writes', 'place'], xp: 25 },
      { id: 'g-p2-pc-06', title: 'At the Canteen', text: 'The vendor ___ noodle soup now. Parents ___ near the tables. My brother ___ for his drink.', answers: ['is serving', 'are waiting', 'is queuing'], wordBank: ['is serving', 'are waiting', 'is queuing', 'serves', 'wait', 'queue'], xp: 25 },
    ],
    svAgreement: [
      {
        id: 'g-p2-sva-01', title: 'At the Market',
        text: 'Mrs Lin ___ at the market every Saturday. She ___ fresh fruit and vegetables. The fruit sellers ___ very friendly to their customers.',
        answers: ['shops', 'buys', 'are'],
        wordBank: ['shops', 'buys', 'are', 'shop', 'buy', 'is'],
        xp: 25,
        clues: [
          {
            blankIndex: 0,
            prompt: 'Is the subject one person or more than one? Find the name.',
            acceptableSpans: ['Mrs Lin'],
            partialSpans: ['Lin'],
            clueType: 'subject-clue',
            explanation: '"Mrs Lin" is one person (singular), so we add -s to the verb: "shops".',
          },
          {
            blankIndex: 2,
            prompt: 'Is this subject singular or plural? Look at the noun.',
            acceptableSpans: ['sellers'],
            partialSpans: ['fruit', 'The'],
            clueType: 'subject-clue',
            explanation: '"fruit sellers" is plural — more than one person — so we use "are", not "is".',
          },
        ],
      },
      {
        id: 'g-p2-sva-02', title: 'Lunchtime',
        text: 'The canteen ___ very busy at lunchtime. Ali and Tom ___ rice for lunch. Their teacher ___ a bowl of noodles.',
        answers: ['is', 'have', 'has'],
        wordBank: ['is', 'have', 'has', 'are', 'has', 'have'],
        xp: 25,
      },
      {
        id: 'g-p2-sva-03', title: 'My Classmates',
        text: 'I ___ in Class 2A. My best friend ___ next to me. We ___ our homework together every afternoon.',
        answers: ['am', 'sits', 'do'],
        wordBank: ['am', 'sits', 'do', 'are', 'sit', 'does'],
        xp: 25,
      },
      { id: 'g-p2-sva-04', title: 'The Reading Group', text: 'The reading group ___ every Tuesday. Each member ___ a reading log. My friend and I ___ in the same group.', answers: ['meets', 'keeps', 'are'], wordBank: ['meets', 'keeps', 'are', 'meet', 'keep', 'is'], xp: 25 },
      { id: 'g-p2-sva-05', title: 'Plants in School', text: 'The sunflower ___ very tall. The roses ___ watered daily. Our class monitor ___ the pots every morning.', answers: ['is', 'are', 'checks'], wordBank: ['is', 'are', 'checks', 'am', 'was', 'check'], xp: 25 },
      { id: 'g-p2-sva-06', title: 'Team Practice', text: 'The boys ___ passing drills after class. Our captain ___ clear instructions. I ___ ready to join them.', answers: ['are', 'gives', 'am'], wordBank: ['are', 'gives', 'am', 'is', 'give', 'are'], xp: 25 },
    ],
    conjunctions: [
      {
        id: 'g-p2-conj-01', title: 'After School',
        text: 'I like cats ___ dogs. I want to play ___ I have homework. I will play ___ I finish.',
        answers: ['and', 'but', 'after'],
        wordBank: ['and', 'but', 'after', 'or', 'so', 'before'],
        xp: 25,
      },
      {
        id: 'g-p2-conj-02', title: 'Weather',
        text: 'It was raining, ___ we stayed indoors. We played games ___ watched TV. The rain stopped, and ___ we went outside.',
        answers: ['so', 'and', 'then'],
        wordBank: ['so', 'and', 'then', 'but', 'or', 'because'],
        xp: 25,
      },
      {
        id: 'g-p2-conj-03', title: 'Choosing a Snack',
        text: 'Would you like an apple ___ an orange? I like both ___ I can only have one. I chose the apple ___ it is my favourite.',
        answers: ['or', 'but', 'because'],
        wordBank: ['or', 'but', 'because', 'and', 'so', 'then'],
        xp: 25,
        clues: [
          {
            blankIndex: 0,
            prompt: 'The sentence gives you a choice between two things. Which connector shows a choice?',
            acceptableSpans: ['apple', 'orange'],
            partialSpans: ['like', 'Would'],
            clueType: 'connector-clue',
            explanation: 'Two options (apple and orange) are being presented as a choice — "or" is the connector that shows alternatives.',
          },
          {
            blankIndex: 1,
            prompt: 'Find the contrast clue: the speaker likes both, yet can only have one.',
            acceptableSpans: ['both', 'only'],
            partialSpans: ['like'],
            clueType: 'contrast-clue',
            explanation: '"both … but … only one" — "but" shows a contrast between liking both things and being allowed only one.',
          },
          {
            blankIndex: 2,
            prompt: 'The second part of this sentence gives a reason. Which word signals a reason?',
            acceptableSpans: ['favourite', 'chose'],
            partialSpans: ['apple'],
            clueType: 'cause-clue',
            explanation: 'The second clause explains the reason for the choice — "because" introduces a reason or cause.',
          },
        ],
      },
      { id: 'g-p2-conj-04', title: 'After Rain', text: 'It rained heavily, ___ the match was moved indoors. We still played, ___ everyone enjoyed the game. We ended early ___ the hall was booked later.', answers: ['so', 'and', 'because'], wordBank: ['so', 'and', 'because', 'but', 'or', 'then'], xp: 25 },
      { id: 'g-p2-conj-05', title: 'Canteen Choice', text: 'I wanted noodles, ___ my sister chose rice. We shared fruit juice ___ sat together. We left quickly ___ recess was ending.', answers: ['but', 'and', 'because'], wordBank: ['but', 'and', 'because', 'or', 'so', 'while'], xp: 25 },
      { id: 'g-p2-conj-06', title: 'Homework Time', text: 'Do your spelling now, ___ check your corrections later. You can ask me ___ ask your partner. I finished early, ___ I helped my brother.', answers: ['then', 'or', 'so'], wordBank: ['then', 'or', 'so', 'but', 'because', 'and'], xp: 25 },
    ],
    countableUncountable: [
      {
        id: 'g-p2-cu-01', title: 'At the Bookshop',
        text: 'There are ___ books on the shelf. We do not have ___ money left. I bought ___ stickers for my friends.',
        answers: ['many', 'much', 'some'],
        wordBank: ['many', 'much', 'some', 'much', 'many', 'any'],
        xp: 25,
        clues: [
          { blankIndex: 0, prompt: 'Look at the noun after the blank. Can you count it?', acceptableSpans: ['books'], partialSpans: ['shelf'], clueType: 'noun-countable', explanation: '"Books" is countable (one book, two books), so we use "many".' },
          { blankIndex: 1, prompt: 'Can you count money? Can you say "one money, two moneys"?', acceptableSpans: ['money'], partialSpans: ['left'], clueType: 'mass-noun-clue', explanation: '"Money" is uncountable, so we use "much" (not "many").' },
        ],
      },
      {
        id: 'g-p2-cu-02', title: 'Playing with Sand',
        text: 'There is ___ sand in my shoes. I see ___ marbles on the ground. We need ___ water to wash our hands.',
        answers: ['some', 'many', 'some'],
        wordBank: ['some', 'many', 'some', 'many', 'much', 'a lot of'],
        xp: 25,
        clues: [
          { blankIndex: 0, prompt: 'Can you count sand? Think: can you say "one sand, two sands"?', acceptableSpans: ['sand'], partialSpans: ['shoes'], clueType: 'mass-noun-clue', explanation: '"Sand" is uncountable. We use "some" with uncountable nouns.' },
        ],
      },
      {
        id: 'g-p2-cu-03', title: 'Canteen Lunch',
        text: 'Auntie puts ___ sugar in my drink. There are ___ children in the queue. I want ___ juice, please.',
        answers: ['some', 'many', 'some'],
        wordBank: ['some', 'many', 'some', 'many', 'much', 'a'],
        xp: 25,
      },
      {
        id: 'g-p2-cu-04', title: 'Grocery Shopping',
        text: 'Mum buys ___ eggs at the market. We also need ___ bread. There are ___ people at the shop today.',
        answers: ['a lot of', 'some', 'many'],
        wordBank: ['a lot of', 'some', 'many', 'much', 'a', 'any'],
        xp: 25,
        grammarNotes: ['"A lot of" can be used with both countable and uncountable nouns.', '"Bread" is uncountable — we say "some bread", not "many bread".', '"People" is countable, so "many" is correct.'],
      },
      {
        id: 'g-p2-cu-05', title: 'Art Class',
        text: 'We use ___ paint for the poster. I have ___ crayons in my box. Do you have ___ glue?',
        answers: ['some', 'many', 'any'],
        wordBank: ['some', 'many', 'any', 'much', 'a', 'some'],
        xp: 25,
        clues: [
          { blankIndex: 2, prompt: 'Is this a question? What word do we use in questions with uncountable nouns?', acceptableSpans: ['glue'], partialSpans: ['Do'], clueType: 'question-clue', explanation: 'In questions, we use "any" with uncountable nouns: "Do you have any glue?"' },
        ],
      },
      {
        id: 'g-p2-cu-06', title: 'A Rainy Day',
        text: 'There is ___ rain outside. ___ puddles are on the path. We do not have ___ umbrellas.',
        answers: ['a lot of', 'Many', 'any'],
        wordBank: ['a lot of', 'Many', 'any', 'much', 'Some', 'some'],
        xp: 25,
      },
    ],
    possessives: [
      {
        id: 'g-p2-pos-01', title: 'Show and Tell',
        text: 'Ali built a robot. He brought ___ robot to school. "Ali, is this ___?" asked the teacher. "Yes, it is ___," Ali replied.',
        answers: ['his', 'yours', 'mine'],
        wordBank: ['his', 'yours', 'mine', 'her', 'hers', 'your'],
        xp: 25,
      },
      {
        id: 'g-p2-pos-02', title: 'Lost Property',
        text: 'Someone left ___ water bottle on the desk. The pink one is ___. We must return it to ___ owner.',
        answers: ['their', 'hers', 'its'],
        wordBank: ['their', 'hers', 'its', 'his', 'mine', 'your'],
        xp: 25,
      },
      {
        id: 'g-p2-pos-03', title: 'The Class Garden',
        text: 'Each group has ___ own pot. The tallest plant is ___. We water ___ plants every morning.',
        answers: ['its', 'ours', 'our'],
        wordBank: ['its', 'ours', 'our', 'their', 'theirs', 'your'],
        xp: 25,
      },
    ],
    adjAdverbs: [
      {
        id: 'g-p2-aa-01', title: 'How We Do Things',
        text: 'The rabbit is very ___. It hops ___. The tortoise moves ___.',
        answers: ['fast', 'quickly', 'slowly'],
        wordBank: ['fast', 'quickly', 'slowly', 'quick', 'slow', 'careful'],
        xp: 25,
        clues: [
          { blankIndex: 1, prompt: 'Does this word describe the noun or the action (verb)?', acceptableSpans: ['hops'], partialSpans: ['It'], clueType: 'adverb-clue', explanation: '"Quickly" describes how the rabbit hops — it modifies the verb, so it is an adverb.' },
        ],
      },
      {
        id: 'g-p2-aa-02', title: 'A Busy Day',
        text: 'The teacher spoke ___. She gave us a ___ worksheet. We worked ___ to finish it.',
        answers: ['softly', 'difficult', 'hard'],
        wordBank: ['softly', 'difficult', 'hard', 'soft', 'difficultly', 'hardly'],
        xp: 25,
      },
      {
        id: 'g-p2-aa-03', title: 'At the Park',
        text: 'The flowers are ___. The birds sang ___. A ___ breeze blew across the field.',
        answers: ['beautiful', 'sweetly', 'gentle'],
        wordBank: ['beautiful', 'sweetly', 'gentle', 'beautifully', 'sweet', 'gently'],
        xp: 25,
      },
    ],
    auxiliaries: [
      {
        id: 'g-p2-aux-01', title: 'Questions and Answers',
        text: '___ you like ice cream? Yes, I ___. ___ she coming to the party?',
        answers: ['Do', 'do', 'Is'],
        wordBank: ['Do', 'do', 'Is', 'Does', 'does', 'Are'],
        xp: 25,
        clues: [
          { blankIndex: 0, prompt: 'The subject is "you". Which auxiliary forms a question with "you"?', acceptableSpans: ['you'], partialSpans: ['like'], clueType: 'auxiliary-clue', explanation: 'With "you" in present tense questions, use "Do": Do you like...?' },
          { blankIndex: 2, prompt: 'The subject is "she". Which auxiliary goes with "she" + verb-ing?', acceptableSpans: ['she'], partialSpans: ['coming'], clueType: 'auxiliary-clue', explanation: '"She" is singular, so we use "Is": Is she coming?' },
        ],
      },
      {
        id: 'g-p2-aux-02', title: 'Asking About School',
        text: '___ Tom finish his homework? No, he ___ not. ___ the children playing outside?',
        answers: ['Did', 'did', 'Are'],
        wordBank: ['Did', 'did', 'Are', 'Does', 'does', 'Is'],
        xp: 25,
      },
      {
        id: 'g-p2-aux-03', title: 'Helping Verbs',
        text: 'I ___ not understand the question. She ___ not like spicy food. ___ they going home now?',
        answers: ['do', 'does', 'Are'],
        wordBank: ['do', 'does', 'Are', 'did', 'do', 'Is'],
        xp: 25,
      },
    ],
  },

  P3: {
    conditionals: [
      {
        id: 'g-p3-cond-01', title: 'Healthy Choices',
        text: 'If you ___ your vegetables, you will grow strong and healthy. If it ___ too hot, we will stay indoors at recess. We will be late if we ___ not hurry.',
        answers: ['eat', 'is', 'do'],
        wordBank: ['eat', 'is', 'do', 'ate', 'was', 'did'],
        xp: 30,
        clues: [
          {
            blankIndex: 0,
            prompt: 'Find the key connector word that tells you this is a conditional sentence.',
            acceptableSpans: ['If'],
            partialSpans: ['will'],
            clueType: 'connector-clue',
            explanation: '"If" starts a Type 1 conditional: If + present tense, … will + base verb. The blank needs present tense: "eat".',
          },
          {
            blankIndex: 1,
            prompt: 'Same pattern — find the connector that signals present tense in the condition.',
            acceptableSpans: ['If'],
            partialSpans: ['will'],
            clueType: 'connector-clue',
            explanation: '"If" + present tense → "is" (not "was"). The result clause has "will stay" confirming this is a real conditional.',
          },
          {
            blankIndex: 2,
            prompt: 'The result clause contains "will be late". What does that tell you about the if-clause?',
            acceptableSpans: ['will', 'if'],
            partialSpans: ['late'],
            clueType: 'connector-clue',
            explanation: '"will be late" in the result clause confirms this is Type 1 conditional — the if-clause needs present tense: "do not hurry".',
          },
        ],
      },
      {
        id: 'g-p3-cond-02', title: 'At the Playground',
        text: 'If we ___ early, we will get a good spot at the playground. You will fall if you ___ not careful on the monkey bars. If the ball ___ over the fence, we will have to fetch it.',
        answers: ['arrive', 'are', 'goes'],
        wordBank: ['arrive', 'are', 'goes', 'arrived', 'were', 'went'],
        xp: 30,
      },
      {
        id: 'g-p3-cond-03', title: 'Being a Good Friend',
        text: 'If you ___ a friend in need, you will feel very happy inside. You will have many friends if you ___ kind to everyone. If she ___ her work on time, she can join us at the canteen.',
        answers: ['help', 'are', 'finishes'],
        wordBank: ['help', 'are', 'finishes', 'helped', 'were', 'finished'],
        xp: 30,
      },
      { id: 'g-p3-cond-04', title: 'Library Behaviour', text: 'If you ___ your voice low, others can concentrate. If the printer ___ out of paper, tell the librarian. We will finish quickly if everyone ___ the instructions.', answers: ['keep', 'runs', 'follows'], wordBank: ['keep', 'runs', 'follows', 'kept', 'ran', 'followed'], xp: 30 },
      { id: 'g-p3-cond-05', title: 'Class Pet', text: 'If we ___ the fish daily, it stays healthy. The water gets dirty if no one ___ the tank. If the class ___ careful, the pet will be safe.', answers: ['feed', 'cleans', 'is'], wordBank: ['feed', 'cleans', 'is', 'fed', 'cleaned', 'was'], xp: 30 },
      { id: 'g-p3-cond-06', title: 'Group Project', text: 'If each member ___ one task, the poster will be ready on time. We will get better marks if we ___ neat labels. If the glue ___ wet, the chart may tear.', answers: ['does', 'add', 'is'], wordBank: ['does', 'add', 'is', 'did', 'added', 'was'], xp: 30 },
    ],
    conjunctions: [
      {
        id: 'g-p3-conj-01', title: 'Class Project',
        text: 'Our group planned the poster, ___ we shared the work fairly. Mei drew the pictures ___ Dan wrote the captions. We finished early ___ everyone stayed focused.',
        answers: ['so', 'while', 'because'],
        wordBank: ['so', 'while', 'because', 'but', 'or', 'unless'],
        xp: 30,
        clues: [
          {
            blankIndex: 0,
            prompt: 'The second clause shows the result of planning. Which connector shows a result?',
            acceptableSpans: ['shared the work fairly'],
            partialSpans: ['planned'],
            clueType: 'result-clue',
            explanation: 'Planning led to fair sharing, so "so" is the best connector.',
          },
        ],
      },
      {
        id: 'g-p3-conj-02', title: 'After School',
        text: 'I wanted to stay longer at the library, ___ my father was waiting outside. We packed up quickly ___ we could leave on time. I borrowed one more book ___ I had not finished my series yet.',
        answers: ['but', 'so', 'because'],
        wordBank: ['but', 'so', 'because', 'or', 'and', 'unless'],
        xp: 30,
      },
      {
        id: 'g-p3-conj-03', title: 'Sports Practice',
        text: 'The coach blew the whistle, ___ the team ran to the court. We listened carefully ___ we did not miss the instructions. You can play in defence ___ attack during drills.',
        answers: ['and', 'so', 'or'],
        wordBank: ['and', 'so', 'or', 'but', 'because', 'if'],
        xp: 30,
      },
      { id: 'g-p3-conj-04', title: 'Science Activity', text: 'We read the experiment steps, ___ we began mixing the liquids. Sam measured the water, ___ I recorded the data. We repeated the test ___ the first result looked odd.', answers: ['then', 'while', 'because'], wordBank: ['then', 'while', 'because', 'but', 'or', 'so'], xp: 30 },
      { id: 'g-p3-conj-05', title: 'Recess Plans', text: 'You can play badminton ___ table tennis today. I wanted to join you, ___ I had duty. We met afterwards ___ walked back together.', answers: ['or', 'but', 'and'], wordBank: ['or', 'but', 'and', 'because', 'so', 'unless'], xp: 30 },
      { id: 'g-p3-conj-06', title: 'At Home', text: 'I finished my worksheet, ___ I packed my bag. My sister watered the plants ___ fed the rabbit. We stayed indoors ___ thunder was loud.', answers: ['so', 'and', 'because'], wordBank: ['so', 'and', 'because', 'but', 'or', 'then'], xp: 30 },
    ],
    prepositions: [
      {
        id: 'g-p3-pre-01', title: 'Science Corner',
        text: 'The seedlings are ___ the tray near the window. We poured water ___ the measuring cup. Our notes were placed ___ the experiment file.',
        answers: ['in', 'from', 'inside'],
        wordBank: ['in', 'from', 'inside', 'under', 'during', 'across'],
        xp: 30,
      },
      {
        id: 'g-p3-pre-02', title: 'Walking to Assembly',
        text: 'We lined up ___ the classroom door before assembly. The prefect walked ___ the two rows to check uniforms. Our class stopped ___ the hall entrance.',
        answers: ['outside', 'between', 'at'],
        wordBank: ['outside', 'between', 'at', 'inside', 'under', 'towards'],
        xp: 30,
      },
      {
        id: 'g-p3-pre-03', title: 'Art Lesson',
        text: 'Please stick the photo ___ the centre of your page. Draw a border ___ the picture. Write your name ___ the bottom right corner.',
        answers: ['in', 'around', 'at'],
        wordBank: ['in', 'around', 'at', 'during', 'through', 'onto'],
        xp: 30,
      },
      { id: 'g-p3-pre-04', title: 'Sports Hall', text: 'Please place the cones ___ the court lines. The coach stood ___ the players to demonstrate. We returned the balls ___ the storage cage.', answers: ['on', 'in front of', 'to'], wordBank: ['on', 'in front of', 'to', 'under', 'during', 'across'], xp: 30 },
      { id: 'g-p3-pre-05', title: 'Computer Lab', text: 'Log ___ your account before class starts. Save your file ___ the shared folder. Sit ___ your assigned seat quietly.', answers: ['into', 'in', 'at'], wordBank: ['into', 'in', 'at', 'through', 'beside', 'over'], xp: 30 },
      { id: 'g-p3-pre-06', title: 'Class Noticeboard', text: 'The schedule is pinned ___ the board near the door. Please write your name ___ the attendance sheet. Put completed forms ___ the blue tray.', answers: ['on', 'on', 'in'], wordBank: ['on', 'on', 'in', 'under', 'between', 'after'], xp: 30 },
    ],
    countableUncountable: [
      {
        id: 'g-p3-cu-01', title: 'Preparing for the Test',
        text: 'We have ___ pencils on the desk. There is only ___ time left to study. Do you have ___ paper to spare?',
        answers: ['a few', 'a little', 'any'],
        wordBank: ['a few', 'a little', 'any', 'a little', 'a few', 'some'],
        xp: 30,
        clues: [
          { blankIndex: 0, prompt: 'Look at the noun after the blank. Can you count pencils?', acceptableSpans: ['pencils'], partialSpans: ['desk'], clueType: 'noun-countable', explanation: '"Pencils" is countable — we can say one pencil, two pencils. Use "a few" for a small number of countable nouns.' },
          { blankIndex: 1, prompt: 'Can you count time? Can you say "one time, two times" here?', acceptableSpans: ['time'], partialSpans: ['only'], clueType: 'mass-noun-clue', explanation: '"Time" is uncountable here (meaning duration). Use "a little" for a small amount of uncountable nouns.' },
          { blankIndex: 2, prompt: 'Is this a question? What word fits in questions?', acceptableSpans: ['paper'], partialSpans: ['Do'], clueType: 'question-clue', explanation: 'In questions, we use "any" — "Do you have any paper?"' },
        ],
      },
      {
        id: 'g-p3-cu-02', title: 'At the School Canteen',
        text: 'There is not ___ soup left in the pot. I still have ___ coins in my pocket. Would you like ___ water?',
        answers: ['much', 'a few', 'some'],
        wordBank: ['much', 'a few', 'some', 'many', 'a little', 'any'],
        xp: 30,
        clues: [
          { blankIndex: 0, prompt: 'Look at the noun. Is soup countable or uncountable?', acceptableSpans: ['soup'], partialSpans: ['not'], clueType: 'mass-noun-clue', explanation: '"Soup" is uncountable. In negative sentences, we use "much" with uncountable nouns: "not much soup".' },
          { blankIndex: 1, prompt: 'Can you count coins?', acceptableSpans: ['coins'], partialSpans: ['pocket'], clueType: 'noun-countable', explanation: '"Coins" is countable. "A few" means a small number of countable things.' },
        ],
      },
      {
        id: 'g-p3-cu-03', title: 'Homework Time',
        text: 'I have ___ homework to finish tonight. There are ___ questions on the worksheet. I do not have ___ coloured pencils left.',
        answers: ['some', 'many', 'any'],
        wordBank: ['some', 'many', 'any', 'much', 'a few', 'some'],
        xp: 30,
        grammarNotes: ['"Homework" is uncountable — we say "some homework", not "many homeworks".', '"Questions" is countable — we can use "many".', 'In negative sentences, use "any" with both countable and uncountable nouns.'],
      },
      {
        id: 'g-p3-cu-04', title: 'The School Garden',
        text: 'We need ___ water for the plants. There are ___ flowers blooming today. We only have ___ soil left in the bag.',
        answers: ['some', 'many', 'a little'],
        wordBank: ['some', 'many', 'a little', 'any', 'much', 'a few'],
        xp: 30,
      },
      {
        id: 'g-p3-cu-05', title: 'Packing for a Trip',
        text: 'Do we have ___ snacks for the bus ride? I packed ___ clothes in my bag. There is not ___ space left.',
        answers: ['any', 'a few', 'much'],
        wordBank: ['any', 'a few', 'much', 'some', 'a little', 'many'],
        xp: 30,
      },
      {
        id: 'g-p3-cu-06', title: 'Baking Day',
        text: 'We need ___ flour to make cookies. Mum bought ___ eggs from the shop. There is only ___ butter in the fridge.',
        answers: ['some', 'some', 'a little'],
        wordBank: ['some', 'some', 'a little', 'many', 'any', 'a few'],
        xp: 30,
        clues: [
          { blankIndex: 0, prompt: 'Can you count flour?', acceptableSpans: ['flour'], partialSpans: ['cookies'], clueType: 'mass-noun-clue', explanation: '"Flour" is uncountable. We use "some" with uncountable nouns.' },
          { blankIndex: 2, prompt: 'Is butter countable or uncountable? Look at the "only" clue — it suggests a small amount.', acceptableSpans: ['butter'], partialSpans: ['only'], clueType: 'amount-clue', explanation: '"Butter" is uncountable. "Only" hints at a small amount, so "a little" is correct.' },
        ],
      },
    ],
    pastCont: [
      {
        id: 'g-p3-pc-01', title: 'The Rainy Afternoon',
        text: 'While we ___ waiting for the bus, it started to rain. The children ___ playing when the bell rang. I ___ reading when Mum called me.',
        answers: ['were', 'were', 'was'],
        wordBank: ['were', 'were', 'was', 'are', 'is', 'was being'],
        xp: 30,
        clues: [
          { blankIndex: 0, prompt: 'Look for the word that signals two actions happening at the same time.', acceptableSpans: ['While'], partialSpans: ['waiting'], clueType: 'time-marker', explanation: '"While" signals an ongoing past action — use was/were + verb-ing.' },
          { blankIndex: 1, prompt: 'Find the word that interrupts the ongoing action.', acceptableSpans: ['when'], partialSpans: ['bell'], clueType: 'time-marker', explanation: '"When" the bell rang interrupts the ongoing action: the children were playing.' },
        ],
      },
      {
        id: 'g-p3-pc-02', title: 'During the Assembly',
        text: 'The principal ___ speaking when the fire alarm rang. Some pupils ___ whispering in the back row. The prefect ___ standing near the stage.',
        answers: ['was', 'were', 'was'],
        wordBank: ['was', 'were', 'was', 'is', 'are', 'were being'],
        xp: 30,
      },
      {
        id: 'g-p3-pc-03', title: 'A Noisy Recess',
        text: 'The boys ___ shouting while the girls ___ skipping rope. The teacher ___ walking towards the canteen when she heard the noise.',
        answers: ['were', 'were', 'was'],
        wordBank: ['were', 'were', 'was', 'are', 'is', 'are being'],
        xp: 30,
      },
    ],
    comparatives: [
      {
        id: 'g-p3-comp-01', title: 'Comparing Friends',
        text: 'Ali is ___ than Ben. Sara is ___ than Mei at spelling. My bag is ___ than yours.',
        answers: ['taller', 'better', 'heavier'],
        wordBank: ['taller', 'better', 'heavier', 'more tall', 'gooder', 'more heavy'],
        xp: 30,
        clues: [
          { blankIndex: 1, prompt: '"Good" is an irregular comparative. What is the comparative form of "good"?', acceptableSpans: ['spelling'], partialSpans: ['Sara'], clueType: 'comparative-clue', explanation: '"Good" becomes "better" (not "gooder") in the comparative form.' },
        ],
      },
      {
        id: 'g-p3-comp-02', title: 'Animals at the Zoo',
        text: 'The elephant is ___ than the monkey. The cheetah is ___ than the bear. The snake is ___ than the rabbit.',
        answers: ['bigger', 'faster', 'longer'],
        wordBank: ['bigger', 'faster', 'longer', 'more big', 'more fast', 'more long'],
        xp: 30,
      },
      {
        id: 'g-p3-comp-03', title: 'Classroom Objects',
        text: 'This ruler is ___ than that one. The dictionary is ___ than the storybook. My pencil is ___ than yours.',
        answers: ['longer', 'thicker', 'sharper'],
        wordBank: ['longer', 'thicker', 'sharper', 'more long', 'more thick', 'more sharp'],
        xp: 30,
      },
    ],
    superlatives: [
      {
        id: 'g-p3-sup-01', title: 'Our Class Champions',
        text: 'Ali is the ___ boy in our class. Sara is the ___ reader. This is the ___ test we have had.',
        answers: ['tallest', 'best', 'hardest'],
        wordBank: ['tallest', 'best', 'hardest', 'most tall', 'goodest', 'most hard'],
        xp: 30,
        clues: [
          { blankIndex: 1, prompt: 'What is the superlative of "good"? It is irregular.', acceptableSpans: ['reader'], partialSpans: ['Sara'], clueType: 'superlative-clue', explanation: '"Good" becomes "best" (not "goodest") in the superlative form.' },
        ],
      },
      {
        id: 'g-p3-sup-02', title: 'Amazing Animals',
        text: 'The blue whale is the ___ animal in the world. The cheetah is the ___ land animal. The giraffe is the ___ animal.',
        answers: ['largest', 'fastest', 'tallest'],
        wordBank: ['largest', 'fastest', 'tallest', 'most large', 'most fast', 'most tall'],
        xp: 30,
      },
      {
        id: 'g-p3-sup-03', title: 'School Events',
        text: 'Sports Day was the ___ event of the year. The art competition was the ___ colourful. The science fair was the ___ interesting.',
        answers: ['biggest', 'most', 'most'],
        wordBank: ['biggest', 'most', 'most', 'bigger', 'more', 'more'],
        xp: 30,
      },
    ],
    possessives: [
      {
        id: 'g-p3-pos-01', title: 'The Class Pet',
        text: 'The ___ cage needs to be cleaned. It is the ___ responsibility. Each ___ turn comes once a week.',
        answers: ["hamster's", "class's", "student's"],
        wordBank: ["hamster's", "class's", "student's", "hamsters", "class", "students"],
        xp: 30,
        clues: [
          { blankIndex: 0, prompt: 'Who owns the cage? Add an apostrophe + s to show ownership.', acceptableSpans: ['cage'], partialSpans: ['cleaned'], clueType: 'possessive-clue', explanation: 'The cage belongs to the hamster. We add apostrophe + s: hamster\'s cage.' },
        ],
      },
      {
        id: 'g-p3-pos-02', title: 'After School',
        text: 'We went to ___ house for a playdate. The ___ toys were everywhere. ___ mum served us some juice.',
        answers: ["Tom's", "children's", "Tom's"],
        wordBank: ["Tom's", "children's", "Tom's", "Toms", "childrens", "Toms'"],
        xp: 30,
      },
      {
        id: 'g-p3-pos-03', title: 'Sports Day',
        text: 'The ___ uniforms were bright red. The ___ trophy was displayed proudly. Each ___ effort was praised.',
        answers: ["team's", "winner's", "player's"],
        wordBank: ["team's", "winner's", "player's", "teams", "winners", "players"],
        xp: 30,
      },
    ],
    adjAdverbs: [
      {
        id: 'g-p3-aa-01', title: 'The School Concert',
        text: 'The choir sang ___. The stage looked ___. The audience clapped ___.',
        answers: ['beautifully', 'wonderful', 'loudly'],
        wordBank: ['beautifully', 'wonderful', 'loudly', 'beautiful', 'wonderfully', 'loud'],
        xp: 30,
        clues: [
          { blankIndex: 0, prompt: 'Does the blank describe the noun "choir" or the action "sang"?', acceptableSpans: ['sang'], partialSpans: ['choir'], clueType: 'adverb-clue', explanation: 'The word describes how they sang — it modifies a verb, so use the adverb "beautifully".' },
          { blankIndex: 1, prompt: 'Does the blank describe the stage itself or an action?', acceptableSpans: ['stage'], partialSpans: ['looked'], clueType: 'adjective-clue', explanation: '"Looked" is a linking verb here. The word describes the stage, so use the adjective "wonderful".' },
        ],
      },
      {
        id: 'g-p3-aa-02', title: 'At the Library',
        text: 'We must speak ___ in the library. The librarian is very ___. She arranged the books ___.',
        answers: ['quietly', 'helpful', 'neatly'],
        wordBank: ['quietly', 'helpful', 'neatly', 'quiet', 'helpfully', 'neat'],
        xp: 30,
      },
      {
        id: 'g-p3-aa-03', title: 'Morning Exercise',
        text: 'The coach ran ___. The exercises were ___. We stretched ___ before the run.',
        answers: ['quickly', 'tiring', 'carefully'],
        wordBank: ['quickly', 'tiring', 'carefully', 'quick', 'tiringly', 'careful'],
        xp: 30,
      },
    ],
    auxiliaries: [
      {
        id: 'g-p3-aux-01', title: 'Interview Practice',
        text: '___ your father work in an office? ___ the pupils finished their project? We ___ not expect the quiz today.',
        answers: ['Does', 'Have', 'did'],
        wordBank: ['Does', 'Have', 'did', 'Do', 'Has', 'does'],
        xp: 30,
        clues: [
          { blankIndex: 0, prompt: 'The subject is "your father" (singular). Which auxiliary fits a singular subject in present tense?', acceptableSpans: ['father'], partialSpans: ['work'], clueType: 'auxiliary-clue', explanation: '"Father" is third-person singular — use "Does" in present tense questions.' },
          { blankIndex: 1, prompt: 'The subject is "the pupils" (plural). Which auxiliary forms a perfect tense question with a plural subject?', acceptableSpans: ['pupils'], partialSpans: ['finished'], clueType: 'auxiliary-clue', explanation: '"Pupils" is plural — use "Have" (not "Has") with plural subjects.' },
        ],
      },
      {
        id: 'g-p3-aux-02', title: 'After the Outing',
        text: '___ it rain during the trip? The bus ___ not arrive on time. ___ everyone brought their lunch?',
        answers: ['Did', 'did', 'Had'],
        wordBank: ['Did', 'did', 'Had', 'Does', 'does', 'Has'],
        xp: 30,
      },
      {
        id: 'g-p3-aux-03', title: 'Planning a Party',
        text: '___ we need more balloons? She ___ not know the time yet. ___ anyone told the teacher?',
        answers: ['Do', 'does', 'Has'],
        wordBank: ['Do', 'does', 'Has', 'Does', 'do', 'Have'],
        xp: 30,
      },
    ],
    mixedGrammar: [
      {
        id: 'g-p3-mix-01', title: 'A Busy Week at School',
        text: 'Last Monday, we ___ to the science lab. The teacher ___ speaking when a student ___ his hand. If everyone ___ quiet, the experiment will work better.',
        answers: ['went', 'was', 'raised', 'keeps'],
        wordBank: ['went', 'was', 'raised', 'keeps', 'go', 'is', 'raises', 'kept'],
        xp: 35,
        grammarNotes: ['Simple past: went (last Monday).', 'Past continuous: was speaking (ongoing past action).', 'Simple past: raised (completed action).', 'Type 1 conditional: If + present tense.'],
      },
      {
        id: 'g-p3-mix-02', title: 'The School Carnival',
        text: 'The carnival ___ organised by the parents. There were ___ games to play ___ the children had a great time. Ali ran ___ than his classmates.',
        answers: ['was', 'many', 'and', 'faster'],
        wordBank: ['was', 'many', 'and', 'faster', 'were', 'much', 'but', 'more fast'],
        xp: 35,
      },
      {
        id: 'g-p3-mix-03', title: 'My Weekend',
        text: 'I ___ not have much homework, ___ I went to the park. While I ___ playing, it started to rain. I ran home ___.',
        answers: ['did', 'so', 'was', 'quickly'],
        wordBank: ['did', 'so', 'was', 'quickly', 'do', 'because', 'were', 'quick'],
        xp: 35,
      },
    ],
  },

  P4: {
    futureTense: [
      {
        id: 'g-p4-ft-01', title: 'The School Garden',
        text: 'The students ___ plant flowers next week. They ___ water them every day. The garden ___ look beautiful in a month.',
        answers: ['will', 'will', 'will'],
        wordBank: ['will', 'will', 'will', 'would', 'shall', 'can'],
        xp: 35,
      },
      {
        id: 'g-p4-ft-02', title: 'Holiday Plans',
        text: 'We ___ going to visit Japan next year. My father ___ book the tickets soon. I ___ so excited about the trip.',
        answers: ['are', 'will', 'am'],
        wordBank: ['are', 'will', 'am', 'were', 'would', 'was'],
        xp: 35,
      },
      {
        id: 'g-p4-ft-03', title: 'The New Library',
        text: 'The new library ___ be completed next year. Students ___ be able to borrow more books. It ___ also have a reading garden.',
        answers: ['will', 'will', 'will'],
        wordBank: ['will', 'will', 'will', 'would', 'can', 'shall'],
        xp: 35,
      },
      { id: 'g-p4-ft-04', title: 'Camp Schedule', text: 'Tomorrow, we ___ pitch our tents before sunset. The instructors ___ brief us after dinner. We ___ wake up at six for the hike.', answers: ['will', 'will', 'will'], wordBank: ['will', 'will', 'will', 'would', 'can', 'shall'], xp: 35 },
      { id: 'g-p4-ft-05', title: 'Music Performance', text: 'The choir ___ perform next Thursday. Parents ___ receive an invitation letter soon. The principal ___ give an opening speech.', answers: ['will', 'will', 'will'], wordBank: ['will', 'will', 'will', 'would', 'may', 'can'], xp: 35 },
      { id: 'g-p4-ft-06', title: 'Class Plan', text: 'Our class ___ going to start a kindness project next month. We ___ collect old storybooks for donation. The library corner ___ be rearranged this week.', answers: ['is', 'will', 'will'], wordBank: ['is', 'will', 'will', 'are', 'would', 'shall'], xp: 35 },
    ],
    modals: [
      {
        id: 'g-p4-mod-01', title: 'Environmental Awareness',
        text: 'We ___ reduce our use of plastic. Everyone ___ do their part to protect the planet. We ___ not waste water.',
        answers: ['should', 'must', 'should'],
        wordBank: ['should', 'must', 'should', 'will', 'can', 'may'],
        xp: 35,
      },
      {
        id: 'g-p4-mod-02', title: 'Library Rules',
        text: 'You ___ talk loudly in the library. Students ___ return books on time. You ___ borrow up to four books at once.',
        answers: ['must not', 'should', 'may'],
        wordBank: ['must not', 'should', 'may', 'can', 'will', 'shall'],
        xp: 35,
      },
      {
        id: 'g-p4-mod-03', title: 'Being Safe',
        text: 'You ___ look left and right before crossing. Children ___ not play near the road. We ___ always wear our seatbelts.',
        answers: ['must', 'should', 'must'],
        wordBank: ['must', 'should', 'must', 'can', 'may', 'will'],
        xp: 35,
      },
      { id: 'g-p4-mod-04', title: 'Online Safety', text: 'You ___ keep your password private. Students ___ not share personal details online. You ___ ask an adult for help if a message feels strange.', answers: ['must', 'should', 'should'], wordBank: ['must', 'should', 'should', 'can', 'will', 'may'], xp: 35 },
      { id: 'g-p4-mod-05', title: 'Library Conduct', text: 'Pupils ___ return books by Friday. You ___ not write on borrowed books. You ___ borrow another book after returning one.', answers: ['must', 'must', 'may'], wordBank: ['must', 'must', 'may', 'should', 'can', 'will'], xp: 35 },
      { id: 'g-p4-mod-06', title: 'Healthy Habits', text: 'Children ___ drink enough water each day. You ___ wash your hands before meals. We ___ avoid too many sugary drinks.', answers: ['should', 'must', 'should'], wordBank: ['should', 'must', 'should', 'may', 'will', 'can'], xp: 35 },
    ],
    quantifiers: [
      {
        id: 'g-p4-quan-01', title: 'The Class Monitor',
        text: 'Ali had ___ responsibilities as class monitor. He made sure ___ student did their work. There were ___ complaints about his leadership.',
        answers: ['many', 'every', 'few'],
        wordBank: ['many', 'every', 'few', 'much', 'each', 'little'],
        xp: 35,
      },
      {
        id: 'g-p4-quan-02', title: 'The Canteen',
        text: 'There is not ___ food left in the canteen. Only ___ students brought their own lunch. ___ of the rice has been eaten.',
        answers: ['much', 'a few', 'Most'],
        wordBank: ['much', 'a few', 'Most', 'many', 'few', 'Some'],
        xp: 35,
      },
      {
        id: 'g-p4-quan-03', title: 'Shopping',
        text: 'We bought ___ apples and ___ bread. There were ___ people at the market. We did not have ___ money left.',
        answers: ['some', 'some', 'many', 'much'],
        wordBank: ['some', 'some', 'many', 'much', 'any', 'few', 'little', 'several'],
        xp: 35,
      },
    ],
    svAgreement: [
      {
        id: 'g-p4-sva-01', title: 'The School Team',
        text: 'The school team ___ been training very hard. Each player ___ a special role. One of the girls ___ the fastest runner in the school.',
        answers: ['has', 'has', 'is'],
        wordBank: ['has', 'has', 'is', 'have', 'have', 'are'],
        xp: 35,
      },
      {
        id: 'g-p4-sva-02', title: 'Our Classroom',
        text: 'Everyone in the class ___ expected to do their best. Each of the students ___ a reading journal. Neither the teacher nor the pupils ___ absent today.',
        answers: ['is', 'has', 'were'],
        wordBank: ['is', 'has', 'were', 'are', 'have', 'was'],
        xp: 35,
      },
      {
        id: 'g-p4-sva-03', title: 'Community Helpers',
        text: 'A group of nurses ___ visiting our school today. The team of doctors ___ also joined them. Every child in the hall ___ very excited to meet them.',
        answers: ['is', 'has', 'was'],
        wordBank: ['is', 'has', 'was', 'are', 'have', 'were'],
        xp: 35,
      },
      { id: 'g-p4-sva-04', title: 'The Debate Team', text: 'Each speaker ___ two minutes to present. The judges ___ listening carefully. One of the teams ___ prepared extra notes.', answers: ['has', 'are', 'has'], wordBank: ['has', 'are', 'has', 'have', 'is', 'were'], xp: 35 },
      { id: 'g-p4-sva-05', title: 'School Garden', text: 'A row of sunflowers ___ near the fence. Every student ___ a watering schedule. The class monitor ___ the tools after use.', answers: ['grows', 'has', 'checks'], wordBank: ['grows', 'has', 'checks', 'grow', 'have', 'check'], xp: 35 },
      { id: 'g-p4-sva-06', title: 'Math Competition', text: 'Neither Ben nor Ravi ___ absent today. The team leader ___ ready with the answer sheet. All participants ___ excited for the final round.', answers: ['is', 'is', 'are'], wordBank: ['is', 'is', 'are', 'are', 'am', 'was'], xp: 35 },
    ],
    countableUncountable: [
      {
        id: 'g-p4-cu-01', title: 'Setting Up the Classroom',
        text: 'There are ___ chairs in the hall, and there is ___ space for more. We have ___ information about the event so far.',
        answers: ['few', 'little', 'little'],
        wordBank: ['few', 'little', 'little', 'a few', 'a little', 'a little'],
        xp: 35,
        clues: [
          { blankIndex: 0, prompt: 'Is "chairs" countable or uncountable? Does the sentence suggest a positive or negative tone?', acceptableSpans: ['chairs'], partialSpans: ['hall'], clueType: 'noun-countable', explanation: '"Chairs" is countable. "Few" (without "a") means "not many" — it has a negative tone, suggesting there are not enough chairs.' },
          { blankIndex: 2, prompt: 'Can you count information? What does "so far" suggest about the amount?', acceptableSpans: ['information'], partialSpans: ['so far'], clueType: 'mass-noun-clue', explanation: '"Information" is uncountable. "Little" (without "a") means "not much" — a negative tone suggesting we need more.' },
        ],
        grammarNotes: ['"Few" (countable) and "little" (uncountable) without "a" suggest not enough — a negative meaning.', '"A few" and "a little" with "a" suggest some — a more positive meaning.'],
      },
      {
        id: 'g-p4-cu-02', title: 'The School Project',
        text: 'We still have ___ time before the deadline. There are ___ pupils who have not started. ___ the furniture in the room needs to be moved.',
        answers: ['a little', 'a few', 'All'],
        wordBank: ['a little', 'a few', 'All', 'little', 'few', 'Some'],
        xp: 35,
        clues: [
          { blankIndex: 0, prompt: 'Is the tone positive or negative? Does "still" suggest hope or worry?', acceptableSpans: ['still'], partialSpans: ['time'], clueType: 'amount-clue', explanation: '"Still" suggests a positive tone — there is some time. Use "a little" (positive) not "little" (negative).' },
          { blankIndex: 2, prompt: 'Can you count furniture?', acceptableSpans: ['furniture'], partialSpans: ['room'], clueType: 'mass-noun-clue', explanation: '"Furniture" is uncountable. "All" works with both countable and uncountable nouns.' },
        ],
      },
      {
        id: 'g-p4-cu-03', title: 'After the School Fair',
        text: 'There is ___ food left on the table. Only ___ people stayed to help clean up. Do we have ___ time to finish?',
        answers: ['some', 'a few', 'enough'],
        wordBank: ['some', 'a few', 'enough', 'any', 'few', 'many'],
        xp: 35,
      },
      {
        id: 'g-p4-cu-04', title: 'Library Visit',
        text: '___ pupils wanted to borrow the same book. The librarian said there was ___ time before closing. She found ___ copies on the back shelf.',
        answers: ['Several', 'little', 'a few'],
        wordBank: ['Several', 'little', 'a few', 'Much', 'few', 'a little'],
        xp: 35,
      },
      {
        id: 'g-p4-cu-05', title: 'Preparing the Canteen',
        text: 'We need ___ help to carry the trays. There is ___ rice left in the container. ___ of the cups have been washed.',
        answers: ['some', 'enough', 'All'],
        wordBank: ['some', 'enough', 'All', 'any', 'many', 'Few'],
        xp: 35,
      },
      {
        id: 'g-p4-cu-06', title: 'Class Discussion',
        text: '___ students shared their ideas during the lesson. The teacher gave ___ advice on how to improve. There was ___ noise in the corridor.',
        answers: ['A few', 'some', 'little'],
        wordBank: ['A few', 'some', 'little', 'A little', 'any', 'few'],
        xp: 35,
        grammarNotes: ['"A few" (positive) means some students did share.', '"Advice" is uncountable — we say "some advice", not "many advices".', '"Little noise" (negative) means almost no noise — a good thing here.'],
      },
    ],
    presentPerfect: [
      {
        id: 'g-p4-pp-01', title: 'How Much Have We Done?',
        text: 'I ___ finished my homework already. She ___ not eaten her lunch yet. We ___ practised the song three times.',
        answers: ['have', 'has', 'have'],
        wordBank: ['have', 'has', 'have', 'had', 'has', 'had'],
        xp: 35,
        clues: [
          { blankIndex: 0, prompt: 'The subject is "I". Which auxiliary forms present perfect with "I"?', acceptableSpans: ['I'], partialSpans: ['already'], clueType: 'tense-helper', explanation: 'With "I", use "have" (not "has") + past participle: I have finished.' },
          { blankIndex: 1, prompt: 'The subject is "She". Which auxiliary forms present perfect with third-person singular?', acceptableSpans: ['She'], partialSpans: ['yet'], clueType: 'tense-helper', explanation: 'With "she/he/it", use "has" + past participle: She has not eaten.' },
        ],
      },
      {
        id: 'g-p4-pp-02', title: 'Since and For',
        text: 'Ali ___ lived in Singapore since 2018. They ___ known each other for five years. She ___ not visited the museum before.',
        answers: ['has', 'have', 'has'],
        wordBank: ['has', 'have', 'has', 'had', 'have', 'had'],
        xp: 35,
      },
      {
        id: 'g-p4-pp-03', title: 'After the Holidays',
        text: '___ you ever been to the zoo? Tom ___ already read the new book. The class ___ not started the project yet.',
        answers: ['Have', 'has', 'has'],
        wordBank: ['Have', 'has', 'has', 'Has', 'have', 'had'],
        xp: 35,
      },
    ],
    comparatives: [
      {
        id: 'g-p4-comp-01', title: 'Two Schools',
        text: 'Our hall seats twice as many people. It is ___ than the hall next door. Their soup tastes better. It is ___ than ours. Our library has less noise. It is ___ than theirs.',
        answers: ['larger', 'more delicious', 'quieter'],
        wordBank: ['larger', 'more delicious', 'quieter', 'largest', 'most delicious', 'quietest'],
        xp: 35,
      },
      {
        id: 'g-p4-comp-02', title: 'Sports Comparison',
        text: 'I gave swimming a higher score than running, so I think it is ___. I learnt badminton in less time than tennis. Badminton was ___ to learn. More pupils chose football than volleyball, so football was ___ in our class.',
        answers: ['better', 'easier', 'more popular'],
        wordBank: ['better', 'easier', 'more popular', 'worse', 'harder', 'less popular'],
        xp: 35,
      },
      {
        id: 'g-p4-comp-03', title: 'Exam Preparation',
        text: 'This year\'s paper was ___ than last year\'s. The questions were ___ than before. My score was ___ than I expected.',
        answers: ['harder', 'more challenging', 'worse'],
        wordBank: ['harder', 'more challenging', 'worse', 'more hard', 'challenginger', 'badder'],
        xp: 35,
      },
    ],
    superlatives: [
      {
        id: 'g-p4-sup-01', title: 'Our School Records',
        text: 'Mei ran the ___ race in Sports Day history. The ___ beautiful painting was displayed in the hall. It was the ___ exciting event of the year.',
        answers: ['fastest', 'most', 'most'],
        wordBank: ['fastest', 'most', 'most', 'most fast', 'more', 'more'],
        xp: 35,
      },
      {
        id: 'g-p4-sup-02', title: 'Around Singapore',
        text: 'The MRT is the ___ way to travel in Singapore. Changi Airport is the ___ airport in Asia. The ___ thing about Singapore is its food.',
        answers: ['fastest', 'best', 'greatest'],
        wordBank: ['fastest', 'best', 'greatest', 'most fast', 'goodest', 'most great'],
        xp: 35,
      },
      {
        id: 'g-p4-sup-03', title: 'Class Competition',
        text: 'Ben wrote the ___ essay. Sara gave the ___ interesting presentation. Our group made the ___ creative poster.',
        answers: ['longest', 'most', 'most'],
        wordBank: ['longest', 'most', 'most', 'most long', 'more', 'more'],
        xp: 35,
      },
    ],
    adjAdverbs: [
      {
        id: 'g-p4-aa-01', title: 'The Science Experiment',
        text: 'The liquid changed colour ___. The result was ___. We measured the temperature ___.',
        answers: ['rapidly', 'unexpected', 'accurately'],
        wordBank: ['rapidly', 'unexpected', 'accurately', 'rapid', 'unexpectedly', 'accurate'],
        xp: 35,
        clues: [
          { blankIndex: 1, prompt: '"Was" is a linking verb. Does the word describe the subject or the action?', acceptableSpans: ['result'], partialSpans: ['was'], clueType: 'adjective-clue', explanation: 'After linking verbs (is, was, seems, looks), use an adjective to describe the subject: the result was unexpected.' },
        ],
      },
      {
        id: 'g-p4-aa-02', title: 'Good vs Well',
        text: 'Ali speaks English ___. She is a ___ student. The team played ___.',
        answers: ['well', 'good', 'well'],
        wordBank: ['well', 'good', 'well', 'good', 'well', 'good'],
        xp: 35,
        grammarNotes: ['"Well" is the adverb form of "good". Use "well" to describe how someone does something (modifies verb).', '"Good" is an adjective — use it to describe nouns: a good student.'],
      },
      {
        id: 'g-p4-aa-03', title: 'The Art Exhibition',
        text: 'The paintings were ___. Each artist had worked ___. The visitors spoke ___ about the children\'s talent.',
        answers: ['impressive', 'diligently', 'highly'],
        wordBank: ['impressive', 'diligently', 'highly', 'impressively', 'diligent', 'high'],
        xp: 35,
      },
    ],
    mixedGrammar: [
      {
        id: 'g-p4-mix-01', title: 'The School Debate',
        text: 'Each speaker ___ given two minutes. The audience listened ___. Ali ___ already prepared his notes. If the team ___ well, they will win.',
        answers: ['was', 'attentively', 'had', 'performs'],
        wordBank: ['was', 'attentively', 'had', 'performs', 'were', 'attentive', 'has', 'performed'],
        xp: 40,
        grammarNotes: ['Passive voice: Each speaker was given.', 'Adverb: listened attentively (how they listened).', 'Past perfect: had already prepared.', 'Type 1 conditional: If + present tense.'],
      },
      {
        id: 'g-p4-mix-02', title: 'Our Trip to the Museum',
        text: 'We ___ visited the museum before. The guide, ___ was very knowledgeable, spoke ___. ___ class enjoyed the trip.',
        answers: ['had', 'who', 'clearly', 'Every'],
        wordBank: ['had', 'who', 'clearly', 'Every', 'have', 'which', 'clear', 'Each'],
        xp: 40,
      },
      {
        id: 'g-p4-mix-03', title: 'End-of-Term Review',
        text: 'The teacher said we ___ improved a lot this term. She asked if we ___ practised our spelling. I ___ not have ___ time to revise yesterday.',
        answers: ['had', 'had', 'did', 'much'],
        wordBank: ['had', 'had', 'did', 'much', 'have', 'have', 'do', 'many'],
        xp: 40,
      },
    ],
  },

  P5: {
    modals: [
      {
        id: 'g-p5-mod-01', title: 'After the Test',
        text: 'The teacher said the class ___ have reviewed the notes more carefully before the test. Ali felt he ___ have re-read each question twice. He thought the team ___ have scored full marks with better preparation.',
        answers: ['should', 'could', 'would'],
        wordBank: ['should', 'could', 'would', 'must', 'might', 'will'],
        xp: 40,
      },
      {
        id: 'g-p5-mod-02', title: 'The Missing Homework',
        text: 'The teacher said the assignment ___ have been handed in the day before. Someone ___ have forgotten to pass it to the front. Students ___ not have left their work on their desks overnight.',
        answers: ['must', 'could', 'should'],
        wordBank: ['must', 'could', 'should', 'might', 'would', 'will'],
        xp: 40,
      },
      {
        id: 'g-p5-mod-03', title: 'Sports Day Reflections',
        text: 'The team captain felt they ___ have trained harder in the weeks before Sports Day. She thought she ___ have chosen different runners for the relay event. Despite finishing second, the team agreed they ___ not have given up and were proud of their effort.',
        answers: ['should', 'could', 'should'],
        wordBank: ['should', 'could', 'should', 'would', 'must', 'might'],
        xp: 40,
      },
      { id: 'g-p5-mod-04', title: 'Group Reflection', text: 'We ___ have checked the final draft more carefully. I ___ have presented with a steadier voice. The team ___ have practised transitions between speakers.', answers: ['should', 'could', 'should'], wordBank: ['should', 'could', 'should', 'must', 'would', 'might'], xp: 40 },
      { id: 'g-p5-mod-05', title: 'Camp Debrief', text: 'The patrol ___ have packed the first-aid kit earlier. We ___ have chosen a safer route in the dark. Our leader said everyone ___ have listened more closely.', answers: ['should', 'could', 'should'], wordBank: ['should', 'could', 'should', 'must', 'would', 'can'], xp: 40 },
      { id: 'g-p5-mod-06', title: 'Presentation Skills', text: 'You ___ have spoken a little louder for the back row. The class ___ have prepared clearer cue cards. We ___ have practised the question-and-answer segment twice.', answers: ['should', 'could', 'should'], wordBank: ['should', 'could', 'should', 'might', 'would', 'must'], xp: 40 },
    ],
    conditionals: [
      {
        id: 'g-p5-cond-01', title: 'Science Fair Planning',
        text: 'If our group ___ the model tonight, we will have time to rehearse tomorrow. If I ___ more cardboard, I would build a taller volcano. If we had labelled each wire, we ___ not have wasted so much time.',
        answers: ['finishes', 'had', 'would'],
        wordBank: ['finishes', 'had', 'would', 'finished', 'have', 'will'],
        xp: 40,
      },
      {
        id: 'g-p5-cond-02', title: 'Football Match Review',
        text: 'If the defenders ___ their positions, the team will stay organised. If Amir ___ faster, he could reach the through ball. If the referee had seen the foul, he ___ have awarded a free kick.',
        answers: ['keep', 'ran', 'would'],
        wordBank: ['keep', 'ran', 'would', 'kept', 'runs', 'will'],
        xp: 40,
      },
      {
        id: 'g-p5-cond-03', title: 'Study Habits',
        text: 'If I ___ my schedule, I can finish revision by Friday. If my sister ___ less distracted, she would complete her work sooner. If we had started earlier, we ___ have had more time to check our answers.',
        answers: ['follow', 'were', 'would'],
        wordBank: ['follow', 'were', 'would', 'followed', 'is', 'will'],
        xp: 40,
        clues: [
          {
            blankIndex: 1,
            prompt: 'This sentence imagines an unreal present situation. Which verb form fits?',
            acceptableSpans: ['would complete'],
            partialSpans: ['If my sister'],
            clueType: 'conditional-clue',
            explanation: 'In a Type 2 conditional, we use "if + were" and "would + base verb".',
          },
        ],
      },
      { id: 'g-p5-cond-04', title: 'STEM Challenge', text: 'If the design ___ enough support, it will hold more weight. If we ___ more foam board, we would build a wider base. If the glue had dried fully, the frame ___ have stayed firm.', answers: ['has', 'had', 'would'], wordBank: ['has', 'had', 'would', 'have', 'were', 'will'], xp: 40 },
      { id: 'g-p5-cond-05', title: 'Revision Strategy', text: 'If I ___ key terms daily, I will remember them better. If my notes ___ clearer, I would revise faster. If we had started last week, we ___ have avoided rushing.', answers: ['review', 'were', 'would'], wordBank: ['review', 'were', 'would', 'reviewed', 'are', 'will'], xp: 40 },
      { id: 'g-p5-cond-06', title: 'Teamwork', text: 'If each member ___ on schedule, the project will stay on track. If Dan ___ more confident, he would lead the discussion. If they had checked the rubric, they ___ have met every requirement.', answers: ['works', 'were', 'would'], wordBank: ['works', 'were', 'would', 'work', 'is', 'will'], xp: 40 },
    ],
    passiveVoice: [
      {
        id: 'g-p5-pv-01', title: 'Recycling Week',
        text: 'The recycling bins ___ emptied every afternoon by the Green Team. Old worksheets ___ sorted into paper and plastic groups. A short report ___ written after each collection round.',
        answers: ['are', 'are', 'is'],
        wordBank: ['are', 'are', 'is', 'were', 'was', 'be'],
        xp: 40,
      },
      {
        id: 'g-p5-pv-02', title: 'Library Duty',
        text: 'The returned books ___ checked for damage at the counter. New labels ___ printed for missing spine tags. The fiction shelf ___ cleaned before dismissal.',
        answers: ['are', 'are', 'is'],
        wordBank: ['are', 'are', 'is', 'were', 'was', 'be'],
        xp: 40,
      },
      {
        id: 'g-p5-pv-03', title: 'Classroom Renovation',
        text: 'The notice board ___ repainted during the holidays. Fresh charts ___ put up by the class committee. Each desk ___ moved back into neat rows.',
        answers: ['was', 'were', 'was'],
        wordBank: ['was', 'were', 'was', 'is', 'are', 'be'],
        xp: 40,
      },
      { id: 'g-p5-pv-04', title: 'Art Exhibition', text: 'The paintings ___ arranged by theme before visitors arrived. Each caption ___ printed in large font. The main display ___ admired by many parents.', answers: ['were', 'was', 'was'], wordBank: ['were', 'was', 'was', 'are', 'is', 'be'], xp: 40 },
      { id: 'g-p5-pv-05', title: 'Book Drive', text: 'Hundreds of books ___ collected in one week. Every box ___ labelled by student leaders. The donated novels ___ sent to partner schools.', answers: ['were', 'was', 'were'], wordBank: ['were', 'was', 'were', 'are', 'is', 'be'], xp: 40 },
      { id: 'g-p5-pv-06', title: 'Science Lab Rules', text: 'Safety goggles ___ worn during each experiment. The chemical bottles ___ stored in locked cabinets. A checklist ___ completed before dismissal.', answers: ['are', 'are', 'is'], wordBank: ['are', 'are', 'is', 'were', 'was', 'be'], xp: 40 },
    ],
    countableUncountable: [
      {
        id: 'g-p5-cu-01', title: 'Checking the Equipment',
        text: 'There were ___ bottles of water in the storeroom, but there was ___ equipment for the relay race. Luckily, we had ___ time to borrow more.',
        answers: ['too many', 'too little', 'plenty of'],
        wordBank: ['too many', 'too little', 'plenty of', 'too much', 'fewer', 'enough'],
        xp: 40,
        clues: [
          { blankIndex: 0, prompt: 'Can you count bottles? What word pairs with countable nouns to mean "more than needed"?', acceptableSpans: ['bottles'], partialSpans: ['storeroom'], clueType: 'noun-countable', explanation: '"Bottles" is countable. "Too many" is used with countable nouns to mean an excessive number.' },
          { blankIndex: 1, prompt: 'Can you count equipment?', acceptableSpans: ['equipment'], partialSpans: ['relay race'], clueType: 'mass-noun-clue', explanation: '"Equipment" is uncountable. "Too little" is used with uncountable nouns to mean not enough.' },
        ],
      },
      {
        id: 'g-p5-cu-02', title: 'Traffic Near School',
        text: 'There is ___ traffic outside the school every morning. ___ cars park along the narrow road. The principal asked parents to make ___ trips by car.',
        answers: ['too much', 'Too many', 'fewer'],
        wordBank: ['too much', 'Too many', 'fewer', 'too many', 'Too much', 'less'],
        xp: 40,
        clues: [
          { blankIndex: 0, prompt: 'Can you count traffic?', acceptableSpans: ['traffic'], partialSpans: ['morning'], clueType: 'mass-noun-clue', explanation: '"Traffic" is uncountable. Use "too much" with uncountable nouns.' },
          { blankIndex: 2, prompt: 'Can you count trips? Which word means a smaller number?', acceptableSpans: ['trips'], partialSpans: ['car'], clueType: 'noun-countable', explanation: '"Trips" is countable. Use "fewer" (not "less") with countable nouns.' },
        ],
      },
      {
        id: 'g-p5-cu-03', title: 'The Science Fair',
        text: 'Our group made ___ mistakes in the first round. There was ___ time to redo the experiment. Luckily, we had ___ materials to try again.',
        answers: ['too many', 'not enough', 'enough'],
        wordBank: ['too many', 'not enough', 'enough', 'too much', 'plenty of', 'fewer'],
        xp: 40,
        grammarNotes: ['"Too many" is for countable nouns (mistakes).', '"Enough" works with both countable and uncountable nouns.', '"Not enough" signals an insufficient amount.'],
      },
      {
        id: 'g-p5-cu-04', title: 'Planning the Camp',
        text: 'We need ___ luggage space on the bus. There are ___ sleeping bags than campers, but we have ___ food for everyone.',
        answers: ['enough', 'fewer', 'plenty of'],
        wordBank: ['enough', 'fewer', 'plenty of', 'less', 'too many', 'too much'],
        xp: 40,
        clues: [
          { blankIndex: 1, prompt: 'Can you count sleeping bags? Which word means a smaller number of something?', acceptableSpans: ['sleeping bags'], partialSpans: [], clueType: 'noun-countable', explanation: '"Sleeping bags" is countable. "Fewer" is used for a smaller number of countable nouns.' },
        ],
      },
      {
        id: 'g-p5-cu-05', title: 'Noise in the Hall',
        text: 'There was ___ noise during the assembly. The prefects noticed ___ students were chatting. The teacher reminded us to show ___ respect.',
        answers: ['too much', 'too many', 'more'],
        wordBank: ['too much', 'too many', 'more', 'too many', 'too much', 'less'],
        xp: 40,
      },
      {
        id: 'g-p5-cu-06', title: 'Sports Day Preparation',
        text: 'The committee had ___ volunteers to help this year. There was ___ confusion about the schedule. We needed ___ practice sessions before the big day.',
        answers: ['plenty of', 'less', 'fewer'],
        wordBank: ['plenty of', 'less', 'fewer', 'enough', 'more', 'too many'],
        xp: 40,
        grammarNotes: ['"Plenty of" works with both countable and uncountable nouns.', '"Less" is for uncountable nouns (confusion).', '"Fewer" is for countable nouns (practice sessions).'],
      },
    ],
    presentPerfect: [
      {
        id: 'g-p5-pp-01', title: 'The STEM Project',
        text: 'Our team ___ completed the prototype at last. Each member ___ contributed at least two ideas. The teacher ___ not given us the final brief yet.',
        answers: ['has', 'has', 'has'],
        wordBank: ['has', 'has', 'has', 'have', 'had', 'have'],
        xp: 40,
        clues: [
          { blankIndex: 0, prompt: 'Look for the words that tell you the work is finished now.', acceptableSpans: ['at last'], partialSpans: ['completed'], clueType: 'time-marker', explanation: '"At last" tells us the work is finished now, which the present perfect shows. "Our team" is treated as singular: has completed.' },
        ],
      },
      {
        id: 'g-p5-pp-02', title: 'Reading Challenge',
        text: 'I ___ read five novels so far this term. Mei ___ not finished the biography yet. ___ you ever read a graphic novel?',
        answers: ['have', 'has', 'Have'],
        wordBank: ['have', 'has', 'Have', 'had', 'has', 'Has'],
        xp: 40,
      },
      {
        id: 'g-p5-pp-03', title: 'Changes in the Neighbourhood',
        text: 'The old playground ___ been replaced with a new one. Many shops ___ closed down over the years. The hawker centre ___ remained popular since it opened.',
        answers: ['has', 'have', 'has'],
        wordBank: ['has', 'have', 'has', 'had', 'have', 'had'],
        xp: 40,
      },
    ],
    pastPerfect: [
      {
        id: 'g-p5-ppt-01', title: 'The Late Arrival',
        text: 'By the time Ali arrived, the teacher ___ already started the lesson. The class ___ finished the warm-up exercise. He realised he ___ forgotten his textbook at home.',
        answers: ['had', 'had', 'had'],
        wordBank: ['had', 'had', 'had', 'has', 'have', 'was'],
        xp: 40,
        clues: [
          { blankIndex: 0, prompt: 'Find the phrase that tells you one action happened before another past action.', acceptableSpans: ['By the time'], partialSpans: ['arrived'], clueType: 'time-marker', explanation: '"By the time Ali arrived" sets a past reference point. The lesson started before that, so use past perfect: had started.' },
        ],
      },
      {
        id: 'g-p5-ppt-02', title: 'Before the Trip',
        text: 'We ___ packed our bags the night before. The teacher ___ already arranged the bus. Nobody ___ expected the rain that morning.',
        answers: ['had', 'had', 'had'],
        wordBank: ['had', 'had', 'had', 'has', 'have', 'was'],
        xp: 40,
      },
      {
        id: 'g-p5-ppt-03', title: 'The Missing Report',
        text: 'Mei discovered that someone ___ taken her file. She ___ left it on the desk during recess. The teacher said he ___ not seen anyone near the desk.',
        answers: ['had', 'had', 'had'],
        wordBank: ['had', 'had', 'had', 'has', 'have', 'was'],
        xp: 40,
      },
    ],
    mixedGrammar: [
      {
        id: 'g-p5-mix-01', title: 'The Camp Experience',
        text: 'The tents ___ set up by the students before nightfall. If they ___ started earlier, they ___ have finished in daylight. The instructor told them that they ___ done a commendable job.',
        answers: ['were', 'had', 'would', 'had'],
        wordBank: ['were', 'had', 'would', 'had', 'was', 'have', 'will', 'have'],
        xp: 45,
        grammarNotes: ['Passive voice: tents were set up (by someone).', 'Type 3 conditional: If + past perfect, would have + past participle.', 'Reported speech: told them that they had done.'],
      },
      {
        id: 'g-p5-mix-02', title: 'Science and Safety',
        text: 'Safety goggles ___ worn during the experiment. The chemicals ___ handled ___. If the students ___ the rules, accidents can be prevented.',
        answers: ['are', 'should be', 'carefully', 'follow'],
        wordBank: ['are', 'should be', 'carefully', 'follow', 'were', 'must be', 'careful', 'followed'],
        xp: 45,
      },
      {
        id: 'g-p5-mix-03', title: 'Exam Week Pressure',
        text: '___ of the students ___ been revising since the start of term. There was ___ noise in the hall during the paper. The teacher reminded us that we ___ check our answers before submission.',
        answers: ['Most', 'have', 'very little', 'should'],
        wordBank: ['Most', 'have', 'very little', 'should', 'Many', 'has', 'very few', 'must'],
        xp: 45,
      },
    ],
  },

  P6: {
    passiveVoice: [
      {
        id: 'g-p6-pv-01', title: "The School's Anniversary",
        text: "The school's anniversary celebrations ___ organised by the parent-teacher committee. A special magazine ___ printed to mark the occasion. Photographs ___ taken of every class and displayed in the hall.",
        answers: ['were', 'was', 'were'],
        wordBank: ['were', 'was', 'were', 'are', 'is', 'are'],
        xp: 50,
      },
      {
        id: 'g-p6-pv-02', title: 'The Community Garden',
        text: 'A community garden ___ set up by a group of volunteers last year. Vegetables and herbs ___ planted in the raised garden beds. The garden ___ visited by many residents every weekend.',
        answers: ['was', 'were', 'is'],
        wordBank: ['was', 'were', 'is', 'is', 'are', 'was'],
        xp: 50,
      },
      {
        id: 'g-p6-pv-03', title: 'The Book Donation Drive',
        text: 'Thousands of books ___ donated to the school library last month. Each book ___ carefully sorted and labelled by student volunteers. The new arrivals ___ displayed in the reading corner for all to enjoy.',
        answers: ['were', 'was', 'were'],
        wordBank: ['were', 'was', 'were', 'are', 'is', 'are'],
        xp: 50,
      },
    ],
    reportedSpeech: [
      {
        id: 'g-p6-rs-01', title: "The Teacher's Announcement",
        text: 'The teacher announced that the class ___ have a spelling test on Friday. She added that students ___ prepare by reviewing all their notes. She also reminded them that the test ___ cover the words from this term.',
        answers: ['would', 'should', 'would'],
        wordBank: ['would', 'should', 'would', 'will', 'must', 'will'],
        xp: 50,
      },
      {
        id: 'g-p6-rs-02', title: "The Principal's Speech",
        text: 'The principal announced that the school ___ hold its open house the following month. She said that all students ___ encouraged to invite their families. She added that a special programme ___ be prepared for visitors.',
        answers: ['would', 'were', 'would'],
        wordBank: ['would', 'were', 'would', 'will', 'are', 'will'],
        xp: 50,
      },
      {
        id: 'g-p6-rs-03', title: 'What Happened in Class',
        text: 'The students reported that the experiment ___ produced unexpected results. Ali explained that he ___ not understood the instructions at first. The teacher replied that she ___ go through it again in the next lesson.',
        answers: ['had', 'had', 'would'],
        wordBank: ['had', 'had', 'would', 'has', 'have', 'will'],
        xp: 50,
      },
      { id: 'g-p6-rs-04', title: 'Camp Briefing', text: 'The instructor explained that the campfire ___ start after sunset. She reminded us that we ___ bring our water bottles. She added that everyone ___ follow the safety rules.', answers: ['would', 'should', 'had to'], wordBank: ['would', 'should', 'had to', 'will', 'must', 'have to'], xp: 50 },
      { id: 'g-p6-rs-05', title: 'Debate Preparation', text: 'Our teacher said that the debate ___ held in the hall. She told us that each speaker ___ have two minutes. She warned that late teams ___ lose marks.', answers: ['would be', 'would', 'would'], wordBank: ['would be', 'would', 'would', 'is', 'will', 'must'], xp: 50 },
      { id: 'g-p6-rs-06', title: 'Science Reflection', text: 'Mei reported that the test tube ___ cracked during heating. Dan said he ___ not tightened the clamp properly. The teacher replied that she ___ demonstrate the setup again.', answers: ['had', 'had', 'would'], wordBank: ['had', 'had', 'would', 'has', 'have', 'will'], xp: 50 },
    ],
    relativeClauses: [
      {
        id: 'g-p6-rc-01', title: 'Our School Library',
        text: 'The school library, ___ was recently renovated, has a much larger collection now. Students ___ love reading often spend their recess there. Books ___ have been donated are sorted and placed on special shelves.',
        answers: ['which', 'who', 'that'],
        wordBank: ['which', 'who', 'that', 'whom', 'whose', 'where'],
        xp: 50,
      },
      {
        id: 'g-p6-rc-02', title: 'A Good Teacher',
        text: 'A good teacher is someone ___ understands how different students learn. Mrs Lim, ___ class I was in last year, made lessons very enjoyable. The teaching methods ___ she used helped many students improve greatly.',
        answers: ['who', 'whose', 'that'],
        wordBank: ['who', 'whose', 'that', 'whom', 'which', 'where'],
        xp: 50,
      },
      {
        id: 'g-p6-rc-03', title: 'Our Neighbourhood',
        text: 'Singapore, ___ people come from many different backgrounds, is a diverse and vibrant society. Residents ___ have lived here for decades feel a strong sense of belonging. The community centre, ___ our family has been going for years, runs activities for everyone.',
        answers: ['whose', 'who', 'where'],
        wordBank: ['whose', 'who', 'where', 'which', 'that', 'whom'],
        xp: 50,
      },
      { id: 'g-p6-rc-04', title: 'The Robotics Team', text: 'The two students, ___ designed the robot together, stayed back for extra practice. Their coach, ___ advice was always practical, guided them patiently. The workshop ___ they trained had limited space but excellent tools.', answers: ['who', 'whose', 'where'], wordBank: ['who', 'whose', 'where', 'which', 'that', 'whom'], xp: 50 },
      { id: 'g-p6-rc-05', title: 'An Inspiring Author', text: 'The author ___ visited our school wrote stories about resilience. The chapter ___ we discussed most was about friendship. Her notebook, ___ pages were filled with ideas, was shown to the class.', answers: ['who', 'that', 'whose'], wordBank: ['who', 'that', 'whose', 'where', 'whom', 'which'], xp: 50 },
      { id: 'g-p6-rc-06', title: 'Community Project', text: 'The park ___ we cleaned last Saturday is now much tidier. Volunteers ___ joined the effort came from many schools. The coordinator, ___ organised the schedule, thanked everyone warmly.', answers: ['that', 'who', 'who'], wordBank: ['that', 'who', 'who', 'which', 'whose', 'where'], xp: 50 },
    ],
    conditionals: [
      {
        id: 'g-p6-cond-01', title: 'Being Responsible',
        text: 'If the students ___ not revised their work, they would have done poorly in the test. If we ___ responsible citizens, our community will be a much better place. Had the team ___ more careful, they would not have lost the match.',
        answers: ['had', 'are', 'been'],
        wordBank: ['had', 'are', 'been', 'have', 'were', 'being'],
        xp: 50,
      },
      {
        id: 'g-p6-cond-02', title: 'Making Good Choices',
        text: 'If we ___ our time wisely, we would achieve much more each day. Unless we ___ kinder to one another, conflicts will keep happening. If students ___ to help each other more, everyone in the school would benefit.',
        answers: ['managed', 'are', 'chose'],
        wordBank: ['managed', 'are', 'chose', 'manage', 'were', 'choose'],
        xp: 50,
      },
      {
        id: 'g-p6-cond-03', title: 'A Different Outcome',
        text: 'If more students ___ involved in community service, the neighbourhood would be cleaner. Had the team ___ together better, they would have won the competition. If everyone ___ to do their part, the school would become an even better place.',
        answers: ['were', 'worked', 'chose'],
        wordBank: ['were', 'worked', 'chose', 'are', 'work', 'choose'],
        xp: 50,
      },
      { id: 'g-p6-cond-04', title: 'Exam Strategy', text: 'If we ___ enough sleep before exams, we would think more clearly. Had I ___ the question twice, I would not have made that error. If the class ___ to review together, results would improve.', answers: ['got', 'read', 'chose'], wordBank: ['got', 'read', 'chose', 'get', 'reads', 'choose'], xp: 50 },
      { id: 'g-p6-cond-05', title: 'Emergency Drill', text: 'If the alarm ___ during recess, students should line up calmly. Had the exit route ___ blocked, the wardens would have redirected everyone. If each team ___ instructions carefully, the drill would be smoother.', answers: ['rings', 'been', 'followed'], wordBank: ['rings', 'been', 'followed', 'rang', 'is', 'follow'], xp: 50 },
      { id: 'g-p6-cond-06', title: 'Service Learning', text: 'If more families ___ reusable bags, less plastic would enter drains. Had the campaign ___ earlier, more residents would have joined. If every block ___ monthly clean-ups, the estate would stay cleaner.', answers: ['used', 'started', 'held'], wordBank: ['used', 'started', 'held', 'use', 'start', 'holds'], xp: 50 },
    ],
    quantifiers: [
      {
        id: 'g-p6-quan-01', title: 'The Book Drive',
        text: 'There was ___ time left before the book drive ended, so the class rushed to sort the donations. ___ the books collected were in excellent condition. ___ items were damaged and had to be set aside.',
        answers: ['little', 'Most of', 'A few'],
        wordBank: ['little', 'Most of', 'A few', 'few', 'Some of', 'Several'],
        xp: 50,
      },
      {
        id: 'g-p6-quan-02', title: 'Preparing for the Exhibition',
        text: 'The students had ___ work to complete before the school open house. ___ the classes had already submitted their display boards. ___ students were still adding finishing touches to their projects.',
        answers: ['a great deal of', 'Most of', 'A number of'],
        wordBank: ['a great deal of', 'Most of', 'A number of', 'much', 'Several of', 'Several'],
        xp: 50,
      },
      {
        id: 'g-p6-quan-03', title: 'Volunteering at the Care Centre',
        text: '___ of the students had visited a care centre before, so they were a little nervous. ___ effort went into planning the activities for the elderly residents. The teachers were delighted that ___ student had taken part with full enthusiasm.',
        answers: ['Few', 'A great deal of', 'every'],
        wordBank: ['Few', 'A great deal of', 'every', 'Some', 'Little', 'each'],
        xp: 50,
      },
    ],
    countableUncountable: [
      {
        id: 'g-p6-cu-01', title: 'The Research Project',
        text: 'The team gathered ___ evidence to support their argument. A small ___ of students presented the findings. There was ___ advice from the judges on how to improve.',
        answers: ['a great deal of', 'number', 'very little'],
        wordBank: ['a great deal of', 'number', 'very little', 'a large amount of', 'amount', 'very few'],
        xp: 50,
        clues: [
          { blankIndex: 0, prompt: 'Can you count evidence?', acceptableSpans: ['evidence'], partialSpans: ['argument'], clueType: 'mass-noun-clue', explanation: '"Evidence" is uncountable. "A great deal of" is used with uncountable nouns to mean a large amount.' },
          { blankIndex: 1, prompt: 'Is "students" countable or uncountable? Which word goes with countable nouns — "number" or "amount"?', acceptableSpans: ['students'], partialSpans: ['small'], clueType: 'noun-countable', explanation: '"Students" is countable. We say "a small number of students" (not "amount").' },
          { blankIndex: 2, prompt: 'Can you count advice?', acceptableSpans: ['advice'], partialSpans: ['judges'], clueType: 'mass-noun-clue', explanation: '"Advice" is uncountable. "Very little" is used with uncountable nouns to mean almost none.' },
        ],
        grammarNotes: ['Use "number" with countable nouns: a small number of pupils.', 'Use "amount" with uncountable nouns: a large amount of work.', '"A great deal of" is always for uncountable nouns.'],
      },
      {
        id: 'g-p6-cu-02', title: 'School Improvement Plan',
        text: 'The committee reviewed ___ resources before making a decision. ___ opportunities were available for students to volunteer. The principal noted that ___ progress had been made this term.',
        answers: ['a large number of', 'Very few', 'a great deal of'],
        wordBank: ['a large number of', 'Very few', 'a great deal of', 'a large amount of', 'Very little', 'many'],
        xp: 50,
        clues: [
          { blankIndex: 0, prompt: 'Can you count resources? Look at the end of the word.', acceptableSpans: ['resources'], partialSpans: ['decision'], clueType: 'noun-countable', explanation: '"Resources" ends in -s: it is a plural countable noun, so it takes "a large number of". "Amount" is for uncountable nouns like "progress".' },
          { blankIndex: 1, prompt: 'Can you count opportunities?', acceptableSpans: ['opportunities'], partialSpans: ['students'], clueType: 'noun-countable', explanation: '"Opportunities" is countable. "Very few" is used with countable nouns to mean almost none.' },
        ],
      },
      {
        id: 'g-p6-cu-03', title: 'The Debate Competition',
        text: 'The judges offered ___ feedback after each round. A large ___ of participants came from neighbouring schools. There were ___ errors in the strongest team\'s argument.',
        answers: ['very little', 'number', 'fewer'],
        wordBank: ['very little', 'number', 'fewer', 'very few', 'amount', 'less'],
        xp: 50,
        clues: [
          { blankIndex: 1, prompt: 'Is "participants" countable? Which word — "number" or "amount" — goes with countable nouns?', acceptableSpans: ['participants'], partialSpans: ['schools'], clueType: 'noun-countable', explanation: '"Participants" is countable. We use "a large number of" with countable nouns.' },
          { blankIndex: 2, prompt: 'Can you count errors? Which word means a smaller number?', acceptableSpans: ['errors'], partialSpans: ['argument'], clueType: 'noun-countable', explanation: '"Errors" is countable. "Fewer" is for countable nouns; "less" is for uncountable nouns.' },
        ],
      },
      {
        id: 'g-p6-cu-04', title: 'End-of-Year Review',
        text: 'The school conducted ___ research on student well-being. A small ___ of teachers attended the training session. There was ___ evidence that the new programmes were helping.',
        answers: ['a great deal of', 'number', 'less'],
        wordBank: ['a great deal of', 'number', 'less', 'a large number of', 'amount', 'fewer'],
        xp: 50,
        grammarNotes: ['"Research" is uncountable — we never say "researches" in this sense.', 'Use "number" with countable nouns (teachers).', '"Less" is for uncountable nouns (evidence); "fewer" is for countable nouns.'],
      },
      {
        id: 'g-p6-cu-05', title: 'Community Service Day',
        text: 'A large ___ of volunteers signed up for the event. The organisers had ___ time to prepare, but they managed well. There were ___ complaints from the residents.',
        answers: ['number', 'very little', 'very few'],
        wordBank: ['number', 'very little', 'very few', 'amount', 'less', 'fewer'],
        xp: 50,
        clues: [
          { blankIndex: 0, prompt: 'Can you count volunteers?', acceptableSpans: ['volunteers'], partialSpans: ['event'], clueType: 'noun-countable', explanation: '"Volunteers" is countable. Use "a large number of" with countable nouns.' },
          { blankIndex: 2, prompt: 'Can you count complaints?', acceptableSpans: ['complaints'], partialSpans: ['residents'], clueType: 'noun-countable', explanation: '"Complaints" is countable. "Very few" is for countable nouns meaning almost none.' },
        ],
      },
      {
        id: 'g-p6-cu-06', title: 'Preparing for PSLE',
        text: 'The students received ___ advice from their teachers on revision strategies. ___ practice papers were completed before the examination. There was ___ room for error in the final weeks.',
        answers: ['a great deal of', 'A large number of', 'very little'],
        wordBank: ['a great deal of', 'A large number of', 'very little', 'a large amount of', 'A great deal of', 'very few'],
        xp: 50,
        grammarNotes: ['"Advice" is always uncountable — never say "advices".', '"Practice papers" is countable — use "a large number of".', '"Room" (meaning space/opportunity) is uncountable here.'],
      },
    ],
    pastPerfect: [
      {
        id: 'g-p6-ppt-01', title: 'The Investigation',
        text: 'The detective discovered that the thief ___ entered through the back door. The security camera ___ stopped working an hour before. Nobody ___ noticed the broken lock until morning.',
        answers: ['had', 'had', 'had'],
        wordBank: ['had', 'had', 'had', 'has', 'have', 'was'],
        xp: 50,
      },
      {
        id: 'g-p6-ppt-02', title: 'Before the Ceremony',
        text: 'By the time the guests arrived, the committee ___ already set up the hall. The caterer ___ prepared enough food for three hundred people. The performers ___ rehearsed their items twice.',
        answers: ['had', 'had', 'had'],
        wordBank: ['had', 'had', 'had', 'has', 'have', 'were'],
        xp: 50,
      },
      {
        id: 'g-p6-ppt-03', title: 'A Learning Moment',
        text: 'Mei realised she ___ misunderstood the question after reading the answer key. She wished she ___ studied more carefully. If she ___ checked her work, she would have noticed the error.',
        answers: ['had', 'had', 'had'],
        wordBank: ['had', 'had', 'had', 'has', 'have', 'would'],
        xp: 50,
        clues: [
          { blankIndex: 2, prompt: 'Find the conditional structure: "If she ___ checked" leads to "would have noticed". What tense goes in the if-clause?', acceptableSpans: ['If', 'would have'], partialSpans: ['checked'], clueType: 'conditional-clue', explanation: 'In Type 3 conditionals (past unreal), the if-clause uses past perfect: If she had checked...' },
        ],
      },
    ],
    mixedGrammar: [
      {
        id: 'g-p6-mix-01', title: 'The School Fair',
        text: 'The school fair ___ organised by the student council last Friday. If we ___ started planning earlier, we ___ have had more stalls. The principal said that everyone ___ done a wonderful job.',
        answers: ['was', 'had', 'would', 'had'],
        wordBank: ['was', 'had', 'would', 'had', 'were', 'has', 'will', 'have'],
        xp: 55,
        grammarNotes: ['Passive voice: The fair was organised (by someone).', 'Type 3 conditional: If + past perfect, would have + past participle.', 'Reported speech: said that everyone had done.'],
      },
      {
        id: 'g-p6-mix-02', title: 'Preparing for PSLE',
        text: 'The students ___ been revising since March. Each pupil ___ given a revision booklet by the teachers. If they ___ hard, they ___ do well in the exam.',
        answers: ['have', 'was', 'study', 'will'],
        wordBank: ['have', 'was', 'study', 'will', 'has', 'were', 'studying', 'did'],
        xp: 55,
        grammarNotes: ['Present perfect continuous: have been revising (since March).', 'Passive voice: Each pupil was given (by the teachers).', 'Type 1 conditional: If + present tense, will + base verb.'],
      },
      {
        id: 'g-p6-mix-03', title: 'The Class Monitor Report',
        text: 'Ali, ___ is the class monitor, reported that ___ students ___ not completed their homework. The teacher reminded us that we ___ submit it by Friday.',
        answers: ['who', 'several', 'had', 'must'],
        wordBank: ['who', 'several', 'had', 'must', 'which', 'many', 'have', 'should'],
        xp: 55,
      },
    ],
  },
};

export const passages = mergePassageBanks(mergePassageBanks(basePassages, passagesExtra), gradeGrammarPassages);


const GRAMMARMASTER_EXPANSION = {
  pronouns: [
    {
      title: 'Class Helpers',
      text: 'Alicia packed the crayons, and ___ gave ___ to Mr Lee before ___ began his art lesson.',
      answers: ['she', 'them', 'he'],
      wordBank: ['she', 'them', 'he', 'her', 'they', 'him'],
      clues: [
        { blankIndex: 0, prompt: 'Who gave the crayons? Tap that person.', acceptableSpans: ['Alicia'], partialSpans: [], clueType: 'antecedent', explanation: 'Alicia is one girl, so we use "she".' },
        { blankIndex: 1, prompt: 'What did Alicia give? Tap that thing.', acceptableSpans: ['crayons'], partialSpans: [], clueType: 'antecedent', explanation: 'The crayons are more than one thing, and they come after "gave", so we use "them".' },
        { blankIndex: 2, prompt: 'Who began the lesson? Tap that person.', acceptableSpans: ['Mr Lee'], partialSpans: ['his'], clueType: 'antecedent', explanation: 'Mr Lee is one man, and it was his lesson, so we use "he".' },
      ],
      notes: ['Use subject pronouns for who does the action.', 'Use object pronouns for what receives the action.', 'Match pronouns with the noun they replace.'],
    },
    {
      title: 'Family Plans',
      text: 'My cousins visited my sister and me, and ___ brought snacks for ___. Mum thanked ___ warmly.',
      answers: ['they', 'us', 'them'],
      wordBank: ['they', 'us', 'them', 'we', 'he', 'him'],
      notes: ['Plural nouns take plural pronouns like they.', 'After a doing word or "for", use us or them, not we or they.', 'Use we and us when the speaker is in the group.'],
    },
    {
      title: 'Science Team',
      text: 'Mr Tan checked our model and smiled. ___ said ___ was ready. My partner and I were so proud that ___ carried it outside together.',
      answers: ['He', 'it', 'we'],
      wordBank: ['He', 'it', 'we', 'they', 'him', 'them'],
      notes: ['He replaces Mr Tan.', 'It replaces one thing (the model).', 'We replaces "my partner and I".'],
    },
  ],
  svAgreement: [
    { title: 'Morning Routine', text: 'The captain ___ early, and the prefects ___ beside the gate while I ___ attendance.', answers: ['arrives', 'stand', 'take'], wordBank: ['arrives', 'stand', 'take', 'arrive', 'stands', 'takes'], clues: [
      { blankIndex: 0, prompt: 'Find the singular subject for blank 1.', acceptableSpans: ['captain'], partialSpans: ['prefects'], clueType: 'subject-clue', explanation: 'Singular subject "captain" needs "arrives".' },
      { blankIndex: 1, prompt: 'Find the plural subject for blank 2.', acceptableSpans: ['prefects'], partialSpans: ['captain'], clueType: 'subject-clue', explanation: 'Plural subject "prefects" takes base verb "stand".' },
      { blankIndex: 2, prompt: 'Tap the subject before blank 3.', acceptableSpans: ['I'], partialSpans: ['attendance'], clueType: 'subject-clue', explanation: 'With "I", we use base verb "take".' },
    ], notes: ['Singular third-person subjects usually add -s.', 'Plural subjects use the base verb.', 'Subject and verb must match in number.'] },
    { title: 'Library Duty', text: 'Each monitor ___ a task, but the volunteers ___ shelves and the librarian ___ notices.', answers: ['has', 'arrange', 'posts'], wordBank: ['has', 'arrange', 'posts', 'have', 'arranges', 'post'], notes: ['Each is singular, so use has.', 'Volunteers is plural, so use arrange.', 'One librarian takes posts.'] },
    { title: 'CCA Afternoon', text: 'Our coach ___ instructions, the players ___ quickly, and Mei ___ the timing sheet.', answers: ['gives', 'respond', 'updates'], wordBank: ['gives', 'respond', 'updates', 'give', 'responds', 'update'], notes: ['Coach is singular so gives.', 'Players is plural so respond.', 'Mei is singular so updates.'] },
  ],
  perfectContinuousTenses: [
    { title: 'Project Progress', text: 'By noon, we ___ finished the poster. Since then, Kai ___ been checking the labels, and he ___ the last page a few minutes ago.', answers: ['had', 'has', 'started'], wordBank: ['had', 'has', 'started', 'have', 'had been', 'start'], clues: [
      { blankIndex: 0, prompt: 'Tap the time phrase that shows completion before another past point.', acceptableSpans: ['By noon'], partialSpans: ['noon'], clueType: 'time-marker', explanation: '"By noon" signals past perfect: had finished.' },
      { blankIndex: 1, prompt: 'Tap the subject before blank 2.', acceptableSpans: ['Kai'], partialSpans: ['labels'], clueType: 'subject-clue', explanation: 'Kai is singular, so "has been" is correct.' },
      { blankIndex: 2, prompt: 'Tap the time phrase that says exactly when this happened.', acceptableSpans: ['a few minutes ago'], partialSpans: ['ago'], clueType: 'time-marker', explanation: '"A few minutes ago" names a finished past time, so the simple past "started" fits.' },
    ], notes: ['Use had + past participle for past perfect.', 'Use has/have been + -ing for perfect continuous.', 'Time markers help choose tense.'] },
    { title: 'Training Week', text: 'Our goalkeeper ___ been practising daily since May and still trains every day. By last Friday, she ___ improved her timing. At noon yesterday, her coach ___ reviewing a recording of the match.', answers: ['has', 'had', 'was'], wordBank: ['has', 'had', 'was', 'have', 'were', 'has been'], notes: ['One goalkeeper takes has. Since May links the start of practice to the present.', 'By + time marker often triggers had + past participle.', 'Was reviewing shows an action in progress in the past.'] },
    { title: 'Reading Log', text: 'Since January, I ___ been keeping a reading log. By last Monday, I ___ completed ten entries. At noon that day, we ___ discussing the novel.', answers: ['have', 'had', 'were'], wordBank: ['have', 'had', 'were', 'has', 'have had', 'was'], notes: ['Use have been with I for an activity that continues today.', 'Had completed marks an earlier completed action.', 'Were discussing is past continuous with we.'] },
  ],
  modals: [
    { title: 'Safety Rules', text: 'Students ___ wear goggles in the lab, and they ___ run indoors but ___ ask for help politely.', answers: ['must', 'cannot', 'should'], wordBank: ['must', 'cannot', 'should', 'can', 'must not', 'could'], clues: [
      { blankIndex: 0, prompt: 'Tap the thing that shows this is a safety rule.', acceptableSpans: ['goggles'], partialSpans: ['lab'], clueType: 'modal-clue', explanation: 'Wearing goggles in the lab is a safety rule, so we need a rule word such as "must".' },
      { blankIndex: 1, prompt: 'Tap the place where running is not allowed.', acceptableSpans: ['indoors'], partialSpans: [], clueType: 'modal-clue', explanation: 'Running indoors is not allowed, so we need a "no" word: "cannot" or "must not".' },
      { blankIndex: 2, prompt: 'Tap the word that tells you how to ask.', acceptableSpans: ['politely'], partialSpans: ['but'], clueType: 'modal-clue', explanation: '"But" turns from what is not allowed to what is: asking politely for help is allowed and wise, so "should" or "can" fits.' },
    ], notes: ['Must expresses obligation.', 'Cannot expresses prohibition.', 'Should expresses advice.'] },
    { title: 'Teamwork Reminder', text: 'You have permission to share, so you ___ send your files to a partner. Checking is optional but wise, so you ___ check the details. Friday is a strict deadline. You ___ submit by then.', answers: ['can', 'should', 'must'], wordBank: ['can', 'should', 'must', 'cannot', 'should not', 'must not'], notes: ['Can shows ability or permission.', 'Should gives recommended action.', 'Must sets a requirement.'] },
    { title: 'Assembly Prep', text: 'Our teacher offers advice. We ___ line up quietly. Pushing is strictly forbidden. We ___ push anyone. Monitors have permission to help. They ___ guide younger pupils.', answers: ['should', 'must not', 'can'], wordBank: ['should', 'must not', 'can', 'should not have', 'must have', 'has to'], notes: ['Should for expected behaviour.', 'Must not for strict prohibition.', 'Can for permission/ability.'] },
  ],
  conditionals: [
    { title: 'Rainy Plan', text: 'If it ___ after recess, we ___ in class, and if the floor dries we ___ outside later.', answers: ['rains', 'will stay', 'can go'], wordBank: ['rains', 'will stay', 'can go', 'rain', 'stayed', 'go'], clues: [
      { blankIndex: 0, prompt: 'Tap the if-clause marker.', acceptableSpans: ['If'], partialSpans: ['recess'], clueType: 'connector-clue', explanation: 'Type 1 conditionals use present tense after if.' },
      { blankIndex: 1, prompt: 'This blank is the result. Tap the word that starts its condition.', acceptableSpans: ['If'], partialSpans: ['recess'], clueType: 'condition-clue', explanation: '"If it rains after recess" is a real possibility, so its result uses "will": we will stay in class.' },
      { blankIndex: 2, prompt: 'Tap the verb in the second condition.', acceptableSpans: ['dries'], partialSpans: ['if'], clueType: 'condition-clue', explanation: '"If the floor dries" is a real possibility, so its result uses a helper such as "can": we can go outside.' },
    ], notes: ['If-clause usually takes present tense in real conditions.', 'Result clause often uses will/can + base verb.', 'Condition and result must match logically.'] },
    { title: 'Exam Choices', text: 'If you ___ your notes tonight, you ___ calmer tomorrow. If you panic during the test, you ___ marks for careless slips.', answers: ['review', 'will feel', 'may lose'], wordBank: ['review', 'will feel', 'may lose', 'reviews', 'felt', 'lost'], notes: ['Present simple in if-clause.', 'Will + base verb for likely result.', 'May + base verb for possible result.'] },
    { title: 'Eco Actions', text: 'If each class ___ reusable bottles next term, the school ___ less waste. By reusing bottles, we ___ resources such as oil.', answers: ['uses', 'will produce', 'can save'], wordBank: ['uses', 'will produce', 'can save', 'use', 'produced', 'saves'], notes: ['Singular subject each class takes uses.', 'Future result uses will + verb.', 'Can save shows possible positive outcome.'] },
  ],
  passiveVoice: [
    { title: 'Lab Report', text: 'The samples ___ tested in the morning, the results ___ recorded by Mei, and a summary ___ prepared for the class.', answers: ['were', 'were', 'was'], wordBank: ['were', 'were', 'was', 'are', 'is', 'have'], clues: [
      { blankIndex: 0, prompt: 'Tap the receiver of the action for blank 1.', acceptableSpans: ['samples'], partialSpans: ['tested'], clueType: 'passive-clue', explanation: 'Passive voice focuses on receivers: samples were tested.' },
      { blankIndex: 1, prompt: 'Tap the noun receiving action in blank 2 clause.', acceptableSpans: ['results'], partialSpans: ['recorded'], clueType: 'passive-clue', explanation: 'Plural "results" needs "were".' },
      { blankIndex: 2, prompt: 'Tap the singular receiver in blank 3 clause.', acceptableSpans: ['summary'], partialSpans: ['prepared'], clueType: 'passive-clue', explanation: 'Singular "summary" takes "was".' },
    ], notes: ['Passive voice = be + past participle.', 'Match be-verb with singular/plural noun.', 'Use passive when focus is on action receiver.'] },
    { title: 'Event Setup', text: 'The banners ___ printed yesterday, the stage ___ decorated early, and chairs ___ arranged by volunteers.', answers: ['were', 'was', 'were'], wordBank: ['were', 'was', 'were', 'are', 'is', 'be'], notes: ['Banners is plural so were.', 'Stage is singular so was.', 'Chairs is plural so were.'] },
    { title: 'Library Notice', text: 'New books ___ delivered this week, each copy ___ labelled quickly, and overdue slips ___ sent every Friday.', answers: ['were', 'was', 'are'], wordBank: ['were', 'was', 'are', 'is', 'were being', 'be'], notes: ['Passive voice can describe completed or habitual processes.', 'Singular subject takes was/is.', 'Plural subject takes are/were.'] },
  ],
  reportedSpeech: [
    { title: 'Teacher Briefing', text: 'Ms Lim said that the quiz ___ start at ten, and she told us that we ___ bring calculators because she ___ check them first.', answers: ['would', 'should', 'would'], wordBank: ['would', 'should', 'would', 'will', 'must', 'can'], clues: [
      { blankIndex: 0, prompt: 'Tap the reporting verb clue.', acceptableSpans: ['said'], partialSpans: ['quiz'], clueType: 'reported-speech', explanation: 'After past reporting verbs, will often shifts to would.' },
      { blankIndex: 1, prompt: 'Tap the thing Ms Lim wanted us to bring.', acceptableSpans: ['calculators'], partialSpans: ['bring'], clueType: 'reported-speech', explanation: 'Bringing calculators was her instruction, and an instruction is reported with "should" (or "must").' },
      { blankIndex: 2, prompt: 'Tap the reporting verb in this part of the sentence.', acceptableSpans: ['told'], partialSpans: ['said'], clueType: 'reported-speech', explanation: 'She told us this in the past, so her words "I will check them" usually become "she would check them".' },
    ], notes: ['Reported speech often shifts tense back.', 'Would commonly replaces will after said/told.', 'Keep pronouns and time references consistent.'] },
    { title: 'Group Reflection', text: 'Ben said that he ___ completed his part, Jia reported that they ___ rehearsing earlier, and I replied that we ___ improve tonight.', answers: ['had', 'had been', 'would'], wordBank: ['had', 'had been', 'would', 'has', 'were', 'will'], notes: ['Past perfect reports an earlier completed action.', 'Had been + -ing reports ongoing past action.', 'Would is common in reported future plans.'] },
    { title: 'Parent Message', text: 'Dad told me that he ___ arrive late, Mum said I ___ start dinner first, and they added that we ___ eat together later.', answers: ['would', 'should', 'could'], wordBank: ['would', 'should', 'could', 'will', 'must', 'can'], notes: ['Would reports future from past viewpoint.', 'Should reports advice.', 'Could reports possibility/ability.'] },
  ],
  relativeClauses: [
    { title: 'School Heroes', text: 'The prefect ___ helped us yesterday is my cousin. The poster ___ won first prize is on the wall. The room ___ we practise is upstairs.', answers: ['who', 'that', 'where'], wordBank: ['who', 'that', 'where', 'which', 'whose', 'whom'], clues: [
      { blankIndex: 0, prompt: 'Tap the noun that refers to a person.', acceptableSpans: ['prefect'], partialSpans: ['cousin'], clueType: 'relative-clue', explanation: 'Use who for people.' },
      { blankIndex: 1, prompt: 'Tap the noun that refers to a thing.', acceptableSpans: ['poster'], partialSpans: ['prize'], clueType: 'relative-clue', explanation: 'Use that/which for things.' },
      { blankIndex: 2, prompt: 'Tap the noun that names a place.', acceptableSpans: ['room'], partialSpans: ['upstairs'], clueType: 'relative-clue', explanation: 'Use where for places.' },
    ], notes: ['Who introduces clauses about people.', 'That/which can refer to things.', 'Where introduces clauses about places.'] },
    { title: 'Class Project', text: 'The student ___ designed the logo thanked the teacher ___ gave feedback on the board ___ we displayed it.', answers: ['who', 'who', 'where'], wordBank: ['who', 'who', 'where', 'which', 'whose', 'that'], notes: ['Who for person antecedents.', 'Relative pronouns connect noun and extra info.', 'Where for locations.'] },
    { title: 'Neighbourhood Tour', text: 'The museum ___ we visited was crowded, the guide ___ stories were vivid spoke clearly, and the cafe ___ we rested was nearby.', answers: ['that', 'whose', 'where'], wordBank: ['that', 'whose', 'where', 'who', 'which', 'whom'], notes: ['That links to thing/object.', 'Whose shows possession.', 'Where links to place.'] },
  ],
};

/**
 * LEVEL-APPROPRIATE EXPANSION MAP
 * ────────────────────────────────────────────────────────────────────────────
 * Only adds expansion practice for categories that are developmentally
 * appropriate at each level. This prevents P1/P2 children from encountering
 * passive voice, reported speech, relative clauses, or perfect tenses.
 *
 * P1: pronouns, svAgreement, modals (basic can/cannot/must only)
 * P2: pronouns, svAgreement, modals
 * P3: pronouns, svAgreement, modals, conditionals (Type 1 only)
 * P4: pronouns, svAgreement, modals, conditionals, perfectContinuousTenses
 * P5: pronouns, svAgreement, modals, conditionals, passiveVoice, perfectContinuousTenses, reportedSpeech
 * P6: all categories including relativeClauses
 */
const LEVEL_EXPANSION_MAP = {
  P1: ['pronouns', 'svAgreement', 'modals'],
  P2: ['pronouns', 'svAgreement', 'modals'],
  P3: ['pronouns', 'svAgreement', 'modals', 'conditionals'],
  P4: ['pronouns', 'svAgreement', 'modals', 'conditionals', 'perfectContinuousTenses'],
  P5: ['pronouns', 'svAgreement', 'modals', 'conditionals', 'passiveVoice', 'perfectContinuousTenses', 'reportedSpeech'],
  P6: ['pronouns', 'svAgreement', 'modals', 'conditionals', 'passiveVoice', 'perfectContinuousTenses', 'reportedSpeech', 'relativeClauses'],
};
const LEVEL_XP = { P1: 22, P2: 26, P3: 30, P4: 36, P5: 42, P6: 50 };

function enrichGrammarPassages() {
  const levelKeys = Object.keys(passages);
  levelKeys.forEach(level => {
    const bucket = passages[level];
    const allowedCategories = LEVEL_EXPANSION_MAP[level] || [];
    allowedCategories.forEach(categoryKey => {
      if (!bucket[categoryKey]) bucket[categoryKey] = [];
      const samples = GRAMMARMASTER_EXPANSION[categoryKey] || [];
      samples.forEach((sample, idx) => {
        const passage = {
          id: `gm-${level.toLowerCase()}-${categoryKey}-${idx + 1}`,
          title: `${sample.title} (${level})`,
          text: sample.text,
          answers: [...sample.answers],
          wordBank: [...sample.wordBank],
          xp: LEVEL_XP[level],
          grammarNotes: sample.notes ? [...sample.notes] : [],
          clues: sample.clues ? sample.clues.map(c => ({ ...c })) : undefined,
        };
        bucket[categoryKey].push(passage);
      });
    });
  });
}

enrichGrammarPassages();

function _deriveGrammarClues(text, answers = []) {
  const parts = String(text || '').split('___');
  return answers.map((_, idx) => {
    const left = String(parts[idx] || '').trim().split(/\s+/).slice(-3).join(' ').replace(/[.,;:!?]+$/g, '').trim();
    const right = String(parts[idx + 1] || '').trim().split(/\s+/).slice(0, 3).join(' ').replace(/[.,;:!?]+$/g, '').trim();
    const span = right || left || 'sentence context';
    return {
      blankIndex: idx,
      prompt: 'Which words in the sentence help you choose this answer?',
      acceptableSpans: [span],
      partialSpans: span.split(/\s+/).slice(0, 2),
      clueType: 'context-clue',
      // Derived from the words beside the blank, not written by a person:
      // shown in reports, but never asked for in the clue hunt.
      generated: true,
      explanation: `The phrase "${span}" gives a clue for the correct grammar form.`,
    };
  });
}

function _normalizeGrammarClues() {
  for (const level of Object.keys(passages)) {
    for (const arr of Object.values(passages[level] || {})) {
      for (const p of arr || []) {
        // Merge by blank whenever any clue exists, so a passage with a clue on
        // only some blanks keeps it; derive the rest.
        if (!Array.isArray(p.clues) || !p.clues.length) {
          p.clues = _deriveGrammarClues(p.text, p.answers || []);
        } else {
          const byBlank = new Map(p.clues.map(c => [c.blankIndex, c]));
          p.clues = (p.answers || []).map((_, idx) => {
            const fallback = _deriveGrammarClues(p.text, p.answers || [])[idx];
            const c = byBlank.get(idx);
            if (!c) return fallback;
            return {
              blankIndex: idx,
              prompt: String(c.prompt || fallback.prompt),
              acceptableSpans: Array.isArray(c.acceptableSpans) && c.acceptableSpans.length ? c.acceptableSpans : fallback.acceptableSpans,
              // An authored clue keeps its own partial spans, even none: the
              // derived ones are the words beside the blank, which would give
              // part credit for tapping "on the" in "Tom ___ on the slide".
              partialSpans: Array.isArray(c.partialSpans) && (c.partialSpans.length || !c.generated) ? c.partialSpans : fallback.partialSpans,
              clueType: String(c.clueType || fallback.clueType),
              explanation: String(c.explanation || fallback.explanation),
              ...(c.generated ? { generated: true } : {}),
            };
          });
        }
      }
    }
  }
}

/**
 * Bring every scope up to the shared practice depth by re-presenting its
 * authored passages with a new lead sentence and title.
 *
 * Audit 2026-09-19, finding 12: P1 Articles reaches 27 passages and 102 blanks
 * from four authored bodies and four answer sequences. The repeats are kept —
 * a child re-reading a passage they met last week is doing real work — but
 * each one now names the seed it came from, so coverage can be counted in
 * authored passages while practice volume is counted in attempts. See
 * `practiceSeeds.js` for which number belongs on which screen.
 */
function _ensureGrammarPassageDepth(targetQuestions = MIN_QUESTIONS_PER_SCOPE) {
  for (const level of Object.keys(passages)) {
    const cats = passages[level] || {};
    for (const [category, bucket] of Object.entries(cats)) {
      if (!Array.isArray(bucket) || !bucket.length) continue;
      // An authored passage is its own seed.
      for (const passage of bucket) passage.seedId = passage.seedId || passage.id;
      const sources = [...bucket];
      let questionCount = bucket.reduce((sum, passage) => sum + (passage.answers?.length || 0), 0);
      let counter = 0;
      while (questionCount < targetQuestions) {
        const src = sources[counter % sources.length];
        const variant = {
          ...src,
          id: `gxp-${level.toLowerCase()}-${category}-${String(counter + 1).padStart(3, '0')}`,
          seedId: src.seedId || src.id,
          isVariant: true,
          title: `${src.title} · ${contextualTitle(counter)}`,
          text: `${passageLead(counter)} ${src.text}`,
          clues: (src.clues || []).map(clue => ({ ...clue })),
          answers: [...(src.answers || [])],
          wordBank: [...(src.wordBank || [])],
          grammarNotes: src.grammarNotes ? [...src.grammarNotes] : undefined,
        };
        bucket.push(variant);
        questionCount += variant.answers.length;
        counter += 1;
      }
    }
  }
}

attachAuthoredClues(passages, GRAMMAR_CLOZE_CLUES);
_normalizeGrammarClues();
_ensureGrammarPassageDepth();
attachAcceptableAnswers(passages, GRAMMAR_CLOZE_ACCEPTABLE_ANSWERS);
