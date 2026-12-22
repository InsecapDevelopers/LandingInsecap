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
  /** Ficha /cursos/:slug del tema relacionado, si existe. */
  ficha?: { slug: string; titulo: string };
}

interface ApiRf {
  identificador: string;
  nombre: string;
  cursos: string[];
}

/** Ficha del sitio por número de RF (los temas de cursos.json con estándar Codelco). */
const FICHA_POR_RF: Record<string, { slug: string; titulo: string }> = {
  '01': { slug: 'aislacion-y-bloqueo-loto', titulo: 'Aislación y Bloqueo (LOTO)' },
  '02': { slug: 'trabajo-en-altura', titulo: 'Trabajo en Altura' },
  '03': { slug: 'izaje-y-cargas-suspendidas', titulo: 'Izaje y Cargas Suspendidas' },
  '06': { slug: 'incendio-y-emergencias', titulo: 'Incendio y Emergencias' },
  '10': { slug: 'manejo-defensivo-y-conduccion-segura', titulo: 'Manejo Defensivo' },
  '11': { slug: 'espacios-confinados', titulo: 'Espacios Confinados' },
};

/** "RF 03 Maniobras de izaje" → código "RF 03" y nombre "Maniobras de izaje". */
const separar = (nombre: string) => {
  const m = /^(RF\s*\d+(?:\s*y\s*\d+)?)\s+(.+)$/i.exec(nombre.trim());
  return m ? { codigo: m[1], nombre: m[2] } : { codigo: nombre, nombre };
};

/** En dev va por el proxy de Vite, como el equipo. Lanza si falla: mejor cortar el prerender que publicar la página vacía. */
export async function fetchCodelcoRf(): Promise<CursoRf[]> {
  const base = (import.meta.env.VITE_TMS_PLUS_API_URL || '').replace(/\/+$/, '');
  const res = await fetch(`${import.meta.env.PROD ? base : ''}/api/publica/codelco-rf`);
  if (!res.ok) throw new Error(`Error al cargar los cursos RF Codelco: ${res.status}`);
  return ((await res.json()) as ApiRf[]).map((rf) => {
    const { codigo, nombre } = separar(rf.nombre);
    const numero = /^RF\s*(\d+)$/i.exec(codigo)?.[1]?.padStart(2, '0');
    return { codigo, nombre, cursos: rf.cursos, ficha: numero ? FICHA_POR_RF[numero] : undefined };
  });
}

/** RF de cada ficha /cursos/:slug (temas con estándar Codelco en cursos.json). */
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
