import { defineConfig } from 'vite';
import { STORY_COUNT } from './src/data/storyCount.js';
import { basePath } from './scripts/base-path.mjs';

export default defineConfig({
  // '/phonicsquest/' for GitHub Pages; set BASE_PATH to host anywhere else.
  base: basePath(),
  plugins: [
    {
      name: 'story-count',
      apply: 'build',
      load(id) {
        if (id.endsWith('/src/data/storyCount.js'))
          return `export const STORY_COUNT = ${STORY_COUNT};`;
      },
    },
  ],
  build: {
    outDir: 'docs',
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        manualChunks: {
          gsap: ['gsap'],
          chartjs: ['chart.js'],
          // The extra grammar MCQ rows would push the grammar bank's chunk
          // past the lazy-chunk budget, so they get a chunk of their own.
          // It is only fetched alongside the grammar bank.
          grammarMcqExtra: [
            './src/data/grammarMcqExtra/index.js',
            './src/data/grammarMcqExtra/early.js',
            './src/data/grammarMcqExtra/middle.js',
            './src/data/grammarMcqExtra/upper.js',
            './src/data/grammarMcqExtra/units.js',
          ],
          // Same for the extra vocabulary MCQ rows.
          vocabMcqExtra: [
            './src/data/vocabMcqExtra/index.js',
            './src/data/vocabMcqExtra/lower.js',
            './src/data/vocabMcqExtra/upperWords.js',
            './src/data/vocabMcqExtra/upperThemes.js',
            './src/data/vocabMcqExtra/upperTopics.js',
          ],
        },
      },
    },
  },
  server: {
    port: 3000,
    open: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    exclude: ['**/node_modules/**', '**/.claude/worktrees/**', 'e2e/**'],
  },
});
