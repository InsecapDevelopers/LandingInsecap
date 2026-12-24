import { lazy, Suspense, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpFromLine,
  BadgeCheck,
  Bomb,
  Building,
  Check,
  ClipboardList,
  Cog,
  Cylinder,
  FireExtinguisher,
  Flame,
  FlaskConical,
  Gauge,
  Mail,
  Minus,
  Mountain,
  Phone,
  Pickaxe,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  TestTube,
  Tractor,
  TriangleAlert,
  Truck,
  Weight,
  Wind,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHero from '@/components/PageHero';
import SEO from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { SELLO_CODELCO, type CursoRf } from '@/data/codelco-rf';
import { codelcoRfQuery } from '@/lib/queries';
import { CONTACT_EMAIL, getCasaMatriz, sedes } from '@/data/sedes';
import { listarNombres, slugify } from '@/data/cursos-seo';
import { useLocalizedPath } from '@/hooks/use-localized-path';

const OpenCourseRequestForm = lazy(() => import('@/components/OpenCourseRequestForm'));

const ciudades = listarNombres(sedes.map((sede) => sede.ciudad));
const RESPUESTA = `INSECAP es una OTEC con casa matriz en ${getCasaMatriz().ciudad}, acreditada por Codelco para dictar los cursos de Riesgos de Fatalidad (RF) a Codelco y a sus empresas mandantes y contratistas, como RF 03 Maniobras de izaje y RF 11 Espacios confinados, con sedes en ${ciudades}.`;

// Patio de entrenamiento en altura de la sede Calama (el mismo del carrusel de la home).
const HERO_IMG = '/images/hero/imagen-2026-03-02-112344017-92a40906-1120.webp';

/** Lo que viaja al TMS en «Curso de interés» (columna de 1.000 caracteres): si no caben los nombres, van los códigos. */
const interesDe = (rfs: CursoRf[]) => {
  if (rfs.length === 0) return 'Curso RF Codelco: ';
  const nombres = rfs.map((rf) => `${rf.codigo} ${rf.nombre}`).join(', ');
  return `${nombres.length <= 900 ? nombres : rfs.map((rf) => rf.codigo).join(', ')} (estándar Codelco)`;
};

/** Ícono de cada RF; uno nuevo en la matriz sale con ShieldAlert hasta que se le asigne el suyo. */
const ICONO_POR_RF: Record<string, LucideIcon> = {
  'RF 01': Zap,
  'RF 02': ArrowUpFromLine,
  'RF 03': Weight,
  'RF 04': Gauge,
  'RF 05': Mountain,
  'RF 06': Flame,
  'RF 07': FlaskConical,
  'RF 08': Bomb,
  'RF 09': Cog,
  'RF 10': Truck,
  'RF 11': Cylinder,
  'RF 13': ArrowDownToLine,
  'RF 18 y 19': Pickaxe,
  'RF 20': Wind,
  'RF 21': TestTube,
  'RF 22': Building,
  'RF 25': Tractor,
  'RF 27': TriangleAlert,
  'RF 30': Pickaxe,
  'RF 31': FireExtinguisher,
};

/** Texto donde busca el buscador: "rf 03", "rf03", "rf3", el nombre del RF y sus cursos. */
const textoBusqueda = (rf: CursoRf) => {
  const codigo = slugify(rf.codigo).replace(/-/g, ' ');
  const pegado = codigo.replace(/ /g, '');
  return [codigo, pegado, pegado.replace('rf0', 'rf'), codigo.replace('rf 0', 'rf '), ...[rf.nombre, ...rf.cursos].map((t) => slugify(t).replace(/-/g, ' '))].join(' | ');
};

const btnPrimario =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-insecap-blue px-7 text-sm font-semibold text-white shadow-md shadow-insecap-blue/25 transition-colors hover:bg-[#3547B1] active:scale-95 motion-reduce:transform-none';
const btnSecundario =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-slate-300 px-7 text-sm font-semibold text-slate-700 transition-colors hover:border-insecap-cyan-ink hover:text-insecap-cyan-ink active:scale-95 motion-reduce:transform-none';

interface RfProps {
  rf: CursoRf;
  elegido: boolean;
  onAlternar: (rf: CursoRf) => void;
}

/** RF con curso listo: tarjeta sin foto, con el ícono del riesgo y la franja índigo → cian de la marca. */
const RfCard = ({ rf, elegido, onAlternar }: RfProps) => {
  const Icon = ICONO_POR_RF[rf.codigo] ?? ShieldAlert;

  return (
    <article
      className={`relative flex h-full flex-col overflow-hidden rounded-2xl border p-5 shadow-sm transition-colors ${
        elegido ? 'border-insecap-blue bg-[#EEF1FC]' : 'border-border bg-card hover:border-insecap-blue/40'
      }`}
    >
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-insecap-blue to-insecap-cyan" />
      <div className="flex items-center gap-2.5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-insecap-blue/10 text-insecap-blue">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1 text-sm font-bold leading-tight text-insecap-cyan-ink">{rf.codigo}</span>
        <button
          type="button"
          onClick={() => onAlternar(rf)}
          aria-label={`${elegido ? 'Quitar' : 'Agregar'} ${rf.codigo} ${rf.nombre}`}
          className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border-2 px-3.5 text-sm font-semibold transition-colors active:scale-95 motion-reduce:transform-none ${
            elegido
              ? 'border-insecap-blue bg-insecap-blue text-white hover:bg-[#3547B1]'
              : 'border-insecap-blue/30 text-insecap-blue hover:border-insecap-blue'
          }`}
        >
          {elegido ? <Minus className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
          {elegido ? 'Quitar' : 'Agregar'}
        </button>
      </div>
      <h3 className="mt-3 text-lg font-semibold leading-snug text-foreground">{rf.nombre}</h3>
      <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
        {rf.cursos.map((curso) => (
          <li key={curso} className="flex gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-insecap-cyan-ink" aria-hidden="true" />
            {curso}
          </li>
        ))}
      </ul>
    </article>
  );
};

/** RF sin curso listo: fila compacta, para que no compita con lo que ya se puede cotizar. */
const RfFila = ({ rf, elegido, onAlternar }: RfProps) => (
  <button
    type="button"
    onClick={() => onAlternar(rf)}
    aria-label={`${elegido ? 'Quitar' : 'Agregar'} ${rf.codigo} ${rf.nombre}`}
    className={`flex h-full min-h-14 w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
      elegido ? 'border-insecap-blue bg-[#EEF1FC]' : 'border-border bg-card hover:border-insecap-blue/40'
    }`}
  >
    <span className="min-w-11 shrink-0 text-sm font-bold text-insecap-cyan-ink">{rf.codigo}</span>
    <span className="min-w-0 flex-1 text-sm font-medium leading-snug text-foreground">{rf.nombre}</span>
    <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-insecap-blue">
      {elegido ? <Minus className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
      {elegido ? 'Quitar' : 'Agregar'}
    </span>
  </button>
);

/** RF elegidos, con su botón para quitarlos. Va sobre fondo índigo (panel lateral y formulario). */
const ListaElegidos = ({ rfs, onQuitar }: { rfs: CursoRf[]; onQuitar: (rf: CursoRf) => void }) => (
  <ul className="space-y-1.5">
    {rfs.map((rf) => (
      <li key={rf.codigo} className="flex items-center gap-2 rounded-xl bg-white/10 pl-3 text-sm">
        <span className="min-w-0 flex-1 py-2 leading-snug"><strong className="font-bold">{rf.codigo}</strong> {rf.nombre}</span>
        <button
          type="button"
          onClick={() => onQuitar(rf)}
          aria-label={`Quitar ${rf.codigo} ${rf.nombre}`}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white/80 transition-colors hover:bg-white/15 hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </li>
    ))}
  </ul>
);

/**
 * /codelco: catálogo de cursos RF con el sello de acreditación y el formulario para solicitarlos.
 * Mismo patrón de directorio que /cursos: buscador fijo a la izquierda y listado a la derecha, con
 * los RF que ya tienen curso primero y los que van a solicitud en una lista compacta. Se eligen uno o
 * más RF (Agregar / Quitar, como en /sap-pm) y viajan juntos en «Curso de interés».
 */
const CursosCodelco = () => {
  const { locale } = useLocalizedPath();
  const [codigos, setCodigos] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const { data: rfs = [], isError, isPending } = useQuery(codelcoRfQuery());

  const q = slugify(query).replace(/-/g, ' ');
  const coincide = (rf: CursoRf) => !q || textoBusqueda(rf).includes(q);
  const grupos = [
    {
      id: 'disponibles',
      titulo: 'Cursos RF disponibles',
      atajo: 'Disponibles',
      Icon: ShieldCheck,
      texto: 'Los riesgos de fatalidad de la matriz Codelco. Agrega uno o más y te enviamos la cotización para tu empresa.',
      lista: rfs.filter((rf) => rf.cursos.length > 0),
      Item: RfCard,
      grid: 'grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3',
    },
    {
      id: 'a-solicitud',
      titulo: 'RF a solicitud',
      atajo: 'A solicitud',
      Icon: ClipboardList,
      texto: 'Agrégalos a tu solicitud y los coordinamos para tu empresa.',
      lista: rfs.filter((rf) => rf.cursos.length === 0),
      Item: RfFila,
      grid: 'grid gap-3 md:grid-cols-2',
    },
  ].map((grupo) => ({ ...grupo, visibles: grupo.lista.filter(coincide).length }));
  const visibles = grupos.reduce((total, grupo) => total + grupo.visibles, 0);

  // En el orden de la matriz, no en el que se hizo clic.
  const elegidos = rfs.filter((rf) => codigos.includes(rf.codigo));
  const alternar = ({ codigo }: CursoRf) =>
    setCodigos((prev) => (prev.includes(codigo) ? prev.filter((otro) => otro !== codigo) : [...prev, codigo]));

  return (
    <div className="min-h-screen bg-background">
      <SEO url="/codelco" />
      <Header />

      <main className="pb-20" lang={locale === 'es' ? undefined : 'es'}>
        <PageHero
          title="Cursos RF Codelco: riesgos de fatalidad"
          subtitle="OTEC acreditada por Codelco"
          backgroundImage={HERO_IMG}
          // La foto tiene una pared celeste justo detrás del antetítulo: ahí el azul por defecto no contrasta.
          className="[&_.text-blue-400]:text-sky-200 [&_h1]:text-balance"
          breadcrumbs={[{ label: 'Cursos', href: '/cursos' }, { label: 'Cursos RF Codelco' }]}
        />

        <div className="container mx-auto px-8 md:px-14 lg:px-16">
          {/* Sello y párrafo de respuesta montados sobre el hero, como los sellos de la home. */}
          <section
            aria-label="Acreditación Codelco"
            className="relative z-20 -mt-12 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 gap-y-5 rounded-2xl bg-card p-5 shadow-xl sm:p-6 md:gap-x-10 md:p-8 xl:grid-cols-[auto_minmax(0,1fr)_auto] xl:gap-y-4"
          >
            <img
              src={SELLO_CODELCO.src}
              alt={SELLO_CODELCO.alt}
              width={SELLO_CODELCO.width}
              height={SELLO_CODELCO.height}
              className="h-24 w-auto md:row-span-2 md:h-40"
            />
            {/* En móvil los botones van antes del párrafo: si no, quedan bajo una pantalla de texto. */}
            <p data-respuesta="codelco" className="order-3 col-span-2 mb-0 text-left leading-relaxed text-foreground md:order-none md:col-span-1 md:text-lg">{RESPUESTA}</p>
            <ul className="flex flex-col gap-2 text-sm font-semibold text-foreground md:flex-row md:flex-wrap md:gap-x-6 xl:col-start-2">
              {['Para Codelco y empresas mandantes', 'Cotización por empresa'].map((item) => (
                <li key={item} className="inline-flex items-center gap-2">
                  <BadgeCheck className="h-5 w-5 shrink-0 text-insecap-cyan-ink" aria-hidden="true" /> {item}
                </li>
              ))}
            </ul>
            <div className="order-2 col-span-2 flex flex-col gap-3 sm:flex-row md:order-none xl:col-span-1 xl:col-start-3 xl:row-span-2 xl:row-start-1 xl:flex-col">
              <a href="#disponibles" className={btnPrimario}>
                Elegir cursos RF <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a href="#solicitar" className={btnSecundario}>Ir al formulario</a>
            </div>
          </section>

          <div className="mt-12 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10 xl:gap-14">
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div role="search">
                <label htmlFor="buscar-rf" className="mb-2 block text-sm font-semibold text-foreground">
                  Busca un RF
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <input
                    id="buscar-rf"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Ej.: RF 03, altura, sílice"
                    autoComplete="off"
                    className="h-12 w-full rounded-xl border border-border bg-card pl-12 pr-4 text-base text-foreground shadow-sm transition-shadow placeholder:text-muted-foreground focus-visible:border-insecap-blue focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-insecap-blue/20"
                  />
                </div>
                <p aria-live="polite" className="mb-0 mt-2 text-left text-sm text-muted-foreground">
                  {q && `${visibles} ${visibles === 1 ? 'RF coincide' : 'RF coinciden'} con “${query.trim()}”`}
                </p>
              </div>

              <nav aria-label="Grupos de cursos RF" className="mt-4">
                <ul className="grid grid-cols-2 gap-2 lg:grid-cols-1 lg:gap-1">
                  {grupos.map(({ id, atajo, Icon, visibles: total }) => (
                    <li key={id} hidden={total === 0}>
                      <a
                        href={`#${id}`}
                        className="group flex h-full min-h-11 items-center gap-3 rounded-xl border border-border bg-card px-3 py-2 text-sm transition-colors hover:border-insecap-blue/40 hover:bg-insecap-blue/5 lg:border-transparent lg:bg-transparent"
                      >
                        <Icon className="hidden h-4 w-4 shrink-0 text-insecap-cyan-ink sm:block" aria-hidden="true" />
                        <span className="min-w-0 flex-1 font-medium leading-snug text-foreground group-hover:text-insecap-blue">{atajo}</span>
                        <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold tabular-nums text-muted-foreground">{total}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* En móvil lo reemplaza el botón que acompaña al listado. */}
              <div data-focus-light className="mt-6 hidden rounded-2xl bg-gradient-to-br from-insecap-blue to-[#233076] p-5 text-white shadow-lg lg:block">
                <div className="flex min-h-11 items-center justify-between">
                  <p className="mb-0 text-left font-bold">Tu solicitud</p>
                  {elegidos.length > 0 && (
                    <button type="button" onClick={() => setCodigos([])} className="min-h-11 text-sm font-semibold text-white/90 underline-offset-4 hover:underline">
                      Limpiar
                    </button>
                  )}
                </div>
                {elegidos.length > 0 ? (
                  <div className="max-h-[calc(100vh-34rem)] min-h-24 overflow-y-auto">
                    <ListaElegidos rfs={elegidos} onQuitar={alternar} />
                  </div>
                ) : (
                  <p className="mb-0 text-left text-sm leading-relaxed text-white/90">Agrega los RF que necesita tu equipo y solicítalos juntos.</p>
                )}
                <a href="#solicitar" className="mt-4 flex min-h-11 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-insecap-blue transition-colors hover:bg-white/90">
                  Solicitar cotización <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </aside>

            <div className="mt-10 space-y-14 lg:mt-0">
              {isPending && (
                <div aria-busy="true" aria-label="Cargando los cursos RF" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {Array.from({ length: 6 }, (_, i) => (
                    <div key={i} className="h-44 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />
                  ))}
                </div>
              )}

              {isError && rfs.length === 0 && (
                <p className="rounded-2xl border border-dashed border-border p-8 text-left text-muted-foreground">
                  No pudimos cargar el listado de cursos RF. Escríbenos en el formulario el RF que necesitas y te respondemos.
                </p>
              )}

              {grupos.map(({ id, titulo, texto, Icon, lista, Item, grid, visibles: total }) => (
                <section key={id} id={id} aria-labelledby={`titulo-${id}`} hidden={total === 0} className="scroll-mt-28">
                  <div className="mb-5 border-b border-border pb-4">
                    <h2 id={`titulo-${id}`} className="flex items-center gap-3 text-xl font-bold text-foreground sm:text-2xl">
                      <Icon className="h-6 w-6 shrink-0 text-insecap-cyan-ink" aria-hidden="true" />
                      {titulo}
                    </h2>
                    <p className="mb-0 mt-2 text-left text-muted-foreground">{texto}</p>
                  </div>
                  <ul className={grid}>
                    {lista.map((rf) => (
                      <li key={rf.codigo} hidden={!coincide(rf)}>
                        <Item rf={rf} elegido={codigos.includes(rf.codigo)} onAlternar={alternar} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}

              {q && rfs.length > 0 && visibles === 0 && (
                <div className="max-w-xl rounded-2xl border border-dashed border-border p-8">
                  <p className="mb-0 text-left font-semibold text-foreground">No encontramos un RF con “{query.trim()}”.</p>
                  <p className="mb-0 mt-2 text-left text-sm text-muted-foreground">
                    Prueba con el número o el nombre del riesgo, o escríbenos en el formulario lo que necesitas.
                  </p>
                  <Button variant="outline" className="mt-4 rounded-full" onClick={() => setQuery('')}>
                    Ver todos los RF
                  </Button>
                </div>
              )}

              <p aria-live="polite" className="sr-only">{elegidos.length > 0 && `${elegidos.length} RF en tu solicitud`}</p>
              {/* Sticky, no fixed: acompaña al listado y desaparece al llegar al formulario. El margen
                  derecho deja libre a Capin y a «volver arriba». */}
              {elegidos.length > 0 && (
                <div className="sticky bottom-6 z-30 mr-[4.5rem] lg:hidden">
                  <a href="#solicitar" className={`${btnPrimario} w-full !px-4 shadow-xl sm:w-auto sm:!px-7`}>
                    Solicitar {elegidos.length} RF <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Formulario: mismo panel índigo del cierre de /cursos, con Capín asomado. */}
          <section
            id="solicitar"
            aria-labelledby="titulo-solicitar"
            data-focus-light
            className="relative mt-20 scroll-mt-28 overflow-hidden rounded-3xl bg-gradient-to-br from-insecap-blue to-[#233076] p-6 text-white shadow-lg md:p-10 lg:p-12"
          >
            <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
              <div className="lg:pb-72">
                <h2 id="titulo-solicitar" className="text-2xl font-bold sm:text-3xl">
                  Solicita tu curso RF
                </h2>
                <span aria-hidden="true" className="mt-3 block h-1 w-16 rounded-full bg-insecap-cyan" />
                <p className="mb-0 mt-5 text-left leading-relaxed text-white/90">
                  Cuéntanos qué RF necesita tu equipo y te enviamos la cotización para tu empresa.
                </p>

                <div className="mt-6">
                  {elegidos.length > 0 ? (
                    <>
                      <p className="mb-2 text-left text-sm font-semibold">Vas a solicitar</p>
                      <div className="max-h-72 overflow-y-auto">
                        <ListaElegidos rfs={elegidos} onQuitar={alternar} />
                      </div>
                    </>
                  ) : (
                    <p className="mb-0 rounded-xl bg-white/10 px-4 py-3 text-left text-sm leading-relaxed">
                      Aún no agregas ningún RF.{' '}
                      <a href="#disponibles" className="font-semibold underline underline-offset-4">Elígelos en el listado</a>
                      {' '}o escríbelos en «Curso de interés».
                    </p>
                  )}
                </div>

                {/* En móvil el formulario va primero; los teléfonos ya están en el pie. */}
                <ul className="mt-6 hidden space-y-1 text-sm font-semibold lg:block">
                  {sedes.map((sede) => (
                    <li key={sede.slug}>
                      <a href={`tel:${sede.telefonoE164}`} className="inline-flex min-h-11 items-center gap-3 hover:underline">
                        <Phone className="h-5 w-5 shrink-0 text-insecap-cyan" aria-hidden="true" />
                        <span><span className="font-normal text-white/80">{sede.ciudad}</span> {sede.telefono}</span>
                      </a>
                    </li>
                  ))}
                  <li>
                    <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex min-h-11 items-center gap-3 hover:underline">
                      <Mail className="h-5 w-5 shrink-0 text-insecap-cyan" aria-hidden="true" />
                      {CONTACT_EMAIL}
                    </a>
                  </li>
                </ul>
              </div>

              <div data-focus-dark className="rounded-2xl bg-card p-6 text-foreground shadow-xl md:p-8">
                <Suspense fallback={null}>
                  <OpenCourseRequestForm fixedTipoContactado="2" cursoInteres={interesDe(elegidos)} />
                </Suspense>
              </div>
            </div>

            <img
              src="/images/capin/capin-saludo-320.webp"
              alt=""
              width={320}
              height={569}
              loading="lazy"
              decoding="async"
              className="pointer-events-none absolute -bottom-16 left-12 hidden h-auto w-44 drop-shadow-2xl lg:block"
            />
          </section>
        </div>
      </main>

      <Footer showContact={false} />
    </div>
  );
};

export default CursosCodelco;
