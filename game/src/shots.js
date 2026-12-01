// Kebun Pusaka — shots.js
// Staging deterministik ?shot=1..4&seed=N: menyusun satu frame nyata dari
// aturan game (tanam & siram lewat aksi sungguhan, lalu umur/kelembapan
// diatur ke nilai tetap) dan membekukan waktu supaya render stabil —
// jadi screenshot benar-benar render kode game, bukan komposit.

import { newWorld, plotAt, useToolOn } from './world.js';
import { addHarvest } from './inventory.js';
import { SCREEN_PLAY, SCREEN_MARKET, SCREEN_FESTIVAL, SCREEN_WON, SCREEN_LOST } from './render.js';

// Tanam & siram lewat aksi nyata (aturan + energi yang sama dengan pemain).
// Staging menyediakan benihnya sendiri — sama seperti pemain yang membelinya.
function plantAt(world, col, row, seedId, age, water) {
  world.energy = 9999;
  world.seeds[seedId] = (world.seeds[seedId] || 0) + 1;
  world.tool = 1;
  world.selectedSeed = seedId;
  world.cursor = { col, row };
  const plot = plotAt(world, col, row);
  if (!plot.tilled) { world.tool = 0; useToolOn(world, plot); }
  world.tool = 1;
  useToolOn(world, plot);
  if (plot.crop) {
    plot.age = age;
    plot.water = water;
    if (plot.paddy) plot.water = 3;
  }
  world.tool = 2;
  useToolOn(world, plot);
  plot.water = water;
  if (plot.paddy) plot.water = 3;
}

function baseWorld(seed) {
  const world = newWorld(seed);
  world.energy = 9999;
  return world;
}

function stageCover(world) {
  // Hari 6 Kemarau: bedeng multi-tahap, tanah basah & kering berdampingan.
  world.day = 6;
  world.coins = 1250;
  plantAt(world, 0, 0, 'kangkung', 2, 3); // matang
  plantAt(world, 1, 0, 'cabai', 2, 2);
  plantAt(world, 2, 0, 'tomat', 3, 2);
  plantAt(world, 3, 0, 'jagung', 4, 1);
  plantAt(world, 4, 0, 'singkong', 6, 0); // kering
  plantAt(world, 5, 0, 'melon', 7, 2);
  plantAt(world, 0, 1, 'cabai', 0, 3); // kecambah
  plantAt(world, 1, 1, 'tomat', 1, 2);
  plantAt(world, 2, 1, 'jagung', 2, 2);
  plantAt(world, 3, 1, 'melon', 5, 1);
  plantAt(world, 4, 1, 'kangkung', 1, 3);
  plantAt(world, 5, 1, 'cabai', 3, 2); // matang, regrow
  plantAt(world, 0, 2, 'singkong', 3, 1);
  plantAt(world, 1, 2, 'tomat', 5, 3); // matang
  plantAt(world, 2, 2, 'jagung', 6, 2);
  plantAt(world, 3, 2, 'melon', 9, 2); // matang
  const melon = plotAt(world, 3, 2);
  melon.compost = true;
  melon.giant = true;
  const memedi = plotAt(world, 4, 2);
  memedi.tilled = true; memedi.memedi = true;
  const spr = plotAt(world, 5, 2);
  spr.tilled = true; spr.sprinkler = true;
  plantAt(world, 0, 3, 'padi', 6, 3); // sawah
  plantAt(world, 1, 3, 'padi', 3, 3);
  plantAt(world, 2, 3, 'padi', 8, 3); // matang
  plantAt(world, 3, 3, 'kangkung', 2, 3);
  const dry = plotAt(world, 4, 3);
  dry.tilled = true; dry.water = 0;
  const dry2 = plotAt(world, 5, 3);
  dry2.tilled = true; dry2.water = 0;
  world.cursor = { col: 2, row: 1 };
  world.tool = 2; // gembor di tangan
  world.seeds = { kangkung: 4, cabai: 3, tomat: 2, jagung: 1, padi: 2, singkong: 1, melon: 1, stroberi: 0 };
  addHarvest(world, 'tomat', 2, 5);
  addHarvest(world, 'cabai', 1, 5);
  addHarvest(world, 'kangkung', 0, 6);
  world.energy = 82;
  return { screen: SCREEN_PLAY };
}

function stageMarket(world) {
  world.day = 12;
  world.coins = 2310;
  plantAt(world, 0, 0, 'jagung', 7, 2);
  plantAt(world, 1, 0, 'melon', 9, 2);
  const melon = plotAt(world, 1, 0);
  melon.compost = true; melon.giant = true;
  plantAt(world, 2, 0, 'tomat', 5, 3);
  plantAt(world, 3, 0, 'cabai', 3, 2);
  plantAt(world, 0, 3, 'padi', 8, 3);
  addHarvest(world, 'tomat', 2, 11);
  addHarvest(world, 'tomat', 2, 11);
  addHarvest(world, 'melon', 2, 11);
  addHarvest(world, 'cabai', 1, 12);
  addHarvest(world, 'jagung', 0, 12);
  addHarvest(world, 'padi', 1, 11);
  world.cursor = { col: 1, row: 0 };
  world.tool = 4;
  world.energy = 64;
  return { screen: SCREEN_MARKET };
}

function stageRain(world) {
  // Hari 18 musim Hujan: hujan turun, tanah basah, burung di petak.
  world.day = 18;
  world.raining = true;
  world.coins = 2870;
  plantAt(world, 0, 0, 'stroberi', 8, 3);
  plantAt(world, 1, 0, 'stroberi', 4, 3);
  plantAt(world, 2, 0, 'kangkung', 2, 3);
  plantAt(world, 3, 0, 'tomat', 5, 3);
  plantAt(world, 4, 0, 'jagung', 6, 3);
  plantAt(world, 5, 0, 'melon', 7, 3);
  plantAt(world, 0, 1, 'cabai', 3, 3);
  plantAt(world, 1, 1, 'singkong', 9, 3);
  plantAt(world, 2, 1, 'stroberi', 11, 3);
  const bird = plotAt(world, 3, 1);
  bird.tilled = true; bird.crop = 'tomat'; bird.age = 4; bird.water = 3; bird.pest = true;
  plantAt(world, 4, 1, 'cabai', 2, 3);
  plantAt(world, 5, 1, 'tomat', 3, 3);
  plantAt(world, 0, 2, 'singkong', 9, 3);
  plantAt(world, 1, 2, 'jagung', 5, 3);
  plantAt(world, 2, 2, 'melon', 6, 3);
  plantAt(world, 3, 2, 'kangkung', 2, 3);
  plantAt(world, 0, 3, 'padi', 7, 3);
  plantAt(world, 1, 3, 'padi', 5, 3);
  const memedi = plotAt(world, 4, 2);
  memedi.tilled = true; memedi.memedi = true;
  world.cursor = { col: 2, row: 0 };
  world.tool = 2;
  world.energy = 70;
  return { screen: SCREEN_PLAY };
}

function stageFestival(world) {
  world.day = 28;
  world.coins = 5120;
  plantAt(world, 0, 0, 'melon', 9, 2);
  plantAt(world, 1, 0, 'stroberi', 12, 2);
  plantAt(world, 2, 0, 'jagung', 7, 2);
  plantAt(world, 3, 0, 'tomat', 5, 2);
  plantAt(world, 4, 0, 'cabai', 3, 2);
  plantAt(world, 5, 0, 'melon', 9, 2);
  plantAt(world, 0, 1, 'melon', 7, 2);
  plantAt(world, 1, 1, 'stroberi', 10, 2);
  plantAt(world, 2, 1, 'jagung', 6, 2);
  plantAt(world, 0, 3, 'padi', 8, 3);
  plantAt(world, 1, 3, 'padi', 6, 3);
  const fm = plotAt(world, 5, 0);
  fm.compost = true; fm.giant = true;
  addHarvest(world, 'melon', 2, 27);
  addHarvest(world, 'stroberi', 2, 27);
  addHarvest(world, 'tomat', 1, 27);
  addHarvest(world, 'jagung', 2, 26);
  addHarvest(world, 'padi', 1, 26);
  world.cursor = { col: 0, row: 0 };
  world.tool = 4;
  world.energy = 100;
  return { screen: SCREEN_FESTIVAL };
}

// Susun scene ?shot=1..4 (nama lain = 1). Mengembalikan layar yang digambar.
// 'won'/'lost' hanya untuk verifikasi layar akhir (tidak dipakai shots.json).
export function stageShot(name, world) {
  if (name === 'won' || name === '5') {
    stageFestival(world);
    world.result = 'won';
    return { screen: SCREEN_WON };
  }
  if (name === 'lost' || name === '6') {
    world.result = 'lost';
    world.resultReason = 'Tiga hari berturut-turut kebun kosong tanpa benih cadangan. Coba tanam Kangkung — 2 hari sudah panen.';
    return { screen: SCREEN_LOST };
  }
  const n = name === '2' || name === 'market' ? 2
    : name === '3' || name === 'rain' ? 3
    : name === '4' || name === 'festival' ? 4 : 1;
  if (n === 2) return stageMarket(world);
  if (n === 3) return stageRain(world);
  if (n === 4) return stageFestival(world);
  return stageCover(world);
}

export function freshShotWorld(seed) {
  return baseWorld(seed);
}
