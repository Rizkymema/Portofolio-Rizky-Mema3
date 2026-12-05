"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { useRef, useState, type PointerEvent } from "react";
import { certificates, profile } from "@/data/portfolio";
import { ArrowUpRight } from "./Icons";
import { EASE, Reveal } from "./Motion";
import SectionHeading from "./SectionHeading";

type Cert = (typeof certificates)[number];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];
const yearOf = (c: Cert) => Number(c.date.match(/\d{4}/)?.[0] ?? 0);
const monthOf = (c: Cert) => MONTHS.indexOf(c.date.split(" ")[0]); // -1 bila hanya tahun

// Dikelompokkan per tahun (terbaru dulu), di dalam tahun urut bulan terbaru.
const GROUPS = Array.from(new Set(certificates.map(yearOf)))
  .sort((a, b) => b - a)
  .map((y) => ({ y, items: certificates.filter((c) => yearOf(c) === y).sort((a, b) => monthOf(b) - monthOf(a)) }));

const AWARDS = certificates.filter((c) => c.category === "Penghargaan" || c.category === "Kompetisi").length;
const INITIALS = profile.name
  .split(" ")
  .map((w) => w[0])
  .join(".");
const COLS = "md:grid-cols-[5.5rem_minmax(0,2.3fr)_minmax(0,1fr)_minmax(0,0.9fr)]";

/** Kartu kecil yang mengikuti kursor: gambar sertifikat asli bila ada, selain itu kartu tipografi. */
function Card({ c }: { c: Cert }) {
  return (
    <div className="w-[230px] -rotate-3 bg-white p-3.5 text-ink shadow-[0_24px_50px_rgba(0,0,40,0.4)]">
      <div className="flex items-baseline justify-between">
        <span className="font-display text-[1.5rem] leading-none">{INITIALS}.</span>
        <span className="font-mono text-[0.58rem] text-ash">{c.date}</span>
      </div>
      {c.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={c.image} alt="" className="mt-3 aspect-[1980/1530] w-full object-cover" />
      ) : (
        <div className="halftone relative mt-3 grid aspect-[16/9] place-items-center overflow-hidden bg-signal">
          <span className="script relative z-10 text-[2rem] leading-none text-white">Sertifikat</span>
        </div>
      )}
      <p className="mt-3 font-mono text-[0.56rem] uppercase tracking-[0.08em] text-signal-deep">
        {c.category} · {c.issuer}
      </p>
      <p className="mt-1 text-[0.82rem] font-medium leading-snug">{c.title}</p>
    </div>
  );
}

/**
 * Sertifikat sebagai tabel per tahun di latar hitam (baris terisi biru saat disorot, seperti baris Keahlian).
 * Menyorot baris memunculkan kartu sertifikat yang mengikuti kursor.
 */
export default function Certificates() {
  const wrap = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<Cert | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28 });
  const sy = useSpring(y, { stiffness: 260, damping: 28 });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !wrap.current) return;
    const r = wrap.current.getBoundingClientRect();
    // Kartu di kanan kursor; di dekat tepi kanan pindah ke kiri supaya tidak terpotong.
    const px = e.clientX - r.left;
    x.set(px + 270 > r.width ? px - 262 : px + 28);
    y.set(e.clientY - r.top - 120);
  };

  return (
    <section id="sertifikat" className="sheet sheet-dark relative z-10 scroll-mt-16 overflow-clip bg-ink pb-16 text-paper md:rounded-b-[48px] md:pb-24">
      <SectionHeading
        className="px-4 pt-16 md:px-8 md:pt-20"
        index="05"
        label="Sertifikat"
        script="Terus belajar"
        title="Sertifikat"
        aside={
          <p>
            {certificates.length} sertifikat sejak 2021: {AWARDS} penghargaan dan kompetisi, sisanya kursus AI dan data serta pelatihan
            kepemimpinan.
          </p>
        }
      />

      <div ref={wrap} className="relative mt-10 px-4 md:mt-14 md:px-8" onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        <div className={`hidden gap-6 border-b border-white/25 pb-3 font-mono text-[0.6rem] uppercase tracking-[0.08em] text-fog md:grid ${COLS}`}>
          <span>Tahun</span>
          <span>Sertifikat</span>
          <span>Penerbit</span>
          <span className="text-right">Kategori</span>
        </div>

        {GROUPS.map((g, gi) => (
          <Reveal key={g.y} y={30} delay={gi * 0.05}>
            <ul className="border-b border-white/25">
              {g.items.map((c, i) => {
                const body = (
                  <>
                    <span className="font-display text-[1.7rem] leading-none text-bolt transition-colors duration-300 group-hover:text-white md:text-[2rem]">{i === 0 ? `'${String(g.y).slice(2)}` : ""}</span>
                    <span className="text-[1.05rem] font-medium leading-snug md:text-[1.12rem]">
                      {c.title}
                      {c.image && <ArrowUpRight className="ml-2 inline size-4 align-[-0.1em]" />}
                    </span>
                    <span className="text-[0.92rem] text-fog transition-colors duration-300 group-hover:text-white">{c.issuer}</span>
                    <span className="font-mono text-[0.66rem] uppercase tracking-[0.06em] text-fog transition-colors duration-300 group-hover:text-white md:text-right">
                      {c.category}
                      <span className="mx-1.5 opacity-50">·</span>
                      {c.date}
                    </span>
                  </>
                );
                const cls = `group grid grid-cols-[3.2rem_minmax(0,1fr)] gap-x-4 gap-y-1 px-1 py-3.5 transition-colors duration-300 hover:bg-signal md:items-baseline md:gap-6 md:px-2 md:py-4 [&>*:nth-child(n+3)]:col-start-2 md:[&>*:nth-child(n+3)]:col-start-auto ${COLS}`;
                return (
                  <li key={c.title} className={i > 0 ? "border-t border-white/10" : ""} onPointerEnter={(e) => e.pointerType === "mouse" && setHover(c)}>
                    {c.image ? (
                      <a href={c.image} target="_blank" rel="noreferrer" className={cls} aria-label={`${c.title}, lihat sertifikat`}>
                        {body}
                      </a>
                    ) : (
                      <div className={cls}>{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Reveal>
        ))}

        {/* Kartu yang mengikuti kursor (hanya mouse) */}
        <motion.div aria-hidden className="pointer-events-none absolute top-0 left-0 z-20 hidden md:block" style={{ x: sx, y: sy }}>
          <AnimatePresence mode="wait">
            {hover && (
              <motion.div
                key={hover.title}
                initial={{ opacity: 0, scale: 0.85, rotate: 4 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.22, ease: EASE }}
              >
                <Card c={hover} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
