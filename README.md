# 🌾 Kebun Pusaka

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200/workspacekholik/kebun-pusaka/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200/workspacekholik/kebun-pusaka/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Game berkebun tropis Nusantara untuk bounty make.fun **"Make the best gardening game"** (`best-gardening-game-20261201-2200`).

Warisan kebun nenek di lereng desa Jawa. Dua musim — **Kemarau** (tanah cepat kering, singkong & melon manis) dan **Hujan** (hujan menyiram gratis, stroberi dataran tinggi) — selama 28 hari menuju **Festival Panen Hari 28**.

## Cara main

- **WASD / panah** — gerakkan petani antar petak
- **Klik petak** atau **E** — pakai alat yang dipilih
- **1–5** — ganti alat: Cangkul, Benih, Gembor, Pupuk, Sabit
- **Q** — ganti benih yang dipilih (8 tanaman lokal)
- **Klik sabuk benih** — pilih benih langsung
- **Enter / tombol Tidur** — akhiri hari (ringkasan semalam muncul)
- **Tab** — buka Pasar (jual panen)
- **P** jeda • **M** suara • **R** mulai ulang (di layar menang/kalah)

## Sistem

- **8 tanaman lokal** dengan jadwal panen 2–12 hari: Kangkung, Cabai (regrow), Tomat (regrow), Jagung, Padi (sawah tergenang), Singkong (tahan kering), Melon (bisa Raksasa), Stroberi (hanya Hujan).
- **Kelembapan tanah 0–3 per petak terbawa antar hari** — tanah basah terlihat gelap mengkilap, kering pucat retak. Kering 2 hari → layu, 4 hari → mati.
- **Kualitas 3 tingkat** (Biasa / Baik / Unggul) — kompos menaikkan peluang tier; Unggul dijual 3× lipat dan wajib untuk Festival.
- **Pasar Pagi** — harga harian naik-turun (3 naik, 3 turun); panen lewat 3 hari harganya turun.
- **Hama + Memedi Sawah** — burung & ulat menyerang tiap pagi; Memedi melindungi radius 3×3.
- **Progresi alat** — Gembor Bambu (1 petak) → Gembor Seng (3 petak) → Sprinkler Bambu (siram otomatis 3×3 tiap pagi).
- **Papan Pesanan** — 3 pesanan tetangga per hari dengan hadiah koin.
- **Festival Panen Hari 28** — adu 1 panen terbaik melawan juara bertahan.

## Menang / kalah

- **Menang:** kumpulkan **5.000 koin** DAN menangkan Festival Panen Hari 28 (serahkan panen **Unggul** dari jenis yang diminta festival).
- **Kalah:** bangkrut (koin 0 tanpa benih/panen) atau kebun kosong 3 hari berturut-turut tanpa benih cadangan.

## Teknologi

Vanilla JS + Canvas 2D (ES modules, tanpa library), seni digambar via canvas, suara sintesis WebAudio — nol aset eksternal, nol network request. Screenshot deterministik via `?shot=1..4&seed=N`.

## Screenshot

Empat screenshot 1280×720, render nyata dari kode game (`?shot=1..4&seed=7`):

1. `1-cover.jpg` — Hari 6 Kemarau: bedeng multi-tahap, gembor di tangan, inventaris benih/panen, kalender musim, papan harga, misi Festival.
2. `2-market.jpg` — Pasar Pagi dengan panen Unggul.
3. `3-rain.jpg` — Musim Hujan: tanah basah, hujan, burung hama di petak.
4. `4-festival.jpg` — Festival Panen Hari 28.

## Menjalankan

```sh
node serve.ts
# buka http://localhost:8901
```

Entrypoint make.fun: `node main.ts` (menyalin `game/` + `screenshots/` ke `/output` dan menulis `dossier.json`).

## Lisensi

MIT — lihat `LICENSE`.
