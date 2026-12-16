import React from 'react';
import { BloomCycleState, PILLAR_CATALOG, SPOTLIGHT_SLOT_COLORS } from '../types/bloom';

interface WelcomeScreenProps {
  cycle: BloomCycleState;
  onBeginCheckIn: () => void;
  onGoToDashboard: () => void;
  onOpenAccount: () => void;
  isSignedIn: boolean;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  cycle,
  onBeginCheckIn,
  onGoToDashboard,
  onOpenAccount,
  isSignedIn,
}) => {
  const chosenPillars = cycle.spotlightPillarIds.map((id, idx) => {
    const item = PILLAR_CATALOG.find((p) => p.id === id) || PILLAR_CATALOG[idx];
    return { item, color: SPOTLIGHT_SLOT_COLORS[idx] };
  });

  return (
    <div className="w-full max-w-[420px] lg:max-w-5xl mx-auto min-h-[calc(100dvh-3.5rem)] flex flex-col justify-between px-5 pt-6 pb-10">
      {/* Top Editorial Masthead */}
      <div className="w-full">
        <div className="flex items-center justify-between pb-2">
          <span className="text-[11px] leading-[14px] font-medium tracking-[0.08em] uppercase text-on-surface-variant">
            12-Week Bloom · Edition 01
          </span>
          <span className="material-symbols-outlined text-primary text-[18px]">spa</span>
        </div>
        <div className="w-full h-px bg-outline-variant" />
      </div>

      {/* Main Content: Single Column on Mobile, Balanced 2-Column Split on Desktop */}
      <section className="flex-1 flex flex-col lg:grid lg:grid-cols-12 lg:items-center justify-center py-8 gap-8 lg:gap-12">
        {/* Left: Editorial Hero & Philosophy */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-4">
            <h1 className="font-serif text-[32px] lg:text-[42px] leading-[40px] lg:leading-[50px] font-medium tracking-[-0.02em] text-on-surface">
              Twelve weeks to feel grounded, strong, and in flow.
            </h1>
            <p className="text-[16px] leading-[25px] text-on-surface-variant max-w-xl">
              Rather than chasing everything at once, choose 3 key life capitals to spotlight this
              season—while letting the other 5 rest on gentle maintenance.
            </p>
          </div>

          {/* Desktop CTA Placement */}
          <div className="hidden lg:flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-2">
            <button
              type="button"
              onClick={onBeginCheckIn}
              className="min-h-[48px] bg-primary text-on-primary text-[14px] font-semibold tracking-[0.02em] py-3.5 px-7 rounded-full flex items-center justify-center gap-2 hover:bg-primary-container active:scale-[0.98] transition-all duration-150 ambient-shadow"
            >
              <span>Begin Life Circle Check-In</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
            <button
              type="button"
              onClick={onGoToDashboard}
              className="min-h-[44px] px-4 py-2 text-sm font-semibold text-primary hover:text-on-primary-fixed-variant underline underline-offset-4 transition-colors"
            >
              Open Today&apos;s Dashboard
            </button>
          </div>
        </div>

        {/* Right: Visual Preview Card */}
        <div className="lg:col-span-6">
          <div className="bg-surface-container-lowest rounded-[20px] border border-outline-variant p-5 sm:p-6 space-y-4 ambient-shadow">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[12px] font-medium tracking-[0.04em] text-on-surface">
                {cycle.dateRangeLabel}
              </span>
              <span className="text-[11px] font-medium tracking-[0.06em] bg-surface-container-low text-on-surface-variant px-2.5 py-1 rounded-full border border-outline-variant shrink-0">
                {cycle.title}
              </span>
            </div>

            <div className="w-full h-px bg-outline-variant" />

            {/* 12-Week Cycle Timeline */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[12px] text-on-surface-variant">
                <span>Spotlight Focus (3)</span>
                <span>Maintenance (5)</span>
              </div>

              <div className="grid grid-cols-12 gap-1.5 py-1">
                {Array.from({ length: 12 }).map((_, idx) => {
                  const barColor =
                    idx < 4
                      ? 'bg-primary'
                      : idx < 8
                        ? 'bg-secondary'
                        : 'bg-primary-fixed';
                  return <div key={idx} className={`h-2 rounded-full ${barColor}`} />;
                })}
              </div>

              <div className="flex items-center justify-between pt-1 text-[11px] font-medium tracking-[0.06em] text-on-surface-variant">
                <span>W1 · Plant</span>
                <span>W6 · Tend</span>
                <span>W12 · Bloom</span>
              </div>
            </div>

            {/* Capital Focus Tags */}
            <div className="flex flex-wrap gap-2 pt-1">
              {chosenPillars.map(({ item, color }) => (
                <span
                  key={item.id}
                  className={`inline-flex items-center gap-1.5 text-[12px] font-medium tracking-[0.04em] px-3 py-1 rounded-full ${color.badgeBg} ${color.badgeText}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${color.dotBg}`} />
                  {item.shortName}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Bottom Action */}
      <footer className="w-full space-y-2.5 lg:hidden">
        <button
          type="button"
          onClick={onBeginCheckIn}
          className="w-full min-h-[52px] bg-primary text-on-primary text-[14px] font-semibold tracking-[0.02em] py-4 px-6 rounded-full flex items-center justify-center gap-2 active:scale-[0.98] transition-all duration-150 hover:bg-primary-container ambient-shadow"
        >
          <span>Begin Life Circle Check-In</span>
          <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
        </button>
        <div className="flex items-center justify-center gap-4 pt-1">
          <button
            type="button"
            onClick={onGoToDashboard}
            className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-primary hover:text-on-primary-fixed-variant underline underline-offset-4"
          >
            Open Today&apos;s Dashboard
          </button>
          {!isSignedIn && (
            <>
              <span className="text-outline-variant" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={onOpenAccount}
                className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-on-surface-variant hover:text-on-surface"
              >
                Sign in to sync
              </button>
            </>
          )}
        </div>
      </footer>
    </div>
  );
};
