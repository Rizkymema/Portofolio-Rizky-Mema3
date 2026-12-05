"use client";

import dynamic from "next/dynamic";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { profile } from "@/data/portfolio";
import { EASE } from "./Motion";
import { ToolTile } from "./ToolIcon";

const Lanyard = dynamic(() => import("./Lanyard"), { ssr: false });

// Ubin logo yang melayang: posisi (% layar), ukuran (rem), dan kedalaman 0..1.
// Makin dekat (d besar) makin besar, makin buram, dan makin jauh bergerak saat kursor/scroll.
// Sengaja sedikit (7) supaya hero tidak ramai; fokus tetap di foto, nama, dan lanyard.
// Baris atas di y 9% supaya tidak tertutup bar menu (tinggi ±64px).
const FLOAT = [
  { name: "react", x: 12, y: 46, s: 5, d: 0.6 },
  { name: "python", x: 4, y: 63, s: 7, d: 1 },
  { name: "claude", x: 23, y: 69, s: 3.4, d: 0.5 },
  { name: "chatgpt", x: 41, y: 9, s: 3, d: 0.4 },
  { name: "typescript", x: 63, y: 9, s: 3.6, d: 0.5 },
  { name: "laravel", x: 92, y: 46, s: 5, d: 0.9 },
  { name: "gemini", x: 57, y: 70, s: 3, d: 0.45 },
];

function Floater({
  t,
  i,
  mx,
  my,
  scroll,
}: {
  t: (typeof FLOAT)[number];
  i: number;
  mx: MotionValue<number>;
  my: MotionValue<number>;
  scroll: MotionValue<number>;
}) {
  const x = useTransform(mx, (v) => v * t.d * 46);
  const y = useTransform([my, scroll] as MotionValue<number>[], ([v, s]: number[]) => v * t.d * 34 - s * t.d * 260);
  const blur = t.d > 0.85 ? 4 : t.d < 0.25 ? 1 : 0;
  return (
    <motion.div
      className="absolute"
      style={{ left: `${t.x}%`, top: `${t.y}%`, width: `${t.s}rem`, x, y, zIndex: Math.round(t.d * 10) }}
      initial={{ opacity: 0, scale: 0.4, rotate: -12 }}
      animate={{ opacity: t.d < 0.25 ? 0.7 : 1, scale: 1, rotate: 0 }}
      transition={{ duration: 1.3, ease: EASE, delay: 0.6 + i * 0.07 }}
    >
      <div
        className="animate-[float_var(--dur)_ease-in-out_infinite_alternate]"
        style={{ ["--dur" as string]: `${4 + (i % 4) * 1.3}s`, filter: blur ? `blur(${blur}px)` : undefined }}
      >
        <ToolTile name={t.name} className="w-full" />
      </div>
    </motion.div>
  );
}

function Letters({ word, className, delay }: { word: string; className: string; delay: number }) {
  return (
    <span className={`inline-flex overflow-hidden ${className}`} aria-hidden>
      {word.split("").map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ y: "105%" }}
          animate={{ y: 0 }}
          transition={{ duration: 1.1, ease: EASE, delay: delay + i * 0.05 }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  // Tinggi hero disimpan di ref supaya fungsi transform selalu membaca nilai terbaru.
  const heightRef = useRef(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => (heightRef.current = Math.max(1, el.offsetHeight));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Hero menempel (sticky) dan bagian berikutnya (Tentang) naik menutupinya. p: 0 = belum di-scroll, 1 = sudah tertutup penuh.
  // Hero ada di paling atas halaman, jadi p cukup dihitung dari scrollY dibagi tinggi hero.
  const { scrollY } = useScroll();
  const p = useTransform(scrollY, (v) => Math.min(1, Math.max(0, v / heightRef.current)));

  // Seluruh hero mundur seperti kartu yang ditumpuk: mengecil, sudut membulat, dan meredup.
  const stageScale = useTransform(p, [0, 1], [1, 0.9]);
  const stageRadius = useTransform(p, [0, 1], [0, 36]);
  const dim = useTransform(p, [0, 1], [0, 0.72]);

  // Di dalamnya tetap berlapis: latar zoom pelan, nama turun, foto Rizky naik, teks pudar lebih dulu.
  const bgY = useTransform(p, [0, 1], ["0%", "6%"]);
  const bgScale = useTransform(p, [0, 1], [1.02, 1.14]);
  const nameY = useTransform(p, [0, 1], ["0%", "14%"]);
  const personY = useTransform(p, [0, 1], ["0%", "-16%"]);
  const personScale = useTransform(p, [0, 1], [1, 1.08]);
  const textY = useTransform(p, [0, 0.6], ["0%", "-30%"]);
  const textOpacity = useTransform(p, [0, 0.45], [1, 0]);

  // Kartu lanyard 3D dijeda saat hero sudah tertutup penuh, supaya halaman tetap ringan.
  const [covered, setCovered] = useState(false);
  useMotionValueEvent(p, "change", (v) => setCovered(v > 0.995));

  // Posisi kursor (-1..1), dihaluskan dengan pegas.
  const mx = useSpring(0, { stiffness: 50, damping: 18 });
  const my = useSpring(0, { stiffness: 50, damping: 18 });
  const onMove = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const personX = useTransform(mx, (v) => v * -10);

  // Latar dan foto memakai ukuran + posisi yang sama persis supaya selalu sejajar.
  const layer = "absolute inset-0 h-full w-full object-cover object-[52%_35%]";

  return (
    <section
      ref={ref}
      onPointerMove={onMove}
      className="sticky top-0 z-0 h-[100svh] min-h-[560px] overflow-hidden bg-ink"
    >
      {/* Panggung: semua lapisan hero, ikut mengecil dan membulat saat bagian berikutnya menumpuk di atasnya. */}
      <motion.div
        className="absolute inset-0 isolate overflow-hidden will-change-transform"
        style={{
          scale: stageScale,
          borderRadius: stageRadius,
          transformOrigin: "50% 0%",
          // Saat sudah tertutup penuh tidak perlu digambar lagi (logo melayang tetap beranimasi CSS).
          visibility: covered ? "hidden" : "visible",
        }}
      >
      {/* 1. Latar: lorong cahaya (tanpa orang) */}
      <motion.div className="absolute inset-0 -z-30" style={{ y: bgY, scale: bgScale }}>
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.8, ease: EASE }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/hero-bg.jpg" alt="" className={layer} />
        </motion.div>
      </motion.div>
      <div aria-hidden className="absolute inset-0 -z-30 bg-[radial-gradient(70%_60%_at_50%_40%,transparent_40%,rgba(10,10,12,0.6))]" />

      {/* 2. Nama raksasa di BELAKANG foto, ala poster */}
      <motion.h1
        style={{ y: nameY }}
        className="pointer-events-none absolute inset-x-0 top-[30%] -z-20 flex -translate-y-1/2 flex-col items-center px-[3vw] font-display text-[30vw] uppercase leading-[0.85] text-white/95 [text-shadow:0_0_60px_rgba(35,80,255,0.55)] md:top-[27%] md:flex-row md:justify-between md:text-[14vw]"
      >
        <span className="sr-only">{profile.name}</span>
        <Letters word={profile.firstName} delay={0.5} className="" />
        <Letters word={profile.lastName} delay={0.7} className="" />
      </motion.h1>

      {/* 3. Foto Rizky: naik dari bawah saat dibuka, lalu terus naik saat di-scroll */}
      <motion.div className="absolute inset-0 -z-10" style={{ y: personY, scale: personScale, x: personX }}>
        <motion.div
          className="absolute inset-0"
          initial={{ y: "45%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          transition={{ duration: 1.6, ease: EASE, delay: 0.25 }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/hero-person.png" alt="Rizky Mema" className={`${layer} drop-shadow-[0_30px_60px_rgba(0,0,20,0.6)]`} />
        </motion.div>
      </motion.div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-ink via-ink/70 to-transparent" />

      {/* 4. Logo alat yang melayang */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-10 hidden md:block">
        {FLOAT.map((t, i) => (
          <Floater key={t.name} t={t} i={i} mx={mx} my={my} scroll={p} />
        ))}
      </div>
      {/* Versi HP: lebih sedikit, di tepi */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-10 md:hidden">
        {/* Tanpa ChatGPT (kiri atas) supaya tidak berdesakan dengan tombol menu di HP. */}
        {FLOAT.filter((t) => t.name !== "chatgpt").map((t, i) => (
          <Floater key={t.name} t={{ ...t, s: t.s * 0.62, x: t.x < 50 ? Math.min(t.x, 8) : Math.max(t.x, 78) }} i={i} mx={mx} my={my} scroll={p} />
        ))}
      </div>

      {/* 5. Kartu lanyard 3D, digantung di sisi kanan */}
      {/* Kartu tetap di tengah kanvasnya; kanvasnya yang digeser ke kanan supaya tidak menutupi wajah. */}
      <div className="absolute inset-y-0 left-0 z-30 w-full md:left-[31%]" aria-hidden>
        <Lanyard paused={covered} />
      </div>

      {/* 6. Perkenalan */}
      <motion.div style={{ y: textY, opacity: textOpacity }} className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-4 pb-6 md:px-8 md:pb-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, ease: EASE, delay: 0.9 }}
          >
            <p className="script text-[clamp(2.2rem,3.6vw,3.4rem)] leading-none text-bolt">Hello, I&apos;m Rizky</p>
            <p className="mt-2 font-display text-[clamp(1.6rem,2.6vw,2.4rem)] uppercase leading-none text-paper">
              {profile.role} <span className="text-bolt">/</span> {profile.secondRole}
            </p>
          </motion.div>

          <motion.div
            className="flex max-w-[26rem] flex-col gap-4 md:items-end md:text-right"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: EASE, delay: 1 }}
          >
            <p className="text-[1.02rem] leading-snug text-paper md:text-[1.2rem]">{profile.heroIntro}</p>
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-[10px] bg-white p-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/img/logo/unsrat.png" alt="Logo UNSRAT" className="h-full w-full object-contain" />
              </span>
              <p className="text-left font-mono text-[0.66rem] uppercase leading-[1.4] tracking-[0.06em] text-paper">
                {profile.location}
                <br />
                <span className="text-bolt">{profile.status}</span>
              </p>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* 7. Peredup: makin gelap saat bagian berikutnya menumpuk, supaya fokus pindah ke sana. */}
      <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-40 bg-ink" style={{ opacity: dim }} />
      </motion.div>
    </section>
  );
}
