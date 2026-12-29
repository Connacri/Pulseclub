import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { buildPrefetchPlan, preloadImages, useCachedImage } from '../../utils/imageCache';

function CachedSlideImage({
  url,
  alt,
  eager,
}: {
  url: string;
  alt: string;
  eager: boolean;
}) {
  const { src, isMemoryHit } = useCachedImage(url, eager);
  return (
    <img
      src={src || url}
      alt={alt}
      loading={eager || isMemoryHit ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : undefined}
      draggable={false}
      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
    />
  );
}

export interface SportsGalleryCarouselProps {
  images: string[];
  baseUrl: string;
  intervalMs?: number;
}

/**
 * Computes the next carousel slide index with safe wrap-around.
 */
export function computeNextCarouselIndex(
  current: number,
  delta: number,
  total: number
): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  const safeCurrent = ((Math.trunc(current) % total) + total) % total;
  return (((safeCurrent + Math.trunc(delta)) % total) + total) % total;
}

export function SportsGalleryCarousel({
  images,
  baseUrl,
  intervalMs = 2600,
}: SportsGalleryCarouselProps) {
  const uniqueImages = useMemo(
    () => Array.from(new Set(images.map((s) => s.trim()).filter(Boolean))),
    [images]
  );
  const imageUrls = useMemo(
    () => uniqueImages.map((image) => `${baseUrl}public/images/sports/${image}`),
    [uniqueImages, baseUrl]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [visibleCount, setVisibleCount] = useState(4);
  const trackViewportRef = useRef<HTMLDivElement | null>(null);
  const pointerStartXRef = useRef<number | null>(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    const updateCount = () => {
      const w = typeof window !== 'undefined' ? window.innerWidth : 1280;
      if (w >= 1280) setVisibleCount(5);
      else if (w >= 1024) setVisibleCount(4);
      else if (w >= 640) setVisibleCount(3);
      else setVisibleCount(2);
    };
    updateCount();
    window.addEventListener('resize', updateCount);
    return () => window.removeEventListener('resize', updateCount);
  }, []);

  const total = uniqueImages.length;
  const maxStart = Math.max(0, total - visibleCount);
  const safeIndex = Math.min(activeIndex, maxStart);

  // Smoothly warm & decode visible + upcoming slides into the 2-tier image cache
  useEffect(() => {
    if (imageUrls.length === 0) return;
    const plan = buildPrefetchPlan(imageUrls, safeIndex, visibleCount + 3, 2);
    void preloadImages(plan, 'low');
  }, [imageUrls, safeIndex, visibleCount]);

  const isPlaying = !paused && !userPaused && !prefersReducedMotion && maxStart > 0;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => computeNextCarouselIndex(prev, 1, maxStart + 1));
    }, Math.max(1800, intervalMs));
    return () => window.clearInterval(timer);
  }, [isPlaying, intervalMs, maxStart]);

  if (total === 0) return null;

  const step = (delta: number) => {
    setActiveIndex((prev) => computeNextCarouselIndex(prev, delta, maxStart + 1));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartXRef.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartXRef.current === null) return;
    const dx = e.clientX - pointerStartXRef.current;
    pointerStartXRef.current = null;
    if (Math.abs(dx) > 40) {
      step(dx < 0 ? 1 : -1);
    }
  };

  const slideWidthPct = 100 / Math.max(1, visibleCount);
  const progressPct = maxStart > 0 ? Math.round(((safeIndex + 1) / (maxStart + 1)) * 100) : 100;

  return (
    <div
      className="space-y-3"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Galerie PulseClub — Tous les univers sportifs"
    >
      <div className="relative">
        <div
          ref={trackViewportRef}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            pointerStartXRef.current = null;
          }}
          dir="ltr"
          className="overflow-hidden rounded-3xl select-none touch-pan-y"
        >
          <div
            className="flex transition-transform duration-700 ease-out will-change-transform"
            style={{
              transform: `translate3d(-${safeIndex * slideWidthPct}%, 0, 0)`,
            }}
          >
            {uniqueImages.map((image, index) => (
              <div
                key={image}
                className="shrink-0 px-1.5"
                style={{ width: `${slideWidthPct}%` }}
              >
                <figure className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-petrol-900/8 bg-petrol-100 shadow-sm">
                  <CachedSlideImage
                    url={imageUrls[index]}
                    alt={`Illustration sportive PulseClub ${index + 1}`}
                    eager={index >= Math.max(0, safeIndex - 1) && index < safeIndex + visibleCount + 2}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#062328]/40 via-transparent to-transparent" />
                </figure>
              </div>
            ))}
          </div>
        </div>

        {maxStart > 0 && (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Image précédente"
              className="absolute start-2 top-1/2 -translate-y-1/2 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-petrol-900/12 bg-white/92 text-petrol-900 backdrop-blur-xs hover:bg-white hover:border-apricot-500 transition cursor-pointer shadow-md"
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Image suivante"
              className="absolute end-2 top-1/2 -translate-y-1/2 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-petrol-900/12 bg-white/92 text-petrol-900 backdrop-blur-xs hover:bg-white hover:border-apricot-500 transition cursor-pointer shadow-md"
            >
              <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {maxStart > 0 && (
        <div className="flex items-center justify-between gap-3 px-1">
          <div className="flex-1 h-1.5 rounded-full bg-petrol-900/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-apricot-500 transition-all duration-500 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-[11px] font-bold tabular-nums text-petrol-800">
              {safeIndex + 1}/{maxStart + 1}
            </span>
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-label={userPaused ? 'Reprendre le défilement' : 'Mettre en pause le défilement'}
              aria-pressed={userPaused}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-petrol-900/12 bg-white text-petrol-900 hover:bg-petrol-50 hover:border-apricot-500 transition cursor-pointer shadow-xs"
            >
              {userPaused ? (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
