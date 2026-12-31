import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, Building2, UserCheck } from 'lucide-react';
import type { Club, CoachProfile, PulseClubDatabase } from '../../types/pulseclub';
import { useMergedCoaches } from '../../hooks/useSyncClubId';
import { ClubPublicProfilePage } from './ClubPublicProfilePage';
import { CoachPublicProfilePage } from './CoachPublicProfilePage';

export type ProfileModalTarget =
  | { kind: 'club'; clubId: string }
  | { kind: 'coach'; coachId: string }
  | null;

interface EntityProfileModalProps {
  db: PulseClubDatabase;
  target: ProfileModalTarget;
  onClose: () => void;
  canViewContactDetails?: boolean;
  canEditClub?: (club: Club) => boolean;
  canEditCoach?: (coach: CoachProfile) => boolean;
  joinClubLabel?: string;
  onEditClub?: (club: Club) => void;
  onEditCoach?: (coach: CoachProfile) => void;
  onJoinClub?: (club: Club) => void;
  onRequestCoach?: (coachId: string) => void;
  onNotify?: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

/**
 * Dedicated full-screen page view for Club and Coach profiles.
 * Portaled cleanly to document.body above MobileDock (z-30) and below active
 * dialogs/modals (z-[100]) so nothing masks the page and actions stay on top.
 */
export function EntityProfileModal({
  db,
  target,
  onClose,
  canViewContactDetails = true,
  canEditClub,
  canEditCoach,
  joinClubLabel,
  onEditClub,
  onEditCoach,
  onJoinClub,
  onRequestCoach,
  onNotify,
}: EntityProfileModalProps) {
  const [activeTarget, setActiveTarget] = useState<ProfileModalTarget>(target);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const { coaches: mergedCoaches } = useMergedCoaches(db.coaches || [], {
    enabled: Boolean(target),
  });
  const mergedDb: PulseClubDatabase = { ...db, coaches: mergedCoaches };

  useEffect(() => {
    setActiveTarget(target);
  }, [target]);

  useEffect(() => {
    if (!activeTarget) return;
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTarget]);

  useEffect(() => {
    if (!activeTarget) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeTarget, onClose]);

  if (!activeTarget || typeof document === 'undefined') return null;

  const club =
    activeTarget.kind === 'club'
      ? (db.clubs || []).find((c) => c.id === activeTarget.clubId)
      : undefined;
  const coach =
    activeTarget.kind === 'coach'
      ? mergedCoaches.find((c) => c.id === activeTarget.coachId)
      : undefined;

  if (!club && !coach) return null;

  const pageTitle = club ? club.name : `Coach ${coach?.name || ''}`;
  const pageSubtitle = club
    ? `Profil Club · ${club.city}`
    : `Profil Coach${coach?.city ? ` · ${coach.city}` : ''}`;

  return createPortal(
    <div
      className="fixed inset-0 z-[95] flex flex-col bg-gradient-to-b from-[#F4F6FC] via-[#F7F8FD] to-[#EEF1FA]"
      aria-label={pageTitle}
    >
      {/* Full-width sticky page top bar with safe-area-inset-top */}
      <header className="sticky top-0 z-20 shrink-0 border-b border-slate-200/80 bg-white/92 backdrop-blur-xl pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-3.5 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3.5 text-xs font-bold text-slate-800 shadow-xs transition hover:bg-slate-50 active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>Retour</span>
          </button>

          <div className="min-w-0 flex-1 text-center">
            <p className="inline-flex max-w-full items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-indigo-600">
              {club ? (
                <Building2 className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <UserCheck className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="truncate">{pageSubtitle}</span>
            </p>
            <p className="truncate font-display text-sm sm:text-base font-extrabold text-slate-900 leading-tight">
              {pageTitle}
            </p>
          </div>

          <div className="w-[76px] sm:w-[88px] shrink-0" aria-hidden="true" />
        </div>
      </header>

      {/* Scrollable full-page body with safe-area-inset-bottom clearance */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto overscroll-contain px-3.5 sm:px-6 lg:px-8 pt-5 sm:pt-7 pb-[calc(3.5rem+env(safe-area-inset-bottom))]"
      >
        <div className="mx-auto w-full max-w-5xl">
          {club ? (
            <ClubPublicProfilePage
              db={mergedDb}
              club={club}
              canViewContactDetails={canViewContactDetails}
              canEdit={Boolean(canEditClub?.(club))}
              joinLabel={joinClubLabel}
              onEdit={onEditClub ? () => onEditClub(club) : undefined}
              onJoinClub={onJoinClub}
              onOpenCoachProfile={(coachId) => setActiveTarget({ kind: 'coach', coachId })}
              onNotify={onNotify}
            />
          ) : coach ? (
            <CoachPublicProfilePage
              db={mergedDb}
              coach={coach}
              canViewContactDetails={canViewContactDetails}
              canEdit={Boolean(canEditCoach?.(coach))}
              onEdit={onEditCoach ? () => onEditCoach(coach) : undefined}
              onRequestCoach={onRequestCoach}
              onOpenClubProfile={(clubId) => setActiveTarget({ kind: 'club', clubId })}
              onNotify={onNotify}
            />
          ) : null}
        </div>
      </div>
    </div>,
    document.body
  );
}
