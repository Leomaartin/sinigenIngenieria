"use client";

import React, { useState, useEffect } from "react";
import {
  DEFAULT_SITE_CONTENT,
  mergeSiteContent,
  type SiteContent,
  type CampoInputConfig,
} from "@/lib/site-content";
import { setSiteContentCache } from "@/lib/use-site-content";
import { Save, RotateCcw, Plus, Trash2, CheckCircle2 } from "lucide-react";

type ModuloId = "corte" | "ingenieria" | "productos" | "carrito" | "contacto";

function FieldConfigRow({
  title,
  field,
  onChange,
  showPlaceholder = true,
  showRequired = true,
  showHelper = false,
}: {
  title: string;
  field: CampoInputConfig;
  onChange: (updated: CampoInputConfig) => void;
  showPlaceholder?: boolean;
  showRequired?: boolean;
  showHelper?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-3.5 transition-all ${
        field.enabled
          ? "bg-white border-slate-200"
          : "bg-slate-50 border-slate-200/70 opacity-65"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <span className="text-xs font-bold text-slate-800">{title}</span>
        <div className="flex items-center gap-4 text-xs">
          {showRequired && (
            <label className="inline-flex items-center gap-1.5 text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={field.required}
                disabled={!field.enabled}
                onChange={(e) => onChange({ ...field, required: e.target.checked })}
                className="rounded border-slate-300 text-sky-600"
              />
              <span>Obligatorio</span>
            </label>
          )}
          <label className="inline-flex items-center gap-1.5 font-semibold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={field.enabled}
              onChange={(e) => onChange({ ...field, enabled: e.target.checked })}
              className="rounded border-slate-300 text-sky-600"
            />
            <span>Mostrar input</span>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">
            Etiqueta (qué pide el input)
          </label>
          <input
            type="text"
            value={field.label}
            onChange={(e) => onChange({ ...field, label: e.target.value })}
            className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-sky-600"
          />
        </div>
        {showPlaceholder && (
          <div>
            <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">
              Placeholder (ejemplo dentro del input)
            </label>
            <input
              type="text"
              value={field.placeholder}
              onChange={(e) => onChange({ ...field, placeholder: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-sky-600"
            />
          </div>
        )}
        {showHelper && (
          <div className="sm:col-span-2">
            <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">
              Texto de ayuda / nota secundaria
            </label>
            <input
              type="text"
              value={field.helperText || ""}
              onChange={(e) => onChange({ ...field, helperText: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-sky-600"
            />
          </div>
        )}
      </div>
    </div>
  );
}

function StringListEditor({
  title,
  subtitle,
  items,
  onChange,
}: {
  title: string;
  subtitle?: string;
  items: string[];
  onChange: (next: string[]) => void;
}) {
  const [newItem, setNewItem] = useState("");

  const add = () => {
    const val = newItem.trim();
    if (!val) return;
    onChange([...items, val]);
    setNewItem("");
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
      <div>
        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
          {title}
        </h4>
        {subtitle && <p className="text-[11px] text-slate-500">{subtitle}</p>}
      </div>

      <div className="space-y-1.5">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <input
              type="text"
              value={item}
              onChange={(e) => {
                const copy = [...items];
                copy[idx] = e.target.value;
                onChange(copy);
              }}
              className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-sky-600"
            />
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
              title="Quitar opción"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 pt-1">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder="Agregar nueva opción..."
          className="flex-1 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-sky-600"
        />
        <button
          type="button"
          onClick={add}
          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-600 transition cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Agregar
        </button>
      </div>
    </div>
  );
}

export default function AdminInputsManager() {
  const [modulo, setModulo] = useState<ModuloId>("corte");
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    fetch("/api/contenido", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (json?.data) {
          setContent(mergeSiteContent(json.data));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/contenido", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      const json = await res.json();
      if (res.ok && json.data) {
        setContent(json.data);
        setSiteContentCache(json.data);
        setSavedToast(true);
        setTimeout(() => setSavedToast(false), 3000);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (
      !window.confirm(
        "¿Restaurar todos los inputs y textos a sus valores originales por defecto?"
      )
    )
      return;
    setContent(DEFAULT_SITE_CONTENT);
  };

  if (loading) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-xs text-slate-500">
        Cargando configuración de inputs y módulos...
      </div>
    );
  }

  return (
    <section className="space-y-6">
      {/* Barra superior de guardado y selección de módulo */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Control de Inputs y Módulos del Sitio
          </h2>
          <p className="text-xs text-slate-500">
            Modificá qué dicen los inputs existentes y cambiá, agregá o eliminá cualquiera de sus opciones desplegables.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {savedToast && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
              <CheckCircle2 className="h-3.5 w-3.5" />
              ¡Cambios aplicados!
            </span>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restaurar
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-500 transition shadow-xs cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Guardando..." : "Guardar Cambios"}
          </button>
        </div>
      </div>

      {/* Selector de Módulo con línea inferior centrada */}
      <div className="flex items-center justify-center gap-5 sm:gap-8 border-b border-slate-200 overflow-x-auto pb-1">
        {(
          [
            { id: "corte", label: "Módulo Corte y Plegado" },
            { id: "ingenieria", label: "Módulo Ingeniería" },
            { id: "productos", label: "Módulo Productos" },
            { id: "carrito", label: "Módulo Carrito / Facturación" },
            { id: "contacto", label: "Contacto y Portada" },
          ] as { id: ModuloId; label: string }[]
        ).map((m) => {
          const active = modulo === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setModulo(m.id)}
              className={`group relative py-2.5 whitespace-nowrap text-xs sm:text-sm transition-colors cursor-pointer ${
                active
                  ? "font-bold text-slate-950"
                  : "font-medium text-slate-500 hover:text-slate-900"
              }`}
            >
              {m.label}
              <span
                className={`absolute bottom-0 left-0 h-0.5 bg-sky-600 rounded-full transition-all duration-300 ${
                  active ? "w-full" : "w-0 group-hover:w-full"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* ========================================================
          1. MÓDULO CORTE Y PLEGADO
         ======================================================== */}
      {modulo === "corte" && (
        <div key="corte" className="space-y-5 animate-section-in">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Textos Generales del Módulo Corte y Plegado
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Nombre de la Pestaña
                </label>
                <input
                  type="text"
                  value={content.corte.nombrePestana}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      corte: { ...content.corte, nombrePestana: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Correo recepción de planos
                </label>
                <input
                  type="text"
                  value={content.corte.emailPlanos}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      corte: { ...content.corte, emailPlanos: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Texto del Botón Enviar
                </label>
                <input
                  type="text"
                  value={content.corte.textoBoton}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      corte: { ...content.corte, textoBoton: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Título de la Sección
              </label>
              <input
                type="text"
                value={content.corte.titulo}
                onChange={(e) =>
                  setContent({
                    ...content,
                    corte: { ...content.corte, titulo: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Descripción introductoria
              </label>
              <textarea
                rows={2}
                value={content.corte.descripcion}
                onChange={(e) =>
                  setContent({
                    ...content,
                    corte: { ...content.corte, descripcion: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs resize-y"
              />
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Inputs que pide el Formulario de Corte y Plegado
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <FieldConfigRow
                title="Input: Nombre / Empresa"
                field={content.corte.campos.nombre}
                onChange={(nombre) =>
                  setContent({
                    ...content,
                    corte: { ...content.corte, campos: { ...content.corte.campos, nombre } },
                  })
                }
              />
              <FieldConfigRow
                title="Input: Correo Electrónico"
                field={content.corte.campos.email}
                onChange={(email) =>
                  setContent({
                    ...content,
                    corte: { ...content.corte, campos: { ...content.corte.campos, email } },
                  })
                }
              />
              <FieldConfigRow
                title="Input: Teléfono / WhatsApp"
                field={content.corte.campos.telefono}
                onChange={(telefono) =>
                  setContent({
                    ...content,
                    corte: { ...content.corte, campos: { ...content.corte.campos, telefono } },
                  })
                }
              />
              <FieldConfigRow
                title="Selector: Material de Chapa"
                field={content.corte.campos.material}
                showPlaceholder={false}
                showHelper
                onChange={(material) =>
                  setContent({
                    ...content,
                    corte: { ...content.corte, campos: { ...content.corte.campos, material } },
                  })
                }
              />
              <FieldConfigRow
                title="Selector: Espesor Requerido"
                field={content.corte.campos.espesor}
                showPlaceholder={false}
                showHelper
                onChange={(espesor) =>
                  setContent({
                    ...content,
                    corte: { ...content.corte, campos: { ...content.corte.campos, espesor } },
                  })
                }
              />
              <FieldConfigRow
                title="Input: Archivo CAD / DXF"
                field={content.corte.campos.archivo}
                showHelper
                onChange={(archivo) =>
                  setContent({
                    ...content,
                    corte: { ...content.corte, campos: { ...content.corte.campos, archivo } },
                  })
                }
              />
            </div>
            <FieldConfigRow
              title="Área de texto: Detalle de Piezas y Cantidades"
              field={content.corte.campos.detalle}
              onChange={(detalle) =>
                setContent({
                  ...content,
                  corte: { ...content.corte, campos: { ...content.corte.campos, detalle } },
                })
              }
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <StringListEditor
              title="Opciones del Input Material"
              subtitle="Materiales que el cliente puede elegir en el desplegable"
              items={content.corte.materiales}
              onChange={(materiales) =>
                setContent({ ...content, corte: { ...content.corte, materiales } })
              }
            />
            <StringListEditor
              title="Opciones del Input Espesor"
              subtitle="Cambiá, eliminá o agregá espesores disponibles en el desplegable"
              items={content.corte.espesores}
              onChange={(espesores) =>
                setContent({ ...content, corte: { ...content.corte, espesores } })
              }
            />
          </div>
        </div>
      )}

      {/* ========================================================
          2. MÓDULO INGENIERÍA Y CÁLCULOS
         ======================================================== */}
      {modulo === "ingenieria" && (
        <div key="ingenieria" className="space-y-5 animate-section-in">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Textos Generales del Módulo Ingeniería
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Nombre de la Pestaña
                </label>
                <input
                  type="text"
                  value={content.ingenieria.nombrePestana}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      ingenieria: { ...content.ingenieria, nombrePestana: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Correo de Ingeniería
                </label>
                <input
                  type="text"
                  value={content.ingenieria.emailIngenieria}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      ingenieria: { ...content.ingenieria, emailIngenieria: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Texto del Botón Enviar
                </label>
                <input
                  type="text"
                  value={content.ingenieria.textoBoton}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      ingenieria: { ...content.ingenieria, textoBoton: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Título de la Sección
                </label>
                <input
                  type="text"
                  value={content.ingenieria.titulo}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      ingenieria: { ...content.ingenieria, titulo: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Subtítulo Bloque Dimensiones
                </label>
                <input
                  type="text"
                  value={content.ingenieria.tituloDimensiones}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      ingenieria: {
                        ...content.ingenieria,
                        tituloDimensiones: e.target.value,
                      },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Descripción introductoria
              </label>
              <textarea
                rows={2}
                value={content.ingenieria.descripcion}
                onChange={(e) =>
                  setContent({
                    ...content,
                    ingenieria: { ...content.ingenieria, descripcion: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs resize-y"
              />
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Inputs que pide el Formulario de Ingeniería y Cálculos
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <FieldConfigRow
                title="Selector: Tipología de Estructura"
                field={content.ingenieria.campos.tipoEstructura}
                showPlaceholder={false}
                showHelper
                onChange={(tipoEstructura) =>
                  setContent({
                    ...content,
                    ingenieria: {
                      ...content.ingenieria,
                      campos: { ...content.ingenieria.campos, tipoEstructura },
                    },
                  })
                }
              />
              <FieldConfigRow
                title="Selector: Alcance del Trabajo"
                field={content.ingenieria.campos.alcance}
                showPlaceholder={false}
                onChange={(alcance) =>
                  setContent({
                    ...content,
                    ingenieria: {
                      ...content.ingenieria,
                      campos: { ...content.ingenieria.campos, alcance },
                    },
                  })
                }
              />
              <FieldConfigRow
                title="Input: Ubicación de la Obra"
                field={content.ingenieria.campos.ubicacion}
                showHelper
                onChange={(ubicacion) =>
                  setContent({
                    ...content,
                    ingenieria: {
                      ...content.ingenieria,
                      campos: { ...content.ingenieria.campos, ubicacion },
                    },
                  })
                }
              />
              <FieldConfigRow
                title="Input: Largo / Luz Principal"
                field={content.ingenieria.campos.largo}
                onChange={(largo) =>
                  setContent({
                    ...content,
                    ingenieria: {
                      ...content.ingenieria,
                      campos: { ...content.ingenieria.campos, largo },
                    },
                  })
                }
              />
              <FieldConfigRow
                title="Input: Ancho / Separación"
                field={content.ingenieria.campos.ancho}
                onChange={(ancho) =>
                  setContent({
                    ...content,
                    ingenieria: {
                      ...content.ingenieria,
                      campos: { ...content.ingenieria.campos, ancho },
                    },
                  })
                }
              />
              <FieldConfigRow
                title="Input: Altura / Carga Estimada"
                field={content.ingenieria.campos.altura}
                onChange={(altura) =>
                  setContent({
                    ...content,
                    ingenieria: {
                      ...content.ingenieria,
                      campos: { ...content.ingenieria.campos, altura },
                    },
                  })
                }
              />
              <FieldConfigRow
                title="Input: Plano / Modelo 3D"
                field={content.ingenieria.campos.archivo}
                showHelper
                onChange={(archivo) =>
                  setContent({
                    ...content,
                    ingenieria: {
                      ...content.ingenieria,
                      campos: { ...content.ingenieria.campos, archivo },
                    },
                  })
                }
              />
              <FieldConfigRow
                title="Input: Nombre / Empresa"
                field={content.ingenieria.campos.nombre}
                onChange={(nombre) =>
                  setContent({
                    ...content,
                    ingenieria: {
                      ...content.ingenieria,
                      campos: { ...content.ingenieria.campos, nombre },
                    },
                  })
                }
              />
              <FieldConfigRow
                title="Input: Correo Electrónico"
                field={content.ingenieria.campos.email}
                onChange={(email) =>
                  setContent({
                    ...content,
                    ingenieria: {
                      ...content.ingenieria,
                      campos: { ...content.ingenieria.campos, email },
                    },
                  })
                }
              />
              <FieldConfigRow
                title="Input: Teléfono / WhatsApp"
                field={content.ingenieria.campos.telefono}
                onChange={(telefono) =>
                  setContent({
                    ...content,
                    ingenieria: {
                      ...content.ingenieria,
                      campos: { ...content.ingenieria.campos, telefono },
                    },
                  })
                }
              />
            </div>
            <FieldConfigRow
              title="Área de texto: Descripción del Proyecto y Cargas"
              field={content.ingenieria.campos.descripcion}
              onChange={(descripcion) =>
                setContent({
                  ...content,
                  ingenieria: {
                    ...content.ingenieria,
                    campos: { ...content.ingenieria.campos, descripcion },
                  },
                })
              }
            />
          </div>

          {/* Tipologías editables */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Opciones de Tipologías de Estructura / Equipo
                </h4>
                <p className="text-[11px] text-slate-500">
                  Tarjetas seleccionables en el paso 1 del formulario de ingeniería
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setContent({
                    ...content,
                    ingenieria: {
                      ...content.ingenieria,
                      tipologias: [
                        ...content.ingenieria.tipologias,
                        {
                          id: `tipo_${Date.now()}`,
                          nombre: "Nueva Tipología",
                          descripcion: "Descripción breve...",
                          badge: "CIRSOC",
                        },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-600 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar Tipología
              </button>
            </div>

            <div className="space-y-2">
              {content.ingenieria.tipologias.map((t, idx) => (
                <div
                  key={t.id || idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center rounded-lg border border-slate-100 bg-slate-50/60 p-2.5"
                >
                  <input
                    type="text"
                    value={t.nombre}
                    placeholder="Nombre"
                    onChange={(e) => {
                      const copy = [...content.ingenieria.tipologias];
                      copy[idx] = { ...copy[idx], nombre: e.target.value };
                      setContent({
                        ...content,
                        ingenieria: { ...content.ingenieria, tipologias: copy },
                      });
                    }}
                    className="sm:col-span-4 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                  />
                  <input
                    type="text"
                    value={t.descripcion}
                    placeholder="Descripción"
                    onChange={(e) => {
                      const copy = [...content.ingenieria.tipologias];
                      copy[idx] = { ...copy[idx], descripcion: e.target.value };
                      setContent({
                        ...content,
                        ingenieria: { ...content.ingenieria, tipologias: copy },
                      });
                    }}
                    className="sm:col-span-5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={t.badge}
                    placeholder="Etiqueta (ej: CIRSOC)"
                    onChange={(e) => {
                      const copy = [...content.ingenieria.tipologias];
                      copy[idx] = { ...copy[idx], badge: e.target.value };
                      setContent({
                        ...content,
                        ingenieria: { ...content.ingenieria, tipologias: copy },
                      });
                    }}
                    className="sm:col-span-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setContent({
                        ...content,
                        ingenieria: {
                          ...content.ingenieria,
                          tipologias: content.ingenieria.tipologias.filter(
                            (_, i) => i !== idx
                          ),
                        },
                      })
                    }
                    className="sm:col-span-1 flex justify-center text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <StringListEditor
            title="Opciones de Alcance del Trabajo Técnico"
            subtitle="Cambiá, eliminá o agregá opciones del desplegable Alcance en Ingeniería"
            items={content.ingenieria.alcances}
            onChange={(alcances) =>
              setContent({ ...content, ingenieria: { ...content.ingenieria, alcances } })
            }
          />
        </div>
      )}

      {/* ========================================================
          3. MÓDULO PRODUCTOS
         ======================================================== */}
      {modulo === "productos" && (
        <div key="productos" className="space-y-4 animate-section-in">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Textos e Input Buscador del Módulo Productos
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Nombre de la Pestaña
                </label>
                <input
                  type="text"
                  value={content.productos.nombrePestana}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      productos: { ...content.productos, nombrePestana: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Título Principal
                </label>
                <input
                  type="text"
                  value={content.productos.titulo}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      productos: { ...content.productos, titulo: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Subtítulo
                </label>
                <input
                  type="text"
                  value={content.productos.subtitulo}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      productos: { ...content.productos, subtitulo: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Mensaje cuando no hay resultados
                </label>
                <input
                  type="text"
                  value={content.productos.textoSinResultados}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      productos: {
                        ...content.productos,
                        textoSinResultados: e.target.value,
                      },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
            </div>
          </div>

          <FieldConfigRow
            title="Input: Buscador de Productos en Base de Datos"
            field={content.productos.buscador}
            showRequired={false}
            onChange={(buscador) =>
              setContent({
                ...content,
                productos: { ...content.productos, buscador },
              })
            }
          />
        </div>
      )}

      {/* ========================================================
          4. MÓDULO CARRITO Y FACTURACIÓN
         ======================================================== */}
      {modulo === "carrito" && (
        <div key="carrito" className="space-y-5 animate-section-in">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Parámetros de Cupón y Confirmación
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Código de Cupón Activo
                </label>
                <input
                  type="text"
                  value={content.carrito.codigoCupon}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      carrito: { ...content.carrito, codigoCupon: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs uppercase font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  % Descuento Cupón
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={content.carrito.porcentajeDescuento}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      carrito: {
                        ...content.carrito,
                        porcentajeDescuento: Number(e.target.value) || 0,
                      },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Texto del Botón Confirmar Orden
                </label>
                <input
                  type="text"
                  value={content.carrito.textoBotonConfirmar}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      carrito: {
                        ...content.carrito,
                        textoBotonConfirmar: e.target.value,
                      },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Inputs que pide el Checkout / Facturación
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <FieldConfigRow
                title="Input: Cupón de Descuento"
                field={content.carrito.campos.cupon}
                showRequired={false}
                onChange={(cupon) =>
                  setContent({
                    ...content,
                    carrito: {
                      ...content.carrito,
                      campos: { ...content.carrito.campos, cupon },
                    },
                  })
                }
              />
              <FieldConfigRow
                title="Input: Nombre o Razón Social"
                field={content.carrito.campos.nombre}
                onChange={(nombre) =>
                  setContent({
                    ...content,
                    carrito: {
                      ...content.carrito,
                      campos: { ...content.carrito.campos, nombre },
                    },
                  })
                }
              />
              <FieldConfigRow
                title="Input: CUIT o DNI"
                field={content.carrito.campos.cuitDni}
                onChange={(cuitDni) =>
                  setContent({
                    ...content,
                    carrito: {
                      ...content.carrito,
                      campos: { ...content.carrito.campos, cuitDni },
                    },
                  })
                }
              />
              <FieldConfigRow
                title="Selector: Tipo Comprobante"
                field={content.carrito.campos.tipoFactura}
                showPlaceholder={false}
                onChange={(tipoFactura) =>
                  setContent({
                    ...content,
                    carrito: {
                      ...content.carrito,
                      campos: { ...content.carrito.campos, tipoFactura },
                    },
                  })
                }
              />
              <FieldConfigRow
                title="Input: Correo Electrónico"
                field={content.carrito.campos.email}
                onChange={(email) =>
                  setContent({
                    ...content,
                    carrito: {
                      ...content.carrito,
                      campos: { ...content.carrito.campos, email },
                    },
                  })
                }
              />
              <FieldConfigRow
                title="Input: Teléfono / WhatsApp"
                field={content.carrito.campos.telefono}
                onChange={(telefono) =>
                  setContent({
                    ...content,
                    carrito: {
                      ...content.carrito,
                      campos: { ...content.carrito.campos, telefono },
                    },
                  })
                }
              />
              <FieldConfigRow
                title="Input: Dirección de Entrega"
                field={content.carrito.campos.direccion}
                onChange={(direccion) =>
                  setContent({
                    ...content,
                    carrito: {
                      ...content.carrito,
                      campos: { ...content.carrito.campos, direccion },
                    },
                  })
                }
              />
              <FieldConfigRow
                title="Selector: Forma de Pago"
                field={content.carrito.campos.metodoPago}
                showPlaceholder={false}
                onChange={(metodoPago) =>
                  setContent({
                    ...content,
                    carrito: {
                      ...content.carrito,
                      campos: { ...content.carrito.campos, metodoPago },
                    },
                  })
                }
              />
            </div>
          </div>

          {/* Opciones de Entrega / Despacho */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Opciones de Método de Entrega / Despacho
                </h4>
                <p className="text-[11px] text-slate-500">
                  Cambiá, eliminá o agregá modalidades de envío y su costo en ARS (0 = GRATIS)
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setContent({
                    ...content,
                    carrito: {
                      ...content.carrito,
                      opcionesEnvio: [
                        ...content.carrito.opcionesEnvio,
                        {
                          id: `envio_${Date.now()}`,
                          nombre: "Nueva modalidad de envío",
                          detalle: "Detalle o zona",
                          costo: 0,
                        },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-600 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar Opción
              </button>
            </div>

            <div className="space-y-2">
              {content.carrito.opcionesEnvio.map((env, idx) => (
                <div
                  key={env.id || idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center rounded-lg border border-slate-100 bg-slate-50/60 p-2.5"
                >
                  <input
                    type="text"
                    value={env.nombre}
                    placeholder="Nombre de la opción"
                    onChange={(e) => {
                      const copy = [...content.carrito.opcionesEnvio];
                      copy[idx] = { ...copy[idx], nombre: e.target.value };
                      setContent({
                        ...content,
                        carrito: { ...content.carrito, opcionesEnvio: copy },
                      });
                    }}
                    className="sm:col-span-5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                  />
                  <input
                    type="text"
                    value={env.detalle}
                    placeholder="Detalle / Zona"
                    onChange={(e) => {
                      const copy = [...content.carrito.opcionesEnvio];
                      copy[idx] = { ...copy[idx], detalle: e.target.value };
                      setContent({
                        ...content,
                        carrito: { ...content.carrito, opcionesEnvio: copy },
                      });
                    }}
                    className="sm:col-span-4 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    min={0}
                    value={env.costo}
                    placeholder="Costo ARS"
                    onChange={(e) => {
                      const copy = [...content.carrito.opcionesEnvio];
                      copy[idx] = {
                        ...copy[idx],
                        costo: Number(e.target.value) || 0,
                      };
                      setContent({
                        ...content,
                        carrito: { ...content.carrito, opcionesEnvio: copy },
                      });
                    }}
                    className="sm:col-span-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setContent({
                        ...content,
                        carrito: {
                          ...content.carrito,
                          opcionesEnvio: content.carrito.opcionesEnvio.filter(
                            (_, i) => i !== idx
                          ),
                        },
                      })
                    }
                    className="sm:col-span-1 flex justify-center text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                    title="Eliminar opción de envío"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <StringListEditor
              title="Opciones de Tipo de Comprobante"
              subtitle="Cambiá, eliminá o agregá opciones de facturación"
              items={content.carrito.opcionesFactura}
              onChange={(opcionesFactura) =>
                setContent({
                  ...content,
                  carrito: { ...content.carrito, opcionesFactura },
                })
              }
            />
            <StringListEditor
              title="Opciones de Forma de Pago"
              subtitle="Cambiá, eliminá o agregá métodos de pago disponibles"
              items={content.carrito.opcionesPago}
              onChange={(opcionesPago) =>
                setContent({
                  ...content,
                  carrito: { ...content.carrito, opcionesPago },
                })
              }
            />
          </div>
        </div>
      )}

      {/* ========================================================
          5. MÓDULO CONTACTO Y PORTADA (HERO)
         ======================================================== */}
      {modulo === "contacto" && (
        <div key="contacto" className="space-y-5 animate-section-in">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Banner Superior (Portada Principal)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Título Parte 1 (Blanco)
                </label>
                <input
                  type="text"
                  value={content.hero.titulo}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      hero: { ...content.hero, titulo: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Título Parte 2 (Destacado Celeste)
                </label>
                <input
                  type="text"
                  value={content.hero.tituloDestacado}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      hero: { ...content.hero, tituloDestacado: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Subtítulo de Portada
              </label>
              <textarea
                rows={2}
                value={content.hero.subtitulo}
                onChange={(e) =>
                  setContent({
                    ...content,
                    hero: { ...content.hero, subtitulo: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs resize-y"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Datos de Contacto Directo
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Nombre Pestaña
                </label>
                <input
                  type="text"
                  value={content.contacto.nombrePestana}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      contacto: { ...content.contacto, nombrePestana: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Título
                </label>
                <input
                  type="text"
                  value={content.contacto.titulo}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      contacto: { ...content.contacto, titulo: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Subtítulo / CUIT
                </label>
                <input
                  type="text"
                  value={content.contacto.subtitulo}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      contacto: { ...content.contacto, subtitulo: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  WhatsApp
                </label>
                <input
                  type="text"
                  value={content.contacto.whatsapp}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      contacto: { ...content.contacto, whatsapp: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Teléfono Fijo
                </label>
                <input
                  type="text"
                  value={content.contacto.telefono}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      contacto: { ...content.contacto, telefono: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Email Principal
                </label>
                <input
                  type="text"
                  value={content.contacto.email}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      contacto: { ...content.contacto, email: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Dirección de Planta
                </label>
                <input
                  type="text"
                  value={content.contacto.direccion}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      contacto: { ...content.contacto, direccion: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Horarios de Atención
                </label>
                <input
                  type="text"
                  value={content.contacto.horarios}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      contacto: { ...content.contacto, horarios: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Ingenieros / Responsables Técnicos
              </h3>
              <button
                type="button"
                onClick={() =>
                  setContent({
                    ...content,
                    contacto: {
                      ...content.contacto,
                      ingenieros: [
                        ...content.contacto.ingenieros,
                        { nombre: "Ing. Nombre", cargo: "Especialidad", email: "" },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-600 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar
              </button>
            </div>
            <div className="space-y-2">
              {content.contacto.ingenieros.map((ing, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                >
                  <input
                    type="text"
                    value={ing.nombre}
                    placeholder="Nombre"
                    onChange={(e) => {
                      const copy = [...content.contacto.ingenieros];
                      copy[idx] = { ...copy[idx], nombre: e.target.value };
                      setContent({
                        ...content,
                        contacto: { ...content.contacto, ingenieros: copy },
                      });
                    }}
                    className="sm:col-span-4 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
                  />
                  <input
                    type="text"
                    value={ing.cargo}
                    placeholder="Cargo / Matrícula"
                    onChange={(e) => {
                      const copy = [...content.contacto.ingenieros];
                      copy[idx] = { ...copy[idx], cargo: e.target.value };
                      setContent({
                        ...content,
                        contacto: { ...content.contacto, ingenieros: copy },
                      });
                    }}
                    className="sm:col-span-4 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={ing.email}
                    placeholder="Email"
                    onChange={(e) => {
                      const copy = [...content.contacto.ingenieros];
                      copy[idx] = { ...copy[idx], email: e.target.value };
                      setContent({
                        ...content,
                        contacto: { ...content.contacto, ingenieros: copy },
                      });
                    }}
                    className="sm:col-span-3 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setContent({
                        ...content,
                        contacto: {
                          ...content.contacto,
                          ingenieros: content.contacto.ingenieros.filter(
                            (_, i) => i !== idx
                          ),
                        },
                      })
                    }
                    className="sm:col-span-1 flex justify-center text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
