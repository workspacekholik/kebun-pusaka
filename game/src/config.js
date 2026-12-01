// Kebun Pusaka — config.js
// Satu-satunya sumber angka game: ukuran layar, grid kebun, ekonomi awal,
// biaya alat, dan palet warna tropis (terakota, hijau daun pisang, senja jingga).
// Semua modul lain membaca dari sini supaya angka tidak tersebar.

export const VIEW = { width: 1280, height: 720 };

export const GARDEN = {
  cols: 6,
  rows: 4,
  plotW: 136,
  plotH: 118,
  gapX: 8,
  gapY: 10,
  originX: 28,
  originY: 92,
  // Baris paling bawah adalah sawah: petak tergenang, hanya untuk padi & kangkung.
  paddyRow: 3,
};

export const PANEL = {
  rightX: 908,
  rightW: 344,
  topH: 76,
  bottomY: 606,
};

export const START = {
  coins: 120,
  energy: 100,
  maxEnergy: 100,
  targetCoins: 5000,
  totalDays: 28,
  seasonDays: 14,
  festivalDay: 28,
  seeds: { kangkung: 3, cabai: 2, tomat: 1 },
  compost: 2,
};

export const COST = {
  hoeEnergy: 5,
  plantEnergy: 3,
  waterEnergy: 4,
  compostEnergy: 4,
  harvestEnergy: 3,
  compostPrice: 30,
  memediPrice: 180,
  sprinklerPrice: 250,
  maxSprinklers: 3,
  gemborSengPrice: 400,
  memediRadius: 1, // Chebyshev: melindungi petak itu + 8 tetangganya (3x3)
  sprinklerRadius: 1,
};

export const WATER = {
  max: 3,
  dryWiltDays: 2, // kering 2 hari -> layu (tumbuh berhenti)
  dryDeathDays: 4, // kering 4 hari -> mati
  rainChanceKemarau: 0.12,
  rainChanceHujan: 0.55,
};

// Skor juara bertahan Festival: 60–89, jadi hanya panen Unggul dari jenis
// yang diminta (60 x 2 = 120) yang pasti menang — sesuai desain endgame.
export const FESTIVAL_RIVAL = { min: 60, spread: 30 };

// Palet sendiri: tanah terakota hangat, hijau daun pisang, langit senja jingga.
export const PALETTE = {
  skyTop: '#ffd9a0',
  skyBottom: '#ffeecf',
  skyRainTop: '#9db8c8',
  skyRainBottom: '#c8d8e0',
  grass: '#7fae4e',
  grassDark: '#5d8a38',
  soilDry: '#d9b380',
  soilMid: '#b98a52',
  soilWet: '#6e4a26',
  soilCrack: '#a87c46',
  paddyWater: '#7fb8c9',
  wood: '#8a5a2b',
  woodDark: '#6b421e',
  bamboo: '#e8d9a0',
  paper: '#fff6dd',
  paperEdge: '#d9b380',
  ink: '#3a2a16',
  inkSoft: '#6b5233',
  gold: '#e8a91c',
  red: '#c0392b',
  green: '#2e7d32',
  blue: '#2b6cb0',
  purple: '#7b4ba6',
};

export const SEASON_NAMES = { kemarau: 'KEMARAU', hujan: 'HUJAN' };
export const QUALITY_NAMES = ['Biasa', 'Baik', 'Unggul'];
export const QUALITY_MULT = [1, 1.6, 3];
export const QUALITY_COLORS = ['#8a7a5a', '#2b6cb0', '#b8860b'];
