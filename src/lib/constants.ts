export const FST_PROGRAMS = [
  "Teknik Informatika",
  "Sistem Informasi",
  "Matematika",
  "Fisika",
  "Kimia",
  "Biologi",
] as const;

export type ProgramStudi = (typeof FST_PROGRAMS)[number];

export const DOCUMENT_CATEGORIES = [
  "JURNAL",
  "SKRIPSI",
  "PENELITIAN",
  "ARTIKEL",
  "LAPORAN",
] as const;

export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

export const TEAM_MEMBERS = [
  {
    order: 1,
    name: "Muhammad Rayhan Ramadhan",
    roleId: "Arsitektur Fullstack, Auth & Integrasi Basis Data",
    roleEn: "Fullstack Architecture, Auth & Database Integration",
  },
  {
    order: 2,
    name: "Azaz Muzahanahiban",
    roleId: "Sistem Desain Material You, GSAP, Motion & Lenis",
    roleEn: "Material You Design System, GSAP, Motion & Lenis",
  },
  {
    order: 3,
    name: "Adelia Dheanty",
    roleId: "Pengujian Fitur, Tata Kelola Konten & Modul Dokumentasi",
    roleEn: "Feature Testing, Content Governance & Documentation Module",
  },
] as const;

export const PAGE_SIZE_DEFAULT = 6;
