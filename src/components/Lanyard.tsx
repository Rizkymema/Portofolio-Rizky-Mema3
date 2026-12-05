"use client";
/* eslint-disable react/no-unknown-property */
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, extend, useFrame, type ThreeElement } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
  type RapierRigidBody,
} from "@react-three/rapier";
import { MeshLineGeometry, MeshLineMaterial } from "meshline";
import * as THREE from "three";
import { profile } from "@/data/portfolio";

extend({ MeshLineGeometry, MeshLineMaterial });

declare module "@react-three/fiber" {
  interface ThreeElements {
    meshLineGeometry: Partial<ThreeElement<typeof MeshLineGeometry>>;
    meshLineMaterial: Partial<ThreeElement<typeof MeshLineMaterial>>;
  }
}

// Ukuran kartu (unit 3D) dan kanvas teksturnya; rasio 0.72 seperti kartu di template.
const CARD_W = 1.6;
const CARD_H = CARD_W / 0.72;
const TEX_W = 1024;
const TEX_H = Math.round(TEX_W / 0.72);
const BLUE = "#2350ff";
const MARGIN = 76;

const cssFont = (v: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(v).trim() || fallback;

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth > 0 ? img : null);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Gambar dengan aman: gambar kosong/rusak dilewati tanpa melempar error. */
function drawImageSafe(g: CanvasRenderingContext2D, img: HTMLImageElement | null, x: number, y: number, w: number, h: number) {
  if (!img || !img.naturalWidth || !img.naturalHeight) return false;
  try {
    g.drawImage(img, x, y, w, h);
    return true;
  } catch {
    return false;
  }
}

type CardSide = { c: HTMLCanvasElement; t: THREE.CanvasTexture };

/**
 * Menggambar satu sisi kartu. Kanvas di-reset dulu (bersih + state awal), lalu semua isi
 * diklip ke persegi panjang membulat supaya sudutnya tetap transparan.
 */
function paintSide(side: CardSide, body: (g: CanvasRenderingContext2D) => void) {
  side.c.width = TEX_W;
  side.c.height = TEX_H;
  const g = side.c.getContext("2d");
  if (!g) return;
  try {
    roundRect(g, 0, 0, TEX_W, TEX_H, 64);
    g.clip();
    body(g);
  } catch {
    // Gagal menggambar sebagian tidak boleh menjatuhkan halaman.
  }
  side.t.needsUpdate = true;
}

/** Sisi depan dan belakang kartu, digambar di kanvas. */
function useCardTextures() {
  const [tex] = useState(() => {
    const make = () => {
      const c = document.createElement("canvas");
      c.width = TEX_W;
      c.height = TEX_H;
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      return { c, t };
    };
    return { front: make(), back: make() };
  });

  useEffect(() => {
    let alive = true;
    const mono = cssFont("--font-fragment", "monospace");
    const sans = cssFont("--font-geist", "sans-serif");
    // Huruf display baru Anton; League Gothic hanya cadangan.
    const display = cssFont("--font-anton", cssFont("--font-league", "sans-serif"));
    const script = cssFont("--font-pinyon", "cursive");

    // Gambar dimuat sekali saja. Bila gagal hasilnya null dan kartu tetap digambar tanpanya.
    const images = Promise.all([loadImage("/img/card-photo.jpg"), loadImage("/img/logo/unsrat.png")]);

    const drawFront = (g: CanvasRenderingContext2D, photo: HTMLImageElement | null, logo: HTMLImageElement | null) => {
      const grad = g.createLinearGradient(0, 0, TEX_W, TEX_H);
      grad.addColorStop(0, "#141414");
      grad.addColorStop(1, "#2e2e2e");
      g.fillStyle = grad;
      g.fillRect(0, 0, TEX_W, TEX_H);

      g.fillStyle = "#8d8d8d";
      g.font = `30px ${mono}`;
      g.textBaseline = "alphabetic";
      g.textAlign = "left";
      g.fillText("PORTOFOLIO", MARGIN, 122);
      g.textAlign = "right";
      g.fillText("2026", TEX_W - MARGIN, 122);

      // Foto (hitam putih)
      const [px, py, pw, ph] = [MARGIN, 176, 872, 640];
      g.save();
      roundRect(g, px, py, pw, ph, 28);
      g.clip();
      g.fillStyle = "#222";
      g.fillRect(px, py, pw, ph);
      if (photo) {
        const s = Math.max(pw / photo.naturalWidth, ph / photo.naturalHeight);
        const w = photo.naturalWidth * s;
        const h = photo.naturalHeight * s;
        g.filter = "grayscale(1) contrast(1.1)";
        drawImageSafe(g, photo, px + (pw - w) / 2, py + (ph - h) * 0.3, w, h);
        g.filter = "none";
      }
      g.restore();

      // Label biru
      g.font = `600 30px ${mono}`;
      const tag = profile.cardTag.toUpperCase();
      const tw = g.measureText(tag).width;
      roundRect(g, MARGIN, 872, tw + 52, 62, 31);
      g.fillStyle = BLUE;
      g.fill();
      g.fillStyle = "#ffffff";
      g.textAlign = "left";
      g.fillText(tag, MARGIN + 26, 914);

      // Nama dan peran
      g.fillStyle = "#ffffff";
      g.font = `600 124px ${sans}`;
      g.fillText(profile.name, 70, 1080);
      g.fillStyle = "#b9b9b9";
      g.font = `32px ${mono}`;
      g.fillText(profile.role.toUpperCase(), 78, 1140);

      // Logo UNSRAT kecil di samping teks kampus (teks digeser ke kiri bila logo gagal dimuat)
      const logoSize = 68;
      const logoY = 1168;
      let textX = 78;
      if (logo) {
        const s = Math.min(logoSize / logo.naturalWidth, logoSize / logo.naturalHeight);
        const w = logo.naturalWidth * s;
        const h = logo.naturalHeight * s;
        if (drawImageSafe(g, logo, 78 + (logoSize - w) / 2, logoY + (logoSize - h) / 2, w, h)) {
          textX = 78 + logoSize + 20;
        }
      }
      const campus = "UNSRAT · SISTEM INFORMASI";
      const capH = g.measureText(campus).actualBoundingBoxAscent || 22;
      g.fillStyle = "#8d8d8d";
      g.fillText(campus, textX, logoY + logoSize / 2 + capH / 2);

      // Barcode dan footer
      let x = 78;
      let seed = 7;
      while (x < 470) {
        seed = (seed * 9301 + 49297) % 233280;
        const w = 3 + (seed % 9);
        g.fillStyle = "#d9d9d9";
        g.fillRect(x, 1260, w, 80);
        x += w + 4 + ((seed >> 3) % 6);
      }
      g.fillStyle = "#8d8d8d";
      g.font = `28px ${mono}`;
      g.textAlign = "right";
      g.fillText("RM.", TEX_W - MARGIN, 1300);
      g.fillText("ID 2021-2025", TEX_W - MARGIN, 1340);
    };

    // Belakang: poster biru elektrik dengan nama besar bergaris tepi dan aksen tulisan tangan.
    const drawBack = (b: CanvasRenderingContext2D) => {
      const inner = TEX_W - MARGIN * 2;
      b.fillStyle = BLUE;
      b.fillRect(0, 0, TEX_W, TEX_H);
      b.textBaseline = "alphabetic";

      // Kepala poster
      b.fillStyle = "rgba(255,255,255,0.85)";
      b.font = `30px ${mono}`;
      b.textAlign = "left";
      b.fillText("PORTOFOLIO", MARGIN, 122);
      b.textAlign = "right";
      b.fillText("2026", TEX_W - MARGIN, 122);
      b.fillStyle = "rgba(255,255,255,0.4)";
      b.fillRect(MARGIN, 152, inner, 2);

      // Nama besar hanya garis tepi (tanpa isi); ukurannya menyesuaikan lebar dan tinggi yang tersedia.
      const words = profile.name.toUpperCase().split(/\s+/).filter(Boolean);
      b.textAlign = "left";
      b.font = `100px ${display}`;
      const widest = Math.max(1, ...words.map((w) => b.measureText(w).width));
      const capRatio = (b.measureText("M").actualBoundingBoxAscent || 72) / 100;
      const gapRatio = 0.1;
      const size = Math.min(
        360,
        (inner / widest) * 100,
        560 / Math.max(0.1, words.length * capRatio + (words.length - 1) * gapRatio),
      );
      b.font = `${size}px ${display}`;
      b.strokeStyle = "#ffffff";
      b.lineWidth = 6;
      b.lineJoin = "round";
      let y = 206;
      words.forEach((w, i) => {
        y += capRatio * size + (i > 0 ? gapRatio * size : 0);
        b.strokeText(w, MARGIN, y);
      });

      // Aksen tulisan tangan, miring dan sedikit menimpa bagian bawah nama
      b.font = `100px ${script}`;
      const role = profile.role;
      const scriptSize = Math.min(150, ((inner - 40) / Math.max(1, b.measureText(role).width)) * 100);
      const scriptY = y + scriptSize * 0.55;
      b.save();
      b.font = `${scriptSize}px ${script}`;
      b.translate(TEX_W / 2, scriptY);
      b.rotate(-0.08);
      b.textAlign = "center";
      b.fillStyle = "#ffffff";
      b.fillText(role, 0, 0);
      b.restore();

      // Teks belakang
      const top = Math.max(990, scriptY + scriptSize * 0.35 + 90);
      b.textAlign = "left";
      b.fillStyle = "#ffffff";
      b.font = `36px ${sans}`;
      b.fillText("Kartu portofolio.", MARGIN, top);
      b.fillText("Jika ditemukan, kirim email ke", MARGIN, top + 56);
      b.font = `600 40px ${sans}`;
      b.fillText(profile.email, MARGIN, top + 116);

      // Kaki poster
      b.fillStyle = "rgba(255,255,255,0.4)";
      b.fillRect(MARGIN, 1250, inner, 2);
      b.fillStyle = "rgba(255,255,255,0.85)";
      b.font = `28px ${mono}`;
      b.fillText(profile.status.toUpperCase(), MARGIN, 1336);
      b.fillStyle = "#ffffff";
      b.font = `64px ${display}`;
      b.textAlign = "right";
      b.fillText("RM.", TEX_W - MARGIN, 1340);
    };

    const draw = async () => {
      const [photo, logo] = await images;
      if (!alive) return;
      paintSide(tex.front, (g) => drawFront(g, photo, logo));
      paintSide(tex.back, drawBack);
    };
    const redraw = () => {
      if (alive) draw().catch(() => {});
    };

    redraw();
    // Gambar ulang setelah huruf siap. Huruf yang hanya dipakai di kanvas (mis. Pinyon) dimuat eksplisit.
    const fonts = document.fonts;
    if (fonts) {
      fonts.ready.then(redraw, () => {});
      const wanted = [`30px ${mono}`, `600 124px ${sans}`, `36px ${sans}`, `100px ${display}`, `100px ${script}`];
      Promise.allSettled(
        wanted.map((f) => {
          try {
            return fonts.load(f);
          } catch {
            return Promise.resolve([]);
          }
        }),
      ).then(redraw);
    }
    return () => {
      alive = false;
    };
  }, [tex]);

  return { front: tex.front.t, back: tex.back.t };
}

/** Tali biru elektrik bertulisan putih. Satu ubin = panjang tali : lebar (±4:1). */
function useStrapTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 256;
    const g = c.getContext("2d")!;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    const draw = () => {
      g.fillStyle = BLUE;
      g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = "#f3efe9";
      g.font = `150px ${cssFont("--font-league", "sans-serif")}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("RIZKY MEMA  ·  2026", c.width / 2, c.height / 2 + 8);
      t.needsUpdate = true;
    };
    draw();
    document.fonts?.ready.then(draw);
    return t;
  }, []);
}

type Vec3 = [number, number, number];

export default function Lanyard({
  gravity = [0, -40, 0],
  fov = 25,
  side = 0,
  paused = false,
}: {
  gravity?: Vec3;
  fov?: number;
  /** Posisi gantungan secara horizontal: -1 = tepi kiri, 0 = tengah, 1 = tepi kanan layar. */
  side?: number;
  /** Hentikan render + fisika (misalnya saat hero sudah tertutup bagian berikutnya). */
  paused?: boolean;
}) {
  // Hanya dirender di browser (ssr: false), jadi window aman dipakai.
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Di layar sempit kamera mundur supaya kartu lebih kecil.
  const camZ = isMobile ? 22 : 13;
  const halfH = Math.tan(((fov / 2) * Math.PI) / 180) * camZ;
  const aspect = typeof window !== "undefined" ? window.innerWidth / Math.max(1, window.innerHeight) : 1.6;
  // Di HP kartu tetap di tengah supaya tidak terpotong.
  const anchor: Vec3 = [isMobile ? 0 : side * halfH * aspect, halfH + 1.2, 0];

  return (
    <Canvas
      key={isMobile ? "m" : "d"}
      frameloop={paused ? "never" : "always"}
      camera={{ position: [0, 0, camZ], fov }}
      dpr={[1, isMobile ? 1.5 : 2]}
      gl={{ alpha: true, antialias: true }}
      onCreated={({ gl }) => gl.setClearColor(new THREE.Color(0x000000), 0)}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[-3, 4, 6]} intensity={1.6} />
      <pointLight position={[0, -4, 3]} intensity={18} color="#3b7bff" />
      <Physics gravity={gravity} timeStep={isMobile ? 1 / 30 : 1 / 60}>
        <Band isMobile={isMobile} anchor={anchor} />
      </Physics>
      <Environment blur={0.75}>
        <Lightformer intensity={2} color="white" position={[0, -1, 5]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
        <Lightformer intensity={3} color="#6f9dff" position={[-1, -1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
        <Lightformer intensity={3} color="white" position={[1, 1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
        <Lightformer intensity={10} color="white" position={[-10, 0, 14]} rotation={[0, Math.PI / 2, Math.PI / 3]} scale={[100, 10, 1]} />
      </Environment>
    </Canvas>
  );
}

type Lerped = RapierRigidBody & { lerped?: THREE.Vector3 };

function Band({ isMobile, anchor, maxSpeed = 50, minSpeed = 0 }: { isMobile: boolean; anchor: Vec3; maxSpeed?: number; minSpeed?: number }) {
  const band = useRef<THREE.Mesh<MeshLineGeometry, MeshLineMaterial>>(null);
  const fixed = useRef<RapierRigidBody>(null);
  const j1 = useRef<Lerped>(null);
  const j2 = useRef<Lerped>(null);
  const j3 = useRef<RapierRigidBody>(null);
  const card = useRef<RapierRigidBody>(null);

  const [vec, ang, rot, dir] = useMemo(
    () => [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()],
    [],
  );
  const segmentProps = { type: "dynamic" as const, canSleep: true, colliders: false as const, angularDamping: 4, linearDamping: 4 };

  const { front, back } = useCardTextures();
  const strap = useStrapTexture();
  const [curve] = useState(
    () => new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]),
  );
  curve.curveType = "chordal";

  const [dragged, drag] = useState<THREE.Vector3 | false>(false);
  const [hovered, hover] = useState(false);

  const r = (x: RefObject<RapierRigidBody | null>) => x as RefObject<RapierRigidBody>;
  const pin = CARD_H / 2 + 0.16;
  useRopeJoint(r(fixed), r(j1), [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(r(j1), r(j2), [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(r(j2), r(j3), [[0, 0, 0], [0, 0, 0], 1]);
  useSphericalJoint(r(j3), r(card), [
    [0, 0, 0],
    [0, pin, 0],
  ]);

  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = dragged ? "grabbing" : "grab";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered, dragged]);

  useFrame((state, delta) => {
    if (dragged && card.current) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      vec.add(dir.multiplyScalar(state.camera.position.length()));
      [card, j1, j2, j3, fixed].forEach((x) => x.current?.wakeUp());
      card.current.setNextKinematicTranslation({ x: vec.x - dragged.x, y: vec.y - dragged.y, z: vec.z - dragged.z });
    } else if (card.current) {
      // Ayunan pelan saat diam, seperti tertiup angin.
      const t = state.clock.elapsedTime;
      card.current.applyImpulse({ x: Math.sin(t * 0.8) * 0.004, y: 0, z: Math.cos(t * 0.6) * 0.004 }, true);
    }
    if (!fixed.current || !j1.current || !j2.current || !j3.current || !card.current || !band.current) return;

    for (const ref of [j1, j2]) {
      const body = ref.current!;
      const t = body.translation();
      if (Number.isNaN(t.x)) return;
      if (!body.lerped) body.lerped = new THREE.Vector3(t.x, t.y, t.z);
      const d = Math.max(0.1, Math.min(1, body.lerped.distanceTo(t as THREE.Vector3)));
      body.lerped.lerp(t as THREE.Vector3, Math.min(1, delta * (minSpeed + d * (maxSpeed - minSpeed))));
    }

    curve.points[0].copy(j3.current.translation() as THREE.Vector3);
    curve.points[1].copy(j2.current.lerped!);
    curve.points[2].copy(j1.current.lerped!);
    curve.points[3].copy(fixed.current.translation() as THREE.Vector3);
    const pts = curve.getPoints(isMobile ? 16 : 32);
    if (pts.every((p) => !Number.isNaN(p.x)) && pts[0].distanceTo(pts[pts.length - 1]) > 0.001) {
      band.current.geometry.setPoints(pts);
    }

    ang.copy(card.current.angvel() as THREE.Vector3);
    rot.copy(card.current.rotation() as unknown as THREE.Vector3);
    card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z }, true);
  });

  // Tali mulai mendatar dari titik gantung lalu kartu berayun turun (tidak bertumpuk, jadi tidak tersangkut).
  return (
    <>
      <group position={anchor}>
        <RigidBody ref={fixed} {...segmentProps} type="fixed" />
        <RigidBody position={[0.5, 0, 0]} ref={j1} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1, 0, 0]} ref={j2} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1.5, 0, 0]} ref={j3} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[2, -pin, 0]} ref={card} {...segmentProps} type={dragged ? "kinematicPosition" : "dynamic"}>
          <CuboidCollider args={[CARD_W / 2, CARD_H / 2, 0.02]} />
          <group
            onPointerOver={() => hover(true)}
            onPointerOut={() => hover(false)}
            onPointerUp={(e) => {
              (e.target as Element).releasePointerCapture(e.pointerId);
              drag(false);
            }}
            onPointerDown={(e) => {
              (e.target as Element).setPointerCapture(e.pointerId);
              drag(new THREE.Vector3().copy(e.point).sub(vec.copy(card.current!.translation() as THREE.Vector3)));
            }}
          >
            {/* Badan kartu (tepi) */}
            <RoundedBox args={[CARD_W, CARD_H, 0.03]} radius={0.06} smoothness={4}>
              <meshPhysicalMaterial color="#3a3a3a" roughness={0.4} metalness={0.3} clearcoat={1} />
            </RoundedBox>
            <mesh position={[0, 0, 0.0155]}>
              <planeGeometry args={[CARD_W, CARD_H]} />
              <meshPhysicalMaterial
                map={front}
                transparent
                roughness={0.35}
                metalness={0.05}
                clearcoat={isMobile ? 0 : 1}
                clearcoatRoughness={0.12}
              />
            </mesh>
            <mesh position={[0, 0, -0.0155]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[CARD_W, CARD_H]} />
              <meshPhysicalMaterial map={back} transparent roughness={0.4} clearcoat={isMobile ? 0 : 1} />
            </mesh>
            {/* Penjepit logam */}
            <mesh position={[0, CARD_H / 2 + 0.02, 0]}>
              <boxGeometry args={[0.36, 0.14, 0.06]} />
              <meshStandardMaterial color="#c9c9c9" metalness={1} roughness={0.25} />
            </mesh>
            <mesh position={[0, pin - 0.04, 0]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.09, 0.022, 12, 32]} />
              <meshStandardMaterial color="#c9c9c9" metalness={1} roughness={0.25} />
            </mesh>
          </group>
        </RigidBody>
      </group>
      <mesh ref={band}>
        <meshLineGeometry />
        <meshLineMaterial
          color="white"
          depthTest={false}
          resolution={isMobile ? [1000, 2000] : [1000, 1000]}
          useMap={1}
          map={strap}
          repeat={[-1, 1]}
          lineWidth={0.9}
        />
      </mesh>
    </>
  );
}
