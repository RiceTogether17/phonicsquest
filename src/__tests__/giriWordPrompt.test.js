import { beforeEach, describe, expect, it } from 'vitest';
import { renderWordImage } from '../components/phonemeDisplay.js';
import { WORDS } from '../data/words.js';

describe('the shared phonics word prompt', () => {
  const cat = WORDS.find((word) => word.word === 'cat');
  const because = WORDS.find((word) => word.word === 'because');
  let host;
  beforeEach(() => {
    document.body.innerHTML = '<div class="word-image-wrap"><div id="word-emoji"></div></div>';
    host = document.getElementById('word-emoji');
  });

  it('keeps Giri and the picture together without a duplicate accessible name', () => {
    renderWordImage(cat, host, true);
    expect(host.querySelector('.giri-word-card__giri')).not.toBeNull();
    expect(host.querySelector('.phonics-art-tile')).not.toBeNull();
    expect(host.querySelector('[role="img"]').getAttribute('aria-label')).toBe('Picture of cat');
    expect(host.parentElement.hasAttribute('role')).toBe(false);
  });

  it('does not carry a revealed word or image into a concealed prompt', () => {
    renderWordImage(cat, host, true, { reveal: true });
    renderWordImage(cat, host, false);
    expect(host.querySelector('.giri-word-card__picture--hidden')).not.toBeNull();
    expect(host.querySelector('[role="img"], .phonics-art-tile, details')).toBeNull();
    expect(host.textContent).toBe('');
    expect(host.parentElement.querySelector('[aria-label*="cat"]')).toBeNull();
  });

  it('does not supply context in a round that previously had no faithful picture', () => {
    renderWordImage(because, host, true);
    expect(host.querySelector('.giri-word-card__picture--hidden')).not.toBeNull();
    expect(host.querySelector('details')).toBeNull();
  });

  it('lets modes with their own cards omit the shared slot', () => {
    renderWordImage(cat, host, false, { omit: true });
    expect(host.parentElement.style.display).toBe('none');
    expect(host.firstChild).toBeNull();
  });
});
