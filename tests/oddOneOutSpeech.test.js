import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { store } from '../src/modules/store.js';
import { audio } from '../src/modules/audio.js';
import { WORDS, phonemeNotation } from '../src/data/words.js';
import { setupOddOneOut, cleanup } from '../src/modes/oddOneOut.js';

const speak = vi.fn();
const find = (sel) => document.querySelector(sel);
function mount() {
  const els = { onResult: vi.fn() };
  for (const id of [
    'wordEmoji',
    'wordDisplay',
    'modeArea',
    'phonemeRow',
    'modeInstruction',
    'btnCheck',
    'btnSayIt',
    'btnSkip',
  ]) {
    els[id] = document.createElement('div');
    document.body.appendChild(els[id]);
  }
  setupOddOneOut(
    WORDS.find((w) => w.word === 'cat'),
    els,
  );
  return find('[data-correct="true"]');
}
beforeEach(() => {
  vi.useFakeTimers();
  store.reset();
  store.set('teachingAudioEnabled', true);
  speak.mockReset();
  vi.stubGlobal('speechSynthesis', { speak, cancel: vi.fn() });
  vi.stubGlobal('SpeechSynthesisUtterance', class {});
});
afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
it('keeps naming after missing end events and accepts the answer', async () => {
  const card = mount();
  await vi.advanceTimersByTimeAsync(14000);
  expect(speak).toHaveBeenCalledTimes(document.querySelectorAll('.choice-btn').length);
  expect(find('.ooo-audio-note').textContent).toContain('Missed a word');
  card.click();
  expect(find('.vmcq-next-btn')).toBeTruthy();
});
it('allows an answer after help supersedes the first label', async () => {
  const card = mount();
  await vi.advanceTimersByTimeAsync(410);
  audio.cancelSpeech();
  await vi.advanceTimersByTimeAsync(3000);
  expect(speak).not.toHaveBeenCalled();
  card.click();
  expect(find('.vmcq-next-btn')).toBeTruthy();
});
it('lets the child retry a refused utterance and clears the note', async () => {
  speak.mockImplementationOnce((u) => u.onerror()).mockImplementation((u) => u.onend());
  const card = mount();
  find('.ooo-replay').click();
  await vi.advanceTimersByTimeAsync(800);
  expect(speak).toHaveBeenCalledTimes(1);
  expect(find('.ooo-audio-note').hidden).toBe(false);
  find('.ooo-replay').click();
  await vi.advanceTimersByTimeAsync(3000);
  expect(find('.ooo-audio-note').hidden).toBe(true);
  card.click();
  expect(find('.vmcq-next-btn')).toBeTruthy();
});
it.each(['muted', 'missing'])('blocks scoring when speech is %s', (kind) => {
  if (kind === 'muted') store.set('teachingAudioEnabled', false);
  else vi.stubGlobal('speechSynthesis', undefined);
  const card = mount();
  card.click();
  expect(find('.ooo-audio-note').textContent).toContain('Sound unavailable');
  expect(find('.vmcq-next-btn')).toBeNull();
});
it('uses one schwa notation for the shared ending', () => {
  const ending = phonemeNotation('ble', 'sf');
  expect(ending).toEqual(['/b/', '/ə/', '/l/']);
  for (const suffix of ['able', 'ible'])
    expect(phonemeNotation(suffix, 'sf')).toEqual(['/ə/', ...ending]);
});
