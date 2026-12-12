import { useEffect, useState } from 'react';
import {
  ArrowDownRight,
  Check,
  CheckCheck,
  Clock,
  Copy,
  HeartPulse,
  Info,
  MessageCircle,
  RotateCcw,
  ScanLine,
  ShieldCheck,
  Smile,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react';
import type { ResolvedClientConfig, ServiceItem } from '../types/client';
import type { ThemeTokens } from '../utils/themeEngine';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { useHydrated } from '../hooks/useHydrated';
import { getServiceFilterTabs } from '../utils/themeEngine';
import { buildQuickRequestMessage, buildServiceInquiryUrl, buildWhatsAppUrl } from '../utils/whatsapp';
import { SectionSkeleton } from './SectionSkeleton';
import { SmartImage } from './SmartImage';
import { SpotlightCard } from './SpotlightCard';

interface ServicesSectionProps {
  config: ResolvedClientConfig;
  tokens: ThemeTokens;
  selectedServices?: string[];
  onToggleService?: (title: string) => void;
  onClearServices?: () => void;
  isLoading?: boolean;
}

export function ServicesSection({
  config,
  tokens,
  selectedServices,
  onToggleService,
  onClearServices,
  isLoading = false,
}: ServicesSectionProps) {
  const { services, brand, contact, language, palette, categoryId } = config;
  const isEn = language === 'en';
  const isDark = palette.surfaceMode === 'dark';
  const hydrated = useHydrated();

  const filterTabs = getServiceFilterTabs(services, language);
  const [activeTab, setActiveTab] = useState<string>(filterTabs[0] ?? '');
  const [localSelectedServices, setLocalSelectedServices] = useState<string[]>([]);
  const [copiedQuickPreview, setCopiedQuickPreview] = useState(false);
  const [detailService, setDetailService] = useState<ServiceItem | null>(null);
  const { ref: headerRef, isVisible: headerVisible, reducedMotion } =
    useRevealOnScroll<HTMLDivElement>();

  // Sync activeTab if language switches
  useEffect(() => {
    setActiveTab(filterTabs[0] ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, categoryId]);

  useEffect(() => {
    if (!detailService) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDetailService(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [detailService]);

  const activeServiceTitles =
    selectedServices !== undefined ? selectedServices : localSelectedServices;

  const toggleServiceSelection = (title: string) => {
    if (onToggleService) {
      onToggleService(title);
    } else {
      setLocalSelectedServices((prev) =>
        prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]
      );
    }
    setCopiedQuickPreview(false);
  };

  const clearAllSelections = () => {
    if (onClearServices) {
      onClearServices();
    } else {
      setLocalSelectedServices([]);
    }
    setCopiedQuickPreview(false);
  };

  const selectionSignature = activeServiceTitles.join('|');
  useEffect(() => {
    setCopiedQuickPreview(false);
  }, [selectionSignature]);

  const selectedServiceObjects = services.filter((item) =>
    activeServiceTitles.includes(item.title)
  );

  const quickPreviewMessage =
    selectedServiceObjects.length > 0
      ? buildQuickRequestMessage({
          brandName: brand.shortName,
          needType:
            selectedServiceObjects.length > 1
              ? isEn
                ? `Care Request (${selectedServiceObjects.length} treatments)`
                : `Demande de soins (${selectedServiceObjects.length} pôles)`
              : isEn
                ? 'Treatment Inquiry'
                : 'Demande de rendez-vous / info',
          selectedItem: selectedServiceObjects
            .map((item) => `${item.title}${item.duration ? ` · ${item.duration}` : ''}`)
            .join(' + '),
          neighborhood: contact.neighborhood,
          lang: language,
        })
      : '';

  const quickPreviewWaHref =
    selectedServiceObjects.length > 0
      ? buildWhatsAppUrl(contact.whatsapp, quickPreviewMessage)
      : '';

  const handleCopyQuickPreview = async () => {
    if (!quickPreviewMessage) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(quickPreviewMessage);
      } else {
        throw new Error('Clipboard unavailable');
      }
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = quickPreviewMessage;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedQuickPreview(true);
    window.setTimeout(() => setCopiedQuickPreview(false), 2000);
  };

  const visibleServices =
    !activeTab || activeTab === filterTabs[0]
      ? services
      : services.filter((item) => item.tag === activeTab);

  const cardSurface = isDark ? tokens.surfaceCardDark : tokens.surfaceCardLight;
  const mutedText = isDark ? 'text-zinc-300' : 'text-zinc-600';
  const subtleMeta = isDark ? 'text-zinc-400' : 'text-zinc-500';
  const dividerClass = isDark ? tokens.borderDark : tokens.borderLight;

  const gridCols =
    visibleServices.length === 1
      ? 'grid-cols-1 max-w-2xl'
      : visibleServices.length === 2 || visibleServices.length === 4
        ? 'grid-cols-1 md:grid-cols-2'
        : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  const renderDentalIcon = (service: ServiceItem, idx: number) => {
    const iconClass = 'w-4 h-4 shrink-0';
    const tagLower = service.tag.toLowerCase();
    const titleLower = service.title.toLowerCase();
    if (tagLower.includes('diagnostic') || titleLower.includes('radio')) {
      return <ScanLine className={iconClass} aria-hidden="true" />;
    }
    if (tagLower.includes('urgence') || tagLower.includes('chirurgie')) {
      return <HeartPulse className={iconClass} aria-hidden="true" />;
    }
    if (titleLower.includes('blanchiment') || titleLower.includes('sourire')) {
      return <Smile className={iconClass} aria-hidden="true" />;
    }
    if (titleLower.includes('détartrage') || tagLower.includes('prévention')) {
      return <ShieldCheck className={iconClass} aria-hidden="true" />;
    }
    return idx % 2 === 0 ? (
      <Stethoscope className={iconClass} aria-hidden="true" />
    ) : (
      <Sparkles className={iconClass} aria-hidden="true" />
    );
  };

  if (isLoading || !hydrated) {
    return (
      <SectionSkeleton
        variant="services"
        tokens={tokens}
        isDark={isDark}
        cardCount={services.length || 3}
      />
    );
  }

  return (
    <section id="services" className="scroll-mt-24 relative overflow-x-clip py-12 sm:py-16 px-4 sm:px-6">
      <div className="relative max-w-6xl mx-auto space-y-7">
        <div
          ref={headerRef}
          className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 ${
            !reducedMotion ? `reveal-item ${headerVisible ? 'is-revealed' : ''}` : ''
          }`}
        >
          <div className="space-y-2 max-w-2xl">
            <p className={`inline-flex items-center gap-2 ${tokens.kickerClass}`} style={{ color: 'var(--brand-accent-ink)' }}>
              <span className="inline-flex items-center gap-1.5" aria-hidden="true">
                <span className="w-1.5 h-1.5 rotate-45 border border-[var(--metal-primary)]/80 bg-gradient-to-br from-[var(--metal-primary)] to-[var(--metal-secondary)] shadow-[0_0_8px_rgb(var(--metal-rgb)/0.7)]" />
                <span className="inline-block w-4 h-[1.5px] rounded-full bg-gradient-to-r from-[var(--metal-primary)] to-[var(--metal-secondary)]" />
              </span>
              <span>{isEn ? 'Dental Specialties' : 'Nos pôles de soins'}</span>
            </p>
            <h2
              className={`font-display text-2xl sm:text-3xl font-bold text-balance ${tokens.headingTracking}`}
            >
              {isEn
                ? 'Comprehensive, gentle & transparent dental care'
                : 'Des soins dentaires complets, doux et transparents'}
            </h2>
          </div>
          <p className={`text-sm max-w-sm ${mutedText}`}>
            {isEn
              ? 'View treatment details, compare options, or launch a pre-filled WhatsApp booking.'
              : 'Consultez le déroulement d’une séance, sélectionnez plusieurs soins ou écrivez directement sur WhatsApp.'}
          </p>
        </div>

        {/* Screen-reader live filter feedback */}
        <p className="sr-only" aria-live="polite">
          {isEn
            ? `Showing ${visibleServices.length} dental treatments`
            : `${visibleServices.length} soins affichés`}
        </p>

        {/* Interactive Specialty Filter Tabs */}
        {filterTabs.length > 0 && (
          <div
            className={`flex items-center gap-3 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 ${
              !reducedMotion ? `reveal-item ${headerVisible ? 'is-revealed' : ''}` : ''
            }`}
            style={!reducedMotion ? { transitionDelay: '70ms' } : undefined}
            role="group"
            aria-label={isEn ? 'Filter services by specialty' : 'Filtrer les soins par spécialité'}
          >
            {filterTabs.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  aria-pressed={active}
                  className={`transform-gpu min-h-[44px] px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 border transition-all duration-200 ${
                    reducedMotion ? '' : 'active:scale-[0.97]'
                  } ${tokens.radiusButton} ${
                    active
                      ? 'specular-pill-active shadow-md ring-1 ring-[var(--metal-primary)]/60'
                      : `${dividerClass} ${
                          isDark
                            ? 'bg-zinc-900/80 text-zinc-300 hover:bg-zinc-800 hover:border-[var(--metal-secondary)]/60 hover:text-white'
                            : 'bg-white text-zinc-700 hover:bg-zinc-50 hover:border-[var(--metal-secondary)] hover:text-zinc-950'
                        }`
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--brand-primary)',
                          color: 'var(--brand-on-primary)',
                        }
                      : undefined
                  }
                >
                  <span className="inline-flex items-center gap-1.5">
                    {active && (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[var(--metal-primary)] to-[var(--metal-secondary)] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span>{tab}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {visibleServices.length === 0 ? (
          <div className={`p-8 text-center space-y-3 border ${dividerClass} ${cardSurface} ${tokens.radiusCard}`}>
            <p className={`text-sm ${mutedText}`}>
              {isEn ? 'No treatment matches this filter.' : 'Aucun soin ne correspond à ce filtre.'}
            </p>
            <button
              type="button"
              onClick={() => setActiveTab(filterTabs[0] ?? '')}
              className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 text-xs font-semibold border ${dividerClass} ${tokens.radiusButton}`}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isEn ? 'Show all treatments' : 'Afficher tous les soins'}</span>
            </button>
          </div>
        ) : (
          <div key={`${categoryId}-${activeTab || 'all'}`} className="relative">
            <div className={`relative z-10 grid ${gridCols} gap-4 sm:gap-5 animate-state-swap`}>
              {visibleServices.map((service, index) => {
                const waHref = buildServiceInquiryUrl(
                  contact.whatsapp,
                  brand.shortName,
                  service.title,
                  language
                );
                const numPrefix = String(index + 1).padStart(2, '0');
                const isSelected = activeServiceTitles.includes(service.title);

                return (
                  <div
                    key={`${categoryId}-${activeTab || 'all'}-${service.title}`}
                    className="group/service relative flex"
                  >
                    <SpotlightCard
                      as="article"
                      reveal={activeTab === (filterTabs[0] ?? '')}
                      staggerMs={index * 70}
                      className={`relative z-10 w-full luxury-card-rim flex flex-col justify-between ${cardSurface} ${tokens.radiusCard} ${tokens.shadowCard} transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:border-[var(--metal-primary)]/75 ${
                        isSelected ? 'specular-card-selected -translate-y-1 ring-1 ring-[var(--metal-primary)]/50' : ''
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute top-0 left-0 w-3.5 h-3.5 border-t-2 border-l-2 rounded-tl-[inherit] transition-all duration-300 ${
                          isSelected
                            ? 'border-[var(--metal-primary)] opacity-100'
                            : 'border-[var(--metal-primary)]/50 opacity-0 group-hover/service:opacity-100'
                        }`}
                      />
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute bottom-0 right-0 w-3.5 h-3.5 border-b-2 border-r-2 rounded-br-[inherit] transition-all duration-300 ${
                          isSelected
                            ? 'border-[var(--metal-secondary)] opacity-100'
                            : 'border-[var(--metal-secondary)]/50 opacity-0 group-hover/service:opacity-100'
                        }`}
                      />

                      {service.imageUrl && (
                        <button
                          type="button"
                          onClick={() => setDetailService(service)}
                          aria-label={
                            isEn
                              ? `View details for ${service.title}`
                              : `Voir le détail du soin : ${service.title}`
                          }
                          className="relative overflow-hidden text-left w-full focus-visible:outline-none"
                        >
                          <SmartImage
                            src={service.imageUrl}
                            alt={service.title}
                            categoryId={categoryId}
                            neighborhood={contact.neighborhood}
                            aspectClass="aspect-[16/10]"
                            imgClassName="transition-transform duration-700 ease-out group-hover/service:scale-105"
                          />
                          <span
                            className="absolute top-3 left-3 inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-950/80 backdrop-blur-md text-xs font-mono-tabular font-bold border border-[var(--metal-secondary)]/35 shadow-xs"
                            style={{ color: 'var(--metal-soft)' }}
                            aria-hidden="true"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[var(--metal-primary)] to-[var(--metal-secondary)]" />
                            <span>{numPrefix}</span>
                          </span>

                          {service.recommended && !isSelected && (
                            <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#073B66]/92 backdrop-blur-md text-[11px] font-semibold text-white border border-sky-300/45 shadow-sm">
                              <Stethoscope className="w-3 h-3 shrink-0 text-[#7DD3FC]" aria-hidden="true" />
                              <span>{isEn ? '1st Visit' : '1ère visite'}</span>
                            </span>
                          )}

                          {isSelected && (
                            <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-950/90 backdrop-blur-md text-[11px] font-semibold text-[var(--metal-soft)] border border-[var(--metal-primary)]/75 shadow-sm animate-state-swap">
                              <Check className="w-3 h-3 shrink-0 text-[var(--metal-primary)]" aria-hidden="true" />
                              <span>{isEn ? 'Selected' : 'Sélectionné'}</span>
                            </span>
                          )}

                          {service.steps && service.steps.length > 0 && (
                            <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-950/75 backdrop-blur-md text-[11px] font-medium text-white/95 border border-white/15 opacity-95 group-hover/service:bg-[#073B66]/95 transition-colors">
                              <Info className="w-3 h-3 shrink-0 text-[#7DD3FC]" aria-hidden="true" />
                              <span>
                                {service.steps.length} {isEn ? 'steps' : 'étapes'}
                              </span>
                            </span>
                          )}
                        </button>
                      )}

                      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <div className="inline-flex items-center gap-2 text-xs font-semibold">
                              <span
                                className={`w-7 h-7 flex items-center justify-center shrink-0 border border-[var(--metal-secondary)]/45 dark:border-white/15 group-hover/service:border-[var(--metal-primary)]/75 transition-colors ${tokens.radiusInner}`}
                                style={{
                                  backgroundColor: 'rgb(var(--brand-secondary-rgb) / 0.12)',
                                  color: isDark ? 'var(--metal-soft)' : 'var(--brand-secondary)',
                                }}
                              >
                                {renderDentalIcon(service, index)}
                              </span>
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border border-[var(--metal-secondary)]/35 dark:border-white/15 bg-black/[0.02] dark:bg-white/[0.03] text-zinc-700 dark:text-zinc-300">
                                {service.tag}
                              </span>
                            </div>

                            {service.duration && (
                              <span className={`inline-flex items-center gap-1 text-xs font-medium tabular-nums ${subtleMeta}`}>
                                <Clock className="w-3.5 h-3.5 shrink-0 text-[var(--brand-accent-ink)]" aria-hidden="true" />
                                <span>{service.duration}</span>
                              </span>
                            )}
                          </div>

                          <h3 className="font-display text-lg sm:text-xl font-bold leading-snug">
                            {service.title}
                          </h3>

                          <p className={`text-sm leading-relaxed ${mutedText}`}>{service.description}</p>

                          {(service.comfortNote || service.priceOrNote) && (
                            <p
                              className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-semibold"
                              style={{ color: 'var(--brand-accent-ink)' }}
                            >
                              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>{service.comfortNote || service.priceOrNote}</span>
                              {service.comfortNote && service.priceOrNote && (
                                <>
                                  <span aria-hidden="true" className="opacity-50">
                                    ·
                                  </span>
                                  <span>{service.priceOrNote}</span>
                                </>
                              )}
                            </p>
                          )}
                        </div>

                        <div className={`pt-4 mt-5 border-t ${dividerClass} space-y-2.5`}>
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => setDetailService(service)}
                              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-semibold border border-sky-900/15 dark:border-white/15 bg-sky-50/55 dark:bg-white/[0.04] hover:border-[var(--metal-primary)]/60 transition-colors ${tokens.radiusButton}`}
                              style={{ color: isDark ? 'var(--metal-soft)' : 'var(--brand-primary)' }}
                            >
                              <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>{isEn ? 'Visit steps' : 'Déroulement'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleServiceSelection(service.title)}
                              aria-pressed={isSelected}
                              className={`transform-gpu inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-semibold border transition-all duration-150 ${
                                reducedMotion ? '' : 'active:scale-[0.97]'
                              } ${tokens.radiusButton} ${
                                isSelected
                                  ? 'specular-pill-active shadow-sm'
                                  : `${dividerClass} hover:border-[var(--metal-primary)]/70 hover:bg-black/5 dark:hover:bg-white/5`
                              }`}
                              style={
                                isSelected
                                  ? {
                                      backgroundColor: 'var(--brand-primary)',
                                      color: 'var(--brand-on-primary)',
                                    }
                                  : undefined
                              }
                            >
                              {isSelected ? (
                                <>
                                  <Check className="w-3.5 h-3.5 shrink-0 text-[var(--metal-soft)]" aria-hidden="true" />
                                  <span>{isEn ? 'Selected' : 'Ajouté'}</span>
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-3.5 h-3.5 shrink-0 text-[var(--brand-accent-ink)]" aria-hidden="true" />
                                  <span>{isEn ? 'Add to visit' : 'Ajouter au RDV'}</span>
                                </>
                              )}
                            </button>
                          </div>

                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`btn-sheen transform-gpu inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap w-full border border-[var(--metal-primary)]/50 shadow-sm transition-all duration-150 hover:opacity-95 hover:border-[var(--metal-primary)] ${
                              reducedMotion ? '' : 'active:scale-[0.97]'
                            } ${tokens.radiusButton}`}
                            style={{
                              backgroundColor: isSelected ? 'var(--brand-primary)' : 'rgb(var(--brand-primary-rgb) / 0.1)',
                              color: isSelected ? 'var(--brand-on-primary)' : isDark ? '#ffffff' : 'var(--brand-primary)',
                            }}
                          >
                            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>{isEn ? 'Book on WhatsApp' : 'Prendre RDV sur WhatsApp'}</span>
                          </a>
                        </div>
                      </div>
                    </SpotlightCard>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Sticky Desktop / Inline Interactive Selection Bar */}
        {selectedServiceObjects.length > 0 && (
          <div
            key={selectionSignature}
            role="region"
            aria-live="polite"
            aria-label={isEn ? 'Quick WhatsApp Quote Preview' : 'Récapitulatif de votre sélection'}
            className={`md:sticky md:bottom-4 z-30 animate-state-swap animate-preview-sync relative overflow-hidden p-4 sm:p-5 border border-[var(--metal-primary)]/60 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl ${tokens.radiusCard} shadow-xl`}
            style={{
              boxShadow:
                '0 18px 36px -14px rgb(var(--metal-rgb) / 0.25), inset 0 1px 0 rgb(var(--metal-secondary-rgb) / 0.45)',
            }}
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] luxe-hairline" aria-hidden="true" />
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-2 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider" style={{ color: 'var(--brand-accent-ink)' }}>
                    <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{isEn ? 'Your Selected Care' : 'Votre demande préparée'}</span>
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border border-[var(--metal-primary)]/50 bg-[var(--metal-primary)]/12 text-[#073B66] dark:text-[#7DD3FC] tabular-nums">
                    {selectedServiceObjects.length}{' '}
                    {selectedServiceObjects.length > 1
                      ? isEn
                        ? 'treatments selected'
                        : 'soins sélectionnés'
                      : isEn
                        ? 'treatment selected'
                        : 'soin sélectionné'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {selectedServiceObjects.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => toggleServiceSelection(item.title)}
                      aria-label={isEn ? `Remove ${item.title}` : `Retirer ${item.title}`}
                      className={`inline-flex items-center gap-1.5 min-h-[32px] px-2.5 py-1 rounded-full text-xs font-medium border ${dividerClass} hover:border-[var(--metal-primary)]/65 transition-colors`}
                    >
                      <span className="truncate max-w-[200px]">{item.title}</span>
                      <X className="w-3 h-3 shrink-0 opacity-70" aria-hidden="true" />
                    </button>
                  ))}
                </div>

                <div className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${subtleMeta}`}>
                  <CheckCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>
                    {isEn
                      ? 'Synced with the appointment builder & contact form below.'
                      : 'Synchronisé avec le préparateur de RDV et le formulaire ci-dessous.'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyQuickPreview}
                  className={`transform-gpu inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs font-semibold border transition-all duration-150 active:scale-[0.97] ${tokens.radiusButton} ${
                    copiedQuickPreview
                      ? 'border-[var(--metal-primary)]/75 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                      : `${dividerClass} hover:border-[var(--metal-secondary)]`
                  }`}
                >
                  {copiedQuickPreview ? (
                    <>
                      <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{isEn ? 'Copied' : 'Copié'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
                      <span>{isEn ? 'Copy' : 'Copier'}</span>
                    </>
                  )}
                </button>

                <a
                  href="#offres"
                  className={`transform-gpu inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs font-semibold border ${dividerClass} hover:border-[var(--metal-primary)]/60 transition-all duration-150 active:scale-[0.97] ${tokens.radiusButton}`}
                >
                  <span>{isEn ? 'Pick timing' : 'Choisir un créneau'}</span>
                  <ArrowDownRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>

                <a
                  href={quickPreviewWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`btn-sheen transform-gpu inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap border border-[var(--metal-primary)]/60 shadow-sm hover:opacity-95 active:scale-[0.97] transition-all duration-150 ${tokens.radiusButton}`}
                  style={{
                    backgroundColor: 'var(--brand-primary)',
                    color: 'var(--brand-on-primary)',
                  }}
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isEn ? 'Send on WhatsApp' : 'Envoyer sur WhatsApp'}</span>
                </a>

                <button
                  type="button"
                  onClick={clearAllSelections}
                  aria-label={isEn ? 'Clear selected services' : 'Effacer la sélection'}
                  className={`transform-gpu inline-flex items-center justify-center min-h-[44px] min-w-[44px] border ${dividerClass} hover:border-[var(--metal-secondary)] active:scale-[0.97] transition-all duration-150 ${tokens.radiusButton}`}
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Treatment Step-by-Step Detail Modal */}
      {detailService && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-zinc-950/75 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={detailService.title}
          onClick={() => setDetailService(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`animate-state-swap relative w-full sm:max-w-lg max-h-[88vh] overflow-y-auto border ${dividerClass} ${
              isDark ? 'bg-zinc-900 text-zinc-100' : 'bg-white text-zinc-900'
            } rounded-t-2xl sm:rounded-2xl shadow-2xl`}
          >
            <div className="h-[2px] w-full luxe-hairline" aria-hidden="true" />
            {detailService.imageUrl && (
              <div className="relative">
                <SmartImage
                  src={detailService.imageUrl}
                  alt={detailService.title}
                  categoryId={categoryId}
                  neighborhood={contact.neighborhood}
                  aspectClass="aspect-[16/9]"
                  priority
                />
                <button
                  type="button"
                  onClick={() => setDetailService(null)}
                  aria-label={isEn ? 'Close treatment details' : 'Fermer'}
                  className="absolute top-3 right-3 inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full bg-zinc-950/80 text-white border border-white/20 hover:bg-zinc-900 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span
                  className="font-bold uppercase tracking-wider"
                  style={{ color: 'var(--brand-accent-ink)' }}
                >
                  {detailService.tag}
                </span>
                {detailService.duration && (
                  <span className={`inline-flex items-center gap-1 font-semibold tabular-nums ${mutedText}`}>
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{detailService.duration}</span>
                  </span>
                )}
              </div>

              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug">
                  {detailService.title}
                </h3>
                {!detailService.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setDetailService(null)}
                    aria-label={isEn ? 'Close' : 'Fermer'}
                    className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border border-black/10 dark:border-white/15 shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>

              <p className={`text-sm leading-relaxed ${mutedText}`}>{detailService.description}</p>

              {detailService.steps && detailService.steps.length > 0 && (
                <div className={`p-4 rounded-xl border ${dividerClass} bg-sky-50/50 dark:bg-white/[0.03] space-y-2.5`}>
                  <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--brand-accent-ink)' }}>
                    {isEn ? 'During your visit' : 'Déroulement de la séance'}
                  </p>
                  <ol className="space-y-2">
                    {detailService.steps.map((step, stepIdx) => (
                      <li key={step} className="flex items-start gap-2.5 text-sm leading-snug">
                        <span
                          className="inline-flex items-center justify-center w-5 h-5 rounded-full text-[11px] font-bold shrink-0 mt-0.5"
                          style={{
                            backgroundColor: 'var(--brand-primary)',
                            color: 'var(--brand-on-primary)',
                          }}
                        >
                          {stepIdx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    toggleServiceSelection(detailService.title);
                    setDetailService(null);
                  }}
                  className={`inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 text-sm font-semibold border ${dividerClass} hover:border-[var(--metal-primary)] transition-colors ${tokens.radiusButton}`}
                >
                  <Sparkles className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
                  <span>
                    {activeServiceTitles.includes(detailService.title)
                      ? isEn
                        ? 'Remove from selection'
                        : 'Retirer de la sélection'
                      : isEn
                        ? 'Add to my booking list'
                        : 'Ajouter à ma demande'}
                  </span>
                </button>

                <a
                  href={buildServiceInquiryUrl(contact.whatsapp, brand.shortName, detailService.title, language)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`btn-sheen flex-1 inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 text-sm font-semibold border border-[var(--metal-primary)]/50 shadow-sm ${tokens.radiusButton}`}
                  style={{
                    backgroundColor: 'var(--brand-primary)',
                    color: 'var(--brand-on-primary)',
                  }}
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isEn ? 'Book this treatment' : 'Prendre RDV pour ce soin'}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
