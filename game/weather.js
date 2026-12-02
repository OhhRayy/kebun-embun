// weather.js — cuaca harian Kebun Embun.
// Satu tugas: memilih cuaca besok, menjelaskan efeknya, dan menggambar
// hujan di atas kebun. Hujan menyiram semua bedeng otomatis; badai merusak.

export const WEATHERS = {
  cerah: {
    id: 'cerah', name: 'Cerah', icon: '☀️',
    blurb: 'Matahari bersinar. Tanah mengering seperti biasa.',
    dryRate: 25, growthBonus: 0,
  },
  berawan: {
    id: 'berawan', name: 'Berawan', icon: '⛅',
    blurb: 'Awan meneduhkan kebun. Tanah lebih lama lembap.',
    dryRate: 15, growthBonus: 0,
  },
  hujan: {
    id: 'hujan', name: 'Hujan', icon: '🌧️',
    blurb: 'Hujan menyiram semua bedeng — hemat air hari ini!',
    dryRate: 0, growthBonus: 0, watersAll: true,
  },
  badai: {
    id: 'badai', name: 'Badai', icon: '⛈️',
    blurb: 'Angin kencang! Satu tanaman bisa rusak.',
    dryRate: 10, growthBonus: 0, storm: true,
  },
};

export const WEATHER_LIST = Object.values(WEATHERS);

export function weatherById(id) {
  return WEATHERS[id] ?? WEATHERS.cerah;
}

// Gulung cuaca besok. rng() mengembalikan 0..1; main.js memasok rng berbiji
// agar tangkapan layar (?shot=...) selalu sama.
export function rollWeather(rng) {
  const roll = rng();
  if (roll < 0.42) return 'cerah';
  if (roll < 0.66) return 'berawan';
  if (roll < 0.87) return 'hujan';
  return 'badai';
}

// Tetes hujan untuk animasi di render.js: posisi acak di atas kanvas.
export function makeRainDrops(count, width, height, rng) {
  const drops = [];
  for (let i = 0; i < count; i++) {
    drops.push({
      x: rng() * width,
      y: rng() * height,
      len: 10 + rng() * 10,
      speed: 6 + rng() * 5,
    });
  }
  return drops;
}

export function stepRainDrops(drops, width, height, rng) {
  for (const drop of drops) {
    drop.y += drop.speed;
    drop.x -= 1;
    if (drop.y > height) {
      drop.y = -drop.len;
      drop.x = rng() * width;
    }
  }
}
