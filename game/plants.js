// plants.js — katalog tanaman Kebun Embun.
// Satu tugas: mendefinisikan setiap tanaman (nama, musim terbaik, jadwal panen,
// harga benih dan harga jual) plus turunan tahap tumbuh dari progres.
// Semua nama, warna dan angka adalah ciptaan sendiri untuk game ini.

export const SEASONS = [
  { id: 'semi', name: 'Semi', icon: '🌸', color: '#7ec850', days: 10, blurb: 'Tanah lembap, semua tumbuh tenang.' },
  { id: 'panas', name: 'Panas', icon: '☀️', color: '#e8a13a', days: 10, blurb: 'Tanah cepat kering — siram lebih sering!' },
  { id: 'gugur', name: 'Gugur', icon: '🍂', color: '#c96f3b', days: 10, blurb: 'Panen akhir tahun, harga naik.' },
];

export const SEASON_LENGTH = 10;
export const TOTAL_DAYS = SEASONS.length * SEASON_LENGTH;

// Musim: 0 = Semi (hari 1-10), 1 = Panas (11-20), 2 = Gugur (21-30).
export function seasonOfDay(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / SEASON_LENGTH));
}

export function dayInSeason(day) {
  return ((day - 1) % SEASON_LENGTH) + 1;
}

// Katalog tanaman. daysToHarvest = jumlah hari tersiram yang dibutuhkan.
// sellPrice naik 50% saat dijual di musim terbaik tanaman itu.
export const PLANTS = {
  wortel: {
    id: 'wortel', name: 'Wortel', icon: '🥕',
    seedPrice: 4, sellPrice: 12, daysToHarvest: 3,
    bestSeason: 'semi', seasons: 'Semi',
    leaf: '#3f9e4d', fruit: '#e07b39',
    blurb: 'Cepat panen, cocok untuk pemula.',
  },
  tomat: {
    id: 'tomat', name: 'Tomat', icon: '🍅',
    seedPrice: 6, sellPrice: 18, daysToHarvest: 4,
    bestSeason: 'panas', seasons: 'Panas',
    leaf: '#2f8f3e', fruit: '#d9392b',
    blurb: 'Suka matahari, buahnya merah merona.',
  },
  stroberi: {
    id: 'stroberi', name: 'Stroberi', icon: '🍓',
    seedPrice: 8, sellPrice: 25, daysToHarvest: 5,
    bestSeason: 'semi', seasons: 'Semi',
    leaf: '#2f8f3e', fruit: '#e5484d',
    blurb: 'Manis dan mahal, tapi butuh sabar.',
  },
  jagung: {
    id: 'jagung', name: 'Jagung', icon: '🌽',
    seedPrice: 7, sellPrice: 22, daysToHarvest: 5,
    bestSeason: 'panas', seasons: 'Panas',
    leaf: '#4da34a', fruit: '#f2c230',
    blurb: 'Tumbuh tinggi menjulang.',
  },
  cabai: {
    id: 'cabai', name: 'Cabai', icon: '🌶️',
    seedPrice: 6, sellPrice: 20, daysToHarvest: 4,
    bestSeason: 'panas', seasons: 'Panas',
    leaf: '#2f8f3e', fruit: '#c22e2e',
    blurb: 'Pedasnya bikin kebun makin hidup.',
  },
  bunga: {
    id: 'bunga', name: 'Bunga Matahari', icon: '🌻',
    seedPrice: 5, sellPrice: 15, daysToHarvest: 3,
    bestSeason: 'panas', seasons: 'Panas',
    leaf: '#3f9e4d', fruit: '#f7b731',
    blurb: 'Cepat mekar, selalu menghadap mentari.',
  },
  labu: {
    id: 'labu', name: 'Labu', icon: '🎃',
    seedPrice: 9, sellPrice: 30, daysToHarvest: 6,
    bestSeason: 'gugur', seasons: 'Gugur',
    leaf: '#2f8f3e', fruit: '#e8862e',
    blurb: 'Raksasa musim gugur, panen paling mahal.',
  },
  terong: {
    id: 'terong', name: 'Terong', icon: '🍆',
    seedPrice: 8, sellPrice: 28, daysToHarvest: 6,
    bestSeason: 'gugur', seasons: 'Gugur',
    leaf: '#4a7d3a', fruit: '#7a3fa0',
    blurb: 'Ungu mengilap, primadona musim gugur.',
  },
};

export const PLANT_LIST = Object.values(PLANTS);

export function plantById(id) {
  return PLANTS[id] ?? null;
}

// Tahap tumbuh 1..4 dari progres (0..daysToHarvest).
export function growthStage(plant, progress) {
  if (progress <= 0) return 1;
  if (progress >= plant.daysToHarvest) return 4;
  const frac = progress / plant.daysToHarvest;
  return 1 + Math.min(2, Math.floor(frac * 3));
}

export function isReady(plant, progress) {
  return progress >= plant.daysToHarvest;
}

// Harga jual: +50% bila musim saat ini adalah musim terbaik tanaman.
export function sellPriceFor(plant, seasonId) {
  if (plant.bestSeason === seasonId) return Math.round(plant.sellPrice * 1.5);
  return plant.sellPrice;
}

export function isBestSeason(plant, seasonId) {
  return plant.bestSeason === seasonId;
}
