// Kebun Pusaka — inventory.js
// Benih, panen, koin, dan energi. Panen dicatat per tanaman + kualitas
// beserta umur simpannya (kesegaran 3 hari, lalu harga jual turun).

import { QUALITY_NAMES } from './config.js';
import { cropById } from './crops.js';

export function newInventory() {
  return {
    coins: 120,
    energy: 100,
    seeds: { kangkung: 3, cabai: 2, tomat: 1 },
    compost: 2,
    // harvest: { cropId: { quality: { count, storedDay } } }
    harvest: {},
  };
}

export function addHarvest(inv, cropId, quality, day) {
  if (!inv.harvest[cropId]) inv.harvest[cropId] = {};
  const slot = inv.harvest[cropId][quality] || { count: 0, storedDay: day };
  slot.count += 1;
  inv.harvest[cropId][quality] = slot;
}

export function harvestCount(inv, cropId, minQuality) {
  let total = 0;
  const byQ = inv.harvest[cropId] || {};
  for (const q of Object.keys(byQ)) {
    if (Number(q) >= minQuality) total += byQ[q].count;
  }
  return total;
}

export function takeHarvest(inv, cropId, minQuality, qty) {
  const byQ = inv.harvest[cropId] || {};
  let left = qty;
  // Ambil dari kualitas terendah yang masih memenuhi syarat dulu.
  for (let q = minQuality; q <= 2 && left > 0; q += 1) {
    const slot = byQ[q];
    if (!slot) continue;
    const take = Math.min(slot.count, left);
    slot.count -= take;
    left -= take;
    if (slot.count <= 0) delete byQ[q];
  }
  if (Object.keys(byQ).length === 0) delete inv.harvest[cropId];
  return qty - left;
}

export function totalHarvestCount(inv) {
  let total = 0;
  for (const byQ of Object.values(inv.harvest)) {
    for (const slot of Object.values(byQ)) total += slot.count;
  }
  return total;
}

export function totalSeedCount(inv) {
  return Object.values(inv.seeds).reduce((a, b) => a + b, 0);
}

export function harvestSummary(inv) {
  const parts = [];
  for (const [cropId, byQ] of Object.entries(inv.harvest)) {
    const crop = cropById(cropId);
    for (const [q, slot] of Object.entries(byQ)) {
      parts.push(`${slot.count}x ${crop.name} ${QUALITY_NAMES[q]}`);
    }
  }
  return parts.length > 0 ? parts.join(', ') : 'belum ada panen';
}

export function spendEnergy(inv, cost) {
  if (inv.energy < cost) return false;
  inv.energy -= cost;
  return true;
}

// Ringkasan benih untuk baris status bawah: "Kangkung x3, Cabai x2".
export function seedSummary(inv) {
  const parts = [];
  for (const [id, n] of Object.entries(inv.seeds)) {
    if (n > 0) parts.push(`${cropById(id).name} x${n}`);
  }
  return parts.length > 0 ? parts.join(', ') : 'tidak ada benih';
}
