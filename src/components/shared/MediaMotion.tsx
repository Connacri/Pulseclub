import { useReducedMotion } from 'framer-motion';
import { LottieLight } from 'lottie-react';
import pulseRingsAnim from '../../assets/lottie/pulseRings.json';
import sparkOrbitAnim from '../../assets/lottie/sparkOrbit.json';
import energyWaveAnim from '../../assets/lottie/energyWave.json';
import horizonMotionAnim from '../../assets/lottie/horizonMotion.json';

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
  videoSrc?: string;
  posterSrc: string;
  alt?: string;
  opacityClass?: string;
  overlayClass?: string;
  objectPositionClass?: string;
}

/**
 * Static backdrop supporting looping muted MP4 ambient video with instant poster fallback.
 */
export function BackdropMedia({
  videoSrc,
  posterSrc,
  alt = '',
  opacityClass = 'opacity-35',
  overlayClass = 'bg-gradient-to-r from-[#062328]/92 via-[#073E46]/76 to-[#062328]/58',
  objectPositionClass = 'object-center',
}: BackdropMediaProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {videoSrc && !prefersReducedMotion ? (
        <video
          src={videoSrc}
          poster={posterSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className={`h-full w-full object-cover ${objectPositionClass} ${opacityClass}`}
        />
      ) : (
        <img
          src={posterSrc}
          alt={alt}
          loading="lazy"
          decoding="async"
          className={`h-full w-full object-cover ${objectPositionClass} ${opacityClass}`}
        />
      )}
      <div className={`absolute inset-0 ${overlayClass}`} />
    </div>
  );
}

interface AmbientVideoCardProps {
  videoSrc: string;
  posterSrc: string;
  alt: string;
  className?: string;
  objectPositionClass?: string;
}

/**
 * Inline looping ambient video frame for bento cards & hero windows with smooth poster fallback.
 */
export function AmbientVideoCard({
  videoSrc,
  posterSrc,
  alt,
  className = 'absolute inset-0 h-full w-full object-cover',
  objectPositionClass = 'object-center',
}: AmbientVideoCardProps) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) {
    return (
      <img
        src={posterSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`${className} ${objectPositionClass}`}
      />
    );
  }
  return (
    <video
      src={videoSrc}
      poster={posterSrc}
      aria-label={alt}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      className={`${className} ${objectPositionClass}`}
    />
  );
}
