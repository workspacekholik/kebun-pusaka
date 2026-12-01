// Kebun Pusaka — market.js
// Pasar Pagi: harga harian yang naik-turun, papan pesanan tetangga, dan
// kesegaran panen. Tiap pagi 3 tanaman naik dan 3 turun — pemain memilih
// jual sekarang atau simpan (panen lewat 3 hari harganya turun).

import { CROP_ORDER, cropById } from './crops.js';
import { QUALITY_MULT } from './config.js';
import { shuffleCopy, intBetween } from './random.js';

export function freshPrices(rng) {
  const ups = shuffleCopy(rng, CROP_ORDER).slice(0, 3);
  const downs = shuffleCopy(rng, CROP_ORDER.filter((id) => !ups.includes(id))).slice(0, 3);
  const prices = {};
  for (const id of CROP_ORDER) {
    if (ups.includes(id)) prices[id] = 1.3 + rng() * 0.3; // naik 30–60%
    else if (downs.includes(id)) prices[id] = 0.6 + rng() * 0.2; // turun 20–40%
    else prices[id] = 1.0;
  }
  return { mult: prices, up: ups, down: downs };
}

export function sellValue(cropId, quality, priceMult, storedDays) {
  const crop = cropById(cropId);
  let value = crop.sellPrice * QUALITY_MULT[quality] * priceMult;
  if (storedDays > 3) value *= 0.7; // tidak segar lagi
  return Math.max(1, Math.round(value));
}

// Panah papan harga: ▲ naik, ▼ turun, • tetap — satu sumber untuk HUD.
export function priceArrow(cropId, prices) {
  if (prices.up.includes(cropId)) return '▲';
  if (prices.down.includes(cropId)) return '▼';
  return '•';
}

// Pesanan tetangga: nama saja, tanpa dialog — 3 pesanan baru tiap pagi.
const NEIGHBORS = ['Bu Sari', 'Pak Darno', 'Mbah Wiryo', 'Yu Lastri', 'Kang Bejo', 'Bu Ratna', 'Pak Slamet', 'Ning Ayu'];

export function freshOrders(rng, day) {
  const shuffled = shuffleCopy(rng, NEIGHBORS);
  const crops = shuffleCopy(rng, CROP_ORDER);
  const orders = [];
  for (let i = 0; i < 3; i += 1) {
    const crop = cropById(crops[i]);
    const qty = 2 + intBetween(rng, 0, 3);
    const minQuality = rng() < 0.35 ? 1 : 0; // kadang minta kualitas Baik
    const reward = Math.round(crop.sellPrice * qty * 2.0) + (minQuality === 1 ? 30 : 0);
    orders.push({
      id: `d${day}-o${i}`, from: shuffled[i], crop: crop.id,
      qty, minQuality, reward, done: false,
    });
  }
  return orders;
}

export function orderLabel(order) {
  const crop = cropById(order.crop);
  const q = order.minQuality === 1 ? ' Baik' : '';
  return `${order.from}: ${order.qty}x ${crop.name}${q} — ${order.reward} koin`;
}
