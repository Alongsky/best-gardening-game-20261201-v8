// main.ts — Sunny Patch v8 entrypoint: copies game/ and screenshots/ from
// this repository to the output directory and writes /output/dossier.json
// with buildDossier from vendor/makefun-game.ts.
//
// The output directory itself is never removed: only its contents are
// emptied in place, because the grader runs with a read-only parent and
// deleting the directory fails (EACCES). Outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output.

import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const repoRoot = resolve(import.meta.dirname ?? '.');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function emptyDirInPlace(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function main(): void {
  emptyDirInPlace(outDir);
  cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);
}

main();
