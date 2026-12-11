"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Navbar from "@/components/navbar";
import AdminProductsManager from "@/components/admin-products-manager";
import AdminInputsManager from "@/components/admin-inputs-manager";
import { formatARS } from "@/lib/products";
import {
  Bell,
  CheckCheck,
  RefreshCw,
  Mail,
  Phone,
  MapPin,
  FileText,
  Clock,
  ArrowLeft,
  CheckCircle2,
  Package,
  Ruler,
  Pencil,
  Trash2,
  Check,
  X,
  ExternalLink,
} from "lucide-react";

type NotificationType = "PLANO_A_MEDIDA" | "INGENIERIA" | "PEDIDO_CORRIENTE";
type AdminTab =
  | "notificaciones"
  | "presupuestos"
  | "calculos"
  | "corrientes"
  | "productos"
  | "inputs";

interface NotificacionAdmin {
  id: number;
  tipo: NotificationType;
  titulo: string;
  mensaje: string;
  cliente: string;
  emailCliente?: string | null;
  referenciaId: number;
  leida: boolean;
  createdAt: string;
}

interface PresupuestoPlano {
  id: number;
  material: string;
  espesor: string;
  detalle: string;
  archivoDxf?: string | null;
  nombreCliente: string;
  email: string;
  telefono?: string | null;
  estado: string;
  createdAt: string;
}

interface CalculoIngenieria {
  id: number;
  tipoEstructura: string;
  alcanceServicio: string;
  ubicacionObra: string;
  largo?: string | null;
  ancho?: string | null;
  altura?: string | null;
  descripcion: string;
  archivoPlano?: string | null;
  nombreCliente: string;
  email: string;
  telefono: string;
  estado: string;
  createdAt: string;
}

interface PedidoCorriente {
  id: number;
  numeroOrden: string;
  nombreCliente: string;
  cuitDni: string;
  email: string;
  telefono: string;
  direccion: string;
  tipoFactura: string;
  metodoPago: string;
  metodoEnvio: string;
  items: Array<{
    productId?: number;
    nombre: string;
    cantidad: number;
    precioUnitario: number;
    acabado?: string;
    subtotal: number;
  }>;
  subtotal: number;
  iva: number;
  costoEnvio: number;
  descuento: number;
  total: number;
  estado: string;
  createdAt: string;
}

const TIPO_META: Record<
  NotificationType,
  { label: string; badgeClass: string; tab: AdminTab }
> = {
  PLANO_A_MEDIDA: {
    label: "Plano a Medida",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    tab: "presupuestos",
  },
  INGENIERIA: {
    label: "Ingeniería / Cálculo",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    tab: "calculos",
  },
  PEDIDO_CORRIENTE: {
    label: "Pedido Corriente",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    tab: "corrientes",
  },
};

const ESTADO_COLORS: Record<string, string> = {
  PENDIENTE: "bg-amber-50 text-amber-700 border-amber-200",
  EN_REVISION: "bg-sky-50 text-sky-700 border-sky-200",
  COTIZADO: "bg-indigo-50 text-indigo-700 border-indigo-200",
  PRESUPUESTADO: "bg-indigo-50 text-indigo-700 border-indigo-200",
  CONFIRMADO: "bg-sky-50 text-sky-700 border-sky-200",
  EN_PRODUCCION: "bg-violet-50 text-violet-700 border-violet-200",
  EN_PREPARACION: "bg-violet-50 text-violet-700 border-violet-200",
  DESPACHADO: "bg-cyan-50 text-cyan-700 border-cyan-200",
  FINALIZADO: "bg-emerald-50 text-emerald-700 border-emerald-200",
  RECHAZADO: "bg-red-50 text-red-700 border-red-200",
  CANCELADO: "bg-red-50 text-red-700 border-red-200",
};

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>("notificaciones");
  const [displayedTab, setDisplayedTab] = useState<AdminTab>("notificaciones");
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [highlightedId, setHighlightedId] = useState<{ tab: AdminTab; id: number } | null>(null);

  const [notificaciones, setNotificaciones] = useState<NotificacionAdmin[]>([]);
  const [presupuestos, setPresupuestos] = useState<PresupuestoPlano[]>([]);
  const [calculos, setCalculos] = useState<CalculoIngenieria[]>([]);
  const [pedidosCorrientes, setPedidosCorrientes] = useState<PedidoCorriente[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Estados de edición en línea para las 4 secciones de registros
  const [editingNotifId, setEditingNotifId] = useState<number | null>(null);
  const [notifForm, setNotifForm] = useState<{
    tipo: NotificationType;
    titulo: string;
    mensaje: string;
    cliente: string;
    leida: boolean;
  }>({
    tipo: "PLANO_A_MEDIDA",
    titulo: "",
    mensaje: "",
    cliente: "",
    leida: false,
  });

  const [editingPresupuestoId, setEditingPresupuestoId] = useState<number | null>(null);
  const [presupuestoForm, setPresupuestoForm] = useState({
    nombreCliente: "",
    email: "",
    telefono: "",
    material: "",
    espesor: "",
    archivoDxf: "",
    detalle: "",
    estado: "PENDIENTE",
  });

  const [editingCalculoId, setEditingCalculoId] = useState<number | null>(null);
  const [calculoForm, setCalculoForm] = useState({
    nombreCliente: "",
    email: "",
    telefono: "",
    tipoEstructura: "",
    alcanceServicio: "",
    ubicacionObra: "",
    largo: "",
    ancho: "",
    altura: "",
    archivoPlano: "",
    descripcion: "",
    estado: "PENDIENTE",
  });

  const [editingOrdenId, setEditingOrdenId] = useState<number | null>(null);
  const [ordenForm, setOrdenForm] = useState({
    nombreCliente: "",
    cuitDni: "",
    email: "",
    telefono: "",
    direccion: "",
    tipoFactura: "A",
    metodoPago: "transfer",
    metodoEnvio: "pickup",
    total: "0",
    estado: "PENDIENTE",
  });

  const switchTab = useCallback(
    (next: AdminTab) => {
      if (next === activeTab) return;
      setActiveTab(next);
      setIsTransitioning(true);
      setTimeout(() => {
        setDisplayedTab(next);
        setIsTransitioning(false);
      }, 150);
    },
    [activeTab]
  );

  const fetchResumen = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);

    try {
      const res = await fetch("/api/admin/resumen", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setNotificaciones(json.notificaciones || []);
          setPresupuestos(json.presupuestos || []);
          setCalculos(json.calculos || []);
          setPedidosCorrientes(json.pedidosCorrientes || []);
          setUnreadCount(json.unreadCount || 0);
        }
      }
    } catch (err) {
      console.error("Error cargando panel admin:", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchResumen(false);
    const interval = setInterval(() => {
      fetchResumen(true);
    }, 15000);
    return () => clearInterval(interval);
  }, [fetchResumen]);

  // =========================================================================
  // ACCIONES DE NOTIFICACIONES
  // =========================================================================
  const toggleNotificationRead = async (notif: NotificacionAdmin, nextLeida: boolean) => {
    setNotificaciones((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, leida: nextLeida } : n))
    );
    setUnreadCount((prev) =>
      nextLeida ? Math.max(0, prev - (notif.leida ? 0 : 1)) : prev + (notif.leida ? 1 : 0)
    );
    try {
      await fetch("/api/admin/notificaciones", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: notif.id, leida: nextLeida }),
      });
    } catch (err) {
      console.error(err);
      fetchResumen(true);
    }
  };

  const markAllRead = async () => {
    setNotificaciones((prev) => prev.map((n) => ({ ...n, leida: true })));
    setUnreadCount(0);
    try {
      await fetch("/api/admin/notificaciones", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAllRead: true }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenNotification = async (notif: NotificacionAdmin) => {
    if (!notif.leida) {
      await toggleNotificationRead(notif, true);
    }
    const targetTab = TIPO_META[notif.tipo]?.tab || "notificaciones";
    switchTab(targetTab);
    setHighlightedId({ tab: targetTab, id: notif.referenciaId });
    setTimeout(() => setHighlightedId(null), 5000);
  };

  const startEditNotif = (n: NotificacionAdmin) => {
    setEditingNotifId(n.id);
    setNotifForm({
      tipo: n.tipo,
      titulo: n.titulo || "",
      mensaje: n.mensaje || "",
      cliente: n.cliente || "",
      leida: Boolean(n.leida),
    });
  };

  const saveEditNotif = async (id: number) => {
    try {
      const res = await fetch("/api/admin/notificaciones", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...notifForm }),
      });
      if (res.ok) {
        setEditingNotifId(null);
        await fetchResumen(true);
      }
    } catch (err) {
      console.error("Error editando notificación:", err);
    }
  };

  const deleteNotif = async (id: number) => {
    if (!confirm("¿Eliminar esta notificación?")) return;
    try {
      const res = await fetch(`/api/admin/notificaciones?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setNotificaciones((prev) => prev.filter((n) => n.id !== id));
        fetchResumen(true);
      }
    } catch (err) {
      console.error("Error eliminando notificación:", err);
    }
  };

  // =========================================================================
  // ACCIONES DE ESTADO RÁPIDO
  // =========================================================================
  const updateEstado = async (
    endpoint: string,
    id: number,
    estado: string,
    type: "presupuestos" | "calculos" | "corrientes"
  ) => {
    if (type === "presupuestos") {
      setPresupuestos((prev) => prev.map((p) => (p.id === id ? { ...p, estado } : p)));
    } else if (type === "calculos") {
      setCalculos((prev) => prev.map((c) => (c.id === id ? { ...c, estado } : c)));
    } else {
      setPedidosCorrientes((prev) => prev.map((o) => (o.id === id ? { ...o, estado } : o)));
    }

    try {
      await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, estado }),
      });
    } catch (err) {
      console.error("Error actualizando estado:", err);
      fetchResumen(true);
    }
  };

  // =========================================================================
  // EDICIÓN Y ELIMINACIÓN: PLANOS A MEDIDA
  // =========================================================================
  const startEditPresupuesto = (p: PresupuestoPlano) => {
    setEditingPresupuestoId(p.id);
    setPresupuestoForm({
      nombreCliente: p.nombreCliente || "",
      email: p.email || "",
      telefono: p.telefono || "",
      material: p.material || "",
      espesor: p.espesor || "",
      archivoDxf: p.archivoDxf || "",
      detalle: p.detalle || "",
      estado: p.estado || "PENDIENTE",
    });
  };

  const saveEditPresupuesto = async (id: number) => {
    try {
      const res = await fetch("/api/pedidos-personalizados", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...presupuestoForm }),
      });
      if (res.ok) {
        setEditingPresupuestoId(null);
        await fetchResumen(true);
      }
    } catch (err) {
      console.error("Error actualizando plano a medida:", err);
    }
  };

  const deletePresupuesto = async (id: number) => {
    if (!confirm("¿Eliminar este presupuesto de plano a medida?")) return;
    try {
      const res = await fetch(`/api/pedidos-personalizados?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setPresupuestos((prev) => prev.filter((p) => p.id !== id));
      }
    } catch (err) {
      console.error("Error eliminando plano a medida:", err);
    }
  };

  // =========================================================================
  // EDICIÓN Y ELIMINACIÓN: CÁLCULOS DE INGENIERÍA
  // =========================================================================
  const startEditCalculo = (c: CalculoIngenieria) => {
    setEditingCalculoId(c.id);
    setCalculoForm({
      nombreCliente: c.nombreCliente || "",
      email: c.email || "",
      telefono: c.telefono || "",
      tipoEstructura: c.tipoEstructura || "",
      alcanceServicio: c.alcanceServicio || "",
      ubicacionObra: c.ubicacionObra || "",
      largo: c.largo || "",
      ancho: c.ancho || "",
      altura: c.altura || "",
      archivoPlano: c.archivoPlano || "",
      descripcion: c.descripcion || "",
      estado: c.estado || "PENDIENTE",
    });
  };

  const saveEditCalculo = async (id: number) => {
    try {
      const res = await fetch("/api/pedidos-calculo", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...calculoForm }),
      });
      if (res.ok) {
        setEditingCalculoId(null);
        await fetchResumen(true);
      }
    } catch (err) {
      console.error("Error actualizando cálculo de ingeniería:", err);
    }
  };

  const deleteCalculo = async (id: number) => {
    if (!confirm("¿Eliminar este cálculo de ingeniería?")) return;
    try {
      const res = await fetch(`/api/pedidos-calculo?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setCalculos((prev) => prev.filter((c) => c.id !== id));
      }
    } catch (err) {
      console.error("Error eliminando cálculo:", err);
    }
  };

  // =========================================================================
  // EDICIÓN Y ELIMINACIÓN: PEDIDOS CORRIENTES
  // =========================================================================
  const startEditOrden = (o: PedidoCorriente) => {
    setEditingOrdenId(o.id);
    setOrdenForm({
      nombreCliente: o.nombreCliente || "",
      cuitDni: o.cuitDni || "",
      email: o.email || "",
      telefono: o.telefono || "",
      direccion: o.direccion || "",
      tipoFactura: o.tipoFactura || "A",
      metodoPago: o.metodoPago || "transfer",
      metodoEnvio: o.metodoEnvio || "pickup",
      total: String(o.total ?? 0),
      estado: o.estado || "PENDIENTE",
    });
  };

  const saveEditOrden = async (id: number) => {
    try {
      const res = await fetch("/api/pedidos-corrientes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          ...ordenForm,
          total: Number(ordenForm.total) || 0,
        }),
      });
      if (res.ok) {
        setEditingOrdenId(null);
        await fetchResumen(true);
      }
    } catch (err) {
      console.error("Error actualizando pedido corriente:", err);
    }
  };

  const deleteOrden = async (id: number) => {
    if (!confirm("¿Eliminar este pedido corriente?")) return;
    try {
      const res = await fetch(`/api/pedidos-corrientes?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setPedidosCorrientes((prev) => prev.filter((o) => o.id !== id));
      }
    } catch (err) {
      console.error("Error eliminando pedido corriente:", err);
    }
  };

  const navTabs: Array<{ id: AdminTab; label: string; count?: number; highlightUnread?: boolean }> = [
    {
      id: "notificaciones",
      label: "Notificaciones",
      count: unreadCount,
      highlightUnread: true,
    },
    {
      id: "presupuestos",
      label: "Planos a Medida",
      count: presupuestos.length,
    },
    {
      id: "calculos",
      label: "Cálculos de Ingeniería",
      count: calculos.length,
    },
    {
      id: "corrientes",
      label: "Pedidos Corrientes",
      count: pedidosCorrientes.length,
    },
    {
      id: "productos",
      label: "Productos",
    },
    {
      id: "inputs",
      label: "Inputs y Módulos",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar />

      {/* Encabezado limpio del Panel */}
      <div className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-sky-600 transition mb-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Volver al sitio público
            </Link>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Panel de Administración <span className="text-sky-600">SINIGEN</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Gestioná pedidos, productos en ARS y todos los inputs o textos de cada módulo del sitio.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-sky-300 hover:text-sky-700 transition cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Marcar todo leído
              </button>
            )}
            <button
              type="button"
              onClick={() => fetchResumen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-600 transition cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              Actualizar
            </button>
          </div>
        </div>
      </div>

      {/* Barra de navegación centrada con línea inferior celeste */}
      <div className="bg-white border-b border-slate-200 sticky top-[61px] z-30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center justify-center gap-5 sm:gap-8 overflow-x-auto py-3 no-scrollbar">
            {navTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchTab(tab.id)}
                  className={`group relative inline-flex items-center gap-2 py-2 whitespace-nowrap text-xs sm:text-sm transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? "font-semibold text-slate-950"
                      : "font-medium text-slate-600 hover:text-slate-950"
                  }`}
                >
                  <span>{tab.label}</span>
                  {typeof tab.count === "number" && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[11px] font-mono leading-none ${
                        tab.highlightUnread && tab.count > 0
                          ? "bg-sky-600 text-white"
                          : isActive
                            ? "bg-slate-900 text-white"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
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

      {/* Contenido principal con transición suave entre secciones */}
      <main
        className={`mx-auto max-w-6xl w-full px-4 py-8 sm:px-6 lg:px-8 flex-1 transition-all duration-200 ease-out ${
          isTransitioning ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"
        }`}
      >
        <div key={displayedTab} className="animate-section-in">
          {/* =====================================================
              SECCIÓN 5: PRODUCTOS ESTANDARIZADOS EN ARS
             ===================================================== */}
          {displayedTab === "productos" && <AdminProductsManager />}

          {/* =====================================================
              SECCIÓN 6: CONTROL DE INPUTS Y MÓDULOS DEL SITIO
             ===================================================== */}
          {displayedTab === "inputs" && <AdminInputsManager />}

          {/* Secciones conectadas al resumen de pedidos/notificaciones */}
          {displayedTab !== "productos" &&
            displayedTab !== "inputs" &&
            (isLoading ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center text-sm text-slate-500">
                Cargando registros desde la base de datos...
              </div>
            ) : (
              <>
                {/* =====================================================
                    SECCIÓN 1: NOTIFICACIONES
                   ===================================================== */}
                {displayedTab === "notificaciones" && (
                  <section className="space-y-3">
                    {notificaciones.length === 0 ? (
                      <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center">
                        <Bell className="h-8 w-8 text-slate-300 mx-auto mb-3" />
                        <h3 className="text-base font-semibold text-slate-800">
                          Sin notificaciones todavía
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                          Cuando ingrese un plano a medida, un cálculo de ingeniería o un pedido corriente desde el sitio, aparecerá acá automáticamente.
                        </p>
                      </div>
                    ) : (
                      notificaciones.map((n) => {
                        const meta = TIPO_META[n.tipo] || TIPO_META.PLANO_A_MEDIDA;
                        const isEditing = editingNotifId === n.id;

                        return (
                          <div
                            key={n.id}
                            className={`rounded-2xl border p-4 sm:p-5 transition-all ${
                              n.leida
                                ? "bg-white border-slate-200"
                                : "bg-sky-50/40 border-sky-300"
                            }`}
                          >
                            {isEditing ? (
                              <div className="space-y-3">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Tipo
                                    </label>
                                    <select
                                      value={notifForm.tipo}
                                      onChange={(e) =>
                                        setNotifForm({
                                          ...notifForm,
                                          tipo: e.target.value as NotificationType,
                                        })
                                      }
                                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                                    >
                                      <option value="PLANO_A_MEDIDA">Plano a Medida</option>
                                      <option value="INGENIERIA">Ingeniería / Cálculo</option>
                                      <option value="PEDIDO_CORRIENTE">Pedido Corriente</option>
                                    </select>
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Cliente
                                    </label>
                                    <input
                                      type="text"
                                      value={notifForm.cliente}
                                      onChange={(e) =>
                                        setNotifForm({ ...notifForm, cliente: e.target.value })
                                      }
                                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div className="flex items-end pb-1">
                                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                                      <input
                                        type="checkbox"
                                        checked={notifForm.leida}
                                        onChange={(e) =>
                                          setNotifForm({ ...notifForm, leida: e.target.checked })
                                        }
                                        className="rounded border-slate-300"
                                      />
                                      Marcar como leída
                                    </label>
                                  </div>
                                </div>

                                <div>
                                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                    Título
                                  </label>
                                  <input
                                    type="text"
                                    value={notifForm.titulo}
                                    onChange={(e) =>
                                      setNotifForm({ ...notifForm, titulo: e.target.value })
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                    Mensaje
                                  </label>
                                  <textarea
                                    rows={2}
                                    value={notifForm.mensaje}
                                    onChange={(e) =>
                                      setNotifForm({ ...notifForm, mensaje: e.target.value })
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                                  />
                                </div>

                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setEditingNotifId(null)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                    Cancelar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => saveEditNotif(n.id)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    Guardar
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div
                                  onClick={() => handleOpenNotification(n)}
                                  className="flex-1 cursor-pointer"
                                >
                                  <div className="flex flex-wrap items-center gap-2 mb-1">
                                    {!n.leida && (
                                      <span className="h-2 w-2 rounded-full bg-sky-600" />
                                    )}
                                    <span
                                      className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full border ${meta.badgeClass}`}
                                    >
                                      {meta.label}
                                    </span>
                                    <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                                      <Clock className="h-3 w-3" />
                                      {formatDate(n.createdAt)}
                                    </span>
                                  </div>
                                  <h3 className="text-sm sm:text-base font-bold text-slate-900 hover:text-sky-700 transition-colors">
                                    {n.titulo}
                                  </h3>
                                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                                    {n.mensaje}
                                  </p>
                                  <p className="text-[11px] font-mono text-slate-400 mt-1">
                                    Cliente: {n.cliente}
                                    {n.emailCliente ? ` · ${n.emailCliente}` : ""}
                                  </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5 shrink-0 self-end sm:self-center">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenNotification(n)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-sky-50 hover:text-sky-700 transition cursor-pointer"
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                    Ver
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => toggleNotificationRead(n, !n.leida)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:border-slate-300 cursor-pointer"
                                    title={n.leida ? "Marcar no leída" : "Marcar leída"}
                                  >
                                    <CheckCircle2
                                      className={`h-3.5 w-3.5 ${
                                        n.leida ? "text-emerald-500" : "text-slate-400"
                                      }`}
                                    />
                                    {n.leida ? "Leída" : "No leída"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => startEditNotif(n)}
                                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-sky-300 hover:text-sky-700 cursor-pointer"
                                    title="Editar notificación"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteNotif(n.id)}
                                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-red-300 hover:text-red-600 cursor-pointer"
                                    title="Eliminar notificación"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </section>
                )}

                {/* =====================================================
                    SECCIÓN 2: PLANOS A MEDIDA
                   ===================================================== */}
                {displayedTab === "presupuestos" && (
                  <section className="space-y-4">
                    {presupuestos.length === 0 ? (
                      <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center text-sm text-slate-500">
                        No hay solicitudes de plano a medida registradas todavía.
                      </div>
                    ) : (
                      presupuestos.map((p) => {
                        const isHighlighted =
                          highlightedId?.tab === "presupuestos" && highlightedId.id === p.id;
                        const isEditing = editingPresupuestoId === p.id;

                        return (
                          <div
                            key={p.id}
                            className={`rounded-2xl bg-white border p-5 transition-all ${
                              isHighlighted
                                ? "border-sky-500 ring-2 ring-sky-500/20"
                                : "border-slate-200"
                            }`}
                          >
                            {isEditing ? (
                              <div className="space-y-3">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                                  <span className="text-xs font-mono font-bold text-slate-900">
                                    Editando Presupuesto #{p.id}
                                  </span>
                                  <select
                                    value={presupuestoForm.estado}
                                    onChange={(e) =>
                                      setPresupuestoForm({
                                        ...presupuestoForm,
                                        estado: e.target.value,
                                      })
                                    }
                                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
                                  >
                                    <option value="PENDIENTE">PENDIENTE</option>
                                    <option value="EN_REVISION">EN_REVISION</option>
                                    <option value="COTIZADO">COTIZADO</option>
                                    <option value="EN_PRODUCCION">EN_PRODUCCION</option>
                                    <option value="FINALIZADO">FINALIZADO</option>
                                  </select>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Cliente / Empresa
                                    </label>
                                    <input
                                      type="text"
                                      value={presupuestoForm.nombreCliente}
                                      onChange={(e) =>
                                        setPresupuestoForm({
                                          ...presupuestoForm,
                                          nombreCliente: e.target.value,
                                        })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Email
                                    </label>
                                    <input
                                      type="email"
                                      value={presupuestoForm.email}
                                      onChange={(e) =>
                                        setPresupuestoForm({
                                          ...presupuestoForm,
                                          email: e.target.value,
                                        })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Teléfono
                                    </label>
                                    <input
                                      type="text"
                                      value={presupuestoForm.telefono}
                                      onChange={(e) =>
                                        setPresupuestoForm({
                                          ...presupuestoForm,
                                          telefono: e.target.value,
                                        })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Material
                                    </label>
                                    <input
                                      type="text"
                                      value={presupuestoForm.material}
                                      onChange={(e) =>
                                        setPresupuestoForm({
                                          ...presupuestoForm,
                                          material: e.target.value,
                                        })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Espesor
                                    </label>
                                    <input
                                      type="text"
                                      value={presupuestoForm.espesor}
                                      onChange={(e) =>
                                        setPresupuestoForm({
                                          ...presupuestoForm,
                                          espesor: e.target.value,
                                        })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Archivo / Plano
                                    </label>
                                    <input
                                      type="text"
                                      value={presupuestoForm.archivoDxf}
                                      onChange={(e) =>
                                        setPresupuestoForm({
                                          ...presupuestoForm,
                                          archivoDxf: e.target.value,
                                        })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                </div>

                                <div>
                                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                    Detalle técnico y campos enviados
                                  </label>
                                  <textarea
                                    rows={3}
                                    value={presupuestoForm.detalle}
                                    onChange={(e) =>
                                      setPresupuestoForm({
                                        ...presupuestoForm,
                                        detalle: e.target.value,
                                      })
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                  />
                                </div>

                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setEditingPresupuestoId(null)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                    Cancelar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => saveEditPresupuesto(p.id)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    Guardar cambios
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
                                  <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="text-xs font-mono font-bold bg-slate-900 text-white px-2.5 py-0.5 rounded-lg">
                                        Presupuesto #{p.id}
                                      </span>
                                      <span className="text-xs font-mono text-sky-700 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-lg font-semibold">
                                        {p.material} · {p.espesor}
                                      </span>
                                      <span className="text-[11px] font-mono text-slate-400">
                                        {formatDate(p.createdAt)}
                                      </span>
                                    </div>
                                    <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1.5">
                                      {p.nombreCliente}
                                    </h3>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2">
                                    <span
                                      className={`text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg border ${
                                        ESTADO_COLORS[p.estado] || "bg-slate-100 text-slate-700"
                                      }`}
                                    >
                                      {p.estado}
                                    </span>
                                    <select
                                      value={p.estado}
                                      onChange={(e) =>
                                        updateEstado(
                                          "/api/pedidos-personalizados",
                                          p.id,
                                          e.target.value,
                                          "presupuestos"
                                        )
                                      }
                                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer"
                                    >
                                      <option value="PENDIENTE">PENDIENTE</option>
                                      <option value="EN_REVISION">EN_REVISION</option>
                                      <option value="COTIZADO">COTIZADO</option>
                                      <option value="EN_PRODUCCION">EN_PRODUCCION</option>
                                      <option value="FINALIZADO">FINALIZADO</option>
                                    </select>
                                    <button
                                      type="button"
                                      onClick={() => startEditPresupuesto(p)}
                                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-sky-300 hover:text-sky-700 cursor-pointer"
                                    >
                                      <Pencil className="h-3.5 w-3.5" />
                                      Editar
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => deletePresupuesto(p.id)}
                                      className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-red-300 hover:text-red-600 cursor-pointer"
                                      title="Eliminar presupuesto"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3.5 text-xs text-slate-600">
                                  <div className="flex items-center gap-2">
                                    <Mail className="h-4 w-4 text-sky-600 shrink-0" />
                                    <a href={`mailto:${p.email}`} className="font-mono hover:underline">
                                      {p.email}
                                    </a>
                                  </div>
                                  {p.telefono && (
                                    <div className="flex items-center gap-2">
                                      <Phone className="h-4 w-4 text-emerald-600 shrink-0" />
                                      <span className="font-mono">{p.telefono}</span>
                                    </div>
                                  )}
                                  {p.archivoDxf && (
                                    <div className="flex items-center gap-2">
                                      <FileText className="h-4 w-4 text-indigo-600 shrink-0" />
                                      <span className="font-mono font-semibold text-slate-800 truncate">
                                        Plano: {p.archivoDxf}
                                      </span>
                                    </div>
                                  )}
                                </div>

                                <div className="mt-3.5 rounded-xl bg-slate-50 border border-slate-100 p-3.5 text-xs sm:text-sm text-slate-700 whitespace-pre-line">
                                  {p.detalle}
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })
                    )}
                  </section>
                )}

                {/* =====================================================
                    SECCIÓN 3: CÁLCULOS DE INGENIERÍA
                   ===================================================== */}
                {displayedTab === "calculos" && (
                  <section className="space-y-4">
                    {calculos.length === 0 ? (
                      <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center text-sm text-slate-500">
                        No hay solicitudes de cálculo de ingeniería registradas todavía.
                      </div>
                    ) : (
                      calculos.map((c) => {
                        const isHighlighted =
                          highlightedId?.tab === "calculos" && highlightedId.id === c.id;
                        const isEditing = editingCalculoId === c.id;

                        return (
                          <div
                            key={c.id}
                            className={`rounded-2xl bg-white border p-5 transition-all ${
                              isHighlighted
                                ? "border-indigo-500 ring-2 ring-indigo-500/20"
                                : "border-slate-200"
                            }`}
                          >
                            {isEditing ? (
                              <div className="space-y-3">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                                  <span className="text-xs font-mono font-bold text-slate-900">
                                    Editando Cálculo #{c.id}
                                  </span>
                                  <select
                                    value={calculoForm.estado}
                                    onChange={(e) =>
                                      setCalculoForm({ ...calculoForm, estado: e.target.value })
                                    }
                                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
                                  >
                                    <option value="PENDIENTE">PENDIENTE</option>
                                    <option value="EN_REVISION">EN_REVISION</option>
                                    <option value="PRESUPUESTADO">PRESUPUESTADO</option>
                                    <option value="FINALIZADO">FINALIZADO</option>
                                    <option value="RECHAZADO">RECHAZADO</option>
                                  </select>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Cliente / Empresa
                                    </label>
                                    <input
                                      type="text"
                                      value={calculoForm.nombreCliente}
                                      onChange={(e) =>
                                        setCalculoForm({
                                          ...calculoForm,
                                          nombreCliente: e.target.value,
                                        })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Email
                                    </label>
                                    <input
                                      type="email"
                                      value={calculoForm.email}
                                      onChange={(e) =>
                                        setCalculoForm({ ...calculoForm, email: e.target.value })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Teléfono
                                    </label>
                                    <input
                                      type="text"
                                      value={calculoForm.telefono}
                                      onChange={(e) =>
                                        setCalculoForm({
                                          ...calculoForm,
                                          telefono: e.target.value,
                                        })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Tipo de Estructura / Equipo
                                    </label>
                                    <input
                                      type="text"
                                      value={calculoForm.tipoEstructura}
                                      onChange={(e) =>
                                        setCalculoForm({
                                          ...calculoForm,
                                          tipoEstructura: e.target.value,
                                        })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Alcance del Servicio
                                    </label>
                                    <input
                                      type="text"
                                      value={calculoForm.alcanceServicio}
                                      onChange={(e) =>
                                        setCalculoForm({
                                          ...calculoForm,
                                          alcanceServicio: e.target.value,
                                        })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Ubicación de Obra
                                    </label>
                                    <input
                                      type="text"
                                      value={calculoForm.ubicacionObra}
                                      onChange={(e) =>
                                        setCalculoForm({
                                          ...calculoForm,
                                          ubicacionObra: e.target.value,
                                        })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Largo (m)
                                    </label>
                                    <input
                                      type="text"
                                      value={calculoForm.largo}
                                      onChange={(e) =>
                                        setCalculoForm({ ...calculoForm, largo: e.target.value })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Ancho / Luz (m)
                                    </label>
                                    <input
                                      type="text"
                                      value={calculoForm.ancho}
                                      onChange={(e) =>
                                        setCalculoForm({ ...calculoForm, ancho: e.target.value })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Altura (m)
                                    </label>
                                    <input
                                      type="text"
                                      value={calculoForm.altura}
                                      onChange={(e) =>
                                        setCalculoForm({ ...calculoForm, altura: e.target.value })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                </div>

                                <div>
                                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                    Archivo / Plano Adjunto
                                  </label>
                                  <input
                                    type="text"
                                    value={calculoForm.archivoPlano}
                                    onChange={(e) =>
                                      setCalculoForm({
                                        ...calculoForm,
                                        archivoPlano: e.target.value,
                                      })
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                    Memoria / Descripción técnica
                                  </label>
                                  <textarea
                                    rows={3}
                                    value={calculoForm.descripcion}
                                    onChange={(e) =>
                                      setCalculoForm({
                                        ...calculoForm,
                                        descripcion: e.target.value,
                                      })
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                  />
                                </div>

                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setEditingCalculoId(null)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                    Cancelar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => saveEditCalculo(c.id)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    Guardar cambios
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
                                  <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="text-xs font-mono font-bold bg-indigo-900 text-white px-2.5 py-0.5 rounded-lg">
                                        Cálculo #{c.id}
                                      </span>
                                      <span className="text-xs font-mono text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-lg font-semibold">
                                        {c.tipoEstructura} · {c.alcanceServicio}
                                      </span>
                                      <span className="text-[11px] font-mono text-slate-400">
                                        {formatDate(c.createdAt)}
                                      </span>
                                    </div>
                                    <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1.5">
                                      {c.nombreCliente}
                                    </h3>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2">
                                    <span
                                      className={`text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg border ${
                                        ESTADO_COLORS[c.estado] || "bg-slate-100 text-slate-700"
                                      }`}
                                    >
                                      {c.estado}
                                    </span>
                                    <select
                                      value={c.estado}
                                      onChange={(e) =>
                                        updateEstado(
                                          "/api/pedidos-calculo",
                                          c.id,
                                          e.target.value,
                                          "calculos"
                                        )
                                      }
                                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer"
                                    >
                                      <option value="PENDIENTE">PENDIENTE</option>
                                      <option value="EN_REVISION">EN_REVISION</option>
                                      <option value="PRESUPUESTADO">PRESUPUESTADO</option>
                                      <option value="FINALIZADO">FINALIZADO</option>
                                      <option value="RECHAZADO">RECHAZADO</option>
                                    </select>
                                    <button
                                      type="button"
                                      onClick={() => startEditCalculo(c)}
                                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-sky-300 hover:text-sky-700 cursor-pointer"
                                    >
                                      <Pencil className="h-3.5 w-3.5" />
                                      Editar
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => deleteCalculo(c.id)}
                                      className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-red-300 hover:text-red-600 cursor-pointer"
                                      title="Eliminar cálculo"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3.5 text-xs text-slate-600">
                                  <div className="flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-sky-600 shrink-0" />
                                    <span>
                                      Obra: <strong className="text-slate-900">{c.ubicacionObra}</strong>
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Ruler className="h-4 w-4 text-indigo-600 shrink-0" />
                                    <span>
                                      Medidas:{" "}
                                      {[c.largo, c.ancho, c.altura].filter(Boolean).join(" × ") ||
                                        "A definir"}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Mail className="h-4 w-4 text-slate-500 shrink-0" />
                                    <a
                                      href={`mailto:${c.email}`}
                                      className="font-mono hover:underline truncate"
                                    >
                                      {c.email}
                                    </a>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Phone className="h-4 w-4 text-emerald-600 shrink-0" />
                                    <span className="font-mono">{c.telefono}</span>
                                  </div>
                                </div>

                                {c.archivoPlano && (
                                  <div className="mt-2.5 text-xs font-mono text-indigo-700">
                                    Plano / Referencia: {c.archivoPlano}
                                  </div>
                                )}

                                <div className="mt-3.5 rounded-xl bg-slate-50 border border-slate-100 p-3.5 text-xs sm:text-sm text-slate-700 whitespace-pre-line">
                                  {c.descripcion}
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })
                    )}
                  </section>
                )}

                {/* =====================================================
                    SECCIÓN 4: PEDIDOS CORRIENTES
                   ===================================================== */}
                {displayedTab === "corrientes" && (
                  <section className="space-y-4">
                    {pedidosCorrientes.length === 0 ? (
                      <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center text-sm text-slate-500">
                        No hay pedidos corrientes confirmados desde el carrito todavía.
                      </div>
                    ) : (
                      pedidosCorrientes.map((o) => {
                        const isHighlighted =
                          highlightedId?.tab === "corrientes" && highlightedId.id === o.id;
                        const orderItems = Array.isArray(o.items) ? o.items : [];
                        const isEditing = editingOrdenId === o.id;

                        return (
                          <div
                            key={o.id}
                            className={`rounded-2xl bg-white border p-5 transition-all ${
                              isHighlighted
                                ? "border-emerald-500 ring-2 ring-emerald-500/20"
                                : "border-slate-200"
                            }`}
                          >
                            {isEditing ? (
                              <div className="space-y-3">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                                  <span className="text-xs font-mono font-bold text-slate-900">
                                    Editando Orden {o.numeroOrden}
                                  </span>
                                  <select
                                    value={ordenForm.estado}
                                    onChange={(e) =>
                                      setOrdenForm({ ...ordenForm, estado: e.target.value })
                                    }
                                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
                                  >
                                    <option value="PENDIENTE">PENDIENTE</option>
                                    <option value="CONFIRMADO">CONFIRMADO</option>
                                    <option value="EN_PREPARACION">EN_PREPARACION</option>
                                    <option value="DESPACHADO">DESPACHADO</option>
                                    <option value="FINALIZADO">FINALIZADO</option>
                                    <option value="CANCELADO">CANCELADO</option>
                                  </select>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Cliente / Razón Social
                                    </label>
                                    <input
                                      type="text"
                                      value={ordenForm.nombreCliente}
                                      onChange={(e) =>
                                        setOrdenForm({
                                          ...ordenForm,
                                          nombreCliente: e.target.value,
                                        })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      CUIT / DNI
                                    </label>
                                    <input
                                      type="text"
                                      value={ordenForm.cuitDni}
                                      onChange={(e) =>
                                        setOrdenForm({ ...ordenForm, cuitDni: e.target.value })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Total (ARS)
                                    </label>
                                    <input
                                      type="number"
                                      value={ordenForm.total}
                                      onChange={(e) =>
                                        setOrdenForm({ ...ordenForm, total: e.target.value })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-mono"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Email
                                    </label>
                                    <input
                                      type="email"
                                      value={ordenForm.email}
                                      onChange={(e) =>
                                        setOrdenForm({ ...ordenForm, email: e.target.value })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Teléfono
                                    </label>
                                    <input
                                      type="text"
                                      value={ordenForm.telefono}
                                      onChange={(e) =>
                                        setOrdenForm({ ...ordenForm, telefono: e.target.value })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Tipo Factura
                                    </label>
                                    <input
                                      type="text"
                                      value={ordenForm.tipoFactura}
                                      onChange={(e) =>
                                        setOrdenForm({ ...ordenForm, tipoFactura: e.target.value })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Método de Pago
                                    </label>
                                    <input
                                      type="text"
                                      value={ordenForm.metodoPago}
                                      onChange={(e) =>
                                        setOrdenForm({ ...ordenForm, metodoPago: e.target.value })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Método de Envío
                                    </label>
                                    <input
                                      type="text"
                                      value={ordenForm.metodoEnvio}
                                      onChange={(e) =>
                                        setOrdenForm({ ...ordenForm, metodoEnvio: e.target.value })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                      Dirección / Notas
                                    </label>
                                    <input
                                      type="text"
                                      value={ordenForm.direccion}
                                      onChange={(e) =>
                                        setOrdenForm({ ...ordenForm, direccion: e.target.value })
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                  </div>
                                </div>

                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setEditingOrdenId(null)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                    Cancelar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => saveEditOrden(o.id)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    Guardar cambios
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
                                  <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="text-xs font-mono font-bold bg-emerald-700 text-white px-2.5 py-0.5 rounded-lg">
                                        {o.numeroOrden}
                                      </span>
                                      <span className="text-xs font-mono text-slate-700 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-lg font-semibold">
                                        {o.tipoFactura} · {o.cuitDni}
                                      </span>
                                      <span className="text-[11px] font-mono text-slate-400">
                                        {formatDate(o.createdAt)}
                                      </span>
                                    </div>
                                    <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1.5">
                                      {o.nombreCliente}
                                    </h3>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-base font-bold font-mono text-slate-900 mr-1">
                                      {formatARS(o.total)}{" "}
                                      <span className="text-xs font-sans text-slate-400">ARS</span>
                                    </span>
                                    <select
                                      value={o.estado}
                                      onChange={(e) =>
                                        updateEstado(
                                          "/api/pedidos-corrientes",
                                          o.id,
                                          e.target.value,
                                          "corrientes"
                                        )
                                      }
                                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer"
                                    >
                                      <option value="PENDIENTE">PENDIENTE</option>
                                      <option value="CONFIRMADO">CONFIRMADO</option>
                                      <option value="EN_PREPARACION">EN_PREPARACION</option>
                                      <option value="DESPACHADO">DESPACHADO</option>
                                      <option value="FINALIZADO">FINALIZADO</option>
                                      <option value="CANCELADO">CANCELADO</option>
                                    </select>
                                    <button
                                      type="button"
                                      onClick={() => startEditOrden(o)}
                                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-sky-300 hover:text-sky-700 cursor-pointer"
                                    >
                                      <Pencil className="h-3.5 w-3.5" />
                                      Editar
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => deleteOrden(o.id)}
                                      className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-red-300 hover:text-red-600 cursor-pointer"
                                      title="Eliminar pedido"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3.5 text-xs text-slate-600">
                                  <div className="flex items-center gap-2">
                                    <Mail className="h-4 w-4 text-sky-600 shrink-0" />
                                    <span className="font-mono truncate">{o.email}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Phone className="h-4 w-4 text-emerald-600 shrink-0" />
                                    <span className="font-mono">{o.telefono}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-slate-500 shrink-0" />
                                    <span className="truncate">
                                      {o.metodoEnvio === "pickup" ? "Retiro en planta" : o.direccion}
                                    </span>
                                  </div>
                                </div>

                                <div className="mt-3.5 rounded-xl bg-slate-50 border border-slate-100 p-3.5 space-y-2">
                                  <p className="text-[11px] font-mono uppercase font-bold text-slate-500 flex items-center gap-1.5">
                                    <Package className="h-3.5 w-3.5" />
                                    Productos del pedido ({orderItems.length})
                                  </p>
                                  {orderItems.map((it, idx) => (
                                    <div
                                      key={idx}
                                      className="flex items-center justify-between text-xs py-1 border-b border-slate-200/60 last:border-none"
                                    >
                                      <span className="text-slate-800">
                                        <strong>{it.cantidad}x</strong> {it.nombre}
                                        {it.acabado ? ` (${it.acabado})` : ""}
                                      </span>
                                      <span className="font-mono font-semibold text-slate-900">
                                        {formatARS(it.subtotal)} ARS
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })
                    )}
                  </section>
                )}
              </>
            ))}
        </div>
      </main>
    </div>
  );
}
