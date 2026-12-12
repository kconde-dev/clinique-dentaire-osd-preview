import { type MouseEvent, useEffect, useState } from 'react';
import {
  Check,
  Clock,
  HeartPulse,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  SlidersHorizontal,
  UserPlus,
  X,
} from 'lucide-react';
import type { LanguageCode, ResolvedClientConfig } from '../types/client';
import { getCategoryNavigation, type ThemeTokens } from '../utils/themeEngine';
import { getConakryOpenStatus } from '../utils/hoursStatus';
import { buildPhoneHref, buildWhatsAppUrl } from '../utils/whatsapp';
import { downloadVCard } from '../utils/vcard';

interface HeaderProps {
  config: ResolvedClientConfig;
  tokens: ThemeTokens;
  onOpenTester?: () => void;
  onChangeLanguage?: (lang: LanguageCode) => void;
}

export function Header({ config, tokens, onOpenTester, onChangeLanguage }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [savedVcard, setSavedVcard] = useState(false);
  const [activeHref, setActiveHref] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [clockTick, setClockTick] = useState(() => Date.now());
  const { brand, categoryId, contact, headerVariant, language, isLiveClient } = config;

  const isEn = language === 'en';
  const navItems = getCategoryNavigation(config);
  const openStatus = getConakryOpenStatus(contact.hours, language, new Date(clockTick));

  useEffect(() => {
    const interval = window.setInterval(() => setClockTick(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setActiveHref(null);
  }, [categoryId, headerVariant]);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock background scroll & close on Escape when mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sectionTargets = navItems
      .filter((item) => item.href.startsWith('#') && item.href.length > 1)
      .map((item) => ({
        href: item.href,
        id: item.href.slice(1),
      }));

    if (sectionTargets.length === 0) return;

    let rafId = 0;
    const syncActiveSection = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      if (scrollY < 160) {
        setActiveHref(null);
        return;
      }

      const nearBottom =
        window.innerHeight + scrollY >= document.documentElement.scrollHeight - 48;
      if (nearBottom) {
        const lastAvailable = [...sectionTargets]
          .reverse()
          .find((item) => Boolean(document.getElementById(item.id)));
        if (lastAvailable) {
          setActiveHref(lastAvailable.href);
          return;
        }
      }

      const headerOffset = 152;
      let currentActive: string | null = null;
      let currentTop = -Infinity;

      for (const target of sectionTargets) {
        const el = document.getElementById(target.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= headerOffset && rect.top > currentTop) {
          currentTop = rect.top;
          currentActive = target.href;
        }
      }

      setActiveHref(currentActive);
    };

    const scheduleSync = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(syncActiveSection);
    };

    syncActiveSection();
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
    };
  }, [navItems]);

  const primaryWaHref = buildWhatsAppUrl(
    contact.whatsapp,
    isEn
      ? `Hello ${brand.name}, I would like to book a dental appointment.`
      : `Bonjour ${brand.name}, je souhaite prendre rendez-vous à la clinique.`
  );

  const ctaLabel = isEn ? 'Book on WhatsApp' : 'Prendre RDV';
  const monogram = brand.shortName
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

  const closeMenu = () => setMobileMenuOpen(false);

  const handleSaveContact = () => {
    downloadVCard(config);
    setSavedVcard(true);
    window.setTimeout(() => setSavedVcard(false), 2200);
  };

  const handleAnchorClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    closeMenu();
    if (!href.startsWith('#')) {
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';
    const targetId = href.slice(1);

    if (targetId === 'top') {
      event.preventDefault();
      setActiveHref(null);
      window.scrollTo({ top: 0, behavior });
      return;
    }

    const target = document.getElementById(targetId);
    if (target) {
      event.preventDefault();
      setActiveHref(href);
      target.scrollIntoView({ behavior, block: 'start' });
      if (window.history?.replaceState) {
        window.history.replaceState(null, '', href);
      }
    }
  };

  const renderBrandLockup = () => (
    <a
      href="#top"
      onClick={(e) => handleAnchorClick(e, '#top')}
      className="flex items-center gap-2.5 whitespace-nowrap shrink-0 min-w-0 max-w-[66vw] sm:max-w-none transition-transform duration-150 active:scale-[0.97]"
    >
      {brand.logoUrl ? (
        <span className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-white p-0.5 ring-1 ring-[#073B66]/10 shadow-xs overflow-hidden">
          <img
            src={brand.logoUrl}
            alt={brand.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </span>
      ) : (
        <span
          className={`inline-flex items-center justify-center w-8 h-8 text-xs font-bold tracking-wider shrink-0 ring-1 ring-[var(--metal-primary)]/55 shadow-xs ${tokens.radiusInner}`}
          style={{
            backgroundColor: 'var(--brand-primary)',
            color: 'var(--brand-on-primary)',
          }}
          aria-hidden="true"
        >
          {monogram}
        </span>
      )}
      <span className="font-display text-sm sm:text-base lg:text-lg font-bold truncate text-zinc-900 dark:text-zinc-50">
        {brand.shortName}
      </span>
    </a>
  );

  const renderLanguageToggle = (compact = false) =>
    onChangeLanguage ? (
      <div
        className={`inline-flex items-center rounded-lg border border-sky-900/12 dark:border-white/15 bg-sky-50/60 dark:bg-white/[0.04] p-0.5 shrink-0 ${
          compact ? '' : 'hidden md:inline-flex'
        }`}
        role="group"
        aria-label={isEn ? 'Language switcher' : 'Choix de la langue'}
      >
        {(['fr', 'en'] as const).map((langCode) => {
          const active = language === langCode;
          return (
            <button
              key={langCode}
              type="button"
              onClick={() => onChangeLanguage(langCode)}
              aria-pressed={active}
              className={`min-h-[34px] px-2 rounded-md text-[11px] font-bold uppercase tracking-wide transition-colors ${
                active
                  ? 'bg-[#073B66] text-white shadow-2xs'
                  : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              {langCode}
            </button>
          );
        })}
      </div>
    ) : null;

  const renderDesktopNav = (compact = false) => (
    <nav
      className={`hidden md:flex items-center ${compact ? 'gap-4 lg:gap-5' : 'gap-4 lg:gap-6'} min-w-0`}
      aria-label={isEn ? 'Main navigation' : 'Navigation principale'}
    >
      {navItems.map((item) => {
        const isActive = activeHref === item.href;
        const localizedLabel = isEn
          ? item.href === '#services'
            ? 'Care'
            : item.href === '#offres'
              ? 'Booking'
              : item.href === '#galerie'
                ? 'Clinic'
                : 'Contact'
          : item.label;
        return (
          <a
            key={`${item.href}-${item.label}`}
            href={item.href}
            onClick={(e) => handleAnchorClick(e, item.href)}
            className={`relative inline-flex items-center min-h-[44px] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 active:scale-[0.97] after:absolute after:inset-x-0 after:bottom-2 after:h-[2px] after:rounded-full after:origin-left after:bg-gradient-to-r after:from-[#073B66] after:to-[var(--metal-primary)] after:transition-transform after:duration-200 ${
              isActive
                ? 'text-[#073B66] dark:text-white after:scale-x-100'
                : 'text-zinc-600 dark:text-zinc-300 hover:text-[#073B66] dark:hover:text-white after:scale-x-0 hover:after:scale-x-100'
            }`}
          >
            {localizedLabel}
          </a>
        );
      })}
      <a
        href="#offres"
        onClick={(e) => handleAnchorClick(e, '#offres')}
        className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-colors whitespace-nowrap shrink-0"
      >
        <HeartPulse className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{isEn ? 'Urgent Care' : 'Urgence'}</span>
      </a>
    </nav>
  );

  const renderTesterButton = () =>
    !isLiveClient && onOpenTester ? (
      <button
        type="button"
        onClick={onOpenTester}
        aria-label="Tester les 15 Catégories"
        title="Tester les 15 Catégories"
        className={`transform-gpu inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-2.5 sm:px-3 border border-[var(--metal-secondary)]/70 dark:border-white/20 bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 hover:border-[var(--metal-primary)]/75 hover:opacity-95 active:scale-[0.97] ${tokens.radiusButton}`}
      >
        <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="md:hidden tabular-nums">15</span>
        <span className="hidden md:inline tabular-nums">15 Catégories</span>
      </button>
    ) : null;

  const renderStatusPill = () => (
    <span
      className={`hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap shrink-0 ${
        openStatus.isOpen
          ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/30'
          : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/30'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${openStatus.isOpen ? 'bg-emerald-500' : 'bg-amber-500'}`}
        aria-hidden="true"
      />
      <span>{openStatus.label}</span>
    </span>
  );

  const renderPrimaryCta = () => (
    <a
      href={primaryWaHref}
      target="_blank"
      rel="noopener noreferrer"
      className={`btn-sheen transform-gpu hidden md:inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 border border-[var(--metal-primary)]/45 shadow-sm transition-all duration-200 hover:opacity-95 hover:-translate-y-0.5 active:scale-[0.97] ${tokens.radiusButton}`}
      style={{
        backgroundColor: 'var(--brand-primary)',
        color: 'var(--brand-on-primary)',
      }}
    >
      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{ctaLabel}</span>
    </a>
  );

  const renderMobileMenuButton = () => (
    <button
      type="button"
      onClick={() => setMobileMenuOpen((prev) => !prev)}
      aria-expanded={mobileMenuOpen}
      aria-label={mobileMenuOpen ? (isEn ? 'Close menu' : 'Fermer le menu') : isEn ? 'Open menu' : 'Ouvrir le menu'}
      className={`transform-gpu md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] border border-[var(--metal-secondary)]/65 dark:border-white/15 text-current transition-all duration-150 hover:border-[var(--metal-primary)]/55 hover:bg-black/5 dark:hover:bg-white/5 active:scale-[0.97] ${tokens.radiusButton}`}
    >
      {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
    </button>
  );

  const renderMobileDrawer = () =>
    mobileMenuOpen && (
      <>
        <div
          aria-hidden="true"
          onClick={closeMenu}
          className="md:hidden fixed inset-0 top-14 z-20 bg-zinc-950/45 backdrop-blur-xs"
        />
        <div className="animate-state-swap md:hidden relative z-30 border-t border-black/10 dark:border-white/10 bg-white/98 dark:bg-zinc-950/98 backdrop-blur-md px-4 py-4 space-y-3 shadow-xl">
          <div className="absolute inset-x-0 top-0 h-[1px] luxe-hairline opacity-80" aria-hidden="true" />

          {/* Primary WhatsApp CTA first in drawer */}
          <a
            href={primaryWaHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMenu}
            className={`btn-sheen w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 text-sm font-semibold border border-[var(--metal-primary)]/45 shadow-sm ${tokens.radiusButton}`}
            style={{
              backgroundColor: 'var(--brand-primary)',
              color: 'var(--brand-on-primary)',
            }}
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isEn ? 'Book Appointment on WhatsApp' : 'Prendre RDV sur WhatsApp'}</span>
          </a>

          <div className="flex items-center justify-between gap-2 px-1">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                openStatus.isOpen ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${openStatus.isOpen ? 'bg-emerald-500' : 'bg-amber-500'}`}
                aria-hidden="true"
              />
              <span>{openStatus.label}</span>
            </span>
            {renderLanguageToggle(true)}
          </div>

          <nav className="flex flex-col gap-1" aria-label={isEn ? 'Mobile navigation' : 'Navigation mobile'}>
            {navItems.map((item) => {
              const isActive = activeHref === item.href;
              const localizedLabel = isEn
                ? item.href === '#services'
                  ? 'Dental Care'
                  : item.href === '#offres'
                    ? 'Book Visit'
                    : item.href === '#galerie'
                      ? 'The Clinic'
                      : 'Contact & Map'
                : item.label;
              return (
                <a
                  key={`${item.href}-${item.label}`}
                  href={item.href}
                  onClick={(e) => handleAnchorClick(e, item.href)}
                  className={`transform-gpu flex items-center justify-between min-h-[44px] px-3.5 text-base font-medium border transition-all duration-150 active:scale-[0.97] rounded-lg ${
                    isActive
                      ? 'border-[var(--metal-primary)]/55 bg-[var(--metal-primary)]/10 text-zinc-950 dark:text-white'
                      : 'border-transparent text-zinc-900 dark:text-zinc-100 hover:border-[var(--metal-secondary)]/50 dark:hover:border-white/15 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                  }`}
                >
                  <span>{localizedLabel}</span>
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[var(--metal-primary)] to-[var(--metal-secondary)] opacity-80"
                    aria-hidden="true"
                  />
                </a>
              );
            })}
          </nav>

          <div className="pt-2.5 border-t border-black/10 dark:border-white/10 grid grid-cols-2 gap-2">
            <a
              href={buildPhoneHref(contact.phoneDisplay)}
              className={`transform-gpu inline-flex items-center justify-center gap-2 min-h-[44px] px-3 text-xs font-semibold border border-[var(--metal-secondary)]/60 dark:border-white/15 text-zinc-900 dark:text-zinc-100 hover:border-[var(--metal-primary)]/55 active:scale-[0.97] transition-all duration-150 ${tokens.radiusButton}`}
            >
              <Phone className="w-4 h-4 shrink-0 text-[var(--brand-accent-ink)]" aria-hidden="true" />
              <span className="tabular-nums truncate">{contact.phoneDisplay}</span>
            </a>
            <button
              type="button"
              onClick={handleSaveContact}
              className={`transform-gpu inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-xs font-semibold border border-[var(--metal-secondary)]/60 dark:border-white/15 text-zinc-900 dark:text-zinc-100 hover:border-[var(--metal-primary)]/55 hover:bg-black/5 dark:hover:bg-white/5 active:scale-[0.97] transition-all duration-150 ${tokens.radiusButton}`}
            >
              {savedVcard ? (
                <>
                  <Check className="w-4 h-4 shrink-0 text-[var(--brand-accent-ink)]" aria-hidden="true" />
                  <span>{isEn ? 'Saved' : 'Enregistré'}</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 shrink-0 text-[var(--brand-accent-ink)]" aria-hidden="true" />
                  <span>{isEn ? 'Save Contact' : 'Fiche (.vcf)'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </>
    );

  // Variant 4: top-utility-strip
  if (headerVariant === 'top-utility-strip') {
    return (
      <>
        <div
          className="hidden sm:block text-xs py-2 px-4 border-b border-[var(--metal-primary)]/30"
          style={{
            backgroundColor: 'var(--brand-primary)',
            color: 'var(--brand-on-primary)',
          }}
        >
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <span className="inline-flex items-center gap-1.5 truncate">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-[var(--metal-soft)]" aria-hidden="true" />
                <span>
                  {contact.neighborhood}, {contact.city}
                </span>
              </span>
              <span aria-hidden="true" className="opacity-50">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5 truncate">
                <Clock className="w-3.5 h-3.5 shrink-0 text-[var(--metal-soft)]" aria-hidden="true" />
                <span>{contact.hours}</span>
              </span>
            </div>
            <a
              href={buildPhoneHref(contact.phoneDisplay)}
              className="inline-flex items-center gap-1.5 font-medium tabular-nums whitespace-nowrap shrink-0 hover:underline"
            >
              <Phone className="w-3.5 h-3.5 shrink-0 text-[var(--metal-soft)]" aria-hidden="true" />
              <span>{contact.phoneDisplay}</span>
            </a>
          </div>
        </div>
        <header
          className={`sticky top-0 z-30 backdrop-blur-md bg-white/95 dark:bg-zinc-950/95 border-b border-black/10 dark:border-white/10 transition-all duration-200 ${
            isScrolled ? 'shadow-md' : ''
          }`}
        >
          <div
            className={`max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-6 transition-all duration-200 ${
              isScrolled ? 'h-14' : 'h-14 sm:h-16'
            }`}
          >
            {renderBrandLockup()}
            {renderDesktopNav()}
            <div className="flex items-center gap-2 shrink-0">
              {renderStatusPill()}
              {renderLanguageToggle()}
              {renderTesterButton()}
              {renderPrimaryCta()}
              {renderMobileMenuButton()}
            </div>
          </div>
          <div className="h-[1px] w-full luxe-hairline opacity-70" aria-hidden="true" />
          {renderMobileDrawer()}
        </header>
      </>
    );
  }

  // Variant 3: floating-pill
  if (headerVariant === 'floating-pill') {
    return (
      <header className="sticky top-0 z-30 pt-2.5 sm:pt-3 px-3 sm:px-6 pointer-events-none">
        <div className="max-w-5xl mx-auto pointer-events-auto rounded-full backdrop-blur-md bg-white/92 dark:bg-zinc-900/92 border border-[var(--metal-primary)]/35 ring-1 ring-[var(--metal-secondary)]/35 dark:ring-white/10 shadow-sm px-3.5 sm:px-6 h-14 flex items-center justify-between gap-3 sm:gap-5">
          {renderBrandLockup()}
          {renderDesktopNav(true)}
          <div className="flex items-center gap-2 shrink-0">
            {renderLanguageToggle()}
            {renderTesterButton()}
            <a
              href={primaryWaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-sheen transform-gpu hidden md:inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-1.5 rounded-full border border-[var(--metal-primary)]/45 text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 hover:opacity-95 active:scale-[0.97]"
              style={{
                backgroundColor: 'var(--brand-primary)',
                color: 'var(--brand-on-primary)',
              }}
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{ctaLabel}</span>
            </a>
            {renderMobileMenuButton()}
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="max-w-5xl mx-auto mt-2 rounded-2xl overflow-hidden shadow-lg pointer-events-auto border border-[var(--metal-primary)]/30 dark:border-white/15">
            {renderMobileDrawer()}
          </div>
        )}
      </header>
    );
  }

  // Variant 2: centered-crest
  if (headerVariant === 'centered-crest') {
    return (
      <header
        className={`sticky top-0 z-30 backdrop-blur-md bg-white/95 dark:bg-zinc-950/95 border-b border-black/10 dark:border-white/10 transition-all duration-200 ${
          isScrolled ? 'shadow-md' : ''
        }`}
      >
        <div
          className={`max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] gap-4 sm:gap-6 transition-all duration-200 ${
            isScrolled ? 'h-14' : 'h-14 sm:h-16'
          }`}
        >
          {renderDesktopNav(true)}
          <div className="md:flex md:justify-center min-w-0">{renderBrandLockup()}</div>
          <div className="flex items-center justify-end gap-2 shrink-0">
            {renderLanguageToggle()}
            {renderTesterButton()}
            {renderPrimaryCta()}
            {renderMobileMenuButton()}
          </div>
        </div>
        <div className="h-[1px] w-full luxe-hairline opacity-70" aria-hidden="true" />
        {renderMobileDrawer()}
      </header>
    );
  }

  // Variant 1 (default): clean-bar
  return (
    <header
      className={`sticky top-0 z-30 backdrop-blur-md bg-white/95 dark:bg-zinc-950/95 border-b border-black/10 dark:border-white/10 transition-all duration-200 ${
        isScrolled ? 'shadow-md' : ''
      }`}
    >
      <div
        className={`max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3 sm:gap-5 transition-all duration-200 ${
          isScrolled ? 'h-14' : 'h-14 sm:h-16'
        }`}
      >
        {renderBrandLockup()}

        {renderDesktopNav()}

        <div className="flex items-center gap-2 shrink-0">
          {renderStatusPill()}
          {renderLanguageToggle()}
          {renderTesterButton()}
          {renderPrimaryCta()}
          {renderMobileMenuButton()}
        </div>
      </div>
      <div className="h-[1px] w-full luxe-hairline opacity-70" aria-hidden="true" />
      {renderMobileDrawer()}
    </header>
  );
}
