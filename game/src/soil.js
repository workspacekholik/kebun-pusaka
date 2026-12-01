// Kebun Pusaka — soil.js
// Kelembapan tanah per petak (0–3) yang terbawa antar hari — inti kriteria 2.
// Siram +1; Kemarau mengeringkan −1/hari, Hujan menambah +1/hari; kompos
// menahan air (pengeringan separuh). Kering 2 hari -> layu, 4 hari -> mati.

import { WATER } from './config.js';

export function newPlot(col, row, isPaddy) {
  return {
    col, row, paddy: isPaddy,
    tilled: false, crop: null, age: 0,
    water: isPaddy ? 3 : 0, // sawah selalu tergenang
    compost: false, wiltDays: 0, wilted: false, dead: false,
    pest: false, memedi: false, sprinkler: false, giant: false,
  };
}

// Siram satu petak: +1 air (maks 3). Petak sawah selalu penuh.
export function waterPlot(plot) {
  if (plot.paddy) { plot.water = WATER.max; return true; }
  if (!plot.tilled) return false;
  plot.water = Math.min(WATER.max, plot.water + 1);
  return true;
}

// Cangkul: membuka petak. Petak sawah sudah "terbuka" sejak awal.
export function hoePlot(plot) {
  if (plot.tilled) return false;
  plot.tilled = true;
  if (plot.paddy) plot.water = WATER.max;
  return true;
}

export function applyCompost(plot) {
  if (!plot.tilled || plot.compost || !plot.crop) return false;
  plot.compost = true;
  return true;
}

// Satu malam berlalu untuk satu petak. Mengembalikan catatan kejadian.
// Urutan penting: tanaman tumbuh dulu dari air yang diterimanya hari itu,
// baru air menguap — seperti Stardew: tanah yang disiram hari ini pasti
// menumbuhkan tanaman semalam.
export function overnightPlot(plot, season, raining) {
  const notes = [];
  if (plot.sprinkler && plot.tilled) plot.water = WATER.max;
  if (raining && plot.tilled) plot.water = WATER.max;
  if (plot.paddy) {
    plot.water = WATER.max;
  } else if (plot.tilled) {
    if (season === 'hujan' && !raining) plot.water = Math.min(WATER.max, plot.water + 1);
  }
  if (plot.crop && !plot.dead) {
    if (plot.water > 0) {
      plot.age += 1;
      plot.wiltDays = 0;
      plot.wilted = false;
    } else {
      plot.wiltDays += 1;
      // Singkong tahan kering: ambang layu & mati dua kali lipat.
      const wiltAt = plot._droughtProof ? WATER.dryWiltDays * 2 : WATER.dryWiltDays;
      const dieAt = plot._droughtProof ? WATER.dryDeathDays * 2 : WATER.dryDeathDays;
      if (plot.wiltDays >= wiltAt) plot.wilted = true;
      if (plot.wiltDays >= dieAt) {
        plot.dead = true;
        notes.push('mati');
      } else if (plot.wilted) {
        notes.push('layu');
      }
    }
  }
  // Penguapan setelah tumbuh: Kemarau −1/hari; kompos menahan air
  // (hanya mengering tiap malam kedua).
  if (!plot.paddy && plot.tilled) {
    if (season === 'kemarau') {
      const holds = plot.compost && plot._compostHold;
      if (!holds) plot.water = Math.max(0, plot.water - 1);
      if (plot.compost) plot._compostHold = !plot._compostHold;
    }
  }
  return notes;
}

// Warna tanah dari kelembapan: basah gelap mengkilap, kering pucat retak.
export function soilColor(plot) {
  if (plot.paddy) return '#6e4a26';
  if (!plot.tilled) return '#9db36a';
  if (plot.water >= 3) return '#5d3a1e';
  if (plot.water === 2) return '#7a4e28';
  if (plot.water === 1) return '#a87c46';
  return '#d9b380';
}

export function soilLabel(plot) {
  if (!plot.tilled) return 'belum dicangkul';
  if (plot.paddy) return 'sawah tergenang';
  return ['kering', 'lembap', 'basah', 'sangat basah'][plot.water];
}
