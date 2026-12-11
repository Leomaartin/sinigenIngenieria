const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const standardizedSheetProducts = [
  {
    nombre: "Chapa Perforada Calada Láser Hexagonal 2.0 mm",
    precio: 74500,
    descripcion:
      "Panel estándar de chapa acero al carbono SAE 1010 calibre 14 (2.0 mm) con perforado hexagonal cortado por láser de fibra óptica 3000W. Ideal para cerramientos industriales, defensas de máquinas, portones y ventilación arquitectónica.",
    imagenes: [
      "/products/chapa-panel-perforado.jpg",
      "/corte-personalizado.jpg",
    ],
    cantidad: 35,
    categoria: "Chapas Perforadas",
    espesor: "Chapa 2.0 mm (Calibre 14)",
    material: "Acero al Carbono SAE 1010 / F-24",
    dimensiones: "1200 mm x 600 mm",
  },
  {
    nombre: "Soporte Estructural Plegado CNC Heavy-Duty 4.75 mm",
    precio: 38900,
    descripcion:
      "Ménsula y soporte estructural aliviado en chapa de acero F-24 espesor 4.75 mm (3/16\"), cortado por láser CNC y plegado en prensa hidráulica de 100 toneladas. Incluye perforaciones oblongas de regulación y refuerzos laterales.",
    imagenes: [
      "/products/chapa-soporte-plegado.jpg",
      "/products/chapa-escuadra-plegada.jpg",
    ],
    cantidad: 48,
    categoria: "Plegados Estructurales",
    espesor: "Chapa 4.75 mm (3/16\")",
    material: "Acero Laminado en Caliente F-24",
    dimensiones: "250 mm x 200 mm x 180 mm",
  },
  {
    nombre: "Canal U / Escuadra Plegada 90° en Chapa 3.2 mm",
    precio: 19500,
    descripcion:
      "Soporte tipo U y escuadra de anclaje a 90° fabricada en chapa laminada 3.2 mm (1/8\") con plegado CNC de ángulo controlado (±0.5°) y agujeros calibrados para bulonería pasante. Apto para columnas, vigas y bastidores de equipos.",
    imagenes: [
      "/products/chapa-escuadra-plegada.jpg",
      "/products/chapa-placa-anclaje.jpg",
    ],
    cantidad: 120,
    categoria: "Plegados Estándar",
    espesor: "Chapa 3.2 mm (1/8\")",
    material: "Acero al Carbono F-24",
    dimensiones: "150 mm x 150 mm x 120 mm",
  },
  {
    nombre: "Rejilla de Ventilación Perforada en Chapa Galvanizada 1.6 mm",
    precio: 26400,
    descripcion:
      "Rejilla estandarizada de chapa galvanizada Z275 calibre 16 (1.6 mm) con matriz circular de alto flujo de aire y 4 perforaciones de fijación perimetral. Corte láser de precisión sin deformación térmica para tableros y salas de máquinas.",
    imagenes: [
      "/products/chapa-rejilla-ventilacion.jpg",
      "/products/chapa-perforada-filtro.jpg",
    ],
    cantidad: 75,
    categoria: "Rejillas & Ventilación",
    espesor: "Chapa 1.6 mm (Calibre 16)",
    material: "Chapa Galvanizada Z275",
    dimensiones: "400 mm x 250 mm",
  },
  {
    nombre: "Brida / Disco Perforado CNC en Chapa Inoxidable 6.35 mm",
    precio: 42800,
    descripcion:
      "Brida y corona mecánica cortada por láser CNC asistido con nitrógeno sobre chapa de acero inoxidable AISI 304 de 6.35 mm (1/4\"). Concentricidad milimétrica (±0.05 mm) y bordes limpios sin óxido para piping y transmisión industrial.",
    imagenes: [
      "/products/chapa-brida-cnc.jpg",
      "/corte-personalizado.jpg",
    ],
    cantidad: 60,
    categoria: "Bridas & Cortes Láser",
    espesor: "Chapa 6.35 mm (1/4\")",
    material: "Acero Inoxidable AISI 304",
    dimensiones: "Ø Exterior 240 mm | Ø Interior 115 mm",
  },
  {
    nombre: "Placa Base y Cartela de Anclaje Ranurada en Chapa 6.35 mm",
    precio: 29900,
    descripcion:
      "Placa base con perforaciones y cartela plegada en chapa de acero estructural 6.35 mm (1/4\") lista para abulonar o soldar. Diseñada para montaje de columnas metálicas, motores eléctricos y bases de maquinaria industrial.",
    imagenes: [
      "/products/chapa-placa-anclaje.jpg",
      "/products/chapa-escuadra-plegada.jpg",
    ],
    cantidad: 90,
    categoria: "Placas & Anclajes",
    espesor: "Chapa 6.35 mm (1/4\")",
    material: "Acero Estructural F-24",
    dimensiones: "300 mm x 200 mm",
  },
  {
    nombre: "Chapa Criba / Filtro Perforado Redondo Inox AISI 304 (1.5 mm)",
    precio: 58200,
    descripcion:
      "Chapa perforada estandarizada en acero inoxidable AISI 304 calibre 16 (1.5 mm) con matriz de orificios redondos calibrados. Ideal para zarandas, filtros industriales, tolvas de clasificación e industria alimenticia.",
    imagenes: [
      "/products/chapa-perforada-filtro.jpg",
      "/products/chapa-rejilla-ventilacion.jpg",
    ],
    cantidad: 40,
    categoria: "Chapas Perforadas",
    espesor: "Chapa 1.5 mm (Calibre 16)",
    material: "Acero Inoxidable AISI 304",
    dimensiones: "1000 mm x 500 mm",
  },
  {
    nombre: "Plancha de Chapa Negra Laminada F-24 (1220 x 2440 x 3.2 mm)",
    precio: 145000,
    descripcion:
      "Plancha entera estandarizada de chapa negra laminada en caliente calidad comercial F-24 (1220 x 2440 mm, espesor 3.2 mm / 1/8\"). Disponible para entrega inmediata o fraccionamiento en nuestra mesa láser CNC.",
    imagenes: [
      "/products/chapa-corte-plancha.jpg",
      "/corte-personalizado.jpg",
    ],
    cantidad: 28,
    categoria: "Planchas de Chapa",
    espesor: "Chapa 3.2 mm (1/8\")",
    material: "Acero al Carbono F-24",
    dimensiones: "1220 mm x 2440 mm",
  },
];

async function main() {
  const forceReset = process.argv.includes("--reset");
  const count = await prisma.producto.count();
  console.log("Current productos count in DB:", count);

  if (forceReset && count > 0) {
    await prisma.producto.deleteMany({});
    console.log("Cleared previous productos for clean re-seed.");
  }

  const currentCount = await prisma.producto.count();

  if (currentCount === 0) {
    for (const p of standardizedSheetProducts) {
      const prod = await prisma.producto.create({
        data: p,
      });
      console.log(
        `Created product ID ${prod.id}: ${prod.nombre} ($ ${prod.precio.toLocaleString("es-AR")} ARS | Stock: ${prod.cantidad})`
      );
    }
    console.log("Seeding finished successfully!");
  } else {
    console.log(
      "Products already exist in DB. Run with --reset to replace with standardized sheet products."
    );
  }
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
