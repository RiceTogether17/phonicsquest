# Giri word illustrations

**Segment It** has a Giri-themed teaching card for every word in the
1,072-word Early Reading bank. Giri's existing poses and the same bamboo-trimmed
frame tie the three treatments together:

| Treatment        | Words | What the child sees                                               |
| ---------------- | ----: | ----------------------------------------------------------------- |
| Chibi artwork    |    72 | The reviewed illustration pack, including jam, mat, mop and wig.  |
| Familiar picture |   544 | An existing, faithful icon presented by Giri.                     |
| Context scene    |   456 | Giri, props that set the scene, and an optional example sentence. |

For a word such as **because**, the rain and umbrella establish the setting; the
example (“Giri took an umbrella because it was raining.”) does the teaching.
The scene is not labelled as a literal picture of the word. Children can open
the example or continue segmenting without it. These are teaching aids, not new
picture-only answers.

No changes to word selection, phoneme order, scoring, timings, picture-naming
eligibility or listening-only prompts. The context scenes use existing Giri poses
and lightweight text props, not 456 new image downloads. The context data
lives in a separate chunk, requested by the page only when a card needs a
scene. The service worker includes it in its normal offline preparation.

When adding words without a faithful picture, add a short sentence in
`src/data/giriWordScenes.js` that uses the target word in its intended sense.
Use clearly related props, leave them decorative, and run the card coverage tests.

## Across phonics activities

The shared word prompt now gives Giri's card styling to the sound-position
games, Tap the Sounds, counting, spelling, blending and other phonics rounds.
Modes that already showed a faithful picture still do. When a round depends
on sound or print alone, the target card is face down: neither its image,
sentence nor its accessible label reveals the answer. On the committed
result screen every word uses the full Giri card, including context scenes
for the words that cannot be named from a picture alone.

Name it First, Oral Blend, Odd One Out and Train Carriages reuse the same art
in picture choices without changing candidate pools. Word Sort and guided
worked examples use the Giri card as teaching rather than answer-key art.
