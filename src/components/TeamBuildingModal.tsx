import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import * as Dialog from '@radix-ui/react-dialog';
import { MotionConfig, motion, type Variants } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import VideoLoop from '@/components/team-building/VideoLoop';
import { TB_EQUIPOS, TB_VIDEO_JUEGO } from '@/data/team-building-2026';
import { useLocalizedPath } from '@/hooks/use-localized-path';
import { recordarModalTb } from '@/lib/team-building-modal';

/**
 * Modal de entrada de diciembre: "Vive el Team Building de INSECAP". Lo monta TeamBuildingModalGate
 * (AppShell) solo cuando corresponde (src/lib/team-building-modal.ts). Al cerrarlo o al entrar a la
 * página se recuerda en el navegador y no vuelve a salir.
 *
 * Web: modal ancho en dos columnas (video | texto). Celular: hoja que sube desde abajo, casi a
 * pantalla completa. Las animaciones respetan prefers-reduced-motion (MotionConfig "user").
 */

const SALIDA = [0.16, 1, 0.3, 1] as const; // ease-out-expo

const cascada: Variants = {
  oculto: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.35 } },
};
const subir: Variants = {
  oculto: { opacity: 0, y: 24, filter: 'blur(6px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: SALIDA } },
};
const palabra: Variants = {
  oculto: { y: '110%', rotate: 4 },
  visible: (i: number) => ({ y: '0%', rotate: 0, transition: { duration: 0.9, ease: SALIDA, delay: 0.25 + i * 0.12 } }),
};

/** Puntos de los colores de los equipos que flotan sobre el video (posiciones fijas: render estable). */
const PUNTOS = [
  { x: '12%', y: '22%', t: 9, d: 0 },
  { x: '78%', y: '16%', t: 11, d: 1.2 },
  { x: '64%', y: '58%', t: 10, d: 0.6 },
  { x: '28%', y: '64%', t: 12, d: 1.8 },
  { x: '88%', y: '72%', t: 9.5, d: 0.9 },
];

const TeamBuildingModal = () => {
  const { t } = useTranslation();
  const { localizedPath } = useLocalizedPath();
  const [abierto, setAbierto] = useState(true);
  const [movil, setMovil] = useState(() => window.matchMedia('(max-width: 767px)').matches);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const cambiar = () => setMovil(mq.matches);
    mq.addEventListener('change', cambiar);
    return () => mq.removeEventListener('change', cambiar);
  }, []);

  const cerrar = (valor: boolean) => {
    setAbierto(valor);
    if (!valor) recordarModalTb();
  };

  const entrada = movil
    ? { initial: { y: '100%' }, animate: { y: '0%' }, transition: { type: 'spring' as const, stiffness: 260, damping: 32, mass: 0.9 } }
    : { initial: { opacity: 0, y: 60, scale: 0.92 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: { duration: 0.8, ease: SALIDA } };

  return (
    <MotionConfig reducedMotion="user">
      <Dialog.Root open={abierto} onOpenChange={cerrar}>
        <Dialog.Portal>
          <Dialog.Overlay asChild>
            <motion.div
              className="fixed inset-0 z-[60] bg-[#0A1030]/75 backdrop-blur-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            />
          </Dialog.Overlay>
          {/* El contenido mide lo mismo que la tarjeta: un clic fuera de ella cierra el modal. */}
          <Dialog.Content className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[61] mx-auto max-w-[24rem] focus:outline-none md:inset-auto md:mx-0 md:max-w-none md:left-1/2 md:top-1/2 md:w-[min(92vw,62rem)] md:-translate-x-1/2 md:-translate-y-1/2">
            <motion.div
              {...entrada}
              className="relative flex max-h-[86svh] w-full flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_40px_140px_-30px_rgba(10,16,48,0.8)] md:grid md:max-h-[86svh] md:grid-cols-[1.15fr_1fr] md:rounded-[32px]"
            >

              {/* Video */}
              <div className="relative h-[24svh] min-h-[10.5rem] shrink-0 overflow-hidden bg-[#0A1030] md:h-auto md:min-h-[34rem]">
                <motion.div
                  className="absolute inset-0"
                  initial={{ scale: 1.25 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.6, ease: SALIDA }}
                >
                  <VideoLoop video={TB_VIDEO_JUEGO} hd={false} inmediato className="absolute inset-0" />
                </motion.div>
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0A1030]/90 via-[#0A1030]/10 to-[#0A1030]/30" />

                {PUNTOS.map((punto, i) => (
                  <motion.span
                    key={i}
                    aria-hidden="true"
                    className="absolute h-3 w-3 rounded-full shadow-[0_0_18px_rgba(255,255,255,0.6)] md:h-3.5 md:w-3.5"
                    style={{ left: punto.x, top: punto.y, backgroundColor: TB_EQUIPOS[i].franja }}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: [0, 1, 1, 0.8, 1], scale: 1, y: [0, -18, 6, -10, 0], x: [0, 8, -6, 4, 0] }}
                    transition={{
                      opacity: { duration: 0.6, delay: 0.8 + punto.d * 0.3 },
                      scale: { duration: 0.6, delay: 0.8 + punto.d * 0.3, ease: SALIDA },
                      y: { duration: punto.t, repeat: Infinity, ease: 'easeInOut', delay: punto.d },
                      x: { duration: punto.t * 1.3, repeat: Infinity, ease: 'easeInOut', delay: punto.d },
                    }}
                  />
                ))}

                <motion.span
                  className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold md:px-3.5 md:py-1.5 md:text-xs uppercase tracking-[0.12em] text-[#0D1C3F] md:left-6 md:top-6"
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.5, ease: SALIDA }}
                >
                  {t('teamBuilding.modal.badge')}
                </motion.span>

                <p aria-hidden="true" className="absolute bottom-3 left-4 right-4 text-[clamp(1.9rem,8.5vw,4.75rem)] font-bold leading-[0.9] tracking-[-0.035em] text-white [text-shadow:0_4px_28px_rgba(0,0,0,0.5)] md:bottom-8 md:left-8">
                  {['Creciendo', 'Juntos'].map((w, i) => (
                    <span key={w} className="block overflow-hidden pb-[0.06em]">
                      <motion.span className="block" custom={i} variants={palabra} initial="oculto" animate="visible">
                        {w}
                      </motion.span>
                    </span>
                  ))}
                </p>

                <Dialog.Close
                  aria-label={t('teamBuilding.modal.close')}
                  className="absolute right-3 top-3 z-20 grid h-10 w-10 md:h-11 md:w-11 place-items-center rounded-full bg-white/90 text-[#0D1C3F] backdrop-blur transition-[transform,background-color] hover:rotate-90 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:right-5"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </Dialog.Close>
              </div>

              {/* Texto */}
              <div className="relative flex min-h-0 flex-col overflow-y-auto">
                <div aria-hidden="true" className="flex h-2 shrink-0">
                  {TB_EQUIPOS.map((equipo, i) => (
                    <motion.span
                      key={equipo.pais}
                      className="flex-1 origin-left"
                      style={{ backgroundColor: equipo.franja }}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.5, delay: 0.45 + i * 0.08, ease: SALIDA }}
                    />
                  ))}
                </div>
                <motion.div
                  variants={cascada}
                  initial="oculto"
                  animate="visible"
                  className="flex flex-1 flex-col justify-center px-5 pb-4 pt-4 md:px-10 md:py-12"
                >
                  <motion.p variants={subir} className="!text-left text-sm font-semibold text-[#00778F]">
                    Team Building 2026 · Concepción
                  </motion.p>
                  <motion.div variants={subir}>
                    <Dialog.Title className="mt-1.5 text-[clamp(1.4rem,5.6vw,2.9rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[#0D1C3F] [text-wrap:balance]">
                      {t('teamBuilding.modal.title')}
                    </Dialog.Title>
                  </motion.div>
                  <motion.div variants={subir}>
                    <Dialog.Description className="mt-2 !text-left text-sm leading-relaxed text-[#0D1C3F]/80 md:mt-4 md:text-lg">
                      {t('teamBuilding.modal.text')}
                    </Dialog.Description>
                  </motion.div>
                  <motion.div variants={subir} className="mt-4 flex items-center gap-2 md:mt-7 md:gap-3">
                    <Link
                      to={localizedPath('/team-building-2026')}
                      onClick={() => cerrar(false)}
                      className="group relative inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full bg-[#485CC7] px-4 py-3 min-[380px]:px-5 md:gap-3 text-sm font-semibold md:px-8 md:py-4 md:text-base text-white shadow-[0_14px_30px_-12px_rgba(72,92,199,0.8)] transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-[#3547B1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#485CC7]"
                    >
                      {/* Brillo que recorre el botón cada pocos segundos */}
                      <motion.span
                        aria-hidden="true"
                        className="absolute inset-y-0 -left-1/3 w-1/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/40 to-transparent"
                        animate={{ x: ['0%', '420%'] }}
                        transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 2.4, ease: 'easeInOut', delay: 1.4 }}
                      />
                      <span className="relative">{t('teamBuilding.modal.cta')}</span>
                      <ArrowRight className="relative h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </Link>
                    <Dialog.Close className="whitespace-nowrap rounded-full px-2.5 py-3 text-sm font-semibold md:px-5 md:text-base text-[#0D1C3F]/75 transition-colors hover:bg-[#0D1C3F]/5 hover:text-[#0D1C3F]">
                      {t('teamBuilding.modal.later')}
                    </Dialog.Close>
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </MotionConfig>
  );
};

export default TeamBuildingModal;
