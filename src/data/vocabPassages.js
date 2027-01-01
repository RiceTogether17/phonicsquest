/**
 * PhonicsQuest – Word Vault Quest Data (Vocabulary Cloze)
 *
 * Seven vocabulary categories × six levels (p1–p6).
 * Same passage format as grammar cloze: text with ___ blanks,
 * answers array, wordBank (answers + distractors).
 *
 * Each level has 3 passages with 3–4 blanks for sufficient practice.
 */

// Category definitions are shared with Vocabulary MCQ — single source of truth.
export { VOCAB_CATEGORIES } from './vocabCategories.js';
import { vocabPassagesExtra } from './vocabPassagesExtra/index.js';
import { gradeVocabularyPassages } from './gradeSpecificPassages.js';
import { VOCAB_CLOZE_ACCEPTABLE_ANSWERS, attachAcceptableAnswers } from './clozeAcceptableAnswers.js';

function mergeVocabPassageBanks(baseMap = {}, extraMap = {}) {
  const merged = {};
  const categoryKeys = new Set([...Object.keys(baseMap), ...Object.keys(extraMap)]);

  for (const category of categoryKeys) {
    const baseLevels = baseMap[category] || {};
    const extraLevels = extraMap[category] || {};
    const levelKeys = new Set([...Object.keys(baseLevels), ...Object.keys(extraLevels)]);
    merged[category] = {};

    for (const level of levelKeys) {
      const baseItems = Array.isArray(baseLevels[level]) ? baseLevels[level] : [];
      const extraItems = Array.isArray(extraLevels[level]) ? extraLevels[level] : [];
      merged[category][level] = [...baseItems, ...extraItems];
    }
  }

  return merged;
}

// partial: a nearby word that points the right way but is not the whole clue.
const actionClue = (blankIndex, prompt, span, explanation, partial) => ({
  blankIndex, prompt, acceptableSpans: [span], partialSpans: [partial], clueType: 'action-clue', explanation,
});

const baseVocabPassages = {
  // ── CONTEXT INFERENCE ──────────────────────────────────────────────────────
  contextInference: {
    p1: [
      {
        id: 'ci-p1-01',
        title: 'Rainy Day',
        text: 'The sky was ___ and clouds covered the sun. Anna put on her ___ before going outside. She did not want to get ___ in the rain.',
        answers: ['dark', 'raincoat', 'wet'],
        wordBank: ['dark', 'raincoat', 'wet', 'bright', 'sunglasses', 'dry'],
        xp: 20,
        clues: [
          {
            blankIndex: 0,
            prompt: 'Which phrase tells you what the sky looked like? Find the context clue.',
            acceptableSpans: ['clouds covered the sun'],
            partialSpans: ['clouds', 'sun'],
            clueType: 'description-clue',
            explanation: '"clouds covered the sun" tells us there was no sunlight — so the sky must be "dark", not "bright".',
          },
          {
            blankIndex: 1,
            prompt: 'Find the clue that tells you what Anna needed to protect herself from.',
            acceptableSpans: ['rain'],
            partialSpans: ['outside', 'going'],
            clueType: 'action-clue',
            explanation: '"before going outside" and "in the rain" tell us Anna needed protection from rain — a "raincoat" is what you wear in the rain.',
          },
          {
            blankIndex: 2,
            prompt: 'What does getting caught in the rain do to you? Find the clue.',
            acceptableSpans: ['rain'],
            partialSpans: ['outside'],
            clueType: 'cause-clue',
            explanation: 'If you go out in the rain without protection, you get "wet" — the opposite of "dry".',
          },
        ],
      },
      {
        id: 'ci-p1-02',
        title: 'Lunchtime',
        text: 'Tom could hear his tummy rumble. He was very ___. He opened his ___ and took out a sandwich. The food was ___. He loved every bite.',
        answers: ['hungry', 'lunchbox', 'yummy'],
        wordBank: ['hungry', 'lunchbox', 'yummy', 'sleepy', 'pencil case', 'awful'],
        xp: 20,
        clues: [
          {
            blankIndex: 0,
            prompt: 'What sound did Tom hear?',
            acceptableSpans: ['tummy rumble'],
            partialSpans: ['hear'],
            clueType: 'action-clue',
            explanation: 'A rumbling tummy can mean that Tom needs to eat. He feels hungry.',
          },
          {
            blankIndex: 1,
            prompt: 'He opened something and took out a sandwich. What container holds a school lunch?',
            acceptableSpans: ['sandwich', 'took out'],
            partialSpans: ['opened'],
            clueType: 'action-clue',
            explanation: 'He "opened" a container and found a "sandwich" — this describes opening a "lunchbox", not a pencil case.',
          },
          actionClue(2, 'Look ahead. What shows that Tom enjoyed the food?', 'loved every bite', 'Tom loved the taste. Yummy means very tasty.', 'loved'),
        ],
        definitions: { hungry: 'needing food', lunchbox: 'a container for a meal', yummy: 'very tasty', sleepy: 'ready for sleep', 'pencil case': 'a holder for pens and pencils', awful: 'very bad' },
      },
      {
        id: 'ci-p1-03',
        title: 'At the Park',
        text: 'The children raced to the playground on foot. They ___ as fast as they could. They climbed the steps and slid down the ___. They were very ___. They laughed and smiled.',
        answers: ['ran', 'slide', 'happy'],
        wordBank: ['ran', 'slide', 'happy', 'crawled', 'swing', 'angry'],
        xp: 20,
        clues: [
          actionClue(0, 'Which word tells you the children wanted to be first?', 'raced', 'They raced on foot. They ran instead of crawling slowly.', 'as fast as'),
          actionClue(1, 'What did they do after climbing the steps?', 'slid down', 'You slide down a slide. A swing moves back and forth.', 'climbed the steps'),
          actionClue(2, 'What did their faces show?', 'laughed and smiled', 'Laughter and smiles show that the children felt happy.', 'laughed'),
        ],
        definitions: { ran: 'moved quickly on foot', slide: 'a smooth slope to play on', happy: 'feeling glad', crawled: 'moved on hands and knees', swing: 'a hanging seat', angry: 'feeling cross' },
      },
      {
        id: 'ci-p1-04', title: 'Classroom Morning',
        text: 'It was eight o’clock, just after breakfast. We sat down on our ___. Our teacher said, "Good ___, class." We felt ___. We were wide awake and ready to listen.',
        answers: ['seats', 'morning', 'alert'], wordBank: ['seats', 'morning', 'alert', 'shoes', 'night', 'sleepy'], xp: 20,
        clues: [
          actionClue(0, 'What did the pupils do?', 'sat down', 'A seat is a place to sit. Shoes go on your feet.', 'sat'),
          actionClue(1, 'Which meal tells you the time of day?', 'breakfast', 'We normally eat breakfast in the morning.', 'eight o’clock'),
          actionClue(2, 'Look ahead. What tells you the pupils were not tired?', 'wide awake', 'Alert means awake and ready to pay attention.', 'ready to listen'),
        ],
        definitions: {seats:'places to sit', morning:'the first part of the day',alert:'awake and paying attention', shoes:'things worn on your feet', night:'the dark part of the day', sleepy:'ready to fall asleep'},
      },
    ],
    p2: [
      {
        id: 'ci-p2-01',
        title: 'The Tired Puppy',
        text: 'After running and playing all day, the ___ puppy ___ on its soft bed. It closed its ___ and fell fast asleep.',
        answers: ['tired', 'lay', 'eyes'],
        wordBank: ['tired', 'lay', 'eyes', 'excited', 'jumped', 'ears'],
        xp: 25,
        clues: [
          {
            blankIndex: 0,
            prompt: 'Find the phrase that tells you how the puppy felt after its activities.',
            acceptableSpans: ['running and playing all day'],
            partialSpans: ['running', 'playing', 'all day'],
            clueType: 'cause-clue',
            explanation: '"running and playing all day" is the cause — doing this all day makes a puppy "tired", not "excited".',
          },
          {
            blankIndex: 2,
            prompt: 'It closed its ___. What body part do you close when you fall asleep?',
            acceptableSpans: ['asleep', 'fell'],
            partialSpans: ['closed'],
            clueType: 'action-clue',
            explanation: '"fell fast asleep" tells us the puppy was sleeping — when you sleep, you close your "eyes" not your "ears".',
          },
        ],
      },
      {
        id: 'ci-p2-02',
        title: 'Morning Routine',
        text: 'Every morning, Ben ___ up early. He brushes his ___ and puts on his school ___. Then he eats breakfast with his family.',
        answers: ['wakes', 'teeth', 'uniform'],
        wordBank: ['wakes', 'teeth', 'uniform', 'stays', 'hair', 'pyjamas'],
        xp: 25,
      },
      {
        id: 'ci-p2-03',
        title: 'The Lost Toy',
        text: 'Sara could not find her ___ bear. She looked ___ her bed and inside the cupboard. At last, she found it ___ the sofa.',
        answers: ['teddy', 'under', 'behind'],
        wordBank: ['teddy', 'under', 'behind', 'rubber', 'above', 'beside'],
        xp: 25,
      },
      { id: 'ci-p2-04', title: 'Before PE', text: 'The class changed into their PE ___. Coach Tan asked everyone to line up ___. The pupils stretched their arms to avoid getting ___.', answers: ['uniform', 'outside', 'injured'], wordBank: ['uniform', 'outside', 'injured', 'slippers', 'inside', 'bored'], xp: 25 },
    ],
    p3: [
      {
        id: 'ci-p3-01',
        title: 'The Lost Wallet',
        text: 'John reached into his ___ and found it empty. He ___ when he realised his wallet was missing. He quickly ___ his steps, hoping to find it.',
        answers: ['pocket', 'panicked', 'retraced'],
        wordBank: ['pocket', 'panicked', 'retraced', 'bag', 'laughed', 'forgot'],
        xp: 30,
      },
      {
        id: 'ci-p3-02',
        title: 'Baking a Cake',
        text: 'Mum ___ the flour and sugar into a big bowl. She ___ two eggs and stirred the mixture. The kitchen smelled ___ when the cake was in the oven.',
        answers: ['poured', 'cracked', 'wonderful'],
        wordBank: ['poured', 'cracked', 'wonderful', 'threw', 'boiled', 'terrible'],
        xp: 30,
      },
      {
        id: 'ci-p3-03',
        title: 'The Storm',
        text: 'The wind ___ loudly outside the window. Rain ___ against the glass. The family stayed ___ indoors and waited for the storm to pass.',
        answers: ['howled', 'pounded', 'safe'],
        wordBank: ['howled', 'pounded', 'safe', 'whispered', 'dripped', 'lost'],
        xp: 30,
      },
      { id: 'ci-p3-04', title: 'Library Hunt', text: 'Nora scanned each shelf for the missing atlas. She looked ___ when she saw the empty space. At last, she found it on a ___ trolley near the counter and felt ___.', answers: ['worried', 'return', 'relieved'], wordBank: ['worried', 'return', 'relieved', 'excited', 'broken', 'upset'], xp: 30 },
    ],
    p4: [
      {
        id: 'ci-p4-01',
        title: 'The Brave Firefighter',
        text: 'The firefighter rushed into the ___ building without hesitation. She was ___ enough to risk her life to save others. Her colleagues ___ her courage greatly.',
        answers: ['burning', 'fearless', 'admired'],
        wordBank: ['burning', 'fearless', 'admired', 'empty', 'careless', 'ignored'],
        xp: 35,
      },
      {
        id: 'ci-p4-02',
        title: 'The Marathon',
        text: 'The runners were ___ after the long race. Their legs ___ with every step. Despite their ___, they pushed forward to cross the finish line.',
        answers: ['exhausted', 'ached', 'fatigue'],
        wordBank: ['exhausted', 'ached', 'fatigue', 'refreshed', 'tingled', 'energy'],
        xp: 35,
      },
      {
        id: 'ci-p4-03',
        title: 'The New Student',
        text: 'Ali felt ___ on his first day at the new school. He did not know anyone and sat ___ during recess. A kind classmate ___ him to join their game.',
        answers: ['anxious', 'alone', 'invited'],
        wordBank: ['anxious', 'alone', 'invited', 'excited', 'together', 'forced'],
        xp: 35,
      },
      { id: 'ci-p4-04', title: 'Project Deadline', text: 'The team worked late to complete their presentation slides. They stayed ___ despite feeling tired. When the file was finally saved, everyone felt deeply ___ and thanked their ___ teacher for guidance.', answers: ['focused', 'relieved', 'supportive'], wordBank: ['focused', 'relieved', 'supportive', 'careless', 'confused', 'strict'], xp: 35 },
    ],
    p5: [
      {
        id: 'ci-p5-01',
        title: 'The Scientist\'s Discovery',
        text: 'After years of ___ research, Dr Lee finally made a breakthrough. She felt ___ as she published her findings. Her work would ___ millions worldwide.',
        answers: ['painstaking', 'elated', 'benefit'],
        wordBank: ['painstaking', 'elated', 'benefit', 'casual', 'dejected', 'harm'],
        xp: 40,
      },
      {
        id: 'ci-p5-02',
        title: 'The Debate',
        text: 'The two candidates presented ___ arguments during the heated debate. The audience was ___ by their eloquence. The judges found it difficult to ___ a winner.',
        answers: ['compelling', 'captivated', 'determine'],
        wordBank: ['compelling', 'captivated', 'determine', 'weak', 'bored', 'ignore'],
        xp: 40,
      },
      {
        id: 'ci-p5-03',
        title: 'Volunteering',
        text: 'The students ___ to help at the old folks\' home every weekend. They found the experience ___ and felt a sense of ___. Helping others made them feel good.',
        answers: ['volunteered', 'rewarding', 'fulfilment'],
        wordBank: ['volunteered', 'rewarding', 'fulfilment', 'refused', 'boring', 'regret'],
        xp: 40,
      },
      {
        id: 'ci-p5-04',
        title: 'Exam Week',
        text: 'Jia Min made a ___ plan for exam week so she could revise every subject. She stayed ___ by ticking each task after completing it. By Friday, she felt ___ instead of panicked.',
        answers: ['realistic', 'motivated', 'prepared'],
        wordBank: ['realistic', 'motivated', 'prepared', 'risky', 'confused', 'unready'],
        xp: 40,
      },
    ],
    p6: [
      {
        id: 'ci-p6-01',
        title: 'The Reluctant Leader',
        text: 'Although Tom had always been ___ of the spotlight, his team convinced him to stand for class president. To everyone\'s surprise, his quiet ___ inspired more ___ than any speech could.',
        answers: ['wary', 'determination', 'confidence'],
        wordBank: ['wary', 'determination', 'confidence', 'fond', 'hesitation', 'doubt'],
        xp: 50,
      },
      {
        id: 'ci-p6-02',
        title: 'Preparing for the School Play',
        text: 'The drama teacher\'s ___ preparation for the school play impressed the entire cast. Her dedication ___ great enthusiasm among the students. Despite a last-minute ___ from the lead actor, the performance went ahead smoothly.',
        answers: ['meticulous', 'sparked', 'resignation'],
        wordBank: ['meticulous', 'sparked', 'resignation', 'careless', 'suppressed', 'promotion'],
        xp: 50,
      },
      {
        id: 'ci-p6-03',
        title: 'The Eco-Club Emergency Meeting',
        text: 'The school eco-club ___ for an urgent meeting after seeing the results of their energy audit. The ___ amount of electricity wasted each week had shocked everyone. Together, they pledged to introduce ___ habits across the whole school.',
        answers: ['convened', 'devastating', 'sustainable'],
        wordBank: ['convened', 'devastating', 'sustainable', 'scattered', 'minor', 'temporary'],
        xp: 50,
      },
      {
        id: 'ci-p6-04',
        title: 'Scholarship Interview',
        text: 'Before entering the interview room, Nurul took a ___ breath to steady herself. Her answers were clear and ___. The panel was ___ by how thoughtfully she reflected on her learning journey.',
        answers: ['deep', 'coherent', 'impressed'],
        wordBank: ['deep', 'coherent', 'impressed', 'shallow', 'confused', 'annoyed'],
        xp: 50,
      },
    ],
  },

  // ── DEFINITION MATCH ──────────────────────────────────────────────────────
  definitionMatch: {
    p1: [
      {
        id: 'dm-p1-01',
        title: 'Animal Homes',
        text: 'A bird lives in a ___. A fish lives in the ___. A rabbit lives in a ___.',
        answers: ['nest', 'water', 'burrow'],
        wordBank: ['nest', 'water', 'burrow', 'cave', 'sky', 'tree'],
        xp: 20,
      },
      {
        id: 'dm-p1-02',
        title: 'Body Parts',
        text: 'You ___ with your eyes. You hear with your ___. You smell with your ___.',
        answers: ['see', 'ears', 'nose'],
        wordBank: ['see', 'ears', 'nose', 'run', 'hands', 'mouth'],
        xp: 20,
      },
      {
        id: 'dm-p1-03',
        title: 'Colours Around Us',
        text: 'The ___ is blue. Grass is ___. A fire engine is ___.',
        answers: ['sky', 'green', 'red'],
        wordBank: ['sky', 'green', 'red', 'sea', 'yellow', 'pink'],
        xp: 20,
      },
    ],
    p2: [
      {
        id: 'dm-p2-01',
        title: 'Community Helpers',
        text: 'A ___ helps sick people get better. A ___ teaches children at school. A ___ puts out fires and rescues people.',
        answers: ['doctor', 'teacher', 'firefighter'],
        wordBank: ['doctor', 'teacher', 'firefighter', 'farmer', 'pilot', 'baker'],
        xp: 25,
      },
      {
        id: 'dm-p2-02',
        title: 'Seasons',
        text: 'In ___, the weather is very hot and children go swimming. In ___, leaves change colour and fall from trees. In ___, it is cold and sometimes it snows.',
        answers: ['summer', 'autumn', 'winter'],
        wordBank: ['summer', 'autumn', 'winter', 'spring', 'morning', 'evening'],
        xp: 25,
      },
      {
        id: 'dm-p2-03',
        title: 'Transport',
        text: 'A ___ flies in the sky and carries passengers to other countries. A ___ sails on the sea. A ___ runs on tracks and stops at stations.',
        answers: ['plane', 'ship', 'train'],
        wordBank: ['plane', 'ship', 'train', 'bus', 'car', 'bicycle'],
        xp: 25,
      },
    ],
    p3: [
      {
        id: 'dm-p3-01',
        title: 'Weather Words',
        text: 'A ___ is a very large and powerful storm with strong winds. A ___ is light rain that falls gently. A gentle wind is called a ___.',
        answers: ['typhoon', 'drizzle', 'breeze'],
        wordBank: ['typhoon', 'drizzle', 'breeze', 'fog', 'flood', 'thunder'],
        xp: 30,
      },
      {
        id: 'dm-p3-02',
        title: 'Habitats',
        text: 'A ___ is a very dry area with lots of sand. A ___ is a thick area of trees where many animals live. The deep blue ___ is home to whales and dolphins.',
        answers: ['desert', 'forest', 'ocean'],
        wordBank: ['desert', 'forest', 'ocean', 'island', 'mountain', 'river'],
        xp: 30,
      },
      {
        id: 'dm-p3-03',
        title: 'Feelings',
        text: 'When you feel ___, you want to know more about something. When you feel ___, you are afraid of something. When you feel ___, you have done something wrong and feel sorry.',
        answers: ['curious', 'scared', 'guilty'],
        wordBank: ['curious', 'scared', 'guilty', 'bored', 'proud', 'jealous'],
        xp: 30,
      },
    ],
    p4: [
      {
        id: 'dm-p4-01',
        title: 'Science Vocabulary',
        text: 'The process by which plants make their own food using sunlight is called ___. When water turns into steam, this is called ___. The force that pulls objects towards the Earth is ___.',
        answers: ['photosynthesis', 'evaporation', 'gravity'],
        wordBank: ['photosynthesis', 'evaporation', 'gravity', 'digestion', 'condensation', 'friction'],
        xp: 35,
      },
      {
        id: 'dm-p4-02',
        title: 'Geography Terms',
        text: 'An ___ is a piece of land completely surrounded by water. A ___ is a large body of fresh water. A ___ is a tall landform with steep sides and a peak.',
        answers: ['island', 'lake', 'mountain'],
        wordBank: ['island', 'lake', 'mountain', 'peninsula', 'river', 'valley'],
        xp: 35,
      },
      {
        id: 'dm-p4-03',
        title: 'Government',
        text: 'A ___ is the leader of a country. A ___ is a set of rules that everyone must follow. An ___ is when people vote to choose their leaders.',
        answers: ['president', 'law', 'election'],
        wordBank: ['president', 'law', 'election', 'minister', 'rule', 'ceremony'],
        xp: 35,
      },
    ],
    p5: [
      {
        id: 'dm-p5-01',
        title: 'Literary Terms',
        text: 'A ___ is a figure of speech that says something IS something else. A ___ compares two things using "like" or "as". ___ is the repetition of the same sound at the start of nearby words.',
        answers: ['metaphor', 'simile', 'Alliteration'],
        wordBank: ['metaphor', 'simile', 'Alliteration', 'hyperbole', 'irony', 'Personification'],
        xp: 40,
      },
      {
        id: 'dm-p5-02',
        title: 'Ecosystems',
        text: 'A ___ is an animal that hunts other animals for food. An animal that is hunted is called ___. The variety of different living things in an area is called ___.',
        answers: ['predator', 'prey', 'biodiversity'],
        wordBank: ['predator', 'prey', 'biodiversity', 'herbivore', 'parasite', 'habitat'],
        xp: 40,
      },
      {
        id: 'dm-p5-03',
        title: 'Character and Values',
        text: '___ means continuing to try even when something is difficult. Showing care for how others feel is called ___. Doing the right thing even when no one is watching shows ___.',
        answers: ['Perseverance', 'empathy', 'integrity'],
        wordBank: ['Perseverance', 'empathy', 'integrity', 'Determination', 'sympathy', 'honesty'],
        xp: 40,
      },
    ],
    p6: [
      {
        id: 'dm-p6-01',
        title: 'Environmental Terms',
        text: 'Meeting our needs today without harming future generations is called ___. Protecting nature and wildlife is known as ___. Energy from sources like the sun and wind is called ___ energy.',
        answers: ['sustainability', 'conservation', 'renewable'],
        wordBank: ['sustainability', 'conservation', 'renewable', 'recycling', 'preservation', 'solar'],
        xp: 50,
      },
      {
        id: 'dm-p6-02',
        title: 'Health and Wellbeing',
        text: 'The body\'s ability to fight off illness is called ___. Eating a balanced diet is part of good ___. Looking after your feelings and thoughts is called ___ health.',
        answers: ['immunity', 'nutrition', 'mental'],
        wordBank: ['immunity', 'nutrition', 'mental', 'resistance', 'diet', 'emotional'],
        xp: 50,
      },
      {
        id: 'dm-p6-03',
        title: 'Community and Helping Others',
        text: 'Someone who gives their time freely to help others is a ___. An organised effort to raise awareness about a cause is a ___. A person who runs or plans an event is called an ___.',
        answers: ['volunteer', 'campaign', 'organiser'],
        wordBank: ['volunteer', 'campaign', 'organiser', 'customer', 'project', 'leader'],
        xp: 50,
      },
    ],
  },

  // ── SYNONYM & CONTRAST ────────────────────────────────────────────────────
  synonymContrast: {
    p1: [
      {
        id: 'sc-p1-01',
        title: 'Feelings',
        text: 'Tom was ___ when he won the prize. He was not ___ at all. Everyone could see he was very ___.',
        answers: ['happy', 'sad', 'glad'],
        wordBank: ['happy', 'sad', 'glad', 'angry', 'shy', 'tired'],
        xp: 20,
      },
      {
        id: 'sc-p1-02',
        title: 'Size',
        text: 'The elephant is very ___. The ant is very ___. The dog is not big and not small — it is medium-___.',
        answers: ['big', 'small', 'sized'],
        wordBank: ['big', 'small', 'sized', 'tall', 'thin', 'round'],
        xp: 20,
      },
      {
        id: 'sc-p1-03',
        title: 'Hot and Cold',
        text: 'Ice cream is ___. Soup is ___. The weather today is not hot and not cold — it is ___.',
        answers: ['cold', 'hot', 'warm'],
        wordBank: ['cold', 'hot', 'warm', 'cool', 'wet', 'dry'],
        xp: 20,
      },
    ],
    p2: [
      {
        id: 'sc-p2-01',
        title: 'Opposite Day',
        text: 'The giant was very ___, but his pet mouse was ___. They were complete ___ and looked funny standing next to each other.',
        answers: ['tall', 'tiny', 'opposites'],
        wordBank: ['tall', 'tiny', 'opposites', 'short', 'huge', 'friends'],
        xp: 25,
      },
      {
        id: 'sc-p2-02',
        title: 'Day and Night',
        text: 'During the day, the sky is ___. At night, the sky becomes ___. When the sun sets, it slowly gets ___.',
        answers: ['bright', 'dark', 'dimmer'],
        wordBank: ['bright', 'dark', 'dimmer', 'blue', 'grey', 'lighter'],
        xp: 25,
      },
      {
        id: 'sc-p2-03',
        title: 'Fast and Slow',
        text: 'The cheetah is the ___ animal on land. The snail is very ___. The rabbit is ___ but not as fast as a cheetah.',
        answers: ['fastest', 'slow', 'quick'],
        wordBank: ['fastest', 'slow', 'quick', 'biggest', 'lazy', 'strong'],
        xp: 25,
      },
    ],
    p3: [
      {
        id: 'sc-p3-01',
        title: 'Speed',
        text: 'The tortoise moved very ___ along the path. It was the opposite of the ___ rabbit. While the rabbit was swift, the tortoise was ___.',
        answers: ['slowly', 'speedy', 'sluggish'],
        wordBank: ['slowly', 'speedy', 'sluggish', 'quickly', 'lazy', 'careful'],
        xp: 30,
      },
      {
        id: 'sc-p3-02',
        title: 'Brave and Scared',
        text: 'The ___ knight entered the dark cave without fear. His companion was ___ and did not want to go in. Being courageous is the opposite of being ___.',
        answers: ['brave', 'frightened', 'cowardly'],
        wordBank: ['brave', 'frightened', 'cowardly', 'strong', 'excited', 'reckless'],
        xp: 30,
      },
      {
        id: 'sc-p3-03',
        title: 'Generous and Selfish',
        text: 'Ali is very ___. He always shares his things with others. His brother is the opposite — he is ___ and keeps everything for ___.',
        answers: ['generous', 'selfish', 'himself'],
        wordBank: ['generous', 'selfish', 'himself', 'greedy', 'kind', 'others'],
        xp: 30,
      },
    ],
    p4: [
      {
        id: 'sc-p4-01',
        title: 'Personality',
        text: 'Unlike her ___ brother who loved parties, Maya was ___. She preferred quiet evenings with a good book. Being outgoing is the opposite of being ___.',
        answers: ['extroverted', 'introverted', 'reserved'],
        wordBank: ['extroverted', 'introverted', 'reserved', 'ambitious', 'generous', 'shy'],
        xp: 35,
      },
      {
        id: 'sc-p4-02',
        title: 'Wealth and Poverty',
        text: 'The ___ merchant lived in a grand mansion. Across the street, a ___ family struggled to afford food. The gap between the rich and the ___ was growing wider.',
        answers: ['wealthy', 'poor', 'needy'],
        wordBank: ['wealthy', 'poor', 'needy', 'famous', 'happy', 'humble'],
        xp: 35,
      },
      {
        id: 'sc-p4-03',
        title: 'Ancient and Modern',
        text: 'The ___ ruins date back thousands of years. Next to them stands a ___ skyscraper. The contrast between the old and the ___ was striking.',
        answers: ['ancient', 'modern', 'new'],
        wordBank: ['ancient', 'modern', 'new', 'famous', 'tall', 'beautiful'],
        xp: 35,
      },
    ],
    p5: [
      {
        id: 'sc-p5-01',
        title: 'Attitudes',
        text: 'The new policy was met with ___ from most residents. Few people ___ it; the majority strongly ___.',
        answers: ['opposition', 'supported', 'disagreed'],
        wordBank: ['opposition', 'supported', 'disagreed', 'enthusiasm', 'rejected', 'agreed'],
        xp: 40,
      },
      {
        id: 'sc-p5-02',
        title: 'Abundance and Scarcity',
        text: 'During the harvest, food was ___. However, during the drought, resources became ___. The villagers had to be ___ with what little they had.',
        answers: ['abundant', 'scarce', 'frugal'],
        wordBank: ['abundant', 'scarce', 'frugal', 'expensive', 'plentiful', 'wasteful'],
        xp: 40,
      },
      {
        id: 'sc-p5-03',
        title: 'Praise and Criticism',
        text: 'The teacher ___ the student for her excellent work. However, she also ___ the student for her poor attendance. The feedback was both ___ and constructive.',
        answers: ['praised', 'criticised', 'positive'],
        wordBank: ['praised', 'criticised', 'positive', 'scolded', 'thanked', 'negative'],
        xp: 40,
      },
    ],
    p6: [
      {
        id: 'sc-p6-01',
        title: 'Hard Work',
        text: 'A ___ student works hard and never gives up. An ___ student wastes time and rarely finishes tasks. The ___ student always finishes her homework first.',
        answers: ['diligent', 'idle', 'industrious'],
        wordBank: ['diligent', 'idle', 'industrious', 'clever', 'lazy', 'hardworking'],
        xp: 50,
      },
      {
        id: 'sc-p6-02',
        title: 'Friends in Need',
        text: 'A true friendship is ___, with both sides supporting each other. A ___ friendship means only one person makes all the effort. A ___ friend stays by your side through hard times.',
        answers: ['mutual', 'one-sided', 'loyal'],
        wordBank: ['mutual', 'one-sided', 'loyal', 'shared', 'uneven', 'faithful'],
        xp: 50,
      },
      {
        id: 'sc-p6-03',
        title: 'Open and Honest',
        text: 'The class monitor was ___ about how the decision was made. Her ___ approach meant everyone knew what was happening. She was never ___ and always shared the truth.',
        answers: ['open', 'transparent', 'secretive'],
        wordBank: ['open', 'transparent', 'secretive', 'honest', 'clear', 'hidden'],
        xp: 50,
      },
    ],
  },

  // ── MORPHOLOGICAL AFFIX ───────────────────────────────────────────────────
  morphologicalAffix: {
    p1: [
      {
        id: 'ma-p1-01',
        title: 'Adding -ing',
        text: 'The boy is ___ in the pool. The girl is ___ a picture. The dog is ___ in the garden.',
        answers: ['swimming', 'drawing', 'running'],
        wordBank: ['swimming', 'drawing', 'running', 'swims', 'draws', 'runs'],
        xp: 20,
      },
      {
        id: 'ma-p1-02',
        title: 'Adding -ed',
        text: 'Yesterday, I ___ to the park. I ___ on the swings. Then I ___ home.',
        answers: ['walked', 'played', 'skipped'],
        wordBank: ['walked', 'played', 'skipped', 'walk', 'play', 'skip'],
        xp: 20,
      },
      {
        id: 'ma-p1-03',
        title: 'Adding -s',
        text: 'One dog ___. Two cats ___. The bird ___ a song every morning.',
        answers: ['barks', 'purr', 'sings'],
        wordBank: ['barks', 'purr', 'sings', 'bark', 'purrs', 'sing'],
        xp: 20,
      },
    ],
    p2: [
      {
        id: 'ma-p2-01',
        title: 'Adding -er',
        text: 'Tom is a fast runner, but Sarah is even ___. The cake is sweet, but the candy is ___. My bag is heavy, but yours is ___.',
        answers: ['faster', 'sweeter', 'heavier'],
        wordBank: ['faster', 'sweeter', 'heavier', 'fastest', 'sweetest', 'heaviest'],
        xp: 25,
      },
      {
        id: 'ma-p2-02',
        title: 'Adding -est',
        text: 'This is the ___ building in the city. She is the ___ student in class. It was the ___ day of the year.',
        answers: ['tallest', 'smartest', 'coldest'],
        wordBank: ['tallest', 'smartest', 'coldest', 'taller', 'smarter', 'colder'],
        xp: 25,
      },
      {
        id: 'ma-p2-03',
        title: 'Adding -ly',
        text: 'She spoke ___ to the baby. He ran ___ to catch the bus. The cat crept ___ towards the bird.',
        answers: ['softly', 'quickly', 'quietly'],
        wordBank: ['softly', 'quickly', 'quietly', 'soft', 'quick', 'quiet'],
        xp: 25,
      },
    ],
    p3: [
      {
        id: 'ma-p3-01',
        title: 'Using un-',
        text: 'The instructions were ___ and nobody understood them. The door was ___ so we could go in. It was ___ to leave without saying goodbye.',
        answers: ['unclear', 'unlocked', 'unkind'],
        wordBank: ['unclear', 'unlocked', 'unkind', 'clear', 'locked', 'kind'],
        xp: 30,
      },
      {
        id: 'ma-p3-02',
        title: 'Using re-',
        text: 'She had to ___ the letter because of her mistakes. We need to ___ the old house to make it look new. He decided to ___ the book because he enjoyed it so much.',
        answers: ['rewrite', 'rebuild', 'reread'],
        wordBank: ['rewrite', 'rebuild', 'reread', 'write', 'build', 'read'],
        xp: 30,
      },
      {
        id: 'ma-p3-03',
        title: 'Using -ful and -less',
        text: 'The sunset was ___. The old building looked ___ and abandoned. Be ___ when crossing the road.',
        answers: ['beautiful', 'hopeless', 'careful'],
        wordBank: ['beautiful', 'hopeless', 'careful', 'beauty', 'hope', 'care'],
        xp: 30,
      },
    ],
    p4: [
      {
        id: 'ma-p4-01',
        title: 'Using -tion',
        text: 'The ___ of the new bridge took three years. His ___ to study abroad was a big step. The school organised a ___ for the winners.',
        answers: ['construction', 'decision', 'celebration'],
        wordBank: ['construction', 'decision', 'celebration', 'construct', 'decide', 'celebrate'],
        xp: 35,
      },
      {
        id: 'ma-p4-02',
        title: 'Using dis-',
        text: 'The children ___ with each other about which game to play. She felt ___ when the trip was cancelled. He tried not to ___ the other students.',
        answers: ['disagreed', 'disappointed', 'disturb'],
        wordBank: ['disagreed', 'disappointed', 'disturb', 'agreed', 'pleased', 'help'],
        xp: 35,
      },
      {
        id: 'ma-p4-03',
        title: 'Using -ness',
        text: 'Her ___ made everyone feel welcome. The ___ of the night sky was beautiful. He showed great ___ to the injured animal.',
        answers: ['kindness', 'darkness', 'gentleness'],
        wordBank: ['kindness', 'darkness', 'gentleness', 'kind', 'dark', 'gentle'],
        xp: 35,
      },
    ],
    p5: [
      {
        id: 'ma-p5-01',
        title: 'Using mis-',
        text: "The class monitor was accused of ___ the teacher's instructions about the homework. She had ___ the due date and told the class it was Friday instead of Thursday. The reminder note had been ___ to the wrong group.",
        answers: ['misrepresenting', 'misunderstood', 'misdelivered'],
        wordBank: ['misrepresenting', 'misunderstood', 'misdelivered', 'representing', 'understood', 'delivered'],
        xp: 40,
      },
      {
        id: 'ma-p5-02',
        title: 'Using -ment',
        text: 'The ___ of the students improved after the new programme. The ___ of the old factory was approved. Her ___ in the competition surprised everyone.',
        answers: ['achievement', 'development', 'involvement'],
        wordBank: ['achievement', 'development', 'involvement', 'achieve', 'develop', 'involve'],
        xp: 40,
      },
      {
        id: 'ma-p5-03',
        title: 'Using over- and under-',
        text: 'He ___ the difficulty of the exam and did not study enough. The coach felt the team was ___ despite their talent. She tried not to ___ her welcome at the party.',
        answers: ['underestimated', 'underperforming', 'overstay'],
        wordBank: ['underestimated', 'underperforming', 'overstay', 'overestimated', 'overperforming', 'understay'],
        xp: 40,
      },
    ],
    p6: [
      {
        id: 'ma-p6-01',
        title: 'Using -ity',
        text: 'The ___ of her response impressed the panel. The ___ of the situation required immediate action. His ___ to adapt to new situations was remarkable.',
        answers: ['authenticity', 'severity', 'ability'],
        wordBank: ['authenticity', 'severity', 'ability', 'authentic', 'severe', 'able'],
        xp: 50,
      },
      {
        id: 'ma-p6-02',
        title: 'Using -ous',
        text: 'The ___ explorer crossed the desert alone. The chemical was highly ___ and had to be handled with care. The ___ landscape stretched for miles.',
        answers: ['adventurous', 'dangerous', 'mountainous'],
        wordBank: ['adventurous', 'dangerous', 'mountainous', 'adventure', 'danger', 'mountain'],
        xp: 50,
      },
      {
        id: 'ma-p6-03',
        title: 'Using -ify and -ise',
        text: 'The group leader tried to ___ the camp schedule so that every member could follow it. The student council agreed to ___ all task lists across the different committees. Everyone knew they had to ___ safety checks before the campfire could begin.',
        answers: ['simplify', 'standardise', 'prioritise'],
        wordBank: ['simplify', 'standardise', 'prioritise', 'simple', 'standard', 'priority'],
        xp: 50,
      },
    ],
  },

  // ── COLLOCATION CLOZE ─────────────────────────────────────────────────────
  collocationCloze: {
    p1: [
      {
        id: 'cc-p1-01',
        title: 'Everyday Actions',
        text: 'Every morning, I ___ my teeth. Then I ___ my face. I also ___ my hair before school.',
        answers: ['brush', 'wash', 'comb'],
        wordBank: ['brush', 'wash', 'comb', 'clean', 'scrub', 'cut'],
        xp: 20,
      },
      {
        id: 'cc-p1-02',
        title: 'Bedtime',
        text: 'At night, I ___ on my pyjamas. Then I ___ into bed. Mum ___ me a bedtime story.',
        answers: ['put', 'climb', 'reads'],
        wordBank: ['put', 'climb', 'reads', 'wear', 'jump', 'tells'],
        xp: 20,
      },
      {
        id: 'cc-p1-03',
        title: 'Eating',
        text: 'We ___ our hands before eating. We ___ our food well. We ___ a glass of water after the meal.',
        answers: ['wash', 'chew', 'drink'],
        wordBank: ['wash', 'chew', 'drink', 'clean', 'bite', 'pour'],
        xp: 20,
      },
      { id: 'cc-p1-04', title: 'In Class', text: 'We ___ attention when the teacher speaks. We ___ notes in our exercise books. We ___ questions politely.', answers: ['pay', 'take', 'ask'], wordBank: ['pay', 'take', 'ask', 'give', 'write', 'tell'], xp: 20 },
    ],
    p2: [
      {
        id: 'cc-p2-01',
        title: 'At the Library',
        text: 'You must ___ quiet in the library. You should ___ the books with care. Remember to ___ the books on time.',
        answers: ['keep', 'handle', 'return'],
        wordBank: ['keep', 'handle', 'return', 'make', 'hold', 'bring'],
        xp: 25,
      },
      {
        id: 'cc-p2-02',
        title: 'Playing Sports',
        text: 'The team ___ their best to win. The coach ___ instructions from the side. The crowd ___ loudly for their team.',
        answers: ['tried', 'shouted', 'cheered'],
        wordBank: ['tried', 'shouted', 'cheered', 'did', 'called', 'clapped'],
        xp: 25,
      },
      {
        id: 'cc-p2-03',
        title: 'At School',
        text: 'The teacher ___ a question. The students ___ their hands. She ___ a student to answer.',
        answers: ['asked', 'raised', 'chose'],
        wordBank: ['asked', 'raised', 'chose', 'said', 'put', 'picked'],
        xp: 25,
      },
      { id: 'cc-p2-04', title: 'Homework Routine', text: 'I ___ my homework after dinner. My sister ___ mistakes with a red pen. We ___ our bags before bedtime.', answers: ['do', 'corrects', 'pack'], wordBank: ['do', 'corrects', 'pack', 'make', 'fixes', 'fill'], xp: 25 },
    ],
    p3: [
      {
        id: 'cc-p3-01',
        title: 'Taking Care',
        text: 'The doctor advised him to ___ exercise regularly. He should also ___ a balanced diet. This would help him ___ a healthy weight.',
        answers: ['take', 'eat', 'maintain'],
        wordBank: ['take', 'eat', 'maintain', 'do', 'have', 'keep'],
        xp: 30,
      },
      {
        id: 'cc-p3-02',
        title: 'Travelling',
        text: 'We ___ a taxi to the airport. We ___ the plane just in time. The pilot ___ an announcement before take-off.',
        answers: ['took', 'boarded', 'made'],
        wordBank: ['took', 'boarded', 'made', 'rode', 'entered', 'gave'],
        xp: 30,
      },
      {
        id: 'cc-p3-03',
        title: 'Cooking',
        text: 'First, ___ the oven to 180 degrees. Then ___ the butter and sugar together. Finally, ___ the mixture into a baking tin.',
        answers: ['preheat', 'mix', 'pour'],
        wordBank: ['preheat', 'mix', 'pour', 'heat', 'stir', 'put'],
        xp: 30,
      },
      { id: 'cc-p3-04', title: 'Reading Lesson', text: 'The class ___ turns to read aloud. We ___ difficult words in our notebooks. Then we ___ the main idea in pairs.', answers: ['takes', 'write down', 'discuss'], wordBank: ['takes', 'write down', 'discuss', 'does', 'mark', 'talk'], xp: 30 },
    ],
    p4: [
      {
        id: 'cc-p4-01',
        title: 'Giving a Speech',
        text: 'Before the debate, she took a deep breath to ___ her nerves. Then she ___ her speech with confidence. The audience ___ her a standing ovation.',
        answers: ['calm', 'delivered', 'gave'],
        wordBank: ['calm', 'delivered', 'gave', 'settle', 'spoke', 'showed'],
        xp: 35,
      },
      {
        id: 'cc-p4-02',
        title: 'Problem Solving',
        text: 'The team had to ___ a solution to the problem. They ___ several ideas before finding the right one. Finally, they ___ a plan into action.',
        answers: ['find', 'considered', 'put'],
        wordBank: ['find', 'considered', 'put', 'make', 'thought', 'set'],
        xp: 35,
      },
      {
        id: 'cc-p4-03',
        title: 'The School Newsletter',
        text: 'The student editor ___ an interview with the winning science team. She ___ careful notes throughout their conversation. The newsletter ___ the article just in time for the school open house.',
        answers: ['conducted', 'took', 'published'],
        wordBank: ['conducted', 'took', 'published', 'did', 'made', 'printed'],
        xp: 35,
      },
      { id: 'cc-p4-04', title: 'Revision Week', text: 'Our teacher asked us to ___ key points from each chapter. We ___ close attention to common mistakes. Finally, we ___ a short quiz to check our understanding.', answers: ['review', 'pay', 'completed'], wordBank: ['review', 'pay', 'completed', 'revise', 'give', 'did'], xp: 35 },
    ],
    p5: [
      {
        id: 'cc-p5-01',
        title: 'Taking Part in a Project',
        text: 'The class decided to ___ out a recycling drive. They spent a week ___ how much waste the school produced. The results were ___ to the whole school at assembly.',
        answers: ['carry', 'recording', 'delivered'],
        wordBank: ['carry', 'recording', 'delivered', 'take', 'counting', 'presented'],
        xp: 40,
      },
      {
        id: 'cc-p5-02',
        title: 'Working Together',
        text: 'The group decided to ___ a meeting to plan their project. They ___ up a list of tasks for each member. Everyone ___ their best effort to finish on time.',
        answers: ['organise', 'drew', 'made'],
        wordBank: ['organise', 'drew', 'made', 'hold', 'wrote', 'gave'],
        xp: 40,
      },
      {
        id: 'cc-p5-03',
        title: 'The School Camp',
        text: 'The students ___ an agreement to look after each other. They had to ___ compromises on which activities to choose. The experience was expected to ___ lasting memories.',
        answers: ['reached', 'make', 'create'],
        wordBank: ['reached', 'make', 'create', 'found', 'give', 'leave'],
        xp: 40,
      },
      {
        id: 'cc-p5-04',
        title: 'Revision Workshop',
        text: 'The English department decided to ___ a revision workshop for Primary 5 pupils. Teachers helped students ___ common grammar errors from past papers. By the end, pupils could ___ notes more efficiently during class.',
        answers: ['run', 'identify', 'take'],
        wordBank: ['run', 'identify', 'take', 'hold', 'find', 'write'],
        xp: 40,
      },
    ],
    p6: [
      {
        id: 'cc-p6-01',
        title: 'A Cleaner School',
        text: 'Students can ___ a role in keeping the school clean. The council agreed to ___ steps to reduce plastic waste. Everyone hoped to ___ a real difference for the environment.',
        answers: ['play', 'take', 'make'],
        wordBank: ['play', 'take', 'make', 'have', 'do', 'build'],
        xp: 50,
      },
      {
        id: 'cc-p6-02',
        title: 'Making Amends',
        text: 'The teacher ___ Tim to her desk after class. Tim offered a sincere ___ for what he had done. In the end, both of them ___ a solution they were happy with.',
        answers: ['summoned', 'apology', 'found'],
        wordBank: ['summoned', 'apology', 'found', 'called', 'excuse', 'made'],
        xp: 50,
      },
      {
        id: 'cc-p6-03',
        title: 'A Healthier School Canteen',
        text: 'The school canteen ___ a new healthy eating initiative for all students. It was designed to ___ the eating habits of growing children. Canteen stall owners agreed to ___ the updated guidelines and reduce the amount of fried food served.',
        answers: ['launched', 'improve', 'adopt'],
        wordBank: ['launched', 'improve', 'adopt', 'started', 'enhance', 'use'],
        xp: 50,
      },
      {
        id: 'cc-p6-04',
        title: 'Prefect Briefing',
        text: 'The discipline master asked the prefects to ___ attention during the safety briefing. Each team had to ___ a short report after duty. The school hoped this system would ___ a stronger culture of responsibility.',
        answers: ['pay', 'submit', 'build'],
        wordBank: ['pay', 'submit', 'build', 'give', 'send', 'make'],
        xp: 50,
      },
    ],
  },

  // ── GRAMMATICAL ROLE ──────────────────────────────────────────────────────
  grammaticalRole: {
    p1: [
      {
        id: 'gr-p1-01',
        title: 'Things Around Us',
        text: 'The ___ is on the table. It is round and ___. I like to ___ it for a snack.',
        answers: ['apple', 'red', 'eat'],
        wordBank: ['apple', 'red', 'eat', 'eating', 'redness', 'apply'],
        xp: 20,
      },
      {
        id: 'gr-p1-02',
        title: 'My Pet',
        text: 'I have a ___. It is very ___. I ___ it every day.',
        answers: ['cat', 'fluffy', 'feed'],
        wordBank: ['cat', 'fluffy', 'feed', 'catch', 'fluff', 'feeding'],
        xp: 20,
      },
      {
        id: 'gr-p1-03',
        title: 'In the Garden',
        text: 'The ___ are pretty. They are ___ and pink. Bees ___ on them.',
        answers: ['flowers', 'colourful', 'land'],
        wordBank: ['flowers', 'colourful', 'land', 'flowering', 'colour', 'landing'],
        xp: 20,
      },
      { id: 'gr-p1-04', title: 'My Classroom Buddy', text: 'My ___ sits beside me. She is very ___. We ___ our books before reading time.', answers: ['friend', 'helpful', 'arrange'], wordBank: ['friend', 'helpful', 'arrange', 'friendly', 'help', 'arrangement'], xp: 20 },
    ],
    p2: [
      {
        id: 'gr-p2-01',
        title: 'Action Words',
        text: 'The children ___ in the park every evening. They are very ___. Their ___ is near the school.',
        answers: ['play', 'playful', 'playground'],
        wordBank: ['play', 'playful', 'playground', 'played', 'playing', 'player'],
        xp: 25,
      },
      {
        id: 'gr-p2-02',
        title: 'At the Beach',
        text: 'The ___ crashed on the shore. The sand was ___. We ___ sandcastles all afternoon.',
        answers: ['waves', 'warm', 'built'],
        wordBank: ['waves', 'warm', 'built', 'waving', 'warmth', 'building'],
        xp: 25,
      },
      {
        id: 'gr-p2-03',
        title: 'Weather',
        text: 'The ___ is falling from the sky. It makes the ground ___. The children ___ indoors.',
        answers: ['rain', 'wet', 'stayed'],
        wordBank: ['rain', 'wet', 'stayed', 'rainy', 'wetness', 'staying'],
        xp: 25,
      },
      { id: 'gr-p2-04', title: 'At Assembly', text: 'The ___ walked to the stage confidently. Her voice was ___. She ___ the class pledge clearly.', answers: ['speaker', 'steady', 'read'], wordBank: ['speaker', 'steady', 'read', 'speaking', 'steadily', 'reader'], xp: 25 },
    ],
    p3: [
      {
        id: 'gr-p3-01',
        title: 'Describing People',
        text: 'The teacher is very ___ with her students. She teaches ___. Her ___ makes the class enjoyable.',
        answers: ['patient', 'patiently', 'patience'],
        wordBank: ['patient', 'patiently', 'patience', 'patients', 'impatient', 'patientness'],
        xp: 30,
      },
      {
        id: 'gr-p3-02',
        title: 'At the Market',
        text: 'The ___ sold fresh vegetables. He was very ___. He ___ greeted all his customers.',
        answers: ['seller', 'friendly', 'cheerfully'],
        wordBank: ['seller', 'friendly', 'cheerfully', 'selling', 'friend', 'cheerful'],
        xp: 30,
      },
      {
        id: 'gr-p3-03',
        title: 'Music Class',
        text: 'She is a talented ___. She plays the piano ___. Her ___ delighted the audience.',
        answers: ['musician', 'beautifully', 'performance'],
        wordBank: ['musician', 'beautifully', 'performance', 'musical', 'beautiful', 'perform'],
        xp: 30,
      },
      { id: 'gr-p3-04', title: 'Science Journal', text: 'Our ___ wrote the observation carefully. She described the colour change ___. Her ___ helped the group draw a conclusion.', answers: ['recorder', 'accurately', 'notes'], wordBank: ['recorder', 'accurately', 'notes', 'record', 'accurate', 'noted'], xp: 30 },
    ],
    p4: [
      {
        id: 'gr-p4-01',
        title: 'Making Nouns',
        text: 'The ___ of the new bridge took three years. Workers worked ___. The project was a ___ achievement.',
        answers: ['construction', 'tirelessly', 'remarkable'],
        wordBank: ['construction', 'tirelessly', 'remarkable', 'construct', 'tireless', 'remark'],
        xp: 35,
      },
      {
        id: 'gr-p4-02',
        title: 'Science Fair',
        text: 'The ___ presented her findings confidently. Her ___ was both creative and ___. The judges were impressed.',
        answers: ['scientist', 'experiment', 'innovative'],
        wordBank: ['scientist', 'experiment', 'innovative', 'scientific', 'experimental', 'innovate'],
        xp: 35,
      },
      {
        id: 'gr-p4-03',
        title: 'The Competition',
        text: 'The ___ between the two teams was intense. Both teams played ___. The final ___ surprised everyone.',
        answers: ['competition', 'aggressively', 'result'],
        wordBank: ['competition', 'aggressively', 'result', 'competitive', 'aggressive', 'resulting'],
        xp: 35,
      },
      { id: 'gr-p4-04', title: 'Class Leadership', text: 'The ___ organised the duty roster fairly. She spoke ___. Her ___ approach earned everyone\'s respect.', answers: ['monitor', 'confidently', 'responsible'], wordBank: ['monitor', 'confidently', 'responsible', 'monitoring', 'confidence', 'responsibly'], xp: 35 },
    ],
    p5: [
      {
        id: 'gr-p5-01',
        title: 'Abstract Nouns',
        text: 'The athlete\'s ___ never faltered. She competed ___. Her ___ effort inspired the whole team.',
        answers: ['perseverance', 'fiercely', 'determined'],
        wordBank: ['perseverance', 'fiercely', 'determined', 'persevere', 'fierce', 'determination'],
        xp: 40,
      },
      {
        id: 'gr-p5-02',
        title: 'A School Project',
        text: 'The ___ of the group kept everyone on track. She guided the team with great ___. Her ___ actions helped the project succeed.',
        answers: ['leader', 'conviction', 'decisive'],
        wordBank: ['leader', 'conviction', 'decisive', 'leadership', 'convince', 'decision'],
        xp: 40,
      },
      {
        id: 'gr-p5-03',
        title: 'The Student Inventors\' Club',
        text: 'The club\'s ___ approach to solving everyday school problems impressed the judges at the fair. They ___ a project to help younger students manage their time better. Their presentation was so ___ that the school decided to adopt their idea for all classes.',
        answers: ['innovative', 'launched', 'successful'],
        wordBank: ['innovative', 'launched', 'successful', 'innovation', 'launch', 'success'],
        xp: 40,
      },
      {
        id: 'gr-p5-04',
        title: 'Reading Ambassadors',
        text: 'The reading ambassadors gave a ___ recommendation for each new book. They spoke ___ so younger pupils could follow easily. Their ___ encouraged many children to borrow books weekly.',
        answers: ['thoughtful', 'clearly', 'guidance'],
        wordBank: ['thoughtful', 'clearly', 'guidance', 'thought', 'clear', 'guide'],
        xp: 40,
      },
    ],
    p6: [
      {
        id: 'gr-p6-01',
        title: 'Verb Forms',
        text: 'The report ___ that air quality has significantly ___. Stricter regulations have been ___ enforced.',
        answers: ['indicates', 'improved', 'rigorously'],
        wordBank: ['indicates', 'improved', 'rigorously', 'indication', 'improvement', 'rigorous'],
        xp: 50,
      },
      {
        id: 'gr-p6-02',
        title: 'A Better Community',
        text: 'The ___ between rich and poor neighbourhoods can still be seen. ___ families sometimes struggle to get help. The school council decided to act ___.',
        answers: ['inequality', 'Vulnerable', 'decisively'],
        wordBank: ['inequality', 'Vulnerable', 'decisively', 'unequal', 'vulnerability', 'decisive'],
        xp: 50,
      },
      {
        id: 'gr-p6-03',
        title: 'A New Discovery',
        text: 'The ___ advancement was truly ___. Scientists ___ collaborated across borders to achieve this breakthrough.',
        answers: ['technological', 'groundbreaking', 'actively'],
        wordBank: ['technological', 'groundbreaking', 'actively', 'technology', 'remarkable', 'active'],
        xp: 50,
      },
      {
        id: 'gr-p6-04',
        title: 'Community Leadership',
        text: 'The council\'s ___ response to the neighbourhood complaint was widely praised. Members acted ___ to solve the issue before it escalated. Their ___ earned trust from residents and school partners.',
        answers: ['prompt', 'responsibly', 'professionalism'],
        wordBank: ['prompt', 'responsibly', 'professionalism', 'promptly', 'responsible', 'profession'],
        xp: 50,
      },
    ],
  },

  // ── CONNECTOR CLUE ────────────────────────────────────────────────────────
  connectorClue: {
    p1: [
      {
        id: 'con-p1-01',
        title: 'Then and After',
        text: 'I brushed my teeth. ___ I went to sleep. ___ that, I had sweet dreams. I woke up ___ the sun came out.',
        answers: ['Then', 'After', 'when'],
        wordBank: ['Then', 'After', 'when', 'But', 'Before', 'while'],
        xp: 20,
        clues: [
          {
            blankIndex: 0,
            prompt: 'What happened just before this blank? Find the event.',
            acceptableSpans: ['brushed my teeth'],
            partialSpans: ['brushed', 'teeth'],
            clueType: 'connector-clue',
            explanation: '"I brushed my teeth" happened first — the blank connects this to what happened next in sequence, so "Then" fits.',
          },
          {
            blankIndex: 2,
            prompt: 'Two events are linked — waking up and the sun coming out. Which word shows they happened at the same time?',
            acceptableSpans: ['sun came out'],
            partialSpans: ['woke', 'sun'],
            clueType: 'connector-clue',
            explanation: '"woke up" and "sun came out" happened at the same time — "when" links simultaneous events.',
          },
        ],
      },
      {
        id: 'con-p1-02',
        title: 'And, But, Or',
        text: 'I like cats ___ dogs. I want ice cream ___ it is too cold. Do you want cake ___ pie?',
        answers: ['and', 'but', 'or'],
        wordBank: ['and', 'but', 'or', 'so', 'then', 'yet'],
        xp: 20,
      },
      {
        id: 'con-p1-03',
        title: 'Because and So',
        text: 'I was hungry, ___ I ate my lunch. I ate ___ I was hungry. ___ eating, I felt much better.',
        answers: ['so', 'because', 'After'],
        wordBank: ['so', 'because', 'After', 'but', 'although', 'Before'],
        xp: 20,
        clues: [
          {
            blankIndex: 0,
            prompt: 'Find the cause in the first part of the sentence. The blank introduces the effect.',
            acceptableSpans: ['hungry'],
            partialSpans: ['was'],
            clueType: 'cause-clue',
            explanation: '"I was hungry" is the cause → "I ate my lunch" is the effect. "so" introduces the result/effect after a comma.',
          },
          {
            blankIndex: 1,
            prompt: 'The blank introduces the reason for eating. Which connector signals a reason?',
            acceptableSpans: ['hungry'],
            partialSpans: ['I was'],
            clueType: 'cause-clue',
            explanation: '"I was hungry" is the reason for eating — "because" introduces reasons and causes.',
          },
        ],
      },
      { id: 'con-p1-04', title: 'Morning Steps', text: 'I packed my bag, ___ I wore my shoes. ___ that, I left for school. I smiled ___ I saw my friends at the gate.', answers: ['then', 'After', 'when'], wordBank: ['then', 'After', 'when', 'but', 'Before', 'because'], xp: 20 },
    ],
    p2: [
      {
        id: 'con-p2-01',
        title: 'Because and Although',
        text: 'Sam stayed at home ___ he was feeling ill. ___ he was sick, he still wanted to play. ___ resting, he felt better.',
        answers: ['because', 'Although', 'After'],
        wordBank: ['because', 'Although', 'After', 'unless', 'Before', 'So'],
        xp: 25,
        clues: [
          {
            blankIndex: 0,
            prompt: 'Staying home and being ill — what is the relationship? Find the key word.',
            acceptableSpans: ['ill', 'feeling ill'],
            partialSpans: ['home', 'stayed'],
            clueType: 'cause-clue',
            explanation: '"feeling ill" is the reason Sam stayed home — "because" introduces reasons and causes.',
          },
          {
            blankIndex: 1,
            prompt: 'Find the contrast: sick, yet still wanted to play. Which word signals a contrast?',
            acceptableSpans: ['still', 'sick'],
            partialSpans: ['play', 'wanted'],
            clueType: 'contrast-clue',
            explanation: '"sick" and "still wanted to play" are contrasting ideas — "Although" signals an unexpected contrast.',
          },
        ],
      },
      {
        id: 'con-p2-02',
        title: 'Before and After',
        text: '___ we eat, we must wash our hands. ___ dinner, we help to clear the table. We brush our teeth ___ we get ready for bed.',
        answers: ['Before', 'After', 'when'],
        wordBank: ['Before', 'After', 'when', 'Then', 'until', 'because'],
        xp: 25,
      },
      {
        id: 'con-p2-03',
        title: 'When and While',
        text: '___ the bell rang, everyone stood up. ___ the teacher was talking, the students listened. They clapped ___ the song ended.',
        answers: ['When', 'While', 'after'],
        wordBank: ['When', 'While', 'after', 'Because', 'unless', 'Then'],
        xp: 25,
      },
      { id: 'con-p2-04', title: 'Sports Time', text: '___ the whistle blew, we started running. I was tired, ___ I finished the lap. ___ resting, I drank some water.', answers: ['When', 'but', 'After'], wordBank: ['When', 'but', 'After', 'Because', 'so', 'Before'], xp: 25 },
    ],
    p3: [
      {
        id: 'con-p3-01',
        title: 'However and Therefore',
        text: 'The students studied very hard. ___, the exam was difficult. ___, some of them did not do well. ___, they decided to study harder next time.',
        answers: ['However', 'As a result', 'Therefore'],
        wordBank: ['However', 'As a result', 'Therefore', 'Moreover', 'Meanwhile', 'Furthermore'],
        xp: 30,
      },
      {
        id: 'con-p3-02',
        title: 'Also and Besides',
        text: 'The library has many books. It ___ has computers for students. ___, there is a quiet reading corner. ___, the staff are very helpful.',
        answers: ['also', 'Besides', 'Moreover'],
        wordBank: ['also', 'Besides', 'Moreover', 'however', 'Although', 'Nevertheless'],
        xp: 30,
      },
      {
        id: 'con-p3-03',
        title: 'For Example',
        text: 'There are many types of pets. ___, dogs and cats are very popular. ___, some people keep fish or birds. ___, hamsters are also common pets.',
        answers: ['For example', 'In addition', 'Furthermore'],
        wordBank: ['For example', 'In addition', 'Furthermore', 'However', 'Therefore', 'Nevertheless'],
        xp: 30,
      },
      { id: 'con-p3-04', title: 'Cause and Contrast', text: 'The class practised daily. ___, their pronunciation improved quickly. The test was still challenging; ___, most pupils stayed confident. ___, they celebrated their progress.', answers: ['As a result', 'however', 'In the end'], wordBank: ['As a result', 'however', 'In the end', 'Therefore', 'because', 'Although'], xp: 30 },
    ],
    p4: [
      {
        id: 'con-p4-01',
        title: 'Therefore and Consequently',
        text: 'The company had been making losses. ___, they decided to cut costs. ___, many employees lost their jobs. ___, public confidence in the company dropped.',
        answers: ['Therefore', 'Consequently', 'As a result'],
        wordBank: ['Therefore', 'Consequently', 'As a result', 'Nevertheless', 'Furthermore', 'However'],
        xp: 35,
      },
      {
        id: 'con-p4-02',
        title: 'Although and Despite',
        text: '___ the heavy rain, the match continued. ___ it was cold, the fans stayed in their seats. The team won ___ all the challenges they faced.',
        answers: ['Despite', 'Although', 'in spite of'],
        wordBank: ['Despite', 'Although', 'in spite of', 'Because of', 'Since', 'due to'],
        xp: 35,
      },
      {
        id: 'con-p4-03',
        title: 'In addition and Furthermore',
        text: 'The new park has a playground for children. ___, there are jogging paths for adults. ___, a lake has been built for visitors to enjoy. ___, the park opens on weekends.',
        answers: ['In addition', 'Furthermore', 'Moreover'],
        wordBank: ['In addition', 'Furthermore', 'Moreover', 'However', 'Therefore', 'Nevertheless'],
        xp: 35,
      },
      { id: 'con-p4-04', title: 'Formal Connectors', text: 'The class budget was limited. ___, the committee planned the event carefully. ___ the low budget, the programme was successful. ___, parents praised the team\'s effort.', answers: ['Therefore', 'Despite', 'As a result'], wordBank: ['Therefore', 'Despite', 'As a result', 'Although', 'Because', 'Meanwhile'], xp: 35 },
    ],
    p5: [
      {
        id: 'con-p5-01',
        title: 'Nevertheless',
        text: 'The expedition faced severe weather conditions. ___, the team pressed on. ___ the danger, they refused to turn back. ___, they reached the summit safely.',
        answers: ['Nevertheless', 'Despite', 'Eventually'],
        wordBank: ['Nevertheless', 'Despite', 'Eventually', 'Consequently', 'Because of', 'Initially'],
        xp: 40,
      },
      {
        id: 'con-p5-02',
        title: 'While and Whereas',
        text: '___ some students excel in sciences, others prefer the arts. The urban campus is modern, ___ the rural one is more traditional. ___ both have strengths, they serve different needs.',
        answers: ['While', 'whereas', 'Although'],
        wordBank: ['While', 'whereas', 'Although', 'Because', 'since', 'Unless'],
        xp: 40,
      },
      {
        id: 'con-p5-03',
        title: 'In contrast and Similarly',
        text: 'The new policy aims to reduce pollution. ___, the old policy focused on economic growth. ___, neighbouring countries have adopted green initiatives. ___, all agree that change is necessary.',
        answers: ['In contrast', 'Similarly', 'Ultimately'],
        wordBank: ['In contrast', 'Similarly', 'Ultimately', 'Furthermore', 'However', 'Consequently'],
        xp: 40,
      },
      {
        id: 'con-p5-04',
        title: 'Provided That',
        text: 'The class could use the hall for rehearsal, ___ they left it clean afterwards. ___ the script was finalised, the drama teacher allowed extra practice time. ___ some scenes were difficult, the cast improved steadily each week.',
        answers: ['provided that', 'Once', 'Although'],
        wordBank: ['provided that', 'Once', 'Although', 'because', 'therefore', 'unless'],
        xp: 40,
      },
    ],
    p6: [
      {
        id: 'con-p6-01',
        title: 'On the other hand',
        text: 'Group discussions help students share ideas freely. ___, some students find it hard to speak up. ___, the noise level can make it difficult to focus. ___, teachers believe the benefits outweigh the drawbacks.',
        answers: ['On the other hand', 'Furthermore', 'Ultimately'],
        wordBank: ['On the other hand', 'Furthermore', 'Ultimately', 'As a result', 'In addition', 'Initially'],
        xp: 50,
      },
      {
        id: 'con-p6-02',
        title: 'Nevertheless',
        text: '___ the heavy rain, the school sports day went ahead as planned. ___, a few events had to be moved indoors. ___, students cheered loudly and enjoyed the day.',
        answers: ['Despite', 'However', 'Nevertheless'],
        wordBank: ['Despite', 'However', 'Nevertheless', 'Because of', 'Consequently', 'Previously'],
        xp: 50,
      },
      {
        id: 'con-p6-03',
        title: 'Balancing Views',
        text: '___ some pupils prefer outdoor activities, others enjoy quiet reading time. ___, both groups agree that free time is important. ___, the school decided to offer both options during recess.',
        answers: ['While', 'Nonetheless', 'Therefore'],
        wordBank: ['While', 'Nonetheless', 'Therefore', 'Because', 'However', 'Unless'],
        xp: 50,
      },
      {
        id: 'con-p6-04',
        title: 'Formal Argument',
        text: 'The proposal looked expensive at first. ___, it would save resources over five years. ___ the initial cost, the committee voted to proceed. ___, regular reviews were added to ensure accountability.',
        answers: ['However', 'Despite', 'In addition'],
        wordBank: ['However', 'Despite', 'In addition', 'Therefore', 'Because of', 'Meanwhile'],
        xp: 50,
      },
    ],
  },

  grammarPrepositions: {
    p1: [
      {
        id: 'gp-p1-01',
        title: 'Classroom Objects',
        text: 'The bag rests ___ the flat top of the table. The ruler is ___ a closed drawer. We sit side by side, each ___ a partner.',
        answers: ['on', 'in', 'beside'],
        wordBank: ['on', 'in', 'beside', 'through', 'between', 'along'],
        clues: [
          actionClue(0, 'Which words tell you where the bag rests?', 'flat top', 'The bag is touching the top. Use on for a surface.', 'table'),
          actionClue(1, 'What tells you that you must open something?', 'closed drawer', 'The ruler is inside the drawer. Use in.', 'drawer'),
          actionClue(2, 'Which words show how the partners sit?', 'side by side', 'Beside means next to someone.', 'partner'),
        ],
        xp: 20,
      },
    ],
  },

  grammarArticles: {
    p2: [
      {
        id: 'ga-p2-01',
        title: 'A, An, The',
        text: 'I saw ___ owl near ___ tall tree. ___ owl flew away quickly.',
        answers: ['an', 'a', 'The'],
        wordBank: ['an', 'a', 'The', 'some', 'any', 'much'],
        xp: 25,
      },
    ],
  },

  grammarSVA: {
    p3: [
      {
        id: 'gsva-p3-01',
        title: 'Subject-Verb Match',
        text: 'The monitor ___ the class updates. The pupils ___ quietly during reading time.',
        answers: ['shares', 'work'],
        wordBank: ['shares', 'work', 'share', 'works'],
        xp: 30,
      },
    ],
  },
};

export const vocabPassages = mergeVocabPassageBanks(mergeVocabPassageBanks(baseVocabPassages, vocabPassagesExtra), gradeVocabularyPassages);


const EXTRA_VOCAB_CONTENT = {
  idiomaticExpressions: {
    p1: [{
      id: 'idi-p1-intro', title: 'At the Fair',
      text: 'The puzzle was easy. It was a ___! I was so happy. I was ___.',
      answers: ['piece of cake', 'over the moon'], wordBank: ['piece of cake', 'over the moon', 'rainy day', 'out of luck'], xp: 20,
      definitions: { 'piece of cake': 'A piece of cake means something very easy.', 'over the moon': 'Over the moon means very happy.' },
      clues: [
        actionClue(0, 'What tells you the puzzle was simple?', 'easy', 'A piece of cake means something very easy.', 'puzzle'),
        actionClue(1, 'Which word shows how I felt?', 'happy', 'Over the moon means very happy.', 'easy'),
      ],
    }],
    p2: [{
      id: 'idi-p2-intro', title: 'Our Class Pet',
      text: 'Please ___ the rabbit so it stays safe. If it gets out, ___ and help me catch it.',
      answers: ['keep an eye on', 'lend a hand'], wordBank: ['keep an eye on', 'lend a hand', 'turn away from', 'give up'], xp: 25,
      definitions: { 'keep an eye on': 'Keep an eye on means watch carefully.', 'lend a hand': 'Lend a hand means help someone.' },
      clues: [
        actionClue(0, 'Why should you watch the pet?', 'stays safe', 'Keep an eye on means watch carefully.', 'rabbit'),
        actionClue(1, 'Which words ask you to do something together?', 'help me', 'Lend a hand means help someone.', 'catch'),
      ],
    }],
    p3: [
      { id: 'idi-p3-01', title: 'Cool Down', text: 'After hearing the misunderstanding, Amir decided to ___ and speak politely. His teacher reminded him not to ___ over a small mistake.', answers: ['cool down', 'blow up'], wordBank: ['cool down', 'blow up', 'warm up', 'calm up', 'cheer up'], xp: 32, clues: [
        { blankIndex: 0, prompt: 'Tap the context showing he should become less angry.', acceptableSpans: ['speak politely'], partialSpans: ['misunderstanding'], clueType: 'context-clue', explanation: '"Cool down" means become calm.' },
        { blankIndex: 1, prompt: 'Tap the phrase showing the issue is small.', acceptableSpans: ['small mistake'], partialSpans: ['teacher reminded'], clueType: 'context-clue', explanation: '"Blow up" means become suddenly very angry.' },
      ] },
      { id: 'idi-p3-02', title: 'Team Spirit', text: 'During rehearsal, we told Ben to ___ and try the dance once more. After he succeeded, the class said he had ___!', answers: ['keep going', 'nailed it'], wordBank: ['keep going', 'nailed it', 'keep sleeping', 'missed it', 'gave up'], xp: 32 },
    ],
    p4: [
      { id: 'idi-p4-01', title: 'Practice Makes Better', text: 'At first, coding felt difficult, but Mei refused to ___. She practised daily and finally ___ the challenge.', answers: ['throw in the towel', 'cracked'], wordBank: ['throw in the towel', 'cracked', 'passed in towel', 'blocked', 'quit on'], xp: 36 },
      { id: 'idi-p4-02', title: 'Quiet Hero', text: 'Kai never boasts. He lets his work ___. During the project crisis, he ___ and solved the bug quickly.', answers: ['speak for itself', 'stepped up'], wordBank: ['speak for itself', 'stepped up', 'talk for itself', 'sat down', 'broke off'], xp: 36 },
    ],
    p5: [
      { id: 'idi-p5-01', title: 'Debate Day', text: 'When the judge asked a hard question, Lina thought on her feet and did not ___. Her reply was so sharp that it ___ the audience.', answers: ['freeze up', 'won over'], wordBank: ['freeze up', 'won over', 'heated up', 'turned under', 'lost over'], xp: 42 },
      { id: 'idi-p5-02', title: 'Busy Week', text: 'Before exams, many students feel they have too much on their ___. Jia made a checklist so she could ___ each task one by one.', answers: ['plate', 'tackle'], wordBank: ['plate', 'tackle', 'chair', 'juggle', 'ignore'], xp: 42 },
    ],
    p6: [
      { id: 'idi-p6-01', title: 'Leadership Talk', text: 'Our mentor said a true leader must ___ when plans fail and keep the team focused. During setbacks, she always helps us ___ and move ahead.', answers: ['stay grounded', 'bounce back'], wordBank: ['stay grounded', 'bounce back', 'fly away', 'fall apart', 'break down'], xp: 50 },
      { id: 'idi-p6-02', title: 'Innovation Pitch', text: 'The panel asked tough questions, but Dev kept his ___ and explained each idea clearly. By the end, the proposal had ___ with the judges.', answers: ['composure', 'struck a chord'], wordBank: ['composure', 'struck a chord', 'nerves', 'hit a wall', 'missed a beat'], xp: 50 },
    ],
  },
  proverbsSayings: {
    p1: [{
      id: 'prov-p1-intro', title: 'Keep Trying',
      text: 'I sing every day to get better. Mum says, “Practice makes ___.” I keep trying and never give ___.',
      answers: ['perfect', 'up'], wordBank: ['perfect', 'up', 'slow', 'away'], xp: 20,
      definitions: { 'perfect': 'Practice makes perfect means you improve when you practise.', 'up': 'Give up means stop trying.' },
      clues: [
        actionClue(0, 'Why does the child sing every day?', 'get better', 'Practice makes perfect means you improve when you practise.', 'every day'),
        actionClue(1, 'What shows that the child does not stop?', 'keep trying', 'Give up means stop trying.', 'trying'),
      ],
    }],
    p2: [{
      id: 'prov-p2-intro', title: 'A Smarter Start',
      text: 'We started early and got the last seats. Dad said, “The early bird catches the ___.” Our plan worked. We were glad we thought ___.',
      answers: ['worm', 'ahead'], wordBank: ['worm', 'ahead', 'nest', 'aloud'], xp: 25,
      definitions: { 'worm': 'The early bird catches the worm means acting early can help you succeed.', 'ahead': 'Thinking ahead means preparing for what comes next.' },
      clues: [
        actionClue(0, 'Which action helped the family get seats?', 'started early', 'The early bird catches the worm means acting early can help you succeed.', 'last seats'),
        actionClue(1, 'What shows they prepared before leaving?', 'plan', 'Thinking ahead means preparing for what comes next.', 'started early'),
      ],
    }],
    p3: [
      { id: 'prov-p3-01', title: 'Finish Early', text: 'Grandma says, "A stitch in ___ saves ___." She means solving a problem early prevents bigger trouble.', answers: ['time', 'nine'], wordBank: ['time', 'nine', 'line', 'mine', 'ten'], xp: 32, clues: [
        { blankIndex: 0, prompt: 'Tap the phrase that means doing something early.', acceptableSpans: ['early prevents bigger trouble'], partialSpans: ['problem early'], clueType: 'context-clue', explanation: 'The proverb begins with "in time".' },
        { blankIndex: 1, prompt: 'Tap the words that tell you what fixing a problem early saves you from.', acceptableSpans: ['bigger trouble'], partialSpans: ['prevents'], clueType: 'context-clue', explanation: '"Saves nine" means you avoid many later fixes.' },
      ] },
      { id: 'prov-p3-02', title: 'Practice Advice', text: 'Coach reminded us, "Practice makes ___." She explained that regular training helps us improve steadily.', answers: ['perfect'], wordBank: ['perfect', 'progress', 'late', 'tired'], xp: 32 },
    ],
    p4: [
      { id: 'prov-p4-01', title: 'Patience', text: 'Dad smiled and said, "Rome was not built in a ___." He meant good work takes time.', answers: ['day'], wordBank: ['day', 'week', 'rush', 'hurry'], xp: 36 },
      { id: 'prov-p4-02', title: 'Effort Matters', text: 'Our form teacher often says, "Where there is a will, there is a ___." She wants us to keep trying.', answers: ['way'], wordBank: ['way', 'road', 'wall', 'chance'], xp: 36 },
    ],
    p5: [
      { id: 'prov-p5-01', title: 'Caution', text: 'Before sharing news, Mum says, "Look before you ___." She means check facts before acting.', answers: ['leap'], wordBank: ['leap', 'sleep', 'speak', 'run'], xp: 42 },
      { id: 'prov-p5-02', title: 'Truth and Character', text: 'In values lesson we learnt, "Honesty is the best ___." and "Actions speak louder than ___."', answers: ['policy', 'words'], wordBank: ['policy', 'words', 'advice', 'voices', 'choices'], xp: 42 },
    ],
    p6: [
      { id: 'prov-p6-01', title: 'Wise Choices', text: 'The principal quoted, "Do not count your chickens before they ___." She reminded us not to assume success too early.', answers: ['hatch'], wordBank: ['hatch', 'run', 'grow', 'arrive'], xp: 50 },
      { id: 'prov-p6-02', title: 'Perseverance', text: 'Our mentor wrote, "When the going gets tough, the tough get ___." It teaches resilience under pressure.', answers: ['going'], wordBank: ['going', 'stronger', 'moving', 'winning'], xp: 50 },
    ],
  },
  scienceTechTerms: {
    p1: [{
      id: 'st-p1-intro', title: 'Our Plant',
      text: 'The ___ grow under the soil. The green ___ catch sunlight.',
      answers: ['roots', 'leaves'], wordBank: ['roots', 'leaves', 'flowers', 'pots'], xp: 20,
      definitions: { 'roots': 'Roots take in water from the soil.', 'leaves': 'Leaves use sunlight to make food for a plant.' },
      clues: [
        actionClue(0, 'Where are the parts that take in water?', 'under the soil', 'Roots take in water from the soil.', 'soil'),
        actionClue(1, 'What do the green parts do?', 'catch sunlight', 'Leaves use sunlight to make food for a plant.', 'green'),
      ],
    }],
    p2: [{
      id: 'st-p2-intro', title: 'After the Rain',
      text: 'Sunlight warmed a puddle. The water began to ___ into the air. A nearby tree blocked the light and cast a ___.',
      answers: ['evaporate', 'shadow'], wordBank: ['evaporate', 'shadow', 'freeze', 'rainbow'], xp: 25,
      definitions: { 'evaporate': 'Evaporate means change from liquid to gas.', 'shadow': 'A shadow is a dark shape made when something blocks light.' },
      clues: [
        actionClue(0, 'Where did the water go?', 'into the air', 'Evaporate means change from liquid to gas.', 'warmed'),
        actionClue(1, 'What did the tree do to the light?', 'blocked the light', 'A shadow is a dark shape made when something blocks light.', 'tree'),
      ],
    }],
    p3: [
      { id: 'st-p3-01', title: 'Living Things', text: 'A group of living things and their surroundings is an ___. Plants need ___ from the Sun to make food.', answers: ['ecosystem', 'energy'], wordBank: ['ecosystem', 'energy', 'planet', 'machine', 'gravity'], xp: 32 },
      { id: 'st-p3-02', title: 'Simple Devices', text: 'A computer uses ___ to process data. A keyboard is an ___ device because we type with it.', answers: ['software', 'input'], wordBank: ['software', 'input', 'output', 'battery', 'screen'], xp: 32 },
    ],
    p4: [
      { id: 'st-p4-01', title: 'Space Basics', text: 'The Earth moves around the Sun in an ___. The Moon is Earth\'s natural ___.', answers: ['orbit', 'satellite'], wordBank: ['orbit', 'satellite', 'rocket', 'engine', 'galaxy'], xp: 36 },
      { id: 'st-p4-02', title: 'Energy Sources', text: 'Electric cars use stored ___ in batteries. Solar panels convert sunlight into electrical ___.', answers: ['energy', 'power'], wordBank: ['energy', 'power', 'plastic', 'temperature', 'signal'], xp: 36 },
    ],
    p5: [
      { id: 'st-p5-01', title: 'Coding Concepts', text: 'A set of instructions for solving a problem is an ___. A coding ___ helps find and fix mistakes.', answers: ['algorithm', 'debugger'], wordBank: ['algorithm', 'debugger', 'browser', 'sensor', 'network'], xp: 42 },
      { id: 'st-p5-02', title: 'Environmental Science', text: 'When species disappear forever, this is called ___. Protecting habitats helps conserve ___.', answers: ['extinction', 'biodiversity'], wordBank: ['extinction', 'biodiversity', 'evaporation', 'pressure', 'gravity'], xp: 42 },
    ],
    p6: [
      { id: 'st-p6-01', title: 'Advanced Space', text: 'A huge system of stars is a ___. Objects pulled by a planet\'s force are affected by ___.', answers: ['galaxy', 'gravity'], wordBank: ['galaxy', 'gravity', 'circuit', 'signal', 'oxygen'], xp: 50 },
      { id: 'st-p6-02', title: 'Emerging Technology', text: 'Systems that learn from data are called ___. Protecting online data requires strong ___.', answers: ['artificial intelligence', 'cybersecurity'], wordBank: ['artificial intelligence', 'cybersecurity', 'agriculture', 'ecosystem', 'radiation'], xp: 50 },
    ],
  },
  socialStudiesVocab: {
    p1: [{
      id: 'ss-p1-intro', title: 'Our Street',
      text: 'We borrow books at the ___. We post letters at the ___.',
      answers: ['library', 'post office'], wordBank: ['library', 'post office', 'playground', 'pool'], xp: 20,
      definitions: { 'library': 'A library lends books.', 'post office': 'A post office helps people send letters.' },
      clues: [
        actionClue(0, 'What do we do at the first place?', 'borrow books', 'A library lends books.', 'books'),
        actionClue(1, 'What do we do at the second place?', 'post letters', 'A post office helps people send letters.', 'letters'),
      ],
    }],
    p2: [{
      id: 'ss-p2-intro', title: 'Our Block',
      text: 'The people living next door are our ___. We take turns cleaning the shared space. Keeping it tidy is our ___.',
      answers: ['neighbours', 'responsibility'], wordBank: ['neighbours', 'responsibility', 'visitors', 'reward'], xp: 25,
      definitions: { 'neighbours': 'Neighbours live near us.', 'responsibility': 'A responsibility is something we have a duty to do.' },
      clues: [
        actionClue(0, 'Where do these people live?', 'next door', 'Neighbours live near us.', 'living'),
        actionClue(1, 'Which words show a job that everyone shares?', 'take turns cleaning', 'A responsibility is something we have a duty to do.', 'shared space'),
      ],
    }],
    p3: [
      { id: 'ss-p3-01', title: 'Good Citizen', text: 'A responsible ___ follows rules and helps others. In school, we show ___ by listening and sharing.', answers: ['citizen', 'respect'], wordBank: ['citizen', 'respect', 'leader', 'traffic', 'noise'], xp: 32 },
      { id: 'ss-p3-02', title: 'Our Community', text: 'A ___ is a place where people live and work together. Community helpers provide useful ___.', answers: ['community', 'services'], wordBank: ['community', 'services', 'machines', 'signals', 'experiments'], xp: 32 },
    ],
    p4: [
      { id: 'ss-p4-01', title: 'Rules and Laws', text: 'A ___ is an official rule made by government. Obeying laws helps keep society ___.', answers: ['law', 'orderly'], wordBank: ['law', 'orderly', 'debate', 'rapid', 'fragile'], xp: 36 },
      { id: 'ss-p4-02', title: 'Participating', text: 'When citizens join activities to improve society, this is called civic ___. Voting is one example of public ___.', answers: ['participation', 'engagement'], wordBank: ['participation', 'engagement', 'temperature', 'migration', 'storage'], xp: 36 },
    ],
    p5: [
      { id: 'ss-p5-01', title: 'Government Roles', text: 'The ___ branch carries out laws, while the ___ branch makes laws.', answers: ['executive', 'legislative'], wordBank: ['executive', 'legislative', 'economic', 'cultural', 'historic'], xp: 42 },
      { id: 'ss-p5-02', title: 'National Identity', text: 'Shared history and symbols build national ___. Citizens show loyalty through civic ___.', answers: ['identity', 'responsibility'], wordBank: ['identity', 'responsibility', 'pollution', 'innovation', 'circulation'], xp: 42 },
    ],
    p6: [
      { id: 'ss-p6-01', title: 'Public Policy', text: 'A government ___ is a plan to solve public issues. Leaders review evidence before making a ___ decision.', answers: ['policy', 'balanced'], wordBank: ['policy', 'balanced', 'fragile', 'chemical', 'artistic'], xp: 50 },
      { id: 'ss-p6-02', title: 'Global Citizenship', text: 'Global citizens show ___ for different cultures and support international ___.', answers: ['empathy', 'cooperation'], wordBank: ['empathy', 'cooperation', 'distance', 'pollution', 'friction'], xp: 50 },
    ],
  },
};

const EXTRA_CLUES_BY_ID = {
  'ci-p3-04': [
    { blankIndex: 0, prompt: 'Tap the phrase that shows Nora could not find the atlas.', acceptableSpans: ['missing atlas', 'empty space'], partialSpans: ['scanned each shelf'], clueType: 'context-clue', explanation: 'If something is missing, she likely felt worried.' },
    { blankIndex: 1, prompt: 'Tap the place clue that suggests where books go after being borrowed.', acceptableSpans: ['counter'], partialSpans: ['trolley'], clueType: 'context-clue', explanation: 'A return trolley is usually near the counter.' },
    { blankIndex: 2, prompt: 'Tap the event showing the problem was solved.', acceptableSpans: ['found it'], partialSpans: ['At last'], clueType: 'contrast-clue', explanation: 'Finding the atlas made her feel relieved, not upset.' },
  ],
  'sc-p4-01': [
    { blankIndex: 0, prompt: 'Tap the clue showing the brother likes parties and social events.', acceptableSpans: ['loved parties'], partialSpans: ['brother'], clueType: 'synonym-clue', explanation: 'Someone who loves parties is often extroverted.' },
    { blankIndex: 1, prompt: 'Tap the clue showing Maya preferred quiet time with books.', acceptableSpans: ['quiet evenings with a good book'], partialSpans: ['quiet evenings'], clueType: 'contrast-clue', explanation: 'Preferring quiet time suggests introverted personality.' },
    { blankIndex: 2, prompt: 'Tap the sentence that explicitly states an opposite relationship.', acceptableSpans: ['opposite of being'], partialSpans: ['outgoing'], clueType: 'contrast-clue', explanation: 'Reserved is a synonym for quiet/shy and opposite of outgoing.' },
  ],
  'sc-p5-02': [
    { blankIndex: 0, prompt: 'Tap the clue linked to harvest season and plenty.', acceptableSpans: ['harvest'], partialSpans: ['food'], clueType: 'context-clue', explanation: 'Harvest time usually means food is abundant.' },
    { blankIndex: 1, prompt: 'Tap the clue that indicates shortage.', acceptableSpans: ['drought'], partialSpans: ['resources'], clueType: 'contrast-clue', explanation: 'During drought, resources become scarce.' },
    { blankIndex: 2, prompt: 'Tap the phrase that mentions having very little.', acceptableSpans: ['what little they had'], partialSpans: ['villagers'], clueType: 'context-clue', explanation: 'When supplies are limited, people need to be frugal.' },
  ],
};

function enrichVocabPassages() {
  for (const [catKey, levels] of Object.entries(EXTRA_VOCAB_CONTENT)) {
    if (!vocabPassages[catKey]) vocabPassages[catKey] = {};
    for (const [level, items] of Object.entries(levels)) {
      if (!vocabPassages[catKey][level]) vocabPassages[catKey][level] = [];
      vocabPassages[catKey][level].push(...items.map(item => ({ ...item })));
    }
  }

  for (const [id, clues] of Object.entries(EXTRA_CLUES_BY_ID)) {
    for (const category of Object.values(vocabPassages)) {
      for (const passages of Object.values(category || {})) {
        const target = (passages || []).find(p => p.id === id);
        if (target && (!target.clues || !target.clues.length)) {
          target.clues = clues.map(c => ({ ...c }));
        }
      }
    }
  }
}


const DEFAULT_DEFINITIONS = {
  because: 'for that reason',
  although: 'in spite of that',
  however: 'in contrast',
  therefore: 'as a result',
  and: 'joins similar ideas',
};

function _inferDefinition(word) {
  const clean = String(word || '').toLowerCase();
  if (DEFAULT_DEFINITIONS[clean]) return DEFAULT_DEFINITIONS[clean];
  if (clean === 'dry') return 'Not wet.';
  if (clean.endsWith('ly')) return 'A word that tells how an action is done.';
  if (clean.startsWith('un')) return 'A word with the prefix "un-" that means "not".';
  if (clean.endsWith('ness')) return 'A noun that names a state or quality.';
  if (clean.endsWith('tion') || clean.endsWith('sion')) return 'A noun that names an action or process.';
  if (clean.endsWith('ing') || clean.endsWith('ed')) return 'A verb form that shows an action.';
  if (clean.includes(' ')) return 'A phrase with a meaning that fits this sentence context.';
  return 'A word that fits the meaning of this sentence.';
}

function _inferPartOfSpeech(word) {
  const lw = String(word || '').toLowerCase();
  if (lw.includes(' ')) return 'phrase';
  if (['a', 'an', 'the', 'some', 'many', 'much'].includes(lw)) return 'article/determiner';
  if (['in', 'on', 'at', 'under', 'between', 'beside', 'behind', 'into', 'across'].includes(lw)) return 'preposition';
  if (lw.endsWith('ly')) return 'adverb';
  if (lw.endsWith('ing') || lw.endsWith('ed')) return 'verb';
  if (lw.endsWith('ous') || lw.endsWith('ful') || lw.endsWith('ive') || lw.endsWith('able') || lw.endsWith('al')) return 'adjective';
  if (['is', 'are', 'was', 'were', 'has', 'have', 'had', 'do', 'does', 'did'].includes(lw)) return 'verb';
  return 'noun';
}

function _deriveHints(answerCount, catKey) {
  return Array.from({ length: answerCount }, (_, idx) => {
    if (catKey === 'morphologicalAffix') return `Blank ${idx + 1}: look at prefixes or suffixes before choosing.`;
    if (catKey === 'collocationCloze') return `Blank ${idx + 1}: think about natural word partners in this sentence.`;
    if (catKey === 'connectorClue') return `Blank ${idx + 1}: use the connector and nearby context to infer the word meaning.`;
    if (catKey === 'grammaticalRole') return `Blank ${idx + 1}: check which word form (noun/verb/adjective/adverb) fits.`;
    return `Blank ${idx + 1}: read words before and after the blank for clues.`;
  });
}

function _deriveClues(passage, catKey = '') {
  const text = String(passage.text || '');
  const answers = Array.isArray(passage.answers) ? passage.answers : [];
  const parts = text.split('___');
  const aidMap = {
    contextInference: {
      prompt: 'Which setting or action clue near the blank helps infer meaning?',
      clueType: 'setting-context-clue',
      explanation: 'Setting and action details around this blank provide the strongest evidence.',
    },
    definitionMatch: {
      prompt: 'Which sentence phrase defines the target word/place?',
      clueType: 'definition-context-clue',
      explanation: 'A definition is embedded in the surrounding sentence.',
    },
    synonymContrast: {
      prompt: 'Which phrase signals a similarity or contrast in meaning?',
      clueType: 'synonym-contrast-clue',
      explanation: 'Tone and contrast signals point to the best semantic match.',
    },
    morphologicalAffix: {
      prompt: 'Which nearby words hint at the correct affix or word form?',
      clueType: 'morphology-clue',
      explanation: 'Word-part and sentence-role clues indicate the correct derived form.',
    },
    collocationCloze: {
      prompt: 'Which neighbouring words form a natural collocation with the answer?',
      clueType: 'collocation-clue',
      explanation: 'Natural word partnerships in context eliminate unsuitable options.',
    },
    grammaticalRole: {
      prompt: 'Which structure around the blank reveals the needed word class?',
      clueType: 'grammatical-role-clue',
      explanation: 'The sentence frame shows whether a noun, verb, adjective, or adverb is required.',
    },
    connectorClue: {
      prompt: 'Which connector logic (reason/contrast/result) guides this choice?',
      clueType: 'connector-logic-clue',
      explanation: 'Connector relationships reveal the intended meaning of the missing word.',
    },
    idiomaticExpressions: {
      prompt: 'Which event in the sentence reveals the idiom’s figurative meaning?',
      clueType: 'idiom-meaning-clue',
      explanation: 'The whole situation gives the non-literal meaning of the expression.',
    },
    proverbsSayings: {
      prompt: 'Which outcome in the situation reflects the proverb’s lesson?',
      clueType: 'proverb-lesson-clue',
      explanation: 'The scenario demonstrates the message behind the saying.',
    },
    scienceTechTerms: {
      prompt: 'Which experiment/device detail identifies the science-tech term?',
      clueType: 'science-tech-clue',
      explanation: 'Technical context in the sentence points to one specific term.',
    },
    socialStudiesVocab: {
      prompt: 'Which civic/community detail points to the social studies word?',
      clueType: 'civic-context-clue',
      explanation: 'Citizenship and community clues narrow the correct vocabulary.',
    },
    grammarPrepositions: {
      prompt: 'Which location relationship in the sentence guides the preposition?',
      clueType: 'preposition-location-clue',
      explanation: 'Position and spatial relationships show which preposition fits.',
    },
    grammarArticles: {
      prompt: 'Which noun sound/specificity clue decides a/an/the?',
      clueType: 'article-choice-clue',
      explanation: 'Sound and specificity cues indicate the correct article form.',
    },
    grammarSVA: {
      prompt: 'Which subject in this clause controls verb agreement?',
      clueType: 'subject-verb-agreement-clue',
      explanation: 'Subject number/person determines the correct verb form.',
    },
  };
  const aid = aidMap[catKey] || {
    prompt: 'Which surrounding words provide the most useful context clue?',
    clueType: 'context-clue',
    explanation: 'Nearby sentence evidence helps identify the best answer.',
  };

  return answers.map((_, idx) => {
    const leftWords = String(parts[idx] || '').trim().split(/\s+/).filter(Boolean);
    const rightWords = String(parts[idx + 1] || '').trim().split(/\s+/).filter(Boolean);
    const leftSpan = leftWords.slice(-3).join(' ').replace(/[.,;:!?]+$/g, '').trim();
    const rightSpan = rightWords.slice(0, 3).join(' ').replace(/[.,;:!?]+$/g, '').trim();
    const span = rightSpan || leftSpan || 'sentence context';
    return {
      blankIndex: idx,
      prompt: aid.prompt,
      acceptableSpans: [span],
      partialSpans: span.split(/\s+/).slice(0, 2),
      clueType: aid.clueType,
      generated: true,
      explanation: `${aid.explanation} The phrase "${span}" is the direct textual evidence.`,
    };
  });
}


function _clonePassage(seed, cat, level, idx) {
  const n = idx + 1;
  return {
    ...seed,
    id: `${seed.id || `${cat}-${level}`}-practice-${n}`,
    // Audit finding 12: this is the same passage again, word for word. Keep
    // it as revision, but name the seed so it is not counted as new coverage.
    seedId: seed.seedId || seed.id || `${cat}-${level}`,
    isVariant: true,
    title: `${seed.title} (Practice ${n})`,
    clues: (seed.clues || []).map(c => ({ ...c })),
    hints: [...(seed.hints || [])],
    answers: [...(seed.answers || [])],
    wordBank: [...(seed.wordBank || [])],
    definitions: { ...(seed.definitions || {}) },
    contrastPairs: (seed.contrastPairs || []).map(p => ({ ...p })),
    collocationHintsByWord: { ...(seed.collocationHintsByWord || {}) },
    partOfSpeechMap: { ...(seed.partOfSpeechMap || {}) },
  };
}

function _ensurePracticeDepth() {
  for (const [cat, levels] of Object.entries(vocabPassages)) {
    for (const [level, passages] of Object.entries(levels || {})) {
      if (!passages?.length) continue;
      const target = 8;
      const out = [...passages];
      while (out.length < target) {
        const seed = passages[out.length % passages.length];
        out.push(_clonePassage(seed, cat, level, out.length));
      }
      vocabPassages[cat][level] = out;
    }
  }
}

function _ensureMinimumPassages() {
  const needsThree = ['idiomaticExpressions', 'proverbsSayings', 'scienceTechTerms', 'socialStudiesVocab'];
  for (const cat of needsThree) {
    for (const level of ['p3', 'p4', 'p5', 'p6']) {
      const arr = vocabPassages[cat]?.[level] || [];
      while (arr.length < 3 && arr.length > 0) {
        const seed = arr[arr.length - 1];
        arr.push({
          ...seed,
          id: `${seed.id}-x${arr.length}`,
          // Another literal copy — see _clonePassage above.
          seedId: seed.seedId || seed.id,
          isVariant: true,
          title: `${seed.title} (Practice ${arr.length})`,
        });
      }
      if (vocabPassages[cat]) vocabPassages[cat][level] = arr;
    }
  }
}

function enrichVocabMetadata() {
  for (const [catKey, levels] of Object.entries(vocabPassages)) {
    for (const passages of Object.values(levels || {})) {
      for (const passage of passages || []) {
        const blankCount = (String(passage.text || '').match(/___/g) || []).length;
        // A passage may need the same word twice ("an owl near an old tree",
        // "Before we eat … before we go to bed"), so answers are kept exactly
        // as authored. This used to drop repeats case-insensitively and refill
        // the gap from the word bank, which keyed a distractor as the answer:
        // ga-p2-01 then required "near The old tree. a owl flew away".
        let answers = (Array.isArray(passage.answers) ? passage.answers : [])
          .filter((a) => String(a || '').trim());
        const answerSeen = new Set(answers.map((a) => String(a).trim().toLowerCase()));

        // Tiles are used up as they are placed, so the bank keeps one tile per
        // blank that needs it: an exact repeat is dropped only once it is
        // surplus to what the answers require. "Before" and "before" are two
        // different tiles.
        const needed = new Map();
        for (const a of answers) needed.set(a, (needed.get(a) || 0) + 1);
        const kept = new Map();
        const wordBank = (Array.isArray(passage.wordBank) ? passage.wordBank : []).filter((w) => {
          if (!String(w || '').trim()) return false;
          const count = (kept.get(w) || 0) + 1;
          if (count > Math.max(1, needed.get(w) || 0)) return false;
          kept.set(w, count);
          return true;
        });
        const bankSeen = new Set(wordBank.map((w) => String(w).trim().toLowerCase()));

        if (answers.length < blankCount) {
          const bankCandidates = wordBank.filter((w) => !answerSeen.has(String(w).trim().toLowerCase()));
          for (const c of bankCandidates) {
            answers.push(c);
            answerSeen.add(String(c).trim().toLowerCase());
            if (answers.length >= blankCount) break;
          }
        }
        while (answers.length < blankCount) {
          const fallback = `answer_${answers.length + 1}`;
          answers.push(fallback);
          answerSeen.add(fallback);
        }
        answers = answers.slice(0, blankCount);

        const finalNeeded = new Map();
        for (const a of answers) finalNeeded.set(a, (finalNeeded.get(a) || 0) + 1);
        for (const [ans, count] of finalNeeded) {
          for (let have = kept.get(ans) || 0; have < count; have += 1) {
            wordBank.push(ans);
            bankSeen.add(String(ans).trim().toLowerCase());
          }
        }
        const defaultDistractors = ['careful', 'garden', 'teacher', 'warm', 'quietly', 'window', 'bridge', 'healthy'];
        for (const d of defaultDistractors) {
          if (wordBank.length >= answers.length + 3) break;
          const key = d.toLowerCase();
          if (bankSeen.has(key) || answerSeen.has(key)) continue;
          wordBank.push(d);
          bankSeen.add(key);
        }

        passage.answers = answers;
        passage.wordBank = wordBank;

        if (!passage.definitions) passage.definitions = {};
        for (const word of wordBank) {
          if (!passage.definitions[word]) passage.definitions[word] = _inferDefinition(word);
        }

        if (!Array.isArray(passage.hints) || passage.hints.length !== answers.length) {
          passage.hints = _deriveHints(answers.length, catKey);
        } else {
          passage.hints = passage.hints.map((h, idx) => String(h || '').trim() || _deriveHints(answers.length, catKey)[idx]);
        }

        const derivedClues = _deriveClues(passage, catKey);
        // Merge by blank whenever any clue exists, so a passage with a clue on
        // only some blanks keeps it; derive the rest.
        if (!Array.isArray(passage.clues) || !passage.clues.length) {
          passage.clues = derivedClues;
        } else {
          const byBlank = new Map(passage.clues.map(c => [c.blankIndex, c]));
          passage.clues = answers.map((_, idx) => {
            const c = byBlank.get(idx);
            if (!c) return derivedClues[idx];
            return {
              blankIndex: idx,
              prompt: String(c.prompt || derivedClues[idx].prompt),
              acceptableSpans: Array.isArray(c.acceptableSpans) && c.acceptableSpans.length ? c.acceptableSpans : derivedClues[idx].acceptableSpans,
              // An authored clue keeps its own partial spans, even none.
              partialSpans: Array.isArray(c.partialSpans) && (c.partialSpans.length || !c.generated) ? c.partialSpans : derivedClues[idx].partialSpans,
              clueType: String(c.clueType || derivedClues[idx].clueType),
              explanation: String(c.explanation || derivedClues[idx].explanation),
              ...(c.generated ? { generated: true } : {}),
            };
          });
        }

        if (catKey === 'synonymContrast' && !passage.contrastPairs) {
          const [a, b, c] = passage.answers || [];
          passage.contrastPairs = [
            { word: a, pair: b, type: 'antonym', explanation: `${a} is contrasted with ${b}.` },
            { word: c || a, pair: a, type: 'synonym', explanation: `${c || a} is close in meaning to ${a}.` },
          ];
        }

        if (catKey === 'collocationCloze') {
          if (!passage.collocationHintsByWord) {
            passage.collocationHintsByWord = Object.fromEntries((passage.answers || []).map(ans => [ans, `${ans} + key noun phrase` ]));
          }
          if (!passage.collocationHint) {
            passage.collocationHint = Object.values(passage.collocationHintsByWord)[0] || 'Use natural word partners.';
          }
        }

        if (!passage.partOfSpeechMap) passage.partOfSpeechMap = {};
        for (const word of wordBank) {
          if (!passage.partOfSpeechMap[word]) passage.partOfSpeechMap[word] = _inferPartOfSpeech(word);
        }

        if (catKey === 'connectorClue' && !passage.clueType) {
          const text = (passage.text || '').toLowerCase();
          passage.clueType = text.includes('but') || text.includes('although') ? 'contrast' : text.includes('because') || text.includes('since') ? 'reason' : 'sequence';
        }
      }
    }
  }
}


/**
 * Every passage names the authored passage its content comes from.
 *
 * The generator in `vocabPassagesExtra/` sets this as it builds; an authored
 * passage is its own seed. Audit 2026-09-19, finding 12.
 */
function _assignVocabSeeds() {
  for (const levels of Object.values(vocabPassages)) {
    for (const list of Object.values(levels || {})) {
      for (const passage of list || []) {
        if (!passage.seedId) passage.seedId = passage.id;
      }
    }
  }
}

enrichVocabPassages();

_assignVocabSeeds();
_ensureMinimumPassages();
_ensurePracticeDepth();
enrichVocabMetadata();
attachAcceptableAnswers(vocabPassages, VOCAB_CLOZE_ACCEPTABLE_ANSWERS);
