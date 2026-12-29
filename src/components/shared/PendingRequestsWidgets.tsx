import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  Building2,
  CalendarClock,
  Clock,
  Dumbbell,
  Megaphone,
  MessageSquarePlus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import type {
  PendingApprovalItem,
  PendingApprovalKind,
  PendingApprovalsSummary,
} from '../../utils/pendingApprovals';
import { EASE_SMOOTH } from './UiPrimitives';

function getKindIcon(kind: PendingApprovalKind) {
  switch (kind) {
    case 'new_club':
    case 'my_club_pending':
      return Building2;
    case 'club_role':
    case 'role_change':
    case 'my_role_pending':
      return ShieldCheck;
    case 'ad_moderation':
    case 'my_ad_pending':
      return Megaphone;
    case 'coach_application':
    case 'pending_coach':
    case 'my_coach_app_pending':
      return Dumbbell;
    case 'pending_member':
    case 'enrollment':
    case 'my_enrollment_pending':
      return UserCheck;
    case 'membership_club_slot':
    case 'membership_coach':
    case 'my_membership_pending':
      return Users;
    case 'cash_order':
      return ShoppingBag;
    case 'feedback':
      return MessageSquarePlus;
    case 'match_proposal':
      return Sparkles;
    default:
      return CalendarClock;
  }
}

export function PendingRequestsHeaderBell({
  summary,
  unreadNotificationsCount,
  onSelectItem,
  onOpenNotifications,
  align = 'end',
  className = '',
}: {
  summary: PendingApprovalsSummary;
  unreadNotificationsCount: number;
  onSelectItem: (item: PendingApprovalItem) => void;
  onOpenNotifications: () => void;
  align?: 'start' | 'end';
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const badgeCount =
    summary.toValidateCount > 0
      ? summary.toValidateCount
      : summary.awaitingCount > 0
      ? summary.awaitingCount
      : unreadNotificationsCount;

  const hasUrgent = summary.urgentCount > 0;
  const hasAction = summary.toValidateCount > 0;
  const hasAwaiting = summary.awaitingCount > 0;

  const label =
    hasAction
      ? `${summary.toValidateCount} demande(s) à valider`
      : hasAwaiting
      ? `${summary.awaitingCount} demande(s) en attente`
      : unreadNotificationsCount > 0
      ? `${unreadNotificationsCount} notification(s) non lue(s)`
      : 'Demandes & notifications';

  return (
    <div ref={containerRef} className={`relative shrink-0 ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="menu"
        title={label}
        className={`relative flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-xl border px-2 sm:px-2.5 text-xs font-bold transition-colors cursor-pointer shrink-0 ${
          hasUrgent
            ? 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100'
            : hasAction
            ? 'border-apricot-400 bg-apricot-50 text-petrol-950 hover:bg-apricot-100'
            : hasAwaiting
            ? 'border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100'
            : 'border-petrol-200 bg-white text-petrol-800 hover:bg-petrol-50'
        }`}
      >
        <Bell
          className={`h-4 w-4 shrink-0 ${
            hasUrgent ? 'text-rose-600' : hasAction ? 'text-apricot-600' : ''
          }`}
        />
        <span className="hidden 2xl:inline whitespace-nowrap">
          {hasAction ? 'Demandes' : 'Alertes'}
        </span>
        {badgeCount > 0 && (
          <span
            data-icon-badge="true"
            className={`inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full px-1 text-[10px] font-extrabold tabular-nums leading-none ${
              hasUrgent
                ? 'bg-rose-600 text-white'
                : hasAction
                ? 'bg-apricot-500 text-petrol-950'
                : hasAwaiting
                ? 'bg-sky-600 text-white'
                : 'bg-petrol-800 text-white'
            }`}
          >
            {badgeCount > 99 ? '99+' : badgeCount}
          </span>
        )}
        {hasUrgent && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-0.5 -end-0.5 h-2.5 w-2.5 rounded-full bg-rose-500 animate-ping opacity-75"
          />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: EASE_SMOOTH }}
            role="menu"
            aria-label="Centre de demandes et validations"
            className={`fixed inset-x-3 top-[60px] z-50 sm:absolute sm:inset-x-auto sm:top-full sm:mt-2 sm:w-[390px] max-w-[calc(100vw-24px)] rounded-2xl border border-petrol-900/12 bg-white shadow-2xl overflow-hidden ${
              align === 'end' ? 'sm:end-0' : 'sm:start-0'
            }`}
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-petrol-50/70 px-4 py-3">
              <div className="min-w-0">
                <p className="font-display text-sm font-extrabold text-petrol-950 truncate">
                  Demandes &amp; validations
                </p>
                <p className="text-[11px] text-slate-600">
                  {hasAction
                    ? `${summary.toValidateCount} action(s) requise(s) pour votre rôle`
                    : hasAwaiting
                    ? `${summary.awaitingCount} demande(s) en attente de validation`
                    : 'Aucune demande en attente'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fermer"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-white cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[62vh] sm:max-h-[380px] overflow-y-auto p-3 space-y-3">
              {summary.totalCount === 0 ? (
                <div className="rounded-xl border border-dashed border-petrol-200 p-5 text-center text-xs text-slate-500">
                  Tout est à jour ! Aucune demande ne nécessite votre validation ou n’est en attente.
                </div>
              ) : (
                <>
                  {summary.toValidateItems.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="px-1 text-[11px] font-extrabold uppercase tracking-wider text-rose-700">
                        À valider / accepter ({summary.toValidateCount})
                      </p>
                      {summary.toValidateItems.map((item) => {
                        const Icon = getKindIcon(item.kind);
                        const isUrgent = item.severity === 'urgent';
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setOpen(false);
                              onSelectItem(item);
                            }}
                            className={`w-full text-start rounded-xl border p-2.5 flex items-start gap-2.5 transition-colors cursor-pointer ${
                              isUrgent
                                ? 'border-rose-200 bg-rose-50/80 hover:bg-rose-100/80'
                                : 'border-apricot-200 bg-apricot-50/70 hover:bg-apricot-100/80'
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                isUrgent
                                  ? 'bg-rose-600 text-white'
                                  : 'bg-apricot-500 text-petrol-950'
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </span>
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-extrabold text-petrol-950 truncate">
                                  {item.title}
                                </span>
                                <span
                                  className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                                    isUrgent
                                      ? 'bg-rose-600 text-white'
                                      : 'bg-petrol-900 text-white'
                                  }`}
                                >
                                  {item.count}
                                </span>
                              </div>
                              {item.previewNames.length > 0 && (
                                <p className="text-[11px] font-semibold text-petrol-800 truncate">
                                  {item.previewNames.join(' · ')}
                                </p>
                              )}
                              <p className="text-[11px] text-slate-600 truncate">
                                Validateur : <strong className="font-semibold">{item.validatorLabel}</strong>
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {summary.awaitingItems.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="px-1 text-[11px] font-extrabold uppercase tracking-wider text-sky-700">
                        En attente d’un autre validateur ({summary.awaitingCount})
                      </p>
                      {summary.awaitingItems.map((item) => {
                        const Icon = getKindIcon(item.kind);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setOpen(false);
                              onSelectItem(item);
                            }}
                            className="w-full text-start rounded-xl border border-slate-200 bg-slate-50/80 p-2.5 flex items-start gap-2.5 hover:bg-slate-100 transition-colors cursor-pointer"
                          >
                            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-800">
                              <Icon className="h-4 w-4" />
                            </span>
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-petrol-950 truncate">
                                  {item.title}
                                </span>
                                <span className="shrink-0 rounded-full bg-sky-100 px-1.5 py-0.5 text-[10px] font-extrabold text-sky-900 tabular-nums">
                                  {item.count}
                                </span>
                              </div>
                              {item.previewNames.length > 0 && (
                                <p className="text-[11px] text-slate-700 truncate">
                                  {item.previewNames.join(' · ')}
                                </p>
                              )}
                              <p className="text-[11px] text-slate-500 truncate flex items-center gap-1">
                                <Clock className="h-3 w-3 shrink-0" />
                                <span className="truncate">Chez : {item.validatorLabel}</span>
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="border-t border-slate-100 bg-slate-50/80 px-3 py-2.5">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenNotifications();
                }}
                className="w-full inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl bg-petrol-900 px-3 text-xs font-bold text-white hover:bg-petrol-800 transition-colors cursor-pointer"
              >
                <span>
                  Voir toutes les notifications
                  {unreadNotificationsCount > 0 ? ` (${unreadNotificationsCount})` : ''}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function PendingRequestsHomeBanner({
  summary,
  roleLabel,
  onSelectItem,
  className = '',
}: {
  summary: PendingApprovalsSummary;
  roleLabel: string;
  onSelectItem: (item: PendingApprovalItem) => void;
  className?: string;
}) {
  if (summary.totalCount === 0) return null;

  const hasUrgent = summary.urgentCount > 0;
  const hasAction = summary.toValidateCount > 0;
  const primaryCards =
    summary.toValidateItems.length > 0 ? summary.toValidateItems : summary.awaitingItems;
  const secondaryItems =
    summary.toValidateItems.length > 0 ? summary.awaitingItems : [];

  return (
    <section
      aria-label="Demandes en attente de validation"
      className={`rounded-3xl border p-4 sm:p-5 space-y-4 ${
        hasUrgent
          ? 'border-rose-300 bg-gradient-to-br from-rose-50 via-white to-apricot-50/70'
          : hasAction
          ? 'border-apricot-300 bg-gradient-to-br from-apricot-50 via-white to-petrol-50/60'
          : 'border-sky-200 bg-gradient-to-br from-sky-50/80 via-white to-petrol-50/50'
      } ${className}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 min-w-0">
          <span
            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
              hasUrgent
                ? 'bg-rose-600 text-white'
                : hasAction
                ? 'bg-apricot-500 text-petrol-950'
                : 'bg-sky-600 text-white'
            }`}
          >
            <Bell className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-extrabold text-petrol-950 leading-snug">
              {hasAction
                ? `${summary.toValidateCount} demande${summary.toValidateCount > 1 ? 's' : ''} à valider ou accepter`
                : `${summary.awaitingCount} demande${summary.awaitingCount > 1 ? 's' : ''} en attente de réponse`}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {hasAction
                ? `File d’action prioritaire pour ${roleLabel}. Chaque carte précise qui doit valider.`
                : 'Suivi en temps réel de vos demandes transmises aux validateurs concernés.'}
            </p>
          </div>
        </div>
        <span
          className={`self-start sm:self-center inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold whitespace-nowrap tabular-nums ${
            hasUrgent
              ? 'bg-rose-600 text-white'
              : hasAction
              ? 'bg-petrol-900 text-white'
              : 'bg-sky-100 text-sky-900'
          }`}
        >
          {summary.totalCount} au total
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {primaryCards.slice(0, 6).map((item) => {
          const Icon = getKindIcon(item.kind);
          const isUrgent = item.severity === 'urgent' && item.direction === 'to_validate';
          const isAction = item.direction === 'to_validate';
          return (
            <div
              key={item.id}
              className="rounded-2xl border border-petrol-900/10 bg-white/95 p-3.5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                        isUrgent
                          ? 'bg-rose-100 text-rose-700'
                          : isAction
                          ? 'bg-apricot-100 text-petrol-950'
                          : 'bg-sky-100 text-sky-800'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <p className="text-sm font-extrabold text-petrol-950 leading-tight">
                      {item.title}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-extrabold tabular-nums ${
                      isUrgent
                        ? 'bg-rose-600 text-white'
                        : isAction
                        ? 'bg-apricot-500 text-petrol-950'
                        : 'bg-sky-100 text-sky-900'
                    }`}
                  >
                    {item.count}
                  </span>
                </div>
                {item.previewNames.length > 0 && (
                  <p className="text-xs font-semibold text-petrol-800 truncate">
                    {item.previewNames.join(' · ')}
                  </p>
                )}
                <p className="text-[11px] text-slate-500">
                  {item.description}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <span className="text-[11px] font-semibold text-slate-600 truncate">
                  {item.direction === 'to_validate' ? 'À valider : ' : 'Chez : '}
                  <strong className="text-petrol-900">{item.validatorLabel}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => onSelectItem(item)}
                  className={`shrink-0 inline-flex min-h-[34px] items-center gap-1 rounded-full px-3 text-xs font-bold transition-colors cursor-pointer ${
                    isUrgent
                      ? 'bg-rose-600 text-white hover:bg-rose-700'
                      : isAction
                      ? 'bg-petrol-900 text-white hover:bg-petrol-800'
                      : 'border border-sky-200 bg-sky-50 text-sky-900 hover:bg-sky-100'
                  }`}
                >
                  <span>{item.ctaLabel}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {secondaryItems.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-petrol-900/8">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600">
            <Clock className="h-3.5 w-3.5" />
            <span>En attente ailleurs :</span>
          </span>
          {secondaryItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(item)}
              className="inline-flex min-h-[30px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-700 hover:border-petrol-300 cursor-pointer"
            >
              <span>{item.title}</span>
              <span className="rounded-full bg-slate-100 px-1.5 text-[10px] font-extrabold text-petrol-900 tabular-nums">
                {item.count}
              </span>
              <span className="hidden sm:inline text-slate-400">· {item.validatorLabel}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
