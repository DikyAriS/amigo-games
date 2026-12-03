#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const targetBase = path.join(rootDir, 'public', 'games');

const games = ['game1', 'game2', 'game3', 'game4', 'game5', 'game6', 'game7', 'game8'];

fs.mkdirSync(targetBase, { recursive: true });

for (const game of games) {
  const gameDir = path.join(rootDir, game);
  const viteBin = path.join(gameDir, 'node_modules', '.bin', 'vite');
  console.log(`\n[sync-games] Building ${game} with --base=./ ...`);

  execFileSync(viteBin, ['build', '--base=./'], {
    cwd: gameDir,
    stdio: 'inherit',
  });

  const distDir = path.join(gameDir, 'dist');
  const outDir = path.join(targetBase, game);
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  // Copy index.html and assets/ only (MediaPipe /models and /wasm are shared at portal root)
  const indexSrc = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexSrc)) {
    throw new Error(`Missing ${indexSrc}`);
  }
  fs.copyFileSync(indexSrc, path.join(outDir, 'index.html'));

  const assetsSrc = path.join(distDir, 'assets');
  if (fs.existsSync(assetsSrc)) {
    fs.cpSync(assetsSrc, path.join(outDir, 'assets'), { recursive: true });
  }

  console.log(`[sync-games] Synced ${game} -> public/games/${game}/`);
}

console.log('\n[sync-games] All 8 games built & synced cleanly!');
