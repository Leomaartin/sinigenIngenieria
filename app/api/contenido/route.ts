import { NextResponse } from "next/server";
import { obtenerContenidoSitio, guardarContenidoSitio } from "@/lib/site-content-db";

export async function GET() {
  const data = await obtenerContenidoSitio();
  return NextResponse.json({ success: true, data });
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const data = await guardarContenidoSitio(body);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Error al guardar contenido del sitio:", error);
    return NextResponse.json(
      { success: false, error: "No se pudieron guardar los textos." },
      { status: 500 }
    );
  }
}
