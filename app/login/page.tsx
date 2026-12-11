"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-3 group">
          <div className="relative h-14 w-14 transition-transform duration-300 group-hover:scale-105">
            <Image
              src="/sinigen-logo.png"
              alt="SINIGEN INGENIERÍA"
              fill
              priority
              unoptimized
              className="object-contain"
            />
          </div>
          <div className="flex flex-col text-left">
            <span className="font-extrabold text-slate-900 tracking-wider text-xl leading-none font-sans group-hover:text-sky-600 transition-colors">
              SINIGEN
            </span>
            <span className="text-[11px] font-bold tracking-[0.22em] text-sky-600 uppercase leading-tight mt-0.5">
              INGENIERÍA
            </span>
          </div>
        </Link>

        <h2 className="mt-6 text-center text-2xl font-bold tracking-tight text-slate-900">
          Portal de Clientes & Empresas
        </h2>
        <p className="mt-2 text-center text-xs text-slate-500">
          Accedé al seguimiento de tus pedidos, cotizaciones CAD y planos
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-sm border border-slate-200 sm:rounded-2xl sm:px-10">
          <button
            type="button"
            className="w-full flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-xs hover:bg-slate-50 hover:border-slate-300 transition-all cursor-pointer"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.4 9 5 12 5z"
              />
              <path
                fill="#4285F4"
                d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"
              />
              <path
                fill="#FBBC05"
                d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3 0-.8.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 12.3 0 15.2s.7 5.5 1.9 7.9l3.7-2.9z"
              />
              <path
                fill="#34A853"
                d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.4-6.4-5.2L1.9 16c1.8 3.7 5.6 6.3 10.1 6.3z"
              />
            </svg>
            <span>Continuar con Google</span>
          </button>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>Acceso seguro protegido por autenticación corporativa</span>
          </div>

          <div className="mt-6 text-center border-t border-slate-100 pt-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-sky-600 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Volver al sitio principal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

