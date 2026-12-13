// Ashen Lantern Road hand-in (Node 22, standard library only).
// Copies the playable game (game/) and its screenshots (screenshots/) into the output folder and
// writes dossier.json, the summary the judge reads, with the kit's vendored make.fun library.
// The output folder is /output in the grader; outside it, set MAKEFUN_OUTPUT_DIR:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play the game itself with `node serve.ts` and open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's limits for this bounty: 160 KiB of source text in the dossier, 3-4 screenshots of
// at most 256 KiB each, and game/ within 993 entries and 48 MiB.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyInto(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outDir, name);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

/** Lists what the hand-in holds, so a refused dossier can be read against the caps above. */
function describeHandIn(): string[] {
  const lines: string[] = [];
  let files = 0;
  let bytes = 0;
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      files++;
      if (entry.isDirectory()) walk(path);
      else bytes += statSync(path).size;
    }
  };
  walk(join(outDir, 'game'));
  lines.push(`game/: ${files} entries, ${bytes} bytes (caps ${CAPS.game_max_files} entries, ${CAPS.game_max_bytes} bytes)`);
  for (const shot of readdirSync(join(outDir, 'screenshots')).sort()) {
    const size = statSync(join(outDir, 'screenshots', shot)).size;
    lines.push(`screenshots/${shot}: ${size} bytes${size > (CAPS.screenshots?.max_bytes ?? Infinity) ? ' (over the cap)' : ''}`);
  }
  return lines;
}

mkdirSync(outDir, { recursive: true });
copyInto('game');
copyInto('screenshots');

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, CAPS));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: dossier.json was not written: ${err.message}`);
  for (const line of describeHandIn()) console.error(`  ${line}`);
  process.exitCode = 1;
}
