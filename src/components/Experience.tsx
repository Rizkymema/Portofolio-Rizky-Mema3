"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { experienceGrid } from "@/data/portfolio";
import { EASE } from "./Motion";
import SectionHeading from "./SectionHeading";

/* ------------------------------------------------------------------ */
/* Data ubin                                                            */
/* ------------------------------------------------------------------ */

// Foto wisuda tambahan untuk UNSRAT; teks setelah "|" = titik fokus foto.
const GRAD = [
  "/img/skripsi-2025.jpg|50% 48%",
  "/img/wisuda-2025.jpg|40% 30%",
  "/img/wisuda-kamera.jpg|52% 34%",
  "/img/wisuda-toga.jpg|50% 40%",
];

const LOGOS: Record<string, string> = { UNSRAT: "/img/logo/unsrat.png" };
/** Versi kecil (640px) di public/img/kecil: galeri memuat 16 foto sekaligus, jadi harus ringan. */
const thumb = (src: string) => src.replace("/img/", "/img/kecil/");

// Rasio ubin bergiliran (lebar/tinggi): kebanyakan lanskap ala bingkai film, sesekali potret/persegi.
const RATIOS = [1.6, 1.33, 0.8, 1.78, 1, 1.5];

type Tile = { src: string; pos: string; exp: number; gx: number; gy: number; z: number; r: number };

/** Angka acak yang selalu sama untuk seed yang sama (tata letak stabil di server dan browser). */
function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

/**
 * Semua foto (12 dari data + 4 wisuda) diulang menjadi 30 ubin, lalu disebar di grid 5×6 yang diacak sedikit,
 * masing-masing dengan kedalaman z (0,35–1): makin besar z makin dekat, makin besar, makin cepat bergerak.
 */
function buildTiles(): Tile[] {
  const pool: { src: string; pos: string; exp: number }[] = [];
  experienceGrid.forEach((e, exp) =>
    e.images.forEach((img) => {
      const [src, pos = "50% 50%"] = img.split("|");
      pool.push({ src, pos, exp });
    }),
  );
  const uns = experienceGrid.findIndex((e) => e.label === "UNSRAT");
  GRAD.forEach((g) => {
    const [src, pos] = g.split("|");
    pool.push({ src, pos, exp: uns });
  });
  const COLS = 5;
  const ROWS = 6;
  const out: Tile[] = [];
  for (let i = 0; i < COLS * ROWS; i++) {
    const p = pool[(i * 7) % pool.length]; // langkah 7: foto yang sama tidak bertetangga
    const c = i % COLS;
    const r = Math.floor(i / COLS);
    out.push({
      ...p,
      gx: (c + 0.5 + (rand(i) - 0.5) * 0.7) / COLS,
      gy: (r + 0.5 + (rand(i + 99) - 0.5) * 0.6) / ROWS,
      z: 0.35 + rand(i + 7) * 0.65,
      r: RATIOS[i % RATIOS.length],
    });
  }
  return out;
}

const TILES = buildTiles();
const TOTAL = String(experienceGrid.length).padStart(2, "0");

/** Teks yang diketik huruf demi huruf setiap kali isinya berganti. */
function Typed({ text, className = "" }: { text: string; className?: string }) {
  const [n, setN] = useState(text.length);
  useEffect(() => {
    setN(0);
    const id = window.setInterval(() => setN((v) => (v >= text.length ? v : v + 1)), 28);
    return () => clearInterval(id);
  }, [text]);
  return (
    <span className={className} aria-label={text}>
      <span aria-hidden>{text.slice(0, n)}</span>
      <span aria-hidden className="ml-0.5 inline-block w-[0.5ch] animate-pulse text-signal">
        {n < text.length ? "▍" : ""}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Bagian                                                               */
/* ------------------------------------------------------------------ */

/**
 * Pengalaman sebagai galeri foto berkedalaman: puluhan foto tersebar di latar terang, bergerak pelan dan ikut
 * scroll/kursor dengan kecepatan berbeda sesuai jaraknya. Foto pengalaman yang sedang dipilih maju membesar ke tengah;
 * judulnya diketik di kiri bawah, Sebelumnya/Berikutnya di kanan bawah.
 */
export default function ExperienceSection() {
  const [active, setActive] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLButtonElement | null)[]>([]);
  const S = useRef({
    active: 0,
    hover: false,
    mx: 0,
    my: 0,
    tmx: 0,
    tmy: 0,
    drift: 0,
    // Geser dengan seret: posisi tambahan + kecepatan (inersia) + status seret.
    dx: 0,
    dy: 0,
    vx: 0,
    vy: 0,
    dragging: false,
    emph: new Float32Array(TILES.length),
  });
  const drag = useRef<{ id: number; x0: number; y0: number; x: number; y: number; t: number; moved: boolean } | null>(null);
  const noClick = useRef(false);
  const [grabbing, setGrabbing] = useState(false);

  // Kursor lembut (bulatan buram) yang mengikuti penunjuk di dalam galeri.
  const cx = useMotionValue(-200);
  const cy = useMotionValue(-200);
  const sx = useSpring(cx, { stiffness: 220, damping: 26 });
  const sy = useSpring(cy, { stiffness: 220, damping: 26 });
  const [blob, setBlob] = useState(false);

  useEffect(() => {
    S.current.active = active;
  }, [active]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const s = S.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0;
    let H = 0;
    let base = 300; // lebar ubin terdekat
    const BOOST = 1.25; // ubin dibuat sedikit lebih besar lalu diskalakan, supaya tetap tajam saat membesar
    const w0 = new Float32Array(TILES.length);
    const h0 = new Float32Array(TILES.length);
    const prevZ = new Int16Array(TILES.length).fill(-1);
    const prevOp = new Float32Array(TILES.length).fill(-1);
    const prevVis = new Uint8Array(TILES.length).fill(2);
    const measure = () => {
      W = stage.offsetWidth;
      H = stage.offsetHeight;
      base = W < 768 ? 150 : 300;
      // Lebar/tinggi ditulis hanya di sini (saat ukuran berubah); animasi memakai transform saja.
      for (let i = 0; i < TILES.length; i++) {
        const t = TILES[i];
        w0[i] = base * (0.32 + t.z * 0.68) * BOOST;
        h0[i] = w0[i] / t.r;
        const el = els.current[i];
        if (el) {
          el.style.width = `${w0[i].toFixed(1)}px`;
          el.style.height = `${h0[i].toFixed(1)}px`;
        }
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);

    let raf = 0;
    let last = performance.now();
    let inView = false;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduced) s.drift += dt * 16; // melayang pelan ke atas
      s.mx += (s.tmx - s.mx) * Math.min(1, dt * 4);
      s.my += (s.tmy - s.my) * Math.min(1, dt * 4);
      // Setelah dilepas, galeri tetap meluncur lalu melambat (inersia).
      if (!s.dragging) {
        s.dx += s.vx * dt;
        s.dy += s.vy * dt;
        const k = Math.pow(0.04, dt);
        s.vx *= k;
        s.vy *= k;
      }

      // Kemajuan scroll halaman melewati galeri (0..1) → geser vertikal tambahan.
      const rect = stage.getBoundingClientRect();
      const prog = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
      const F = H * 2.1; // tinggi bidang foto (berulang)
      const shift = s.drift + (reduced ? 0 : prog * H * 0.9) - s.dy;
      const FW = W + base * 1.8; // lebar bidang foto (berulang ke samping): foto yang keluar di satu sisi muncul di sisi lain

      for (let i = 0; i < TILES.length; i++) {
        const t = TILES[i];
        const el = els.current[i];
        if (!el) continue;
        // Penekanan: foto pengalaman aktif membesar & mendekat ke tengah (diperhalus per frame).
        const target = t.exp === s.active ? 1 : 0;
        s.emph[i] += (target - s.emph[i]) * Math.min(1, dt * 3);
        const e = s.emph[i];
        const speed = 0.35 + t.z * 0.9;
        let y = (((t.gy * F - shift * speed) % F) + F) % F; // berulang tanpa ujung
        y -= (F - H) / 2;
        let x = (((t.gx * FW + s.dx * speed) % FW) + FW) % FW;
        x -= (FW - W) / 2;
        x += (W / 2 - x) * 0.16 * e;
        y += (H / 2 - y) * 0.16 * e;
        x -= s.mx * 28 * t.z;
        y -= s.my * 18 * t.z;
        const k = (1 + 0.5 * e) / BOOST; // skala 0,8 … 1,2
        const w = w0[i] * k;
        const h = h0[i] * k;
        const off = y < -h || y > H + h || x < -w || x > W + w ? 1 : 0;
        if (off !== prevVis[i]) {
          prevVis[i] = off;
          el.style.visibility = off ? "hidden" : "visible";
        }
        if (off) continue;
        el.style.transform = `translate3d(${(x - w0[i] / 2).toFixed(1)}px, ${(y - h0[i] / 2).toFixed(1)}px, 0) scale(${k.toFixed(3)})`;
        const zi = Math.round(t.z * 100 + e * 120);
        if (zi !== prevZ[i]) {
          prevZ[i] = zi;
          el.style.zIndex = String(zi);
        }
        const op = Math.round((0.78 + 0.22 * Math.max(e, t.z)) * 50) / 50;
        if (op !== prevOp[i]) {
          prevOp[i] = op;
          el.style.opacity = String(op);
        }
      }
      raf = inView ? requestAnimationFrame(frame) : 0;
    };
    const io = new IntersectionObserver(([en]) => {
      inView = en.isIntersecting;
      if (inView && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(stage);
    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  // Berganti otomatis tiap 6 detik selama galeri tidak disorot.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (!S.current.hover && !document.hidden) setActive((a) => (a + 1) % experienceGrid.length);
    }, 6000);
    return () => clearInterval(id);
  }, []);

  const step = (d: number) => setActive((a) => (a + d + experienceGrid.length) % experienceGrid.length);

  /* --- Seret untuk memutar galeri (mouse: segala arah; sentuh: ke samping, vertikal tetap menggulir halaman) --- */
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    drag.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: performance.now(), moved: false };
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const s = S.current;
    s.tmx = ((e.clientX - r.left) / r.width) * 2 - 1;
    s.tmy = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (e.pointerType === "mouse") {
      cx.set(e.clientX - r.left);
      cy.set(e.clientY - r.top);
    }
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 6) {
      d.moved = true;
      s.dragging = true;
      s.vx = s.vy = 0;
      // Tangkap penunjuk hanya setelah benar-benar menyeret, supaya klik foto tetap jalan.
      e.currentTarget.setPointerCapture(e.pointerId);
      setGrabbing(true);
    }
    if (!d.moved) return;
    const now = performance.now();
    const mx = e.clientX - d.x;
    // Di layar sentuh hanya geser ke samping; arah vertikal diserahkan ke scroll halaman.
    const my = e.pointerType === "touch" ? 0 : e.clientY - d.y;
    s.dx += mx;
    s.dy += my;
    const dtm = Math.max(8, now - d.t) / 1000;
    s.vx = s.vx * 0.6 + (mx / dtm) * 0.4;
    s.vy = s.vy * 0.6 + (my / dtm) * 0.4;
    d.x = e.clientX;
    d.y = e.clientY;
    d.t = now;
  };

  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    S.current.dragging = false;
    setGrabbing(false);
    if (d?.moved) {
      noClick.current = true;
      window.setTimeout(() => (noClick.current = false), 0);
    }
  };

  const item = experienceGrid[active];
  const logo = LOGOS[item.label];

  return (
    <section id="pengalaman" className="sheet sheet-light relative z-10 scroll-mt-16 overflow-clip bg-[#f6f6f7] pb-[5.25rem] text-ink md:pb-32">
      <SectionHeading
        tone="light"
        className="px-4 pt-16 md:px-8 md:pt-24"
        index="04"
        label="Pengalaman"
        script="Perjalanan"
        title="Pengalaman"
        aside={
          <p>
            Dari Johan Garage sampai panggung paduan suara nasional: saya membangun perangkat lunak, memimpin tim
            multimedia kampus, dan ikut merintis startup.
          </p>
        }
      />

      {/* Galeri berkedalaman */}
      <div
        ref={stageRef}
        // overflow-clip (bukan hidden): wadah tidak bisa ikut tergulir saat tombol di dalamnya difokus.
        className={`relative mt-8 h-[min(70svh,720px)] min-h-[460px] touch-pan-y overflow-clip select-none md:mt-12 ${grabbing ? "cursor-grabbing" : "cursor-grab"}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerEnter={(e) => {
          S.current.hover = true;
          if (e.pointerType === "mouse") setBlob(true);
        }}
        onPointerLeave={() => {
          S.current.hover = false;
          S.current.tmx = S.current.tmy = 0;
          setBlob(false);
        }}
        role="region"
        aria-label="Galeri foto pengalaman"
      >
        {TILES.map((t, i) => (
          <button
            key={i}
            ref={(el) => {
              els.current[i] = el;
            }}
            type="button"
            onClick={() => !noClick.current && setActive(t.exp)}
            aria-label={`Lihat ${experienceGrid[t.exp].label}`}
            // Ubin hanya hiasan berulang; navigasi keyboard memakai tombol Sebelumnya/Berikutnya.
            tabIndex={-1}
            className="group absolute top-0 left-0 block overflow-hidden bg-mist-2 outline-none will-change-transform focus-visible:ring-2 focus-visible:ring-signal"
            style={{ visibility: "hidden" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={thumb(t.src)}
              alt=""
              draggable={false}
              decoding="async"
              className="h-full w-full object-cover transition-[filter,transform] duration-500 ease-out group-hover:scale-[1.04] group-hover:grayscale"
              style={{ objectPosition: t.pos }}
            />
            <span className="pointer-events-none absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <span className="rounded-full bg-white/90 px-3 py-1 font-mono text-[0.6rem] uppercase tracking-[0.08em] text-ink shadow-[0_8px_20px_rgba(0,0,0,0.2)]">
                Lihat
              </span>
            </span>
          </button>
        ))}

        {/* Pudar di tepi atas & bawah, seperti foto muncul dari kabut */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-[400] h-28 bg-gradient-to-b from-[#f6f6f7] to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[400] h-24 bg-gradient-to-t from-[#f6f6f7] to-transparent" />

        {/* Kursor lembut */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 z-[450] size-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal/25 blur-2xl"
          style={{ x: sx, y: sy }}
          animate={{ opacity: blob ? 1 : 0, scale: blob ? 1 : 0.6 }}
          transition={{ duration: 0.3 }}
        />

      </div>

      {/* Bilah di BAWAH galeri (bukan di atas foto): judul pengalaman aktif (diketik) + navigasi */}
      <div className="relative flex flex-col gap-4 px-4 pt-4 md:flex-row md:items-end md:justify-between md:px-8">
        {/* min-h: tinggi tetap walau panjang judul berganti, supaya isi di bawahnya tidak naik-turun */}
        <div className="min-h-[7.5rem] max-w-[38rem] md:min-h-[6.5rem]" aria-live="polite">
            <p className="font-mono text-[0.66rem] uppercase tracking-[0.08em] text-signal-deep">
              {String(active + 1).padStart(2, "0")} / {TOTAL} · {item.period}
            </p>
            <p className="mt-1.5 flex items-center gap-2.5 text-[1.35rem] font-medium leading-tight text-ink md:text-[1.6rem]">
              {logo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logo} alt="" className="size-7 shrink-0 object-contain" />
              )}
              <Typed text={`${item.label} — ${item.big}`} />
            </p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={active}
                className="mt-1.5 text-[0.92rem] leading-relaxed text-graphite"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.3, ease: EASE }}
              >
                {item.note}
              </motion.p>
            </AnimatePresence>
          </div>
          <div className="flex items-center gap-6 font-mono text-[0.72rem] uppercase tracking-[0.08em]">
            <div className="hidden gap-1.5 md:flex" aria-hidden>
              {experienceGrid.map((e, i) => (
                <span key={e.label} className={`h-1 rounded-full transition-all duration-500 ${i === active ? "w-6 bg-signal" : "w-1.5 bg-ink/25"}`} />
              ))}
            </div>
            <button type="button" onClick={() => step(-1)} className="text-ink/60 transition-colors hover:text-signal">
              Sebelumnya
            </button>
            <button type="button" onClick={() => step(1)} className="text-ink transition-colors hover:text-signal">
              Berikutnya
            </button>
          </div>
      </div>
    </section>
  );
}
