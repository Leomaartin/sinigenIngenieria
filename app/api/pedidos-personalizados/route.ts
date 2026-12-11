import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { crearNotificacionAdmin } from "@/lib/admin-db";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      material,
      espesor,
      detalle,
      nombreCliente,
      email,
      telefono,
      archivoDxf,
    } = body;

    const cleanNombre = String(nombreCliente || "Cliente Web").trim() || "Cliente Web";
    const cleanEmail = String(email || "sin-email@web.local").trim().toLowerCase() || "sin-email@web.local";
    const cleanMaterial = String(material || "No especificado").trim() || "No especificado";
    const cleanEspesor = String(espesor || "No especificado").trim() || "No especificado";
    const cleanDetalle = String(detalle || "Solicitud web").trim() || "Solicitud web";
    const cleanArchivo = archivoDxf ? String(archivoDxf).trim() : null;

    const nuevoPedidoPersonalizado = await prisma.pedidoPersonalizado.create({
      data: {
        material: cleanMaterial,
        espesor: cleanEspesor,
        detalle: cleanDetalle,
        nombreCliente: cleanNombre,
        email: cleanEmail,
        telefono: telefono ? String(telefono).trim() : null,
        archivoDxf: cleanArchivo,
        estado: "PENDIENTE",
      },
    });

    // Crear notificación automática para el panel de administrador
    await crearNotificacionAdmin({
      tipo: "PLANO_A_MEDIDA",
      titulo: `Nuevo presupuesto de plano a medida (#${nuevoPedidoPersonalizado.id})`,
      mensaje: `${cleanNombre} solicitó presupuesto para corte/plegado en ${cleanMaterial} (${cleanEspesor})${cleanArchivo ? ` — Plano: ${cleanArchivo}` : ""}.`,
      cliente: cleanNombre,
      emailCliente: cleanEmail,
      referenciaId: nuevoPedidoPersonalizado.id,
    });

    return NextResponse.json(
      { success: true, data: nuevoPedidoPersonalizado },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error al registrar pedido personalizado:", error);
    return NextResponse.json(
      { error: "Ocurrió un error al procesar el pedido personalizado." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const pedidos = await prisma.pedidoPersonalizado.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ success: true, data: pedidos });
  } catch (error) {
    console.error("Error al obtener pedidos personalizados:", error);
    return NextResponse.json(
      { error: "Error al recuperar los pedidos personalizados." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const id = Number(body.id);

    if (!Number.isFinite(id) || id <= 0) {
      return NextResponse.json(
        { error: "Se requiere un ID válido." },
        { status: 400 }
      );
    }

    const actualizado = await prisma.pedidoPersonalizado.update({
      where: { id },
      data: {
        ...(body.nombreCliente !== undefined ? { nombreCliente: String(body.nombreCliente).trim() } : {}),
        ...(body.email !== undefined ? { email: String(body.email).trim().toLowerCase() } : {}),
        ...(body.telefono !== undefined ? { telefono: body.telefono ? String(body.telefono).trim() : null } : {}),
        ...(body.material !== undefined ? { material: String(body.material).trim() } : {}),
        ...(body.espesor !== undefined ? { espesor: String(body.espesor).trim() } : {}),
        ...(body.archivoDxf !== undefined ? { archivoDxf: body.archivoDxf ? String(body.archivoDxf).trim() : null } : {}),
        ...(body.detalle !== undefined ? { detalle: String(body.detalle).trim() } : {}),
        ...(body.estado !== undefined ? { estado: String(body.estado).trim() } : {}),
      },
    });

    return NextResponse.json({ success: true, data: actualizado });
  } catch (error) {
    console.error("Error al actualizar pedido personalizado:", error);
    return NextResponse.json(
      { error: "No se pudo actualizar el presupuesto." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    let id = Number(searchParams.get("id"));
    if (!Number.isFinite(id) || id <= 0) {
      const body = await req.json().catch(() => ({}));
      id = Number(body.id);
    }
    if (!Number.isFinite(id) || id <= 0) {
      return NextResponse.json({ error: "ID inválido." }, { status: 400 });
    }

    await prisma.pedidoPersonalizado.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error al eliminar pedido personalizado:", error);
    return NextResponse.json(
      { error: "No se pudo eliminar el presupuesto." },
      { status: 500 }
    );
  }
}
