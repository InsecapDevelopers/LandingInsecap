import { useEffect, useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import { TB_VIAJE, type TbFoto } from '@/data/team-building-2026';
import { useLocalizedPath } from '@/hooks/use-localized-path';
import { localImage } from '@/lib/images';
import { construirCerros, construirDomo, construirPasto } from './escena-domo';
import './viaje-timeline.css';

/*
 * "Del aula al aire libre" → "Destino: un domo en Concepción" (portado de timeline-domo-concepcion.html).
 * Escritorio: la sección queda fija y el scroll vertical mueve la pista en horizontal; al final el fondo
 * claro cambia a la escena del domo con un clip-path circular. Móvil/tablet: timeline vertical con riel.
 * El texto está completo en el HTML del prerender; el JS solo mueve, mide y arma la escena decorativa.
 */

/** Misma consulta que el bloque vertical de viaje-timeline.css. */
const VERTICAL = '(max-width: 860px), (max-aspect-ratio: 4/5)';

const INTRO = 'Del aula al aire libre';
const DESTINO = 'Destino: un domo en Concepción';
const PARADAS = TB_VIAJE.slice(0, 4);
const ULTIMA = TB_VIAJE[4];
const TOTAL = String(TB_VIAJE.length).padStart(2, '0');

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (x: number) => x * x * (3 - 2 * x);

const Foto = ({ foto, sizes }: { foto: TbFoto; sizes: string }) => (
  <img {...localImage(foto.base, foto.anchos, sizes)} width={foto.ancho} height={foto.alto} alt={foto.alt} loading="lazy" decoding="async" />
);

/** Partículas de luz en canvas: solo corren mientras la escena se ve. */
const crearParticulas = (cv: HTMLCanvasElement, reduce: boolean) => {
  const ctx = cv.getContext('2d');
  let W = 0;
  let H = 0;
  let P: { x: number; y: number; r: number; vx: number; vy: number; a: number; p: number }[] = [];
  let running = false;
  let active = false;
  let raf = 0;
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth;
    H = cv.clientHeight;
    cv.width = W * d;
    cv.height = H * d;
    ctx?.setTransform(d, 0, 0, d, 0, 0);
    P = Array.from({ length: Math.round(Math.min(70, W / 22)) }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.6 + Math.random() * 2.2,
      vx: (Math.random() - 0.3) * 0.25,
      vy: -0.1 - Math.random() * 0.3,
      a: 0.2 + Math.random() * 0.6,
      p: Math.random() * 6.28,
    }));
  };
  const draw = () => {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    for (const q of P) {
      q.x += q.vx + Math.sin((q.p += 0.012)) * 0.2;
      q.y += q.vy;
      if (q.y < -10) {
        q.y = H + 10;
        q.x = Math.random() * W;
      }
      if (q.x > W + 10) q.x = -10;
      const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r * 4);
      g.addColorStop(0, `rgba(255,250,220,${q.a})`);
      g.addColorStop(1, 'rgba(255,250,220,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(q.x, q.y, q.r * 4, 0, 6.283);
      ctx.fill();
    }
    if (active && !reduce) raf = requestAnimationFrame(draw);
    else running = false;
  };
  return {
    size,
    set(on: boolean) {
      active = on;
      if (on && !running) {
        running = true;
        draw();
      }
    },
    stop() {
      active = false;
      cancelAnimationFrame(raf);
    },
  };
};

const ViajeTimeline = () => {
  const { localizedPath } = useLocalizedPath();
  // useId trae ":" que rompen url(#…): se dejan solo letras y números.
  const id = `tl${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  const secRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const finalRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const mockRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGSVGElement>(null);
  const baseRef = useRef<SVGPathElement>(null);
  const progRef = useRef<SVGPathElement>(null);
  const dotsRef = useRef<SVGGElement>(null);
  const domeRef = useRef<SVGSVGElement>(null);
  const hillsRef = useRef<SVGSVGElement>(null);
  const grassRef = useRef<SVGSVGElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hudNRef = useRef<HTMLElement>(null);
  const hudLRef = useRef<HTMLSpanElement>(null);
  const hudBarRef = useRef<HTMLElement>(null);
  const hintRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const sec = secRef.current;
    const track = trackRef.current;
    const scene = sceneRef.current;
    const final = finalRef.current;
    const headline = headlineRef.current;
    const mainCard = cardRef.current;
    const mock = mockRef.current;
    const lineSvg = lineRef.current;
    const base = baseRef.current;
    const prog = progRef.current;
    const dotsG = dotsRef.current;
    if (!sec || !track || !scene || !final || !headline || !mainCard || !mock || !lineSvg || !base || !prog || !dotsG) return;

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mqV = matchMedia(VERTICAL);

    // Escena decorativa: se arma una vez, en el cliente.
    const domo = construirDomo(id, reduce);
    if (domeRef.current) {
      domeRef.current.innerHTML = domo.html;
      domeRef.current.setAttribute('viewBox', domo.viewBox);
      domeRef.current.parentElement?.style.setProperty('--k', domo.k);
    }
    if (hillsRef.current) hillsRef.current.innerHTML = construirCerros(id);
    if (grassRef.current) grassRef.current.innerHTML = construirPasto();
    const particles = crearParticulas(canvasRef.current!, reduce);

    const stops = [...track.querySelectorAll<HTMLElement>('.stop')];
    const steps = [track.querySelector<HTMLElement>('.tl__intro')!, ...stops, final];
    const layers = [...scene.querySelectorAll<HTMLElement>('.layer[data-depth]')];

    let vw = 0;
    let vh = 0;
    let nav = 0;
    let dist = 0;
    let cur = 0;
    let target = 0;
    let raf = 0;
    let last = 0;
    let lenTable: [number, number][] = [];
    let L = 0;
    let dotEls: { x: number; dot: Element; halo: Element }[] = [];
    let centers: number[] = [];
    let mx = 0;
    let my = 0;
    let tNow = 0;
    let vertical = false;
    let lastIdx = -1;

    const rel = (el: Element) => {
      const r = el.getBoundingClientRect();
      const t = track.getBoundingClientRect();
      return { l: r.left - t.left, r: r.right - t.left, t: r.top - t.top, b: r.bottom - t.top, cx: (r.left + r.right) / 2 - t.left, cy: (r.top + r.bottom) / 2 - t.top };
    };

    const buildLine = () => {
      const W = track.offsetWidth;
      const H = track.offsetHeight;
      lineSvg.setAttribute('width', String(W));
      lineSvg.setAttribute('height', String(H));
      lineSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const pts: number[][] = [[0, H * 0.56]];
      const dots: number[][] = [];
      stops.forEach((s) => {
        const a = rel(s.querySelector('figure')!);
        pts.push([a.l + 24, a.cy], [a.r - 24, a.cy]);
        dots.push([a.l, a.cy]);
      });
      const m = rel(mainCard);
      pts.push([m.l + 24, m.cy], [m.r - 24, m.cy]);
      dots.push([m.l, m.cy]);
      const h = rel(headline);
      pts.push([h.l, h.t + (h.b - h.t) * 0.32]);
      dots.push([h.l, h.t + (h.b - h.t) * 0.32]);
      let d = `M${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length; i++) {
        const [p0, p1] = [pts[i - 1], pts[i]];
        if (i % 2 === 0 && i < pts.length - 1) d += `L${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`; // tramo bajo la foto
        else {
          const dx = (p1[0] - p0[0]) * 0.5;
          d += `C${(p0[0] + dx).toFixed(1)} ${p0[1].toFixed(1)} ${(p1[0] - dx).toFixed(1)} ${p1[1].toFixed(1)} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`;
        }
      }
      base.setAttribute('d', d);
      prog.setAttribute('d', d);
      L = prog.getTotalLength();
      prog.style.strokeDasharray = String(L);
      prog.style.strokeDashoffset = String(L);
      lenTable = [];
      for (let i = 0; i <= 240; i++) {
        const l = (L * i) / 240;
        lenTable.push([prog.getPointAtLength(l).x, l]);
      }
      dotsG.innerHTML = dots.map(([x, y]) => `<circle class="halo" cx="${x}" cy="${y}" r="6"/><circle class="dot" cx="${x}" cy="${y}" r="6"/>`).join('');
      dotEls = dots.map((p, i) => ({ x: p[0], dot: dotsG.children[i * 2 + 1], halo: dotsG.children[i * 2] }));
    };

    const setScene = (t: number) => {
      tNow = t;
      sec.style.setProperty('--t', t.toFixed(4));
      scene.style.visibility = t > 0.001 ? 'visible' : 'hidden'; // no se pinta mientras no se ve
      sec.style.setProperty('--flash', (Math.sin(t * Math.PI) * 0.9).toFixed(3));
      layers.forEach((l) => {
        const dd = +l.dataset.depth!;
        const rise = (+(l.dataset.rise || 0)) * (1 - t);
        l.style.transform = `translate3d(${(mx * dd * -22).toFixed(1)}px,${(my * dd * -12 + rise).toFixed(1)}px,0)`;
      });
      sec.classList.toggle('on-scene', t > 0.5);
      if (!vertical) sec.classList.toggle('is-final', t > 0.82);
      particles.set(t > 0.05);
    };

    const render = () => {
      if (vertical) {
        const fr = final.getBoundingClientRect();
        setScene(smooth(clamp((vh * 1.05 - fr.top) / (vh * 0.95))));
        sec.classList.toggle('is-final', fr.top < vh * 0.8);
        const tr = track.getBoundingClientRect();
        const c = vh * 0.55;
        sec.style.setProperty('--rp', clamp((c - tr.top - stops[0].offsetTop) / (final.offsetTop + headline.offsetTop - stops[0].offsetTop)).toFixed(4));
        stops.forEach((s) => {
          const r = s.getBoundingClientRect();
          s.classList.toggle('is-active', r.top < c && r.bottom > c * 0.6);
          s.classList.toggle('is-done', r.bottom < c);
        });
        return;
      }
      track.style.transform = `translate3d(${(-cur).toFixed(2)}px,0,0)`;
      const cx = cur + vw * 0.5;
      // línea de progreso
      let len = 0;
      for (const [x, l] of lenTable) {
        if (x <= cx) len = l;
        else break;
      }
      prog.style.strokeDashoffset = (L - len).toFixed(1);
      dotEls.forEach((d) => {
        const on = d.x <= cx;
        d.dot.classList.toggle('on', on);
        d.halo.classList.toggle('on', on && cx - d.x < vw * 0.6);
      });
      // foco de cada parada
      stops.forEach((s, i) => {
        const c = centers[i + 1];
        const dd = (c - cx) / vw;
        const a = Math.min(Math.abs(dd) / 0.6, 1);
        s.style.setProperty('--sc', (1 - a * 0.07).toFixed(3));
        s.style.setProperty('--sat', (1 - a * 0.35).toFixed(3));
        s.style.setProperty('--ix', `${(-dd * 60).toFixed(1)}px`);
        s.style.setProperty('--op', (1 - a * 0.55).toFixed(3));
        s.classList.toggle('is-active', Math.abs(dd) < 0.25);
      });
      // paso actual
      let idx = 0;
      let best = 1e9;
      centers.forEach((c, i) => {
        const d = Math.abs(c - cx);
        if (d < best) {
          best = d;
          idx = i;
        }
      });
      if (idx !== lastIdx) {
        lastIdx = idx;
        if (hudNRef.current) hudNRef.current.textContent = String(idx).padStart(2, '0');
        if (hudLRef.current) hudLRef.current.textContent = steps[idx].dataset.label ?? '';
      }
      hudBarRef.current?.style.setProperty('--p', (dist ? cur / dist : 0).toFixed(4));
      if (hintRef.current) hintRef.current.style.opacity = cur > 40 ? '0' : '1';
      // cambio de fondo: empieza cuando el final entra por la derecha y termina al quedar encuadrado
      const fl = final.offsetLeft - cur;
      setScene(smooth(clamp((vw * 1.25 - fl) / (vw * 1.25))));
    };

    const loop = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      cur += (target - cur) * (reduce ? 1 : 1 - Math.exp(-dt / 110)); // suavizado por tiempo: igual en 30 o 144 Hz
      if (Math.abs(target - cur) < 0.3) cur = target;
      render();
      raf = cur !== target ? requestAnimationFrame(loop) : 0;
    };

    const onScroll = () => {
      if (vertical) {
        render();
        return;
      }
      const r = sec.getBoundingClientRect();
      target = clamp((nav - r.top) / (dist || 1)) * dist;
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    const layout = () => {
      vw = innerWidth;
      vh = innerHeight;
      vertical = mqV.matches;
      nav = parseFloat(getComputedStyle(sec).getPropertyValue('--nav-offset')) || 0;
      if (vertical) {
        sec.style.height = '';
        track.style.transform = '';
        const ft = track.offsetTop + final.offsetTop;
        sec.style.setProperty('--scene-top', `${ft - vh * 0.55}px`);
        const first = stops[0].offsetTop;
        const lastTop = final.offsetTop + headline.offsetTop + 40;
        sec.style.setProperty('--rail-top', `${track.offsetTop + first + 22}px`);
        sec.style.setProperty('--rail-h', `${Math.max(0, lastTop - first - 22)}px`);
      } else {
        track.style.transform = 'translate3d(0,0,0)';
        dist = Math.max(0, track.offsetWidth - vw);
        sec.style.height = `${vh - nav + dist}px`;
        buildLine();
        centers = steps.map((s) => (s === final ? final.offsetLeft + vw * 0.5 : rel(s).cx));
      }
      lastIdx = -1;
      particles.size();
      onScroll();
      cur = target;
      render();
    };

    // Parallax de la escena con el mouse y tilt de la foto final (solo con hover y sin reduced-motion).
    const onPointer = (e: PointerEvent) => {
      mx = (e.clientX / vw) * 2 - 1;
      my = (e.clientY / vh) * 2 - 1;
      setScene(tNow);
    };
    const onMockMove = (e: PointerEvent) => {
      const r = mock.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      mock.style.setProperty('--ry', `${((x - 0.5) * 14).toFixed(2)}deg`);
      mock.style.setProperty('--rx', `${((0.5 - y) * 10).toFixed(2)}deg`);
      mainCard.style.setProperty('--gx', `${(x * 100).toFixed(0)}%`);
      mainCard.style.setProperty('--gy', `${(y * 100).toFixed(0)}%`);
    };
    const onMockLeave = () => {
      mock.style.setProperty('--ry', '0deg');
      mock.style.setProperty('--rx', '0deg');
    };
    const hover = !reduce && matchMedia('(hover: hover)').matches;
    if (hover) {
      sec.addEventListener('pointermove', onPointer);
      mock.addEventListener('pointermove', onMockMove);
      mock.addEventListener('pointerleave', onMockLeave);
    }

    let rt = 0;
    const onResize = () => {
      clearTimeout(rt);
      rt = window.setTimeout(layout, 120);
    };
    let vivo = true;
    const relayout = () => vivo && onResize();
    const imgs = [...track.querySelectorAll('img')];

    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onResize);
    mqV.addEventListener('change', onResize);
    imgs.forEach((img) => img.complete || img.addEventListener('load', relayout, { once: true }));
    layout();
    document.fonts?.ready.then(relayout);

    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      clearTimeout(rt);
      particles.stop();
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onResize);
      mqV.removeEventListener('change', onResize);
      imgs.forEach((img) => img.removeEventListener('load', relayout));
      if (hover) {
        sec.removeEventListener('pointermove', onPointer);
        mock.removeEventListener('pointermove', onMockMove);
        mock.removeEventListener('pointerleave', onMockLeave);
      }
      sec.style.height = '';
    };
  }, [id]);

  return (
    <section ref={secRef} className="tl" aria-label="Del aula al aire libre: el viaje al domo en Concepción">
      <div className="tl__sticky">
        <div className="tl__light" aria-hidden="true" />

        {/* Escena del domo (fondo final, decorativa: se arma en el cliente) */}
        <div ref={sceneRef} className="tl__scene" aria-hidden="true">
          <div className="layer sky" data-depth="0.15" />
          <div className="layer rays" data-depth="0.2" />
          <div className="layer sun" data-depth="0.2" />
          <div className="layer cloud c1" data-depth="0.25" />
          <div className="layer cloud c2" data-depth="0.25" />
          <div className="layer cloud c3" data-depth="0.25" />
          <div className="layer hills" data-depth="0.4" data-rise="50">
            <svg ref={hillsRef} viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice" />
          </div>
          <div className="layer haze" data-depth="0.4" data-rise="50" />
          <div className="layer lawn" data-depth="0.6" data-rise="30" />
          <div className="layer dome-layer" data-depth="0.7" data-rise="160">
            <svg ref={domeRef} preserveAspectRatio="xMaxYMax meet" />
          </div>
          <div className="layer grass" data-depth="1.1" data-rise="40">
            <svg ref={grassRef} viewBox="0 0 1600 160" preserveAspectRatio="xMidYMax slice" />
          </div>
          <canvas ref={canvasRef} className="layer particles" />
          <div className="layer vignette" />
          <div className="layer grain" />
        </div>
        <div className="tl__flash" aria-hidden="true" />

        {/* Pista del timeline */}
        <div ref={trackRef} className="tl__track">
          <svg ref={lineRef} className="tl__line" aria-hidden="true">
            <defs>
              <linearGradient id={`${id}lineGrad`} x1="0" x2="1">
                <stop offset="0" stopColor="#00778F" />
                <stop offset=".6" stopColor="#00778F" />
                <stop offset="1" stopColor="#485CC7" />
              </linearGradient>
            </defs>
            <path ref={baseRef} className="base" />
            <path ref={progRef} className="prog" stroke={`url(#${id}lineGrad)`} />
            <g ref={dotsRef} />
          </svg>
          <span className="tl__rail" aria-hidden="true">
            <i />
          </span>

          <header className="tl__intro" data-label={INTRO}>
            <h2 id="tb-viaje">
              Del aula
              <br />
              al{' '}
              <span className="hl">
                aire libre
                <svg viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M4 14 C 90 4, 220 4, 396 12" />
                </svg>
              </span>
              .
            </h2>
            <p>Un viaje al sur, un domo en Concepción y desafíos que solo se ganan en equipo.</p>
            <ul className="pills" aria-label="El encuentro en cifras">
              <li>3 jornadas</li>
              <li>5 equipos</li>
              <li>1 domo en Concepción</li>
            </ul>
            <span ref={hintRef} className="hint" aria-hidden="true">
              <span className="mouse" />
              Desliza para recorrer el viaje
              <svg className="arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </header>

          {PARADAS.map((parada, i) => (
            <article key={parada.texto} className={`stop s${i + 1}`} data-label={parada.texto}>
              <figure>
                <Foto foto={parada.foto} sizes="(min-width: 861px) 52vw, 100vw" />
                <span className="num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </figure>
              <h3>{parada.texto}</h3>
            </article>
          ))}

          {/* Final */}
          <div ref={finalRef} className="tl__final" data-label={DESTINO}>
            <div className="mock-stage">
              <div ref={mockRef} className="mock">
                <figure ref={cardRef} className="card--main">
                  <div className="media">
                    <Foto foto={ULTIMA.foto} sizes="(min-width: 861px) 540px, 100vw" />
                  </div>
                  <span className="shade" aria-hidden="true" />
                  <span className="glare" aria-hidden="true" />
                  <span className="sheen" aria-hidden="true" />
                  <span className="num" aria-hidden="true">
                    {TOTAL}
                  </span>
                  <figcaption>
                    <span className="eyebrow">Expedición 5/1 · Concepción</span>
                    <h3>{ULTIMA.texto}</h3>
                  </figcaption>
                </figure>
                <dl className="stats">
                  <div>
                    <dt>Jornadas</dt>
                    <dd>3</dd>
                  </div>
                  <div>
                    <dt>Equipos</dt>
                    <dd>5</dd>
                  </div>
                  <div>
                    <dt>Destino</dt>
                    <dd>Concepción</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div ref={headlineRef} className="headline">
              <span className="eyebrow">Team Building 2026</span>
              <h2>
                <span className="t1">Destino:</span> <span className="t2">un domo en Concepción.</span>
              </h2>
              {/* TODO: validar este párrafo (no estaba en la vista; resume lo que ya cuenta la página). */}
              <p>Cinco equipos y un mismo INSECAP: tres jornadas fuera del aula para conocernos, colaborar y volver con más ganas de trabajar juntos.</p>
              <div className="actions">
                {/* TODO: validar textos y destinos de los botones (el prototipo traía "Conoce la experiencia" y "Ver galería", sin galería en el sitio). */}
                <a className="btn btn--primary" href="#tb-equipos">
                  Conoce a los cinco equipos
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </a>
                <Link className="btn btn--ghost" to={localizedPath('/nuestro-equipo')}>
                  Conoce a nuestro equipo
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* HUD */}
        <div className="tl__hud" aria-hidden="true">
          <span className="hud__pill">
            <b ref={hudNRef}>00</b>
            <span className="sep">/ {TOTAL}</span>
            <span ref={hudLRef}>{INTRO}</span>
          </span>
          <span className="hud__bar">
            <i ref={hudBarRef} />
          </span>
        </div>
      </div>
    </section>
  );
};

export default ViajeTimeline;
