import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { standardLaserProducts } from "@/lib/products";

function normalizeImageUrls(input: unknown): string[] | undefined {
  if (input === undefined) return undefined;
  if (Array.isArray(input)) {
    return input
      .map((u) => (typeof u === "string" ? u.trim() : ""))
      .filter(Boolean);
  }
  if (typeof input === "string") {
    return input
      .split(",")
      .map((u) => u.trim())
      .filter(Boolean);
  }
  return undefined;
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idStr } = await context.params;
    const id = parseInt(idStr, 10);
    if (Number.isNaN(id)) {
      return NextResponse.json(
        { success: false, error: "ID inválido." },
        { status: 400 }
      );
    }

    const p = await prisma.producto.findUnique({ where: { id } });
    if (!p) {
      return NextResponse.json(
        { success: false, error: "Producto no encontrado." },
        { status: 404 }
      );
    }

    const standard = standardLaserProducts.find(
      (sp) => sp.nombre?.toLowerCase() === p.nombre.toLowerCase() || sp.id === p.id
    );
    const urls =
      p.imagenes && p.imagenes.length > 0
        ? p.imagenes
        : ["/products/chapa-panel-perforado.jpg"];

    return NextResponse.json({
      success: true,
      data: {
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
        categoria: p.categoria || "Chapas y Cortes Estándar",
        category: p.categoria || "Chapas y Cortes Estándar",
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
      },
    });
  } catch (error) {
    console.error("Error al obtener producto por ID:", error);
    return NextResponse.json(
      { success: false, error: "Error al obtener el producto." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idStr } = await context.params;
    const id = parseInt(idStr, 10);
    if (Number.isNaN(id)) {
      return NextResponse.json(
        { success: false, error: "ID inválido." },
        { status: 400 }
      );
    }

    const body = await req.json();
    const imagenes = normalizeImageUrls(body.imagenes ?? body.imagen);

    const updated = await prisma.producto.update({
      where: { id },
      data: {
        ...(body.nombre !== undefined ? { nombre: String(body.nombre).trim() } : {}),
        ...(body.precio !== undefined ? { precio: Number(body.precio) } : {}),
        ...(body.descripcion !== undefined
          ? { descripcion: String(body.descripcion).trim() }
          : {}),
        ...(imagenes !== undefined ? { imagenes } : {}),
        ...(body.cantidad !== undefined
          ? { cantidad: Math.max(0, Math.floor(Number(body.cantidad))) }
          : {}),
        ...(body.categoria !== undefined
          ? { categoria: String(body.categoria).trim() }
          : {}),
        ...(body.espesor !== undefined ? { espesor: String(body.espesor).trim() } : {}),
        ...(body.material !== undefined
          ? { material: String(body.material).trim() }
          : {}),
        ...(body.dimensiones !== undefined
          ? { dimensiones: String(body.dimensiones).trim() }
          : {}),
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Error al actualizar producto:", error);
    return NextResponse.json(
      { success: false, error: "No se pudo actualizar el producto." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idStr } = await context.params;
    const id = parseInt(idStr, 10);
    if (Number.isNaN(id)) {
      return NextResponse.json(
        { success: false, error: "ID inválido." },
        { status: 400 }
      );
    }

    await prisma.producto.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error al eliminar producto:", error);
    return NextResponse.json(
      { success: false, error: "No se pudo eliminar el producto." },
      { status: 500 }
    );
  }
}
