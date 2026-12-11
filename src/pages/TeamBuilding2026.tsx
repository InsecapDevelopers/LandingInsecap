import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUpRight, Award } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import VideoLoop from '@/components/team-building/VideoLoop';
import ViajeTimeline from '@/components/team-building/ViajeTimeline';
import {
  TB_BAILE,
  TB_BAILE_QUINCHO,
  TB_EQUIPOS,
  TB_FIESTA,
  TB_FONDA_CHILE,
  TB_FINAL,
  TB_PREMIADOS,
  TB_PREMIOS,
  TB_PREPARACION,
  TB_VIDEO_JUEGO,
  type TbEquipo,
  type TbFoto,
} from '@/data/team-building-2026';
import { SILUETAS } from '@/data/siluetas-paises';
import { useLocalizedPath } from '@/hooks/use-localized-path';
import { localImage } from '@/lib/images';
import { buildBreadcrumbJsonLd } from '@/lib/jsonld';

/*
 * "Expedición 5/1": página de campaña, de día y a todo color (los cinco colores de las poleras),
 * para no repetir el tour virtual (índigo nocturno, tarjetas apiladas). Cada tramo tiene su propio
 * mundo visual: palabra con video, viaje horizontal, mazo por país, lámina "crecer + colaborar + trascender",
 * noche de premios con foco, galería de la fiesta y el círculo final.
 */

const INK = '#0D1C3F';
const NOCHE = '#0A1030';

const limitar = (v: number) => Math.min(1, Math.max(0, v));

/** Las animaciones siguen al scroll con un resorte (sin tocar el scroll nativo); sin resorte con reduced-motion. */
const useSuave = (value: MotionValue<number>) => {
  const reducir = useReducedMotion();
  const resorte = useSpring(value, { stiffness: 140, damping: 32, mass: 0.3, restDelta: 0.0005 });
  return reducir ? value : resorte;
};

const useAvance = (ref: React.RefObject<HTMLElement>, offset: ['start start', 'end end'] | ['start end', 'start start'] = ['start start', 'end end']) => {
  const { scrollYProgress } = useScroll({ target: ref, offset });
  return useSuave(scrollYProgress);
};

const Foto = ({ foto, sizes, className = '', eager = false }: { foto: TbFoto; sizes: string; className?: string; eager?: boolean }) => (
  <img
    {...localImage(foto.base, foto.anchos, sizes)}
    width={foto.ancho}
    height={foto.alto}
    alt={foto.alt}
    loading={eager ? 'eager' : 'lazy'}
    decoding="async"
    className={`h-full w-full object-cover ${className}`}
  />
);

/* ─────────────────────────── 1. Portada: "Creciendo Juntos" con el video dentro de las letras ─────────────────────────── */

/**
 * Capa blanca con `mix-blend-mode: screen` sobre el video: el blanco tapa y el texto negro deja ver el
 * video. Al hacer scroll la capa crece desde el palo de la T hasta que el video llena la pantalla.
 * Las dos capas (la de mezcla y la de texto normal) usan el mismo esqueleto para que calcen.
 */
const Esqueleto = ({ titulo, palabra }: { titulo: ReactNode; palabra: ReactNode }) => (
  <div className="absolute inset-0 flex flex-col items-center justify-center px-6 pt-16 text-center">
    {titulo}
    {palabra}
  </div>
);

// "Creciendo Juntos" en dos líneas: el ancho lo manda "Creciendo" (≈ 6 em). El tamaño va en el
// contenedor (la animación lo cambia con estilo en línea) y las líneas lo heredan.
const PALABRA_TAM = 'text-[14.5vw]';
const PALABRA = 'block font-bold leading-[0.86] tracking-[-0.04em]';

interface Geometria {
  /** Tamaño de fuente base (px), esquina del bloque y punto del palo de la t, relativos a la capa. */
  f0: number;
  x: number;
  y: number;
  ox: number;
  oy: number;
}

const TbPortada = () => {
  const ref = useRef<HTMLElement>(null);
  const molde = useRef<HTMLSpanElement>(null);
  const tMolde = useRef<HTMLSpanElement>(null);
  const geo = useRef<Geometria | null>(null);
  const [medido, setMedido] = useState(false);
  const reducir = useReducedMotion();
  const { localizedPath } = useLocalizedPath();
  const p = useAvance(ref);

  // Las letras con video no se escalan con transform: una capa a pantalla completa con mix-blend
  // escalada decenas de veces supera la textura máxima de la GPU y se dibuja a pedazos. Crece el
  // font-size (texto vectorial, nítido) y left/top lo compensan para dejar fijo el palo de la t.
  // Las medidas salen del molde invisible de la capa de texto, que nunca se mueve.
  useEffect(() => {
    const medir = () => {
      const caja = molde.current;
      const t = tMolde.current;
      const linea = caja?.firstElementChild;
      if (!caja || !t || !linea) return;
      geo.current = {
        f0: parseFloat(getComputedStyle(linea).fontSize),
        x: caja.offsetLeft,
        y: caja.offsetTop,
        ox: t.offsetLeft + t.offsetWidth * 0.42,
        oy: t.offsetTop + t.offsetHeight * 0.62,
      };
      setMedido(true);
    };
    medir();
    void document.fonts?.ready.then(medir);
    window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, []);

  const k = useTransform(p, (v) => (reducir ? 1 : Math.pow(14, limitar((v - 0.08) / 0.55))));
  const tam = useTransform(k, (e) => `${(geo.current?.f0 ?? 0) * e}px`);
  const izq = useTransform(k, (e) => (geo.current ? geo.current.x + geo.current.ox * (1 - e) : 0));
  const arr = useTransform(k, (e) => (geo.current ? geo.current.y + geo.current.oy * (1 - e) : 0));
  const blanco = useTransform(p, (v) => (reducir ? 1 : 1 - limitar((v - 0.42) / 0.18)));
  const tituloOpacidad = useTransform(p, [0.04, 0.22], [1, 0]);
  const tituloY = useTransform(p, [0.04, 0.22], [0, -60]);
  const velo = useTransform(p, [0.62, 0.8], [0, 0.55]);
  const lemaOpacidad = useTransform(p, [0.72, 0.86], [0, 1]);
  const lemaY = useTransform(p, [0.72, 0.86], [40, 0]);

  const titulo = (visible: boolean) => (
    <div aria-hidden={!visible} className={visible ? '' : 'invisible'}>
      <p className="text-base font-semibold text-[#485CC7] md:text-xl">Team Building 2026 · Concepción</p>
    </div>
  );

  return (
    <section ref={ref} className="relative h-[280svh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-white">
        <VideoLoop video={TB_VIDEO_JUEGO} inmediato className="absolute inset-0" />

        <motion.div style={{ opacity: blanco }} className="absolute inset-0 bg-white mix-blend-screen">
          <Esqueleto
            titulo={titulo(false)}
            palabra={
              <motion.span
                aria-hidden="true"
                style={medido ? { position: 'absolute', left: izq, top: arr, fontSize: tam, marginTop: 0 } : undefined}
                className={`mt-4 block whitespace-nowrap text-black ${PALABRA_TAM}`}
              >
                <span className={PALABRA}>Creciendo</span>
                <span className={PALABRA}>Juntos</span>
              </motion.span>
            }
          />
        </motion.div>

        <motion.div style={{ opacity: velo }} className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A1030] via-[#0A1030]/40 to-transparent" />

        <motion.div style={{ opacity: tituloOpacidad, y: tituloY }} className="absolute inset-0">
          <nav aria-label="Migas de pan" className="absolute left-6 top-24 text-sm text-[#0D1C3F]/80 md:left-14 lg:left-20">
            <ol className="flex flex-wrap gap-2">
              <li><Link to={localizedPath('/')} className="hover:text-[#485CC7] hover:underline">Inicio</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link to={localizedPath('/nosotros')} className="hover:text-[#485CC7] hover:underline">Nosotros</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-semibold text-[#0D1C3F]">Team Building 2026</li>
            </ol>
          </nav>
          <Esqueleto
            titulo={
              <h1>
                <span className="block text-base font-semibold text-[#485CC7] md:text-xl">Team Building 2026 · Concepción</span>
                <span className="sr-only">: Creciendo Juntos</span>
              </h1>
            }
            palabra={
              <span ref={molde} aria-hidden="true" className={`invisible relative mt-4 block whitespace-nowrap ${PALABRA_TAM}`}>
                <span className={PALABRA}>Creciendo</span>
                <span className={PALABRA}>
                  Jun<span ref={tMolde}>t</span>os
                </span>
              </span>
            }
          />
          <div className="absolute inset-x-6 bottom-8 flex items-end justify-end gap-6 text-[#0D1C3F] md:inset-x-14 lg:inset-x-20">
            <p className="hidden items-center gap-3 text-sm font-semibold sm:flex">
              Desliza y entra
              <span className="grid h-10 w-10 place-items-center rounded-full border border-[#0D1C3F]/30">
                <ArrowDown className="h-4 w-4 motion-safe:animate-bounce" aria-hidden="true" />
              </span>
            </p>
          </div>
        </motion.div>

        <motion.div style={{ opacity: lemaOpacidad, y: lemaY }} className="pointer-events-none absolute inset-x-0 bottom-0 px-6 pb-16 text-white md:px-14 lg:px-20">
          <p className="text-[clamp(2.25rem,6vw,5.5rem)] font-bold leading-[0.95] tracking-[-0.03em]">
            5 países,
            <br />1 solo corazón.
          </p>
          <p className="mt-4 max-w-xl text-lg text-white/85">El lema de la Expedición 5/1: cinco equipos, un mismo INSECAP.</p>
        </motion.div>
      </div>
    </section>
  );
};

/* ─────────────────────────── 2. Manifiesto: la frase ─────────────────────────── */

const FRASE = [
  ['Cuando', 'crecemos', 'juntos,'],
  ['capacitamos', 'mejor.'],
] as const;
const TOTAL_PALABRAS = FRASE.flat().length;

/** Una palabra que sube, se enfoca y se endereza con el scroll (texto visible desde el HTML). */
const PalabraFrase = ({ texto, i, p, children }: { texto: string; i: number; p: MotionValue<number>; children?: ReactNode }) => {
  const desde = 0.04 + (i * 0.4) / TOTAL_PALABRAS;
  const hasta = desde + 0.14;
  const y = useTransform(p, [desde, hasta], ['0.55em', '0em']);
  const rotate = useTransform(p, [desde, hasta], [7, 0]);
  const opacity = useTransform(p, [desde, hasta], [0.15, 1]);
  const filter = useTransform(p, [desde, hasta], ['blur(10px)', 'blur(0px)']);
  return (
    <motion.span style={{ y, rotate, opacity, filter }} className="relative inline-block origin-bottom-left">
      {texto}
      {children}
    </motion.span>
  );
};

/** Luz de color de un equipo con la forma del isotipo: se acerca con el scroll y además deriva sola en bucle (CSS, quieta con reduced-motion). */
const Luz = ({ color, p, className, desde, hasta, i }: { color: string; p: MotionValue<number>; className: string; desde: [string, string]; hasta: [string, string]; i: number }) => {
  const x = useTransform(p, [0, 1], [desde[0], hasta[0]]);
  const y = useTransform(p, [0, 1], [desde[1], hasta[1]]);
  return (
    <motion.div aria-hidden="true" style={{ x, y }} className={`absolute ${className}`}>
      <svg
        viewBox="0 0 3 4"
        fill={color}
        style={{ '--duracion': `${6 + i * 1.5}s`, animationDelay: `${-i * 2}s`, animationDirection: i % 2 ? 'reverse' : 'normal' } as CSSProperties}
        className="h-full w-full opacity-30 blur-xl motion-safe:animate-deriva"
      >
        {/* Isotipo INSECAP (public/isotipos/Insecap_Logo-09.png): dos escuadras en grilla de 3×4. */}
        <path d="M0,0.5A0.5,0.5 0 0 1 0.5,0H2V1H1V2H0Z" />
        <path d="M2,2H3V3.5A0.5,0.5 0 0 1 2.5,4H1V3H2Z" />
      </svg>
    </motion.div>
  );
};

const Punto = ({ color, i, p }: { color: string; i: number; p: MotionValue<number> }) => {
  const scale = useTransform(p, [0.6 + i * 0.035, 0.68 + i * 0.035], [0, 1]);
  return <motion.span aria-hidden="true" style={{ scale, backgroundColor: color }} className="block h-3.5 w-3.5 rounded-full ring-2 ring-white/25" />;
};

const TbManifiesto = () => {
  const ref = useRef<HTMLElement>(null);
  const p = useAvance(ref);
  const subrayado = useTransform(p, [0.42, 0.58], [0, 1]);
  const bajadaOpacidad = useTransform(p, [0.55, 0.7], [0, 1]);
  const bajadaY = useTransform(p, [0.55, 0.7], [24, 0]);
  const colores = TB_EQUIPOS.map((e) => e.franja);
  let n = 0;

  return (
    <section ref={ref} aria-labelledby="tb-frase" className="relative h-[220svh]" style={{ backgroundColor: NOCHE }}>
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden px-6 text-center text-white">
        <Luz i={0} color={colores[0]} p={p} className="h-[42vw] w-[42vw] md:h-[30vw] md:w-[30vw]" desde={['-30vw', '-28vh']} hasta={['-12vw', '-6vh']} />
        <Luz i={1} color={colores[1]} p={p} className="h-[38vw] w-[38vw] md:h-[26vw] md:w-[26vw]" desde={['34vw', '-24vh']} hasta={['14vw', '-10vh']} />
        <Luz i={2} color={colores[2]} p={p} className="h-[36vw] w-[36vw] md:h-[24vw] md:w-[24vw]" desde={['0vw', '34vh']} hasta={['6vw', '12vh']} />
        <Luz i={3} color={colores[3]} p={p} className="h-[34vw] w-[34vw] md:h-[22vw] md:w-[22vw]" desde={['-36vw', '26vh']} hasta={['-18vw', '8vh']} />
        <Luz i={4} color={colores[4]} p={p} className="h-[32vw] w-[32vw] md:h-[20vw] md:w-[20vw]" desde={['38vw', '30vh']} hasta={['20vw', '10vh']} />

        <h2 id="tb-frase" className="relative text-[clamp(2.4rem,7vw,6rem)] font-bold leading-[1.02] tracking-[-0.03em]">
          {FRASE.map((linea, l) => (
            <span key={l} className="block">
              {linea.map((palabra, w) => {
                const i = n++;
                return (
                  <span key={palabra}>
                    {w > 0 && ' '}
                    <PalabraFrase texto={palabra} i={i} p={p}>
                      {palabra === 'juntos,' && (
                        <svg aria-hidden="true" viewBox="0 0 300 24" preserveAspectRatio="none" className="absolute -bottom-[0.12em] left-0 h-[0.22em] w-[92%] overflow-visible">
                          <motion.path d="M4,16 C60,6 130,4 200,9 S280,18 296,8" fill="none" stroke="#7FDBEF" strokeWidth={7} strokeLinecap="round" style={{ pathLength: subrayado }} />
                        </svg>
                      )}
                    </PalabraFrase>
                  </span>
                );
              })}
            </span>
          ))}
        </h2>

        <motion.div style={{ opacity: bajadaOpacidad, y: bajadaY }} className="relative mt-10 flex flex-col items-center gap-4">
          <p className="text-base font-semibold text-white/85 md:text-lg">Team Building 2026 · Equipo INSECAP · Concepción</p>
        </motion.div>
        <div className="relative mt-4 flex gap-2.5">
          {colores.map((color, i) => (
            <Punto key={color + i} color={color} i={i} p={p} />
          ))}
        </div>
      </div>
    </section>
  );
};

/* ─────────────────────────── 3. El viaje: timeline al domo (src/components/team-building/ViajeTimeline.tsx) ─────────────────────────── */

/* ─────────────────────────── 4. Cinco equipos: mazo por país ─────────────────────────── */

const N = TB_EQUIPOS.length;
const TRAMO = 1 / N;
// Cada país ocupa su tramo; el cambio de color dura 0.06 al final del tramo.
const ENTRADAS = TB_EQUIPOS.flatMap((_, i) => (i === N - 1 ? [i * TRAMO, 1] : [i * TRAMO, (i + 1) * TRAMO - 0.06]));
const duplicar = (valores: string[]) => valores.flatMap((v) => [v, v]);
const GIROS = [-3, 2.5, -1.5, 3, -0.5];

const TextoEquipo = ({ equipo, i, p }: { equipo: TbEquipo; i: number; p: MotionValue<number> }) => {
  const desde = i * TRAMO;
  const hasta = (i + 1) * TRAMO;
  const opacity = useTransform(
    p,
    i === 0 ? [0, hasta - 0.07, hasta - 0.03] : i === N - 1 ? [desde - 0.04, desde + 0.01, 1] : [desde - 0.04, desde + 0.01, hasta - 0.07, hasta - 0.03],
    i === 0 ? [1, 1, 0] : i === N - 1 ? [0, 1, 1] : [0, 1, 1, 0],
  );
  const y = useTransform(p, [desde - 0.04, desde + 0.01], [i === 0 ? 0 : 40, 0]);
  return (
    <motion.div style={{ opacity, y }} className="absolute inset-x-0 top-0">
      {/* Lo más grande que cabe en la columna: el tamaño baja con el largo del nombre (CHILE enorme,
          VENEZUELA justa). Cursiva sintética: solo se carga Montserrat recta 400 a 700. */}
      <h3
        style={{ '--largo': equipo.pais.length } as CSSProperties}
        className="pr-[0.08em] text-[min(6.5rem,calc(112vw/var(--largo)))] font-bold uppercase italic leading-[0.88] tracking-[-0.03em] lg:text-[min(9rem,calc(46vw/var(--largo)))]"
      >
        {equipo.pais}
      </h3>
      <p className="mt-2 text-xl font-semibold md:text-2xl">{equipo.lema}</p>
      <div className="mt-5 flex max-w-md items-start gap-6">
      <dl className="grid flex-1 grid-cols-2 gap-x-6">
        <div>
          <dt className="text-sm font-medium opacity-85">Superficie</dt>
          <dd className="whitespace-nowrap text-base font-bold sm:text-lg md:text-xl" style={{ color: equipo.acento }}>{equipo.superficie}</dd>
        </div>
        <div>
          <dt className="text-sm font-medium opacity-85">Capital</dt>
          <dd className="text-base font-bold leading-snug sm:text-lg md:text-xl" style={{ color: equipo.acento }}>{equipo.capital}</dd>
        </div>
      </dl>
      <svg aria-hidden="true" viewBox={SILUETAS[equipo.silueta].viewBox} className="h-16 w-14 shrink-0 overflow-visible lg:hidden">
        <path d={SILUETAS[equipo.silueta].d} fill={equipo.acento} fillOpacity={0.3} stroke={equipo.acento} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
      </svg>
      </div>
    </motion.div>
  );
};

/** Silueta del país: se dibuja (trazo) al entrar a su tramo y luego se rellena suave. */
const SiluetaEquipo = ({ equipo, i, p }: { equipo: TbEquipo; i: number; p: MotionValue<number> }) => {
  const desde = i * TRAMO;
  const hasta = (i + 1) * TRAMO;
  const silueta = SILUETAS[equipo.silueta];
  const opacity = useTransform(
    p,
    i === 0 ? [0, hasta - 0.07, hasta - 0.03] : i === N - 1 ? [desde - 0.04, desde + 0.01, 1] : [desde - 0.04, desde + 0.01, hasta - 0.07, hasta - 0.03],
    i === 0 ? [1, 1, 0] : i === N - 1 ? [0, 1, 1] : [0, 1, 1, 0],
  );
  const trazo = useTransform(p, [desde - 0.03, desde + 0.1], [i === 0 ? 0.35 : 0, 1]);
  const relleno = useTransform(p, [desde + 0.06, desde + 0.13], [0, 0.18]);
  return (
    <motion.svg style={{ opacity }} viewBox={silueta.viewBox} preserveAspectRatio="xMinYMax meet" className="absolute inset-0 h-full w-full overflow-visible">
      <motion.path
        d={silueta.d}
        fill={equipo.acento}
        stroke={equipo.acento}
        strokeWidth={2}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        style={{ pathLength: trazo, fillOpacity: relleno }}
      />
    </motion.svg>
  );
};

const Carta = ({ equipo, i, p }: { equipo: TbEquipo; i: number; p: MotionValue<number> }) => {
  const fin = (i + 1) * TRAMO;
  const ultima = i === N - 1;
  const x = useTransform(p, [fin - 0.09, fin - 0.01], ['0vw', ultima ? '0vw' : i % 2 ? '120vw' : '-120vw']);
  const rotate = useTransform(p, [fin - 0.09, fin - 0.01], [GIROS[i], ultima ? GIROS[i] : i % 2 ? 24 : -24]);
  return (
    <motion.figure
      style={{ x, rotate, zIndex: N - i, top: `${i * 10}px` }}
      className="absolute inset-x-0 overflow-hidden rounded-[26px] border-[6px] border-white bg-white shadow-[0_40px_80px_-30px_rgba(0,0,0,0.55)]"
    >
      <div className="aspect-[4/3]">
        <Foto foto={equipo.foto} sizes="(min-width: 1024px) 44vw, 88vw" />
      </div>
    </motion.figure>
  );
};

/** Paisaje del país: aparece en su tramo con un leve acercamiento (fundido cruzado con el siguiente). */
const PaisajeEquipo = ({ equipo, i, p }: { equipo: TbEquipo; i: number; p: MotionValue<number> }) => {
  const desde = i * TRAMO;
  const hasta = (i + 1) * TRAMO;
  const opacity = useTransform(
    p,
    i === 0 ? [0, hasta - 0.06, hasta] : i === N - 1 ? [desde - 0.06, desde, 1] : [desde - 0.06, desde, hasta - 0.06, hasta],
    i === 0 ? [1, 1, 0] : i === N - 1 ? [0, 1, 1] : [0, 1, 1, 0],
  );
  const scale = useTransform(p, [desde - 0.06, hasta], [1.12, 1]);
  return (
    <motion.img
      {...localImage(equipo.paisaje, [960, 1600], '100vw')}
      width={1600}
      height={1067}
      alt=""
      loading="lazy"
      decoding="async"
      style={{ opacity, scale }}
      className="absolute inset-0 h-full w-full object-cover [filter:brightness(0.82)_saturate(1.1)]"
    />
  );
};

// El color del país cubre solo el borde del lado del texto y se abre rápido hacia el paisaje; la
// sombra del texto (sombraTexto) sostiene la lectura donde la foto asoma detrás. En móvil el texto va
// arriba: el degradado es vertical.
const VELO_ESCRITORIO = 'linear-gradient(to right, #000 0%, #000 16%, rgba(0,0,0,0.78) 30%, rgba(0,0,0,0.38) 46%, rgba(0,0,0,0.12) 68%, rgba(0,0,0,0.06) 100%)';
const VELO_MOVIL = 'linear-gradient(to bottom, #000 0%, #000 16%, rgba(0,0,0,0.75) 32%, rgba(0,0,0,0.35) 50%, rgba(0,0,0,0.1) 75%, rgba(0,0,0,0.06) 100%)';
const SOMBRA_CLARA_SOBRE_OSCURO = '0 2px 18px rgba(0,0,0,0.45)';
const SOMBRA_OSCURA_SOBRE_CLARO = '0 2px 18px rgba(255,255,255,0.85)';

const TbEquipos = () => {
  const ref = useRef<HTMLElement>(null);
  const p = useAvance(ref);
  const fondo = useTransform(p, ENTRADAS, duplicar(TB_EQUIPOS.map((e) => e.fondo)));
  const tinta = useTransform(p, ENTRADAS, duplicar(TB_EQUIPOS.map((e) => e.tinta)));
  const sombraTexto = useTransform(
    p,
    ENTRADAS,
    duplicar(TB_EQUIPOS.map((e) => (e.tinta === '#FFFFFF' ? SOMBRA_CLARA_SOBRE_OSCURO : SOMBRA_OSCURA_SOBRE_CLARO))),
  );

  return (
    <section ref={ref} aria-labelledby="tb-equipos" className="relative h-[560svh] bg-white">
      <motion.div style={{ backgroundColor: fondo, color: tinta, textShadow: sombraTexto }} className="sticky top-0 h-[100svh] overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0">
          {TB_EQUIPOS.map((equipo, i) => (
            <PaisajeEquipo key={equipo.pais} equipo={equipo} i={i} p={p} />
          ))}
          <motion.div style={{ backgroundColor: fondo, maskImage: VELO_MOVIL, WebkitMaskImage: VELO_MOVIL }} className="absolute inset-0 lg:hidden" />
          <motion.div style={{ backgroundColor: fondo, maskImage: VELO_ESCRITORIO, WebkitMaskImage: VELO_ESCRITORIO }} className="absolute inset-0 hidden lg:block" />
          {/* Silueta grande (escritorio): abajo a la izquierda, en el espacio libre bajo los datos. En
              móvil va chica junto a los datos (TextoEquipo). */}
          <div className="absolute bottom-[4%] left-[5.5%] hidden h-[19%] w-[24%] lg:block">
            {TB_EQUIPOS.map((equipo, i) => (
              <SiluetaEquipo key={equipo.pais} equipo={equipo} i={i} p={p} />
            ))}
          </div>
        </div>
        <div className="relative grid h-full grid-rows-[auto_minmax(0,1fr)] gap-6 px-6 pb-10 pt-24 md:px-14 lg:grid-cols-12 lg:grid-rows-1 lg:items-center lg:gap-14 lg:px-20 lg:pt-20">
          <div className="lg:col-span-5">
            <p className="text-lg font-semibold">Expedición 5/1</p>
            <h2 id="tb-equipos" className="mt-2 text-[clamp(1.75rem,3.4vw,3rem)] font-bold leading-[1.02] tracking-[-0.02em] [text-wrap:balance]">
              5 países, 1 solo corazón: así nos dividimos.
            </h2>
            <div className="relative mt-6 h-[15rem] lg:h-[18rem]">
              {TB_EQUIPOS.map((equipo, i) => (
                <TextoEquipo key={equipo.pais} equipo={equipo} i={i} p={p} />
              ))}
            </div>
          </div>
          <div className="relative mx-auto h-full w-full max-w-[44rem] lg:col-span-7">
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2">
              <div className="relative aspect-[4/3]">
                {TB_EQUIPOS.map((equipo, i) => (
                  <Carta key={equipo.pais} equipo={equipo} i={i} p={p} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

/* ─────────────────────────── 5. Preparación: crecer + colaborar + trascender, en paneles que se abren al pasar ─────────────────────────── */

const PanelPreparacion = ({ paso, i, abierto, abrir }: { paso: (typeof TB_PREPARACION)[number]; i: number; abierto: boolean; abrir: () => void }) => (
  // Se abre con hover, foco (teclado) o toque (móvil). El texto está siempre en el HTML.
  <li
    tabIndex={0}
    onMouseEnter={abrir}
    onFocus={abrir}
    onClick={abrir}
    style={{ flexGrow: abierto ? 6 : 1 }}
    className="group relative min-h-0 min-w-0 basis-0 cursor-pointer overflow-hidden rounded-[22px] bg-[#0D1C3F] shadow-[0_30px_60px_-24px_rgba(13,28,63,0.45)] outline-none transition-[flex-grow] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] focus-visible:ring-4 focus-visible:ring-[#485CC7] motion-reduce:transition-none"
  >
    <div className={`absolute inset-0 transition-transform duration-700 motion-reduce:transition-none ${abierto ? 'scale-100' : 'scale-110'}`}>
      <Foto foto={paso.foto} sizes="(min-width: 768px) 70vw, 100vw" />
    </div>
    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0A1030]/90 via-[#0A1030]/35 to-[#0A1030]/10" />
    <div aria-hidden="true" className={`absolute inset-0 bg-[#0A1030]/55 transition-opacity duration-500 ${abierto ? 'opacity-0' : 'opacity-100 group-hover:opacity-70'}`} />

    {/* Cerrado: la palabra de canto (en móvil, de lado). */}
    <span
      aria-hidden="true"
      className={`absolute inset-0 flex items-center justify-center text-2xl font-bold uppercase tracking-[0.08em] text-white transition-opacity duration-300 md:rotate-180 md:text-3xl md:[writing-mode:vertical-rl] ${abierto ? 'opacity-0' : 'opacity-100'}`}
    >
      {paso.palabra}
    </span>

    {/* Abierto: número, palabra grande y lo que fue. */}
    <div className={`absolute inset-x-0 bottom-0 p-6 text-white transition-[opacity,transform] duration-500 md:p-10 ${abierto ? 'translate-y-0 opacity-100 delay-200' : 'translate-y-6 opacity-0'}`}>
      <p className="text-sm font-semibold tracking-[0.14em] text-[#7FDBEF]">
        {String(i + 1).padStart(2, '0')} / {String(TB_PREPARACION.length).padStart(2, '0')}
      </p>
      <h3 className="mt-2 whitespace-nowrap text-[clamp(2.5rem,6vw,5.5rem)] font-bold uppercase leading-none tracking-[-0.03em]">{paso.palabra}</h3>
      <p className="mt-3 text-lg font-semibold text-white/90 md:text-xl">{paso.texto}</p>
    </div>

    {i > 0 && (
      <span
        aria-hidden="true"
        className="absolute left-1/2 top-0 z-10 grid h-9 w-9 -translate-x-1/2 place-items-center rounded-full bg-white text-xl font-bold text-[#00778F] shadow-lg md:left-0 md:top-1/2 md:-translate-y-1/2 md:translate-x-0"
      >
        +
      </span>
    )}
  </li>
);

const TbPreparacion = () => {
  const [activo, setActivo] = useState(0);
  return (
    <section aria-labelledby="tb-preparacion" className="relative bg-white px-6 py-20 md:px-14 lg:px-20 lg:py-28">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
        <h2 id="tb-preparacion" className="text-[clamp(2rem,4.4vw,4rem)] font-bold leading-[0.95] tracking-[-0.03em] text-[#0D1C3F] [text-wrap:balance]">
          Nos capacitamos para capacitar.
        </h2>
        <p className="max-w-xl text-base leading-relaxed text-[#0D1C3F]/80 md:text-lg">
          Charlas y dinámicas para el personal de INSECAP: crecer como personas, colaborar como equipo y trascender en lo que dejamos en cada curso.
        </p>
      </div>
      <ol className="mt-8 flex h-[80svh] max-h-[44rem] flex-col gap-3 md:h-[70svh] md:flex-row" aria-label="Crecer más colaborar más trascender">
        {TB_PREPARACION.map((paso, i) => (
          <PanelPreparacion key={paso.palabra} paso={paso} i={i} abierto={activo === i} abrir={() => setActivo(i)} />
        ))}
      </ol>
    </section>
  );
};

/* ─────────────────────────── 6. Reconocimiento: de día a noche, con foco ─────────────────────────── */

const Premio = ({ nombre, i, p }: { nombre: string; i: number; p: MotionValue<number> }) => {
  // Los 15 premios se encienden uno tras otro entre el 8 % y el 70 % del recorrido.
  const desde = 0.08 + i * (0.56 / TB_PREMIOS.length);
  const color = useTransform(p, [desde, desde + 0.06], ['rgba(255,255,255,0.28)', 'rgba(255,255,255,1)']);
  const estrella = useTransform(p, [desde, desde + 0.06], [0.25, 1]);
  return (
    <li className="flex items-center gap-2.5">
      <motion.span style={{ opacity: estrella }} className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#FCD116] text-[#0D1C3F] md:h-7 md:w-7">
        <Award className="h-3.5 w-3.5 md:h-4 md:w-4" aria-hidden="true" />
      </motion.span>
      <motion.span style={{ color }} className="text-[clamp(0.85rem,1.15vw,1.1rem)] font-semibold leading-tight">
        {nombre}
      </motion.span>
    </li>
  );
};

const TbReconocimiento = () => {
  const ref = useRef<HTMLElement>(null);
  const p = useAvance(ref);
  const entrada = useAvance(ref, ['start end', 'start start']);
  const fondo = useTransform(entrada, [0.3, 1], ['#FFFFFF', NOCHE]);
  const fx = useTransform(p, [0.05, 0.55], [18, 80]);
  const fy = useTransform(p, [0.05, 0.3, 0.55], [55, 42, 58]);
  const radio = useTransform(p, [0.05, 0.55, 0.78], [12, 16, 110]);
  const borde = useTransform(radio, (r) => r + 14);
  const foco = useMotionTemplate`radial-gradient(circle at ${fx}% ${fy}%, rgba(5,8,25,0) ${radio}%, rgba(5,8,25,0.9) ${borde}%)`;

  return (
    <motion.section ref={ref} aria-labelledby="tb-reconocimiento" style={{ backgroundColor: fondo }} className="relative h-[320svh]">
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden px-6 pt-16 md:px-14 lg:px-20">
        {/* En móvil la foto de los premiados va de fondo, bajo el mismo foco. */}
        <div aria-hidden="true" className="absolute inset-0 lg:hidden">
          <img {...localImage(TB_PREMIADOS.base, TB_PREMIADOS.anchos, '100vw')} width={TB_PREMIADOS.ancho} height={TB_PREMIADOS.alto} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover opacity-60" />
          <motion.div style={{ background: foco }} className="absolute inset-0" />
          <div className="absolute inset-0 bg-[#0A1030]/55" />
        </div>
        <div className="relative grid w-full items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <h2 id="tb-reconocimiento" className="text-[clamp(2rem,min(4.2vw,7.5svh),4.5rem)] font-bold leading-[0.95] tracking-[-0.03em] text-white [text-wrap:balance]">
              El esfuerzo se reconoce.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 xl:text-lg">
              Una noche vestidos de blanco para reconocer al equipo INSECAP: 15 premios a la actitud, el compromiso y el corazón que cada persona pone en su trabajo.
            </p>
            <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-2.5 md:gap-y-3" aria-label="Categorías de los premios">
              {TB_PREMIOS.map((nombre, i) => (
                <Premio key={nombre} nombre={nombre} i={i} p={p} />
              ))}
            </ul>
          </div>
          <div className="relative hidden lg:col-span-7 lg:block">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[28px]">
              <Foto foto={TB_PREMIADOS} sizes="55vw" />
              <motion.div style={{ background: foco }} className="absolute inset-0" />
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
};

/* ─────────────────────────── 7. La fiesta: galería de bailes y países ─────────────────────────── */

// Filas justificadas: cada foto con su proporción real (sin recorte) y el mismo alto dentro de la fila.
const FILAS_FIESTA = [
  [
    { foto: TB_FIESTA, texto: 'Todo el equipo bajo el mismo quincho' },
    { foto: TB_BAILE_QUINCHO, texto: 'Bailes en el quincho' },
  ],
  [
    { foto: TB_BAILE, texto: 'Los colores de Colombia' },
    { foto: TB_FONDA_CHILE, texto: 'La fonda del equipo Chile' },
  ],
] as const;

const TbFiesta = () => (
  <section aria-labelledby="tb-fiesta" className="relative px-6 py-20 text-white md:px-14 lg:px-20 lg:py-28" style={{ backgroundColor: NOCHE }}>
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
      <h2 id="tb-fiesta" className="text-[clamp(2.25rem,5vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.03em] [text-wrap:balance]">
        La fiesta de los cinco países.
      </h2>
      <p className="max-w-xl text-base leading-relaxed text-white/80 md:text-lg">
        Bailes, trajes típicos y los colores de cada país, con todo el equipo bajo el mismo quincho.
      </p>
    </div>
    <div className="mt-10 flex flex-col gap-3 md:gap-4">
      {FILAS_FIESTA.map((fila, f) => {
        const total = fila.reduce((suma, { foto }) => suma + foto.ancho / foto.alto, 0);
        return (
          <ul key={f} className="flex flex-col gap-3 md:flex-row md:gap-4">
            {fila.map(({ foto, texto }) => {
              const ar = foto.ancho / foto.alto;
              return (
                <li key={foto.base} style={{ flexGrow: ar, aspectRatio: `${foto.ancho} / ${foto.alto}` }} className="group relative basis-0 overflow-hidden rounded-[22px]">
                  <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none">
                    <Foto foto={foto} sizes={`(min-width: 768px) ${Math.round((ar / total) * 92)}vw, 100vw`} />
                  </div>
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0A1030]/75 via-transparent to-transparent" />
                  <p className="absolute bottom-3 left-4 right-4 text-sm font-semibold md:bottom-5 md:left-6 md:text-base">{texto}</p>
                </li>
              );
            })}
          </ul>
        );
      })}
    </div>
    <ul className="mt-6 flex flex-wrap gap-2" aria-label="Países del encuentro">
      {TB_EQUIPOS.map((equipo) => (
        <li key={equipo.pais} className="flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-sm font-semibold text-white/90">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: equipo.franja }} />
          {equipo.pais}
        </li>
      ))}
    </ul>
  </section>
);

/* ─────────────────────────── 8. El círculo final: Team Building ─────────────────────────── */

const TbFinal = () => {
  const ref = useRef<HTMLElement>(null);
  const p = useAvance(ref);
  const radio = useTransform(p, [0.3, 0.85], [0, 78]);
  const recorte = useMotionTemplate`circle(${radio}% at 50% 55%)`;
  const zoom = useTransform(p, [0.3, 1], [1.25, 1]);
  const lemaEscala = useTransform(p, [0.22, 0.4], [0.85, 1]);
  const lemaOpacidad = useTransform(p, [0.22, 0.36], [0, 1]);

  return (
    <section ref={ref} aria-labelledby="tb-final" className="relative h-[260svh]" style={{ backgroundColor: NOCHE }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.div style={{ clipPath: recorte }} className="absolute inset-0">
          <motion.div style={{ scale: zoom }} className="h-full w-full">
            <Foto foto={TB_FINAL} sizes="100vw" />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A1030]/85 via-[#0A1030]/35 to-[#0A1030]/30" />
        </motion.div>

        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
          <motion.div style={{ opacity: lemaOpacidad, scale: lemaEscala }}>
            <h2 id="tb-final" className="text-[clamp(3.5rem,12vw,9rem)] font-bold leading-[0.88] tracking-[-0.03em] [filter:drop-shadow(0_6px_30px_rgba(10,16,48,0.6))]">
              Team Building
            </h2>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const TbCierre = () => {
  const { localizedPath } = useLocalizedPath();
  const enlaces = [
    { href: '/nuestro-equipo', texto: 'Conoce a nuestro equipo' },
    { href: '/equipo-honor', texto: 'Equipo Honor y Felicidad' },
    { href: '/relator-trabaja-con-nosotros', texto: 'Trabaja con nosotros como relator' },
  ];
  return (
    <nav aria-labelledby="tb-sigue" className="relative px-6 pb-24 pt-8 text-white md:px-14 lg:px-20" style={{ backgroundColor: NOCHE }}>
      <div className="flex flex-col gap-10 border-t border-white/15 pt-12 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl">
          <h2 id="tb-sigue" className="text-[clamp(1.75rem,3.5vw,2.75rem)] font-bold leading-tight tracking-[-0.02em]">
            El mismo equipo que prepara cada curso.
          </h2>
          <Link
            to={localizedPath('/cursos')}
            className="mt-6 inline-flex items-center gap-3 rounded-full bg-[#485CC7] px-7 py-3.5 text-base font-semibold text-white transition-colors hover:bg-[#3547B1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Ver los cursos de INSECAP
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
        <ul className="flex flex-col gap-1 lg:min-w-[24rem]">
          {enlaces.map((enlace) => (
            <li key={enlace.href}>
              <Link
                to={localizedPath(enlace.href)}
                className="group flex items-center justify-between gap-6 border-b border-white/15 py-4 text-lg font-semibold transition-colors hover:text-[#7FDBEF]"
              >
                {enlace.texto}
                <ArrowUpRight className="h-5 w-5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};

/** Team Building 2026 (/team-building-2026): "Expedición 5/1" en un domo en Concepción. */
const TeamBuilding2026 = () => {
  const { locale, localizedPath } = useLocalizedPath();

  return (
    <div style={{ backgroundColor: NOCHE } as CSSProperties}>
      <SEO
        url="/team-building-2026"
        jsonLd={[
          buildBreadcrumbJsonLd(
            [
              { name: 'Inicio', path: localizedPath('/') },
              { name: 'Nosotros', path: localizedPath('/nosotros') },
              { name: 'Team Building 2026' },
            ],
            localizedPath('/team-building-2026'),
          ),
        ]}
      />
      <Header solido />
      {/* index.css justifica todo <p> y le da margen: aquí el espaciado lo da cada tramo. */}
      <main lang={locale === 'es' ? undefined : 'es'} className="[&_p]:mb-0 [&_p]:[text-align:inherit]">
        <TbPortada />
        <TbManifiesto />
        <ViajeTimeline />
        <TbEquipos />
        <TbPreparacion />
        <TbReconocimiento />
        <TbFiesta />
        <TbFinal />
        <TbCierre />
      </main>
      <Footer />
    </div>
  );
};

export default TeamBuilding2026;
