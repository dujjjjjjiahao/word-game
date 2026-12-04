// LINKWORD hand-in: copy the game and its screenshots into the output
// directory, then write the dossier the house library computes from them.
// Runs under Node 22 with no install and no network: standard library only.
import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The repository root is the directory this program lives in.
const repoRoot = dirname(fileURLToPath(import.meta.url));

// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The dossier caps are the bounty's own gate caps, so a program that passes
// here hands in exactly what the scorer would accept.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

function fail(message) {
  console.error(`LINKWORD hand-in refused: ${message}`);
  process.exit(1);
}

// Give every directory under path write permission, so its contents can be
// unlinked. Files keep their mode: unlinking a file needs write permission
// on its parent directory only.
function makeDirsWritable(path) {
  const st = statSync(path);
  if (st.isDirectory()) {
    chmodSync(path, 0o755);
    for (const entry of readdirSync(path)) {
      makeDirsWritable(join(path, entry));
    }
  }
}

function main() {
  const gameDir = join(repoRoot, 'game');
  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(gameDir)) fail('game/ is missing from the repository');
  if (!existsSync(shotsDir)) fail('screenshots/ is missing from the repository');

  // A clean output directory, then the game and its screenshots inside it.
  // The output directory itself is a mount point the grader owns: never
  // remove, rename, recreate or chmod it — clear only the entries inside it.
  // Entries copied from the read-only repository are read-only too, so make
  // their directories writable first, or the removal below cannot unlink
  // the files inside them.
  mkdirSync(outDir, { recursive: true });
  for (const entry of readdirSync(outDir)) {
    const target = join(outDir, entry);
    makeDirsWritable(target);
    rmSync(target, { recursive: true, force: true });
  }
  cpSync(gameDir, join(outDir, 'game'), { recursive: true });
  cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

  // The copies keep the repository's read-only mode (0555): readable and
  // enterable by everyone, which is what the grader requires — but make the
  // two top-level directories plainly 0755, the mode its rules name.
  chmodSync(join(outDir, 'game'), 0o755);
  chmodSync(join(outDir, 'screenshots'), 0o755);

  // The dossier is whatever buildDossier writes from those two directories,
  // byte for byte: the scorer runs the same library and compares.
  const dossier = buildDossier(outDir, DOSSIER_CAPS);
  const dossierPath = join(outDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  // The file's mode comes from the process umask, which the grader may set
  // more restrictively: make it readable by any user before exiting.
  chmodSync(dossierPath, 0o644);
  console.log(`LINKWORD handed in: dossier.json is ${dossier.length} bytes`);
}

main();
