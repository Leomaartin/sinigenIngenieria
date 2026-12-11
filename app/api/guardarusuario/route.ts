import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { google_id, nombre, email, foto } = body;

    if (!email) {
      return NextResponse.json(
        { error: "El email es requerido" },
        { status: 400 }
      );
    }

    // Guardar o actualizar usuario por email
    const usuario = await prisma.usuario.upsert({
      where: { email },
      update: {
        nombre: nombre || undefined,
        google_id: google_id || undefined,
        foto: foto || undefined,
      },
      create: {
        email,
        nombre: nombre || "Usuario",
        google_id: google_id || email,
        foto: foto || null,
        admin: false,
      },
    });

    return NextResponse.json({
      success: true,
      user: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        foto: usuario.foto,
        admin: usuario.admin,
      },
    });
  } catch (error) {
    console.error("Error en /api/guardarusuario:", error);
    return NextResponse.json(
      { error: "Error al registrar el usuario en base de datos" },
      { status: 500 }
    );
  }
}
