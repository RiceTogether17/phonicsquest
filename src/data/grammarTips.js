/**
 * PhonicsQuest – Grammar Tips
 *
 * Short, child-friendly explanations for each grammar category.
 * Used by the teach-back loop in Cloze Castle: when a learner gets a
 * cloze blank wrong, the tip for that category is shown before the retry.
 *
 * Each entry:
 *   rule    – the core rule in one clear sentence
 *   example – a concrete model sentence
 *   tip     – a remembering strategy (optional but recommended)
 */

export const GRAMMAR_TIPS = {
  articles: {
    rule: 'Use "a" before a consonant sound and "an" before a vowel sound. Listen to the first sound of the next word, not its first letter.',
    example: '"a cat" — "an egg" — "an umbrella" — "a useful tip" — "an hour"',
    tip: 'Say the next word out loud and listen to its first sound. Careful: "useful" starts with a "you" sound and "one" starts with a "w" sound, so we say "a useful tip" and "a one-day trip". The h in "hour" is silent, so we say "an hour".',
  },
  pronouns: {
    rule: 'A pronoun replaces a noun. Use "he/she/it" for one person or thing, "they" for more than one.',
    example: '"Tom is kind. He helps his friends." — "The dogs are loud. They bark a lot."',
    tip: 'Ask: who is the sentence about? If it\'s one person, use he/she. If it\'s many, use they.',
  },
  svAgreement: {
    rule: 'When the subject is one person or thing (he, she, it), the verb usually ends in -s.',
    example: '"She runs fast." — "They run fast." — "It looks nice."',
    tip: 'Swap the subject for he/she/it. If that works, add -s to the verb.',
  },
  simplePast: {
    rule: 'Simple past describes something that already happened. Regular verbs add -ed; irregular verbs change.',
    example: '"He walked to school." — "She ate breakfast." — "They played football."',
    tip: 'Think: did this happen before? Then use the past form of the verb.',
  },
  presentCont: {
    rule: 'Present continuous describes something happening right now. Use am/is/are + verb-ing.',
    example: '"She is running." — "They are playing." — "I am reading."',
    tip: 'Is it happening NOW? Use is/are + the verb with -ing at the end.',
  },
  pastCont: {
    rule: 'Past continuous describes something that was in progress at a past time. Use was/were + verb-ing.',
    example: '"He was sleeping when the phone rang." — "They were playing outside."',
    tip: 'Was it ongoing at a past moment? Use was (one person) or were (more than one) + verb-ing.',
  },
  perfectContinuousTenses: {
    rule: 'Perfect continuous tenses show ongoing actions linked to a specific time. Use has/have/had been + verb-ing.',
    example: '"She has been studying for two hours." — "They had been waiting a long time."',
    tip: 'How long has something been going on? Use has/have been + verb-ing.',
  },
  futureTense: {
    rule: 'Future tense describes something that will happen. Use will + base verb.',
    example: '"He will come tomorrow." — "We will go to the park."',
    tip: 'Not happened yet? Use "will" before the main verb.',
  },
  prepositions: {
    rule: 'Prepositions show location, time, or direction: in, on, at, under, between, behind.',
    example: '"The cat is on the mat." — "We meet at three o\'clock." — "She is in the room."',
    tip: 'Think of the picture the sentence is painting. Where or when is it?',
  },
  connectors: {
    rule: 'Connectors link ideas. "And" adds, "but" contrasts, "so" shows result, "because" gives reason.',
    example: '"She was tired, so she slept early." — "He tried hard but could not finish."',
    tip: 'What is the relationship between the two ideas? Adding? Contrasting? Explaining why?',
  },
  conjunctions: {
    rule: 'Conjunctions join words or sentences. Common ones: and, but, or, because, although, while.',
    example: '"He likes cats and dogs." — "She stayed home because it was raining."',
    tip: 'Look at what comes before and after the blank. Which joining word fits the meaning?',
  },
  modals: {
    rule: 'Modal verbs (can, could, should, must, may, might, will, would) show ability, permission, or obligation.',
    example: '"You must wash your hands." — "She can swim." — "We should be kind."',
    tip: 'Ask: is it possible, needed, or allowed? That tells you which modal to use.',
  },
  comparatives: {
    rule: 'Comparatives compare two things. Short words: add -er. Long words: use more.',
    example: '"He is taller than his brother." — "This bag is more expensive than that one."',
    tip: 'Comparing two things? Short word → add -er. Long word → use "more" before it.',
  },
  quantifiers: {
    rule: 'Quantifiers show how many or how much: many, much, few, little, some, any, a lot of.',
    example: '"There are many stars." — "She doesn\'t have much time." — "A few children came."',
    tip: 'Countable nouns (cats, books) → many/few. Uncountable nouns (water, time) → much/little.',
  },
  tenseAwareness: {
    rule: 'Match the verb tense to the time signal in the sentence (yesterday → past; tomorrow → future; now → present).',
    example: '"Yesterday, she walked to school." — "Tomorrow, we will visit the library."',
    tip: 'Find the time word in the sentence. It tells you which tense to use.',
  },
  passiveVoice: {
    rule: 'Passive voice focuses on what is done, not who does it. Use was/were/is/are + past participle.',
    example: '"The cake was made by Mum." — "The windows are cleaned every week."',
    tip: 'Is the subject receiving the action? Use was/were + the verb\'s past participle form.',
  },
  conditionals: {
    rule: 'Conditionals describe "if" situations. Type 1: if + present tense → will. Type 2: if + past → would.',
    example: '"If it rains, we will stay inside." — "If I were rich, I would travel the world."',
    tip: 'Is the situation real and possible? Use will. Is it imaginary? Use would.',
  },
  reportedSpeech: {
    rule: 'Reported speech shifts the tense back. "I am tired" → He said he was tired.',
    example: '"She said that she would come." — "He told me he had finished the work."',
    tip: 'When reporting past speech, move the tense one step back: is → was, will → would.',
  },
  relativeClauses: {
    rule: 'Relative clauses add information using who (people), which/that (things), whose (possession).',
    example: '"The girl who won the prize is my friend." — "The book that I read was great."',
    tip: 'Is the clause about a person? Use "who". About a thing? Use "which" or "that".',
  },
  countableUncountable: {
    rule: 'Countable nouns can be counted (one apple, two apples). Uncountable nouns cannot be counted (water, rice, information). Use "many/few/a few" with countable nouns and "much/little/a little" with uncountable nouns.',
    example: '"There are many books on the shelf." — "There is not much water left." — "She has a few pencils but only a little glue."',
    tip: 'Ask: can I put a number in front of it? If yes (3 chairs, 5 eggs), it is countable — use many/few. If no (you cannot say 3 rices or 2 informations), it is uncountable — use much/little.',
  },
  possessives: {
    rule: 'Possessive adjectives (my, your, his, her, its, our, their) come before a noun. Possessive pronouns (mine, yours, his, hers, ours, theirs) stand alone. Add apostrophe + s to nouns to show ownership.',
    example: '"This is my book." — "The book is mine." — "Sara\'s bag is blue."',
    tip: 'Before a noun? Use my/your/his/her. Standing alone? Use mine/yours/his/hers. For nouns: add \'s (Tom\'s toy).',
  },
  adjAdverbs: {
    rule: 'Adjectives describe nouns (a tall tree). Adverbs describe verbs, adjectives, or other adverbs (runs quickly). Most adverbs end in -ly, but some do not (fast, hard, well).',
    example: '"She is a careful driver." (adjective) — "She drives carefully." (adverb) — "He speaks well." (adverb)',
    tip: 'Ask: does this word describe a noun or an action? Noun → adjective. Action → adverb. After linking verbs (is/was/looks/seems), use an adjective.',
  },
  auxiliaries: {
    rule: 'Auxiliary (helping) verbs form questions and negatives. Use do/does for present, did for past. Use has/have for present perfect. Match the auxiliary to the subject.',
    example: '"Does she like music?" — "Did they finish?" — "Have you eaten?" — "He does not know."',
    tip: 'He/she/it → does (present) or has (perfect). I/you/we/they → do (present) or have (perfect). Past → did for everyone.',
  },
  presentPerfect: {
    rule: 'Present perfect connects past actions to the present. Use has/have + past participle. Time markers: since, for, already, yet, ever, never, just.',
    example: '"I have finished my homework." — "She has lived here since 2015." — "Have you ever visited Japan?"',
    tip: 'He/she/it → has + past participle. I/you/we/they → have + past participle. Look for since, for, already, yet.',
  },
  pastPerfect: {
    rule: 'Past perfect describes an action completed before another past action. Use had + past participle. Time markers: by the time, before, after, already.',
    example: '"By the time we arrived, the show had started." — "She had already eaten when I called."',
    tip: 'Two past events? The earlier one uses had + past participle. Look for "by the time", "before", or "after".',
  },
  superlatives: {
    rule: 'Superlatives compare three or more things. Short adjectives: add -est (tallest). Long adjectives: use most (most beautiful). Irregular: good → best, bad → worst.',
    example: '"He is the tallest boy." — "This is the most interesting book." — "She is the best singer."',
    tip: 'Comparing three or more? Short word → the + adjective + -est. Long word → the most + adjective.',
  },
  mixedGrammar: {
    rule: 'In exam-style cloze passages, you need to identify the grammar rule for each blank. Look for clues: time markers for tense, subjects for agreement, connectors for conjunctions, and sentence structure for voice.',
    example: 'Read the whole sentence. Find the subject, the time clue, and the sentence pattern — they will guide you to the right answer.',
    tip: 'For each blank: (1) What is the subject? (2) What is the time? (3) Is it active or passive? (4) Is there a connector clue?',
  },
  demonstratives: {
    rule: 'Demonstratives point to things. Use "this" (one, near) and "these" (many, near); "that" (one, far) and "those" (many, far).',
    example: '"This book in my hand is new." — "Those birds on the far tree are noisy."',
    tip: 'Ask two questions: near or far? One or many? Near + one → this. Far + many → those.',
  },
  whQuestions: {
    rule: 'Wh- words ask for different information: who (person), what (thing), when (time), where (place), why (reason), how (way or manner).',
    example: '"Where is your bag?" — "Why are you late?" — "How did you fix it?"',
    tip: 'Look at the answer the question expects. A place? Use "where". A reason? Use "why".',
  },
  reflexivePronouns: {
    rule: 'Reflexive pronouns (myself, yourself, himself, herself, itself, ourselves, yourselves, themselves) are used when the subject does something to itself.',
    example: '"She hurt herself while skating." — "We baked the cake ourselves."',
    tip: 'Match the reflexive to the subject: I → myself, he → himself, they → themselves. One you → yourself; many you → yourselves.',
  },
  homophones: {
    rule: 'Homophones sound the same but have different spellings and meanings: their/there/they\'re, your/you\'re, to/too/two, hear/here.',
    example: '"They\'re putting their bags over there." — "I can hear you from here."',
    tip: 'Say the sentence with the long form ("they are", "you are"). If it still makes sense, use the apostrophe form.',
  },
  tagQuestions: {
    rule: 'A tag question repeats the auxiliary and flips it: a positive sentence takes a negative tag, and a negative sentence takes a positive tag.',
    example: '"She is coming, isn\'t she?" — "You haven\'t eaten, have you?" — "Tom can swim, can\'t he?"',
    tip: 'Find the helping verb and the subject, then flip: positive → negative tag, negative → positive tag.',
  },
  compoundIndefinite: {
    rule: 'Compound indefinite pronouns combine some/any/no/every with -one, -body, -thing, -where. Use some- in positive sentences, any- in questions and negatives.',
    example: '"Someone left a note." — "Is there anything to eat?" — "He went nowhere all day."',
    tip: 'Positive statement → someone/something. Question or negative → anyone/anything. Remember: these words are singular.',
  },
  wordForms: {
    rule: 'The same base word has different forms: noun (decision), verb (decide), adjective (decisive), adverb (decisively). Choose the form that fits the job in the sentence.',
    example: '"She made a wise decision." (noun) — "She decided wisely." (verb + adverb)',
    tip: 'Look at the slot: after "a/an/the" you usually need a noun; describing a noun needs an adjective; describing a verb needs an adverb.',
  },
  gerundInfinitive: {
    rule: 'Some verbs are followed by -ing (enjoy, finish, avoid, keep, mind), and some by to + verb (want, decide, hope, plan, agree).',
    example: '"I enjoy swimming." — "She wants to swim." — "He avoided answering."',
    tip: 'Learn the verb pairs: enjoy/finish/avoid + -ing; want/hope/decide + to. After a preposition, always use -ing.',
  },
  punctuation: {
    rule: 'Capital letters start sentences and names (people, places, days, months, languages, and the word "I"). A comma separates list items and opening parts; a full stop, question mark or exclamation mark ends a sentence; an apostrophe shows ownership or missing letters.',
    example: '"On Monday, Mei and I visited Japan." — "The girls\' bags" (many girls) — "It\'s raining" (it is).',
    tip: 'Ask: is it a name? Then it needs a capital. Is it a question that the sentence itself asks? Then use a question mark. Can you say "it is"? Then write "it\'s".',
  },
  nounClauses: {
    rule: 'A noun clause has its own subject and verb and works like a noun. Use "that" for a complete fact, "whether" for a yes or no idea, and "what" when the thing itself is missing.',
    example: '"I know that she is honest." — "I wonder whether it will rain." — "What she wrote made us laugh."',
    tip: 'Inside a bigger sentence, a hidden question uses statement order: "Can you tell me where the station is?", not "where is the station".',
  },
  inversion: {
    rule: 'After negative openers like "Never", "Rarely", "Not only", or "Hardly", the auxiliary verb comes before the subject, like in a question.',
    example: '"Never have I seen such rain." — "Not only did she win, but she also set a record."',
    tip: 'Starts with a negative word like never/rarely/not only? Move the helping verb in front of the subject: "Never have I…", not "Never I have…".',
  },
};

/**
 * Get a tip object for a grammar category key.
 * Returns a generic fallback if the category is not found.
 * @param {string} categoryKey
 * @returns {{ rule: string, example: string, tip?: string }}
 */
export function getGrammarTip(categoryKey) {
  return GRAMMAR_TIPS[categoryKey] ?? {
    rule: 'Read the sentence carefully and look for clues about which word fits best.',
    example: 'Think about what makes sense grammatically and in meaning.',
  };
}
