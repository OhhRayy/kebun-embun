# Kebun Embun — gardening game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/OhhRayy/kebun-embun/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/OhhRayy/kebun-embun/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Kebun Embun** adalah game berkebun 2D original yang berjalan offline di
browser desktop dari file statis — tanpa build step, tanpa network request.

## Cara bermain

- **Tanam**: pilih benih di panel kiri, klik bedeng kosong. 8 tanaman
  (wortel, tomat, stroberi, jagung, cabai, bunga matahari, labu, terong),
  masing-masing 4 tahap tumbuh, jadwal panen 3–6 hari, dan harga jual berbeda.
- **Siram**: kaleng siram (tombol 2) mengisi kelembapan tiap bedeng; tanaman
  hanya tumbuh bila tanah lembap ≥30%. Kaleng terisi tiap pagi; hujan
  menyiram semua bedeng gratis, badai bisa merusak tanaman.
- **Musim**: 3 musim × 10 hari (Semi, Panas, Gugur) dengan kalender di layar.
  Tanaman yang sedang musim tumbuh lebih cepat dan harga jualnya +50% —
  pilihan nyata antara tanam sekarang atau tunggu musimnya.
- **Hama & gulma**: ulat memakan tahap tumbuh (tangkap dengan Jaring),
  gulma menutup bedeng kosong (cabut dengan Cangkul). Orang-orangan sawah
  mengurangi keduanya.
- **Ekonomi**: jual panen, beli benih & pupuk, dan 3 peningkatan
  (bedeng baru, kaleng besar, orang-orangan sawah). Musim berakhir di hari
  ke-30 dengan layar ringkasan total panen dan koin.
- **Suara**: semua efek suara disintesis WebAudio — tanpa file suara.

## Memainkan

```sh
node serve.ts
# buka http://localhost:8080
```

Tombol keyboard: `1`–`6` ganti alat, `Spasi`/`N` akhiri hari.

## Struktur source

- `game/index.html` — halaman & panel (HUD, inventaris, kalender, toko)
- `game/main.js` — state, aksi pemain, siklus hari & musim
- `game/plants.js` — katalog tanaman & musim
- `game/weather.js` — cuaca & hujan
- `game/shop.js` — toko, pupuk, peningkatan, jual panen
- `game/render.js` — semua gambar kanvas
- `game/audio.js` — suara WebAudio
- `game/style.css` — tampilan halaman
- `main.ts` — menyerahkan game + dossier ke `/output`
