import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  listarNotificacionesAdmin,
  listarPedidosCorrientes,
} from "@/lib/admin-db";

export async function GET() {
  try {
    const [notifData, presupuestos, calculos, pedidosCorrientes] =
      await Promise.all([
        listarNotificacionesAdmin(),
        prisma.pedidoPersonalizado.findMany({
          orderBy: { createdAt: "desc" },
        }),
        prisma.pedidoCalculoEstructura.findMany({
          orderBy: { createdAt: "desc" },
        }),
        listarPedidosCorrientes(),
      ]);

    return NextResponse.json({
      success: true,
      unreadCount: notifData.unreadCount,
      notificaciones: notifData.notificaciones,
      presupuestos,
      calculos,
      pedidosCorrientes,
    });
  } catch (error) {
    console.error("Error al obtener resumen admin:", error);
    return NextResponse.json(
      { success: false, error: "Error al consultar el panel de administración." },
      { status: 500 }
    );
  }
}
