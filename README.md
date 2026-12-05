# Pustaka FST: Aplikasi Web Digital Repository Fakultas Sains dan Teknologi

Platform **Digital Repository** berbasis web untuk mengelola, menyimpan, mencari, membaca langsung (in-browser PDF reader), dan mengunduh dokumen akademik Fakultas Sains dan Teknologi (FST) seperti Jurnal, Skripsi, Penelitian, Artikel, dan Laporan.

Aplikasi ini dikembangkan untuk memenuhi **Proyek Akhir Mata Kuliah Pemrograman Berbasis Platform (PBP)** dengan pendekatan antarmuka **Material You (Material Design 3)** yang adaptif di berbagai ukuran perangkat (Desktop, Tablet, dan Mobile).

---

## Tim Pengembang Proyek

1. **Muhammad Rayhan Ramadhan** (Arsitektur Fullstack, Autentikasi, API & Integrasi Basis Data)
2. **Azaz Muzahanahiban** (Sistem Desain Material You, Animasi GSAP ScrollTrigger, Motion & Lenis)
3. **Adelia Dheanty** (Pengujian Fungsionalitas, Tata Kelola Konten & Penyusunan Modul Laporan)

---

## Fitur Utama & Fitur Tambahan

### Fitur Utama
- **Autentikasi Pengguna (Login & Register)**: Menggunakan hashing kata sandi `bcryptjs` serta sesi cookie `HttpOnly` bertanda tangan HMAC-SHA256.
- **Upload Dokumen PDF ke Server**: Validasi ekstensi dan header biner PDF (`%PDF-`) hingga 15 MB, disimpan aman di `storage/uploads/`.
- **CRUD Data Dokumen Akademik**: Tambah, baca, ubah metadata/berkas PDF, serta hapus dokumen beserta berkas fisiknya pada rute `/manage`.
- **Pencarian Multi-Atribut**: Pencarian berdasarkan judul, nama penulis, tahun terbit, abstrak, atau kata kunci.
- **Pengelompokan Kategori Dokumen**: `Jurnal`, `Skripsi`, `Penelitian`, `Artikel`, dan `Laporan`.
- **Pengelompokan Program Studi FST**: `Teknik Informatika`, `Sistem Informasi`, `Matematika`, `Fisika`, `Kimia`, dan `Biologi`.
- **Preview & Pembaca PDF Langsung di Browser**: Halaman detail `/documents/[id]` dilengkapi penampil PDF inline beserta pembuka tab baru.
- **Pengelolaan Hak Akses Pengguna (RBAC Admin & Pengguna)**:
  - **Admin** dapat mengubah peran pengguna (`ADMIN` / `USER`), mengaktifkan atau menonaktifkan akun di `/admin`, serta mengelola seluruh dokumen di repositori.
  - **Pengguna** dapat mengunggah dokumen, mengubah/menghapus dokumen miliknya sendiri, menyimpan favorit, memberi rating, serta menulis komentar.
- **Language Switcher (Indonesia / Inggris)**: Pergantian bahasa antarmuka secara langsung (`ID` / `EN`) yang tersimpan di `localStorage`.

### Fitur Tambahan (Bonus)
- **Dashboard Statistik Koleksi**: Ringkasan jumlah dokumen aktual berdasarkan kategori publikasi dan program studi FST.
- **Download Dokumen PDF**: Unduhan berkas PDF langsung dengan pencatatan jumlah unduhan dan riwayat akses.
- **Bookmark / Dokumen Favorit**: Simpan dan kelola daftar dokumen favorit di `/library`.
- **Rating (1 sampai 5 Bintang) & Komentar Pembaca**: Penilaian interaktif dan diskusi akademik pada setiap dokumen.
- **Pagination Server-Side**: Pembagian halaman daftar dokumen yang efisien pada katalog utama.
- **Riwayat Dokumen yang Pernah Diakses**: Pencatatan otomatis aktivitas pembacaan (`VIEW`) dan pengunduhan (`DOWNLOAD`) pengguna di `/library`.

---

## Tech Stack & Arsitektur

| Lapisan | Teknologi | Peran |
| :--- | :--- | :--- |
| **Framework Fullstack** | Next.js 16 (App Router) + React 19 + TypeScript | SSR/Dynamic routes dan REST API Route Handlers |
| **Styling & Sistem Desain** | Tailwind CSS v4 + Material You Tonal Tokens | Palet *Warm Sage & Terracotta Academic* (Mode Terang & Mode Gelap) |
| **Tipografi** | `Newsreader`, `Plus Jakarta Sans`, `JetBrains Mono` | Judul editorial ilmiah, teks UI responsif, dan kode metadata |
| **Animasi Scroll & Judul** | GSAP + ScrollTrigger (`@gsap/react`) | Animasi kemunculan judul **per kata** saat halaman digulir |
| **Animasi Kartu & Interaksi** | Motion (`motion/react`) | Transisi masuk kartu saat terlihat dan efek angkat saat *hover* |
| **Smooth Scrolling** | Lenis (`lenis/react`) | Guliran halus (*inertial smooth scroll*) tersinkronisasi dengan `gsap.ticker` |
| **ORM & Basis Data** | Prisma ORM 6 + SQLite (`prisma/dev.db`) | Relasi `User`, `Document`, `Bookmark`, `Rating`, `Comment`, dan `AccessHistory` |
| **Keamanan Sesi** | `bcryptjs` + Node `crypto` HMAC-SHA256 | Hashing kata sandi dan verifikasi token sesi `HttpOnly` |

---

## Pratinjau Antarmuka Adaptif

### Desktop (Material You Navigation Rail + Katalog Editorial)
![Tampilan Beranda Desktop Light](docs/screenshots/desktop-home-light.png)

### Mode Gelap & Bahasa Inggris (Dark Mode + EN Switcher)
![Tampilan Beranda Desktop Dark EN](docs/screenshots/desktop-home-dark-en.png)

### Pembaca PDF Inline & Penilaian Dokumen
![Pembaca PDF Inline](docs/screenshots/desktop-reader.png)

### Tampilan Tablet & Mobile (Navigation Rail Kompak & Bottom Navigation Bar)
| Tablet (768px) | Mobile (375px) |
| :---: | :---: |
| ![Tablet View](docs/screenshots/tablet-home.png) | ![Mobile View](docs/screenshots/mobile-home.png) |

---

## Cara Menjalankan Proyek Secara Lokal

### Prasyarat
- **Node.js** versi 20 atau lebih baru
- **npm** versi 10 atau lebih baru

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

3. *(Opsional)* Salin `.env.example` menjadi `.env` jika ingin menyesuaikan `SESSION_SECRET`:
   ```bash
   cp .env.example .env
   ```

4. **Sinkronisasi skema & seed data awal (jika ingin membangun ulang `prisma/dev.db`)**
   > Catatan: Repositori sudah menyertakan `prisma/dev.db` dan berkas contoh PDF di `storage/uploads/` agar siap langsung dijalankan.
   ```bash
   npm run db:push
   npm run db:seed
   ```

5. **Jalankan server pengembangan**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3030` atau `http://localhost:3000` di peramban.

6. **Build produksi**
   ```bash
   npm run build
   npm run start
   ```

7. **Catatan Deployment Vercel**
   Konfigurasi `next.config.ts` (`outputFileTracingIncludes`) dan `prisma/schema.prisma` (`binaryTargets = ["native", "rhel-openssl-3.0.x"]`) menyertakan `prisma/dev.db` serta `storage/uploads/*.pdf` ke dalam *Serverless Function*. Saat berjalan pada filesystem *read-only* seperti Vercel (`VERCEL=1`), `src/lib/prisma.ts` dan `src/lib/documents.ts` menyalin basis data ke `/tmp` agar seluruh fitur dapat dicoba secara langsung (bersifat *ephemeral* antar *cold start* apabila belum memakai basis data eksternal melalui `DATABASE_URL`).

---

## Akun Pengujian Bawaan

| Nama | Email | Kata Sandi | Peran |
| :--- | :--- | :--- | :--- |
| Muhammad Rayhan Ramadhan | `admin@fst.ac.id` | `AdminFST2026!` | `ADMIN` |
| Azaz Muzahanahiban | `azaz@fst.ac.id` | `MahasiswaFST2026!` | `USER` |
| Adelia Dheanty | `adelia@fst.ac.id` | `MahasiswaFST2026!` | `USER` |

---

## Struktur Direktori Utama

```text
.
├── docs/
│   ├── screenshots/                         # Tangkapan layar aplikasi (desktop, tablet, mobile)
│   ├── Modul_Tutorial_Digital_Repository_FST.docx
│   └── Modul_Tutorial_Digital_Repository_FST.pdf
├── prisma/
│   ├── schema.prisma                        # Skema model User, Document, Bookmark, Rating, Comment, AccessHistory
│   ├── seed.ts                              # Script pengisian data awal pengguna & dokumen PDF FST
│   └── dev.db                               # Basis data SQLite siap pakai
├── storage/uploads/                         # Penyimpanan berkas PDF yang diunggah ke server
├── src/
│   ├── app/
│   │   ├── api/                             # Route Handlers REST API (auth, documents, library, admin, stats)
│   │   ├── admin/page.tsx                   # Panel pengelolaan hak akses pengguna (Admin)
│   │   ├── auth/page.tsx                    # Halaman Login & Register
│   │   ├── documents/[id]/page.tsx          # Halaman detail dokumen & pembaca PDF langsung
│   │   ├── library/page.tsx                 # Daftar favorit (Bookmark) & riwayat akses
│   │   ├── manage/page.tsx                  # Unggah PDF & CRUD metadata dokumen
│   │   ├── globals.css                      # Token warna tonal Material You & gaya global
│   │   ├── layout.tsx                       # Root layout, font akademik, dan provider
│   │   └── page.tsx                         # Halaman katalog utama & statistik
│   ├── components/
│   │   ├── AppProvider.tsx                  # State tema (Light/Dark), bahasa (ID/EN), dan sesi user
│   │   ├── AppShell.tsx                     # Navigasi adaptif (Rail desktop/tablet & Bottom Bar mobile)
│   │   ├── CatalogExplorer.tsx              # Filter multi-atribut, pencarian, dan pagination
│   │   ├── DocumentCard.tsx                 # Kartu dokumen dengan animasi masuk & hover Motion
│   │   ├── DocumentDetailClient.tsx         # Penampil PDF inline, bookmark, rating bintang, komentar
│   │   ├── LenisProvider.tsx                # Smooth scroll Lenis tersinkronisasi GSAP ScrollTrigger
│   │   ├── StatisticsSection.tsx            # Grafik distribusi kategori & program studi FST
│   │   ├── TeamFooter.tsx                   # Kredit tim pengembang proyek
│   │   └── WordRevealHeading.tsx            # Animasi judul per kata menggunakan GSAP ScrollTrigger
│   └── lib/
│       ├── auth.ts                          # Pembuatan & verifikasi cookie sesi HMAC-SHA256
│       ├── constants.ts                     # Daftar Program Studi FST, Kategori, dan Tim
│       ├── documents.ts                     # Validasi PDF, query pagination, dan agregasi statistik
│       ├── format.ts                        # Pemformatan ukuran berkas & tanggal lokal
│       ├── i18n.ts                          # Kamus dwibahasa Indonesia / Inggris
│       └── prisma.ts                        # Singleton PrismaClient
├── DESIGN.md                                # Spesifikasi sistem desain Material You & dial anti-slop
└── package.json
```

---

## Modul Tutorial & Laporan Proyek

Dokumentasi lengkap mulai dari perancangan basis data, proses pengkodean, implementasi setiap fitur, hingga cara menjalankan aplikasi tersedia pada direktori [`docs/`](docs/):
- [`docs/Modul_Tutorial_Digital_Repository_FST.docx`](docs/Modul_Tutorial_Digital_Repository_FST.docx)
- [`docs/Modul_Tutorial_Digital_Repository_FST.pdf`](docs/Modul_Tutorial_Digital_Repository_FST.pdf)
