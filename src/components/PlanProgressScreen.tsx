import React, { useState } from 'react';
import {
  BloomCycleState,
  PILLAR_CATALOG,
  PillarPlan,
  SPOTLIGHT_SLOT_COLORS,
} from '../types/bloom';

interface PlanProgressScreenProps {
  cycle: BloomCycleState;
  activeTab: 'plan' | 'progress';
  onSwitchTab: (tab: 'plan' | 'progress') => void;
  onToggleAction: (actionId: string) => void;
  onUpdatePillarPlan: (plan: PillarPlan) => void;
  onUpdateWeekScore: (weekIndex: number, score: number, setAsCurrent?: boolean) => void;
  onEditSetup: () => void;
}

export const PlanProgressScreen: React.FC<PlanProgressScreenProps> = ({
  cycle,
  activeTab,
  onSwitchTab,
  onToggleAction,
  onUpdatePillarPlan,
  onUpdateWeekScore,
  onEditSetup,
}) => {
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>(() => {
    const firstId = cycle.spotlightPillarIds[0];
    return firstId ? { [firstId]: true } : {};
  });
  const [editingPillarId, setEditingPillarId] = useState<string | null>(null);
  const [editLag, setEditLag] = useState('');
  const [editLeadText, setEditLeadText] = useState('');
  const [selectedWeekIndex, setSelectedWeekIndex] = useState<number>(
    Math.max(0, cycle.currentWeek - 1)
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const togglePillarExpand = (pid: string) => {
    setExpandedMap((prev) => ({ ...prev, [pid]: !prev[pid] }));
  };

  const startEditingPillar = (plan: PillarPlan) => {
    setEditingPillarId(plan.pillarId);
    setEditLag(plan.lagOutcome);
    setEditLeadText(plan.leadIndicators.join('\n'));
  };

  const saveEditingPillar = (plan: PillarPlan) => {
    const nextLeads = editLeadText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 6);
    onUpdatePillarPlan({
      ...plan,
      lagOutcome: editLag.trim() || plan.lagOutcome,
      leadIndicators: nextLeads.length > 0 ? nextLeads : plan.leadIndicators,
    });
    setEditingPillarId(null);
    showToast('Pillar plan updated');
  };

  const spotlightSet = new Set(cycle.spotlightPillarIds);
  const maintenancePillars = PILLAR_CATALOG.filter((p) => !spotlightSet.has(p.id));

  // Calculate overall Graceful Consistency across active weeks or current week score
  const currentWeekScore = cycle.weeklyScores[cycle.currentWeek - 1] ?? 86;
  const activeWeekScores = cycle.weeklyScores
    .slice(0, cycle.currentWeek)
    .filter((s) => s > 0);
  const overallConsistency =
    activeWeekScores.length > 0
      ? Math.round(
          activeWeekScores.reduce((sum, val) => sum + val, 0) / activeWeekScores.length
        )
      : currentWeekScore;

  const meterLabel =
    overallConsistency >= 80
      ? 'In Your Sweet Spot'
      : overallConsistency >= 60
        ? 'Steady Rhythm'
        : 'Gentle Rebuild';

  const arcTotal = 282.74;
  const arcOffset = arcTotal * (1 - Math.max(0, Math.min(100, overallConsistency)) / 100);

  const handleShareWinCard = async () => {
    const quote = `12-Week Bloom · Week ${cycle.currentWeek} of 12 (${overallConsistency}% Consistency) — Honoring steady mornings, gentle movement, and quiet creative focus.`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(quote);
        showToast('Weekly Win Card copied to clipboard');
      } else {
        showToast('Weekly Win Card ready to share');
      }
    } catch {
      showToast('Weekly Win Card ready to share');
    }
  };

  return (
    <div className="w-full max-w-[430px] md:max-w-4xl mx-auto min-h-[calc(100dvh-3.5rem)] flex flex-col relative pb-24 md:pb-12">
      <main className="flex-1 px-5 pt-4 space-y-6">
        {/* Editorial Segmented Tab Switcher */}
        <section aria-label="View Switcher" className="pt-1 max-w-md mx-auto">
          <div className="bg-surface-container-low border border-outline-variant rounded-full p-1 grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => onSwitchTab('plan')}
              className={`min-h-[40px] py-2 px-4 rounded-full text-[13px] font-semibold tracking-[0.02em] transition-all duration-150 ${
                activeTab === 'plan'
                  ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              12-Week Plan
            </button>
            <button
              type="button"
              onClick={() => onSwitchTab('progress')}
              className={`min-h-[40px] py-2 px-4 rounded-full text-[13px] font-semibold tracking-[0.02em] transition-all duration-150 ${
                activeTab === 'progress'
                  ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Progress
            </button>
          </div>
        </section>

        {activeTab === 'plan' ? (
          <div className="space-y-6">
            {/* Editorial Section Intro */}
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium tracking-[0.08em] text-primary uppercase">
                  {cycle.title} · Week {cycle.currentWeek} of 12
                </p>
                <h2 className="font-serif text-[30px] leading-[38px] font-medium tracking-[-0.02em] text-on-surface mt-1">
                  Spotlight Pillars
                </h2>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onEditSetup}
                  className="min-h-[36px] text-xs font-semibold text-primary hover:underline px-2"
                >
                  Edit Pillars
                </button>
                <span className="text-[12px] text-on-surface-variant bg-surface-container-low px-3 py-1 rounded-full border border-outline-variant">
                  3 Active
                </span>
              </div>
            </div>

            {/* 3 Expandable Spotlight Pillar Cards */}
            <div className="space-y-4">
              {cycle.spotlightPillarIds.map((pid, idx) => {
                const catalog = PILLAR_CATALOG.find((p) => p.id === pid) || PILLAR_CATALOG[idx];
                const plan: PillarPlan = cycle.pillarPlans[pid] || {
                  pillarId: pid,
                  name: catalog.name,
                  category: catalog.category,
                  lagOutcome: catalog.defaultLag,
                  leadIndicators: [catalog.defaultLead],
                  consistency: 85,
                };
                const slotStyle = SPOTLIGHT_SLOT_COLORS[idx] || SPOTLIGHT_SLOT_COLORS[0];
                const isExpanded = Boolean(expandedMap[pid]);
                const pillarActions = cycle.actions.filter((a) => a.pillarId === pid);
                const isEditing = editingPillarId === pid;

                return (
                  <article
                    key={pid}
                    className="bg-surface-container-lowest border border-outline-variant rounded-[20px] p-5 transition-all duration-150"
                  >
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => togglePillarExpand(pid)}
                      className="w-full flex items-start justify-between text-left gap-3"
                    >
                      <div className="space-y-1.5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium tracking-[0.04em] ${slotStyle.badgeBg} ${slotStyle.badgeText}`}
                        >
                          {plan.category}
                        </span>
                        <h3 className="font-serif text-[20px] leading-[28px] font-medium text-on-surface">
                          {plan.name}
                        </h3>
                        <p className="text-[12px] text-on-surface-variant tabular-nums">
                          {plan.consistency}% consistency · {plan.leadIndicators.length} lead{' '}
                          {plan.leadIndicators.length === 1 ? 'rhythm' : 'rhythms'}
                        </p>
                      </div>
                      <span
                        className={`material-symbols-outlined text-on-surface-variant transition-transform duration-200 mt-1 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      >
                        expand_more
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-outline-variant space-y-4">
                        {isEditing ? (
                          <div className="space-y-3">
                            <div>
                              <label className="block text-[11px] font-medium tracking-[0.06em] uppercase text-primary mb-1">
                                12-Week Lag Outcome
                              </label>
                              <textarea
                                rows={2}
                                maxLength={300}
                                value={editLag}
                                onChange={(e) => setEditLag(e.target.value)}
                                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3.5 py-2 text-sm text-on-surface focus:outline-none focus:border-primary resize-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium tracking-[0.06em] uppercase text-on-surface-variant mb-1">
                                Weekly Lead Indicators (one per line)
                              </label>
                              <textarea
                                rows={3}
                                value={editLeadText}
                                onChange={(e) => setEditLeadText(e.target.value)}
                                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3.5 py-2 text-sm text-on-surface focus:outline-none focus:border-primary resize-none"
                              />
                            </div>
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingPillarId(null)}
                                className="min-h-[36px] px-3.5 py-1 rounded-full text-xs font-medium text-on-surface-variant hover:text-on-surface"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => saveEditingPillar(plan)}
                                className="min-h-[36px] px-4 py-1 rounded-full bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container"
                              >
                                Save Changes
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            {/* 12-Week Lag Outcome */}
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-[11px] font-medium tracking-[0.06em] text-primary mb-1 uppercase">
                                  12-Week Lag Outcome
                                </p>
                                <p className="text-[14px] leading-[20px] text-on-surface">
                                  {plan.lagOutcome}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => startEditingPillar(plan)}
                                className="min-h-[36px] px-2.5 py-1 rounded-full text-xs font-semibold text-primary hover:bg-surface-container-low shrink-0"
                              >
                                Edit
                              </button>
                            </div>

                            {/* Weekly Lead Indicators */}
                            <div>
                              <p className="text-[11px] font-medium tracking-[0.06em] text-on-surface-variant mb-2 uppercase">
                                Weekly Lead Indicators
                              </p>
                              <ul className="space-y-1.5 text-[14px] leading-[20px] text-on-surface">
                                {plan.leadIndicators.map((lead, lIdx) => (
                                  <li key={lIdx} className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                                    <span>{lead}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </>
                        )}

                        {/* Daily Actions */}
                        <div>
                          <p className="text-[11px] font-medium tracking-[0.06em] text-on-surface-variant mb-2 uppercase">
                            Daily Actions
                          </p>
                          <div className="divide-y divide-outline-variant/70">
                            {pillarActions.map((act) => (
                              <button
                                key={act.id}
                                type="button"
                                onClick={() => onToggleAction(act.id)}
                                className="w-full min-h-[46px] flex items-center gap-3 py-2.5 text-left group"
                              >
                                <span
                                  className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                                    act.completedToday
                                      ? 'bg-secondary border-secondary text-on-secondary'
                                      : 'border-outline-variant bg-transparent text-transparent'
                                  }`}
                                >
                                  <span className="material-symbols-outlined text-[16px]">
                                    check
                                  </span>
                                </span>
                                <span
                                  className={`text-[14px] transition-colors ${
                                    act.completedToday
                                      ? 'text-on-surface-variant line-through'
                                      : 'text-on-surface group-hover:text-primary'
                                  }`}
                                >
                                  {act.title}
                                </span>
                              </button>
                            ))}
                            {pillarActions.length === 0 && (
                              <p className="text-xs text-on-surface-variant py-2">
                                No daily actions configured for this pillar.
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            {/* Soft "On Gentle Maintenance" Card */}
            <section className="bg-surface-container-low border border-outline-variant rounded-[20px] p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-[20px] font-medium text-on-surface">
                  On Gentle Maintenance
                </h3>
                <span className="material-symbols-outlined text-secondary text-[20px]">
                  eco
                </span>
              </div>
              <p className="text-[12px] leading-[18px] text-on-surface-variant">
                Honoring these softly this cycle—no active targets or pressure.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {maintenancePillars.map((pillar) => (
                  <span
                    key={pillar.id}
                    className="px-3 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant text-[12px] font-medium text-on-surface-variant"
                  >
                    {pillar.name}
                  </span>
                ))}
              </div>
            </section>
          </div>
        ) : (
          /* VIEW 2: PROGRESS */
          <div className="flex flex-col md:grid md:grid-cols-12 gap-6 items-start">
            {/* Hero "85% Graceful Consistency Meter" */}
            <section className="md:col-span-6 w-full bg-surface-container-lowest border border-outline-variant rounded-[20px] p-6 text-center space-y-3">
              <p className="text-[11px] font-medium tracking-[0.08em] text-primary uppercase">
                Graceful Consistency Meter
              </p>

              {/* Semi-Circular SVG Gauge */}
              <div className="relative w-full max-w-[260px] mx-auto pt-2">
                <svg
                  aria-label={`${overallConsistency}% Graceful Consistency Gauge`}
                  className="w-full h-auto overflow-visible"
                  viewBox="0 0 220 125"
                >
                  <path
                    d="M 20 110 A 90 90 0 0 1 200 110"
                    fill="none"
                    stroke="#e5e2dd"
                    strokeLinecap="round"
                    strokeWidth="10"
                  />
                  <path
                    d="M 20 110 A 90 90 0 0 1 200 110"
                    fill="none"
                    stroke="#8a4b36"
                    strokeDasharray={arcTotal}
                    strokeDashoffset={arcOffset}
                    strokeLinecap="round"
                    strokeWidth="10"
                    className="transition-all duration-500"
                  />
                  {/* 85% Sweet Spot Marker */}
                  <circle cx="189" cy="69" fill="#4e6354" r="4.5" />
                </svg>

                <div className="-mt-12 space-y-1">
                  <p className="font-serif text-[32px] leading-[40px] font-medium text-on-surface tabular-nums">
                    {overallConsistency}%
                  </p>
                  <p className="text-[16px] font-semibold text-secondary">{meterLabel}</p>
                </div>
              </div>

              <p className="text-[14px] leading-[20px] text-on-surface-variant pt-1 max-w-[280px] mx-auto">
                85% execution is mastery—no streak guilt.
              </p>
            </section>

            {/* 12-Week Momentum Dot/Bar Chart */}
            <section className="md:col-span-6 w-full bg-surface-container-lowest border border-outline-variant rounded-[20px] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif text-[20px] font-medium text-on-surface">
                    12-Week Momentum
                  </h3>
                  <p className="text-[12px] text-on-surface-variant">
                    Weekly execution rhythm across {cycle.title}
                  </p>
                </div>
                <span className="text-[12px] font-medium text-secondary bg-secondary-container px-2.5 py-1 rounded-full shrink-0 tabular-nums">
                  Week {cycle.currentWeek}
                </span>
              </div>

              {/* 12-Week Bars */}
              <div className="grid grid-cols-12 gap-1.5 items-end h-28 pt-4 border-b border-outline-variant pb-3">
                {cycle.weeklyScores.map((score, idx) => {
                  const weekNum = idx + 1;
                  const isCurrent = weekNum === cycle.currentWeek;
                  const isLogged = weekNum <= cycle.currentWeek && score > 0;
                  const isSelected = idx === selectedWeekIndex;

                  return (
                    <button
                      key={weekNum}
                      type="button"
                      onClick={() => setSelectedWeekIndex(idx)}
                      aria-label={`Week ${weekNum}: ${score}% consistency`}
                      className="flex flex-col items-center gap-1.5 h-full justify-end group focus-visible:outline-2 focus-visible:outline-primary rounded"
                    >
                      {isLogged ? (
                        <div
                          className={`w-full rounded-full transition-all duration-200 ${
                            isCurrent
                              ? 'bg-primary'
                              : 'bg-secondary group-hover:bg-secondary/80'
                          } ${isSelected ? 'ring-2 ring-primary/40 ring-offset-1' : ''}`}
                          style={{ height: `${Math.max(18, score)}%` }}
                        />
                      ) : (
                        <div
                          className={`w-2.5 h-2.5 rounded-full transition-colors ${
                            isSelected
                              ? 'bg-primary'
                              : 'bg-outline-variant group-hover:bg-outline'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-12 gap-1.5 text-center text-[11px] font-medium text-on-surface-variant tabular-nums">
                {Array.from({ length: 12 }).map((_, idx) => {
                  const weekNum = idx + 1;
                  const isCurrent = weekNum === cycle.currentWeek;
                  const isSelected = idx === selectedWeekIndex;
                  return (
                    <span
                      key={weekNum}
                      className={
                        isCurrent || isSelected ? 'text-primary font-semibold' : ''
                      }
                    >
                      {weekNum}
                    </span>
                  );
                })}
              </div>

              {/* Interactive Week Inspector */}
              <div className="rounded-xl bg-surface-container-low border border-outline-variant/70 px-3.5 py-2.5 flex items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="font-semibold text-on-surface tabular-nums">
                    Week {selectedWeekIndex + 1}
                  </span>
                  <span className="text-on-surface-variant ml-2 tabular-nums">
                    {cycle.weeklyScores[selectedWeekIndex] || 0}% logged
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateWeekScore(
                        selectedWeekIndex,
                        Math.max(
                          0,
                          (cycle.weeklyScores[selectedWeekIndex] || 80) - 5
                        )
                      )
                    }
                    aria-label="Decrease week score"
                    className="min-h-[32px] min-w-[32px] rounded-full border border-outline-variant bg-surface-container-lowest text-xs font-semibold text-on-surface hover:bg-surface-container"
                  >
                    -5
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateWeekScore(
                        selectedWeekIndex,
                        Math.min(
                          100,
                          (cycle.weeklyScores[selectedWeekIndex] || 80) + 5
                        ),
                        selectedWeekIndex + 1 > cycle.currentWeek
                      )
                    }
                    aria-label="Increase week score"
                    className="min-h-[32px] min-w-[32px] rounded-full border border-outline-variant bg-surface-container-lowest text-xs font-semibold text-on-surface hover:bg-surface-container"
                  >
                    +5
                  </button>
                  {selectedWeekIndex + 1 !== cycle.currentWeek && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateWeekScore(
                          selectedWeekIndex,
                          cycle.weeklyScores[selectedWeekIndex] || 85,
                          true
                        )
                      }
                      className="min-h-[32px] px-3 rounded-full bg-secondary text-on-secondary text-[11px] font-semibold hover:bg-on-secondary-container"
                    >
                      Set Active
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* Embedded "Weekly Win Card" Preview */}
            <section className="md:col-span-12 w-full bg-surface-container-low border border-outline-variant rounded-[20px] p-5 space-y-4 ambient-shadow">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium tracking-[0.08em] text-on-surface-variant uppercase">
                  Weekly Win Card
                </span>
                <span className="material-symbols-outlined text-primary text-[20px]">
                  auto_awesome
                </span>
              </div>

              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 text-center space-y-2.5">
                <p className="text-[11px] font-medium text-primary tracking-[0.08em] uppercase">
                  12-Week Bloom
                </p>
                <blockquote className="font-serif text-[22px] md:text-[26px] leading-[32px] text-on-surface italic">
                  “Week {cycle.currentWeek} of My 12-Week Year · {overallConsistency}%
                  Consistency”
                </blockquote>
                <p className="text-[12px] leading-[18px] text-on-surface-variant">
                  Honoring steady mornings, gentle movement, and quiet creative focus.
                </p>
              </div>

              <button
                type="button"
                onClick={handleShareWinCard}
                className="w-full md:max-w-sm md:mx-auto min-h-[48px] py-3.5 px-6 rounded-full bg-primary text-on-primary text-[14px] font-semibold tracking-[0.02em] hover:bg-primary-container active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">ios_share</span>
                <span>Share Weekly Win Card</span>
              </button>
            </section>
          </div>
        )}
      </main>

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-inverse-surface text-inverse-on-surface px-4 py-2.5 rounded-full text-xs font-medium shadow-lg z-50 whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};
