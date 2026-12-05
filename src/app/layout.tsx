import type { Metadata, Viewport } from "next";
import { Anton, Caveat, Fragment_Mono, Geist, League_Gothic, Pinyon_Script } from "next/font/google";
import MotionProvider from "@/components/MotionProvider";
import "./globals.css";

const league = League_Gothic({ subsets: ["latin"], variable: "--font-league", display: "swap" });
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton", display: "swap" });
const pinyon = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--font-pinyon", display: "swap" });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const caveat = Caveat({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-caveat", display: "swap" });
const fragment = Fragment_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-fragment",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Rizky Mema — Software Engineer",
  description:
    "Portofolio Rizky Mema, software engineer dan konten kreator. Aplikasi web dan AI dari antarmuka sampai server.",
};

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${league.variable} ${anton.variable} ${pinyon.variable} ${geist.variable} ${fragment.variable} ${caveat.variable}`}
    >
      <body className="grain">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
