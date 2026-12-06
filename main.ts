// Ember & the Last Lantern — entrypoint (Node 24, standard library only).
// The game is this directory's game/ folder: plain static files a desktop
// browser loads offline (game/index.html and its ES modules, no library and
// no network request). This program hands it in: it copies game/ and
// screenshots/ from beside this file to /output and writes /output/dossier.json,
// the summary the judge reads, with the vendored make.fun library.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// --- build summary: what this entry hands in ---------------------------------
// (Printed on every run so a local run shows the same numbers the grader sees.)
const ENTRY_NAME = 'Ember & the Last Lantern';
const ENTRY_SLUG = 'best-point-and-click-game-20261206-2000';

function countTree(dir) {
  let files = 0;
  let bytes = 0;
  const stack = [dir];
  while (stack.length > 0) {
    const d = stack.pop();
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) stack.push(p);
      else if (e.isFile()) {
        files += 1;
        bytes += statSync(p).size;
      }
    }
  }
  return { files, bytes };
}

// --- copy the entry into /output ----------------------------------------------
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of
// game files, in all, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; say so plainly and exit 1.
  // A local run is where this is read, before anything is submitted.
  console.error(`main.ts: no dossier.json written for ${ENTRY_SLUG}: ${err.message}`);
  process.exitCode = 1;
}

if (!process.exitCode) {
  const game = countTree(join(out, 'game'));
  const shots = existsSync(join(out, 'screenshots')) ? countTree(join(out, 'screenshots')) : { files: 0, bytes: 0 };
  const dossierBytes = statSync(join(out, 'dossier.json')).size;
  console.log(`${ENTRY_NAME} (${ENTRY_SLUG})`);
  console.log(`  game/: ${game.files} files, ${game.bytes} bytes`);
  console.log(`  screenshots/: ${shots.files} files, ${shots.bytes} bytes`);
  console.log(`  dossier.json: ${dossierBytes} bytes`);
}
