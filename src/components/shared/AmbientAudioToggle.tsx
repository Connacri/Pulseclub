import React, { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export function AmbientAudioToggle({ className = '' }: { className?: string }) {
  const [muted, setMuted] = useState(true);

  return (
    <button
      type="button"
      onClick={() => setMuted((prev) => !prev)}
      aria-pressed={!muted}
      aria-label={muted ? 'Activer le son d’ambiance' : 'Couper le son d’ambiance'}
      title={muted ? 'Activer le son d’ambiance' : 'Couper le son d’ambiance'}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-petrol-200/80 bg-white/90 text-petrol-800 transition hover:border-apricot-400 hover:text-apricot-700 cursor-pointer dark:border-white/15 dark:bg-petrol-900/80 dark:text-slate-200 dark:hover:text-apricot-300 ${className}`}
    >
      {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
    </button>
  );
}
