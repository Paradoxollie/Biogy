import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const frontend = fileURLToPath(new URL('../', import.meta.url));

// Lecture seule du catalogue et des ressources pour les outils Node.
// Le serveur Vite travaille en mémoire, sans port réseau ni fichier .env.
export async function readLessonData(read, root = frontend) {
  const server = await createServer({
    root, configFile: false, envDir: false, appType: 'custom',
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    return await read(name => server.ssrLoadModule('/src/data/' + name + '.js'));
  } finally {
    await server.close();
  }
}
