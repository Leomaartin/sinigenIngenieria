import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB por imagen

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const entries = [...formData.getAll("files"), ...formData.getAll("file")];

    const files = entries.filter(
      (item): item is File => typeof item !== "string" && item instanceof File && item.size > 0
    );

    if (files.length === 0) {
      return NextResponse.json(
        { success: false, error: "No se recibió ningún archivo de imagen." },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads", "products");
    await mkdir(uploadDir, { recursive: true });

    const urls: string[] = [];

    for (const file of files) {
      if (file.size > MAX_FILE_SIZE_BYTES) {
        return NextResponse.json(
          {
            success: false,
            error: `El archivo "${file.name}" supera el límite de 15 MB.`,
          },
          { status: 400 }
        );
      }

      const origExt = path.extname(file.name || "").toLowerCase();
      const ext =
        ALLOWED_MIME_TO_EXT[file.type] ||
        ([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"].includes(origExt)
          ? origExt
          : null);

      if (!ext) {
        return NextResponse.json(
          {
            success: false,
            error: `Formato no permitido en "${file.name}". Subí imágenes JPG, PNG, WEBP, GIF o AVIF.`,
          },
          { status: 400 }
        );
      }

      const baseName = path
        .basename(file.name || "producto", path.extname(file.name || ""))
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40) || "producto";

      const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const filename = `${baseName}-${uniqueSuffix}${ext}`;
      const targetPath = path.join(uploadDir, filename);

      const buffer = Buffer.from(await file.arrayBuffer());
      await writeFile(targetPath, buffer);

      urls.push(`/api/uploads/${filename}`);
    }

    return NextResponse.json({
      success: true,
      urls,
    });
  } catch (error) {
    console.error("Error subiendo imágenes de producto:", error);
    return NextResponse.json(
      { success: false, error: "Error al guardar los archivos de imagen." },
      { status: 500 }
    );
  }
}
