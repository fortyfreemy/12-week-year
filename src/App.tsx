import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AccountModal } from './components/AccountModal';
import { BottomNavBar } from './components/BottomNavBar';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LifeCircleScreen } from './components/LifeCircleScreen';
import { PlanProgressScreen } from './components/PlanProgressScreen';
import { SetupScreen } from './components/SetupScreen';
import { TodayScreen } from './components/TodayScreen';
import { TopAppBar } from './components/TopAppBar';
import { WelcomeScreen } from './components/WelcomeScreen';
import {
  addActionInFirestore,
  loadLocalCycle,
  loadUserCycleFromFirestore,
  saveLocalCycle,
  syncFullCycleToFirestore,
  updateActionCheckInFirestore,
  updatePaceInFirestore,
  updatePillarConsistencyInFirestore,
  updatePillarPlanInFirestore,
  updateWeekProgressInFirestore,
} from './lib/bloomService';
import { auth, signInWithGoogle, signOutUser } from './lib/firebase';
import {
  BloomCycleState,
  createDefaultCycleState,
  DailyAction,
  PaceMode,
  PILLAR_CATALOG,
  PillarPlan,
  ScreenView,
} from './types/bloom';

function BloomApp() {
  const [cycle, setCycle] = useState<BloomCycleState>(() => {
    return loadLocalCycle() || createDefaultCycleState();
  });

  const [currentScreen, setCurrentScreen] = useState<ScreenView>(() => {
    const saved = loadLocalCycle();
    return saved?.hasCompletedOnboarding ? 'today' : 'welcome';
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Sync local changes to localStorage
  useEffect(() => {
    saveLocalCycle(cycle);
  }, [cycle]);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) return;

      setIsSyncing(true);
      setSyncError(null);
      try {
        const remote = await loadUserCycleFromFirestore(nextUser.uid);
        if (remote) {
          setCycle(remote);
          saveLocalCycle(remote);
        } else {
          const currentLocal = loadLocalCycle() || createDefaultCycleState();
          await syncFullCycleToFirestore(
            nextUser.uid,
            nextUser.displayName || 'Bloom Member',
            currentLocal
          );
        }
      } catch (err) {
        console.error('Failed to sync cycle on sign in:', err);
        setSyncError('Cloud sync paused. Your changes remain saved locally.');
      } finally {
        setIsSyncing(false);
      }
    });

    return unsubscribe;
  }, []);

  const handleNavigate = (screen: ScreenView) => {
    setCurrentScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignIn = async () => {
    setAuthLoading(true);
    setSyncError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Sign in failed:', err);
      setSyncError('Sign-in was canceled or blocked. You can continue locally anytime.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  const handleChangeSelectedPillars = (nextIds: string[]) => {
    setCycle((prev) => {
      const padded: [string, string, string] = [
        nextIds[0] || '',
        nextIds[1] || '',
        nextIds[2] || '',
      ];
      return {
        ...prev,
        spotlightPillarIds: padded,
      };
    });
  };

  // Track exact selection array (0..3) while on Check-In screen
  const activeSelectedIds = cycle.spotlightPillarIds.filter(Boolean);

  const handleCompleteSetup = (
    updatedPlans: Record<string, PillarPlan>,
    updatedActions: DailyAction[]
  ) => {
    const nextState: BloomCycleState = {
      ...cycle,
      pillarPlans: updatedPlans,
      actions: updatedActions,
      hasCompletedOnboarding: true,
    };
    setCycle(nextState);
    setCurrentScreen('today');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (authReady && user) {
      setIsSyncing(true);
      void syncFullCycleToFirestore(
        user.uid,
        user.displayName || 'Bloom Member',
        nextState
      )
        .catch((err) => {
          console.error('Sync setup error:', err);
        })
        .finally(() => setIsSyncing(false));
    }
  };

  const handleTogglePace = (nextPace: PaceMode) => {
    setCycle((prev) => ({ ...prev, paceMode: nextPace }));
    if (authReady && user) {
      void updatePaceInFirestore(user.uid, cycle.cycleId, nextPace).catch((err) =>
        console.error('Sync pace error:', err)
      );
    }
  };

  const handleToggleAction = (actionId: string) => {
    let updatedAction: DailyAction | null = null;
    let updatedPlan: PillarPlan | null = null;
    let nextWeeklyScores: number[] | null = null;

    setCycle((prev) => {
      const nextActions = prev.actions.map((act) => {
        if (act.id !== actionId) return act;
        const nextChecked = !act.completedToday;
        const nextWeeklyDone = Math.max(
          0,
          Math.min(14, act.weeklyDone + (nextChecked ? 1 : -1))
        );
        updatedAction = {
          ...act,
          completedToday: nextChecked,
          weeklyDone: nextWeeklyDone,
        };
        return updatedAction;
      });

      const nextPlans = { ...prev.pillarPlans };
      if (updatedAction) {
        const pid = (updatedAction as DailyAction).pillarId;
        const existingPlan = nextPlans[pid];
        if (existingPlan) {
          const delta = (updatedAction as DailyAction).completedToday ? 3 : -3;
          const nextConsistency = Math.max(40, Math.min(100, existingPlan.consistency + delta));
          updatedPlan = {
            ...existingPlan,
            consistency: nextConsistency,
          };
          nextPlans[pid] = updatedPlan;
        }
      }

      const avgConsistency = Math.round(
        prev.spotlightPillarIds.reduce(
          (sum, id) => sum + (nextPlans[id]?.consistency ?? 85),
          0
        ) / 3
      );
      nextWeeklyScores = [...prev.weeklyScores];
      nextWeeklyScores[Math.max(0, prev.currentWeek - 1)] = avgConsistency;

      return {
        ...prev,
        actions: nextActions,
        pillarPlans: nextPlans,
        weeklyScores: nextWeeklyScores,
      };
    });

    if (authReady && user && updatedAction) {
      const act = updatedAction as DailyAction;
      void updateActionCheckInFirestore(
        user.uid,
        cycle.cycleId,
        act.id,
        act.completedToday,
        act.weeklyDone
      ).catch((err) => console.error('Action sync error:', err));

      if (updatedPlan) {
        const plan = updatedPlan as PillarPlan;
        void updatePillarConsistencyInFirestore(
          user.uid,
          cycle.cycleId,
          plan.pillarId,
          plan.consistency
        ).catch((err) => console.error('Pillar consistency sync error:', err));
      }
      if (nextWeeklyScores) {
        void updateWeekProgressInFirestore(
          user.uid,
          cycle.cycleId,
          cycle.currentWeek,
          nextWeeklyScores
        ).catch((err) => console.error('Week progress sync error:', err));
      }
    }
  };

  const handleAddAction = (pillarId: string, title: string) => {
    const catalog = PILLAR_CATALOG.find((p) => p.id === pillarId);
    const plan = cycle.pillarPlans[pillarId];
    const newAction: DailyAction = {
      id: `act-${pillarId}-${Date.now()}`,
      pillarId,
      pillarName: plan?.name || catalog?.name || 'Spotlight Pillar',
      title: title.slice(0, 160),
      completedToday: false,
      weeklyDone: 0,
      weeklyTarget: 4,
    };

    setCycle((prev) => ({
      ...prev,
      actions: [...prev.actions, newAction],
    }));

    if (authReady && user) {
      void addActionInFirestore(user.uid, cycle.cycleId, newAction).catch((err) =>
        console.error('Add action sync error:', err)
      );
    }
  };

  const handleUpdatePillarPlan = (plan: PillarPlan) => {
    setCycle((prev) => ({
      ...prev,
      pillarPlans: {
        ...prev.pillarPlans,
        [plan.pillarId]: plan,
      },
    }));

    if (authReady && user) {
      void updatePillarPlanInFirestore(user.uid, cycle.cycleId, plan).catch((err) =>
        console.error('Update pillar sync error:', err)
      );
    }
  };

  const handleUpdateWeekScore = (
    weekIndex: number,
    score: number,
    setAsCurrent = false
  ) => {
    const clampedScore = Math.max(0, Math.min(100, Math.round(score)));
    const nextWeek = setAsCurrent
      ? Math.max(1, Math.min(12, weekIndex + 1))
      : cycle.currentWeek;

    setCycle((prev) => {
      const nextScores = [...prev.weeklyScores];
      nextScores[weekIndex] = clampedScore;
      return {
        ...prev,
        currentWeek: nextWeek,
        weeklyScores: nextScores,
      };
    });

    const updatedScores = [...cycle.weeklyScores];
    updatedScores[weekIndex] = clampedScore;

    if (authReady && user) {
      void updateWeekProgressInFirestore(
        user.uid,
        cycle.cycleId,
        nextWeek,
        updatedScores
      ).catch((err) => console.error('Update week sync error:', err));
    }
  };

  const handleResetSample = () => {
    const fresh = createDefaultCycleState();
    fresh.hasCompletedOnboarding = true;
    setCycle(fresh);
    setCurrentScreen('today');
    if (authReady && user) {
      void syncFullCycleToFirestore(
        user.uid,
        user.displayName || 'Bloom Member',
        fresh
      ).catch((err) => console.error('Reset sync error:', err));
    }
  };

  const showTopBar = currentScreen !== 'welcome';
  const showBottomNav =
    currentScreen === 'today' ||
    currentScreen === 'plan' ||
    currentScreen === 'progress';

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col">
      {showTopBar && (
        <TopAppBar
          currentScreen={currentScreen}
          onNavigate={handleNavigate}
          onOpenAccount={() => setAccountModalOpen(true)}
          user={user}
          hasCompletedOnboarding={cycle.hasCompletedOnboarding}
        />
      )}

      {syncError && (
        <div className="max-w-4xl mx-auto px-5 pt-2 w-full">
          <div className="rounded-xl bg-error-container/70 text-on-error-container px-4 py-2 text-xs flex items-center justify-between gap-2">
            <span>{syncError}</span>
            <button
              type="button"
              onClick={() => setSyncError(null)}
              className="font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {currentScreen === 'welcome' && (
        <WelcomeScreen
          cycle={cycle}
          onBeginCheckIn={() => handleNavigate('checkin')}
          onGoToDashboard={() => handleNavigate('today')}
          onOpenAccount={() => setAccountModalOpen(true)}
          isSignedIn={Boolean(user)}
        />
      )}

      {currentScreen === 'checkin' && (
        <LifeCircleScreen
          selectedIds={activeSelectedIds}
          onChangeSelectedIds={handleChangeSelectedPillars}
          onContinue={() => handleNavigate('setup')}
        />
      )}

      {currentScreen === 'setup' && (
        <SetupScreen
          cycle={{
            ...cycle,
            spotlightPillarIds:
              activeSelectedIds.length === 3
                ? [activeSelectedIds[0], activeSelectedIds[1], activeSelectedIds[2]]
                : ['fitness', 'personal', 'financial'],
          }}
          onCompleteSetup={handleCompleteSetup}
          onBackToCheckIn={() => handleNavigate('checkin')}
        />
      )}

      {currentScreen === 'today' && (
        <TodayScreen
          cycle={cycle}
          onTogglePace={handleTogglePace}
          onToggleAction={handleToggleAction}
          onAddAction={handleAddAction}
          onNavigateToPlan={() => handleNavigate('plan')}
        />
      )}

      {(currentScreen === 'plan' || currentScreen === 'progress') && (
        <PlanProgressScreen
          cycle={cycle}
          activeTab={currentScreen}
          onSwitchTab={(tab) => handleNavigate(tab)}
          onToggleAction={handleToggleAction}
          onUpdatePillarPlan={handleUpdatePillarPlan}
          onUpdateWeekScore={handleUpdateWeekScore}
          onEditSetup={() => handleNavigate('checkin')}
        />
      )}

      {showBottomNav && (
        <BottomNavBar currentScreen={currentScreen} onNavigate={handleNavigate} />
      )}

      <AccountModal
        isOpen={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        user={user}
        authLoading={authLoading}
        isSyncing={isSyncing}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onNavigate={handleNavigate}
        onResetSample={handleResetSample}
        cycleTitle={cycle.title}
        currentWeek={cycle.currentWeek}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BloomApp />
    </ErrorBoundary>
  );
}
