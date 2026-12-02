// audio.js — semua suara Kebun Embun disintesis dengan WebAudio.
// Satu tugas: bunyi tanam, siram, panen, koin, klik, dan akhir hari.
// Tanpa file suara: setiap bunyi dibuat dari osilator / noise saat dipanggil.

let audioCtx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext ?? window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ctx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol = 0.1, when = 0, lowpass = 1200) {
  if (muted) return;
  const ac = ctx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t0);
}

// Benih jatuh ke tanah: ketuk lembut naik.
export function playPlant() {
  tone(320, 0.12, 'sine', 0.14, 0, 520);
  noiseBurst(0.08, 0.05, 0, 900);
}

// Siram: desis air.
export function playWater() {
  noiseBurst(0.35, 0.12, 0, 1800);
  tone(180, 0.3, 'sine', 0.05, 0, 90);
}

// Panen: lonceng kecil dua nada.
export function playHarvest() {
  tone(660, 0.12, 'triangle', 0.14);
  tone(880, 0.18, 'triangle', 0.14, 0.09);
}

// Koin: denting bernada tinggi.
export function playCoin() {
  tone(1320, 0.1, 'square', 0.06);
  tone(1760, 0.16, 'square', 0.06, 0.07);
}

// Klik antarmuka.
export function playClick() {
  tone(440, 0.06, 'sine', 0.08);
}

// Pupuk: gelembung naik.
export function playFertilizer() {
  tone(240, 0.1, 'sine', 0.1, 0, 480);
  tone(360, 0.12, 'sine', 0.1, 0.08, 720);
}

// Akhir hari: melodi pendek menenangkan.
export function playDayEnd() {
  tone(523, 0.16, 'triangle', 0.12);
  tone(659, 0.16, 'triangle', 0.12, 0.14);
  tone(784, 0.28, 'triangle', 0.12, 0.28);
}

// Hama muncul: nada rendah waspada.
export function playPest() {
  tone(160, 0.18, 'sawtooth', 0.07, 0, 110);
}

// Akhir musim: fanfare kecil.
export function playSeasonEnd() {
  tone(523, 0.15, 'triangle', 0.13);
  tone(659, 0.15, 'triangle', 0.13, 0.12);
  tone(784, 0.15, 'triangle', 0.13, 0.24);
  tone(1047, 0.3, 'triangle', 0.13, 0.36);
}
