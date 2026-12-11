"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/navbar";
import { useCart } from "@/lib/cart-context";
import { formatARS } from "@/lib/products";
import { useSiteContent } from "@/lib/use-site-content";
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  FileText,
  CreditCard,
  Building,
  Truck,
  RotateCcw,
  Sparkles,
  Printer,
  ChevronRight,
  HelpCircle,
  Tag,
} from "lucide-react";

export default function CarritoPage() {
  const {
    items,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    iva,
    total,
  } = useCart();

  const { carrito } = useSiteContent();
  const cCampos = carrito.campos;

  const [shippingMethod, setShippingMethod] = useState<string>(
    carrito.opcionesEnvio[0]?.nombre || "Retiro en Planta Industrial"
  );
  const [couponCode, setCouponCode] = useState("");
  const [discountApplied, setDiscountApplied] = useState(0);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);

  // Estados del proceso de compra
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [orderComplete, setOrderComplete] = useState<any | null>(null);

  // Formulario del comprador
  const [buyerName, setBuyerName] = useState("");
  const [buyerTaxId, setBuyerTaxId] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [buyerAddress, setBuyerAddress] = useState("");
  const [invoiceType, setInvoiceType] = useState<string>(
    carrito.opcionesFactura[0] || "Factura A (Resp. Inscripto)"
  );
  const [paymentMethod, setPaymentMethod] = useState<string>(
    carrito.opcionesPago[0] || "Transferencia Bancaria Directa"
  );

  useEffect(() => {
    const names = carrito.opcionesEnvio.map((o) => o.nombre);
    if (names.length > 0 && !names.includes(shippingMethod)) {
      setShippingMethod(names[0]);
    }
  }, [carrito.opcionesEnvio, shippingMethod]);

  useEffect(() => {
    if (carrito.opcionesFactura.length > 0 && !carrito.opcionesFactura.includes(invoiceType)) {
      setInvoiceType(carrito.opcionesFactura[0]);
    }
  }, [carrito.opcionesFactura, invoiceType]);

  useEffect(() => {
    if (carrito.opcionesPago.length > 0 && !carrito.opcionesPago.includes(paymentMethod)) {
      setPaymentMethod(carrito.opcionesPago[0]);
    }
  }, [carrito.opcionesPago, paymentMethod]);

  const selectedEnvioOption = carrito.opcionesEnvio.find(
    (o) => o.nombre === shippingMethod
  );
  const shippingCost = selectedEnvioOption ? Number(selectedEnvioOption.costo) || 0 : 0;

  const discountAmount = subtotal * discountApplied;
  const grandTotal = Math.max(0, total + shippingCost - discountAmount);

  const applyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    const expected = (carrito.codigoCupon || "SINIGEN10").trim().toUpperCase();
    const pct = Math.max(0, Math.min(100, Number(carrito.porcentajeDescuento) || 10));
    if (code && code === expected) {
      setDiscountApplied(pct / 100);
      setCouponMessage(`¡Cupón del ${pct}% de descuento aplicado con éxito!`);
    } else {
      setDiscountApplied(0);
      setCouponMessage("Cupón no válido o expirado.");
    }
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingOrder(true);
    setOrderError(null);

    const orderNumber = `SN-${new Date().getFullYear()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const payloadItems = items.map((item) => ({
      productId: item.product.id,
      nombre: item.product.name,
      cantidad: item.quantity,
      precioUnitario: item.product.price,
      acabado: item.selectedFinish || "Estándar",
      subtotal: item.product.price * item.quantity,
    }));

    const finalAddress = cCampos.direccion.enabled ? buyerAddress.trim() : "No requerida";

    try {
      const res = await fetch("/api/pedidos-corrientes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          numeroOrden: orderNumber,
          nombreCliente: cCampos.nombre.enabled ? buyerName : "Cliente Web",
          cuitDni: cCampos.cuitDni.enabled ? buyerTaxId || "-" : "-",
          email: cCampos.email.enabled ? buyerEmail : "sin-email@web.local",
          telefono: cCampos.telefono.enabled ? buyerPhone || "-" : "-",
          direccion: finalAddress || "-",
          tipoFactura: cCampos.tipoFactura.enabled ? invoiceType : "Factura Estándar",
          metodoPago: cCampos.metodoPago.enabled ? paymentMethod : "A convenir",
          metodoEnvio: shippingMethod,
          items: payloadItems,
          subtotal,
          iva,
          costoEnvio: shippingCost,
          descuento: discountAmount,
          total: grandTotal,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "No se pudo registrar el pedido.");
      }

      const completedOrder = {
        orderNumber: json.data?.numeroOrden || orderNumber,
        date: new Date().toLocaleDateString("es-AR", {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        buyerName,
        buyerTaxId,
        buyerEmail,
        buyerPhone,
        buyerAddress,
        invoiceType,
        paymentMethod,
        shippingMethod,
        items: [...items],
        subtotal,
        iva,
        shippingCost,
        discountAmount,
        grandTotal,
      };

      setOrderComplete(completedOrder);
      clearCart();
      setIsCheckingOut(false);
    } catch (err: any) {
      setOrderError(err.message || "Ocurrió un error al confirmar el pedido.");
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  // Vista de Orden Confirmada / Éxito
  if (orderComplete) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
        <div>
          <Navbar />
          <div className="max-w-3xl mx-auto px-4 py-12 sm:px-6">
            <div className="rounded-3xl bg-white border border-slate-200 p-8 sm:p-12 shadow-sm text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 mb-6 shadow-sm">
                <CheckCircle2 className="h-10 w-10" />
              </div>

              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                Comprobante de Pedido Generado
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 mb-2">
                ¡Orden Confirmada con Éxito!
              </h1>
              <p className="text-sm text-slate-600 max-w-lg mx-auto mb-6">
                Hemos registrado tu pedido en el sistema central de planta de{" "}
                <strong className="text-slate-900">SINIGEN INGENIERÍA</strong>. Se envió un correo electrónico con el detalle y las coordenadas bancarias a{" "}
                <span className="font-mono font-semibold text-slate-900">
                  {orderComplete.buyerEmail}
                </span>.
              </p>

              {/* Ficha Resumen de Orden */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 text-left space-y-4 mb-8">
                <div className="flex flex-wrap items-center justify-between border-b border-slate-200 pb-3 gap-2">
                  <div>
                    <p className="text-xs text-slate-500">N° de Orden:</p>
                    <p className="text-lg font-black text-slate-900 font-mono">
                      {orderComplete.orderNumber}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Fecha y Hora:</p>
                    <p className="text-xs font-bold text-slate-700">{orderComplete.date}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600">
                  <div>
                    <strong className="text-slate-900 block mb-0.5">Cliente / Razón Social:</strong>
                    {orderComplete.buyerName} (CUIT/DNI: {orderComplete.buyerTaxId})
                  </div>
                  <div>
                    <strong className="text-slate-900 block mb-0.5">Tipo de Comprobante:</strong>
                    {orderComplete.invoiceType}
                  </div>
                  <div>
                    <strong className="text-slate-900 block mb-0.5">Modalidad de Entrega:</strong>
                    {orderComplete.shippingMethod}
                    {orderComplete.buyerAddress ? ` — ${orderComplete.buyerAddress}` : ""}
                  </div>
                  <div>
                    <strong className="text-slate-900 block mb-0.5">Método de Pago:</strong>
                    {orderComplete.paymentMethod}
                  </div>
                </div>

                {/* Items */}
                <div className="pt-3 border-t border-slate-200 space-y-2">
                  <p className="text-xs font-bold text-slate-900 uppercase">Piezas Solicitadas:</p>
                  {orderComplete.items.map((item: any, idx: number) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs py-1 border-b border-slate-100 last:border-none"
                    >
                      <span className="text-slate-800">
                        {item.quantity}x {item.product.name} ({item.selectedFinish})
                      </span>
                      <span className="font-mono font-bold text-slate-900">
                        {formatARS(item.product.price * item.quantity)} ARS
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline text-base font-extrabold text-slate-900">
                  <span>Total Liquidado con IVA:</span>
                  <span className="text-xl font-mono text-slate-900">
                    {formatARS(orderComplete.grandTotal)} ARS
                  </span>
                </div>
              </div>

              {/* Botones de acción */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-xs font-bold text-slate-800 shadow-sm hover:bg-slate-100 transition cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  Imprimir Comprobante
                </button>

                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-xs font-bold text-white shadow-md hover:bg-slate-800 transition cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Volver al Catálogo Principal
                </Link>
              </div>
            </div>
          </div>
        </div>

        <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} SINIGEN INGENIERÍA. Todos los derechos reservados.
        </footer>
      </div>
    );
  }

  // Vista de Carrito Vacío
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
        <div>
          <Navbar />
          <main className="mx-auto max-w-3xl px-4 py-20 text-center">
            <div className="rounded-3xl bg-white border border-slate-200 p-10 sm:p-14 shadow-sm">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 mb-6 border border-slate-200">
                <ShoppingBag className="h-10 w-10 text-slate-800" />
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3">
                Tu Carrito de Compras está Vacío
              </h1>
              <p className="text-sm text-slate-600 max-w-md mx-auto mb-8 leading-relaxed">
                Aún no has agregado piezas estándar de chapa a tu pedido. Puedes explorar nuestro catálogo listo para entrega o cotizar cortes especiales a medida.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/#equipos-industriales"
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white shadow-md hover:bg-slate-800 transition cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Ver Productos Estándar
                </Link>

                <Link
                  href="/#corte-y-plegado"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-slate-900 shadow-sm hover:bg-slate-100 transition cursor-pointer"
                >
                  Cotizar Archivo DXF
                </Link>
              </div>
            </div>
          </main>
        </div>

        <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} SINIGEN INGENIERÍA. Todos los derechos reservados.
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
      <div>
        <Navbar />

        {/* Encabezado */}
        <div className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                <Link href="/" className="hover:text-slate-900 cursor-pointer">
                  Inicio
                </Link>
                <ChevronRight className="h-3 w-3" />
                <span className="text-slate-900 font-medium">Carrito de Compras</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-slate-900 font-whisper">
                Carrito de <span className="font-normal text-sky-600">Compras</span> ({items.length}{" "}
                {items.length === 1 ? "pieza" : "piezas"})
              </h1>
            </div>

            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-semibold text-slate-500 hover:text-sky-600 transition flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Vaciar carrito
            </button>
          </div>
        </div>

        {/* Contenido Principal */}
        <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Columna Izquierda: Tabla y Lista de Productos */}
            <div className="lg:col-span-8 space-y-4">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm divide-y divide-slate-100">
                {items.map((item, idx) => (
                  <div
                    key={`${item.product.id}-${item.selectedFinish}-${idx}`}
                    className="py-5 first:pt-0 last:pb-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    {/* Imagen y Datos del Producto */}
                    <div className="flex items-center gap-4 flex-1">
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-slate-100 border border-slate-200">
                        <Image
                          src={item.product.image}
                          alt={item.product.name}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 font-mono">
                          {item.product.thickness}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 mt-1 line-clamp-1">
                          {item.product.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Acabado: <strong className="text-slate-700">{item.selectedFinish}</strong>
                        </p>
                        <p className="text-xs text-slate-900 font-bold font-mono mt-1 sm:hidden">
                          {formatARS(item.product.price)} ARS c/u
                        </p>
                      </div>
                    </div>

                    {/* Controles de Cantidad y Precio */}
                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      <div className="hidden sm:block text-right">
                        <span className="text-xs text-slate-400 block font-mono">Unitario</span>
                        <span className="text-sm font-bold text-slate-900 font-mono">
                          {formatARS(item.product.price)}
                        </span>
                      </div>

                      {/* Contador +/- */}
                      <div className="flex items-center rounded-xl border border-slate-300 bg-white overflow-hidden shadow-xs">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.quantity - 1,
                              item.selectedFinish
                            )
                          }
                          className="p-2 text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-9 text-center text-xs font-bold font-mono text-slate-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.quantity + 1,
                              item.selectedFinish
                            )
                          }
                          className="p-2 text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Subtotal del item */}
                      <div className="text-right min-w-[95px]">
                        <span className="text-xs text-slate-400 block font-mono">Subtotal</span>
                        <span className="text-base font-extrabold text-slate-900 font-mono">
                          {formatARS(item.product.price * item.quantity)}
                        </span>
                      </div>

                      {/* Botón Borrar */}
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product.id, item.selectedFinish)}
                        aria-label="Eliminar item"
                        className="p-2 text-slate-400 hover:text-sky-600 transition cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Enlace para continuar agregando */}
              <div className="flex items-center justify-between text-xs text-slate-600 px-2 pt-2">
                <Link
                  href="/#equipos-industriales"
                  className="inline-flex items-center gap-1.5 font-bold text-slate-900 hover:text-sky-600 transition cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Agregar más productos del catálogo
                </Link>
                <span className="text-slate-400">Precios expresados en Pesos Argentinos (ARS)</span>
              </div>
            </div>

            {/* Columna Derecha: Resumen de Pedido y Checkout */}
            <div className="lg:col-span-4 space-y-6">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-sm space-y-5">
                <h3 className="text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
                  Resumen del Pedido
                </h3>

                {/* Subtotales */}
                <div className="space-y-2.5 text-xs text-slate-600">
                  <div className="flex justify-between items-center">
                    <span>Subtotal de Piezas:</span>
                    <span className="font-mono font-bold text-slate-900">
                      {formatARS(subtotal)} ARS
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>IVA (21%):</span>
                    <span className="font-mono font-bold text-slate-900">
                      {formatARS(iva)} ARS
                    </span>
                  </div>
                  {discountApplied > 0 && (
                    <div className="flex justify-between items-center text-emerald-600 font-bold">
                      <span>Descuento Especial (10%):</span>
                      <span className="font-mono">-{formatARS(discountAmount)} ARS</span>
                    </div>
                  )}
                </div>

                {/* Selección de Método de Envío */}
                {carrito.opcionesEnvio.length > 0 && (
                  <div className="pt-3 border-t border-slate-100">
                    <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                      Método de Entrega / Despacho:
                    </label>
                    <div className="space-y-2">
                      {carrito.opcionesEnvio.map((envio) => (
                        <label
                          key={envio.id || envio.nombre}
                          className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-slate-400 transition cursor-pointer text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="shipping"
                              checked={shippingMethod === envio.nombre}
                              onChange={() => setShippingMethod(envio.nombre)}
                              className="text-slate-900 cursor-pointer"
                            />
                            <div>
                              <strong className="block text-slate-900">{envio.nombre}</strong>
                              {envio.detalle && (
                                <span className="text-slate-500 text-[11px]">{envio.detalle}</span>
                              )}
                            </div>
                          </div>
                          <span
                            className={`font-bold font-mono ${
                              envio.costo <= 0 ? "text-emerald-600" : "text-slate-900"
                            }`}
                          >
                            {envio.costo <= 0 ? "GRATIS" : formatARS(envio.costo)}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Cupón Promocional */}
                {cCampos.cupon.enabled && (
                  <div className="pt-3 border-t border-slate-100">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder={cCampos.cupon.placeholder}
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 uppercase placeholder-slate-400 outline-none focus:border-slate-900"
                      />
                      <button
                        type="button"
                        onClick={applyCoupon}
                        className="px-3 py-2 rounded-xl bg-slate-100 border border-slate-300 text-xs font-bold text-slate-800 hover:bg-slate-200 transition cursor-pointer"
                      >
                        Aplicar
                      </button>
                    </div>
                    {couponMessage && (
                      <p
                        className={`text-[11px] mt-1.5 font-medium ${
                          discountApplied > 0 ? "text-emerald-600" : "text-red-600"
                        }`}
                      >
                        {couponMessage}
                      </p>
                    )}
                  </div>
                )}

                {/* Total Final */}
                <div className="pt-3 border-t border-slate-100 flex items-baseline justify-between">
                  <span className="text-sm font-bold text-slate-900">Total a Pagar:</span>
                  <span className="text-2xl font-black text-slate-900 font-mono">
                    {formatARS(grandTotal)}{" "}
                    <span className="text-xs font-sans font-bold text-slate-500">ARS</span>
                  </span>
                </div>

                {/* Botón Proceder al Checkout */}
                {!isCheckingOut ? (
                  <button
                    type="button"
                    onClick={() => setIsCheckingOut(true)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 py-3.5 text-sm font-bold text-white shadow-md hover:bg-slate-800 transition-all cursor-pointer active:scale-98"
                  >
                    Proceder a Datos de Facturación
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsCheckingOut(false)}
                    className="w-full text-center text-xs font-semibold text-slate-500 hover:underline cursor-pointer"
                  >
                    Ocultar datos de facturación
                  </button>
                )}
              </div>

              {/* Formulario de Checkout si está abierto */}
              {isCheckingOut && (
                <form
                  onSubmit={handleConfirmOrder}
                  className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-sm space-y-4 animate-in fade-in"
                >
                  <h4 className="text-base font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-slate-700" />
                    Datos para Emisión de Factura y Entrega
                  </h4>

                  <div className="space-y-3">
                    {cCampos.nombre.enabled && (
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          {cCampos.nombre.label} {cCampos.nombre.required && "*"}
                        </label>
                        <input
                          type="text"
                          required={cCampos.nombre.required}
                          placeholder={cCampos.nombre.placeholder}
                          value={buyerName}
                          onChange={(e) => setBuyerName(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-slate-900"
                        />
                      </div>
                    )}

                    {(cCampos.cuitDni.enabled || cCampos.tipoFactura.enabled) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {cCampos.cuitDni.enabled && (
                          <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                              {cCampos.cuitDni.label} {cCampos.cuitDni.required && "*"}
                            </label>
                            <input
                              type="text"
                              required={cCampos.cuitDni.required}
                              placeholder={cCampos.cuitDni.placeholder}
                              value={buyerTaxId}
                              onChange={(e) => setBuyerTaxId(e.target.value)}
                              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-slate-900"
                            />
                          </div>
                        )}
                        {cCampos.tipoFactura.enabled && (
                          <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                              {cCampos.tipoFactura.label} {cCampos.tipoFactura.required && "*"}
                            </label>
                            <select
                              value={invoiceType}
                              required={cCampos.tipoFactura.required}
                              onChange={(e) => setInvoiceType(e.target.value)}
                              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-slate-900 cursor-pointer"
                            >
                              {carrito.opcionesFactura.map((op) => (
                                <option key={op} value={op}>
                                  {op}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                    )}

                    {(cCampos.email.enabled || cCampos.telefono.enabled) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {cCampos.email.enabled && (
                          <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                              {cCampos.email.label} {cCampos.email.required && "*"}
                            </label>
                            <input
                              type="email"
                              required={cCampos.email.required}
                              placeholder={cCampos.email.placeholder}
                              value={buyerEmail}
                              onChange={(e) => setBuyerEmail(e.target.value)}
                              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-slate-900"
                            />
                          </div>
                        )}
                        {cCampos.telefono.enabled && (
                          <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                              {cCampos.telefono.label} {cCampos.telefono.required && "*"}
                            </label>
                            <input
                              type="tel"
                              required={cCampos.telefono.required}
                              placeholder={cCampos.telefono.placeholder}
                              value={buyerPhone}
                              onChange={(e) => setBuyerPhone(e.target.value)}
                              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-slate-900"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {cCampos.direccion.enabled && (
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          {cCampos.direccion.label} {cCampos.direccion.required && "*"}
                        </label>
                        <input
                          type="text"
                          required={cCampos.direccion.required}
                          placeholder={cCampos.direccion.placeholder}
                          value={buyerAddress}
                          onChange={(e) => setBuyerAddress(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-slate-900"
                        />
                      </div>
                    )}

                    {cCampos.metodoPago.enabled && carrito.opcionesPago.length > 0 && (
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          {cCampos.metodoPago.label} {cCampos.metodoPago.required && "*"}
                        </label>
                        <select
                          value={paymentMethod}
                          required={cCampos.metodoPago.required}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-slate-900 cursor-pointer"
                        >
                          {carrito.opcionesPago.map((op) => (
                            <option key={op} value={op}>
                              {op}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                  </div>

                  {orderError && (
                    <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
                      {orderError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmittingOrder}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 py-3.5 text-sm font-bold text-white shadow-md hover:bg-sky-600 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    {isSubmittingOrder
                      ? "Registrando orden en planta..."
                      : carrito.textoBotonConfirmar}
                  </button>
                </form>
              )}
            </div>
          </div>
        </main>
      </div>

      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500 mt-16">
        <p>© {new Date().getFullYear()} SINIGEN INGENIERÍA. Todos los derechos reservados.</p>
        <p className="mt-1">
          Fábrica de Equipos Industriales | Corte Láser CNC 3000W | Plegado CNC de Chapas
        </p>
      </footer>
    </div>
  );
}
