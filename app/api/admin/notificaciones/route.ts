import { NextResponse } from "next/server";
import {
  listarNotificacionesAdmin,
  actualizarNotificacionAdmin,
  eliminarNotificacionAdmin,
  marcarTodasNotificacionesLeidas,
  TipoNotificacion,
} from "@/lib/admin-db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const tipo = searchParams.get("tipo");
    const soloNoLeidas = searchParams.get("unread") === "true";

    const { notificaciones, unreadCount } = await listarNotificacionesAdmin({
      tipo,
      soloNoLeidas,
    });

    return NextResponse.json({
      success: true,
      unreadCount,
      data: notificaciones,
    });
  } catch (error) {
    console.error("Error al obtener notificaciones admin:", error);
    return NextResponse.json(
      { success: false, error: "Error al obtener notificaciones." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();

    if (body.markAllRead) {
      await marcarTodasNotificacionesLeidas();
      return NextResponse.json({ success: true });
    }

    const id = Number(body.id);
    if (!Number.isFinite(id)) {
      return NextResponse.json(
        { success: false, error: "ID de notificación inválido." },
        { status: 400 }
      );
    }

    const updated = await actualizarNotificacionAdmin(id, {
      ...(body.leida !== undefined ? { leida: Boolean(body.leida) } : {}),
      ...(body.titulo !== undefined ? { titulo: String(body.titulo).trim() } : {}),
      ...(body.mensaje !== undefined ? { mensaje: String(body.mensaje).trim() } : {}),
      ...(body.cliente !== undefined ? { cliente: String(body.cliente).trim() } : {}),
      ...(body.tipo !== undefined ? { tipo: body.tipo as TipoNotificacion } : {}),
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Error al actualizar notificación:", error);
    return NextResponse.json(
      { success: false, error: "Error al actualizar la notificación." },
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
      return NextResponse.json(
        { success: false, error: "ID inválido." },
        { status: 400 }
      );
    }

    await eliminarNotificacionAdmin(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error al eliminar notificación:", error);
    return NextResponse.json(
      { success: false, error: "No se pudo eliminar la notificación." },
      { status: 500 }
    );
  }
}
