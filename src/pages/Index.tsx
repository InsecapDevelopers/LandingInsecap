import { lazy, Suspense } from 'react';
import Header from '@/components/Header';
import SEO from '@/components/SEO';
import VideoHero from '@/components/VideoHero';
import Hero from '@/components/Hero';
import AccreditationsStrip from '@/components/AccreditationsStrip';
import Accreditations from '@/components/Accreditations';
import ContactCTA from '@/components/ContactCTA';
import Footer from '@/components/Footer';
import MeetUs from '@/components/MeetUs';
import Catalog from '@/components/Catalog';
import OurClients from '@/components/OurClients';
import NumberTickerDemo from '@/components/Statistics';
import NewsSlider from '@/components/NewsSlider';
import InnovationSection from '@/components/InnovationSection';
import SimulatorBanner from '@/components/SimulatorBanner';
import OpenCourseOffer from '@/components/OpenCourseOffer';
import WaveDivider from '@/components/WaveDivider';
import SapMineralsBanner from '@/components/SapMineralsBanner';
import CodelcoBanner from '@/components/CodelcoBanner';
import TeamBuildingTeaser from '@/components/TeamBuildingTeaser';
import { isOpenCourseOfferEnabled, isSimulatorsEnabled } from '@/lib/featureFlags';

// Swiper (DuaSection) va en su propio chunk, fuera de la carga inicial (Fase 6). El prerender lo
// incluye completo en el HTML; en el cliente esa sección hidrata cuando llega el chunk.
const DuaSection = lazy(() => import('@/components/DuaSection'));
// Cursos Destacados arrastra el catálogo (src/data/cursos*.json, ~200 KB): en su chunk, bajo el pliegue.
const FeaturedCourses = lazy(() => import('@/components/FeaturedCourses'));

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Title y description de seo.pages.inicio (translations.ts); canonical /<locale>. */}
      <SEO url="/" />
      <Header />
      <main>
        <VideoHero />
        {/* Fondo unificado: hero → acreditaciones → noticias fluyen sobre un mismo gradiente */}
        <div className="relative overflow-hidden bg-gradient-to-b from-[hsl(210,20%,98%)] via-white to-gray-50">
          {/* Acceso a la página de campaña del Team Building 2026 (el video carga al entrar en pantalla). */}
          <TeamBuildingTeaser />
          <Hero />
          <AccreditationsStrip />
          <CodelcoBanner />
          {/* Especialidad prioritaria: bajo los sellos Codelco/CCM, antes de la oferta mensual */}
          <SapMineralsBanner />
          {isOpenCourseOfferEnabled && (
            <>
              {/* -mb-px evita la costura de 1px entre la onda y la sección */}
              <WaveDivider className="-mb-px" />
              <OpenCourseOffer />
            </>
          )}
          <NewsSlider />
        </div>
        <Catalog />
        {isSimulatorsEnabled && <SimulatorBanner />}
        <OurClients />
        <InnovationSection />
        <NumberTickerDemo />
        <Suspense fallback={null}>
          <DuaSection />
        </Suspense>
        <Suspense fallback={null}>
          <FeaturedCourses />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};

export default Index;
