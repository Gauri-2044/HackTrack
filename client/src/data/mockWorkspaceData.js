export const MOCK_TEAM = {
  id: "team-techbinder",
  teamName: "TechBinder",
  tagline: "Shipping developer-first hackathon builds with clarity and speed.",
  activeRolePreview: "Team Lead"
};

export const MOCK_MEMBERS = [
  {
    id: 1,
    userName: "Alex Chen",
    email: "alex@techbinder.dev",
    role: "Team Lead",
    onlineStatus: "online",
    skills: ["React", "Node.js", "API Development", "System Design", "Testing"],
    experience: "Led 4 hackathon teams; built production REST APIs and React dashboards.",
    currentWorkload: 62,
    availableCapacity: 38,
    previousPerformance: "95% on-time across 14 tasks; strong architecture reviews",
    assignedCount: 5,
    completedCount: 4,
    inProgressCount: 1,
    overdueCount: 0,
    onTimeRate: 95,
    approvedReviews: 6
  },
  {
    id: 2,
    userName: "Samira Patel",
    email: "samira@techbinder.dev",
    role: "Backend Developer",
    onlineStatus: "online",
    skills: ["Python", "Node.js", "API Development", "Database Design", "Testing"],
    experience: "Built FastAPI auth microservices, JWT flows, and PostgreSQL schemas.",
    currentWorkload: 55,
    availableCapacity: 45,
    previousPerformance: "92% on-time across 12 tasks; zero security regressions",
    assignedCount: 6,
    completedCount: 4,
    inProgressCount: 1,
    overdueCount: 1,
    onTimeRate: 88,
    approvedReviews: 5
  },
  {
    id: 3,
    userName: "Rahul Sharma",
    email: "rahul@techbinder.dev",
    role: "Frontend Developer",
    onlineStatus: "online",
    skills: ["React", "UI/UX", "TypeScript", "API Development", "Testing"],
    experience: "Built interactive Kanban boards, responsive design systems, and state hooks.",
    currentWorkload: 48,
    availableCapacity: 52,
    previousPerformance: "96% on-time across 11 UI tasks; high review approval rate",
    assignedCount: 5,
    completedCount: 4,
    inProgressCount: 1,
    overdueCount: 0,
    onTimeRate: 96,
    approvedReviews: 7
  },
  {
    id: 4,
    userName: "Maya Rivera",
    email: "maya@techbinder.dev",
    role: "UI/UX Designer",
    onlineStatus: "away",
    skills: ["UI/UX", "React", "Communication", "Team Collaboration", "Problem Solving"],
    experience: "Designed accessible dark/light workflows, pitch decks, and component specs.",
    currentWorkload: 70,
    availableCapacity: 30,
    previousPerformance: "90% on-time across 10 design & documentation tasks",
    assignedCount: 4,
    completedCount: 3,
    inProgressCount: 0,
    overdueCount: 0,
    onTimeRate: 90,
    approvedReviews: 4
  }
];

export const MOCK_PROJECTS = [
  {
    id: "1",
    hackathonName: "DevSprint 2025",
    projectName: "HackTrack Execution Suite",
    platform: "MLH",
    theme: "Developer Productivity & Team Collaboration",
    status: "active",
    progressPercent: 68,
    startDate: "2025-12-10",
    endDate: "2025-12-18",
    submissionDeadline: "Dec 18, 2025 · 11:59 PM",
    description: "Unified hackathon workspace combining planning, smart assignment, code sharing, and growth analytics.",
    judgingCriteria: [
      "Technical Execution & Architecture (35%)",
      "Developer UX & Accessibility (25%)",
      "Real-World Team Impact (25%)",
      "Demo & Documentation Clarity (15%)"
    ],
    stages: [
      { id: "st-1", stageName: "Ideation & Scope Lock", status: "done", deadline: "Dec 11, 2025" },
      { id: "st-2", stageName: "System Architecture & API Spec", status: "done", deadline: "Dec 13, 2025" },
      { id: "st-3", stageName: "Core Prototype Build", status: "live", deadline: "Dec 16, 2025" },
      { id: "st-4", stageName: "Integration, Testing & Pitch", status: "upcoming", deadline: "Dec 18, 2025" }
    ],
    resources: [
      {
        id: "res-1",
        githubLink: "https://github.com/techbinders/hacktrack-sprint",
        pptLink: "https://slides.google.com/devsprint-pitch-deck",
        videoLink: "https://youtube.com/watch?v=hacktrack-demo",
        submissionLink: "https://devpost.com/software/hacktrack"
      }
    ]
  },
  {
    id: "2",
    hackathonName: "ETHGlobal London 2026",
    projectName: "VeriSkill Proof Ledger",
    platform: "ETHGlobal",
    theme: "Verifiable Developer Credentials",
    status: "active",
    progressPercent: 42,
    startDate: "2026-01-12",
    endDate: "2026-01-19",
    submissionDeadline: "Jan 19, 2026 · 6:00 PM",
    description: "Evidence-backed skill verification pipeline connecting project milestones to mentor attestations.",
    judgingCriteria: [
      "Innovation & Evidence Model (40%)",
      "Frontend Clarity (30%)",
      "Security & Reliability (30%)"
    ],
    stages: [
      { id: "st-21", stageName: "Problem Framing", status: "done", deadline: "Jan 13, 2026" },
      { id: "st-22", stageName: "Evidence UI & Contracts", status: "live", deadline: "Jan 16, 2026" },
      { id: "st-23", stageName: "Final Demo Video", status: "upcoming", deadline: "Jan 19, 2026" }
    ],
    resources: []
  }
];

export const MOCK_TASKS = [
  {
    id: "task-101",
    hackathonId: "1",
    projectName: "HackTrack Execution Suite",
    milestoneId: "st-3",
    milestoneName: "Core Prototype Build",
    title: "Implement Auth API Integration",
    description: "Connect frontend login/register workflows with token validation and clean error handling.",
    objective: "Ensure reliable session initialization and clear validation feedback across auth screens.",
    instructions: [
      "Review the shared auth.py endpoint contract in HackDrop.",
      "Wire form validation states cleanly before sending requests.",
      "Verify expired token fallback redirects safely back to /login."
    ],
    expectedDeliverables: "Working auth service integration and error boundary states.",
    acceptanceCriteria: "Invalid inputs show inline messages; valid sign-in navigates to /dashboard.",
    requiredSkills: ["React", "API Development", "Testing"],
    estimatedEffort: "4h",
    priority: "high",
    startDate: "2025-12-14",
    deadline: "2025-12-17",
    dueLabel: "Due today",
    status: "in-progress",
    assignedToId: 2,
    assignedToName: "Samira Patel",
    linkedSnippetId: "snip-auth-api",
    complexity: "High"
  },
  {
    id: "task-102",
    hackathonId: "1",
    projectName: "HackTrack Execution Suite",
    milestoneId: "st-3",
    milestoneName: "Core Prototype Build",
    title: "Setup Dashboard Layout Grid",
    description: "Build responsive 4-column stats grid and split hackathon/tasks cards matching HackTrack dark theme.",
    objective: "Deliver consistent spacing across desktop, tablet, and mobile viewports.",
    instructions: [
      "Use CSS Grid with breakpoints at 1024px and 768px.",
      "Validate both dark and light theme CSS custom properties.",
      "Confirm bottom curved navbar does not overlap footer cards."
    ],
    expectedDeliverables: "Responsive Dashboard layout stylesheet and card components.",
    acceptanceCriteria: "Zero horizontal overflow at 360px, 768px, and 1440px.",
    requiredSkills: ["React", "UI/UX"],
    estimatedEffort: "3h",
    priority: "medium",
    startDate: "2025-12-13",
    deadline: "2025-12-18",
    dueLabel: "Due tomorrow",
    status: "in-review",
    assignedToId: 3,
    assignedToName: "Rahul Sharma",
    linkedSnippetId: "snip-use-debounce",
    complexity: "Medium"
  },
  {
    id: "task-103",
    hackathonId: "1",
    projectName: "HackTrack Execution Suite",
    milestoneId: "st-4",
    milestoneName: "Integration, Testing & Pitch",
    title: "Integrate Toast & Notification Filters",
    description: "Unify notification center category filters for Task, HackDrop, AI Plan, and Announcement events.",
    objective: "Keep team members informed of task deadlines, reviews, and snippet drops.",
    instructions: [
      "Add category pills and unread counters.",
      "Support click-to-navigate links to matching tasks or HackDrop snippets.",
      "Persist read/unread state cleanly in frontend state."
    ],
    expectedDeliverables: "Interactive Notification Center UI with category filtering.",
    acceptanceCriteria: "All categories filter accurately and Mark All as Read updates navbar badges.",
    requiredSkills: ["React", "Communication", "Testing"],
    estimatedEffort: "2.5h",
    priority: "medium",
    startDate: "2025-12-15",
    deadline: "2025-12-18",
    dueLabel: "Due in 2 days",
    status: "todo",
    assignedToId: 1,
    assignedToName: "Alex Chen",
    complexity: "Medium"
  },
  {
    id: "task-104",
    hackathonId: "1",
    projectName: "HackTrack Execution Suite",
    milestoneId: "st-3",
    milestoneName: "Core Prototype Build",
    title: "Design Member Profile & Growth Cards",
    description: "Create accessible card layouts for skill evidence, status badges, and report export views.",
    objective: "Visualize student skill growth without opaque scoring.",
    instructions: [
      "Define distinct visual badges for Practiced, Demonstrated, Improved, and Mentor Verified.",
      "Prepare clean print layout styles for mentor review."
    ],
    expectedDeliverables: "Figma/CSS component specs and printable card grid.",
    acceptanceCriteria: "All 4 skill statuses are distinguishable with clear evidence links.",
    requiredSkills: ["UI/UX", "React", "Communication"],
    estimatedEffort: "3.5h",
    priority: "low",
    startDate: "2025-12-14",
    deadline: "2025-12-19",
    dueLabel: "Due in 3 days",
    status: "todo",
    assignedToId: 4,
    assignedToName: "Maya Rivera",
    complexity: "Medium"
  },
  {
    id: "task-105",
    hackathonId: "1",
    projectName: "HackTrack Execution Suite",
    milestoneId: "st-2",
    milestoneName: "System Architecture & API Spec",
    title: "Configure PostgreSQL Prisma Schema & Seed Plan",
    description: "Document core relational entities for teams, hackathons, stages, and task assignments.",
    objective: "Ensure database schema aligns with frontend DTO contracts.",
    instructions: [
      "Audit foreign key constraints across team, hackathon, and task entities.",
      "Share sample query snippet via HackDrop."
    ],
    expectedDeliverables: "Validated schema documentation and seed structure.",
    acceptanceCriteria: "Team isolation constraints documented and reviewed.",
    requiredSkills: ["Database Design", "Node.js", "Python"],
    estimatedEffort: "3h",
    priority: "high",
    startDate: "2025-12-11",
    deadline: "2025-12-13",
    dueLabel: "Completed Dec 13",
    status: "completed",
    assignedToId: 2,
    assignedToName: "Samira Patel",
    complexity: "High"
  },
  {
    id: "task-106",
    hackathonId: "1",
    projectName: "HackTrack Execution Suite",
    milestoneId: "st-4",
    milestoneName: "Integration, Testing & Pitch",
    title: "Verify End-to-End Demo Flow & Staging Env",
    description: "Validate staging URLs and demo video recording checklist prior to Devpost submission.",
    objective: "Prevent last-minute submission blockers.",
    instructions: [
      "Confirm live preview URL loads without CORS errors.",
      "Test responsive layout on mobile viewport."
    ],
    expectedDeliverables: "Verified staging deployment checklist.",
    acceptanceCriteria: "All critical user flows verified prior to pitch recording.",
    requiredSkills: ["Testing", "Problem Solving", "Communication"],
    estimatedEffort: "2h",
    priority: "high",
    startDate: "2025-12-15",
    deadline: "2025-12-16",
    dueLabel: "Blocked by video render",
    status: "blocked",
    assignedToId: 1,
    assignedToName: "Alex Chen",
    complexity: "Low"
  },
  {
    id: "task-201",
    hackathonId: "2",
    projectName: "VeriSkill Proof Ledger",
    milestoneId: "st-22",
    milestoneName: "Evidence UI & Contracts",
    title: "Build Skill Evidence Card Grid",
    description: "Display verifiable project evidence with PR links and mentor feedback notes.",
    objective: "Make student contributions auditable and exportable.",
    instructions: [
      "Include repository/PR links and reflection notes.",
      "Support privacy toggle per section."
    ],
    expectedDeliverables: "Interactive evidence UI component.",
    acceptanceCriteria: "Evidence items filter by hackathon and skill status.",
    requiredSkills: ["React", "UI/UX", "TypeScript"],
    estimatedEffort: "4h",
    priority: "high",
    startDate: "2026-01-14",
    deadline: "2026-01-17",
    dueLabel: "Due Jan 17",
    status: "in-progress",
    assignedToId: 3,
    assignedToName: "Rahul Sharma",
    complexity: "Medium"
  }
];

export const MOCK_RECENT_ACTIVITY = [
  { id: "act-1", actor: "Samira Patel", action: "shared auth.py on HackDrop", target: "Authentication API", time: "12 mins ago", type: "hackdrop" },
  { id: "act-2", actor: "Rahul Sharma", action: "moved task to In Review", target: "Setup Dashboard Layout Grid", time: "35 mins ago", type: "task" },
  { id: "act-3", actor: "Alex Chen", action: "accepted AI milestone plan", target: "DevSprint 2025", time: "2 hours ago", type: "planner" },
  { id: "act-4", actor: "Maya Rivera", action: "uploaded pitch deck link", target: "Hackathon Resources", time: "4 hours ago", type: "resource" }
];
