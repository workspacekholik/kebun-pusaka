// Kebun Pusaka — main.js
// State game, loop render, dan semua transisi layar:
// judul -> bermain -> toko/pasar/ringkasan/festival -> menang/kalah.
// Mode screenshot (?shot=1..4&seed=N) membekukan waktu di satu frame.

import { VIEW } from './config.js';
import { newWorld, plotAt, useToolOn, endDay, festivalResult, say } from './world.js';
import { newInput, attachInput, consumePress, clearPresses, moveCursor, cycleSeed, plotUnderMouse } from './input.js';
import { drawWorld, drawOverlay, SCREEN_TITLE, SCREEN_PLAY, SCREEN_SHOP, SCREEN_MARKET, SCREEN_SUMMARY, SCREEN_FESTIVAL, SCREEN_WON, SCREEN_LOST, SCREEN_PAUSED } from './render.js';
import { clickPlay, clickShop, clickMarket, marketRows, festivalRowRect, festivalRows, closeRect, inRect } from './hud.js';
import { newAudio, playSound, toggleMute, setRain } from './audio.js';
import { stageShot, freshShotWorld } from './shots.js';
import { takeHarvest } from './inventory.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotSeed = Number(params.get('seed') || '7');

const input = newInput();
attachInput(input, canvas);
const audio = newAudio();

let world = newWorld(7);
let screen = SCREEN_TITLE;
let shotMode = false;
let frozenTime = 1.5;

// Pegangan baca-saja untuk verifikasi otomatis (bukan cheat: tidak mengubah game).
window.__kebun = {
  state() {
    return {
      screen, day: world.day, coins: world.coins, energy: world.energy,
      tool: world.tool, cursor: { ...world.cursor },
      plot00: { ...plotAt(world, 0, 0), _droughtProof: undefined },
      seeds: { ...world.seeds },
    };
  },
};

if (shotName) {
  shotMode = true;
  world = freshShotWorld(shotSeed);
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  world.log = ['Mode screenshot — frame dibekukan dari aturan game yang nyata.'];
}

function restart() {
  world = newWorld(7);
  screen = SCREEN_TITLE;
}

function startGame() {
  screen = SCREEN_PLAY;
  playSound(audio, 'click');
}

function sleep() {
  playSound(audio, 'sleep');
  const summary = endDay(world);
  void summary;
  if (world.result === 'lost') { screen = SCREEN_LOST; return; }
  if (world.day >= 28) { screen = SCREEN_FESTIVAL; playSound(audio, 'festival'); return; }
  screen = SCREEN_SUMMARY;
}

// Serahkan 1 panen ke juri Festival dan tentukan menang/kalah.
function submitFestival(row) {
  const rows = festivalRows(world);
  const entry = rows[row];
  if (!entry) return;
  takeHarvest(world, entry.crop, entry.quality, 1);
  const { score, rival, won } = festivalResult(world, entry);
  if (won) {
    if (world.coins >= 5000) {
      world.result = 'won';
      screen = SCREEN_WON;
    } else {
      world.result = 'lost';
      world.resultReason = `Festival dimenangkan (skor ${score} vs ${rival}), tapi koin baru ${world.coins} — target 5.000 belum tercapai.`;
      screen = SCREEN_LOST;
    }
  } else {
    world.result = 'lost';
    world.resultReason = `Festival kalah: panenmu skor ${score}, juara bertahan skor ${rival}. Festival minta ${world.festivalCrop} UNGGUL — siapkan itu sebelum Hari 28.`;
    screen = SCREEN_LOST;
  }
  playSound(audio, 'festival');
}

function handleKeys() {
  if (consumePress(input, 'm')) {
    const muted = toggleMute(audio);
    say(world, muted ? 'Suara dimatikan.' : 'Suara dinyalakan.');
  }
  if (screen === SCREEN_TITLE) {
    if (consumePress(input, 'Enter') || consumePress(input, ' ')) startGame();
    return;
  }
  if (screen === SCREEN_WON || screen === SCREEN_LOST) {
    if (consumePress(input, 'r')) restart();
    return;
  }
  if (screen === SCREEN_PAUSED) {
    if (consumePress(input, 'p') || consumePress(input, 'Escape')) screen = SCREEN_PLAY;
    return;
  }
  if (screen === SCREEN_SUMMARY) {
    if (consumePress(input, 'Enter') || consumePress(input, ' ')) {
      screen = world.day >= 28 ? SCREEN_FESTIVAL : SCREEN_PLAY;
    }
    return;
  }
  if (screen === SCREEN_SHOP || screen === SCREEN_MARKET) {
    if (consumePress(input, 'Escape')) screen = SCREEN_PLAY;
    return;
  }
  if (screen === SCREEN_FESTIVAL) {
    if (consumePress(input, 'Escape')) {
      world.result = 'lost';
      world.resultReason = 'Kamu tidak menyerahkan panen ke Festival — gelar jatuh ke kebun tetangga.';
      screen = SCREEN_LOST;
    }
    return;
  }
  // Layar bermain.
  if (consumePress(input, 'p')) { screen = SCREEN_PAUSED; return; }
  if (consumePress(input, 'Enter')) { sleep(); return; }
  if (consumePress(input, 'Tab')) { screen = SCREEN_MARKET; return; }
  moveCursor(world, input);
  if (cycleSeed(world, input)) say(world, `Benih dipilih: ${world.selectedSeed}.`);
  for (let i = 0; i < 5; i += 1) {
    if (consumePress(input, String(i + 1))) { world.tool = i; playSound(audio, 'click'); }
  }
  if (consumePress(input, 'Escape') && world.pendingPlace) {
    world.pendingPlace = null;
    say(world, 'Penempatan dibatalkan — koin tidak kembali.');
  }
  if (consumePress(input, 'e') || consumePress(input, ' ')) {
    const plot = plotAt(world, world.cursor.col, world.cursor.row);
    const before = world.stats.harvested + world.stats.watered + world.stats.planted;
    if (useToolOn(world, plot)) {
      const after = world.stats.harvested + world.stats.watered + world.stats.planted;
      if (world.tool === 2) playSound(audio, 'water');
      else if (world.tool === 4 && after > before) playSound(audio, 'harvest');
      else if (world.tool === 0) playSound(audio, 'hoe');
      else playSound(audio, 'plant');
    } else {
      playSound(audio, 'error');
    }
  }
}

function handleClick() {
  if (!input.mouse.clicked) return;
  const { x, y } = input.mouse;
  if (screen === SCREEN_TITLE) {
    if (x >= 520 && x <= 760 && y >= 410 && y <= 462) startGame();
    return;
  }
  if (screen === SCREEN_WON || screen === SCREEN_LOST || screen === SCREEN_PAUSED) return;
  if (screen === SCREEN_SUMMARY) {
    screen = world.day >= 28 ? SCREEN_FESTIVAL : SCREEN_PLAY;
    return;
  }
  if (screen === SCREEN_SHOP) {
    const action = clickShop(world, x, y);
    if (action === 'close') screen = SCREEN_PLAY;
    else if (action === 'bought') playSound(audio, 'coin');
    return;
  }
  if (screen === SCREEN_MARKET) {
    const action = clickMarket(world, x, y);
    if (action === 'close') screen = SCREEN_PLAY;
    else if (action === 'sold') playSound(audio, 'coin');
    return;
  }
  if (screen === SCREEN_FESTIVAL) {
    if (inRect(x, y, closeRect())) {
      world.result = 'lost';
      world.resultReason = 'Kamu menutup Festival tanpa menyerahkan panen.';
      screen = SCREEN_LOST;
      return;
    }
    const rows = festivalRows(world);
    for (let i = 0; i < rows.length; i += 1) {
      if (inRect(x, y, festivalRowRect(i))) { submitFestival(i); return; }
    }
    return;
  }
  // Layar bermain: klik petak / tombol — dan hover mengikuti mouse.
  const hovered = plotUnderMouse(input);
  if (hovered) world.cursor = hovered;
  const action = clickPlay(world, x, y);
  if (action === 'sleep') sleep();
  else if (action === 'shop') screen = SCREEN_SHOP;
  else if (action === 'market') screen = SCREEN_MARKET;
  else if (action === 'used') {
    if (world.tool === 2) playSound(audio, 'water');
    else if (world.tool === 4) playSound(audio, 'harvest');
    else if (world.tool === 0) playSound(audio, 'hoe');
    else playSound(audio, 'plant');
  } else if (action === 'order') {
    playSound(audio, 'coin');
  } else if (action === 'used-fail' || action === 'order-fail') {
    playSound(audio, 'error');
  }
}

function frame(timeMs) {
  const time = shotMode ? frozenTime : timeMs / 1000;
  if (!shotMode) {
    handleKeys();
    handleClick();
    setRain(audio, world.raining && screen === SCREEN_PLAY);
  }
  clearPresses(input);
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawWorld(ctx, world, screen, time);
  if (screen !== SCREEN_PLAY) drawOverlay(ctx, world, screen);
  if (!shotMode) requestAnimationFrame(frame);
}

// Satu frame awal untuk mode screenshot (tanpa loop).
if (shotMode) {
  frame(1500);
  document.title = `Kebun Pusaka — shot ${shotName}`;
} else {
  requestAnimationFrame(frame);
}
