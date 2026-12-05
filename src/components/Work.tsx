"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { profile, projects, type Project } from "@/data/portfolio";
import { techKeys, tools } from "@/data/tools";
import Globe, { type GlobeHandle } from "./Globe";
import { ArrowUpRight } from "./Icons";
import { EASE, RollText } from "./Motion";
import { ToolTile } from "./ToolIcon";

const AI_TECH = ["OpenAI API", "Claude API", "TensorFlow", "YOLOv8", "PyTorch", "Keras", "LangChain"];
const kind = (p: Project) => (p.tech.some((t) => AI_TECH.includes(t)) || /\bAI\b/.test(p.title) ? "AI & ML" : "Web");
/** Versi kecil sebuah gambar di public/img/kecil (dibuat sekali dengan skrip). */
const thumb = (src: string) => src.replace("/img/", "/img/kecil/");
const N = projects.length;

/**
 * Proyek pilihan sebagai bola kartu 3D: gambar proyek tersebar di permukaan bola yang berputar pelan,
 * bisa diseret untuk memutar, dan kartu yang diklik membuka panel detail.
 *
 * Panggungnya tersemat (sticky) selama digulir: awalnya dua kata judul mengapit bola kecil,
 * lalu semakin digulir kata-katanya naik menjadi judul di atas dan bolanya membesar serta melebar
 * menjadi elips yang mengisi sisi kiri dan kanan layar.
 * Menggulir balik memutar urutannya mundur. Semua posisi dihitung di CSS (.karya-*) dari satu angka `--p`.
 */
export default function Work() {
  const globe = useRef<GlobeHandle>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const reduce = useReducedMotion();

  // Masuk: selama panggung naik ke layar. Semat: selama panggung menempel di layar.
  const { scrollYProgress: enter } = useScroll({ target: trackRef, offset: ["start end", "start start"] });
  const { scrollYProgress: pinned } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const pin = useSpring(pinned, { stiffness: 170, damping: 30, mass: 0.5 });
  // 0 → 1 di 85% pertama, sisanya diam supaya bola yang sudah besar sempat dijelajahi.
  const prog = useTransform(pin, [0, 0.85], [0, 1]);
  // Kata judul masuk dari luar ke posisinya di samping bola, jadi tidak pernah menimpa kartu.
  const leftX = useTransform(enter, [0.2, 0.9], ["-7vw", "0vw"]);
  const rightX = useTransform(enter, [0.2, 0.9], ["7vw", "0vw"]);
  const wordOpacity = useTransform(enter, [0.2, 0.7], [0, 1]);
  const globeIn = useTransform(enter, [0.1, 0.9], [0.84, 1]);
  const globeOpacity = useTransform(enter, [0.1, 0.6], [0, 1]);

  const openCard = (i: number) => {
    lastFocus.current = document.activeElement as HTMLElement | null;
    globe.current?.focus(i);
    setOpen(i);
  };
  const close = () => {
    setOpen(null);
    lastFocus.current?.focus({ preventScroll: true });
  };
  const step = (d: number) => {
    if (open === null) return;
    const next = (open + d + N) % N;
    globe.current?.focus(next);
    setOpen(next);
  };

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const p = open !== null ? projects[open] : null;

  return (
    <section id="karya" className="sheet sheet-dark relative z-10 overflow-clip bg-ink pb-7 md:pb-12">
      {/* Lintasan gulir: panggung di dalamnya menempel selama sisa tingginya digulir */}
      <div ref={trackRef} className={reduce ? "relative" : "relative h-[200svh]"}>
        <motion.div className="karya-stage sticky top-0 h-[100svh] overflow-clip" style={{ ["--p" as string]: reduce ? 1 : prog }}>
          <p className="absolute inset-x-0 top-[4.9rem] text-center font-mono text-xs uppercase tracking-[0.08em] text-bolt">(02) Karya</p>
          <h2 className="sr-only">Proyek pilihan</h2>

          {/* Bola kartu: kecil di awal, lalu membesar dan melebar ke kiri-kanan mengikuti gulir */}
          <div className="karya-globe">
            {/* Cahaya biru lembut di belakang bola, ikut membesar dan melebar */}
            <div aria-hidden className="karya-glow" />
            <motion.div className="absolute inset-0" style={{ scale: globeIn, opacity: globeOpacity }}>
              <Globe
                ref={globe}
                count={N}
                fill={0.4}
                backOpacity={0.14}
                autoSpeed={0.14}
                paused={open !== null}
                label="Bola proyek, seret untuk memutar"
                className="absolute inset-0 cursor-grab active:cursor-grabbing"
                renderItem={(i) => {
                  const pr = projects[i];
                  const tall = !pr.shot && i % 3 === 1; // sebagian sampul tampil potret supaya bolanya tidak seragam
                  return (
                    <button
                      type="button"
                      onClick={() => openCard(i)}
                      aria-label={`Buka ${pr.title}`}
                      className="block overflow-hidden rounded-[6px] bg-[#1b1e27] p-[2px] shadow-[0_12px_30px_rgba(0,0,0,0.5)] ring-1 ring-white/40 outline-none transition-transform duration-500 ease-out-expo hover:scale-[1.16] focus-visible:ring-2 focus-visible:ring-bolt"
                      style={{ width: `calc(var(--globe-r) * ${tall ? 0.36 : 0.5})`, aspectRatio: tall ? "3 / 4" : "16 / 10" }}
                    >
                      {/* Versi kecil (480px) supaya bola ringan; gambar penuh baru dimuat di panel detail. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={thumb(pr.shot ?? pr.image ?? "")}
                        alt=""
                        draggable={false}
                        decoding="async"
                        className={`h-full w-full rounded-[4px] object-cover ${pr.shot ? "object-top" : ""}`}
                      />
                    </button>
                  );
                }}
              />
            </motion.div>
          </div>

          {/* Dua kata judul: mengapit bola di awal, naik menjadi judul di akhir */}
          <div aria-hidden className="karya-word karya-word-l font-display uppercase text-paper">
            <motion.span className="block" style={{ x: leftX, opacity: wordOpacity }}>
              Proyek
            </motion.span>
          </div>
          <div aria-hidden className="karya-word karya-word-r font-display uppercase text-paper">
            <motion.span className="block" style={{ x: rightX, opacity: wordOpacity }}>
              Pilihan
            </motion.span>
          </div>

          {/* Pintu ke papan semua proyek */}
          <div className="absolute inset-x-0 bottom-6 flex justify-center px-4">
            <Link
              href="/proyek"
              className="roll-group group inline-flex items-center gap-2 rounded-full border border-white/20 bg-ink/60 py-2 pr-2 pl-4 font-mono text-[0.7rem] uppercase tracking-[0.08em] text-paper backdrop-blur-sm transition-colors duration-300 hover:border-signal hover:bg-signal"
            >
              <RollText text={`Lihat semua · ${N} dari ${profile.totalProjects}`} />
              <span className="grid size-6 place-items-center rounded-full bg-signal text-white transition-colors group-hover:bg-white group-hover:text-signal">
                <ArrowUpRight width={13} height={13} />
              </span>
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Panel detail proyek */}
      <AnimatePresence>
        {p && open !== null && (
          <>
            <motion.button
              key="tirai"
              type="button"
              aria-label="Tutup detail"
              onClick={close}
              className="fixed inset-0 z-[60] cursor-default bg-ink/75 backdrop-blur-[3px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            />
            <motion.div
              key="panel"
              role="dialog"
              aria-label={p.title}
              className="fixed top-1/2 left-1/2 z-[61] grid max-h-[calc(100svh-2rem)] w-[min(92vw,900px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[18px] bg-white text-ink shadow-[0_40px_120px_rgba(0,0,30,0.6)] md:grid-cols-2 md:overflow-hidden"
              initial={{ opacity: 0, scale: 0.9, y: 28 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              <div className="relative aspect-[16/10] bg-ink md:aspect-auto md:min-h-[340px]">
                <AnimatePresence initial={false}>
                  <motion.img
                    key={p.title}
                    src={p.shot ?? p.image}
                    alt={`Tampilan ${p.title}`}
                    className={`absolute inset-0 h-full w-full object-cover ${p.shot ? "object-top" : ""}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                  />
                </AnimatePresence>
              </div>
              <div className="flex flex-col p-6 md:p-8">
                <p className="font-mono text-[0.66rem] uppercase tracking-[0.08em] text-signal-deep">
                  {kind(p)} · {p.period}
                </p>
                <h3 className="mt-2 font-display text-[clamp(1.6rem,2.6vw,2.3rem)] uppercase leading-[0.95]">{p.title}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-graphite">{p.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {techKeys(p.tech).map((k) => (
                    <span key={k} className="flex items-center gap-1.5 rounded-full bg-ink/[0.06] py-0.5 pr-2.5 pl-0.5">
                      <ToolTile name={k} className="w-5 rounded-full shadow-none" />
                      <span className="font-mono text-[0.62rem] text-graphite">{tools[k].label}</span>
                    </span>
                  ))}
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-2 md:mt-auto md:pt-6">
                  {p.link && (
                    <a
                      href={p.link}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full bg-signal px-4 py-2.5 font-mono text-[0.68rem] uppercase tracking-[0.06em] text-white transition-colors hover:bg-ink"
                    >
                      Lihat situs ↗
                    </a>
                  )}
                  {p.repo && (
                    <a
                      href={p.repo}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full px-4 py-2.5 font-mono text-[0.68rem] uppercase tracking-[0.06em] ring-1 ring-ink/25 transition-colors hover:bg-ink hover:text-white"
                    >
                      GitHub ↗
                    </a>
                  )}
                  <span className="ml-auto flex items-center gap-1.5">
                    <span className="mr-1 font-mono text-[0.64rem] text-ash">
                      {String(open + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}
                    </span>
                    <button type="button" onClick={() => step(-1)} aria-label="Proyek sebelumnya" className="grid size-9 place-items-center rounded-full ring-1 ring-ink/20 transition-colors hover:bg-ink hover:text-white">
                      ←
                    </button>
                    <button type="button" onClick={() => step(1)} aria-label="Proyek berikutnya" className="grid size-9 place-items-center rounded-full ring-1 ring-ink/20 transition-colors hover:bg-ink hover:text-white">
                      →
                    </button>
                    <button type="button" onClick={close} autoFocus aria-label="Tutup" className="grid size-9 place-items-center rounded-full bg-ink text-white transition-colors hover:bg-signal">
                      ✕
                    </button>
                  </span>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}
