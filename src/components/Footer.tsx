"use client";

import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { nav, profile, socials } from "@/data/portfolio";
import { ArrowUpRight } from "./Icons";
import { EASE, RollText } from "./Motion";

// Footer berupa blok biru ala poster (satu-satunya blok biru penuh di halaman): semua teks kecil putih.
// Garis fokus bawaan berwarna biru (aturan global di luar layer Tailwind), jadi di sini dipaksa putih dengan "!".
const focus = "focus-visible:outline-white!";
const link = `roll-group inline-block py-1 ${focus}`;

function Col({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col justify-between border-b border-white/25 px-5 py-6 md:min-h-[12.5rem] md:border-r md:border-b-0 md:px-8 md:last:border-r-0">
      <div className="flex items-center justify-between">
        <h2 className="font-mono text-xs uppercase tracking-[0.08em]">{title}</h2>
        <span aria-hidden className="size-2 bg-white" />
      </div>
      <div className="mt-6 text-[0.95rem] leading-relaxed md:mt-10">{children}</div>
    </div>
  );
}

export default function Footer() {
  const links = socials.filter((s) => s.href);
  const edgeRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLParagraphElement>(null);
  const [shown, setShown] = useState(false);
  const { scrollY } = useScroll();

  // Di layar md ke atas footer "sticky" di dasar layar dan tertutup konten utama sejak awal,
  // jadi whileInView akan langsung menyala tanpa terlihat. Animasi dipicu sendiri: saat bagian atas
  // nama raksasa sudah lewat dari tepi bawah konten utama (penanda edgeRef) dan berada di layar.
  const check = useCallback(() => {
    const mark = markRef.current;
    const edge = edgeRef.current;
    if (shown || !mark || !edge) return;
    const r = mark.getBoundingClientRect();
    const titik = r.top + r.height * 0.35;
    const tepiAtas = Math.max(edge.getBoundingClientRect().top, 0);
    if (titik > tepiAtas && titik < window.innerHeight) setShown(true);
  }, [shown]);

  useMotionValueEvent(scrollY, "change", check);
  useEffect(() => {
    // Cek sekali setelah tata letak siap (misalnya halaman dimuat ulang di dasar).
    const id = requestAnimationFrame(check);
    return () => cancelAnimationFrame(id);
  }, [check]);

  return (
    <>
      {/* Penanda tak terlihat: posisi asli footer = tepi bawah konten utama. */}
      <div ref={edgeRef} aria-hidden className="h-0" />
      <footer className="relative z-0 bg-signal text-white md:sticky md:bottom-0">
        <div className="grid md:grid-cols-2 md:border-b md:border-white/25">
          <Col title="Peta situs">
            <ul className="grid grid-cols-2 gap-x-6">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className={link}>
                    <RollText text={n.label} />
                  </a>
                </li>
              ))}
            </ul>
          </Col>
          <Col title="Detail">
            <ul>
              <li>
                <a href={`mailto:${profile.email}`} className={link}>
                  <RollText text={profile.email} />
                </a>
              </li>
              <li>{profile.location}</li>
              <li>{profile.status}</li>
              <li>
                <a href={profile.cvUrl} target="_blank" rel="noreferrer" className={link}>
                  <RollText text="Unduh CV" />
                </a>
              </li>
              {/* Tautan sosial yang sudah diisi (kolom "Sosial" terpisah dihapus karena isinya baru sedikit). */}
              {links.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer" className={link}>
                    <RollText text={`${s.label} ↗`} />
                  </a>
                </li>
              ))}
            </ul>
            {/* Ajakan utama: pil putih dengan teks biru (kontras 5,7:1). */}
            <a
              href={`mailto:${profile.email}`}
              className={`roll-group group mt-6 inline-flex items-center gap-2.5 rounded-full bg-white px-5 py-3 font-mono text-xs uppercase tracking-[0.08em] text-signal transition-colors duration-300 hover:bg-ink hover:text-white ${focus}`}
            >
              <RollText text="Kirim email" />
              <ArrowUpRight
                width={16}
                height={16}
                className="transition-transform duration-500 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>
          </Col>
        </div>

        {/* Penutup: aksen tulisan sambung + nama (ukuran sedang, rata kiri) dan tombol kembali ke atas di kanan. */}
        <div className="flex flex-wrap items-end justify-between gap-6 px-5 pt-10 pb-8 md:px-8 md:pt-14 md:pb-10">
          <div>
            <motion.p
              className="script text-[clamp(2rem,3.4vw,3.2rem)] leading-none"
              initial={{ opacity: 0, y: 24 }}
              animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
              transition={{ duration: 1, ease: EASE }}
            >
              Ayo bekerja sama
            </motion.p>
            {/* leading 0.9 supaya huruf kapital Anton yang tinggi tidak terpotong overflow-hidden. */}
            <p
              ref={markRef}
              aria-hidden
              className="mt-2 flex overflow-hidden font-display text-[clamp(3.4rem,9.5vw,10.5rem)] uppercase leading-[0.9] whitespace-nowrap"
            >
              {profile.name.split("").map((ch, i) => (
                <motion.span
                  key={i}
                  className="inline-block"
                  initial={{ y: "100%" }}
                  animate={{ y: shown ? "0%" : "100%" }}
                  transition={{ duration: 1.1, delay: i * 0.04, ease: EASE }}
                >
                  {ch === " " ? " " : ch}
                </motion.span>
              ))}
            </p>
          </div>
          <a href="#beranda" className={`group mb-2 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.08em] ${focus}`}>
            Kembali ke atas
            <span className="grid size-14 place-items-center rounded-full bg-white text-signal transition-transform duration-500 ease-out-expo group-hover:-translate-y-1 md:size-16">
              <ArrowUpRight width={20} height={20} className="-rotate-45" />
            </span>
          </a>
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-white/25 px-5 py-5 font-mono text-[0.68rem] uppercase tracking-[0.06em] md:grid-cols-4 md:px-8">
          <span>©{new Date().getFullYear()} {profile.name}</span>
          <span>{profile.role}</span>
          <span>{profile.status}</span>
          <span className="md:text-right">Dibangun dengan Next.js</span>
        </div>
      </footer>
    </>
  );
}
