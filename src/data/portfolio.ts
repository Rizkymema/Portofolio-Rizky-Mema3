// Semua isi portofolio ada di sini. Ubah teks, tautan, atau gambar di file ini saja;
// komponen di src/components membaca data dari sini.
// Sumber: proyek lama "Portofolio-Rizky-Mema".

export const profile = {
  name: "Rizky Mema",
  firstName: "Rizky",
  lastName: "Mema",
  role: "Software Engineer",
  secondRole: "Konten Kreator",
  email: "rhizkymema@gmail.com",
  cvUrl:
    "https://drive.google.com/file/d/1aS-ggWSk7eqLYpcOooVWYpHDQm_997Kv/view?usp=sharing",
  education: "S1 Sistem Informasi, Universitas Sam Ratulangi",
  // Foto di bagian Tentang (berganti otomatis): selesai skripsi dan wisuda 2025.
  aboutPhotos: ["/img/skripsi-2025.jpg", "/img/wisuda-2025.jpg", "/img/wisuda-kamera.jpg", "/img/wisuda-toga.jpg"],
  educationShort: "Sistem Informasi, UNSRAT",
  educationYears: "2021 – 2025",
  degree: "S.Kom, Cum Laude",
  status: "Terbuka untuk peluang baru",
  location: "Manado, Sulawesi Utara",
  // Jumlah seluruh proyek yang pernah dikerjakan (yang tampil di situs hanya pilihan).
  totalProjects: "100+",
  cardTag: "S.Kom · Cum Laude",
  heroIntro:
    "Software engineer dan konten kreator. Saya membangun aplikasi web dan AI, dari antarmuka sampai server.",
  statement:
    "Saya membangun aplikasi web dan AI dari ujung ke ujung, mulai dari antarmuka pengguna sampai logika server, dengan fokus pada solusi, bukan sekadar kode.",
  aboutParagraphs: [
    "Sarjana Komputer dengan keahlian di pengembangan fullstack, kecerdasan buatan, dan pembuatan konten digital. Berpengalaman membangun aplikasi web secara menyeluruh, mengoptimalkan tampilan dan kinerja sistem, serta memastikan pengalaman pengguna yang baik.",
    "Terbiasa berkolaborasi, memimpin tim, dan memecahkan masalah. Berkomitmen untuk terus berkembang dan berkontribusi lewat solusi teknologi yang berdampak nyata.",
  ],
};

// Isi href dengan alamat profil asli, misalnya "https://github.com/namaanda".
// Tautan yang masih kosong ("") tidak ditampilkan di menu maupun footer.
export const socials: { label: string; href: string }[] = [
  { label: "GitHub", href: "https://github.com/Rizkymema" },
  { label: "Instagram", href: "" },
  { label: "TikTok", href: "" },
  { label: "Facebook", href: "" },
];

export const nav = [
  { label: "Beranda", href: "#beranda" },
  { label: "Tentang", href: "#tentang" },
  { label: "Karya", href: "#karya" },
  { label: "Keahlian", href: "#keahlian" },
  { label: "Pengalaman", href: "#pengalaman" },
  { label: "Sertifikat", href: "#sertifikat" },
];

export type Project = {
  title: string;
  description: string;
  period: string;
  tech: string[];
  // `shot`: tangkapan layar asli (ditampilkan utuh dalam bingkai browser).
  // `image`: gambar sampul (dibuat dengan Google Flow) untuk proyek yang belum punya tangkapan layar.
  shot?: string;
  image?: string;
  featured?: boolean;
  result?: string;
  // Situs yang bisa dibuka dan repo publik di GitHub.
  link?: string;
  repo?: string;
};

// Sumber: repo GitHub Rizkymema dan folder proyek lokal (didata Desember 2026).
export const projects: Project[] = [
  {
    title: "NALAR – Asesmen Keselamatan Berkendara",
    description:
      "Asesmen dan pembelajaran keselamatan berkendara untuk usia 17–24 tahun: pretest situasional, 8 topik video, posttest, dan laporan perkembangan.",
    period: "2026",
    tech: ["Next.js", "React", "TypeScript", "Tailwind", "Playwright"],
    shot: "/img/proyek/asli/nalar.jpg",
    link: "https://nalartes.vercel.app",
    featured: true,
  },
  {
    title: "Kawanua City – Game Simulasi Bisnis 3D",
    description:
      "Game simulasi bisnis 3D di browser berlatar kota terinspirasi Manado, dengan mode jalan (orang ketiga) dan mode juragan (isometrik).",
    period: "2026",
    tech: ["TypeScript", "Three.js", "React", "Rapier", "Vite"],
    shot: "/img/proyek/asli/kawanua-city.jpg",
  },
  {
    title: "Johan Garage – Landing Harga Suku Cadang 3D",
    description:
      "Landing page yang menampilkan suku cadang motor dalam 3D dan membandingkan harga marketplace dengan harga tangan pertama Johan Garage.",
    period: "2026",
    tech: ["Next.js", "React", "Three.js", "GSAP", "Tailwind"],
    shot: "/img/proyek/asli/johan-landing.jpg",
    link: "https://landingpagejorg.vercel.app",
  },
  {
    title: "Jorgtech – Platform Agen AI untuk Bisnis",
    description: "Platform agen AI untuk bisnis: tim agen, studio, dan integrasi Claude dalam satu workspace.",
    period: "2026",
    tech: ["Next.js", "React", "Tailwind", "Claude API", "TypeScript"],
    shot: "/img/proyek/asli/jorgtech.jpg",
    link: "https://jortechagen.vercel.app",
    repo: "https://github.com/Rizkymema/Jortech-agent",
  },
  {
    title: "EYESIGHT – Company Profile Studio Visual",
    description: "Company profile dan portofolio digital untuk studio produksi kreatif EYESIGHT, lengkap dengan galeri karya klien.",
    period: "2026",
    tech: ["Next.js", "React", "CSS"],
    shot: "/img/proyek/asli/eyesight.jpg",
    link: "https://eyesightdigitalandvisual.vercel.app",
  },
  {
    title: "Villa Arunika – Web Scrollytelling",
    description: "Web scrollytelling image-sequence untuk villa tepi pantai, dengan transisi ruang demi ruang dan halaman pilihan menginap.",
    period: "2026",
    tech: ["Next.js", "React", "TypeScript", "Lenis"],
    shot: "/img/proyek/asli/villa-arunika.jpg",
  },
  {
    title: "Aethra – Platform Produktivitas AI",
    description:
      "SaaS produktivitas AI: workspace generator dan peringkas, riwayat prompt, analitik pemakaian token, dan manajemen tim.",
    period: "Okt 2025 – Jan 2026",
    tech: ["Next.js", "React", "TypeScript", "OpenAI API", "Tailwind"],
    image: "/img/proyek/landscape/p01.jpg",
    result: "Produksi konten 40% lebih cepat",
    repo: "https://github.com/Rizkymema/Aethra.AI",
  },
  {
    title: "Aurix – Dasbor Trading Real-Time",
    description: "Dasbor trading real-time dengan grafik interaktif, analisis teknikal otomatis, dan bot trading Python.",
    period: "Ags – Nov 2025",
    tech: ["Next.js", "React", "TypeScript", "Python", "FastAPI"],
    image: "/img/proyek/landscape/p02.jpg",
    repo: "https://github.com/Rizkymema/Aurix",
  },
  {
    title: "Kawanua Beauty – Booking Makeup Artist",
    description: "Platform multi-pengguna (admin, MUA, klien) untuk booking bertahap, galeri portofolio, testimoni, dan dasbor.",
    period: "Sep – Des 2025",
    tech: ["Django", "Python", "PostgreSQL", "Tailwind"],
    image: "/img/proyek/landscape/p03.jpg",
    repo: "https://github.com/Rizkymema/Kawanua-Beauty",
  },
  {
    title: "Notasi.AI – Not Balok ke Not Angka",
    description: "Platform AI yang mengubah not balok ke not angka (dan sebaliknya) untuk paduan suara, arranger, dan pendidik musik.",
    period: "Nov 2025 – Feb 2026",
    tech: ["Next.js", "React", "TypeScript", "OpenAI API", "Express"],
    image: "/img/proyek/landscape/p04.jpg",
    repo: "https://github.com/Rizkymema/Notasi.AI",
  },
  {
    title: "AI Inventory untuk UMKM",
    description: "Manajemen inventaris berbasis AI untuk usaha mikro, kecil, dan menengah di Indonesia.",
    period: "Jul – Okt 2025",
    tech: ["Next.js", "React", "TypeScript", "Tailwind"],
    image: "/img/proyek/landscape/p05.jpg",
    repo: "https://github.com/Rizkymema/AI-Inventory-UMKM",
  },
  {
    title: "Klasifikasi Batu dengan YOLO",
    description: "Aplikasi web yang mendeteksi dan mengklasifikasikan 7 jenis batu secara real-time dengan model YOLO.",
    period: "Sep – Des 2025",
    tech: ["Python", "YOLOv8", "PyTorch"],
    image: "/img/proyek/landscape/p06.jpg",
    repo: "https://github.com/Rizkymema/Klasifikasi-Jenis-Batu",
  },
  {
    title: "Situs Web Desa Toundanouw",
    description: "Sistem informasi desa untuk layanan administrasi, berita, dan transparansi informasi. Dibuat untuk KKT 145 UNSRAT.",
    period: "Des 2025 – Feb 2026",
    tech: ["Next.js", "React", "TypeScript", "Tailwind"],
    image: "/img/proyek/landscape/p07.jpg",
  },
  {
    title: "Karwanua – Kalkulator Jejak Karbon",
    description: "Hitung emisi transportasi, listrik, makanan, dan gaya hidup, bandingkan dengan rata-rata global, lalu tebus lewat aksi nyata.",
    period: "Jul – Sep 2025",
    tech: ["Next.js", "React", "TypeScript", "Tailwind"],
    image: "/img/proyek/landscape/p08.jpg",
  },
  {
    title: "Mdo.AI – Asisten Virtual Khas Manado",
    description: "Chatbot AI dengan identitas visual dan gaya bahasa khas Manado, tiga tema, dan mode bahasa ganda.",
    period: "Jul – Ags 2025",
    tech: ["Next.js", "React", "TypeScript", "OpenAI API"],
    image: "/img/proyek/landscape/p09.jpg",
    repo: "https://github.com/Rizkymema/Mdo.AI",
  },
  {
    title: "Champion Futsal Manado – Booking Lapangan",
    description: "Booking lapangan futsal online di Manado: daftar lapangan, filter, dan pemesanan jadwal langsung dari website.",
    period: "Ags – Sep 2025",
    tech: ["Next.js", "React", "TypeScript", "Tailwind"],
    image: "/img/proyek/landscape/p10.jpg",
    repo: "https://github.com/Rizkymema/Champion-Futsal-Manado",
  },
  {
    title: "NilamDetect – Penyakit Mosaik Nilam",
    description: "Aplikasi web yang mendeteksi penyakit mosaik pada daun nilam dari foto dengan model CNN MobileNetV2.",
    period: "Apr 2025",
    tech: ["Python", "TensorFlow", "Keras"],
    image: "/img/proyek/landscape/p11.jpg",
    repo: "https://github.com/Rizkymema/NilamDetect",
  },
  {
    title: "ORDERS – Company Profile Studio Digital",
    description: "Company profile studio produk digital ORDERS, dengan animasi image sequence serta tema terang dan gelap.",
    period: "Mei – Jul 2025",
    tech: ["Next.js", "TypeScript", "Tailwind"],
    image: "/img/proyek/landscape/p12.jpg",
    repo: "https://github.com/Rizkymema/Orders2",
  },
  {
    title: "Pengelolaan Limbah Berbasis Web3",
    description: "Pengelolaan limbah dengan Web3 untuk transparansi dan auditabilitas data.",
    period: "Nov 2024 – Jul 2025",
    tech: ["Solidity", "React", "Web3.js"],
    image: "/img/proyek/landscape/p13.jpg",
  },
  {
    title: "Tanah Nyiur Lestari",
    description: "Startup lingkungan di Bitung yang berfokus pada pelestarian ekosistem pesisir.",
    period: "Nov 2024 – Jun 2025",
    tech: ["React", "Node.js", "Figma"],
    image: "/img/proyek/landscape/p14.jpg",
  },
];

export const skillGroups = [
  {
    title: "Pengembangan Frontend",
    tools: [
      { name: "React", note: "Antarmuka dinamis dan SPA" },
      { name: "Next.js", note: "SSR/SSG untuk performa web" },
      { name: "Tailwind CSS", note: "Styling cepat berbasis utilitas" },
      { name: "TypeScript", note: "Kode lebih solid dengan type-safety" },
    ],
  },
  {
    title: "Pengembangan Backend",
    tools: [
      { name: "Node.js", note: "Runtime server untuk API" },
      { name: "Express", note: "REST API yang ringkas" },
      { name: "Laravel", note: "Aplikasi web PHP berskala besar" },
      { name: "MySQL / PostgreSQL", note: "Basis data relasional" },
    ],
  },
  {
    title: "Kecerdasan Buatan",
    tools: [
      { name: "Python", note: "Bahasa utama model AI/ML" },
      { name: "TensorFlow", note: "Training dan deployment model" },
      { name: "Arsitektur CNN", note: "Klasifikasi penyakit tanaman nilam" },
      { name: "Computer Vision", note: "Deteksi objek dan klasifikasi gambar" },
    ],
  },
  {
    title: "Alat & Deployment",
    tools: [
      { name: "Git / GitHub", note: "Version control dan kolaborasi" },
      { name: "Firebase", note: "Autentikasi dan database" },
      { name: "Vercel / Netlify", note: "Deployment aplikasi web" },
      { name: "Figma", note: "Desain UI/UX dan prototipe" },
    ],
  },
];

export type Experience = {
  role: string;
  org: string;
  period: string;
  points: string[];
  current?: boolean;
};

export const experiences: Experience[] = [
  {
    role: "Software Engineer",
    org: "Johan Garage",
    period: "2026 – sekarang",
    current: true,
    points: [
      "Mengembangkan dan memelihara sistem perangkat lunak secara berkelanjutan serta mengoptimalkan performa aplikasi.",
    ],
  },
  {
    role: "Ketua Departemen Multimedia & Jurnalistik",
    org: "Himsifor, UNSRAT",
    period: "Mar 2024 – Mar 2025",
    points: [
      "Memimpin tim multimedia dalam merancang konten visual dan jurnalistik himpunan.",
      "Mengoordinasikan dokumentasi, publikasi berita, dan peliputan acara.",
    ],
  },
  {
    role: "Publikasi & Dokumentasi",
    org: "UKM Paduan Suara, UNSRAT",
    period: "Apr 2024 – Apr 2025",
    points: [
      "Mengelola publikasi kegiatan lewat media sosial dan kanal resmi.",
      "Mendokumentasikan latihan, perlombaan, dan penampilan.",
    ],
  },
  {
    role: "Anggota Tim Inti",
    org: "Orders, startup digital",
    period: "2024 – 2025",
    points: [
      "Terlibat dalam pengembangan produk dan strategi bisnis, berkolaborasi lintas divisi.",
    ],
  },
];

export type Certificate = {
  title: string;
  issuer: string;
  date: string;
  category: string;
  // Gambar sertifikat asli (opsional), di public/img/sertifikat.
  image?: string;
};

export const certificates: Certificate[] = [
  {
    title: "Juara Harapan I – Lomba Paduan Suara Mahasiswa Tingkat Nasional 2024",
    issuer: "Kemendikbudristek",
    date: "Jul 2024",
    category: "Penghargaan",
  },
  {
    title: "Galactic Problem Solver – NASA International Space Apps Challenge",
    issuer: "NASA",
    date: "Okt 2025",
    category: "Kompetisi",
    image: "/img/sertifikat/nasa.jpg",
  },
  { title: "Belajar Dasar Kecerdasan Buatan", issuer: "Dicoding Indonesia", date: "Nov 2025", category: "Kursus" },
  {
    title: "Prompt Engineering untuk Pengembang Perangkat Lunak",
    issuer: "Dicoding Indonesia",
    date: "Sep 2025",
    category: "Kursus",
  },
  { title: "Akselerasi Inovasi Hijau melalui Kinerja PROPER", issuer: "Olahkarsa", date: "Sep 2025", category: "Workshop" },
  {
    title: "Tim Pelaksana Program Penguatan Kapasitas Organisasi Kemahasiswaan",
    issuer: "Ditjen Dikti Ristek",
    date: "Nov 2024",
    category: "Program",
  },
  { title: "Pelatihan Akademik Organisasi Himsifor", issuer: "UNSRAT", date: "Ags 2023", category: "Pelatihan" },
  { title: "SQL Dasar: Group By dan Having", issuer: "DQLab", date: "Jun 2023", category: "Kursus" },
  {
    title: "Proyek Analisis Data B2B Retail: Laporan Kinerja Penjualan",
    issuer: "DQLab",
    date: "Mei 2023",
    category: "Kursus",
  },
  {
    title: "Pendekatan Praktis Pemasaran Media Sosial",
    issuer: "PT Gama Inovasi Berdikari",
    date: "Apr 2023",
    category: "Kursus",
  },
  { title: "Analisis Data untuk E-Commerce Challenge", issuer: "DQLab", date: "Mar 2023", category: "Kursus" },
  { title: "Latihan Kepemimpinan dan Manajemen Mahasiswa FMIPA", issuer: "UNSRAT", date: "Jan 2023", category: "Pelatihan" },
  {
    title: "Webinar Potensi Energi Panas Bumi dan Dampaknya terhadap Lingkungan",
    issuer: "UNSRAT",
    date: "2022",
    category: "Webinar",
  },
  {
    title: "Workshop Python: Algoritma Machine Learning dan Aplikasinya",
    issuer: "UNSRAT",
    date: "2021",
    category: "Workshop",
  },
];

// Baris besar di bagian Keahlian; `tools` muncul saat baris disorot.
export const services = [
  { title: "Pengembangan Frontend", icons: ["react", "nextjs", "typescript", "tailwind", "javascript", "figma"] },
  { title: "Pengembangan Backend", icons: ["nodejs", "express", "laravel", "fastapi", "django", "python"] },
  { title: "Kecerdasan Buatan", icons: ["python", "tensorflow", "langchain", "openai", "claude", "gemini", "chatgpt"] },
  { title: "Computer Vision", icons: ["yolo", "opencv", "pytorch", "keras", "tensorflow", "python"] },
  { title: "Basis Data & Deployment", icons: ["mysql", "postgresql", "firebase", "vercel", "netlify", "github"] },
  { title: "Konten Digital", icons: ["capcut", "canva", "photoshop", "premiere", "figma", "vscode"] },
];

// Kotak di bagian Pengalaman, urut sesuai tata letak grid (kotak pertama paling besar).
// `images`: foto kegiatan asli; bila lebih dari satu, foto berganti otomatis.
export const experienceGrid = [
  { label: "Johan Garage", images: ["/img/pengalaman/johan-1.jpg|50% 78%", "/img/pengalaman/johan-2.jpg|50% 62%"], big: "Software Engineer", period: "2026 – sekarang", note: "Mengembangkan dan memelihara sistem perangkat lunak serta mengoptimalkan performa aplikasi." },
  { label: "Himsifor UNSRAT", images: ["/img/pengalaman/himsifor-1.jpg|70% 62%", "/img/pengalaman/himsifor-2.jpg|50% 50%"], big: "Ketua Multimedia & Jurnalistik", period: "2024 – 2025", note: "Memimpin tim multimedia untuk konten visual, dokumentasi, dan publikasi berita himpunan." },
  { label: "UKM Paduan Suara", images: ["/img/pengalaman/paduan-1.jpg|50% 55%", "/img/pengalaman/paduan-2.jpg|50% 78%"], big: "Publikasi & Dokumentasi", period: "2024 – 2025", note: "Mengelola publikasi media sosial dan mendokumentasikan latihan serta perlombaan." },
  { label: "Orders", images: ["/img/pengalaman/orders-1.jpg|55% 62%", "/img/pengalaman/orders-2.jpg|45% 55%"], big: "Tim Inti Startup", period: "2024 – 2025", note: "Terlibat dalam pengembangan produk dan strategi bisnis startup Orders." },
  { label: "UNSRAT", images: ["/img/pengalaman/unsrat-angkatan-1.jpg", "/img/pengalaman/unsrat-angkatan-2.jpg"], big: "S1 Sistem Informasi", period: "2021 – 2025", note: "Lulus sebagai Sarjana Komputer dengan predikat cum laude." },
  { label: "NASA Space Apps", images: ["/img/sertifikat/nasa.jpg", "/img/pengalaman/e06-v2.jpg"], big: "Galactic Problem Solver", period: "Okt 2025", note: "Penghargaan dari NASA International Space Apps Challenge." },
];
