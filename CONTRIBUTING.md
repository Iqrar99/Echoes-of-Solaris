<p align="center">
  <strong>Bahasa Indonesia</strong> · <a href="CONTRIBUTING_EN.md">English</a>
</p>

# Panduan Kontribusi

Terima kasih atas minat Anda untuk berkontribusi pada Echoes of Solaris. Panduan ini menjelaskan cara menyiapkan proyek
secara lokal, aturan konten, pedoman terjemahan, dan alur pull request. Aturan lengkap yang menjadi acuan utama ada di
[AGENTS.md](AGENTS.md); jika ada perbedaan, AGENTS.md yang berlaku.

## Daftar isi

- [Cara berkontribusi](#cara-berkontribusi)
- [Menyiapkan proyek secara lokal](#menyiapkan-proyek-secara-lokal)
- [Struktur proyek dan konten](#struktur-proyek-dan-konten)
- [Pedoman terjemahan dan konten lore](#pedoman-terjemahan-dan-konten-lore)
- [Melaporkan kesalahan](#melaporkan-kesalahan)
- [Alur cabang dan pull request](#alur-cabang-dan-pull-request)
- [Gaya kode](#gaya-kode)
- [Lisensi dan afiliasi](#lisensi-dan-afiliasi)

## Cara berkontribusi

- **Koreksi kecil** (salah ketik, terjemahan keliru, tautan rusak): pakai tombol "Lapor kesalahan" di situs, atau
  kirim pull request langsung.
- **Konten baru** (Resonator, Act, Companion Quest): ikuti aturan konten dan pedoman terjemahan di bawah.
- **Perbaikan kode**: untuk perubahan besar, buka issue terlebih dahulu agar arahnya dapat didiskusikan.

Proyek ini sengaja tidak membangun fitur berikut: akun, profil, komentar, konten buatan pengguna, konten multibahasa,
unduhan audio, dasbor CMS, atau basis data untuk lore. Pull request yang menambahkannya tidak akan diterima.

## Menyiapkan proyek secara lokal

Prasyarat:

- Node.js 22.12 atau lebih baru (lihat `.nvmrc`).
- **npm** saja. Jangan menambahkan package manager atau lockfile lain.

Langkah:

```sh
git clone https://github.com/Iqrar99/Echoes-of-Solaris.git
cd Echoes-of-Solaris
git checkout dev
npm install
cp .env.example .env
npm run dev
```

Buka http://localhost:4321. Konten berstatus `draft` hanya terlihat di server pengembangan.

Tentang `.env`:

- `SITE_URL` dipakai untuk URL kanonis, Open Graph, dan sitemap.
- `PUBLIC_R2_URL` menunjuk ke lokasi audio. Jika kosong, audio diambil dari `public/audio/` (hanya untuk lokal).
- `PUBLIC_TURNSTILE_SITE_KEY` di `.env.example` adalah test key Cloudflare yang selalu lolos, sehingga dialog
  "Lapor kesalahan" dapat dicoba secara lokal.
- Secret server (`TURNSTILE_SECRET_KEY`, `DISCORD_FEEDBACK_WEBHOOK`) tidak dibaca dari `.env`. Jangan pernah
  meng-commit nilai asli secret apa pun.

Skrip yang sering dipakai:

| Skrip                  | Fungsi                                                                        |
| ---------------------- | ----------------------------------------------------------------------------- |
| `npm run dev`          | Server pengembangan di http://localhost:4321, draf terlihat                   |
| `npm run lint`         | ESLint (TypeScript, Astro, jsx-a11y); `npm run lint:fix` memperbaiki otomatis |
| `npm run format`       | Merapikan format dengan Prettier; `npm run format:check` hanya memeriksa      |
| `npm run check`        | `astro check` (tipe + skema konten) dan pemeriksaan tipe Worker               |
| `npm test`             | Unit test Vitest di `tests/unit`                                              |
| `npm run build:strict` | Build yang juga gagal pada referensi konten yang rusak                        |
| `npm run validate`     | Semua langkah CI, sesuai urutannya                                            |

## Struktur proyek dan konten

```text
content/                              konten lore (sumber kebenaran)
  characters/<slug>.mdx
  main-story/<chapter>/chapter.yaml   metadata chapter, satu per folder chapter
  main-story/<chapter>/act-NN.mdx     satu MDX per Act
  companion-quests/<slug>.mdx
src/                                  komponen, layout, halaman, gaya, logika (src/lib/)
functions/                            Pages Functions (audio, laporan kesalahan)
workers/api/                          Cloudflare Worker dan migrasi D1
tests/unit/                           Vitest
templates/                            berkas awal untuk konten baru (tidak dipublikasikan)
```

Setiap entri divalidasi oleh skema di `src/content.config.ts` dan `src/content/schemas.ts`. Konten yang tidak valid
menggagalkan build.

### Aturan slug

- `slug` harus sama dengan nama berkas tanpa ekstensi, atau dengan **nama folder chapter** untuk `chapter.yaml`.
- Slug memakai kebab-case (`a-z`, `0-9`, `-`). Ketidakcocokan menggagalkan build; ganti nama berkas atau perbaiki
  slug, jangan mengakali pemeriksaannya.
- Rujukan antarkonten memakai slug, bukan URL yang ditulis manual. `character` pada Companion Quest harus menunjuk
  slug Resonator yang ada. `relatedCharacters` boleh menunjuk Resonator yang halamannya belum ditulis;
  `build:strict` hanya memberi peringatan. Jangan menghapus slug semacam itu.

### Aturan urutan

- Urutan selalu berasal dari `order`, tidak pernah dari nama berkas.
- Chapter diurutkan oleh `order` di `chapter.yaml`; Act diurutkan oleh `order` di dalam chapter-nya. Navigasi
  Next/Previous melintasi batas chapter secara otomatis.
- Setiap folder chapter Main Story wajib memiliki `chapter.yaml` dengan `order` dan `description`.
- Interlude (`interlude.mdx`), Prologue (`prologue.mdx`), dan Segue (`segue.mdx`) adalah `type: act` dengan `kind`
  masing-masing. Ketiganya ditempatkan menurut `order` tetapi tidak mendapat nomor Act, sehingga Act berikutnya tetap
  memakai nomor dari gim. Prologue diberi `order` terendah di chapter-nya.

### Frontmatter

- Wajib: `type`, `name`, `slug`, `status`, `lastUpdated`. Act memakai `title` sebagai pengganti `name`.
- `type` tetap per koleksi: `character`, `chapter`, `act`, `companion-quest`.
- `status` adalah `draft` atau `published`. Tulis dengan `draft` dan ubah ke `published` saat entri siap. Draf tidak
  pernah muncul di halaman production, navigasi, sitemap, atau indeks pencarian.
- `lastUpdated` berformat `YYYY-MM-DD`. Perbarui setiap kali isi entri berubah secara berarti.
- Beri tanda kutip pada teks yang mengandung `: ` atau diawali simbol YAML: `name: "Yangyang: Xuanling"`.
- Aset memakai path root-relative (`/images/...`) atau URL `https://`. Media besar disimpan di R2, bukan di repositori.

### Halaman Resonator

Salin `templates/character.mdx` ke `content/characters/<slug>.mdx` dan isi setiap bagian.
`tests/unit/character-format.test.ts` memeriksa urutan bagian, heading (`##`/`###` saja), dan header tabel; placeholder
templat hanya gagal setelah entri berstatus `published`.

## Pedoman terjemahan dan konten lore

- **Sumber:** terjemahkan dari teks resmi gim berbahasa Inggris. Jangan menambahkan teori, spekulasi, atau isi yang
  tidak ada di gim.
- **Bahasa:** gunakan bahasa Indonesia baku untuk seluruh teks situs dan UI, termasuk `aria-label` dan teks alt.
- **Istilah gim:** nama karakter, nama tempat, dan terminologi gim ditulis sesuai gim. Sebut karakter yang dapat
  dimainkan sebagai **Resonator**, bukan "karakter".
- **Istilah gim di `introduction`:** boleh dimiringkan dengan `*italic*` (`*Reverberation*`). Ini satu-satunya Markdown
  yang diizinkan di frontmatter.
- **Anotasi:** `[base]^(annotation)` menaruh catatan kecil di atas kata (`[*Sentinel*]^(Oracle Engine)`). Jangan
  memakai `{...}`, karena MDX membaca kurung kurawal sebagai JavaScript.
- **Spoiler:** halaman Main Story dan Companion Quest selalu membawa tanda spoiler. Untuk Resonator, set
  `spoiler: true` jika halamannya mengandung spoiler.
- **Tidak resmi:** situs ini menyajikan terjemahan dan ringkasan tidak resmi. Jangan menyajikannya sebagai layanan resmi
  Wuthering Waves, dan jangan menghapus atribusi tidak resmi atau tidak berafiliasi di halaman lore.
- **MDX:** hindari HTML mentah di MDX kecuali benar-benar terkendali.

## Melaporkan kesalahan

Cara termudah adalah fitur **"Lapor kesalahan"** di situs. Tautannya ada di setiap halaman Act dan Resonator, juga di
footer. Pilih kategori, jelaskan kesalahannya, dan boleh meninggalkan kontak; judul dan path halaman terisi otomatis.
Tanpa JavaScript, tautan membuka email ke alamat situs.

Untuk masalah kode atau saran fitur, buka issue di GitHub.

## Alur cabang dan pull request

- `main` adalah production. Setiap push ke `main` otomatis membangun dan men-deploy situs melalui Cloudflare Pages.
  Jangan pernah membuka pull request langsung ke `main`.
- `dev` adalah cabang kerja. Buat cabang dari `dev` dan arahkan pull request ke `dev`. Maintainer menggabungkan `dev`
  ke `main` saat siap rilis. Hanya pemilik repositori yang boleh mengirim perubahan kecil langsung ke `main`.
- Cabang selain `main` mendapat preview deployment.
- Satu pull request untuk satu perubahan yang terfokus.

Sebelum membuka pull request, jalankan:

```sh
npm run validate
```

Perintah ini menjalankan lint, pemeriksaan format, `check`, test, dan `build:strict`, persis seperti CI
(`.github/workflows/ci.yml`). Perbaiki kegagalan alih-alih melewatinya. Pakai `npm run format` untuk format dan
`npm run lint:fix` untuk kesalahan lint yang dapat diperbaiki otomatis.

Jangan meng-commit `dist/`, `.astro/`, `node_modules/`, `.env`, atau media yang seharusnya di R2.

## Gaya kode

- **TypeScript strictest** (`astro/tsconfigs/strictest`).
- **Prettier** menentukan format: kutip tunggal, `printWidth` 120, pengurutan kelas Tailwind. Jangan merapikan secara
  manual melawan Prettier; jalankan `npm run format`.
- **Tailwind v4, CSS-first.** Token desain ada di `src/styles/global.css` (`@theme`). Jangan menambahkan
  `tailwind.config.*`.
- Impor dari `src` dengan alias `@/` (`@/content/schemas`). Logika yang tidak membutuhkan Astro diletakkan di
  `src/lib/` dan diberi unit test di `tests/unit/`.
- **Bahasa:** kode, identifier, komentar kode, dan pesan commit dalam bahasa Inggris. Teks situs dan UI dalam bahasa
  Indonesia.
- **Aksesibilitas wajib:** HTML semantik, hierarki heading yang benar, dukungan keyboard, fokus yang terlihat, kontrol
  berlabel, kontras yang cukup, teks alt yang bermakna, dan setiap animasi menghormati `prefers-reduced-motion`.
- **Progressive enhancement:** halaman harus tetap terbaca tanpa JavaScript.
- Perubahan skema harus disertai pembaruan konten yang ada, contoh entri, dan test dalam perubahan yang sama.
- Hindari skrip pihak ketiga. Skrip harus berupa berkas same-origin; jangan menambahkan kode `<script>` inline.

## Lisensi dan afiliasi

Repositori ini dilisensikan di bawah [Lisensi Apache 2.0](LICENSE). Dengan mengirim kontribusi, Anda setuju kontribusi
tersebut dilisensikan di bawah lisensi yang sama.

Echoes of Solaris adalah proyek penggemar tidak resmi dan tidak berafiliasi dengan Kuro Games. Wuthering Waves,
karakter, cerita, dan aset terkait adalah milik pemegang haknya.
