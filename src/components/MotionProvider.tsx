"use client";

import { MotionConfig } from "motion/react";

/** Animasi motion/react ikut pengaturan "kurangi gerakan" di perangkat pengguna. */
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
