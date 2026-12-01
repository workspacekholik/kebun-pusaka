// Kebun Pusaka — seasons.js
// Kalender 2 musim tropis x 14 hari = 28 hari satu permainan penuh.
// Hari 1–14 Kemarau (tanah cepat kering, singkong & melon manis),
// hari 15–28 Hujan (hujan menyiram gratis, stroberi hanya di sini).
// Festival Panen jatuh di Hari 28 — garis finis yang tertulis sejak Hari 1.

import { START, WATER } from './config.js';
import { chance } from './random.js';

export function seasonOfDay(day) {
  return day <= START.seasonDays ? 'kemarau' : 'hujan';
}

export function dayInSeason(day) {
  return day <= START.seasonDays ? day : day - START.seasonDays;
}

export function seasonLabel(day) {
  return seasonOfDay(day) === 'kemarau' ? 'KEMARAU' : 'HUJAN';
}

// Hujan hari ini? Hujan di musim Hujan jauh lebih sering — dan menyiram gratis.
export function rollWeather(rng, day) {
  const season = seasonOfDay(day);
  const p = season === 'kemarau' ? WATER.rainChanceKemarau : WATER.rainChanceHujan;
  return chance(rng, p);
}

export function weatherLabel(raining, season) {
  if (raining) return 'Hujan — tanah tersiram gratis';
  return season === 'kemarau' ? 'Cerah terik — tanah cepat kering' : 'Mendung — tanah tetap lembap';
}

export function daysLeft(day) {
  return START.totalDays - day;
}

// Seberapa jauh musim ini berjalan (0..1) — untuk gradasi warna kalender.
export function seasonProgress(day) {
  return (dayInSeason(day) - 1) / (START.seasonDays - 1);
}

export function isFestivalDay(day) {
  return day === START.festivalDay;
}

// Nama hari Jawa untuk kalender, berputar 5 harian (Legi–Kliwon).
const PASARAN = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'];
export function pasaranOfDay(day) {
  return PASARAN[(day - 1) % PASARAN.length];
}
