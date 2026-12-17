import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useNavigate, useSearchParams, Link } from "react-router-dom";
import "../styles/Platform.css";
import {
  getHackathonDetails,
  addHackathonSubmission,
  updateStageStatus
} from "../services/hackathon";
import { getTeamMembers } from "../services/team";
import { addTask, updateTaskStatus } from "../services/task";
import { useHackDrop } from "../context/hackDropStore";
import { useWorkspace } from "../context/workspaceStore";
import LinkedSnippetModal from "../components/HackDrop/LinkedSnippetModal";
import HackDropCard from "../components/HackDrop/HackDropCard";
import TaskDetailModal from "../components/TaskAssignment/TaskDetailModal";
import GitHubActivityPanel from "../components/GitHubActivity/GitHubActivityPanel";

const WORKSPACE_TABS = [
  { id: "overview", label: "Overview" },
  { id: "milestones", label: "Milestones" },
  { id: "tasks", label: "Tasks" },
  { id: "team-chat", label: "Team Chat" },
  { id: "ai-assistant", label: "AI Assistant" },
  { id: "hackdrop", label: "HackDrop" },
  { id: "resources", label: "Resources" },
  { id: "github", label: "GitHub Activity" },
  { id: "analytics", label: "Analytics" }
];

function Hackathon() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const {
    snippets,
    linkSnippetToTask,
    getLinkedSnippetForTask,
    addNotification
  } = useHackDrop();
  const {
    rolePreview,
    projects: wsProjects,
    tasks: wsTasks,
    members: wsMembers,
    recentActivity,
    teamMessages,
    createWorkspaceTask,
    toggleProjectStage,
    updateTask
  } = useWorkspace();

  const initialTab = searchParams.get("tab") || "overview";
  const [activeTab, setActiveTab] = useState(initialTab);
  const [loading, setLoading] = useState(true);
  const [apiHackathon, setApiHackathon] = useState(null);
  const [apiMembers, setApiMembers] = useState([]);

  // Modal states
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showSubmissionModal, setShowSubmissionModal] = useState(false);
  const [activeSnippetModal, setActiveSnippetModal] = useState(null);
  const [selectedTaskModal, setSelectedTaskModal] = useState(null);

  const [newTask, setNewTask] = useState({
    taskTitle: "",
    description: "",
    priority: "medium",
    assignedToId: "",
    snippetId: ""
  });

  const [submission, setSubmission] = useState({
    git: "",
    linkedin: "",
    ppt: "",
    video: ""
  });

  const wsFallbackProject = useMemo(
    () =>
      wsProjects.find((p) => String(p.id) === String(id)) || wsProjects[0] || null,
    [wsProjects, id]
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    const token = localStorage.getItem("token");
    if (token) {
      const [details, teamMembers] = await Promise.all([
        getHackathonDetails(token, id),
        getTeamMembers(token)
      ]);

      if (details) {
        setApiHackathon(details);
        const res = details.resources?.[details.resources.length - 1] || {};
        setSubmission({
          git: res.githubLink || "",
          linkedin: res.submissionLink || "",
          ppt: res.pptLink || "",
          video: res.videoLink || ""
        });
      }
      if (teamMembers) setApiMembers(teamMembers);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam && WORKSPACE_TABS.some((t) => t.id === tabParam)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

  // Merge API hackathon if available, otherwise use WorkspaceContext mock project
  const hackathon = apiHackathon || wsFallbackProject;
  const members = apiMembers.length > 0 ? apiMembers : wsMembers;

  const projectTasks = useMemo(() => {
    if (apiHackathon?.tasks && apiHackathon.tasks.length > 0) {
      return apiHackathon.tasks;
    }
    return wsTasks.filter(
      (t) => String(t.hackathonId) === String(hackathon?.id || id)
    );
  }, [apiHackathon, wsTasks, hackathon, id]);

  const projectStages = hackathon?.stages || [];
  const completedTasksCount = projectTasks.filter((t) => t.status === "completed").length;
  const pendingTasks = projectTasks.filter(
    (t) => t.status === "todo" || t.status === "in-progress" || t.status === "in-review"
  );
  const blockedTasks = projectTasks.filter((t) => t.status === "blocked");
  const progressPercent =
    projectTasks.length > 0
      ? Math.round((completedTasksCount / projectTasks.length) * 100)
      : hackathon?.progressPercent || 0;

  const activeResource = useMemo(() => {
    const resList = hackathon?.resources || [];
    if (resList.length > 0) return resList[resList.length - 1];
    return null;
  }, [hackathon]);

  const hasAnyLink =
    activeResource &&
    (activeResource.githubLink ||
      activeResource.pptLink ||
      activeResource.videoLink ||
      activeResource.submissionLink);

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    if (!newTask.taskTitle.trim()) return;

    const token = localStorage.getItem("token");
    if (apiHackathon && token) {
      const payload = {
        taskTitle: newTask.taskTitle,
        assignedToId: newTask.assignedToId || null,
        hackathonId: id
      };
      const added = await addTask(token, payload);
      if (added) {
        if (newTask.snippetId) {
          linkSnippetToTask(
            { id: added.id, title: newTask.taskTitle },
            newTask.snippetId
          );
        }
        setShowTaskModal(false);
        setNewTask({ taskTitle: "", description: "", priority: "medium", assignedToId: "", snippetId: "" });
        loadData();
        return;
      }
    }

    // Fallback: create task in frontend prototype WorkspaceContext
    const created = createWorkspaceTask({
      hackathonId: hackathon?.id || id,
      title: newTask.taskTitle,
      description: newTask.description,
      priority: newTask.priority,
      assignedToId: newTask.assignedToId || null,
      snippetId: newTask.snippetId || null
    });
    if (newTask.snippetId) {
      linkSnippetToTask({ id: created.id, title: created.title }, newTask.snippetId);
    }
    addNotification({
      type: "task_assigned",
      title: "Task Created",
      message: `Added '${created.title}' to ${hackathon?.hackathonName || "workspace"} (prototype state).`,
      targetRoute: `/hackathon/${hackathon?.id || id}?tab=tasks`
    });
    setShowTaskModal(false);
    setNewTask({ taskTitle: "", description: "", priority: "medium", assignedToId: "", snippetId: "" });
  };

  const handleSubmissionSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (apiHackathon && token) {
      const saved = await addHackathonSubmission(token, id, submission);
      if (saved) {
        setShowSubmissionModal(false);
        loadData();
        return;
      }
    }
    setShowSubmissionModal(false);
  };

  const handleToggleTask = async (task) => {
    const nextStatus = task.status === "completed" ? "todo" : "completed";
    const token = localStorage.getItem("token");
    if (apiHackathon && token) {
      const updated = await updateTaskStatus(token, task.id, nextStatus);
      if (updated) {
        loadData();
        return;
      }
    }
    updateTask(task.id, { status: nextStatus });
  };

  const handleToggleStage = async (stage) => {
    const nextStatus = stage.status === "done" ? "live" : "done";
    const token = localStorage.getItem("token");
    if (apiHackathon && token) {
      const updated = await updateStageStatus(token, stage.id, nextStatus);
      if (updated) {
        loadData();
        return;
      }
    }
    toggleProjectStage(hackathon.id, stage.id);
  };

  const selectedModalSnippet =
    snippets.find((s) => s.id === newTask.snippetId) || null;

  const projectSnippets = useMemo(() => {
    const linkedIds = new Set(
      projectTasks.map((t) => getLinkedSnippetForTask(t)?.id).filter(Boolean)
    );
    const matching = snippets.filter((s) => linkedIds.has(s.id));
    return matching.length > 0 ? matching : snippets;
  }, [projectTasks, snippets, getLinkedSnippetForTask]);

  if (loading) {
    return (
      <div className="dash-content">
        <p style={{ color: "var(--text-secondary)", textAlign: "center", padding: "40px" }}>
          Loading hackathon workspace...
        </p>
      </div>
    );
  }

  if (!hackathon) {
    return (
      <div className="dash-content">
        <div className="ht-card" style={{ textAlign: "center", padding: "60px 20px" }}>
          <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem" }}>
            Hackathon workspace not found.
          </p>
          <button
            onClick={() => navigate("/hackathons")}
            className="ht-btn ht-btn-primary"
            style={{ marginTop: "16px" }}
          >
            Back to Arena
          </button>
        </div>
      </div>
    );
  }

  const isLead = rolePreview === "Team Lead";

  return (
    <div className="dash-content ht-page">
      {/* HEADER SECTION */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <div className="ht-badge-row">
            <span className="ht-pill teal">{hackathon.platform || "Hackathon"}</span>
            <span className="ht-pill blue">
              {hackathon.projectName || "Team Project Workspace"}
            </span>
            <span className="ht-pill">View: {rolePreview}</span>
          </div>
          <h1 style={{ fontSize: "2.15rem", fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-0.5px", marginTop: "10px", marginBottom: "4px" }}>
            {hackathon.hackathonName}
          </h1>
          <p style={{ color: "var(--text-secondary)", margin: 0, fontSize: "0.9rem" }}>
            Status: <strong style={{ color: "var(--accent-teal)", textTransform: "capitalize" }}>{hackathon.status}</strong>
            {hackathon.submissionDeadline ? ` · Submission: ${hackathon.submissionDeadline}` : ""}
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {isLead && (
            <button
              type="button"
              className="ht-btn ht-btn-primary"
              onClick={() => setShowTaskModal(true)}
            >
              + Assign Task
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate("/hackathons")}
            className="ht-btn"
          >
            &larr; Arena
          </button>
        </div>
      </div>

      {/* WORKSPACE SUB-NAVIGATION BAR */}
      <nav className="ws-tabs-bar" aria-label="Project workspace navigation">
        {WORKSPACE_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`ws-tab-btn ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => handleSelectTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* ===== TAB 1: OVERVIEW ===== */}
      {activeTab === "overview" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* Snapshot Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "16px" }}>
            <div className="ht-card">
              <div className="ht-label">Project Progress</div>
              <div style={{ fontSize: "2rem", fontWeight: 900, color: "var(--accent-teal)" }}>{progressPercent}%</div>
              <div className="ht-progress-track" style={{ marginTop: "8px" }}>
                <div className="ht-progress-fill" style={{ width: `${progressPercent}%` }} />
              </div>
            </div>
            <div className="ht-card">
              <div className="ht-label">Pending Tasks</div>
              <div style={{ fontSize: "2rem", fontWeight: 900, color: "var(--accent-blue)" }}>{pendingTasks.length}</div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Active &amp; In Review</div>
            </div>
            <div className="ht-card">
              <div className="ht-label">Blocked Tasks</div>
              <div style={{ fontSize: "2rem", fontWeight: 900, color: "var(--accent-pink)" }}>{blockedTasks.length}</div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Needs resolution</div>
            </div>
            <div className="ht-card">
              <div className="ht-label">Milestones</div>
              <div style={{ fontSize: "2rem", fontWeight: 900, color: "var(--accent-purple)" }}>
                {projectStages.filter((s) => s.status === "done" || s.status === "completed").length}/{projectStages.length}
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Completed stages</div>
            </div>
          </div>

          <div className="ht-grid-2" style={{ alignItems: "start" }}>
            {/* Upcoming Milestones & Deadlines */}
            <div className="ht-card">
              <div className="ht-card-title">
                <span>Upcoming Milestones &amp; Deadlines</span>
                <button type="button" className="ht-btn ht-btn-sm" onClick={() => handleSelectTab("milestones")}>
                  View All
                </button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {projectStages.map((stage) => (
                  <div key={stage.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", borderRadius: "10px", background: "var(--bg-tertiary)", border: "1px solid var(--border-color)" }}>
                    <div>
                      <div style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: "0.88rem" }}>{stage.stageName}</div>
                      <div style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>Deadline: {stage.deadline}</div>
                    </div>
                    <span className={`ht-pill ${stage.status === "done" ? "teal" : "blue"}`} style={{ textTransform: "capitalize" }}>
                      {stage.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Team Workload & Recent Activity */}
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <div className="ht-card">
                <div className="ht-card-title">
                  <span>Team Workload</span>
                  <Link to="/analytics" className="ht-btn ht-btn-sm">Analytics &rarr;</Link>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {wsMembers.map((m) => (
                    <div key={m.id}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", marginBottom: "4px" }}>
                        <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>{m.userName} ({m.role})</span>
                        <span style={{ color: "var(--accent-teal)", fontWeight: 700 }}>{m.currentWorkload}%</span>
                      </div>
                      <div className="ht-progress-track">
                        <div className="ht-progress-fill" style={{ width: `${m.currentWorkload}%`, background: m.currentWorkload >= 70 ? "var(--accent-orange)" : "var(--accent-teal)" }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="ht-card">
                <div className="ht-card-title"><span>Recent Activity</span></div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {recentActivity.slice(0, 4).map((act) => (
                    <div key={act.id} style={{ fontSize: "0.82rem", color: "var(--text-secondary)", display: "flex", justifyContent: "space-between", gap: "8px" }}>
                      <span><strong style={{ color: "var(--text-primary)" }}>{act.actor}</strong> {act.action} <em>{act.target}</em></span>
                      <span style={{ color: "var(--text-muted)", whiteSpace: "nowrap" }}>{act.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== TAB 2: MILESTONES ===== */}
      {activeTab === "milestones" && (
        <div className="ht-card">
          <div className="ht-card-title">
            <span>Workflow Timeline Stages</span>
            {isLead && (
              <Link to="/planner" className="ht-btn ht-btn-sm">
                + AI Hackathon Planner
              </Link>
            )}
          </div>

          {projectStages.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", position: "relative", paddingLeft: "8px" }}>
              <div style={{ position: "absolute", left: "20px", top: "10px", bottom: "10px", width: "2px", background: "var(--border-color)", zIndex: 1 }} />
              {projectStages.map((stage, index) => {
                const isCompleted = stage.status === "completed" || stage.status === "done";
                return (
                  <div key={stage.id} style={{ display: "flex", gap: "20px", paddingBottom: "22px", position: "relative", zIndex: 2 }}>
                    <div style={{
                      width: "26px",
                      height: "26px",
                      borderRadius: "50%",
                      background: isCompleted ? "var(--accent-teal)" : "var(--bg-secondary)",
                      border: `2px solid ${isCompleted ? "var(--accent-teal)" : "var(--border-color)"}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: isCompleted ? "var(--bg-primary)" : "var(--text-muted)",
                      fontWeight: 700,
                      fontSize: "0.75rem",
                      flexShrink: 0
                    }}>
                      {isCompleted ? "✓" : index + 1}
                    </div>
                    <div style={{ flex: 1, padding: "14px 18px", background: "var(--bg-tertiary)", border: "1px solid var(--border-color)", borderRadius: "12px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <h4 style={{ color: "var(--text-primary)", fontSize: "0.95rem", fontWeight: 700, margin: 0 }}>{stage.stageName}</h4>
                          <span className={`ht-pill ${isCompleted ? "teal" : ""}`} style={{ textTransform: "capitalize" }}>{stage.status}</span>
                        </div>
                        <p style={{ color: "var(--text-muted)", fontSize: "0.78rem", margin: "4px 0 0" }}>Deadline: {stage.deadline}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleStage(stage)}
                        className={`ht-btn ht-btn-sm ${isCompleted ? "" : "ht-btn-primary"}`}
                      >
                        {isCompleted ? "Mark Undo" : "Mark Done"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p style={{ color: "var(--text-muted)", fontStyle: "italic" }}>No workflow stages configured yet.</p>
          )}
        </div>
      )}

      {/* ===== TAB 3: TASKS ===== */}
      {activeTab === "tasks" && (
        <div className="ht-card">
          <div className="ht-card-title">
            <span>Project Tasks &amp; Smart Assignment</span>
            <button type="button" className="ht-btn ht-btn-sm ht-btn-primary" onClick={() => setShowTaskModal(true)}>
              + Add Task
            </button>
          </div>

          {projectTasks.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {projectTasks.map((task) => {
                const isChecked = task.status === "completed";
                const linkedSnippet = getLinkedSnippetForTask(task);
                return (
                  <div
                    key={task.id}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: "12px",
                      padding: "14px",
                      background: "var(--bg-tertiary)",
                      border: "1px solid var(--border-color)",
                      borderRadius: "12px",
                      flexWrap: "wrap"
                    }}
                  >
                    <div style={{ display: "flex", gap: "12px", alignItems: "flex-start", flex: 1, minWidth: "240px" }}>
                      <div
                        onClick={() => handleToggleTask(task)}
                        style={{
                          width: "18px",
                          height: "18px",
                          borderRadius: "4px",
                          border: `1.5px solid ${isChecked ? "transparent" : "var(--text-muted)"}`,
                          background: isChecked ? "var(--accent-teal)" : "transparent",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "var(--bg-primary)",
                          fontSize: "0.7rem",
                          fontWeight: 700,
                          cursor: "pointer",
                          marginTop: "2px",
                          flexShrink: 0
                        }}
                      >
                        {isChecked && "✓"}
                      </div>

                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <span
                            onClick={() => setSelectedTaskModal(task)}
                            style={{
                              fontSize: "0.94rem",
                              fontWeight: 700,
                              color: isChecked ? "var(--text-muted)" : "var(--text-primary)",
                              textDecoration: isChecked ? "line-through" : "none",
                              cursor: "pointer"
                            }}
                          >
                            {task.title}
                          </span>
                          <span className={`ht-pill ${task.status === "completed" ? "teal" : task.status === "blocked" ? "pink" : task.status === "in-review" ? "purple" : "blue"}`}>
                            {task.status}
                          </span>
                        </div>

                        <div style={{ display: "flex", gap: "10px", alignItems: "center", marginTop: "4px", fontSize: "0.76rem", color: "var(--text-muted)", flexWrap: "wrap" }}>
                          <span style={{ textTransform: "capitalize", fontWeight: 700, color: task.priority === "high" ? "var(--accent-pink)" : task.priority === "medium" ? "var(--accent-orange)" : "var(--accent-blue)" }}>
                            {task.priority}
                          </span>
                          <span>&bull;</span>
                          <span>{task.assignedTo?.userName || task.assignedToName || "Unassigned"}</span>
                          {task.milestoneName && (
                            <>
                              <span>&bull;</span>
                              <span>{task.milestoneName}</span>
                            </>
                          )}
                        </div>

                        {linkedSnippet && (
                          <button
                            type="button"
                            className="task-snippet-pill"
                            onClick={() => setActiveSnippetModal(linkedSnippet)}
                          >
                            <span>&lt;/&gt;</span>
                            <span>{linkedSnippet.filename} &middot; {linkedSnippet.languageLabel}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                      <button
                        type="button"
                        className="ht-btn ht-btn-sm"
                        onClick={() => navigate(`/team-chat?task=${encodeURIComponent(task.id)}`)}
                      >
                        Discuss
                      </button>
                      <button
                        type="button"
                        className="ht-btn ht-btn-sm ht-btn-primary"
                        onClick={() => setSelectedTaskModal(task)}
                      >
                        Details &amp; Assign
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p style={{ color: "var(--text-muted)", fontStyle: "italic" }}>No tasks yet for this event.</p>
          )}
        </div>
      )}

      {/* ===== TAB 4: TEAM CHAT ===== */}
      {activeTab === "team-chat" && (
        <div className="ht-card">
          <div className="ht-card-title">
            <span>Team Chat Snapshot (#general &amp; Task Threads)</span>
            <Link to="/team-chat" className="ht-btn ht-btn-sm ht-btn-primary">
              Open Full Team Chat &rarr;
            </Link>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {(teamMessages["ch-general"] || []).map((msg) => (
              <div key={msg.id} style={{ padding: "12px", borderRadius: "10px", background: "var(--bg-tertiary)", border: "1px solid var(--border-color)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", marginBottom: "4px" }}>
                  <strong style={{ color: "var(--text-primary)" }}>{msg.senderName} ({msg.senderRole})</strong>
                  <span style={{ color: "var(--text-muted)" }}>{msg.timestamp}</span>
                </div>
                <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--text-secondary)" }}>{msg.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== TAB 5: AI ASSISTANT ===== */}
      {activeTab === "ai-assistant" && (
        <div className="ht-card">
          <div className="ht-card-title">
            <span>AI Assistant Context: {hackathon.hackathonName}</span>
            <Link to="/ai-assistant" className="ht-btn ht-btn-sm ht-btn-primary">
              Open AI Chat Room &rarr;
            </Link>
          </div>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "16px" }}>
            Launch the dedicated AI Chat Room pre-scoped to this hackathon to break down tasks, review risks, or prepare your final submission.
          </p>
          <div className="ht-grid-3">
            {[
              "Identify blocked tasks & delivery risks",
              "Break down remaining milestone tasks",
              "Prepare submission pitch & video checklist"
            ].map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="ai-prompt-card"
                onClick={() => navigate("/ai-assistant")}
              >
                {prompt} &rarr;
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ===== TAB 6: HACKDROP ===== */}
      {activeTab === "hackdrop" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div className="ht-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: "var(--text-primary)" }}>
                Project Code Drops (HackDrop)
              </h3>
              <p style={{ margin: "2px 0 0", fontSize: "0.84rem", color: "var(--text-muted)" }}>
                Code snippets shared or linked to tasks in {hackathon.hackathonName}.
              </p>
            </div>
            <Link to="/hackdrop" className="ht-btn ht-btn-sm ht-btn-primary">
              Open Full HackDrop &rarr;
            </Link>
          </div>

          {projectSnippets.map((snip) => (
            <HackDropCard key={snip.id} snippet={snip} />
          ))}
        </div>
      )}

      {/* ===== TAB 7: RESOURCES ===== */}
      {activeTab === "resources" && (
        <div className="ht-card">
          <div className="ht-card-title">
            <span>Hackathon Submission Resources</span>
            <button type="button" className="ht-btn ht-btn-sm ht-btn-primary" onClick={() => setShowSubmissionModal(true)}>
              {hasAnyLink ? "Edit Links" : "Link Resources"}
            </button>
          </div>

          {hasAnyLink ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {[
                { label: "GitHub Repository", url: activeResource.githubLink },
                { label: "Slide Deck PPT", url: activeResource.pptLink },
                { label: "Pitch Video", url: activeResource.videoLink },
                { label: "Submission Platform URL", url: activeResource.submissionLink }
              ]
                .filter((item) => item.url)
                .map((item) => (
                  <a
                    key={item.label}
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "14px",
                      borderRadius: "10px",
                      background: "var(--bg-tertiary)",
                      border: "1px solid var(--border-color)"
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: "0.9rem" }}>{item.label}</div>
                      <div style={{ fontSize: "0.78rem", color: "var(--accent-teal)" }}>{item.url}</div>
                    </div>
                    <span style={{ color: "var(--text-muted)" }}>&rarr;</span>
                  </a>
                ))}
            </div>
          ) : (
            <p style={{ color: "var(--text-muted)", fontStyle: "italic", textAlign: "center", padding: "20px 0" }}>
              No submission links linked yet. Click &ldquo;Link Resources&rdquo; to add repository, slides, or demo links.
            </p>
          )}
        </div>
      )}

      {/* ===== TAB 8: GITHUB ACTIVITY ===== */}
      {activeTab === "github" && (
        <GitHubActivityPanel onOpenTask={(task) => setSelectedTaskModal(task)} />
      )}

      {/* ===== TAB 9: ANALYTICS ===== */}
      {activeTab === "analytics" && (
        <div className="ht-card">
          <div className="ht-card-title">
            <span>Project Performance Snapshot</span>
            <Link to="/analytics" className="ht-btn ht-btn-sm ht-btn-primary">
              Full Team Analytics &rarr;
            </Link>
          </div>
          <div className="ht-grid-3">
            <div className="ht-card" style={{ background: "var(--bg-tertiary)" }}>
              <div className="ht-label">Total Tasks</div>
              <div style={{ fontSize: "1.9rem", fontWeight: 900, color: "var(--text-primary)" }}>{projectTasks.length}</div>
            </div>
            <div className="ht-card" style={{ background: "var(--bg-tertiary)" }}>
              <div className="ht-label">Completed</div>
              <div style={{ fontSize: "1.9rem", fontWeight: 900, color: "var(--accent-teal)" }}>{completedTasksCount}</div>
            </div>
            <div className="ht-card" style={{ background: "var(--bg-tertiary)" }}>
              <div className="ht-label">Blocked</div>
              <div style={{ fontSize: "1.9rem", fontWeight: 900, color: "var(--accent-pink)" }}>{blockedTasks.length}</div>
            </div>
          </div>
        </div>
      )}

      {/* SUBMISSION RESOURCES MODAL */}
      {showSubmissionModal && (
        <div className="ht-modal-backdrop" onClick={() => setShowSubmissionModal(false)}>
          <div className="ht-modal-panel" style={{ maxWidth: "460px" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--text-primary)", margin: 0 }}>Submit Resource Links</h2>
              <button type="button" onClick={() => setShowSubmissionModal(false)} style={{ background: "none", border: "none", color: "var(--text-muted)", fontSize: "1.5rem", cursor: "pointer" }}>&times;</button>
            </div>
            <form onSubmit={handleSubmissionSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div>
                <label className="ht-label">GitHub Repository Link</label>
                <input type="url" className="ht-input" placeholder="https://github.com/myteam/project" value={submission.git} onChange={(e) => setSubmission((prev) => ({ ...prev, git: e.target.value }))} />
              </div>
              <div>
                <label className="ht-label">Slide Deck PPT Link</label>
                <input type="url" className="ht-input" placeholder="https://slides.google.com/presentation" value={submission.ppt} onChange={(e) => setSubmission((prev) => ({ ...prev, ppt: e.target.value }))} />
              </div>
              <div>
                <label className="ht-label">Pitch Video Link</label>
                <input type="url" className="ht-input" placeholder="https://youtube.com/watch?v=pitch" value={submission.video} onChange={(e) => setSubmission((prev) => ({ ...prev, video: e.target.value }))} />
              </div>
              <div>
                <label className="ht-label">Final Submission Platform Link</label>
                <input type="url" className="ht-input" placeholder="https://devpost.com/software/submission" value={submission.linkedin} onChange={(e) => setSubmission((prev) => ({ ...prev, linkedin: e.target.value }))} />
              </div>
              <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
                <button type="button" className="ht-btn" style={{ flex: 1 }} onClick={() => setShowSubmissionModal(false)}>Cancel</button>
                <button type="submit" className="ht-btn ht-btn-primary" style={{ flex: 2 }}>Save Links</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD TASK MODAL */}
      {showTaskModal && (
        <div className="ht-modal-backdrop" onClick={() => setShowTaskModal(false)}>
          <div className="ht-modal-panel" style={{ maxWidth: "480px" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2 style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--text-primary)", margin: 0 }}>Assign Task</h2>
              <button type="button" onClick={() => setShowTaskModal(false)} style={{ background: "none", border: "none", color: "var(--text-muted)", fontSize: "1.5rem", cursor: "pointer" }}>&times;</button>
            </div>

            <form onSubmit={handleTaskSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div>
                <label className="ht-label">Task Title</label>
                <input
                  type="text"
                  required
                  className="ht-input"
                  placeholder="e.g. Implement Timeline Components"
                  value={newTask.taskTitle}
                  onChange={(e) => setNewTask((prev) => ({ ...prev, taskTitle: e.target.value }))}
                />
              </div>

              <div>
                <label className="ht-label">Description (Optional)</label>
                <textarea
                  rows={2}
                  className="ht-textarea"
                  placeholder="Task objective and acceptance criteria..."
                  value={newTask.description}
                  onChange={(e) => setNewTask((prev) => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div className="ht-grid-2">
                <div>
                  <label className="ht-label">Priority</label>
                  <select
                    className="ht-select"
                    value={newTask.priority}
                    onChange={(e) => setNewTask((prev) => ({ ...prev, priority: e.target.value }))}
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="ht-label">Assign to Member</label>
                  <select
                    className="ht-select"
                    value={newTask.assignedToId}
                    onChange={(e) => setNewTask((prev) => ({ ...prev, assignedToId: e.target.value }))}
                  >
                    <option value="">-- Unassigned / Backlog --</option>
                    {members.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.userName} ({member.role})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                  <label className="ht-label" style={{ margin: 0 }}>Attach HackDrop Snippet</label>
                  <button
                    type="button"
                    onClick={() => {
                      setShowTaskModal(false);
                      navigate("/hackdrop");
                    }}
                    style={{ background: "none", border: "none", color: "var(--accent-teal)", fontSize: "0.75rem", fontWeight: 700, cursor: "pointer" }}
                  >
                    + New Snippet
                  </button>
                </div>
                <select
                  className="ht-select"
                  value={newTask.snippetId}
                  onChange={(e) => setNewTask((prev) => ({ ...prev, snippetId: e.target.value }))}
                >
                  <option value="">-- No code snippet attached --</option>
                  {snippets.map((snip) => (
                    <option key={snip.id} value={snip.id}>
                      {snip.title} ({snip.filename} &middot; {snip.languageLabel})
                    </option>
                  ))}
                </select>

                {selectedModalSnippet && (
                  <div style={{ marginTop: "10px", padding: "10px 12px", borderRadius: "10px", background: "#1c1d24", border: "1px solid rgba(79, 209, 197, 0.25)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px", fontSize: "0.74rem", color: "var(--accent-teal)", fontWeight: 700 }}>
                      <span>&lt;/&gt; {selectedModalSnippet.filename}</span>
                      <span>{selectedModalSnippet.languageLabel}</span>
                    </div>
                    <pre style={{ margin: 0, fontFamily: "var(--mono)", fontSize: "0.74rem", color: "#e5e7eb", maxHeight: "90px", overflow: "hidden", whiteSpace: "pre-wrap" }}>
                      {selectedModalSnippet.code}
                    </pre>
                  </div>
                )}
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "6px" }}>
                <button type="button" className="ht-btn" style={{ flex: 1 }} onClick={() => setShowTaskModal(false)}>Cancel</button>
                <button type="submit" className="ht-btn ht-btn-primary" style={{ flex: 2 }}>Create Task</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TASK DETAIL & SMART ASSIGNMENT MODAL */}
      <TaskDetailModal
        task={selectedTaskModal}
        onClose={() => setSelectedTaskModal(null)}
        onOpenSnippet={(snip) => setActiveSnippetModal(snip)}
      />

      {/* LINKED CODE SNIPPET MODAL */}
      <LinkedSnippetModal
        snippet={activeSnippetModal}
        onClose={() => setActiveSnippetModal(null)}
      />
    </div>
  );
}

export default Hackathon;
