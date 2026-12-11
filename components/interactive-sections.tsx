"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import ContactForm from "./contact-form";
import StructuralQuoteForm from "./structural-quote-form";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageSquare,
  Search,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { standardLaserProducts, formatARS, Product } from "@/lib/products";
import { useSiteContent } from "@/lib/use-site-content";
import { soloDigitos } from "@/lib/site-content";

export type SectionType = "standard" | "custom" | "engineering" | "hire";

export default function InteractiveSections() {
  const site = useSiteContent();
  const [activeSection, setActiveSection] = useState<SectionType>("standard");
  const [displayedSection, setDisplayedSection] = useState<SectionType>("standard");
  const [isTransitioning, setIsTransitioning] = useState(false);

  const tabs: { id: SectionType; label: string; hash: string }[] = [
    {
      id: "standard",
      label: site.productos.nombrePestana || "Productos",
      hash: "#productos-estandarizados",
    },
    {
      id: "custom",
      label: site.corte.nombrePestana || "Corte y Plegado",
      hash: "#corte-y-plegado",
    },
    {
      id: "engineering",
      label: site.ingenieria.nombrePestana || "Ingeniería",
      hash: "#ingenieria",
    },
    {
      id: "hire",
      label: site.contacto.nombrePestana || "Contacto",
      hash: "#contacto",
    },
  ];

  // Búsqueda en base de datos para Productos Estándar
  const [searchQuery, setSearchQuery] = useState("");
  const [productsList, setProductsList] = useState<Product[]>(standardLaserProducts);
  const [isLoadingSearch, setIsLoadingSearch] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    const fetchProductsFromDb = async () => {
      setIsLoadingSearch(true);
      try {
        const url = `/api/productos`;
        const res = await fetch(url);
        const json = await res.json();

        if (!isCancelled && json.success && Array.isArray(json.data)) {
          const mapped: Product[] = json.data.map((item: any) => {
            const imgs: string[] =
              Array.isArray(item.imagenes) && item.imagenes.length > 0
                ? item.imagenes
                : Array.isArray(item.images) && item.images.length > 0
                  ? item.images
                  : [item.image || "/products/chapa-panel-perforado.jpg"];
            const cantidad = typeof item.cantidad === "number" ? item.cantidad : 0;
            const precio = Number(item.precio ?? item.price ?? 0);
            const descripcion =
              item.descripcion ||
              item.description ||
              "Producto estandarizado en chapa metálica.";

            return {
              id: item.id,
              name: item.nombre || item.name,
              nombre: item.nombre || item.name,
              category: item.categoria || item.category || "Chapas Estándar",
              thickness: item.espesor || item.thickness || "Estándar",
              material: item.material || "Acero al Carbono F-24",
              price: precio,
              precio,
              originalPrice: item.originalPrice ?? Math.round(precio * 1.15),
              rating: item.rating ?? 5.0,
              reviews: item.reviews ?? 12,
              image: imgs[0],
              images: imgs,
              imagenes: imgs,
              badge: cantidad > 0 ? item.badge || "En Stock" : "Sin Stock",
              description: descripcion,
              descripcion,
              fullDescription: item.fullDescription || descripcion,
              dimensions: item.dimensiones || item.dimensions || "Medida estándar",
              weight: item.weight || "Según espesor",
              cuttingTolerance: item.cuttingTolerance || "± 0.05 mm",
              finishOptions: item.finishOptions || ["Natural", "Pintura Industrial"],
              cantidad,
              inStock: cantidad > 0,
            };
          });

          setProductsList(mapped);
        }
      } catch (err) {
        console.error("Error al consultar productos en BD:", err);
      } finally {
        if (!isCancelled) {
          setIsLoadingSearch(false);
        }
      }
    };

    const timer = setTimeout(() => {
      fetchProductsFromDb();
    }, 200);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, []);

  const normalizeText = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

  const visibleProducts = productsList.filter((p) => {
    const q = normalizeText(searchQuery);
    if (!q) return true;
    return q
      .split(/\s+/)
      .every((word) =>
        normalizeText(`${p.name} ${p.category || ""} ${p.material || ""} ${p.thickness || ""}`).includes(word)
      );
  });

  const switchSection = (next: SectionType, hash?: string) => {
    if (next === activeSection) return;
    setActiveSection(next);
    if (hash && typeof window !== "undefined") {
      window.history.replaceState(null, "", hash);
    }
    setIsTransitioning(true);
    setTimeout(() => {
      setDisplayedSection(next);
      setIsTransitioning(false);
    }, 150);
  };

  useEffect(() => {
    const syncFromHash = () => {
      const h = window.location.hash;
      if (h === "#productos-estandarizados" || h === "#equipos-industriales") {
        setActiveSection("standard");
        setDisplayedSection("standard");
      } else if (h === "#proyectos-personalizados" || h === "#corte-y-plegado") {
        setActiveSection("custom");
        setDisplayedSection("custom");
      } else if (h === "#ingenieria-estructuras" || h === "#ingenieria") {
        setActiveSection("engineering");
        setDisplayedSection("engineering");
      } else if (h === "#sobre-nosotros" || h === "#contratanos" || h === "#contacto") {
        setActiveSection("hire");
        setDisplayedSection("hire");
      }
    };

    const handleOpenSection = (e: Event) => {
      const detail = (e as CustomEvent<SectionType>).detail;
      if (!detail) return;
      setActiveSection((prev) => {
        if (prev === detail) return prev;
        setIsTransitioning(true);
        setTimeout(() => {
          setDisplayedSection(detail);
          setIsTransitioning(false);
        }, 150);
        return detail;
      });
    };

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("open-section", handleOpenSection);

    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("open-section", handleOpenSection);
    };
  }, []);

  const waDigits = soloDigitos(site.contacto.whatsapp) || "5491158239941";
  const telDigits = soloDigitos(site.contacto.telefono) || "5401148923300";

  return (
    <div id="seccion-principal" className="w-full bg-slate-50 text-slate-900 scroll-mt-16">
      {/* Barra simple y centrada con efecto de línea inferior (solo desktop/tablet; en celular va en el menú hamburguesa) */}
      <div className="hidden sm:block bg-white border-b border-slate-200 sticky top-[61px] z-30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center justify-center gap-6 sm:gap-10 overflow-x-auto py-3.5 no-scrollbar">
            {tabs.map((tab) => {
              const isActive = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchSection(tab.id, tab.hash)}
                  className={`group relative py-2 whitespace-nowrap text-sm sm:text-base transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? "font-semibold text-slate-950"
                      : "font-medium text-slate-600 hover:text-slate-950"
                  }`}
                >
                  {tab.label}
                  <span
                    className={`absolute bottom-0 left-0 h-0.5 bg-sky-600 rounded-full transition-all duration-300 ease-out ${
                      isActive ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                  />
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Contenido de la sección activa con transición suave */}
      <div
        className={`mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 transition-all duration-200 ease-out ${
          isTransitioning ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"
        }`}
      >
        <div key={displayedSection} className="animate-section-in">
          {/* ============================================================
              1. PRODUCTOS ESTANDARIZADOS EN CHAPA
             ============================================================ */}
          {displayedSection === "standard" && (
            <section id="productos-estandarizados" className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                    {site.productos.titulo}
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    {site.productos.subtitulo}
                  </p>
                </div>

                {site.productos.buscador.enabled && (
                  <div className="w-full sm:w-72 relative">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={site.productos.buscador.placeholder}
                      aria-label={site.productos.buscador.label}
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-9 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15"
                    />
                    <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    {isLoadingSearch ? (
                      <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-slate-400" />
                    ) : searchQuery ? (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-800 p-1 cursor-pointer"
                      >
                        ✕
                      </button>
                    ) : null}
                  </div>
                )}
              </div>

              {visibleProducts.length === 0 && !isLoadingSearch ? (
                <div className="py-14 text-center bg-white rounded-2xl border border-slate-200 p-8 max-w-md mx-auto">
                  <p className="text-sm font-semibold text-slate-900">
                    {site.productos.textoSinResultados}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="mt-4 px-4 py-2 rounded-xl bg-slate-900 text-xs font-semibold text-white hover:bg-sky-600 transition cursor-pointer"
                  >
                    Ver todos los productos
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {visibleProducts.map((product) => (
                    <Link
                      key={product.id}
                      href={`/detalle?id=${product.id}`}
                      className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 hover:border-sky-400 hover:shadow-md transition-all duration-200 cursor-pointer"
                    >
                      <div>
                        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-slate-100">
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            unoptimized
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <h3 className="mt-3.5 text-sm sm:text-base font-semibold text-slate-900 group-hover:text-sky-600 transition-colors line-clamp-2">
                          {product.name}
                        </h3>
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-100">
                        <span className="text-base sm:text-lg font-bold text-slate-900 font-mono">
                          {formatARS(product.price)}{" "}
                          <span className="text-[11px] text-slate-400 font-sans uppercase font-medium">
                            ARS
                          </span>
                        </span>
                        <p
                          className={`mt-1 text-xs font-semibold ${
                            product.cantidad > 0 ? "text-emerald-600" : "text-red-600"
                          }`}
                        >
                          {product.cantidad > 0
                            ? `${product.cantidad} ${
                                product.cantidad === 1 ? "unidad disponible" : "unidades disponibles"
                              }`
                            : "Sin stock"}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ============================================================
              2. CORTE LÁSER Y PLEGADO (SOLICITAR PRESUPUESTO)
             ============================================================ */}
          {displayedSection === "custom" && (
            <section id="corte-y-plegado" className="max-w-3xl mx-auto space-y-6">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  {site.corte.titulo}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {site.corte.descripcion}
                </p>
                {site.corte.emailPlanos && (
                  <p className="text-xs text-slate-500">
                    También podés enviar tus planos por correo a{" "}
                    <a
                      href={`mailto:${site.corte.emailPlanos}`}
                      className="font-mono font-semibold text-sky-600 hover:underline"
                    >
                      {site.corte.emailPlanos}
                    </a>
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
                <ContactForm />
              </div>
            </section>
          )}

          {/* ============================================================
              3. INGENIERÍA Y CÁLCULOS
             ============================================================ */}
          {displayedSection === "engineering" && (
            <section id="ingenieria" className="max-w-3xl mx-auto space-y-6">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  {site.ingenieria.titulo}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {site.ingenieria.descripcion}
                </p>
                {site.ingenieria.emailIngenieria && (
                  <p className="text-xs text-slate-500">
                    Consultas técnicas directas a{" "}
                    <a
                      href={`mailto:${site.ingenieria.emailIngenieria}`}
                      className="font-mono font-semibold text-sky-600 hover:underline"
                    >
                      {site.ingenieria.emailIngenieria}
                    </a>
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
                <StructuralQuoteForm />
              </div>
            </section>
          )}

          {/* ============================================================
              4. CONTACTO DIRECTO (SIMPLE Y CLARO)
             ============================================================ */}
          {displayedSection === "hire" && (
            <section id="contacto" className="max-w-4xl mx-auto space-y-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  {site.contacto.titulo}
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  {site.contacto.subtitulo}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100 overflow-hidden shadow-xs">
                <a
                  href={`https://wa.me/${waDigits}?text=${encodeURIComponent("Hola SINIGEN INGENIERÍA, quiero hacer una consulta")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-5 hover:bg-slate-50 transition"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <MessageSquare className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase">
                        WhatsApp Directo
                      </p>
                      <p className="text-sm sm:text-base font-bold font-mono text-slate-900">
                        {site.contacto.whatsapp}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg">
                    Chatear →
                  </span>
                </a>

                <a
                  href={`tel:+${telDigits}`}
                  className="flex items-center justify-between p-5 hover:bg-slate-50 transition"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                      <Phone className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase">
                        Teléfono de Planta
                      </p>
                      <p className="text-sm sm:text-base font-bold font-mono text-slate-900">
                        {site.contacto.telefono}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-sky-700 bg-sky-50 px-3 py-1.5 rounded-lg">
                    Llamar →
                  </span>
                </a>

                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(site.contacto.email)}&su=${encodeURIComponent("Consulta - SINIGEN INGENIERÍA")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-5 hover:bg-slate-50 transition"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase">
                        Correo para Planos y Consultas
                      </p>
                      <p className="text-sm sm:text-base font-bold font-mono text-slate-900">
                        {site.contacto.email}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg">
                    Escribir →
                  </span>
                </a>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.contacto.direccion)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-5 hover:bg-slate-50 transition"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase">
                        Dirección de Planta
                      </p>
                      <p className="text-sm sm:text-base font-semibold text-slate-900">
                        {site.contacto.direccion}
                      </p>
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 text-slate-400 shrink-0" />
                </a>

                <div className="flex items-center justify-between p-5">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                      <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase">
                        Horarios
                      </p>
                      <p className="text-sm font-medium text-slate-900">
                        {site.contacto.horarios}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Equipo Técnico */}
              {site.contacto.ingenieros.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
                  <p className="text-xs font-mono uppercase tracking-wider text-slate-500 mb-3">
                    Ingenieros a cargo
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    {site.contacto.ingenieros.map((ing, idx) => (
                      <div key={idx}>
                        <p className="font-bold text-slate-900">{ing.nombre}</p>
                        <p className="text-xs text-slate-500">{ing.cargo}</p>
                        {ing.email && (
                          <a
                            href={`mailto:${ing.email}`}
                            className="text-xs font-mono text-sky-600 hover:underline mt-1 inline-block"
                          >
                            {ing.email}
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
