// main.ts — Kebun Embun (Node 22, standard library only).
// Menyerahkan game: menyalin game/ dan screenshots/ dari samping file ini
// ke /output (atau MAKEFUN_OUTPUT_DIR di luar grader) lalu menulis
// /output/dossier.json lewat buildDossier dari vendor/makefun-game.ts.
// Program ini tidak pernah menghapus direktori output itu sendiri: ia hanya
// membersihkan isi di dalamnya sebelum menyalin, agar dua jalan menghasilkan
// byte yang sama persis.
//
// Jalankan lokal: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Bersihkan isi direktori output (bukan direktorinya) supaya jalan kedua
// tidak mewarisi file usang dari jalan pertama.
mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}

cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
} else {
  mkdirSync(join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log('Kebun Embun: dossier.json ditulis.');
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: dossier ditolak: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
