import React from 'react';
import type { User } from 'firebase/auth';
import { ScreenView } from '../types/bloom';

interface TopAppBarProps {
  currentScreen: ScreenView;
  onNavigate: (screen: ScreenView) => void;
  onOpenAccount: () => void;
  user: User | null;
  hasCompletedOnboarding: boolean;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({
  currentScreen,
  onNavigate,
  onOpenAccount,
  user,
  hasCompletedOnboarding,
}) => {
  const isDashboardMode =
    currentScreen === 'today' || currentScreen === 'plan' || currentScreen === 'progress';

  return (
    <header className="sticky top-0 z-40 w-full bg-surface/95 backdrop-blur-sm border-b border-outline-variant/40">
      <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between gap-8">
        {/* Left: Brand Icon on Mobile / Wordmark on Desktop */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            aria-label="12-Week Bloom Home"
            onClick={() => onNavigate('welcome')}
            className="min-h-[44px] min-w-[44px] -ml-2 rounded-full flex items-center justify-center text-primary hover:bg-surface-container-low active:scale-95 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span className="material-symbols-outlined text-[24px]">spa</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate(hasCompletedOnboarding ? 'today' : 'welcome')}
            className="hidden md:inline-block font-serif text-xl font-bold tracking-tight text-on-surface whitespace-nowrap shrink-0 hover:text-primary transition-colors"
          >
            12-Week Bloom
          </button>
        </div>

        {/* Center: Mobile Title OR Desktop Single-Line Nav Links */}
        <h1 className="md:hidden font-serif text-[22px] font-bold tracking-tight text-on-surface whitespace-nowrap truncate">
          12-Week Bloom
        </h1>

        <nav
          aria-label="Primary Desktop Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {isDashboardMode ? (
            <>
              <button
                type="button"
                onClick={() => onNavigate('today')}
                className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  currentScreen === 'today'
                    ? 'border-primary text-on-surface font-semibold'
                    : 'border-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => onNavigate('plan')}
                className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  currentScreen === 'plan'
                    ? 'border-primary text-on-surface font-semibold'
                    : 'border-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                12-Week Plan
              </button>
              <button
                type="button"
                onClick={() => onNavigate('progress')}
                className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  currentScreen === 'progress'
                    ? 'border-primary text-on-surface font-semibold'
                    : 'border-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Progress
              </button>
              <button
                type="button"
                onClick={() => onNavigate('checkin')}
                className="py-1.5 whitespace-nowrap shrink-0 border-b-2 border-transparent text-on-surface-variant hover:text-on-surface transition-colors"
              >
                Life Circle
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onNavigate('welcome')}
                className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  currentScreen === 'welcome'
                    ? 'border-primary text-on-surface font-semibold'
                    : 'border-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Vision
              </button>
              <button
                type="button"
                onClick={() => onNavigate('checkin')}
                className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  currentScreen === 'checkin'
                    ? 'border-primary text-on-surface font-semibold'
                    : 'border-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Life Circle
              </button>
              <button
                type="button"
                onClick={() => onNavigate('setup')}
                className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  currentScreen === 'setup'
                    ? 'border-primary text-on-surface font-semibold'
                    : 'border-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Needle-Movers
              </button>
              <button
                type="button"
                onClick={() => onNavigate('today')}
                className="py-1.5 whitespace-nowrap shrink-0 border-b-2 border-transparent text-on-surface-variant hover:text-on-surface transition-colors"
              >
                Today
              </button>
            </>
          )}
        </nav>

        {/* Right: Account & Sync Button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            aria-label="Account and Sync"
            onClick={onOpenAccount}
            className="min-h-[44px] min-w-[44px] -mr-2 md:mr-0 md:px-3.5 md:py-2 rounded-full flex items-center justify-center gap-2 text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface active:scale-95 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-primary"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Account'}
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-full object-cover border border-outline-variant"
              />
            ) : (
              <span className="material-symbols-outlined text-[24px]">account_circle</span>
            )}
            <span className="hidden md:inline text-xs font-semibold whitespace-nowrap shrink-0">
              {user ? user.displayName?.split(' ')[0] || 'Synced' : 'Account'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
