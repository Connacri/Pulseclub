import { useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { LottieLight } from 'lottie-react';
import pulseRingsAnim from '../../assets/lottie/pulseRings.json';
import sparkOrbitAnim from '../../assets/lottie/sparkOrbit.json';
import energyWaveAnim from '../../assets/lottie/energyWave.json';
import horizonMotionAnim from '../../assets/lottie/horizonMotion.json';
import { useCachedImage } from '../../utils/imageCache';

export const LOTTIE_ANIMATIONS = {
  pulseRings: pulseRingsAnim,
  sparkOrbit: sparkOrbitAnim,
  energyWave: energyWaveAnim,
  horizonMotion: horizonMotionAnim,
} as const;

export type LottiePresetName = keyof typeof LOTTIE_ANIMATIONS;

interface LottieMotionProps {
  name: LottiePresetName;
  className?: string;
  loop?: boolean;
  ariaHidden?: boolean;
}

/**
 * Compact, reduced-motion-safe wrapper for PulseClub's bespoke Bodymovin Lottie accents.
 */
export function LottieMotion({
  name,
  className = 'h-7 w-7',
  loop = true,
  ariaHidden = true,
}: LottieMotionProps) {
  const prefersReducedMotion = useReducedMotion();
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center pointer-events-none select-none ${className}`}
      aria-hidden={ariaHidden}
    >
      <LottieLight
        as="span"
        src={LOTTIE_ANIMATIONS[name]}
        loop={prefersReducedMotion ? false : loop}
        autoplay={!prefersReducedMotion}
        rendererSettings={{ preserveAspectRatio: 'xMidYMid meet' }}
        className="h-full w-full block"
      />
    </span>
  );
}

interface BackdropMediaProps {
  imageSrc: string;
  alt?: string;
  opacityClass?: string;
  overlayClass?: string;
  objectPositionClass?: string;
  eager?: boolean;
}

/**
 * Static illustrated backdrop with measured gradient scrim and graceful fallback surface.
 */
export function BackdropMedia({
  imageSrc,
  alt = '',
  opacityClass = 'opacity-40',
  overlayClass = 'bg-gradient-to-r from-[#062328]/92 via-[#073E46]/76 to-[#062328]/58',
  objectPositionClass = 'object-center',
  eager = false,
}: BackdropMediaProps) {
  const { src: cachedSrc, isMemoryHit } = useCachedImage(imageSrc);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = Boolean(cachedSrc && failedSrc === cachedSrc);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-br from-[#062328] via-[#073E46] to-[#0D4F58]"
      aria-hidden="true"
    >
      {cachedSrc && !failed && (
        <img
          src={cachedSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={eager || isMemoryHit ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={eager ? 'high' : undefined}
          onError={() => setFailedSrc(cachedSrc)}
          className={`h-full w-full object-cover ${objectPositionClass} ${opacityClass}`}
        />
      )}
      <div className={`absolute inset-0 ${overlayClass}`} />
    </div>
  );
}

interface IllustratedCardMediaProps {
  imageSrc: string;
  alt: string;
  className?: string;
  objectPositionClass?: string;
  eager?: boolean;
}

/**
 * Editorial illustration frame for bento cards and spotlight banners with resilient fallback.
 */
export function IllustratedCardMedia({
  imageSrc,
  alt,
  className = 'absolute inset-0 h-full w-full object-cover',
  objectPositionClass = 'object-center',
  eager = false,
}: IllustratedCardMediaProps) {
  const { src: cachedSrc, isMemoryHit } = useCachedImage(imageSrc);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = Boolean(cachedSrc && failedSrc === cachedSrc);

  if (!cachedSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`${className} bg-gradient-to-br from-[#073E46] via-[#0D525C] to-[#1A6B73]`}
      />
    );
  }

  return (
    <img
      src={cachedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={eager || isMemoryHit ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : undefined}
      onError={() => setFailedSrc(cachedSrc)}
      className={`${className} ${objectPositionClass}`}
    />
  );
}
