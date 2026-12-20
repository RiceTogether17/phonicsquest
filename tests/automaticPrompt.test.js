import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { audio } from '../src/modules/audio.js';
import { store } from '../src/modules/store.js';

const heard = [];
beforeEach(() => {
  vi.useFakeTimers();
  store.reset();
  store.set('teachingAudioEnabled', true);
  heard.length = 0;
  vi.stubGlobal(
    'SpeechSynthesisUtterance',
    class {
      constructor(text) {
        this.text = text;
      }
    },
  );
  vi.stubGlobal('speechSynthesis', {
    cancel() {},
    speak(utterance) {
      heard.push(utterance.text);
      utterance.onend();
    },
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it.each([
  [100, []],
  [600, ['cat']],
])('gives help priority at %i ms', async (ms, before) => {
  const gate = audio.waitForWordAudio('cat');
  await vi.advanceTimersByTimeAsync(ms);
  const help = audio.speakText('Listen to the word.');
  await vi.advanceTimersByTimeAsync(4000);
  await Promise.all([gate, help]);
  expect(heard).toEqual([...before, 'Listen to the word.']);
});
it('speaks the target twice if the child lets it play', async () => {
  const gate = audio.waitForWordAudio('cat');
  await vi.advanceTimersByTimeAsync(4000);
  await gate;
  expect(heard).toEqual(['cat', 'cat']);
});
