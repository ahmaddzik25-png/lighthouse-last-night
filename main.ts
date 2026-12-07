// The hand-in program for "The Lighthouse Keeper's Last Night".
// One job: copy game/ and screenshots/ into the output directory and
// write the dossier there, with buildDossier from the kit's library.
// It runs twice and writes the same bytes both times: it first clears
// the three things it owns, then writes them again from the repository.

import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUT_DIR =
  process.env.MAKEFUN_OUTPUT_DIR || process.env.OUTPUT_DIR || '/output';

/** The three things this program owns inside the output directory. */
const OWNED = ['game', 'screenshots', 'dossier.json'];

function main(): void {
  mkdirSync(OUT_DIR, { recursive: true });
  for (const name of OWNED) {
    const target = join(OUT_DIR, name);
    if (existsSync(target)) rmSync(target, { recursive: true, force: true });
  }
  cpSync(join(REPO_ROOT, 'game'), join(OUT_DIR, 'game'), { recursive: true });
  cpSync(join(REPO_ROOT, 'screenshots'), join(OUT_DIR, 'screenshots'), {
    recursive: true,
  });
  const dossier = buildDossier(OUT_DIR, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(OUT_DIR, 'dossier.json'), dossier);
  // Self-check: build the dossier again from what was handed in and
  // refuse to report success unless it matches byte for byte, so a
  // broken hand-in fails here instead of at the gate.
  const again = buildDossier(OUT_DIR, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  if (!Buffer.from(dossier).equals(Buffer.from(again))) {
    throw new Error('dossier self-check failed: second build differs');
  }
  console.log(`handed in ${dossier.length} bytes of dossier to ${OUT_DIR}`);
}

main();
