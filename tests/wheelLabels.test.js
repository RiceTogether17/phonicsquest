/**
 * Spin wheel labels: readable the right way up, and clear of the SPIN button.
 */
import { describe, it, expect, beforeAll } from 'vitest';

let wheel;

beforeAll(async () => {
  // wheel.js pulls in audio.js, which touches speechSynthesis at import time.
  const synth = {
    getVoices: () => [],
    addEventListener: () => {},
    cancel: () => {},
    speak: () => {},
  };
  globalThis.speechSynthesis = globalThis.speechSynthesis || synth;
  if (globalThis.window) window.speechSynthesis = window.speechSynthesis || synth;
  wheel = await import('../src/components/wheel.js');
});

describe('spin wheel labels', () => {
  it('start outside the SPIN button', () => {
    expect(wheel.LABEL_START).toBeGreaterThan(wheel.SPIN_BUTTON_RADIUS);
  });

  it('turn round only when they point into the left half', () => {
    expect(wheel.labelIsFlipped(0, 0)).toBe(false); // pointing right
    expect(wheel.labelIsFlipped(0, Math.PI)).toBe(true); // pointing left
    expect(wheel.labelIsFlipped(0, Math.PI / 3)).toBe(false);
    expect(wheel.labelIsFlipped(0, (2 * Math.PI) / 3)).toBe(true);
  });

  it('follow the wheel as it spins, so no label is ever left upside down', () => {
    const segments = 10;
    const seg = (Math.PI * 2) / segments;
    for (let turn = 0; turn < 24; turn++) {
      const wheelAngle = (turn * Math.PI) / 12;
      for (let i = 0; i < segments; i++) {
        const mid = i * seg + seg / 2;
        // After the flip, the text's reading direction points right (or
        // straight up or down), never to the left.
        const flipped = wheel.labelIsFlipped(wheelAngle, mid);
        const readingDir = Math.cos(wheelAngle + mid + (flipped ? Math.PI : 0));
        expect(readingDir).toBeGreaterThanOrEqual(-1e-9);
      }
    }
  });
});
