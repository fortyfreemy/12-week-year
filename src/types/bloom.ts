export type ScreenView = 'welcome' | 'checkin' | 'setup' | 'today' | 'plan' | 'progress';

export type PaceMode = 'steady' | 'gentle';

export interface PillarCatalogItem {
  id: string;
  name: string;
  shortName: string;
  category: string;
  icon: string;
  defaultLag: string;
  defaultLead: string;
  defaultExtraLead: string;
  defaultActions: string[];
  lagSuggestions: string[];
  leadSuggestions: string[];
}

export interface PillarPlan {
  pillarId: string;
  name: string;
  category: string;
  lagOutcome: string;
  leadIndicators: string[];
  consistency: number;
}

export interface DailyAction {
  id: string;
  pillarId: string;
  pillarName: string;
  title: string;
  completedToday: boolean;
  weeklyDone: number;
  weeklyTarget: number;
}

export interface BloomCycleState {
  cycleId: string;
  title: string;
  dateRangeLabel: string;
  currentWeek: number;
  paceMode: PaceMode;
  spotlightPillarIds: [string, string, string];
  weeklyScores: number[];
  pillarPlans: Record<string, PillarPlan>;
  actions: DailyAction[];
  hasCompletedOnboarding: boolean;
}

export const SPOTLIGHT_SLOT_COLORS = [
  {
    hex: '#C87D65',
    ringClass: 'text-primary',
    borderClass: 'border-primary',
    badgeBg: 'bg-primary-fixed',
    badgeText: 'text-on-primary-fixed-variant',
    dotBg: 'bg-primary',
  },
  {
    hex: '#7D9382',
    ringClass: 'text-secondary',
    borderClass: 'border-secondary',
    badgeBg: 'bg-secondary-container',
    badgeText: 'text-on-secondary-container',
    dotBg: 'bg-secondary',
  },
  {
    hex: '#E6C7BE',
    ringClass: 'text-tertiary-fixed-dim',
    borderClass: 'border-tertiary-fixed-dim',
    badgeBg: 'bg-tertiary-fixed',
    badgeText: 'text-on-tertiary-fixed-variant',
    dotBg: 'bg-tertiary',
  },
] as const;

export const PILLAR_CATALOG: PillarCatalogItem[] = [
  {
    id: 'fitness',
    name: 'Fitness Capital',
    shortName: 'Vitality',
    category: 'Wellness',
    icon: 'directions_run',
    defaultLag: 'Reach 70 kg with 60% muscle rate and steady morning energy.',
    defaultLead: '4 strength & mobility sessions per week.',
    defaultExtraLead: '2x Outdoor brisk walks (45 min)',
    defaultActions: ['30g protein breakfast', '45-min strength session'],
    lagSuggestions: [
      'Run 5km comfortably',
      'Sleep 7.5 hrs consistently',
      'Complete 36 workouts',
    ],
    leadSuggestions: [
      '3x 45-min strength',
      '10,000 daily steps',
      '2L water + whole foods',
    ],
  },
  {
    id: 'personal',
    name: 'Personal Capital',
    shortName: 'Creativity',
    category: 'Mindfulness',
    icon: 'self_improvement',
    defaultLag: 'Coaching portfolio live and protect quiet morning creative hours.',
    defaultLead: '4x Uninterrupted writing mornings (25 min)',
    defaultExtraLead: '1x Analog Sunday evening reflection',
    defaultActions: ['25-min portfolio writing'],
    lagSuggestions: [
      'Publish coaching portfolio',
      'Finish 4 personal essays',
      'Read 6 nourishing books',
    ],
    leadSuggestions: [
      '4x 25-min morning writing',
      '10 pages print reading nightly',
      'Sunday evening reflection',
    ],
  },
  {
    id: 'financial',
    name: 'Financial Capital',
    shortName: 'Stewardship',
    category: 'Stewardship',
    icon: 'savings',
    defaultLag: 'Build a $5,000 calm cushion and automate weekly savings.',
    defaultLead: '1x Friday tea & 15-minute cashflow review',
    defaultExtraLead: 'Zero impulse weekday deliveries',
    defaultActions: ['Mindful spending check-in'],
    lagSuggestions: [
      'Save $5,000 calm cushion',
      'Automate 20% savings rate',
      'Clear remaining card balance',
    ],
    leadSuggestions: [
      'Friday 15-min money tea',
      'No-spend weekday mornings',
      'Weekly transfer to vault',
    ],
  },
  {
    id: 'career',
    name: 'Career & Purpose',
    shortName: 'Vocation',
    category: 'Vocation',
    icon: 'work_outline',
    defaultLag: 'Lead one meaningful project from pitch to calm delivery.',
    defaultLead: '3x Deep-work blocks (90 min) before noon',
    defaultExtraLead: '1x Weekly mentor or peer coffee',
    defaultActions: ['90-min deep work block'],
    lagSuggestions: [
      'Ship flagship Q1 project',
      'Have 12 mentor conversations',
      'Refine leadership portfolio',
    ],
    leadSuggestions: [
      '3x 90-min deep work mornings',
      'Friday progress memo',
      'Zero meetings before 10 AM',
    ],
  },
  {
    id: 'family',
    name: 'Family',
    shortName: 'Kinship',
    category: 'Kinship',
    icon: 'family_restroom',
    defaultLag: 'Create unhurried Sunday rituals and warm screen-free dinners.',
    defaultLead: '5x Screen-free family dinners per week',
    defaultExtraLead: '1x Sunday afternoon outdoor outing',
    defaultActions: ['Phone-free dinner table'],
    lagSuggestions: [
      '12 Sunday family picnics',
      'Weekly call with parents',
      'Finish spring photo album',
    ],
    leadSuggestions: [
      '5x phone-free dinners',
      'Sunday walk together',
      '20-min bedtime reading',
    ],
  },
  {
    id: 'relationships',
    name: 'Relationships',
    shortName: 'Connection',
    category: 'Connection',
    icon: 'favorite_border',
    defaultLag: 'Deepen three close friendships through presence and thoughtful notes.',
    defaultLead: '2x Unhurried coffee walks or voice notes',
    defaultExtraLead: '1x Handwritten appreciation note weekly',
    defaultActions: ['Send one thoughtful voice note'],
    lagSuggestions: [
      'Host 3 warm dinner nights',
      'Reconnect with 6 old friends',
      'Weekly date night ritual',
    ],
    leadSuggestions: [
      '2x weekly friend check-ins',
      '1x unhurried coffee walk',
      'Write 1 gratitude note',
    ],
  },
  {
    id: 'spiritual',
    name: 'Spiritual',
    shortName: 'Mindfulness',
    category: 'Stillness',
    icon: 'spa',
    defaultLag: 'Anchor mornings in quiet breathwork and unhurried presence.',
    defaultLead: '5x Morning breath & gratitude sits (12 min)',
    defaultExtraLead: '1x Digital sabbath half-day',
    defaultActions: ['10-min morning stillness & breath'],
    lagSuggestions: [
      '60 peaceful morning sits',
      'Weekly digital sabbath',
      'Complete gratitude journal',
    ],
    leadSuggestions: [
      '12-min morning breathwork',
      '3-line evening gratitude',
      'Sunday silent nature walk',
    ],
  },
  {
    id: 'rest',
    name: 'Rest & Joy',
    shortName: 'Renewal',
    category: 'Renewal',
    icon: 'wb_sunny',
    defaultLag: 'Protect evening wind-downs so rest feels earned, soft, and guilt-free.',
    defaultLead: '4x Analog evenings after 9:00 PM',
    defaultExtraLead: '1x Creative hobby hour with zero outcome',
    defaultActions: ['Screens off by 9:30 PM'],
    lagSuggestions: [
      'Wake rested 5 days/week',
      '12 guilt-free hobby hours',
      'Take 2 restorative day trips',
    ],
    leadSuggestions: [
      'Screens off by 9:30 PM',
      '1x watercolor or garden hour',
      '20-min afternoon tea pause',
    ],
  },
];

export function createDefaultCycleState(): BloomCycleState {
  const spotlightIds: [string, string, string] = ['fitness', 'personal', 'financial'];
  const pillarPlans: Record<string, PillarPlan> = {};

  for (const id of spotlightIds) {
    const item = PILLAR_CATALOG.find((p) => p.id === id)!;
    const consistency = id === 'fitness' ? 88 : id === 'personal' ? 85 : 82;
    pillarPlans[id] = {
      pillarId: item.id,
      name: item.name,
      category: item.category,
      lagOutcome: item.defaultLag,
      leadIndicators: [item.defaultLead, item.defaultExtraLead],
      consistency,
    };
  }

  const actions: DailyAction[] = [
    {
      id: 'act-protein',
      pillarId: 'fitness',
      pillarName: 'Fitness Capital',
      title: '30g protein breakfast',
      completedToday: true,
      weeklyDone: 4,
      weeklyTarget: 7,
    },
    {
      id: 'act-strength',
      pillarId: 'fitness',
      pillarName: 'Fitness Capital',
      title: '45-min strength session',
      completedToday: false,
      weeklyDone: 3,
      weeklyTarget: 4,
    },
    {
      id: 'act-writing',
      pillarId: 'personal',
      pillarName: 'Personal Capital',
      title: '25-min portfolio writing',
      completedToday: true,
      weeklyDone: 3,
      weeklyTarget: 4,
    },
    {
      id: 'act-spending',
      pillarId: 'financial',
      pillarName: 'Financial Capital',
      title: 'Mindful spending check-in',
      completedToday: false,
      weeklyDone: 2,
      weeklyTarget: 5,
    },
  ];

  return {
    cycleId: 'cycle-01',
    title: 'Cycle 01',
    dateRangeLabel: 'Jan 1 – Mar 25 · 12 Weeks',
    currentWeek: 3,
    paceMode: 'steady',
    spotlightPillarIds: spotlightIds,
    weeklyScores: [82, 88, 86, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    pillarPlans,
    actions,
    hasCompletedOnboarding: false,
  };
}
