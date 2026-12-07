/**
 * Extra grammar MCQ rows for upper primary: capital letters and
 * punctuation, noun clauses, determiners, negatives and questions, and
 * sentence types. Row shape is described in ./early.js.
 */

const COMMA = `a comma (,)`;
const FULL_STOP = `a full stop (.)`;
const QUESTION = `a question mark (?)`;
const EXCLAIM = `an exclamation mark (!)`;
const APOSTROPHE = `an apostrophe (')`;
const COLON = `a colon (:)`;

export const UNIT_ROWS = {
  punctuation: [
    // Capital letters
    ['P4-P6', `Which word in "My cousin moved to japan last year." should begin with a capital letter?`, `japan`, [`cousin`, `moved`, `year`], [
      `"Japan" is correct. It is the name of a country, and names of countries always begin with a capital letter.`,
      `"Cousin" is a common word for a family member. It needs a capital only at the start of a sentence.`,
      `"Moved" is a verb. Verbs do not need a capital in the middle of a sentence.`,
      `"Year" is a common noun, so it stays small.`,
    ]],
    ['P4-P6', `Which word in "Our class will visit the zoo on thursday morning." should begin with a capital letter?`, `thursday`, [`class`, `zoo`, `morning`], [
      `"Thursday" is correct. Days of the week always begin with a capital letter.`,
      `"Class" is a common noun, so it stays small.`,
      `"Zoo" is a common noun here. It would need a capital only as part of a full name, like Singapore Zoo.`,
      `"Morning" is a time of day, not a name, so it stays small.`,
    ]],
    ['P4-P6', `Which word in "Many families put up decorations in december." should begin with a capital letter?`, `december`, [`families`, `decorations`, `many`], [
      `"December" is correct. Months of the year always begin with a capital letter.`,
      `"Families" is a common noun, so it stays small.`,
      `"Decorations" is a common noun, so it stays small.`,
      `"Many" is already at the start of the sentence, and it has its capital.`,
    ]],
    ['P4-P6', `Which word in "Every Sunday, my family has lunch at a malay restaurant." should begin with a capital letter?`, `malay`, [`family`, `lunch`, `restaurant`], [
      `"Malay" is correct. Words for a people, their language or their food (Malay, Chinese, Indian, Japanese) begin with a capital letter.`,
      `"Family" is a common noun, so it stays small.`,
      `"Lunch" is the name of a meal, and meals stay small.`,
      `"Restaurant" is a common noun here, so it stays small.`,
    ]],
    ['P4-P6', `Which word in "Mrs Tan, our form teacher, speaks fluent mandarin." should begin with a capital letter?`, `mandarin`, [`teacher`, `fluent`, `speaks`], [
      `"Mandarin" is correct. The names of languages always begin with a capital letter.`,
      `"Teacher" is a job, not a name, so it stays small.`,
      `"Fluent" is a describing word, so it stays small.`,
      `"Speaks" is a verb, so it stays small.`,
    ]],
    ['P4-P6', `Which word in "Last week, uncle Ben fixed our leaking tap." should begin with a capital letter?`, `uncle`, [`week`, `leaking`, `tap`], [
      `"Uncle" is correct. When a word like uncle, aunty or doctor comes right before a name, it becomes part of the name and needs a capital: Uncle Ben.`,
      `"Week" is a common noun, so it stays small.`,
      `"Leaking" describes the tap, so it stays small.`,
      `"Tap" is a common noun, so it stays small.`,
    ]],
    ['P4-P6', `Which word in "The hawker centre near my block closes on mondays." should begin with a capital letter?`, `mondays`, [`hawker`, `centre`, `block`], [
      `"Mondays" is correct. Days of the week keep their capital even when we add an s.`,
      `"Hawker" is a common word here, so it stays small.`,
      `"Centre" is a common noun here. It would need a capital only in a full name, like Maxwell Food Centre.`,
      `"Block" is a common noun, so it stays small.`,
    ]],
    ['P4-P6', `Which word in "My brother and i went cycling in the park after lunch." should begin with a capital letter?`, `i`, [`brother`, `cycling`, `park`], [
      `"I" is correct. When you write about yourself, the word "I" is always a capital letter, wherever it is in the sentence.`,
      `"Brother" is a family word with no name after it, so it stays small.`,
      `"Cycling" is an action word, so it stays small.`,
      `"Park" is a common noun here, so it stays small.`,
    ]],
    ['P4-P6', `Which word in "The longest river in Africa is the nile." should begin with a capital letter?`, `nile`, [`longest`, `river`, `the`], [
      `"Nile" is correct. It is the name of one particular river, so it is a proper noun and needs a capital.`,
      `"Longest" is a describing word, so it stays small.`,
      `"River" is a common noun. It needs a capital only as part of a name.`,
      `"The" is a small joining word in the middle of a sentence, so it stays small.`,
    ]],
    ['P4-P6', `Which word in "Our school choir sang at the esplanade last night." should begin with a capital letter?`, `esplanade`, [`choir`, `sang`, `night`], [
      `"Esplanade" is correct. It is the name of one particular building, so it needs a capital.`,
      `"Choir" is a common noun, so it stays small.`,
      `"Sang" is a verb, so it stays small.`,
      `"Night" is a time of day, so it stays small.`,
    ]],
    // Punctuation marks
    ['P4-P6', `Which mark fills the gap? Mum bought eggs ___ flour, butter and sugar for the cake.`, COMMA, [FULL_STOP, APOSTROPHE, QUESTION], [
      `"A comma (,)" is correct. Commas separate the items in a list. The last two items are joined by "and" instead.`,
      `A full stop would end the sentence after "eggs", but the list carries on.`,
      `An apostrophe shows that something belongs to someone or that letters are missing. It does not separate a list.`,
      `A question mark ends a question. This sentence is a statement.`,
    ]],
    ['P4-P6', `Which mark fills the gap? "Where did you put my keys ___" asked Dad.`, QUESTION, [COMMA, FULL_STOP, EXCLAIM], [
      `"A question mark (?)" is correct. Dad's words are a question, so they end with a question mark inside the quotation marks.`,
      `A comma ends spoken words that are a statement, like "I am home," said Dad. These words ask something.`,
      `A full stop is never used just before "asked" or "said". The sentence has not ended yet.`,
      `An exclamation mark shows a strong feeling, but Dad is asking a question.`,
    ]],
    ['P4-P6', `Which mark fills the gap? "Watch out ___" shouted the cleaner as a boy ran towards the wet floor.`, EXCLAIM, [QUESTION, FULL_STOP, COLON], [
      `"An exclamation mark (!)" is correct. The cleaner is shouting a warning, and a sudden warning ends with an exclamation mark.`,
      `A question mark ends a question, but "Watch out" is a warning.`,
      `A full stop is never used just before "shouted" or "said". The sentence carries on after the speech.`,
      `A colon introduces a list or an explanation. It never ends spoken words.`,
    ]],
    ['P4-P6', `Which mark fills the gap? "I will be home late tonight ___" said Mum.`, COMMA, [FULL_STOP, QUESTION, COLON], [
      `"A comma (,)" is correct. When spoken words that are a statement come before "said", they end with a comma inside the quotation marks.`,
      `A full stop would end the whole sentence, but "said Mum" still has to come.`,
      `A question mark ends a question. Mum is telling, not asking.`,
      `A colon introduces a list or an explanation. It never ends spoken words.`,
    ]],
    ['P4-P6', `Which mark fills the gap? Our science teacher said ___ "Let us start the experiment now."`, COMMA, [FULL_STOP, QUESTION, APOSTROPHE], [
      `"A comma (,)" is correct. When "said" comes first, put a comma after it, then open the quotation marks.`,
      `A full stop would end the sentence before the teacher's words are given.`,
      `A question mark ends a question. "Our science teacher said" is not a question.`,
      `An apostrophe shows ownership or missing letters. It does not lead into speech.`,
    ]],
    ['P4-P6', `Which mark fills the gap? You will need three things for the hike ___ a water bottle, a cap and sunscreen.`, COLON, [COMMA, QUESTION, APOSTROPHE], [
      `"A colon (:)" is correct. A colon comes after a complete sentence to introduce the list that it promises: "three things" are then named.`,
      `A comma cannot do this job. It would run the sentence and the list together without showing that a list is coming.`,
      `A question mark ends a question. Nothing is being asked here.`,
      `An apostrophe shows ownership or missing letters. It does not introduce a list.`,
    ]],
    ['P4-P6', `Which mark goes at the end of "What a beautiful sunset that is ___"?`, EXCLAIM, [QUESTION, COMMA, APOSTROPHE], [
      `"An exclamation mark (!)" is correct. A sentence that starts with "What a" or "How" and shows surprise or wonder is an exclamation.`,
      `A question mark is tempting because the sentence starts with "What", but it does not ask anything. It shows wonder.`,
      `A comma cannot end a sentence.`,
      `An apostrophe cannot end a sentence.`,
    ]],
    ['P4-P6', `Which mark goes at the end of "Do you know where the library is ___"?`, QUESTION, [FULL_STOP, COMMA, EXCLAIM], [
      `"A question mark (?)" is correct. The sentence starts with "Do you know", so the whole sentence is a question.`,
      `A full stop ends a statement. This sentence asks something.`,
      `A comma cannot end a sentence.`,
      `An exclamation mark shows a strong feeling. This is a polite question.`,
    ]],
    ['P4-P6', `Which mark goes at the end of "I wonder where the library is ___"?`, FULL_STOP, [QUESTION, COMMA, EXCLAIM], [
      `"A full stop (.)" is correct. "I wonder where..." tells us what you are thinking. It is a statement, so it ends with a full stop.`,
      `A question mark is tempting because of "where", but the sentence does not ask anyone anything. It reports a thought.`,
      `A comma cannot end a sentence.`,
      `An exclamation mark shows a strong feeling, but this is a calm thought.`,
    ]],
    ['P4-P6', `Which mark goes at the end of "The teacher asked us whether we had finished ___"?`, FULL_STOP, [QUESTION, COMMA, COLON], [
      `"A full stop (.)" is correct. The sentence tells us what the teacher asked. It reports a question but is itself a statement.`,
      `A question mark is used only when the sentence itself asks. "The teacher asked us whether..." tells us about a question.`,
      `A comma cannot end a sentence.`,
      `A colon introduces a list or an explanation. It cannot end a sentence.`,
    ]],
    ['P4-P6', `Which mark fills the gap? Although it was raining heavily ___ the match went on.`, COMMA, [FULL_STOP, COLON, APOSTROPHE], [
      `"A comma (,)" is correct. When a sentence starts with a part like "Although it was raining heavily", a comma separates it from the main part.`,
      `A full stop would leave "Although it was raining heavily" as an unfinished sentence on its own.`,
      `A colon introduces a list or an explanation. Here we just need a short pause.`,
      `An apostrophe shows ownership or missing letters. It does not separate parts of a sentence.`,
    ]],
    ['P4-P6', `Which mark fills the gap? My best friend, who lives next door ___ is moving to Penang.`, COMMA, [FULL_STOP, COLON, APOSTROPHE], [
      `"A comma (,)" is correct. The extra information "who lives next door" is closed off by a pair of commas, one before and one after.`,
      `A full stop would cut the sentence in half, leaving "is moving to Penang" with no subject.`,
      `A colon introduces a list or an explanation. Extra information inside a sentence sits between commas.`,
      `An apostrophe shows ownership or missing letters.`,
    ]],
    ['P4-P6', `Which mark fills the gap? Yes ___ I would love to join the choir.`, COMMA, [APOSTROPHE, QUESTION, COLON], [
      `"A comma (,)" is correct. Words like yes, no and well at the start of a sentence are followed by a comma.`,
      `An apostrophe shows ownership or missing letters. "Yes" has neither.`,
      `A question mark would end a question. The speaker is answering, not asking.`,
      `A colon introduces a list or an explanation. A short pause after "Yes" needs a comma.`,
    ]],
    ['P4-P6', `Which mark fills the gap? Please bring your swimming things ___ the pool opens at eight sharp.`, FULL_STOP, [COMMA, APOSTROPHE, QUESTION], [
      `"A full stop (.)" is correct. These are two complete sentences, so the first one must end before the second begins.`,
      `A comma cannot join two complete sentences on its own. That mistake is called a run-on sentence.`,
      `An apostrophe shows ownership or missing letters.`,
      `A question mark ends a question, but "Please bring your swimming things" is a request.`,
    ]],
    // Apostrophes
    ['P4-P6', `The little ___ schoolbag was left on the bus, so her mother called the bus company.`, `girl's`, [`girls'`, `girls`, `girl`], [
      `"Girl's" is correct. One girl owns the schoolbag ("her mother"), so we add 's to "girl".`,
      `"Girls'" means the schoolbag belongs to more than one girl, but the sentence says "her mother".`,
      `"Girls" just means more than one girl. It does not show who owns the bag.`,
      `"Girl" on its own does not show ownership.`,
    ]],
    ['P4-P6', `All the ___ bicycles were parked neatly near the school gate.`, `pupils'`, [`pupil's`, `pupils`, `pupil`], [
      `"Pupils'" is correct. Many pupils own the bicycles. The plural already ends in s, so we just add an apostrophe after it.`,
      `"Pupil's" means one pupil owns them, but "All the" tells us there are many.`,
      `"Pupils" means more than one pupil, but it does not show ownership.`,
      `"Pupil" on its own does not show ownership.`,
    ]],
    ['P4-P6', `___ going to rain soon, so bring an umbrella.`, `It's`, [`Its`, `Its'`, `Is`], [
      `"It's" is correct. "It's" is short for "it is": It is going to rain soon.`,
      `"Its" means "belonging to it", like "the dog wagged its tail". "Its going to rain" does not make sense.`,
      `"Its'" is not a real word in English.`,
      `"Is" leaves the sentence without a subject. We need "it" as well: it is.`,
    ]],
    ['P4-P6', `The puppy chased ___ own tail until it was dizzy.`, `its`, [`it's`, `its'`, `it`], [
      `"Its" is correct. The tail belongs to the puppy, and "its" means "belonging to it". It never has an apostrophe.`,
      `"It's" means "it is". "The puppy chased it is own tail" does not make sense.`,
      `"Its'" is not a real word in English.`,
      `"It" on its own does not show that the tail belongs to the puppy.`,
    ]],
    ['P4-P6', `The ___ toilets are on the second floor, next to the art room.`, `children's`, [`childrens'`, `childrens`, `children`], [
      `"Children's" is correct. "Children" is already plural without an s, so we add 's to show the toilets are for them.`,
      `"Childrens'" is not a real word. "Children" never takes an extra s.`,
      `"Childrens" is not a real word.`,
      `"Children" on its own does not show that the toilets are meant for them.`,
    ]],
    ['P4-P6', `___ the boy who won the spelling bee last week?`, `Who's`, [`Whose`, `Whos`, `Whom`], [
      `"Who's" is correct. "Who's" is short for "who is": Who is the boy who won?`,
      `"Whose" asks who owns something, like "Whose bag is this?"`,
      `"Whos" is not a real word. It needs an apostrophe for the missing letter.`,
      `"Whom" has no verb, so "Whom the boy who won" is not a full question. We need "Who is".`,
    ]],
    ['P4-P6', `My cousins ___ coming to the party because they are down with a fever.`, `aren't`, [`arent'`, `are'nt`, `arent`], [
      `"Aren't" is correct. It is short for "are not", and the apostrophe goes where the letter o is missing.`,
      `"Arent'" puts the apostrophe at the end, but the missing letter is the o in "not".`,
      `"Are'nt" puts the apostrophe in the wrong place. It goes where the o was taken out.`,
      `"Arent" leaves out the apostrophe, which shows that a letter is missing.`,
    ]],
    ['P4-P6', `The ___ shoes were lined up neatly outside the classroom door.`, `teachers'`, [`teacher's'`, `teachers's`, `teacher'`], [
      `"Teachers'" is correct. Many teachers own the shoes, so we put the apostrophe after the plural s.`,
      `"Teacher's'" has two apostrophes, which is never right.`,
      `"Teachers's" adds an extra s. A plural that ends in s takes only the apostrophe.`,
      `"Teacher'" puts the apostrophe after the r, but there is no missing letter there.`,
    ]],
  ],

  nounClauses: [
    ['P5-P6', `I cannot remember ___ I left my water bottle.`, `where`, [`what`, `that`, `who`], [
      `"Where" is correct. The missing part names a place: where I left my water bottle.`,
      `"What" would need something missing after "left", but "my water bottle" is already there.`,
      `"That" would say I cannot remember a fact, but "I left my water bottle" is not the thing I forgot. The place is.`,
      `"Who" asks about a person. The sentence is about a place.`,
    ]],
    ['P5-P6', `___ you choose to do after school is up to you.`, `What`, [`That`, `Who`, `Whether`], [
      `"What" is correct. "What you choose to do" is a noun clause meaning "the thing you choose to do". It is the subject of "is".`,
      `"That" would need a full idea after it, like "That you are tired is clear". "You choose to do" is missing its object.`,
      `"Who" asks about a person, but the sentence is about an activity.`,
      `"Whether" brings in a yes or no idea, and "you choose to do" is still missing what you choose.`,
    ]],
    ['P5-P6', `The coach told us ___ we had been picked for the team.`, `that`, [`what`, `which`, `who`], [
      `"That" is correct. "That we had been picked for the team" is the news the coach told us. "That" introduces a complete fact.`,
      `"What" would need something missing in the clause, but "we had been picked for the team" is already complete.`,
      `"Which" points back to a noun, but there is no noun for it to describe here.`,
      `"Who" stands for a person, but the sentence already says who was picked: "we".`,
    ]],
    ['P5-P6', `Nobody knows ___ the old clock in the hall stopped working.`, `why`, [`what`, `which`, `whom`], [
      `"Why" is correct. The noun clause gives the reason that nobody knows: why the old clock stopped working.`,
      `"What" would need something missing in the clause, but "the old clock stopped working" is complete.`,
      `"Which" needs a noun to choose from, like "which clock".`,
      `"Whom" stands for a person who receives an action. No person is missing here.`,
    ]],
    ['P5-P6', `I am not sure ___ Grandma will come for dinner tonight.`, `whether`, [`what`, `which`, `who`], [
      `"Whether" is correct. The question has a yes or no answer: will Grandma come or not? "Whether" introduces a yes or no idea.`,
      `"What" would need something missing in the clause, but "Grandma will come for dinner" is complete.`,
      `"Which" needs a noun to choose from.`,
      `"Who" asks about a person, but we already know the person is Grandma.`,
    ]],
    ['P5-P6', `Excuse me, can you tell me where ___?`, `the bus stop is`, [`is the bus stop`, `the bus stop are`, `does the bus stop`], [
      `"The bus stop is" is correct. Inside a bigger question ("can you tell me..."), the hidden question uses statement order: subject first, then verb.`,
      `"Is the bus stop" is the order for a direct question ("Where is the bus stop?"). After "can you tell me where", we switch to statement order.`,
      `"The bus stop are" uses a plural verb for one bus stop.`,
      `"Does the bus stop" turns "stop" into a verb, which changes the meaning, and uses question order.`,
    ]],
    ['P5-P6', `Do you know what time ___?`, `the concert starts`, [`does the concert start`, `the concert start`, `starts the concert`], [
      `"The concert starts" is correct. After "Do you know", the hidden question uses statement order and no "does": what time the concert starts.`,
      `"Does the concert start" is direct question order. After "Do you know", we drop "does" and use statement order.`,
      `"The concert start" is missing the s that a singular subject needs.`,
      `"Starts the concert" puts the verb before the subject, which is the wrong order.`,
    ]],
    ['P5-P6', `The teacher wanted to find out ___ had left the tap running.`, `who`, [`whom`, `which`, `whose`], [
      `"Who" is correct. The missing word is the person who did the action, the subject of "had left".`,
      `"Whom" is for the person who receives an action, not the one who does it.`,
      `"Which" needs a noun to choose from, like "which pupil".`,
      `"Whose" shows ownership and needs a noun after it, like "whose bottle".`,
    ]],
    ['P5-P6', `___ the bridge was built in only six months amazed the visitors.`, `That`, [`What`, `Which`, `Whether`], [
      `"That" is correct. "That the bridge was built in only six months" is a complete fact, and this fact is what amazed the visitors.`,
      `"What" would need something missing in the clause, but "the bridge was built in only six months" is already complete.`,
      `"Which" needs a noun before it to describe. A sentence cannot start this way.`,
      `"Whether" is for a yes or no question, but the bridge really was built in six months. It is a fact.`,
    ]],
    ['P5-P6', `My little brother often wonders ___ the stars stay up in the sky.`, `how`, [`what`, `which`, `whom`], [
      `"How" is correct. He wonders about the way the stars stay up.`,
      `"What" would need something missing in the clause, but "the stars stay up in the sky" is complete.`,
      `"Which" needs a noun to choose from, like "which stars".`,
      `"Whom" is for a person who receives an action. No person is missing.`,
    ]],
    ['P5-P6', `We were amazed by ___ the magician pulled out of his hat.`, `what`, [`that`, `who`, `which`], [
      `"What" is correct. "What the magician pulled out of his hat" means "the thing he pulled out". The thing is missing from the clause, so "what" stands for it.`,
      `"That" introduces a complete fact, but here the thing he pulled out is missing.`,
      `"Who" stands for a person, but people do not come out of a magician's hat.`,
      `"Which" needs a noun before it to describe, like "the rabbit which".`,
    ]],
    ['P5-P6', `The problem is ___ we have run out of glue.`, `that`, [`what`, `which`, `who`], [
      `"That" is correct. "That we have run out of glue" is the full fact that tells us what the problem is.`,
      `"What" would need something missing in the clause, but "we have run out of glue" is complete.`,
      `"Which" needs a noun before it to describe.`,
      `"Who" stands for a person.`,
    ]],
    ['P5-P6', `I have no idea ___ this umbrella belongs to.`, `who`, [`what`, `whose`, `which`], [
      `"Who" is correct. We are asking about the person who owns the umbrella.`,
      `"What" would be about a thing, but umbrellas belong to people.`,
      `"Whose" needs a noun right after it, like "whose umbrella this is".`,
      `"Which" needs a noun to choose from, like "which pupil".`,
    ]],
    ['P5-P6', `Ask the librarian ___ we can borrow more than five books.`, `whether`, [`what`, `that`, `which`], [
      `"Whether" is correct. The question has a yes or no answer: can we or can we not?`,
      `"What" would need something missing in the clause, but "we can borrow more than five books" is complete.`,
      `"That" states a fact. We do not know the answer yet, so we are asking.`,
      `"Which" needs a noun to choose from.`,
    ]],
    ['P5-P6', `The judges will decide ___ wins the first prize.`, `who`, [`whom`, `whose`, `where`], [
      `"Who" is correct. The missing word is the person who wins, the subject of "wins".`,
      `"Whom" is for a person who receives an action, not the one who does it.`,
      `"Whose" needs a noun after it, like "whose poem wins".`,
      `"Where" asks about a place, not a winner.`,
    ]],
    ['P5-P6', `___ he finished the race with a sprained ankle shows how determined he is.`, `That`, [`What`, `Whether`, `Which`], [
      `"That" is correct. "That he finished the race with a sprained ankle" is a complete fact, and the fact shows his determination.`,
      `"What" would need something missing in the clause, but "he finished the race with a sprained ankle" is complete.`,
      `"Whether" is for a yes or no question, but we know he finished. It is a fact.`,
      `"Which" needs a noun before it to describe.`,
    ]],
    ['P5-P6', `Please write down ___ you heard during the talk.`, `what`, [`that`, `which`, `who`], [
      `"What" is correct. "What you heard" means "the things you heard". The thing heard is missing, so "what" stands for it.`,
      `"That" introduces a complete fact, but here the thing you heard is missing.`,
      `"Which" needs a noun before it or after it.`,
      `"Who" stands for a person.`,
    ]],
    ['P5-P6', `I wonder ___ Mum will let us keep the stray kitten.`, `whether`, [`what`, `that`, `which`], [
      `"Whether" is correct. The answer will be yes or no: will Mum let us or not?`,
      `"What" would need something missing in the clause, but "Mum will let us keep the stray kitten" is complete.`,
      `"That" states a fact, but you only "wonder" about things you do not know yet.`,
      `"Which" needs a noun to choose from.`,
    ]],
    ['P5-P6', `My classmate explained ___ she had arrived so late.`, `why`, [`what`, `which`, `whom`], [
      `"Why" is correct. She gave the reason for arriving late.`,
      `"What" would need something missing in the clause, but "she had arrived so late" is complete.`,
      `"Which" needs a noun to choose from.`,
      `"Whom" is for a person who receives an action.`,
    ]],
    ['P5-P6', `The question is ___ we should leave now or wait for the rain to stop.`, `whether`, [`that`, `what`, `which`], [
      `"Whether" is correct. "Whether ... or ..." sets out two choices, and the question is which one to take.`,
      `"That" states one fact, but the sentence gives two choices to decide between.`,
      `"What" would need something missing in the clause.`,
      `"Which" needs a noun to choose from, like "which way".`,
    ]],
    ['P5-P6', `Could you show me how ___ this new camera?`, `to use`, [`use`, `using`, `used`], [
      `"To use" is correct. After "how", we can use "to" + verb to mean "the way to do something": how to use the camera.`,
      `"Use" needs "to" in front of it after "how".`,
      `"Using" is not used straight after "how" in this way.`,
      `"Used" is a past form and does not fit after "how".`,
    ]],
    ['P5-P6', `The detective asked the boy where ___ the night before.`, `he had been`, [`had he been`, `he has been`, `was he`], [
      `"He had been" is correct. In reported questions, we use statement order (subject before verb), and the time moves one step back: "the night before" needs "had been".`,
      `"Had he been" is the order of a direct question. In a reported question, the subject comes first.`,
      `"He has been" does not fit "the night before", which is in the past before the asking.`,
      `"Was he" uses question order. A reported question uses statement order.`,
    ]],
    ['P5-P6', `Everyone was shocked at ___ the storm had done to the village.`, `what`, [`that`, `which`, `how`], [
      `"What" is correct. "What the storm had done" means "the damage the storm had done". The thing done is missing, so "what" stands for it.`,
      `"That" introduces a complete fact, but here the thing done is missing.`,
      `"Which" needs a noun before it to describe.`,
      `"How" talks about the way, but "had done" still needs an object after it.`,
    ]],
    ['P5-P6', `I do not understand ___ he means by that remark.`, `what`, [`that`, `which`, `who`], [
      `"What" is correct. "What he means" stands for the meaning, which is missing from the clause.`,
      `"That" introduces a complete fact, but "he means" is missing what he means.`,
      `"Which" needs a noun before it or after it.`,
      `"Who" stands for a person.`,
    ]],
    ['P5-P6', `Our guide told us ___ the temple was over a hundred years old.`, `that`, [`what`, `which`, `who`], [
      `"That" is correct. "That the temple was over a hundred years old" is the complete fact the guide told us.`,
      `"What" would need something missing in the clause, but the fact is complete.`,
      `"Which" needs a noun before it to describe.`,
      `"Who" stands for a person.`,
    ]],
    ['P5-P6', `Do you know ___ bag this is? It was left under my desk.`, `whose`, [`who`, `who's`, `whom`], [
      `"Whose" is correct. We want to know who owns the bag, and "whose" comes before the thing that is owned.`,
      `"Who" cannot go straight before a noun like "bag".`,
      `"Who's" means "who is". "Who is bag this is" does not make sense.`,
      `"Whom" cannot go straight before a noun like "bag".`,
    ]],
    ['P5-P6', `What is the noun clause in "I hope that it will not rain tomorrow"?`, `that it will not rain tomorrow`, [`I hope`, `it will not`, `rain tomorrow`], [
      `"That it will not rain tomorrow" is correct. This group of words has its own subject and verb, and it answers "hope what?" It does the job of a noun.`,
      `"I hope" is the main clause. The noun clause is what I hope.`,
      `"It will not" leaves out part of the clause. A clause must be complete.`,
      `"Rain tomorrow" is only part of the clause and has no subject.`,
    ]],
    ['P5-P6', `Which part of "What she wrote made everyone laugh." is a noun clause?`, `What she wrote`, [`made everyone laugh`, `everyone laugh`, `she wrote made`], [
      `"What she wrote" is correct. It has a subject (she) and a verb (wrote), and it is the subject of "made". It does the job of a noun.`,
      `"Made everyone laugh" is what happened. It is not a clause with its own subject.`,
      `"Everyone laugh" is only part of the main sentence.`,
      `"She wrote made" mixes words from two different parts of the sentence.`,
    ]],
    ['P5-P6', `Which sentence has a noun clause?`, `I know that she is honest.`, [`The girl who sang is my sister.`, `We stayed home because it rained.`, `The cake on the table is mine.`], [
      `"I know that she is honest." is correct. "That she is honest" answers "know what?", so it does the job of a noun.`,
      `"Who sang" describes the girl, so it is an adjective clause, not a noun clause.`,
      `"Because it rained" tells us why, so it is an adverb clause.`,
      `"On the table" is a phrase with no verb, so it is not a clause at all.`,
    ]],
    ['P5-P6', `___ finishes the puzzle first may choose a prize from the box.`, `Whoever`, [`Whatever`, `Wherever`, `Whenever`], [
      `"Whoever" is correct. It means "any person who", and a person is the one who finishes the puzzle.`,
      `"Whatever" means "any thing that", but a thing cannot finish a puzzle.`,
      `"Wherever" is about any place.`,
      `"Whenever" is about any time.`,
    ]],
    ['P5-P6', `Can you guess how old ___?`, `my grandfather is`, [`is my grandfather`, `my grandfather be`, `does my grandfather`], [
      `"My grandfather is" is correct. After "Can you guess", the hidden question uses statement order: subject first, then verb.`,
      `"Is my grandfather" is direct question order. Inside a bigger question, we use statement order.`,
      `"My grandfather be" uses the wrong form of the verb.`,
      `"Does my grandfather" is question order and is missing a main verb.`,
    ]],
  ],

  quantifiers: [
    ['P5-P6', `Only ___ of the twins wears glasses, so it is easy to tell them apart.`, `one`, [`both`, `each`, `neither`], [
      `"One" is correct. If only one twin wears glasses, you can tell who is who.`,
      `"Both" would mean the twins look the same again. "Wears" is also singular.`,
      `"Each" would mean both twins wear glasses, which would not help to tell them apart.`,
      `"Neither" does not fit after "Only".`,
    ]],
    ['P5-P6', `You may sit on ___ side of the bus, as both sides have empty seats.`, `either`, [`neither`, `every`, `both`], [
      `"Either" is correct. "Either" means one or the other of two, and both sides are free.`,
      `"Neither" means not one and not the other, but both sides have seats.`,
      `"Every" is for groups of three or more. A bus has two sides.`,
      `"Both" needs a plural noun ("both sides"), but the sentence says "side".`,
    ]],
    ['P5-P6', `___ of the two roads leads to the beach, so we must turn back.`, `Neither`, [`Either`, `Both`, `Each`], [
      `"Neither" is correct. "Neither" means not this one and not that one. That is why we must turn back.`,
      `"Either" means one or the other does lead there, so we would not need to turn back.`,
      `"Both" would need "lead", and it would mean we could carry on.`,
      `"Each" would mean every road leads to the beach, so we would not turn back.`,
    ]],
    ['P5-P6', `___ pupil in the class received a certificate at the end of the camp.`, `Every`, [`All`, `Both`, `Few`], [
      `"Every" is correct. "Every" goes with a singular noun ("pupil") and means all of them, one by one.`,
      `"All" needs a plural noun: "All pupils" or "All the pupils".`,
      `"Both" is for exactly two, and needs a plural noun.`,
      `"Few" needs a plural noun: "Few pupils".`,
    ]],
    ['P5-P6', `The twins ___ love durians, but their elder sister cannot stand the smell.`, `both`, [`either`, `every`, `neither`], [
      `"Both" is correct. It means the two of them together, and it fits with the plural verb "love".`,
      `"Either" means one or the other. It cannot come before the verb like this.`,
      `"Every" must go before a singular noun. It cannot stand before a verb.`,
      `"Neither" would mean they do not love durians. It also does not fit before "love" here.`,
    ]],
    ['P5-P6', `___ an exciting match it was! The crowd cheered until the very end.`, `What`, [`How`, `Such`, `So`], [
      `"What" is correct. We use "What a/an + noun" to show strong feeling: What an exciting match!`,
      `"How" goes before an adjective on its own: How exciting the match was!`,
      `"Such" can show strong feeling, but not at the start of an exclamation like this.`,
      `"So" goes before an adjective, not before "an exciting match".`,
    ]],
    ['P5-P6', `It was ___ a long journey that we all fell asleep in the car.`, `such`, [`so`, `what`, `too`], [
      `"Such" is correct. We use "such a/an + adjective + noun ... that" to show a result: such a long journey that we fell asleep.`,
      `"So" goes before an adjective without "a": so long that we fell asleep.`,
      `"What" starts an exclamation. It does not fit in the middle of this sentence.`,
      `"Too" goes before an adjective and does not pair with "that".`,
    ]],
    ['P5-P6', `There is ___ milk left in the carton, so we must buy some more.`, `little`, [`few`, `a few`, `many`], [
      `"Little" is correct. "Milk" cannot be counted, and "little" (without "a") means "not much", which is why we must buy more.`,
      `"Few" is for things we can count, like "few eggs".`,
      `"A few" is for things we can count, and it means "some".`,
      `"Many" is for things we can count.`,
    ]],
    ['P5-P6', `There are ___ seats left at the back, so we can still sit together.`, `a few`, [`few`, `little`, `a little`], [
      `"A few" is correct. "Seats" can be counted, and "a few" means "some", which is why we can still sit together.`,
      `"Few" without "a" means "almost none". That would make it hard to sit together.`,
      `"Little" is for things we cannot count, like water.`,
      `"A little" is for things we cannot count.`,
    ]],
    ['P5-P6', `___ of my three brothers can swim, because they all learned when they were five.`, `All`, [`Both`, `Either`, `Every`], [
      `"All" is correct. "All" is for three or more, and "they all learned" tells us every brother can swim.`,
      `"Both" is for exactly two, but there are three brothers.`,
      `"Either" is for one of two.`,
      `"Every" cannot be followed by "of". We say "every one of" or "each of".`,
    ]],
  ],

  auxiliaries: [
    ['P5-P6', `Mei ___ like spicy food, so she ordered the fish soup instead.`, `doesn't`, [`don't`, `isn't`, `not`], [
      `"Doesn't" is correct. "Mei" is one person, so the negative of "likes" is "doesn't like".`,
      `"Don't" is for I, you, we, they and plural subjects.`,
      `"Isn't" goes with -ing words or describing words, like "isn't eating".`,
      `"Not" on its own needs a helping verb in front of it.`,
    ]],
    ['P5-P6', `___ you finish your science project before the deadline last Friday?`, `Did`, [`Does`, `Were`, `Has`], [
      `"Did" is correct. "Last Friday" is in the past, and "Did" + base verb ("finish") makes a past question.`,
      `"Does" is for the present and goes with he, she or it.`,
      `"Were" needs an -ing word or a describing word after the subject, like "Were you finishing".`,
      `"Has" goes with he, she or it, and needs "finished", not "finish".`,
    ]],
    ['P5-P6', `The bakery ___ open on Sundays, so we bought our bread on Saturday.`, `isn't`, [`doesn't`, `aren't`, `not`], [
      `"Isn't" is correct. "Open" is a describing word here, so it goes with a form of "be": the bakery is not open.`,
      `"Doesn't" needs a verb after it, like "doesn't open".`,
      `"Aren't" is for plural subjects. "The bakery" is one shop.`,
      `"Not" on its own needs "is" before it.`,
    ]],
    ['P5-P6', `"Have you ever been to Malaysia?" "No, I ___."`, `haven't`, [`didn't`, `don't`, `wasn't`], [
      `"Haven't" is correct. A short answer repeats the helping verb from the question: Have you...? No, I haven't.`,
      `"Didn't" answers a "Did you...?" question.`,
      `"Don't" answers a "Do you...?" question.`,
      `"Wasn't" answers a "Were you...?" or "Was I...?" question.`,
    ]],
    ['P5-P6', `"Did the school bus arrive on time this morning?" "Yes, it ___."`, `did`, [`was`, `has`, `does`], [
      `"Did" is correct. A short answer uses the same helping verb as the question: Did...? Yes, it did.`,
      `"Was" answers a "Was it...?" question.`,
      `"Has" answers a "Has it...?" question.`,
      `"Does" is the present, but the question is about this morning, which is past.`,
    ]],
    ['P5-P6', `___ anyone seen my blue pencil case?`, `Has`, [`Have`, `Did`, `Is`], [
      `"Has" is correct. "Anyone" is singular, and "seen" needs "has" or "have": Has anyone seen...?`,
      `"Have" is for plural subjects. "Anyone" is treated as one person.`,
      `"Did" needs the base verb "see", not "seen".`,
      `"Is" does not go with "seen" to make this question.`,
    ]],
    ['P5-P6', `We ___ finished our dinner when the lights suddenly went out.`, `hadn't`, [`didn't`, `haven't`, `weren't`], [
      `"Hadn't" is correct. Dinner was still not done before the lights went out, an earlier past, so we use "had not finished".`,
      `"Didn't" needs the base verb "finish", not "finished".`,
      `"Haven't" is about now, but the story is in the past.`,
      `"Weren't" does not go with "finished" to show this.`,
    ]],
    ['P5-P6', `Why ___ the seeds grow when we kept them in the dark cupboard?`, `didn't`, [`don't`, `weren't`, `hadn't`], [
      `"Didn't" is correct. "Kept" shows this happened in the past, and "didn't" + base verb ("grow") makes a past negative question.`,
      `"Don't" is the present, but "kept" is past.`,
      `"Weren't" needs an -ing word, like "weren't growing".`,
      `"Hadn't" needs "grown", not "grow".`,
    ]],
    ['P5-P6', `Which question is written correctly?`, `Where does your father work?`, [`Where your father works?`, `Where does your father works?`, `Where is your father work?`], [
      `"Where does your father work?" is correct. A question uses question word + does + subject + base verb.`,
      `"Where your father works?" is missing the helping verb "does".`,
      `"Where does your father works?" adds an s to "work". After "does", the verb stays plain.`,
      `"Where is your father work?" mixes "is" with the plain verb "work".`,
    ]],
  ],

  conjunctions: [
    ['P5-P6', `Which of these is a complete sentence?`, `The boy missed the start of the show.`, [`Because the bus was late.`, `After school on Monday.`, `The boy with the red cap.`], [
      `"The boy missed the start of the show." is correct. It has a subject (the boy) and a verb (missed), and it makes sense on its own.`,
      `"Because the bus was late." leaves us asking "what happened?" It needs a main clause.`,
      `"After school on Monday." has no subject and no verb.`,
      `"The boy with the red cap." has a subject but no verb.`,
    ]],
    ['P5-P6', `Which is a compound sentence, with two main clauses joined by "and", "but", "or" or "so"?`, `I wanted to swim, but the pool was closed.`, [`When the pool opened, I swam.`, `The pool near my house is closed.`, `Swimming in the pool.`], [
      `"I wanted to swim, but the pool was closed." is correct. Each half could stand alone, and "but" joins them.`,
      `"When the pool opened" cannot stand alone, so this is a complex sentence.`,
      `"The pool near my house is closed." has only one clause, so it is a simple sentence.`,
      `"Swimming in the pool." has no subject and no full verb.`,
    ]],
    ['P5-P6', `Which is a complex sentence, with a main clause and a clause that starts with a word like "because", "when" or "although"?`, `Although it was late, we kept reading.`, [`We kept reading and laughing.`, `It was late, so we stopped.`, `Late at night.`], [
      `"Although it was late, we kept reading." is correct. "Although it was late" cannot stand alone, and it hangs on the main clause "we kept reading".`,
      `"We kept reading and laughing." has one subject and one clause, so it is a simple sentence.`,
      `"It was late, so we stopped." joins two main clauses with "so", so it is a compound sentence.`,
      `"Late at night." has no subject and no verb.`,
    ]],
    ['P5-P6', `Which word best joins "The fan was broken." and "We felt very hot." into one sentence?`, `so`, [`but`, `or`, `although`], [
      `"So" is correct. The broken fan caused the heat: The fan was broken, so we felt very hot.`,
      `"But" shows a surprise or contrast. Feeling hot is not a surprise when the fan is broken.`,
      `"Or" gives a choice. There is no choice here.`,
      `"Although" shows a contrast, which does not fit cause and result.`,
    ]],
    ['P5-P6', `Which of these sentences gives a command?`, `Please close the door quietly.`, [`The door is closed.`, `Is the door closed?`, `What a heavy door this is!`], [
      `"Please close the door quietly." is correct. It tells someone to do something, so it is a command.`,
      `"The door is closed." tells a fact, so it is a statement.`,
      `"Is the door closed?" asks something, so it is a question.`,
      `"What a heavy door this is!" shows strong feeling, so it is an exclamation.`,
    ]],
    ['P5-P6', `Which of these sentences is an exclamation?`, `How tall you have grown!`, [`How tall are you?`, `You have grown tall.`, `Stand up straight.`], [
      `"How tall you have grown!" is correct. It shows surprise and ends with an exclamation mark.`,
      `"How tall are you?" asks for information, so it is a question.`,
      `"You have grown tall." tells a fact calmly, so it is a statement.`,
      `"Stand up straight." tells someone what to do, so it is a command.`,
    ]],
  ],
};
