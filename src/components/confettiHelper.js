/**
 * PhonicsQuest – Confetti Celebrations
 * Thin wrapper around canvas-confetti for different celebration moments.
 *
 * The confetti library loads on the first celebration, not at app start:
 * it is decoration, and the start-up bundle is kept small for low-end
 * school tablets. Offline, the service worker already holds the chunk.
 */

import { prefersReducedMotion } from '../utils/motion.js';

const canvas = () => document.getElementById('confetti-canvas');

let library = null;

/**
 * Run `burst` with a confetti cannon on the page's canvas, once the library
 * has loaded. Does nothing under reduced motion or without the canvas.
 * @param {(fire: (opts: object) => void) => void} burst
 */
function withConfetti(burst) {
  if (prefersReducedMotion()) return;
  const c = canvas();
  if (!c) return;
  library ??= import('canvas-confetti').then((m) => m.default);
  library
    .then((confetti) => burst(confetti.create(c, { resize: true, useWorker: true })))
    .catch(() => {
      // A missed burst is harmless; let the next celebration try again.
      library = null;
    });
}

/** Big celebration for correct answers */
export function celebrateCorrect() {
  withConfetti((myConfetti) =>
    myConfetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#6c63ff', '#ff6b8a', '#22c55e', '#f59e0b', '#3b82f6'],
      shapes: ['circle', 'square'],
      gravity: 1.2,
      scalar: 0.9,
    }),
  );
}

/** Huge celebration for level-ups */
export function celebrateLevelUp() {
  withConfetti((myConfetti) => {
    const duration = 2000;
    const end = Date.now() + duration;

    const frame = () => {
      myConfetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#6c63ff', '#ff6b8a', '#f59e0b'],
      });
      myConfetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#22c55e', '#3b82f6', '#a855f7'],
      });

      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  });
}

/** Stars/sparkles for streak milestones */
export function celebrateStreak() {
  withConfetti((myConfetti) =>
    myConfetti({
      particleCount: 30,
      spread: 360,
      ticks: 60,
      origin: { x: 0.5, y: 0.5 },
      colors: ['#f59e0b', '#fbbf24', '#fde68a'],
      shapes: ['star'],
      gravity: 0.6,
      scalar: 1.2,
    }),
  );
}

/** Daily goal celebration */
export function celebrateDailyGoal() {
  withConfetti((myConfetti) => {
    // Fireworks from bottom
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        myConfetti({
          particleCount: 40,
          startVelocity: 30,
          spread: 360,
          origin: { x: 0.2 + Math.random() * 0.6, y: 0.9 },
          colors: ['#6c63ff', '#ff6b8a', '#22c55e', '#f59e0b'],
          gravity: 0.8,
        });
      }, i * 400);
    }
  });
}
