import { type FormEvent, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Navigation,
  Phone,
  RotateCcw,
  Send,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import type { ResolvedClientConfig } from '../types/client';
import type { ThemeTokens } from '../utils/themeEngine';
import { getConakryOpenStatus } from '../utils/hoursStatus';
import { useHydrated } from '../hooks/useHydrated';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { SectionSkeleton } from './SectionSkeleton';
import {
  buildContactFormMessage,
  buildMailtoHref,
  buildPhoneHref,
  buildSmsHref,
  buildWhatsAppUrl,
} from '../utils/whatsapp';
import { downloadVCard } from '../utils/vcard';

interface ContactSectionProps {
  config: ResolvedClientConfig;
  tokens: ThemeTokens;
  selectedServices?: string[];
  isLoading?: boolean;
}

interface FormErrors {
  fullName?: string;
  phone?: string;
}

interface SubmittedPayload {
  structuredMessage: string;
  waUrl: string;
  smsHref: string;
  mailtoHref: string;
  subject: string;
}

export function ContactSection({
  config,
  tokens,
  selectedServices = [],
  isLoading = false,
}: ContactSectionProps) {
  const { brand, contact, language, palette, services } = config;
  const isEn = language === 'en';
  const isDark = palette.surfaceMode === 'dark';
  const hydrated = useHydrated();

  const generalInquiryLabel = isEn
    ? 'General inquiry / Custom estimate'
    : 'Renseignement général / Devis';

  const subjectOptions = useMemo(() => {
    const titles = services.map((service) => service.title.trim()).filter(Boolean);
    return [...titles, generalInquiryLabel];
  }, [services, generalInquiryLabel]);

  const [savedVcard, setSavedVcard] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState(() => selectedServices[0] ?? subjectOptions[0] ?? generalInquiryLabel);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedState, setSubmittedState] = useState<SubmittedPayload | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [clockTick, setClockTick] = useState(() => Date.now());

  const fullNameInputRef = useRef<HTMLInputElement | null>(null);
  const phoneInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (selectedServices.length > 0 && subjectOptions.includes(selectedServices[0])) {
      setSubject(selectedServices[0]);
    }
  }, [selectedServices, subjectOptions]);

  useEffect(() => {
    const interval = window.setInterval(() => setClockTick(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const openStatus = getConakryOpenStatus(contact.hours, language, new Date(clockTick));

  const fullNameId = useId();
  const phoneId = useId();
  const subjectId = useId();
  const messageId = useId();

  const { ref: contactRef, isVisible: contactVisible, reducedMotion } =
    useRevealOnScroll<HTMLDivElement>();

  const cardSurface = isDark ? tokens.surfaceCardDark : tokens.surfaceCardLight;
  const mutedText = isDark ? 'text-zinc-300' : 'text-zinc-600';
  const subtleMeta = isDark ? 'text-zinc-400' : 'text-zinc-500';
  const dividerClass = isDark ? tokens.borderDark : tokens.borderLight;
  const infoTileSurface = isDark
    ? 'bg-white/[0.02] hover:bg-white/[0.04]'
    : 'bg-zinc-50/70 hover:bg-white';
  const formPanelSurface = isDark
    ? 'bg-black/25 border-[var(--metal-primary)]/25'
    : 'bg-sky-50/55 border-[var(--metal-primary)]/30';
  const inputSurface = isDark
    ? 'bg-zinc-950/60 text-white placeholder:text-zinc-500'
    : 'bg-white text-zinc-900 placeholder:text-zinc-400';

  const waHref = buildWhatsAppUrl(
    contact.whatsapp,
    isEn
      ? `Hello ${brand.name}, I would like to visit or contact your clinic in ${contact.neighborhood}.`
      : `Bonjour ${brand.name}, je souhaite vous joindre concernant vos soins à ${contact.neighborhood}.`
  );

  const copyToClipboard = async (text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return;
      }
    } catch {
      // Fallback below
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  };

  const handleSaveContact = () => {
    downloadVCard(config);
    setSavedVcard(true);
    window.setTimeout(() => setSavedVcard(false), 2400);
  };

  const handleCopyMessage = async () => {
    if (!submittedState) return;
    await copyToClipboard(submittedState.structuredMessage);
    setCopiedMessage(true);
    window.setTimeout(() => setCopiedMessage(false), 2200);
  };

  const handleCopyPhone = async () => {
    await copyToClipboard(contact.phoneDisplay);
    setCopiedPhone(true);
    window.setTimeout(() => setCopiedPhone(false), 2000);
  };

  const handleCopyAddress = async () => {
    await copyToClipboard(`${contact.address}, ${contact.city}`);
    setCopiedAddress(true);
    window.setTimeout(() => setCopiedAddress(false), 2000);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    const phoneDigits = cleanPhone.replace(/\D/g, '');
    const nextErrors: FormErrors = {};

    if (!cleanName) {
      nextErrors.fullName = isEn
        ? 'Please enter your full name.'
        : 'Veuillez renseigner votre nom complet.';
    }
    if (!cleanPhone || phoneDigits.length < 6) {
      nextErrors.phone = isEn
        ? 'Please enter a valid phone or WhatsApp number.'
        : 'Veuillez saisir un numéro de téléphone ou WhatsApp valide.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.fullName) {
        fullNameInputRef.current?.focus();
      } else if (nextErrors.phone) {
        phoneInputRef.current?.focus();
      }
      return;
    }

    setErrors({});

    const activeSubject = subjectOptions.includes(subject)
      ? subject
      : (subjectOptions[0] ?? generalInquiryLabel);

    const structuredMessage = buildContactFormMessage({
      brandName: brand.name,
      fullName: cleanName,
      phone: cleanPhone,
      subject: activeSubject,
      message,
      neighborhood: contact.neighborhood,
      lang: language,
    });

    const nextWaUrl = buildWhatsAppUrl(contact.whatsapp, structuredMessage);
    const nextSmsHref = buildSmsHref(contact.phoneDisplay, structuredMessage);
    const emailSubject = `${brand.shortName} — ${activeSubject}`;
    const mailtoHref = contact.email
      ? buildMailtoHref(contact.email, emailSubject, structuredMessage)
      : '';

    const endpoint = contact.contactEndpoint?.trim();
    if (endpoint) {
      void fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          brandName: brand.name,
          categoryId: config.categoryId,
          fullName: cleanName,
          phone: cleanPhone,
          subject: activeSubject,
          message: message.trim(),
          formattedMessage: structuredMessage,
          submittedAt: new Date().toISOString(),
        }),
      }).catch(() => {
        // Static-friendly graceful fallback
      });
    }

    setCopiedMessage(false);
    setSubmittedState({
      structuredMessage,
      waUrl: nextWaUrl,
      smsHref: nextSmsHref,
      mailtoHref,
      subject: activeSubject,
    });
  };

  const handleResetForm = () => {
    setSubmittedState(null);
    setCopiedMessage(false);
    setMessage('');
    setErrors({});
  };

  const iconBadgeClass =
    'w-8 h-8 shrink-0 inline-flex items-center justify-center rounded-md border border-[var(--metal-secondary)]/45 dark:border-white/20 bg-gradient-to-br from-[rgb(var(--metal-rgb)/0.14)] via-[rgb(var(--brand-secondary-rgb)/0.08)] to-[rgb(var(--metal-secondary-rgb)/0.14)]';

  const inputBaseClass = `w-full min-h-[44px] px-3.5 py-2.5 text-sm border ${dividerClass} ${inputSurface} focus:outline-none focus:border-[var(--metal-primary)]/85 focus:ring-2 focus:ring-[rgb(var(--metal-rgb)/0.25)] transition-all duration-150 ${tokens.radiusButton}`;

  if (isLoading || !hydrated) {
    return <SectionSkeleton variant="contact" tokens={tokens} isDark={isDark} />;
  }

  return (
    <section id="contact" className="scroll-mt-24 py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div
          ref={contactRef}
          className={`relative overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 p-5 sm:p-8 lg:p-10 ${cardSurface} ${tokens.radiusCard} ${tokens.shadowCard} ${
            !reducedMotion ? `reveal-item ${contactVisible ? 'is-revealed' : ''}` : ''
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

          {/* Left Column: Direct Actions + Conakry Wayfinding & Social */}
          <div className="lg:col-span-6 space-y-5 min-w-0">
            <div className="space-y-2.5">
              <p
                className={`inline-flex items-center gap-2 ${tokens.kickerClass}`}
                style={{ color: 'var(--brand-accent-ink)' }}
              >
                <span className="inline-flex items-center gap-1.5" aria-hidden="true">
                  <span className="w-1.5 h-1.5 rotate-45 border border-[var(--metal-primary)]/80 bg-gradient-to-br from-[var(--metal-primary)] to-[var(--metal-secondary)] shadow-[0_0_8px_rgb(var(--metal-rgb)/0.7)]" />
                  <span className="inline-block w-4 h-[1.5px] rounded-full bg-gradient-to-r from-[var(--metal-primary)] to-[var(--metal-secondary)]" />
                </span>
                <span>{isEn ? 'Location & Direct Contact' : 'Accès & Contact Direct'}</span>
              </p>
              <h2
                className={`font-display text-2xl sm:text-3xl font-bold text-balance ${tokens.headingTracking}`}
              >
                {isEn
                  ? `Visit us at ${contact.neighborhood}`
                  : `Nous trouver à ${contact.neighborhood}`}
              </h2>
              <p className={`text-sm sm:text-base leading-relaxed ${mutedText}`}>
                {isEn
                  ? 'Message our reception on WhatsApp, call directly, follow our Facebook updates, or get Route T1 directions.'
                  : 'Écrivez à notre accueil sur WhatsApp, appelez directement ou suivez nos actualités sur notre page Facebook.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap gap-2.5">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`btn-sheen transform-gpu inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 text-sm font-semibold whitespace-nowrap border border-[var(--metal-primary)]/50 transition-all duration-150 hover:opacity-95 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.97] ${tokens.radiusButton}`}
                style={{
                  backgroundColor: 'var(--brand-primary)',
                  color: 'var(--brand-on-primary)',
                }}
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{isEn ? 'Chat on WhatsApp' : 'Écrire sur WhatsApp'}</span>
              </a>

              <a
                href={buildPhoneHref(contact.phoneDisplay)}
                className={`transform-gpu inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 text-sm font-semibold border ${dividerClass} hover:bg-black/5 dark:hover:bg-white/5 hover:border-[var(--metal-secondary)] dark:hover:border-white/30 hover:-translate-y-0.5 whitespace-nowrap tabular-nums transition-all duration-150 active:scale-[0.97] ${tokens.radiusButton}`}
              >
                <Phone className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
                <span>{contact.phoneDisplay}</span>
              </a>

              <button
                type="button"
                onClick={handleSaveContact}
                className={`transform-gpu inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 text-sm font-semibold border ${dividerClass} hover:bg-black/5 dark:hover:bg-white/5 hover:border-[var(--metal-primary)]/55 hover:-translate-y-0.5 whitespace-nowrap transition-all duration-150 active:scale-[0.97] ${tokens.radiusButton}`}
              >
                {savedVcard ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
                    <span>{isEn ? 'Saved (.vcf)' : 'Fiche enregistrée'}</span>
                  </>
                ) : (
                  <>
                    <UserPlus
                      className="w-4 h-4 shrink-0"
                      style={{ color: 'var(--brand-accent-ink)' }}
                      aria-hidden="true"
                    />
                    <span>{isEn ? 'Save (.vcf)' : 'Enregistrer (.vcf)'}</span>
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              {/* Address, Route T1 Landmarks & Interactive Locator */}
              <div
                className={`luxury-card-rim p-4 border ${dividerClass} ${infoTileSurface} ${tokens.radiusInner} min-w-0 space-y-2.5 sm:col-span-2`}
              >
                <div className={`flex items-center justify-between gap-2 text-xs font-semibold ${subtleMeta}`}>
                  <span className="inline-flex items-center gap-2.5">
                    <span className={iconBadgeClass} aria-hidden="true">
                      <MapPin className="w-4 h-4" style={{ color: 'var(--brand-accent-ink)' }} />
                    </span>
                    <span>{isEn ? 'Conakry Address & Access' : 'Adresse & Repères d’accès (Route T1)'}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    aria-label={isEn ? 'Copy address' : 'Copier l’adresse'}
                    className={`inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg border text-[11px] font-semibold transition-all duration-150 active:scale-[0.97] ${
                      copiedAddress
                        ? 'border-[var(--metal-primary)]/75 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                        : `${dividerClass} hover:border-[var(--metal-primary)]/60`
                    }`}
                  >
                    {copiedAddress ? (
                      <>
                        <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>{isEn ? 'Copied' : 'Copiée'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 shrink-0" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
                        <span>{isEn ? 'Copy' : 'Copier'}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-semibold leading-snug break-words">{contact.address}</p>
                  {contact.landmarks && (
                    <p className={`text-xs leading-relaxed ${mutedText}`}>{contact.landmarks}</p>
                  )}
                  {contact.parkingNote && (
                    <p className={`text-xs font-medium`} style={{ color: 'var(--brand-accent-ink)' }}>
                      {contact.parkingNote}
                    </p>
                  )}
                </div>

                {/* Visual Route T1 · Concasseur Wayfinding Corridor */}
                <div
                  className={`p-3 rounded-xl border ${dividerClass} ${
                    isDark ? 'bg-zinc-950/50' : 'bg-white/85'
                  } space-y-2`}
                  aria-label={isEn ? 'Route T1 access corridor schematic' : 'Schéma d’accès Route T1 à Concasseur'}
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className={subtleMeta}>Hamdallaye / Kipé</span>
                    <span style={{ color: 'var(--brand-accent-ink)' }}>
                      Concasseur · Route T1
                    </span>
                    <span className={subtleMeta}>Lambanyi</span>
                  </div>
                  <div className="relative flex items-center justify-between px-1">
                    <span className="h-[2px] w-full rounded-full bg-gradient-to-r from-sky-300/60 via-[#0099DB] to-sky-300/60" aria-hidden="true" />
                    <span
                      className="absolute left-1 w-2.5 h-2.5 rounded-full bg-zinc-400 dark:bg-zinc-500 ring-2 ring-white dark:ring-zinc-900"
                      aria-hidden="true"
                    />
                    <span
                      className="absolute left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[#073B66] ring-4 ring-[#0099DB]/25 flex items-center justify-center"
                      aria-hidden="true"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-white" />
                    </span>
                    <span
                      className="absolute right-1 w-2.5 h-2.5 rounded-full bg-zinc-400 dark:bg-zinc-500 ring-2 ring-white dark:ring-zinc-900"
                      aria-hidden="true"
                    />
                  </div>
                  <p className={`text-[11px] text-center font-medium ${mutedText}`}>
                    {brand.shortName} · {isEn ? 'Direct access along Route T1' : 'Accès direct en bordure de la Route T1'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-sky-50 dark:bg-white/[0.06] text-[#073B66] dark:text-[#7DD3FC] border border-[#073B66]/15 dark:border-white/15">
                    Ratoma · Concasseur (T1) · Conakry
                  </span>

                  <a
                    href={contact.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transform-gpu inline-flex items-center gap-1.5 text-xs font-semibold hover:underline min-h-[40px] active:scale-[0.97] transition-transform duration-150"
                    style={{ color: isDark ? 'var(--metal-soft)' : 'var(--brand-primary)' }}
                  >
                    <Navigation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{isEn ? 'Open Google Maps Directions' : 'Ouvrir l’itinéraire Google Maps'}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Hours */}
              <div
                className={`luxury-card-rim p-4 border ${dividerClass} ${infoTileSurface} ${tokens.radiusInner} min-w-0 space-y-2`}
              >
                <div className={`flex items-center justify-between gap-2 text-xs font-semibold ${subtleMeta}`}>
                  <span className="inline-flex items-center gap-2.5">
                    <span className={iconBadgeClass} aria-hidden="true">
                      <Clock className="w-4 h-4" style={{ color: 'var(--brand-accent-ink)' }} />
                    </span>
                    <span>{isEn ? 'Hours' : 'Horaires'}</span>
                  </span>
                </div>
                <p className="text-sm font-medium tabular-nums leading-relaxed break-words">
                  {contact.hours}
                </p>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                    openStatus.isOpen
                      ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/35'
                      : 'bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/35'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      openStatus.isOpen ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{openStatus.label}</span>
                </span>
              </div>

              {/* Phone */}
              <div
                className={`luxury-card-rim p-4 border ${dividerClass} ${infoTileSurface} ${tokens.radiusInner} min-w-0 space-y-2`}
              >
                <div className={`flex items-center justify-between gap-2 text-xs font-semibold ${subtleMeta}`}>
                  <span className="inline-flex items-center gap-2.5">
                    <span className={iconBadgeClass} aria-hidden="true">
                      <Phone className="w-4 h-4" style={{ color: 'var(--brand-accent-ink)' }} />
                    </span>
                    <span>{isEn ? 'Phone & WhatsApp' : 'Ligne directe'}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    aria-label={isEn ? 'Copy phone number' : 'Copier le numéro'}
                    className={`inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg border text-[11px] font-semibold transition-all duration-150 active:scale-[0.97] ${
                      copiedPhone
                        ? 'border-[var(--metal-primary)]/75 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                        : `${dividerClass} hover:border-[var(--metal-primary)]/60`
                    }`}
                  >
                    {copiedPhone ? (
                      <>
                        <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>{isEn ? 'Copied' : 'Copié'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 shrink-0" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
                        <span>{isEn ? 'Copy' : 'Copier'}</span>
                      </>
                    )}
                  </button>
                </div>
                <a
                  href={buildPhoneHref(contact.phoneDisplay)}
                  className="transform-gpu inline-flex items-center min-h-[44px] text-sm font-semibold tabular-nums hover:underline active:scale-[0.97] transition-transform duration-150"
                >
                  {contact.phoneDisplay}
                </a>
              </div>

              {/* Elevated Official Facebook & TikTok Community Card */}
              {(contact.social?.facebook || contact.social?.tiktok) && (
                <div
                  className={`luxury-card-rim p-4 border ${dividerClass} ${infoTileSurface} ${tokens.radiusInner} min-w-0 space-y-3 sm:col-span-2`}
                >
                  <div className="space-y-1">
                    <p className={`text-xs font-bold ${subtleMeta}`}>
                      {isEn ? 'Official Social Channels' : 'Communauté & Actualités Clinique'}
                    </p>
                    <p className={`text-xs leading-relaxed ${mutedText}`}>
                      {isEn
                        ? 'Follow dental prevention tips, clinic hours, and patient updates on Facebook and TikTok.'
                        : 'Retrouvez nos conseils d’hygiène bucco-dentaire, horaires et échanges patients sur notre page Facebook officielle.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {contact.social?.facebook && (
                      <a
                        href={contact.social.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`transform-gpu inline-flex items-center gap-2 min-h-[44px] px-4 py-2 text-xs sm:text-sm font-semibold border border-[#1877F2]/35 bg-[#1877F2]/8 text-[#0C54B8] dark:text-[#7DD3FC] hover:bg-[#1877F2]/14 active:scale-[0.97] transition-all duration-150 ${tokens.radiusButton}`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="w-4 h-4 shrink-0 text-[#1877F2]"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                        </svg>
                        <span>Facebook Officiel</span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-75 shrink-0" aria-hidden="true" />
                      </a>
                    )}
                    {contact.social?.tiktok && (
                      <a
                        href={contact.social.tiktok}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`transform-gpu inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-semibold border ${dividerClass} hover:border-[var(--metal-primary)]/60 hover:bg-black/5 dark:hover:bg-white/5 active:scale-[0.97] transition-all duration-150 ${tokens.radiusButton}`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="w-4 h-4 shrink-0"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3z" />
                        </svg>
                        <span>TikTok</span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-70 shrink-0" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Interactive Static-Friendly Contact Form */}
          <div className="lg:col-span-6 min-w-0">
            <div
              className={`relative overflow-hidden p-5 sm:p-6 lg:p-7 border ${formPanelSurface} ${tokens.radiusCard} shadow-sm ring-1 ring-[var(--metal-secondary)]/20 dark:ring-[var(--metal-secondary)]/10`}
            >
              <div className="absolute inset-x-0 top-0 h-[1.5px] luxe-hairline" aria-hidden="true" />

              {submittedState ? (
                <div className="animate-state-swap space-y-4">
                  <div className="flex items-start gap-3">
                    <span
                      className="w-10 h-10 shrink-0 inline-flex items-center justify-center rounded-full border border-[var(--metal-primary)]/55 bg-[var(--metal-primary)]/15"
                      aria-hidden="true"
                    >
                      <Check className="w-5 h-5" style={{ color: 'var(--brand-accent-ink)' }} />
                    </span>
                    <div className="space-y-1 min-w-0">
                      <h3 className="font-display text-lg sm:text-xl font-bold leading-snug">
                        {isEn
                          ? 'Your inquiry is ready!'
                          : 'Votre message est prêt !'}
                      </h3>
                      <p className={`text-xs sm:text-sm leading-relaxed ${mutedText}`}>
                        {isEn
                          ? 'Tap below to send your structured appointment message directly on WhatsApp or by SMS.'
                          : 'Touchez le bouton ci-dessous pour ouvrir directement votre message structuré sur WhatsApp ou par SMS.'}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`p-3.5 sm:p-4 border ${dividerClass} ${
                      isDark ? 'bg-zinc-950/60' : 'bg-white'
                    } ${tokens.radiusInner} space-y-1.5`}
                  >
                    <p className={`text-[11px] font-semibold uppercase tracking-wide ${subtleMeta}`}>
                      {isEn ? 'Structured message' : 'Aperçu du message structuré'}
                    </p>
                    <p className="text-xs sm:text-sm whitespace-pre-line break-words leading-relaxed">
                      {submittedState.structuredMessage}
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <a
                      href={submittedState.waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`btn-sheen transform-gpu w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 text-sm font-semibold border border-[var(--metal-primary)]/50 hover:opacity-95 active:scale-[0.97] transition-all duration-150 ${tokens.radiusButton}`}
                      style={{
                        backgroundColor: 'var(--brand-primary)',
                        color: 'var(--brand-on-primary)',
                      }}
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{isEn ? 'Open WhatsApp chat' : 'Ouvrir dans WhatsApp'}</span>
                    </a>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={handleCopyMessage}
                        className={`transform-gpu inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-semibold border ${
                          copiedMessage ? 'border-[var(--metal-primary)]/75 ring-1 ring-[var(--metal-primary)]/30' : dividerClass
                        } hover:bg-black/5 dark:hover:bg-white/5 hover:border-[var(--metal-secondary)] active:scale-[0.97] transition-all duration-150 ${tokens.radiusButton}`}
                      >
                        {copiedMessage ? (
                          <>
                            <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
                            <span>{isEn ? 'Message copied' : 'Message copié'}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
                            <span>{isEn ? 'Copy message' : 'Copier le message'}</span>
                          </>
                        )}
                      </button>

                      <a
                        href={submittedState.smsHref}
                        className={`transform-gpu inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-semibold border ${dividerClass} hover:bg-black/5 dark:hover:bg-white/5 hover:border-[var(--metal-secondary)] active:scale-[0.97] transition-all duration-150 ${tokens.radiusButton}`}
                      >
                        <MessageSquare className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
                        <span>{isEn ? 'Send by SMS' : 'Envoyer par SMS'}</span>
                      </a>

                      {submittedState.mailtoHref && (
                        <a
                          href={submittedState.mailtoHref}
                          className={`transform-gpu inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-semibold border ${dividerClass} hover:bg-black/5 dark:hover:bg-white/5 hover:border-[var(--metal-secondary)] active:scale-[0.97] transition-all duration-150 ${tokens.radiusButton}`}
                        >
                          <Mail className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true" />
                          <span>{isEn ? 'Send by email' : 'Envoyer par e-mail'}</span>
                        </a>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleResetForm}
                      className={`transform-gpu w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-xs sm:text-sm font-semibold ${mutedText} hover:text-zinc-950 dark:hover:text-white active:scale-[0.97] transition-all duration-150 ${tokens.radiusButton}`}
                    >
                      <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{isEn ? 'Send another message' : 'Envoyer un autre message'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="space-y-1.5">
                    <p
                      className={`inline-flex items-center gap-2 ${tokens.kickerClass}`}
                      style={{ color: 'var(--brand-accent-ink)' }}
                    >
                      <span
                        className="inline-block w-4 h-[1.5px] rounded-full bg-gradient-to-r from-[var(--metal-primary)] to-[var(--metal-secondary)]"
                        aria-hidden="true"
                      />
                      <span>{isEn ? 'Quick Inquiry' : 'Formulaire Direct'}</span>
                    </p>
                    <h3 className="font-display text-lg sm:text-xl font-bold leading-snug">
                      {isEn ? 'Request a callback or appointment' : 'Demander un rappel ou un devis'}
                    </h3>
                    <p className={`text-xs sm:text-sm ${mutedText}`}>
                      {isEn
                        ? 'Fill in your contact details to prepare your structured WhatsApp message.'
                        : 'Remplissez vos coordonnées pour préparer votre message vers WhatsApp ou SMS.'}
                    </p>
                  </div>

                  {/* First-visit calm reassurance strip */}
                  <div
                    className={`p-3 rounded-xl border ${dividerClass} ${
                      isDark ? 'bg-white/[0.04]' : 'bg-white/80'
                    } flex items-start gap-2.5 text-xs`}
                  >
                    <ShieldCheck
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: 'var(--brand-accent-ink)' }}
                      aria-hidden="true"
                    />
                    <div className="space-y-0.5">
                      <p className="font-semibold">
                        {isEn ? 'First time visiting?' : 'Première visite ?'}
                      </p>
                      <p className={mutedText}>
                        {isEn
                          ? 'We start with an attentive checkup, digital X-ray only if needed, and a clear quote before any treatment.'
                          : 'Accueil serein, radio numérique ciblée si nécessaire et devis expliqué clairement avant tout soin.'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label htmlFor={fullNameId} className="block text-sm font-semibold">
                        {isEn ? 'Full name' : 'Nom complet'}{' '}
                        <span style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true">
                          *
                        </span>
                      </label>
                      <input
                        ref={fullNameInputRef}
                        id={fullNameId}
                        name="fullName"
                        type="text"
                        required
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (errors.fullName) {
                            setErrors((prev) => ({ ...prev, fullName: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.fullName)}
                        placeholder={isEn ? 'e.g. Mamadou Diallo' : 'Ex. Mamadou Saliou Diallo'}
                        className={`${inputBaseClass} ${
                          errors.fullName ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''
                        }`}
                      />
                      {errors.fullName && (
                        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor={phoneId} className="block text-sm font-semibold">
                        {isEn ? 'Phone or WhatsApp' : 'Téléphone ou WhatsApp'}{' '}
                        <span style={{ color: 'var(--brand-accent-ink)' }} aria-hidden="true">
                          *
                        </span>
                      </label>
                      <input
                        ref={phoneInputRef}
                        id={phoneId}
                        name="phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone) {
                            setErrors((prev) => ({ ...prev, phone: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.phone)}
                        placeholder="+224 622 00 00 00"
                        className={`${inputBaseClass} tabular-nums ${
                          errors.phone ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''
                        }`}
                      />
                      {errors.phone && (
                        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor={subjectId} className="block text-sm font-semibold">
                      {isEn ? 'Reason / Treatment' : 'Motif / Soin souhaité'}
                    </label>
                    <div className="relative">
                      <select
                        id={subjectId}
                        name="subject"
                        value={subjectOptions.includes(subject) ? subject : subjectOptions[0]}
                        onChange={(e) => setSubject(e.target.value)}
                        className={`${inputBaseClass} appearance-none pr-10 cursor-pointer`}
                      >
                        {subjectOptions.map((option) => (
                          <option
                            key={option}
                            value={option}
                            className={isDark ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-900'}
                          >
                            {option}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 opacity-70"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor={messageId} className="block text-sm font-semibold">
                      {isEn ? 'Message' : 'Message'}
                    </label>
                    <textarea
                      id={messageId}
                      name="message"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={
                        isEn
                          ? 'Describe your dental need or preferred appointment day...'
                          : 'Précisez votre besoin dentaire ou le jour souhaité...'
                      }
                      className={`${inputBaseClass} min-h-[96px] resize-y`}
                    />
                  </div>

                  <button
                    type="submit"
                    className={`btn-sheen transform-gpu w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 text-sm font-semibold border border-[var(--metal-primary)]/50 hover:opacity-95 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.97] transition-all duration-150 ${tokens.radiusButton}`}
                    style={{
                      backgroundColor: 'var(--brand-primary)',
                      color: 'var(--brand-on-primary)',
                      boxShadow: '0 10px 24px -8px rgb(var(--brand-primary-rgb) / 0.42)',
                    }}
                  >
                    <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{isEn ? 'Prepare message' : 'Préparer ma demande'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
