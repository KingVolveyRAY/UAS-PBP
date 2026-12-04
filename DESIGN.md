# DESIGN.md: FST Digital Repository (Arsip Akademik FST)

## Design Read
Reading this as: Academic Digital Repository web application for Fakultas Sains dan Teknologi (FST) students, lecturers, and repository admins, in a Warm Sage & Terracotta Material You editorial-archival style, dial `ENERGY 2 / RHYTHM 3 / MOTION 2`.

## Dial Commitments
- **ENERGY 2 (Balanced-Expressive)**: Warm tonal paper surfaces, clear typographic hierarchy pairing editorial serif document titles with humanist UI sans-serif, restrained elevation via tonal surface shifts rather than heavy drop shadows or glowing effects.
- **RHYTHM 3 (Asymmetric, Varied Composition)**: Mixed section compositions across the catalog: an asymmetric 12-column opening (editorial thesis + live featured archive sheet), an interactive sticky/horizontal Program Studi & Category filter rail, varied lead-entry vs structured list/grid document cards, live repository breakdown statistics, and adaptive platform navigation (Top Bar + Side Rail on desktop, Bottom Navigation Bar on mobile).
- **MOTION 2 (Purposeful Scroll & Gesture Choreography)**:
  - **Lenis**: Smooth inertial vertical scrolling synchronized with GSAP's ticker (`autoRaf: false`).
  - **GSAP + ScrollTrigger**: Section titles reveal word-by-word on scroll (`WordRevealHeading`) to draw reading focus to each archive section without hiding above-the-fold text.
  - **Motion (`motion/react`)**: Document cards animate cleanly on viewport entry (`whileInView`) and tactile hover lift (`whileHover`), respecting `prefers-reduced-motion` via `<MotionConfig reducedMotion="user">`.

## Material You Color System (Warm Sage & Terracotta Academic)
Core palette stays strictly within 2 core tonal families (Sage Forest, Olive Slate) + 1 warm accent (Terracotta), plus semantic neutral surfaces.

### Light Mode (Default Paper Surfaces)
- `surface` / `background`: `#FAF9F5`
- `surface-container-low`: `#F3F2EC`
- `surface-container`: `#ECEBE3`
- `surface-container-high`: `#E4E3D9`
- `surface-container-highest`: `#DCDAD0`
- `primary`: `#355E4B` (`on-primary`: `#FFFFFF`)
- `primary-container`: `#CBEAD7` (`on-primary-container`: `#0E3021`)
- `secondary`: `#526258` (`on-secondary`: `#FFFFFF`)
- `secondary-container`: `#D5E7DA` (`on-secondary-container`: `#111F17`)
- `tertiary` (Accent): `#9A4D35` (`on-tertiary`: `#FFFFFF`)
- `tertiary-container`: `#FFDBD0` (`on-tertiary-container`: `#3B1004`)
- `on-surface`: `#191C19`
- `on-surface-variant`: `#424843`
- `outline`: `#737872`
- `outline-variant`: `#C3C8C0`

### Dark Mode (Archival Night Surfaces)
- `surface` / `background`: `#111411`
- `surface-container-low`: `#191C19`
- `surface-container`: `#1E211E`
- `surface-container-high`: `#282C28`
- `surface-container-highest`: `#333733`
- `primary`: `#9CD1B5` (`on-primary`: `#023823`)
- `primary-container`: `#1C4634` (`on-primary-container`: `#CBEAD7`)
- `secondary`: `#B9CBBF` (`on-secondary`: `#24342B`)
- `secondary-container`: `#3B4B41` (`on-secondary-container`: `#D5E7DA`)
- `tertiary` (Accent): `#F7B49E` (`on-tertiary`: `#581F0E`)
- `tertiary-container`: `#7A3621` (`on-tertiary-container`: `#FFDBD0`)
- `on-surface`: `#E2E3DE`
- `on-surface-variant`: `#C3C8C0`
- `outline`: `#8D928B`
- `outline-variant`: `#424843`

## Typography
- **Display & Document Titles (`font-serif`)**: `Newsreader` (academic, journal-inspired editorial tone).
- **UI, Controls & Body (`font-sans`)**: `Plus Jakarta Sans` (clear legibility across Material You surfaces and dense metadata).
- **Metadata & Archival Codes (`font-mono`)**: `JetBrains Mono` (used strictly for compact metadata such as publication year, file size, or ID codes, never for large display headlines).

## Shape & Surface Hierarchy
- **Tonal elevation first**: Differentiate panels using Material You `surface-container-*` steps before using shadows. Only interactive overlays, FABs, and active hover cards apply subtle elevation shadow.
- **Border radius scale**:
  - Large editorial sheets & modals: `28px`
  - Document cards & dashboard containers: `20px`
  - Inputs, selects & alert boxes: `12px`
  - Navigation active indicators & filter chips: `9999px` (pill used strictly for compact chips/buttons/nav indicators, never for cards or inputs).

## Adaptive Multi-Device Layout Strategy
- **Desktop (>= 1024px)**: Material You Top Utility Bar + persistent Left Navigation Rail (`88px` expanded/compact) or integrated top header + 12-column asymmetric workspace grid + side-by-side PDF reader and metadata/comments panel.
- **Tablet (600px–1023px)**: Compact Navigation Rail + 2-column adaptive document cards + stacked or collapsible filter drawer.
- **Mobile (< 600px)**: Top compact search/theme/language bar + single-column fluid cards + Material You **Bottom Navigation Bar** (`min-height: 64px`, tap targets >= `44px`, zero horizontal overflow).

## Team & Academic Scope
- **Project**: Pengembangan Aplikasi Web Digital Repository (Fakultas Sains dan Teknologi)
- **Course**: Proyek Akhir Mata Kuliah Pemrograman Berbasis Platform (PBP)
- **Authors**:
  1. Muhammad Rayhan Ramadhan
  2. Azaz Muzahanahiban
  3. Adelia Dheanty
- **Program Studi (FST)**: Teknik Informatika, Sistem Informasi, Matematika, Fisika, Kimia, Biologi
- **Categories**: Jurnal, Skripsi, Penelitian, Artikel, Laporan
