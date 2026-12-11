import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { crearNotificacionAdmin } from "@/lib/admin-db";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      tipoEstructura,
      alcanceServicio,
      ubicacionObra,
      largo,
      ancho,
      altura,
      descripcion,
      nombreCliente,
      email,
      telefono,
      archivoPlano,
    } = body;

    const cleanNombre = String(nombreCliente || "Cliente Web").trim() || "Cliente Web";
    const cleanEmail = String(email || "sin-email@web.local").trim().toLowerCase() || "sin-email@web.local";
    const cleanTipo = String(tipoEstructura || "General").trim() || "General";
    const cleanAlcance = String(alcanceServicio || "Cálculo de ingeniería").trim() || "Cálculo de ingeniería";
    const cleanUbicacion = String(ubicacionObra || "No especificada").trim() || "No especificada";
    const cleanTel = String(telefono || "No especificado").trim() || "No especificado";
    const cleanDesc = String(descripcion || "Solicitud de cálculo web").trim() || "Solicitud de cálculo web";

    const nuevoPedidoCalculo = await prisma.pedidoCalculoEstructura.create({
      data: {
        tipoEstructura: cleanTipo,
        alcanceServicio: cleanAlcance,
        ubicacionObra: cleanUbicacion,
        largo: largo ? String(largo).trim() : null,
        ancho: ancho ? String(ancho).trim() : null,
        altura: altura ? String(altura).trim() : null,
        descripcion: cleanDesc,
        nombreCliente: cleanNombre,
        email: cleanEmail,
        telefono: cleanTel,
        archivoPlano: archivoPlano ? String(archivoPlano).trim() : null,
        estado: "PENDIENTE",
      },
    });

    // Crear notificación automática para el panel de administrador
    await crearNotificacionAdmin({
      tipo: "INGENIERIA",
      titulo: `Nueva solicitud de cálculo de ingeniería (#${nuevoPedidoCalculo.id})`,
      mensaje: `${cleanNombre} solicitó cálculo (${cleanTipo} · ${cleanAlcance}) en ${cleanUbicacion}.`,
      cliente: cleanNombre,
      emailCliente: cleanEmail,
      referenciaId: nuevoPedidoCalculo.id,
    });

    return NextResponse.json(
      { success: true, data: nuevoPedidoCalculo },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error al registrar pedido de cálculo estructural:", error);
    return NextResponse.json(
      { error: "Ocurrió un error al procesar el pedido de cálculo." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const pedidos = await prisma.pedidoCalculoEstructura.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ success: true, data: pedidos });
  } catch (error) {
    console.error("Error al obtener pedidos de cálculo:", error);
    return NextResponse.json(
      { error: "Error al recuperar los pedidos." },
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

    const actualizado = await prisma.pedidoCalculoEstructura.update({
      where: { id },
      data: {
        ...(body.nombreCliente !== undefined ? { nombreCliente: String(body.nombreCliente).trim() } : {}),
        ...(body.email !== undefined ? { email: String(body.email).trim().toLowerCase() } : {}),
        ...(body.telefono !== undefined ? { telefono: String(body.telefono).trim() } : {}),
        ...(body.tipoEstructura !== undefined ? { tipoEstructura: String(body.tipoEstructura).trim() } : {}),
        ...(body.alcanceServicio !== undefined ? { alcanceServicio: String(body.alcanceServicio).trim() } : {}),
        ...(body.ubicacionObra !== undefined ? { ubicacionObra: String(body.ubicacionObra).trim() } : {}),
        ...(body.largo !== undefined ? { largo: body.largo ? String(body.largo).trim() : null } : {}),
        ...(body.ancho !== undefined ? { ancho: body.ancho ? String(body.ancho).trim() : null } : {}),
        ...(body.altura !== undefined ? { altura: body.altura ? String(body.altura).trim() : null } : {}),
        ...(body.archivoPlano !== undefined ? { archivoPlano: body.archivoPlano ? String(body.archivoPlano).trim() : null } : {}),
        ...(body.descripcion !== undefined ? { descripcion: String(body.descripcion).trim() } : {}),
        ...(body.estado !== undefined ? { estado: String(body.estado).trim() } : {}),
      },
    });

    return NextResponse.json({ success: true, data: actualizado });
  } catch (error) {
    console.error("Error al actualizar cálculo:", error);
    return NextResponse.json(
      { error: "No se pudo actualizar el cálculo." },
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

    await prisma.pedidoCalculoEstructura.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error al eliminar cálculo:", error);
    return NextResponse.json(
      { error: "No se pudo eliminar el cálculo." },
      { status: 500 }
    );
  }
}
