"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
} from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { profile, projects, type Project } from "@/data/portfolio";
import { techKeys, tools } from "@/data/tools";
import { EASE } from "./Motion";
import { ToolTile } from "./ToolIcon";

/* ------------------------------------------------------------------ */
/* Data tampilan                                                        */
/* ------------------------------------------------------------------ */

const RATIO = 1.6; // gambar kartu 16:10
const AI_TECH = ["OpenAI API", "Claude API", "TensorFlow", "YOLOv8", "PyTorch", "Keras", "LangChain"];
const isAI = (p: Project) => p.tech.some((t) => AI_TECH.includes(t)) || /\bAI\b/.test(p.title);

const FILTERS = [
  { id: "semua", label: "Semua", test: () => true },
  { id: "web", label: "Web", test: (p: Project) => !isAI(p) },
  { id: "ai", label: "AI & ML", test: isAI },
] as const;
type FilterId = (typeof FILTERS)[number]["id"];

// Catatan tulisan tangan di bawah kartu tertentu.
const SCRIBBLES: Record<string, string> = {
  "NALAR – Asesmen Keselamatan Berkendara": "baru rilis!",
  "Kawanua City – Game Simulasi Bisnis 3D": "game 3D di browser",
  "Jorgtech – Platform Agen AI untuk Bisnis": "agen AI buatan sendiri",
  "Notasi.AI – Not Balok ke Not Angka": "buat paduan suara",
  "Klasifikasi Batu dengan YOLO": "7 jenis batu, real-time",
  "Situs Web Desa Toundanouw": "untuk KKT 145 UNSRAT",
};

const shortTitle = (p: Project) => p.title.split(" – ")[0];
const year = (p: Project) => p.period.split(" ").slice(-1)[0];
const num = (i: number) => `P${String(i + 1).padStart(2, "0")}`;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * Ukuran papan. Semua angka kelipatan 24 supaya kartu jatuh rapi di garis grid latar.
 * w = lebar kartu, ih = tinggi gambar, ch = tinggi kartu penuh (bingkai + keterangan).
 */
type Geo = { w: number; ih: number; ch: number; gx: number; gy: number; cols: number; padX: number; padTop: number; stagger: number[]; small: boolean };
function geoFor(vw: number): Geo {
  if (vw < 768) {
    const w = 264;
    const ih = Math.round((w - 16) / RATIO);
    return { w, ih, ch: ih + 48, gx: 48, gy: 120, cols: 2, padX: 16, padTop: 88, stagger: [0, 72], small: true };
  }
  const w = 384;
  const ih = Math.round((w - 16) / RATIO);
  return { w, ih, ch: ih + 48, gx: 96, gy: 144, cols: 4, padX: 48, padTop: 104, stagger: [0, 96, 48, 144], small: false };
}

type Item = { key: string; kind: "intro" | "project" | "soon"; p?: Project; idx: number; x: number; y: number };
type Open = { key: string; p: Project; idx: number; rect: DOMRect };

/* ------------------------------------------------------------------ */
/* Papan                                                                */
/* ------------------------------------------------------------------ */

/**
 * Arsip semua proyek sebagai papan kerja yang bisa digeser ke segala arah:
 * latar grid cetak biru, kartu bergaya cetakan foto yang ditempel selotip, poster judul, peta mini,
 * dan kursor "Rizky" yang membidik kartu. Klik kartu untuk membuka detailnya.
 */
export default function ProjectsCanvas() {
  const reduced = useReducedMotion();
  const [vp, setVp] = useState<{ w: number; h: number } | null>(null);
  const [filter, setFilter] = useState<FilterId>("semua");
  const [open, setOpen] = useState<Open | null>(null);
  const [grabbing, setGrabbing] = useState(false);
  const [sel, setSel] = useState<string | null>(null);

  const g = geoFor(vp?.w ?? 1440);
  const x = useMotionValue(g.padX);
  const y = useMotionValue(g.padTop);
  const cx = useMotionValue(g.w * 0.6);
  const cy = useMotionValue(g.ch * 1.1);
  // Grid latar ikut bergeser bersama papan.
  const bgPos = useMotionTemplate`${x}px ${y}px, ${x}px ${y}px, ${x}px ${y}px, ${x}px ${y}px`;
  // Teks raksasa di belakang bergerak setengah kecepatan: terasa ada kedalaman.
  const gx = useTransform(x, (v) => v * 0.5);
  const gy = useTransform(y, (v) => v * 0.5);

  const viewRef = useRef<HTMLDivElement>(null);
  const frames = useRef<Record<string, HTMLSpanElement | null>>({});
  const anims = useRef<AnimationPlaybackControls[]>([]);
  const drag = useRef<{ id: number; sx: number; sy: number; ox: number; oy: number; moved: boolean; hist: { t: number; x: number; y: number }[] } | null>(null);
  const noClick = useRef(false);

  // Ukuran layar (papan baru digambar setelah ukuran diketahui, supaya tidak berkedip di HP).
  useEffect(() => {
    const fit = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  const shown = useMemo(() => {
    const f = FILTERS.find((v) => v.id === filter)!;
    return projects.map((p, idx) => ({ p, idx })).filter(({ p }) => f.test(p));
  }, [filter]);

  // 4 kolom (2 di HP) berselang-seling. Slot pertama poster judul, slot terakhir kartu "segera".
  const items = useMemo<Item[]>(() => {
    const list: Omit<Item, "x" | "y">[] = [
      { key: "intro", kind: "intro", idx: -1 },
      ...shown.map(({ p, idx }) => ({ key: p.title, kind: "project" as const, p, idx })),
      { key: "soon", kind: "soon", idx: projects.length },
    ];
    return list.map((it, k) => {
      const c = k % g.cols;
      const r = Math.floor(k / g.cols);
      return { ...it, x: c * (g.w + g.gx), y: r * (g.ch + g.gy) + g.stagger[c] };
    });
  }, [shown, g.cols, g.w, g.ch, g.gx, g.gy, g.stagger]);

  const worldW = g.cols * (g.w + g.gx) - g.gx;
  const worldH = Math.max(...items.map((i) => i.y)) + g.ch + 120;

  const bounds = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxX = g.padX;
    const maxY = g.padTop;
    return { minX: Math.min(maxX, vw - worldW - g.padX), maxX, minY: Math.min(maxY, vh - worldH - 96), maxY };
  };
  const boundsRef = useRef(bounds);
  boundsRef.current = bounds;

  const stop = () => {
    anims.current.forEach((a) => a.stop());
    anims.current = [];
  };
  const panTo = (nx: number, ny: number, duration = 0.9) => {
    const b = boundsRef.current();
    stop();
    anims.current = [
      animate(x, clamp(nx, b.minX, b.maxX), { duration, ease: EASE }),
      animate(y, clamp(ny, b.minY, b.maxY), { duration, ease: EASE }),
    ];
  };
  const home = () => panTo(g.padX, g.padTop);

  useEffect(() => {
    if (!vp) return;
    x.set(g.padX);
    y.set(g.padTop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vp?.w]);

  // Scroll / trackpad menggeser papan (shift + scroll = ke samping).
  useEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (open || (e.target as HTMLElement).closest("[data-ui]")) return;
      e.preventDefault();
      stop();
      const b = boundsRef.current();
      const dx = e.shiftKey ? e.deltaY : e.deltaX;
      const dy = e.shiftKey ? 0 : e.deltaY;
      x.set(clamp(x.get() - dx, b.minX, b.maxX));
      y.set(clamp(y.get() - dy, b.minY, b.maxY));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, vp]);

  // Panah keyboard menggeser papan.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (open) return;
      const t = e.target as HTMLElement;
      if (t.isContentEditable || t.tagName === "INPUT") return;
      const step = 168;
      const map: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
      if (map[e.key]) {
        e.preventDefault();
        panTo(x.get() + map[e.key][0], y.get() + map[e.key][1], 0.45);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Kursor "Rizky" berpindah dari kartu ke kartu lalu membidiknya.
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const gRef = useRef(g);
  gRef.current = g;
  useEffect(() => {
    if (reduced || !vp) return;
    let alive = true;
    const tick = () => {
      if (document.hidden) return;
      const gg = gRef.current;
      const list = itemsRef.current.filter((it) => it.kind === "project");
      const vis = list.filter((it) => {
        const sx = it.x + x.get();
        const sy = it.y + y.get();
        return sx > 0 && sx + gg.w < window.innerWidth && sy > 70 && sy + gg.ch < window.innerHeight - 90;
      });
      const pool = vis.length ? vis : list;
      if (!pool.length) return;
      const it = pool[Math.floor(Math.random() * pool.length)];
      setSel(null);
      animate(cx, it.x + gg.w * (0.55 + Math.random() * 0.25), { duration: 1.2, ease: EASE });
      animate(cy, it.y + gg.ih * (0.35 + Math.random() * 0.4), { duration: 1.2, ease: EASE }).then(() => alive && setSel(it.key));
    };
    const first = window.setTimeout(tick, 1600);
    const id = window.setInterval(tick, 4000);
    return () => {
      alive = false;
      clearTimeout(first);
      clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, vp]);

  /* ----------------------------- penunjuk ----------------------------- */

  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || open || (e.target as HTMLElement).closest("[data-ui]")) return;
    stop();
    drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: x.get(), oy: y.get(), moved: false, hist: [{ t: performance.now(), x: e.clientX, y: e.clientY }] };
  };

  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) > 5) {
      d.moved = true;
      // Tangkap penunjuk hanya setelah benar-benar menggeser, supaya klik kartu tetap jalan.
      e.currentTarget.setPointerCapture(e.pointerId);
      setGrabbing(true);
    }
    if (!d.moved) return;
    const b = boundsRef.current();
    const rub = (v: number, lo: number, hi: number) => (v > hi ? hi + (v - hi) * 0.35 : v < lo ? lo + (v - lo) * 0.35 : v);
    x.set(rub(d.ox + dx, b.minX, b.maxX));
    y.set(rub(d.oy + dy, b.minY, b.maxY));
    d.hist.push({ t: performance.now(), x: e.clientX, y: e.clientY });
    if (d.hist.length > 6) d.hist.shift();
  };

  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    setGrabbing(false);
    if (!d || !d.moved) return;
    noClick.current = true;
    window.setTimeout(() => (noClick.current = false), 0);
    // Meluncur sesuai kecepatan saat dilepas.
    const a = d.hist[0];
    const z = d.hist[d.hist.length - 1];
    const dt = Math.max(16, z.t - a.t);
    const glide = reduced ? 0 : 300;
    panTo(x.get() + ((z.x - a.x) / dt) * glide, y.get() + ((z.y - a.y) / dt) * glide, 0.8);
  };

  const rectOf = (key: string) => frames.current[key]?.getBoundingClientRect();

  const openCard = (it: Item) => {
    if (noClick.current || !it.p) return;
    const rect = rectOf(it.key);
    if (!rect) return;
    setSel(null);
    setOpen({ key: it.key, p: it.p, idx: it.idx, rect });
  };

  // Pindah ke proyek sebelum/sesudahnya dari dalam detail; papan ikut menggeser kartu itu ke tengah.
  const step = (dir: number) => {
    if (!open) return;
    const list = items.filter((i) => i.kind === "project");
    const at = list.findIndex((i) => i.key === open.key);
    const next = list[(at + dir + list.length) % list.length];
    const b = boundsRef.current();
    stop();
    x.set(clamp(-next.x + (window.innerWidth - g.w) / 2, b.minX, b.maxX));
    y.set(clamp(-next.y + (window.innerHeight - g.ch) / 2, b.minY, b.maxY));
    setOpen({ ...open, key: next.key, p: next.p!, idx: next.idx });
    // Setelah papan tergambar di posisi baru, simpan letak kartu itu untuk animasi tutup.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const rect = rectOf(next.key);
        if (rect) setOpen((o) => (o && o.key === next.key ? { ...o, rect } : o));
      }),
    );
  };

  // Kartu yang difokus lewat Tab digeser ke tengah layar.
  const reveal = (it: Item) => {
    const sx = it.x + x.get();
    const sy = it.y + y.get();
    if (sx > 0 && sy > 64 && sx + g.w < window.innerWidth && sy + g.ch < window.innerHeight - 90) return;
    panTo(-it.x + (window.innerWidth - g.w) / 2, -it.y + (window.innerHeight - g.ch) / 2, 0.6);
  };

  /* --------------------------- hiasan papan --------------------------- */

  const decor = useMemo(() => {
    const find = (k: string) => items.find((i) => i.key === k);
    const intro = find("intro")!;
    const soon = find("soon")!;
    const jorg = find("Jorgtech – Platform Agen AI untuk Bisnis");
    const tapes = [
      { key: "t1", x: intro.x + 20, y: intro.y + g.ch + 22, rot: -4, text: "kerjakan · rilis · perbaiki" },
      { key: "t2", x: soon.x + 18, y: soon.y - 20, rot: 3, text: `${profile.totalProjects} proyek, terus nambah` },
    ];
    return { intro, tapes, jorg };
  }, [items, g.w, g.ch, g.small]);

  if (!vp) return <main className="fixed inset-0 bg-[#e3e4e7]" />;

  const cursorClass = grabbing ? "cursor-grabbing" : "cursor-grab";
  const selItem = items.find((i) => i.key === sel);
  const extra = Math.max(0, parseInt(profile.totalProjects, 10) - projects.length);

  return (
    <main className="fixed inset-0 overflow-hidden bg-[#e3e4e7] text-ink">
      <h1 className="sr-only">Arsip semua proyek Rizky Mema</h1>

      {/* Teks raksasa berbingkai di belakang papan (parallax) */}
      <motion.div aria-hidden className="pointer-events-none absolute top-0 left-0 font-display text-signal/[0.2] uppercase" style={{ x: gx, y: gy }}>
        <p className="ghost absolute leading-[0.8] whitespace-nowrap" style={{ left: g.small ? -10 : 40, top: g.small ? 330 : 420, fontSize: g.small ? 190 : 420 }}>
          Arsip
        </p>
        <p className="ghost absolute leading-[0.8] whitespace-nowrap" style={{ left: g.small ? 60 : 560, top: g.small ? 1180 : 1280, fontSize: g.small ? 190 : 420 }}>
          Karya
        </p>
      </motion.div>

      {/* Papan */}
      <motion.div
        ref={viewRef}
        className={`absolute inset-0 touch-none select-none overflow-hidden ${cursorClass}`}
        style={{
          backgroundImage:
            "linear-gradient(rgba(35,80,255,0.11) 1px, transparent 1px), linear-gradient(90deg, rgba(35,80,255,0.11) 1px, transparent 1px), linear-gradient(rgba(10,10,11,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(10,10,11,0.045) 1px, transparent 1px)",
          backgroundSize: "120px 120px, 120px 120px, 24px 24px, 24px 24px",
          backgroundPosition: bgPos,
        }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onScroll={(e) => {
          // Fokus keyboard bisa membuat browser menggulir wadah ini; posisi papan diatur lewat x/y, jadi kembalikan.
          e.currentTarget.scrollTop = 0;
          e.currentTarget.scrollLeft = 0;
        }}
      >
        <motion.div className="absolute top-0 left-0" style={{ x, y }}>
          <Intro it={decor.intro} g={g} />

          <AnimatePresence>
            {items.map((it, k) =>
              it.kind === "project" && it.p ? (
                <Card
                  key={it.key}
                  it={it}
                  k={k}
                  g={g}
                  frameRef={(el) => {
                    frames.current[it.key] = el;
                  }}
                  onOpen={() => openCard(it)}
                  onFocus={() => reveal(it)}
                />
              ) : it.kind === "soon" ? (
                <Soon key="soon" it={it} g={g} extra={extra} />
              ) : null,
            )}
          </AnimatePresence>

          <AnimatePresence>{decor.jorg && <Stamp key="stamp" x={decor.jorg.x + g.w - 60} y={decor.jorg.y - 52} small={g.small} />}</AnimatePresence>
          {decor.tapes.map(({ key, ...t }) => (
            <TapeLabel key={key} {...t} />
          ))}

          <AnimatePresence>{selItem && !open && <Focus key={selItem.key} it={selItem} g={g} />}</AnimatePresence>
          {!reduced && (
            <motion.div aria-hidden className="pointer-events-none absolute top-0 left-0 z-30" style={{ x: cx, y: cy }}>
              <svg width="22" height="22" viewBox="0 0 24 24" className="drop-shadow-[0_2px_4px_rgba(0,0,30,0.3)]">
                <path d="M3 2l7.6 19.2 2.7-7.5L21 11z" fill="#0a0a0b" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
              </svg>
              <span className="ml-4 inline-block -translate-y-1 rounded-[6px] bg-ink px-2 py-0.5 font-mono text-[0.62rem] text-white">Rizky</span>
            </motion.div>
          )}
        </motion.div>
      </motion.div>

      {/* Bar atas: merek, saringan, menu */}
      <header data-ui className="pointer-events-none fixed inset-x-3 top-3 z-40 flex items-center justify-between gap-2 md:inset-x-4 md:top-4">
        <Link
          href="/"
          className="pointer-events-auto flex items-center gap-2.5 rounded-full bg-ink py-1 pr-1 pl-1 text-white shadow-[0_10px_30px_rgba(10,12,30,0.25)] md:pr-4"
          aria-label="Kembali ke beranda"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/logo-sticker.png" alt="" className="size-8 rounded-full bg-signal object-cover" />
          <span className="hidden text-[0.85rem] md:inline">{profile.name}</span>
          <span className="hidden font-mono text-[0.6rem] uppercase tracking-[0.08em] text-bolt lg:inline">/ arsip proyek</span>
        </Link>

        <div role="tablist" aria-label="Saring proyek" className="pointer-events-auto flex gap-0.5 rounded-full bg-ink p-1 shadow-[0_10px_30px_rgba(10,12,30,0.25)]">
          {FILTERS.map((f) => {
            const n = f.id === "semua" ? projects.length : projects.filter(f.test).length;
            const on = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => {
                  setFilter(f.id);
                  setSel(null);
                  home();
                }}
                className={`rounded-full px-3 py-1.5 text-[0.8rem] transition-colors md:px-3.5 ${on ? "bg-signal text-white" : "text-white/60 hover:text-white"}`}
              >
                {f.label}
                <span className={`ml-1.5 font-mono text-[0.62rem] ${on ? "text-white/75" : "text-white/35"}`}>{n}</span>
              </button>
            );
          })}
        </div>

        <nav aria-label="Navigasi" className="pointer-events-auto hidden gap-0.5 rounded-full bg-ink p-1 text-[0.8rem] text-white/65 shadow-[0_10px_30px_rgba(10,12,30,0.25)] md:flex">
          <Link href="/" className="rounded-full px-3.5 py-1.5 transition-colors hover:text-white">
            Beranda
          </Link>
          <Link href="/#tentang" className="rounded-full px-3.5 py-1.5 transition-colors hover:text-white">
            Tentang
          </Link>
          <a href={`mailto:${profile.email}`} className="rounded-full bg-white px-3.5 py-1.5 text-ink transition-colors hover:bg-signal hover:text-white">
            Kontak
          </a>
        </nav>
      </header>

      <ToolDock onHome={home} />

      <Minimap items={items} g={g} worldW={worldW} worldH={worldH} x={x} y={y} sel={open?.key ?? sel} onJump={(wx, wy) => panTo(-wx + window.innerWidth / 2, -wy + window.innerHeight / 2, 0.5)} />

      <AnimatePresence>
        {open && (
          <Lightbox
            key="lb"
            open={open}
            pos={items.filter((i) => i.kind === "project").findIndex((i) => i.key === open.key)}
            total={shown.length}
            onClose={() => setOpen(null)}
            onStep={step}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Isi papan                                                            */
/* ------------------------------------------------------------------ */

/** Gambar proyek: tangkapan layar asli dari bagian atas halaman, atau sampul. */
function Art({ p }: { p: Project }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={p.shot ?? p.image}
      alt=""
      draggable={false}
      className={`absolute inset-0 h-full w-full object-cover ${p.shot ? "object-top" : "object-center"}`}
    />
  );
}

/** Selotip biru semi-transparan dengan ujung bergerigi. */
function Tape({ rot = 0, className = "" }: { rot?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute z-10 h-5 w-20 bg-bolt/55 shadow-[0_1px_2px_rgba(0,0,40,0.15)] ${className}`}
      style={{
        rotate: `${rot}deg`,
        clipPath: "polygon(0 8%, 4% 0, 8% 10%, 92% 0, 96% 12%, 100% 4%, 100% 92%, 96% 100%, 92% 90%, 8% 100%, 4% 88%, 0 96%)",
      }}
    />
  );
}

/** Poster judul papan: blok biru halftone. */
function Intro({ it, g }: { it: Item; g: Geo }) {
  return (
    <motion.div
      className="absolute top-0 left-0"
      style={{ width: g.w }}
      initial={{ opacity: 0, x: it.x, y: it.y + 24, rotate: -2 }}
      animate={{ opacity: 1, x: it.x, y: it.y, rotate: 0 }}
      transition={{ duration: 0.9, ease: EASE }}
    >
      <div className="halftone relative overflow-hidden rounded-[10px] bg-signal text-white shadow-[0_18px_40px_rgba(20,40,160,0.28)]" style={{ minHeight: g.ch }}>
        <div className="relative z-10 flex h-full flex-col p-5" style={{ minHeight: g.ch }}>
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-white/75">(01) Karya · arsip lengkap</p>
          <p className="mt-2 font-display uppercase leading-[0.86]" style={{ fontSize: g.small ? 44 : 64 }}>
            Semua
            <br />
            proyek
          </p>
          <p className="script mt-1 leading-none" style={{ fontSize: g.small ? 24 : 30 }}>
            dari web sampai AI
          </p>
          <div className="mt-auto flex items-end justify-between gap-3 pt-3">
            <p className={`leading-snug text-white/85 ${g.small ? "text-[0.72rem]" : "text-[0.8rem]"}`}>
              Seret untuk menjelajah papan, klik kartu untuk detailnya.
            </p>
            <p className="shrink-0 font-display leading-none" style={{ fontSize: g.small ? 30 : 44 }}>
              {projects.length}
              <span className="text-white/45">/{profile.totalProjects}</span>
            </p>
          </div>
        </div>
      </div>
      <Tape rot={-3} className="-top-2.5 left-6" />
    </motion.div>
  );
}

function Card({
  it,
  k,
  g,
  frameRef,
  onOpen,
  onFocus,
}: {
  it: Item;
  k: number;
  g: Geo;
  frameRef: (el: HTMLSpanElement | null) => void;
  onOpen: () => void;
  onFocus: () => void;
}) {
  const p = it.p!;
  const scribble = SCRIBBLES[p.title];
  const tapeRot = ((it.idx * 37) % 9) - 4; // miring selotip berbeda tiap kartu, tetap sama tiap render
  return (
    <motion.div
      className="absolute top-0 left-0"
      style={{ width: g.w }}
      initial={{ opacity: 0, scale: 0.92, x: it.x, y: it.y + 28 }}
      animate={{ opacity: 1, scale: 1, x: it.x, y: it.y }}
      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.25 } }}
      transition={{ duration: 0.7, ease: EASE, delay: 0.05 + k * 0.035 }}
    >
      <button
        type="button"
        onClick={onOpen}
        onFocus={onFocus}
        aria-label={`Buka ${p.title}`}
        className="group relative block w-full rounded-[10px] bg-white p-2 text-left shadow-[0_1px_0_rgba(0,0,0,0.04),0_14px_30px_rgba(10,12,30,0.1)] ring-1 ring-black/5 transition-[transform,box-shadow] duration-500 ease-out outline-none hover:-translate-y-1 hover:shadow-[0_26px_50px_rgba(10,12,30,0.18)] focus-visible:ring-2 focus-visible:ring-signal"
      >
        <Tape rot={tapeRot} className="-top-2.5 left-1/2 -translate-x-1/2" />
        <span ref={frameRef} className="relative block overflow-hidden rounded-[6px] bg-ink" style={{ height: g.ih }}>
          <Art p={p} />
          <span className="absolute right-2 bottom-2 translate-y-1 rounded-full bg-ink/85 px-2.5 py-1 font-mono text-[0.6rem] uppercase tracking-[0.06em] text-white opacity-0 backdrop-blur-sm transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            Lihat detail
          </span>
        </span>
        <span className="flex h-10 items-center justify-between gap-3 px-1.5">
          <span className="flex min-w-0 items-baseline gap-2">
            <span className="font-mono text-[0.6rem] text-signal">{num(it.idx)}</span>
            <span className="truncate text-[0.9rem] font-medium text-ink">{shortTitle(p)}</span>
          </span>
          <span className="script shrink-0 text-[1.3rem] leading-none text-signal-deep">{year(p)}</span>
        </span>
      </button>
      {scribble && (
        <p aria-hidden className="mt-3 ml-3 flex items-start gap-1.5 -rotate-2 font-hand text-[1.5rem] leading-none text-signal">
          <svg width="26" height="22" viewBox="0 0 26 22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="-mt-1 shrink-0">
            <path d="M24 20 C 14 19, 6 13, 4 3" />
            <path d="M1 8 L4 2 L9 6" />
          </svg>
          {scribble}
        </p>
      )}
    </motion.div>
  );
}

/** Kartu "segera": sisa proyek yang belum masuk papan, dengan teks acak yang terus berganti. */
function Soon({ it, g, extra }: { it: Item; g: Geo; extra: number }) {
  const [txt, setTxt] = useState(`${extra}+ LAGI`);
  useEffect(() => {
    const base = `${extra}+ LAGI`;
    const chars = "ABCDEFGHJKMNPQRSTUVWXYZ0123456789#<>+*";
    const id = window.setInterval(() => {
      setTxt(
        base
          .split("")
          .map((c) => (c !== " " && Math.random() < 0.45 ? chars[Math.floor(Math.random() * chars.length)] : c))
          .join(""),
      );
    }, 140);
    return () => clearInterval(id);
  }, [extra]);
  return (
    <motion.div
      className="absolute top-0 left-0"
      style={{ width: g.w }}
      initial={{ opacity: 0, x: it.x, y: it.y + 28 }}
      animate={{ opacity: 1, x: it.x, y: it.y }}
      transition={{ duration: 0.7, ease: EASE, delay: 0.3 }}
    >
      <div className="relative rounded-[10px] bg-white p-2 shadow-[0_14px_30px_rgba(10,12,30,0.1)] ring-1 ring-black/5">
        <div className="relative overflow-hidden rounded-[6px] bg-ink" style={{ height: g.ih }}>
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              backgroundImage: "radial-gradient(circle, rgba(123,151,255,0.95) 1.3px, transparent 1.8px)",
              backgroundSize: "9px 9px",
              WebkitMaskImage: "radial-gradient(60% 70% at 50% 55%, #000 10%, transparent 80%)",
              maskImage: "radial-gradient(60% 70% at 50% 55%, #000 10%, transparent 80%)",
            }}
          />
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_55%,rgba(35,80,255,0.45),transparent_70%)]" />
          <span className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-black/70 px-4 py-2 font-mono text-[0.8rem] tracking-[0.12em] text-white ring-1 ring-white/15">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
            <span aria-hidden>{txt}</span>
            <span className="sr-only">{extra}+ proyek lain</span>
          </span>
        </div>
        <div className="flex h-10 items-center justify-between gap-3 px-1.5">
          <span className="flex items-baseline gap-2">
            <span className="font-mono text-[0.6rem] text-signal">{num(it.idx)}+</span>
            <span className="text-[0.9rem] font-medium text-ink">{extra}+ proyek lain</span>
          </span>
          <span className="script text-[1.3rem] leading-none text-signal-deep">segera</span>
        </div>
      </div>
    </motion.div>
  );
}

/** Label selotip biru bertulisan tangan, ditempel di papan. */
function TapeLabel({ x, y, rot, text }: { x: number; y: number; rot: number; text: string }) {
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 z-20 bg-signal px-4 py-1.5 font-hand text-[1.35rem] leading-none whitespace-nowrap text-white shadow-[0_10px_20px_rgba(20,40,160,0.25)]"
      style={{ rotate: rot, clipPath: "polygon(0 6%, 3% 0, 97% 4%, 100% 0, 98% 50%, 100% 100%, 3% 96%, 0 100%, 2% 50%)" }}
      initial={{ opacity: 0, scale: 0.8, x, y }}
      animate={{ opacity: 1, scale: 1, x, y }}
      transition={{ duration: 0.6, ease: EASE, delay: 0.7 }}
    >
      {text}
    </motion.div>
  );
}

/** Perangko berisi stiker wajah Rizky. */
function Stamp({ x, y, small }: { x: number; y: number; small: boolean }) {
  const s = small ? 60 : 84;
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 z-20 bg-white p-1.5 shadow-[0_10px_24px_rgba(10,12,30,0.2)]"
      initial={{ opacity: 0, scale: 1.4, x, y, rotate: 9 }}
      animate={{ opacity: 1, scale: 1, x, y, rotate: 9 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: EASE, delay: 0.9 }}
    >
      <div className="border-2 border-dotted border-mist-2 p-1">
        <div className="overflow-hidden bg-signal" style={{ width: s, height: s }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/logo-sticker.png" alt="" className="h-full w-full object-cover" />
        </div>
        <p className="mt-1 text-center font-mono text-[0.48rem] uppercase tracking-[0.1em] text-signal-deep">Manado · 2026</p>
      </div>
    </motion.div>
  );
}

/** Bidikan ala jendela bidik kamera di kartu yang sedang dilihat "Rizky". */
function Focus({ it, g }: { it: Item; g: Geo }) {
  const c = "absolute size-5 border-signal";
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 z-20"
      style={{ width: g.w + 20, height: g.ch + 20, x: it.x - 10, y: it.y - 10 }}
      initial={{ opacity: 0, scale: 1.06 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.35, ease: EASE }}
    >
      <span className={`${c} top-0 left-0 border-t-2 border-l-2`} />
      <span className={`${c} top-0 right-0 border-t-2 border-r-2`} />
      <span className={`${c} bottom-0 left-0 border-b-2 border-l-2`} />
      <span className={`${c} right-0 bottom-0 border-r-2 border-b-2`} />
      <span className="absolute -top-6 left-0 flex items-center gap-1.5 rounded-[5px] bg-ink px-2 py-0.5 font-mono text-[0.6rem] whitespace-nowrap text-white">
        <span className="size-1.5 animate-pulse rounded-full bg-signal" />
        {num(it.idx)} · {it.p ? shortTitle(it.p) : ""}
      </span>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Alat, peta mini, detail                                              */
/* ------------------------------------------------------------------ */

/** Dok kecil: petunjuk cara menjelajah + tombol kembali ke posisi awal. */
function ToolDock({ onHome }: { onHome: () => void }) {
  return (
    <div
      data-ui
      className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-[14px] bg-ink p-1.5 text-white shadow-[0_12px_34px_rgba(10,12,30,0.3)] md:left-4 md:translate-x-0"
    >
      <span className="flex items-center gap-2 px-3 font-mono text-[0.62rem] uppercase tracking-[0.06em] whitespace-nowrap text-white/60">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12m0-6.5v-1a1.5 1.5 0 0 1 3 0V12m0-5.5a1.5 1.5 0 0 1 3 0V12m0-3a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-5-2.7L4.3 15a1.6 1.6 0 0 1 2.6-1.9L8 14.5" />
        </svg>
        Seret untuk menjelajah
      </span>
      <button
        type="button"
        title="Kembali ke awal"
        aria-label="Kembali ke awal"
        onClick={onHome}
        className="grid size-10 place-items-center rounded-[10px] text-white/60 transition-colors hover:bg-white/10 hover:text-white"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      </button>
    </div>
  );
}

/** Peta mini seluruh papan: kotak biru = layar saat ini. Klik/seret untuk melompat. */
function Minimap({
  items,
  g,
  worldW,
  worldH,
  x,
  y,
  sel,
  onJump,
}: {
  items: Item[];
  g: Geo;
  worldW: number;
  worldH: number;
  x: MotionValue<number>;
  y: MotionValue<number>;
  sel: string | null;
  onJump: (wx: number, wy: number) => void;
}) {
  const s = Math.min(176 / worldW, 168 / worldH);
  const W = worldW * s;
  const H = worldH * s;
  const vx = useTransform(x, (v) => -v * s);
  const vy = useTransform(y, (v) => -v * s);
  const jump = (e: RPointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    onJump((e.clientX - r.left) / s, (e.clientY - r.top) / s);
  };
  if (g.small) return null;
  return (
    <div data-ui className="fixed right-4 bottom-4 z-40 rounded-[14px] bg-ink p-2.5 shadow-[0_12px_34px_rgba(10,12,30,0.3)]">
      <div
        className="relative cursor-pointer overflow-hidden rounded-[6px] bg-white/[0.04]"
        style={{ width: W, height: H }}
        onPointerDown={jump}
        onPointerMove={(e) => e.buttons === 1 && jump(e)}
        role="img"
        aria-label="Peta mini papan proyek"
      >
        {items.map((it) => (
          <span
            key={it.key}
            className={`absolute rounded-[1px] transition-colors ${it.kind === "intro" ? "bg-signal" : it.key === sel ? "bg-bolt" : "bg-white/25"}`}
            style={{ left: it.x * s, top: it.y * s, width: g.w * s, height: g.ch * s }}
          />
        ))}
        <motion.span
          className="pointer-events-none absolute top-0 left-0 rounded-[2px] border border-bolt bg-bolt/10"
          style={{ x: vx, y: vy, width: window.innerWidth * s, height: window.innerHeight * s }}
        />
      </div>
      <p className="mt-2 flex justify-between font-mono text-[0.56rem] uppercase tracking-[0.08em] text-white/45">
        <span>Peta papan</span>
        <span>{items.length - 2} kartu</span>
      </p>
    </div>
  );
}

function Lightbox({
  open,
  pos,
  total,
  onClose,
  onStep,
}: {
  open: Open;
  pos: number;
  total: number;
  onClose: () => void;
  onStep: (dir: number) => void;
}) {
  const { p, idx, rect } = open;
  const closeRef = useRef<HTMLButtonElement>(null);
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const mobile = vw < 768;
  let W = Math.min(vw - 32, 960);
  let H = W / RATIO;
  const maxH = vh - (mobile ? 330 : 250);
  if (H > maxH) {
    H = maxH;
    W = H * RATIO;
  }
  const left = (vw - W) / 2;
  const top = Math.max(20, (vh - H - (mobile ? 290 : 170)) / 2);
  const from = { left: rect.left, top: rect.top, width: rect.width, height: rect.height, borderRadius: 6 };

  const stepRef = useRef(onStep);
  stepRef.current = onStep;
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") stepRef.current(1);
      if (e.key === "ArrowLeft") stepRef.current(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      prev?.focus({ preventScroll: true });
    };
  }, [onClose]);

  const round = "grid size-10 place-items-center rounded-full ring-1 ring-white/20 text-white transition-colors hover:bg-white hover:text-ink";
  return (
    <motion.div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={p.title}>
      <motion.div
        className="absolute inset-0 bg-ink/85 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        onClick={onClose}
      />
      <motion.div
        className="absolute overflow-hidden bg-ink shadow-[0_40px_120px_rgba(35,80,255,0.25)] ring-1 ring-white/10"
        initial={from}
        animate={{ left, top, width: W, height: H, borderRadius: mobile ? 14 : 20 }}
        exit={from}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <AnimatePresence initial={false}>
          <motion.div key={p.title} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
            <Art p={p} />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <motion.div
        className="absolute flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
        style={{ left, top: top + H + 20, width: W }}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0, transition: { delay: 0.3, duration: 0.45, ease: EASE } }}
        exit={{ opacity: 0, transition: { duration: 0.15 } }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={p.title} className="max-w-[54ch]" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
            <p className="font-mono text-[0.66rem] uppercase tracking-[0.08em] text-bolt">
              {num(idx)} · {p.period}
            </p>
            <h2 className="mt-1 font-display text-[clamp(1.5rem,3vw,2.3rem)] uppercase leading-[0.95] text-white">{p.title}</h2>
            <p className="mt-2 text-[0.92rem] leading-relaxed text-fog">{p.description}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {techKeys(p.tech).map((k) => (
                <span key={k} className="flex items-center gap-1.5 rounded-full bg-white/10 py-0.5 pr-2.5 pl-0.5">
                  <ToolTile name={k} className="w-5 rounded-full shadow-none" />
                  <span className="font-mono text-[0.62rem] text-white/80">{tools[k].label}</span>
                </span>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {p.link && (
            <a href={p.link} target="_blank" rel="noreferrer" className="rounded-full bg-signal px-4 py-2.5 font-mono text-[0.68rem] uppercase tracking-[0.06em] text-white transition-colors hover:bg-white hover:text-signal">
              Lihat situs ↗
            </a>
          )}
          {p.repo && (
            <a href={p.repo} target="_blank" rel="noreferrer" className="rounded-full px-4 py-2.5 font-mono text-[0.68rem] uppercase tracking-[0.06em] text-white ring-1 ring-white/25 transition-colors hover:bg-white hover:text-ink">
              GitHub ↗
            </a>
          )}
          <span className="mx-1 font-mono text-[0.66rem] text-white/45">
            {String(pos + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
          <button type="button" onClick={() => onStep(-1)} className={round} aria-label="Proyek sebelumnya">
            ←
          </button>
          <button type="button" onClick={() => onStep(1)} className={round} aria-label="Proyek berikutnya">
            →
          </button>
          <button ref={closeRef} type="button" onClick={onClose} className={`${round} bg-white/10`} aria-label="Tutup">
            ✕
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
