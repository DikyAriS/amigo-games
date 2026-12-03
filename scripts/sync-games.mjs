#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const gamesRoot = path.join(rootDir, 'games');
const sharedDir = path.join(rootDir, 'shared');
const targetBase = path.join(rootDir, 'public', 'games');

const games = ['game1', 'game2', 'game3', 'game4', 'game5', 'game6', 'game7', 'game8'];
const ifDirtyOnly = process.argv.includes('--if-dirty');

function resolveViteBin(gameDir) {
  const candidates = [
    path.join(rootDir, 'node_modules', '.bin', 'vite'),
    path.join(gameDir, 'node_modules', '.bin', 'vite'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error('Could not find vite binary. Run "npm install" at the repository root first.');
}

function getLatestMtimeMs(targetPath) {
  if (!fs.existsSync(targetPath)) return 0;
  const stat = fs.statSync(targetPath);
  if (!stat.isDirectory()) return stat.mtimeMs;

  let latest = stat.mtimeMs;
  for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist') continue;
    const childMtime = getLatestMtimeMs(path.join(targetPath, entry.name));
    if (childMtime > latest) latest = childMtime;
  }
  return latest;
}

function isGameUpToDate(gameDir, outIndexPath, sharedMtime) {
  if (!fs.existsSync(outIndexPath)) return false;
  const outMtime = fs.statSync(outIndexPath).mtimeMs;
  const sourceMtime = Math.max(
    sharedMtime,
    getLatestMtimeMs(path.join(gameDir, 'src')),
    getLatestMtimeMs(path.join(gameDir, 'index.html')),
    getLatestMtimeMs(path.join(gameDir, 'package.json')),
    getLatestMtimeMs(path.join(gameDir, 'vite.config.ts'))
  );
  return outMtime >= sourceMtime;
}

fs.mkdirSync(targetBase, { recursive: true });
const sharedMtime = getLatestMtimeMs(sharedDir);
let builtCount = 0;

for (const game of games) {
  const gameDir = path.join(gamesRoot, game);
  const outDir = path.join(targetBase, game);
  const outIndex = path.join(outDir, 'index.html');

  if (ifDirtyOnly && isGameUpToDate(gameDir, outIndex, sharedMtime)) {
    continue;
  }

  const viteBin = resolveViteBin(gameDir);
  console.log(`\n[sync-games] Building ${game} with --base=./ ...`);

  execFileSync(viteBin, ['build', '--base=./'], {
    cwd: gameDir,
    stdio: 'inherit',
  });

  const distDir = path.join(gameDir, 'dist');
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  // Copy index.html and assets/ only (MediaPipe /models and /wasm are shared at portal root)
  const indexSrc = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexSrc)) {
    throw new Error(`Missing ${indexSrc}`);
  }
  fs.copyFileSync(indexSrc, outIndex);

  const assetsSrc = path.join(distDir, 'assets');
  if (fs.existsSync(assetsSrc)) {
    fs.cpSync(assetsSrc, path.join(outDir, 'assets'), { recursive: true });
  }

  builtCount += 1;
  console.log(`[sync-games] Synced games/${game} -> public/games/${game}/`);
}

if (ifDirtyOnly && builtCount === 0) {
  console.log('[sync-games] All 8 game bundles are already up to date.');
} else {
  console.log(`\n[sync-games] ${builtCount} game bundle(s) synced cleanly!`);
}
