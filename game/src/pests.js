// Kebun Pusaka — pests.js
// Hama: burung pipit & ulat menyerang tiap pagi. Memedi Sawah (orangan sawah
// bercaping + baju lurik) melindungi radius 3x3. Hama terlihat hinggap di
// petak — ancaman yang terbaca di screenshot, bukan sekadar angka.

import { COST } from './config.js';
import { intBetween, shuffleCopy } from './random.js';

export function rollPests(rng, plots) {
  // 35% pagi ada serangan; 1–2 petak bertanaman diserang.
  if (rng() >= 0.35) return [];
  const targets = shuffleCopy(rng, plots.filter((p) => p.crop && !p.dead && !isProtected(p, plots)));
  const count = Math.min(targets.length, intBetween(rng, 1, 2));
  const hit = targets.slice(0, count);
  for (const p of hit) p.pest = true;
  return hit;
}

// Memedi melindungi petak itu sendiri + 8 tetangganya.
export function isProtected(plot, plots) {
  for (const p of plots) {
    if (!p.memedi) continue;
    const dc = Math.abs(p.col - plot.col);
    const dr = Math.abs(p.row - plot.row);
    if (dc <= COST.memediRadius && dr <= COST.memediRadius) return true;
  }
  return false;
}

// Akibat hama di petak: tanaman matang dimakan habis; yang muda mundur 1 hari.
export function pestDamage(plot) {
  if (!plot.pest || !plot.crop) return null;
  plot.pest = false;
  if (plot.age >= 3) {
    const lost = plot.crop;
    plot.crop = null;
    plot.age = 0;
    plot.wiltDays = 0;
    plot.wilted = false;
    plot.compost = false;
    return { eaten: true, crop: lost };
  }
  plot.age = Math.max(0, plot.age - 1);
  return { eaten: false, crop: plot.crop };
}

export function pestName(plot) {
  return (plot.col + plot.row) % 2 === 0 ? 'Burung pipit' : 'Ulat daun';
}

// Bersihkan semua tanda hama (dipakai saat permainan diulang dari awal).
export function clearPests(plots) {
  for (const p of plots) p.pest = false;
}
