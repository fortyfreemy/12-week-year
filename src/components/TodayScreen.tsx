import React, { useState } from 'react';
import {
  BloomCycleState,
  DailyAction,
  PaceMode,
  PILLAR_CATALOG,
  SPOTLIGHT_SLOT_COLORS,
} from '../types/bloom';

interface TodayScreenProps {
  cycle: BloomCycleState;
  onTogglePace: (nextPace: PaceMode) => void;
  onToggleAction: (actionId: string) => void;
  onAddAction: (pillarId: string, title: string) => void;
  onNavigateToPlan: () => void;
}

export const TodayScreen: React.FC<TodayScreenProps> = ({
  cycle,
  onTogglePace,
  onToggleAction,
  onAddAction,
  onNavigateToPlan,
}) => {
  const [filterPillarId, setFilterPillarId] = useState<string | null>(null);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickTitle, setQuickTitle] = useState('');
  const [quickPillarId, setQuickPillarId] = useState<string>(
    cycle.spotlightPillarIds[0] || 'fitness'
  );

  const isGentle = cycle.paceMode === 'gentle';

  const weekdayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  const spotlightItems = cycle.spotlightPillarIds.map((pid, idx) => {
    const plan = cycle.pillarPlans[pid];
    const catalog = PILLAR_CATALOG.find((p) => p.id === pid);
    return {
      pillarId: pid,
      name: plan?.name || catalog?.name || 'Spotlight Pillar',
      lagOutcome: plan?.lagOutcome || catalog?.defaultLag || '',
      consistency: plan?.consistency ?? 85,
      color: SPOTLIGHT_SLOT_COLORS[idx] || SPOTLIGHT_SLOT_COLORS[0],
    };
  });

  // Concise North Star summary
  const northStarSummary = spotlightItems
    .map((item) => {
      const clean = item.lagOutcome.replace(/\.$/, '').trim();
      return clean.length > 48 ? `${clean.slice(0, 45).trim()}…` : clean;
    })
    .join(' · ');

  const visibleActions: DailyAction[] = filterPillarId
    ? cycle.actions.filter((a) => a.pillarId === filterPillarId)
    : cycle.actions;

  const totalActions = cycle.actions.length;
  const completedCount = cycle.actions.filter((a) => a.completedToday).length;

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickTitle.trim();
    if (!trimmed) return;
    onAddAction(quickPillarId, trimmed);
    setQuickTitle('');
    setShowQuickAdd(false);
  };

  return (
    <div className="w-full max-w-[430px] md:max-w-4xl mx-auto min-h-[calc(100dvh-3.5rem)] flex flex-col relative pb-24 md:pb-12">
      <main className="flex-1 px-5 pt-4 space-y-6">
        {/* Editorial Date & Pace Toggle Row */}
        <section className="flex items-center justify-between gap-3 pt-1">
          <div>
            <p className="text-[11px] font-medium tracking-[0.06em] text-on-surface-variant uppercase">
              {isGentle ? 'Gentle Day Ritual' : 'Morning Ritual'}
            </p>
            <h2 className="font-serif text-[20px] md:text-[24px] leading-[28px] font-medium text-on-surface mt-0.5">
              {weekdayName}, Week {cycle.currentWeek} of 12
            </h2>
          </div>

          <button
            type="button"
            aria-pressed={isGentle}
            onClick={() => onTogglePace(isGentle ? 'steady' : 'gentle')}
            className={`min-h-[40px] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[12px] font-medium tracking-[0.04em] shadow-sm active:scale-95 transition-all duration-150 shrink-0 ${
              isGentle
                ? 'bg-tertiary-fixed/40 border-primary/35 text-on-surface'
                : 'bg-surface-container-lowest border-outline-variant text-on-surface hover:bg-surface-container-low'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full transition-colors duration-200 ${
                isGentle ? 'bg-primary' : 'bg-secondary'
              }`}
            />
            <span className="whitespace-nowrap">
              {isGentle ? 'Gentle Day' : 'Pace: Steady'}
            </span>
          </button>
        </section>

        {/* Responsive Desktop Grid: Left Vision + Rings, Right Checklist */}
        <div className="flex flex-col md:grid md:grid-cols-12 md:items-start gap-6">
          <div className="md:col-span-5 space-y-6">
            {/* Big-Picture Vision Banner */}
            <section className="rounded-[20px] bg-tertiary-fixed/45 border border-outline-variant/70 p-5">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-primary mt-0.5 text-[20px] shrink-0">
                  auto_awesome
                </span>
                <div className="space-y-1 min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-primary">
                    Your 12-Week North Star
                  </p>
                  <p className="text-[14px] leading-[21px] text-on-surface">
                    {northStarSummary}.
                  </p>
                </div>
              </div>
            </section>

            {/* 3 Spotlight Pillar Progress Cards */}
            <section aria-labelledby="pillars-heading" className="space-y-2.5">
              <div className="flex items-baseline justify-between">
                <h3
                  id="pillars-heading"
                  className="text-[16px] font-semibold text-on-surface"
                >
                  Spotlight Pillars
                </h3>
                <span className="text-[12px] text-on-surface-variant">
                  Week {cycle.currentWeek} momentum
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {spotlightItems.map((pillar) => {
                  const circumference = 144.51;
                  const dashOffset =
                    circumference * (1 - Math.max(0, Math.min(100, pillar.consistency)) / 100);
                  const isFiltered = filterPillarId === pillar.pillarId;

                  return (
                    <button
                      key={pillar.pillarId}
                      type="button"
                      onClick={() =>
                        setFilterPillarId((curr) =>
                          curr === pillar.pillarId ? null : pillar.pillarId
                        )
                      }
                      aria-pressed={isFiltered}
                      className={`bg-surface-container-lowest rounded-[20px] p-3.5 flex flex-col items-center text-center transition-all duration-150 active:scale-[0.98] ${
                        isFiltered
                          ? 'border-2 border-primary ambient-shadow'
                          : 'border border-outline-variant hover:bg-surface-container-low/70'
                      }`}
                    >
                      <div className="relative w-14 h-14 flex items-center justify-center mb-2.5">
                        <svg className="w-14 h-14" viewBox="0 0 56 56">
                          <circle
                            className="text-outline-variant/40"
                            cx="28"
                            cy="28"
                            fill="transparent"
                            r="23"
                            stroke="currentColor"
                            strokeWidth="4.5"
                          />
                          <circle
                            className={`progress-ring-circle ${pillar.color.ringClass}`}
                            cx="28"
                            cy="28"
                            fill="transparent"
                            r="23"
                            stroke="currentColor"
                            strokeDasharray={circumference}
                            strokeDashoffset={dashOffset}
                            strokeLinecap="round"
                            strokeWidth="4.5"
                          />
                        </svg>
                        <span className="absolute text-[12px] font-semibold text-on-surface tabular-nums">
                          {pillar.consistency}%
                        </span>
                      </div>
                      <p className="text-[12px] leading-tight font-medium text-on-surface">
                        {pillar.name}
                      </p>
                    </button>
                  );
                })}
              </div>
              {filterPillarId && (
                <div className="flex items-center justify-between text-xs text-on-surface-variant pt-0.5">
                  <span>
                    Filtered to{' '}
                    {spotlightItems.find((s) => s.pillarId === filterPillarId)?.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFilterPillarId(null)}
                    className="font-semibold text-primary hover:underline"
                  >
                    Show all
                  </button>
                </div>
              )}
            </section>
          </div>

          {/* Today's Checklist Section */}
          <section aria-labelledby="checklist-heading" className="md:col-span-7 space-y-2.5">
            <div className="flex items-baseline justify-between">
              <h3
                id="checklist-heading"
                className="text-[16px] font-semibold text-on-surface"
              >
                Today&apos;s Checklist
              </h3>
              <span className="text-[12px] text-on-surface-variant tabular-nums">
                {completedCount} of {totalActions} complete
              </span>
            </div>

            {isGentle && (
              <div className="rounded-xl bg-surface-container-low border border-outline-variant/70 px-4 py-2.5 text-xs text-on-surface-variant flex items-center justify-between gap-2">
                <span>
                  Gentle Day active: honor even one small rhythm today—no streak pressure.
                </span>
              </div>
            )}

            <div className="bg-surface-container-lowest rounded-[20px] border border-outline-variant divide-y divide-outline-variant/70 overflow-hidden">
              {visibleActions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleAction(item.id)}
                  aria-pressed={item.completedToday}
                  className="w-full min-h-[60px] text-left px-5 py-3.5 flex items-center gap-3.5 hover:bg-surface-container-low/60 transition-colors duration-150"
                >
                  <span
                    className={`w-6 h-6 rounded-full border-[1.5px] flex items-center justify-center shrink-0 transition-all duration-150 ${
                      item.completedToday
                        ? 'border-secondary bg-secondary text-on-secondary'
                        : 'border-outline-variant bg-transparent text-transparent'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">check</span>
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`text-[14px] leading-[20px] transition-colors duration-150 ${
                          item.completedToday
                            ? 'text-on-surface-variant line-through'
                            : 'text-on-surface font-medium'
                        }`}
                      >
                        {item.title}
                      </p>
                      {!item.completedToday && item.weeklyTarget > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full bg-surface-container-low border border-outline-variant/60 text-[11px] font-medium text-on-surface-variant shrink-0 tabular-nums">
                          {item.weeklyDone}/{item.weeklyTarget} this week
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-[12px] leading-[18px] ${
                        item.completedToday
                          ? 'text-on-surface-variant/80'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {item.pillarName}
                    </p>
                  </div>
                </button>
              ))}

              {visibleActions.length === 0 && (
                <div className="p-6 text-center space-y-2">
                  <p className="text-sm text-on-surface-variant">
                    No daily actions in this view yet.
                  </p>
                  <button
                    type="button"
                    onClick={onNavigateToPlan}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Review 12-Week Plan
                  </button>
                </div>
              )}

              {/* Quick Add Action Footer inside Checklist */}
              <div className="px-5 py-3 bg-surface-container-low/40">
                {showQuickAdd ? (
                  <form onSubmit={handleQuickAddSubmit} className="space-y-2.5">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        autoFocus
                        maxLength={160}
                        value={quickTitle}
                        onChange={(e) => setQuickTitle(e.target.value)}
                        placeholder="Add a small daily needle-mover..."
                        className="flex-1 min-h-[40px] rounded-full bg-surface-container-lowest border border-outline-variant px-4 py-1.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                      />
                      <select
                        aria-label="Choose spotlight pillar"
                        value={quickPillarId}
                        onChange={(e) => setQuickPillarId(e.target.value)}
                        className="min-h-[40px] rounded-full bg-surface-container-lowest border border-outline-variant px-3.5 py-1.5 text-xs font-medium text-on-surface focus:outline-none focus:border-primary"
                      >
                        {spotlightItems.map((p) => (
                          <option key={p.pillarId} value={p.pillarId}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setShowQuickAdd(false);
                          setQuickTitle('');
                        }}
                        className="min-h-[36px] px-3.5 py-1 rounded-full text-xs font-medium text-on-surface-variant hover:text-on-surface"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="min-h-[36px] px-4 py-1 rounded-full bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition-colors"
                      >
                        Add Action
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setQuickPillarId(filterPillarId || cycle.spotlightPillarIds[0]);
                      setShowQuickAdd(true);
                    }}
                    className="min-h-[36px] inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-on-primary-fixed-variant transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]">add</span>
                    <span>Add daily action</span>
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Subtle Collapsed Footer Note */}
        <footer className="pt-1 pb-4 flex items-center justify-center gap-2 text-on-surface-variant">
          <span className="material-symbols-outlined text-[16px] text-secondary">eco</span>
          <p className="text-[12px]">5 pillars resting on gentle maintenance</p>
        </footer>
      </main>
    </div>
  );
};
