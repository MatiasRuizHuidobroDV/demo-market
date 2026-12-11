import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { CAROUSEL_INTERVAL_MS } from '@/config/site';
import { getFeaturedProducts } from '@/data/productRepository';
import { CarouselSlide } from './CarouselSlide';
import styles from './FeaturedCarousel.module.css';
import { swipeStep } from './swipe';
import { useCarousel } from './useCarousel';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

/** Featured products carousel: buttons, dots, keyboard, swipe, and autoplay with pause. */
export function FeaturedCarousel() {
  const { t } = useTranslation();
  const slides = useMemo(() => getFeaturedProducts(), []);
  const total = slides.length;
  const regionRef = useRef<HTMLElement>(null);

  // Autoplay is off under prefers-reduced-motion; the pause control is hidden then.
  const reducedMotion = usePrefersReducedMotion();
  const autoplayEnabled = !reducedMotion;

  const carousel = useCarousel({
    count: total,
    intervalMs: CAROUSEL_INTERVAL_MS,
    autoplayEnabled,
  });
  const { index, isPlaying, next, prev, goTo, togglePlaying, setSuspended } = carousel;

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const dragStart = useRef<number | null>(null);

  // Hover and focus pause autoplay temporarily; leaving them resumes it (if still playing).
  useEffect(() => {
    setSuspended(hovered || focused);
  }, [hovered, focused, setSuspended]);

  // Native listeners on the region: arrow keys while focus is inside it, and hover/focus
  // tracking for the temporary autoplay pause.
  useEffect(() => {
    const region = regionRef.current;
    if (!region) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        prev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        next();
      }
    }
    function handleFocusIn() {
      setFocused(true);
    }
    function handleFocusOut(event: FocusEvent) {
      if (!region?.contains(event.relatedTarget as Node | null)) setFocused(false);
    }
    const enter = () => setHovered(true);
    const leave = () => setHovered(false);

    region.addEventListener('keydown', handleKeyDown);
    region.addEventListener('focusin', handleFocusIn);
    region.addEventListener('focusout', handleFocusOut);
    region.addEventListener('mouseenter', enter);
    region.addEventListener('mouseleave', leave);
    return () => {
      region.removeEventListener('keydown', handleKeyDown);
      region.removeEventListener('focusin', handleFocusIn);
      region.removeEventListener('focusout', handleFocusOut);
      region.removeEventListener('mouseenter', enter);
      region.removeEventListener('mouseleave', leave);
    };
  }, [next, prev]);

  if (total === 0) return null;

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    dragStart.current = event.clientX;
  }

  function handlePointerEnd(event: PointerEvent<HTMLDivElement>) {
    const start = dragStart.current;
    dragStart.current = null;
    if (start === null) return;
    const step = swipeStep(event.clientX - start);
    if (step === 1) next();
    else if (step === -1) prev();
  }

  return (
    <section
      id="featured"
      ref={regionRef}
      aria-roledescription="carousel"
      aria-labelledby="featured-heading"
      className={styles.region}
    >
      <div className={styles.header}>
        <h2 id="featured-heading" className={styles.heading}>
          {t('home.featured.title')}
        </h2>
        {autoplayEnabled && (
          <IconButton
            variant="ghost"
            size="sm"
            aria-label={isPlaying ? t('carousel.pause') : t('carousel.play')}
            onClick={togglePlaying}
          >
            <Icon name={isPlaying ? 'pause' : 'play'} />
          </IconButton>
        )}
      </div>

      <div
        className={styles.viewport}
        aria-live={isPlaying ? 'off' : 'polite'}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerEnd}
        onPointerCancel={() => {
          dragStart.current = null;
        }}
      >
        <div className={styles.track} style={{ transform: `translateX(-${index * 100}%)` }}>
          {slides.map((product, position) => (
            <CarouselSlide
              key={product.id}
              product={product}
              position={position}
              total={total}
              active={position === index}
            />
          ))}
        </div>
      </div>

      <div className={styles.controls}>
        <IconButton variant="secondary" aria-label={t('carousel.previous')} onClick={prev}>
          <Icon name="chevronLeft" />
        </IconButton>

        <div className={styles.dots}>
          {slides.map((product, position) => (
            <button
              key={product.id}
              type="button"
              className={styles.dot}
              aria-label={t('carousel.goTo', { n: position + 1 })}
              aria-current={position === index ? 'true' : undefined}
              onClick={() => goTo(position)}
            >
              <span className={styles.dotMark} aria-hidden="true" />
            </button>
          ))}
        </div>

        <IconButton variant="secondary" aria-label={t('carousel.next')} onClick={next}>
          <Icon name="chevronRight" />
        </IconButton>
      </div>
    </section>
  );
}
