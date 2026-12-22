import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Mail } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHero from '@/components/PageHero';
import SEO from '@/components/SEO';
import { useQuery } from '@tanstack/react-query';
import { SELLO_CODELCO, type CursoRf } from '@/data/codelco-rf';
import { codelcoRfQuery } from '@/lib/queries';
import { getCasaMatriz, sedes } from '@/data/sedes';
import { listarNombres } from '@/data/cursos-seo';
import { useLocalizedPath } from '@/hooks/use-localized-path';

const OpenCourseRequestForm = lazy(() => import('@/components/OpenCourseRequestForm'));

const ciudades = listarNombres(sedes.map((sede) => sede.ciudad));
const RESPUESTA = `INSECAP es una OTEC con casa matriz en ${getCasaMatriz().ciudad}, acreditada por Codelco para dictar los cursos de Riesgos de Fatalidad (RF) a Codelco y a sus empresas mandantes y contratistas, como RF 03 Maniobras de izaje y RF 11 Espacios confinados, con sedes en ${ciudades}.`;

const interesDe = (rf: CursoRf) => `${rf.codigo} ${rf.nombre} (estándar Codelco)`;

/** /codelco: catálogo de cursos RF con el sello de acreditación y el formulario para solicitarlos. */
const CursosCodelco = () => {
  const { localizedPath, locale } = useLocalizedPath();
  const [interes, setInteres] = useState('Curso RF Codelco: ');
  const { data: rfs = [], isError } = useQuery(codelcoRfQuery());

  const solicitar = (rf: CursoRf) => {
    setInteres(interesDe(rf));
    document.getElementById('solicitar')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO url="/codelco" />
      <Header />

      <main className="pb-16" lang={locale === 'es' ? undefined : 'es'}>
        <PageHero
          title="Cursos RF Codelco: riesgos de fatalidad"
          subtitle="OTEC acreditada por Codelco"
          breadcrumbs={[{ label: 'Cursos', href: '/cursos' }, { label: 'Cursos RF Codelco' }]}
        />

        <div className="container mx-auto mt-12 space-y-14 px-8 md:px-14 lg:px-16">
          <section aria-label="Acreditación Codelco" className="flex flex-col items-center gap-8 rounded-2xl border border-border bg-card p-6 md:flex-row md:p-10">
            <img src={SELLO_CODELCO.src} alt={SELLO_CODELCO.alt} width={SELLO_CODELCO.width} height={SELLO_CODELCO.height} className="h-36 w-auto shrink-0 md:h-44" />
            <div>
              <p data-respuesta="codelco" className="text-left text-lg leading-relaxed text-foreground">{RESPUESTA}</p>
              <ul className="mt-4 flex flex-wrap gap-2 text-sm font-semibold text-insecap-blue">
                {['Para Codelco y empresas mandantes', 'Cotización por empresa'].map((item) => (
                  <li key={item} className="inline-flex items-center gap-1.5 rounded-full bg-insecap-blue/10 px-3 py-1">
                    <BadgeCheck className="h-4 w-4" aria-hidden="true" /> {item}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section>
            <h2 className="mb-2 text-2xl font-bold text-foreground">Cursos RF que dictamos</h2>
            <p className="mb-6 text-muted-foreground">Los riesgos de fatalidad de la matriz Codelco. Elige el RF y te enviamos la cotización para tu empresa.</p>
            {isError && rfs.length === 0 && (
              <p className="rounded-xl border border-border bg-card p-5 text-muted-foreground">
                No pudimos cargar el listado de cursos RF. Escríbenos en el formulario el RF que necesitas y te respondemos.
              </p>
            )}
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rfs.map((rf) => (
                <li key={rf.codigo} className="flex flex-col rounded-xl border border-border bg-card p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-insecap-blue px-2.5 py-1 text-sm font-bold text-white">{rf.codigo}</span>
                    {rf.cursos.length === 0 && (
                      <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">A solicitud</span>
                    )}
                  </div>
                  <h3 className="mt-3 font-bold text-foreground">{rf.nombre}</h3>
                  {rf.cursos.length > 0 ? (
                    <ul className="mt-2 space-y-1 text-left text-sm text-muted-foreground">
                      {rf.cursos.map((curso) => <li key={curso}>{curso}</li>)}
                    </ul>
                  ) : (
                    <p className="mt-2 text-left text-sm text-muted-foreground">Solicítalo y lo coordinamos para tu empresa.</p>
                  )}
                  <div className="mt-auto flex flex-wrap items-center gap-4 pt-4">
                    <button type="button" onClick={() => solicitar(rf)} className="inline-flex items-center gap-1.5 rounded-lg bg-insecap-blue px-3 py-2 text-sm font-semibold text-white hover:bg-insecap-blue/90">
                      <Mail className="h-4 w-4" aria-hidden="true" /> Solicitar {rf.codigo}
                    </button>
                    {rf.ficha && (
                      <Link to={localizedPath(`/cursos/${rf.ficha.slug}`)} className="inline-flex items-center gap-1 text-sm font-semibold text-insecap-blue hover:underline">
                        Ficha de {rf.ficha.titulo} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section id="solicitar" className="scroll-mt-28 mx-auto max-w-2xl">
            <h2 className="mb-2 text-2xl font-bold text-foreground">Solicita tu curso RF</h2>
            <p className="mb-6 text-muted-foreground">
              ¿No está el RF que buscas? Escríbelo en «Curso de interés» y lo coordinamos para tu empresa.
            </p>
            <div className="rounded-2xl bg-card p-6 shadow-xl md:p-10">
              <Suspense fallback={null}>
                <OpenCourseRequestForm fixedTipoContactado="2" cursoInteres={interes} />
              </Suspense>
            </div>
          </section>
        </div>
      </main>

      <Footer showContact={false} />
    </div>
  );
};

export default CursosCodelco;
