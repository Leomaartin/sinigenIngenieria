"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShoppingCart,
  Crown,
  Menu,
  X,
  Package,
  Wrench,
  Compass,
  Phone,
  ChevronRight,
} from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useSiteContent } from "@/lib/use-site-content";

type SectionType = "standard" | "custom" | "engineering" | "hire";

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export default function Navbar() {
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { totalItems: cartCount } = useCart();
  const site = useSiteContent();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    let cancelled = false;
    const fetchUnread = async () => {
      try {
        const res = await fetch("/api/admin/notificaciones?unread=true", {
          cache: "no-store",
        });
        if (!cancelled && res.ok) {
          const json = await res.json();
          if (json.success && typeof json.unreadCount === "number") {
            setUnreadNotifications(json.unreadCount);
          }
        }
      } catch {
        // Silencioso si no hay conexión momentánea
      }
    };

    fetchUnread();
    const timer = setInterval(fetchUnread, 20000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  const modules: Array<{
    section: SectionType;
    hash: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      section: "standard",
      hash: "#productos-estandarizados",
      label: site.productos.nombrePestana || "Productos",
      icon: Package,
    },
    {
      section: "custom",
      hash: "#corte-y-plegado",
      label: site.corte.nombrePestana || "Corte y Plegado",
      icon: Wrench,
    },
    {
      section: "engineering",
      hash: "#ingenieria",
      label: site.ingenieria.nombrePestana || "Ingeniería",
      icon: Compass,
    },
    {
      section: "hire",
      hash: "#contacto",
      label: site.contacto.nombrePestana || "Contacto",
      icon: Phone,
    },
  ];

  const handleModuleNavigate = (section: SectionType, hash: string) => {
    setMobileMenuOpen(false);
    if (pathname === "/") {
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", hash);
        window.dispatchEvent(new CustomEvent("open-section", { detail: section }));
        document
          .getElementById("seccion-principal")
          ?.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      router.push(`/${hash}`);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md shadow-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2 sm:px-6 lg:px-8">
          {/* Logo SINIGEN INGENIERIA */}
          <Link href="/" className="group flex items-center gap-2.5 sm:gap-3 py-1 shrink-0">
            <div className="relative h-10 sm:h-11 w-10 sm:w-11 transition-transform duration-300 group-hover:scale-105 shrink-0">
              <Image
                src="/sinigen-logo.png"
                alt="SINIGEN INGENIERÍA"
                fill
                priority
                unoptimized
                className="object-contain"
              />
            </div>
            <div className="flex flex-col justify-center">
              <span className="font-extrabold text-slate-900 tracking-wider text-base sm:text-lg leading-none font-sans group-hover:text-sky-600 transition-colors">
                SINIGEN
              </span>
              <span className="text-[9.5px] sm:text-[11px] font-bold tracking-[0.22em] text-sky-600 uppercase leading-tight mt-0.5">
                INGENIERÍA
              </span>
            </div>
          </Link>

          {/* Acciones: Panel Admin, Carrito, Login Desktop y Hamburguesa Móvil */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Acceso Panel Admin & Notificaciones */}
            <Link
              href="/admin"
              aria-label="Panel de Administrador y Notificaciones"
              title="Panel de Administrador y Notificaciones"
              className="group relative flex h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 sm:px-3 text-slate-700 transition-all duration-200 hover:border-sky-300 hover:bg-white hover:text-sky-700 shadow-xs"
            >
              <Crown className="h-4.5 w-4.5 transition-transform duration-200 group-hover:scale-110" />
              <span className="hidden sm:inline text-xs font-semibold">Admin</span>
              {unreadNotifications > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 px-1 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white shadow-md shadow-red-600/40 animate-pulse">
                  {unreadNotifications > 99 ? "99+" : unreadNotifications}
                </span>
              )}
            </Link>

            {/* Carrito de Compras */}
            <Link
              href="/carrito"
              aria-label="Carrito de compras"
              className="group relative flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50/80 text-slate-700 transition-all duration-200 hover:border-slate-300 hover:bg-white hover:text-slate-950 shadow-xs"
            >
              <ShoppingCart className="h-5 w-5 transition-transform duration-200 group-hover:scale-110" />
              {cartCount > 0 ? (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-sky-600 text-[11px] font-bold text-white shadow-md shadow-sky-600/50 animate-pulse">
                  {cartCount}
                </span>
              ) : (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-slate-100 text-[10px] text-slate-500 border border-slate-200">
                  0
                </span>
              )}
            </Link>

            {/* Botón Login con Google (Solo Desktop) */}
            <button
              type="button"
              className="hidden sm:flex group items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 shadow-xs transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950 active:scale-95 cursor-pointer"
            >
              <GoogleIcon />
              <span>Continuar con Google</span>
            </button>

            {/* Menú Hamburguesa (Solo Celular, reemplaza el botón de Google en móvil) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={mobileMenuOpen}
              className="flex sm:hidden h-10 items-center justify-center gap-1.5 rounded-lg border border-sky-600 bg-sky-600 px-3 text-white hover:bg-sky-700 transition cursor-pointer shadow-xs"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              <span className="text-xs font-bold">Menú</span>
            </button>
          </div>
        </div>
      </header>

      {/* Fondo oscuro superpuesto del Menú Lateral Móvil */}
      <div
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-[2px] transition-opacity duration-300 sm:hidden ${
          mobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Cajón Lateral Móvil por encima del contenido (sin ocupar espacio en el flujo) */}
      <aside
        aria-label="Menú principal móvil"
        aria-hidden={!mobileMenuOpen}
        className={`fixed top-0 right-0 z-[60] flex h-dvh w-[280px] max-w-[82vw] flex-col border-l border-slate-200 bg-white shadow-2xl transition-transform duration-300 ease-out sm:hidden ${
          mobileMenuOpen ? "translate-x-0" : "translate-x-full pointer-events-none"
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
          <div className="flex flex-col">
            <span className="font-extrabold text-slate-900 tracking-wider text-sm leading-none">
              SINIGEN
            </span>
            <span className="text-[9px] font-bold tracking-[0.22em] text-sky-600 uppercase mt-0.5">
              INGENIERÍA
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Cerrar menú"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <p className="px-2 pb-2 text-xs font-bold uppercase tracking-wider text-sky-700">
            Secciones del sitio
          </p>

          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.section}
                type="button"
                onClick={() => handleModuleNavigate(mod.section, mod.hash)}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-sky-50 hover:text-sky-700 transition cursor-pointer"
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 text-sky-600" />
                  {mod.label}
                </span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>
            );
          })}

          <div className="my-2 border-t border-slate-100 pt-2 space-y-1">
            <Link
              href="/carrito"
              onClick={() => setMobileMenuOpen(false)}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-sky-50 hover:text-sky-700 transition"
            >
              <span className="flex items-center gap-3">
                <ShoppingCart className="h-4 w-4 text-sky-600" />
                Carrito de Compras
              </span>
              <span className="flex items-center gap-2">
                {cartCount > 0 && (
                  <span className="rounded-full bg-sky-600 px-2 py-0.5 text-[11px] font-bold text-white">
                    {cartCount}
                  </span>
                )}
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </span>
            </Link>

            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-sky-50 hover:text-sky-700 transition"
            >
              <span className="flex items-center gap-3">
                <Crown className="h-4 w-4 text-sky-600" />
                Panel de Administración
              </span>
              <span className="flex items-center gap-2">
                {unreadNotifications > 0 && (
                  <span className="rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white">
                    {unreadNotifications > 99 ? "99+" : unreadNotifications}
                  </span>
                )}
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </span>
            </Link>
          </div>
        </nav>

        <div className="border-t border-slate-200 bg-slate-50/70 p-4">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 shadow-xs hover:bg-slate-50 active:scale-[0.99] transition cursor-pointer"
          >
            <GoogleIcon />
            <span>Continuar con Google</span>
          </button>
        </div>
      </aside>
    </>
  );
}

