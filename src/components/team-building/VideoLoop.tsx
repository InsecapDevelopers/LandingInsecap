import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { TbVideo } from '@/data/team-building-2026';

/**
 * Fuente según la pantalla: HD de Spaces (1080p escritorio, 720p móvil; `hd={720}` fija 720p para
 * cajas medianas) o el loop local si hay ahorro de datos.
 */
const elegirFuente = (video: TbVideo, hd: boolean | 720): string => {
  if (!hd) return video.src;
  const conexion = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conexion?.saveData) return video.src;
  if (hd === 720) return video.hd[720];
  return window.matchMedia('(min-width: 1024px)').matches ? video.hd[1080] : video.hd[720];
};

/**
 * Loop de video decorativo (sin audio). El HTML prerenderizado trae solo el póster: el video se pide
 * cuando entra en pantalla (o de inmediato con `inmediato`) y se pausa al salir. Primero intenta la
 * versión HD de Spaces (salvo `hd={false}`); si falla (o no está subida), cae al loop liviano local. Con
 * prefers-reduced-motion queda el póster quieto.
 */
const VideoLoop = ({ video, className = '', inmediato = false, hd = true }: { video: TbVideo; className?: string; inmediato?: boolean; hd?: boolean | 720 }) => {
  const ref = useRef<HTMLVideoElement>(null);
  const reducir = useReducedMotion();
  const [src, setSrc] = useState<string | undefined>(undefined);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducir) return;
    // React no refleja `muted` al hidratar: sin esto el navegador bloquea el autoplay.
    el.muted = true;
    const cargar = () => setSrc((actual) => actual ?? elegirFuente(video, hd));
    if (inmediato) cargar();
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          cargar();
          void el.play().catch(() => undefined);
        } else {
          el.pause();
        }
      },
      { rootMargin: '200px' },
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, [reducir, inmediato, video, hd]);

  return (
    <video
      ref={ref}
      src={src}
      onError={() => setSrc((actual) => (actual && actual !== video.src ? video.src : actual))}
      poster={video.poster}
      width={video.ancho}
      height={video.alto}
      muted
      loop
      playsInline
      autoPlay
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      className={`h-full w-full object-cover ${className}`}
    />
  );
};

export default VideoLoop;
