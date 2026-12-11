import { prisma } from "./prisma";

export type TipoNotificacion =
  | "PLANO_A_MEDIDA"
  | "INGENIERIA"
  | "PEDIDO_CORRIENTE";

export interface NotificacionRecord {
  id: number;
  tipo: string;
  titulo: string;
  mensaje: string;
  cliente: string;
  emailCliente: string | null;
  referenciaId: number;
  leida: boolean;
  createdAt: Date | string;
}

export interface PedidoCorrienteRecord {
  id: number;
  numeroOrden: string;
  nombreCliente: string;
  cuitDni: string;
  email: string;
  telefono: string;
  direccion: string;
  tipoFactura: string;
  metodoPago: string;
  metodoEnvio: string;
  items: unknown;
  subtotal: number;
  iva: number;
  costoEnvio: number;
  descuento: number;
  total: number;
  estado: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

function hasModel(name: string): boolean {
  return Boolean((prisma as unknown as Record<string, unknown>)[name]);
}

export async function crearNotificacionAdmin(data: {
  tipo: TipoNotificacion;
  titulo: string;
  mensaje: string;
  cliente: string;
  emailCliente?: string | null;
  referenciaId: number;
}) {
  if (hasModel("notificacionAdmin")) {
    return prisma.notificacionAdmin.create({
      data: {
        tipo: data.tipo,
        titulo: data.titulo,
        mensaje: data.mensaje,
        cliente: data.cliente,
        emailCliente: data.emailCliente ?? null,
        referenciaId: data.referenciaId,
        leida: false,
      },
    });
  }

  const rows = await prisma.$queryRaw<NotificacionRecord[]>`
    INSERT INTO "notificaciones_admin"
      ("tipo", "titulo", "mensaje", "cliente", "emailCliente", "referenciaId", "leida", "createdAt")
    VALUES
      (${data.tipo}, ${data.titulo}, ${data.mensaje}, ${data.cliente}, ${data.emailCliente ?? null}, ${data.referenciaId}, false, NOW())
    RETURNING *
  `;
  return rows[0];
}

export async function listarNotificacionesAdmin(options?: {
  tipo?: string | null;
  soloNoLeidas?: boolean;
}) {
  if (hasModel("notificacionAdmin")) {
    const where: Record<string, unknown> = {};
    if (
      options?.tipo &&
      ["PLANO_A_MEDIDA", "INGENIERIA", "PEDIDO_CORRIENTE"].includes(options.tipo)
    ) {
      where.tipo = options.tipo;
    }
    if (options?.soloNoLeidas) {
      where.leida = false;
    }

    const [notificaciones, unreadCount] = await Promise.all([
      prisma.notificacionAdmin.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.notificacionAdmin.count({ where: { leida: false } }),
    ]);
    return { notificaciones, unreadCount };
  }

  const all = await prisma.$queryRaw<NotificacionRecord[]>`
    SELECT * FROM "notificaciones_admin" ORDER BY "createdAt" DESC LIMIT 100
  `;
  const unreadRows = await prisma.$queryRaw<Array<{ count: bigint | number }>>`
    SELECT COUNT(*)::int AS count FROM "notificaciones_admin" WHERE "leida" = false
  `;
  const unreadCount = Number(unreadRows[0]?.count ?? 0);

  let filtered = all;
  if (
    options?.tipo &&
    ["PLANO_A_MEDIDA", "INGENIERIA", "PEDIDO_CORRIENTE"].includes(options.tipo)
  ) {
    filtered = filtered.filter((n) => n.tipo === options.tipo);
  }
  if (options?.soloNoLeidas) {
    filtered = filtered.filter((n) => !n.leida);
  }

  return { notificaciones: filtered, unreadCount };
}

export async function actualizarNotificacionAdmin(
  id: number,
  data: {
    leida?: boolean;
    titulo?: string;
    mensaje?: string;
    cliente?: string;
    tipo?: TipoNotificacion;
  }
) {
  if (hasModel("notificacionAdmin")) {
    return prisma.notificacionAdmin.update({
      where: { id },
      data: {
        ...(data.leida !== undefined ? { leida: data.leida } : {}),
        ...(data.titulo !== undefined ? { titulo: data.titulo } : {}),
        ...(data.mensaje !== undefined ? { mensaje: data.mensaje } : {}),
        ...(data.cliente !== undefined ? { cliente: data.cliente } : {}),
        ...(data.tipo !== undefined ? { tipo: data.tipo } : {}),
      },
    });
  }

  const currentRows = await prisma.$queryRaw<NotificacionRecord[]>`
    SELECT * FROM "notificaciones_admin" WHERE "id" = ${id} LIMIT 1
  `;
  const cur = currentRows[0];
  if (!cur) return null;

  const rows = await prisma.$queryRaw<NotificacionRecord[]>`
    UPDATE "notificaciones_admin"
    SET
      "leida" = ${data.leida !== undefined ? data.leida : cur.leida},
      "titulo" = ${data.titulo !== undefined ? data.titulo : cur.titulo},
      "mensaje" = ${data.mensaje !== undefined ? data.mensaje : cur.mensaje},
      "cliente" = ${data.cliente !== undefined ? data.cliente : cur.cliente},
      "tipo" = ${data.tipo !== undefined ? data.tipo : cur.tipo}
    WHERE "id" = ${id}
    RETURNING *
  `;
  return rows[0];
}

export async function eliminarNotificacionAdmin(id: number) {
  if (hasModel("notificacionAdmin")) {
    return prisma.notificacionAdmin.delete({ where: { id } });
  }
  await prisma.$executeRaw`
    DELETE FROM "notificaciones_admin" WHERE "id" = ${id}
  `;
}

export async function marcarNotificacionLeida(id: number, leida = true) {
  return actualizarNotificacionAdmin(id, { leida });
}

export async function marcarTodasNotificacionesLeidas() {
  if (hasModel("notificacionAdmin")) {
    return prisma.notificacionAdmin.updateMany({
      where: { leida: false },
      data: { leida: true },
    });
  }

  await prisma.$executeRaw`
    UPDATE "notificaciones_admin" SET "leida" = true WHERE "leida" = false
  `;
}

export async function crearPedidoCorriente(data: {
  numeroOrden: string;
  nombreCliente: string;
  cuitDni: string;
  email: string;
  telefono: string;
  direccion: string;
  tipoFactura: string;
  metodoPago: string;
  metodoEnvio: string;
  items: unknown;
  subtotal: number;
  iva: number;
  costoEnvio: number;
  descuento: number;
  total: number;
}): Promise<PedidoCorrienteRecord> {
  if (hasModel("pedidoCorriente")) {
    return prisma.pedidoCorriente.create({
      data: {
        numeroOrden: data.numeroOrden,
        nombreCliente: data.nombreCliente,
        cuitDni: data.cuitDni,
        email: data.email,
        telefono: data.telefono,
        direccion: data.direccion,
        tipoFactura: data.tipoFactura,
        metodoPago: data.metodoPago,
        metodoEnvio: data.metodoEnvio,
        items: data.items as any,
        subtotal: data.subtotal,
        iva: data.iva,
        costoEnvio: data.costoEnvio,
        descuento: data.descuento,
        total: data.total,
        estado: "PENDIENTE",
      },
    });
  }

  const itemsJson = JSON.stringify(data.items);
  const rows = await prisma.$queryRaw<PedidoCorrienteRecord[]>`
    INSERT INTO "pedidos_corrientes"
      ("numeroOrden", "nombreCliente", "cuitDni", "email", "telefono", "direccion",
       "tipoFactura", "metodoPago", "metodoEnvio", "items",
       "subtotal", "iva", "costoEnvio", "descuento", "total", "estado", "createdAt", "updatedAt")
    VALUES
      (${data.numeroOrden}, ${data.nombreCliente}, ${data.cuitDni}, ${data.email}, ${data.telefono}, ${data.direccion},
       ${data.tipoFactura}, ${data.metodoPago}, ${data.metodoEnvio}, ${itemsJson}::jsonb,
       ${data.subtotal}, ${data.iva}, ${data.costoEnvio}, ${data.descuento}, ${data.total}, 'PENDIENTE', NOW(), NOW())
    RETURNING *
  `;
  return rows[0];
}

export async function listarPedidosCorrientes(): Promise<PedidoCorrienteRecord[]> {
  if (hasModel("pedidoCorriente")) {
    return prisma.pedidoCorriente.findMany({
      orderBy: { createdAt: "desc" },
    });
  }

  return prisma.$queryRaw<PedidoCorrienteRecord[]>`
    SELECT * FROM "pedidos_corrientes" ORDER BY "createdAt" DESC
  `;
}

export async function actualizarPedidoCorriente(
  id: number,
  data: {
    nombreCliente?: string;
    cuitDni?: string;
    email?: string;
    telefono?: string;
    direccion?: string;
    tipoFactura?: string;
    metodoPago?: string;
    metodoEnvio?: string;
    total?: number;
    estado?: string;
  }
) {
  if (hasModel("pedidoCorriente")) {
    return prisma.pedidoCorriente.update({
      where: { id },
      data: {
        ...(data.nombreCliente !== undefined ? { nombreCliente: data.nombreCliente } : {}),
        ...(data.cuitDni !== undefined ? { cuitDni: data.cuitDni } : {}),
        ...(data.email !== undefined ? { email: data.email } : {}),
        ...(data.telefono !== undefined ? { telefono: data.telefono } : {}),
        ...(data.direccion !== undefined ? { direccion: data.direccion } : {}),
        ...(data.tipoFactura !== undefined ? { tipoFactura: data.tipoFactura } : {}),
        ...(data.metodoPago !== undefined ? { metodoPago: data.metodoPago } : {}),
        ...(data.metodoEnvio !== undefined ? { metodoEnvio: data.metodoEnvio } : {}),
        ...(data.total !== undefined ? { total: data.total } : {}),
        ...(data.estado !== undefined ? { estado: data.estado } : {}),
      },
    });
  }

  const currentRows = await prisma.$queryRaw<PedidoCorrienteRecord[]>`
    SELECT * FROM "pedidos_corrientes" WHERE "id" = ${id} LIMIT 1
  `;
  const cur = currentRows[0];
  if (!cur) return null;

  const rows = await prisma.$queryRaw<PedidoCorrienteRecord[]>`
    UPDATE "pedidos_corrientes"
    SET
      "nombreCliente" = ${data.nombreCliente ?? cur.nombreCliente},
      "cuitDni" = ${data.cuitDni ?? cur.cuitDni},
      "email" = ${data.email ?? cur.email},
      "telefono" = ${data.telefono ?? cur.telefono},
      "direccion" = ${data.direccion ?? cur.direccion},
      "tipoFactura" = ${data.tipoFactura ?? cur.tipoFactura},
      "metodoPago" = ${data.metodoPago ?? cur.metodoPago},
      "metodoEnvio" = ${data.metodoEnvio ?? cur.metodoEnvio},
      "total" = ${data.total ?? cur.total},
      "estado" = ${data.estado ?? cur.estado},
      "updatedAt" = NOW()
    WHERE "id" = ${id}
    RETURNING *
  `;
  return rows[0];
}

export async function eliminarPedidoCorriente(id: number) {
  if (hasModel("pedidoCorriente")) {
    return prisma.pedidoCorriente.delete({ where: { id } });
  }
  await prisma.$executeRaw`
    DELETE FROM "pedidos_corrientes" WHERE "id" = ${id}
  `;
}

export async function actualizarEstadoPedidoCorriente(id: number, estado: string) {
  return actualizarPedidoCorriente(id, { estado });
}

export async function descontarStockProducto(productId: number, qty: number) {
  try {
    await prisma.$executeRaw`
      UPDATE "productos"
      SET "cantidad" = GREATEST(0, "cantidad" - ${qty}), "updatedAt" = NOW()
      WHERE "id" = ${productId}
    `;
  } catch (err) {
    console.error("No se pudo descontar stock para producto", productId, err);
  }
}
