"use client";

import React, { useState, useEffect, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import Navbar from "@/components/navbar";
import {
  getProductById,
  standardLaserProducts,
  formatARS,
  Product,
} from "@/lib/products";
import { useCart } from "@/lib/cart-context";
import {
  ArrowLeft,
  ShoppingCart,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Truck,
  RotateCcw,
  Star,
  Layers,
  Ruler,
  Scale,
  Sparkles,
  Flame,
  FileCode2,
  ChevronRight,
  Phone,
  Mail,
} from "lucide-react";

function DetalleContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const productId = searchParams.get("id") || "1";
  const fallbackProduct: Product =
    getProductById(productId) || standardLaserProducts[0];

  const [product, setProduct] = useState<Product>(fallbackProduct);
  const [otherProducts, setOtherProducts] = useState<Product[]>(
    standardLaserProducts.filter((p) => p.id !== fallbackProduct.id)
  );
  const [selectedImage, setSelectedImage] = useState(fallbackProduct.image);

  useEffect(() => {
    let isCancelled = false;

    const loadProductFromDb = async () => {
      try {
        const [prodRes, listRes] = await Promise.all([
          fetch(`/api/productos/${encodeURIComponent(productId)}`),
          fetch("/api/productos"),
        ]);

        if (!isCancelled && prodRes.ok) {
          const json = await prodRes.json();
          if (json.success && json.data) {
            const d = json.data;
            const urls: string[] =
              Array.isArray(d.imagenes) && d.imagenes.length > 0
                ? d.imagenes
                : Array.isArray(d.images) && d.images.length > 0
                  ? d.images
                  : [d.image || "/products/chapa-panel-perforado.jpg"];
            const loaded: Product = {
              id: d.id,
              name: d.nombre || d.name,
              nombre: d.nombre || d.name,
              category: d.categoria || d.category || "Chapas Estándar",
              thickness: d.espesor || d.thickness || "Estándar",
              material: d.material || "Acero al Carbono F-24",
              price: Number(d.precio ?? d.price ?? 0),
              precio: Number(d.precio ?? d.price ?? 0),
              originalPrice: d.originalPrice ?? Math.round(Number(d.precio ?? 0) * 1.15),
              rating: d.rating ?? 5.0,
              reviews: d.reviews ?? 12,
              image: urls[0],
              images: urls,
              imagenes: urls,
              badge: d.badge || (d.cantidad > 0 ? "En Stock" : "Sin Stock"),
              description: d.descripcion || d.description || "",
              descripcion: d.descripcion || d.description || "",
              fullDescription: d.fullDescription || d.descripcion || d.description || "",
              dimensions: d.dimensiones || d.dimensions || "Medida estándar",
              weight: d.weight || "Según espesor",
              cuttingTolerance: d.cuttingTolerance || "± 0.05 mm",
              finishOptions: d.finishOptions || ["Natural", "Pintura Industrial"],
              cantidad: typeof d.cantidad === "number" ? d.cantidad : 0,
              inStock: (d.cantidad ?? 0) > 0,
            };
            setProduct(loaded);
            setSelectedImage(urls[0]);
            setSelectedFinish(loaded.finishOptions[0] || "Natural");
            setQuantity(1);
          }
        }

        if (!isCancelled && listRes.ok) {
          const listJson = await listRes.json();
          if (listJson.success && Array.isArray(listJson.data)) {
            const numericId = parseInt(productId, 10);
            const others = listJson.data
              .filter((item: any) => item.id !== numericId)
              .map((item: any) => ({
                ...item,
                name: item.nombre || item.name,
                price: Number(item.precio ?? item.price ?? 0),
                image:
                  (Array.isArray(item.imagenes) && item.imagenes[0]) ||
                  item.image ||
                  "/products/chapa-panel-perforado.jpg",
                images:
                  Array.isArray(item.imagenes) && item.imagenes.length > 0
                    ? item.imagenes
                    : [item.image || "/products/chapa-panel-perforado.jpg"],
                thickness: item.espesor || item.thickness || "Estándar",
                cantidad: typeof item.cantidad === "number" ? item.cantidad : 0,
              }));
            setOtherProducts(others);
          }
        }
      } catch (err) {
        console.error("Error cargando detalle desde BD:", err);
      }
    };

    loadProductFromDb();
    return () => {
      isCancelled = true;
    };
  }, [productId]);

  const allImages =
    product.images && product.images.length > 0
      ? product.images
      : [product.image];

  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedFinish, setSelectedFinish] = useState(
    product.finishOptions[0] || "Natural"
  );
  const [addedToast, setAddedToast] = useState(false);

  const handleAddToCart = () => {
    if (product.cantidad <= 0) return;
    addToCart(product, quantity, selectedFinish);
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2500);
  };

  const handleBuyNow = () => {
    if (product.cantidad <= 0) return;
    addToCart(product, quantity, selectedFinish);
    router.push("/carrito");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
      <div>
        <Navbar />

        {/* Notificación Toast flotante */}
        {addedToast && (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl bg-slate-950 px-5 py-3.5 text-white shadow-2xl border border-slate-800 animate-in fade-in slide-in-from-bottom-5">
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
            <div className="text-xs">
              <p className="font-bold">¡Producto añadido al carrito!</p>
              <p className="text-slate-400 text-[11px]">
                {quantity}x {product.name}
              </p>
            </div>
            <Link
              href="/carrito"
              className="ml-2 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-700 transition cursor-pointer"
            >
              Ver Carrito
            </Link>
          </div>
        )}


        <div className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8 flex items-center gap-2 text-xs text-slate-500">
            <Link href="/" className="hover:text-slate-900 cursor-pointer">
              Inicio
            </Link>
            <ChevronRight className="h-3 w-3" />
            <Link
              href="/#productos-estandarizados"
              className="hover:text-slate-900 cursor-pointer"
            >
              Catálogo Estándar
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-slate-900 font-semibold truncate max-w-xs sm:max-w-md">
              {product.name}
            </span>
          </div>
        </div>

        {/* Contenido Principal del Producto */}
        <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Columna Izquierda: Galería e Imagen del Producto */}
            <div className="lg:col-span-6 space-y-4">
              <div className="relative aspect-square w-full overflow-hidden rounded-3xl bg-slate-100 border border-slate-200 shadow-sm flex items-center justify-center">
                <Image
                  src={selectedImage}
                  alt={product.name}
                  fill
                  priority
                  unoptimized
                  className="object-cover transition-transform duration-500 hover:scale-105"
                />
              </div>

              {/* Fotitos / Miniaturas del producto si se agrega más de una foto */}
              {allImages.length > 1 && (
                <div className="flex items-center gap-3 overflow-x-auto pb-1 pt-1">
                  {allImages.map((img, idx) => {
                    const isSelected = selectedImage === img;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedImage(img)}
                        className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition-all cursor-pointer bg-white ${
                          isSelected
                            ? "border-sky-600 ring-2 ring-sky-600/20 shadow-sm"
                            : "border-slate-200 hover:border-slate-400 opacity-70 hover:opacity-100"
                        }`}
                      >
                        <Image
                          src={img}
                          alt={`${product.name} miniatura ${idx + 1}`}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Columna Derecha: Información, Selección y Compra */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-mono uppercase tracking-[0.05em] border border-slate-200 mb-2">
                  <span>{product.category || "Corte Láser CNC"}</span>
                  <span>·</span>
                  <span>{product.thickness || "Estándar"}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-[-0.03em] text-slate-900 font-whisper leading-tight">
                  {product.name}
                </h1>
              </div>

              {/* Precios y Stock */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-[0_4px_12px_rgba(15,23,42,0.02)] flex items-center justify-between flex-wrap gap-4">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl sm:text-3xl font-semibold text-slate-900 font-mono">
                      {formatARS(product.price)}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-500 uppercase">
                      ARS
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 font-normal">
                    Precio unitario en Pesos Argentinos + IVA (Factura A o B)
                  </p>
                </div>

                <div
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-mono font-semibold ${
                    product.cantidad > 0
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-red-50 text-red-700 border-red-200"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      product.cantidad > 0 ? "bg-emerald-500 animate-pulse" : "bg-red-500"
                    }`}
                  />
                  <span>
                    {product.cantidad > 0
                      ? `${product.cantidad} ${
                          product.cantidad === 1 ? "unidad disponible" : "unidades disponibles"
                        }`
                      : "Sin stock disponible"}
                  </span>
                </div>
              </div>

              {/* Descripción breve */}
              <p className="text-sm text-slate-600 leading-relaxed">
                {product.fullDescription}
              </p>


              {/* Selector de Cantidad y Botones de Compra */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div className="flex items-center gap-4 flex-wrap">
                  <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Cantidad:
                  </label>
                  <div className="flex items-center rounded-xl border border-slate-300 bg-white overflow-hidden shadow-xs">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="px-3.5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                    >
                      -
                    </button>
                    <span className="w-12 text-center text-sm font-bold font-mono text-slate-900">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) =>
                          product.cantidad > 0 ? Math.min(product.cantidad, q + 1) : q + 1
                        )
                      }
                      className="px-3.5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-xs text-slate-500 font-mono">
                    Subtotal: {formatARS(product.price * quantity)} ARS
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    disabled={product.cantidad <= 0}
                    onClick={handleAddToCart}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-white border border-slate-900 py-3 text-sm font-medium text-slate-900 shadow-sm hover:bg-slate-100 transition-all cursor-pointer active:scale-98 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    Añadir al Carrito
                  </button>

                  <button
                    type="button"
                    disabled={product.cantidad <= 0}
                    onClick={handleBuyNow}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 py-3 text-sm font-medium text-white shadow-sm hover:bg-sky-700 transition-all cursor-pointer active:scale-98 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <CheckCircle2 className="h-4 w-4 text-white" />
                    Comprar Ahora
                  </button>
                </div>
              </div>

              {/* ¿Necesitas medidas personalizadas? */}
              <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-between gap-3 text-xs text-slate-700">
                <div className="flex items-center gap-2.5">
                  <FileCode2 className="h-4 w-4 text-slate-900 shrink-0" />
                  <span>¿Requieres esta pieza en otra medida o espesor?</span>
                </div>
                <Link
                  href="/#corte-y-plegado"
                  className="font-bold text-slate-900 hover:text-sky-600 underline whitespace-nowrap cursor-pointer"
                >
                  Cotizar a Medida
                </Link>
              </div>
            </div>
          </div>

          {/* Ficha Técnica Detallada de Ingeniería */}
          <section className="mt-16 pt-10 border-t border-slate-200">
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-sky-600" />
              Especificaciones Técnicas & Parámetros CNC
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                  <Layers className="h-4 w-4 text-slate-700" />
                  Material Base
                </div>
                <p className="text-sm font-bold text-slate-900">{product.material}</p>
                <p className="text-xs text-slate-500 mt-0.5">{product.thickness}</p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                  <Ruler className="h-4 w-4 text-slate-700" />
                  Dimensiones Estándar
                </div>
                <p className="text-sm font-bold text-slate-900">{product.dimensions}</p>
                <p className="text-xs text-slate-500 mt-0.5">Corte limpio de bordes</p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                  <Scale className="h-4 w-4 text-slate-700" />
                  Peso & Densidad
                </div>
                <p className="text-sm font-bold text-slate-900">{product.weight}</p>
                <p className="text-xs text-slate-500 mt-0.5">Ideal para transporte liviano</p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                  <Sparkles className="h-4 w-4 text-slate-700" />
                  Tolerancia de Corte
                </div>
                <p className="text-sm font-bold text-slate-900 font-mono">
                  {product.cuttingTolerance}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">Fibra Óptica CNC 3000W</p>
              </div>
            </div>
          </section>

          {/* Productos Relacionados */}
          <section className="mt-16 pt-10 border-t border-slate-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-slate-900">
                Otras Piezas Estándar en Stock
              </h3>
              <Link
                href="/#equipos-industriales"
                className="text-xs font-bold text-slate-900 hover:text-sky-600 transition cursor-pointer"
              >
                Ver Todo el Catálogo →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {otherProducts.slice(0, 3).map((item) => (
                <Link
                  key={item.id}
                  href={`/detalle?id=${item.id}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs hover:border-slate-400 hover:shadow-md transition-all cursor-pointer"
                >
                  <div>
                    <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-slate-100 mb-3 border border-slate-200">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        unoptimized
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 font-mono">
                      {item.thickness}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 mt-1.5 line-clamp-1 group-hover:text-sky-600 transition-colors">
                      {item.name}
                    </h4>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-sm font-extrabold text-slate-900 font-mono">
                      {formatARS(item.price)} ARS
                    </span>
                    <span className="text-xs font-bold text-slate-700 group-hover:translate-x-0.5 transition-transform">
                      Ver detalle →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </main>
      </div>

      {/* Footer Minimalista */}
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500 mt-16">
        <p>© {new Date().getFullYear()} SINIGEN INGENIERÍA. Todos los derechos reservados.</p>
        <p className="mt-1">
          Fábrica de Equipos Industriales | Corte Láser CNC 3000W | Plegado CNC de Chapas
        </p>
      </footer>
    </div>
  );
}

export default function DetallePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-700">
          Cargando detalle del producto...
        </div>
      }
    >
      <DetalleContent />
    </Suspense>
  );
}
