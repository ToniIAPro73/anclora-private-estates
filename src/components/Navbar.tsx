import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { headerCopy } from '../features/virtual-tour/header-copy';
import { ensureLanguageResources } from '../i18n';
import { buildMenuGroups } from './menuOverlayConfig';
import { getDataLabPortalUrl, getNexusLoginUrl, getPartnerPortalUrl } from '../lib/privateAreaAccess';
import { GlobalPreferencesTrigger } from './GlobalPreferencesTrigger';
import { navigateToSection } from '../lib/sectionNavigation';
import { PrivateEstatesLogo } from './PrivateEstatesLogo';

export function Navbar() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeMenuGroup, setActiveMenuGroup] = useState<string | null>(null);
  const hasHandledDeepLinkRef = useRef(false);
  const previousMenuOpenRef = useRef(false);
  const [isMobileViewport, setIsMobileViewport] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth <= 768;
  });
  const nexusLoginUrl = getNexusLoginUrl(i18n.language);
  const partnerPortalUrl = getPartnerPortalUrl(i18n.language);
  const dataLabPortalUrl = getDataLabPortalUrl(i18n.language);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        setActiveMenuGroup(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const onResize = () => setIsMobileViewport(window.innerWidth <= 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (hasHandledDeepLinkRef.current) return;
    hasHandledDeepLinkRef.current = true;

    const searchParams = new URLSearchParams(window.location.search);
    const requestedLanguage = searchParams.get('lang');
    const openSection = searchParams.get('open');

    if (requestedLanguage) {
      void ensureLanguageResources(requestedLanguage).then((resolvedLanguage) => {
        if (resolvedLanguage !== i18n.language) {
          void i18n.changeLanguage(resolvedLanguage);
        }
        window.localStorage.setItem('i18nextLng', resolvedLanguage);
      });
    }

    if (openSection === 'private-area') {
      setIsMenuOpen(true);
      setActiveMenuGroup('private');

      searchParams.delete('open');
      const nextSearch = searchParams.toString();
      const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', nextUrl);
    }
  }, [i18n]);

  const getScrollTrigger = async () => {
    const module = await import('gsap/ScrollTrigger');
    return module.ScrollTrigger;
  };

  const changeLanguage = async (lang: string) => {
    const targetLanguage = await ensureLanguageResources(lang);
    if (targetLanguage === i18n.language) return;

    const footer = document.querySelector('#footer') as HTMLElement | null;
    if (footer) {
      const footerRect = footer.getBoundingClientRect();
      const footerVisible = footerRect.top < window.innerHeight && footerRect.bottom > 0;
      if (footerVisible) {
        const footerTop = window.scrollY + footerRect.top;
        sessionStorage.setItem('anclora:lang-anchor', '#footer');
        sessionStorage.setItem('anclora:lang-offset', String(window.scrollY - footerTop));
        sessionStorage.removeItem('anclora:lang-pinned-progress');
        sessionStorage.setItem('anclora:lang-y', String(window.scrollY));
        sessionStorage.setItem('anclora:lang-switching', '1');
        document.documentElement.setAttribute('data-lang-switching', 'true');
        await i18n.changeLanguage(targetLanguage);
        window.localStorage.setItem('i18nextLng', targetLanguage);
        return;
      }
    }

    const ScrollTrigger = await getScrollTrigger();
    const activePinned = ScrollTrigger.getAll().find((trigger) => {
      if (!trigger.vars.pin) return false;
      const end = trigger.end ?? trigger.start;
      return window.scrollY >= trigger.start && window.scrollY <= end;
    });

    let activeSection: HTMLElement | null = null;
    const pinnedTriggerEl = activePinned?.vars.trigger as HTMLElement | undefined;
    if (pinnedTriggerEl instanceof HTMLElement) {
      activeSection = pinnedTriggerEl;
    } else {
      const centerElement = document.elementFromPoint(
        window.innerWidth * 0.5,
        window.innerHeight * 0.5
      ) as HTMLElement | null;
      activeSection = centerElement?.closest('section, footer') as HTMLElement | null;
    }

    if (activeSection?.id) {
      sessionStorage.setItem('anclora:lang-anchor', `#${activeSection.id}`);
      const sectionTop = window.scrollY + activeSection.getBoundingClientRect().top;
      sessionStorage.setItem('anclora:lang-offset', String(window.scrollY - sectionTop));
    } else {
      sessionStorage.removeItem('anclora:lang-anchor');
      sessionStorage.removeItem('anclora:lang-offset');
    }

    if (activePinned) {
      const start = activePinned.start;
      const end = activePinned.end ?? activePinned.start;
      const span = Math.max(1, end - start);
      const progress = Math.min(1, Math.max(0, (window.scrollY - start) / span));
      sessionStorage.setItem('anclora:lang-pinned-progress', String(progress));
    } else {
      sessionStorage.removeItem('anclora:lang-pinned-progress');
    }

    sessionStorage.setItem('anclora:lang-y', String(window.scrollY));
    sessionStorage.setItem('anclora:lang-switching', '1');
    document.documentElement.setAttribute('data-lang-switching', 'true');

    await i18n.changeLanguage(targetLanguage);
    window.localStorage.setItem('i18nextLng', targetLanguage);
  };

  const scrollToSection = (href: string) => {
    if (isMenuOpen) setIsMenuOpen(false);
    // Wait for the overlay to release the page scroll lock.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      void navigateToSection(href.replace(/^#/, ''), true);
    }));
  };


  const openAgentPortal = () => {
    window.location.assign(nexusLoginUrl);
  };

  const openPartnerPortal = () => {
    window.location.assign(partnerPortalUrl);
  };

  const openDataLabPortal = () => {
    window.location.assign(dataLabPortalUrl);
  };

  useEffect(() => {
    if (previousMenuOpenRef.current && !isMenuOpen) {
      setActiveMenuGroup(null);
    }
    previousMenuOpenRef.current = isMenuOpen;
  }, [isMenuOpen]);

  const currentLang = i18n.language;
  const currentLangCode = (currentLang || 'es').slice(0, 2).toUpperCase();
  const menuGroups = buildMenuGroups(t, {
    toPhilosophy: () => scrollToSection('#philosophy'),
    toInvest: () => scrollToSection('#invest'),
    toNeighborhood: () => scrollToSection('#neighborhood'),
    toInsights: () => scrollToSection('#insights'),
    openAgentPortal,
    openPartnerPortal,
    openDataLabPortal,
  });

  const activeGroup = menuGroups.find((group) => group.id === activeMenuGroup) ?? null;
  const menuEntries: Array<
    | { type: 'link'; label: string; action: () => void }
    | { type: 'submenu'; id: string; label: string }
  > = [
    { type: 'link', label: headerCopy(currentLang).entry, action: () => { setIsMenuOpen(false); navigate('/visita-virtual'); } },
    { type: 'link', label: t('nav.properties'), action: () => scrollToSection('#properties') },
    { type: 'link', label: t('menuOverlay.links.valuation'), action: () => scrollToSection('#valuation') },
    { type: 'submenu', id: 'invest', label: t('menuOverlay.groups.invest') },
    { type: 'submenu', id: 'private', label: t('menuOverlay.privateArea') },
    { type: 'link', label: t('nav.about'), action: () => scrollToSection('#about') },
    { type: 'link', label: t('menuOverlay.links.contact'), action: () => scrollToSection('#contact') },
  ];

  return (
    <>
      <header 
        className={`site-header fixed top-0 left-0 w-full z-[1000] ${isScrolled ? 'site-header--scrolled' : ''}`}
        style={{ height: isScrolled ? '70px' : '90px' }}
      >
        <div className="w-full h-full px-[5%] flex items-center">
          <div className="w-full flex items-center justify-between">
            {/* Left Section - Menu Toggle + Valuation Button */}
            <div className="flex items-center gap-3 md:gap-6 flex-shrink-0">
              {/* Menu Toggle */}
              <div 
                className="flex items-center gap-2.5 cursor-pointer text-[var(--pe-cream)] hover:text-[var(--anclora-gold)] transition-[all] [transition-duration:800ms]"
                style={{ transitionTimingFunction: 'cubic-bezier(0.19, 1, 0.22, 1)' }}
                onClick={() => setIsMenuOpen((prev) => !prev)}
              >
                <div className="relative w-6 h-[2px] bg-current">
                  <div className="absolute w-full h-[2px] bg-current -top-2 left-0" />
                  <div className="absolute w-full h-[2px] bg-current -bottom-2 left-0" />
                </div>
                <span className="text-[0.7rem] md:text-[0.75rem] font-bold tracking-[2px] uppercase">{t('menuOverlay.menuWord')}</span>
              </div>

              {/* Valuation Button */}
              <button 
                onClick={() => scrollToSection('#valuation')}
                className="btn-valuation hidden md:inline-flex"
              >
                {t('nav.valuation')}
              </button>
            </div>

            {/* Center - Logo */}
            <div className="flex-1 flex justify-center px-2">
              <a 
                href="#" 
                className="logo-container-premium group"
                onClick={(e) => { e.preventDefault(); void navigateToSection('hero', true); }}
                style={{
                  padding: isScrolled ? '4px 12px' : '6px 14px'
                }}
              >
                <PrivateEstatesLogo
                  className={`transition-[all] [transition-duration:800ms] group-hover:scale-[1.05] ${
                    isMobileViewport
                      ? isScrolled ? 'h-[28px] sm:h-[32px]' : 'h-[32px] sm:h-[36px]'
                      : isScrolled ? 'h-[45px]' : 'h-[55px]'
                  }`}
                />
              </a>
            </div>

            {/* Right Section - Nav Links + Language */}
            <div className="hidden md:flex items-center gap-[30px] flex-shrink-0">
              {/* Desktop Navigation */}
              <nav className="hidden lg:block">
                <ul className="flex gap-6 list-none">
                  <li>
                    <button 
                      onClick={() => scrollToSection('#properties')}
                      className="nav-link-premium"
                    >
                      {t('nav.properties')}
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => scrollToSection('#about')}
                      className="nav-link-premium"
                    >
                      {t('nav.about')}
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => scrollToSection('#contact')}
                      className="nav-link-premium"
                    >
                      {t('nav.contact')}
                    </button>
                  </li>
                </ul>
              </nav>

              <GlobalPreferencesTrigger currentLanguage={currentLang} onLanguageChange={changeLanguage} />
            </div>

            <div className="md:hidden flex-shrink-0">
              <GlobalPreferencesTrigger currentLanguage={currentLang} onLanguageChange={changeLanguage} compact />
            </div>
          </div>
        </div>
      </header>

      {isMenuOpen && (
        <div className="premium-menu-overlay" onClick={() => setIsMenuOpen(false)}>
          <div className="premium-menu-shell" onClick={(e) => e.stopPropagation()}>
            <div className="premium-menu-header">
              <button className="premium-menu-close-trigger" onClick={() => setIsMenuOpen(false)} aria-label={t('menuOverlay.close')}>
                <span className="premium-menu-close-icon" aria-hidden>
                  <i />
                  <i />
                </span>
                <span>{t('menuOverlay.menuWord')}</span>
              </button>

              <div className="premium-menu-brand">
                <span className="premium-menu-brand-crop">
                  <img
                    src="/logos/anclora-private-estates-texto.webp"
                    alt={t('menuOverlay.brand')}
                    className="premium-menu-brand-logo"
                    loading="eager"
                    decoding="async"
                  />
                </span>
              </div>

              <div className="premium-menu-header-meta">
                <span className="premium-menu-current-lang" aria-label={t('languageToggle.languageLabel')}>
                  {currentLangCode}
                </span>
              </div>
            </div>

            <div className="premium-menu-content">
              {!activeGroup && (
                <>
                  <ul className="premium-menu-list" role="list">
                    {menuEntries.map((entry) => {
                      if (entry.type === 'link') {
                        return (
                          <li key={entry.label}>
                            <button className="premium-menu-row" onClick={entry.action}>
                              <span>{entry.label}</span>
                            </button>
                          </li>
                        );
                      }

                      return (
                        <li key={entry.id}>
                          <button
                            className="premium-menu-row"
                            onClick={() => setActiveMenuGroup(entry.id)}
                            aria-label={entry.label}
                          >
                            <span>{entry.label}</span>
                            <span className="premium-menu-row-arrow" aria-hidden>&rsaquo;</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}

              {activeGroup && (
                <>
                  <div className="premium-menu-subheader">
                    <button
                      className="premium-menu-back"
                      onClick={() => setActiveMenuGroup(null)}
                      aria-label={t('menuOverlay.back')}
                    >
                      <span aria-hidden>&larr;</span>
                      <span>{t('menuOverlay.back')}</span>
                    </button>
                    <span className="premium-menu-subtitle">{activeGroup.label}</span>
                  </div>

                  <ul className="premium-menu-list premium-menu-sublist" role="list">
                    {activeGroup.items.map((item) => (
                      <li key={item.label}>
                        <button className="premium-menu-row premium-menu-row-detail" onClick={item.action}>
                          <span className="premium-menu-row-main">{item.label}</span>
                          {item.description && <small className="premium-menu-row-description">{item.description}</small>}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        </div>
      )}

    </>
  );
}
