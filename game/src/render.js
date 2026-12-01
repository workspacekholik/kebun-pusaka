// Kebun Pusaka — render.js
// Semua gambar digambar via Canvas 2D — tanpa aset gambar, tanpa network.
// Bedeng sebagai hero: 60%+ layar adalah kebun; HUD menepi ke tepi.
// Palet: tanah terakota hangat, hijau daun pisang, langit senja jingga.

import { VIEW, GARDEN, PANEL, PALETTE, QUALITY_NAMES, QUALITY_COLORS, SEASON_NAMES } from './config.js';
import { CROP_ORDER, cropById, growthStage, isMature } from './crops.js';
import { soilColor } from './soil.js';
import { seasonOfDay, dayInSeason, pasaranOfDay } from './seasons.js';
import { TOOL_NAMES } from './craft.js';
import { shopItems } from './craft.js';
import { sellValue, orderLabel } from './market.js';
import { TOOLBAR, SEEDBELT, BTN, OVERLAY, toolRect, seedRect, shopRowRect, marketRowRect, marketRows, festivalRowRect, festivalRows, orderRowRect, orderSendRect, closeRect } from './hud.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_SHOP = 'shop';
export const SCREEN_MARKET = 'market';
export const SCREEN_SUMMARY = 'summary';
export const SCREEN_FESTIVAL = 'festival';
export const SCREEN_WON = 'won';
export const SCREEN_LOST = 'lost';
export const SCREEN_PAUSED = 'paused';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align, weight) {
  ctx.fillStyle = color || PALETTE.ink;
  ctx.font = `${weight || '600'} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(255,246,221,0.96)';
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.paperEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

// --- Tanaman: siluet berbeda tiap jenis & tahap ---
function drawPlant(ctx, plot, px, py, pw, ph) {
  const crop = cropById(plot.crop);
  const stage = growthStage(crop, plot.age);
  const cx = px + pw / 2;
  const base = py + ph - 14;
  const mature = isMature(crop, plot.age);
  const wilt = plot.wilted || plot.dead;
  const leaf = wilt ? '#8a7a4a' : crop.leaf;
  ctx.save();
  if (wilt) ctx.globalAlpha = 0.75;
  if (stage === 0) {
    // Kecambah: dua daun kecil.
    ctx.fillStyle = leaf;
    ctx.beginPath(); ctx.ellipse(cx - 6, base - 6, 7, 4, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 6, base - 6, 7, 4, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = leaf; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - 8); ctx.stroke();
  } else if (stage === 1) {
    ctx.fillStyle = leaf;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath(); ctx.ellipse(cx + i * 10, base - 12, 9, 6, i * 0.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#4a7a2e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - 12); ctx.stroke();
  } else {
    drawMaturePlant(ctx, crop, cx, base, stage, mature, plot);
  }
  if (plot.dead) {
    ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - 12, base - 26); ctx.lineTo(cx + 12, base - 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 12, base - 26); ctx.lineTo(cx - 12, base - 2); ctx.stroke();
  }
  ctx.restore();
}

function drawMaturePlant(ctx, crop, cx, base, stage, mature, plot) {
  const h = stage === 2 ? 34 : 46;
  if (crop.id === 'jagung') {
    // Menjulang: batang tinggi + tongkol kuning.
    ctx.strokeStyle = '#4c9a2a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - h - 18); ctx.stroke();
    ctx.fillStyle = '#4c9a2a';
    ctx.beginPath(); ctx.ellipse(cx - 12, base - h, 14, 5, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 12, base - h - 6, 14, 5, 0.6, 0, Math.PI * 2); ctx.fill();
    if (mature) {
      ctx.fillStyle = '#f2c230';
      rr(ctx, cx - 7, base - h - 6, 14, 24, 6); ctx.fill();
      ctx.fillStyle = '#e8a91c';
      for (let i = 0; i < 3; i += 1) { ctx.fillRect(cx - 5, base - h + 2 + i * 7, 10, 2); }
    }
    return;
  }
  if (crop.id === 'padi') {
    // Malai keemasan di atas air sawah.
    ctx.strokeStyle = '#7fb069'; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath(); ctx.moveTo(cx + i * 9, base); ctx.quadraticCurveTo(cx + i * 11, base - h, cx + i * 8, base - h - 8); ctx.stroke();
      if (mature) {
        ctx.fillStyle = '#e8c96a';
        ctx.beginPath(); ctx.ellipse(cx + i * 8, base - h - 10, 4, 8, i * 0.2, 0, Math.PI * 2); ctx.fill();
      }
    }
    return;
  }
  if (crop.id === 'singkong') {
    // Daun menjari khas singkong.
    ctx.strokeStyle = '#3a7d44'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - h); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (let i = 0; i < 5; i += 1) {
      const a = -Math.PI / 2 + (i - 2) * 0.45;
      ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * 16, base - h + Math.sin(a) * 14, 12, 5, a, 0, Math.PI * 2); ctx.fill();
    }
    if (mature) { ctx.fillStyle = '#8a5a2b'; rr(ctx, cx - 10, base - 8, 20, 8, 4); ctx.fill(); }
    return;
  }
  // Semak umum (kangkung, cabai, tomat, melon, stroberi): rumpun daun + buah.
  ctx.fillStyle = crop.leaf;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath(); ctx.ellipse(cx + i * 13, base - h + 12, 15, 10, i * 0.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.beginPath(); ctx.ellipse(cx, base - h + 2, 18, 12, 0, 0, Math.PI * 2); ctx.fill();
  if (!mature) return;
  ctx.fillStyle = crop.fruit;
  if (crop.id === 'melon') {
    const r = plot.giant ? 26 : 16;
    ctx.beginPath(); ctx.arc(cx, base - 10, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7fae62'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, base - 10, r - 5, 0, Math.PI * 2); ctx.stroke();
    if (plot.giant) { text(ctx, 'RAKSASA', cx, base - 34, 11, '#b8860b', 'center', '800'); }
  } else if (crop.id === 'cabai') {
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath(); ctx.ellipse(cx - 12 + i * 8, base - h + 14 + (i % 2) * 6, 3, 7, 0.3, 0, Math.PI * 2); ctx.fill();
    }
  } else if (crop.id === 'kangkung') {
    ctx.fillStyle = '#57b25e';
    for (let i = 0; i < 5; i += 1) { ctx.beginPath(); ctx.arc(cx - 14 + i * 7, base - h + 8, 4, 0, Math.PI * 2); ctx.fill(); }
  } else {
    const spots = [[-10, -h + 12], [8, -h + 6], [0, -h + 18]];
    for (const [dx, dy] of spots) { ctx.beginPath(); ctx.arc(cx + dx, base + dy, 6, 0, Math.PI * 2); ctx.fill(); }
  }
}

// --- Petani + gembor di tangan ---
function drawFarmer(ctx, x, y, tool, walking) {
  const bob = walking ? Math.sin(Date.now() / 90) * 2 : 0;
  ctx.save();
  ctx.translate(x, y + bob);
  // Caping (topi kerucut khas petani).
  ctx.fillStyle = '#e8d9a0';
  ctx.beginPath(); ctx.moveTo(-16, -46); ctx.quadraticCurveTo(0, -62, 16, -46); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b89a55'; ctx.lineWidth = 1.5; ctx.stroke();
  // Kepala & badan (baju lurik).
  ctx.fillStyle = '#f2c89b'; ctx.beginPath(); ctx.arc(0, -40, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a4a2b'; rr(ctx, -11, -32, 22, 24, 6); ctx.fill();
  ctx.strokeStyle = '#e8d9a0'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-11, -24); ctx.lineTo(11, -24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-11, -16); ctx.lineTo(11, -16); ctx.stroke();
  // Kaki.
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(-6, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, -8); ctx.lineTo(6, 0); ctx.stroke();
  // Alat di tangan kanan.
  if (tool === 2) {
    // Gembor: kaleng biru + moncong + tetes air.
    ctx.fillStyle = '#2b6cb0'; rr(ctx, 10, -30, 18, 14, 4); ctx.fill();
    ctx.strokeStyle = '#2b6cb0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(28, -26); ctx.lineTo(38, -14); ctx.stroke();
    ctx.fillStyle = '#7fb8e8';
    ctx.beginPath(); ctx.arc(38, -10, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(40, -4, 2, 0, Math.PI * 2); ctx.fill();
  } else if (tool === 0) {
    ctx.strokeStyle = '#6b421e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(10, -28); ctx.lineTo(24, -6); ctx.stroke();
    ctx.fillStyle = '#9aa0a6'; ctx.beginPath(); ctx.moveTo(24, -6); ctx.lineTo(32, -2); ctx.lineTo(26, 2); ctx.closePath(); ctx.fill();
  } else if (tool === 4) {
    ctx.strokeStyle = '#c0c0c0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(24, -18, 10, -0.6, 1.8); ctx.stroke();
  } else if (tool === 3) {
    ctx.fillStyle = '#6b4a1a'; ctx.beginPath(); ctx.arc(20, -20, 7, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#57b25e'; ctx.beginPath(); ctx.arc(20, -22, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(14, -16, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// --- Layar utama ---
export function drawWorld(ctx, world, screen, time) {
  const raining = world.raining && screen === SCREEN_PLAY;
  // Langit & tanah.
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, raining ? PALETTE.skyRainTop : PALETTE.skyTop);
  grad.addColorStop(1, raining ? PALETTE.skyRainBottom : PALETTE.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, PANEL.topH, VIEW.width, VIEW.height - PANEL.topH);
  ctx.fillStyle = PALETTE.grassDark;
  for (let i = 0; i < 40; i += 1) {
    const gx = (i * 173) % VIEW.width;
    const gy = 90 + ((i * 97) % 500);
    ctx.beginPath(); ctx.ellipse(gx, gy, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  }
  drawTopBar(ctx, world);
  drawGarden(ctx, world, time);
  drawRightPanel(ctx, world);
  drawBottomBar(ctx, world);
  if (raining) drawRain(ctx, time);
}

function drawTopBar(ctx, world) {
  ctx.fillStyle = 'rgba(58,42,22,0.92)';
  ctx.fillRect(0, 0, VIEW.width, PANEL.topH);
  text(ctx, '🌾 KEBUN PUSAKA', 28, 26, 26, '#ffe9b0', 'left', '800');
  text(ctx, 'Warisan kebun nenek di lereng desa', 28, 52, 12, '#d9c9a0');
  const season = seasonOfDay(world.day);
  const calX = 330;
  text(ctx, `Hari ${world.day}/28  •  ${SEASON_NAMES[season]} ${season === 'kemarau' ? '☀️' : '🌧️'}  •  ${pasaranOfDay(world.day)}`, calX, 24, 17, '#fff6dd', 'left', '700');
  // Kalender 14 titik musim ini.
  for (let i = 0; i < 14; i += 1) {
    const dx = calX + 8 + i * 20;
    const done = i < dayInSeason(world.day) - 1;
    const today = i === dayInSeason(world.day) - 1;
    ctx.fillStyle = today ? '#e8a91c' : done ? '#7fae4e' : 'rgba(255,246,221,0.35)';
    ctx.beginPath(); ctx.arc(dx, 52, today ? 8 : 6, 0, Math.PI * 2); ctx.fill();
    if (today) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }
  }
  // Koin & energi.
  text(ctx, `🪙 ${world.coins} koin`, 700, 26, 18, '#ffd94d', 'left', '800');
  text(ctx, `Target: ${5000} koin`, 700, 50, 12, '#d9c9a0');
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 830, 16, 110, 16, 8); ctx.fill();
  ctx.fillStyle = world.energy > 30 ? '#7fae4e' : '#c0392b';
  rr(ctx, 830, 16, Math.max(4, 110 * world.energy / 100), 16, 8); ctx.fill();
  text(ctx, `⚡ ${world.energy}`, 950, 25, 14, '#fff6dd', 'left', '700');
  text(ctx, world.raining ? '🌧️ Hujan' : (season === 'kemarau' ? '☀️ Terik' : '☁️ Mendung'), 950, 50, 12, '#d9c9a0');
}

function drawGarden(ctx, world, time) {
  for (const plot of world.plots) {
    const px = GARDEN.originX + plot.col * (GARDEN.plotW + GARDEN.gapX);
    const py = GARDEN.originY + plot.row * (GARDEN.plotH + GARDEN.gapY);
    // Tanah: warna dari kelembapan; sawah berair menggenang.
    ctx.fillStyle = soilColor(plot);
    rr(ctx, px, py, GARDEN.plotW, GARDEN.plotH, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(58,42,22,0.35)'; ctx.lineWidth = 2; ctx.stroke();
    if (plot.paddy) {
      ctx.fillStyle = 'rgba(127,184,201,0.55)';
      rr(ctx, px + 4, py + GARDEN.plotH - 26, GARDEN.plotW - 8, 20, 6); ctx.fill();
      text(ctx, 'SAWAH', px + 10, py + GARDEN.plotH - 30, 10, '#bfe3ef', 'left', '800');
    }
    if (plot.tilled && !plot.paddy) {
      // Alur cangkul.
      ctx.strokeStyle = 'rgba(58,42,22,0.25)'; ctx.lineWidth = 2;
      for (let i = 1; i <= 3; i += 1) {
        ctx.beginPath(); ctx.moveTo(px + 8, py + i * 28); ctx.lineTo(px + GARDEN.plotW - 8, py + i * 28); ctx.stroke();
      }
    }
    if (plot.tilled && plot.water === 0 && !plot.paddy) {
      // Retak kering.
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px + 30, py + 20); ctx.lineTo(px + 44, py + 34); ctx.lineTo(px + 36, py + 50); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px + 90, py + 60); ctx.lineTo(px + 102, py + 76); ctx.stroke();
    }
    if (plot.water >= 2 && plot.tilled) {
      // Kilau basah.
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.beginPath(); ctx.ellipse(px + 30, py + 18, 22, 5, -0.3, 0, Math.PI * 2); ctx.fill();
    }
    if (plot.crop) drawPlant(ctx, plot, px, py, GARDEN.plotW, GARDEN.plotH);
    if (plot.crop && isMature(cropById(plot.crop), plot.age)) {
      // Siap panen: berkilau + label.
      ctx.fillStyle = 'rgba(232,169,28,0.9)';
      rr(ctx, px + GARDEN.plotW / 2 - 34, py + 6, 68, 18, 9); ctx.fill();
      text(ctx, 'PANEN!', px + GARDEN.plotW / 2, py + 16, 11, '#3a2a16', 'center', '800');
    }
    if (plot.wilted && !plot.dead) text(ctx, '🥀 layu', px + GARDEN.plotW / 2, py + GARDEN.plotH - 8, 11, '#fff', 'center', '700');
    if (plot.dead) text(ctx, '✝ mati', px + GARDEN.plotW / 2, py + GARDEN.plotH - 8, 11, '#fff', 'center', '700');
    // Tetes air per petak (0–3).
    if (plot.tilled) {
      for (let i = 0; i < 3; i += 1) {
        ctx.fillStyle = i < plot.water ? '#4aa3df' : 'rgba(255,255,255,0.35)';
        ctx.beginPath(); ctx.arc(px + 14 + i * 14, py + GARDEN.plotH - 12, 5, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (plot.compost) text(ctx, '🌿', px + GARDEN.plotW - 18, py + 16, 14, '#fff', 'center');
    if (plot.pest) {
      // Burung hinggap di petak.
      ctx.fillStyle = '#3a3a3a';
      ctx.beginPath(); ctx.ellipse(px + GARDEN.plotW / 2, py + 30, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(px + GARDEN.plotW / 2 + 10, py + 24, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8a91c'; ctx.beginPath(); ctx.moveTo(px + GARDEN.plotW / 2 + 15, py + 24); ctx.lineTo(px + GARDEN.plotW / 2 + 21, py + 26); ctx.lineTo(px + GARDEN.plotW / 2 + 15, py + 28); ctx.closePath(); ctx.fill();
      text(ctx, '🐦 hama!', px + GARDEN.plotW / 2, py + 52, 11, '#fff', 'center', '800');
    }
    if (plot.memedi) {
      // Memedi Sawah: caping + baju lurik di tongkat.
      const mx = px + GARDEN.plotW - 22;
      const my = py + 34;
      ctx.strokeStyle = '#6b421e'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(mx, my + 26); ctx.lineTo(mx, my - 18); ctx.stroke();
      ctx.strokeStyle = '#6b421e'; ctx.beginPath(); ctx.moveTo(mx - 14, my - 6); ctx.lineTo(mx + 14, my - 6); ctx.stroke();
      ctx.fillStyle = '#b85450'; rr(ctx, mx - 13, my - 14, 26, 20, 4); ctx.fill();
      ctx.fillStyle = '#e8d9a0';
      ctx.beginPath(); ctx.moveTo(mx - 12, my - 14); ctx.quadraticCurveTo(mx, my - 30, mx + 12, my - 14); ctx.closePath(); ctx.fill();
    }
    if (plot.sprinkler) {
      ctx.fillStyle = '#8a5a2b'; rr(ctx, px + 8, py + GARDEN.plotH - 30, 12, 22, 3); ctx.fill();
      ctx.fillStyle = '#4aa3df';
      ctx.beginPath(); ctx.arc(px + 14, py + GARDEN.plotH - 32, 6, 0, Math.PI * 2); ctx.fill();
    }
    // Kursor petak yang dipilih.
    if (world.cursor.col === plot.col && world.cursor.row === plot.row) {
      ctx.strokeStyle = '#e8a91c'; ctx.lineWidth = 3;
      rr(ctx, px - 2, py - 2, GARDEN.plotW + 4, GARDEN.plotH + 4, 10); ctx.stroke();
    }
  }
  // Petani berdiri di petak kursor, memegang alat.
  const cpx = GARDEN.originX + world.cursor.col * (GARDEN.plotW + GARDEN.gapX) + GARDEN.plotW / 2;
  const cpy = GARDEN.originY + world.cursor.row * (GARDEN.plotH + GARDEN.gapY) + GARDEN.plotH - 6;
  drawFarmer(ctx, cpx, cpy, world.tool, time % 2 === 0);
  // Nama tanaman di petak kursor.
  const cur = world.plots[world.cursor.row * GARDEN.cols + world.cursor.col];
  if (cur && cur.crop) {
    const crop = cropById(cur.crop);
    const label = `${crop.name} ${cur.age}/${crop.days} hari${cur.wilted ? ' — LAYU, siram!' : ''}${cur.dead ? ' — MATI' : ''}`;
    ctx.fillStyle = 'rgba(58,42,22,0.9)';
    rr(ctx, cpx - 110, cpy - 96, 220, 24, 8); ctx.fill();
    text(ctx, label, cpx, cpy - 84, 12, '#ffe9b0', 'center', '700');
  }
  if (world.pendingPlace) {
    ctx.fillStyle = 'rgba(58,42,22,0.9)';
    rr(ctx, 28, 566, 420, 28, 8); ctx.fill();
    text(ctx, `Klik petak kosong untuk memasang ${world.pendingPlace === 'memedi' ? 'Memedi Sawah' : 'Sprinkler Bambu'} (Esc batal).`, 40, 581, 13, '#ffe9b0', 'left', '700');
  }
}

function drawRightPanel(ctx, world) {
  const x = PANEL.rightX;
  const w = PANEL.rightW;
  panel(ctx, x, 92, w, 502);
  // Misi Festival.
  text(ctx, '🎪 MISI: FESTIVAL PANEN — HARI 28', x + 16, 112, 13, '#7b4ba6', 'left', '800');
  text(ctx, `Kumpulkan ${5000} koin: ${world.coins} / 5000`, x + 16, 134, 13, PALETTE.ink);
  ctx.fillStyle = 'rgba(123,75,166,0.2)'; rr(ctx, x + 16, 144, w - 32, 12, 6); ctx.fill();
  ctx.fillStyle = '#7b4ba6'; rr(ctx, x + 16, 144, Math.max(4, (w - 32) * Math.min(1, world.coins / 5000)), 12, 6); ctx.fill();
  text(ctx, `Festival minta: ${cropById(world.festivalCrop).name} UNGGUL`, x + 16, 172, 13, PALETTE.ink, 'left', '700');
  text(ctx, 'Menang = 5000 koin + juara Festival.', x + 16, 190, 11, PALETTE.inkSoft);
  ctx.strokeStyle = PALETTE.paperEdge; ctx.beginPath(); ctx.moveTo(x + 12, 202); ctx.lineTo(x + w - 12, 202); ctx.stroke();
  // Pasar Pagi.
  text(ctx, '☀️ PASAR PAGI — HARGA HARI INI', x + 16, 220, 13, '#b85450', 'left', '800');
  const ups = world.prices.up;
  const downs = world.prices.down;
  let py = 238;
  for (const id of CROP_ORDER.slice(0, 6)) {
    const crop = cropById(id);
    const m = world.prices.mult[id];
    const arrow = ups.includes(id) ? '▲' : downs.includes(id) ? '▼' : '•';
    const color = ups.includes(id) ? '#2e7d32' : downs.includes(id) ? '#c0392b' : PALETTE.inkSoft;
    text(ctx, `${arrow} ${crop.name}`, x + 16, py, 12, color, 'left', '700');
    text(ctx, `${Math.round(crop.sellPrice * m)} koin`, x + w - 16, py, 12, color, 'right');
    py += 15;
  }
  ctx.strokeStyle = PALETTE.paperEdge; ctx.beginPath(); ctx.moveTo(x + 12, 322); ctx.lineTo(x + w - 12, 322); ctx.stroke();
  // Papan pesanan.
  text(ctx, '📋 PAPAN PESANAN TETANGGA', x + 16, 336, 13, '#2b6cb0', 'left', '800');
  for (let i = 0; i < world.orders.length; i += 1) {
    const o = world.orders[i];
    const r = orderRowRect(i);
    ctx.fillStyle = o.done ? 'rgba(127,174,78,0.25)' : 'rgba(43,108,176,0.08)';
    rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = PALETTE.paperEdge; ctx.stroke();
    text(ctx, orderLabel(o), r.x + 10, r.y + 18, 12, PALETTE.ink, 'left', '700');
    const have = (() => {
      let n = 0;
      const byQ = world.harvest[o.crop] || {};
      for (const [q, s] of Object.entries(byQ)) if (Number(q) >= o.minQuality) n += s.count;
      return n;
    })();
    text(ctx, o.done ? '✅ Terkirim' : `Punya: ${have}/${o.qty}`, r.x + 10, r.y + 42, 11, o.done ? '#2e7d32' : PALETTE.inkSoft);
    if (!o.done) {
      const b = orderSendRect(i);
      ctx.fillStyle = have >= o.qty ? '#2e7d32' : '#9aa0a6';
      rr(ctx, b.x, b.y, b.w, b.h, 6); ctx.fill();
      text(ctx, 'Kirim', b.x + b.w / 2, b.y + b.h / 2 + 1, 12, '#fff', 'center', '800');
    }
  }
  text(ctx, 'Panen Unggul dijual 3x lipat — simpan untuk Festival!', x + 16, 580, 11, PALETTE.inkSoft);
}

function drawBottomBar(ctx, world) {
  ctx.fillStyle = 'rgba(58,42,22,0.92)';
  ctx.fillRect(0, PANEL.bottomY, VIEW.width, VIEW.height - PANEL.bottomY);
  // Toolbar alat 1–5.
  for (let i = 0; i < 5; i += 1) {
    const r = toolRect(i);
    const active = world.tool === i;
    ctx.fillStyle = active ? '#e8a91c' : 'rgba(255,246,221,0.16)';
    rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    if (active) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }
    const icons = ['⛏️', '🌱', '🚰', '🌿', '🌾'];
    text(ctx, `${icons[i]} ${TOOL_NAMES[i]}`, r.x + r.w / 2, r.y + 16, 12, active ? '#3a2a16' : '#fff6dd', 'center', '800');
    text(ctx, `[${i + 1}]`, r.x + r.w / 2, r.y + 34, 10, active ? '#3a2a16' : '#d9c9a0', 'center');
  }
  // Sabuk benih.
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    const id = CROP_ORDER[i];
    const crop = cropById(id);
    const r = seedRect(i);
    const active = world.selectedSeed === id && world.tool === 1;
    ctx.fillStyle = active ? '#7fae4e' : 'rgba(255,246,221,0.16)';
    rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    if (active) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }
    text(ctx, crop.name.slice(0, 5), r.x + r.w / 2, r.y + 14, 10, '#fff6dd', 'center', '700');
    text(ctx, `x${world.seeds[id] || 0}`, r.x + r.w / 2, r.y + 32, 11, '#ffd94d', 'center', '800');
  }
  // Tombol aksi.
  const btns = [
    { r: BTN.shop, label: '🛒 Toko', sub: 'Benih' },
    { r: BTN.market, label: '💰 Jual', sub: 'Panen' },
    { r: BTN.sleep, label: '😴 Tidur', sub: '[Enter]' },
  ];
  for (const b of btns) {
    ctx.fillStyle = b.r === BTN.sleep ? '#7b4ba6' : '#e8a91c';
    rr(ctx, b.r.x, b.r.y, b.r.w, b.r.h, 8); ctx.fill();
    text(ctx, b.label, b.r.x + b.r.w / 2, b.r.y + 16, 13, b.r === BTN.sleep ? '#fff' : '#3a2a16', 'center', '800');
    text(ctx, b.sub, b.r.x + b.r.w / 2, b.r.y + 34, 10, b.r === BTN.sleep ? '#e8d9f0' : '#5a4a2a', 'center');
  }
  // Log + petunjuk.
  text(ctx, world.log[0] || '', 28, 682, 13, '#ffe9b0', 'left', '600');
  text(ctx, 'WASD gerak • E pakai alat • Q ganti benih • Tab pasar • P jeda • M suara', 28, 702, 11, '#d9c9a0');
  const totalHarvest = Object.values(world.harvest).reduce((a, byQ) => a + Object.values(byQ).reduce((x, s) => x + s.count, 0), 0);
  text(ctx, `📦 Panen: ${totalHarvest}  •  🌿 Kompos: ${world.compost}  •  Gembor: ${world.upgrades.gemborSeng ? 'Seng (3 petak)' : 'Bambu (1 petak)'}`, 700, 682, 12, '#d9c9a0');
}

function drawRain(ctx, time) {
  ctx.strokeStyle = 'rgba(174,194,224,0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 60; i += 1) {
    const x = (i * 97 + time * 340) % VIEW.width;
    const y = (i * 53 + time * 520) % VIEW.height;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14); ctx.stroke();
  }
  // Genangan: lingkaran riak di tanah basah.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 12; i += 1) {
    const x = (i * 211 + 40) % VIEW.width;
    const y = 120 + ((i * 149) % 460);
    const r = 4 + ((time * 20 + i * 7) % 10);
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.4, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

// --- Overlay ---
function drawOverlayShell(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(20,16,8,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, OVERLAY.x, OVERLAY.y, OVERLAY.w, OVERLAY.h);
  text(ctx, title, OVERLAY.x + 24, OVERLAY.y + 30, 22, PALETTE.ink, 'left', '800');
  if (subtitle) text(ctx, subtitle, OVERLAY.x + 24, OVERLAY.y + 52, 13, PALETTE.inkSoft);
  const c = closeRect();
  ctx.fillStyle = '#c0392b'; rr(ctx, c.x, c.y, c.w, c.h, 6); ctx.fill();
  text(ctx, '✕ Tutup', c.x + c.w / 2, c.y + c.h / 2 + 1, 12, '#fff', 'center', '800');
}

export function drawOverlay(ctx, world, screen) {
  if (screen === SCREEN_TITLE) {
    ctx.fillStyle = 'rgba(20,16,8,0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    panel(ctx, 340, 150, 600, 400);
    text(ctx, '🌾 KEBUN PUSAKA', 640, 210, 40, '#7b4ba6', 'center', '800');
    text(ctx, 'Warisan kebun nenek — 2 musim, 28 hari, 1 Festival Panen.', 640, 252, 15, PALETTE.ink, 'center');
    text(ctx, 'Cangkul → tanam → siram → panen. Tanah yang kering membunuh', 640, 286, 14, PALETTE.inkSoft, 'center');
    text(ctx, 'tanaman; tanah basah terlihat gelap. Kumpulkan 5.000 koin', 640, 308, 14, PALETTE.inkSoft, 'center');
    text(ctx, 'DAN menangkan Festival Panen Hari 28 dengan 1 panen UNGGUL.', 640, 330, 14, PALETTE.inkSoft, 'center');
    text(ctx, 'WASD gerak • klik petak untuk memakai alat • 1–5 ganti alat', 640, 372, 13, PALETTE.ink, 'center', '700');
    ctx.fillStyle = '#2e7d32'; rr(ctx, 520, 410, 240, 52, 10); ctx.fill();
    text(ctx, '▶  MULAI BERKEBUN', 640, 437, 18, '#fff', 'center', '800');
    text(ctx, 'Enter / klik untuk mulai', 640, 492, 12, PALETTE.inkSoft, 'center');
    return;
  }
  if (screen === SCREEN_SHOP) {
    drawOverlayShell(ctx, '🛒 Toko Benih — Pasar Pagi', `Koin: ${world.coins}  •  Klik baris untuk membeli`);
    const items = shopItems(world);
    for (let i = 0; i < items.length; i += 1) {
      const r = shopRowRect(i);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(139,90,43,0.08)' : 'rgba(139,90,43,0.02)';
      rr(ctx, r.x, r.y, r.w, r.h, 6); ctx.fill();
      text(ctx, items[i].name, r.x + 10, r.y + 12, 13, PALETTE.ink, 'left', '700');
      text(ctx, items[i].desc, r.x + 10, r.y + 28, 11, PALETTE.inkSoft);
      text(ctx, `${items[i].price} koin`, r.x + r.w - 10, r.y + 19, 13, world.coins >= items[i].price ? '#2e7d32' : '#c0392b', 'right', '800');
    }
    return;
  }
  if (screen === SCREEN_MARKET) {
    drawOverlayShell(ctx, '💰 Jual Panen — Pasar Pagi', 'Harga hari ini berlaku — panen lewat 3 hari harganya turun 30%');
    const rows = marketRows(world);
    if (rows.length === 0) {
      text(ctx, 'Belum ada panen. Tanam dulu, siram tiap hari, lalu panen!', OVERLAY.x + 24, OVERLAY.y + 120, 15, PALETTE.inkSoft, 'left');
      return;
    }
    for (let i = 0; i < rows.length; i += 1) {
      const r = rows[i];
      const rect = marketRowRect(i);
      const unit = sellValue(r.crop, r.quality, world.prices.mult[r.crop], world.day - r.storedDay);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(139,90,43,0.08)' : 'rgba(139,90,43,0.02)';
      rr(ctx, rect.x, rect.y, rect.w, rect.h, 6); ctx.fill();
      const qcol = QUALITY_COLORS[r.quality];
      ctx.fillStyle = qcol; rr(ctx, rect.x + 10, rect.y + 9, 64, 20, 5); ctx.fill();
      text(ctx, QUALITY_NAMES[r.quality], rect.x + 42, rect.y + 19, 11, '#fff', 'center', '800');
      text(ctx, `${r.count}x ${cropById(r.crop).name}`, rect.x + 86, rect.y + 19, 13, PALETTE.ink, 'left', '700');
      text(ctx, `Jual semua: ${unit * r.count} koin (${unit}/buah)`, rect.x + rect.w - 10, rect.y + 19, 13, '#2e7d32', 'right', '800');
    }
    const my = OVERLAY.y + 64 + rows.length * 42 + 24;
    text(ctx, 'Tips: jual saat harga ▲, simpan panen Unggul untuk Festival Panen Hari 28.', OVERLAY.x + 24, my, 13, PALETTE.inkSoft);
    return;
  }
  if (screen === SCREEN_SUMMARY) {
    const s = world.summary;
    drawOverlayShell(ctx, `🌙 Ringkasan Hari ${s ? s.day - 1 : world.day} → Hari ${world.day}`, 'Hari berakhir bersih — semua yang terjadi semalam:');
    const lines = s ? s.lines : [];
    lines.forEach((l, i) => text(ctx, `• ${l}`, OVERLAY.x + 24, OVERLAY.y + 90 + i * 26, 14, PALETTE.ink));
    const y = OVERLAY.y + 90 + lines.length * 26 + 16;
    text(ctx, `Koin: ${world.coins}  •  Energi pulih penuh (100)  •  Hari ${world.day}/28 — ${seasonOfDay(world.day) === 'kemarau' ? 'KEMARAU ☀️' : 'HUJAN 🌧️'}`, OVERLAY.x + 24, y, 14, PALETTE.ink, 'left', '700');
    ctx.fillStyle = '#2e7d32'; rr(ctx, OVERLAY.x + 24, y + 30, 220, 44, 8); ctx.fill();
    text(ctx, '▶ Lanjut ke Hari ' + world.day, OVERLAY.x + 134, y + 53, 15, '#fff', 'center', '800');
    return;
  }
  if (screen === SCREEN_FESTIVAL) {
    drawOverlayShell(ctx, '🎪 FESTIVAL PANEN — HARI 28', `Festival minta: ${cropById(world.festivalCrop).name} UNGGUL  •  Pilih 1 panen terbaikmu untuk diadu`);
    const rows = festivalRows(world);
    if (rows.length === 0) {
      text(ctx, 'Kamu tidak punya panen sama sekali — Festival tidak bisa dimenangkan.', OVERLAY.x + 24, OVERLAY.y + 130, 15, '#c0392b', 'left', '700');
      return;
    }
    rows.forEach((r, i) => {
      const rect = festivalRowRect(i);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(123,75,166,0.08)' : 'rgba(123,75,166,0.02)';
      rr(ctx, rect.x, rect.y, rect.w, rect.h, 6); ctx.fill();
      const qcol = QUALITY_COLORS[r.quality];
      ctx.fillStyle = qcol; rr(ctx, rect.x + 10, rect.y + 9, 64, 20, 5); ctx.fill();
      text(ctx, QUALITY_NAMES[r.quality], rect.x + 42, rect.y + 19, 11, '#fff', 'center', '800');
      text(ctx, `${r.count}x ${cropById(r.crop).name}${r.crop === world.festivalCrop ? '  ⭐ yang diminta!' : ''}`, rect.x + 86, rect.y + 19, 13, PALETTE.ink, 'left', '700');
    });
    text(ctx, 'Klik satu baris untuk menyerahkan panen itu ke juri Festival.', OVERLAY.x + 24, OVERLAY.y + 120, 13, PALETTE.inkSoft);
    const fy = OVERLAY.y + 150 + rows.length * 42 + 30;
    text(ctx, '🏆 Juara bertahan (Kebun Pak Darno) skor 60–89.', OVERLAY.x + 24, fy, 14, PALETTE.ink, 'left', '700');
    text(ctx, 'Hanya panen UNGGUL dari jenis yang diminta (skor 120) yang pasti menang.', OVERLAY.x + 24, fy + 24, 13, PALETTE.inkSoft);
    text(ctx, `Koinmu: ${world.coins} / 5000 — juara Festival saja belum cukup, koin harus cukup juga!`, OVERLAY.x + 24, fy + 48, 13, PALETTE.inkSoft);
    return;
  }
  if (screen === SCREEN_WON) {
    ctx.fillStyle = 'rgba(20,16,8,0.5)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    panel(ctx, 340, 160, 600, 380);
    text(ctx, '🏆 JUARA FESTIVAL PANEN!', 640, 220, 32, '#b8860b', 'center', '800');
    text(ctx, 'Kamu Juru Kebun Terbaik desa!', 640, 262, 16, PALETTE.ink, 'center', '700');
    text(ctx, `Koin akhir: ${world.coins}  •  Panen: ${world.stats.harvested}  •  Tanaman ditanam: ${world.stats.planted}`, 640, 300, 14, PALETTE.inkSoft, 'center');
    text(ctx, 'Kebun Pusaka nenek kini subur kembali di tanganmu.', 640, 340, 14, PALETTE.ink, 'center');
    text(ctx, 'Tekan R untuk bermain lagi.', 640, 420, 14, PALETTE.inkSoft, 'center');
    return;
  }
  if (screen === SCREEN_LOST) {
    ctx.fillStyle = 'rgba(20,16,8,0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    panel(ctx, 340, 160, 600, 380);
    text(ctx, '🥀 KEBUN LAYU…', 640, 220, 32, '#c0392b', 'center', '800');
    text(ctx, world.resultReason || 'Kebunmu gagal musim ini.', 640, 272, 15, PALETTE.ink, 'center', '700');
    text(ctx, 'Tips: tanam Kangkung (2 hari panen), siram tiap pagi,', 640, 320, 14, PALETTE.inkSoft, 'center');
    text(ctx, 'dan pasang Memedi Sawah sebelum burung datang.', 640, 342, 14, PALETTE.inkSoft, 'center');
    text(ctx, 'Tekan R untuk mencoba lagi.', 640, 420, 14, PALETTE.inkSoft, 'center');
    return;
  }
  if (screen === SCREEN_PAUSED) {
    ctx.fillStyle = 'rgba(20,16,8,0.5)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    text(ctx, '⏸ JEDA — tekan P untuk lanjut', 640, 360, 28, '#fff', 'center', '800');
  }
}
