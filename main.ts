// Lentera Terakhir Kampung Senja — make.fun entry program (Node 22, stdlib only).
// The game is this directory's game/ folder: plain static files a desktop
// browser loads offline (game/index.html and its ES modules, no library, no
// network request). This program hands it in: it copies game/ and
// screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads, with the vendored
// make.fun library.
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

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files in game/ or 48 MiB of game files in all,
// or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  // Fail fast with a readable line when a screenshot is missing, instead of
  // letting buildDossier report it as a dossier refusal.
  for (const name of ['1-start.jpg', '2-play.jpg', '3-end.jpg']) {
    if (!existsSync(join(here, 'screenshots', name))) {
      console.error(`main.ts: screenshots/${name} is missing — take it before handing in`);
      process.exitCode = 1;
      process.exit(1);
    }
  }
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  const shots = ['1-start.jpg', '2-play.jpg', '3-end.jpg']
    .map((name) => {
      const path = join(out, 'screenshots', name);
      return existsSync(path) ? `${name} (${statSync(path).size} bytes)` : `${name} (missing)`;
    })
    .join(', ');
  console.log(`dossier written to ${join(out, 'dossier.json')} (${statSync(join(out, 'dossier.json')).size} bytes)`);
  console.log(`screenshots: ${shots}`);
  // Count the handed-in game files so a missing file is noticed here, not at the gate.
  const gameFiles = (function count(dir) {
    let n = 0;
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      n += e.isDirectory() ? count(join(dir, e.name)) : 1;
    }
    return n;
  })(join(out, 'game'));
  console.log(`game files: ${gameFiles}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
