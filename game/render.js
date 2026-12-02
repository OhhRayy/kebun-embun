// render.js — menggambar kebun ke kanvas.
// Satu tugas: mengubah state menjadi gambar (rumput, bedeng, tanaman di tiap
// tahap, kelembapan, hama, gulma, tukang kebun dengan kaleng siram, hujan,
// partikel air). Tidak ada logika permainan di sini, hanya gambar.

import { growthStage, isReady, plantById } from './plants.js';

export const CANVAS_W = 760;
export const CANVAS_H = 600;
export const COLS = 4;

const PLOT_W = 160;
const GAP_X = 16;

function plotGeometry(rows) {
  const plotH = rows > 3 ? 100 : 124;
  const gapY = rows > 3 ? 12 : 16;
  const y0 = rows > 3 ? 16 : 30;
  const totalW = COLS * PLOT_W + (COLS - 1) * GAP_X;
  const x0 = (CANVAS_W - totalW) / 2;
  return { plotW: PLOT_W, plotH, gapX: GAP_X, gapY, x0, y0 };
}

export function plotRects(rows) {
  const g = plotGeometry(rows);
  const rects = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < COLS; c++) {
      rects.push({
        x: g.x0 + c * (g.plotW + g.gapX),
        y: g.y0 + r * (g.plotH + g.gapY),
        w: g.plotW,
        h: g.plotH,
      });
    }
  }
  return rects;
}

export function plotAt(rows, px, py) {
  const rects = plotRects(rows);
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i];
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function leaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size / 3, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Menggambar satu tanaman pada tahap 1..4, berpusat di (cx, baseY).
function drawPlant(ctx, plant, stage, ready, cx, baseY, s, time) {
  const leafColor = plant.leaf;
  const fruitColor = plant.fruit;
  const sway = Math.sin(time / 500 + cx) * 2;
  ctx.save();
  ctx.translate(sway, 0);
  if (stage === 1) {
    // Kecambah: dua daun kecil.
    leaf(ctx, cx - 4, baseY - 6, 12, -0.5, leafColor);
    leaf(ctx, cx + 4, baseY - 6, 12, 0.5, leafColor);
    ctx.strokeStyle = '#2f7d32';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 8);
    ctx.stroke();
  } else if (stage === 2) {
    // Tanaman muda: batang + daun.
    ctx.strokeStyle = '#2f7d32';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 22 * s);
    ctx.stroke();
    leaf(ctx, cx - 8, baseY - 12 * s, 16, -0.7, leafColor);
    leaf(ctx, cx + 8, baseY - 12 * s, 16, 0.7, leafColor);
    leaf(ctx, cx - 6, baseY - 20 * s, 13, -0.4, leafColor);
    leaf(ctx, cx + 6, baseY - 20 * s, 13, 0.4, leafColor);
  } else if (stage >= 3) {
    drawMaturePlant(ctx, plant, stage, ready, cx, baseY, s, time);
  }
  ctx.restore();
  // Kilau "siap panen" sudah ditunjukkan lewat label bedeng (✦ PANEN ✦),
  // jadi di sini tidak ada teks tambahan yang menumpuk.
}

function drawMaturePlant(ctx, plant, stage, ready, cx, baseY, s, time) {
  const leafColor = plant.leaf;
  const fruitColor = plant.fruit;
  const big = stage === 4 ? 1.25 : 1;
  // Batang / semak dasar.
  ctx.strokeStyle = '#2f7d32';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx, baseY - 34 * s * big);
  ctx.stroke();
  leaf(ctx, cx - 12, baseY - 14 * s, 20, -0.7, leafColor);
  leaf(ctx, cx + 12, baseY - 14 * s, 20, 0.7, leafColor);
  leaf(ctx, cx - 10, baseY - 26 * s, 17, -0.4, leafColor);
  leaf(ctx, cx + 10, baseY - 26 * s, 17, 0.4, leafColor);

  const fruit = (x, y, r) => {
    ctx.fillStyle = fruitColor;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
  };

  if (plant.id === 'wortel') {
    // Daun hijau + ujung wortel oranye menyembul dari tanah.
    ctx.fillStyle = fruitColor;
    ctx.beginPath();
    ctx.moveTo(cx - 9, baseY - 2);
    ctx.lineTo(cx + 9, baseY - 2);
    ctx.lineTo(cx, baseY + 10);
    ctx.closePath();
    ctx.fill();
  } else if (plant.id === 'bunga') {
    // Bunga matahari: kelopak kuning, tengah cokelat.
    const fy = baseY - 46 * s * big;
    ctx.fillStyle = '#f7b731';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 13, fy + Math.sin(a) * 13, 7, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.arc(cx, fy, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (plant.id === 'jagung') {
    // Tongkol jagung kuning di batang tinggi.
    ctx.fillStyle = fruitColor;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 30 * s * big, 7, 13, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8bc34a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 7, baseY - 30 * s * big);
    ctx.lineTo(cx - 14, baseY - 44 * s * big);
    ctx.stroke();
  } else if (plant.id === 'labu') {
    // Labu besar di tanah.
    ctx.fillStyle = fruitColor;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 8, 20 * big, 14 * big, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c96a1e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 20 * big);
    ctx.lineTo(cx, baseY + 4);
    ctx.stroke();
  } else if (plant.id === 'cabai') {
    // Cabai merah memanjang.
    for (const [dx, dy] of [[-10, -26], [8, -30], [0, -20]]) {
      ctx.fillStyle = fruitColor;
      ctx.beginPath();
      ctx.ellipse(cx + dx, baseY + dy * s, 4, 9, dx * 0.05, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (plant.id === 'terong') {
    // Terong ungu menggantung.
    fruit(cx - 9, baseY - 24 * s, 7);
    fruit(cx + 9, baseY - 28 * s, 7);
    ctx.fillStyle = fruitColor;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 18 * s, 6, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Tomat & stroberi: buah bulat merah.
    fruit(cx - 11, baseY - 26 * s, stage === 4 ? 8 : 5);
    fruit(cx + 10, baseY - 30 * s, stage === 4 ? 8 : 5);
    fruit(cx, baseY - 20 * s, stage === 4 ? 7 : 5);
  }
}

function drawWeed(ctx, x, y) {
  ctx.strokeStyle = '#4e7d32';
  ctx.lineWidth = 2;
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y);
    ctx.quadraticCurveTo(x + dx - 3, y - 12, x + dx - 6, y - 18);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('gulma!', x + 12, y - 6);
}

function drawPest(ctx, x, y, time) {
  // Ulat hijau beruas, menggeliat pelan.
  const wiggle = Math.sin(time / 250) * 2;
  ctx.fillStyle = '#7ac74f';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(x + i * 8, y + (i % 2 === 0 ? wiggle : -wiggle), 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(x + 26, y - 2, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ulat!', x + 32, y + 2);
}

function drawGardener(ctx, tool, time, x, y) {
  // Tukang kebun mungil dengan topi jerami, memegang kaleng siram.
  const bob = Math.sin(time / 600) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  // Badan.
  ctx.fillStyle = '#4a7c59';
  roundRect(ctx, -16, -34, 32, 34, 8);
  ctx.fill();
  // Kepala + topi.
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(0, -44, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c33a';
  ctx.beginPath();
  ctx.ellipse(0, -52, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c33a';
  ctx.beginPath();
  ctx.arc(0, -54, 9, Math.PI, 0);
  ctx.fill();
  // Lengan + kaleng siram di tangan.
  const tilt = tool === 'water' ? -0.5 : -0.15;
  ctx.save();
  ctx.translate(14, -24);
  ctx.rotate(tilt);
  ctx.fillStyle = '#8a97a5';
  roundRect(ctx, -4, -8, 22, 16, 4);
  ctx.fill();
  ctx.fillStyle = '#6e7b89';
  ctx.beginPath();
  ctx.moveTo(18, -4);
  ctx.lineTo(30, 2);
  ctx.lineTo(30, 6);
  ctx.lineTo(18, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6e7b89';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-2, 0, 7, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.fillStyle = '#3d2b1f';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(tool === 'water' ? 'Kaleng siram di tangan — klik bedeng untuk menyiram!' : 'Tukang kebun siap bekerja.', x + 42, y - 8);
}

function drawPond(ctx, x, y) {
  ctx.fillStyle = '#5db8d6';
  ctx.beginPath();
  ctx.ellipse(x, y, 52, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8fd6ea';
  ctx.beginPath();
  ctx.ellipse(x - 10, y - 3, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c4a56';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Kolam — air kaleng terisi tiap pagi', x, y + 32);
}

// Gambar seluruh kebun. particles = tetes air yang sedang jatuh.
export function drawGarden(ctx, state, particles, time) {
  const rows = state.plots.length > 12 ? 4 : 3;
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  // Rumput: kotak-kotak hijau lembut.
  for (let gy = 0; gy < 10; gy++) {
    for (let gx = 0; gx < 13; gx++) {
      ctx.fillStyle = (gx + gy) % 2 === 0 ? '#8fce62' : '#86c65a';
      ctx.fillRect(gx * 60, gy * 60, 60, 60);
    }
  }
  // Pagar kayu di atas.
  ctx.fillStyle = '#a98052';
  ctx.fillRect(0, 0, CANVAS_W, 8);
  for (let x = 10; x < CANVAS_W; x += 46) {
    ctx.fillRect(x, 0, 8, 14);
  }

  const rects = plotRects(rows);
  state.plots.forEach((plot, i) => {
    const r = rects[i];
    if (!r) return;
    // Tanah: makin gelap makin lembap.
    const wet = plot.moisture / 100;
    const soilR = Math.round(122 - wet * 52);
    const soilG = Math.round(84 - wet * 30);
    const soilB = Math.round(52 - wet * 16);
    ctx.fillStyle = '#8a6a44';
    roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
    ctx.fill();
    ctx.fillStyle = `rgb(${soilR},${soilG},${soilB})`;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    // Garis alur tanah.
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 2;
    for (let ly = r.y + 18; ly < r.y + r.h - 8; ly += 20) {
      ctx.beginPath();
      ctx.moveTo(r.x + 8, ly);
      ctx.lineTo(r.x + r.w - 8, ly);
      ctx.stroke();
    }
    const cx = r.x + r.w / 2;
    const baseY = r.y + r.h - 26;
    if (plot.crop) {
      const plant = plantById(plot.crop);
      const stage = growthStage(plant, plot.progress);
      const ready = isReady(plant, plot.progress);
      drawPlant(ctx, plant, stage, ready, cx, baseY, rows > 3 ? 0.85 : 1, time);
      // Nama + sisa hari.
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      const label = ready ? `✦ ${plant.name} — PANEN! ✦` : `${plant.name} ${plot.progress}/${plant.daysToHarvest} hr`;
      ctx.fillText(label, cx, r.y + 13);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('bedeng kosong', cx, r.y + r.h / 2 - 6);
    }
    if (plot.weed) drawWeed(ctx, r.x + 10, r.y + r.h - 8);
    if (plot.pest) drawPest(ctx, r.x + r.w - 62, r.y + 34, time);
    // Bilah kelembapan.
    const barW = r.w - 16;
    const barX = r.x + 8;
    const barY = r.y + r.h - 12;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(ctx, barX, barY, barW, 7, 3);
    ctx.fill();
    ctx.fillStyle = plot.moisture < 30 ? '#e0533d' : '#3fa7e0';
    roundRect(ctx, barX, barY, Math.max(7, barW * (plot.moisture / 100)), 7, 3);
    ctx.fill();
    if (plot.moisture < 30 && !plot.crop) {
      // tetap beri tahu tanah kering
    } else if (plot.moisture < 30) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('kering!', r.x + r.w - 6, barY - 4);
    }
    if (plot.fertilized) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('✦ pupuk', r.x + r.w - 6, r.y + 26);
    }
  });

  // Hujan di atas kebun.
  if ((state.weather === 'hujan' || state.weather === 'badai') && state.rainDrops) {
    ctx.strokeStyle = 'rgba(120,180,230,0.7)';
    ctx.lineWidth = 2;
    for (const drop of state.rainDrops) {
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 3, drop.y + drop.len);
      ctx.stroke();
    }
  }

  // Partikel air dari penyiraman.
  ctx.fillStyle = '#4db2e8';
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Baris bawah: tukang kebun + kolam.
  const gy = CANVAS_H - 34;
  drawGardener(ctx, state.tool, time, 60, gy);
  drawPond(ctx, CANVAS_W - 150, gy - 6);
}
