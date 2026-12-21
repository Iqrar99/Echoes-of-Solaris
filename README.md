<p align="center">
  <strong>Bahasa Indonesia</strong> · <a href="README_EN.md">English</a>
</p>

<p align="center">
  <a href="https://echoes-of-solaris.pages.dev">
    <img src="public/favicon.svg" alt="Logo Echoes of Solaris" width="96" height="96" />
  </a>
</p>

<h1 align="center">Echoes of Solaris</h1>

<p align="center">
  Situs lore <strong>Wuthering Waves</strong> berbahasa Indonesia: latar belakang Resonator, Main Story, dan Companion
  Quest, dengan ringkasan audio, progres membaca, dan pencarian.
</p>

<p align="center">
  <a href="https://github.com/Iqrar99/Echoes-of-Solaris/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Iqrar99/Echoes-of-Solaris/actions/workflows/ci.yml/badge.svg?branch=main" /></a>
  <a href="LICENSE"><img alt="Lisensi Apache 2.0" src="https://img.shields.io/badge/license-Apache_2.0-b48cf2?style=flat-square&labelColor=111319" /></a>
  <a href="https://discord.gg/wwi"><img alt="Discord WWI" src="https://img.shields.io/badge/Discord-WWI-5865F2?style=flat-square&logo=discord&logoColor=white&labelColor=111319" /></a>
</p>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-BC52EE?style=flat-square&logo=astro&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" />
  <img alt="MDX" src="https://img.shields.io/badge/MDX-1B1F24?style=flat-square&logo=mdx&logoColor=white" />
  <img alt="Cloudflare Pages" src="https://img.shields.io/badge/Cloudflare_Pages-F38020?style=flat-square&logo=cloudflarepages&logoColor=white" />
</p>

> Situs penggemar tidak resmi dan tidak berafiliasi dengan Kuro Games. Wuthering Waves dan seluruh kekayaan intelektual
> terkait adalah milik pemegang haknya.

## Daftar isi

- [Tentang](#tentang)
- [Teknologi](#teknologi)
- [Memulai](#memulai)
- [Struktur proyek](#struktur-proyek)
- [Audio](#audio)
- [Deployment](#deployment)
- [Laporan kesalahan](#laporan-kesalahan)
- [Berkontribusi](#berkontribusi)
- [Lisensi](#lisensi)

## Tentang

Echoes of Solaris menyajikan kisah Wuthering Waves dalam bahasa Indonesia baku: latar belakang setiap Resonator, setiap
Act Main Story, dan Companion Quest. Teks diterjemahkan dari teks resmi gim berbahasa Inggris, dan setiap halaman lore
diberi tanda spoiler. Pembaca dapat mendengarkan ringkasan audio, melanjutkan bacaan dari posisi terakhir, dan mencari
seluruh isi situs.

Situs ini dibangun secara statis. Lore disimpan sebagai MDX dan YAML di Git dan divalidasi saat build, sehingga konten
yang tidak valid menggagalkan build alih-alih tampil rusak.

## Teknologi

| Area             | Pilihan                                                       |
| ---------------- | ------------------------------------------------------------- |
| Generator situs  | [Astro](https://astro.build) (output statis)                  |
| Bahasa           | TypeScript (strictest)                                        |
| Gaya             | Tailwind CSS v4 (+ plugin typography), token di `src/styles/` |
| Konten           | MDX di Git, divalidasi dengan content collections Astro       |
| Hosting          | Cloudflare Pages (integrasi Git, deploy dari `main`)          |
| Media            | Cloudflare R2 (audio `.m4a`, gambar besar)                    |
| API              | Worker di `workers/api` (reaksi), Pages Functions (laporan)   |
| Basis data       | Cloudflare D1 (hanya jumlah reaksi, tidak pernah konten lore) |
| Perlindungan bot | Cloudflare Turnstile                                          |
| Kualitas         | ESLint, Prettier, `astro check`, Vitest, CI GitHub Actions    |

## Memulai

Membutuhkan Node.js 22.12 atau lebih baru (lihat `.nvmrc`) dan npm.

```sh
npm install
cp .env.example .env
npm run dev        # http://localhost:4321
```

| Skrip                    | Fungsi                                                                                 |
| ------------------------ | -------------------------------------------------------------------------------------- |
| `npm run dev`            | Server pengembangan. Konten draf hanya terlihat di sini.                               |
| `npm run build`          | Build statis ke `dist/`.                                                               |
| `npm run build:strict`   | Build yang juga gagal pada kesalahan konten yang hanya dicatat Astro (referensi rusak) |
| `npm run check`          | `astro check` (tipe + skema konten) dan pemeriksaan tipe Worker                        |
| `npm run lint`           | ESLint, termasuk aturan Astro dan aksesibilitas                                        |
| `npm run format`         | Prettier (Astro + pengurutan kelas Tailwind)                                           |
| `npm test`               | Unit test Vitest di `tests/unit`                                                       |
| `npm run validate`       | Semua yang dijalankan CI, sesuai urutannya                                             |
| `npm run audio:compress` | Mengompres audio NotebookLM dari `audio-src/` ke `audio-out/` (lihat [Audio](#audio))  |

`SITE_URL` (lihat `.env.example`) dipakai untuk URL kanonis, Open Graph, dan sitemap. `PUBLIC_R2_URL` menunjuk ke
lokasi audio (lihat [Audio](#audio)).

## Struktur proyek

```text
content/                   konten lore MDX + YAML (sumber kebenaran)
  characters/<slug>.mdx
  main-story/<chapter>/chapter.yaml   metadata halaman chapter
  main-story/<chapter>/act-NN.mdx     satu MDX per Act
  companion-quests/<slug>.mdx
public/                    berkas statis yang disajikan apa adanya
src/
  content.config.ts        definisi koleksi
  content/                 skema bersama dan aturan id
  components/              audio, cards, navigation, progress, ui
  layouts/                 layout halaman
  lib/                     logika tanpa framework (navigasi, status, ...)
  data/                    metadata situs dan konfigurasi navigasi
  pages/                   rute
  styles/                  entri Tailwind dan token desain
functions/                 Pages Functions (audio dari R2, laporan kesalahan)
workers/api/               Cloudflare Worker, konfigurasi wrangler, migrasi D1
tests/unit/                Vitest
scripts/                   perkakas build dan audio
templates/                 berkas awal untuk konten baru (tidak pernah dipublikasikan)
```

Cara menambah atau menyunting konten dijelaskan di [CONTRIBUTING.md](CONTRIBUTING.md). Aturan lengkapnya ada di
[AGENTS.md](AGENTS.md).

## Audio

Ringkasan audio adalah ekspor NotebookLM yang disajikan dari R2 dalam format `.m4a`. Kompres terlebih dahulu sebelum
mengunggah:

1. Letakkan ekspor NotebookLM di `audio-src/` (subfolder diperbolehkan, misalnya `audio-src/characters/jiyan.m4a`).
   `audio-src/` dan `audio-out/` diabaikan oleh Git.
2. Jalankan `npm run audio:compress`. Skrip ini mengodekan setiap berkas menjadi AAC mono 48 kbps (`.m4a`, fast-start)
   di `audio-out/` dengan struktur folder yang sama, lalu mencetak ukuran yang dihemat dan durasinya. Berkas yang
   keluarannya sudah lebih baru dilewati.
   - Satu berkas saja: `npm run audio:compress -- audio-src/characters/jiyan.m4a`
   - Kualitas lebih tinggi: `npm run audio:compress -- --bitrate 64k`
   - Kodekan ulang semuanya: `npm run audio:compress -- --force`
3. Salin durasi yang dicetak (`m:ss` atau `h:mm:ss`) ke `audioDuration` entri tersebut.
4. Unggah berkas dari `audio-out/` ke R2 secara manual, dengan path-nya di bawah `audio-out/` sebagai object key
   (`audio-out/jiyan.m4a` menjadi `jiyan.m4a`, `audio-out/characters/jiyan.m4a` menjadi `characters/jiyan.m4a`).
   Skrip tidak pernah mengunggah apa pun.
5. Isi `audio` (atau `audioSummary` / `audioDetail`) entri dengan object key tersebut saja: `audioSummary: jiyan.m4a`.
   Situs menambahkan `PUBLIC_R2_URL` di depannya, sehingga pindah ke domain kustom cukup dengan mengubah satu
   variabel, bukan setiap entri.

`PUBLIC_R2_URL` adalah lokasi penyajian audio. Production memakai `/audio`: Pages Function di
`functions/audio/[[path]].ts` membaca bucket melalui binding `AUDIO_BUCKET` dan mengalirkannya dari origin situs
sendiri, dengan range request untuk seeking. URL `r2.dev` milik bucket tidak dipakai di production karena sebagian
jaringan (termasuk beberapa ISP Indonesia) menolak `*.r2.dev`, dan Cloudflare membatasi laju host tersebut. Domain
kustom pada bucket (`https://audio.example.com`) juga dapat dipakai jika kelak ditambahkan.

Secara lokal, isi URL publik bucket di `.env` atau biarkan kosong. Jika kosong, audio disajikan dari `public/audio/`
(berguna untuk pengujian lokal; berkas di sana tidak dilacak Git), dan build Cloudflare Pages gagal agar deploy tidak
pernah membawa tautan audio yang rusak. Path root-relative dan URL `https://` lengkap di frontmatter tetap berfungsi
dan dipakai apa adanya.

## Deployment

Proyek Cloudflare Pages terhubung ke repositori GitHub. Setiap push ke `main` membangun dan men-deploy production;
cabang lain (seperti `dev`) mendapat preview deployment. CI di GitHub Actions hanya memvalidasi.

Pengaturan proyek Pages:

- Production branch: `main`
- Build command: `npm run build:strict`
- Build output directory: `dist`
- Environment variables (Production dan Preview): `PUBLIC_R2_URL` (`/audio`), `SITE_URL`
  (`https://echoes-of-solaris.pages.dev`), dan `NODE_VERSION` (`22.12.0`). Build gagal jika `PUBLIC_R2_URL` kosong.
- Bindings (Production dan Preview): bucket R2 `AUDIO_BUCKET` yang menunjuk ke bucket audio, dipakai oleh
  `functions/audio/[[path]].ts`.
- Laporan kesalahan (lihat di bawah): `PUBLIC_TURNSTILE_SITE_KEY` sebagai variabel biasa, serta
  `DISCORD_FEEDBACK_WEBHOOK` dan `TURNSTILE_SECRET_KEY` sebagai secret terenkripsi.

## Laporan kesalahan

Setiap halaman Act dan Resonator, juga footer, memiliki tautan "Lapor kesalahan". Tautan ini membuka dialog
(`src/components/ui/ReportDialog.astro`) tempat pembaca memilih kategori, menjelaskan kesalahan, dan boleh meninggalkan
kontak. Judul dan path halaman terisi otomatis. Formulir dikirim ke Pages Function same-origin
`functions/api/report.ts`, yang memeriksa Cloudflare Turnstile, kolom honeypot, batas panjang, dan rate limit kecil,
lalu mengirim embed Discord (kategori sebagai judul dan warna, tautan halaman, pesan, kontak, waktu). Alamat IP atau
data pribadi lain tidak dikirim. Tanpa JavaScript, tautan membuka email ke alamat situs.

Penyiapan, sekali saja:

1. Discord: Server Settings → Integrations → Webhooks → New Webhook, pilih channel, salin URL-nya. Jangan pernah
   meng-commit URL itu atau menempelkannya di tempat publik; perlakukan seperti kata sandi. Untuk **forum channel**,
   buat webhook pada forum itu sendiri dan tambahkan `?thread_id=<post id>` (klik kanan post → Copy Thread ID, dengan
   Developer Mode aktif) agar setiap laporan masuk ke post tersebut; tanpanya Discord menolak pesan.
2. Dasbor Cloudflare → Turnstile → Add widget untuk hostname situs (domain `pages.dev` dan domain kustom jika ada).
   Catat site key dan secret key.
3. Proyek Pages → Settings → Variables and Secrets, untuk Production dan Preview:
   - `PUBLIC_TURNSTILE_SITE_KEY`: site key Turnstile (teks biasa; nilainya publik dan dibaca saat build).
   - `TURNSTILE_SECRET_KEY`: secret key Turnstile (tipe Secret).
   - `DISCORD_FEEDBACK_WEBHOOK`: URL webhook Discord (tipe Secret).
4. Deploy ulang agar build membaca site key. Selama kedua secret belum diisi, endpoint menjawab 503 dan dialog
   meminta pembaca memakai email.

Content Security Policy sudah mengizinkan `challenges.cloudflare.com` untuk skrip dan frame Turnstile
(`src/lib/security-headers.ts`). Untuk mencoba endpoint secara lokal, lakukan build lalu jalankan
`npx wrangler pages dev dist` dengan berkas `.dev.vars` berisi kedua secret; test key Cloudflare (site key
`1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA`) selalu lolos.

## Berkontribusi

Kontribusi sangat diterima, baik koreksi terjemahan, konten baru, maupun perbaikan kode. Baca
[CONTRIBUTING.md](CONTRIBUTING.md) untuk penyiapan lokal, aturan konten, pedoman terjemahan, dan alur pull request.
Menemukan kesalahan di situs? Pakai tombol "Lapor kesalahan" di halaman tersebut.

## Lisensi

Repositori ini dilisensikan di bawah [Lisensi Apache 2.0](LICENSE). Echoes of Solaris adalah proyek penggemar tidak resmi dan tidak
berafiliasi dengan Kuro Games. Wuthering Waves, karakter, cerita, dan aset terkait adalah milik pemegang haknya.
