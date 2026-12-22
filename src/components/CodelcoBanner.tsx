import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLocalizedPath } from '@/hooks/use-localized-path';
import { SELLO_CODELCO } from '@/data/codelco-rf';

/** Banda de la home bajo los sellos: lleva a /codelco (cursos RF). */
const CodelcoBanner = () => {
  const { localizedPath, locale } = useLocalizedPath();
  const t = {
    es: { title: 'OTEC acreditada por Codelco', body: 'Cursos RF de riesgos de fatalidad para Codelco y empresas mandantes.', cta: 'Ver cursos RF Codelco' },
    en: { title: 'Codelco-accredited OTEC', body: 'RF fatality-risk courses for Codelco and its contractors.', cta: 'See Codelco RF courses' },
    pt: { title: 'OTEC acreditada pela Codelco', body: 'Cursos RF de riscos de fatalidade para a Codelco e contratadas.', cta: 'Ver cursos RF Codelco' },
  }[locale];

  return (
    <div className="container mx-auto mb-10 px-8 md:px-14 lg:px-16">
      <Link
        to={localizedPath('/codelco')}
        className="group flex flex-col items-center gap-5 rounded-2xl border border-insecap-blue/20 bg-white p-6 shadow-md transition-colors hover:border-insecap-blue sm:flex-row md:px-10"
      >
        <img src={SELLO_CODELCO.src} alt={SELLO_CODELCO.alt} width={SELLO_CODELCO.width} height={SELLO_CODELCO.height} loading="lazy" className="h-20 w-auto shrink-0" />
        <span className="flex-1 text-center sm:text-left">
          <span className="block text-lg font-bold text-foreground">{t.title}</span>
          <span className="text-muted-foreground">{t.body}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-insecap-blue px-4 py-2.5 font-semibold text-white group-hover:bg-insecap-blue/90">
          {t.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </Link>
    </div>
  );
};

export default CodelcoBanner;
