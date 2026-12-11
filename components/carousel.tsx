"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSiteContent } from "@/lib/use-site-content";

const SLIDES = [
  {
    src: "/planta-industrial.jpg",
    alt: "SINIGEN INGENIERÍA - Planta industrial y fabricación de equipos",
  },
  {
    src: "/corte-personalizado.jpg",
    alt: "SINIGEN INGENIERÍA - Servicio de corte láser CNC y plegado de chapas",
  },
  {
    src: "/ingenieria-estructural.jpg",
    alt: "SINIGEN INGENIERÍA - Ingeniería y cálculo estructural",
  },
];

export default function Carousel() {
  const { hero } = useSiteContent();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const goPrev = () => {
    setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const goNext = () => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  };

  return (
    <section
      className="group relative w-full overflow-hidden bg-slate-900"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative h-[300px] sm:h-[420px] w-full overflow-hidden">
        {/* Pista deslizante de imágenes */}
        <div
          className="flex h-full w-full transition-transform duration-700 ease-in-out"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {SLIDES.map((slide, idx) => (
            <div key={slide.src} className="relative h-full min-w-full shrink-0">
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                priority={idx === 0}
                unoptimized
                className="object-cover object-center"
              />
            </div>
          ))}
        </div>

        {/* Degradado lateral oscuro para legibilidad */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent" />

        {/* Contenido principal superpuesto */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end pb-9 sm:pb-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 w-full">
            <div className="max-w-2xl space-y-2">
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white leading-[1.12] drop-shadow">
                {hero.titulo}{" "}
                <span className="text-sky-400">{hero.tituloDestacado}</span>
              </h1>
              <p className="text-xs sm:text-base text-slate-100 leading-relaxed max-w-xl drop-shadow line-clamp-2 sm:line-clamp-none">
                {hero.subtitulo}
              </p>
            </div>
          </div>
        </div>

        {/* Flechas laterales sutiles en desktop */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Imagen anterior"
          className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 items-center justify-center rounded-full bg-slate-950/50 text-white/80 opacity-0 group-hover:opacity-100 hover:bg-slate-950/80 hover:text-white transition cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={goNext}
          aria-label="Siguiente imagen"
          className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 items-center justify-center rounded-full bg-slate-950/50 text-white/80 opacity-0 group-hover:opacity-100 hover:bg-slate-950/80 hover:text-white transition cursor-pointer"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Indicadores de slide */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
          {SLIDES.map((slide, idx) => (
            <button
              key={slide.src}
              type="button"
              onClick={() => setCurrentSlide(idx)}
              aria-label={`Ver imagen ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                currentSlide === idx
                  ? "w-6 bg-sky-400"
                  : "w-2 bg-white/45 hover:bg-white/75"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
