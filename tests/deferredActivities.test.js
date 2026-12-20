import { expect, it } from 'vitest';
import { MODES } from '../src/modes/index.js';

it('reads metadata and cleans up without loading any games', () => {
  for (const mode of Object.values(MODES)) {
    expect(mode.ready(), mode.key).toBe(false);
    expect(mode.getCurrentWord()).toBeNull();
    mode.cleanup();
    expect(mode.ready()).toBe(false);
  }
  expect(MODES.blend.recentUnscoredWords()).toEqual([]);
});

it('resolves each registered activity once and exposes the correct lifecycle', async () => {
  for (const mode of Object.values(MODES)) {
    const first = mode.load();
    expect(mode.load()).toBe(first);
    const impl = await first;
    expect(mode.ready(), mode.key).toBe(true);
    expect(typeof impl.cleanup).toBe('function');
    expect(typeof impl.getCurrentWord).toBe('function');
    expect(await mode.load()).toBe(impl);
    expect(mode.getCurrentWord()).toBeNull();
  }
}, 30000);
