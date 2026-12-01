// Kebun Pusaka — hud.js
// Tata letak semua tombol & panel (satu sumber — render.js menggambar dari
// rect yang sama, jadi yang diklik sama dengan yang terlihat), plus
// penanganan klik: toolbar, sabuk benih, toko, pasar, pesanan, tidur,
// ringkasan hari, dan festival. Mouse-first: semua aksi utama bisa diklik.

import { GARDEN, PANEL } from './config.js';
import { CROP_ORDER, cropById } from './crops.js';
import { shopItems, buyItem } from './craft.js';
import { sellValue } from './market.js';
import { harvestCount, takeHarvest, totalHarvestCount } from './inventory.js';
import { plotAt, useToolOn, say } from './world.js';

export const TOOLBAR = { x: 28, y: 612, w: 88, h: 46, gap: 6 };
export const SEEDBELT = { x: 508, y: 612, w: 54, h: 46, gap: 4 };
export const BTN = {
  shop: { x: 980, y: 612, w: 90, h: 46 },
  market: { x: 1076, y: 612, w: 90, h: 46 },
  sleep: { x: 1172, y: 612, w: 80, h: 46 },
};
export const OVERLAY = { x: 240, y: 84, w: 800, h: 552 };
export const ORDER_BTN = { w: 62, h: 30 };

export function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function toolRect(i) {
  return { x: TOOLBAR.x + i * (TOOLBAR.w + TOOLBAR.gap), y: TOOLBAR.y, w: TOOLBAR.w, h: TOOLBAR.h };
}

export function seedRect(i) {
  return { x: SEEDBELT.x + i * (SEEDBELT.w + SEEDBELT.gap), y: SEEDBELT.y, w: SEEDBELT.w, h: SEEDBELT.h };
}

// Baris item toko ke-i di dalam overlay.
export function shopRowRect(i) {
  return { x: OVERLAY.x + 24, y: OVERLAY.y + 64 + i * 42, w: OVERLAY.w - 48, h: 38 };
}

// Baris pesanan ke-i di panel kanan (tombol Kirim di ujung kanan baris).
export function orderRowRect(i) {
  const y = 346 + i * 66;
  return { x: PANEL.rightX + 12, y, w: PANEL.rightW - 24, h: 60 };
}

export function orderSendRect(i) {
  const r = orderRowRect(i);
  return { x: r.x + r.w - ORDER_BTN.w - 8, y: r.y + 15, w: ORDER_BTN.w, h: ORDER_BTN.h };
}

export function closeRect() {
  return { x: OVERLAY.x + OVERLAY.w - 116, y: OVERLAY.y + 14, w: 100, h: 32 };
}

// Klik di layar bermain. Mengembalikan nama aksi untuk main.js.
export function clickPlay(world, x, y) {
  // Toolbar alat.
  for (let i = 0; i < 5; i += 1) {
    if (inRect(x, y, toolRect(i))) { world.tool = i; return 'tool'; }
  }
  // Sabuk benih.
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    if (inRect(x, y, seedRect(i))) {
      world.selectedSeed = CROP_ORDER[i];
      world.tool = 1;
      return 'seed';
    }
  }
  if (inRect(x, y, BTN.shop)) return 'shop';
  if (inRect(x, y, BTN.market)) return 'market';
  if (inRect(x, y, BTN.sleep)) return 'sleep';
  // Tombol Kirim pesanan.
  for (let i = 0; i < world.orders.length; i += 1) {
    const o = world.orders[i];
    if (o.done) continue;
    if (inRect(x, y, orderSendRect(i))) {
      if (harvestCount(world, o.crop, o.minQuality) >= o.qty) {
        takeHarvest(world, o.crop, o.minQuality, o.qty);
        world.coins += o.reward;
        world.stats.earned += o.reward;
        o.done = true;
        say(world, `Pesanan ${o.from} terkirim — +${o.reward} koin.`);
        return 'order';
      }
      say(world, `Panen belum cukup untuk pesanan ${o.from}.`);
      return 'order-fail';
    }
  }
  // Klik petak kebun: pakai alat yang dipilih.
  const gx = x - GARDEN.originX;
  const gy = y - GARDEN.originY;
  const stepX = GARDEN.plotW + GARDEN.gapX;
  const stepY = GARDEN.plotH + GARDEN.gapY;
  const col = Math.floor(gx / stepX);
  const row = Math.floor(gy / stepY);
  if (col >= 0 && col < GARDEN.cols && row >= 0 && row < GARDEN.rows) {
    const lx = gx - col * stepX;
    const ly = gy - row * stepY;
    if (lx <= GARDEN.plotW && ly <= GARDEN.plotH) {
      const plot = plotAt(world, col, row);
      world.cursor = { col, row };
      if (useToolOn(world, plot)) return 'used';
      return 'used-fail';
    }
  }
  return null;
}

// Klik di toko: beli item baris ke-i, atau tutup.
export function clickShop(world, x, y) {
  if (inRect(x, y, closeRect())) return 'close';
  const items = shopItems(world);
  for (let i = 0; i < items.length; i += 1) {
    if (inRect(x, y, shopRowRect(i))) {
      const msg = buyItem(world, items[i]);
      if (msg) say(world, msg);
      return 'bought';
    }
  }
  return null;
}

// Klik di pasar: jual semua panen satu baris (satu jenis + kualitas).
export function clickMarket(world, x, y) {
  if (inRect(x, y, closeRect())) return 'close';
  const rows = marketRows(world);
  for (let i = 0; i < rows.length; i += 1) {
    if (inRect(x, y, marketRowRect(i))) {
      const r = rows[i];
      const value = sellValue(r.crop, r.quality, world.prices.mult[r.crop], world.day - r.storedDay) * r.count;
      takeHarvest(world, r.crop, r.quality, r.count);
      world.coins += value;
      world.stats.earned += value;
      say(world, `Menjual ${r.count}x ${cropById(r.crop).name} — +${value} koin.`);
      return 'sold';
    }
  }
  return null;
}

// Baris jualan pasar: tiap jenis panen + kualitas yang dimiliki.
export function marketRows(world) {
  const rows = [];
  for (const [crop, byQ] of Object.entries(world.harvest)) {
    for (const [q, slot] of Object.entries(byQ)) {
      rows.push({ crop, quality: Number(q), count: slot.count, storedDay: slot.storedDay });
    }
  }
  return rows;
}

export function marketRowRect(i) {
  return { x: OVERLAY.x + 24, y: OVERLAY.y + 64 + i * 42, w: OVERLAY.w - 48, h: 38 };
}

export function marketEmpty(world) {
  return totalHarvestCount(world) === 0;
}

// Baris pilihan entri festival: tiap jenis panen + kualitas.
export function festivalRows(world) {
  return marketRows(world);
}

export function festivalRowRect(i) {
  return { x: OVERLAY.x + 24, y: OVERLAY.y + 150 + i * 42, w: OVERLAY.w - 48, h: 38 };
}
