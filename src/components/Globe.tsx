"use client";

import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, type PointerEvent, type ReactNode } from "react";

const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export type GlobeHandle = {
  /** Putar bola sampai item ke-i menghadap ke depan. */
  focus: (i: number) => void;
};

type Props = {
  count: number;
  renderItem: (i: number) => ReactNode;
  /** Jari-jari bola sebagai bagian dari sisi terpendek wadah (0..0,5). */
  fill?: number;
  /** Seberapa jauh item menyebar ke kutub (0..1). */
  latLimit?: number;
  /** Opasitas item yang membelakangi penonton (0 = tersembunyi). */
  backOpacity?: number;
  /** Putaran otomatis (rad/detik). */
  autoSpeed?: number;
  /** Kemiringan saat diam (rad); bola kembali pelan ke sini bila `relax` aktif. */
  tilt?: number;
  relax?: boolean;
  paused?: boolean;
  /** Dipanggil saat item terdepan berganti karena digeser pengguna (bukan karena putaran otomatis). */
  onUserFront?: (i: number) => void;
  label: string;
  className?: string;
};

type Tween = { s0: number; t0: number; s1: number; t1: number; start: number };

/**
 * Bola 3D dari elemen HTML (CSS 3D, tanpa WebGL): item disebar merata di permukaan bola (kisi Fibonacci),
 * berputar sendiri, bisa diseret dengan inersia, dan bisa diputar ke item tertentu lewat `focus(i)`.
 * Ukuran mengikuti wadah: jari-jari tersedia untuk anak sebagai variabel CSS `--globe-r`.
 *
 * Bola bisa dilebarkan menjadi elips lewat dua variabel CSS dari induknya (keduanya opsional):
 * `--globe-rx` = jari-jari mendatar (bawaan: sama dengan `--globe-r`), `--globe-item` = skala tiap item.
 */
const Globe = forwardRef<GlobeHandle, Props>(function Globe(
  { count, renderItem, fill = 0.38, latLimit = 0.86, backOpacity = 0.12, autoSpeed = 0.12, tilt = -0.16, relax = true, paused = false, onUserFront, label, className = "" },
  ref,
) {
  const stageRef = useRef<HTMLDivElement>(null);
  const pivotRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLElement>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);
  const S = useRef({
    spin: 0,
    tilt,
    vs: 0,
    vt: 0,
    dragging: false,
    hover: false,
    tween: null as Tween | null,
    front: -1,
    user: false, // gerak terakhir berasal dari pengguna (seret/inersia)
    paused,
    auto: autoSpeed,
    restTilt: tilt,
    relax,
  });
  const ptr = useRef<{ id: number; x: number; y: number; x0: number; y0: number; t: number; moved: boolean; touch: boolean; k: number } | null>(null);
  const moved = useRef(false);
  const cb = useRef(onUserFront);
  cb.current = onUserFront;
  S.current.paused = paused;
  S.current.auto = autoSpeed;
  S.current.relax = relax;

  // Sudut tiap item: bujur θ (rotateY) dan lintang φ (rotateX).
  const pts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const y = (1 - ((i + 0.5) * 2) / count) * latLimit;
        return { th: (i * GOLDEN) % TAU, ph: Math.asin(y), sin: y, cos: Math.sqrt(1 - y * y) };
      }),
    [count, latLimit],
  );

  /** Jari-jari tegak dan mendatar saat ini (px). Hanya dipanggil saat klik/seret, bukan tiap frame. */
  const radii = () => {
    const stage = stageRef.current;
    const r = stage ? Math.min(stage.offsetWidth, stage.offsetHeight) * fill : 300;
    return { r, rx: Math.max(r, probeRef.current?.offsetWidth ?? r) };
  };

  useImperativeHandle(
    ref,
    () => ({
      focus(i: number) {
        const p = pts[i];
        if (!p) return;
        const s = S.current;
        let s1 = -p.th;
        s1 += Math.round((s.spin - s1) / TAU) * TAU; // putaran terdekat
        // Pada elips, kemiringan yang membawa item ke tengah lebih kecil daripada lintangnya.
        const { r, rx } = radii();
        const t1 = -Math.atan2(r * p.sin, rx * p.cos);
        s.tween = { s0: s.spin, t0: s.tilt, s1, t1: clamp(t1, -1, 1), start: performance.now() };
        s.vs = s.vt = 0;
        s.user = false;
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pts, fill],
  );

  useEffect(() => {
    const stage = stageRef.current;
    const pivot = pivotRef.current;
    if (!stage || !pivot) return;
    const s = S.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const measure = () => {
      // offsetWidth/Height: ukuran tata letak, tidak terpengaruh skala animasi pada induknya.
      stage.style.setProperty("--globe-r", `${(Math.min(stage.offsetWidth, stage.offsetHeight) * fill).toFixed(1)}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);

    const prevOp = new Float32Array(count).fill(-1);
    let raf = 0;
    let last = performance.now();
    let inView = false;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (s.tween) {
        const u = reduced ? 1 : clamp((now - s.tween.start) / 900, 0, 1);
        const e = 1 - Math.pow(1 - u, 3);
        s.spin = s.tween.s0 + (s.tween.s1 - s.tween.s0) * e;
        s.tilt = s.tween.t0 + (s.tween.t1 - s.tween.t0) * e;
        if (u >= 1) s.tween = null;
      } else if (!s.dragging) {
        const idle = !s.paused && !s.hover && !reduced;
        const target = idle ? s.auto : 0;
        const decay = Math.pow(0.94, dt * 60);
        // Inersia meluruh ke kecepatan putar otomatis, jadi tidak ada sentakan.
        s.vs = target + (s.vs - target) * decay;
        s.vt *= decay;
        if (reduced) s.vs = s.vt = 0;
        s.spin += s.vs * dt;
        s.tilt = clamp(s.tilt + s.vt * dt, -1, 1);
        if (s.relax && idle) s.tilt += (s.restTilt - s.tilt) * Math.min(1, dt * 0.6);
        if (Math.abs(s.vs - target) < 0.02 && Math.abs(s.vt) < 0.02) s.user = false;
      }

      pivot.style.transform = `rotateX(${s.tilt.toFixed(4)}rad) rotateY(${s.spin.toFixed(4)}rad)`;

      // Kedalaman tiap item (−1 belakang … +1 depan) untuk opasitas dan item terdepan.
      const st = Math.sin(s.tilt);
      const ct = Math.cos(s.tilt);
      let best = 0;
      let bestD = -2;
      for (let i = 0; i < count; i++) {
        const p = pts[i];
        const d = -Math.sin(p.ph) * st + Math.cos(p.ph) * Math.cos(p.th + s.spin) * ct;
        if (d > bestD) {
          bestD = d;
          best = i;
        }
        const el = els.current[i];
        if (!el) continue;
        const k = clamp((d + 0.12) / 0.3, 0, 1); // 0 di belakang → 1 di depan, transisi halus di tepi
        const op = Math.round((backOpacity + (1 - backOpacity) * k) * 50) / 50;
        if (op !== prevOp[i]) {
          prevOp[i] = op;
          el.style.opacity = String(op);
          el.style.pointerEvents = d > 0.15 ? "auto" : "none";
        }
      }
      if (best !== s.front) {
        s.front = best;
        if (s.user) cb.current?.(best);
      }

      raf = inView ? requestAnimationFrame(frame) : 0;
    };

    const io = new IntersectionObserver(([en]) => {
      inView = en.isIntersecting;
      if (inView && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(stage);
    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [count, pts, fill, backOpacity]);

  /* ---- Seret: mouse ke segala arah; sentuh hanya ke samping (vertikal tetap menggulir halaman) ---- */
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    moved.current = false;
    // Kepekaan putar mengikuti lebar bola, supaya kartu di bola yang lebar tidak melesat saat diseret.
    const k = Math.min(0.0055, 1.6 / (radii().rx * 1.31));
    ptr.current = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), moved: false, touch: e.pointerType === "touch", k };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const p = ptr.current;
    if (!p || p.id !== e.pointerId) return;
    const s = S.current;
    if (!p.moved && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > 6) {
      p.moved = true;
      moved.current = true;
      s.dragging = true;
      s.tween = null;
      s.user = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (!p.moved) return;
    const now = performance.now();
    const dt = Math.max(8, now - p.t) / 1000;
    const ds = (e.clientX - p.x) * p.k;
    const dtl = p.touch ? 0 : -(e.clientY - p.y) * 0.0055;
    s.spin += ds;
    s.tilt = clamp(s.tilt + dtl, -1, 1);
    s.vs = s.vs * 0.5 + (ds / dt) * 0.5;
    s.vt = s.vt * 0.5 + (dtl / dt) * 0.5;
    p.x = e.clientX;
    p.y = e.clientY;
    p.t = now;
  };
  const onUp = () => {
    ptr.current = null;
    S.current.dragging = false;
  };

  return (
    <div
      ref={stageRef}
      // Posisi (relative/absolute) ditentukan pemanggil lewat className.
      className={`touch-pan-y select-none ${className}`}
      style={{ perspective: "calc(var(--globe-rx, var(--globe-r, 300px)) * 4.2)" }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") S.current.hover = true;
      }}
      onPointerLeave={() => {
        S.current.hover = false;
      }}
      // Klik setelah menyeret tidak diteruskan ke item.
      onClickCapture={(e) => {
        if (moved.current) {
          e.stopPropagation();
          e.preventDefault();
        }
      }}
      role="group"
      aria-label={label}
    >
      {/* Penggaris tak terlihat: lebarnya = jari-jari mendatar, untuk dibaca skrip. */}
      <i ref={probeRef} aria-hidden className="pointer-events-none invisible absolute top-0 left-0 block h-0" style={{ width: "var(--globe-rx, var(--globe-r, 300px))" }} />
      <div ref={pivotRef} className="absolute top-1/2 left-1/2 h-0 w-0 will-change-transform" style={{ transformStyle: "preserve-3d" }}>
        {pts.map((p, i) => (
          <div
            key={i}
            ref={(el) => {
              els.current[i] = el;
            }}
            className="absolute top-0 left-0 h-0 w-0"
            // Sama dengan rotateY · rotateX · translateZ(r) pada bola; ditulis terpisah supaya jari-jari mendatar bisa berbeda.
            style={{
              transform: `rotateY(${p.th.toFixed(4)}rad) translateY(calc(var(--globe-r, 300px) * ${(-p.sin).toFixed(4)})) translateZ(calc(var(--globe-rx, var(--globe-r, 300px)) * ${p.cos.toFixed(4)})) rotateX(${p.ph.toFixed(4)}rad)`,
            }}
          >
            {/* Item dipusatkan di titik bolanya; transform milik item sendiri (mis. hover) tetap bebas dipakai. */}
            <div className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2" style={{ scale: "var(--globe-item, 1)" }}>
              {renderItem(i)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});

export default Globe;
