import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { standardLaserProducts } from "@/lib/products";

function normalizeImageUrls(input: unknown): string[] {
  if (Array.isArray(input)) {
    return input
      .map((u) => (typeof u === "string" ? u.trim() : ""))
      .filter(Boolean);
  }
  if (typeof input === "string" && input.trim()) {
    return input
      .split(",")
      .map((u) => u.trim())
      .filter(Boolean);
  }
  return [];
}

function mapProductoToResponse(p: {
  id: number;
  nombre: string;
  precio: number;
  descripcion: string;
  imagenes: string[];
  cantidad: number;
  categoria: string;
  espesor: string | null;
  material: string | null;
  dimensiones: string | null;
}) {
  const standard = standardLaserProducts.find(
    (sp) => sp.nombre?.toLowerCase() === p.nombre.toLowerCase() || sp.id === p.id
  );
  const urls =
    p.imagenes && p.imagenes.length > 0
      ? p.imagenes
      : standard?.images || ["/products/chapa-panel-perforado.jpg"];

  return {
    id: p.id,
    nombre: p.nombre,
    name: p.nombre,
    precio: p.precio,
    price: p.precio,
    originalPrice: Math.round(p.precio * 1.15),
    descripcion: p.descripcion,
    description: p.descripcion,
    fullDescription: p.descripcion,
    imagenes: urls,
    images: urls,
    image: urls[0],
    cantidad: p.cantidad,
    inStock: p.cantidad > 0,
    categoria: p.categoria || standard?.category || "Chapas y Cortes Estándar",
    category: p.categoria || standard?.category || "Chapas y Cortes Estándar",
    espesor: p.espesor || standard?.thickness || "Estándar",
    thickness: p.espesor || standard?.thickness || "Estándar",
    material: p.material || standard?.material || "Acero al Carbono F-24",
    dimensiones: p.dimensiones || standard?.dimensions || "Medida estándar",
    dimensions: p.dimensiones || standard?.dimensions || "Medida estándar",
    weight: standard?.weight || "Según espesor",
    cuttingTolerance: standard?.cuttingTolerance || "± 0.05 mm",
    finishOptions: standard?.finishOptions || [
      "Natural (Chapa sin recubrimiento)",
      "Pintura Electrostática Industrial",
    ],
    badge: p.cantidad > 0 ? standard?.badge || "En Stock" : "Sin Stock",
    rating: standard?.rating ?? 5.0,
    reviews: standard?.reviews ?? 12,
  };
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const idParam = searchParams.get("id");
    const query = (
      searchParams.get("query") ||
      searchParams.get("nombre") ||
      searchParams.get("q") ||
      ""
    ).trim();

    // Si la tabla productos está vacía, sembramos automáticamente los productos estandarizados de chapa
    const totalCount = await prisma.producto.count();
    if (totalCount === 0) {
      for (const prod of standardLaserProducts) {
        await prisma.producto.create({
          data: {
            nombre: prod.name,
            precio: prod.price,
            descripcion: prod.descripcion || prod.fullDescription,
            imagenes: prod.images,
            cantidad: prod.cantidad,
            categoria: prod.category,
            espesor: prod.thickness,
            material: prod.material,
            dimensiones: prod.dimensions,
          },
        });
      }
    }

    // Si se pide un producto específico por ID
    if (idParam) {
      const id = parseInt(idParam, 10);
      if (Number.isNaN(id)) {
        return NextResponse.json(
          { success: false, error: "ID de producto inválido." },
          { status: 400 }
        );
      }

      const prod = await prisma.producto.findUnique({ where: { id } });
      if (!prod) {
        return NextResponse.json(
          { success: false, error: "Producto no encontrado." },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        data: mapProductoToResponse(prod),
      });
    }

    // Búsqueda en la BD por nombre, descripción o categoría (case-insensitive)
    const productosDb = await prisma.producto.findMany({
      where: query
        ? {
            OR: [
              { nombre: { contains: query, mode: "insensitive" } },
              { descripcion: { contains: query, mode: "insensitive" } },
              { categoria: { contains: query, mode: "insensitive" } },
              { material: { contains: query, mode: "insensitive" } },
            ],
          }
        : undefined,
      orderBy: {
        id: "asc",
      },
    });

    const data = productosDb.map(mapProductoToResponse);

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Error al buscar productos en BD:", error);
    return NextResponse.json(
      { error: "Error al consultar los productos en la base de datos." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const nombre = typeof body.nombre === "string" ? body.nombre.trim() : "";
    const precio = Number(body.precio);
    const descripcion =
      typeof body.descripcion === "string" ? body.descripcion.trim() : "";
    const imagenes = normalizeImageUrls(body.imagenes ?? body.imagen ?? body.image);
    const cantidad =
      body.cantidad !== undefined ? Math.max(0, Math.floor(Number(body.cantidad))) : 0;

    if (!nombre || !Number.isFinite(precio) || precio < 0 || !descripcion) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Los campos nombre, precio (en ARS) y descripcion son obligatorios.",
        },
        { status: 400 }
      );
    }

    const created = await prisma.producto.create({
      data: {
        nombre,
        precio,
        descripcion,
        imagenes:
          imagenes.length > 0
            ? imagenes
            : ["/products/chapa-panel-perforado.jpg"],
        cantidad: Number.isFinite(cantidad) ? cantidad : 0,
        categoria:
          typeof body.categoria === "string" && body.categoria.trim()
            ? body.categoria.trim()
            : "Chapas y Cortes Estándar",
        espesor: typeof body.espesor === "string" ? body.espesor.trim() : null,
        material: typeof body.material === "string" ? body.material.trim() : null,
        dimensiones:
          typeof body.dimensiones === "string" ? body.dimensiones.trim() : null,
      },
    });

    return NextResponse.json(
      { success: true, data: mapProductoToResponse(created) },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error al crear producto en BD:", error);
    return NextResponse.json(
      { success: false, error: "Error al crear el producto en la base de datos." },
      { status: 500 }
    );
  }
}
