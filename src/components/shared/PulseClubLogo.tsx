interface PulseClubLogoProps {
  className?: string;
  alt?: string;
  /**
   * 'auto' and 'light' render the dark wordmark for light backgrounds.
   * Use 'dark' for always-dark surfaces (e.g. petrol cards).
   */
  variant?: 'auto' | 'light' | 'dark';
}

export function PulseClubLogo({
  className = 'h-8 w-auto',
  alt = 'PulseClub',
  variant = 'auto',
}: PulseClubLogoProps) {
  const base = import.meta.env.BASE_URL;
  const lightSrc = `${base}assets/logo-pulseclub-light.png?v=6`;
  const darkSrc = `${base}assets/logo-pulseclub-dark.png?v=6`;

  if (variant === 'light') {
    return (
      <img
        src={lightSrc}
        alt={alt}
        className={`block max-w-full object-contain object-left select-none shrink-0 ${className}`}
        draggable={false}
      />
    );
  }

  if (variant === 'dark') {
    return (
      <img
        src={darkSrc}
        alt={alt}
        className={`block max-w-full object-contain object-left select-none shrink-0 ${className}`}
        draggable={false}
      />
    );
  }

  return (
    <img
      src={lightSrc}
      alt={alt}
      className={`block max-w-full object-contain object-left select-none shrink-0 ${className}`}
      draggable={false}
    />
  );
}
