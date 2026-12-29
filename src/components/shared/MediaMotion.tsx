import React, { useState } from 'react';
import { motion } from 'framer-motion';

export interface BackdropMediaProps {
  imageSrc: string;
  opacityClass?: string;
  overlayClass?: string;
  eager?: boolean;
}

export function BackdropMedia({
  imageSrc,
  opacityClass = 'opacity-35',
  overlayClass = 'bg-gradient-to-t from-petrol-950/90 via-petrol-950/55 to-transparent',
  eager = false,
}: BackdropMediaProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {!failed && imageSrc && (
        <img
          src={imageSrc}
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover ${opacityClass}`}
        />
      )}
      <div className={`absolute inset-0 ${overlayClass}`} />
    </div>
  );
}

export interface IllustratedCardMediaProps {
  imageSrc: string;
  alt: string;
  className?: string;
}

export function IllustratedCardMedia({
  imageSrc,
  alt,
  className = 'h-full w-full object-cover',
}: IllustratedCardMediaProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !imageSrc) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-gradient-to-br from-petrol-800 to-petrol-950 ${className}`}
      />
    );
  }

  return (
    <img
      src={imageSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export interface LottieMotionProps {
  name: 'pulseRings' | 'energyWave' | 'horizonMotion';
  className?: string;
}

export function LottieMotion({ name, className = 'h-5 w-5' }: LottieMotionProps) {
  if (name === 'pulseRings') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
        <motion.circle
          cx="12"
          cy="12"
          r="5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-apricot-400"
          animate={{ r: [4, 10], opacity: [0.95, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
        />
        <circle cx="12" cy="12" r="3" fill="currentColor" className="text-apricot-400" />
      </svg>
    );
  }

  if (name === 'energyWave') {
    return (
      <svg viewBox="0 0 36 20" aria-hidden="true" className={className}>
        <motion.path
          d="M2 10 Q 9 2, 18 10 T 34 10"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="text-apricot-500"
          animate={{ pathLength: [0.4, 1, 0.4], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 20" aria-hidden="true" className={className}>
      <motion.line
        x1="2"
        y1="10"
        x2="46"
        y2="10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="text-apricot-300"
        strokeDasharray="6 6"
        animate={{ strokeDashoffset: [0, -24] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'linear' }}
      />
    </svg>
  );
}
