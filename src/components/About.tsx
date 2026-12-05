"use client";

import { AnimatePresence, animate, motion, useInView } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { certificates, profile, services } from "@/data/portfolio";
import { ArrowUpRight } from "./Icons";
import { EASE, Reveal, RollText } from "./Motion";
import { ToolTile } from "./ToolIcon";

const toolCount = new Set(services.flatMap((s) => s.icons)).size;
const CITY = profile.location.split(",")[0];

/* ------------------------------------------------------------------ */
/* Potongan kecil                                                       */
/* ------------------------------------------------------------------ */

/** Angka yang menghitung naik saat terlihat (mis. "100+" → 0…100 lalu "+"). Teks non-angka tampil apa adanya. */
function Count({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "-10% 0px" });
  const m = value.match(/^(\d+)(.*)$/);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!m || !seen) return;
    const c = animate(0, Number(m[1]), { duration: 1.4, ease: EASE, onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen]);
  return (
    <span ref={ref} className="tabular-nums">
      {m ? `${n}${m[2]}` : value}
    </span>
  );
}

/** Stiker kecil yang ditempel miring di sekitar gambar adegan. */
function Sticker({ children, className, tone = "ink", i }: { children: ReactNode; className: string; tone?: "ink" | "blue" | "white"; i: number }) {
  const tones = { ink: "bg-ink text-white", blue: "bg-signal text-white", white: "bg-white text-ink ring-1 ring-ink/10" };
  return (
    <motion.span
      className={`absolute z-10 rounded-[10px] px-2.5 py-1.5 font-mono text-[0.6rem] leading-none whitespace-nowrap uppercase tracking-[0.06em] shadow-[0_8px_18px_rgba(10,12,30,0.22)] ${tones[tone]} ${className}`}
      initial={{ opacity: 0, scale: 0.4 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 20, delay: 0.12 + i * 0.07 }}
    >
      {children}
    </motion.span>
  );
}

/** Tumpukan tiga ubin logo untuk adegan. */
function TileStack({ keys }: { keys: [string, string, string] }) {
  return (
    <span className="relative block h-40 w-52">
      <ToolTile name={keys[1]} className="absolute top-6 left-2 w-20 -rotate-12" />
      <ToolTile name={keys[2]} className="absolute top-8 right-2 w-20 rotate-12" />
      <ToolTile name={keys[0]} className="absolute bottom-0 left-1/2 w-28 -translate-x-1/2" />
    </span>
  );
}

// Garis tepi putih ala stiker di sekeliling foto tanpa latar.
const OUTLINE = "drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff) drop-shadow(0 14px 18px rgba(10,12,30,0.25))";

/* ------------------------------------------------------------------ */
/* Isi: empat ikon                                                      */
/* ------------------------------------------------------------------ */

type Item = { id: string; label: string; icon: ReactNode; scene: ReactNode; caption: string; cta: { label: string; href: string; external?: boolean } };

const ITEMS: Item[] = [
  {
    id: "web",
    label: "Web & AI",
    icon: <ToolTile name="claude" className="w-full" />,
    scene: (
      <>
        <TileStack keys={["claude", "chatgpt", "gemini"]} />
        <Sticker i={0} tone="blue" className="-top-1 -left-3 -rotate-6">
          {profile.totalProjects} proyek
        </Sticker>
        <Sticker i={1} tone="white" className="top-3 -right-6 rotate-6">
          Next.js · Python
        </Sticker>
      </>
    ),
    caption: "Saya membangun aplikasi web dan AI dari ujung ke ujung, dari antarmuka sampai server.",
    cta: { label: "Lihat karya", href: "#karya" },
  },
  {
    id: "konten",
    label: "Konten digital",
    icon: <ToolTile name="capcut" className="w-full" />,
    scene: (
      <>
        <TileStack keys={["capcut", "premiere", "photoshop"]} />
        <Sticker i={0} tone="ink" className="-top-1 -left-2 -rotate-6">
          Video
        </Sticker>
        <Sticker i={1} tone="blue" className="top-2 -right-3 rotate-6">
          Desain
        </Sticker>
      </>
    ),
    caption: "Saya juga konten kreator: video, desain, dan publikasi media sosial.",
    cta: { label: "Lihat keahlian", href: "#keahlian" },
  },
  {
    id: "kampus",
    label: profile.degree,
    icon: (
      <span className="grid aspect-square w-full place-items-center rounded-full bg-white shadow-[0_12px_30px_rgba(10,12,30,0.12)] ring-1 ring-ink/5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/logo/unsrat.png" alt="" className="size-[72%] object-contain" />
      </span>
    ),
    scene: (
      <>
        <span className="relative block h-40 w-56">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/img/kecil/wisuda-toga.jpg"
            alt=""
            className="absolute top-0 left-1 h-36 w-28 -rotate-6 border-4 border-white object-cover object-[50%_30%] shadow-[0_12px_24px_rgba(10,12,30,0.25)]"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/logo/unsrat.png" alt="" className="absolute right-1 bottom-0 size-28 rotate-6 rounded-full bg-white p-2 object-contain shadow-[0_12px_24px_rgba(10,12,30,0.2)]" />
        </span>
        <Sticker i={0} tone="blue" className="-top-2 right-0 rotate-6">
          Cum laude
        </Sticker>
        <Sticker i={1} tone="ink" className="bottom-1 -left-3 -rotate-6">
          {profile.educationYears}
        </Sticker>
      </>
    ),
    caption: "Lulus S1 Sistem Informasi UNSRAT tahun 2025 dengan predikat cum laude.",
    cta: { label: "Lihat sertifikat", href: "#sertifikat" },
  },
  {
    id: "rizky",
    label: `Kenalan dengan ${profile.firstName}`,
    icon: (
      <span className="relative block aspect-square w-full">
        <span className="absolute inset-0 rounded-full bg-mist-2" />
        {/* Foto keluar dari atas lingkaran, tapi terpotong rapi mengikuti lengkung bawahnya. */}
        <span className="absolute inset-x-0 bottom-0 h-[125%] overflow-hidden rounded-b-[999px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/rizky-portrait.webp" alt="" className="h-full w-full object-cover object-top" />
        </span>
      </span>
    ),
    scene: (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/rizky-portrait.webp" alt="" className="h-60 w-auto" style={{ filter: OUTLINE }} />
        <Sticker i={0} tone="blue" className="top-6 -left-12 -rotate-6 rounded-br-[3px]">
          Halo!
        </Sticker>
        <Sticker i={1} tone="ink" className="top-36 left-[42%] rotate-6 rounded-bl-[3px] md:top-28 md:left-[78%]">
          {profile.status}
        </Sticker>
        <Sticker i={2} tone="white" className="bottom-8 -left-10 rotate-3">
          {CITY}
        </Sticker>
      </>
    ),
    caption: "Fokus saya pada solusi, bukan sekadar kode. Ada ide? Ayo kita kerjakan.",
    cta: { label: "Unduh CV", href: profile.cvUrl, external: true },
  },
];

/* ------------------------------------------------------------------ */
/* Bagian                                                               */
/* ------------------------------------------------------------------ */

/**
 * Tentang, bergaya "pojok pribadi": sapaan tulisan tangan, empat ikon berlabel pil, dan paragraf perkenalan.
 * Menyorot (atau mengetuk) sebuah ikon mengaburkan yang lain dan memunculkan adegan stiker dengan keterangannya.
 */
export default function About() {
  const [active, setActive] = useState<number | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);

  // Layar sentuh tidak punya "pointer leave": ketukan di luar baris ikon menutup adegan. Esc juga menutup.
  useEffect(() => {
    if (active === null) return;
    const onDown = (e: PointerEvent) => {
      if (!rowRef.current?.contains(e.target as Node)) setActive(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setActive(null);
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [active]);

  const dim = active !== null ? "opacity-30 blur-[6px]" : "";
  const soft = "transition-[filter,opacity] duration-500 ease-out";

  const stats = [
    { v: profile.totalProjects, l: "proyek web & AI" },
    { v: String(certificates.length), l: "sertifikat" },
    { v: String(toolCount), l: "alat & teknologi" },
  ];

  return (
    // z-10 + sudut atas membulat + bayangan ke atas: bagian ini naik menumpuk di atas hero yang menempel.
    <section
      id="tentang"
      className="relative z-10 scroll-mt-16 overflow-x-clip rounded-t-[28px] bg-[#f4f4f6] px-4 pt-14 pb-[5.25rem] text-ink shadow-[0_-40px_80px_rgba(0,0,0,0.55)] md:rounded-t-[48px] md:px-8 md:pt-20 md:pb-32"
    >
      {/* Titik-titik halus di latar, memudar ke tepi */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 [background-image:radial-gradient(circle,rgba(10,10,11,0.16)_1px,transparent_1.4px)] [background-size:22px_22px] [mask-image:radial-gradient(70%_70%_at_50%_45%,#000,transparent)]"
      />

      <div className={`relative text-center ${soft} ${dim}`}>
        <Reveal y={20}>
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-signal-deep">(01) Tentang</p>
        </Reveal>
        <Reveal delay={0.05}>
          <h2 className="mt-4 -rotate-2 font-hand text-[clamp(2.6rem,5vw,4.2rem)] leading-[0.95] font-bold text-graphite">
            Selamat datang
            <br />
            di pojok saya :)
          </h2>
        </Reveal>
      </div>

      {/* Deretan ikon. Adegan diletakkan di wadah baris (bukan di dalam ikon) supaya bisa lebih lebar dari ikonnya. */}
      <div
        ref={rowRef}
        className="relative mx-auto mt-10 max-w-[900px] md:mt-12"
        onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setActive(null);
        }}
      >
        <ul className="grid grid-cols-2 gap-y-8 md:grid-cols-4">
          {ITEMS.map((it, i) => (
            <Reveal as="li" key={it.id} y={30} delay={i * 0.07} className="flex justify-center">
              <button
                type="button"
                // Mouse: cukup disorot. Sentuh & keyboard: ketuk/Enter untuk membuka; menutup lewat ketukan di luar atau Esc.
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                onClick={() => setActive(i)}
                aria-expanded={active === i}
                className={`group flex flex-col items-center gap-4 outline-none ${soft} ${dim}`}
              >
                <span className="block w-24 transition-transform duration-500 ease-out-expo group-hover:-translate-y-1 group-focus-visible:-translate-y-1 md:w-28">
                  {it.icon}
                </span>
                <span className="rounded-full bg-ink/[0.07] px-4 py-2 text-[0.92rem] font-medium whitespace-nowrap text-ink transition-colors duration-300 group-focus-visible:bg-signal group-focus-visible:text-white">
                  {it.label}
                </span>
              </button>
            </Reveal>
          ))}
        </ul>

        <AnimatePresence>
          {active !== null && (
            <motion.div
              key={ITEMS[active].id}
              // Menempel di dasar baris dan tumbuh KE ATAS (menutupi sapaan yang sudah dikaburkan), bukan ke bawah.
              className="absolute -bottom-2 left-1/2 z-20 flex w-[300px] -translate-x-1/2 flex-col items-center text-center md:left-[clamp(160px,var(--x),calc(100%-160px))]"
              style={{ ["--x" as string]: `${(active + 0.5) * 25}%`, transformOrigin: "50% 100%" }}
              initial={{ opacity: 0, scale: 0.8, y: 46 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20, transition: { duration: 0.18 } }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <div className="relative grid place-items-center">{ITEMS[active].scene}</div>
              <p className="mt-4 -rotate-1 font-hand text-[1.55rem] leading-[1.08] font-bold text-ink">{ITEMS[active].caption}</p>
              <a
                href={ITEMS[active].cta.href}
                {...(ITEMS[active].cta.external ? { target: "_blank", rel: "noreferrer" } : {})}
                onClick={() => setActive(null)}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[0.88rem] font-medium text-white transition-colors duration-300 hover:bg-signal"
              >
                {ITEMS[active].cta.label}
                <ArrowUpRight width={14} height={14} />
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Perkenalan + angka + ajakan */}
      <div className={`relative mx-auto mt-10 max-w-[44rem] text-center md:mt-12 ${soft} ${dim}`}>
        <Reveal y={20}>
          <p className="text-[1.08rem] leading-relaxed text-graphite md:text-[1.15rem]">
            Halo! Saya {profile.firstName}, {profile.role.toLowerCase()} dan {profile.secondRole.toLowerCase()} dari {CITY}. {profile.statement}
          </p>
        </Reveal>
        <Reveal y={20} delay={0.08}>
          <ul className="mt-6 flex flex-wrap justify-center gap-2">
            {stats.map((s) => (
              <li key={s.l} className="flex items-baseline gap-2 rounded-full bg-white px-4 py-2 ring-1 ring-ink/10">
                <span className="font-display text-[1.25rem] leading-none text-ink">
                  <Count value={s.v} />
                </span>
                <span className="text-[0.85rem] text-graphite">{s.l}</span>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal y={20} delay={0.14}>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <a
              href={profile.cvUrl}
              target="_blank"
              rel="noreferrer"
              className="roll-group group inline-flex items-center gap-3 rounded-full bg-ink py-2 pr-2 pl-5 font-mono text-xs uppercase tracking-[0.08em] text-white transition-colors hover:bg-signal"
            >
              <RollText text="Unduh CV" />
              <span className="grid size-8 place-items-center rounded-full bg-white text-ink transition-transform duration-500 ease-out-expo group-hover:rotate-45">
                <ArrowUpRight className="size-4" />
              </span>
            </a>
            <a
              href={`mailto:${profile.email}`}
              className="roll-group inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 font-mono text-xs uppercase tracking-[0.08em] text-ink ring-1 ring-ink/15 transition-colors hover:bg-mist"
            >
              <span className="size-1.5 rounded-full bg-signal" />
              <RollText text="Ayo ngobrol" />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
