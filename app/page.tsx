import Image from "next/image";
import Link from "next/link";
import Navbar from "../components/navbar";
import Carousel from "../components/carousel";
import InteractiveSections from "../components/interactive-sections";

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-50 text-slate-900 font-sans selection:bg-sky-500 selection:text-white">
      <Navbar />
      <Carousel />

      <main className="w-full bg-slate-50 flex flex-col flex-1">
        <InteractiveSections />
      </main>

      {/* Footer limpio y simple */}
      <footer className="bg-slate-900 text-slate-400 py-8 px-4 sm:px-6 lg:px-8 border-t border-slate-800">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative h-9 w-9 shrink-0">
              <Image
                src="/sinigen-logo-white.png"
                alt="SINIGEN INGENIERÍA"
                fill
                unoptimized
                className="object-contain"
              />
            </div>
            <div>
              <p className="text-sm font-bold text-white leading-none">
                SINIGEN <span className="text-sky-400">INGENIERÍA</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Equipos industriales, corte láser y plegado de chapas · Buenos Aires
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs">
            <Link href="#productos-estandarizados" className="hover:text-white transition">
              Productos
            </Link>
            <Link href="#corte-y-plegado" className="hover:text-white transition">
              Corte y Plegado
            </Link>
            <Link href="#ingenieria" className="hover:text-white transition">
              Ingeniería
            </Link>
            <Link href="#contacto" className="hover:text-white transition">
              Contacto
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
