import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { searchIndexPlugin } from './searchIndexPlugin.mjs';
import { revisionPacksPlugin } from './scripts/revisionPacks.mjs';

export default defineConfig({
  plugins: [react(), searchIndexPlugin(), revisionPacksPlugin(), {
    name: 'biogy-revision',
    transformIndexHtml() {
      const sha = process.env.VERCEL_GIT_COMMIT_SHA || process.env.COMMIT_REF;
      if (/^[a-f0-9]{40}$/i.test(sha)) return [{ tag: 'meta', attrs: { name: 'biogy-revision', content: sha } }];
    },
  }],
  envPrefix: ['VITE_', 'REACT_APP_'],
  build: {
    outDir: 'build', target: 'es2020',
    // Conserver une leçon par fichier. Éviter en revanche un aller-retour
    // par icône, URL d’image ou petit composant d’étude partagé.
    rolldownOptions: {
      output: {
        codeSplitting: {
          includeDependenciesRecursively: false,
          groups: [
            { name: 'icons', test: /[\\/]lucide-react[\\/]/, minShareCount: 2 },
            { name: 'image-urls', test: /\.(webp|svg|jpe?g|png)$/, minShareCount: 2 },
            { name: 'study-data', test: /[\\/]data[\\/](?:premiere[\\/])?(biobioLessons|learningPathIndex|questionTypes|courseIndex|workshopIndex|progressSummary|practicePlan|searchMatch|searchText|stlCurriculum|lessonRegistry)\.m?js$/ },
            { name: 'study-ui', test: /[\\/](RichText|SyncStatus|TableViewport|QuizCorrection|CompletedStep|sessionUpdate)\.jsx?$/ },
            { name: 'quiz', test: /[\\/](QuizSession|revisionQuestions)\.jsx?$/ },
          ],
        },
      },
    },
  },
  server: {
    fs: { allow: ['./', fileURLToPath(new URL('../backend/learning', import.meta.url))] },
    strictPort: true,
    proxy: {
      '/api': 'http://127.0.0.1:5000',
      '/.netlify/functions': { target: 'https://biogy.netlify.app', changeOrigin: true },
    },
  },
  test: { environment: 'node', include: ['src/**/*.test.js'] },
});
