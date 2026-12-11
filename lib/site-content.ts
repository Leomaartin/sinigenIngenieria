// Configuración editable de todos los módulos, inputs fijos y opciones desplegables del sitio

export interface CampoInputConfig {
  label: string;
  placeholder: string;
  required: boolean;
  enabled: boolean;
  helperText?: string;
}

export interface TipologiaEstructuraConfig {
  id: string;
  nombre: string;
  descripcion: string;
  badge: string;
}

export interface OpcionEnvioConfig {
  id: string;
  nombre: string;
  detalle: string;
  costo: number;
}

export interface Ingeniero {
  nombre: string;
  cargo: string;
  email: string;
}

export interface SiteContent {
  hero: {
    titulo: string;
    tituloDestacado: string;
    subtitulo: string;
  };
  productos: {
    nombrePestana: string;
    titulo: string;
    subtitulo: string;
    buscador: CampoInputConfig;
    textoSinResultados: string;
  };
  corte: {
    nombrePestana: string;
    titulo: string;
    descripcion: string;
    emailPlanos: string;
    textoBoton: string;
    tituloExito: string;
    mensajeExito: string;
    campos: {
      nombre: CampoInputConfig;
      email: CampoInputConfig;
      telefono: CampoInputConfig;
      material: CampoInputConfig;
      espesor: CampoInputConfig;
      detalle: CampoInputConfig;
      archivo: CampoInputConfig;
    };
    materiales: string[];
    espesores: string[];
  };
  ingenieria: {
    nombrePestana: string;
    titulo: string;
    descripcion: string;
    emailIngenieria: string;
    tituloDimensiones: string;
    textoBoton: string;
    tituloExito: string;
    mensajeExito: string;
    campos: {
      tipoEstructura: CampoInputConfig;
      alcance: CampoInputConfig;
      ubicacion: CampoInputConfig;
      largo: CampoInputConfig;
      ancho: CampoInputConfig;
      altura: CampoInputConfig;
      descripcion: CampoInputConfig;
      archivo: CampoInputConfig;
      nombre: CampoInputConfig;
      email: CampoInputConfig;
      telefono: CampoInputConfig;
    };
    tipologias: TipologiaEstructuraConfig[];
    alcances: string[];
  };
  carrito: {
    codigoCupon: string;
    porcentajeDescuento: number;
    textoBotonConfirmar: string;
    campos: {
      cupon: CampoInputConfig;
      nombre: CampoInputConfig;
      cuitDni: CampoInputConfig;
      tipoFactura: CampoInputConfig;
      email: CampoInputConfig;
      telefono: CampoInputConfig;
      direccion: CampoInputConfig;
      metodoPago: CampoInputConfig;
    };
    opcionesEnvio: OpcionEnvioConfig[];
    opcionesFactura: string[];
    opcionesPago: string[];
  };
  contacto: {
    nombrePestana: string;
    titulo: string;
    subtitulo: string;
    whatsapp: string;
    telefono: string;
    email: string;
    direccion: string;
    horarios: string;
    ingenieros: Ingeniero[];
  };
}

const input = (
  label: string,
  placeholder = "",
  required = true,
  enabled = true,
  helperText = ""
): CampoInputConfig => ({
  label,
  placeholder,
  required,
  enabled,
  helperText,
});

export const DEFAULT_SITE_CONTENT: SiteContent = {
  hero: {
    titulo: "Ingeniería, corte láser y",
    tituloDestacado: "plegado de chapas",
    subtitulo:
      "Fabricación de equipos industriales, productos estandarizados en chapa, cortes a medida por plano y cálculos estructurales.",
  },
  productos: {
    nombrePestana: "Productos",
    titulo: "Productos Estandarizados en Chapa",
    subtitulo: "Hacé clic en cualquier producto para ver medidas, stock y comprar.",
    buscador: input("Buscar producto", "Buscar producto...", false, true),
    textoSinResultados: "No encontramos resultados para tu búsqueda.",
  },
  corte: {
    nombrePestana: "Corte y Plegado",
    titulo: "Presupuesto de Corte Láser y Plegado",
    descripcion:
      "Cortamos hierro (hasta 20 mm), acero inoxidable (hasta 12 mm) y aluminio (hasta 8 mm), más plegado CNC de 100 toneladas. Completá los datos y te respondemos en menos de 24 hs.",
    emailPlanos: "planos@sinigen.com.ar",
    textoBoton: "Solicitar Presupuesto Personalizado",
    tituloExito: "¡Requerimiento recibido en SINIGEN INGENIERÍA!",
    mensajeExito:
      "Tu pedido de corte y plegado ya está en análisis por nuestra oficina técnica. Evaluaremos el aprovechamiento de chapa y te enviaremos la cotización detallada en menos de 24 horas.",
    campos: {
      nombre: input("Nombre / Empresa", "Ej: Metalúrgica San Martín", true, true),
      email: input("Correo Electrónico", "cotizaciones@empresa.com", true, true),
      telefono: input("Teléfono / WhatsApp", "+54 9 11 ...", false, true),
      material: input("Material de Chapa", "", true, true, "Láser O2 / N2"),
      espesor: input("Espesor Requerido", "", true, true, "hasta 20mm"),
      detalle: input(
        "Detalle de Piezas, Cantidades y Proceso",
        "Indique medidas aproximadas, cantidad de unidades, si requiere plegado CNC, biselado o perforado específico...",
        true,
        true
      ),
      archivo: input(
        "Archivo CAD / DXF / DWG / Croquis",
        "Ej: Plano_Pieza.cad / .dxf o link a nube (opcional)",
        false,
        true,
        "Indique nombre del archivo o enlace a Drive, o envíelo por correo."
      ),
    },
    materiales: [
      "Acero al Carbono (Hierro F-24)",
      "Acero Inoxidable AISI 304",
      "Acero Inoxidable AISI 316",
      "Aluminio Aluar 5052",
      "Chapa Galvanizada Z275",
      "Chapa Antidesgaste (Hardox)",
    ],
    espesores: [
      "0.9 mm a 1.2 mm (Fino)",
      "1.6 mm (Calibre 16)",
      "2.0 mm (Calibre 14)",
      "3.2 mm (1/8 pulg)",
      "4.75 mm (3/16 pulg)",
      "6.35 mm (1/4 pulg)",
      "9.52 mm (3/8 pulg)",
      "12.7 mm (1/2 pulg) o superior",
    ],
  },
  ingenieria: {
    nombrePestana: "Ingeniería",
    titulo: "Ingeniería y Cálculo Estructural",
    descripcion:
      "Diseño de equipos industriales, memorias de cálculo bajo normas CIRSOC y planos de fabricación. Indicanos las características de tu proyecto para presupuestarlo.",
    emailIngenieria: "ingenieria@sinigen.com.ar",
    tituloDimensiones: "Dimensiones Generales Estimadas (Metros)",
    textoBoton: "Solicitar Cotización de Ingeniería",
    tituloExito: "¡Solicitud enviada a la Oficina de SINIGEN INGENIERÍA!",
    mensajeExito:
      "Tus especificaciones quedaron registradas. Nuestros ingenieros calcularán las solicitaciones reglamentarias y te enviarán el presupuesto técnico detallado en menos de 24 horas.",
    campos: {
      tipoEstructura: input(
        "1. Tipología de Estructura o Equipo Industrial",
        "",
        true,
        true,
        "Selecciona una opción"
      ),
      alcance: input("2. Alcance del Trabajo Técnico", "", true, true),
      ubicacion: input(
        "3. Ubicación de la Obra",
        "Ej: Pilar, Buenos Aires / Vaca Muerta, Neuquén",
        true,
        true,
        "Para zonificación CIRSOC"
      ),
      largo: input("Largo / Luz Principal (m)", "Ej: 20 metros", false, true),
      ancho: input("Ancho / Separación Pórticos (m)", "Ej: 12 metros", false, true),
      altura: input("Altura Libre / Carga Estimada", "Ej: 6 m / 350 kg/m²", false, true),
      descripcion: input(
        "4. Descripción del Proyecto y Cargas",
        "Describa el destino (depósito, industria, comercio), si llevará puente grúa, tolva, tipo de cerramiento o requerimientos especiales...",
        true,
        true
      ),
      archivo: input(
        "¿Dispone de Planos Arquitectónicos, Croquis o Modelos 3D?",
        "Ej: Plano_Galpon_Planta.dwg o link a Drive (opcional)",
        false,
        true,
        "Indique el nombre del archivo o enlace a nube."
      ),
      nombre: input("Nombre / Empresa", "Ej: Constructora del Plata", true, true),
      email: input("Correo Electrónico", "contacto@constructora.com", true, true),
      telefono: input("Teléfono / WhatsApp", "+54 9 11 ...", true, true),
    },
    tipologias: [
      {
        id: "nave-galpon",
        nombre: "Nave / Tinglado / Galpón",
        descripcion: "Pórticos rígidos a 2 aguas, cabreadas reticuladas y correas C.",
        badge: "CIRSOC 301/102",
      },
      {
        id: "entrepiso",
        nombre: "Entrepiso Metálico",
        descripcion: "Vigas IPE / perfiles conformados y chapa colaborante.",
        badge: "Sobrecarga Útil",
      },
      {
        id: "escalera-pasarela",
        nombre: "Escalera & Pasarela Industrial",
        descripcion: "Zancas de chapa plegada, escalones antideslizantes y barandas.",
        badge: "Ergonomía & Seguridad",
      },
      {
        id: "soporte-torre",
        nombre: "Soportes de Equipos & Racks",
        descripcion: "Bases mecánicas, pipe-racks y cartelería bajo carga de viento.",
        badge: "Viento / Dinámica",
      },
      {
        id: "maquinaria-tolva",
        nombre: "Tolvas, Silos & Chasis",
        descripcion: "Recipientes troncocónicos, tolvas pesadas y bancadas vibratorias.",
        badge: "FEA / Von Mises",
      },
      {
        id: "otro",
        nombre: "Estructura Especial a Medida",
        descripcion: "Cálculo a medida según croquis conceptual o anteproyecto.",
        badge: "Personalizado",
      },
    ],
    alcances: [
      "Memoria de Cálculo con Firma Profesional Matriculada (CIRSOC)",
      "Cálculo Estructural + Planos de Fabricación y Despiece de Taller",
      "Servicio Integral: Cálculo + Corte Láser & Plegado CNC en Planta",
      "Verificación / Re-cálculo de Estructura Metálica o Equipo Existente",
    ],
  },
  carrito: {
    codigoCupon: "SINIGEN10",
    porcentajeDescuento: 10,
    textoBotonConfirmar: "Confirmar Pedido & Emitir Orden",
    campos: {
      cupon: input("Cupón Promocional", "Código cupón (ej: SINIGEN10)", false, true),
      nombre: input("Nombre o Razón Social", "Ej: Metalúrgica Norte S.A.", true, true),
      cuitDni: input("CUIT o DNI", "30-12345678-9", true, true),
      tipoFactura: input("Tipo Comprobante", "", true, true),
      email: input("Correo Electrónico", "compras@empresa.com", true, true),
      telefono: input("Teléfono / WhatsApp", "+54 9 11 ...", true, true),
      direccion: input(
        "Dirección de Entrega / Destino",
        "Calle, Número, Parque Industrial o Localidad",
        true,
        true
      ),
      metodoPago: input("Forma de Pago", "", true, true),
    },
    opcionesEnvio: [
      {
        id: "pickup",
        nombre: "Retiro en Planta Industrial",
        detalle: "Gratis (Parque Industrial)",
        costo: 0,
      },
      {
        id: "flete",
        nombre: "Flete Directo a Obra / Taller",
        detalle: "CABA & Gran Buenos Aires",
        costo: 18000,
      },
      {
        id: "expreso",
        nombre: "Envío Expreso al Interior",
        detalle: "Despacho en transporte",
        costo: 32000,
      },
    ],
    opcionesFactura: [
      "Factura A (Resp. Inscripto)",
      "Factura B (Consumidor Final)",
    ],
    opcionesPago: [
      "Transferencia Bancaria Directa (Descuento Financiero)",
      "Tarjeta de Débito / Crédito Empresarial",
      "e-Cheq / Cheque de Pago Diferido 30 días",
    ],
  },
  contacto: {
    nombrePestana: "Contacto",
    titulo: "Contacto Directo",
    subtitulo:
      "Atención directa con ingenieros en planta. Factura A y B (CUIT 30-71649281-9).",
    whatsapp: "+54 9 11 5823-9941",
    telefono: "(011) 4892-3300",
    email: "planos@sinigen.com.ar",
    direccion: "Av. Industrial 2450, Nave 4 · Buenos Aires, Argentina",
    horarios: "Lunes a Viernes 07:30 a 18:30 hs · Sábados 08:00 a 13:00 hs",
    ingenieros: [
      {
        nombre: "Ing. Leandro Gómez",
        cargo: "Director Técnico · Planta CNC (CIPBA Nº 48.291)",
        email: "leandro.gomez@sinigen.com.ar",
      },
      {
        nombre: "Ing. Martín S. Álvarez",
        cargo: "Presupuestos y Proyectos (CPII Nº 35.814)",
        email: "martin.alvarez@sinigen.com.ar",
      },
    ],
  },
};

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function deepMerge<T>(base: T, override: unknown): T {
  if (Array.isArray(base)) {
    return (Array.isArray(override) ? override : base) as T;
  }
  if (isPlainObject(base)) {
    if (!isPlainObject(override)) return base;
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(base)) {
      out[key] = deepMerge((base as Record<string, unknown>)[key], override[key]);
    }
    return out as T;
  }
  if (typeof base === "string") {
    return (typeof override === "string" ? override : base) as T;
  }
  if (typeof base === "number") {
    return (typeof override === "number" && Number.isFinite(override) ? override : base) as T;
  }
  if (typeof base === "boolean") {
    return (typeof override === "boolean" ? override : base) as T;
  }
  return (override !== undefined && override !== null ? override : base) as T;
}

export function mergeSiteContent(stored: unknown): SiteContent {
  return deepMerge(DEFAULT_SITE_CONTENT, stored);
}

export const soloDigitos = (s: string) => s.replace(/\D/g, "");
