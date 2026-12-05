"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { services } from "@/data/portfolio";
import { tools } from "@/data/tools";
import Globe, { type GlobeHandle } from "./Globe";
import { EASE, Reveal } from "./Motion";
import SectionHeading from "./SectionHeading";
import { ToolLogo, ToolTile } from "./ToolIcon";

/* ------------------------------------------------------------------ */
/* Isi                                                                  */
/* ------------------------------------------------------------------ */

// Penjelasan tiap bidang (kunci = judul di `services`): `focus` untuk baris, `use` untuk kalimat alat.
const INFO: Record<string, { focus: string; use: string }> = {
  "Pengembangan Frontend": {
    focus: "Antarmuka yang cepat, responsif, dan enak dipakai di layar apa pun.",
    use: "membangun antarmuka yang cepat, responsif, dan enak dipakai",
  },
  "Pengembangan Backend": {
    focus: "API, server, dan logika bisnis yang rapi serta mudah dirawat.",
    use: "membangun API, server, dan logika bisnis yang rapi",
  },
  "Kecerdasan Buatan": {
    focus: "Chatbot, fitur berbasis LLM, dan otomasi pekerjaan sehari-hari.",
    use: "membuat chatbot, fitur LLM, dan otomasi pekerjaan",
  },
  "Computer Vision": {
    focus: "Deteksi dan klasifikasi gambar secara real-time dengan model AI.",
    use: "mendeteksi dan mengklasifikasikan gambar dengan model AI",
  },
  "Basis Data & Deployment": {
    focus: "Penyimpanan data, hosting, dan rilis aplikasi sampai online.",
    use: "menyimpan data, hosting, dan merilis aplikasi sampai online",
  },
  "Konten Digital": {
    focus: "Video, desain, dan publikasi untuk media sosial.",
    use: "membuat video, desain, dan konten media sosial",
  },
};

// Semua alat unik dari daftar bidang, urut kemunculan.
const KEYS = Array.from(new Set(services.flatMap((s) => s.icons))).filter((k) => tools[k]);
// Logo yang seluruhnya putih butuh cakram gelap supaya terlihat.
const DARK = new Set(["github", "express", "yolo", "vercel", "openai", "solidity", "capcut", "chatgpt"]);
const fieldsOf = (k: string) => services.filter((s) => s.icons.includes(k)).map((s) => s.title);

/* ------------------------------------------------------------------ */
/* Baris bidang keahlian                                                */
/* ------------------------------------------------------------------ */

function Row({ title, icons, i }: { title: string; icons: string[]; i: number }) {
  return (
    <Reveal as="li" y={30} delay={i * 0.05}>
      <div className="group relative border-b border-white/10">
        {/* Isian biru naik dari bawah saat baris disorot */}
        <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-signal transition-transform duration-500 ease-out-expo group-hover:scale-y-100" />
        <div className="relative grid gap-x-6 gap-y-3 px-4 py-6 md:grid-cols-[14%_minmax(0,2fr)_minmax(0,1fr)_auto] md:items-center md:px-8 md:py-7">
          <span className="font-mono text-[0.72rem] text-ash transition-colors duration-300 group-hover:text-white">0{i + 1}</span>
          <h3 className="font-display text-[clamp(2rem,3.3vw,3.6rem)] uppercase leading-[0.92] text-paper transition-transform duration-500 ease-out-expo md:group-hover:translate-x-4">
            {title}
          </h3>
          <p className="max-w-[26rem] text-[0.95rem] leading-relaxed text-fog transition-colors duration-300 group-hover:text-white">{INFO[title]?.focus}</p>
          <div className="flex items-center gap-4 md:justify-end">
            <span className="flex -space-x-1.5">
              {icons.map((k) => (
                <span key={k} title={tools[k]?.label} className="transition-transform duration-500 ease-out-expo group-hover:translate-x-0">
                  <ToolTile name={k} className="w-8 rounded-full shadow-none ring-2 ring-ink-2 transition-shadow duration-300 group-hover:ring-signal" />
                  <span className="sr-only">{tools[k]?.label}</span>
                </span>
              ))}
            </span>
            <span aria-hidden className="hidden font-mono text-[0.72rem] uppercase tracking-[0.06em] text-fog transition-all duration-500 ease-out-expo group-hover:translate-x-1 group-hover:text-white md:inline">
              {icons.length} alat →
            </span>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/* Bola logo + pil nama alat                                            */
/* ------------------------------------------------------------------ */

function Pills({ active, onPick }: { active: number; onPick: (i: number) => void }) {
  // Tiga baris berjalan berlawanan arah; isi tiap baris digandakan supaya putarannya mulus.
  const rows = [0, 1, 2].map((r) => KEYS.map((k, i) => ({ k, i })).filter((_, i) => i % 3 === r));
  return (
    <div
      className="group/pills flex flex-col gap-3 overflow-hidden py-1 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]"
      aria-label="Daftar alat"
    >
      {rows.map((row, r) => (
        <div
          key={r}
          // pr-3 = satu jarak antar-pil, supaya setengah lebar baris tepat satu putaran (tanpa loncatan).
          className="flex w-max gap-3 pr-3 group-hover/pills:[animation-play-state:paused]"
          style={{ animation: `marquee ${46 + r * 8}s linear infinite ${r % 2 ? "reverse" : "normal"}` }}
        >
          {[0, 1].map((copy) =>
            row.map(({ k, i }) => {
              const on = i === active;
              return (
                <button
                  key={`${copy}-${k}`}
                  type="button"
                  onClick={() => onPick(i)}
                  aria-pressed={copy === 0 ? on : undefined}
                  aria-hidden={copy === 1 || undefined}
                  tabIndex={copy === 1 ? -1 : 0}
                  className={`flex shrink-0 items-center gap-2 rounded-[12px] px-4 py-2.5 text-[1.02rem] whitespace-nowrap transition-colors duration-300 ${
                    on ? "bg-signal text-white" : "bg-white/[0.07] text-paper hover:bg-white/[0.14]"
                  }`}
                >
                  {tools[k].label}
                </button>
              );
            }),
          )}
        </div>
      ))}
    </div>
  );
}

function ToolsCard() {
  const globe = useRef<GlobeHandle>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const lastUser = useRef(0);
  const hover = useRef(false);

  /** Pilih alat; bila bukan berasal dari seretan bola, bola diputar ke alat itu. */
  const pick = (i: number, fromGlobe = false) => {
    activeRef.current = i;
    setActive(i);
    if (!fromGlobe) globe.current?.focus(i);
  };
  const userPick = (i: number, fromGlobe = false) => {
    lastUser.current = performance.now();
    pick(i, fromGlobe);
  };

  // Berganti alat sendiri tiap 3,6 detik; berhenti saat kartu disorot atau baru saja dipakai.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (hover.current || document.hidden || performance.now() - lastUser.current < 7000) return;
      pick((activeRef.current + 7) % KEYS.length); // langkah 7: melompat ke sisi bola yang lain
    }, 3600);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const key = KEYS[active];
  const fields = fieldsOf(key);
  // Alat lain di bidang yang sama, untuk berpindah cepat.
  const siblings = (services.find((s) => s.title === fields[0])?.icons ?? []).filter((k) => k !== key && tools[k]);
  const step = (d: number) => userPick((active + d + KEYS.length) % KEYS.length);

  return (
    <Reveal y={50} className="mx-3 mt-10 md:mx-6 md:mt-14">
      <div
        className="grid overflow-hidden rounded-[28px] bg-ink text-paper ring-1 ring-white/10 lg:grid-cols-2"
        onPointerEnter={() => (hover.current = true)}
        onPointerLeave={() => (hover.current = false)}
      >
        {/* Kiri: bola logo di atas gradasi lembut; di layar lebar tingginya mengikuti kolom kanan */}
        <div className="relative min-h-[380px] overflow-hidden bg-[radial-gradient(55%_55%_at_50%_50%,rgba(35,80,255,0.3),transparent_72%)] md:min-h-[460px] lg:min-h-0">
          <Globe
            ref={globe}
            count={KEYS.length}
            fill={0.37}
            latLimit={0.8}
            backOpacity={0}
            autoSpeed={0.05}
            relax={false}
            tilt={0}
            onUserFront={(i) => userPick(i, true)}
            label="Bola logo alat, seret untuk memutar"
            className="absolute inset-0 cursor-grab active:cursor-grabbing"
            renderItem={(i) => {
              const k = KEYS[i];
              const on = i === active;
              return (
                <button
                  type="button"
                  onClick={() => userPick(i)}
                  aria-label={tools[k].label}
                  aria-pressed={on}
                  className={`grid place-items-center rounded-full outline-none transition-[transform,box-shadow] duration-500 ease-out-expo hover:scale-110 focus-visible:ring-2 focus-visible:ring-signal ${
                    DARK.has(k) ? "bg-[#23262f] ring-1 ring-white/20" : "bg-white"
                  } ${on ? "scale-[1.18] shadow-[0_0_0_3px_#2350ff,0_14px_34px_rgba(35,80,255,0.55)]" : "shadow-[0_10px_24px_rgba(0,0,0,0.45)]"}`}
                  style={{ width: "calc(var(--globe-r) * 0.34)", height: "calc(var(--globe-r) * 0.34)" }}
                >
                  <ToolLogo name={k} className="h-[52%] w-[52%]" />
                </button>
              );
            }}
          />
        </div>

        {/* Kanan: kepala kartu, alat yang sedang disorot, lalu pil nama. Tingginya mengikuti isi, tanpa ruang kosong. */}
        <div className="@container flex min-w-0 flex-col gap-6 p-6 md:gap-8 md:p-10">
          <div className="flex items-center justify-between gap-4">
            <p className="font-mono text-[0.68rem] uppercase tracking-[0.08em] text-bolt">
              <span className="mr-2">●</span>Tools
            </p>
            <div className="flex items-center gap-1.5">
              <span className="mr-1.5 font-mono text-[0.68rem] tabular-nums text-fog">
                {String(active + 1).padStart(2, "0")} / {KEYS.length}
              </span>
              <button type="button" onClick={() => step(-1)} aria-label="Alat sebelumnya" className="grid size-9 place-items-center rounded-full ring-1 ring-white/20 transition-colors hover:bg-white hover:text-ink">
                ←
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Alat berikutnya" className="grid size-9 place-items-center rounded-full ring-1 ring-white/20 transition-colors hover:bg-white hover:text-ink">
                →
              </button>
            </div>
          </div>

          <div aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: EASE }}
              >
                {/* Ukuran huruf mengikuti lebar kolom (cqw), jadi kutipan selalu 3 baris (4 di HP) dan tinggi kartu tetap. */}
                <p className="min-h-[4.64em] text-[clamp(1.35rem,5.4cqw,2.9rem)] font-medium leading-[1.16] tracking-[-0.02em] @md:min-h-[3.48em]">
                  &ldquo;Saya memakai {tools[key].label} untuk {INFO[fields[0]]?.use}.&rdquo;
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
                  <div className="flex items-center gap-3">
                    <ToolTile name={key} className="w-11 shrink-0 shadow-none" />
                    <div>
                      <p className="text-[1.15rem] font-semibold leading-tight">{tools[key].label}</p>
                      <p className="mt-0.5 text-[0.9rem] text-fog">{fields.join(" · ")}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 @md:ml-auto">
                    <span className="mr-1.5 font-mono text-[0.64rem] uppercase tracking-[0.08em] text-fog">Sebidang</span>
                    {siblings.map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => userPick(KEYS.indexOf(k))}
                        aria-label={tools[k].label}
                        title={tools[k].label}
                        className="rounded-full outline-none transition-transform duration-300 ease-out-expo hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-signal"
                      >
                        <ToolTile name={k} className="w-8 rounded-full shadow-none" />
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <Pills active={active} onPick={userPick} />
        </div>
      </div>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/* Bagian                                                               */
/* ------------------------------------------------------------------ */

/** Keahlian: daftar bidang berbaris besar (isian biru saat disorot), lalu kartu bola logo alat. */
export default function Skills() {
  return (
    <section id="keahlian" className="sheet sheet-dark relative z-10 scroll-mt-16 bg-ink-2 pb-[5.25rem] text-paper md:pb-32">
      <SectionHeading
        className="px-4 pt-16 md:px-8 md:pt-20"
        index="03"
        label="Keahlian"
        script="Yang saya kuasai"
        title="Keahlian"
        aside={
          <p>
            {services.length} bidang, dari antarmuka sampai model AI, dengan {KEYS.length} alat yang saya pakai sehari-hari.
          </p>
        }
      />

      <ul className="mt-10 border-t border-white/10 md:mt-14">
        {services.map((s, i) => (
          <Row key={s.title} title={s.title} icons={s.icons} i={i} />
        ))}
      </ul>

      <ToolsCard />
    </section>
  );
}
