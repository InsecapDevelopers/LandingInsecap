// Team Building 2026 de INSECAP (/team-building-2026): "Expedición 5/1", un domo en Concepción.
// Fotos y videos: SharePoint, LOGÍSTICA DE CURSOS / TEAM BUILDING 2026, y la descarga de Drive del
// evento. Fotos en public/images/team-building-2026/<base>-<ancho>.webp; videos (loops de 5 s, sin
// audio, ≤ 200 KB por check-dist) en public/videos/team-building/.
// Lo que se cita (lema, equipos, premios) se lee en pantallas, poleras y
// trofeos del evento.

export interface TbFoto {
  base: string;
  /** Anchos exportados, de menor a mayor (el último es el de width/height). */
  anchos: readonly number[];
  ancho: number;
  alto: number;
  alt: string;
}

export interface TbVideo {
  /** Loop liviano local (≤ 200 KB, contrato de check-dist): respaldo y ahorro de datos. */
  src: string;
  /** Versiones HD en DigitalOcean Spaces (fuera de dist): 1080p para escritorio y 720p para móvil. */
  hd: { 1080: string; 720: string };
  poster: string;
  ancho: number;
  alto: number;
}

// HD en Spaces (repositorio de imágenes del TMS). Se suben a mano: ver docs/team-building-2026-videos.md.
const SPACES_HD = 'https://storageisecap.sfo2.digitaloceanspaces.com/repositorio/catalogo-web/team-building-2026';

const foto = (base: string, anchos: readonly number[], alto: number, alt: string): TbFoto => ({
  base: `/images/team-building-2026/${base}`,
  anchos,
  ancho: anchos[anchos.length - 1],
  alto,
  alt,
});

const video = (nombre: string, ancho: number, alto: number): TbVideo => ({
  src: `/videos/team-building/${nombre}.mp4`,
  hd: { 1080: `${SPACES_HD}/${nombre}-1080.mp4`, 720: `${SPACES_HD}/${nombre}-720.mp4` },
  poster: `/images/team-building-2026/${nombre}-poster.webp`,
  ancho,
  alto,
});

/** Mix del día (juegos, construcción, stands, bailes y obsequios): fondo de "Creciendo Juntos". Se arma con scripts/team-building-mix.sh. */
export const TB_VIDEO_JUEGO = video('mix-dia', 640, 360);

export const TB_VIAJE = [
  {
    texto: 'Partimos juntos',
    foto: foto('viaje-van', [640, 1280], 720, 'Colaboradores de INSECAP sonríen en una selfie dentro de la van, camino al Team Building 2026.'),
  },
  {
    texto: 'Rumbo al sur',
    foto: foto('paisaje', [960, 1600], 900, 'Cerros con bosque y un valle verde bajo el cielo azul, en el camino al domo en Concepción.'),
  },
  {
    texto: 'Senderos entre el bosque',
    foto: foto('sendero', [640, 1280], 720, 'Un sendero de tierra rojiza cruza entre arbustos y pinos hacia los cerros.'),
  },
  {
    texto: 'Llegada al domo',
    foto: foto('domo-lejos', [640, 1280], 960, 'Los equipos juegan en una explanada de tierra con el domo geodésico al fondo.'),
  },
  {
    texto: 'Desafíos que solo se ganan en equipo',
    foto: foto('tripode', [480, 960], 720, 'Un equipo de poleras amarillas tensa cuerdas para sostener un trípode de madera al que sube una compañera, junto al domo.'),
  },
] as const;

export interface TbEquipo {
  pais: string;
  lema: string;
  /** Color del país en el mazo y el texto que va encima (contraste AA). */
  fondo: string;
  tinta: string;
  /** Color en franjas y puntos: el del país (Perú jugó de blanco, su franja va en el rojo de la bandera). */
  franja: string;
  foto: TbFoto;
  /** Paisaje del país de fondo (decorativo, alt vacío). Fotos CC0 o de dominio público. */
  paisaje: string;
  /** Clave de la silueta en src/data/siluetas-paises.ts. */
  silueta: string;
  /** Superficie (km², cifra oficial más citada) y capital. */
  superficie: string;
  capital: string;
  /** Color de la silueta y los datos: resalta sobre el fondo del país. */
  acento: string;
}

// Paisajes de fondo del mazo (Wikimedia Commons; CC0 o dominio público, sin atribución obligatoria):
// - Chile: "Torres del Paine National Park, Chile (Unsplash).jpg", Olga Stalska, CC0.
// - Bolivia: "Salt Flats, Uyuni, Bolivia (Unsplash).jpg", Alan Hurt Jr., CC0.
// - Colombia: "Valle Del Cocora silhouette (Unsplash).jpg", Deivid Sáenz, CC0.
// - Venezuela: "Canaima panoramic.jpg", Samuel Bristow, dominio público (recorte 16:9 al centro).
// - Perú: "Machu Picchu Through Clouds (Unsplash).jpg", Scott Umstattd, CC0.
const paisaje = (pais: string) => `/images/team-building-2026/fondo-${pais}`;

/** "Expedición 5/1: 5 países, 1 solo corazón" (pantalla del evento). Lemas de las poleras de cada equipo. */
export const TB_EQUIPOS: readonly TbEquipo[] = [
  {
    pais: 'Chile',
    lema: 'Team Chile, con la fuerza de La Roja',
    fondo: '#D52B1E',
    tinta: '#FFFFFF',
    franja: '#D52B1E',
    paisaje: paisaje('chile'),
    silueta: 'chile',
    superficie: '756.102 km²',
    capital: 'Santiago',
    acento: '#FFFFFF',
    foto: foto('equipo-chile', [640, 1280], 960, 'El equipo Chile, con poleras rojas, posa sobre el pasto con la bandera chilena frente al domo geodésico.'),
  },
  {
    pais: 'Bolivia',
    lema: 'Fuerza Andina',
    fondo: '#007A3D',
    tinta: '#FFFFFF',
    franja: '#007A3D',
    paisaje: paisaje('bolivia'),
    silueta: 'bolivia',
    superficie: '1.098.581 km²',
    capital: 'Sucre (La Paz, sede de gobierno)',
    acento: '#FFFFFF',
    foto: foto('equipo-bolivia', [640, 1280], 720, 'El equipo Bolivia, con poleras verdes, posa con la bandera boliviana frente al domo geodésico.'),
  },
  {
    pais: 'Colombia',
    lema: 'Súper Berracos',
    // Azul de la bandera: con letras blancas (blanco sobre el amarillo de las poleras da 1,4:1). El
    // amarillo queda en el acento (silueta, datos) y en la franja.
    fondo: '#003893',
    tinta: '#FFFFFF',
    franja: '#FCD116',
    paisaje: paisaje('colombia'),
    silueta: 'colombia',
    superficie: '1.141.748 km²',
    capital: 'Bogotá',
    acento: '#FCD116',
    foto: foto('equipo-colombia', [640, 1280], 720, 'El equipo Colombia, con poleras amarillas, posa con la bandera colombiana frente al domo geodésico.'),
  },
  {
    pais: 'Venezuela',
    lema: 'Vinotinto',
    fondo: '#7A1F3D',
    tinta: '#FFFFFF',
    franja: '#7A1F3D',
    paisaje: paisaje('venezuela'),
    silueta: 'venezuela',
    superficie: '916.445 km²',
    capital: 'Caracas',
    acento: '#FFFFFF',
    foto: foto('equipo-venezuela', [640, 1280], 720, 'El equipo Venezuela, con poleras vinotinto, posa con la bandera venezolana frente al domo geodésico.'),
  },
  {
    pais: 'Perú',
    lema: 'Los Causa',
    fondo: '#F4F6F8',
    tinta: '#0D1C3F',
    franja: '#C8102E',
    paisaje: paisaje('peru'),
    silueta: 'peru',
    superficie: '1.285.216 km²',
    capital: 'Lima',
    acento: '#C8102E',
    foto: foto('equipo-peru', [640, 1280], 720, 'El equipo Perú, con poleras blancas, posa con la bandera peruana frente al domo geodésico.'),
  },
];

/** Lámina de la capacitación: "YO + NOSOTROS + LEGADO". */
/** Crecer + colaborar + trascender: palabras elegidas para la web (en el evento la idea era "yo + nosotros + legado"). */
export const TB_PREPARACION = [
  {
    palabra: 'Crecer',
    texto: 'Charlas para el personal',
    foto: foto('presentacion-team-building', [480, 960], 1280, 'Un facilitador expone ante colaboradores sentados junto a una pantalla con la presentación del Team Building INSECAP 2026.'),
  },
  {
    palabra: 'Colaborar',
    texto: 'Dinámicas por equipos',
    foto: foto('dinamica-parejas', [640, 1280], 960, 'Colaboradores con poleras de sus equipos hacen una dinámica en parejas sobre una explanada de tierra, al pie de un cerro con bosque.'),
  },
  {
    palabra: 'Trascender',
    texto: 'Lo que llevamos a cada curso',
    foto: foto('charla-ronda', [640, 1280], 720, 'Un facilitador habla de pie ante colaboradores de INSECAP sentados en ronda bajo un quincho decorado con banderas y guirnaldas.'),
  },
] as const;

/** Categorías de los premios: trofeos y pantallas de la ceremonia. */
export const TB_PREMIOS = [
  'Compromiso que inspira',
  'Responsabilidad que deja huella',
  'Creatividad sin límites',
  'Alegría que contagia',
  'Amabilidad que conecta',
  'Espíritu de equipo',
  'Pasión por lo que hace',
  'Actitud que transforma',
  'Excelencia en acción',
  'Corazón INSECAP',
  'Resiliencia que inspira',
  'Vocación de servicio',
  'Liderazgo que acompaña',
  'Aprendizaje permanente',
  'Huella positiva',
] as const;

export const TB_PREMIADOS = foto(
  'ceremonia-premiacion',
  [800, 1200],
  900,
  'Collage de la ceremonia de premiación del Team Building 2026: colaboradores de INSECAP vestidos de blanco reciben sus premios ante banderas de los países, con el sello "5 identidades, un gran equipo".',
);

export const TB_BAILE = foto(
  'baile-colombia',
  [640, 1280],
  720,
  'Bailarinas con faldas en los colores de Colombia giran frente a las banderas de los cinco países, bajo un quincho con globos.',
);

export const TB_FIESTA = foto(
  'fiesta-grupal',
  [800, 1200, 1920],
  1440,
  'Unas cuarenta personas del equipo INSECAP, con trajes típicos y ropa blanca, posan bajo un quincho decorado con globos y banderas de Chile, Venezuela, Bolivia, Colombia y Perú.',
);

export const TB_BAILE_QUINCHO = foto(
  'baile-quincho',
  [480, 960],
  1280,
  'Cinco bailarinas con vestidos floreados y flores en las muñecas bailan descalzas bajo el quincho, frente a banderas y telas de colores.',
);

export const TB_FONDA_CHILE = foto(
  'fonda-chile',
  [640, 1280],
  960,
  'El equipo Chile, con ponchos, chupallas y vestidos de cueca, posa tras su fonda decorada con banderas chilenas, vino y guirnaldas.',
);

export const TB_FINAL = foto(
  'equipo-domo',
  [960, 1440],
  1102,
  'El equipo de INSECAP, con poleras de colores por equipo, posa sobre el pasto frente al domo geodésico en Concepción con la bandera de INSECAP.',
);
