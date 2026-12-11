// Modal de entrada "Vive el Team Building de INSECAP": solo en diciembre de 2026 (hora de Chile),
// una vez por navegador y nunca a bots ni a Lighthouse. Todo se decide en el cliente (useEffect),
// así el HTML prerenderizado no cambia. `?tb-modal=1` lo fuerza para revisarlo.

const DESDE = Date.parse('2026-12-01T00:00:00-03:00');
const HASTA = Date.parse('2027-01-01T00:00:00-03:00');
export const CLAVE_MODAL_TB = 'insecap-tb2026-modal';

const BOTS = /bot|crawl|spider|slurp|lighthouse|pagespeed|headless|preview|gptbot|claudebot|perplexity|inspectiontool/i;

/** ¿Corresponde mostrar el modal al entrar por `pathname`? Solo llamar en el cliente. */
export const debeMostrarModalTb = (pathname: string, search: string): boolean => {
  if (new URLSearchParams(search).get('tb-modal') === '1') return true;
  const ahora = Date.now();
  if (ahora < DESDE || ahora >= HASTA) return false;
  if (navigator.webdriver || BOTS.test(navigator.userAgent)) return false;
  // Ni en la propia página del Team Building ni en el kiosco de /forede.
  if (/^\/[a-z]{2}\/(team-building-2026|forede)\/?$/.test(pathname)) return false;
  try {
    return !localStorage.getItem(CLAVE_MODAL_TB);
  } catch {
    return false; // sin almacenamiento no se puede recordar el cierre: mejor no insistir
  }
};

export const recordarModalTb = () => {
  try {
    localStorage.setItem(CLAVE_MODAL_TB, '1');
  } catch {
    /* modo privado: puede volver a salir en la próxima visita */
  }
};
