import { Check, CreditCard, ExternalLink, Globe, ShieldCheck, Sparkles, Stethoscope } from 'lucide-react';
import type { ResolvedClientConfig } from '../types/client';
import type { ThemeTokens } from '../utils/themeEngine';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { AnimatedStatValue } from './AnimatedStatValue';
import { SmartImage } from './SmartImage';

interface ProofSectionProps {
  config: ResolvedClientConfig;
  tokens: ThemeTokens;
}

export function ProofSection({ config, tokens }: ProofSectionProps) {
  const {
    brand,
    contact,
    images,
    stats,
    highlights,
    language,
    palette,
    categoryId,
  } = config;
  const isEn = language === 'en';
  const isDark = palette.surfaceMode === 'dark';

  const cardSurface = isDark ? tokens.surfaceCardDark : tokens.surfaceCardLight;
  const mutedText = isDark ? 'text-zinc-300' : 'text-zinc-600';
  const dividerClass = isDark ? tokens.borderDark : tokens.borderLight;

  const yearsActive = Math.max(1, 2026 - Number(brand.establishedYear || 2024));
  const displayStats =
    stats && stats.length >= 2
      ? stats.slice(0, 3)
      : [
          {
            value: `${yearsActive}+ ans`,
            label: isEn ? `Active since ${brand.establishedYear}` : `Présence depuis ${brand.establishedYear}`,
          },
          {
            value: contact.neighborhood.split(',')[0],
            label: isEn ? 'Anchored in Conakry' : 'Ancrage à Conakry',
          },
        ];

  const sterilizationSteps = isEn
    ? [
        { title: '1. Ultrasonic Pre-Clean', detail: 'Enzymatic disinfection immediately after care' },
        { title: '2. Sealed Pouches', detail: 'Each dental kit individually bagged & dated' },
        { title: '3. Autoclave Cycle', detail: 'High-pressure steam sterilization at 134 °C' },
        { title: '4. Single-Use Items', detail: 'Fresh gloves, masks, needles & cups per patient' },
      ]
    : [
        { title: '1. Décontamination', detail: 'Bain désinfectant enzymatique immédiat après soin' },
        { title: '2. Mise sous sachet', detail: 'Chaque kit ensaché individuellement avant cycle' },
        { title: '3. Autoclave 134 °C', detail: 'Stérilisation vapeur haute pression tracée' },
        { title: '4. Usage unique', detail: 'Gants, masques, aiguilles et gobelets changés à chaque visite' },
      ];

  const { ref: aboutRef, isVisible: aboutVisible, reducedMotion } = useRevealOnScroll<HTMLDivElement>();

  return (
    <section id="atouts" className="scroll-mt-24 space-y-0">
      <div className="py-12 sm:py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div
            ref={aboutRef}
            className={`relative overflow-hidden p-6 sm:p-8 lg:p-10 ${cardSurface} ${tokens.radiusCard} shadow-sm ${
              !reducedMotion ? `reveal-item ${aboutVisible ? 'is-revealed' : ''}` : ''
            }`}
          >
            <div className="absolute inset-x-0 top-0 h-[1.5px] luxe-hairline" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[var(--metal-primary)]/50 rounded-tl-[inherit]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[var(--metal-secondary)]/50 rounded-br-[inherit]"
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 space-y-4">
                <p className={`inline-flex items-center gap-2 ${tokens.kickerClass}`} style={{ color: 'var(--brand-accent-ink)' }}>
                  <span className="inline-flex items-center gap-1.5" aria-hidden="true">
                    <span className="w-1.5 h-1.5 rotate-45 border border-[var(--metal-primary)]/80 bg-gradient-to-br from-[var(--metal-primary)] to-[var(--metal-secondary)] shadow-[0_0_8px_rgb(var(--metal-rgb)/0.65)]" />
                    <span className="inline-block w-4 h-[1.5px] rounded-full bg-gradient-to-r from-[var(--metal-primary)] to-[var(--metal-secondary)]" />
                  </span>
                  <span>{isEn ? 'Hygiene & Clinical Standards' : 'Hygiène · Éthique & Confiance'}</span>
                </p>

                <h2
                  className={`font-display text-2xl sm:text-3xl font-bold text-balance ${tokens.headingTracking}`}
                >
                  {isEn
                    ? `Why families in ${contact.city} trust ${brand.shortName}`
                    : `Pourquoi choisir ${brand.shortName} à Concasseur`}
                </h2>

                <p className={`text-sm sm:text-base leading-relaxed ${mutedText}`}>
                  {isEn
                    ? 'Modern dental equipment, strict autoclave sterilization, clear treatment quotes before every act, and gentle care for children and adults.'
                    : brand.sterilizationNote || brand.description}
                </p>

                <div className={`pt-4 border-t ${dividerClass} grid grid-cols-3 gap-3`}>
                  {displayStats.map((stat) => (
                    <div key={stat.label}>
                      <p
                        className="font-display text-lg sm:text-2xl font-bold tabular-nums truncate"
                        style={{ color: isDark ? 'var(--metal-soft)' : 'var(--brand-primary)' }}
                      >
                        <AnimatedStatValue value={stat.value} />
                      </p>
                      <p className={`text-[11px] sm:text-xs mt-0.5 leading-snug ${mutedText}`}>{stat.label}</p>
                    </div>
                  ))}
                </div>

                {/* Spoken languages & Payment methods */}
                {(contact.languagesSpoken || contact.paymentMethods) && (
                  <div className={`pt-4 border-t ${dividerClass} space-y-2.5 text-xs`}>
                    {contact.languagesSpoken && contact.languagesSpoken.length > 0 && (
                      <div className="flex items-start gap-2">
                        <Globe className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
                        <div className="min-w-0">
                          <span className="font-semibold block">
                            {isEn ? 'Languages spoken:' : 'Langues parlées au cabinet :'}
                          </span>
                          <span className={mutedText}>{contact.languagesSpoken.join(' · ')}</span>
                        </div>
                      </div>
                    )}
                    {contact.paymentMethods && contact.paymentMethods.length > 0 && (
                      <div className="flex items-start gap-2">
                        <CreditCard className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
                        <div className="min-w-0">
                          <span className="font-semibold block">
                            {isEn ? 'Accepted payments:' : 'Règlements acceptés :'}
                          </span>
                          <span className={mutedText}>{contact.paymentMethods.join(' · ')}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Verified Facebook community link */}
                {contact.social?.facebook && (
                  <a
                    href={contact.social.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-2 flex items-center justify-between gap-3 p-3.5 rounded-xl border ${dividerClass} bg-sky-50/70 dark:bg-white/[0.04] hover:border-[#1877F2]/50 transition-colors`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 shrink-0 text-[#1877F2]"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                      </svg>
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">
                          {isEn ? 'Patient Reviews & Clinic Updates' : 'Avis & Conseils sur Facebook'}
                        </p>
                        <p className={`text-[11px] truncate ${mutedText}`}>
                          {isEn ? 'Read updates from Clinique Dentaire OSD Conakry' : 'Page officielle Clinique Dentaire OSD Conakry'}
                        </p>
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 shrink-0 text-[#1877F2]" aria-hidden="true" />
                  </a>
                )}
              </div>

              <div className="lg:col-span-7 space-y-4">
                {images?.secondaryUrl && (
                  <div className={`group relative overflow-hidden border ${dividerClass} ${tokens.radiusInner}`}>
                    <SmartImage
                      src={images.secondaryUrl}
                      alt={`${brand.name} — Stérilisation autoclave`}
                      categoryId={categoryId}
                      neighborhood={contact.neighborhood}
                      aspectClass="aspect-[16/9]"
                      imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-950/82 text-white text-[11px] font-semibold backdrop-blur-md border border-white/15">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#7DD3FC]" aria-hidden="true" />
                      <span>{isEn ? 'Strict Autoclave Sterilization' : 'Protocole Stérilisation Autoclave'}</span>
                    </span>
                  </div>
                )}

                {/* 4-step clinical sterilization strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {sterilizationSteps.map((step) => (
                    <div
                      key={step.title}
                      className={`p-3.5 border ${dividerClass} ${tokens.radiusInner} bg-sky-50/45 dark:bg-white/[0.025] space-y-1`}
                    >
                      <p className="text-xs font-bold" style={{ color: isDark ? 'var(--metal-soft)' : 'var(--brand-primary)' }}>
                        {step.title}
                      </p>
                      <p className={`text-xs leading-snug ${mutedText}`}>{step.detail}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {highlights.map((item, idx) => (
                    <div
                      key={item}
                      className={`luxury-card-rim p-3.5 border ${dividerClass} ${tokens.radiusInner} flex items-center gap-3`}
                    >
                      <span
                        className={`w-8 h-8 flex items-center justify-center shrink-0 border border-[var(--metal-secondary)]/40 dark:border-white/15 ${tokens.radiusInner}`}
                        style={{
                          backgroundColor: 'rgb(var(--brand-accent-rgb) / 0.14)',
                          color: isDark ? 'var(--metal-soft)' : 'var(--brand-primary)',
                        }}
                        aria-hidden="true"
                      >
                        {idx === 0 ? (
                          <Stethoscope className="w-4 h-4" />
                        ) : idx === 1 ? (
                          <ShieldCheck className="w-4 h-4" />
                        ) : idx === 2 ? (
                          <Sparkles className="w-4 h-4" />
                        ) : (
                          <Check className="w-4 h-4" />
                        )}
                      </span>
                      <p className="text-xs sm:text-sm font-semibold leading-snug">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
