import { landmark } from './lessonArt.js';
import { giriInline } from '../components/mascot.js';
import { escapeHtml } from '../utils/escapeHtml.js';
import '../styles/englishCoach.css';

// These are thinking prompts, kept separate from the answer explanations.
const prompts = {
  articles: 'Say the next word aloud. Is this a new thing or one you already know?',
  pronouns: 'Find who the missing word stands for. Are they doing or receiving the action?',
  demonstratives: 'Is it near or far away? Is there one or more than one?',
  whQuestions: 'Read the reply. Does it tell you a person, place, time or reason?',
  svAgreement: 'Find who does the action. Is it one person or more than one?',
  simplePast: 'Find when this happened. Has the action already finished?',
  presentCont: 'Is the action happening now? Match the helping verb to the subject.',
  prepositions: 'Picture the scene. Is the sentence about position, movement or time?',
  possessives: 'Who owns it? Check whether a noun comes after the blank.',
  quantifiers: 'Can you count these things one by one? How much or how many?',
  reflexivePronouns: 'Does the action come back to the person who did it?',
  connectors: 'Do the ideas give a reason, a choice or a surprise?',
  countableUncountable: 'Can you count it directly, or do you need a unit like a cup?',
  futureTense: 'Find the time clue. Is this a plan or a prediction?',
  pastCont: 'Which action was already happening when something else happened?',
  homophones: 'Say the choices aloud. Which spelling has the meaning you need?',
  conjunctions: 'Read both parts. Does the second part add, explain or contrast?',
  comparatives: 'Which two things are being compared? Look for the quality they share.',
  modals: 'Is the speaker giving advice, asking permission or stating a rule?',
  tagQuestions: 'Find the helping verb. Check whether the statement is positive or negative.',
  compoundIndefinite: 'Is the speaker referring to a person, a place or a thing?',
  presentPerfect: 'Look for a past action that still matters now.',
  tenseAwareness: 'Put the events in order. Which one happened first?',
  adjAdverbs: 'Is the word describing a person or thing, or how something happens?',
  auxiliaries: 'Find the subject and the main verb. Which helping verb fits both?',
  superlatives: 'Find the group. Is one member being compared with all the others?',
  wordForms: 'Does the gap need a name, an action or a description?',
  perfectContinuousTenses: 'Find the reference time. How long had the action been going on?',
  pastPerfect: 'Find two past events. Which one was already over?',
  conditionals: 'Separate the condition from the result. Is the situation real or imagined?',
  gerundInfinitive: 'Read the verb before the gap. What form usually follows it?',
  punctuation: 'Read aloud. Where does a sentence end or a speaker change?',
  passiveVoice: 'Who receives the action? Check the time and the form of the verb.',
  relativeClauses: 'Look back at the noun. Is the next part describing a person or a thing?',
  reportedSpeech: 'Who originally spoke? Check the pronouns and when the words were spoken.',
  mixedGrammar: 'Find the subject and time clue. Read the whole sentence with your choice.',
  nounClauses: 'Find the question inside the sentence. Check the order of subject and verb.',
  inversion: 'Look at the opening phrase. Does the helping verb come before the subject?',
  contextInference: 'Picture what happened. What do the actions tell you about the missing word?',
  definitionMatch: 'Find the description. Which word means the same thing?',
  synonymContrast: 'Do you need a similar meaning or the opposite? Look for a change of idea.',
  collocationCloze: 'Say the words on both sides together. Which choice makes a familiar phrase?',
  grammaticalRole: 'Does the sentence need a thing, an action or a description?',
  connectorClue: 'What changes after the linking word? Compare both ideas.',
  bodyPartsAnimals: 'Picture the animal. Which body part could do this job?',
  collectiveNouns: 'Name the things in the group. Which group name goes with them?',
  placeNouns: 'What are the people doing? Where would they do that?',
  actionVerbs: 'Imagine acting it out. What is the person doing?',
  soundVerbs: 'What makes the noise? Imagine how loud or sharp it sounds.',
  emotionAdjectives: 'Notice the person’s face, voice or actions. What feeling do they show?',
  verbDistinction: 'Try each action in the scene. Which one matches the details most closely?',
  movementVerbs: 'Imagine the movement. Is it quick, slow, quiet or unsteady?',
  morphologicalAffix: 'Find the base word. What meaning must the beginning or ending add?',
  similes: 'What quality do the two things share? Complete the comparison.',
  mannerAdverbs: 'Find the action. How was it done?',
  scienceTechTerms: 'Find what the object or process does. Match its job to a term.',
  socialStudiesVocab: 'Look for a job, place or responsibility in the community.',
  proverbsSayings: 'What lesson does the situation teach? Match the saying to that lesson.',
  idiomaticExpressions: 'What does the speaker really mean here? Think beyond the literal words.',
  phrasalVerbs: 'Read the verb and the little word together. What action do they describe?',
};
export function strategy(category, vocabulary = false) {
  const key =
    { grammarArticles: 'articles', grammarSVA: 'svAgreement', grammarPrepositions: 'prepositions' }[
      category
    ] || category;
  return (
    prompts[key] ||
    (vocabulary
      ? 'Predict a meaning. Try each choice and check the details.'
      : 'Find the subject and time. Read the sentence again with your choice.')
  );
}

const demos = {
  grammar: [
    'Find the grammar clue',
    'Use walk or walked. Yesterday, Mei ___ to school.',
    'Yesterday',
    'walked',
    'The walk is over. We need the past tense.',
  ],
  vocab: [
    'Work out the meaning',
    'Choose thirsty or full. Ravi was ___, so he drank two cups of water.',
    'drank two cups of water',
    'thirsty',
    'Drinking water tells us how Ravi felt.',
  ],
  castle: [
    'Read across sentences',
    'Choose A or The. We saw a kitten. ___ kitten followed us.',
    'a kitten',
    'The',
    'We have already met this kitten. Both sentences refer to the same one.',
  ],
  vault: [
    'Follow the story',
    'Choose slippery or sticky. The floor was ___. Jia slipped and fell.',
    'slipped and fell',
    'slippery',
    'The next sentence tells us why it was hard to stand.',
  ],
};
export function modelLesson(kind) {
  const [title, stem, clue, answer, why] = demos[kind];
  const pose = {
    grammar: 'whiteboard',
    vocab: 'holdCard',
    castle: 'pointRight',
    vault: 'thinking',
  }[kind];
  const challenge = {
    grammar: [
      'Use the past tense of jump. Ravi ___ over a puddle yesterday.',
      'jumped',
      'Yesterday puts the action in the past. Add -ed to jump.',
    ],
    vocab: [
      'Ben was so ___ that he ate two bowls of noodles.',
      'hungry',
      'Eating two bowls points to hunger.',
    ],
    castle: ['I found a key. ___ key was rusty.', 'The', 'We know which key this means.'],
    vault: [
      'The towel was ___. Water dripped from it.',
      'wet',
      'Look ahead to the water dripping.',
    ],
  }[kind];
  const distractor = {
    grammar: ['jumps', 'Look at yesterday. Is it happening now?'],
    vocab: ['sleepy', 'Think about why Ben needed food.'],
    castle: ['A', 'Is this another key or the key you just found?'],
    vault: ['dry', 'Would water drip from a dry towel?'],
  }[kind];
  const options = [[challenge[1], 'Well done! ' + challenge[2]], distractor];
  if (kind === 'grammar' || kind === 'vault') options.reverse();
  return `<details class="coach-demo demo-${kind}"><summary><span class="demo-header">${giriInline(pose, 54)}<span>Show me how<br><small>${title}</small></span>${landmark(kind)}</span></summary>
 <p>${stem.replace(clue, '<mark>' + clue + '</mark>')}</p><p><b>${answer}</b> — ${why}</p>
 <fieldset class="demo-try"><legend>Riku’s challenge</legend><p>${challenge[0]}</p>
 ${options.map(([word, feedback], i) => `<input class="demo-pick" type="radio" name="demo-${kind}" id="demo-${kind}-${i}" aria-describedby="demo-tip-${kind}-${i}"><label for="demo-${kind}-${i}">${word}</label><span id="demo-tip-${kind}-${i}" role="status">${feedback}</span>`).join('')}</fieldset></details>`;
}

const time =
  /\b(?:by the time|last (?:week|year|night|month)|yesterday|right now|at the moment|every (?:day|morning|week)|tomorrow|already|since|while|before|after|ago|now)\b/i;
const link =
  /\b(?:even though|instead of|as a result|although|unlike|however|because|instead|but|yet|so)\b/i;

// Only point to words the child can actually find in the printed stem.
export function evidence(item) {
  const q = item.q || '';
  const words = Array.isArray(item.clueWords) ? [...item.clueWords] : [];
  if (item.agreementCue) words.unshift(item.agreementCue);
  if (
    !words.length &&
    /^(contextInference|emotionAdjectives|mannerAdverbs|definitionMatch|actionVerbs|placeNouns)$/.test(
      item.category,
    )
  ) {
    const detail = q.match(
      /(?:because|so that|when|after|by|without|to) ([^.!?,;]{4,55})[.!?,;]?$/i,
    );
    if (detail && !detail[0].includes('___')) words.push(detail[1].trim());
  }
  if (/^articles$|^demonstratives$/.test(item.category)) {
    const next = q.match(/___\s+([a-z'-]+)/i);
    if (next) words.push(next[1]);
  }
  if (/tense|past|present|future|continuous|agreement/i.test(item.category))
    words.push(q.match(time)?.[0]);
  if (/context|contrast|connector|conjunction|emotion/i.test(item.category))
    words.push(q.match(link)?.[0]);
  return [
    ...new Set(
      words.filter(
        (w) =>
          typeof w === 'string' &&
          w.trim() &&
          !(item.choices || []).some((c) => c.toLowerCase() === w.toLowerCase()) &&
          !w.includes('___') &&
          w.length <= 60,
      ),
    ),
  ].slice(0, 3);
}
function pattern(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
export function questionHtml(item, show = false, solved = false) {
  const q = item.q || '';
  const parts = [item.underline, ...(show ? evidence(item) : [])].filter(Boolean).map(pattern);
  const re = new RegExp('___' + (parts.length ? '|\\b(?:' + parts.join('|') + ')\\b' : ''), 'gi');
  let pos = 0,
    html = '';
  for (const m of q.matchAll(re)) {
    html += escapeHtml(q.slice(pos, m.index));
    const word = escapeHtml(m[0]);
    if (word === '___')
      html +=
        solved && q.split('___').length === 2
          ? `<strong class="coach-answer">${escapeHtml(item.answer)}</strong>`
          : '<span class="coach-gap">___</span>';
    else if (m[0].toLowerCase() === item.underline?.toLowerCase())
      html += `<u class="vmcq-underline">${word}</u>`;
    else html += `<mark>${word}</mark>`;
    pos = m.index + m[0].length;
  }
  return html + escapeHtml(q.slice(pos));
}
export function questionCard(item, difficulty, vocabulary) {
  const guided = difficulty === 'guided';
  const hint = strategy(item.category, vocabulary);
  const task =
    item.taskInstruction ||
    (item.subskill === 'article_choice'
      ? 'Read this as the start of a conversation. Choose the word that fits.'
      : item.underline
        ? 'Choose the closest meaning of the underlined word.'
        : item.q.includes('___')
          ? vocabulary
            ? 'Choose the word or phrase that fits the meaning.'
            : 'Choose the answer that completes the sentence.'
          : 'Read the question. Choose the best answer.');
  return `<div class="coach-card"><p class="mcq-task-instruction">${escapeHtml(task)}</p>
 <p class="sfq-instruction" tabindex="-1">${questionHtml(item, guided)}</p>
 <p class="coach-tip" ${guided ? '' : 'hidden'}>${escapeHtml(hint)}</p></div>`;
}
export function coachQuestion(root, item, difficulty) {
  const stem = root.querySelector('.sfq-instruction');
  const tip = root.querySelector('.coach-tip');
  const hint = root.querySelector('.mcq-hint-btn');
  const panel = root.querySelector('.mcq-hint-panel');
  if (difficulty === 'challenge') hint.hidden = true;
  hint.addEventListener('click', () => {
    const show = panel.hidden || difficulty === 'guided';
    stem.innerHTML = questionHtml(item, show);
    tip.hidden = !show;
  });
  root.closest('.stories-content')?.scrollTo?.(0, 0);
  stem.focus({ preventScroll: true });
  return ({ correct, attempts }) => {
    hint.hidden = true;
    panel.hidden = true;
    tip.hidden = true;
    stem.innerHTML = questionHtml(item, true, true);
    if (item.agreementCue && item.q.includes(item.agreementCue)) {
      tip.hidden = false;
      tip.textContent = item.agreementCue + ' → ' + item.answer;
      tip.classList.add('agreement-link');
    }
    const bar = root.querySelector('.sq-progress-fill');
    const progress = root.querySelector('.sfq-progress')?.textContent.split('/').map(Number);
    if (bar && progress?.[1]) bar.style.width = (100 * progress[0]) / progress[1] + '%';
    const note = root.querySelector('.mcq-task-instruction');
    note.textContent = correct
      ? attempts === 1
        ? 'Correct on your first try.'
        : 'You fixed it on your second try.'
      : 'Read the answer and check the explanation.';
  };
}
