// Direct Node consumers use the bank. Vite inlines this number from the
// same source so the journey bar never downloads the books.
import { STORIES } from './stories.js';

export const STORY_COUNT = STORIES.length;
