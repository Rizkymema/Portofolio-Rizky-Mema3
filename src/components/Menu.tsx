"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { nav, profile, socials } from "@/data/portfolio";
import { ArrowUpRight } from "./Icons";
import { EASE, RollText } from "./Motion";

// Garis fokus global berwarna biru (tak terlihat di atas bar gelap / panel biru), jadi dipaksa putih.
// Perlu "!" karena aturan :focus-visible global berada di luar layer Tailwind.
const focus = "focus-visible:outline-white!";

const liveSocials = socials.filter((s) => s.href);

type LenisLike = { start: () => void; stop: () => void };
const getLenis = () => (window as unknown as { __lenis?: LenisLike }).__lenis;

// Tautan di kiri/kanan avatar. "Tentang" pindah sisi: kanan di HP, kiri mulai md.
const sideLinks = (items: { href: string; show: string }[]) =>
  items.flatMap(({ href, show }) => {
    const item = nav.find((n) => n.href === href);
    return item ? [{ ...item, show }] : [];
  });
const leftLinks = sideLinks([
  { href: "#tentang", show: "" },
  { href: "#karya", show: "hidden md:block" },
]);
const rightLinks = sideLinks([
  { href: "#karya", show: "md:hidden" },
  { href: "#keahlian", show: "hidden md:block" },
  { href: "#pengalaman", show: "hidden md:block" },
]);

/** Bagian yang sedang dibaca, untuk penanda aktif di bar dan panel. */
function useActiveSection() {
  const [active, setActive] = useState(nav[0]?.href ?? "#beranda");
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      // Ambil bagian TERAKHIR yang atasnya sudah melewati garis 40% layar:
      // #beranda membungkus hero + #karya, jadi "yang pertama cocok" akan salah.
      const line = window.innerHeight * 0.4;
      let current = nav[0]?.href ?? "#beranda";
      for (const item of nav) {
        const el = document.querySelector(item.href);
        if (el && el.getBoundingClientRect().top <= line) current = item.href;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return active;
}

export default function Menu() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection();
  const reduce = useReducedMotion();
  const headerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = () => {
    // Lenis dijalankan lagi SEBELUM SmoothScroll menangani klik tautan #bagian;
    // selama Lenis berhenti, scrollTo-nya diabaikan.
    getLenis()?.start();
    setOpen(false);
  };
  const closeIfOpen = () => {
    if (open) close();
  };
  const onPanelClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest("a")) close();
  };

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const header = headerRef.current;
    const panel = panelRef.current;
    // Ada dua tombol menu (HP di kiri, desktop di kanan); pakai yang sedang tampil.
    const toggle = () =>
      Array.from(header?.querySelectorAll<HTMLElement>("[data-menu-toggle]") ?? []).find(
        (b) => b.getClientRects().length > 0,
      );

    // Kunci scroll halaman. Lebar scrollbar yang hilang diganti padding (halaman) dan
    // jarak kanan (bar) supaya isi dan avatar tidak bergeser saat menu dibuka.
    const gutter = window.innerWidth - html.clientWidth;
    const prev = { overflow: html.style.overflow, paddingRight: html.style.paddingRight };
    html.style.overflow = "hidden";
    if (gutter > 0) {
      html.style.paddingRight = `${gutter}px`;
      if (header) header.style.right = `${gutter}px`;
    }
    getLenis()?.stop();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      // Fokus berputar di antara tombol menu dan isi panel.
      const items = [toggle(), ...panel.querySelectorAll<HTMLElement>("a[href], button")].filter(
        (el): el is HTMLElement => !!el,
      );
      const i = items.indexOf(document.activeElement as HTMLElement);
      if (i === -1) return;
      e.preventDefault();
      items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length]?.focus();
    };
    window.addEventListener("keydown", onKey);
    panel?.querySelector<HTMLElement>("a[href]")?.focus({ preventScroll: true });

    return () => {
      window.removeEventListener("keydown", onKey);
      html.style.overflow = prev.overflow;
      html.style.paddingRight = prev.paddingRight;
      if (header) header.style.right = "";
      getLenis()?.start();
      toggle()?.focus({ preventScroll: true });
    };
  }, [open]);

  const menuButton = (display: string) => (
    <button
      type="button"
      data-menu-toggle
      onClick={() => setOpen((o) => !o)}
      aria-expanded={open}
      aria-controls="menu-panel"
      aria-label="Menu"
      className={`size-10 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
        open ? "bg-white text-ink" : "bg-white/[0.08] text-white hover:bg-white/15"
      } ${focus} ${display}`}
    >
      <Burger open={open} />
    </button>
  );

  const barLink = (l: { href: string; label: string; show: string }) => {
    const current = l.href === active;
    return (
      <li key={l.href} className={l.show}>
        <a
          href={l.href}
          onClick={closeIfOpen}
          aria-current={current ? "location" : undefined}
          className={`relative block whitespace-nowrap py-2 font-tall text-[1.05rem] leading-none uppercase tracking-[0.04em] transition-colors duration-300 after:absolute after:bottom-0.5 after:left-0 after:h-[2px] after:w-full after:origin-left after:rounded-full after:bg-bolt after:transition-transform after:duration-500 ${
            current ? "text-white after:scale-x-100" : "text-white/65 after:scale-x-0 hover:text-white"
          } ${focus}`}
        >
          {l.label}
        </a>
      </li>
    );
  };

  return (
    <>
      <motion.header
        ref={headerRef}
        className="fixed inset-x-0 top-0 z-50 h-16 text-white"
        initial={{ y: -110 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.9, delay: 0.15, ease: EASE }}
      >
        <div aria-hidden className="absolute inset-0 border-b border-white/10 bg-ink/75 backdrop-blur-md" />
        <Cross className="left-4" />
        <Cross className="right-4" />

        <div className="relative flex h-full items-center gap-2 px-4 md:px-6">
          {menuButton("flex md:hidden")}

          <div className="hidden items-center gap-2 md:flex">
            <a
              href={`mailto:${profile.email}`}
              className={`inline-flex items-center gap-2.5 rounded-full bg-white px-4 py-2 text-[0.82rem] font-medium text-ink transition-colors duration-300 hover:bg-mist ${focus}`}
            >
              Ayo ngobrol
              <span aria-hidden className="relative flex size-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-signal opacity-75 motion-reduce:hidden" />
                <span className="relative size-2 rounded-full bg-signal" />
              </span>
            </a>
            {liveSocials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                className={`flex size-8 items-center justify-center rounded-full bg-white/[0.08] text-white transition-colors duration-300 hover:bg-white hover:text-ink ${focus}`}
              >
                <SocialIcon label={s.label} />
              </a>
            ))}
          </div>

          {/* Tengah: avatar tepat di tengah layar, tautan menggantung di kiri-kanannya. */}
          <nav aria-label="Navigasi utama" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="relative">
              <ul className="absolute top-1/2 right-full mr-4 flex -translate-y-1/2 items-center gap-4 md:mr-5 md:gap-5">
                {leftLinks.map(barLink)}
              </ul>
              <a
                href="#beranda"
                onClick={closeIfOpen}
                aria-label="Ke beranda"
                className={`group relative block size-11 rounded-full focus-visible:outline-offset-8! ${focus}`}
              >
                <motion.span
                  aria-hidden
                  className="pointer-events-none absolute -inset-1.5 rounded-full border-2 border-dotted border-bolt"
                  initial={{ rotate: 0 }}
                  animate={reduce ? undefined : { rotate: 360 }}
                  transition={{ duration: 18, ease: "linear", repeat: Infinity }}
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/img/logo-sticker.png"
                  alt=""
                  className="size-11 rounded-full bg-signal object-cover transition-transform duration-500 ease-out-expo group-hover:scale-[1.06]"
                />
              </a>
              <ul className="absolute top-1/2 left-full ml-4 flex -translate-y-1/2 items-center gap-4 md:ml-5 md:gap-5">
                {rightLinks.map(barLink)}
              </ul>
            </div>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            {/* Baru muncul di lg: di 768px pil ini menabrak "Pengalaman". */}
            <Link
              href="/proyek"
              className={`hidden items-center gap-1.5 rounded-full px-4 py-2 text-[0.82rem] font-medium text-white ring-1 ring-white/20 transition-colors duration-300 hover:bg-white hover:text-ink lg:inline-flex ${focus}`}
            >
              Semua proyek
              <ArrowUpRight width={14} height={14} />
            </Link>
            <a
              href={`mailto:${profile.email}`}
              aria-label="Kirim email"
              className={`flex size-10 items-center justify-center rounded-full bg-signal text-white transition-colors duration-300 hover:bg-signal-deep md:hidden ${focus}`}
            >
              <MailIcon />
            </a>
            {menuButton("hidden md:flex")}
          </div>
        </div>

      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            key="backdrop"
            aria-hidden
            className="fixed inset-0 z-40 bg-ink/50"
            onClick={() => setOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          />
        )}
        {open && (
          <motion.div
            key="panel"
            id="menu-panel"
            ref={panelRef}
            // Biar roda mouse menggulir panel ini, bukan ditahan Lenis yang sedang berhenti.
            data-lenis-prevent
            onClick={onPanelClick}
            className="fixed inset-x-0 top-16 z-40 max-h-[calc(100svh-4rem)] overflow-y-auto overscroll-contain rounded-b-[28px] bg-signal text-white shadow-[0_30px_60px_rgba(0,0,0,0.35)]"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <div className="grid gap-10 px-5 pt-8 pb-10 md:grid-cols-[minmax(0,1fr)_minmax(0,21rem)] md:gap-12 md:px-8 md:pt-10 md:pb-12">
              <nav aria-label="Semua bagian">
                <ul>
                  {nav.map((item, i) => {
                    const current = item.href === active;
                    return (
                      <motion.li
                        key={item.href}
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: EASE, delay: 0.06 + i * 0.04 }}
                      >
                        <a
                          href={item.href}
                          aria-current={current ? "location" : undefined}
                          className={`roll-group flex items-baseline gap-4 py-1 font-display text-[clamp(2.4rem,6vw,4.6rem)] leading-[0.95] uppercase md:gap-6 ${focus}`}
                        >
                          <span aria-hidden className="w-6 shrink-0 font-mono text-xs tracking-normal text-white/60">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <RollText text={item.label} />
                          {current && (
                            <span aria-hidden className="size-2.5 shrink-0 self-center rounded-full bg-white md:size-3" />
                          )}
                        </a>
                      </motion.li>
                    );
                  })}
                </ul>
              </nav>

              <motion.div
                className="self-start rounded-[22px] bg-ink p-5 text-paper md:p-6"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
              >
                <div className="flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/img/logo-sticker.png"
                    alt=""
                    className="size-16 shrink-0 -rotate-3 rounded-[12px] bg-signal object-cover"
                  />
                  <div className="min-w-0">
                    <p className="font-display text-[1.7rem] leading-none uppercase">{profile.name}</p>
                    <p className="mt-2 flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.06em] text-bolt">
                      <span aria-hidden className="size-1.5 shrink-0 animate-pulse rounded-full bg-bolt" />
                      {profile.status}
                    </p>
                  </div>
                </div>

                <a
                  href={`mailto:${profile.email}`}
                  className={`mt-6 block break-all border-b border-white/15 pb-3 text-[0.95rem] text-paper transition-colors duration-300 hover:text-bolt ${focus}`}
                >
                  {profile.email}
                </a>

                <div className="mt-5 flex flex-wrap gap-2">
                  <a
                    href={profile.cvUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex items-center gap-1.5 rounded-full bg-signal px-4 py-2 text-[0.82rem] font-medium text-white transition-colors duration-300 hover:bg-white hover:text-ink ${focus}`}
                  >
                    Unduh CV
                    <ArrowUpRight width={14} height={14} />
                  </a>
                  <Link
                    href="/proyek"
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[0.82rem] font-medium text-white ring-1 ring-white/20 transition-colors duration-300 hover:bg-white hover:text-ink ${focus}`}
                  >
                    Semua proyek
                    <ArrowUpRight width={14} height={14} />
                  </Link>
                </div>

                {liveSocials.length > 0 && (
                  <div className="mt-5 flex gap-2">
                    {liveSocials.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={s.label}
                        className={`flex size-9 items-center justify-center rounded-full bg-white/[0.08] text-white transition-colors duration-300 hover:bg-white hover:text-ink ${focus}`}
                      >
                        <SocialIcon label={s.label} />
                      </a>
                    ))}
                  </div>
                )}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Tanda "+" kecil yang duduk tepat di garis bawah bar (anggukan ke kertas cetak biru). */
function Cross({ className }: { className: string }) {
  return (
    <span aria-hidden className={`pointer-events-none absolute -bottom-1 size-[9px] ${className}`}>
      <span className="absolute inset-x-0 top-1 h-px bg-white/40" />
      <span className="absolute inset-y-0 left-1 w-px bg-white/40" />
    </span>
  );
}

/** Tiga garis yang berubah jadi "✕" saat menu terbuka. */
function Burger({ open }: { open: boolean }) {
  const line =
    "absolute left-0 top-1/2 -mt-[0.75px] h-[1.5px] w-full rounded-full bg-current transition-all duration-300 ease-out-expo";
  return (
    <span aria-hidden className="relative block h-3.5 w-4">
      <span className={`${line} ${open ? "rotate-45" : "-translate-y-[5px]"}`} />
      <span className={`${line} ${open ? "opacity-0" : ""}`} />
      <span className={`${line} ${open ? "-rotate-45" : "translate-y-[5px]"}`} />
    </span>
  );
}

function MailIcon() {
  return (
    <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

function SocialIcon({ label }: { label: string }) {
  switch (label.toLowerCase()) {
    case "github":
      return (
        <svg width={16} height={16} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
          <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
        </svg>
      );
    case "instagram":
      return (
        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case "tiktok":
      return (
        <svg width={16} height={16} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" />
        </svg>
      );
    case "facebook":
      return (
        <svg width={16} height={16} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M13.5 21v-7.5H16l.5-3.5h-3V8.1c0-1 .3-1.7 1.7-1.7h1.8V3.2c-.3 0-1.4-.2-2.6-.2-2.6 0-4.4 1.6-4.4 4.5V10H7.5v3.5H10V21h3.5Z" />
        </svg>
      );
    default:
      return <ArrowUpRight width={15} height={15} />;
  }
}
