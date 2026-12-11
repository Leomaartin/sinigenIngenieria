"use client";

import React, { useState, useEffect } from "react";
import {
  Send,
  CheckCircle2,
  FileUp,
  Loader2,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  Clock,
  MessageSquare,
} from "lucide-react";
import { useSiteContent } from "@/lib/use-site-content";
import { soloDigitos } from "@/lib/site-content";

export default function ContactForm() {
  const { corte, contacto } = useSiteContent();
  const { campos } = corte;

  const [nombreCliente, setNombreCliente] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [material, setMaterial] = useState(corte.materiales[0] || "Acero al Carbono");
  const [espesor, setEspesor] = useState(corte.espesores[0] || "3.2 mm");
  const [detalle, setDetalle] = useState("");
  const [archivoDxf, setArchivoDxf] = useState("");

  useEffect(() => {
    if (corte.materiales.length > 0 && !corte.materiales.includes(material)) {
      setMaterial(corte.materiales[0]);
    }
  }, [corte.materiales, material]);

  useEffect(() => {
    if (corte.espesores.length > 0 && !corte.espesores.includes(espesor)) {
      setEspesor(corte.espesores[0]);
    }
  }, [corte.espesores, espesor]);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    const detallePartes = [
      campos.detalle.enabled ? detalle.trim() : "",
      campos.archivo.enabled && archivoDxf.trim()
        ? `[Archivo/Plano: ${archivoDxf.trim()}]`
        : "",
    ].filter(Boolean);

    try {
      const response = await fetch("/api/pedidos-personalizados", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombreCliente: campos.nombre.enabled ? nombreCliente : "Cliente Web",
          email: campos.email.enabled ? email : "sin-email@web.local",
          telefono: campos.telefono.enabled ? telefono : "",
          material: campos.material.enabled ? material : "No especificado",
          espesor: campos.espesor.enabled ? espesor : "No especificado",
          detalle: detallePartes.join("\n") || "Solicitud de presupuesto web",
          archivoDxf: campos.archivo.enabled && archivoDxf ? archivoDxf : undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Ocurrió un error al enviar el pedido.");
      }

      setIsSubmitted(true);
      setNombreCliente("");
      setEmail("");
      setTelefono("");
      setDetalle("");
      setArchivoDxf("");
    } catch (err: any) {
      setErrorMessage(err.message || "Error al registrar el pedido personalizado.");
    } finally {
      setIsLoading(false);
    }
  };

  const waDigits = soloDigitos(contacto.whatsapp) || "5491158239941";

  if (isSubmitted) {
    return (
      <div className="rounded-2xl bg-gradient-to-b from-white to-slate-50 border border-slate-200 p-8 sm:p-10 text-center shadow-lg animate-in fade-in zoom-in-95 duration-300">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 mb-5 shadow-sm">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 uppercase tracking-wider mb-2">
          Solicitud Registrada
        </span>
        <h4 className="text-xl sm:text-2xl font-black text-slate-900 mb-2">
          {corte.tituloExito}
        </h4>
        <p className="text-sm text-slate-600 max-w-lg mx-auto mb-6 leading-relaxed">
          {corte.mensajeExito}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setIsSubmitted(false)}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800 hover:bg-slate-100 transition shadow-sm"
          >
            Enviar otra cotización
          </button>
          <a
            href={`https://wa.me/${waDigits}?text=${encodeURIComponent("Hola SINIGEN INGENIERÍA, acabo de enviar un pedido de corte y plegado y quiero hacerle seguimiento")}`}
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
    <form className="space-y-5" onSubmit={handleSubmit}>
      {errorMessage && (
        <div className="flex items-center gap-3 rounded-xl bg-red-50 border border-red-200 p-4 text-xs font-medium text-red-700 animate-in fade-in">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {campos.nombre.enabled && (
        <div>
          <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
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
          <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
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
          <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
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

      {campos.material.enabled && corte.materiales.length > 0 && (
        <div>
          <label className="flex items-center justify-between text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            <span>
              {campos.material.label}{" "}
              {campos.material.required && <span className="text-sky-600">*</span>}
            </span>
            {campos.material.helperText && (
              <span className="text-[10px] font-normal text-slate-500 normal-case">
                {campos.material.helperText}
              </span>
            )}
          </label>
          <select
            value={material}
            required={campos.material.required}
            onChange={(e) => setMaterial(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-sky-600 focus:bg-white focus:ring-2 focus:ring-sky-600/10 cursor-pointer font-medium"
          >
            {corte.materiales.map((mat) => (
              <option key={mat} value={mat}>
                {mat}
              </option>
            ))}
          </select>
        </div>
      )}

      {campos.espesor.enabled && corte.espesores.length > 0 && (
        <div>
          <label className="flex items-center justify-between text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            <span>
              {campos.espesor.label}{" "}
              {campos.espesor.required && <span className="text-sky-600">*</span>}
            </span>
            {campos.espesor.helperText && (
              <span className="text-[10px] font-normal text-slate-500 normal-case">
                {campos.espesor.helperText}
              </span>
            )}
          </label>
          <select
            value={espesor}
            required={campos.espesor.required}
            onChange={(e) => setEspesor(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-sky-600 focus:bg-white focus:ring-2 focus:ring-sky-600/10 cursor-pointer font-medium"
          >
            {corte.espesores.map((esp) => (
              <option key={esp} value={esp}>
                {esp}
              </option>
            ))}
          </select>
        </div>
      )}

      {campos.detalle.enabled && (
        <div className="space-y-2">
          <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
            {campos.detalle.label}{" "}
            {campos.detalle.required && <span className="text-sky-600">*</span>}
          </label>
          <textarea
            rows={3}
            required={campos.detalle.required}
            value={detalle}
            onChange={(e) => setDetalle(e.target.value)}
            placeholder={campos.detalle.placeholder}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-sky-600 focus:bg-white focus:ring-2 focus:ring-sky-600/10 resize-y"
          />
        </div>
      )}

      {campos.archivo.enabled && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3 sm:p-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-600">
              <FileUp className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">
                {campos.archivo.label}{" "}
                {campos.archivo.required && <span className="text-sky-600">*</span>}
              </p>
              <p className="text-[11px] text-slate-500">
                {campos.archivo.helperText || `Envíe su archivo o enlace a ${corte.emailPlanos}`}
              </p>
            </div>
          </div>
          <input
            type="text"
            required={campos.archivo.required}
            value={archivoDxf}
            onChange={(e) => setArchivoDxf(e.target.value)}
            placeholder={campos.archivo.placeholder}
            className="mt-2.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-1 focus:ring-sky-600"
          />
        </div>
      )}

      <div className="space-y-3 pt-1">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full group inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-sky-600 py-3.5 px-6 text-sm font-bold text-white shadow-md hover:shadow-lg transition-all duration-300 active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-slate-300" />
              Procesando cotización...
            </>
          ) : (
            <>
              <Send className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              {corte.textoBoton}
            </>
          )}
        </button>

        <div className="grid grid-cols-3 gap-2 text-center pt-1 border-t border-slate-100">
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500">
            <Clock className="h-3 w-3 text-sky-500" />
            <span>Presupuesto &lt; 24h</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500">
            <ShieldCheck className="h-3 w-3 text-emerald-500" />
            <span>100% Confidencial</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500">
            <Sparkles className="h-3 w-3 text-amber-500" />
            <span>Tolerancia ±0.05 mm</span>
          </div>
        </div>
      </div>
    </form>
  );
}
