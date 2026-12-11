import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { ScrollProgress } from '@/components/ui/scroll-progress';
import { Button } from '@/components/ui/button';
import LanguageSwitcher from './LanguageSwitcher';
import { useLocalizedPath } from '@/hooks/use-localized-path';
import { stripLocaleFromPath } from '@/lib/locale-routing';
import { SAP_HREF } from '@/lib/sapCatalog';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
type NavItem = {
  id: string;
  labelKey: string;
  href: string;
  isLink?: boolean;
  isAnchor?: boolean;
  /** Rutas extra que también marcan el ítem como activo (ej. /cursos-abiertos en Cursos). */
  activePrefixes?: string[];
  dropdown?: {
    id: string;
    labelKey: string;
    href: string;
    isLink?: boolean;
    isAnchor?: boolean;
  }[];
};

/** `solido`: barra de color desde el inicio, para páginas cuyo primer pliegue es claro (la transparente lleva texto blanco). */
const Header = ({ solido = false }: { solido?: boolean } = {}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  // Hover con margen: al salir de un ítem el submenú espera 150 ms antes de cerrarse, así el cursor
  // puede bajar en diagonal hasta él sin que desaparezca. Entrar a otro ítem lo cambia al instante.
  const closeTimer = useRef<ReturnType<typeof setTimeout>>();
  const openDropdown = (id: string) => {
    clearTimeout(closeTimer.current);
    setActiveDropdown(id);
  };
  const closeDropdownSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setActiveDropdown(null), 150);
  };
  useEffect(() => () => clearTimeout(closeTimer.current), []);
  const [enLaCima, setIsAtTop] = useState(true);
  const isAtTop = enLaCima && !solido;
  const { t } = useTranslation();
  const { localizedPath } = useLocalizedPath();
  const { pathname } = useLocation();
  const reduceMotion = useReducedMotion();
  const currentPath = stripLocaleFromPath(pathname);
  const matchesPath = (href: string) =>
    href === '/' ? currentPath === '/' : currentPath === href || currentPath.startsWith(`${href}/`);
  const isActiveItem = (item: NavItem) =>
    matchesPath(item.href) ||
    (item.activePrefixes ?? []).some((prefix) => currentPath.startsWith(prefix)) ||
    (item.dropdown ?? []).some((sub) => !sub.isAnchor && matchesPath(sub.href));

  const handleLogoClick = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsAtTop(window.scrollY < 80);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const resolveNavHref = (href: string, isAnchor?: boolean) => {
    if (!isAnchor) {
      return localizedPath(href);
    }

    return `${localizedPath('/')}#${href.replace('#', '')}`;
  };

  const defaultCoursesHref = '/cursos';

  const navItems: NavItem[] = [
    { id: 'home', labelKey: 'header.nav.home', href: '/', isLink: true },
    {
      id: 'courses',
      labelKey: 'header.nav.courses',
      href: defaultCoursesHref,
      activePrefixes: ['/curso', '/formulario/cursos-abiertos'],
      dropdown: [
        { id: 'course-list', labelKey: 'header.nav.courseList', href: defaultCoursesHref, isLink: true },
      ]
    },
    { id: 'sap', labelKey: 'header.nav.sap', href: SAP_HREF, isLink: true },
    {
      id: 'about',
      labelKey: 'header.nav.about',
      href: '/nosotros',
      dropdown: [
        { id: 'about-home', labelKey: 'header.nav.about', href: '/nosotros', isLink: true },
        { id: 'team', labelKey: 'header.nav.team', href: '/nuestro-equipo', isLink: true },
        { id: 'culture', labelKey: 'header.nav.culture', href: '/equipo-honor', isLink: true },
        { id: 'team-building', labelKey: 'header.nav.teamBuilding', href: '/team-building-2026', isLink: true },
        { id: 'experience', labelKey: 'header.nav.experience', href: '/acreditaciones', isLink: true },
        { id: 'quality', labelKey: 'header.nav.quality', href: '/politica-calidad', isLink: true },
      ]
    },
    {
      id: 'instructor',
      labelKey: 'header.nav.instructor',
      href: '/relator-trabaja-con-nosotros',
      isLink: true,
      dropdown: [
        { id: 'work-with-us', labelKey: 'header.nav.workWithUs', href: '/relator-trabaja-con-nosotros', isLink: true },
      ]
    },
    {
      id: 'news',
      labelKey: 'header.nav.news',
      href: '/noticias',
      isLink: true,
    },
    { id: 'contact', labelKey: 'header.nav.contact', href: '/contacto', isLink: true },
  ];

  // Efecto tipo CILOG: una píldora translúcida vive en el ítem activo y se desliza al que tiene hover;
  // mientras el hover está en otro ítem, el activo queda marcado con un contorno.
  const activeId = navItems.find(isActiveItem)?.id ?? null;
  const pillId = activeDropdown ?? activeId;
  const pillTransition = reduceMotion ? { duration: 0 } : { type: 'spring' as const, bounce: 0.2, duration: 0.45 };
  const desktopLinkClass = (item: NavItem) =>
    `relative z-10 flex items-center gap-1 rounded-full px-2.5 2xl:px-3 py-1.5 font-medium whitespace-nowrap transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${isAtTop ? 'text-sm' : 'text-xs'} ${
      pillId === item.id || activeId === item.id ? 'text-white' : 'text-primary-foreground/90 hover:text-primary-foreground'
    }`;

  return (
    <header className="w-full fixed top-0 z-50 transition-all duration-500 ease-in-out">
      {/* Main Navigation */}
      <nav
        data-focus-light
        aria-label={t('aria.mainNav')}
        className={`transition-all duration-500 ease-in-out ${isAtTop
          ? 'bg-transparent py-3 px-8 md:px-14 lg:px-16'
          : 'bg-gradient-to-r from-insecap-cyan-ink to-insecap-blue/95 border-b border-white/15 shadow-xl py-1.5 px-8 md:px-14 lg:px-16'
          }`}
      >
        <div className="container mx-auto flex justify-between items-center">
          {/* Logo */}
          <Link to={localizedPath('/')} className="flex shrink-0 items-center gap-2" onClick={handleLogoClick}>
            <div className="text-primary-foreground font-bold text-2xl flex items-center">
              {/* WebP local de 480 px (2x del w-60): sobre el pliegue, sin conexión a otro dominio. TODO: logo SVG oficial (sección 4, punto 10). */}
              <img
                src="/images/insecap-logo.webp"
                alt="INSECAP"
                // Destino del logo que vuela en la intro del tour virtual (TourVirtual.tsx).
                data-logo-destino=""
                width={480}
                height={151}
                className={`h-auto object-contain transition-all duration-500 ease-in-out ${isAtTop ? 'w-48 2xl:w-60' : 'w-40'
                  }`}
              />
            </div>
          </Link>

          {/* Desktop Navigation */}
          {/* Desde xl: con 7 ítems más idioma y Acceso, bajo 1280 px no cabe y se usa el menú móvil. */}
          <div className={`hidden xl:flex items-center transition-all duration-500 ${isAtTop ? 'gap-1' : 'gap-0.5'}`}>
            {navItems.map((item) => (
              <div
                key={item.id}
                className="relative"
                onMouseEnter={() => openDropdown(item.id)}
                onMouseLeave={closeDropdownSoon}
                // Teclado: el submenú se abre al enfocar el ítem, se cierra al salir con Tab y con Escape.
                onFocus={() => setActiveDropdown(item.id)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setActiveDropdown(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setActiveDropdown(null);
                }}
              >
                {pillId === item.id && (
                  <motion.span
                    layoutId="nav-pill"
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-white/25"
                    transition={pillTransition}
                  />
                )}
                {activeId === item.id && pillId !== item.id && (
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-full border-2 border-white" />
                )}
                {item.isLink ? (
                  <Link
                    to={localizedPath(item.href)}
                    aria-current={activeId === item.id ? 'page' : undefined}
                    onClick={() => { if (item.href === '/') window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className={desktopLinkClass(item)}
                  >
                    {t(item.labelKey)}
                    {item.dropdown && <ChevronDown className="w-4 h-4" aria-hidden="true" />}
                  </Link>
                ) : item.isAnchor ? (
                  <a
                    href={resolveNavHref(item.href, item.isAnchor)}
                    onClick={(e) => {
                      const target = document.querySelector(item.href);
                      if (target) {
                        e.preventDefault();
                        target.scrollIntoView({ behavior: "smooth" });
                      }
                    }}
                    className={`${desktopLinkClass(item)} cursor-pointer`}
                  >
                    {t(item.labelKey)}
                  </a>
                ) : (
                  <button
                    type="button"
                    aria-expanded={item.dropdown ? activeDropdown === item.id : undefined}
                    onClick={() => setActiveDropdown(activeDropdown === item.id ? null : item.id)}
                    className={`${desktopLinkClass(item)} cursor-pointer`}
                  >
                    {t(item.labelKey)}
                    {item.dropdown && <ChevronDown className="w-4 h-4" aria-hidden="true" />}
                  </button>
                )}
                {/* pt-2 transparente: puente de hover entre el ítem y el submenú (sin hueco que lo cierre). */}
                {item.dropdown && activeDropdown === item.id && (
                  <div className="absolute top-full left-0 pt-2">
                  <div data-focus-dark className="bg-card rounded-md shadow-card-hover py-2 min-w-[200px] animate-fade-in">
                    {item.dropdown.map((subItem) => (
                      subItem.isLink ? (
                        <Link
                          key={subItem.id}
                          to={localizedPath(subItem.href)}
                          className="block px-4 py-2 text-sm text-foreground hover:bg-muted hover:text-primary transition-colors"
                        >
                          {t(subItem.labelKey)}
                        </Link>
                      ) : subItem.isAnchor ? (
                        <a
                          key={subItem.id}
                          href={resolveNavHref(subItem.href, subItem.isAnchor)}
                          onClick={(e) => {
                            const target = document.querySelector(subItem.href);
                            if (target) {
                              e.preventDefault();
                              target.scrollIntoView({ behavior: "smooth" });
                            }
                          }}
                          className="block px-4 py-2 text-sm text-foreground hover:bg-muted hover:text-primary transition-colors cursor-pointer"
                        >
                          {t(subItem.labelKey)}
                        </a>
                      ) : (
                        <a
                          key={subItem.id}
                          href={subItem.href}
                          className="block px-4 py-2 text-sm text-foreground hover:bg-muted hover:text-primary transition-colors cursor-pointer"
                        >
                          {t(subItem.labelKey)}
                        </a>
                      )
                    ))}
                  </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Access Buttons & Cart */}
          <div className="hidden xl:flex shrink-0 items-center gap-3">
            <LanguageSwitcher compact />
            <NavigationMenu aria-label={t('header.access.label')}>
              <NavigationMenuList>
                <NavigationMenuItem>
                  <NavigationMenuTrigger
                    className={`bg-[#0277B6] text-white hover:bg-[#026AA2] hover:text-white focus:bg-[#026AA2] focus:text-white focus-visible:ring-2 focus-visible:ring-white data-[state=open]:bg-[#026AA2] data-[state=open]:text-white transition-all duration-500 border-none ${isAtTop ? 'h-9 px-4 text-sm' : 'h-8 px-3 text-xs'}`}
                  >
                    {t('header.access.label')}
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul data-focus-dark className="flex flex-col w-[200px] p-2 bg-popover rounded-md shadow-md gap-1">
                      <li>
                        <NavigationMenuLink asChild>
                          <a
                            href="https://tms.insecap.cl"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block px-4 py-2 text-sm text-popover-foreground hover:bg-muted hover:text-primary transition-colors rounded-md select-none"
                          >
                            {t('header.access.clients')}
                          </a>
                        </NavigationMenuLink>
                      </li>
                      <li>
                        <NavigationMenuLink asChild>
                          <a
                            href="https://portal.insecap.cl"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block px-4 py-2 text-sm text-popover-foreground hover:bg-muted hover:text-primary transition-colors rounded-md select-none"
                          >
                            {t('header.access.students')}
                          </a>
                        </NavigationMenuLink>
                      </li>
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="xl:hidden text-primary-foreground rounded-md p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? t('aria.closeMenu') : t('aria.openMenu')}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMenuOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div id="mobile-menu" className="xl:hidden bg-gradient-to-br from-insecap-cyan-ink to-insecap-blue/95 border border-white/15 mt-3 rounded-lg p-4 animate-fade-in max-h-[80vh] overflow-y-auto">
            {navItems.map((item) => (
              <div key={item.id} className="border-b border-primary-foreground/10 last:border-0">
                <div className="flex items-center justify-between">
                  {item.isLink ? (
                    <Link
                      to={localizedPath(item.href)}
                      aria-current={isActiveItem(item) ? 'page' : undefined}
                      className={`block flex-grow ${isActiveItem(item)
                        ? 'my-1.5 rounded-lg bg-white/25 px-3 py-2 font-semibold text-white'
                        : 'py-3 text-primary-foreground/90 hover:text-primary-foreground'
                        }`}
                      onClick={() => {
                        if (item.href === '/') window.scrollTo({ top: 0, behavior: 'smooth' });
                        if (!item.dropdown) setIsMenuOpen(false);
                      }}
                    >
                      {t(item.labelKey)}
                    </Link>
                  ) : item.isAnchor ? (
                    <a
                      href={resolveNavHref(item.href, item.isAnchor)}
                      className="block py-3 text-primary-foreground/90 hover:text-primary-foreground flex-grow"
                      onClick={(e) => {
                        const target = document.querySelector(item.href);
                        if (target) {
                          e.preventDefault();
                          target.scrollIntoView({ behavior: "smooth" });
                        }
                        setIsMenuOpen(false);
                      }}
                    >
                      {t(item.labelKey)}
                    </a>
                  ) : (
                    <button
                      type="button"
                      aria-expanded={item.dropdown ? activeDropdown === item.id : undefined}
                      aria-current={isActiveItem(item) ? 'page' : undefined}
                      className={`block w-full text-left ${isActiveItem(item)
                        ? 'my-1.5 rounded-lg bg-white/25 px-3 py-2 font-semibold text-white'
                        : 'py-3 text-primary-foreground/90 hover:text-primary-foreground'
                        }`}
                      onClick={() => setActiveDropdown(activeDropdown === item.id ? null : item.id)}
                    >
                      {t(item.labelKey)}
                    </button>
                  )}
                  {item.dropdown && (
                    <button
                      type="button"
                      onClick={() => setActiveDropdown(activeDropdown === item.id ? null : item.id)}
                      aria-label={t(item.labelKey)}
                      aria-expanded={activeDropdown === item.id}
                      className="p-3 text-primary-foreground/90 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <ChevronDown aria-hidden="true" className={`w-4 h-4 transition-transform duration-200 ${activeDropdown === item.id ? 'rotate-180' : ''}`} />
                    </button>
                  )}
                </div>

                {item.dropdown && activeDropdown === item.id && (
                  <div className="pl-4 pb-3 flex flex-col gap-2 animate-fade-in">
                    {item.dropdown.map((subItem) => (
                      subItem.isLink ? (
                        <Link
                          key={subItem.id}
                          to={localizedPath(subItem.href)}
                          className="block py-2 text-sm text-primary-foreground/90 hover:text-primary-foreground transition-colors"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          {t(subItem.labelKey)}
                        </Link>
                      ) : subItem.isAnchor ? (
                        <a
                          key={subItem.id}
                          href={resolveNavHref(subItem.href, subItem.isAnchor)}
                          onClick={(e) => {
                            const target = document.querySelector(subItem.href);
                            if (target) {
                              e.preventDefault();
                              target.scrollIntoView({ behavior: "smooth" });
                            }
                            setIsMenuOpen(false);
                          }}
                          className="block py-2 text-sm text-primary-foreground/90 hover:text-primary-foreground transition-colors cursor-pointer"
                        >
                          {t(subItem.labelKey)}
                        </a>
                      ) : (
                        <a
                          key={subItem.id}
                          href={subItem.href}
                          className="block py-2 text-sm text-primary-foreground/90 hover:text-primary-foreground transition-colors cursor-pointer"
                        >
                          {t(subItem.labelKey)}
                        </a>
                      )
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div className="mt-4 flex justify-center">
              <LanguageSwitcher className="border-primary-foreground/20 bg-primary-foreground/10" />
            </div>
            <div className="flex gap-3 mt-4">
              <Button asChild className="flex-1 bg-transparent border border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 text-sm">
                <a href="https://tms.insecap.cl" target="_blank" rel="noopener noreferrer">
                  {t('header.access.clients')}
                </a>
              </Button>
              <Button asChild className="flex-1 bg-insecap-blue text-white hover:bg-[#3547B1] text-sm">
                <a href="https://portal.insecap.cl" target="_blank" rel="noopener noreferrer">
                  {t('header.access.students')}
                </a>
              </Button>
            </div>
          </div>
        )}
      </nav>
      {/* Scroll progress bar — visible solo cuando se ha scrolleado */}
      {!isAtTop && (
        <ScrollProgress className="bg-white" />
      )}
    </header>
  );
};

export default Header;
