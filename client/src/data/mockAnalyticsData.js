export const PERFORMANCE_DIMENSIONS = [
  {
    id: "completion",
    name: "Task Completion",
    meaning: "Proportion of assigned milestone deliverables moved through review to Completed."
  },
  {
    id: "timeliness",
    name: "Timeliness",
    meaning: "Tasks delivered on or before target deadlines without holding up dependent work."
  },
  {
    id: "complexity",
    name: "Task Complexity & Effort",
    meaning: "Estimated engineering or design effort (hours & complexity tier) carried by each member."
  },
  {
    id: "quality",
    name: "Quality & Review Approval",
    meaning: "Deliverables approved during code/UI review with minimal rework or regressions."
  },
  {
    id: "consistency",
    name: "Consistency",
    meaning: "Steady daily progress across hackathon stages rather than last-minute bursts."
  },
  {
    id: "collaboration",
    name: "Collaboration & Participation",
    meaning: "Activity in task discussions, HackDrop code reviews, and unblocking teammates."
  },
  {
    id: "blockers",
    name: "Blockers & Dependencies",
    meaning: "Clear communication of blockers and dependencies resolved across team workflows."
  }
];

export const MOCK_MEMBER_ANALYTICS = {
  1: {
    reportingPeriod: "Dec 10 – Dec 18, 2025",
    missedDeadlines: 0,
    effortHoursLogged: 16.5,
    complexityMix: { high: 2, medium: 2, low: 1 },
    workTypes: [
      { label: "Architecture & Integration", pct: 45 },
      { label: "Code & Task Reviews", pct: 35 },
      { label: "Coordination & QA", pct: 20 }
    ],
    milestonesBreakdown: [
      { milestone: "Ideation & Scope Lock", completed: 2, total: 2 },
      { milestone: "System Architecture", completed: 1, total: 1 },
      { milestone: "Core Prototype Build", completed: 1, total: 1 },
      { milestone: "Integration & Pitch", completed: 0, total: 1 }
    ],
    weeklyVelocity: [
      { label: "Day 1", completed: 1, onTime: 1 },
      { label: "Day 2", completed: 2, onTime: 2 },
      { label: "Day 3", completed: 3, onTime: 3 },
      { label: "Day 4", completed: 4, onTime: 4 }
    ],
    onTimeVsLate: { onTime: 4, late: 0, active: 1 },
    evidenceItems: [
      "Approved 6 PRs/code drops across auth and dashboard modules.",
      "Coordinated DevSprint 2025 stage lock and milestone breakdown."
    ],
    collaborationActivity: "14 task discussion posts · 5 HackDrop reviews",
    reportedBlockers: "1 active blocker on staging demo video export (Task #106)",
    sampleAIInsights: [
      "Strong leadership in keeping architecture and milestone reviews unblocked.",
      "Consistent completion of integration tasks ahead of stage cutoffs.",
      "Needs follow-up to resolve the staging demo recording blocker early."
    ]
  },
  2: {
    reportingPeriod: "Dec 10 – Dec 18, 2025",
    missedDeadlines: 1,
    effortHoursLogged: 19,
    complexityMix: { high: 3, medium: 2, low: 1 },
    workTypes: [
      { label: "API & Auth Services", pct: 55 },
      { label: "Database & Prisma", pct: 30 },
      { label: "Code Sharing & Reviews", pct: 15 }
    ],
    milestonesBreakdown: [
      { milestone: "Ideation & Scope Lock", completed: 1, total: 1 },
      { milestone: "System Architecture", completed: 2, total: 2 },
      { milestone: "Core Prototype Build", completed: 1, total: 2 },
      { milestone: "Integration & Pitch", completed: 0, total: 1 }
    ],
    weeklyVelocity: [
      { label: "Day 1", completed: 1, onTime: 1 },
      { label: "Day 2", completed: 2, onTime: 2 },
      { label: "Day 3", completed: 3, onTime: 2 },
      { label: "Day 4", completed: 4, onTime: 3 }
    ],
    onTimeVsLate: { onTime: 3, late: 1, active: 2 },
    evidenceItems: [
      "Shared auth.py FastAPI endpoint snippet via HackDrop with full review thread.",
      "Delivered PostgreSQL Prisma schema and team isolation audit."
    ],
    collaborationActivity: "11 task discussion posts · 4 HackDrop snippets shared",
    reportedBlockers: "Auth token refresh edge-case required extra verification time.",
    sampleAIInsights: [
      "High technical complexity handled across authentication and database tasks.",
      "Demonstrated growth in modular API documentation and HackDrop code reviews.",
      "Needs improvement in deadline estimation for high-complexity auth edge cases."
    ]
  },
  3: {
    reportingPeriod: "Dec 10 – Dec 18, 2025",
    missedDeadlines: 0,
    effortHoursLogged: 15,
    complexityMix: { high: 1, medium: 3, low: 1 },
    workTypes: [
      { label: "React UI Components", pct: 65 },
      { label: "Responsive Styling", pct: 25 },
      { label: "Testing & QA", pct: 10 }
    ],
    milestonesBreakdown: [
      { milestone: "Ideation & Scope Lock", completed: 1, total: 1 },
      { milestone: "System Architecture", completed: 1, total: 1 },
      { milestone: "Core Prototype Build", completed: 2, total: 3 },
      { milestone: "Integration & Pitch", completed: 0, total: 0 }
    ],
    weeklyVelocity: [
      { label: "Day 1", completed: 1, onTime: 1 },
      { label: "Day 2", completed: 2, onTime: 2 },
      { label: "Day 3", completed: 3, onTime: 3 },
      { label: "Day 4", completed: 4, onTime: 4 }
    ],
    onTimeVsLate: { onTime: 4, late: 0, active: 1 },
    evidenceItems: [
      "Built responsive Dashboard grid and shared useDebounce.js hook on HackDrop.",
      "7 approved component reviews with zero mobile overflow issues."
    ],
    collaborationActivity: "9 task discussion posts · 3 HackDrop snippets",
    reportedBlockers: "None currently reported.",
    sampleAIInsights: [
      "Strong contribution to frontend development and responsive layout quality.",
      "Consistent completion of assigned UI tasks with 96% on-time rate.",
      "Balanced workload with 52% available capacity for final polish tasks."
    ]
  },
  4: {
    reportingPeriod: "Dec 10 – Dec 18, 2025",
    missedDeadlines: 0,
    effortHoursLogged: 12.5,
    complexityMix: { high: 0, medium: 3, low: 1 },
    workTypes: [
      { label: "UI/UX Systems & Cards", pct: 55 },
      { label: "Pitch Deck & Docs", pct: 35 },
      { label: "User Flow Reviews", pct: 10 }
    ],
    milestonesBreakdown: [
      { milestone: "Ideation & Scope Lock", completed: 1, total: 1 },
      { milestone: "System Architecture", completed: 1, total: 1 },
      { milestone: "Core Prototype Build", completed: 1, total: 2 },
      { milestone: "Integration & Pitch", completed: 0, total: 0 }
    ],
    weeklyVelocity: [
      { label: "Day 1", completed: 1, onTime: 1 },
      { label: "Day 2", completed: 2, onTime: 2 },
      { label: "Day 3", completed: 2, onTime: 2 },
      { label: "Day 4", completed: 3, onTime: 3 }
    ],
    onTimeVsLate: { onTime: 3, late: 0, active: 1 },
    evidenceItems: [
      "Delivered consistent dark/light theme card system and pitch slide deck.",
      "Reviewed member profile cards for contrast compliance."
    ],
    collaborationActivity: "10 task discussion posts · 6 design feedback notes",
    reportedBlockers: "Waiting on final live dashboard screenshots for pitch deck.",
    sampleAIInsights: [
      "Consistent design stewardship preserving HackTrack visual consistency.",
      "Strong cross-team communication in keeping deliverables presentation-ready.",
      "Current workload is 70%; avoid adding extra implementation tasks before freeze."
    ]
  }
};
