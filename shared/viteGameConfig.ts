import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin, type UserConfig } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SHARED_DIR = __dirname;
const ROOT_PUBLIC_DIR = path.join(ROOT_DIR, 'public');

const MIME_TYPES: Record<string, string> = {
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.wasm': 'application/wasm',
  '.task': 'application/octet-stream',
};

function attachMediaPipeMiddleware(
  middlewares: { use: (fn: (req: { url?: string }, res: { setHeader: (k: string, v: string) => void; end: (buf: Buffer) => void }, next: () => void) => void) => void }
) {
  middlewares.use((req, res, next) => {
    const cleanUrl = (req.url ?? '').split('?')[0];
    if (!cleanUrl.startsWith('/models/') && !cleanUrl.startsWith('/wasm/')) {
      next();
      return;
    }

    const relativePath = cleanUrl.replace(/^\/+/, '');
    const candidate = path.resolve(ROOT_PUBLIC_DIR, relativePath);
    if (!candidate.startsWith(ROOT_PUBLIC_DIR) || !fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) {
      next();
      return;
    }

    const ext = path.extname(candidate).toLowerCase();
    res.setHeader('Content-Type', MIME_TYPES[ext] ?? 'application/octet-stream');
    res.end(fs.readFileSync(candidate));
  });
}

function sharedMediaPipePlugin(): Plugin {
  return {
    name: 'agimo-shared-mediapipe-assets',
    configureServer(server) {
      attachMediaPipeMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMediaPipeMiddleware(server.middlewares);
    },
  };
}

/**
 * Creates a uniform Vite config for games in `games/game1..game8` that:
 * - Resolves `@shared` to `/shared`
 * - Serves `/models` and `/wasm` from root `/public` in standalone dev/preview
 * - Keeps production builds clean without duplicating MediaPipe binaries per game
 */
export function createGameViteConfig(port: number): UserConfig {
  const gameName = path.basename(process.cwd()) || String(port);
  return defineConfig({
    cacheDir: path.resolve(ROOT_DIR, 'node_modules', '.vite-games', gameName),
    plugins: [react(), sharedMediaPipePlugin()],
    resolve: {
      alias: {
        '@shared': SHARED_DIR,
      },
    },
    server: {
      host: '127.0.0.1',
      port,
      fs: {
        allow: [ROOT_DIR],
      },
    },
    optimizeDeps: {
      exclude: ['@mediapipe/tasks-vision'],
    },
  });
}
