// Kebun Pusaka — input.js
// Keyboard + mouse. WASD/panah menggerakkan kursor petak, 1–5 pilih alat,
// E/Spasi pakai alat, Q ganti benih, Tab inventaris, Enter tidur,
// P jeda, M suara, R mulai ulang. Semua aksi utama juga bisa diklik.

import { GARDEN } from './config.js';
import { CROP_ORDER } from './crops.js';

export function newInput() {
  return {
    keys: {},
    mouse: { x: 0, y: 0, clicked: false, down: false },
    pressed: [], // tombol yang baru ditekan sejak frame lalu
  };
}

export function attachInput(input, canvas) {
  const scale = () => {
    const rect = canvas.getBoundingClientRect();
    return { x: canvas.width / rect.width, y: canvas.height / rect.height };
  };
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', ' '].includes(e.key)) e.preventDefault();
    if (!e.repeat) input.pressed.push(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    input.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = true;
  });
  window.addEventListener('keyup', (e) => {
    input.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false;
  });
  canvas.addEventListener('mousemove', (e) => {
    const s = scale();
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - rect.left) * s.x;
    input.mouse.y = (e.clientY - rect.top) * s.y;
  });
  canvas.addEventListener('mousedown', (e) => {
    const s = scale();
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - rect.left) * s.x;
    input.mouse.y = (e.clientY - rect.top) * s.y;
    input.mouse.down = true;
    input.mouse.clicked = true;
  });
  window.addEventListener('mouseup', () => { input.mouse.down = false; });
}

export function consumePress(input, key) {
  const i = input.pressed.indexOf(key);
  if (i >= 0) { input.pressed.splice(i, 1); return true; }
  return false;
}

export function clearPresses(input) {
  input.pressed.length = 0;
  input.mouse.clicked = false;
}

// Petak di bawah posisi mouse (atau null).
export function plotUnderMouse(input) {
  const { x, y } = input.mouse;
  const gx = x - GARDEN.originX;
  const gy = y - GARDEN.originY;
  const stepX = GARDEN.plotW + GARDEN.gapX;
  const stepY = GARDEN.plotH + GARDEN.gapY;
  const col = Math.floor(gx / stepX);
  const row = Math.floor(gy / stepY);
  if (col < 0 || col >= GARDEN.cols || row < 0 || row >= GARDEN.rows) return null;
  const lx = gx - col * stepX;
  const ly = gy - row * stepY;
  if (lx > GARDEN.plotW || ly > GARDEN.plotH) return null;
  return { col, row };
}

// Gerakkan kursor dengan tombol panah/WASD. Mengembalikan true bila bergerak.
export function moveCursor(world, input) {
  const c = world.cursor;
  let moved = false;
  if (consumePress(input, 'ArrowLeft') || consumePress(input, 'a')) { c.col = Math.max(0, c.col - 1); moved = true; }
  if (consumePress(input, 'ArrowRight') || consumePress(input, 'd')) { c.col = Math.min(GARDEN.cols - 1, c.col + 1); moved = true; }
  if (consumePress(input, 'ArrowUp') || consumePress(input, 'w')) { c.row = Math.max(0, c.row - 1); moved = true; }
  if (consumePress(input, 'ArrowDown') || consumePress(input, 's')) { c.row = Math.min(GARDEN.rows - 1, c.row + 1); moved = true; }
  return moved;
}

// Q: ganti benih yang dipilih (berputar di 8 tanaman).
export function cycleSeed(world, input) {
  if (!consumePress(input, 'q')) return false;
  const i = CROP_ORDER.indexOf(world.selectedSeed);
  world.selectedSeed = CROP_ORDER[(i + 1) % CROP_ORDER.length];
  return true;
}

// Apakah ada tombol apa pun yang baru ditekan (untuk membangunkan layar judul).
export function anyPress(input) {
  return input.pressed.length > 0;
}
