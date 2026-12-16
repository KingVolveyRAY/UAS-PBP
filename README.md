# Pustaka FST: Aplikasi Web Digital Repository Fakultas Sains dan Teknologi

Platform **Digital Repository** berbasis web untuk mengelola, menyimpan, mencari, membaca langsung (*Google Drive-style in-browser PDF viewer*), dan mengunduh dokumen akademik Fakultas Sains dan Teknologi (FST) seperti Jurnal, Skripsi, Penelitian, Artikel, dan Laporan.

Aplikasi ini dikembangkan untuk memenuhi **Proyek Akhir Mata Kuliah Pemrograman Berbasis Platform (PBP)** dengan pendekatan antarmuka **Material You (Material Design 3)** yang adaptif di berbagai ukuran perangkat (Desktop, Tablet, dan Mobile), terhubung secara langsung ke basis data **Neon Serverless PostgreSQL**.

---

## Tim Pengembang Proyek

1. **Muhammad Rayhan Ramadhan** (Arsitektur Fullstack, Autentikasi, API & Integrasi Neon PostgreSQL)
2. **Azaz Muzahanahiban** (Sistem Desain Material You, Animasi GSAP ScrollTrigger, Motion & Lenis)
3. **Adelia Dheanty** (Pengujian Fungsionalitas, Tata Kelola Konten & Penyusunan Modul Laporan)

---

## Fitur Utama & Fitur Tambahan

### Fitur Utama
- **Autentikasi Pengguna (Login, Register, Lupa Password, & Ikon Mata Kata Sandi)**:
  - Hashing kata sandi `bcryptjs` serta sesi cookie `HttpOnly` bertanda tangan HMAC-SHA256.
  - Tombol **ikon mata** (*show/hide password*) di seluruh kolom kata sandi (Masuk, Daftar, dan Atur Ulang Kata Sandi).
  - Alur lengkap **Lupa Password** (`/api/auth/forgot-password` & `/api/auth/reset-password`) dengan kode verifikasi 6 digit ter-hash SHA-256 yang tersimpan di tabel `PasswordResetToken` (berlaku 15 menit).
- **Upload Dokumen PDF Permanen ke Neon PostgreSQL**: Validasi ekstensi dan header biner PDF (`%PDF-`) hingga 15 MB, disimpan permanen pada tabel relasional `DocumentFile` (`BYTEA`) sehingga bebas error 404 pada lingkungan serverless Vercel.
- **CRUD Data Dokumen Akademik**: Tambah, baca, ubah metadata/berkas PDF, serta hapus dokumen pada rute `/manage`.
- **Pencarian Multi-Atribut Case-Insensitive**: Pencarian PostgreSQL (`mode: "insensitive"`) berdasarkan judul, nama penulis, tahun terbit, abstrak, atau kata kunci.
- **Pengelompokan Kategori Dokumen**: `Jurnal`, `Skripsi`, `Penelitian`, `Artikel`, dan `Laporan`.
- **Pengelompokan Program Studi FST**: `Teknik Informatika`, `Sistem Informasi`, `Matematika`, `Fisika`, `Kimia`, dan `Biologi`.
- **Pembaca PDF Bergaya Google Drive (`pdfjs-dist`)**: Halaman detail `/documents/[id]` dilengkapi komponen `DrivePdfViewer` berbasis canvas HiDPI lengkap dengan *top control bar* (putar halaman, cetak, layar penuh, buka tab baru, unduh) dan *floating bottom pill* (navigasi halaman `1 / N`, lompat halaman, zoom `- / +`, dan *Fit Width*).
- **Pengelolaan Hak Akses Pengguna (RBAC Admin & Pengguna)**:
  - Tersinkronisasi langsung secara real-time dengan **Neon PostgreSQL** (`force-dynamic`, `no-store`) sehingga akun baru yang mendaftar langsung tampil di `/admin`, lengkap dengan pencarian akun dan tombol *Sinkronkan*.
  - **Admin** dapat mengubah peran pengguna (`ADMIN` / `USER`), mengaktifkan atau menonaktifkan akun di `/admin`, serta mengelola seluruh dokumen.
  - **Pengguna** dapat mengunggah dokumen, mengubah/menghapus dokumen miliknya sendiri, menyimpan favorit, memberi rating, serta menulis komentar.
- **Language Switcher (Indonesia / Inggris)**: Pergantian bahasa antarmuka secara langsung (`ID` / `EN`) yang tersimpan di `localStorage`.

### Fitur Tambahan (Bonus)
- **Dashboard Statistik Koleksi**: Ringkasan jumlah dokumen aktual berdasarkan kategori publikasi dan program studi FST dengan grafik batang animasi GPU (`scaleX`).
- **Download Dokumen PDF**: Unduhan berkas PDF langsung dengan pencatatan jumlah unduhan dan riwayat akses.
- **Bookmark / Dokumen Favorit**: Simpan dan kelola daftar dokumen favorit di `/library`.
- **Rating (1 sampai 5 Bintang) & Komentar Pembaca**: Penilaian interaktif dan diskusi akademik pada setiap dokumen.
- **Pagination Server-Side**: Pembagian halaman daftar dokumen yang efisien pada katalog utama.
- **Riwayat Dokumen yang Pernah Diakses**: Pencatatan otomatis aktivitas pembacaan (`VIEW`) dan pengunduhan (`DOWNLOAD`) pengguna di `/library`.

---

## Tech Stack & Arsitektur

| Lapisan | Teknologi | Peran |
| :--- | :--- | :--- |
| **Framework Fullstack** | Next.js 16 (App Router) + React 19 + TypeScript | Prerender statis untuk `/auth`, `/library`, `/manage`, `/admin`, `staleTimes` client cache, dan region Vercel `sin1` |
| **Styling & Sistem Desain** | Tailwind CSS v4 + Material You Tonal Tokens | Palet *Warm Sage & Terracotta Academic* (Mode Terang & Mode Gelap) |
| **Tipografi** | `Newsreader`, `Plus Jakarta Sans`, `JetBrains Mono` | Judul editorial ilmiah, teks UI responsif, dan kode metadata |
| **Animasi Scroll & Judul** | GSAP + ScrollTrigger (`@gsap/react`) | Animasi kemunculan judul **per kata** saat halaman digulir dengan pembersihan `will-change` otomatis |
| **Animasi Kartu & Interaksi** | Motion `LazyMotion` (`domAnimation`) + GPU CSS | Transisi kartu ringan, *hover lift*, dialog `AnimatePresence`, dan umpan balik sentuh cepat di ponsel |
| **Smooth Scrolling** | Lenis (`lenis`) | Guliran halus desktop tersinkronisasi `gsap.ticker` (dengan *reduced-motion* & *touch-device guard*) |
| **Pembaca PDF Interaktif** | Mozilla PDF.js (`pdfjs-dist`) | Rendering halaman PDF tervirtualisasi (*windowed canvas*) bergaya Google Drive agar hemat memori di HP |
| **ORM & Basis Data Cloud** | Prisma ORM 6 + Neon Serverless PostgreSQL | 8 model relasional (`User`, `Document`, `DocumentFile`, `Bookmark`, `Rating`, `Comment`, `AccessHistory`, `PasswordResetToken`) |
| **Keamanan Sesi** | `bcryptjs` + Node `crypto` HMAC-SHA256 / SHA-256 | Hashing kata sandi, token reset 6 digit, dan cookie sesi `HttpOnly` |

---

## Pratinjau Antarmuka Adaptif

### Desktop (Material You Navigation Rail + Katalog Editorial)
![Tampilan Beranda Desktop Light](docs/screenshots/desktop-home-light.png)

### Mode Gelap & Bahasa Inggris (Dark Mode + EN Switcher)
![Tampilan Beranda Desktop Dark EN](docs/screenshots/desktop-home-dark-en.png)

### Pembaca PDF Bergaya Google Drive (`pdfjs-dist`)
![Pembaca PDF Google Drive Style](docs/screenshots/desktop-reader.png)

### Login dengan Ikon Mata & Alur Lupa Password
| Login & Ikon Mata Kata Sandi | Atur Ulang Kata Sandi (Kode 6 Digit) |
| :---: | :---: |
| ![Auth Login Eye](docs/screenshots/desktop-auth-login.png) | ![Auth Forgot Password](docs/screenshots/desktop-auth-forgot.png) |

### Tampilan Tablet & Mobile (Navigation Rail Kompak & Bottom Navigation Bar)
| Tablet (768px) | Mobile (375px) |
| :---: | :---: |
| ![Tablet View](docs/screenshots/tablet-home.png) | ![Mobile View](docs/screenshots/mobile-home.png) |

---

## Cara Menjalankan Proyek Secara Lokal

### Prasyarat
- **Node.js** versi 20 atau lebih baru
- **npm** versi 10 atau lebih baru
- Akun / koneksi **Neon PostgreSQL** (atau PostgreSQL lokal)

### Langkah Instalasi

1. **Kloning repositori**
   ```bash
   git clone https://github.com/KingVolveyRAY/UAS-PBP.git
   cd UAS-PBP
   ```

2. **Pasang dependensi**
   ```bash
   npm install
   ```

3. **Siapkan variabel lingkungan (`.env`)**
   Salin `.env.example` menjadi `.env` lalu isi `DATABASE_URL` (pooled `-pooler`), `DATABASE_URL_UNPOOLED` (direct), dan `SESSION_SECRET`, atau jalankan:
   ```bash
   neon init -y --org-id org-purple-art-21671700 --project-id gentle-boat-25601237 --branch production --services postgres
   neon deploy
   ```

4. **Sinkronisasi skema Prisma & isi data awal ke Neon PostgreSQL**
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

5. **Jalankan server pengembangan**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di peramban.

6. **Build & jalankan produksi**
   ```bash
   npm run build
   npm run start
   ```

7. **Konfigurasi Environment Variables di Vercel**
   Tambahkan tiga variabel berikut pada *Project Settings > Environment Variables* di Vercel (`Production`, `Preview`, `Development`):
   - `DATABASE_URL`: Connection string pooled Neon (`...-pooler...aws.neon.tech/neondb?sslmode=require&channel_binding=require`)
   - `DATABASE_URL_UNPOOLED`: Connection string direct Neon (tanpa `-pooler`)
   - `SESSION_SECRET`: String acak minimal 32 karakter

---

## Akun Pengujian Bawaan

| Nama | Email | Kata Sandi | Peran |
| :--- | :--- | :--- | :--- |
| Muhammad Rayhan Ramadhan | `admin@fst.ac.id` | `AdminFST2026!` | `ADMIN` |
| Azaz Muzahanahiban | `azaz@fst.ac.id` | `MahasiswaFST2026!` | `USER` |
| Adelia Dheanty | `adelia@fst.ac.id` | `MahasiswaFST2026!` | `USER` |

---

## Modul Tutorial & Laporan Proyek

Dokumentasi panduan pembuatan langkah demi langkah bergaya makalah lengkap tersedia pada direktori [`docs/`](docs/):
- [`docs/Modul_Tutorial_Digital_Repository_FST.docx`](docs/Modul_Tutorial_Digital_Repository_FST.docx)
- [`docs/Modul_Tutorial_Digital_Repository_FST.pdf`](docs/Modul_Tutorial_Digital_Repository_FST.pdf)
