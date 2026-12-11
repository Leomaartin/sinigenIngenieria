"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { formatARS } from "@/lib/products";
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Package,
  Upload,
  Loader2,
  Star,
} from "lucide-react";

interface ProductoRow {
  id: number;
  nombre: string;
  precio: number;
  descripcion: string;
  imagenes: string[];
  cantidad: number;
  categoria?: string;
  espesor?: string;
  material?: string;
  dimensiones?: string;
}

interface ProductFormState {
  nombre: string;
  precio: string;
  cantidad: string;
  imagenes: string[];
  descripcion: string;
  categoria: string;
  espesor: string;
  material: string;
  dimensiones: string;
}

const EMPTY_FORM: ProductFormState = {
  nombre: "",
  precio: "",
  cantidad: "10",
  imagenes: [],
  descripcion: "",
  categoria: "Chapas y Cortes Estándar",
  espesor: "",
  material: "Acero al Carbono F-24",
  dimensiones: "",
};

function ProductImagesUploader({
  imagenes,
  onChange,
}: {
  imagenes: string[];
  onChange: (next: string[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const uploadFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.size > 0);
    if (files.length === 0) return;

    setUploading(true);
    setUploadError(null);
    try {
      const formData = new FormData();
      for (const file of files) {
        formData.append("files", file);
      }

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || "No se pudieron subir las imágenes.");
      }

      if (Array.isArray(json.urls) && json.urls.length > 0) {
        onChange([...imagenes, ...json.urls]);
      }
    } catch (err: any) {
      setUploadError(err.message || "Error al subir archivos.");
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const removeImage = (idx: number) => {
    onChange(imagenes.filter((_, i) => i !== idx));
  };

  const makePrimary = (idx: number) => {
    if (idx === 0) return;
    const selected = imagenes[idx];
    const rest = imagenes.filter((_, i) => i !== idx);
    onChange([selected, ...rest]);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="block text-[10px] font-bold uppercase text-slate-500">
          Imágenes del Producto (archivos)
        </label>
        {imagenes.length > 0 && (
          <span className="text-[11px] text-slate-400">
            {imagenes.length} {imagenes.length === 1 ? "imagen cargada" : "imágenes cargadas"}
          </span>
        )}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files?.length) {
            uploadFiles(e.dataTransfer.files);
          }
        }}
        onClick={() => inputRef.current?.click()}
        className={`rounded-xl border-2 border-dashed p-4 text-center transition cursor-pointer ${
          isDragging
            ? "border-sky-500 bg-sky-50/70"
            : "border-slate-300 bg-slate-50/60 hover:border-sky-400 hover:bg-white"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              uploadFiles(e.target.files);
            }
          }}
        />

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-xs text-slate-600">
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
              <span className="font-semibold text-sky-700">Subiendo archivos...</span>
            </>
          ) : (
            <>
              <Upload className="h-4 w-4 text-sky-600" />
              <span>
                <strong className="text-slate-900">Hacé clic para elegir archivos</strong> o arrastrá las fotos acá
              </span>
              <span className="text-[11px] text-slate-400">(JPG, PNG, WEBP · hasta 15 MB)</span>
            </>
          )}
        </div>
      </div>

      {uploadError && (
        <p className="text-xs font-medium text-red-600">{uploadError}</p>
      )}

      {imagenes.length > 0 && (
        <div className="flex flex-wrap gap-2.5 pt-1">
          {imagenes.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              className={`group relative h-20 w-20 overflow-hidden rounded-xl border bg-slate-100 ${
                idx === 0 ? "border-sky-500 ring-2 ring-sky-500/20" : "border-slate-200"
              }`}
            >
              <Image
                src={src}
                alt={`Imagen ${idx + 1}`}
                fill
                unoptimized
                className="object-cover"
              />

              {idx === 0 ? (
                <span className="absolute bottom-1 left-1 rounded bg-sky-600 px-1.5 py-0.5 text-[9px] font-bold text-white shadow-xs">
                  Principal
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => makePrimary(idx)}
                  title="Usar como imagen principal"
                  className="absolute bottom-1 left-1 rounded bg-slate-900/80 p-1 text-white opacity-0 group-hover:opacity-100 transition cursor-pointer"
                >
                  <Star className="h-3 w-3" />
                </button>
              )}

              <button
                type="button"
                onClick={() => removeImage(idx)}
                title="Eliminar imagen"
                className="absolute top-1 right-1 rounded-full bg-slate-900/80 p-1 text-white hover:bg-red-600 transition cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminProductsManager() {
  const [productos, setProductos] = useState<ProductoRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState<ProductFormState>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/productos", { cache: "no-store" });
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setProductos(json.data);
      }
    } catch (err) {
      console.error("Error cargando productos:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/productos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: createForm.nombre,
          precio: Number(createForm.precio) || 0,
          cantidad: Number(createForm.cantidad) || 0,
          descripcion: createForm.descripcion,
          imagenes: createForm.imagenes,
          categoria: createForm.categoria,
          espesor: createForm.espesor,
          material: createForm.material,
          dimensiones: createForm.dimensiones,
        }),
      });
      if (res.ok) {
        setCreateForm(EMPTY_FORM);
        setShowCreate(false);
        await loadProducts();
      }
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (p: ProductoRow) => {
    setEditingId(p.id);
    setEditForm({
      nombre: p.nombre || "",
      precio: String(p.precio ?? 0),
      cantidad: String(p.cantidad ?? 0),
      imagenes: Array.isArray(p.imagenes) ? [...p.imagenes] : [],
      descripcion: p.descripcion || "",
      categoria: p.categoria || "Chapas y Cortes Estándar",
      espesor: p.espesor || "",
      material: p.material || "",
      dimensiones: p.dimensiones || "",
    });
  };

  const saveEdit = async (id: number) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/productos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: editForm.nombre,
          precio: Number(editForm.precio) || 0,
          cantidad: Number(editForm.cantidad) || 0,
          descripcion: editForm.descripcion,
          imagenes: editForm.imagenes,
          categoria: editForm.categoria,
          espesor: editForm.espesor,
          material: editForm.material,
          dimensiones: editForm.dimensiones,
        }),
      });
      if (res.ok) {
        setEditingId(null);
        await loadProducts();
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (id: number) => {
    if (!window.confirm("¿Eliminar este producto de la base de datos?")) return;
    await fetch(`/api/productos/${id}`, { method: "DELETE" });
    setProductos((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Catálogo de Productos en Chapa ({productos.length})
          </h2>
          <p className="text-xs text-slate-500">
            Creá productos, modificá precios en ARS, stock, descripción y subí sus fotos como archivos.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500 transition cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {showCreate ? "Cerrar" : "Nuevo Producto"}
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-sky-200 bg-white p-5 space-y-3.5 shadow-xs"
        >
          <h3 className="text-sm font-bold text-slate-900">Agregar Producto a la Base de Datos</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Nombre del producto *"
              value={createForm.nombre}
              onChange={(e) => setCreateForm({ ...createForm, nombre: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-sky-600"
            />
            <input
              type="number"
              required
              min={0}
              placeholder="Precio en ARS (ej: 74500) *"
              value={createForm.precio}
              onChange={(e) => setCreateForm({ ...createForm, precio: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-sky-600"
            />
            <input
              type="number"
              required
              min={0}
              placeholder="Cantidad / Stock *"
              value={createForm.cantidad}
              onChange={(e) => setCreateForm({ ...createForm, cantidad: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-sky-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Espesor (ej: Chapa 2.0 mm)"
              value={createForm.espesor}
              onChange={(e) => setCreateForm({ ...createForm, espesor: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-sky-600"
            />
            <input
              type="text"
              placeholder="Material (ej: Acero F-24)"
              value={createForm.material}
              onChange={(e) => setCreateForm({ ...createForm, material: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-sky-600"
            />
            <input
              type="text"
              placeholder="Dimensiones (ej: 1200 x 600 mm)"
              value={createForm.dimensiones}
              onChange={(e) => setCreateForm({ ...createForm, dimensiones: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-sky-600"
            />
          </div>

          <ProductImagesUploader
            imagenes={createForm.imagenes}
            onChange={(imagenes) => setCreateForm({ ...createForm, imagenes })}
          />

          <textarea
            rows={2}
            required
            placeholder="Descripción técnica del producto *"
            value={createForm.descripcion}
            onChange={(e) => setCreateForm({ ...createForm, descripcion: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-sky-600 resize-y"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-600 transition cursor-pointer"
            >
              {saving ? "Guardando..." : "Guardar Producto"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-xs text-slate-500">
          Cargando productos...
        </div>
      ) : productos.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-xs text-slate-500">
          <Package className="h-7 w-7 mx-auto text-slate-300 mb-2" />
          No hay productos cargados.
        </div>
      ) : (
        <div className="space-y-3">
          {productos.map((p) => {
            const isEditing = editingId === p.id;
            const thumb = p.imagenes?.[0] || "/products/chapa-panel-perforado.jpg";

            return (
              <div
                key={p.id}
                className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 transition-all"
              >
                {!isEditing ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100 border border-slate-200">
                        <Image
                          src={thumb}
                          alt={p.nombre}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-mono text-slate-400">#{p.id}</span>
                          <h3 className="text-sm font-bold text-slate-900">{p.nombre}</h3>
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                          {p.descripcion}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 mt-1 text-xs font-mono">
                          <span className="font-bold text-slate-900">
                            {formatARS(p.precio)} ARS
                          </span>
                          <span
                            className={
                              p.cantidad > 0 ? "text-emerald-600" : "text-red-600"
                            }
                          >
                            Stock: {p.cantidad} u.
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(p)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-sky-400 hover:text-sky-700 transition cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50/50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 transition cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                          Nombre
                        </label>
                        <input
                          type="text"
                          value={editForm.nombre}
                          onChange={(e) =>
                            setEditForm({ ...editForm, nombre: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-sky-600"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                          Precio (ARS)
                        </label>
                        <input
                          type="number"
                          value={editForm.precio}
                          onChange={(e) =>
                            setEditForm({ ...editForm, precio: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-sky-600"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                          Cantidad (Stock)
                        </label>
                        <input
                          type="number"
                          value={editForm.cantidad}
                          onChange={(e) =>
                            setEditForm({ ...editForm, cantidad: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-sky-600"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                          Espesor
                        </label>
                        <input
                          type="text"
                          value={editForm.espesor}
                          onChange={(e) =>
                            setEditForm({ ...editForm, espesor: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-sky-600"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                          Material
                        </label>
                        <input
                          type="text"
                          value={editForm.material}
                          onChange={(e) =>
                            setEditForm({ ...editForm, material: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-sky-600"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                          Dimensiones
                        </label>
                        <input
                          type="text"
                          value={editForm.dimensiones}
                          onChange={(e) =>
                            setEditForm({ ...editForm, dimensiones: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-sky-600"
                        />
                      </div>
                    </div>

                    <ProductImagesUploader
                      imagenes={editForm.imagenes}
                      onChange={(imagenes) => setEditForm({ ...editForm, imagenes })}
                    />

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                        Descripción
                      </label>
                      <textarea
                        rows={2}
                        value={editForm.descripcion}
                        onChange={(e) =>
                          setEditForm({ ...editForm, descripcion: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-sky-600 resize-y"
                      />
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                        Cancelar
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => saveEdit(p.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-600 transition cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Guardar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
