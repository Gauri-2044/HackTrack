export const SAMPLE_EXTRACTED_HACKATHONS = [
  {
    matchKeyword: "eth",
    hackathonName: "ETHGlobal AI Agents Summit",
    theme: "Autonomous Developer Tools & Verifiable Collaboration",
    startDate: "2026-02-06",
    endDate: "2026-02-08",
    registrationDeadline: "2026-02-05",
    submissionDeadline: "2026-02-08",
    judgingCriteria: "Technical Depth (35%), UX Polish (25%), Novelty (25%), Pitch & Demo (15%)",
    rulesAndDeliverables: "Open-source GitHub repo, 3-minute demo video, live hosted URL, architecture diagram.",
    description: "Build AI-native workflows that help engineering teams plan, verify, and ship software faster."
  },
  {
    matchKeyword: "default",
    hackathonName: "BuildSprint Global 2026",
    theme: "AI-Powered Student & Team Productivity",
    startDate: "2026-01-24",
    endDate: "2026-01-26",
    registrationDeadline: "2026-01-22",
    submissionDeadline: "2026-01-26",
    judgingCriteria: "Execution Quality (30%), Real-World Impact (30%), Design Consistency (20%), Demo Clarity (20%)",
    rulesAndDeliverables: "Public Git repository, interactive web prototype, slide deck, and 2-minute walkthrough.",
    description: "48-hour hackathon focused on helping student teams collaborate smoothly from ideation to submission."
  }
];

export function generateMockHackathonPlan(formData) {
  const title = formData.name?.trim() || "BuildSprint Global 2026";
  const theme = formData.theme?.trim() || "AI-Powered Team Collaboration";
  const endDate = formData.submissionDeadline || formData.endDate || "Day 3 · 6:00 PM";

  return {
    overview: `${title} centers on "${theme}". To maximize judging score across technical execution and demo clarity, prioritize a cohesive core flow early and reserve the final 20% of time for integration, testing, and submission polish.`,
    themeAnalysis: `Judges evaluating "${theme}" typically reward solutions that connect planning, daily execution, and measurable evidence rather than isolated widgets.`,
    estimatedDuration: "48–72 Hours (7 Structured Stages)",
    importantDeadlines: [
      `Registration Cutoff: ${formData.registrationDeadline || "Before Kickoff"}`,
      `Development Freeze: ${formData.endDate ? `${formData.endDate} (T-4h)` : "4 hours before submission"}`,
      `Final Submission: ${endDate}`
    ],
    parsedCriteria: (formData.judgingCriteria || "Execution (35%), UX (25%), Impact (25%), Demo (15%)")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    parsedDeliverables: (formData.rulesAndDeliverables || "GitHub Repo, Live URL, Slide Deck, Demo Video")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    stages: [
      {
        stageNumber: 1,
        stageName: "Ideation and Research",
        estimatedDuration: "4 hours",
        items: [
          {
            id: "plan-1-1",
            title: "Lock Core Problem & Judging Alignment",
            description: `Map ${title} user pain points directly to judging criteria and cut non-essential scope.`,
            duration: "2h",
            priority: "high",
            deadline: "Day 1 · 12:00 PM",
            requiredSkills: ["Problem Solving", "Communication"],
            expectedDeliverable: "1-page scope lock & user flow checklist",
            status: "pending"
          },
          {
            id: "plan-1-2",
            title: "Competitive Benchmark & Technical Feasibility",
            description: "Validate reusable libraries, APIs, and frontend state patterns before coding.",
            duration: "2h",
            priority: "medium",
            deadline: "Day 1 · 2:00 PM",
            requiredSkills: ["React", "System Design"],
            expectedDeliverable: "Approved stack decision summary",
            status: "pending"
          }
        ]
      },
      {
        stageNumber: 2,
        stageName: "Planning and Architecture",
        estimatedDuration: "4 hours",
        items: [
          {
            id: "plan-2-1",
            title: "Define Component Tree & Data Contracts",
            description: "Outline workspace routes, shared state context, and mock/API service interfaces.",
            duration: "2.5h",
            priority: "high",
            deadline: "Day 1 · 5:00 PM",
            requiredSkills: ["Node.js", "API Development", "Database Design"],
            expectedDeliverable: "Shared DTO & state schema specification",
            status: "pending"
          }
        ]
      },
      {
        stageNumber: 3,
        stageName: "UI/UX Design",
        estimatedDuration: "5 hours",
        items: [
          {
            id: "plan-3-1",
            title: "Design High-Contrast Cards & Responsive Flows",
            description: "Establish reusable card templates, status badges, and mobile-safe navigation.",
            duration: "5h",
            priority: "medium",
            deadline: "Day 1 · 10:00 PM",
            requiredSkills: ["UI/UX", "Communication"],
            expectedDeliverable: "Consistent design specs for all views",
            status: "pending"
          }
        ]
      },
      {
        stageNumber: 4,
        stageName: "Development",
        estimatedDuration: "16 hours",
        items: [
          {
            id: "plan-4-1",
            title: "Build Primary Workspace & Collaboration Modules",
            description: `Implement interactive ${theme} workflows, task views, and code-sharing cards.`,
            duration: "10h",
            priority: "high",
            deadline: "Day 2 · 2:00 PM",
            requiredSkills: ["React", "Python", "API Development"],
            expectedDeliverable: "Functional core frontend modules",
            status: "pending"
          },
          {
            id: "plan-4-2",
            title: "Implement Analytics & Skill Evidence Panels",
            description: "Surface member workload, completion rates, and verifiable skill evidence.",
            duration: "6h",
            priority: "medium",
            deadline: "Day 2 · 8:00 PM",
            requiredSkills: ["React", "UI/UX", "Testing"],
            expectedDeliverable: "Interactive analytics & growth pages",
            status: "pending"
          }
        ]
      },
      {
        stageNumber: 5,
        stageName: "Integration and Testing",
        estimatedDuration: "6 hours",
        items: [
          {
            id: "plan-5-1",
            title: "End-to-End Flow QA & Responsive Audit",
            description: "Verify navigation, empty/error states, and production build checks across screen sizes.",
            duration: "6h",
            priority: "high",
            deadline: "Day 3 · 10:00 AM",
            requiredSkills: ["Testing", "Problem Solving"],
            expectedDeliverable: "Zero-error build & mobile QA sign-off",
            status: "pending"
          }
        ]
      },
      {
        stageNumber: 6,
        stageName: "Documentation",
        estimatedDuration: "3 hours",
        items: [
          {
            id: "plan-6-1",
            title: "Write Architecture README & Setup Guide",
            description: "Document features, local setup commands, and live deployment URLs clearly.",
            duration: "3h",
            priority: "medium",
            deadline: "Day 3 · 1:00 PM",
            requiredSkills: ["Communication", "Team Collaboration"],
            expectedDeliverable: "Polished README & architecture diagram",
            status: "pending"
          }
        ]
      },
      {
        stageNumber: 7,
        stageName: "Final Submission",
        estimatedDuration: "4 hours",
        items: [
          {
            id: "plan-7-1",
            title: "Record Demo Walkthrough & Submit Deliverables",
            description: `Upload pitch deck, demo video, and repo links before ${endDate}.`,
            duration: "4h",
            priority: "high",
            deadline: endDate,
            requiredSkills: ["Communication", "Team Collaboration"],
            expectedDeliverable: "Complete verified hackathon submission",
            status: "pending"
          }
        ]
      }
    ]
  };
}
