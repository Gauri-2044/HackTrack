export const INITIAL_GITHUB_STATE = {
  connected: true,
  repoName: "techbinders/hacktrack-sprint",
  repoUrl: "https://github.com/techbinders/hacktrack-sprint",
  defaultBranch: "main",
  lastSynced: "5 mins ago",
  commitActivity: [
    { day: "Mon", commits: 4 },
    { day: "Tue", commits: 7 },
    { day: "Wed", commits: 5 },
    { day: "Thu", commits: 11 },
    { day: "Fri", commits: 8 },
    { day: "Sat", commits: 6 },
    { day: "Sun", commits: 3 }
  ],
  recentCommits: [
    {
      sha: "cf45516",
      message: "feat(hackdrop): add code sharing widget cards & task linking UI",
      author: "Alex Chen",
      time: "18 mins ago",
      relatedTaskId: "task-103",
      relatedTaskTitle: "Integrate Toast & Notification Filters"
    },
    {
      sha: "a91d302",
      message: "feat(dashboard): responsive 4-column grid and mobile breakpoints",
      author: "Rahul Sharma",
      time: "1 hour ago",
      relatedTaskId: "task-102",
      relatedTaskTitle: "Setup Dashboard Layout Grid"
    },
    {
      sha: "8b40e19",
      message: "fix(auth): validate token expiry fallback before login redirect",
      author: "Samira Patel",
      time: "3 hours ago",
      relatedTaskId: "task-101",
      relatedTaskTitle: "Implement Auth API Integration"
    },
    {
      sha: "3c12f74",
      message: "docs(schema): document team isolation constraints in Prisma setup",
      author: "Samira Patel",
      time: "Yesterday",
      relatedTaskId: "task-105",
      relatedTaskTitle: "Configure PostgreSQL Prisma Schema & Seed Plan"
    }
  ],
  pullRequests: [
    {
      number: 18,
      title: "Responsive Dashboard Grid & Task Pill Integration",
      author: "Rahul Sharma",
      status: "Merged",
      branch: "feat/dashboard-grid",
      reviewers: ["Alex Chen", "Maya Rivera"],
      relatedTaskId: "task-102",
      updatedAt: "42 mins ago"
    },
    {
      number: 19,
      title: "Auth Token Expiry Guard & Error Boundary",
      author: "Samira Patel",
      status: "Open",
      branch: "fix/auth-expiry",
      reviewers: ["Alex Chen"],
      relatedTaskId: "task-101",
      updatedAt: "15 mins ago"
    },
    {
      number: 20,
      title: "Notification Category Filters & Mark Read Flow",
      author: "Alex Chen",
      status: "Open",
      branch: "feat/notifications-v2",
      reviewers: ["Rahul Sharma"],
      relatedTaskId: "task-103",
      updatedAt: "10 mins ago"
    }
  ],
  contributors: [
    { name: "Alex Chen", commits: 16, prs: 5, role: "Team Lead" },
    { name: "Samira Patel", commits: 14, prs: 4, role: "Backend Developer" },
    { name: "Rahul Sharma", commits: 11, prs: 4, role: "Frontend Developer" },
    { name: "Maya Rivera", commits: 5, prs: 2, role: "UI/UX Designer" }
  ]
};
