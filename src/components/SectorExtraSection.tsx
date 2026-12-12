import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Check,
  CheckCheck,
  Copy,
  MessageCircle,
  MessageSquare,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import type { ResolvedClientConfig } from '../types/client';
import type { ThemeTokens } from '../utils/themeEngine';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import {
  buildQuickRequestMessage,
  buildQuickRequestUrl,
  buildSectorInquiryUrl,
  buildSmsHref,
} from '../utils/whatsapp';
import { SpotlightCard } from './SpotlightCard';

interface SectorExtraSectionProps {
  config: ResolvedClientConfig;
  tokens: ThemeTokens;
  selectedServices?: string[];
  onClearSelectedServices?: () => void;
}

export function SectorExtraSection({
  config,
  tokens,
  selectedServices = [],
  onClearSelectedServices,
}: SectorExtraSectionProps) {
  const { sectorExtra, brand, contact, language, palette } = config;
  const isEn = language === 'en';
  const isDark = palette.surfaceMode === 'dark';

  const cardSurface = isDark ? tokens.surfaceCardDark : tokens.surfaceCardLight;
  const mutedText = isDark ? 'text-zinc-300' : 'text-zinc-600';
  const subtleMeta = isDark ? 'text-zinc-400' : 'text-zinc-500';
  const dividerClass = isDark ? tokens.borderDark : tokens.borderLight;

  const quickOpts = sectorExtra.quickOptions ?? [];
  const secondaryOpts = sectorExtra.secondaryOptions ?? [];

  const defaultIntentChips = isEn
    ? ['Book Appointment', 'Dental Emergency', 'Request Estimate', 'Ask a Question']
    : ['Prendre rendez-vous', 'Urgence dentaire', 'Demander un devis', 'Poser une question'];

  const timeSlotChips = isEn
    ? ['Morning (08h–12h)', 'Afternoon (12h–18h)']
    : ['Matin (08h–12h)', 'Après-midi (12h–18h)'];

  const patientTypeChips = isEn
    ? ['New patient', 'Returning patient']
    : ['Nouveau patient', 'Patient suivi'];

  const symptomChips = isEn
    ? ['Acute pain', 'Swelling / Abscess', 'Broken tooth', 'Routine scaling']
    : ['Douleur aiguë', 'Gonflement / Abcès', 'Dent cassée', 'Détartrage / Bilan'];

  const [intentChip, setIntentChip] = useState<string>(defaultIntentChips[0]);
  const [selectedPrimary, setSelectedPrimary] = useState<string>(quickOpts[0] ?? '');
  const [selectedTiming, setSelectedTiming] = useState<string>(secondaryOpts[1] ?? secondaryOpts[0] ?? '');
  const [selectedSlot, setSelectedSlot] = useState<string>(timeSlotChips[0]);
  const [patientType, setPatientType] = useState<string>(patientTypeChips[0]);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [hasPriorXray, setHasPriorXray] = useState<boolean>(false);
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);
  const [visitorName, setVisitorName] = useState<string>('');
  const [customNote, setCustomNote] = useState<string>('');
  const [copiedMessage, setCopiedMessage] = useState<boolean>(false);
  const [syncPulseCount, setSyncPulseCount] = useState<number>(0);
  const [isSyncedFlash, setIsSyncedFlash] = useState<boolean>(false);
  const prevPreviewRef = useRef<string | null>(null);
  const builderPanelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setIntentChip(defaultIntentChips[0]);
    setSelectedPrimary(quickOpts[0] ?? '');
    setSelectedTiming(secondaryOpts[1] ?? secondaryOpts[0] ?? '');
    setSelectedSlot(timeSlotChips[0]);
    setPatientType(patientTypeChips[0]);
    setSelectedSymptoms([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const { ref: headerRef, isVisible: headerVisible, reducedMotion } =
    useRevealOnScroll<HTMLDivElement>();
  const { ref: panelRef, isVisible: panelVisible } = useRevealOnScroll<HTMLDivElement>();

  const handleCopyMessage = async (textToCopy: string) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        throw new Error('Clipboard unavailable');
      }
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = textToCopy;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedMessage(true);
    window.setTimeout(() => setCopiedMessage(false), 2400);
  };

  const triggerPreviewSync = (previewText: string) => {
    if (prevPreviewRef.current === null) {
      prevPreviewRef.current = previewText;
      return;
    }
    if (prevPreviewRef.current !== previewText) {
      prevPreviewRef.current = previewText;
      setSyncPulseCount((c) => c + 1);
      setIsSyncedFlash(true);
    }
  };

  useEffect(() => {
    if (!isSyncedFlash) return;
    const timer = window.setTimeout(() => setIsSyncedFlash(false), 1100);
    return () => window.clearTimeout(timer);
  }, [isSyncedFlash, syncPulseCount]);

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((item) => item !== symptom) : [...prev, symptom]
    );
  };

  const selectedServicesSummary =
    selectedServices.length > 0 ? selectedServices.join(' + ') : null;

  const selectedOffer = sectorExtra.items.find((item) => item.id === selectedOfferId) ?? null;

  const activeSyncedItemTitle = selectedOffer
    ? selectedOffer.title
    : selectedServicesSummary;

  const isQuoteMode = sectorExtra.mode === 'quote-selector';
  const allTabValue = quickOpts[0] ?? 'Tout voir';

  const detailsParts = [
    selectedTiming,
    selectedSlot,
    patientType,
    selectedSymptoms.length > 0 ? `${isEn ? 'Symptoms' : 'Motif'} : ${selectedSymptoms.join(', ')}` : '',
    hasPriorXray ? (isEn ? 'Already has recent X-ray' : 'Possède déjà une radio récente') : '',
    customNote.trim(),
  ].filter(Boolean);

  const previewParams = {
    brandName: brand.shortName,
    needType: intentChip,
    selectedItem: selectedOffer
      ? `${selectedOffer.title} (${selectedOffer.priceOrDelay})`
      : selectedServicesSummary || (selectedPrimary && selectedPrimary !== allTabValue ? selectedPrimary : undefined),
    visitorName,
    note: detailsParts.join(' · '),
    neighborhood: contact.neighborhood,
    lang: language,
  };

  const previewMessage = buildQuickRequestMessage(previewParams);
  const previewActionUrl = buildQuickRequestUrl({
    whatsapp: contact.whatsapp,
    ...previewParams,
  });
  const previewSmsHref = buildSmsHref(contact.phoneDisplay, previewMessage);

  useEffect(() => {
    triggerPreviewSync(previewMessage);
  }, [previewMessage]);

  const handleSelectOfferCard = (id: string) => {
    const nextId = selectedOfferId === id ? null : id;
    setSelectedOfferId(nextId);
    if (nextId && builderPanelRef.current) {
      builderPanelRef.current.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'nearest',
      });
    }
  };

  const renderMessagePreviewBox = (previewText: string, ctaHref: string) => (
    <div
      className={`relative overflow-hidden p-4 sm:p-5 border ${dividerClass} ${tokens.radiusInner} space-y-3.5 transition-colors duration-200`}
      style={{
        backgroundColor: isDark
          ? 'rgb(var(--brand-primary-rgb) / 0.16)'
          : 'rgb(var(--brand-primary-rgb) / 0.04)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
          <span>
            {isEn ? 'WhatsApp Appointment Summary' : 'Message prêt à envoyer à la clinique'}
          </span>
        </span>
        <span
          className={`tabular-nums transition-colors duration-200 ${isSyncedFlash ? 'font-semibold' : subtleMeta}`}
          style={isSyncedFlash ? { color: isDark ? 'var(--metal-soft)' : 'var(--brand-primary)' } : undefined}
        >
          {isSyncedFlash
            ? isEn
              ? 'Updated'
              : 'Aperçu mis à jour'
            : `→ ${brand.shortName} · ${contact.phoneDisplay}`}
        </span>
      </div>

      {activeSyncedItemTitle && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--metal-primary)]/50 bg-[var(--metal-primary)]/10 px-3 py-1.5 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold min-w-0">
            <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
            <span className="truncate">
              {isEn ? 'Selected care:' : 'Soin sélectionné :'} {activeSyncedItemTitle}
            </span>
          </span>
          <button
            type="button"
            onClick={() => {
              setSelectedOfferId(null);
              onClearSelectedServices?.();
            }}
            aria-label={isEn ? 'Clear selection' : 'Retirer la sélection'}
            className="inline-flex items-center justify-center w-6 h-6 rounded hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div
        className={`rounded-2xl rounded-tl-sm p-3.5 sm:p-4 text-sm leading-relaxed border transition-all duration-200 ${
          isSyncedFlash
            ? 'animate-preview-sync border-[var(--metal-primary)]/75 ring-1 ring-[var(--metal-primary)]/40'
            : isDark
              ? 'border-emerald-500/25'
              : 'border-emerald-700/15'
        } ${isDark ? 'bg-emerald-950/45 text-zinc-100' : 'bg-[#ECFDF5]/90 text-zinc-900'}`}
      >
        <p className="whitespace-pre-line">{previewText}</p>
        <div className={`mt-2 flex items-center justify-end gap-1.5 text-[11px] ${subtleMeta}`}>
          <span>{isEn ? 'Ready to send' : 'Prêt à envoyer'}</span>
          <CheckCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleCopyMessage(previewText)}
            className={`transform-gpu inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-xs sm:text-sm font-semibold border transition-all duration-150 active:scale-[0.97] ${tokens.radiusButton} ${
              copiedMessage
                ? 'border-[var(--metal-primary)]/75 bg-emerald-500/12 ring-1 ring-[var(--metal-primary)]/35 text-emerald-700 dark:text-emerald-300'
                : `${dividerClass} ${
                    isDark
                      ? 'bg-zinc-900/80 text-zinc-100 hover:bg-zinc-800'
                      : 'bg-white text-zinc-900 hover:bg-zinc-50'
                  }`
            }`}
          >
            {copiedMessage ? (
              <>
                <Check className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>{isEn ? 'Message copied!' : 'Message copié !'}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
                <span>{isEn ? 'Copy' : 'Copier'}</span>
              </>
            )}
          </button>

          <a
            href={previewSmsHref}
            className={`transform-gpu inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-semibold border ${dividerClass} ${
              isDark ? 'bg-zinc-900/80 text-zinc-100 hover:bg-zinc-800' : 'bg-white text-zinc-900 hover:bg-zinc-50'
            } transition-all duration-150 active:scale-[0.97] ${tokens.radiusButton}`}
          >
            <MessageSquare className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
            <span>{isEn ? 'Send SMS' : 'Par SMS'}</span>
          </a>
        </div>

        <a
          href={ctaHref}
          target="_blank"
          rel="noopener noreferrer"
          className={`btn-sheen transform-gpu inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 text-sm font-semibold whitespace-nowrap border border-[var(--metal-primary)]/45 hover:-translate-y-0.5 transition-all duration-150 hover:opacity-95 active:scale-[0.97] ${tokens.radiusButton}`}
          style={{
            backgroundColor: 'var(--brand-primary)',
            color: 'var(--brand-on-primary)',
            boxShadow: '0 12px 26px -8px rgb(var(--brand-primary-rgb) / 0.48)',
          }}
        >
          <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{isEn ? 'Send on WhatsApp' : 'Envoyer sur WhatsApp'}</span>
        </a>
      </div>
    </div>
  );

  // Filterable Specialty Grid + Enhanced Dental Appointment Builder
  const filterTabs = quickOpts.length > 0 ? quickOpts : [];
  const filteredItems =
    selectedPrimary === '' || selectedPrimary === allTabValue
      ? sectorExtra.items
      : sectorExtra.items.filter((item) => item.category === selectedPrimary);

  return (
    <section id="offres" className="scroll-mt-24 py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div
          ref={headerRef}
          className={`flex flex-col lg:flex-row lg:items-end justify-between gap-5 ${
            !reducedMotion ? `reveal-item ${headerVisible ? 'is-revealed' : ''}` : ''
          }`}
        >
          <div className="space-y-2 max-w-2xl">
            <p className={`inline-flex items-center gap-2 ${tokens.kickerClass}`} style={{ color: 'var(--brand-accent-ink)' }}>
              <span className="inline-flex items-center gap-1.5" aria-hidden="true">
                <span className="w-1.5 h-1.5 rotate-45 border border-[var(--metal-primary)]/80 bg-gradient-to-br from-[var(--metal-primary)] to-[var(--metal-secondary)] shadow-[0_0_8px_rgb(var(--metal-rgb)/0.7)]" />
                <span className="inline-block w-4 h-[1.5px] rounded-full bg-gradient-to-r from-[var(--metal-primary)] to-[var(--metal-secondary)]" />
              </span>
              <span>
                {isEn ? 'Step 1 · Select Reason & Specialty' : 'Étape 1 · Motif & Disponibilités'}
              </span>
            </p>
            <h2
              className={`font-display text-2xl sm:text-3xl font-bold text-balance ${tokens.headingTracking}`}
            >
              {isEn ? 'Prepare your dental appointment' : sectorExtra.sectionTitle}
            </h2>
            <p className={`text-sm sm:text-base ${mutedText}`}>
              {isEn
                ? 'Choose a specialty, timing, and preferred slot to prepare your WhatsApp request.'
                : sectorExtra.sectionSubtitle}
            </p>
          </div>

          {filterTabs.length > 0 && (
            <div
              className={`inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 border shrink-0 overflow-x-auto ${dividerClass} ${tokens.radiusButton}`}
              role="group"
              aria-label={sectorExtra.quickOptionsLabel ?? 'Filtres'}
            >
              {filterTabs.map((tab) => {
                const active = (selectedPrimary || allTabValue) === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSelectedPrimary(tab)}
                    aria-pressed={active}
                    className={`min-h-[42px] px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 border transition-all duration-150 active:scale-[0.97] ${tokens.radiusInner} ${
                      active
                        ? 'specular-pill-active shadow-xs'
                        : 'border-transparent hover:bg-black/5 dark:hover:bg-white/5 hover:border-[var(--metal-secondary)]/50'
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
                    {tab}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <p className="sr-only" aria-live="polite">
          {isEn
            ? `${filteredItems.length} appointment types displayed`
            : `${filteredItems.length} motifs de visite affichés`}
        </p>

        <div
          key={selectedPrimary || allTabValue}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 animate-state-swap"
        >
          {filteredItems.map((item, idx) => {
            const itemUrl = buildSectorInquiryUrl(
              contact.whatsapp,
              brand.shortName,
              item.title,
              [item.category, item.priceOrDelay],
              language
            );
            const isOfferSelected = selectedOfferId === item.id;

            return (
              <div
                key={item.id}
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest('a, button')) return;
                  handleSelectOfferCard(item.id);
                }}
                className="flex cursor-pointer"
              >
                <SpotlightCard
                  as="article"
                  reveal={!selectedPrimary || selectedPrimary === allTabValue}
                  staggerMs={idx * 70}
                  className={`w-full luxury-card-rim flex flex-col justify-between p-5 sm:p-6 ${cardSurface} ${tokens.radiusCard} ${tokens.shadowCard} hover:-translate-y-1 hover:shadow-md ${
                    isOfferSelected ? 'specular-card-selected' : ''
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className={`flex flex-wrap items-center justify-between gap-2 text-xs ${subtleMeta}`}>
                      <span>
                        {item.category} · {item.meta}
                      </span>
                      {item.availability && (
                        <span
                          className="font-semibold"
                          style={{ color: isDark ? 'var(--metal-soft)' : 'var(--brand-accent-ink)' }}
                        >
                          {item.availability}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-lg sm:text-xl font-bold leading-snug">
                      {item.title}
                    </h3>

                    <p className={`text-sm leading-relaxed ${mutedText}`}>{item.detail}</p>
                  </div>

                  <div className={`pt-4 mt-5 border-t ${dividerClass} space-y-3`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold tabular-nums">{item.priceOrDelay}</span>
                      <button
                        type="button"
                        onClick={() => handleSelectOfferCard(item.id)}
                        aria-pressed={isOfferSelected}
                        className={`inline-flex items-center gap-1.5 min-h-[42px] px-3 py-1.5 text-xs font-semibold border transition-all duration-150 active:scale-[0.97] ${tokens.radiusButton} ${
                          isOfferSelected
                            ? 'specular-pill-active'
                            : `${dividerClass} hover:border-[var(--metal-primary)]/60 hover:bg-black/5 dark:hover:bg-white/5`
                        }`}
                        style={
                          isOfferSelected
                            ? {
                                backgroundColor: 'var(--brand-primary)',
                                color: 'var(--brand-on-primary)',
                              }
                            : undefined
                        }
                      >
                        {isOfferSelected ? (
                          <Check className="w-3.5 h-3.5 shrink-0 text-[var(--metal-soft)]" aria-hidden="true" />
                        ) : (
                          <Calendar className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
                        )}
                        <span>
                          {isOfferSelected
                            ? isEn
                              ? 'Selected below'
                              : 'Sélectionné'
                            : isEn
                              ? 'Prepare visit'
                              : 'Préparer ce RDV'}
                        </span>
                      </button>
                    </div>

                    <a
                      href={itemUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`btn-sheen w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap border border-[var(--metal-primary)]/45 transition-all duration-150 hover:opacity-90 active:scale-[0.97] ${tokens.radiusButton}`}
                      style={{
                        backgroundColor: 'var(--brand-primary)',
                        color: 'var(--brand-on-primary)',
                      }}
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{isEn ? 'Book this slot' : sectorExtra.ctaLabel}</span>
                    </a>
                  </div>
                </SpotlightCard>
              </div>
            );
          })}
        </div>

        {/* Step 2: Interactive Dental Appointment WhatsApp Builder */}
        <div
          id="wa-builder-panel"
          ref={(el) => {
            panelRef.current = el;
            builderPanelRef.current = el;
          }}
          className={`relative overflow-hidden p-5 sm:p-7 border ${dividerClass} ${cardSurface} ${tokens.radiusCard} shadow-sm space-y-5 ${
            !reducedMotion ? `reveal-item ${panelVisible ? 'is-revealed' : ''}` : ''
          }`}
        >
          <div className="absolute inset-x-0 top-0 h-[1.5px] luxe-hairline" aria-hidden="true" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className={tokens.kickerClass} style={{ color: 'var(--brand-accent-ink)' }}>
                {isEn ? 'Step 2 · Customize & Send' : 'Étape 2 · Simulateur de Rendez-vous WhatsApp'}
              </p>
              <h3 className="font-display text-lg sm:text-xl font-bold mt-1">
                {isEn
                  ? 'Tailor your request and send in 1 tap'
                  : 'Précisez votre créneau et envoyez votre demande en 1 clic'}
              </h3>
            </div>

            {/* Patient status toggle */}
            <div
              className={`inline-flex items-center p-1 rounded-xl border ${dividerClass} shrink-0 self-start`}
              role="group"
              aria-label={isEn ? 'Patient status' : 'Statut du patient'}
            >
              {patientTypeChips.map((pt) => {
                const active = patientType === pt;
                return (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => setPatientType(pt)}
                    aria-pressed={active}
                    className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#073B66] text-white'
                        : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                    }`}
                  >
                    {pt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Visit intent */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {isEn ? 'Request Type' : 'Objet de la demande'}
            </p>
            <div className="flex flex-wrap gap-2.5">
              {defaultIntentChips.map((opt) => {
                const active = intentChip === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setIntentChip(opt)}
                    aria-pressed={active}
                    className={`min-h-[42px] px-3.5 py-2 text-xs sm:text-sm font-semibold border transition-all duration-150 active:scale-[0.97] ${tokens.radiusButton} ${
                      active
                        ? 'specular-pill-active shadow-xs'
                        : `${dividerClass} hover:bg-black/5 dark:hover:bg-white/5 hover:border-[var(--metal-secondary)]`
                    }`}
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--brand-accent)',
                            color: 'var(--brand-on-accent)',
                          }
                        : undefined
                    }
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Urgency & Time Slot */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {secondaryOpts.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {sectorExtra.secondaryOptionsLabel ?? (isEn ? 'Timing' : 'Délai souhaité')}
                </p>
                <div className="flex flex-wrap gap-2">
                  {secondaryOpts.map((timing) => {
                    const active = selectedTiming === timing;
                    return (
                      <button
                        key={timing}
                        type="button"
                        onClick={() => setSelectedTiming(timing)}
                        aria-pressed={active}
                        className={`min-h-[40px] px-3 py-1.5 text-xs font-semibold border transition-all duration-150 active:scale-[0.97] ${tokens.radiusButton} ${
                          active
                            ? 'specular-pill-active'
                            : `${dividerClass} hover:border-[var(--metal-primary)]/60`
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
                        {timing}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                {isEn ? 'Preferred Time Window' : 'Créneau horaire préféré'}
              </p>
              <div className="flex flex-wrap gap-2">
                {timeSlotChips.map((slot) => {
                  const active = selectedSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      aria-pressed={active}
                      className={`min-h-[40px] px-3 py-1.5 text-xs font-semibold border transition-all duration-150 active:scale-[0.97] ${tokens.radiusButton} ${
                        active
                          ? 'specular-pill-active'
                          : `${dividerClass} hover:border-[var(--metal-primary)]/60`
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
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Symptoms quick-taps & prior X-ray */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {isEn ? 'Quick Symptoms / Reason (optional)' : 'Symptômes ou motif rapide (facultatif)'}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {symptomChips.map((sym) => {
                const active = selectedSymptoms.includes(sym);
                return (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => toggleSymptom(sym)}
                    aria-pressed={active}
                    className={`min-h-[38px] px-3 py-1.5 text-xs font-medium border rounded-full transition-colors ${
                      active
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)]/12 text-[#073B66] dark:text-[#7DD3FC] font-semibold'
                        : `${dividerClass} ${mutedText} hover:border-[var(--metal-primary)]/50`
                    }`}
                  >
                    {sym}
                  </button>
                );
              })}

              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer ml-1 select-none min-h-[38px]">
                <input
                  type="checkbox"
                  checked={hasPriorXray}
                  onChange={(e) => setHasPriorXray(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#073B66]"
                />
                <span>{isEn ? 'I already have a recent X-ray' : 'J’ai déjà une radio récente'}</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="builder-name" className="block text-xs font-semibold">
                {isEn ? 'Your name (optional)' : 'Votre nom (facultatif)'}
              </label>
              <input
                id="builder-name"
                type="text"
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder={isEn ? 'e.g. Aïssatou Bah' : 'Ex. Aïssatou Bah'}
                className={`w-full min-h-[44px] px-3.5 py-2 text-sm bg-transparent border ${dividerClass} focus:outline-none focus:border-[var(--metal-primary)]/75 focus:ring-2 focus:ring-[var(--metal-primary)]/25 transition-all duration-150 ${tokens.radiusButton}`}
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="builder-note" className="block text-xs font-semibold">
                {isEn ? 'Precision / date (optional)' : 'Précision / jour souhaité (facultatif)'}
              </label>
              <input
                id="builder-note"
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder={
                  isEn ? 'e.g. Thursday morning, tooth sensitivity...' : 'Ex. Jeudi matin, dent sensible au froid...'
                }
                className={`w-full min-h-[44px] px-3.5 py-2 text-sm bg-transparent border ${dividerClass} focus:outline-none focus:border-[var(--metal-primary)]/75 focus:ring-2 focus:ring-[var(--metal-primary)]/25 transition-all duration-150 ${tokens.radiusButton}`}
              />
            </div>
          </div>

          {isQuoteMode
            ? renderMessagePreviewBox(previewMessage, previewActionUrl)
            : renderMessagePreviewBox(previewMessage, previewActionUrl)}
        </div>
      </div>
    </section>
  );
}
