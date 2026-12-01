// Kebun Pusaka — world.js
// Keadaan kebun: grid petak, hari, cuaca, harga, pesanan, dan semua aksi
// pemain (cangkul, tanam, siram, pupuk, panen) plus pergantian hari.
// Logika murni — tanpa canvas — supaya bisa diuji lewat Node.

import { GARDEN, START, COST } from './config.js';
import { makeRng } from './random.js';
import { cropById, isMature, rollQuality } from './crops.js';
import { newPlot, hoePlot, waterPlot, applyCompost, overnightPlot } from './soil.js';
import { seasonOfDay, rollWeather } from './seasons.js';
import { freshPrices, freshOrders } from './market.js';
import { rollPests, pestDamage, isProtected } from './pests.js';
import { festivalDemand, festivalScore } from './craft.js';
import { addHarvest, spendEnergy } from './inventory.js';

export function newWorld(seed) {
  const rng = makeRng(seed);
  const plots = [];
  for (let row = 0; row < GARDEN.rows; row += 1) {
    for (let col = 0; col < GARDEN.cols; col += 1) {
      plots.push(newPlot(col, row, row === GARDEN.paddyRow));
    }
  }
  // Sawah sudah tergenang & siap ditanami padi sejak awal.
  for (const p of plots) if (p.paddy) p.tilled = true;
  const world = {
    seed, rng,
    day: 1,
    plots,
    coins: START.coins,
    energy: START.energy,
    seeds: { ...START.seeds },
    compost: START.compost,
    harvest: {},
    prices: freshPrices(rng),
    orders: freshOrders(rng, 1),
    raining: false,
    weatherKnown: false,
    upgrades: { gemborSeng: false },
    pendingPlace: null,
    selectedSeed: 'kangkung',
    tool: 2, // 0 cangkul, 1 benih, 2 gembor, 3 pupuk, 4 sabit
    cursor: { col: 2, row: 1 },
    log: ['Selamat datang di Kebun Pusaka! Cangkul, tanam, siram, panen.'],
    deadStreak: 0,
    festivalCrop: null,
    festivalDone: false,
    result: null, // 'won' | 'lost' | null
    resultReason: '',
    stats: { planted: 0, harvested: 0, earned: 0, watered: 0 },
    summary: null,
  };
  world.festivalCrop = festivalDemand(rng);
  return world;
}

export function plotAt(world, col, row) {
  if (col < 0 || col >= GARDEN.cols || row < 0 || row >= GARDEN.rows) return null;
  return world.plots[row * GARDEN.cols + col];
}

export function say(world, msg) {
  world.log.unshift(msg);
  if (world.log.length > 6) world.log.length = 6;
}

function useEnergy(world, cost) {
  if (world.energy < cost) { say(world, 'Energi habis — tidur untuk memulihkan.'); return false; }
  world.energy -= cost;
  return true;
}

// --- Aksi pemain pada satu petak. Mengembalikan true bila aksi terjadi. ---
export function useToolOn(world, plot) {
  if (!plot) return false;
  if (world.pendingPlace) return placePending(world, plot);
  const tool = world.tool;
  if (tool === 0) return doHoe(world, plot);
  if (tool === 1) return doPlant(world, plot);
  if (tool === 2) return doWater(world, plot);
  if (tool === 3) return doCompost(world, plot);
  if (tool === 4) return doHarvest(world, plot);
  return false;
}

function doHoe(world, plot) {
  if (plot.tilled) { say(world, 'Petak ini sudah dicangkul.'); return false; }
  if (!useEnergy(world, COST.hoeEnergy)) return false;
  hoePlot(plot);
  say(world, `Mencangkul petak (${plot.col + 1},${plot.row + 1}).`);
  return true;
}

function doPlant(world, plot) {
  const crop = cropById(world.selectedSeed);
  if (!crop) return false;
  if (!plot.tilled) { say(world, 'Cangkul dulu sebelum menanam.'); return false; }
  if (plot.crop) { say(world, 'Petak ini sudah ada tanamannya.'); return false; }
  if (plot.paddy && !crop.paddyOk) { say(world, `${crop.name} tidak bisa di sawah — hanya Padi & Kangkung.`); return false; }
  if (!plot.paddy && crop.paddyOnly) { say(world, 'Padi hanya tumbuh di petak sawah (baris bawah).'); return false; }
  if (!crop.seasons.includes(seasonOfDay(world.day))) {
    say(world, `${crop.name} hanya tumbuh musim ${crop.seasons.join(' / ')}.`); return false;
  }
  if ((world.seeds[crop.id] || 0) <= 0) { say(world, `Benih ${crop.name} habis — beli di Toko Benih.`); return false; }
  if (!useEnergy(world, COST.plantEnergy)) return false;
  world.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.age = 0;
  plot.wiltDays = 0;
  plot.wilted = false;
  plot.dead = false;
  plot._droughtProof = !!crop.droughtProof;
  world.stats.planted += 1;
  say(world, `Menanam ${crop.name} — panen ${crop.days} hari lagi.`);
  return true;
}

function doWater(world, plot) {
  if (!plot.tilled) { say(world, 'Tidak ada yang disiram — cangkul dulu.'); return false; }
  if (!useEnergy(world, COST.waterEnergy)) return false;
  const targets = [plot];
  if (world.upgrades.gemborSeng) {
    const left = plotAt(world, plot.col - 1, plot.row);
    const right = plotAt(world, plot.col + 1, plot.row);
    if (left && left.tilled) targets.push(left);
    if (right && right.tilled) targets.push(right);
  }
  for (const t of targets) waterPlot(t);
  world.stats.watered += targets.length;
  say(world, targets.length > 1 ? `Menyiram ${targets.length} petak sekaligus.` : 'Menyiram petak — tanah jadi basah.');
  return true;
}

function doCompost(world, plot) {
  if (!plot.crop) { say(world, 'Pupuk hanya untuk petak bertanaman.'); return false; }
  if (plot.compost) { say(world, 'Petak ini sudah dipupuk.'); return false; }
  if (world.compost <= 0) { say(world, 'Kompos habis — beli di Toko Benih.'); return false; }
  if (!useEnergy(world, COST.compostEnergy)) return false;
  world.compost -= 1;
  applyCompost(plot);
  say(world, 'Kompos ditabur — air tertahan, peluang Unggul naik.');
  return true;
}

function doHarvest(world, plot) {
  if (!plot.crop || plot.dead) { say(world, 'Tidak ada yang bisa dipanen di sini.'); return false; }
  const crop = cropById(plot.crop);
  if (!isMature(crop, plot.age)) {
    say(world, `${crop.name} belum matang (${plot.age}/${crop.days} hari).`); return false;
  }
  if (!useEnergy(world, COST.harvestEnergy)) return false;
  return harvestPlot(world, plot, crop);
}

function harvestPlot(world, plot, crop) {
  const quality = rollQuality(world.rng, plot.compost);
  let giant = false;
  if (crop.giant && plot.compost && world.rng() < 0.25) giant = true;
  const q = giant ? 2 : quality;
  addHarvest(world, crop.id, q, world.day);
  world.stats.harvested += 1;
  plot.giant = giant;
  say(world, giant ? 'MELON RAKSASA! Panen istimewa, nilainya luar biasa.' : `Panen ${crop.name} (${['Biasa', 'Baik', 'Unggul'][q]})!`);
  if (crop.regrow > 0) {
    plot.age = crop.days - crop.regrow; // berbuah lagi setelah regrow hari
    plot.compost = false;
  } else {
    plot.crop = null;
    plot.age = 0;
    plot.compost = false;
    plot.wiltDays = 0;
    plot.wilted = false;
  }
  plot.giant = false;
  return true;
}

// Penempatan Memedi / Sprinkler yang baru dibeli.
function placePending(world, plot) {
  const kind = world.pendingPlace;
  if (!plot.tilled) { say(world, 'Pasang di petak yang sudah dicangkul.'); return false; }
  if (plot.crop) { say(world, 'Petak harus kosong untuk memasang ini.'); return false; }
  if (kind === 'memedi') {
    if (plot.memedi) { say(world, 'Sudah ada Memedi di sini.'); return false; }
    plot.memedi = true;
    world.pendingPlace = null;
    say(world, 'Memedi Sawah berdiri — burung takut mendekat (3x3).');
    return true;
  }
  if (kind === 'sprinkler') {
    if (plot.sprinkler) { say(world, 'Sudah ada sprinkler di sini.'); return false; }
    plot.sprinkler = true;
    world.pendingPlace = null;
    say(world, 'Sprinkler Bambu terpasang — menyiram otomatis tiap pagi.');
    return true;
  }
  world.pendingPlace = null;
  return false;
}

// --- Pergantian hari: tidur -> ringkasan -> hari baru. ---
export function endDay(world) {
  const lines = [];
  const season = seasonOfDay(world.day);
  const raining = rollWeather(world.rng, world.day);
  world.raining = raining;
  if (raining) lines.push('Hujan turun semalaman — semua petak tersiram gratis.');
  else if (season === 'kemarau') lines.push('Malam kemarau yang terik — tanah mengering.');
  // Sprinkler dulu, lalu tiap petak semalam.
  let wilted = 0;
  let died = 0;
  for (const plot of world.plots) {
    const notes = overnightPlot(plot, season, raining);
    if (notes.includes('layu')) wilted += 1;
    if (notes.includes('mati')) { died += 1; lines.push(`Tanaman di petak (${plot.col + 1},${plot.row + 1}) mati kekeringan.`); }
  }
  if (wilted > 0) lines.push(`${wilted} tanaman layu — siram pagi ini.`);
  // Hama pagi hari (tanaman yang selamat dari malam).
  const hit = rollPests(world.rng, world.plots);
  for (const p of hit) {
    const dmg = pestDamage(p);
    if (dmg && dmg.eaten) lines.push(`Burung memakan ${cropById(dmg.crop).name} yang matang di petak (${p.col + 1},${p.row + 1})!`);
    else if (dmg) lines.push(`Ulat menyerang ${cropById(dmg.crop).name} — pertumbuhannya mundur.`);
  }
  if (hit.length === 0) lines.push('Tidak ada hama pagi ini.');
  // Harga & pesanan baru, umur simpanan panen bertambah.
  world.prices = freshPrices(world.rng);
  world.orders = freshOrders(world.rng, world.day + 1);
  world.day += 1;
  world.energy = START.energy;
  // Jejak kekalahan: 3 hari berturut-turut tanpa tanaman hidup & tanpa benih.
  const living = world.plots.some((p) => p.crop && !p.dead);
  const seedsLeft = Object.values(world.seeds).reduce((a, b) => a + b, 0);
  if (!living && seedsLeft === 0) world.deadStreak += 1;
  else world.deadStreak = 0;
  if (world.deadStreak >= 3) {
    world.result = 'lost';
    world.resultReason = 'Tiga hari berturut-turut kebun kosong tanpa benih cadangan. Coba tanam Kangkung — 2 hari sudah panen.';
  }
  if (world.coins <= 0 && seedsLeft === 0 && Object.keys(world.harvest).length === 0 && !living) {
    world.result = 'lost';
    world.resultReason = 'Bangkrut: koin habis, tanpa benih dan tanpa panen.';
  }
  const summary = { day: world.day, raining, lines };
  world.summary = summary;
  for (const l of lines) say(world, l);
  say(world, `Hari ${world.day} — ${seasonOfDay(world.day) === 'kemarau' ? 'KEMARAU' : 'HUJAN'}.`);
  return summary;
}

// Festival Panen Hari 28: serahkan 1 panen terbaik.
// Menang bila skor panen mengalahkan juara bertahan (lihat FESTIVAL_RIVAL
// di config.js: hanya Unggul dari jenis yang diminta yang pasti menang).
export function festivalResult(world, entry) {
  if (!entry) return { score: 0, rival: 0, won: false };
  const score = festivalScore(entry, world.festivalCrop);
  const rival = 60 + Math.floor(world.rng() * 30);
  return { score, rival, won: score >= 100 };
}
