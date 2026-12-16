import React from 'react';
import type { User } from 'firebase/auth';
import { ScreenView } from '../types/bloom';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  authLoading: boolean;
  isSyncing: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onNavigate: (screen: ScreenView) => void;
  onResetSample: () => void;
  cycleTitle: string;
  currentWeek: number;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  user,
  authLoading,
  isSyncing,
  onSignIn,
  onSignOut,
  onNavigate,
  onResetSample,
  cycleTitle,
  currentWeek,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-on-surface/35 backdrop-blur-xs p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-t-[24px] md:rounded-[24px] p-6 space-y-5 ambient-shadow"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium tracking-[0.06em] uppercase text-primary">
              {cycleTitle} · Week {currentWeek} of 12
            </p>
            <h2
              id="account-modal-title"
              className="font-serif text-xl font-semibold text-on-surface mt-0.5"
            >
              Season & Sync
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/80 p-4 space-y-3">
          {user ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'User'}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover border border-outline-variant shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-primary-fixed text-on-primary-fixed-variant flex items-center justify-center font-semibold shrink-0">
                    {(user.displayName || 'B')[0]}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-on-surface truncate">
                    {user.displayName || '12-Week Bloom Member'}
                  </p>
                  <p className="text-xs text-on-surface-variant truncate">
                    {isSyncing ? 'Syncing your rhythm...' : 'Cloud sync active'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[40px] px-4 py-2 rounded-full border border-outline-variant bg-surface-container-lowest text-xs font-semibold text-on-surface hover:bg-surface-container transition-colors shrink-0"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Your 12-week cycle is saved on this device. Sign in with Google to save and sync across devices.
              </p>
              <button
                type="button"
                disabled={authLoading}
                onClick={onSignIn}
                className="w-full min-h-[44px] py-2.5 px-5 rounded-full bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-[18px]">cloud_sync</span>
                <span>{authLoading ? 'Connecting...' : 'Sign in with Google'}</span>
              </button>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-medium tracking-[0.06em] uppercase text-on-surface-variant">
            Cycle Navigation
          </p>
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('welcome');
              }}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/60 text-left text-sm font-medium text-on-surface flex items-center justify-between transition-colors"
            >
              <span>12-Week Vision Spark</span>
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant">
                arrow_forward
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('checkin');
              }}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/60 text-left text-sm font-medium text-on-surface flex items-center justify-between transition-colors"
            >
              <span>Re-choose 3 Spotlight Pillars</span>
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant">
                donut_large
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('setup');
              }}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/60 text-left text-sm font-medium text-on-surface flex items-center justify-between transition-colors"
            >
              <span>Edit 12-Week Outcomes & Actions</span>
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant">
                edit_note
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                onResetSample();
                onClose();
              }}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-surface-container-lowest hover:bg-error-container/30 border border-outline-variant/60 text-left text-sm font-medium text-primary flex items-center justify-between transition-colors"
            >
              <span>Restore Cycle 01 Defaults</span>
              <span className="material-symbols-outlined text-[18px]">restart_alt</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
