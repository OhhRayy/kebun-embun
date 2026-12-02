// shop.js — toko benih, pupuk, dan peningkatan kebun.
// Satu tugas: semua transaksi ekonomi (beli benih, beli pupuk, beli
// peningkatan, jual panen) dan daftar barang yang dijual toko.

import { PLANT_LIST, sellPriceFor } from './plants.js';

export const FERTILIZER_PRICE = 8;
export const FERTILIZER_NAME = 'Pupuk Embun';

export const UPGRADES = {
  extraRow: {
    id: 'extraRow', name: 'Bedeng Baru', icon: '🟫',
    price: 60,
    blurb: 'Tambah 1 baris bedeng (4 petak baru).',
  },
  bigCan: {
    id: 'bigCan', name: 'Kaleng Besar', icon: '💧',
    price: 35,
    blurb: 'Kaleng siram menampung 12 air (dari 6).',
  },
  scarecrow: {
    id: 'scarecrow', name: 'Orang-orangan Sawah', icon: '🧑‍🌾',
    price: 45,
    blurb: 'Hama jarang datang: ulat & gulma turun separuh.',
  },
};

export const UPGRADE_LIST = Object.values(UPGRADES);

// Beli benih. Mengembalikan pesan hasil untuk log.
export function buySeed(state, plantId) {
  const plant = PLANT_LIST.find((p) => p.id === plantId);
  if (!plant) return { ok: false, message: 'Benih tidak dikenal.' };
  if (state.coins < plant.seedPrice) {
    return { ok: false, message: `Koin kurang untuk benih ${plant.name} (${plant.seedPrice} koin).` };
  }
  state.coins -= plant.seedPrice;
  state.seeds[plantId] = (state.seeds[plantId] ?? 0) + 1;
  state.stats.spent += plant.seedPrice;
  return { ok: true, message: `Beli 1 benih ${plant.name} (${plant.seedPrice} koin).` };
}

export function buyFertilizer(state) {
  if (state.coins < FERTILIZER_PRICE) {
    return { ok: false, message: `Koin kurang untuk ${FERTILIZER_NAME} (${FERTILIZER_PRICE} koin).` };
  }
  state.coins -= FERTILIZER_PRICE;
  state.fertilizer += 1;
  state.stats.spent += FERTILIZER_PRICE;
  return { ok: true, message: `Beli 1 ${FERTILIZER_NAME} (${FERTILIZER_PRICE} koin).` };
}

export function buyUpgrade(state, upgradeId) {
  const upgrade = UPGRADES[upgradeId];
  if (!upgrade) return { ok: false, message: 'Peningkatan tidak dikenal.' };
  if (state.upgrades[upgradeId]) return { ok: false, message: `${upgrade.name} sudah dibeli.` };
  if (state.coins < upgrade.price) {
    return { ok: false, message: `Koin kurang untuk ${upgrade.name} (${upgrade.price} koin).` };
  }
  state.coins -= upgrade.price;
  state.upgrades[upgradeId] = true;
  state.stats.spent += upgrade.price;
  if (upgradeId === 'extraRow') {
    for (let i = 0; i < 4; i++) state.plots.push(emptyPlot());
  }
  return { ok: true, message: `Beli ${upgrade.name} (${upgrade.price} koin)!` };
}

// Petak kosong baru (dipakai juga saat state awal dibuat).
export function emptyPlot() {
  return { crop: null, progress: 0, moisture: 50, weed: false, pest: false, pestDays: 0, fertilized: false };
}

// Jual semua panen di inventaris pada harga musim ini.
export function sellAllHarvest(state, seasonId) {
  let total = 0;
  let count = 0;
  const lines = [];
  for (const plant of PLANT_LIST) {
    const qty = state.harvest[plant.id] ?? 0;
    if (qty <= 0) continue;
    const price = sellPriceFor(plant, seasonId);
    total += qty * price;
    count += qty;
    state.harvest[plant.id] = 0;
    lines.push(`${qty}x ${plant.name} @ ${price}`);
  }
  if (count === 0) return { ok: false, message: 'Belum ada panen untuk dijual.', total: 0, count: 0 };
  state.coins += total;
  state.stats.earned += total;
  return { ok: true, message: `Jual ${count} panen: ${lines.join(', ')} = ${total} koin.`, total, count };
}

// Jual satu jenis panen saja.
export function sellOneHarvest(state, plantId, seasonId) {
  const plant = PLANT_LIST.find((p) => p.id === plantId);
  if (!plant) return { ok: false, message: 'Panen tidak dikenal.' };
  const qty = state.harvest[plantId] ?? 0;
  if (qty <= 0) return { ok: false, message: `Tidak ada ${plant.name} untuk dijual.` };
  const price = sellPriceFor(plant, seasonId);
  const total = qty * price;
  state.harvest[plantId] = 0;
  state.coins += total;
  state.stats.earned += total;
  return { ok: true, message: `Jual ${qty}x ${plant.name} = ${total} koin.`, total, count: qty };
}
