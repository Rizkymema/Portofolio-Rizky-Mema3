"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, type ReactNode } from "react";

// Kurva yang sama dengan template (ease-out panjang).
export const EASE = [0.22, 1, 0.36, 1] as const;

/** Muncul pelan dari bawah saat masuk layar. */
export function Reveal({
  children,
  y = 30,
  delay = 0,
  duration = 1,
  className,
  as = "div",
}: {
  children: ReactNode;
  y?: number;
  delay?: number;
  duration?: number;
  className?: string;
  as?: "div" | "p" | "span" | "li" | "h2" | "h3";
}) {
  const M = motion[as];
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration, delay, ease: EASE }}
    >
      {children}
    </M>
  );
}

/**
 * Teks yang "bergulir" saat induknya (class `roll-group`) disorot:
 * tiap huruf naik dan salinannya masuk dari bawah, berurutan.
 */
export function RollText({ text, className = "" }: { text: string; className?: string }) {
  let n = 0;
  const words = text.split(" ");
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((w, wi) => (
          <span key={wi}>
            <span className="roll">
              {w.split("").map((ch, i) => (
                <span key={i} className="roll-ch" style={{ transitionDelay: `${n++ * 14}ms` }}>
                  <span>{ch}</span>
                  <span>{ch}</span>
                </span>
              ))}
            </span>
            {wi < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </span>
  );
}

/** Paragraf yang kata-katanya menyala satu per satu mengikuti scroll. */
export function ScrollWords({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </Word>
      ))}
    </p>
  );
}

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <motion.span style={{ opacity }} className="inline-block whitespace-pre">
      {children}{" "}
    </motion.span>
  );
}
