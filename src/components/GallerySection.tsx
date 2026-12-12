import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, MessageCircle, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { ResolvedClientConfig } from '../types/client';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { useHydrated } from '../hooks/useHydrated';
import type { ThemeTokens } from '../utils/themeEngine';
import { buildServiceInquiryUrl } from '../utils/whatsapp';
import { SectionSkeleton } from './SectionSkeleton';
import { SmartImage } from './SmartImage';
import { SpotlightCard } from './SpotlightCard';

interface GallerySectionProps {
  config: ResolvedClientConfig;
  tokens: ThemeTokens;
  isLoading?: boolean;
}

export function GallerySection({
  config,
  tokens,
  isLoading = false,
}: GallerySectionProps) {
  const { images, brand, contact, language, palette, categoryId } = config;
  const galleryItems = images?.gallery ?? [];
  const hydrated = useHydrated();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const { ref: headerRef, isVisible: headerVisible, reducedMotion } =
    useRevealOnScroll<HTMLDivElement>();

  const isEn = language === 'en';
  const isDark = palette.surfaceMode === 'dark';

  const cardSurface = isDark ? tokens.surfaceCardDark : tokens.surfaceCardLight;
  const mutedText = isDark ? 'text-zinc-300' : 'text-zinc-600';
  const subtleMeta = isDark ? 'text-zinc-400' : 'text-zinc-500';
  const dividerClass = isDark ? tokens.borderDark : tokens.borderLight;

  useEffect(() => {
    if (activeIndex === null || galleryItems.length === 0) return;

    setIsZoomed(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveIndex(null);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? 0 : (prev + 1) % galleryItems.length
        );
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? 0 : (prev - 1 + galleryItems.length) % galleryItems.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      lastTriggerRef.current?.focus();
    };
  }, [activeIndex, galleryItems.length]);

  if (galleryItems.length === 0) {
    return null;
  }

  if (isLoading || !hydrated) {
    return (
      <SectionSkeleton
        variant="gallery"
        tokens={tokens}
        isDark={isDark}
        cardCount={galleryItems.length}
      />
    );
  }

  const desktopCols =
    galleryItems.length >= 4 ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3';

  const activeItem = activeIndex !== null ? galleryItems[activeIndex] : null;

  const handlePrev = () => {
    setIsZoomed(false);
    setActiveIndex((prev) =>
      prev === null ? 0 : (prev - 1 + galleryItems.length) % galleryItems.length
    );
  };

  const handleNext = () => {
    setIsZoomed(false);
    setActiveIndex((prev) =>
      prev === null ? 0 : (prev + 1) % galleryItems.length
    );
  };

  const handleCarouselScroll = () => {
    const container = carouselRef.current;
    if (!container || galleryItems.length === 0) return;
    const firstChild = container.firstElementChild as HTMLElement | null;
    if (!firstChild) return;
    const stride = firstChild.offsetWidth + 16;
    if (stride <= 0) return;
    const nextIdx = Math.min(
      galleryItems.length - 1,
      Math.max(0, Math.round(container.scrollLeft / stride))
    );
    setCarouselIndex(nextIdx);
  };

  const scrollToSlide = (idx: number) => {
    const container = carouselRef.current;
    const clampedIdx = Math.max(0, Math.min(galleryItems.length - 1, idx));
    const slide = container?.children[clampedIdx] as HTMLElement | undefined;
    if (!slide) return;
    slide.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
      inline: 'start',
    });
    setCarouselIndex(clampedIdx);
  };

  return (
    <section
      id="galerie"
      className="scroll-mt-24 py-12 sm:py-16 px-4 sm:px-6 bg-black/[0.015] dark:bg-white/[0.015]"
    >
      <div className="max-w-6xl mx-auto space-y-7">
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
              <span>{isEn ? 'Inside the Clinic' : 'En Images · Plateau Technique & Hygiène'}</span>
            </p>
            <h2
              className={`font-display text-2xl sm:text-3xl font-bold text-balance ${tokens.headingTracking}`}
            >
              {isEn
                ? `Discover ${brand.shortName} in ${contact.city}`
                : `Découvrez la clinique en images`}
            </h2>
          </div>
          <p className={`text-xs sm:text-sm ${subtleMeta}`}>
            {isEn
              ? `${contact.neighborhood} · Tap any photo to inspect`
              : `${contact.neighborhood} · Touchez une photo pour agrandir`}
          </p>
        </div>

        {/* Mobile horizontal peek carousel · Desktop responsive grid */}
        <div
          ref={carouselRef}
          onScroll={handleCarouselScroll}
          className={`flex overflow-x-auto snap-x snap-mandatory gap-4 pb-3 -mx-4 px-4 md:mx-0 md:px-0 md:pb-0 md:grid ${desktopCols} md:overflow-visible`}
        >
          {galleryItems.map((item, idx) => (
            <SpotlightCard
              key={`${item.tag}-${idx}`}
              as="figure"
              staggerMs={idx * 75}
              className={`luxury-card-rim shrink-0 w-[80vw] sm:w-[58vw] md:w-auto snap-start flex flex-col justify-between ${cardSurface} ${tokens.radiusCard} ${tokens.shadowCard} transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-[var(--metal-primary)]/60`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 w-3.5 h-3.5 border-t-2 border-l-2 border-[var(--metal-primary)]/45 rounded-tl-[inherit] opacity-0 group-hover:opacity-100 transition-opacity"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 w-3.5 h-3.5 border-b-2 border-r-2 border-[var(--metal-secondary)]/45 rounded-br-[inherit] opacity-0 group-hover:opacity-100 transition-opacity"
              />
              <button
                type="button"
                onClick={(e) => {
                  lastTriggerRef.current = e.currentTarget;
                  setActiveIndex(idx);
                }}
                aria-label={
                  isEn
                    ? `Open gallery image ${idx + 1}: ${item.tag}`
                    : `Agrandir la photo ${idx + 1} : ${item.tag}`
                }
                className="relative w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset"
              >
                <SmartImage
                  src={item.url}
                  alt={item.caption}
                  categoryId={categoryId}
                  neighborhood={contact.neighborhood}
                  aspectClass="aspect-[4/3]"
                  imgClassName="transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <span className="transform-gpu absolute top-3 right-3 inline-flex items-center justify-center w-9 h-9 rounded-full bg-zinc-950/65 text-[var(--metal-soft)] backdrop-blur-md border border-[var(--metal-secondary)]/35 group-hover:scale-105 group-hover:border-[var(--metal-primary)]/70 transition-all duration-200">
                  <Maximize2 className="w-4 h-4" aria-hidden="true" />
                </span>
              </button>

              <figcaption className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                <p className={`text-sm leading-relaxed ${mutedText}`}>{item.caption}</p>
                <div
                  className={`pt-3 border-t ${dividerClass} flex items-center justify-between gap-2 text-xs`}
                >
                  <span
                    className="font-semibold"
                    style={{ color: isDark ? 'var(--metal-soft)' : 'var(--brand-primary)' }}
                  >
                    {item.tag}
                  </span>
                  <span className={`tabular-nums ${subtleMeta}`}>
                    0{idx + 1} / 0{galleryItems.length}
                  </span>
                </div>
              </figcaption>
            </SpotlightCard>
          ))}
        </div>

        {/* Mobile explicit prev/next buttons + slide dots */}
        {galleryItems.length > 1 && (
          <div className="md:hidden flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => scrollToSlide(carouselIndex - 1)}
              disabled={carouselIndex === 0}
              aria-label={isEn ? 'Previous photo' : 'Photo précédente'}
              className={`inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full border ${dividerClass} disabled:opacity-35`}
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2" role="tablist" aria-label={isEn ? 'Gallery slides' : 'Navigation galerie'}>
              {galleryItems.map((item, idx) => {
                const active = carouselIndex === idx;
                return (
                  <button
                    key={`${item.tag}-dot-${idx}`}
                    type="button"
                    onClick={() => scrollToSlide(idx)}
                    aria-label={isEn ? `Go to slide ${idx + 1}` : `Aller à la photo ${idx + 1}`}
                    aria-current={active ? 'true' : undefined}
                    className={`h-2.5 rounded-full transition-all duration-200 ${
                      active
                        ? 'w-7 bg-gradient-to-r from-[var(--metal-primary)] to-[var(--metal-secondary)] shadow-xs'
                        : 'w-2.5 bg-zinc-400/45 dark:bg-zinc-600/70'
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => scrollToSlide(carouselIndex + 1)}
              disabled={carouselIndex === galleryItems.length - 1}
              aria-label={isEn ? 'Next photo' : 'Photo suivante'}
              className={`inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full border ${dividerClass} disabled:opacity-35`}
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Interactive Full-Screen Lightbox Modal with Zoom & Booking Action */}
      {activeItem && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/92 backdrop-blur-md p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? 'Gallery Lightbox' : 'Visionneuse photo'}
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="animate-state-swap relative w-full max-w-4xl bg-zinc-900 border border-[var(--metal-secondary)]/25 rounded-2xl overflow-hidden shadow-2xl text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-[1.5px] w-full luxe-hairline" aria-hidden="true" />
            <div className="px-4 sm:px-5 py-3 border-b border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm min-w-0">
                <span className="font-semibold truncate text-[#7DD3FC]">
                  {activeItem.tag}
                </span>
                <span aria-hidden="true" className="opacity-40">
                  ·
                </span>
                <span className="tabular-nums text-zinc-300 shrink-0">
                  0{activeIndex + 1} / 0{galleryItems.length}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsZoomed((z) => !z)}
                  aria-pressed={isZoomed}
                  aria-label={isZoomed ? (isEn ? 'Reset zoom' : 'Réduire') : isEn ? 'Zoom in' : 'Zoomer'}
                  className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-lg hover:bg-white/10 transition-colors"
                >
                  {isZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
                </button>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  aria-label={isEn ? 'Close lightbox' : 'Fermer la visionneuse'}
                  className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg hover:bg-white/10 active:scale-[0.97] transition-all duration-150"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div
              key={activeIndex}
              className="relative bg-black overflow-hidden animate-state-swap touch-pan-y select-none"
              onTouchStart={(e) => {
                touchStartXRef.current = e.changedTouches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                const startX = touchStartXRef.current;
                const endX = e.changedTouches[0]?.clientX;
                touchStartXRef.current = null;
                if (startX === null || endX === undefined) return;
                const deltaX = endX - startX;
                if (Math.abs(deltaX) < 42) return;
                if (deltaX < 0) {
                  handleNext();
                } else {
                  handlePrev();
                }
              }}
            >
              <SmartImage
                src={activeItem.url}
                alt={activeItem.caption}
                categoryId={categoryId}
                neighborhood={contact.neighborhood}
                aspectClass="aspect-[16/10]"
                priority
                imgClassName={`transition-transform duration-300 ${isZoomed ? 'scale-150 cursor-zoom-out' : 'cursor-zoom-in'}`}
              />
            </div>

            <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-2.5 min-w-0">
                <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
                  {activeItem.caption}
                </p>
                <a
                  href={buildServiceInquiryUrl(contact.whatsapp, brand.shortName, activeItem.tag, language)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7DD3FC] hover:underline"
                >
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{isEn ? `Book regarding ${activeItem.tag}` : `Prendre RDV (${activeItem.tag})`}</span>
                </a>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label={isEn ? 'Previous photo' : 'Photo précédente'}
                  className="transform-gpu inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-3 rounded-lg border border-white/20 bg-white/5 hover:bg-white/15 hover:border-[var(--metal-primary)]/60 active:scale-[0.97] transition-all duration-150 text-xs font-medium gap-1"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span className="sr-only sm:not-sr-only">
                    {isEn ? 'Prev' : 'Précédent'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label={isEn ? 'Next photo' : 'Photo suivante'}
                  className="transform-gpu inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-3 rounded-lg border border-white/20 bg-white/5 hover:bg-white/15 hover:border-[var(--metal-primary)]/60 active:scale-[0.97] transition-all duration-150 text-xs font-medium gap-1"
                >
                  <span className="sr-only sm:not-sr-only">
                    {isEn ? 'Next' : 'Suivant'}
                  </span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
