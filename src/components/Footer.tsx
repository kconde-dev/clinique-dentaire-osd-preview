import { Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import type { ResolvedClientConfig } from '../types/client';
import { getCategoryNavigation, type ThemeTokens } from '../utils/themeEngine';
import { buildPhoneHref } from '../utils/whatsapp';
import { SectionIndicator } from './SectionIndicator';

interface FooterProps {
  config: ResolvedClientConfig;
  tokens: ThemeTokens;
}

export function Footer({ config, tokens }: FooterProps) {
  const { brand, contact, language, palette, showVitflowPreviewBar } = config;
  const isEn = language === 'en';
  const isDark = palette.surfaceMode === 'dark';
  const dividerClass = isDark ? tokens.borderDark : tokens.borderLight;
  const mutedText = isDark ? 'text-zinc-400' : 'text-zinc-600';
  const navItems = getCategoryNavigation(config);

  return (
    <footer className={`relative border-t ${dividerClass} pt-10 pb-28 md:pb-24 px-4 sm:px-6`}>
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[1px] luxe-hairline opacity-75"
        aria-hidden="true"
      />
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-7 text-xs sm:text-sm">
          {/* Column 1: Clinic Identity & Logo */}
          <div className="md:col-span-5 space-y-3 min-w-0">
            <div className="flex items-center gap-3">
              {brand.logoUrl && (
                <span className="inline-flex items-center justify-center w-11 h-11 shrink-0 rounded-xl bg-white p-0.5 ring-1 ring-[#073B66]/10 shadow-xs overflow-hidden">
                  <img
                    src={brand.logoUrl}
                    alt={brand.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </span>
              )}
              <div className="min-w-0">
                <p className="font-display font-bold text-base truncate">{brand.name}</p>
                <p className={mutedText}>
                  {contact.neighborhood}, {contact.city}
                </p>
              </div>
            </div>
            <p className={`text-xs leading-relaxed max-w-sm ${mutedText}`}>
              {isEn
                ? 'Modern dental care, digital radiography, and strict sterilization in Concasseur (Ratoma), Conakry.'
                : 'Soins dentaires modernes, imagerie numérique et stérilisation rigoureuse à Concasseur (Ratoma), Conakry.'}
            </p>
          </div>

          {/* Column 2: Hours, Address & Direct Line */}
          <div className="md:col-span-4 space-y-2 min-w-0">
            <p className="font-semibold text-xs uppercase tracking-wider" style={{ color: 'var(--brand-accent-ink)' }}>
              {isEn ? 'Clinic Info' : 'Informations pratiques'}
            </p>
            <div className="space-y-1.5">
              <p className={`inline-flex items-start gap-2 ${mutedText}`}>
                <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
                <span>{contact.address}</span>
              </p>
              <p className={`flex items-center gap-2 tabular-nums ${mutedText}`}>
                <Clock className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
                <span>{contact.hours}</span>
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5">
                <a
                  href={buildPhoneHref(contact.phoneDisplay)}
                  className="inline-flex items-center gap-1.5 min-h-[36px] font-semibold tabular-nums hover:underline"
                >
                  <Phone className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
                  <span>{contact.phoneDisplay}</span>
                </a>
                {contact.email && (
                  <a
                    href={`mailto:${contact.email}`}
                    className="inline-flex items-center gap-1.5 min-h-[36px] font-medium break-all hover:underline"
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
                    <span>{contact.email}</span>
                  </a>
                )}
              </div>
              {contact.paymentMethods && contact.paymentMethods.length > 0 && (
                <p className={`text-[11px] ${mutedText}`}>
                  {isEn ? 'Payments:' : 'Paiements :'} {contact.paymentMethods.join(' · ')}
                </p>
              )}
            </div>
          </div>

          {/* Column 3: Quick Navigation & Official Social Channels */}
          <div className="md:col-span-3 space-y-2.5 min-w-0">
            <p className="font-semibold text-xs uppercase tracking-wider" style={{ color: 'var(--brand-accent-ink)' }}>
              {isEn ? 'Quick Links & Social' : 'Navigation & Réseaux'}
            </p>
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={`text-xs font-medium hover:underline py-1 ${mutedText}`}
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {contact.social?.facebook && (
                <a
                  href={contact.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-semibold hover:underline"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-3.5 h-3.5 shrink-0 text-[#1877F2]"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                  </svg>
                  <span>Facebook</span>
                </a>
              )}
              {contact.social?.tiktok && (
                <a
                  href={contact.social.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-semibold hover:underline"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-3.5 h-3.5 shrink-0"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3z" />
                  </svg>
                  <span>TikTok</span>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className={`pt-5 border-t ${dividerClass} flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs`}>
          <p className={mutedText}>
            © 2026 {brand.shortName}. {isEn ? 'All rights reserved.' : 'Tous droits réservés.'}
          </p>
          <SectionIndicator config={config} variant="footer" />
        </div>

        {showVitflowPreviewBar && (
          <div
            className={`pt-4 border-t ${dividerClass} flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs ${mutedText}`}
            aria-label="Aperçu VitFlow Tech"
          >
            <p className="leading-relaxed">
              Aperçu personnalisé créé par{' '}
              <a
                href="https://vitflowtech.com"
                target="_blank"
                rel="noopener noreferrer"
                className="transform-gpu inline-flex items-center gap-1 min-h-[44px] font-semibold text-zinc-950 dark:text-white underline decoration-[var(--metal-primary)]/70 underline-offset-4 hover:opacity-80 active:scale-[0.97] transition-all duration-150"
              >
                <span>VitFlow Tech</span>
                <ExternalLink className="w-3 h-3 text-[var(--brand-accent-ink)]" aria-hidden="true" />
              </a>{' '}
              — Prêt pour votre nom de domaine
            </p>
          </div>
        )}
      </div>
    </footer>
  );
}
