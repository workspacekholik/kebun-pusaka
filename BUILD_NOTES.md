# BUILD NOTES — Kebun Pusaka

- Bounty: `best-gardening-game-20261201-2200` — "Make the best gardening game" ($100, tanpa entry fee).
- Dibangun: 2 Des 2026, ~05.15–07.30 WIB (sesi dimulai setelah bounty dibuka 05.00 WIB).
- Tech: Vanilla JS + Canvas 2D, ES modules, tanpa library; seni digambar via canvas; suara sintesis WebAudio; nol aset eksternal, nol network.

## Desain akhir

Kebun tropis Nusantara, 2 musim × 14 hari = 28 hari. Target: 5.000 koin + juara Festival Panen Hari 28.

- 8 tanaman lokal: Kangkung (2h), Cabai (3h, regrow), Tomat (5h, regrow), Jagung (7h), Padi (8h, sawah), Singkong (10h, tahan kering), Melon (9h, bisa Raksasa), Stroberi (12h, hanya Hujan).
- Kelembapan tanah 0–3/petak terbawa antar hari; Kemarau −1/hari, Hujan +1/hari; kering 2 hari layu, 4 hari mati; kompos menahan air + menaikkan peluang Unggul.
- Kualitas Biasa/Baik/Unggul (Unggul 3× harga, wajib Festival).
- Pasar Pagi: 3 tanaman naik + 3 turun tiap pagi; kesegaran 3 hari.
- Hama (burung/ulat) + Memedi Sawah radius 3×3.
- Progresi: Gembor Bambu (1 petak) → Gembor Seng (3 petak) → Sprinkler Bambu (otomatis 3×3).
- Papan Pesanan 3/hari; Festival Panen Hari 28 (juara bertahan skor 60–89; hanya Unggul jenis diminta skor 120 yang pasti menang).
- Menang: 5.000 koin + juara Festival. Kalah: bangkrut atau kebun kosong 3 hari tanpa benih.

## Struktur file (game/src, satu tugas per file)

config, random, crops, soil, seasons, market, pests, craft, inventory, world, input, hud, audio, render, shots, main (+ index.html). `vendor/makefun-game.ts` = copy kit (tidak diubah). `main.ts` ditulis fresh mengikuti pola starter.

## Verifikasi (2 Des 2026)

- `node --check` semua file JS/TS: lolos.
- Uji logika Node (`/tmp/test-kebun.mjs`): autopilot 28 hari (hari 28, 133 panen, 13.347 koin didapat), jalur menang Festival (Unggul + jenis diminta skor 120 menang), jalur kalah (kebun kosong 3 hari → kalah), staging 4 shot, toko (12 item, beli Gembor Seng + Memedi) — SEMUA LOLOS.
- Keseimbangan: pemain realistis (100 energi/hari, 12 petak, penuhi pesanan) mencapai 6.337 koin — target 5.000 menantang tapi tercapai.
- Playtest browser sungguhan via CDP (klik + keyboard): cangkul, tanam, siram, beli benih toko, buka/tutup pasar, tidur → ringkasan → Hari 2, jeda — semua bekerja, 0 error console.
- Screenshot: 4 JPG 1280×720 (q85), masing-masing < 256 KiB, render nyata via `?shot=1..4&seed=7`.
- Grep gate: tanpa `http://`/`fetch(`/`eval(`/cookie di `game/` (hanya `serve.ts` dev-server yang memakai `http://localhost`, di luar `game/`).
- Dossier: `main.ts` dijalankan 2×, byte-identik (lihat bawah).
- Local check kit: lihat bawah.

## Temuan saat verifikasi (sudah diperbaiki)

1. Ekonomi awal terlalu lemah (autopilot 28 hari hanya 2.840 koin) → harga jual naik ~1,7×, hadiah pesanan 1,5× → 2×.
2. Staging hanya menanam 6 petak (benih habis) → `plantAt` menyediakan benihnya sendiri.
3. Teks bar atas "Festival Panen" menabrak "Target: 5000 koin" + label SAWAH menabrak PANEN! → dipindah.
4. Tanaman disiram 1× di Kemarau tidak tumbuh semalam (air menguap dulu) → urutan dibalik: tumbuh dulu dari air hari itu, baru menguap.
5. Port 8080 dipakai server game sesi lain (EMBER TRAIL) → serve.ts pindah ke 8901.

## Dossier (2× run)

- Run 1 & 2 (2 Des 2026 ~07.30 WIB): `MAKEFUN_OUTPUT_DIR=/tmp/out1|out2 node main.ts` → `cmp` dossier.json: **byte-identik**. Dossier 737.480 byte (< 1,5 MiB). game/ 93.447 byte (<< 48 MiB), 17 file; total entry 29 file, 641.977 byte.

## Local check kit

- `node cli/makefun.mjs check --kit <kit> --repo <entry> --worktree --json` (2 Des 2026 ~07.30 WIB):
  - **PASS:** competition_open, snapshot (29 file dalam cap), license_osi (MIT), entrypoint (main.ts, node22).
  - **FAIL (satu-satunya):** transcripts_present — tidak ada bundle transkrip disertakan saat check lokal; bundle dibuat parent saat submit.
  - **SKIP:** semua check transcript lain (tidak ada sesi untuk dibaca).
  - **Submission (diputuskan saat submit):** repo_public, repo_owner, repo_created_after_open, commit_in_repo, duplicate_snapshot — repo belum di-push ke GitHub (sesuai instruksi: JANGAN push).
  - Catatan kit: CLI kit lokal (35e7472c9e27) bukan versi terbaru yang dilayani make.fun (24f64967784e) pada level kit yang sama (91) — hanya perbedaan cara jalan CLI, bukan level/aturan.
