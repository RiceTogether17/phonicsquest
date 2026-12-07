/**
 * PhonicsQuest – Comprehension Cloze (open cloze) content bank
 *
 * Real Paper 2-style comprehension cloze: pupils read a passage and TYPE
 * one suitable word for each blank.  No two-option choices, no slash
 * syntax — every blank has one clearly correct answer (with optional
 * accepted alternates for genuine synonyms).
 *
 * Passage shape:
 *   {
 *     id,                          // stable id, e.g. 'cc-p3-01'
 *     level,                       // 'P3' | 'P4' | 'P5' | 'P6'
 *     title,                       // human-readable title
 *     text,                        // passage text using {{1}}..{{N}} blanks
 *     blanks: [
 *       {
 *         num,                     // 1-based blank index
 *         answer,                  // primary correct answer (case-insensitive)
 *         accept,                  // [] of accepted alternates (synonyms only)
 *         hint,                    // one-sentence nudge, no answer give-away
 *         explanation,             // why the answer fits — shown after Check
 *         skill,                   // 'tense' | 'preposition' | 'connector' |
 *                                  // 'collocation' | 'context-clue' |
 *                                  // 'reference' | 'grammar-clue'
 *       },
 *       ... (5 blanks per passage)
 *     ],
 *   }
 */

export const COMPREHENSION_CLOZE_LEVELS = Object.freeze(['P3', 'P4', 'P5', 'P6']);

export const COMPREHENSION_CLOZE_SKILLS = Object.freeze([
  'tense',
  'preposition',
  'connector',
  'collocation',
  'context-clue',
  'reference',
  'grammar-clue',
]);

const P3 = [
  {
    id: 'cc-p3-01',
    level: 'P3',
    title: 'The New Library',
    text:
      'Mei Ling visited the new community library {{1}} Saturday. She was excited {{2}} see the bright reading corner. The librarian {{3}} her how to use the new self-checkout machine. After choosing two books, she sat {{4}} a soft beanbag near the window. The afternoon passed {{5}} quickly that she barely noticed the sun setting.',
    blanks: [
      // Audit 2026-09-19, finding 11: "on Saturday" is as natural here as
      // "last Saturday", and `accept` was empty, so a child writing "on" was
      // marked wrong for correct English. Open cloze accepts every completion a
      // teacher would.
      { num: 1, answer: 'last', accept: ['on', 'that'], hint: 'A time word that says which Saturday, or a preposition before a day.', explanation: '"last Saturday" points to the most recent Saturday. "on Saturday" is equally correct here — the passage does not say which Saturday it was, so both are accepted.', skill: 'tense' },
      { num: 2, answer: 'to', accept: [], hint: 'Which short word follows "excited"?', explanation: '"excited to see" is the natural pattern; "excited" is followed by "to" + base verb.', skill: 'collocation' },
      { num: 3, answer: 'showed', accept: ['taught'], hint: 'A past-tense verb meaning "demonstrated".', explanation: 'The librarian "showed her how to use" the machine — past simple, meaning to demonstrate.', skill: 'tense' },
      { num: 4, answer: 'on', accept: [], hint: 'Which preposition fits when you sit on a soft surface?', explanation: 'You sit "on" a beanbag — the preposition for being on top of a surface.', skill: 'preposition' },
      { num: 5, answer: 'so', accept: [], hint: 'A short connector that pairs with "that" to show degree.', explanation: '"so quickly that …" is the standard pattern that links degree to a result.', skill: 'connector' },
    ],
  },
  {
    id: 'cc-p3-02',
    level: 'P3',
    title: 'Sports Day Practice',
    text:
      'Our class trained hard {{1}} the upcoming Sports Day. Coach Tan reminded us to drink water {{2}} every drill. Adam was tired but he kept running {{3}} of giving up. Mei broke her own record {{4}} the long jump. We were all proud {{5}} our effort that afternoon.',
    blanks: [
      { num: 1, answer: 'for', accept: [], hint: 'Which preposition shows the purpose of an action?', explanation: '"trained for Sports Day" shows the reason or goal — "for" links an action to its purpose.', skill: 'preposition' },
      // Audit 2026-09-19, finding 11: "before every drill" fits this context
      // just as well, and so does "during". Nothing in the passage settles it,
      // so all three are accepted rather than one being keyed arbitrarily.
      { num: 2, answer: 'after', accept: ['before', 'during'], hint: 'A time word saying when they drank water.', explanation: 'Coach Tan\'s reminder works with "after", "before" or "during" every drill — the passage does not say which, so all three are accepted. Each is a correct time preposition.', skill: 'preposition' },
      { num: 3, answer: 'instead', accept: [], hint: 'Which word pairs with "of" to show a different choice?', explanation: '"instead of giving up" shows the alternative action — he chose to keep running.', skill: 'collocation' },
      { num: 4, answer: 'in', accept: ['at'], hint: 'Which preposition is used for the event itself?', explanation: '"in the long jump" names the event Mei competed in — Singaporean usage also accepts "at".', skill: 'preposition' },
      { num: 5, answer: 'of', accept: [], hint: 'Which short word follows "proud"?', explanation: '"proud of" is the fixed pair — proud always takes "of" before what causes the pride.', skill: 'collocation' },
    ],
  },
  {
    id: 'cc-p3-03',
    level: 'P3',
    title: 'Saturday at the Wet Market',
    text:
      'Last Saturday, my grandmother and I went {{1}} the wet market. The fishmonger smiled {{2}} us and offered fresh prawns. Grandma chose a kilogram {{3}} kang kong for dinner. By lunchtime, the market was filled {{4}} the smell of fresh food. After Grandma paid, we {{5}} on the bus home.',
    blanks: [
      { num: 1, answer: 'to', accept: [], hint: 'Which preposition shows a destination after "went"?', explanation: '"went to the wet market" — "to" marks the place we travelled to.', skill: 'preposition' },
      { num: 2, answer: 'at', accept: [], hint: 'Which short word follows "smiled"?', explanation: '"smiled at us" is the standard pattern — you smile AT someone.', skill: 'collocation' },
      { num: 3, answer: 'of', accept: [], hint: 'A preposition that links amount and item.', explanation: '"a kilogram of kang kong" — "of" links the amount to the thing measured.', skill: 'grammar-clue' },
      { num: 4, answer: 'with', accept: [], hint: 'Which short word follows "filled"?', explanation: '"filled with" is the fixed pair — what fills something always follows "with".', skill: 'collocation' },
      { num: 5, answer: 'got', accept: [], hint: 'Past-tense verb that pairs with "on the bus".', explanation: '"got on the bus" is the standard expression for boarding a bus.', skill: 'collocation' },
    ],
  },
];

const P4 = [
  {
    id: 'cc-p4-01',
    level: 'P4',
    title: 'The Lost Dog',
    text:
      'Last Tuesday, Mei {{1}} a small brown dog wandering near the bus stop. The dog looked frightened {{2}} hungry, its tail tucked low. She gently knelt down and {{3}} out her hand. To her surprise, the dog approached her right {{4}}. Together, they walked to the nearby clinic, {{5}} a vet could examine the dog properly.',
    blanks: [
      { num: 1, answer: 'noticed', accept: ['spotted'], hint: 'A past-tense verb meaning "saw and paid attention to".', explanation: '"Mei noticed a small brown dog" — "noticed" describes seeing and paying attention. "spotted" is also accepted.', skill: 'tense' },
      { num: 2, answer: 'and', accept: [], hint: 'Which connector joins two adjectives describing the same dog?', explanation: '"frightened and hungry" — "and" joins two qualities of the same subject (the dog).', skill: 'connector' },
      { num: 3, answer: 'held', accept: [], hint: 'Past tense of a verb meaning "extended" — pairs with "out".', explanation: '"held out her hand" — past tense of "hold", part of the phrase "hold out".', skill: 'tense' },
      { num: 4, answer: 'away', accept: [], hint: 'An adverb meaning "immediately" — pairs with "right".', explanation: '"right away" means "immediately" — a fixed adverbial phrase.', skill: 'collocation' },
      { num: 5, answer: 'where', accept: [], hint: 'A relative word that refers back to "the clinic".', explanation: '"the clinic, where a vet could examine the dog" — "where" is the relative pronoun for places.', skill: 'reference' },
    ],
  },
  {
    id: 'cc-p4-02',
    level: 'P4',
    title: "Uncle Jamal's Bookshop",
    text:
      "Uncle Jamal's bookshop is squeezed {{1}} two restaurants on Joo Chiat Road. Every Sunday morning, he carefully unpacks new arrivals {{2}} a wooden crate. The smell of old paper {{3}} customers as soon as they walk through the door. He remembers his regular customers' tastes {{4}} suggests new titles for them. {{5}} the shop is small, it feels like a treasure chest of stories.",
    blanks: [
      { num: 1, answer: 'between', accept: [], hint: 'A preposition for being in the middle of two things.', explanation: '"squeezed between two restaurants" — "between" is used for two specific things on either side.', skill: 'preposition' },
      { num: 2, answer: 'from', accept: [], hint: 'Which preposition shows the source of something?', explanation: '"unpacks new arrivals from a wooden crate" — "from" marks where the books come out of.', skill: 'preposition' },
      { num: 3, answer: 'greets', accept: ['welcomes'], hint: 'A present-tense verb meaning "to welcome".', explanation: 'The smell "greets" customers — a vivid verb meaning to welcome them on arrival.', skill: 'context-clue' },
      { num: 4, answer: 'and', accept: [], hint: 'Which connector joins two things he does?', explanation: '"remembers their tastes and suggests new titles" — "and" joins two parallel actions.', skill: 'connector' },
      { num: 5, answer: 'Although', accept: ['Though'], hint: 'A connector that introduces an idea contrary to what follows.', explanation: '"Although the shop is small, it feels like a treasure chest" — "Although" sets up contrast between small and treasure-like.', skill: 'connector' },
    ],
  },
  {
    id: 'cc-p4-03',
    level: 'P4',
    title: 'The School Concert',
    text:
      'The auditorium was full {{1}} families and friends on concert night. Mei Ling waited backstage, her hands trembling {{2}} excitement. As the curtains lifted, the spotlight {{3}} on her violin. She took a deep breath and played the first note with confidence. By the end of the piece, the audience erupted {{4}} applause. The school principal came on stage to congratulate {{5}} performer.',
    blanks: [
      { num: 1, answer: 'of', accept: [], hint: 'Which short word follows "full"?', explanation: '"full of" is the fixed pair — what fills something always follows "full of".', skill: 'collocation' },
      { num: 2, answer: 'with', accept: [], hint: 'Which preposition follows "trembling"?', explanation: '"trembling with excitement" — "with" is the standard preposition after "trembling" to show the reason.', skill: 'collocation' },
      { num: 3, answer: 'shone', accept: ['shined'], hint: 'Past tense of "to shine".', explanation: '"the spotlight shone on her violin" — past tense, meaning the light fell brightly on it.', skill: 'tense' },
      { num: 4, answer: 'in', accept: ['into'], hint: 'A preposition that fits with "erupted".', explanation: '"erupted in applause" — "in" describes the kind of reaction that burst out.', skill: 'preposition' },
      { num: 5, answer: 'every', accept: ['each'], hint: 'A word meaning "all of them, one by one".', explanation: '"to congratulate every performer" — "every" emphasises that no performer was left out.', skill: 'grammar-clue' },
    ],
  },
  {
    id: 'cc-p4-04',
    level: 'P4',
    title: 'The Farm Visit',
    text:
      'Last Saturday, our class went {{1}} a farm visit in Lim Chu Kang. The farmer showed us how he fed {{2}} goats every morning. Some of the goats were so friendly {{3}} they ate grass right out of our hands. We {{4}} also allowed to collect eggs from the hen house. By the end of the day, all of us were tired {{5}} happy.',
    blanks: [
      { num: 1, answer: 'on', accept: ['for'], hint: 'Which short word comes after "went" before "a farm visit"?', explanation: '"went on a farm visit" — we go "on" a trip, a tour or a visit. "for a farm visit" is also accepted.', skill: 'collocation' },
      { num: 2, answer: 'his', accept: ['the'], hint: 'A word that shows whose goats they were.', explanation: '"fed his goats" — the goats belong to the farmer, who is a "he". "the goats" is also accepted.', skill: 'reference' },
      { num: 3, answer: 'that', accept: [], hint: 'Which word pairs with "so friendly" to show the result?', explanation: '"so friendly that they ate grass out of our hands" — "so … that" links a quality to its result.', skill: 'connector' },
      { num: 4, answer: 'were', accept: [], hint: 'A past form of "be" that goes with "We".', explanation: '"We were also allowed" — the visit is in the past and "We" is plural, so we use "were".', skill: 'tense' },
      { num: 5, answer: 'but', accept: ['and', 'yet'], hint: 'A joining word for two feelings at the end of a long day.', explanation: '"tired but happy" — "but" shows that the children were happy even though they were tired. "and" and "yet" are also accepted.', skill: 'connector' },
    ],
  },
  {
    id: 'cc-p4-05',
    level: 'P4',
    title: 'Lunch at the Food Court',
    text:
      'The food court was packed {{1}} office workers at noon. Mum told my brother and me to look {{2}} an empty table while she ordered our food. We waited patiently {{3}} a family finally stood up to leave. My brother quickly wiped the table clean {{4}} a tissue. When Mum came back with three bowls of noodles, she praised us for {{5}} so helpful.',
    blanks: [
      { num: 1, answer: 'with', accept: [], hint: 'Which short word follows "packed" to say what filled the place?', explanation: '"packed with office workers" — "packed with" means full of.', skill: 'collocation' },
      { num: 2, answer: 'for', accept: [], hint: 'Which word follows "look" when you are searching?', explanation: '"look for an empty table" — "look for" means to search.', skill: 'collocation' },
      { num: 3, answer: 'until', accept: ['till'], hint: 'A time word meaning "up to the moment that".', explanation: '"waited patiently until a family stood up" — "until" marks when the waiting ended.', skill: 'connector' },
      { num: 4, answer: 'with', accept: ['using'], hint: 'Which word tells us what he used to wipe the table?', explanation: '"wiped the table clean with a tissue" — "with" names the thing used to do the job.', skill: 'preposition' },
      { num: 5, answer: 'being', accept: [], hint: 'After "for", which form of "be" do we use?', explanation: '"praised us for being so helpful" — after a preposition like "for", the verb takes the -ing form.', skill: 'grammar-clue' },
    ],
  },
];

const P5 = [
  {
    id: 'cc-p5-01',
    level: 'P5',
    title: 'A Small Act of Kindness',
    text:
      'Adam noticed an elderly man struggling {{1}} a heavy bag of groceries near the train station. Without hesitation, he stepped forward {{2}} offered to help. Together, they walked slowly toward the bus stop, chatting {{3}} the changes in their neighbourhood. The old man smiled, his eyes {{4}} with quiet gratitude. Adam realised that small acts of kindness {{5}} more meaningful than grand gestures.',
    blanks: [
      { num: 1, answer: 'with', accept: [], hint: 'Which preposition follows "struggling"?', explanation: '"struggling with a heavy bag" — "with" is the standard preposition after "struggle" to name what makes it hard.', skill: 'collocation' },
      { num: 2, answer: 'and', accept: [], hint: 'Which connector joins two actions Adam did?', explanation: '"stepped forward and offered to help" — "and" joins two parallel actions in the same moment.', skill: 'connector' },
      { num: 3, answer: 'about', accept: [], hint: 'Which preposition follows "chatting"?', explanation: '"chatting about the changes" — "about" introduces the topic of conversation.', skill: 'preposition' },
      { num: 4, answer: 'shining', accept: ['glowing'], hint: 'A present-participle verb describing eyes full of feeling.', explanation: '"his eyes shining with gratitude" — "shining" describes eyes that are bright with emotion.', skill: 'context-clue' },
      { num: 5, answer: 'were', accept: [], hint: 'A past-tense form of "be" for a plural subject.', explanation: '"small acts of kindness were more meaningful" — past tense, plural subject "acts" takes "were".', skill: 'tense' },
    ],
  },
  {
    id: 'cc-p5-02',
    level: 'P5',
    title: 'The Forgotten Umbrella',
    text:
      'Mei rushed out of the train station and only realised her mistake {{1}} she reached the bus stop. Her bright yellow umbrella, the one her grandmother had given her, had been left {{2}} the train. She bit her lip, weighing her options carefully. {{3}} the chance of recovering it was small, she decided to try. She walked back into the station {{4}} reported it at the lost-and-found counter. The kind staff member promised to call her {{5}} the umbrella turned up.',
    blanks: [
      { num: 1, answer: 'when', accept: [], hint: 'A subordinator that links the moment of realisation to a place.', explanation: '"only realised her mistake when she reached the bus stop" — "when" pinpoints the moment.', skill: 'connector' },
      { num: 2, answer: 'on', accept: [], hint: 'Which preposition fits for being aboard a train?', explanation: '"left on the train" — "on" is the standard preposition for being aboard a train (or bus).', skill: 'preposition' },
      { num: 3, answer: 'Although', accept: ['Though', 'Even though'], hint: 'A connector that introduces a fact contrary to her decision.', explanation: '"Although the chance was small, she decided to try" — "Although" sets up the contrast between low chance and her choice.', skill: 'connector' },
      { num: 4, answer: 'and', accept: [], hint: 'A connector joining two things she did at the station.', explanation: '"walked back … and reported it" — "and" joins two parallel actions in sequence.', skill: 'connector' },
      { num: 5, answer: 'if', accept: [], hint: 'A conditional connector — only call her when something happens.', explanation: '"call her if the umbrella turned up" — "if" introduces the condition that triggers the call.', skill: 'connector' },
    ],
  },
  {
    id: 'cc-p5-03',
    level: 'P5',
    title: 'The Heritage Walk',
    text:
      'Our class went on a heritage walk through Chinatown {{1}} part of our Social Studies project. Each student carried a notebook to record what they noticed {{2}} the way. As we passed a row of restored shophouses, the guide explained how the bright tiles {{3}} the wealth of the original owners. Mei sketched the carved doorways {{4}} fascinated her the most. By the end of the morning, we had filled our notebooks {{5}} both observations and questions.',
    blanks: [
      { num: 1, answer: 'as', accept: [], hint: 'A connector meaning "in the role of".', explanation: '"as part of our Social Studies project" — "as" introduces the role or purpose of the walk.', skill: 'preposition' },
      { num: 2, answer: 'along', accept: [], hint: 'Which short word pairs with "the way"?', explanation: '"along the way" is the fixed phrase for things noticed during a journey.', skill: 'collocation' },
      { num: 3, answer: 'reflected', accept: ['showed'], hint: 'A past-tense verb meaning "displayed" or "revealed".', explanation: '"the bright tiles reflected the wealth of the owners" — "reflected" means showed indirectly. "showed" is also accepted.', skill: 'context-clue' },
      { num: 4, answer: 'that', accept: ['which'], hint: 'A relative pronoun referring to the doorways.', explanation: '"the carved doorways that fascinated her the most" — "that" introduces a relative clause about the doorways.', skill: 'reference' },
      { num: 5, answer: 'with', accept: [], hint: 'Which short word follows "filled"?', explanation: '"filled our notebooks with observations" — "filled with" is the fixed pair.', skill: 'collocation' },
    ],
  },
  {
    id: 'cc-p5-04',
    level: 'P5',
    title: 'A Cruise to Remember',
    text:
      'During the June holidays, my family went on a four-day cruise {{1}} Penang and Phuket. On the first evening, we stood on the deck and watched the sun sink slowly {{2}} the horizon. The ship offered {{3}} many activities that my sister could not decide which to try first. On the second day, the sea became rough and several passengers felt seasick. {{4}}, the captain assured everyone that there was nothing to worry about. By the time we returned to Singapore, we {{5}} made friends with a family from Malaysia.',
    blanks: [
      { num: 1, answer: 'to', accept: ['via'], hint: 'Which short word tells us where the cruise went?', explanation: '"a cruise to Penang and Phuket" — "to" shows the places the ship travelled to.', skill: 'preposition' },
      { num: 2, answer: 'below', accept: ['beneath', 'under', 'behind', 'into'], hint: 'A position word for the sun going down past the horizon.', explanation: '"sink slowly below the horizon" — the sun drops lower than the line where sky meets sea.', skill: 'preposition' },
      { num: 3, answer: 'so', accept: [], hint: 'Which word pairs with "that" later in the sentence?', explanation: '"so many activities that my sister could not decide" — "so … that" links an amount to its result.', skill: 'connector' },
      { num: 4, answer: 'However', accept: ['Nevertheless', 'Still', 'Fortunately', 'Thankfully'], hint: 'A linking word that turns from the worry to something calming.', explanation: '"However, the captain assured everyone" — the passengers were worried, but the captain calmed them, so we need a word that shows a change of direction.', skill: 'connector' },
      { num: 5, answer: 'had', accept: [], hint: '"By the time" points to something already finished earlier.', explanation: '"By the time we returned, we had made friends" — the past perfect shows the friendship happened before the return.', skill: 'tense' },
    ],
  },
  {
    id: 'cc-p5-05',
    level: 'P5',
    title: 'The Charity Run',
    text:
      'Our school organised a charity run to raise money {{1}} children with special needs. Each of us found sponsors who promised to donate two dollars for every lap {{2}} completed. Although the sun was blazing, nobody gave {{3}}. My best friend, {{4}} had hurt her ankle the week before, cheered us on from the side of the track. Altogether, we raised more than ten thousand dollars, {{5}} was far more than our principal had hoped for.',
    blanks: [
      { num: 1, answer: 'for', accept: [], hint: 'Which short word tells us who the money will help?', explanation: '"raise money for children with special needs" — "for" shows who will benefit.', skill: 'preposition' },
      { num: 2, answer: 'we', accept: [], hint: 'Who ran the laps? Look at "Each of us".', explanation: '"every lap we completed" — the pupils telling the story ran the laps, so the word is "we".', skill: 'reference' },
      { num: 3, answer: 'up', accept: [], hint: 'Which word follows "gave" to mean "stopped trying"?', explanation: '"nobody gave up" — "give up" means to stop trying. The hot sun made it hard, but everyone kept going.', skill: 'collocation' },
      { num: 4, answer: 'who', accept: [], hint: 'A word that adds information about a person.', explanation: '"My best friend, who had hurt her ankle" — "who" starts the extra information about a person.', skill: 'reference' },
      { num: 5, answer: 'which', accept: [], hint: 'After a comma, which word adds information about the whole amount?', explanation: '"ten thousand dollars, which was far more than hoped" — "which" after a comma adds information about the amount. "that" is not used after a comma.', skill: 'reference' },
    ],
  },
  {
    id: 'cc-p5-06',
    level: 'P5',
    title: 'Grandpa and the Radio',
    text:
      'Before television became common, many families gathered {{1}} the radio every evening. Grandpa told me that he used to listen {{2}} stories and songs with his brothers. Whenever a new episode of their favourite drama {{3}} broadcast, the whole street would fall silent. Today, Grandpa still prefers the radio {{4}} television because it lets him picture the scenes for himself. He says that {{5}} the pictures are in your head, every story feels more alive.',
    blanks: [
      { num: 1, answer: 'around', accept: ['round', 'near', 'by', 'beside'], hint: 'A position word for people sitting in a circle near something.', explanation: '"gathered around the radio" — the family sat in a group close to the radio.', skill: 'preposition' },
      { num: 2, answer: 'to', accept: [], hint: 'Which short word always follows "listen"?', explanation: '"listen to stories" — we always "listen to" something.', skill: 'collocation' },
      { num: 3, answer: 'was', accept: [], hint: 'The drama did not broadcast itself. Which past form of "be" fits one episode?', explanation: '"a new episode was broadcast" — the episode was sent out by the station, so we need the passive "was broadcast".', skill: 'tense' },
      { num: 4, answer: 'to', accept: ['over'], hint: 'Which word follows "prefers A" before "B"?', explanation: '"prefers the radio to television" — we "prefer one thing to another". "over" is also accepted.', skill: 'collocation' },
      { num: 5, answer: 'when', accept: ['if', 'because', 'since', 'as'], hint: 'A linking word that sets up the condition for the story feeling alive.', explanation: '"when the pictures are in your head, every story feels more alive" — the first part gives the situation that makes the second part true.', skill: 'connector' },
    ],
  },
  {
    id: 'cc-p5-07',
    level: 'P5',
    title: 'Staying Safe Online',
    text:
      'Our form teacher reminded us to be careful {{1}} we use the Internet. She explained that we should never share our passwords, {{2}} with our closest friends. If a stranger sends us a message, we should tell a trusted adult {{3}} replying. She also warned us that not everything we read online is true, {{4}} we must check facts with reliable sources. By the end of the lesson, all of us understood why staying safe online is {{5}} important as staying safe on the roads.',
    blanks: [
      { num: 1, answer: 'when', accept: ['whenever', 'while'], hint: 'A time word for the moments we go online.', explanation: '"be careful when we use the Internet" — "when" tells us the time to be careful.', skill: 'connector' },
      { num: 2, answer: 'even', accept: [], hint: 'A word that shows the most surprising case: not even best friends.', explanation: '"never share our passwords, even with our closest friends" — "even" stresses that the rule has no exceptions.', skill: 'grammar-clue' },
      { num: 3, answer: 'before', accept: [], hint: 'A time word: tell an adult first, reply later.', explanation: '"tell a trusted adult before replying" — "before" puts telling an adult first.', skill: 'connector' },
      { num: 4, answer: 'so', accept: [], hint: 'A linking word that shows what we must do as a result.', explanation: '"not everything online is true, so we must check facts" — "so" introduces the result.', skill: 'connector' },
      { num: 5, answer: 'as', accept: [], hint: 'Which word pairs with the "as" that comes after "important"?', explanation: '"as important as" — "as … as" compares two things that are equal.', skill: 'grammar-clue' },
    ],
  },
  {
    id: 'cc-p5-08',
    level: 'P5',
    title: "Grandma's Lucky Beliefs",
    text:
      'My grandmother has many old beliefs {{1}} luck. She will not sweep the floor on the first day of Chinese New Year {{2}} she might sweep the good luck away. When I asked {{3}} she really believed it, she laughed and said it was simply a family tradition. Even so, she {{4}} followed it every year since she was a little girl. I think traditions like these are worth keeping, {{5}} there is no proof that they work.',
    blanks: [
      { num: 1, answer: 'about', accept: [], hint: 'Which short word tells us what the beliefs are on?', explanation: '"beliefs about luck" — "about" introduces the topic of the beliefs.', skill: 'preposition' },
      { num: 2, answer: 'because', accept: ['as', 'since'], hint: 'A linking word that gives her reason.', explanation: '"will not sweep … because she might sweep the good luck away" — "because" gives the reason.', skill: 'connector' },
      { num: 3, answer: 'whether', accept: ['if'], hint: 'A word that starts a yes-or-no question inside a sentence.', explanation: '"asked whether she really believed it" — "whether" (or "if") brings in a yes-or-no question.', skill: 'connector' },
      { num: 4, answer: 'has', accept: [], hint: '"Every year since she was a little girl" goes from the past up to now.', explanation: '"she has followed it every year since she was a little girl" — "since" with an action that is still going on needs the present perfect.', skill: 'tense' },
      { num: 5, answer: 'although', accept: ['though', 'even though', 'even if'], hint: 'A linking word that shows a contrast: worth keeping, yet unproven.', explanation: '"worth keeping, although there is no proof that they work" — "although" brings in the surprising contrast.', skill: 'connector' },
    ],
  },
];

const P6 = [
  {
    id: 'cc-p6-01',
    level: 'P6',
    title: 'The Climate Talk',
    text:
      'Last Friday, our cohort attended an inspiring talk by a marine biologist {{1}} had spent twenty years studying coral reefs. She began by showing us photographs of reefs that had once been vibrant but were now {{2}} bleached. Her voice was calm, yet every word carried a sense of urgency. {{3}} the end of her presentation, she invited us to consider the small choices we could make at home. We left the auditorium not only informed {{4}} also resolved to act. As we walked back to our classrooms, several students were already discussing {{5}} they could start a recycling drive.',
    blanks: [
      { num: 1, answer: 'who', accept: [], hint: 'A relative pronoun referring to the marine biologist (a person).', explanation: '"a marine biologist who had spent twenty years studying" — "who" introduces a relative clause about a person.', skill: 'reference' },
      { num: 2, answer: 'completely', accept: ['entirely'], hint: 'An adverb of degree meaning "totally".', explanation: '"now completely bleached" — "completely" intensifies the adjective and contrasts with "vibrant".', skill: 'context-clue' },
      { num: 3, answer: 'By', accept: [], hint: 'A preposition that means "before or at" a moment.', explanation: '"By the end of her presentation" — "By" sets the time boundary up to the end of the talk.', skill: 'preposition' },
      { num: 4, answer: 'but', accept: [], hint: 'The second half of the correlative pair "not only … ___ also".', explanation: '"not only informed but also resolved" — "not only X but also Y" is the standard correlative pair.', skill: 'connector' },
      { num: 5, answer: 'how', accept: [], hint: 'A wh-word that introduces an indirect question about a method.', explanation: '"discussing how they could start a recycling drive" — "how" introduces the embedded question.', skill: 'reference' },
    ],
  },
  {
    id: 'cc-p6-02',
    level: 'P6',
    title: 'The Heirloom Watch',
    text:
      "When Tim opened the small wooden box, his breath caught at the sight of his grandfather's silver watch. The hands had stopped {{1}} eight, frozen in time, but the engraving on the back still gleamed under the light. {{2}} reading the inscription aloud, his voice trembled with quiet emotion. His grandmother explained that the watch had been passed {{3}} from generation to generation. {{4}} its age, the timepiece had remained remarkably well preserved. Tim promised himself that he would care for it {{5}} the same dedication his grandfather once had.",
    blanks: [
      { num: 1, answer: 'at', accept: [], hint: 'Which preposition is used with a specific clock time?', explanation: '"stopped at eight" — "at" is the preposition for a specific point in time.', skill: 'preposition' },
      { num: 2, answer: 'After', accept: ['On'], hint: 'A time-relation word that means "once something has happened".', explanation: '"After reading the inscription aloud" — "After" means once that action was complete.', skill: 'connector' },
      { num: 3, answer: 'down', accept: [], hint: 'Which short word completes the phrase "passed ___" for inheritance?', explanation: '"passed down from generation to generation" — "down" is the fixed phrasal-verb particle for inheritance.', skill: 'collocation' },
      { num: 4, answer: 'Despite', accept: ['In spite of'], hint: 'A formal preposition meaning "even with".', explanation: '"Despite its age, the timepiece had remained well preserved" — "Despite" introduces a noun phrase that contrasts with the main clause.', skill: 'preposition' },
      { num: 5, answer: 'with', accept: [], hint: 'Which preposition shows the manner of caring for something?', explanation: '"care for it with the same dedication" — "with" shows the manner or quality of the action.', skill: 'preposition' },
    ],
  },
  {
    id: 'cc-p6-03',
    level: 'P6',
    title: 'The Practice Paper',
    text:
      "Mei stared at the practice paper, her pencil hovering above the first comprehension question. {{1}} the questions seemed familiar, none felt straightforward. She reminded herself of Mr Lim's advice — to underline keywords carefully {{2}} attempting any answer. With a steadying breath, she began. By the time the timer rang, her hand was tired {{3}} her mind was clearer than before. She glanced over her work, double-checking each response carefully {{4}} the final bell rang. The result, when it arrived a week later, was {{5}} encouraging than she had expected.",
    blanks: [
      { num: 1, answer: 'Although', accept: ['Though', 'While'], hint: 'A connector that introduces a contrast — familiar yet difficult.', explanation: '"Although the questions seemed familiar, none felt straightforward" — "Although" sets up the contrast between recognition and difficulty.', skill: 'connector' },
      { num: 2, answer: 'before', accept: [], hint: 'A time-order word — underline first, answer next.', explanation: '"underline keywords carefully before attempting any answer" — "before" gives the order: underline first, then answer.', skill: 'connector' },
      { num: 3, answer: 'but', accept: [], hint: 'A connector that contrasts a tired hand with a clearer mind.', explanation: '"her hand was tired but her mind was clearer" — "but" links two contrasting clauses.', skill: 'connector' },
      { num: 4, answer: 'until', accept: [], hint: 'A time connector meaning "up to the moment".', explanation: '"double-checking each response carefully until the final bell rang" — "until" marks the end-point of the action.', skill: 'connector' },
      { num: 5, answer: 'more', accept: [], hint: 'A short word that pairs with "than" in a comparison.', explanation: '"more encouraging than she had expected" — "more … than" is the fixed comparative pair.', skill: 'grammar-clue' },
    ],
  },
  {
    id: 'cc-p6-04',
    level: 'P6',
    title: 'Caught in the Storm',
    text:
      'When the storm broke, the four hikers were still halfway {{1}} the hill. Within minutes, the narrow trail had turned into a stream of mud, and they had no choice {{2}} to take shelter under a rocky ledge. Their phones had {{3}} signal, so they could not call for help. Fortunately, a park ranger {{4}} had been patrolling the area spotted the light of their torches. Had she not noticed them, they {{5}} have spent the whole night in the cold.',
    blanks: [
      { num: 1, answer: 'up', accept: ['down'], hint: 'A direction word that goes with "halfway" and "the hill".', explanation: '"halfway up the hill" — they had climbed part of the way. "halfway down" is also accepted.', skill: 'preposition' },
      { num: 2, answer: 'but', accept: [], hint: 'Which word completes "no choice ___ to"?', explanation: '"had no choice but to take shelter" — "no choice but to" means it was the only thing they could do.', skill: 'collocation' },
      { num: 3, answer: 'no', accept: [], hint: 'A word that shows there was none at all, which is why they could not call.', explanation: '"Their phones had no signal, so they could not call" — the result clause tells us there was no signal.', skill: 'grammar-clue' },
      { num: 4, answer: 'who', accept: ['that'], hint: 'A word that adds information about the ranger, a person.', explanation: '"a park ranger who had been patrolling the area" — "who" introduces information about a person.', skill: 'reference' },
      { num: 5, answer: 'would', accept: ['might', 'could', 'may'], hint: '"Had she not noticed them" imagines a past that did not happen.', explanation: '"Had she not noticed them, they would have spent the night in the cold" — an imagined past result takes "would have".', skill: 'grammar-clue' },
    ],
  },
  {
    id: 'cc-p6-05',
    level: 'P6',
    title: 'Marching on National Day',
    text:
      'For weeks, our school band had been rehearsing for the National Day Parade. Although the practices were long and the sun was harsh, none of us complained {{1}} we knew how much the performance meant. On the morning of the parade, our conductor gathered us together and told us to enjoy every moment {{2}} than worry about mistakes. As we marched {{3}} the stand where the President sat, my heart was pounding with pride. The roar of the crowd was {{4}} loud that I could hardly hear my own trumpet. It was an experience I {{5}} never forget.',
    blanks: [
      { num: 1, answer: 'because', accept: ['as', 'since'], hint: 'A linking word that gives the reason nobody complained.', explanation: '"none of us complained because we knew how much it meant" — "because" gives the reason.', skill: 'connector' },
      { num: 2, answer: 'rather', accept: [], hint: 'Which word pairs with "than" to show a preference?', explanation: '"enjoy every moment rather than worry about mistakes" — "rather than" means "instead of".', skill: 'grammar-clue' },
      { num: 3, answer: 'past', accept: ['towards', 'toward', 'before'], hint: 'A movement word for going by something.', explanation: '"marched past the stand" — "past" means moving by something and beyond it.', skill: 'preposition' },
      { num: 4, answer: 'so', accept: [], hint: 'Which word pairs with "that" later in the sentence?', explanation: '"so loud that I could hardly hear" — "so … that" links a quality to its result.', skill: 'connector' },
      { num: 5, answer: 'will', accept: ['shall', 'would', 'can'], hint: 'A helping verb for something you are sure about in the future.', explanation: '"an experience I will never forget" — the writer is sure the memory will last.', skill: 'tense' },
    ],
  },
  {
    id: 'cc-p6-06',
    level: 'P6',
    title: "A Day at Mum's Work",
    text:
      'During the school holidays, I followed my mother to the hospital {{1}} she works as a nurse. I had always imagined her job to be simple, but I was wrong. She hardly had time to sit down, let {{2}} eat her lunch. Every patient was treated with patience and care, regardless {{3}} how busy the ward became. When an elderly man grew anxious, she held his hand and spoke gently until he calmed {{4}}. On the way home, I told her that I finally understood {{5}} she always comes home so tired.',
    blanks: [
      { num: 1, answer: 'where', accept: [], hint: 'A word that adds information about a place.', explanation: '"the hospital where she works" — "where" introduces information about a place.', skill: 'reference' },
      { num: 2, answer: 'alone', accept: [], hint: 'Which word completes "let ___" meaning "and certainly not"?', explanation: '"hardly had time to sit down, let alone eat her lunch" — "let alone" means the second thing was even less possible.', skill: 'collocation' },
      { num: 3, answer: 'of', accept: [], hint: 'Which short word always follows "regardless"?', explanation: '"regardless of how busy the ward became" — "regardless of" means "no matter".', skill: 'collocation' },
      { num: 4, answer: 'down', accept: [], hint: 'Which word follows "calmed" to mean "became calm"?', explanation: '"until he calmed down" — "calm down" means to become calm.', skill: 'collocation' },
      { num: 5, answer: 'why', accept: [], hint: 'A word that starts the reason the writer now understands.', explanation: '"understood why she always comes home so tired" — "why" introduces the reason.', skill: 'reference' },
    ],
  },
  {
    id: 'cc-p6-07',
    level: 'P6',
    title: 'The Army Open House',
    text:
      'Last month, my cousin, {{1}} is serving his National Service, invited our family to an army open house. We watched soldiers abseil down a tall tower and then {{2}} a demonstration of how they rescue people after a disaster. My younger brother was especially fascinated {{3}} the armoured vehicles and asked endless questions. My cousin explained that the training was tough, but it had taught him discipline and how to work {{4}} part of a team. {{5}} the end of the day, my brother announced that he could not wait to serve too.',
    blanks: [
      { num: 1, answer: 'who', accept: [], hint: 'After a comma, which word adds information about a person?', explanation: '"my cousin, who is serving his National Service" — "who" adds information about a person.', skill: 'reference' },
      { num: 2, answer: 'watched', accept: ['saw', 'enjoyed', 'attended'], hint: 'A past-tense verb for what the family did at the demonstration.', explanation: '"and then watched a demonstration" — the verb must be in the past to match "We watched soldiers abseil".', skill: 'tense' },
      { num: 3, answer: 'by', accept: ['with'], hint: 'Which short word follows "fascinated"?', explanation: '"fascinated by the armoured vehicles" — "fascinated by" names what held his interest.', skill: 'collocation' },
      { num: 4, answer: 'as', accept: [], hint: 'Which word means "in the role of"?', explanation: '"work as part of a team" — "as" means in the role of.', skill: 'preposition' },
      { num: 5, answer: 'By', accept: ['At', 'Towards'], hint: 'A time word for the moment the day finished.', explanation: '"By the end of the day" — by the time the day was over. "At the end of the day" is also accepted.', skill: 'preposition' },
    ],
  },
  {
    id: 'cc-p6-08',
    level: 'P6',
    title: 'Saving Injured Wildlife',
    text:
      'Every year, many wild animals are injured {{1}} speeding cars on roads that cut through forests. A group of volunteers has set up a centre to care for these animals {{2}} they are strong enough to return to the wild. Last week, they rescued a pangolin {{3}} leg had been badly hurt. The volunteers believe that {{4}} more drivers slowed down near forest roads, fewer animals would be harmed. They hope {{5}} building more wildlife bridges will help animals cross safely.',
    blanks: [
      { num: 1, answer: 'by', accept: [], hint: 'Which word names the cause after "are injured"?', explanation: '"are injured by speeding cars" — in a passive sentence, "by" names what did the action.', skill: 'preposition' },
      { num: 2, answer: 'until', accept: ['till'], hint: 'A time word meaning "up to the moment that".', explanation: '"care for these animals until they are strong enough" — "until" marks when the care ends.', skill: 'connector' },
      { num: 3, answer: 'whose', accept: [], hint: 'A word that shows the leg belongs to the pangolin.', explanation: '"a pangolin whose leg had been badly hurt" — "whose" shows belonging.', skill: 'reference' },
      { num: 4, answer: 'if', accept: [], hint: '"would be harmed" later in the sentence tells you this is an imagined situation.', explanation: '"if more drivers slowed down, fewer animals would be harmed" — "if" with "would" imagines a situation.', skill: 'connector' },
      { num: 5, answer: 'that', accept: [], hint: 'A word that introduces what they hope.', explanation: '"They hope that building more wildlife bridges will help" — "that" introduces the content of the hope.', skill: 'grammar-clue' },
    ],
  },
];

export const COMPREHENSION_CLOZE_PASSAGES = Object.freeze({ P3, P4, P5, P6 });

/**
 * Get every passage for a given level (frozen array).
 * @param {string} level — 'P3' | 'P4' | 'P5' | 'P6'
 * @returns {object[]}
 */
export function getComprehensionClozePassages(level) {
  return COMPREHENSION_CLOZE_PASSAGES[level] || [];
}

/**
 * Flat list of every passage across all levels.
 * @returns {object[]}
 */
export function getAllComprehensionClozePassages() {
  return COMPREHENSION_CLOZE_LEVELS.flatMap(lv => COMPREHENSION_CLOZE_PASSAGES[lv] || []);
}

/**
 * Validate a passage bank for content-integrity issues. Used by tests
 * (and callable manually) to catch malformed entries early.
 * @param {object} bank — same shape as COMPREHENSION_CLOZE_PASSAGES
 * @returns {string[]} list of human-readable problems (empty = OK)
 */
export function validateComprehensionClozeBank(bank = COMPREHENSION_CLOZE_PASSAGES) {
  const problems = [];
  const seenIds = new Set();
  const blankToken = /\{\{(\d+)\}\}/g;
  const slashChoice = /\{\d+:[^}/]+\/[^}]+\}/; // legacy two-option syntax

  for (const level of COMPREHENSION_CLOZE_LEVELS) {
    const list = bank?.[level];
    if (!Array.isArray(list)) {
      problems.push(`${level}: missing or not an array`);
      continue;
    }
    if (list.length < 3) {
      problems.push(`${level}: needs at least 3 passages, has ${list.length}`);
    }
    for (const p of list) {
      const tag = `${level}/${p?.id || '<no-id>'}`;
      if (!p?.id) problems.push(`${tag}: missing id`);
      else if (seenIds.has(p.id)) problems.push(`${tag}: duplicate id`);
      else seenIds.add(p.id);
      if (p?.level !== level) problems.push(`${tag}: level field "${p?.level}" does not match bucket ${level}`);
      if (!p?.title) problems.push(`${tag}: missing title`);
      if (typeof p?.text !== 'string' || !p.text.trim()) problems.push(`${tag}: missing text`);
      if (slashChoice.test(p?.text || '')) problems.push(`${tag}: text contains legacy {n:a/b} two-option syntax`);

      const tokens = [...(p?.text || '').matchAll(blankToken)].map(m => Number(m[1]));
      if (tokens.length !== 5) problems.push(`${tag}: expected 5 blanks, found ${tokens.length}`);
      const expected = [1, 2, 3, 4, 5];
      if (JSON.stringify(tokens) !== JSON.stringify(expected)) {
        problems.push(`${tag}: blank tokens must be {{1}}..{{5}} in order, got ${JSON.stringify(tokens)}`);
      }

      if (!Array.isArray(p?.blanks) || p.blanks.length !== 5) {
        problems.push(`${tag}: blanks array must have exactly 5 entries`);
        continue;
      }
      for (const b of p.blanks) {
        const btag = `${tag} blank #${b?.num}`;
        if (typeof b?.num !== 'number' || b.num < 1 || b.num > 5) problems.push(`${btag}: bad num`);
        if (typeof b?.answer !== 'string' || !b.answer.trim()) problems.push(`${btag}: empty answer`);
        if (typeof b?.answer === 'string' && b.answer.includes('/')) problems.push(`${btag}: answer contains "/" (no two-option choices allowed)`);
        if (!Array.isArray(b?.accept)) problems.push(`${btag}: accept must be an array`);
        if (typeof b?.hint !== 'string' || !b.hint.trim()) problems.push(`${btag}: missing hint`);
        if (typeof b?.explanation !== 'string' || !b.explanation.trim()) problems.push(`${btag}: missing explanation`);
        if (!COMPREHENSION_CLOZE_SKILLS.includes(b?.skill)) problems.push(`${btag}: unknown skill "${b?.skill}"`);
      }
      const nums = p.blanks.map(b => b.num).sort((a, b) => a - b);
      if (JSON.stringify(nums) !== JSON.stringify(expected)) {
        problems.push(`${tag}: blank.num values must be 1..5, got ${JSON.stringify(nums)}`);
      }
    }
  }

  return problems;
}
