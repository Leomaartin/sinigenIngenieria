import { prisma } from "./prisma";
import { mergeSiteContent, type SiteContent } from "./site-content";

async function ensureContenidoTable() {
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "contenido_sitio" (
        "id" SERIAL PRIMARY KEY,
        "clave" TEXT NOT NULL UNIQUE,
        "datos" JSONB NOT NULL,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
  } catch (err) {
    console.error("Aviso verificando tabla contenido_sitio:", err);
  }
}

export async function obtenerContenidoSitio(): Promise<SiteContent> {
  try {
    await ensureContenidoTable();
    const rows = await prisma.$queryRaw<{ datos: unknown }[]>`
      SELECT "datos" FROM "contenido_sitio" WHERE "clave" = 'sitio' LIMIT 1
    `;
    return mergeSiteContent(rows[0]?.datos);
  } catch (error) {
    console.error("Error al leer contenido del sitio:", error);
    return mergeSiteContent(null);
  }
}

export async function guardarContenidoSitio(data: unknown): Promise<SiteContent> {
  await ensureContenidoTable();
  const merged = mergeSiteContent(data);
  const json = JSON.stringify(merged);
  await prisma.$executeRaw`
    INSERT INTO "contenido_sitio" ("clave", "datos", "updatedAt")
    VALUES ('sitio', ${json}::jsonb, NOW())
    ON CONFLICT ("clave")
    DO UPDATE SET "datos" = EXCLUDED."datos", "updatedAt" = NOW()
  `;
  return merged;
}
