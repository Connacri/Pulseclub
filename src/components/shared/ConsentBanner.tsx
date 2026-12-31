import { useEffect, useState } from 'react';
import { Cookie, ShieldCheck, X } from 'lucide-react';
import {
  getAnalyticsConsent,
  OPEN_CONSENT_EVENT,
  setAnalyticsConsent,
  type AnalyticsConsentStatus,
} from '../../utils/consent';

export interface ConsentBannerProps {
  onOpenPrivacy?: () => void;
}

export function ConsentBanner({ onOpenPrivacy }: ConsentBannerProps) {
  const [status, setStatus] = useState<AnalyticsConsentStatus>(() => getAnalyticsConsent());
  const [forceOpen, setForceOpen] = useState(false);

  useEffect(() => {
    const handleOpen = () => setForceOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, handleOpen);
  }, []);

  if (status !== 'pending' && !forceOpen) return null;

  const choose = (next: 'granted' | 'denied') => {
    setAnalyticsConsent(next);
    setStatus(next);
    setForceOpen(false);
  };

  return (
    <aside
      role="dialog"
      aria-live="polite"
      aria-label="Gestion du consentement et de la mesure d'audience"
      className="fixed inset-x-0 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] md:bottom-4 z-[45] p-3 pointer-events-none"
    >
      <div className="pointer-events-auto mx-auto max-w-4xl rounded-2xl border border-petrol-900/15 bg-[#073E46] p-4 sm:p-5 text-white shadow-2xl">
        <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-apricot-500/20 text-apricot-300">
              <Cookie className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1 min-w-0">
              <p className="font-display text-sm font-extrabold flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-apricot-300 shrink-0" aria-hidden="true" />
                <span>Votre vie privée d’abord</span>
              </p>
              <p className="text-xs leading-relaxed text-white/85">
                PulseClub n’active aucune mesure d’audience ni aucun suivi des parcours sans votre accord préalable (Loi 18-07 / RGPD). Les cookies techniques indispensables restent actifs pour le fonctionnement hors-ligne et la connexion.
              </p>
              {onOpenPrivacy && (
                <button
                  type="button"
                  onClick={onOpenPrivacy}
                  className="text-xs font-bold text-apricot-300 underline underline-offset-2 hover:text-apricot-200 cursor-pointer"
                >
                  Lire la politique de confidentialité
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 sm:flex-nowrap">
            <button
              type="button"
              onClick={() => choose('denied')}
              className="flex-1 sm:flex-none min-h-[42px] rounded-xl border border-white/25 bg-white/10 px-4 text-xs font-bold text-white hover:bg-white/20 transition cursor-pointer whitespace-nowrap"
            >
              Refuser
            </button>
            <button
              type="button"
              onClick={() => choose('granted')}
              className="flex-1 sm:flex-none min-h-[42px] rounded-xl bg-apricot-500 px-5 text-xs font-extrabold text-petrol-950 hover:bg-apricot-400 transition cursor-pointer whitespace-nowrap"
            >
              Accepter
            </button>
            {forceOpen && (
              <button
                type="button"
                aria-label="Fermer"
                onClick={() => setForceOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white/75 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
