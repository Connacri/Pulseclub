import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { EASE_SMOOTH } from './UiPrimitives';

interface AboutForslogViewProps {
  onNotify?: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

const FORSLOG_INFO = {
  company: 'Forslog Ltd',
  legalNote: 'Forslog SARL / Ltd · Solutions logicielles & mobilité',
  githubHandle: 'forslog',
  githubUrl: 'https://github.com/forslog',
  websiteUrl: 'https://forslog.dz',
  websiteLabel: 'forslog.dz',
  email: 'forslog@gmail.com',
  phoneDisplay: '+213 696 41 09 53',
  phoneHref: '+213696410953',
  whatsappHref: 'https://wa.me/213696410953',
  address: 'Malbey, Aïn El Turk, Oran, Algérie',
  sinceYear: '2021',
  publicRepos: 57,
  publicGists: 27,
  playStoreApps: 8,
  playStoreUrl: 'https://play.google.com/store/apps/dev?id=7216766428891438814',
  bio: 'Ingénierie logicielle et applications cross-platform, architecture hors-ligne prioritaire et synchronisation cloud temps réel.',
  avatarSrc: `${import.meta.env.BASE_URL}assets/logo-forslog.png`,
};

function PlayStoreIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M3.609 1.814L13.792 12 3.61 22.186a1.99 1.99 0 0 1-.61-1.434V3.248c0-.55.222-1.055.609-1.434z"
      />
      <path
        fill="#34A853"
        d="M17.206 8.586L13.792 12l3.414 3.414 3.854-2.192c.78-.443.78-1.585 0-2.028l-3.854-2.608z"
      />
      <path
        fill="#FBBC04"
        d="M3.609 22.186L13.792 12l3.414 3.414-11.96 6.803a1.98 1.98 0 0 1-1.637-.031z"
      />
      <path
        fill="#EA4335"
        d="M17.206 8.586L5.246 1.783a1.98 1.98 0 0 0-1.637.031L13.792 12l3.414-3.414z"
      />
    </svg>
  );
}

export function AboutForslogView({ onNotify }: AboutForslogViewProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [copiedKey, setCopiedKey] = useState<'email' | 'phone' | null>(null);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('Demande de renseignements — PulseClub');
  const [message, setMessage] = useState('');

  const handleCopy = async (key: 'email' | 'phone', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      onNotify?.(key === 'email' ? 'E-mail copié.' : 'Téléphone copié.', 'success');
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      onNotify?.(value, 'info');
    }
  };

  const handleSendMail = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = [
      senderName ? `Nom : ${senderName}` : '',
      senderEmail ? `E-mail : ${senderEmail}` : '',
      '',
      message.trim() || 'Bonjour Forslog Ltd,',
    ].filter(Boolean);
    const mailto = `mailto:${FORSLOG_INFO.email}?subject=${encodeURIComponent(
      subject.trim() || 'Contact Forslog Ltd'
    )}&body=${encodeURIComponent(lines.join('\n'))}`;
    window.location.href = mailto;
    onNotify?.('Ouverture de votre messagerie vers forslog@gmail.com…', 'info');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: EASE_SMOOTH }}
      className="space-y-5 pb-2 min-w-0"
    >
      {/* Hero Brand Header */}
      <section className="card-petrol rounded-3xl p-5 sm:p-7 min-w-0">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5 min-w-0 flex-1">
            <div className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-2xl bg-white p-1.5 shadow-md ring-1 ring-white/25">
              {!imgFailed ? (
                <img
                  src={FORSLOG_INFO.avatarSrc}
                  alt="Logo Forslog Ltd"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-contain rounded-xl"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-xl bg-[#073E46] text-xl font-display font-extrabold text-apricot-400">
                  FL
                </div>
              )}
            </div>

            <div className="space-y-1.5 min-w-0 flex-1">
              <p className="text-xs font-semibold text-apricot-300">
                Éditeur de PulseClub · Oran, Algérie
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
                {FORSLOG_INFO.company}
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-white/85">
                {FORSLOG_INFO.bio}
              </p>
              <p className="pt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-white/70">
                <span>{FORSLOG_INFO.address}</span>
                <span aria-hidden="true">·</span>
                <span>{`Actif sur GitHub depuis ${FORSLOG_INFO.sinceYear}`}</span>
                <span aria-hidden="true">·</span>
                <a
                  href={FORSLOG_INFO.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="text-white/90 hover:text-apricot-300 underline-offset-2 hover:underline"
                >
                  {`@${FORSLOG_INFO.githubHandle}`}
                </a>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-white/15 border-t border-white/15 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7 shrink-0 lg:w-[276px]">
            <div className="pr-3 sm:pr-4 text-left lg:text-center">
              <p className="font-mono text-2xl font-extrabold tabular-nums text-apricot-300 leading-none">
                {FORSLOG_INFO.publicRepos}
              </p>
              <p className="mt-1.5 text-[11px] font-medium text-white/75 leading-tight">
                Dépôts publics
              </p>
            </div>
            <div className="px-3 sm:px-4 text-left lg:text-center">
              <p className="font-mono text-2xl font-extrabold tabular-nums text-white leading-none">
                {FORSLOG_INFO.publicGists}
              </p>
              <p className="mt-1.5 text-[11px] font-medium text-white/75 leading-tight">
                Gists publiés
              </p>
            </div>
            <div className="pl-3 sm:pl-4 text-left lg:text-center">
              <p className="font-mono text-2xl font-extrabold tabular-nums text-emerald-300 leading-none">
                {FORSLOG_INFO.playStoreApps}
              </p>
              <p className="mt-1.5 text-[11px] font-medium text-white/75 leading-tight">
                Apps Play Store
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/15 flex flex-wrap items-center gap-2.5">
          <a
            href={FORSLOG_INFO.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-keep-label="true"
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-apricot-500 px-4 text-xs font-extrabold text-petrol-950 transition hover:bg-apricot-400 whitespace-nowrap"
          >
            <Globe className="h-3.5 w-3.5 shrink-0" />
            <span>{FORSLOG_INFO.websiteLabel}</span>
            <ExternalLink className="h-3 w-3 opacity-75 shrink-0" />
          </a>
          <a
            href={FORSLOG_INFO.playStoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-keep-label="true"
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-white px-4 text-xs font-extrabold text-petrol-900 transition hover:bg-slate-100 whitespace-nowrap"
          >
            <PlayStoreIcon className="h-3.5 w-3.5 shrink-0" />
            <span>Google Play</span>
            <ExternalLink className="h-3 w-3 opacity-60 shrink-0" />
          </a>
          <a
            href={FORSLOG_INFO.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            data-keep-label="true"
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 text-xs font-bold text-white transition hover:bg-white/20 whitespace-nowrap"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
            <span>WhatsApp</span>
          </a>
        </div>
      </section>

      {/* Balanced Two-Column Layout: Direct Contact & Message Form */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch min-w-0">
        <aside className="card-porcelain rounded-3xl p-5 sm:p-6 flex flex-col lg:col-span-5 min-w-0">
          <div className="pb-4 border-b border-petrol-900/10 dark:border-white/10">
            <h3 className="font-display text-base sm:text-lg font-extrabold text-petrol-900 dark:text-white">
              Coordonnées directes
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {FORSLOG_INFO.legalNote}
            </p>
          </div>

          <div className="divide-y divide-petrol-900/10 dark:divide-white/10 flex-1">
            {/* Email */}
            <div className="py-4 flex items-center justify-between gap-3 min-w-0">
              <a
                href={`mailto:${FORSLOG_INFO.email}`}
                className="flex min-w-0 items-center gap-3 text-petrol-900 dark:text-white group"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-petrol-900/8 text-petrol-800 dark:bg-white/10 dark:text-apricot-300">
                  <Mail className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    E-mail
                  </span>
                  <span className="block truncate text-sm font-bold group-hover:underline">
                    {FORSLOG_INFO.email}
                  </span>
                </span>
              </a>
              <button
                type="button"
                onClick={() => handleCopy('email', FORSLOG_INFO.email)}
                aria-label="Copier l’e-mail"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-petrol-900/12 bg-white text-petrol-800 transition hover:bg-petrol-50 dark:border-white/15 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
              >
                {copiedKey === 'email' ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>

            {/* Phone */}
            <div className="py-4 flex items-center justify-between gap-3 min-w-0">
              <a
                href={`tel:${FORSLOG_INFO.phoneHref}`}
                className="flex min-w-0 items-center gap-3 text-petrol-900 dark:text-white group"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-petrol-900/8 text-petrol-800 dark:bg-white/10 dark:text-emerald-300">
                  <Phone className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Téléphone / WhatsApp
                  </span>
                  <span className="block truncate font-mono text-sm font-bold tabular-nums group-hover:underline">
                    {FORSLOG_INFO.phoneDisplay}
                  </span>
                </span>
              </a>
              <button
                type="button"
                onClick={() => handleCopy('phone', FORSLOG_INFO.phoneDisplay)}
                aria-label="Copier le numéro de téléphone"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-petrol-900/12 bg-white text-petrol-800 transition hover:bg-petrol-50 dark:border-white/15 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
              >
                {copiedKey === 'phone' ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>

            {/* Address */}
            <div className="py-4 flex items-center gap-3 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-petrol-900/8 text-petrol-800 dark:bg-white/10 dark:text-apricot-300">
                <MapPin className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Siège
                </span>
                <span className="block text-sm font-bold text-petrol-900 dark:text-white leading-snug">
                  {FORSLOG_INFO.address}
                </span>
              </div>
            </div>
          </div>

          <a
            href={FORSLOG_INFO.playStoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 pt-4 border-t border-petrol-900/10 dark:border-white/10 flex items-center justify-between gap-3 group min-w-0"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-petrol-50 dark:bg-white/10">
                <PlayStoreIcon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-petrol-900 dark:text-white group-hover:underline">
                  Google Play Store
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {`Découvrir les ${FORSLOG_INFO.playStoreApps} applications Forslog`}
                </p>
              </div>
            </div>
            <ExternalLink className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-apricot-500 group-hover:translate-x-0.5" />
          </a>
        </aside>

        <form
          onSubmit={handleSendMail}
          className="card-porcelain rounded-3xl p-5 sm:p-6 flex flex-col gap-4 lg:col-span-7 min-w-0"
        >
          <div className="pb-4 border-b border-petrol-900/10 dark:border-white/10">
            <h3 className="font-display text-base sm:text-lg font-extrabold text-petrol-900 dark:text-white">
              Écrire à Forslog Ltd
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Besoin d’un déploiement multi-clubs, d’une intégration sur mesure ou d’un support ?
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 min-w-0">
            <div className="min-w-0">
              <label htmlFor="fl-name" className="field-label">
                Votre nom / club
              </label>
              <input
                id="fl-name"
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Ex. Club Olympique Oran"
                className="field-input"
              />
            </div>
            <div className="min-w-0">
              <label htmlFor="fl-email" className="field-label">
                Votre e-mail
              </label>
              <input
                id="fl-email"
                type="email"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="contact@votreclub.dz"
                className="field-input"
              />
            </div>
          </div>

          <div className="min-w-0">
            <label htmlFor="fl-subject" className="field-label">
              Objet
            </label>
            <input
              id="fl-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="field-input"
            />
          </div>

          <div className="flex flex-col flex-1 min-w-0">
            <label htmlFor="fl-message" className="field-label">
              Message
            </label>
            <textarea
              id="fl-message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Décrivez votre besoin (nombre de salles, disciplines, fonctionnalités souhaitées…)"
              className="field-input flex-1 min-h-[116px] resize-y py-3"
            />
          </div>

          <div className="pt-2 border-t border-petrol-900/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Réponse directe via{' '}
              <strong className="font-semibold text-petrol-900 dark:text-slate-200">
                {FORSLOG_INFO.email}
              </strong>
            </span>
            <button
              type="submit"
              data-keep-label="true"
              className="w-full sm:w-auto inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-apricot-500 px-5 text-sm font-extrabold text-petrol-950 shadow-sm transition hover:bg-apricot-400 cursor-pointer whitespace-nowrap"
            >
              <Send className="h-4 w-4 shrink-0" />
              <span>Envoyer le message</span>
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
}
