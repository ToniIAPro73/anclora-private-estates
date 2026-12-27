import { useTranslation } from 'react-i18next';
import { MessageCircle } from 'lucide-react';
import { SectionScrollNavigation } from './SectionScrollNavigation';
import { HOME_SECTIONS, navigateToSection } from '../lib/sectionNavigation';

interface FloatingControlsProps {
  onOpenCookieModal: () => void;
}

export function FloatingControls({ onOpenCookieModal }: FloatingControlsProps) {
  const { t, i18n } = useTranslation();
  const scrollToContact = () => { void navigateToSection('contact', true); };

  const contactLabelByLang: Record<string, string> = {
    es: 'CONTACTAR',
    en: 'CONTACT US',
    de: 'KONTAKT',
  };
  const contactLabel = contactLabelByLang[i18n.language] ?? contactLabelByLang.es;

  return (
    <>
      {/* Left Side: Cookie Control */}
      <div className="floating-controls-left">
        <button 
          className="btn-cookie-trigger pointer-events-auto"
          onClick={onOpenCookieModal}
          title={t('cookie.settings')}
          aria-label={t('cookie.settings')}
        >
          <svg viewBox="0 0 24 24" fill="none" className="w-[22px] h-[22px]">
            <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8z" fill="var(--pe-black)"/>
            <circle cx="12" cy="17" r="1.5" fill="var(--pe-black)"/>
            <circle cx="12" cy="12" r="1.5" fill="var(--pe-black)"/>
            <circle cx="12" cy="7" r="1.5" fill="var(--pe-black)"/>
          </svg>
        </button>
      </div>

      {/* Right Side: Scroll & Contact Stack */}
      <div className="floating-controls-right">
        {/* Scroll Navigation */}
        <SectionScrollNavigation sections={HOME_SECTIONS} usePins />
        
        {/* Contact Button */}
        <button 
          className="btn-anclora-premium btn-contact-floating pointer-events-auto"
          onClick={scrollToContact}
          aria-label={contactLabel}
        >
          <MessageCircle className="w-[18px] h-[18px]" strokeWidth={2} />
          <span>{contactLabel}</span>
        </button>
      </div>
    </>
  );
}
