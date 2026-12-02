// main.js — otak Kebun Embun.
// Satu tugas: state permainan, aksi pemain (tanam/siram/panen/cangkul/
// jaring/pupuk), siklus hari & musim, dan semua panel DOM (HUD, inventaris,
// kalender, toko, log). Gambar kebun didelegasikan ke render.js.

import { SEASONS, SEASON_LENGTH, TOTAL_DAYS, PLANTS, PLANT_LIST, plantById, growthStage, isReady, sellPriceFor, seasonOfDay, dayInSeason } from './plants.js';
import { weatherById, rollWeather, makeRainDrops, stepRainDrops } from './weather.js';
import { FERTILIZER_PRICE, FERTILIZER_NAME, UPGRADE_LIST, buySeed, buyFertilizer, buyUpgrade, sellAllHarvest, sellOneHarvest, emptyPlot } from './shop.js';
import { CANVAS_W, CANVAS_H, drawGarden, plotAt } from './render.js';
import * as audio from './audio.js';

const START_COINS = 40;
const CAN_WATER_SMALL = 6;
const CAN_WATER_BIG = 12;
const WATER_AMOUNT = 50;
const MOISTURE_NEEDED = 30;

const TOOLS = [
  { id: 'seed', name: 'Tanam', icon: '🌱', key: '1' },
  { id: 'water', name: 'Siram', icon: '💧', key: '2' },
  { id: 'harvest', name: 'Panen', icon: '🧺', key: '3' },
  { id: 'hoe', name: 'Cangkul', icon: '⛏️', key: '4' },
  { id: 'net', name: 'Jaring', icon: '🕸️', key: '5' },
  { id: 'fertilizer', name: 'Pupuk', icon: '✨', key: '6' },
];

// RNG berbiji (mulberry32) agar cuaca & hama bisa diulang untuk screenshot.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function newGame(rng) {
  const plots = [];
  for (let i = 0; i < 12; i++) plots.push(emptyPlot());
  return {
    coins: START_COINS,
    day: 1,
    weather: 'cerah',
    tomorrowWeather: rollWeather(rng),
    plots,
    seeds: { wortel: 3, tomat: 2, bunga: 2 },
    harvest: {},
    fertilizer: 1,
    tool: 'water',
    selectedSeed: 'wortel',
    canWater: CAN_WATER_SMALL,
    upgrades: {},
    rainDrops: [],
    over: false,
    stats: { planted: 0, harvested: 0, earned: 0, spent: 0 },
    log: ['Selamat datang di Kebun Embun! Pilih benih, tanam, siram tiap hari.'],
  };
}

const params = new URLSearchParams(location.search);
const seedParam = Number(params.get('seed') ?? '7');
const rng = mulberry32(Number.isFinite(seedParam) ? seedParam : 7);
let state = newGame(rng);

// ---------- preset untuk tangkapan layar (masih render kode game sendiri) ----------
function applyShotPreset(kind) {
  if (kind === 'cover') {
    state.coins = 128;
    state.day = 14;
    state.weather = 'cerah';
    state.tomorrowWeather = 'hujan';
    state.upgrades = { extraRow: true };
    for (let i = 0; i < 4; i++) state.plots.push(emptyPlot());
    const setup = [
      ['wortel', 3, 85], ['tomat', 2, 70], ['stroberi', 4, 90], ['jagung', 5, 60],
      ['cabai', 1, 75], ['bunga', 2, 55], ['labu', 3, 80], ['terong', 5, 65],
      ['tomat', 4, 95], ['wortel', 1, 45], [null, 0, 80], ['stroberi', 2, 70],
      ['jagung', 3, 50], ['cabai', 4, 88], [null, 0, 20], ['bunga', 3, 92],
    ];
    setup.forEach(([crop, progress, moisture], i) => {
      state.plots[i].crop = crop;
      state.plots[i].progress = progress;
      state.plots[i].moisture = moisture;
    });
    state.plots[11].weed = true;
    state.plots[12].pest = true;
    state.seeds = { wortel: 5, tomat: 3, labu: 2, stroberi: 4, jagung: 2, cabai: 3, bunga: 2, terong: 1 };
    state.harvest = { wortel: 4, tomat: 2, labu: 1 };
    state.fertilizer = 2;
    state.tool = 'water';
    state.selectedSeed = 'tomat';
    state.stats = { planted: 21, harvested: 9, earned: 186, spent: 74 };
    state.log = ['Hari 14 — musim Panas. Tomat sedang musimnya: tumbuh 2x & harga +50%!', 'Hujan diramalkan besok — hemat air hari ini.'];
  } else if (kind === 'shop') {
    state.coins = 240;
    state.day = 21;
    state.weather = 'berawan';
    state.tomorrowWeather = 'cerah';
    state.upgrades = { extraRow: true, bigCan: true };
    for (let i = 0; i < 4; i++) state.plots.push(emptyPlot());
    const setup = [
      ['labu', 4, 80], ['terong', 3, 70], ['labu', 2, 60], ['terong', 5, 85],
      ['tomat', 4, 55], ['cabai', 2, 65], ['labu', 5, 90], ['terong', 1, 50],
      ['wortel', 3, 75], ['stroberi', 5, 80], [null, 0, 70], ['labu', 1, 60],
      ['terong', 4, 78], [null, 0, 45], ['cabai', 4, 82], ['bunga', 3, 68],
    ];
    setup.forEach(([crop, progress, moisture], i) => {
      state.plots[i].crop = crop;
      state.plots[i].progress = progress;
      state.plots[i].moisture = moisture;
    });
    state.seeds = { wortel: 2, tomat: 1, labu: 6, stroberi: 2, jagung: 1, cabai: 2, bunga: 1, terong: 5 };
    state.harvest = { wortel: 6, tomat: 5, labu: 3, stroberi: 4, jagung: 3, cabai: 2 };
    state.fertilizer = 3;
    state.tool = 'seed';
    state.selectedSeed = 'labu';
    state.stats = { planted: 34, harvested: 23, earned: 412, spent: 160 };
    state.log = ['Musim Gugur tiba — labu & terong sedang musimnya: harga jual +50%!', 'Koin 240: saatnya belanja benih & peningkatan di toko.'];
    document.getElementById('shopPanel').classList.add('highlight');
  } else if (kind === 'harvest') {
    state.coins = 86;
    state.day = 9;
    state.weather = 'cerah';
    state.tomorrowWeather = 'berawan';
    const setup = [
      ['wortel', 3, 70], ['bunga', 3, 65], ['wortel', 3, 80], ['tomat', 3, 75],
      ['stroberi', 5, 85], ['wortel', 3, 60], ['bunga', 3, 90], ['tomat', 4, 70],
      ['cabai', 4, 88], ['stroberi', 4, 72], ['jagung', 4, 66], ['wortel', 2, 55],
    ];
    setup.forEach(([crop, progress, moisture], i) => {
      state.plots[i].crop = crop;
      state.plots[i].progress = progress;
      state.plots[i].moisture = moisture;
    });
    state.seeds = { wortel: 4, tomat: 2, stroberi: 3, jagung: 1, cabai: 2, bunga: 3 };
    state.harvest = { wortel: 8, bunga: 5, tomat: 3 };
    state.fertilizer = 1;
    state.tool = 'harvest';
    state.selectedSeed = 'wortel';
    state.stats = { planted: 15, harvested: 16, earned: 214, spent: 92 };
    state.log = ['Panen raya! 6 bedeng siap dipanen — klik dengan alat Panen.', 'Jual panen di musim Semi: stroberi sedang musimnya (+50%).'];
  } else if (kind === 'end') {
    state.day = 30;
    state.coins = 512;
    state.weather = 'cerah';
    state.stats = { planted: 58, harvested: 47, earned: 512, spent: 210 };
    state.over = true;
  }
}

// ---------- DOM ----------
const $ = (id) => document.getElementById(id);
const canvas = $('garden');
const ctx = canvas.getContext('2d');
let particles = [];

function log(message) {
  state.log.unshift(message);
  if (state.log.length > 4) state.log.length = 4;
  renderLog();
}

function renderLog() {
  $('log').innerHTML = state.log.map((m) => `<div>• ${m}</div>`).join('');
}

function currentSeason() {
  return SEASONS[seasonOfDay(state.day)];
}

function canWaterMax() {
  return state.upgrades.bigCan ? CAN_WATER_BIG : CAN_WATER_SMALL;
}

function renderHUD() {
  $('coins').textContent = state.coins;
  $('day').textContent = state.day;
  const season = currentSeason();
  $('seasonStat').innerHTML = `${season.icon} ${season.name} · hari ${dayInSeason(state.day)}/${SEASON_LENGTH}`;
  const weather = weatherById(state.weather);
  const tomorrow = weatherById(state.tomorrowWeather);
  $('weatherStat').innerHTML = `${weather.icon} ${weather.name} · bsk: ${tomorrow.icon} ${tomorrow.name}`;
  $('canMeter').textContent = `💧 ${state.canWater}/${canWaterMax()}`;
  $('seasonBlurb').textContent = season.blurb;
  $('weatherBlurb').textContent = weather.blurb;
}

function renderSeedList() {
  const season = currentSeason();
  $('seedList').innerHTML = PLANT_LIST.map((plant) => {
    const qty = state.seeds[plant.id] ?? 0;
    const best = plant.bestSeason === season.id;
    const selected = state.selectedSeed === plant.id && state.tool === 'seed';
    return `<button class="seed-row${selected ? ' selected' : ''}" data-seed="${plant.id}">
      <span class="seed-icon">${plant.icon}</span>
      <span class="seed-name">${plant.name}${best ? ' ★' : ''}</span>
      <span class="seed-meta">${plant.daysToHarvest} hr · jual ${plant.sellPrice}</span>
      <span class="seed-qty">x${qty}</span>
    </button>`;
  }).join('');
  for (const btn of document.querySelectorAll('[data-seed]')) {
    btn.addEventListener('click', () => {
      state.selectedSeed = btn.dataset.seed;
      state.tool = 'seed';
      audio.playClick();
      renderAll();
    });
  }
}

function renderHarvestList() {
  const season = currentSeason();
  const rows = PLANT_LIST.filter((p) => (state.harvest[p.id] ?? 0) > 0);
  if (rows.length === 0) {
    $('harvestList').innerHTML = '<div class="empty-note">Belum ada panen. Tanaman siap panen berkilau ✦ di kebun.</div>';
  } else {
    $('harvestList').innerHTML = rows.map((plant) => {
      const qty = state.harvest[plant.id];
      const price = sellPriceFor(plant, season.id);
      const best = plant.bestSeason === season.id;
      return `<div class="harvest-row">
        <span>${plant.icon} ${plant.name}</span>
        <span>x${qty} · ${price} koin${best ? ' ★' : ''}</span>
        <button data-sell="${plant.id}">Jual</button>
      </div>`;
    }).join('');
    for (const btn of document.querySelectorAll('[data-sell]')) {
      btn.addEventListener('click', () => {
        const res = sellOneHarvest(state, btn.dataset.sell, season.id);
        audio.playCoin();
        log(res.message);
        renderAll();
      });
    }
  }
  $('sellAllBtn').disabled = rows.length === 0;
}

function renderCalendar() {
  let html = '';
  SEASONS.forEach((season, si) => {
    html += `<div class="cal-season" style="--season-color:${season.color}">
      <div class="cal-season-name">${season.icon} ${season.name}</div>
      <div class="cal-days">`;
    for (let d = 1; d <= SEASON_LENGTH; d++) {
      const day = si * SEASON_LENGTH + d;
      const cls = day === state.day ? 'today' : day < state.day ? 'past' : '';
      html += `<span class="cal-day ${cls}">${d}</span>`;
    }
    html += '</div></div>';
  });
  $('calendar').innerHTML = html;
  const bestNow = PLANT_LIST.filter((p) => p.bestSeason === currentSeason().id).map((p) => p.name).join(', ');
  $('seasonBonus').textContent = `Musim ${currentSeason().name}: ${bestNow} tumbuh lebih cepat & harga jual +50%.`;
}

function renderShop() {
  $('shopSeeds').innerHTML = PLANT_LIST.map((plant) => `
    <div class="shop-row">
      <span>${plant.icon} ${plant.name} <em>${plant.blurb}</em></span>
      <button data-buy-seed="${plant.id}" ${state.coins < plant.seedPrice ? 'disabled' : ''}>Beli · ${plant.seedPrice} 🪙</button>
    </div>`).join('');
  for (const btn of document.querySelectorAll('[data-buy-seed]')) {
    btn.addEventListener('click', () => {
      const res = buySeed(state, btn.dataset.buySeed);
      if (res.ok) audio.playCoin();
      log(res.message);
      renderAll();
    });
  }
  $('fertilizerRow').innerHTML = `<span>✨ ${FERTILIZER_NAME} <em>+1 tahap tumbuh instan, x${state.fertilizer} dimiliki</em></span>
    <button id="buyFertilizerBtn" ${state.coins < FERTILIZER_PRICE ? 'disabled' : ''}>Beli · ${FERTILIZER_PRICE} 🪙</button>`;
  $('buyFertilizerBtn').addEventListener('click', () => {
    const res = buyFertilizer(state);
    if (res.ok) audio.playCoin();
    log(res.message);
    renderAll();
  });
  $('upgradeList').innerHTML = UPGRADE_LIST.map((u) => {
    const owned = !!state.upgrades[u.id];
    return `<div class="shop-row">
      <span>${u.icon} ${u.name} <em>${u.blurb}</em></span>
      <button data-buy-upgrade="${u.id}" ${owned || state.coins < u.price ? 'disabled' : ''}>${owned ? 'Dimiliki ✓' : `Beli · ${u.price} 🪙`}</button>
    </div>`;
  }).join('');
  for (const btn of document.querySelectorAll('[data-buy-upgrade]')) {
    btn.addEventListener('click', () => {
      const res = buyUpgrade(state, btn.dataset.buyUpgrade);
      if (res.ok) audio.playCoin();
      log(res.message);
      renderAll();
    });
  }
}

function renderToolbar() {
  $('toolbar').innerHTML = TOOLS.map((t) => {
    const active = state.tool === t.id;
    const extra = t.id === 'seed' ? ` (${plantById(state.selectedSeed)?.name ?? ''})`
      : t.id === 'water' ? ` (${state.canWater}/${canWaterMax()})`
      : t.id === 'fertilizer' ? ` (x${state.fertilizer})` : '';
    return `<button class="tool${active ? ' active' : ''}" data-tool="${t.id}" title="Tombol ${t.key}">${t.icon} ${t.name}${extra}</button>`;
  }).join('') + `<span id="handNote">Di tangan: <b>${TOOLS.find((t) => t.id === state.tool)?.name ?? ''}</b> — klik bedeng untuk memakai.</span>`;
  for (const btn of document.querySelectorAll('[data-tool]')) {
    btn.addEventListener('click', () => {
      state.tool = btn.dataset.tool;
      audio.playClick();
      renderAll();
    });
  }
}

function renderAll() {
  renderHUD();
  renderSeedList();
  renderHarvestList();
  renderCalendar();
  renderShop();
  renderToolbar();
  renderLog();
}

// ---------- aksi pada bedeng ----------
function plotAction(index) {
  const plot = state.plots[index];
  if (!plot || state.over) return;
  const season = currentSeason();
  if (state.tool === 'seed') {
    if (plot.crop) return log('Bedeng ini sudah ditanami.');
    if (plot.weed) return log('Bersihkan gulma dulu dengan Cangkul.');
    const qty = state.seeds[state.selectedSeed] ?? 0;
    if (qty <= 0) return log(`Tidak ada benih ${plantById(state.selectedSeed)?.name}. Beli di toko!`);
    plot.crop = state.selectedSeed;
    plot.progress = 0;
    plot.fertilized = false;
    state.seeds[state.selectedSeed] = qty - 1;
    state.stats.planted += 1;
    audio.playPlant();
    log(`Menanam ${plantById(state.selectedSeed).name} — siram agar tumbuh.`);
  } else if (state.tool === 'water') {
    if (state.canWater <= 0) return log('Kaleng kosong! Air terisi lagi besok pagi.');
    plot.moisture = Math.min(100, plot.moisture + WATER_AMOUNT);
    state.canWater -= 1;
    state.stats.watered = (state.stats.watered ?? 0) + 1;
    spawnWaterParticles(index);
    audio.playWater();
    log(plot.crop ? `Menyiram ${plantById(plot.crop).name}.` : 'Menyiram tanah kosong.');
  } else if (state.tool === 'harvest') {
    if (!plot.crop) return log('Tidak ada tanaman di sini.');
    const plant = plantById(plot.crop);
    if (!isReady(plant, plot.progress)) {
      return log(`${plant.name} belum siap — ${plot.progress}/${plant.daysToHarvest} hari.`);
    }
    state.harvest[plant.id] = (state.harvest[plant.id] ?? 0) + 1;
    state.stats.harvested += 1;
    plot.crop = null;
    plot.progress = 0;
    plot.fertilized = false;
    audio.playHarvest();
    log(`Panen 1 ${plant.name}! Jual di panel Panen.`);
  } else if (state.tool === 'hoe') {
    if (!plot.weed) return log('Tidak ada gulma di sini.');
    plot.weed = false;
    audio.playClick();
    log('Gulma dicabut. Bedeng siap ditanami.');
  } else if (state.tool === 'net') {
    if (!plot.pest) return log('Tidak ada ulat di sini.');
    plot.pest = false;
    plot.pestDays = 0;
    audio.playClick();
    log('Ulat ditangkap dengan jaring. Tanaman aman.');
  } else if (state.tool === 'fertilizer') {
    if (!plot.crop) return log('Pupuk hanya untuk bedeng bertanaman.');
    if (state.fertilizer <= 0) return log('Tidak ada pupuk. Beli di toko!');
    const plant = plantById(plot.crop);
    if (isReady(plant, plot.progress)) return log(`${plant.name} sudah siap panen — tidak perlu pupuk.`);
    plot.progress = Math.min(plant.daysToHarvest, plot.progress + 1);
    plot.fertilized = true;
    state.fertilizer -= 1;
    audio.playFertilizer();
    log(`Pupuk diberikan ke ${plant.name} (+1 tahap).`);
  }
  renderAll();
}

function spawnWaterParticles(index) {
  const rows = state.plots.length > 12 ? 4 : 3;
  const plotW = 160;
  const gapX = 16;
  const plotH = rows > 3 ? 100 : 124;
  const gapY = rows > 3 ? 12 : 16;
  const y0 = rows > 3 ? 16 : 30;
  const totalW = 4 * plotW + 3 * gapX;
  const x0 = (CANVAS_W - totalW) / 2;
  const r = index % 4;
  const c = Math.floor(index / 4);
  const x = x0 + r * (plotW + gapX) + plotW / 2;
  const y = y0 + c * (plotH + gapY) + 20;
  for (let i = 0; i < 14; i++) {
    particles.push({ x: x - 30 + Math.random() * 60, y, vy: 2 + Math.random() * 2, life: 1 });
  }
}

// ---------- siklus hari ----------
function endDay() {
  if (state.over) return;
  const weather = weatherById(state.weather);
  const season = currentSeason();
  const events = [];
  let grew = 0;
  const pestChance = state.upgrades.scarecrow ? 0.05 : 0.1;
  const weedChance = state.upgrades.scarecrow ? 0.06 : 0.12;

  for (const plot of state.plots) {
    if (weather.watersAll) {
      plot.moisture = 100;
    } else {
      plot.moisture = Math.max(0, plot.moisture - weather.dryRate);
    }
    if (plot.crop) {
      const plant = plantById(plot.crop);
      if (plot.pest) {
        plot.pestDays += 1;
        if (plot.pestDays >= 2) {
          plot.progress = Math.max(0, plot.progress - 1);
          plot.pestDays = 0;
          events.push(`Ulat memakan 1 tahap ${plant.name}!`);
        }
      } else if (plot.moisture >= MOISTURE_NEEDED) {
        let gain = 1;
        if (plant.bestSeason === season.id) gain += 1;
        if (plot.fertilized) {
          gain += 1;
          plot.fertilized = false;
        }
        const before = plot.progress;
        plot.progress = Math.min(plant.daysToHarvest, plot.progress + gain);
        if (plot.progress > before) grew += 1;
      }
    }
    // Hama & gulma baru.
    if (!plot.crop && !plot.weed && plot.moisture >= 40 && rng() < weedChance) {
      plot.weed = true;
      events.push('Gulma tumbuh di bedeng kosong!');
    }
    if (plot.crop && !plot.pest && rng() < pestChance) {
      plot.pest = true;
      plot.pestDays = 0;
      events.push(`Ulat muncul di ${plantById(plot.crop).name}! Tangkap dengan Jaring.`);
    }
  }
  if (weather.storm) {
    const planted = state.plots.map((p, i) => ({ p, i })).filter(({ p }) => p.crop);
    if (planted.length > 0) {
      const victim = planted[Math.floor(rng() * planted.length)];
      const plant = plantById(victim.p.crop);
      victim.p.progress = Math.max(0, victim.p.progress - 1);
      events.push(`Badai merusak ${plant.name} (-1 tahap)!`);
    }
  }
  if (weather.watersAll) events.push('Hujan menyiram semua bedeng.');
  if (grew > 0) events.push(`${grew} tanaman tumbuh.`);
  const dry = state.plots.filter((p) => p.crop && p.moisture < MOISTURE_NEEDED).length;
  if (dry > 0) events.push(`${dry} tanaman kehausan — siram besok pagi!`);

  state.day += 1;
  state.weather = state.tomorrowWeather;
  state.tomorrowWeather = rollWeather(rng);
  state.canWater = canWaterMax();
  if (state.weather === 'hujan' || state.weather === 'badai') {
    state.rainDrops = makeRainDrops(60, CANVAS_W, CANVAS_H, rng);
  } else {
    state.rainDrops = [];
  }
  audio.playDayEnd();

  if (state.day > TOTAL_DAYS) {
    state.over = true;
    audio.playSeasonEnd();
    showSeasonEnd();
    renderAll();
    return;
  }
  showDaySummary(events);
  renderAll();
}

function showDaySummary(events) {
  const season = currentSeason();
  const weather = weatherById(state.weather);
  $('modalTitle').textContent = `Hari ${state.day} — ${season.icon} ${season.name}`;
  $('modalBody').innerHTML = `
    <p>Cuaca hari ini: <b>${weather.icon} ${weather.name}</b> — ${weather.blurb}</p>
    <p>${events.length > 0 ? events.map((e) => `• ${e}`).join('<br>') : '• Hari yang tenang di kebun.'}</p>
    <p>Koin: <b>${state.coins}</b> · Panen di lumbung: <b>${Object.values(state.harvest).reduce((a, b) => a + b, 0)}</b></p>`;
  $('modalAction').textContent = 'Lanjutkan berkebun ▶';
  $('modal').classList.add('open');
}

function showSeasonEnd() {
  const total = state.stats.harvested;
  const earned = state.stats.earned;
  const spent = state.stats.spent;
  const profit = earned - spent;
  let rank = 'Tukang Kebun Pemula';
  if (total >= 45) rank = '🏆 Master Kebun Embun';
  else if (total >= 30) rank = '🌟 Tukang Kebun Andal';
  else if (total >= 15) rank = '🌱 Tukang Kebun Rajin';
  $('modalTitle').textContent = 'Musim berakhir — panen terakhir!';
  $('modalBody').innerHTML = `
    <p style="font-size:20px"><b>${rank}</b></p>
    <p>Total panen: <b>${total}</b> tanaman</p>
    <p>Koin didapat dari jualan: <b>${earned}</b></p>
    <p>Koin dibelanjakan: <b>${spent}</b></p>
    <p>Keuntungan: <b>${profit} koin</b> · Koin akhir: <b>${state.coins}</b></p>
    <p>Terima kasih sudah bermain Kebun Embun — 8 tanaman, 3 musim, cuaca, hama & toko, semua dari kode game ini.</p>`;
  $('modalAction').textContent = 'Main lagi ↻';
  $('modal').classList.add('open');
}

// ---------- input ----------
canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * CANVAS_W;
  const y = ((event.clientY - rect.top) / rect.height) * CANVAS_H;
  const rows = state.plots.length > 12 ? 4 : 3;
  const index = plotAt(rows, x, y);
  if (index >= 0) plotAction(index);
});

canvas.addEventListener('mousemove', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * CANVAS_W;
  const y = ((event.clientY - rect.top) / rect.height) * CANVAS_H;
  const rows = state.plots.length > 12 ? 4 : 3;
  const index = plotAt(rows, x, y);
  if (index < 0) {
    canvas.title = '';
    return;
  }
  const plot = state.plots[index];
  if (!plot.crop) canvas.title = plot.weed ? 'Gulma — pakai Cangkul' : 'Bedeng kosong';
  else {
    const plant = plantById(plot.crop);
    canvas.title = `${plant.name} · tahap ${growthStage(plant, plot.progress)}/4 · lembap ${Math.round(plot.moisture)}%${isReady(plant, plot.progress) ? ' · SIAP PANEN' : ''}`;
  }
});

document.addEventListener('keydown', (event) => {
  if ($('modal').classList.contains('open')) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      $('modalAction').click();
    }
    return;
  }
  const tool = TOOLS.find((t) => t.key === event.key);
  if (tool) {
    state.tool = tool.id;
    audio.playClick();
    renderAll();
  } else if (event.key === ' ' || event.key.toLowerCase() === 'n') {
    event.preventDefault();
    endDay();
  }
});

$('endDayBtn').addEventListener('click', () => {
  if (!state.over) endDay();
});

$('modalAction').addEventListener('click', () => {
  $('modal').classList.remove('open');
  if (state.over) {
    state = newGame(rng);
    state.rainDrops = [];
    particles = [];
    renderAll();
  }
});

$('sellAllBtn').addEventListener('click', () => {
  const res = sellAllHarvest(state, currentSeason().id);
  if (res.ok) audio.playCoin();
  log(res.message);
  renderAll();
});

$('soundBtn').addEventListener('click', () => {
  audio.setMuted(!audio.isMuted());
  $('soundBtn').textContent = audio.isMuted() ? '🔇' : '🔊';
});

$('helpBtn').addEventListener('click', () => {
  $('helpModal').classList.add('open');
});
$('helpClose').addEventListener('click', () => {
  $('helpModal').classList.remove('open');
});

// ---------- loop gambar ----------
let lastTime = 0;
function frame(time) {
  const dt = Math.min(50, time - lastTime || 16);
  lastTime = time;
  if (state.rainDrops.length > 0) stepRainDrops(state.rainDrops, CANVAS_W, CANVAS_H, rng);
  for (const p of particles) {
    p.y += p.vy * (dt / 16);
    p.life -= 0.03 * (dt / 16);
  }
  particles = particles.filter((p) => p.life > 0);
  drawGarden(ctx, state, particles, time);
  requestAnimationFrame(frame);
}

// ---------- mulai ----------
const shot = params.get('shot');
if (shot) applyShotPreset(shot);
if (state.weather === 'hujan' || state.weather === 'badai') {
  state.rainDrops = makeRainDrops(60, CANVAS_W, CANVAS_H, rng);
}
if (state.over) showSeasonEnd();
renderAll();
requestAnimationFrame(frame);
