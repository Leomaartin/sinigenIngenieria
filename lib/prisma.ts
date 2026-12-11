import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaSchemaVersion?: string;
};

const SCHEMA_VERSION = "v3-sinigen-admin";

const hasLatestModels = (client?: PrismaClient) =>
  Boolean(
    client &&
      "notificacionAdmin" in client &&
      "pedidoCorriente" in client &&
      "pedidoCalculoEstructura" in client &&
      "pedidoPersonalizado" in client
  );

export const prisma =
  globalForPrisma.prismaSchemaVersion === SCHEMA_VERSION &&
  hasLatestModels(globalForPrisma.prisma)
    ? globalForPrisma.prisma!
    : new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
  globalForPrisma.prismaSchemaVersion = SCHEMA_VERSION;
}
