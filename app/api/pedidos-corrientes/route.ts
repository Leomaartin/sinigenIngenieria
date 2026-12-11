import { NextResponse } from "next/server";
import { formatARS } from "@/lib/products";
import {
  crearPedidoCorriente,
  listarPedidosCorrientes,
  actualizarPedidoCorriente,
  eliminarPedidoCorriente,
  descontarStockProducto,
  crearNotificacionAdmin,
} from "@/lib/admin-db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      numeroOrden,
      nombreCliente,
      cuitDni,
      email,
      telefono,
      direccion,
      tipoFactura,
      metodoPago,
      metodoEnvio,
      items,
      subtotal,
      iva,
      costoEnvio,
      descuento,
      total,
    } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "El carrito no contiene productos." },
        { status: 400 }
      );
    }

    const cleanOrderNumber =
      typeof numeroOrden === "string" && numeroOrden.trim()
        ? numeroOrden.trim()
        : `SN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const cleanNombre = String(nombreCliente || "Cliente Web").trim() || "Cliente Web";
    const cleanEmail = String(email || "sin-email@web.local").trim().toLowerCase() || "sin-email@web.local";
    const totalNum = Number(total) || 0;

    const nuevoPedido = await crearPedidoCorriente({
      numeroOrden: cleanOrderNumber,
      nombreCliente: cleanNombre,
      cuitDni: String(cuitDni || "-").trim() || "-",
      email: cleanEmail,
      telefono: String(telefono || "-").trim() || "-",
      direccion: String(direccion || "-").trim() || "-",
      tipoFactura: String(tipoFactura || "A").includes("B") ? "B" : "A",
      metodoPago: String(metodoPago || "transfer").trim(),
      metodoEnvio: String(metodoEnvio || "pickup").trim(),
      items,
      subtotal: Number(subtotal) || 0,
      iva: Number(iva) || 0,
      costoEnvio: Number(costoEnvio) || 0,
      descuento: Number(descuento) || 0,
      total: totalNum,
    });

    // Descontar stock en la tabla productos (sin bajar de 0)
    for (const item of items) {
      const prodId = Number(item.productId ?? item.product?.id);
      const qty = Math.max(1, Math.floor(Number(item.cantidad ?? item.quantity ?? 1)));
      if (Number.isFinite(prodId) && prodId > 0) {
        await descontarStockProducto(prodId, qty);
      }
    }

    const totalUnidades = items.reduce(
      (acc: number, it: any) => acc + (Number(it.cantidad ?? it.quantity) || 1),
      0
    );

    // Crear notificación automática para el panel de administrador
    await crearNotificacionAdmin({
      tipo: "PEDIDO_CORRIENTE",
      titulo: `Nuevo pedido corriente ${cleanOrderNumber}`,
      mensaje: `${cleanNombre} confirmó un pedido de ${totalUnidades} ${totalUnidades === 1 ? "unidad" : "unidades"} por ${formatARS(totalNum)} ARS (Factura ${nuevoPedido.tipoFactura}).`,
      cliente: cleanNombre,
      emailCliente: cleanEmail,
      referenciaId: nuevoPedido.id,
    });

    return NextResponse.json({ success: true, data: nuevoPedido }, { status: 201 });
  } catch (error) {
    console.error("Error al registrar pedido corriente:", error);
    return NextResponse.json(
      { error: "Ocurrió un error al registrar el pedido en la base de datos." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const pedidos = await listarPedidosCorrientes();
    return NextResponse.json({ success: true, data: pedidos });
  } catch (error) {
    console.error("Error al obtener pedidos corrientes:", error);
    return NextResponse.json(
      { error: "Error al recuperar los pedidos corrientes." },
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

    const actualizado = await actualizarPedidoCorriente(id, {
      ...(body.nombreCliente !== undefined ? { nombreCliente: String(body.nombreCliente).trim() } : {}),
      ...(body.cuitDni !== undefined ? { cuitDni: String(body.cuitDni).trim() } : {}),
      ...(body.email !== undefined ? { email: String(body.email).trim().toLowerCase() } : {}),
      ...(body.telefono !== undefined ? { telefono: String(body.telefono).trim() } : {}),
      ...(body.direccion !== undefined ? { direccion: String(body.direccion).trim() } : {}),
      ...(body.tipoFactura !== undefined ? { tipoFactura: String(body.tipoFactura).trim() } : {}),
      ...(body.metodoPago !== undefined ? { metodoPago: String(body.metodoPago).trim() } : {}),
      ...(body.metodoEnvio !== undefined ? { metodoEnvio: String(body.metodoEnvio).trim() } : {}),
      ...(body.total !== undefined ? { total: Number(body.total) } : {}),
      ...(body.estado !== undefined ? { estado: String(body.estado).trim() } : {}),
    });

    return NextResponse.json({ success: true, data: actualizado });
  } catch (error) {
    console.error("Error al actualizar pedido corriente:", error);
    return NextResponse.json(
      { error: "No se pudo actualizar el pedido corriente." },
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

    await eliminarPedidoCorriente(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error al eliminar pedido corriente:", error);
    return NextResponse.json(
      { error: "No se pudo eliminar el pedido corriente." },
      { status: 500 }
    );
  }
}
