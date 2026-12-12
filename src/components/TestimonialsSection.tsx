import { useRef, useState } from 'react';
import { Clock, ExternalLink, FileText, Globe, Quote, ShieldCheck, Star } from 'lucide-react';
import type { ResolvedClientConfig } from '../types/client';
import type { ThemeTokens } from '../utils/themeEngine';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { SpotlightCard } from './SpotlightCard';

interface TestimonialsSectionProps {
  config: ResolvedClientConfig;
  tokens: ThemeTokens;
}

function getInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'CL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function TestimonialsSection({ config, tokens }: TestimonialsSectionProps) {
  const { contact, testimonials, testimonialsSection, language, themeStyle } = config;
  const isEn = language === 'en';
  const isArchitectural = themeStyle === 'bold-industrial' || themeStyle === 'modern-clinical';

  const [reviewIndex, setReviewIndex] = useState(0);
  const reviewsCarouselRef = useRef<HTMLDivElement | null>(null);
  const {
    ref: headerRef,
    isVisible: headerVisible,
    reducedMotion,
  } = useRevealOnScroll<HTMLDivElement>();

  const {
    ref: cardsRef,
    isVisible: cardsVisible,
  } = useRevealOnScroll<HTMLDivElement>({
    threshold: 0.05,
    rootMargin: '0px 0px -20px 0px',
  });

  const items =
    testimonialsSection?.items && testimonialsSection.items.length > 0
      ? testimonialsSection.items
      : testimonialsSection?.testimonials && testimonialsSection.testimonials.length > 0
        ? testimonialsSection.testimonials
        : testimonials || [];

  if (!items || items.length === 0) {
    const commitments = isEn
      ? [
          {
            icon: FileText,
            title: 'Clear quote before care',
            detail: 'We walk through your dental exam and exact treatment options before starting.',
          },
          {
            icon: ShieldCheck,
            title: 'Autoclave hygiene 134 °C',
            detail: 'Sealed instrument kits and strictly single-use consumables for every patient.',
          },
          {
            icon: Clock,
            title: 'Same-day urgent relief',
            detail: 'Dedicated emergency slots Mon–Sat from 08:00 to 18:00 without lunch break.',
          },
          {
            icon: Globe,
            title: 'Multilingual reception',
            detail: (contact.languagesSpoken || ['Français', 'Soussou', 'Poular', 'Malinké', 'English']).join(' · '),
          },
        ]
      : [
          {
            icon: FileText,
            title: 'Devis clair avant chaque soin',
            detail: 'Nous vous expliquons l’examen clinique et le tarif exact avant toute intervention.',
          },
          {
            icon: ShieldCheck,
            title: 'Stérilisation autoclave 134 °C',
            detail: 'Instruments conditionnés sous sachets scellés et consommables à usage unique.',
          },
          {
            icon: Clock,
            title: 'Urgences reçues le jour même',
            detail: 'Accueil continu du lundi au samedi de 08h00 à 18h00 sans fermeture le midi.',
          },
          {
            icon: Globe,
            title: 'Accueil multilingue à Ratoma',
            detail: (contact.languagesSpoken || ['Français', 'Soussou', 'Poular', 'Malinké', 'English']).join(' · '),
          },
        ];

    return (
      <section
        id="communaute"
        className="scroll-mt-24 relative overflow-hidden py-12 sm:py-16 px-4 sm:px-6 text-white"
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(160deg, rgb(var(--brand-primary-rgb) / 1) 0%, rgb(var(--brand-secondary-rgb) / 0.92) 55%, #05223B 100%)',
          }}
          aria-hidden="true"
        />
        <div className="relative max-w-6xl mx-auto space-y-7">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className={`inline-flex items-center gap-2 ${tokens.kickerClass} text-[#7DD3FC]`}>
                <span>{isEn ? 'Patient Trust & Community' : 'Engagements & Communauté'}</span>
              </p>
              <h2 className={`font-display text-2xl sm:text-3xl font-bold text-white text-balance ${tokens.headingTracking}`}>
                {isEn
                  ? 'Transparent, reassuring care in Concasseur'
                  : 'Votre sourire entre des mains attentives à Conakry'}
              </h2>
            </div>
            <p className="text-sm text-white/80 max-w-md">
              {isEn
                ? 'Follow our verified channels for oral hygiene advice, real-time announcements, and direct patient support.'
                : 'Retrouvez nos conseils d’hygiène, annonces d’horaires et échanges patients sur nos canaux officiels.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {commitments.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`p-5 bg-white/[0.08] border border-white/15 backdrop-blur-sm ${tokens.radiusCard} space-y-2.5`}
                >
                  <span className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-white/10 border border-white/20 text-[#7DD3FC]">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-base font-bold text-white leading-snug">{item.title}</h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-white/80">{item.detail}</p>
                </div>
              );
            })}
          </div>

          {(contact.social?.facebook || contact.social?.tiktok) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {contact.social?.facebook && (
                <a
                  href={contact.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group flex items-center justify-between gap-4 p-5 bg-white/[0.09] hover:bg-white/[0.14] border border-white/20 transition-colors ${tokens.radiusCard}`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-xl bg-[#1877F2] text-white shadow-sm">
                      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
                        <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-sm sm:text-base font-bold text-white truncate">
                        Clinique Dentaire OSD Conakry
                      </p>
                      <p className="text-xs text-white/80 truncate">
                        {isEn
                          ? 'Official Facebook page · Patient updates & hours'
                          : 'Page Facebook officielle · Actualités & questions patients'}
                      </p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 shrink-0 text-[#7DD3FC] group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                </a>
              )}

              {contact.social?.tiktok && (
                <a
                  href={contact.social.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group flex items-center justify-between gap-4 p-5 bg-white/[0.09] hover:bg-white/[0.14] border border-white/20 transition-colors ${tokens.radiusCard}`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-xl bg-zinc-950 text-white border border-white/20 shadow-sm">
                      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3z" />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-sm sm:text-base font-bold text-white truncate">
                        @cliniquedentaireosd
                      </p>
                      <p className="text-xs text-white/80 truncate">
                        {isEn
                          ? 'TikTok · Oral care & prevention tips'
                          : 'TikTok · Conseils pratiques d’hygiène bucco-dentaire'}
                      </p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 shrink-0 text-[#7DD3FC] group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>
      </section>
    );
  }

  const avgRating = (
    items.reduce((acc, item) => acc + (item.note ?? item.rating ?? 5), 0) / items.length
  ).toFixed(1);

  const kickerText =
    testimonialsSection?.kicker?.trim() ||
    (isEn ? 'Client Reviews' : 'Avis Clients & Références');
  const titleText =
    testimonialsSection?.title?.trim() ||
    (isEn ? `Trusted across ${contact.city}` : `Retours de nos clients à ${contact.city}`);
  const subtitleText = testimonialsSection?.subtitle?.trim();
  const showRatingSummary = testimonialsSection?.showRatingSummary !== false;

  const handleReviewsScroll = () => {
    const container = reviewsCarouselRef.current;
    if (!container || items.length === 0) return;
    const firstChild = container.firstElementChild as HTMLElement | null;
    if (!firstChild) return;
    const stride = firstChild.offsetWidth + 16;
    if (stride <= 0) return;
    const nextIdx = Math.min(
      items.length - 1,
      Math.max(0, Math.round(container.scrollLeft / stride))
    );
    setReviewIndex(nextIdx);
  };

  const scrollToReview = (idx: number) => {
    const slide = reviewsCarouselRef.current?.children[idx] as HTMLElement | undefined;
    if (!slide) return;
    slide.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
      inline: 'start',
    });
    setReviewIndex(idx);
  };

  const gridCols =
    items.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3';

  return (
    <section
      id="temoignages"
      className="scroll-mt-24 relative overflow-hidden py-12 sm:py-16 px-4 sm:px-6 text-white"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(160deg, rgb(var(--brand-primary-rgb) / 1) 0%, rgb(var(--brand-secondary-rgb) / 0.9) 52%, #070B12 100%)',
        }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 pointer-events-none bg-black/30" aria-hidden="true" />
      <div
        className={`absolute inset-0 pointer-events-none ${
          isArchitectural ? 'bg-hero-grid' : 'bg-hero-dots'
        }`}
        style={{
          maskImage: 'radial-gradient(ellipse at 50% 45%, black 20%, transparent 78%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 45%, black 20%, transparent 78%)',
        }}
        aria-hidden="true"
      />
      <div
        className="aura-orb-a absolute -top-24 -left-16 w-[300px] h-[300px] sm:w-[420px] sm:h-[420px] rounded-full blur-3xl pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgb(var(--brand-accent-rgb) / 0.22) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />
      <div
        className="aura-orb-b absolute -bottom-24 -right-16 w-[320px] h-[320px] sm:w-[460px] sm:h-[460px] rounded-full blur-3xl pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgb(var(--brand-secondary-rgb) / 0.48) 0%, transparent 72%)',
        }}
        aria-hidden="true"
      />

      <div className="relative max-w-6xl mx-auto space-y-6">
        <div
          ref={headerRef}
          className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 ${
            !reducedMotion ? `reveal-item ${headerVisible ? 'is-revealed' : ''}` : ''
          }`}
        >
          <div className="space-y-1.5 max-w-2xl">
            <p
              className={`inline-flex items-center gap-2 ${tokens.kickerClass}`}
              style={{ color: 'var(--brand-accent)' }}
            >
              <span className="inline-flex items-center gap-1.5" aria-hidden="true">
                <span className="w-1.5 h-1.5 rotate-45 border border-[var(--metal-primary)]/80 bg-gradient-to-br from-[var(--metal-primary)] to-[var(--metal-secondary)] shadow-[0_0_8px_rgb(var(--metal-rgb)/0.7)]" />
                <span className="inline-block w-4 h-[1.5px] rounded-full bg-gradient-to-r from-[var(--metal-primary)] to-[var(--metal-secondary)]" />
              </span>
              <span>{kickerText}</span>
            </p>
            <h2
              className={`font-display text-2xl sm:text-3xl font-bold text-white text-balance ${tokens.headingTracking}`}
            >
              {titleText}
            </h2>
            {subtitleText && (
              <p className="text-sm leading-relaxed text-white/75">{subtitleText}</p>
            )}
          </div>

          {showRatingSummary && (
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-white/85 shrink-0">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[var(--metal-primary)]/45 font-semibold text-white tabular-nums backdrop-blur-sm">
                <Star
                  className="w-3.5 h-3.5 fill-current"
                  style={{ color: 'var(--metal-primary)' }}
                  aria-hidden="true"
                />
                <span>{avgRating} / 5</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-white/80">
                <ShieldCheck
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: 'var(--metal-soft)' }}
                  aria-hidden="true"
                />
                <span>
                  {items.length} {isEn ? 'verified reviews' : 'retours vérifiés'} ·{' '}
                  {contact.city}
                </span>
              </span>
            </div>
          )}
        </div>

        <div
          ref={(node) => {
            reviewsCarouselRef.current = node;
            cardsRef.current = node;
          }}
          onScroll={handleReviewsScroll}
          className={`flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 -mx-4 px-4 md:mx-0 md:px-0 md:pb-0 md:grid ${gridCols} md:gap-5 md:overflow-visible`}
        >
          {items.map((item, idx) => {
            const clientName =
              item.client?.trim() || item.nom?.trim() || item.name?.trim() || (isEn ? 'Client' : 'Client vérifié');
            const ratingNum = Math.max(1, Math.min(5, Math.round(Number(item.note ?? item.rating ?? 5))));
            const commentText =
              item.commentaire?.trim() || item.comment?.trim() || item.quote?.trim() || item.avis?.trim() || '';
            const contextText = item.roleOrContext?.trim() || item.fonction?.trim() || '';
            const locationText = item.neighborhood?.trim() || item.quartier?.trim() || '';
            const contextSubtitle = [contextText, locationText].filter(Boolean).join(' · ');

            return (
              <SpotlightCard
                key={`${clientName}-${idx}`}
                as="article"
                reveal={false}
                glowColor="rgb(var(--metal-rgb) / 0.24)"
                className={`luxury-card-rim shrink-0 w-[84vw] sm:w-[62vw] md:w-auto snap-start flex flex-col justify-between p-5 sm:p-6 bg-white/[0.08] border border-white/15 backdrop-blur-md shadow-[0_18px_38px_-14px_rgba(0,0,0,0.45)] ${tokens.radiusCard} hover:-translate-y-0.5 hover:bg-white/[0.12] hover:border-[var(--metal-primary)]/45 ${
                  !reducedMotion ? `reveal-item ${cardsVisible ? 'is-revealed' : ''}` : ''
                }`}
                style={{
                  transitionDelay: !reducedMotion ? `${idx * 90}ms` : undefined,
                }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 w-3.5 h-3.5 border-t-2 border-l-2 border-[var(--metal-primary)]/45 rounded-tl-[inherit] opacity-60 group-hover:opacity-100 transition-opacity"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 right-0 w-3.5 h-3.5 border-b-2 border-r-2 border-[var(--metal-secondary)]/45 rounded-br-[inherit] opacity-60 group-hover:opacity-100 transition-opacity"
                />
                <div className="relative z-10 space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="flex items-center gap-1"
                      aria-label={
                        isEn ? `Rated ${ratingNum} out of 5` : `Note ${ratingNum} sur 5`
                      }
                    >
                      {Array.from({ length: ratingNum }).map((_, starIdx) => (
                        <Star
                          key={starIdx}
                          className="w-4 h-4 fill-current"
                          style={{ color: 'var(--metal-primary)' }}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <Quote
                      className="w-5 h-5 opacity-35 shrink-0"
                      style={{ color: 'var(--metal-soft)' }}
                      aria-hidden="true"
                    />
                  </div>

                  <p className="text-sm leading-relaxed text-white/92">« {commentText} »</p>
                </div>

                <div className="relative z-10 pt-4 mt-5 border-t border-white/15 flex items-center gap-3">
                  <span
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full shrink-0 text-xs font-bold tracking-wider border border-[var(--metal-primary)]/50 bg-white/10 text-white"
                    style={{ color: 'var(--metal-soft)' }}
                    aria-hidden="true"
                  >
                    {getInitials(clientName)}
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-semibold text-white truncate">{clientName}</p>
                    {contextSubtitle ? (
                      <p className="text-xs text-[var(--metal-secondary)]/85 truncate">{contextSubtitle}</p>
                    ) : (
                      <p className="text-xs text-[var(--metal-secondary)]/85 truncate">{contact.city}</p>
                    )}
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>

        {items.length > 1 && (
          <div
            className={`md:hidden flex items-center justify-center gap-2 pt-1 ${
              !reducedMotion ? `reveal-item ${headerVisible ? 'is-revealed' : ''}` : ''
            }`}
            style={!reducedMotion ? { transitionDelay: '120ms' } : undefined}
            role="tablist"
            aria-label={isEn ? 'Client testimonials' : 'Navigation avis clients'}
          >
            {items.map((item, idx) => {
              const active = reviewIndex === idx;
              const clientName =
                item.client?.trim() || item.nom?.trim() || item.name?.trim() || `Avis ${idx + 1}`;
              return (
                <button
                  key={`${clientName}-dot-${idx}`}
                  type="button"
                  onClick={() => scrollToReview(idx)}
                  aria-label={
                    isEn ? `Go to review ${idx + 1}` : `Aller à l’avis ${idx + 1}`
                  }
                  aria-current={active ? 'true' : undefined}
                  className={`h-2.5 rounded-full transition-all duration-200 ${
                    active
                      ? 'w-7 bg-gradient-to-r from-[var(--metal-primary)] to-[var(--metal-secondary)] shadow-xs'
                      : 'w-2.5 bg-white/30 hover:bg-[var(--metal-primary)]/60'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
