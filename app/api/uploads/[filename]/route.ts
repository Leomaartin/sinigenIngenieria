import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";

const EXT_TO_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
};

export async function GET(
  _req: Request,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename: rawName } = await context.params;
    const safeName = path.basename(rawName || "");
    const ext = path.extname(safeName).toLowerCase();
    const contentType = EXT_TO_MIME[ext];

    if (!safeName || safeName !== rawName || !contentType) {
      return NextResponse.json({ error: "Archivo inválido." }, { status: 400 });
    }

    const filePath = path.join(process.cwd(), "public", "uploads", "products", safeName);
    const data = await readFile(filePath);

    return new Response(data, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "Imagen no encontrada." }, { status: 404 });
  }
}
