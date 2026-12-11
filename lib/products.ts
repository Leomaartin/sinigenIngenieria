export interface Product {
  id: number;
  name: string;
  nombre?: string;
  category: string;
  thickness: string;
  material: string;
  price: number; // Precio en Pesos Argentinos (ARS)
  precio?: number;
  originalPrice: number;
  rating: number;
  reviews: number;
  image: string; // URL principal de imagen
  images: string[]; // Array de URLs de imágenes
  imagenes?: string[];
  badge: string;
  description: string;
  descripcion?: string;
  fullDescription: string;
  dimensions: string;
  weight: string;
  cuttingTolerance: string;
  finishOptions: string[];
  cantidad: number; // Stock disponible en base de datos
  inStock: boolean;
}

/**
 * Formatea un monto numérico a Pesos Argentinos (ARS)
 * Ejemplo: 74500 -> "$ 74.500"
 */
export function formatARS(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const hasCents = Math.abs(safe % 1) > 0.001;
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  }).format(safe);
}

export const standardLaserProducts: Product[] = [
  {
    id: 1,
    name: "Chapa Perforada Calada Láser Hexagonal 2.0 mm",
    nombre: "Chapa Perforada Calada Láser Hexagonal 2.0 mm",
    category: "Chapas Perforadas",
    thickness: "Chapa 2.0 mm (Calibre 14)",
    material: "Acero al Carbono SAE 1010 / F-24",
    price: 74500,
    precio: 74500,
    originalPrice: 89000,
    rating: 4.9,
    reviews: 34,
    image: "/products/chapa-panel-perforado.jpg",
    images: [
      "/products/chapa-panel-perforado.jpg",
      "/corte-personalizado.jpg",
    ],
    imagenes: [
      "/products/chapa-panel-perforado.jpg",
      "/corte-personalizado.jpg",
    ],
    badge: "Más Vendido",
    description:
      "Panel estándar de chapa acero al carbono calibre 14 (2.0 mm) con perforado hexagonal cortado por láser de fibra óptica 3000W.",
    descripcion:
      "Panel estándar de chapa acero al carbono SAE 1010 calibre 14 (2.0 mm) con perforado hexagonal cortado por láser de fibra óptica 3000W. Ideal para cerramientos industriales, defensas de máquinas, portones y ventilación arquitectónica.",
    fullDescription:
      "Panel estándar de chapa acero al carbono SAE 1010 calibre 14 (2.0 mm) con perforado hexagonal cortado por láser de fibra óptica 3000W. Su geometría proporciona excelente paso de aire y luz conservando rigidez estructural. Ideal para cerramientos industriales, defensas de máquinas, portones y ventilación arquitectónica.",
    dimensions: "1200 mm x 600 mm (Placa estándar)",
    weight: "11.2 kg aprox.",
    cuttingTolerance: "± 0.05 mm (Sin rebaba)",
    finishOptions: [
      "Natural (Chapa negra desengrasada)",
      "Decapado para pintura",
      "Pintura Electrostática en Polvo Negro Mate",
      "Pintura Epoxi Gris Industrial RAL 7035",
    ],
    cantidad: 35,
    inStock: true,
  },
  {
    id: 2,
    name: "Soporte Estructural Plegado CNC Heavy-Duty 4.75 mm",
    nombre: "Soporte Estructural Plegado CNC Heavy-Duty 4.75 mm",
    category: "Plegados Estructurales",
    thickness: "Chapa 4.75 mm (3/16\")",
    material: "Acero Laminado en Caliente F-24",
    price: 38900,
    precio: 38900,
    originalPrice: 46500,
    rating: 5.0,
    reviews: 22,
    image: "/products/chapa-soporte-plegado.jpg",
    images: [
      "/products/chapa-soporte-plegado.jpg",
      "/products/chapa-escuadra-plegada.jpg",
    ],
    imagenes: [
      "/products/chapa-soporte-plegado.jpg",
      "/products/chapa-escuadra-plegada.jpg",
    ],
    badge: "Plegado 100 TN",
    description:
      "Ménsula y soporte estructural aliviado en chapa 4.75 mm (3/16\") cortado por láser y plegado CNC con ranuras de regulación.",
    descripcion:
      "Ménsula y soporte estructural aliviado en chapa de acero F-24 espesor 4.75 mm (3/16\"), cortado por láser CNC y plegado en prensa hidráulica de 100 toneladas. Incluye perforaciones oblongas de regulación y refuerzos laterales.",
    fullDescription:
      "Ménsula y soporte estructural aliviado en chapa de acero F-24 espesor 4.75 mm (3/16\"), cortado por láser CNC y plegado en prensa hidráulica de 100 toneladas. Incluye perforaciones oblongas de regulación y refuerzos laterales para montaje de equipos industriales y estructuras pesadas.",
    dimensions: "250 mm x 200 mm x 180 mm",
    weight: "3.8 kg",
    cuttingTolerance: "± 0.05 mm corte | ± 0.5° plegado",
    finishOptions: [
      "Chapa Negra Cruda con Aceite Protector",
      "Fondo Antióxido Gris Industrial",
      "Galvanizado por Inmersión en Caliente",
    ],
    cantidad: 48,
    inStock: true,
  },
  {
    id: 3,
    name: "Canal U / Escuadra Plegada 90° en Chapa 3.2 mm",
    nombre: "Canal U / Escuadra Plegada 90° en Chapa 3.2 mm",
    category: "Plegados Estándar",
    thickness: "Chapa 3.2 mm (1/8\")",
    material: "Acero al Carbono F-24",
    price: 19500,
    precio: 19500,
    originalPrice: 24000,
    rating: 4.8,
    reviews: 42,
    image: "/products/chapa-escuadra-plegada.jpg",
    images: [
      "/products/chapa-escuadra-plegada.jpg",
      "/products/chapa-placa-anclaje.jpg",
    ],
    imagenes: [
      "/products/chapa-escuadra-plegada.jpg",
      "/products/chapa-placa-anclaje.jpg",
    ],
    badge: "Alta Resistencia",
    description:
      "Soporte tipo U y escuadra de anclaje a 90° fabricada en chapa 3.2 mm (1/8\") con plegado CNC y agujeros calibrados.",
    descripcion:
      "Soporte tipo U y escuadra de anclaje a 90° fabricada en chapa laminada 3.2 mm (1/8\") con plegado CNC de ángulo controlado (±0.5°) y agujeros calibrados para bulonería pasante. Apto para columnas, vigas y bastidores de equipos.",
    fullDescription:
      "Soporte tipo U y escuadra de anclaje a 90° fabricada en chapa laminada 3.2 mm (1/8\") con plegado CNC de ángulo controlado (±0.5°) y agujeros calibrados para bulonería pasante. Apto para columnas, vigas, pórticos y bastidores de equipos industriales.",
    dimensions: "150 mm x 150 mm x 120 mm",
    weight: "1.95 kg",
    cuttingTolerance: "± 0.05 mm corte | ± 0.5° plegado",
    finishOptions: [
      "Hierro Crudo Desengrasado",
      "Galvanizado Electrolítico",
      "Pintura Epoxi Negro Microtexturado",
    ],
    cantidad: 120,
    inStock: true,
  },
  {
    id: 4,
    name: "Rejilla de Ventilación Perforada en Chapa Galvanizada 1.6 mm",
    nombre: "Rejilla de Ventilación Perforada en Chapa Galvanizada 1.6 mm",
    category: "Rejillas & Ventilación",
    thickness: "Chapa 1.6 mm (Calibre 16)",
    material: "Chapa Galvanizada Z275",
    price: 26400,
    precio: 26400,
    originalPrice: 32000,
    rating: 4.9,
    reviews: 26,
    image: "/products/chapa-rejilla-ventilacion.jpg",
    images: [
      "/products/chapa-rejilla-ventilacion.jpg",
      "/products/chapa-perforada-filtro.jpg",
    ],
    imagenes: [
      "/products/chapa-rejilla-ventilacion.jpg",
      "/products/chapa-perforada-filtro.jpg",
    ],
    badge: "Anticorrosión",
    description:
      "Rejilla estandarizada de chapa galvanizada calibre 16 (1.6 mm) con matriz circular de alto flujo de aire para tableros y salas.",
    descripcion:
      "Rejilla estandarizada de chapa galvanizada Z275 calibre 16 (1.6 mm) con matriz circular de alto flujo de aire y 4 perforaciones de fijación perimetral. Corte láser de precisión sin deformación térmica para tableros y salas de máquinas.",
    fullDescription:
      "Rejilla estandarizada de chapa galvanizada Z275 calibre 16 (1.6 mm) con matriz circular de alto flujo de aire y 4 perforaciones de fijación perimetral. Corte mediante micropulsos láser que evita el sobrecalentamiento y conserva intacto el recubrimiento de cincado.",
    dimensions: "400 mm x 250 mm",
    weight: "1.15 kg",
    cuttingTolerance: "± 0.04 mm en perforaciones",
    finishOptions: [
      "Galvanizado Original Z275",
      "Pintura Epoxi Gris RAL 7035 (Tableros)",
    ],
    cantidad: 75,
    inStock: true,
  },
  {
    id: 5,
    name: "Brida / Disco Perforado CNC en Chapa Inoxidable 6.35 mm",
    nombre: "Brida / Disco Perforado CNC en Chapa Inoxidable 6.35 mm",
    category: "Bridas & Cortes Láser",
    thickness: "Chapa 6.35 mm (1/4\")",
    material: "Acero Inoxidable AISI 304",
    price: 42800,
    precio: 42800,
    originalPrice: 51000,
    rating: 5.0,
    reviews: 19,
    image: "/products/chapa-brida-cnc.jpg",
    images: [
      "/products/chapa-brida-cnc.jpg",
      "/corte-personalizado.jpg",
    ],
    imagenes: [
      "/products/chapa-brida-cnc.jpg",
      "/corte-personalizado.jpg",
    ],
    badge: "Precisión ±0.05mm",
    description:
      "Brida y corona mecánica cortada por láser CNC con nitrógeno sobre chapa de acero inoxidable AISI 304 de 6.35 mm.",
    descripcion:
      "Brida y corona mecánica cortada por láser CNC asistido con nitrógeno sobre chapa de acero inoxidable AISI 304 de 6.35 mm (1/4\"). Concentricidad milimétrica (±0.05 mm) y bordes limpios sin óxido para piping y transmisión industrial.",
    fullDescription:
      "Brida y corona mecánica cortada por láser CNC asistido con nitrógeno puro sobre chapa de acero inoxidable AISI 304 de 6.35 mm (1/4\"), evitando oxidación térmica en el perímetro. Concentricidad milimétrica (±0.05 mm) para piping, acoples y transmisión industrial.",
    dimensions: "Ø Exterior 240 mm | Ø Interior 115 mm",
    weight: "2.6 kg",
    cuttingTolerance: "± 0.03 mm (Corte con Nitrógeno N2)",
    finishOptions: [
      "Acabado Inox Satinado 2B",
      "Esmerilado Sanitario",
      "Pasivado Químico Anticorrosivo",
    ],
    cantidad: 60,
    inStock: true,
  },
  {
    id: 6,
    name: "Placa Base y Cartela de Anclaje Ranurada en Chapa 6.35 mm",
    nombre: "Placa Base y Cartela de Anclaje Ranurada en Chapa 6.35 mm",
    category: "Placas & Anclajes",
    thickness: "Chapa 6.35 mm (1/4\")",
    material: "Acero Estructural F-24",
    price: 29900,
    precio: 29900,
    originalPrice: 36000,
    rating: 4.9,
    reviews: 31,
    image: "/products/chapa-placa-anclaje.jpg",
    images: [
      "/products/chapa-placa-anclaje.jpg",
      "/products/chapa-escuadra-plegada.jpg",
    ],
    imagenes: [
      "/products/chapa-placa-anclaje.jpg",
      "/products/chapa-escuadra-plegada.jpg",
    ],
    badge: "Estructural",
    description:
      "Placa base perforada y cartela plegada en chapa estructural 6.35 mm lista para abulonar o soldar en columnas y motores.",
    descripcion:
      "Placa base con perforaciones y cartela plegada en chapa de acero estructural 6.35 mm (1/4\") lista para abulonar o soldar. Diseñada para montaje de columnas metálicas, motores eléctricos y bases de maquinaria industrial.",
    fullDescription:
      "Placa base con perforaciones oblongas y cartela plegada en chapa de acero estructural F-24 de 6.35 mm (1/4\") lista para abulonar o soldar en obra. Diseñada para montaje de columnas metálicas, motores eléctricos, bombas y bases de maquinaria industrial.",
    dimensions: "300 mm x 200 mm",
    weight: "3.1 kg",
    cuttingTolerance: "± 0.05 mm",
    finishOptions: [
      "Acero Laminado Natural",
      "Fondo Antióxido Industrial",
      "Galvanizado en Caliente",
    ],
    cantidad: 90,
    inStock: true,
  },
  {
    id: 7,
    name: "Chapa Criba / Filtro Perforado Redondo Inox AISI 304 (1.5 mm)",
    nombre: "Chapa Criba / Filtro Perforado Redondo Inox AISI 304 (1.5 mm)",
    category: "Chapas Perforadas",
    thickness: "Chapa 1.5 mm (Calibre 16)",
    material: "Acero Inoxidable AISI 304",
    price: 58200,
    precio: 58200,
    originalPrice: 69500,
    rating: 4.9,
    reviews: 17,
    image: "/products/chapa-perforada-filtro.jpg",
    images: [
      "/products/chapa-perforada-filtro.jpg",
      "/products/chapa-rejilla-ventilacion.jpg",
    ],
    imagenes: [
      "/products/chapa-perforada-filtro.jpg",
      "/products/chapa-rejilla-ventilacion.jpg",
    ],
    badge: "AISI 304",
    description:
      "Chapa perforada estandarizada en acero inoxidable 1.5 mm con orificios redondos calibrados para zarandas, tolvas y filtros.",
    descripcion:
      "Chapa perforada estandarizada en acero inoxidable AISI 304 calibre 16 (1.5 mm) con matriz de orificios redondos calibrados. Ideal para zarandas, filtros industriales, tolvas de clasificación e industria alimenticia.",
    fullDescription:
      "Chapa perforada estandarizada en acero inoxidable AISI 304 calibre 16 (1.5 mm) con matriz de orificios redondos calibrados cortados por láser bajo atmósfera de nitrógeno. Ideal para zarandas, filtros industriales, tolvas de clasificación e industria alimenticia.",
    dimensions: "1000 mm x 500 mm",
    weight: "4.2 kg",
    cuttingTolerance: "± 0.04 mm",
    finishOptions: [
      "Inoxidable Mate 2B",
      "Esmerilado Sanitario con Film Protector",
    ],
    cantidad: 40,
    inStock: true,
  },
  {
    id: 8,
    name: "Plancha de Chapa Negra Laminada F-24 (1220 x 2440 x 3.2 mm)",
    nombre: "Plancha de Chapa Negra Laminada F-24 (1220 x 2440 x 3.2 mm)",
    category: "Planchas de Chapa",
    thickness: "Chapa 3.2 mm (1/8\")",
    material: "Acero al Carbono F-24",
    price: 145000,
    precio: 145000,
    originalPrice: 168000,
    rating: 5.0,
    reviews: 51,
    image: "/products/chapa-corte-plancha.jpg",
    images: [
      "/products/chapa-corte-plancha.jpg",
      "/corte-personalizado.jpg",
    ],
    imagenes: [
      "/products/chapa-corte-plancha.jpg",
      "/corte-personalizado.jpg",
    ],
    badge: "Stock Planta",
    description:
      "Plancha entera estandarizada de chapa negra laminada en caliente F-24 de 1220 x 2440 mm en 3.2 mm (1/8\") lista para entrega.",
    descripcion:
      "Plancha entera estandarizada de chapa negra laminada en caliente calidad comercial F-24 (1220 x 2440 mm, espesor 3.2 mm / 1/8\"). Disponible para entrega inmediata o fraccionamiento en nuestra mesa láser CNC.",
    fullDescription:
      "Plancha entera estandarizada de chapa negra laminada en caliente calidad comercial F-24 (1220 x 2440 mm, espesor 3.2 mm / 1/8\"). Apta para soldadura, plegado CNC, corte láser, tolvas, carrocerías y estructuras metálicas. Disponible para entrega inmediata en planta.",
    dimensions: "1220 mm x 2440 mm",
    weight: "75.2 kg aprox.",
    cuttingTolerance: "Medida estándar de molino",
    finishOptions: [
      "Plancha Entera Sin Fraccionar",
      "Fraccionada a Medida por Guillotina/Láser",
    ],
    cantidad: 28,
    inStock: true,
  },
];

export function getProductById(id: number | string): Product | undefined {
  const numericId = typeof id === "string" ? parseInt(id, 10) : id;
  return standardLaserProducts.find((p) => p.id === numericId);
}
