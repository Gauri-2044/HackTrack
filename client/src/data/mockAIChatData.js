export const AI_SUGGESTED_PROMPTS = [
  {
    id: "prompt-roadmap",
    title: "Generate a hackathon project roadmap",
    prompt: "Generate a structured 48-hour hackathon project roadmap with realistic milestones and buffer time for final testing."
  },
  {
    id: "prompt-subtasks",
    title: "Break a complex task into smaller subtasks",
    prompt: "Break down 'Implement Auth API Integration' into focused 1-2 hour subtasks with clear acceptance criteria."
  },
  {
    id: "prompt-stack",
    title: "Suggest the best technology stack",
    prompt: "Suggest a fast, reliable technology stack for a real-time team collaboration hackathon prototype."
  },
  {
    id: "prompt-criteria",
    title: "Analyze hackathon rules and judging criteria",
    prompt: "Analyze our DevSprint 2025 judging criteria and highlight where we can earn the highest score impact."
  },
  {
    id: "prompt-risks",
    title: "Identify project risks and blockers",
    prompt: "Identify potential delivery risks, scope creep areas, and current blockers across our active milestones."
  },
  {
    id: "prompt-assign",
    title: "Suggest which team member should handle a task",
    prompt: "Recommend which teammate is best suited to handle our upcoming UI & API integration tasks based on skills and capacity."
  },
  {
    id: "prompt-submission",
    title: "Help prepare the final submission",
    prompt: "Create a final submission checklist covering GitHub README, demo video script, and Devpost pitch points."
  },
  {
    id: "prompt-progress",
    title: "Review our project progress",
    prompt: "Summarize our current project progress, completed milestones, and top priorities before the submission deadline."
  }
];

export const AI_QUICK_ACTIONS = [
  { id: "qa-milestones", label: "Generate Milestones", prompt: "Generate Milestones for the selected context." },
  { id: "qa-tasks", label: "Create Tasks", prompt: "Create actionable engineering and design tasks for our next milestone." },
  { id: "qa-workload", label: "Analyze Team Workload", prompt: "Analyze Team Workload distribution and identify overload risks." },
  { id: "qa-risks", label: "Identify Project Risks", prompt: "Identify Project Risks and blocked dependencies right now." },
  { id: "qa-improvements", label: "Suggest Improvements", prompt: "Suggest UI, code quality, and demo improvements for our build." },
  { id: "qa-summarize", label: "Summarize Project Progress", prompt: "Summarize Project Progress and readiness for submission." }
];

export const INITIAL_AI_CONVERSATIONS = [
  {
    id: "ai-conv-1",
    title: "DevSprint 2025 Sprint Roadmap",
    updatedAt: "Today · 1:20 PM",
    contextType: "Hackathon",
    contextTarget: "DevSprint 2025",
    messages: [
      {
        id: "msg-1",
        role: "user",
        text: "Help us structure the last 48 hours for DevSprint 2025 so we don't rush our demo video.",
        timestamp: "1:18 PM"
      },
      {
        id: "msg-2",
        role: "assistant",
        timestamp: "1:19 PM",
        text: `### 48-Hour Execution Plan (Prototype Simulation)

Based on your selected context (**DevSprint 2025**), here is a focused timeline that protects demo quality:

- **Hours 0–14 (Feature Freeze Prep):** Complete Auth API integration and lock core dashboard & HackDrop workflows.
- **Hours 14–26 (Integration & QA):** Verify responsive layouts across mobile/desktop and resolve blocked staging tasks.
- **Hours 26–38 (Submission Assets):** Record a crisp 2-minute walkthrough video, finalize slide deck, and polish README setup notes.
- **Hours 38–48 (Buffer & Submit):** Run dry-run demo checks and submit 2 hours ahead of the Devpost cutoff.

\`\`\`js
// Suggested pre-submission health check checklist
const submissionChecklist = [
  "Live demo URL verified",
  "No console errors in production build",
  "Pitch video & GitHub repo linked"
];
\`\`\`

*Note: This is a simulated frontend prototype response using mock workspace context.*`
      }
    ]
  },
  {
    id: "ai-conv-2",
    title: "Task Breakdown: Auth API",
    updatedAt: "Yesterday",
    contextType: "Task",
    contextTarget: "Implement Auth API Integration",
    messages: [
      {
        id: "msg-3",
        role: "user",
        text: "Break down the Auth API Integration task into smaller steps.",
        timestamp: "Yesterday · 6:40 PM"
      },
      {
        id: "msg-4",
        role: "assistant",
        timestamp: "Yesterday · 6:41 PM",
        text: `### Suggested Subtasks for Auth API Integration

- **1. Validate Input Schema (45m):** Enforce email format and password length checks in the form before submitting.
- **2. Handle JWT Storage & Logout (45m):** Centralize token read/clear helpers and protect private routes cleanly.
- **3. Error & Timeout States (60m):** Render inline validation errors and toast feedback for 401/409 responses.

\`\`\`python
@app.post("/login")
def login(data: LoginRequest):
    user = authenticate(data)
    if not user:
        raise HTTPException(401, detail="Invalid credentials")
    return create_token(user)
\`\`\``
      }
    ]
  }
];

export function generateSimulatedAIResponse(promptText, contextType, contextTarget) {
  const lower = promptText.toLowerCase();
  const contextLabel = `${contextType}: ${contextTarget}`;

  if (lower.includes("milestone") || lower.includes("roadmap")) {
    return `### Simulated Roadmap & Milestones (${contextLabel})

Here is a stage-by-stage breakdown tailored to **${contextTarget}**:

- **Stage 1 — Ideation & Research (4h):** Finalize user problem statement, target persona, and judging alignment.
- **Stage 2 — Architecture & Contracts (4h):** Define API routes, component tree, and shared state contracts.
- **Stage 3 — Core Build (14h):** Implement primary UI screens, task workflows, and HackDrop sharing cards.
- **Stage 4 — Testing & Polish (6h):** Verify mobile responsiveness, accessibility labels, and edge cases.
- **Stage 5 — Submission Prep (4h):** Record product walkthrough, finalize deck, and verify repository links.

*Prototype notice: Generated from frontend mock templates, not a live AI backend.*`;
  }

  if (lower.includes("workload") || lower.includes("member") || lower.includes("assign")) {
    return `### Team Workload & Assignment Insight (${contextLabel})

Using your mock team roster snapshot:

- **Rahul Sharma (48% workload · 52% capacity):** High match for React & UI/UX tasks with 96% on-time track record.
- **Samira Patel (55% workload · 45% capacity):** Best suited for Python/Node.js API and database schema tasks.
- **Alex Chen (62% workload · 38% capacity):** Ideal for architecture reviews, integration blockers, and release coordination.
- **Maya Rivera (70% workload · 30% capacity):** Currently near peak load on design & pitch assets; avoid assigning heavy backend tasks.

**Recommendation:** Route new UI components to Rahul Sharma and API endpoint work to Samira Patel, pending team lead confirmation.`;
  }

  if (lower.includes("risk") || lower.includes("blocker")) {
    return `### Project Risk & Blocker Scan (${contextLabel})

- **High Priority Risk:** Demo video staging verification is currently marked **Blocked**—schedule a 30-minute check before submission day.
- **Scope Creep Warning:** Avoid adding new backend dependencies right before freeze; keep prototype interactions clean and testable.
- **Deadline Buffer:** Reserve at least 3 hours before the final Devpost cutoff for screenshots and README polish.

\`\`\`json
{
  "mitigationPlan": [
    "Freeze feature scope 8 hours before deadline",
    "Pair on blocked staging verification task",
    "Pre-test production Vite build locally"
  ]
}
\`\`\``;
  }

  if (lower.includes("stack") || lower.includes("tech")) {
    return `### Recommended Hackathon Stack (${contextLabel})

- **Frontend:** React + Vite + CSS Variables (fast hot reload, lightweight bundle, consistent theming).
- **Backend / DB (when moving beyond prototype):** Express REST API + PostgreSQL + Prisma ORM for strict relational data.
- **Code Collaboration:** HackDrop snippets linked directly to tasks so teammates share tested code blocks without cluttering chat.

\`\`\`js
// Clean service boundary pattern
export async function fetchWorkspaceSummary(serviceClient) {
  return serviceClient.getSummary();
}
\`\`\``;
  }

  if (lower.includes("subtask") || lower.includes("create task") || lower.includes("break")) {
    return `### Actionable Task Breakdown (${contextLabel})

- **Subtask 1 — Define Interface & Acceptance Criteria (1h):** Confirm inputs, outputs, and edge-case states.
- **Subtask 2 — Implement Core Component & State (2h):** Build modular UI following HackTrack card and button styles.
- **Subtask 3 — Responsive & Theme QA (1h):** Test 360px mobile and dark/light theme contrast before marking **In Review**.`;
  }

  return `### Assistant Response (${contextLabel})

Here is a structured recommendation for **"${promptText.slice(0, 72)}${promptText.length > 72 ? "..." : ""}"**:

- **Focus Area:** Keep deliverables tightly aligned with judging criteria (Technical Execution, UX Polish, and Clear Demo).
- **Next Action:** Review open tasks under **${contextTarget}**, attach any reusable snippets in **HackDrop**, and confirm task owners with the Team Lead.
- **Verification:** Run a quick UI walkthrough and update milestone statuses once each piece is reviewed.

*Simulated frontend response for prototype demonstration.*`;
}
