import { useEffect, useState } from 'react';
import { MapPin, MessageCircle, Phone } from 'lucide-react';
import type { ResolvedClientConfig } from '../types/client';
import { usePrefersReducedMotion } from '../hooks/useRevealOnScroll';
import { buildPhoneHref, buildQuickRequestUrl, buildWhatsAppUrl } from '../utils/whatsapp';

interface MobileConversionDockProps {
  config: ResolvedClientConfig;
  selectedServices?: string[];
}

export function MobileConversionDock({ config, selectedServices = [] }: MobileConversionDockProps) {
  const { brand, contact, language } = config;
  const isEn = language === 'en';
  const hasQueuedServices = selectedServices.length > 0;
  const reducedMotion = usePrefersReducedMotion();
  const [hideDesktopFloat, setHideDesktopFloat] = useState(false);

  // Hide desktop floating WhatsApp button when the Contact section is visible so it never overlaps the form button
  useEffect(() => {
    const contactEl = document.getElementById('contact');
    if (!contactEl || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setHideDesktopFloat(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );
    observer.observe(contactEl);
    return () => observer.disconnect();
  }, []);

  const waHref = hasQueuedServices
    ? buildQuickRequestUrl({
        whatsapp: contact.whatsapp,
        brandName: brand.shortName,
        needType: isEn
          ? `Appointment Request (${selectedServices.length})`
          : `Demande de RDV (${selectedServices.length})`,
        selectedItem: selectedServices.join(' + '),
        neighborhood: contact.neighborhood,
        lang: language,
      })
    : buildWhatsAppUrl(
        contact.whatsapp,
        isEn
          ? `Hello ${brand.name}, I would like to book an appointment.`
          : `Bonjour ${brand.name}, je souhaite prendre rendez-vous.`
      );

  const activeScaleClass = reducedMotion ? '' : 'active:scale-[0.97]';

  return (
    <>
      {/* Frosted-glass floating bottom dock (< md) with Call / WhatsApp / Directions */}
      <div
        className="md:hidden fixed bottom-2.5 inset-x-3 z-40 pb-[env(safe-area-inset-bottom)]"
        role="region"
        aria-label={isEn ? 'Mobile quick actions' : 'Barre d’action rapide'}
      >
        <div className="relative overflow-hidden max-w-lg mx-auto grid grid-cols-[1fr_1.3fr_1fr] gap-1.5 p-1.5 rounded-2xl border border-[var(--metal-secondary)]/65 dark:border-white/20 bg-white/94 dark:bg-zinc-950/92 backdrop-blur-xl shadow-2xl ring-1 ring-[rgb(var(--metal-rgb)/0.25)]">
          <div className="pointer-events-none absolute inset-x-3 top-0 h-[1px] luxe-hairline opacity-75" aria-hidden="true" />

          <a
            href={buildPhoneHref(contact.phoneDisplay)}
            aria-label={
              isEn
                ? `Call ${brand.shortName} (${contact.phoneDisplay})`
                : `Appeler ${brand.shortName} (${contact.phoneDisplay})`
            }
            className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-2 rounded-xl border border-[var(--metal-secondary)]/50 dark:border-white/15 bg-white/85 dark:bg-zinc-900/85 text-zinc-950 dark:text-zinc-50 text-xs font-semibold whitespace-nowrap min-w-0 transition-all duration-150 ${activeScaleClass}`}
          >
            <Phone className="w-3.5 h-3.5 shrink-0 text-[var(--brand-accent-ink)]" aria-hidden="true" />
            <span className="truncate">{isEn ? 'Call' : 'Appeler'}</span>
          </a>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              hasQueuedServices
                ? isEn
                  ? `WhatsApp ${brand.shortName} (${selectedServices.length} selected)`
                  : `Envoyer ${selectedServices.length} soin(s) sur WhatsApp à ${brand.shortName}`
                : isEn
                  ? `WhatsApp ${brand.shortName}`
                  : `Prendre RDV sur WhatsApp à ${brand.shortName}`
            }
            className={`btn-sheen relative inline-flex items-center justify-center gap-1.5 min-h-[44px] px-2.5 rounded-xl border text-xs font-semibold whitespace-nowrap min-w-0 shadow-sm transition-all duration-150 ${
              hasQueuedServices ? 'border-[var(--metal-primary)] ring-1 ring-[var(--metal-primary)]/45' : 'border-[var(--metal-primary)]/45'
            } ${activeScaleClass}`}
            style={{
              backgroundColor: 'var(--brand-primary)',
              color: 'var(--brand-on-primary)',
            }}
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0 text-[#7DD3FC]" aria-hidden="true" />
            <span>WhatsApp</span>
            {hasQueuedServices && (
              <span
                className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold tabular-nums shadow-xs shrink-0"
                style={{
                  backgroundColor: 'var(--brand-accent)',
                  color: 'var(--brand-on-accent)',
                }}
              >
                {selectedServices.length}
              </span>
            )}
          </a>

          <a
            href={contact.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={isEn ? 'Open Google Maps directions' : 'Ouvrir l’itinéraire Google Maps'}
            className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-2 rounded-xl border border-[var(--metal-secondary)]/50 dark:border-white/15 bg-white/85 dark:bg-zinc-900/85 text-zinc-950 dark:text-zinc-50 text-xs font-semibold whitespace-nowrap min-w-0 transition-all duration-150 ${activeScaleClass}`}
          >
            <MapPin className="w-3.5 h-3.5 shrink-0 text-[var(--brand-accent-ink)]" aria-hidden="true" />
            <span className="truncate">{isEn ? 'Directions' : 'Itinéraire'}</span>
          </a>
        </div>
      </div>

      {/* Desktop-only floating WhatsApp CTA (hides smoothly when Contact section is visible) */}
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-hidden={hideDesktopFloat}
        tabIndex={hideDesktopFloat ? -1 : 0}
        aria-label={
          isEn ? `WhatsApp ${brand.shortName}` : `Écrire sur WhatsApp à ${brand.shortName}`
        }
        className={`hidden md:inline-flex btn-sheen fixed bottom-6 right-6 z-40 items-center justify-center gap-2 min-h-[48px] px-5 rounded-full border border-[var(--metal-primary)]/45 shadow-lg hover:-translate-y-0.5 active:scale-[0.97] transition-all duration-200 text-sm font-semibold ${
          hideDesktopFloat ? 'opacity-0 pointer-events-none translate-y-3' : 'opacity-100'
        }`}
        style={{
          backgroundColor: 'var(--brand-primary)',
          color: 'var(--brand-on-primary)',
        }}
      >
        <MessageCircle className="w-5 h-5 shrink-0 text-[#7DD3FC]" aria-hidden="true" />
        <span>WhatsApp</span>
      </a>
    </>
  );
}
