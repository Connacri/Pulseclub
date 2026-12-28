import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Copy,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { EASE_SMOOTH } from './UiPrimitives';
import { FORSLOG_INFO, useForslogGithubStats } from '../../data/forslogInfo';

interface AboutForslogViewProps {
  onNotify?: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

const PILLARS = [
  {
    num: '01',
    title: 'Architecture hors-ligne prioritaire',
    description:
      'Les équipes continuent de gérer les présences, séances et adhésions même lorsque la connexion ralentit ou s’interrompt.',
  },
  {
    num: '02',
    title: 'Synchronisation cloud temps réel',
    description:
      'Clubs, coachs et adhérents partagent instantanément les plannings, notifications et annonces sur mobile et web.',
  },
  {
    num: '03',
    title: 'Conformité au cadre légal algérien',
    description:
      'La protection des données personnelles est pensée selon la Loi 18-07 modifiée par la Loi 25-11 et les principes de l’ANPDP.',
  },
] as const;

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
  const [formError, setFormError] = useState<string | null>(null);
  const githubStats = useForslogGithubStats();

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

  const scrollToContact = () => {
    const el = document.getElementById('forslog-contact-form');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSendMail = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = senderEmail.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    setFormError(null);
    const lines = [
      senderName.trim() ? `Nom : ${senderName.trim()}` : '',
      trimmedEmail ? `E-mail : ${trimmedEmail}` : '',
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
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: EASE_SMOOTH }}
      className="mx-auto w-full max-w-6xl space-y-6 sm:space-y-7 pb-2 min-w-0"
    >
      {/* 1. Editorial Hero Statement (tight vertical rhythm) */}
      <section className="card-petrol relative overflow-hidden rounded-[24px] px-5 py-6 sm:px-8 sm:py-7 min-w-0">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -end-24 h-64 w-64 rounded-full bg-petrol-500/15 blur-3xl"
        />

        <div className="relative z-10 flex flex-col gap-5">
          <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-2xl space-y-2.5 min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-apricot-300">
                <span>Éditeur de PulseClub</span>
                <span className="mx-2 text-white/35" aria-hidden="true">·</span>
                <span>{FORSLOG_INFO.address}</span>
              </p>

              <h2 className="font-display text-2xl sm:text-3xl lg:text-[2.25rem] font-extrabold tracking-[-0.03em] text-white leading-[1.1]">
                Ingénierie logicielle pensée pour la fiabilité terrain.
              </h2>

              <p className="max-w-xl text-sm leading-relaxed text-white/80">
                {FORSLOG_INFO.bio}
              </p>

              <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-0.5 text-xs font-medium text-white/75">
                <span>{`Actif sur GitHub depuis ${githubStats.sinceYear}`}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{`${githubStats.publicRepos} dépôts publics`}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{`${FORSLOG_INFO.playStoreApps} apps Play Store`}</span>
                <span aria-hidden="true">·</span>
                <a
                  href={`tel:${FORSLOG_INFO.phoneHref}`}
                  dir="ltr"
                  className="font-mono tabular-nums text-white/90 hover:text-apricot-300 underline-offset-2 hover:underline"
                >
                  {FORSLOG_INFO.phoneDisplay}
                </a>
              </p>
            </div>

            <div className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1.5 shadow-lg ring-1 ring-white/25">
              {!imgFailed ? (
                <img
                  src={FORSLOG_INFO.avatarSrc}
                  alt=""
                  onError={() => setImgFailed(true)}
                  className="h-full w-full rounded-xl object-contain"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span className="font-display text-lg font-extrabold text-petrol-900">
                  FL
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-white/15 pt-4">
            <a
              href={FORSLOG_INFO.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              data-keep-label="true"
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-extrabold text-white transition hover:bg-emerald-400 whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={scrollToContact}
              data-keep-label="true"
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-apricot-500 px-4 text-sm font-extrabold text-petrol-950 transition hover:bg-apricot-400 cursor-pointer whitespace-nowrap"
            >
              <span>Nous écrire</span>
              <ArrowDown className="h-4 w-4 shrink-0" />
            </button>

            <a
              href={FORSLOG_INFO.playStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-semibold text-white/90 underline-offset-4 transition hover:text-apricot-300 hover:underline whitespace-nowrap"
            >
              <PlayStoreIcon className="h-4 w-4 shrink-0" />
              <span>Google Play</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-70 shrink-0" />
            </a>

            <a
              href={FORSLOG_INFO.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-semibold text-white/80 underline-offset-4 transition hover:text-white hover:underline whitespace-nowrap"
            >
              <span>{`GitHub @${FORSLOG_INFO.githubHandle}`}</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-70 shrink-0" />
            </a>
          </div>
        </div>
      </section>

      {/* 2. Key Public Ledger (compact hairline strip) */}
      <section aria-label="Repères publics" className="border-y border-petrol-900/10 py-4 dark:border-white/10">
        <dl
          className={`grid grid-cols-2 gap-y-3 ${
            githubStats.publicGists > 0 ? 'sm:grid-cols-4' : 'sm:grid-cols-3'
          } sm:gap-y-0 sm:divide-x sm:divide-petrol-900/10 dark:sm:divide-white/10 rtl:sm:divide-x-reverse`}
        >
          <div className="sm:pe-6">
            <dt className="text-xs font-medium text-petrol-600 dark:text-slate-400">
              Actif depuis
            </dt>
            <dd className="mt-1 font-mono text-2xl font-bold tabular-nums tracking-tight text-petrol-900 dark:text-white">
              {githubStats.sinceYear}
            </dd>
          </div>
          <div className="sm:px-6">
            <dt className="text-xs font-medium text-petrol-600 dark:text-slate-400">
              Dépôts publics
            </dt>
            <dd className="mt-1 font-mono text-2xl font-bold tabular-nums tracking-tight text-petrol-900 dark:text-white">
              {githubStats.publicRepos}
            </dd>
          </div>
          {githubStats.publicGists > 0 && (
            <div className="sm:px-6">
              <dt className="text-xs font-medium text-petrol-600 dark:text-slate-400">
                Gists publiés
              </dt>
              <dd className="mt-1 font-mono text-2xl font-bold tabular-nums tracking-tight text-petrol-900 dark:text-white">
                {githubStats.publicGists}
              </dd>
            </div>
          )}
          <div className="sm:ps-6">
            <dt className="text-xs font-medium text-petrol-600 dark:text-slate-400">
              Apps Play Store
            </dt>
            <dd className="mt-1 font-mono text-2xl font-bold tabular-nums tracking-tight text-petrol-900 dark:text-white">
              {FORSLOG_INFO.playStoreApps}
            </dd>
          </div>
        </dl>
      </section>

      {/* 3. Editorial Identity & Engineering Pillars */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10 items-start min-w-0">
        <div className="space-y-2.5 lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-apricot-700 dark:text-apricot-300">
            Notre approche
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-[-0.025em] text-petrol-900 dark:text-white leading-tight">
            Conçu à Oran, pour le quotidien des clubs.
          </h3>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Forslog Ltd conçoit des outils sobres, rapides et durables pour les structures sportives, les coachs et leurs communautés. Chaque fonctionnalité privilégie la clarté opérationnelle et la maîtrise des données.
          </p>
        </div>

        <ol className="divide-y divide-petrol-900/10 border-t border-petrol-900/10 lg:col-span-7 dark:divide-white/10 dark:border-white/10">
          {PILLARS.map((pillar) => (
            <li key={pillar.num} className="grid grid-cols-12 gap-3 py-3.5 sm:py-4">
              <span className="col-span-2 sm:col-span-1 font-mono text-xs font-semibold tabular-nums text-apricot-700 dark:text-apricot-300 pt-0.5">
                {pillar.num}
              </span>
              <div className="col-span-10 sm:col-span-11 space-y-1">
                <h4 className="font-display text-sm sm:text-base font-bold tracking-tight text-petrol-900 dark:text-white">
                  {pillar.title}
                </h4>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {pillar.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Ecosystem Links (compact, forslog.dz hidden for now) */}
      <section className="border-t border-petrol-900/10 pt-5 dark:border-white/10">
        <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-apricot-700 dark:text-apricot-300">
            Écosystème
          </p>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {FORSLOG_INFO.company}
          </span>
        </div>

        <div className={`grid grid-cols-1 gap-3 ${FORSLOG_INFO.showWebsite ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
          {FORSLOG_INFO.showWebsite && (
            <a
              href={FORSLOG_INFO.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-petrol-900/10 bg-[#fffdf9] p-4 transition hover:border-petrol-900/25 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-white/25"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-petrol-50 text-petrol-900 dark:bg-white/10 dark:text-apricot-300">
                  <Globe className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-petrol-900 dark:text-white">
                    Site officiel
                  </p>
                  <p dir="ltr" className="truncate text-xs text-slate-600 dark:text-slate-300">
                    {FORSLOG_INFO.websiteLabel}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-apricot-600" />
            </a>
          )}

          <a
            href={FORSLOG_INFO.playStoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-3 rounded-2xl border border-petrol-900/10 bg-[#fffdf9] p-4 transition hover:border-petrol-900/25 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-white/25"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-petrol-50 dark:bg-white/10">
                <PlayStoreIcon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-petrol-900 dark:text-white">
                  Google Play Store
                </p>
                <p className="truncate text-xs text-slate-600 dark:text-slate-300">
                  {`Découvrir les ${FORSLOG_INFO.playStoreApps} applications Forslog`}
                </p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-apricot-600" />
          </a>

          <a
            href={FORSLOG_INFO.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-3 rounded-2xl border border-petrol-900/10 bg-[#fffdf9] p-4 transition hover:border-emerald-500/40 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-emerald-400/40"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                <MessageCircle className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-petrol-900 dark:text-white">
                  WhatsApp direct
                </p>
                <p dir="ltr" className="truncate font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                  {FORSLOG_INFO.phoneDisplay}
                </p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-emerald-600" />
          </a>
        </div>
      </section>

      {/* 5. Direct Contact & Inquiry Form */}
      <section
        id="forslog-contact-form"
        className="grid grid-cols-1 gap-6 border-t border-petrol-900/10 pt-5 lg:grid-cols-12 lg:gap-8 dark:border-white/10 min-w-0 scroll-mt-4"
      >
        <aside className="space-y-4 lg:col-span-5 min-w-0">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-apricot-700 dark:text-apricot-300">
              Contact
            </p>
            <h3 className="font-display text-xl font-extrabold tracking-tight text-petrol-900 dark:text-white">
              Coordonnées directes
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {FORSLOG_INFO.legalNote}
            </p>
          </div>

          <div className="divide-y divide-petrol-900/10 border-y border-petrol-900/10 dark:divide-white/10 dark:border-white/10">
            {/* Email */}
            <div className="flex items-center justify-between gap-3 py-3 min-w-0">
              <a
                href={`mailto:${FORSLOG_INFO.email}`}
                className="group flex min-w-0 items-center gap-3 text-petrol-900 dark:text-white"
              >
                <Mail className="h-4 w-4 shrink-0 text-petrol-600 dark:text-apricot-300" />
                <span className="min-w-0">
                  <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    E-mail
                  </span>
                  <span dir="ltr" className="block truncate text-sm font-bold group-hover:underline">
                    {FORSLOG_INFO.email}
                  </span>
                </span>
              </a>
              <button
                type="button"
                onClick={() => handleCopy('email', FORSLOG_INFO.email)}
                aria-label="Copier l’e-mail"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-petrol-900/10 text-petrol-800 transition hover:bg-petrol-50 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
              >
                {copiedKey === 'email' ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>

            {/* Phone */}
            <div className="flex items-center justify-between gap-3 py-3 min-w-0">
              <a
                href={`tel:${FORSLOG_INFO.phoneHref}`}
                className="group flex min-w-0 items-center gap-3 text-petrol-900 dark:text-white"
              >
                <Phone className="h-4 w-4 shrink-0 text-petrol-600 dark:text-apricot-300" />
                <span className="min-w-0">
                  <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Téléphone / WhatsApp
                  </span>
                  <span
                    dir="ltr"
                    className="block truncate font-mono text-sm font-bold tabular-nums group-hover:underline"
                  >
                    {FORSLOG_INFO.phoneDisplay}
                  </span>
                </span>
              </a>
              <button
                type="button"
                onClick={() => handleCopy('phone', FORSLOG_INFO.phoneDisplay)}
                aria-label="Copier le numéro de téléphone"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-petrol-900/10 text-petrol-800 transition hover:bg-petrol-50 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
              >
                {copiedKey === 'phone' ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>

            {/* WhatsApp instant launch */}
            <div className="flex items-center gap-3 py-3 min-w-0">
              <MessageCircle className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <a
                href={FORSLOG_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-w-0 items-center justify-between flex-1 gap-2"
              >
                <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300 group-hover:underline">
                  Ouvrir dans WhatsApp
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              </a>
            </div>

            {/* Address */}
            <div className="flex items-center gap-3 py-3 min-w-0">
              <MapPin className="h-4 w-4 shrink-0 text-petrol-600 dark:text-apricot-300" />
              <div className="min-w-0">
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Siège
                </span>
                <span className="block text-sm font-bold leading-snug text-petrol-900 dark:text-white">
                  {FORSLOG_INFO.address}
                </span>
              </div>
            </div>
          </div>
        </aside>

        <form
          onSubmit={handleSendMail}
          noValidate
          className="flex flex-col gap-3 rounded-2xl border border-petrol-900/10 bg-[#fffdf9] p-4 sm:p-5 lg:col-span-7 dark:border-white/10 dark:bg-white/[0.03] min-w-0"
        >
          <div className="space-y-0.5">
            <h3 className="font-display text-base sm:text-lg font-extrabold text-petrol-900 dark:text-white">
              Écrire à Forslog Ltd
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Besoin d’un déploiement multi-clubs, d’une intégration sur mesure ou d’un support ?
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 min-w-0">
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
                onChange={(e) => {
                  setSenderEmail(e.target.value);
                  if (formError) setFormError(null);
                }}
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

          <div className="flex flex-1 flex-col min-w-0">
            <label htmlFor="fl-message" className="field-label">
              Message
            </label>
            <textarea
              id="fl-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Décrivez votre besoin (nombre de salles, disciplines, fonctionnalités souhaitées…)"
              className="field-input min-h-[88px] flex-1 resize-y py-2.5"
            />
          </div>

          {formError && (
            <p role="alert" className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              {formError}
            </p>
          )}

          <div className="flex flex-col gap-2.5 border-t border-petrol-900/10 pt-3 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Réponse directe via{' '}
              <strong dir="ltr" className="font-semibold text-petrol-900 dark:text-slate-200">
                {FORSLOG_INFO.email}
              </strong>
            </span>
            <button
              type="submit"
              data-keep-label="true"
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-apricot-500 px-5 text-sm font-extrabold text-petrol-950 transition hover:bg-apricot-400 sm:w-auto cursor-pointer whitespace-nowrap"
            >
              <Send className="h-4 w-4 shrink-0" />
              <span>Envoyer le message</span>
            </button>
          </div>
        </form>
      </section>
    </motion.article>
  );
}
