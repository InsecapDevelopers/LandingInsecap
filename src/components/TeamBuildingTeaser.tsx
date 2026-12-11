import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import VideoLoop from '@/components/team-building/VideoLoop';
import { TB_EQUIPOS, TB_VIDEO_JUEGO } from '@/data/team-building-2026';
import { useLocalizedPath } from '@/hooks/use-localized-path';

/**
 * Acceso a /team-building-2026 desde la home: el lema "Creciendo Juntos" con el video del evento adentro
 * (capa blanca con mix-blend-mode: screen). El video se pide solo al entrar en pantalla (VideoLoop),
 * así no suma peso a la carga inicial de la home.
 */
const TeamBuildingTeaser = () => {
  const { t } = useTranslation();
  const { localizedPath } = useLocalizedPath();

  return (
    <section aria-labelledby="home-team-building" className="relative overflow-hidden bg-white">
      <div aria-hidden="true" className="flex h-2">
        {TB_EQUIPOS.map((equipo) => (
          <span key={equipo.pais} className="flex-1" style={{ backgroundColor: equipo.franja }} />
        ))}
      </div>
      <div className="container mx-auto grid items-center gap-10 px-8 py-16 md:px-16 lg:grid-cols-12 lg:gap-12 lg:px-20 lg:py-20">
        <Link
          to={localizedPath('/team-building-2026')}
          tabIndex={-1}
          aria-hidden="true"
          className="group relative block overflow-hidden lg:col-span-7"
        >
          <div className="relative aspect-[16/8]">
            {/* Sin HD: en la home el video queda cerca del primer pliegue y 1,3 MB romperían el presupuesto móvil (1,5 MB). */}
            <VideoLoop video={TB_VIDEO_JUEGO} hd={false} className="absolute inset-0 transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 grid place-items-center bg-white mix-blend-screen">
              <span className="text-center text-[12.5vw] font-bold leading-[0.86] tracking-[-0.04em] text-black lg:text-[7.4vw]">
                <span className="block">Creciendo</span>
                <span className="block">Juntos</span>
              </span>
            </div>
          </div>
        </Link>
        <div className="lg:col-span-5">
          <p className="text-base font-semibold text-[#00778F]">{t('teamBuilding.kicker')}</p>
          <h2 id="home-team-building" className="mt-3 text-[clamp(2rem,4vw,3.25rem)] font-bold leading-[1.02] tracking-[-0.02em] text-[#0D1C3F] [text-wrap:balance]">
            {t('teamBuilding.title')}
          </h2>
          <p className="mt-4 !text-left text-lg leading-relaxed text-[#0D1C3F]/80">{t('teamBuilding.text')}</p>
          <Link
            to={localizedPath('/team-building-2026')}
            className="group mt-8 inline-flex items-center gap-3 rounded-full bg-[#485CC7] px-7 py-3.5 text-base font-semibold text-white transition-colors hover:bg-[#3547B1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#485CC7]"
          >
            {t('teamBuilding.cta')}
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default TeamBuildingTeaser;
