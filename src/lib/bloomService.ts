import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BloomCycleState,
  DailyAction,
  PaceMode,
  PILLAR_CATALOG,
  PillarPlan,
} from '../types/bloom';
import { db, handleFirestoreError, OperationType } from './firebase';

const LOCAL_STORAGE_KEY = 'bloom_12_week_cycle_v1';

export function loadLocalCycle(): BloomCycleState | null {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BloomCycleState;
    if (!parsed || !Array.isArray(parsed.spotlightPillarIds) || parsed.spotlightPillarIds.length !== 3) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveLocalCycle(state: BloomCycleState): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues in private browsing
  }
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64);
  return cleaned.length > 0 ? cleaned : 'item';
}

function clampText(text: string, maxLen: number, fallback: string): string {
  const trimmed = text.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

function clampInt(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, Math.round(val)));
}

export async function loadUserCycleFromFirestore(
  uid: string
): Promise<BloomCycleState | null> {
  const userPath = `users/${uid}`;
  let activeCycleId = 'cycle-01';

  try {
    const userSnap = await getDoc(doc(db, 'users', uid));
    if (!userSnap.exists()) {
      return null;
    }
    const userData = userSnap.data();
    if (typeof userData.activeCycleId === 'string' && userData.activeCycleId.length > 0) {
      activeCycleId = sanitizeId(userData.activeCycleId);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  const cyclePath = `users/${uid}/cycles/${activeCycleId}`;
  let cycleData: Record<string, unknown> | null = null;
  try {
    const cycleSnap = await getDoc(doc(db, 'users', uid, 'cycles', activeCycleId));
    if (!cycleSnap.exists()) {
      return null;
    }
    cycleData = cycleSnap.data();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, cyclePath);
  }

  const pillarsPath = `users/${uid}/cycles/${activeCycleId}/pillars`;
  const pillarPlans: Record<string, PillarPlan> = {};
  try {
    const pillarsQ = query(
      collection(db, 'users', uid, 'cycles', activeCycleId, 'pillars'),
      where('ownerId', '==', uid),
      limit(10)
    );
    const pillarsSnap = await getDocs(pillarsQ);
    pillarsSnap.forEach((docSnap) => {
      const d = docSnap.data();
      const pid = String(d.pillarId || docSnap.id);
      pillarPlans[pid] = {
        pillarId: pid,
        name: String(d.name || 'Pillar'),
        category: String(d.category || 'Focus'),
        lagOutcome: String(d.lagOutcome || ''),
        leadIndicators: Array.isArray(d.leadIndicators) ? d.leadIndicators.map(String) : [],
        consistency: typeof d.consistency === 'number' ? d.consistency : 85,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, pillarsPath);
  }

  const actionsPath = `users/${uid}/cycles/${activeCycleId}/actions`;
  const actions: DailyAction[] = [];
  try {
    const actionsQ = query(
      collection(db, 'users', uid, 'cycles', activeCycleId, 'actions'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const actionsSnap = await getDocs(actionsQ);
    actionsSnap.forEach((docSnap) => {
      const d = docSnap.data();
      actions.push({
        id: docSnap.id,
        pillarId: String(d.pillarId || 'fitness'),
        pillarName: String(d.pillarName || 'Fitness Capital'),
        title: String(d.title || ''),
        completedToday: Boolean(d.completedToday),
        weeklyDone: typeof d.weeklyDone === 'number' ? d.weeklyDone : 0,
        weeklyTarget: typeof d.weeklyTarget === 'number' ? d.weeklyTarget : 4,
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, actionsPath);
  }

  const rawIds = Array.isArray(cycleData?.spotlightPillarIds)
    ? cycleData.spotlightPillarIds.map(String)
    : ['fitness', 'personal', 'financial'];
  const spotlightIds: [string, string, string] = [
    rawIds[0] || 'fitness',
    rawIds[1] || 'personal',
    rawIds[2] || 'financial',
  ];

  for (const pid of spotlightIds) {
    if (!pillarPlans[pid]) {
      const cat = PILLAR_CATALOG.find((p) => p.id === pid) || PILLAR_CATALOG[0];
      pillarPlans[pid] = {
        pillarId: pid,
        name: cat.name,
        category: cat.category,
        lagOutcome: cat.defaultLag,
        leadIndicators: [cat.defaultLead],
        consistency: 85,
      };
    }
  }

  const rawScores = Array.isArray(cycleData?.weeklyScores)
    ? cycleData.weeklyScores.map((v) => clampInt(Number(v), 0, 100))
    : [82, 88, 86, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  while (rawScores.length < 12) rawScores.push(0);

  return {
    cycleId: activeCycleId,
    title: String(cycleData?.title || 'Cycle 01'),
    dateRangeLabel: String(cycleData?.dateRangeLabel || 'Jan 1 – Mar 25 · 12 Weeks'),
    currentWeek: clampInt(Number(cycleData?.currentWeek || 3), 1, 12),
    paceMode: cycleData?.paceMode === 'gentle' ? 'gentle' : 'steady',
    spotlightPillarIds: spotlightIds,
    weeklyScores: rawScores.slice(0, 12),
    pillarPlans,
    actions,
    hasCompletedOnboarding: true,
  };
}

export async function syncFullCycleToFirestore(
  uid: string,
  displayName: string,
  state: BloomCycleState
): Promise<void> {
  const cycleId = sanitizeId(state.cycleId || 'cycle-01');
  const userRef = doc(db, 'users', uid);
  const cycleRef = doc(db, 'users', uid, 'cycles', cycleId);

  const batch = writeBatch(db);
  let userExists = false;
  let cycleExists = false;

  try {
    const [uSnap, cSnap] = await Promise.all([getDoc(userRef), getDoc(cycleRef)]);
    userExists = uSnap.exists();
    cycleExists = cSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}/cycles/${cycleId}`);
  }

  if (!userExists) {
    batch.set(userRef, {
      uid,
      displayName: clampText(displayName, 120, 'Bloom Member'),
      activeCycleId: cycleId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.update(userRef, {
      displayName: clampText(displayName, 120, 'Bloom Member'),
      activeCycleId: cycleId,
      updatedAt: serverTimestamp(),
    });
  }

  const normalizedScores = [...state.weeklyScores.slice(0, 12)];
  while (normalizedScores.length < 12) normalizedScores.push(0);

  const spotlightIds = [
    sanitizeId(state.spotlightPillarIds[0]),
    sanitizeId(state.spotlightPillarIds[1]),
    sanitizeId(state.spotlightPillarIds[2]),
  ];

  if (!cycleExists) {
    batch.set(cycleRef, {
      ownerId: uid,
      title: clampText(state.title, 80, 'Cycle 01'),
      dateRangeLabel: clampText(state.dateRangeLabel, 60, 'Jan 1 – Mar 25 · 12 Weeks'),
      currentWeek: clampInt(state.currentWeek, 1, 12),
      paceMode: state.paceMode === 'gentle' ? 'gentle' : 'steady',
      spotlightPillarIds: spotlightIds,
      weeklyScores: normalizedScores.map((s) => clampInt(s, 0, 100)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.update(cycleRef, {
      title: clampText(state.title, 80, 'Cycle 01'),
      dateRangeLabel: clampText(state.dateRangeLabel, 60, 'Jan 1 – Mar 25 · 12 Weeks'),
      currentWeek: clampInt(state.currentWeek, 1, 12),
      paceMode: state.paceMode === 'gentle' ? 'gentle' : 'steady',
      spotlightPillarIds: spotlightIds,
      weeklyScores: normalizedScores.map((s) => clampInt(s, 0, 100)),
      updatedAt: serverTimestamp(),
    });
  }

  // Delete obsolete pillar docs if the user changed spotlight pillars
  try {
    const existingPillarsSnap = await getDocs(
      query(collection(db, 'users', uid, 'cycles', cycleId, 'pillars'), where('ownerId', '==', uid), limit(10))
    );
    existingPillarsSnap.forEach((docSnap) => {
      if (!spotlightIds.includes(docSnap.id)) {
        batch.delete(docSnap.ref);
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/cycles/${cycleId}/pillars`);
  }

  for (const pid of spotlightIds) {
    const plan = state.pillarPlans[pid];
    if (!plan) continue;
    const pRef = doc(db, 'users', uid, 'cycles', cycleId, 'pillars', pid);
    const leads = plan.leadIndicators
      .map((l) => clampText(l, 160, ''))
      .filter(Boolean)
      .slice(0, 6);
    if (leads.length === 0) leads.push('Weekly focus session');

    batch.set(pRef, {
      ownerId: uid,
      pillarId: pid,
      name: clampText(plan.name, 60, 'Spotlight Pillar'),
      category: clampText(plan.category, 40, 'Focus'),
      lagOutcome: clampText(plan.lagOutcome, 300, 'Build steady 12-week momentum.'),
      leadIndicators: leads,
      consistency: clampInt(plan.consistency, 0, 100),
      updatedAt: serverTimestamp(),
    });
  }

  // Sync actions: remove missing, upsert current
  const currentActionIds = new Set(state.actions.map((a) => sanitizeId(a.id)));
  const existingActionIds = new Set<string>();
  try {
    const existingActionsSnap = await getDocs(
      query(collection(db, 'users', uid, 'cycles', cycleId, 'actions'), where('ownerId', '==', uid), limit(50))
    );
    existingActionsSnap.forEach((docSnap) => {
      existingActionIds.add(docSnap.id);
      if (!currentActionIds.has(docSnap.id)) {
        batch.delete(docSnap.ref);
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/cycles/${cycleId}/actions`);
  }

  for (const action of state.actions.slice(0, 30)) {
    const aid = sanitizeId(action.id);
    const aRef = doc(db, 'users', uid, 'cycles', cycleId, 'actions', aid);
    if (existingActionIds.has(aid)) {
      batch.update(aRef, {
        title: clampText(action.title, 160, 'Daily action'),
        weeklyTarget: clampInt(action.weeklyTarget, 1, 14),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(aRef, {
        ownerId: uid,
        pillarId: sanitizeId(action.pillarId),
        pillarName: clampText(action.pillarName, 60, 'Focus'),
        title: clampText(action.title, 160, 'Daily action'),
        completedToday: Boolean(action.completedToday),
        weeklyDone: clampInt(action.weeklyDone, 0, 14),
        weeklyTarget: clampInt(action.weeklyTarget, 1, 14),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/cycles/${cycleId}`);
  }
}

export async function updatePaceInFirestore(
  uid: string,
  cycleId: string,
  paceMode: PaceMode
): Promise<void> {
  const path = `users/${uid}/cycles/${sanitizeId(cycleId)}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'cycles', sanitizeId(cycleId)), {
      paceMode,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateActionCheckInFirestore(
  uid: string,
  cycleId: string,
  actionId: string,
  completedToday: boolean,
  weeklyDone: number
): Promise<void> {
  const cid = sanitizeId(cycleId);
  const aid = sanitizeId(actionId);
  const path = `users/${uid}/cycles/${cid}/actions/${aid}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'cycles', cid, 'actions', aid), {
      completedToday,
      weeklyDone: clampInt(weeklyDone, 0, 14),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function addActionInFirestore(
  uid: string,
  cycleId: string,
  action: DailyAction
): Promise<void> {
  const cid = sanitizeId(cycleId);
  const aid = sanitizeId(action.id);
  const path = `users/${uid}/cycles/${cid}/actions/${aid}`;
  const batch = writeBatch(db);
  batch.set(doc(db, 'users', uid, 'cycles', cid, 'actions', aid), {
    ownerId: uid,
    pillarId: sanitizeId(action.pillarId),
    pillarName: clampText(action.pillarName, 60, 'Focus'),
    title: clampText(action.title, 160, 'Daily action'),
    completedToday: Boolean(action.completedToday),
    weeklyDone: clampInt(action.weeklyDone, 0, 14),
    weeklyTarget: clampInt(action.weeklyTarget, 1, 14),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteActionInFirestore(
  uid: string,
  cycleId: string,
  actionId: string
): Promise<void> {
  const cid = sanitizeId(cycleId);
  const aid = sanitizeId(actionId);
  const path = `users/${uid}/cycles/${cid}/actions/${aid}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'cycles', cid, 'actions', aid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updatePillarPlanInFirestore(
  uid: string,
  cycleId: string,
  plan: PillarPlan
): Promise<void> {
  const cid = sanitizeId(cycleId);
  const pid = sanitizeId(plan.pillarId);
  const path = `users/${uid}/cycles/${cid}/pillars/${pid}`;
  const leads = plan.leadIndicators
    .map((l) => clampText(l, 160, ''))
    .filter(Boolean)
    .slice(0, 6);
  if (leads.length === 0) leads.push('Weekly focus session');
  try {
    await updateDoc(doc(db, 'users', uid, 'cycles', cid, 'pillars', pid), {
      lagOutcome: clampText(plan.lagOutcome, 300, 'Build steady 12-week momentum.'),
      leadIndicators: leads,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updatePillarConsistencyInFirestore(
  uid: string,
  cycleId: string,
  pillarId: string,
  consistency: number
): Promise<void> {
  const cid = sanitizeId(cycleId);
  const pid = sanitizeId(pillarId);
  const path = `users/${uid}/cycles/${cid}/pillars/${pid}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'cycles', cid, 'pillars', pid), {
      consistency: clampInt(consistency, 0, 100),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateWeekProgressInFirestore(
  uid: string,
  cycleId: string,
  currentWeek: number,
  weeklyScores: number[]
): Promise<void> {
  const cid = sanitizeId(cycleId);
  const path = `users/${uid}/cycles/${cid}`;
  const normalized = [...weeklyScores.slice(0, 12)];
  while (normalized.length < 12) normalized.push(0);
  try {
    await updateDoc(doc(db, 'users', uid, 'cycles', cid), {
      currentWeek: clampInt(currentWeek, 1, 12),
      weeklyScores: normalized.map((s) => clampInt(s, 0, 100)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
