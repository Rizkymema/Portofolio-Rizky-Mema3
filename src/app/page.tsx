import About from "@/components/About";
import Certificates from "@/components/Certificates";
import Experience from "@/components/Experience";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Menu from "@/components/Menu";
import Skills from "@/components/Skills";
import SmoothScroll from "@/components/SmoothScroll";
import Work from "@/components/Work";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Menu />
      {/* Konten utama menutupi footer; footer terbuka dari bawah saat halaman habis. */}
      <main className="relative z-10 bg-ink shadow-[0_30px_60px_rgba(0,0,0,0.5)] md:rounded-b-[48px]">
        {/* Hero menempel di dalam pembungkus ini; bagian Tentang naik menumpuk di atasnya saat di-scroll.
            id "beranda" ada di pembungkus (bukan di hero yang sticky) supaya link Beranda selalu lompat ke paling atas. */}
        <div id="beranda" className="relative">
          <Hero />
          <About />
        </div>
        <Work />
        <Skills />
        <Experience />
        <Certificates />
      </main>
      <Footer />
    </>
  );
}
