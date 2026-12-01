// Kebun Pusaka — crops.js
// Tabel 8 tanaman lokal Nusantara. Setiap tanaman punya jadwal panen sendiri
// (2–12 hari), musimnya, harga benih/jual, dan siluet yang berbeda supaya
// dikenali dari bentuknya di screenshot kecil, bukan dari label.
// Tahap tumbuh: 0 kecambah, 1 muda, 2 dewasa, 3 berbuah (siap panen).

export const CROPS = {
  kangkung: {
    id: 'kangkung', name: 'Kangkung', days: 2, seedPrice: 10, sellPrice: 28,
    regrow: 0, seasons: ['kemarau', 'hujan'], paddyOk: true, giant: false,
    leaf: '#3f9e4d', fruit: '#57b25e', desc: 'Paling cepat panen, 2 hari.',
  },
  cabai: {
    id: 'cabai', name: 'Cabai', days: 3, seedPrice: 15, sellPrice: 55,
    regrow: 2, seasons: ['kemarau', 'hujan'], paddyOk: false, giant: false,
    leaf: '#2e7d32', fruit: '#d92626', desc: 'Berbuah ulang tiap 2 hari.',
  },
  tomat: {
    id: 'tomat', name: 'Tomat', days: 5, seedPrice: 25, sellPrice: 95,
    regrow: 3, seasons: ['kemarau', 'hujan'], paddyOk: false, giant: false,
    leaf: '#2f7a33', fruit: '#e8542f', desc: 'Berbuah ulang tiap 3 hari.',
  },
  jagung: {
    id: 'jagung', name: 'Jagung', days: 7, seedPrice: 40, sellPrice: 170,
    regrow: 0, seasons: ['kemarau', 'hujan'], paddyOk: false, giant: false,
    leaf: '#4c9a2a', fruit: '#f2c230', desc: 'Menjulang tinggi, mudah dikenali.',
  },
  padi: {
    id: 'padi', name: 'Padi', days: 8, seedPrice: 35, sellPrice: 160,
    regrow: 0, seasons: ['kemarau', 'hujan'], paddyOk: true, paddyOnly: true, giant: false,
    leaf: '#7fb069', fruit: '#e8c96a', desc: 'Hanya tumbuh di petak sawah tergenang.',
  },
  singkong: {
    id: 'singkong', name: 'Singkong', days: 10, seedPrice: 50, sellPrice: 240,
    regrow: 0, seasons: ['kemarau', 'hujan'], paddyOk: false, giant: false,
    leaf: '#3a7d44', fruit: '#8a5a2b', desc: 'Tahan kering — andalan Kemarau.',
    droughtProof: true,
  },
  melon: {
    id: 'melon', name: 'Melon', days: 9, seedPrice: 70, sellPrice: 320,
    regrow: 0, seasons: ['kemarau', 'hujan'], paddyOk: false, giant: true,
    leaf: '#2e7d32', fruit: '#9dc08b', desc: 'Dipupuk bisa jadi Melon Raksasa.',
  },
  stroberi: {
    id: 'stroberi', name: 'Stroberi', days: 12, seedPrice: 90, sellPrice: 450,
    regrow: 0, seasons: ['hujan'], paddyOk: false, giant: false,
    leaf: '#2e7d32', fruit: '#e81e63', desc: 'Mahal, hanya tumbuh musim Hujan.',
  },
};

export const CROP_ORDER = ['kangkung', 'cabai', 'tomat', 'jagung', 'padi', 'singkong', 'melon', 'stroberi'];

export function cropById(id) {
  return CROPS[id] || null;
}

export function cropByName(name) {
  const lower = String(name).toLowerCase();
  return CROP_ORDER.map((id) => CROPS[id]).find((c) => c.name.toLowerCase() === lower) || null;
}

// Tahap tumbuh 0..3 dari umur (hari) dan total hari tumbuh.
export function growthStage(crop, ageDays) {
  if (ageDays <= 0) return 0;
  if (ageDays >= crop.days) return 3;
  const frac = ageDays / crop.days;
  if (frac < 0.33) return 1;
  return 2;
}

export function isMature(crop, ageDays) {
  return ageDays >= crop.days;
}

export function canGrowInSeason(crop, season) {
  return crop.seasons.includes(season);
}

// Peluang kualitas panen: Biasa/Baik/Unggul. Kompos menggeser ke tier atas.
export function rollQuality(rng, composted) {
  const r = rng();
  if (composted) {
    if (r < 0.10) return 2;
    if (r < 0.45) return 1;
    return 0;
  }
  if (r < 0.05) return 2;
  if (r < 0.30) return 1;
  return 0;
}
