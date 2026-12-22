import Header from '@/components/Header';
import SEO from '@/components/SEO';
import Footer from '@/components/Footer';
import PageHero from '@/components/PageHero';
import OpenCourseRequestForm from '@/components/OpenCourseRequestForm';
import { useLocalizedPath } from '@/hooks/use-localized-path';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getSessionCity } from '@/lib/openCourses';
import { openCoursesQuery } from '@/lib/queries';

const OpenCourseForm = () => {
  const { locale } = useLocalizedPath();
  // ?fecha=<id>&modalidad=<1|2> llegan desde el catálogo de cursos abiertos y preseleccionan la sesión.
  const [searchParams] = useSearchParams();
  const fechaId = searchParams.get('fecha') ?? undefined;
  const modalidad = searchParams.get('modalidad') === '2' ? '2' : '1';
  // Hay cursos que se dictan en más de una sede (el OS10 en Calama y Santiago): la ciudad
  // sale de la fecha elegida, no de una constante, o el formulario contradice al curso.
  const { data: cursos = [] } = useQuery(openCoursesQuery());
  const ciudad = getSessionCity(cursos, fechaId) ?? 'Calama';

  const content = {
    es: {
      title: 'Cursos Abiertos',
      subtitle: 'Inscríbete',
      breadcrumb: 'Cursos Abiertos',
    },
    en: {
      title: 'Open Courses',
      subtitle: 'Sign up',
      breadcrumb: 'Open Courses',
    },
    pt: {
      title: 'Cursos Abertos',
      subtitle: 'Inscreva-se',
      breadcrumb: 'Cursos Abertos',
    },
  }[locale];

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <SEO url="/formulario/cursos-abiertos" />

      <main>
        <PageHero
          title={content.title}
          subtitle={content.subtitle}
          breadcrumbs={[{ label: content.breadcrumb }]}
        />

        <section className="py-10 lg:py-14">
          <div className="container mx-auto px-8 md:px-14 lg:px-16">
            <div className="max-w-xl mx-auto rounded-2xl shadow-2xl bg-white p-8">
              {/* defaultModalidad (no fixed): la oferta incluye presenciales y online */}
              <OpenCourseRequestForm
                fixedCiudadNombre={ciudad}
                fixedTipoContactado="1"
                defaultModalidad={modalidad}
                preselectedCalendarizacionId={fechaId}
              />
            </div>
          </div>
        </section>
      </main>

      <Footer showContact={false} />
    </div>
  );
};

export default OpenCourseForm;
