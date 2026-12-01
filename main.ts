// Kebun Pusaka — entrypoint (Node 22, standard library only).
// Menyalin game/ dan screenshots/ dari samping file ini ke /output lalu
// menulis /output/dossier.json memakai library make.fun yang di-vendor.
// Di luar container grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync, readdirSync, lstatSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Salin game statis + screenshot ke direktori keluaran.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Batas yang dipakai scorer: teks dossier 160 KiB, maks 4 screenshot @256 KiB,
// game/ maks 993 entri / 48 MiB, path maks 1000 byte.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  const shotCount = existsSync(join(out, 'screenshots')) ? readdirSync(join(out, 'screenshots')).length : 0;
  console.log(`Kebun Pusaka: dossier ditulis ke ${join(out, 'dossier.json')} (${shotCount} screenshot)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: dossier ditolak — ${err.message}`);
  console.error(listProblems(out));
  process.exitCode = 1;
}

// Ringkasan masalah yang bisa dibaca manusia bila buildDossier menolak:
// hitung entri game/, total byte, dan periksa tiap screenshot.
function listProblems(dir) {
  const lines = [];
  const gameDir = join(dir, 'game');
  let entries = 0;
  let bytes = 0;
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      entries += 1;
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile()) bytes += lstatSync(p).size;
      else lines.push(`  game memuat entri bukan file biasa: ${p}`);
    }
  };
  try { walk(gameDir); } catch { lines.push('  game/ tidak bisa dibaca'); }
  lines.push(`  game/: ${entries} entri, ${bytes} byte`);
  const shotsDir = join(dir, 'screenshots');
  try {
    for (const e of readdirSync(shotsDir, { withFileTypes: true })) {
      if (!e.isFile() || e.name.startsWith('.')) continue;
      lines.push(`  screenshots/${e.name}: ${lstatSync(join(shotsDir, e.name)).size} byte`);
    }
  } catch { lines.push('  screenshots/ tidak bisa dibaca'); }
  return ['main.ts: pemeriksaan lokal:'].concat(lines).join('\n');
}
