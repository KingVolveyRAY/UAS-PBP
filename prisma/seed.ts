import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient, Category, Role } from "@prisma/client";

const prisma = new PrismaClient();

const SAMPLE_DOCS: Array<{
  file: string;
  category: Category;
  programStudi: string;
  year: number;
  title: string;
  authors: string;
  keywords: string;
  abstract: string;
  uploaderEmail: string;
  viewCount: number;
  downloadCount: number;
}> = [
  {
    file: "fst-tif-2026-klasifikasi-daun-cnn.pdf",
    category: Category.JURNAL,
    programStudi: "Teknik Informatika",
    year: 2026,
    title: "Optimasi Arsitektur Convolutional Neural Network Ringan untuk Deteksi Penyakit Daun Tanaman Padi",
    authors: "Muhammad Rayhan Ramadhan, Dr. Hendra Wijaya, M.Kom.",
    keywords: "Convolutional Neural Network, Klasifikasi Citra, Pertanian Presisi, MobileNetV3",
    abstract:
      "Deteksi dini penyakit daun padi secara visual di lapangan sering terkendala keterbatasan tenaga ahli dan variasi pencahayaan. Penelitian ini mengevaluasi modifikasi arsitektur MobileNetV3-Small dengan teknik augmentasi citra adaptif dan pemangkasan kanal untuk mempercepat inferensi pada perangkat bergerak. Pengujian pada 3.400 citra daun menghasilkan akurasi validasi 94,6% dengan ukuran model terkompresi 4,8 MB sehingga layak diterapkan secara luring oleh penyuluh lapangan.",
    uploaderEmail: "admin@fst.ac.id",
    viewCount: 42,
    downloadCount: 19,
  },
  {
    file: "fst-si-2025-audit-tata-kelola-cobit.pdf",
    category: Category.SKRIPSI,
    programStudi: "Sistem Informasi",
    year: 2025,
    title: "Evaluasi Tingkat Kapabilitas Layanan Repositori Akademik Menggunakan Kerangka Kerja COBIT 2019",
    authors: "Adelia Dheanty",
    keywords: "COBIT 2019, Tata Kelola TI, Repositori Akademik, Tingkat Kapabilitas",
    abstract:
      "Pengelolaan sistem repositori digital di fakultas memerlukan tata kelola layanan TI yang terukur guna menjamin ketersediaan akses dan integritas arsip ilmiah. Skripsi ini mengukur tingkat kapabilitas domain DSS01, DSS05, dan APO12 pada unit pengelola sistem informasi akademik menggunakan instrumen COBIT 2019. Hasil evaluasi menunjukkan rata-rata kapabilitas berada pada level 2 menuju 3 dengan rekomendasi prioritas pada otomasi pencadangan dokumen dan pencatatan jejak audit pengguna.",
    uploaderEmail: "adelia@fst.ac.id",
    viewCount: 35,
    downloadCount: 14,
  },
  {
    file: "fst-tif-2025-arsitektur-web-adaptif.pdf",
    category: Category.PENELITIAN,
    programStudi: "Teknik Informatika",
    year: 2025,
    title: "Perancangan Antarmuka Web Adaptif Berbasis Material Design 3 untuk Platform Arsip Ilmiah Multi-Perangkat",
    authors: "Azaz Muzahanahiban, Ir. Nadia Kartika, M.T.",
    keywords: "Material You, Desain Adaptif, Aksesibilitas WCAG, Sistem Informasi Web",
    abstract:
      "Akses publikasi ilmiah mahasiswa dan dosen kini tersebar merata antara komputer meja, tablet, dan ponsel pintar. Laporan penelitian ini merumuskan pola navigasi adaptif berbasis sistem warna tonal Material Design 3 yang berpindah dari Navigation Rail pada layar lebar ke Bottom Navigation Bar pada layar kompak. Pengujian kegunaan terhadap 28 responden menunjukkan penurunan waktu pencarian dokumen sebesar 31% serta kepatuhan penuh terhadap rasio kontras WCAG 2.1 AA.",
    uploaderEmail: "azaz@fst.ac.id",
    viewCount: 51,
    downloadCount: 23,
  },
  {
    file: "fst-mat-2025-pemodelan-antrean-markov.pdf",
    category: Category.JURNAL,
    programStudi: "Matematika",
    year: 2025,
    title: "Pemodelan Rantai Markov Waktu Kontinu pada Sistem Antrean Layanan Verifikasi Berkas Akademik",
    authors: "Dr. Rahmat Hidayat, M.Si., Farah Nabila",
    keywords: "Rantai Markov, Teori Antrean, Optimasi Layanan, Matematika Terapan",
    abstract:
      "Lonjakan pengajuan verifikasi dokumen wisuda pada akhir semester kerap menimbulkan penumpukan antrean layanan administrasi fakultas. Artikel ini memodelkan laju kedatangan dan pelayanan menggunakan model antrean M/M/c berbasis rantai Markov waktu kontinu. Simulasi skenario menunjukkan penambahan satu loket verifikasi digital selama periode puncak mampu menekan rata-rata waktu tunggu hingga 58% tanpa menambah beban kerja staf secara permanen.",
    uploaderEmail: "admin@fst.ac.id",
    viewCount: 28,
    downloadCount: 11,
  },
  {
    file: "fst-fis-2024-karakterisasi-panel-surya.pdf",
    category: Category.PENELITIAN,
    programStudi: "Fisika",
    year: 2024,
    title: "Analisis Pengaruh Sudut Kemiringan dan Pendinginan Pasif terhadap Efisiensi Modul Fotovoltaik Monokristalin",
    authors: "Drs. Bambang Sutrisno, M.Si., Iqbal Maulana",
    keywords: "Fotovoltaik, Energi Surya, Pendinginan Pasif, Fisika Material",
    abstract:
      "Kenaikan suhu permukaan sel surya di wilayah beriklim tropis menurunkan tegangan rangkaian terbuka dan efisiensi konversi daya. Penelitian eksperimental ini membandingkan kinerja modul fotovoltaik 100 Wp dengan sirip aluminium pendingin pasif pada variasi sudut kemiringan 10 hingga 25 derajat. Hasil pengukuran selama 14 hari menunjukkan penurunan suhu sel rata-rata 4,7 derajat Celsius dan peningkatan daya keluaran puncak sebesar 6,4%.",
    uploaderEmail: "azaz@fst.ac.id",
    viewCount: 22,
    downloadCount: 9,
  },
  {
    file: "fst-kim-2025-adsorpsi-karbon-aktif.pdf",
    category: Category.SKRIPSI,
    programStudi: "Kimia",
    year: 2025,
    title: "Sintesis dan Karakterisasi Karbon Aktif Berbasis Limbah Tempurung Kelapa untuk Adsorpsi Ion Logam Timbal",
    authors: "Nadia Kusuma Putri",
    keywords: "Karbon Aktif, Adsorpsi, Timbal, Kimia Analitik, Isotherm Langmuir",
    abstract:
      "Pencemaran ion logam berat Pb(II) pada limbah laboratorium pendidikan membutuhkan metode remediasi berbiaya terjangkau. Skripsi ini mengkaji aktivasi kimia karbon tempurung kelapa menggunakan H3PO4 pada suhu karbonisasi 500 derajat Celsius. Analisis spektrofotometri serapan atom menunjukkan kapasitas adsorpsi maksimum sebesar 48,2 mg/g yang mengikuti model kesetimbangan isotherm Langmuir dengan koefisien determinasi R2 sebesar 0,991.",
    uploaderEmail: "adelia@fst.ac.id",
    viewCount: 31,
    downloadCount: 16,
  },
  {
    file: "fst-bio-2024-keanekaragaman-makrozoobentos.pdf",
    category: Category.LAPORAN,
    programStudi: "Biologi",
    year: 2024,
    title: "Laporan Survei Keanekaragaman Makrozoobentos sebagai Bioindikator Kualitas Perairan Sungai Hilir",
    authors: "Tim Ekologi Akuatik Biologi FST, Dr. Ratna Sari, M.Si.",
    keywords: "Makrozoobentos, Bioindikator, Kualitas Air, Indeks Shannon-Wiener",
    abstract:
      "Pemantauan kualitas perairan sungai di kawasan penyangga perkotaan memerlukan kombinasi parameter fisikokimia dan komunitas biologis. Laporan lapangan ini mendokumentasikan pengambilan sampel makrozoobentos di lima stasiun pengamatan pada musim peralihan. Nilai indeks keanekaragaman Shannon-Wiener berkisar antara 1,38 hingga 2,41 yang mengindikasikan kondisi perairan tercemar ringan hingga sedang pada bagian hilir berdekatan dengan kawasan permukiman.",
    uploaderEmail: "admin@fst.ac.id",
    viewCount: 19,
    downloadCount: 7,
  },
  {
    file: "fst-si-2026-integrasi-pencarian-semantik.pdf",
    category: Category.ARTIKEL,
    programStudi: "Sistem Informasi",
    year: 2026,
    title: "Penerapan Pencarian Multi-Atribut dan Normalisasi Kata Kunci pada Katalog Dokumen Perguruan Tinggi",
    authors: "Muhammad Rayhan Ramadhan, Azaz Muzahanahiban",
    keywords: "Pencarian Dokumen, Normalisasi Kata Kunci, Katalog Akademik, SQLite",
    abstract:
      "Pengguna repositori akademik sering menelusuri dokumen melalui kombinasi potongan judul, nama penulis, tahun terbit, maupun istilah topik. Artikel teknis ini memaparkan rancangan kueri indeks terstruktur untuk menyatukan filter kategori, program studi, serta pencarian teks multi-kolom secara efisien pada basis data relasional SQLite. Implementasi pagination sisi server memastikan waktu respons tetap stabil seiring pertumbuhan arsip dokumen.",
    uploaderEmail: "admin@fst.ac.id",
    viewCount: 47,
    downloadCount: 21,
  },
  {
    file: "fst-mat-2024-analisis-sentimen-logreg.pdf",
    category: Category.ARTIKEL,
    programStudi: "Matematika",
    year: 2024,
    title: "Perbandingan Regresi Logistik Regularisasi L2 dan Naive Bayes dalam Klasifikasi Ulasan Layanan Kampus",
    authors: "Larasati Dewi, M.Mat., Dimas Prasetyo",
    keywords: "Regresi Logistik, Regularisasi L2, Klasifikasi Teks, Statistika Komputasi",
    abstract:
      "Umpan balik mahasiswa terhadap layanan administrasi akademik berbentuk teks bebas membutuhkan pengolahan kuantitatif agar mudah dievaluasi. Artikel ini membandingkan kinerja regresi logistik dengan penalti L2 dan Multinomial Naive Bayes menggunakan representasi TF-IDF. Pada korpus berbahasa Indonesia sebanyak 1.850 kalimat, regresi logistik mencapai F1-score 0,88 sedangkan Naive Bayes 0,84.",
    uploaderEmail: "azaz@fst.ac.id",
    viewCount: 25,
    downloadCount: 10,
  },
  {
    file: "fst-kim-2026-laporan-praktikum-spektroskopi.pdf",
    category: Category.LAPORAN,
    programStudi: "Kimia",
    year: 2026,
    title: "Laporan Validasi Metode Penentuan Kadar Kafein Menggunakan Spektrofotometer UV-Vis pada Sampel Minuman",
    authors: "Laboratorium Kimia Analitik FST, Adelia Dheanty",
    keywords: "Spektrofotometri UV-Vis, Validasi Metode, Kafein, Kimia Analitik",
    abstract:
      "Validasi metode analisis kuantitatif diperlukan untuk memastikan ketelitian dan ketepatan pengukuran di laboratorium pendidikan. Laporan ini mendokumentasikan pengujian linearitas, batas deteksi (LOD), batas kuantitasi (LOQ), serta persen perolehan kembali analisis kafein pada panjang gelombang 273 nm. Kurva kalibrasi menunjukkan koefisien korelasi r = 0,9994 pada rentang 2 sampai 14 ppm.",
    uploaderEmail: "adelia@fst.ac.id",
    viewCount: 33,
    downloadCount: 15,
  },
];

async function main() {
  const adminHash = await bcrypt.hash("AdminFST2026!", 10);
  const userHash = await bcrypt.hash("MahasiswaFST2026!", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@fst.ac.id" },
    update: {
      name: "Muhammad Rayhan Ramadhan",
      role: Role.ADMIN,
      programStudi: "Teknik Informatika",
      isActive: true,
    },
    create: {
      name: "Muhammad Rayhan Ramadhan",
      email: "admin@fst.ac.id",
      passwordHash: adminHash,
      role: Role.ADMIN,
      programStudi: "Teknik Informatika",
      isActive: true,
    },
  });

  const azazUser = await prisma.user.upsert({
    where: { email: "azaz@fst.ac.id" },
    update: {
      name: "Azaz Muzahanahiban",
      role: Role.USER,
      programStudi: "Teknik Informatika",
      isActive: true,
    },
    create: {
      name: "Azaz Muzahanahiban",
      email: "azaz@fst.ac.id",
      passwordHash: userHash,
      role: Role.USER,
      programStudi: "Teknik Informatika",
      isActive: true,
    },
  });

  const adeliaUser = await prisma.user.upsert({
    where: { email: "adelia@fst.ac.id" },
    update: {
      name: "Adelia Dheanty",
      role: Role.USER,
      programStudi: "Sistem Informasi",
      isActive: true,
    },
    create: {
      name: "Adelia Dheanty",
      email: "adelia@fst.ac.id",
      passwordHash: userHash,
      role: Role.USER,
      programStudi: "Sistem Informasi",
      isActive: true,
    },
  });

  const userByEmail: Record<string, string> = {
    "admin@fst.ac.id": adminUser.id,
    "azaz@fst.ac.id": azazUser.id,
    "adelia@fst.ac.id": adeliaUser.id,
  };

  const existingDocsCount = await prisma.document.count();
  if (existingDocsCount === 0) {
    const createdDocs = [];
    for (const item of SAMPLE_DOCS) {
      const relativePath = `storage/uploads/${item.file}`;
      const absPath = path.join(process.cwd(), relativePath);
      const fileBuffer = fs.existsSync(absPath) ? fs.readFileSync(absPath) : null;
      const size = fileBuffer ? fileBuffer.length : 4096;

      const doc = await prisma.document.create({
        data: {
          title: item.title,
          authors: item.authors,
          year: item.year,
          abstract: item.abstract,
          keywords: item.keywords,
          category: item.category,
          programStudi: item.programStudi,
          fileName: item.file,
          filePath: relativePath,
          fileSize: size,
          viewCount: item.viewCount,
          downloadCount: item.downloadCount,
          uploaderId: userByEmail[item.uploaderEmail],
          ...(fileBuffer
            ? {
                fileBlob: {
                  create: {
                    data: new Uint8Array(fileBuffer),
                    mimeType: "application/pdf",
                  },
                },
              }
            : {}),
        },
      });
      createdDocs.push(doc);
    }

    if (createdDocs.length >= 4) {
      await prisma.bookmark.createMany({
        data: [
          { userId: adminUser.id, documentId: createdDocs[0].id },
          { userId: adminUser.id, documentId: createdDocs[2].id },
          { userId: azazUser.id, documentId: createdDocs[0].id },
          { userId: adeliaUser.id, documentId: createdDocs[1].id },
        ],
      });

      await prisma.rating.createMany({
        data: [
          { userId: azazUser.id, documentId: createdDocs[0].id, value: 5 },
          { userId: adeliaUser.id, documentId: createdDocs[0].id, value: 5 },
          { userId: adminUser.id, documentId: createdDocs[1].id, value: 5 },
          { userId: azazUser.id, documentId: createdDocs[1].id, value: 4 },
          { userId: adminUser.id, documentId: createdDocs[2].id, value: 5 },
          { userId: adeliaUser.id, documentId: createdDocs[3].id, value: 4 },
        ],
      });

      await prisma.comment.createMany({
        data: [
          {
            userId: azazUser.id,
            documentId: createdDocs[0].id,
            content: "Penjelasan pengurangan ukuran model hingga 4,8 MB sangat membantu referensi riset visi komputer.",
          },
          {
            userId: adeliaUser.id,
            documentId: createdDocs[2].id,
            content: "Struktur token tonal Material You pada studi ini jelas diterapkan untuk tampilan mobile dan desktop.",
          },
          {
            userId: adminUser.id,
            documentId: createdDocs[1].id,
            content: "Pemetaan kontrol COBIT 2019 pada layanan repositori menjadi acuan yang rapi untuk audit akses.",
          },
        ],
      });

      await prisma.accessHistory.createMany({
        data: [
          { userId: adminUser.id, documentId: createdDocs[0].id, action: "VIEW" },
          { userId: adminUser.id, documentId: createdDocs[2].id, action: "DOWNLOAD" },
          { userId: azazUser.id, documentId: createdDocs[0].id, action: "VIEW" },
          { userId: adeliaUser.id, documentId: createdDocs[1].id, action: "VIEW" },
        ],
      });
    }
  } else {
    // Ensure existing documents missing DocumentFile blobs are backfilled from bundled PDFs
    const docsWithoutBlob = await prisma.document.findMany({
      where: { fileBlob: null },
      select: { id: true, filePath: true },
    });
    for (const doc of docsWithoutBlob) {
      const absPath = path.join(process.cwd(), doc.filePath);
      if (fs.existsSync(absPath)) {
        const fileBuffer = fs.readFileSync(absPath);
        await prisma.documentFile.create({
          data: {
            documentId: doc.id,
            data: new Uint8Array(fileBuffer),
            mimeType: "application/pdf",
          },
        });
      }
    }
  }

  console.log("Seed completed: users and FST academic repository documents are ready.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
