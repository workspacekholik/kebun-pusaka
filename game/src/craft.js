// Kebun Pusaka — craft.js
// Progresi alat & otomatisasi — hadiah akhir genre ini:
// Gembor Bambu (1 petak) -> Gembor Seng (3 petak sebaris) -> Sprinkler Bambu
// (menyiram otomatis 3x3 tiap pagi). Plus kompos, Memedi Sawah, dan benih.

import { COST, START } from './config.js';
import { CROP_ORDER, cropById } from './crops.js';

export const TOOL_NAMES = ['Cangkul', 'Benih', 'Gembor', 'Pupuk', 'Sabit'];
export const TOOL_KEYS = ['1', '2', '3', '4', '5'];

// Daftar belanja toko benih: benih + kompos + memedi + sprinkler + gembor seng.
export function shopItems(state) {
  const items = [];
  for (const id of CROP_ORDER) {
    const c = cropById(id);
    items.push({ kind: 'seed', id, name: `Benih ${c.name}`, price: c.seedPrice, desc: `${c.days} hari panen — ${c.desc}` });
  }
  items.push({ kind: 'compost', id: 'kompos', name: 'Kompos', price: COST.compostPrice, desc: 'Tahan air + peluang panen Unggul naik.' });
  items.push({ kind: 'memedi', id: 'memedi', name: 'Memedi Sawah', price: COST.memediPrice, desc: 'Lindungi 3x3 petak dari burung & ulat.' });
  items.push({ kind: 'sprinkler', id: 'sprinkler', name: 'Sprinkler Bambu', price: COST.sprinklerPrice, desc: 'Siram otomatis 3x3 tiap pagi.' });
  if (!state.upgrades.gemborSeng) {
    items.push({ kind: 'gembor', id: 'gembor-seng', name: 'Gembor Seng', price: COST.gemborSengPrice, desc: 'Siram 3 petak sebaris sekaligus.' });
  }
  return items;
}

// Beli dari toko. Mengembalikan pesan hasil (atau null bila gagal).
export function buyItem(state, item) {
  if (state.coins < item.price) return 'Koin tidak cukup.';
  if (item.kind === 'seed') {
    state.coins -= item.price;
    state.seeds[item.id] = (state.seeds[item.id] || 0) + 1;
    return `Beli Benih ${cropById(item.id).name}.`;
  }
  if (item.kind === 'compost') {
    state.coins -= item.price;
    state.compost += 1;
    return 'Beli Kompos.';
  }
  if (item.kind === 'gembor') {
    state.coins -= item.price;
    state.upgrades.gemborSeng = true;
    return 'Gembor Seng didapat! Siram 3 petak sekaligus.';
  }
  if (item.kind === 'memedi') {
    if (state.pendingPlace) return 'Selesaikan penempatan dulu.';
    state.coins -= item.price;
    state.pendingPlace = 'memedi';
    return 'Klik petak untuk memasang Memedi Sawah.';
  }
  if (item.kind === 'sprinkler') {
    const owned = state.plots.filter((p) => p.sprinkler).length + (state.pendingPlace === 'sprinkler' ? 1 : 0);
    if (owned >= COST.maxSprinklers) return `Maksimal ${COST.maxSprinklers} sprinkler.`;
    state.coins -= item.price;
    state.pendingPlace = 'sprinkler';
    return 'Klik petak untuk memasang Sprinkler Bambu.';
  }
  return null;
}

// Festival Panen Hari 28: jenis yang diminta diundi dari tanaman musim Hujan.
export function festivalDemand(rng) {
  const pool = ['melon', 'stroberi', 'tomat', 'jagung', 'padi'];
  return pool[Math.floor(rng() * pool.length)];
}

// Nilai entri festival: kualitas x bobot jenis (yang diminta bernilai ganda).
export function festivalScore(entry, demandId) {
  if (!entry) return 0;
  const base = [10, 25, 60][entry.quality] || 0;
  return entry.crop === demandId ? base * 2 : base;
}

export function targetProgress(state) {
  return Math.min(1, state.coins / START.targetCoins);
}

// Apakah pemain mampu membeli item toko ini (untuk warna harga di HUD).
export function canAfford(state, price) {
  return state.coins >= price;
}
