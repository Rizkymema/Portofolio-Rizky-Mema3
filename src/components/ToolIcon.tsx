import { tools } from "@/data/tools";

/** Logo alat (file SVG di public/icons). */
export function ToolLogo({ name, className = "" }: { name: string; className?: string }) {
  const t = tools[name];
  if (!t) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/icons/${t.file}`} alt={t.label} className={`object-contain ${className}`} draggable={false} />;
}

/** Ubin ikon bergaya aplikasi: latar gelap bernuansa warna merek, logo di tengah. */
export function ToolTile({ name, className = "" }: { name: string; className?: string }) {
  const t = tools[name];
  if (!t) return null;
  return (
    <span
      className={`grid aspect-square place-items-center rounded-[24%] border shadow-[0_18px_40px_rgba(0,0,0,0.45)] ${className}`}
      style={{
        background: `linear-gradient(145deg, color-mix(in oklab, ${t.tint} 24%, #0b0c10), #07080b 75%)`,
        borderColor: `color-mix(in oklab, ${t.tint} 35%, transparent)`,
      }}
      title={t.label}
    >
      <ToolLogo name={name} className="h-[54%] w-[54%]" />
    </span>
  );
}
