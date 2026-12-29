import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { THEME_ASSETS } from '../../data/themeAssets';

export interface SportsGalleryCarouselProps {
  baseUrl?: string;
  images: string[];
}

const FALLBACK_GALLERY = [
  THEME_ASSETS.clubCentre,
  THEME_ASSETS.clubMarina,
  THEME_ASSETS.clubParc,
  THEME_ASSETS.clubTournament,
  THEME_ASSETS.training,
  THEME_ASSETS.groups,
  THEME_ASSETS.challengesHero,
  THEME_ASSETS.familyClub,
];

export function SportsGalleryCarousel({ baseUrl = '/', images }: SportsGalleryCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState<Record<string, true>>({});

  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const slides = images.slice(0, 12);

  const scrollBy = (delta: number) => {
    scrollerRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <div className="relative">
      <div
        ref={scrollerRef}
        className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth no-scrollbar"
      >
        {slides.map((file, idx) => {
          const directUrl = `${normalizedBase}assets/gallery/${file}`;
          const fallbackUrl = FALLBACK_GALLERY[idx % FALLBACK_GALLERY.length];
          const src = failed[file] ? fallbackUrl : directUrl;
          return (
            <div
              key={`${file}-${idx}`}
              className="relative h-36 w-56 shrink-0 snap-start overflow-hidden rounded-2xl bg-petrol-900 shadow-sm"
            >
              <img
                src={src}
                alt={`Univers sportif PulseClub ${idx + 1}`}
                loading="lazy"
                decoding="async"
                onError={() => {
                  if (!failed[file]) {
                    setFailed((prev) => ({ ...prev, [file]: true }));
                  }
                }}
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => scrollBy(-280)}
        aria-label="Faire défiler la galerie vers la gauche"
        className="hidden sm:inline-flex absolute left-2 top-1/2 -translate-y-1/2 h-9 w-9 items-center justify-center rounded-full bg-petrol-950/75 text-white hover:bg-petrol-950 transition cursor-pointer"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => scrollBy(280)}
        aria-label="Faire défiler la galerie vers la droite"
        className="hidden sm:inline-flex absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 items-center justify-center rounded-full bg-petrol-950/75 text-white hover:bg-petrol-950 transition cursor-pointer"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
