"use client";

import type { ReactNode } from "react";
import { Reveal, RollText } from "./Motion";

/**
 * Kepala section yang sama di seluruh halaman, supaya judul tiap bagian terasa satu keluarga.
 * Semua rata tengah dan bertumpuk rapat (label → tulisan sambung → judul → keterangan),
 * jadi tidak ada ruang kosong di antara judul dan keterangan di layar lebar.
 * `tone`: "dark" untuk latar hitam, "light" untuk latar abu-abu terang.
 */
export default function SectionHeading({
  index,
  label,
  script,
  title,
  aside,
  tone = "dark",
  className = "",
}: {
  index: string;
  label: string;
  script: string;
  title: string;
  aside?: ReactNode;
  tone?: "dark" | "light";
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      <Reveal y={20}>
        <p className={`font-mono text-xs uppercase tracking-[0.08em] ${dark ? "text-bolt" : "text-signal-deep"}`}>
          ({index}) {label}
        </p>
      </Reveal>
      <Reveal delay={0.05} className="flex flex-col items-center">
        <p
          className={`script relative z-10 mt-4 -mb-2 text-[clamp(2.2rem,3.8vw,3.6rem)] leading-none md:-mb-4 ${
            dark ? "text-bolt" : "text-signal"
          }`}
        >
          {script}
        </p>
        <h2
          className={`roll-group font-display text-[clamp(3.4rem,9vw,8rem)] uppercase leading-[0.86] tracking-[-0.01em] ${
            dark ? "text-paper" : "text-ink"
          }`}
          style={{ ["--roll-to" as string]: "var(--color-signal)" }}
        >
          <RollText text={title} />
        </h2>
      </Reveal>
      {aside && (
        <Reveal delay={0.15} className="mt-6 w-full max-w-[42rem]">
          <div
            // text-balance: baris dibagi rata, jadi tidak ada satu kata yang turun sendirian.
            className={`flex flex-col items-center gap-4 text-balance text-[1.02rem] leading-relaxed ${dark ? "text-fog" : "text-graphite"}`}
          >
            <span aria-hidden className={`h-px w-16 ${dark ? "bg-bolt/50" : "bg-signal/40"}`} />
            {aside}
          </div>
        </Reveal>
      )}
    </div>
  );
}
