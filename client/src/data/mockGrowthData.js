export const INITIAL_SKILLS = [
  {
    id: "sk-react",
    name: "React",
    category: "Frontend",
    status: "Mentor Verified",
    baselineLevel: 58,
    currentLevel: 84,
    tasksPracticed: 9,
    lastPracticed: "Today",
    summary: "Built reusable dashboard cards, React Context providers, and responsive hooks across 3 hackathons."
  },
  {
    id: "sk-node",
    name: "Node.js",
    category: "Backend",
    status: "Improved",
    baselineLevel: 45,
    currentLevel: 72,
    tasksPracticed: 6,
    lastPracticed: "2 days ago",
    summary: "Implemented Express routing patterns, validation guards, and service boundaries."
  },
  {
    id: "sk-python",
    name: "Python",
    category: "Backend",
    status: "Demonstrated",
    baselineLevel: 50,
    currentLevel: 68,
    tasksPracticed: 4,
    lastPracticed: "Yesterday",
    summary: "Built FastAPI authentication endpoints and structured exception handling."
  },
  {
    id: "sk-api",
    name: "API Development",
    category: "Architecture",
    status: "Mentor Verified",
    baselineLevel: 52,
    currentLevel: 82,
    tasksPracticed: 8,
    lastPracticed: "Today",
    summary: "Designed REST endpoints, DTO contracts, and JWT bearer authentication flows."
  },
  {
    id: "sk-db",
    name: "Database Design",
    category: "Backend",
    status: "Demonstrated",
    baselineLevel: 40,
    currentLevel: 66,
    tasksPracticed: 4,
    lastPracticed: "3 days ago",
    summary: "Modeled relational team, hackathon, milestone, and task foreign keys with Prisma."
  },
  {
    id: "sk-uiux",
    name: "UI/UX",
    category: "Frontend",
    status: "Improved",
    baselineLevel: 48,
    currentLevel: 76,
    tasksPracticed: 7,
    lastPracticed: "Today",
    summary: "Maintained dark/light CSS theme tokens, keyboard accessibility, and mobile reflow."
  },
  {
    id: "sk-testing",
    name: "Testing",
    category: "Quality",
    status: "Practiced",
    baselineLevel: 35,
    currentLevel: 55,
    tasksPracticed: 3,
    lastPracticed: "Today",
    summary: "Executed lint checks, build verification, and responsive layout smoke tests."
  },
  {
    id: "sk-problem",
    name: "Problem Solving",
    category: "Professional",
    status: "Improved",
    baselineLevel: 60,
    currentLevel: 81,
    tasksPracticed: 8,
    lastPracticed: "Today",
    summary: "Resolved deployment root-directory configuration and decomposed complex hackathon specs."
  },
  {
    id: "sk-collab",
    name: "Team Collaboration",
    category: "Professional",
    status: "Mentor Verified",
    baselineLevel: 64,
    currentLevel: 88,
    tasksPracticed: 11,
    lastPracticed: "Today",
    summary: "Coordinated task handoffs, HackDrop code reviews, and asynchronous task threads."
  },
  {
    id: "sk-comm",
    name: "Communication",
    category: "Professional",
    status: "Demonstrated",
    baselineLevel: 55,
    currentLevel: 78,
    tasksPracticed: 7,
    lastPracticed: "Yesterday",
    summary: "Documented API architecture, README setup steps, and demo walkthrough scripts."
  }
];

export const INITIAL_SKILL_EVIDENCE = [
  {
    id: "ev-1",
    skillId: "sk-react",
    skillName: "React",
    status: "Mentor Verified",
    taskTitle: "Setup Dashboard Layout Grid",
    projectName: "HackTrack Execution Suite",
    hackathonName: "DevSprint 2025",
    repoLink: "https://github.com/techbinders/hacktrack-sprint/pull/18",
    reviewAssessment: "Approved with zero layout regressions across 360px and 1440px.",
    mentorFeedback: "Strong component decomposition and consistent reuse of CSS custom properties. — Dr. R. Verma (Faculty Mentor)",
    reflectionNote: "Extracting shared card and modal primitives cut duplicate CSS in half while keeping light/dark parity."
  },
  {
    id: "ev-2",
    skillId: "sk-api",
    skillName: "API Development",
    status: "Mentor Verified",
    taskTitle: "Implement Auth API Integration",
    projectName: "HackTrack Execution Suite",
    hackathonName: "DevSprint 2025",
    repoLink: "https://github.com/techbinders/hacktrack-sprint/pull/14",
    reviewAssessment: "Verified token handling, form validation states, and 401 fallback flow.",
    mentorFeedback: "Clear separation between API client helpers and UI state handling. — Alex Chen (Team Lead)",
    reflectionNote: "Explicit error states prevented silent failures when backend responses timed out."
  },
  {
    id: "ev-3",
    skillId: "sk-db",
    skillName: "Database Design",
    status: "Demonstrated",
    taskTitle: "Configure PostgreSQL Prisma Schema & Seed Plan",
    projectName: "HackTrack Execution Suite",
    hackathonName: "DevSprint 2025",
    repoLink: "https://github.com/techbinders/hacktrack-sprint/pull/9",
    reviewAssessment: "Team-scoped relations verified in schema review.",
    mentorFeedback: "Good care enforcing team ownership boundaries on hackathon records. — Samira Patel",
    reflectionNote: "Learned why cascading vs restricted foreign keys directly affect delete API contracts."
  },
  {
    id: "ev-4",
    skillId: "sk-testing",
    skillName: "Testing",
    status: "Practiced",
    taskTitle: "Verify End-to-End Demo Flow & Staging Env",
    projectName: "VeriSkill Proof Ledger",
    hackathonName: "ETHGlobal London 2026",
    repoLink: "https://github.com/techbinders/veriskill/pull/5",
    reviewAssessment: "Checklist documented; staging verification pending final demo render.",
    mentorFeedback: "Add explicit negative-path test cases for empty states next sprint. — Alex Chen",
    reflectionNote: "Running ESLint and production build checks early caught hook state bugs before deployment."
  }
];

export const GROWTH_TIMELINE = [
  { label: "Oct · HackInit", skillsPracticed: 4, skillsImproved: 2, techExplored: ["Express 5", "Prisma 7"] },
  { label: "Nov · CampusHack", skillsPracticed: 6, skillsImproved: 3, techExplored: ["PostgreSQL", "JWT"] },
  { label: "Dec · DevSprint", skillsPracticed: 9, skillsImproved: 6, techExplored: ["Vite 8", "CSS Tokens", "FastAPI"] },
  { label: "Jan · ETHGlobal", skillsPracticed: 10, skillsImproved: 7, techExplored: ["SVG Analytics", "Print Reports"] }
];

export const HACKATHON_GROWTH_HISTORY = [
  {
    hackathon: "DevSprint 2025",
    date: "Dec 2025",
    project: "HackTrack Execution Suite",
    role: "Team Lead / Frontend",
    highlights: ["Mentor-verified React & API integration", "Coordinated 6 tasks across 4 stages", "Shared 3 reusable HackDrop utilities"]
  },
  {
    hackathon: "ETHGlobal London 2026",
    date: "Jan 2026",
    project: "VeriSkill Proof Ledger",
    role: "Full-Stack Developer",
    highlights: ["Demonstrated Database Design & UI/UX", "Explored evidence-backed skill verification UI"]
  }
];
