import { Cookie, Mail, ShieldCheck, Trash2 } from 'lucide-react';
import { FORSLOG_INFO } from '../../data/forslogInfo';
import { getAnalyticsConsent, requestOpenConsentBanner } from '../../utils/consent';

export function PrivacyPolicyAddendum() {
  const consent = getAnalyticsConsent();
  const consentLabel =
    consent === 'granted'
      ? 'Mesure d’audience autorisée'
      : consent === 'denied'
      ? 'Mesure d’audience refusée'
      : 'En attente de votre choix';

  return (
    <div className="rounded-2xl border border-petrol-900/12 bg-white p-4 space-y-3 text-xs text-slate-700">
      <div className="flex items-center gap-2 text-petrol-900">
        <ShieldCheck className="h-4 w-4 text-apricot-600 shrink-0" aria-hidden="true" />
        <h3 className="font-display text-sm font-extrabold">
          Politique de confidentialité — Informations pratiques
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 leading-relaxed">
        <div className="space-y-1">
          <p className="font-bold text-petrol-900">Éditeur &amp; responsable</p>
          <p>{FORSLOG_INFO.company} — {FORSLOG_INFO.address}.</p>
          <a
            href={`mailto:${FORSLOG_INFO.email}`}
            className="inline-flex items-center gap-1 font-semibold text-petrol-800 underline hover:text-apricot-700"
          >
            <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{FORSLOG_INFO.email}</span>
          </a>
        </div>
        <div className="space-y-1">
          <p className="font-bold text-petrol-900">Durées de conservation</p>
          <p>
            Vos données de compte sont conservées tant que votre compte est actif, puis supprimées sous 30 jours après demande d’effacement. Les journaux d’audit de sécurité sont limités aux besoins de conformité.
          </p>
        </div>
        <div className="space-y-1">
          <p className="font-bold text-petrol-900">Données &amp; hébergement</p>
          <p>
            Les échanges sont chiffrés en HTTPS. L’accès aux dossiers privés (adhérents, paiements, justificatifs, messages) est strictement réservé au titulaire et aux administrateurs habilités.
          </p>
        </div>
        <div className="space-y-1">
          <p className="font-bold text-petrol-900 flex items-center gap-1">
            <Trash2 className="h-3.5 w-3.5 text-petrol-600 shrink-0" aria-hidden="true" />
            <span>Vos droits</span>
          </p>
          <p>
            Export JSON portable et suppression locale sont accessibles depuis les Paramètres. Pour toute demande d’accès, rectification ou suppression définitive, écrivez-nous à l’adresse ci-dessus.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-petrol-900/10 pt-3">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-petrol-800">
          <Cookie className="h-3.5 w-3.5 text-apricot-600 shrink-0" aria-hidden="true" />
          <span>Préférences de suivi : <strong>{consentLabel}</strong></span>
        </span>
        <button
          type="button"
          onClick={requestOpenConsentBanner}
          className="inline-flex min-h-[36px] items-center rounded-full border border-petrol-200 bg-petrol-50 px-3.5 text-[11px] font-bold text-petrol-900 hover:bg-petrol-100 cursor-pointer"
        >
          Gérer mes préférences cookies
        </button>
      </div>
    </div>
  );
}
