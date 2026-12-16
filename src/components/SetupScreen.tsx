import React, { useState } from 'react';
import {
  BloomCycleState,
  DailyAction,
  PILLAR_CATALOG,
  PillarPlan,
} from '../types/bloom';

interface SetupScreenProps {
  cycle: BloomCycleState;
  onCompleteSetup: (
    updatedPlans: Record<string, PillarPlan>,
    updatedActions: DailyAction[]
  ) => void;
  onBackToCheckIn: () => void;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({
  cycle,
  onCompleteSetup,
  onBackToCheckIn,
}) => {
  const [stepIndex, setStepIndex] = useState(0);

  // Initialize editable drafts for the 3 selected spotlight pillars
  const [draftPlans, setDraftPlans] = useState<Record<string, PillarPlan>>(() => {
    const initial: Record<string, PillarPlan> = {};
    for (const pid of cycle.spotlightPillarIds) {
      const existingPlan = cycle.pillarPlans[pid];
      const cat = PILLAR_CATALOG.find((p) => p.id === pid) || PILLAR_CATALOG[0];
      if (existingPlan) {
        initial[pid] = {
          ...existingPlan,
          leadIndicators: [...existingPlan.leadIndicators],
        };
      } else {
        initial[pid] = {
          pillarId: pid,
          name: cat.name,
          category: cat.category,
          lagOutcome: cat.defaultLag,
          leadIndicators: [cat.defaultLead, cat.defaultExtraLead].filter(Boolean),
          consistency: 85,
        };
      }
    }
    return initial;
  });

  const [draftActions, setDraftActions] = useState<DailyAction[]>(() => {
    const validIds = new Set(cycle.spotlightPillarIds);
    const kept = cycle.actions.filter((a) => validIds.has(a.pillarId));
    const result = [...kept];

    // Ensure every spotlight pillar has at least its starter daily actions if none exist yet
    for (const pid of cycle.spotlightPillarIds) {
      if (!result.some((a) => a.pillarId === pid)) {
        const cat = PILLAR_CATALOG.find((p) => p.id === pid) || PILLAR_CATALOG[0];
        cat.defaultActions.forEach((title, idx) => {
          result.push({
            id: `act-${pid}-${Date.now()}-${idx}`,
            pillarId: pid,
            pillarName: cat.name,
            title,
            completedToday: false,
            weeklyDone: 0,
            weeklyTarget: 4,
          });
        });
      }
    }
    return result;
  });

  const [showAddAction, setShowAddAction] = useState(false);
  const [newActionText, setNewActionText] = useState('');

  const activePillarId = cycle.spotlightPillarIds[stepIndex] || cycle.spotlightPillarIds[0];
  const activeCatalog =
    PILLAR_CATALOG.find((p) => p.id === activePillarId) || PILLAR_CATALOG[0];
  const activePlan = draftPlans[activePillarId];
  const activeActions = draftActions.filter((a) => a.pillarId === activePillarId);

  const updateLag = (val: string) => {
    setDraftPlans((prev) => ({
      ...prev,
      [activePillarId]: {
        ...prev[activePillarId],
        lagOutcome: val.slice(0, 300),
      },
    }));
  };

  const updatePrimaryLead = (val: string) => {
    setDraftPlans((prev) => {
      const current = prev[activePillarId];
      const rest = current.leadIndicators.slice(1);
      return {
        ...prev,
        [activePillarId]: {
          ...current,
          leadIndicators: [val.slice(0, 160), ...rest],
        },
      };
    });
  };

  const removeAction = (actionId: string) => {
    setDraftActions((prev) => prev.filter((a) => a.id !== actionId));
  };

  const handleAddAction = () => {
    const trimmed = newActionText.trim();
    if (trimmed) {
      const newItem: DailyAction = {
        id: `act-${activePillarId}-${Date.now()}`,
        pillarId: activePillarId,
        pillarName: activeCatalog.name,
        title: trimmed.slice(0, 160),
        completedToday: false,
        weeklyDone: 0,
        weeklyTarget: 4,
      };
      setDraftActions((prev) => [...prev, newItem]);
      setNewActionText('');
    }
    setShowAddAction(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (stepIndex < 2) {
      setShowAddAction(false);
      setNewActionText('');
      setStepIndex((s) => s + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Normalize non-empty lag & lead indicators before saving
    const cleanedPlans: Record<string, PillarPlan> = {};
    for (const pid of cycle.spotlightPillarIds) {
      const cat = PILLAR_CATALOG.find((p) => p.id === pid) || PILLAR_CATALOG[0];
      const p = draftPlans[pid];
      const leads = p.leadIndicators.map((l) => l.trim()).filter(Boolean);
      cleanedPlans[pid] = {
        ...p,
        lagOutcome: p.lagOutcome.trim() || cat.defaultLag,
        leadIndicators: leads.length > 0 ? leads : [cat.defaultLead],
      };
    }
    onCompleteSetup(cleanedPlans, draftActions);
  };

  return (
    <div className="w-full max-w-[420px] md:max-w-2xl mx-auto min-h-[calc(100dvh-3.5rem)] flex flex-col justify-between pb-10">
      <main className="flex-1 px-5 pt-5 flex flex-col gap-5">
        {/* Progress Header */}
        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[12px] font-medium tracking-[0.06em] text-primary uppercase">
              Step {stepIndex + 1} of 3 · {activeCatalog.name}
            </span>
            {/* Step Dots */}
            <div aria-label={`Step ${stepIndex + 1} of 3`} className="flex items-center gap-1.5">
              {[0, 1, 2].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Jump to step ${idx + 1}`}
                  onClick={() => {
                    setShowAddAction(false);
                    setStepIndex(idx);
                  }}
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    idx === stepIndex
                      ? 'w-5 bg-primary'
                      : idx < stepIndex
                        ? 'w-2.5 bg-secondary'
                        : 'w-1.5 bg-outline-variant'
                  }`}
                />
              ))}
            </div>
          </div>
          <h1 className="font-serif text-[26px] leading-[34px] font-medium tracking-[-0.01em] text-on-surface">
            Design your 12-week rhythm
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant">
            Anchor your season with one clear outcome and the weekly habits that move the needle.
          </p>
        </section>

        {/* Editorial Form Card */}
        <form
          id="setup-form"
          onSubmit={handleSubmit}
          className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 flex flex-col gap-5 shadow-sm"
        >
          {/* Field 1: Lag Indicator */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="lag-indicator"
              className="text-[16px] leading-[22px] font-semibold text-on-surface"
            >
              What does success look like at Week 12?
              <span className="block text-[11px] font-medium tracking-[0.06em] text-on-surface-variant mt-0.5 uppercase">
                Lag Indicator
              </span>
            </label>
            <textarea
              id="lag-indicator"
              rows={3}
              maxLength={300}
              value={activePlan?.lagOutcome || ''}
              onChange={(e) => updateLag(e.target.value)}
              placeholder={activeCatalog.defaultLag}
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 text-[14px] leading-[20px] text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors resize-none"
            />
            {/* Tap-to-fill Suggestion Chips */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {activeCatalog.lagSuggestions.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => updateLag(chip)}
                  className="min-h-[34px] rounded-full bg-tertiary-fixed text-on-tertiary-fixed px-3 py-1 text-[11px] font-medium tracking-[0.04em] hover:bg-primary-fixed transition-colors active:scale-95"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <hr className="border-outline-variant/60" />

          {/* Field 2: Lead Indicator */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="lead-indicator"
              className="text-[16px] leading-[22px] font-semibold text-on-surface"
            >
              Weekly Needle-Mover
              <span className="block text-[11px] font-medium tracking-[0.06em] text-on-surface-variant mt-0.5 uppercase">
                Lead Indicator
              </span>
            </label>
            <input
              id="lead-indicator"
              type="text"
              maxLength={160}
              value={activePlan?.leadIndicators[0] || ''}
              onChange={(e) => updatePrimaryLead(e.target.value)}
              placeholder={activeCatalog.defaultLead}
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 text-[14px] leading-[20px] text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
            />
            {/* Tap-to-fill Suggestion Chips */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {activeCatalog.leadSuggestions.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => updatePrimaryLead(chip)}
                  className="min-h-[34px] rounded-full bg-secondary-container text-on-secondary-container px-3 py-1 text-[11px] font-medium tracking-[0.04em] hover:bg-secondary-fixed transition-colors active:scale-95"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <hr className="border-outline-variant/60" />

          {/* Field 3: Today's Daily Checklist Actions */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[16px] leading-[22px] font-semibold text-on-surface">
                Today&apos;s Daily Checklist Actions
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {activeActions.map((act) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between gap-3 rounded-full bg-surface-container-low border border-outline-variant px-4 py-2"
                >
                  <span className="text-[14px] text-on-surface">{act.title}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${act.title}`}
                    onClick={() => removeAction(act.id)}
                    className="min-h-[32px] min-w-[32px] text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center rounded-full"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                </div>
              ))}
              {activeActions.length === 0 && (
                <p className="text-xs text-on-surface-variant py-1">
                  No daily actions added for this pillar yet. Add one below.
                </p>
              )}
            </div>

            {showAddAction ? (
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  autoFocus
                  maxLength={160}
                  value={newActionText}
                  onChange={(e) => setNewActionText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddAction();
                    }
                  }}
                  placeholder="e.g. 10-min morning stretch"
                  className="flex-1 min-h-[40px] rounded-full bg-surface-container-low border border-outline-variant px-4 py-1.5 text-[14px] text-on-surface focus:outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={handleAddAction}
                  className="min-h-[40px] rounded-full bg-secondary text-on-secondary px-4 py-1.5 text-xs font-semibold hover:bg-on-secondary-container transition-colors"
                >
                  Add
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowAddAction(true)}
                className="self-start min-h-[40px] inline-flex items-center gap-1 text-[14px] font-semibold text-primary hover:text-on-primary-fixed-variant pt-1 transition-colors"
              >
                <span>+ Add action</span>
              </button>
            )}
          </div>
        </form>

        {/* Primary & Back Actions */}
        <div className="flex items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              if (stepIndex === 0) {
                onBackToCheckIn();
              } else {
                setShowAddAction(false);
                setStepIndex((s) => s - 1);
              }
            }}
            className="min-h-[48px] px-5 py-3 rounded-full border border-outline-variant bg-surface-container-lowest text-sm font-semibold text-on-surface hover:bg-surface-container-low transition-colors shrink-0"
          >
            Back
          </button>
          <button
            type="submit"
            form="setup-form"
            className="flex-1 min-h-[48px] rounded-full bg-primary text-on-primary py-3.5 px-6 text-[14px] font-semibold tracking-[0.02em] shadow-sm hover:bg-primary-container active:scale-[0.99] transition-all duration-150 flex items-center justify-center gap-2"
          >
            <span>
              {stepIndex < 2
                ? `Next Pillar (${stepIndex + 2} of 3)`
                : 'Create My 12-Week Dashboard'}
            </span>
            <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
          </button>
        </div>
      </main>
    </div>
  );
};
