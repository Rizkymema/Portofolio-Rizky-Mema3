# Portofolio Rizky Mema

Situs portofolio pribadi: software engineer dan konten kreator dari Manado.
Dibangun dengan Next.js (App Router), React, Tailwind CSS v4, Motion, dan Lenis.
Palet: hitam, biru elektrik, dan abu terang.

## Menjalankan

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # build produksi
npm start
```

## Mengubah isi

Semua teks, proyek, keahlian, pengalaman, sertifikat, email, link CV, dan media sosial ada di
`src/data/portfolio.ts`. Daftar logo alat ada di `src/data/tools.ts`.
Komponen di `src/components` hanya membaca dari dua file itu.

Gambar ada di `public/img`. Versi kecil untuk bola proyek dan galeri ada di `public/img/kecil`
dengan nama dan susunan folder yang sama.

## Struktur

| Bagian | File |
| --- | --- |
| Menu atas | `src/components/Menu.tsx` |
| Hero + kartu lanyard 3D | `src/components/Hero.tsx`, `src/components/Lanyard.tsx` (model: `public/assets/card.glb`) |
| (01) Tentang | `src/components/About.tsx` |
| (02) Karya: bola kartu proyek yang membesar saat digulir | `src/components/Work.tsx`, `src/components/Globe.tsx` |
| (03) Keahlian + kartu tools | `src/components/Skills.tsx` |
| (04) Pengalaman: galeri berkedalaman | `src/components/Experience.tsx` |
| (05) Sertifikat | `src/components/Certificates.tsx` |
| Footer | `src/components/Footer.tsx` |
| Papan semua proyek (`/proyek`) | `src/app/proyek/page.tsx`, `src/components/ProjectsCanvas.tsx` |

Font: Anton (judul), Pinyon Script (aksen), League Gothic (menu), Geist (teks), Fragment Mono (label kecil),
Caveat (tulisan tangan), dimuat lewat `next/font/google`.
