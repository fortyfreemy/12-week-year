# 12-Week Bloom Security Specification

## Data Invariants
1. A `UserProfile` document at `/users/{userId}` can only be read, created, or updated by the verified authenticated user whose `request.auth.uid == userId` and `uid == request.auth.uid`.
2. A `BloomCycle` document at `/users/{userId}/cycles/{cycleId}` can only exist under an existing `UserProfile`, must have `ownerId == userId == request.auth.uid`, and must contain exactly 3 `spotlightPillarIds` and 12 `weeklyScores` bounded `[0, 100]`.
3. A `PillarPlan` document at `/users/{userId}/cycles/{cycleId}/pillars/{pillarId}` requires the parent `BloomCycle` to belong to `request.auth.uid` (`getAfter`), `pillarId` matching the document path ID, `leadIndicators` bounded `[1, 6]`, and `lagOutcome` bounded `[1, 300]`.
4. A `DailyAction` document at `/users/{userId}/cycles/{cycleId}/actions/{actionId}` requires the parent `BloomCycle` to belong to `request.auth.uid` (`getAfter`), `weeklyDone` bounded `[0, 14]`, and `weeklyTarget` bounded `[1, 14]`.
5. No PII (`email`, `phone`, `address`) is stored in Firestore documents.
6. All `createdAt` and `updatedAt` timestamps must equal `request.time`, and `ownerId`/`uid`/`createdAt` are immutable after creation.

## Dirty Dozen Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Cross-user profile read**: User B attempts `get(/users/userA)`.
2. **Unverified email write**: Authenticated user with `email_verified: false` attempts to create `/users/userA`.
3. **UID spoofing on create**: User A creates `/users/userA` with `{ uid: "userB", ... }`.
4. **Shadow field injection**: User A creates `/users/userA/cycles/c1` with extra `{ isAdmin: true }`.
5. **Invalid paceMode enum**: User A updates `paceMode` to `"turbo"`.
6. **Spotlight pillar overflow**: User A creates a cycle with 4 `spotlightPillarIds` instead of 3.
7. **ID poisoning**: User A creates `/users/userA/cycles/../../admin` or 200-char cycle ID.
8. **Backdated timestamp**: User A creates a cycle with `createdAt` set to a client-chosen past timestamp (`!= request.time`).
9. **Immutable ownerId mutation**: User A updates `ownerId` on an existing cycle to `"userB"`.
10. **Unbounded string payload**: User A writes a 5,000-character `lagOutcome` on a `PillarPlan`.
11. **Out-of-range consistency**: User A updates `consistency` to `150` on a `PillarPlan`.
12. **Blanket collection list**: User B attempts `list` on `/users/userA/cycles`.
