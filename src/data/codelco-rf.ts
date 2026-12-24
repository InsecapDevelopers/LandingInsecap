/**
 * Cursos RF (Riesgos de Fatalidad) de Codelco. Fuente: la matriz SIGO-F-055 del TMS Plus
 * (categoría CODELCO), que la web lee de /api/publica/codelco-rf en el build. Cada RF trae los
 * cursos que Diseño ya certificó para vender; un RF sin cursos se ofrece a solicitud.
 */
export interface CursoRf {
  /** "RF 03", "RF 18 y 19". */
  codigo: string;
  /** "Maniobras de izaje". */
  nombre: string;
  /** Cursos listos para vender (puede venir vacío). */
  cursos: string[];
}

interface ApiRf {
  identificador: string;
  nombre: string;
  cursos: string[];
}

/** "RF 03 Maniobras de izaje" → código "RF 03" y nombre "Maniobras de izaje". */
const separar = (nombre: string) => {
  const m = /^(RF\s*\d+(?:\s*y\s*\d+)?)\s+(.+)$/i.exec(nombre.trim());
  return m ? { codigo: m[1], nombre: m[2] } : { codigo: nombre, nombre };
};

const CONECTORES = new Set(['De', 'Del', 'En', 'El', 'La', 'Las', 'Los', 'Y', 'A', 'Para', 'Con']);

/**
 * Nombre del curso para mostrar: sin el código RF que ya lleva la tarjeta ("RF06 Incendio",
 * "RF18-RF19 Planchoneo…") y con los conectores en minúscula ("Maniobras De Izaje").
 */
const limpiarCurso = (curso: string) =>
  curso
    .trim()
    .replace(/^RF\s*\d+(?:\s*(?:y|-)\s*(?:RF\s*)?\d+)?\s+/i, '')
    .split(/\s+/)
    .map((palabra, i) => (i > 0 && CONECTORES.has(palabra) ? palabra.toLowerCase() : palabra))
    .join(' ');

/** En dev va por el proxy de Vite, como el equipo. Lanza si falla: mejor cortar el prerender que publicar la página vacía. */
export async function fetchCodelcoRf(): Promise<CursoRf[]> {
  const base = (import.meta.env.VITE_TMS_PLUS_API_URL || '').replace(/\/+$/, '');
  const res = await fetch(`${import.meta.env.PROD ? base : ''}/api/publica/codelco-rf`);
  if (!res.ok) throw new Error(`Error al cargar los cursos RF Codelco: ${res.status}`);
  return ((await res.json()) as ApiRf[]).map((rf) => {
    const { codigo, nombre } = separar(rf.nombre);
    return { codigo, nombre, cursos: rf.cursos.map(limpiarCurso) };
  });
}

/**
 * RF del mismo tema que cada ficha /cursos/:slug. No son el mismo curso: la ficha resume el tema para
 * todos los clientes (horas y modalidades de varios estándares) y el RF es el curso propio de Codelco.
 * Por eso la ficha solo avisa que también se dictan, y las tarjetas de /codelco no enlazan fichas.
 */
const RF_POR_SLUG: Record<string, string[]> = {
  'aislacion-y-bloqueo-loto': ['RF 01'],
  'trabajo-en-altura': ['RF 02'],
  'montaje-y-uso-de-andamios': ['RF 02'],
  'operacion-de-plataforma-elevadora-tijera-boom': ['RF 02'],
  'izaje-y-cargas-suspendidas': ['RF 03'],
  'incendio-y-emergencias': ['RF 06'],
  'trabajos-en-caliente': ['RF 06'],
  'manejo-defensivo-y-conduccion-segura': ['RF 10'],
  'espacios-confinados': ['RF 11'],
};

export const getRfDeFicha = (slug: string): string[] => RF_POR_SLUG[slug] ?? [];

export const SELLO_CODELCO = { src: '/images/logos/sello-codelco.webp', alt: 'OTEC Acreditada por Codelco', width: 217, height: 224 };
