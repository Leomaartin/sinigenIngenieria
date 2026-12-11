"use client";

import React, { useState, useEffect } from "react";
import {
  Send,
  CheckCircle2,
  Building,
  Layers,
  Footprints,
  Compass,
  FileCode2,
  ShieldCheck,
  FileUp,
  Loader2,
  AlertCircle,
  MapPin,
  Ruler,
  Clock,
  FileCheck,
  MessageSquare,
} from "lucide-react";
import { useSiteContent } from "@/lib/use-site-content";
import { soloDigitos } from "@/lib/site-content";

const ICON_BY_ID: Record<string, any> = {
  "nave-galpon": Building,
  entrepiso: Layers,
  "escalera-pasarela": Footprints,
  "soporte-torre": Compass,
  "maquinaria-tolva": FileCode2,
  otro: ShieldCheck,
};

export default function StructuralQuoteForm() {
  const { ingenieria, contacto } = useSiteContent();
  const { campos } = ingenieria;

  const [selectedStructure, setSelectedStructure] = useState<string>(
    ingenieria.tipologias[0]?.nombre || "Nave / Tinglado / Galpón"
  );
  const [serviceType, setServiceType] = useState<string>(
    ingenieria.alcances[0] || "Memoria de Cálculo"
  );
  const [ubicacionObra, setUbicacionObra] = useState<string>("");
  const [largo, setLargo] = useState<string>("");
  const [ancho, setAncho] = useState<string>("");
  const [altura, setAltura] = useState<string>("");
  const [descripcion, setDescripcion] = useState<string>("");
  const [nombreCliente, setNombreCliente] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [telefono, setTelefono] = useState<string>("");
  const [archivoPlano, setArchivoPlano] = useState<string>("");

  useEffect(() => {
    const names = ingenieria.tipologias.map((t) => t.nombre);
    if (names.length > 0 && !names.includes(selectedStructure)) {
      setSelectedStructure(names[0]);
    }
  }, [ingenieria.tipologias, selectedStructure]);

  useEffect(() => {
    if (ingenieria.alcances.length > 0 && !ingenieria.alcances.includes(serviceType)) {
      setServiceType(ingenieria.alcances[0]);
    }
  }, [ingenieria.alcances, serviceType]);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    const descPartes = [
      campos.descripcion.enabled ? descripcion.trim() : "",
      campos.archivo.enabled && archivoPlano.trim()
        ? `[Plano/Referencia: ${archivoPlano.trim()}]`
        : "",
    ].filter(Boolean);

    try {
      const response = await fetch("/api/pedidos-calculo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipoEstructura: campos.tipoEstructura.enabled
            ? selectedStructure
            : "General",
          alcanceServicio: campos.alcance.enabled
            ? serviceType
            : "Cálculo de ingeniería",
          ubicacionObra: campos.ubicacion.enabled
            ? ubicacionObra || "No especificada"
            : "No especificada",
          largo: campos.largo.enabled ? largo : undefined,
          ancho: campos.ancho.enabled ? ancho : undefined,
          altura: campos.altura.enabled ? altura : undefined,
          descripcion: descPartes.join("\n") || "Solicitud de cálculo de ingeniería",
          nombreCliente: campos.nombre.enabled ? nombreCliente : "Cliente Web",
          email: campos.email.enabled ? email : "sin-email@web.local",
          telefono: campos.telefono.enabled ? telefono || "No especificado" : "No especificado",
          archivoPlano: campos.archivo.enabled && archivoPlano ? archivoPlano : undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Ocurrió un error al enviar la solicitud.");
      }

      setIsSubmitted(true);
      setUbicacionObra("");
      setLargo("");
      setAncho("");
      setAltura("");
      setDescripcion("");
      setNombreCliente("");
      setEmail("");
      setTelefono("");
      setArchivoPlano("");
    } catch (err: any) {
      setErrorMessage(err.message || "Error de conexión al guardar el pedido.");
    } finally {
      setIsLoading(false);
    }
  };

  const waDigits = soloDigitos(contacto.whatsapp) || "5491158239941";
  const anyDimensionEnabled =
    campos.largo.enabled || campos.ancho.enabled || campos.altura.enabled;

  if (isSubmitted) {
    return (
      <div className="rounded-3xl bg-gradient-to-b from-white to-slate-50 border border-slate-200 p-8 sm:p-10 text-center shadow-lg animate-in fade-in zoom-in-95 duration-300">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 mb-4 shadow-sm">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 uppercase tracking-wider mb-2">
          Pedido de Cálculo Registrado
        </span>
        <h4 className="text-xl sm:text-2xl font-black text-slate-900 mb-2">
          {ingenieria.tituloExito}
        </h4>
        <p className="text-sm text-slate-600 max-w-lg mx-auto mb-6 leading-relaxed">
          {ingenieria.mensajeExito}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setIsSubmitted(false)}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800 hover:bg-slate-100 transition shadow-sm"
          >
            Cotizar otra estructura o equipo
          </button>
          <a
            href={`https://wa.me/${waDigits}?text=${encodeURIComponent("Hola SINIGEN INGENIERÍA, acabo de enviar un pedido de cálculo estructural")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700 transition shadow-sm"
          >
            <MessageSquare className="h-4 w-4" />
            Avisar por WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errorMessage && (
        <div className="flex items-center gap-3 rounded-xl bg-red-50 border border-red-200 p-4 text-xs font-medium text-red-700 animate-in fade-in">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* 1. Selector Visual del Tipo de Estructura */}
      {campos.tipoEstructura.enabled && ingenieria.tipologias.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <label className="block text-xs sm:text-sm font-bold text-slate-900 uppercase tracking-wider">
              {campos.tipoEstructura.label}{" "}
              {campos.tipoEstructura.required && <span className="text-sky-600">*</span>}
            </label>
            {campos.tipoEstructura.helperText && (
              <span className="text-[11px] text-slate-500 font-semibold">
                {campos.tipoEstructura.helperText}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {ingenieria.tipologias.map((opt) => {
              const Icon = ICON_BY_ID[opt.id] || Compass;
              const isSelected = selectedStructure === opt.nombre;

              return (
                <button
                  type="button"
                  key={opt.id || opt.nombre}
                  onClick={() => setSelectedStructure(opt.nombre)}
                  className={`text-left p-3.5 rounded-2xl border transition-all duration-200 flex flex-col justify-between cursor-pointer ${
                    isSelected
                      ? "bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-slate-900/10 -translate-y-0.5"
                      : "bg-white text-slate-800 border-slate-200 hover:border-slate-300 hover:bg-slate-50/70"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        isSelected ? "bg-sky-600 text-white" : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    {opt.badge && (
                      <span
                        className={`text-[9px] sm:text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                          isSelected ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {opt.badge}
                      </span>
                    )}
                  </div>

                  <div>
                    <h4 className="text-xs sm:text-sm font-bold leading-snug">{opt.nombre}</h4>
                    {opt.descripcion && (
                      <p
                        className={`text-[11px] mt-1 leading-snug line-clamp-2 ${
                          isSelected ? "text-slate-300" : "text-slate-500"
                        }`}
                      >
                        {opt.descripcion}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Alcance del Servicio y Ubicación de Obra */}
      {(campos.alcance.enabled || campos.ubicacion.enabled) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {campos.alcance.enabled && ingenieria.alcances.length > 0 && (
            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-900 uppercase tracking-wider mb-1.5">
                {campos.alcance.label}{" "}
                {campos.alcance.required && <span className="text-sky-600">*</span>}
              </label>
              <select
                value={serviceType}
                required={campos.alcance.required}
                onChange={(e) => setServiceType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-sky-600 focus:bg-white focus:ring-2 focus:ring-sky-600/10 cursor-pointer font-medium"
              >
                {ingenieria.alcances.map((alc) => (
                  <option key={alc} value={alc}>
                    {alc}
                  </option>
                ))}
              </select>
            </div>
          )}

          {campos.ubicacion.enabled && (
            <div>
              <label className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-900 uppercase tracking-wider mb-1.5">
                <span>
                  {campos.ubicacion.label}{" "}
                  {campos.ubicacion.required && <span className="text-sky-600">*</span>}
                </span>
                {campos.ubicacion.helperText && (
                  <span className="text-[11px] text-slate-500 font-medium normal-case">
                    {campos.ubicacion.helperText}
                  </span>
                )}
              </label>
              <div className="relative">
                <input
                  type="text"
                  required={campos.ubicacion.required}
                  value={ubicacionObra}
                  onChange={(e) => setUbicacionObra(e.target.value)}
                  placeholder={campos.ubicacion.placeholder}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white pl-9 pr-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-sky-600 focus:bg-white focus:ring-2 focus:ring-sky-600/10"
                />
                <MapPin className="h-4 w-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Dimensiones y Parámetros */}
      {anyDimensionEnabled && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
          <div className="flex items-center gap-1.5 mb-2.5">
            <Ruler className="h-4 w-4 text-sky-600 shrink-0" />
            <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-900">
              {ingenieria.tituloDimensiones}
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {campos.largo.enabled && (
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  {campos.largo.label}{" "}
                  {campos.largo.required && <span className="text-sky-600">*</span>}
                </label>
                <input
                  type="text"
                  required={campos.largo.required}
                  value={largo}
                  onChange={(e) => setLargo(e.target.value)}
                  placeholder={campos.largo.placeholder}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-1 focus:ring-sky-600"
                />
              </div>
            )}

            {campos.ancho.enabled && (
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  {campos.ancho.label}{" "}
                  {campos.ancho.required && <span className="text-sky-600">*</span>}
                </label>
                <input
                  type="text"
                  required={campos.ancho.required}
                  value={ancho}
                  onChange={(e) => setAncho(e.target.value)}
                  placeholder={campos.ancho.placeholder}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-1 focus:ring-sky-600"
                />
              </div>
            )}

            {campos.altura.enabled && (
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  {campos.altura.label}{" "}
                  {campos.altura.required && <span className="text-sky-600">*</span>}
                </label>
                <input
                  type="text"
                  required={campos.altura.required}
                  value={altura}
                  onChange={(e) => setAltura(e.target.value)}
                  placeholder={campos.altura.placeholder}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-1 focus:ring-sky-600"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Descripción del Proyecto */}
      {campos.descripcion.enabled && (
        <div>
          <label className="block text-xs sm:text-sm font-bold text-slate-900 uppercase tracking-wider mb-1.5">
            {campos.descripcion.label}{" "}
            {campos.descripcion.required && <span className="text-sky-600">*</span>}
          </label>
          <textarea
            rows={3}
            required={campos.descripcion.required}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder={campos.descripcion.placeholder}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-sky-600 focus:bg-white focus:ring-2 focus:ring-sky-600/10 resize-y"
          />
        </div>
      )}

      {/* Plano CAD */}
      {campos.archivo.enabled && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3 sm:p-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-600">
              <FileUp className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-slate-900">
                {campos.archivo.label}{" "}
                {campos.archivo.required && <span className="text-sky-600">*</span>}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {campos.archivo.helperText || `Envíe su plano a ${ingenieria.emailIngenieria}`}
              </p>
            </div>
          </div>
          <input
            type="text"
            required={campos.archivo.required}
            value={archivoPlano}
            onChange={(e) => setArchivoPlano(e.target.value)}
            placeholder={campos.archivo.placeholder}
            className="mt-2.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-1 focus:ring-sky-600"
          />
        </div>
      )}

      {/* 5. Datos de Contacto */}
      {(campos.nombre.enabled || campos.email.enabled || campos.telefono.enabled) && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2 border-t border-slate-100">
          {campos.nombre.enabled && (
            <div>
              <label className="block text-[11px] sm:text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                {campos.nombre.label}{" "}
                {campos.nombre.required && <span className="text-sky-600">*</span>}
              </label>
              <input
                type="text"
                required={campos.nombre.required}
                value={nombreCliente}
                onChange={(e) => setNombreCliente(e.target.value)}
                placeholder={campos.nombre.placeholder}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-sky-600 focus:bg-white focus:ring-2 focus:ring-sky-600/10"
              />
            </div>
          )}

          {campos.email.enabled && (
            <div>
              <label className="block text-[11px] sm:text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                {campos.email.label}{" "}
                {campos.email.required && <span className="text-sky-600">*</span>}
              </label>
              <input
                type="email"
                required={campos.email.required}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={campos.email.placeholder}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-sky-600 focus:bg-white focus:ring-2 focus:ring-sky-600/10"
              />
            </div>
          )}

          {campos.telefono.enabled && (
            <div>
              <label className="block text-[11px] sm:text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                {campos.telefono.label}{" "}
                {campos.telefono.required && <span className="text-sky-600">*</span>}
              </label>
              <input
                type="tel"
                required={campos.telefono.required}
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder={campos.telefono.placeholder}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-sky-600 focus:bg-white focus:ring-2 focus:ring-sky-600/10"
              />
            </div>
          )}
        </div>
      )}

      <div className="space-y-3 pt-1">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full group inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-sky-600 py-3.5 px-6 text-sm sm:text-base font-bold text-white shadow-md hover:shadow-lg transition-all duration-300 active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-slate-300" />
              Procesando solicitud de cálculo...
            </>
          ) : (
            <>
              <Send className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              {ingenieria.textoBoton}
            </>
          )}
        </button>

        <div className="grid grid-cols-3 gap-2 text-center pt-2.5 border-t border-slate-100">
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-600">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            <span>Firma Matriculada</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-600">
            <Clock className="h-3.5 w-3.5 text-sky-500" />
            <span>Respuesta &lt; 24h</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-600">
            <FileCheck className="h-3.5 w-3.5 text-blue-500" />
            <span>Normas CIRSOC</span>
          </div>
        </div>
      </div>
    </form>
  );
}
