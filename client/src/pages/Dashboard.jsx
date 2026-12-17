import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "../styles/Dashboard.css";
import "../styles/Platform.css";
import { getDashboardData } from "../services/dashboard";
import { useHackDrop } from "../context/hackDropStore";
import { useWorkspace } from "../context/workspaceStore";
import LinkedSnippetModal from "../components/HackDrop/LinkedSnippetModal";
import TaskDetailModal from "../components/TaskAssignment/TaskDetailModal";

const Dashboard = function () {
  const { getLinkedSnippetForTask } = useHackDrop();
  const { projects: wsProjects, tasks: wsTasks, updateTask } = useWorkspace();

  const [activeSnippetModal, setActiveSnippetModal] = useState(null);
  const [selectedTaskModal, setSelectedTaskModal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [teamName, setTeamName] = useState(
    () => localStorage.getItem("teamName") || "TechBinder"
  );
  const [memberName, setMemberName] = useState(
    () => localStorage.getItem("userName") || "Alex Chen"
  );
  const [stats, setStats] = useState({
    activeHackathonsCount: wsProjects.length,
    pendingTasksCount: wsTasks.filter((t) => t.status !== "completed").length,
    completedTasksCount: wsTasks.filter((t) => t.status === "completed").length,
    upcomingDeadlinesCount: 2
  });

  const [hackathons, setHackathons] = useState(() =>
    wsProjects.map((p) => ({
      id: p.id,
      hackathonName: p.hackathonName,
      platform: p.platform,
      status: "Live",
      stage: p.stages?.find((s) => s.status === "live")?.stageName || p.stages?.[0]?.stageName || "Build",
      dueDate: p.submissionDeadline || "Dec 18, 2025",
      completedTasks: wsTasks.filter((t) => t.hackathonId === p.id && t.status === "completed").length,
      totalTasks: wsTasks.filter((t) => t.hackathonId === p.id).length,
      progressPercent: p.progressPercent || 68,
      members: ["AC", "SP", "RS", "MR"]
    }))
  );

  const [apiTasksLoaded, setApiTasksLoaded] = useState(false);
  const [apiTasksList, setApiTasksList] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        const token = localStorage.getItem("token");
        const storedEmail = localStorage.getItem("userEmail");

        if (!token) {
          setLoading(false);
          return;
        }

        const response = await getDashboardData(token);
        if (response && response.success) {
          const { team, members, hackathons: apiHackathons, activeTasks: apiTasks } =
            response.data;

          if (team) setTeamName(team.teamName);

          let currentMemberId = null;
          if (members && storedEmail) {
            const currentMember = members.find((m) => m.email === storedEmail);
            if (currentMember) {
              currentMemberId = currentMember.id;
              setMemberName(currentMember.userName);
            }
          }

          if (apiHackathons && apiHackathons.length > 0) {
            const formattedHackathons = apiHackathons.map((h) => {
              const hackathonTasks =
                apiTasks?.filter((t) => t.hackathonId === h.id) || [];
              const completed = hackathonTasks.filter(
                (t) => t.status === "completed"
              ).length;
              const total = hackathonTasks.length;
              const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

              return {
                id: h.id,
                hackathonName: h.hackathonName,
                platform: h.platform || "Hackathon",
                status: h.status === "active" ? "Live" : h.status,
                stage: h.stages?.[0]?.stageName || "General",
                dueDate: h.stages?.[0]?.deadline || "Not declared",
                completedTasks: completed,
                totalTasks: total,
                progressPercent: percent,
                members:
                  members
                    ?.map((m) =>
                      m.userName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                    )
                    .slice(0, 4) || ["U"]
              };
            });
            setHackathons(formattedHackathons);
          }

          if (apiTasks && apiTasks.length > 0) {
            const memberTasks = currentMemberId
              ? apiTasks.filter((t) => t.assignedToId === currentMemberId)
              : apiTasks;

            const formattedTasks = memberTasks.map((t) => ({
              id: t.id,
              hackathonId: t.hackathonId,
              title: t.title,
              priority: t.priority || "medium",
              due: t.createdAt
                ? `Created ${new Date(t.createdAt).toLocaleDateString()}`
                : "Active",
              status:
                t.status === "todo"
                  ? "pending"
                  : t.status === "inprogress"
                  ? "in-progress"
                  : t.status
            }));
            setApiTasksList(formattedTasks);
            setApiTasksLoaded(true);

            const pendingCount = apiTasks.filter(
              (t) => t.status === "todo" || t.status === "inprogress"
            ).length;
            const completedCount = apiTasks.filter(
              (t) => t.status === "completed"
            ).length;

            setStats({
              activeHackathonsCount: apiHackathons?.length || 0,
              pendingTasksCount: pendingCount,
              completedTasksCount: completedCount,
              upcomingDeadlinesCount: apiHackathons?.length || 0
            });
          }
        }
      } catch (error) {
        console.error("Error setting dashboard state from API: ", error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const tasks = apiTasksLoaded ? apiTasksList : wsTasks;

  const toggleTaskStatus = (task) => {
    const nextStatus = task.status === "completed" ? "in-progress" : "completed";
    if (apiTasksLoaded) {
      setApiTasksList((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
      );
    } else {
      updateTask(task.id, { status: nextStatus });
    }
  };

  const inProgressTasks = tasks.filter(
    (t) => t.status === "inprogress" || t.status === "in-progress" || t.status === "in-review"
  );
  const pendingTasks = tasks.filter(
    (t) => t.status === "pending" || t.status === "todo" || t.status === "blocked"
  );

  if (loading) {
    return (
      <div
        className="dashboard-container"
        style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}
      >
        <p style={{ color: "var(--text-secondary)", fontSize: "1.2rem", fontWeight: "600" }}>
          Loading dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dash-content">
        {/* Welcome Section */}
        <header className="dash-welcome-section" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "16px" }}>
          <div>
            <h1 className="dash-welcome-title">
              Welcome, <span>{teamName}</span>
            </h1>
            <p className="dash-welcome-subtitle">
              Hello {memberName}, here is what&apos;s happening across your team workspace today.
            </p>
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <Link to="/ai-assistant" className="ht-btn ht-btn-sm">AI Assistant</Link>
            <Link to="/team-chat" className="ht-btn ht-btn-sm">Team Chat</Link>
            <Link to="/planner" className="ht-btn ht-btn-sm">AI Planner</Link>
            <Link to="/analytics" className="ht-btn ht-btn-sm">Analytics</Link>
            <Link to="/growth" className="ht-btn ht-btn-sm ht-btn-primary">My Growth</Link>
          </div>
        </header>

        {/* Stats Grid */}
        <section className="dash-stats-grid">
          <div className="dash-stat-card">
            <div className="dash-stat-icon-wrapper">
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5a3 3 0 10-3 3h3zm0-3a1 1 0 100-2 1 1 0 000 2z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 21v-8a3 3 0 00-3-3H8a3 3 0 00-3 3v8" />
              </svg>
            </div>
            <span className="dash-stat-num">{stats.activeHackathonsCount}</span>
            <span className="dash-stat-label">Active Hackathons</span>
            <span className="dash-stat-footer blue">Workspace ready</span>
          </div>

          <div className="dash-stat-card">
            <div className="dash-stat-icon-wrapper">
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <span className="dash-stat-num">{stats.pendingTasksCount}</span>
            <span className="dash-stat-label">Pending Tasks</span>
            <span className="dash-stat-footer orange">Across active stages</span>
          </div>

          <div className="dash-stat-card">
            <div className="dash-stat-icon-wrapper">
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2" />
              </svg>
            </div>
            <span className="dash-stat-num">{stats.completedTasksCount}</span>
            <span className="dash-stat-label">Completed Tasks</span>
            <span className="dash-stat-footer teal">Verified milestones</span>
          </div>

          <div className="dash-stat-card">
            <div className="dash-stat-icon-wrapper">
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="dash-stat-num">{stats.upcomingDeadlinesCount}</span>
            <span className="dash-stat-label">Upcoming Deadlines</span>
            <span className="dash-stat-footer purple">Next: Dec 18</span>
          </div>
        </section>

        {/* Main Sections */}
        <div className="dash-sections-grid">
          {/* Active Hackathons Section */}
          <div className="dash-section-box">
            <h2>
              Active Hackathons
              <Link to="/hackathons" className="dash-view-all">
                View all &rsaquo;
              </Link>
            </h2>

            <div className="dash-hackathon-list">
              {hackathons.map((hack) => (
                <Link
                  to={`/hackathon/${hack.id}`}
                  className="dash-hackathon-card"
                  key={hack.id}
                  style={{ display: "block", textDecoration: "none", color: "inherit" }}
                >
                  <div className="dash-hackathon-header">
                    <div className="dash-hack-title-wrap">
                      <span className="dash-hack-title">{hack.hackathonName}</span>
                      <span className="dash-hack-badge">{hack.status}</span>
                    </div>
                  </div>

                  <p className="dash-hack-meta">
                    {hack.platform} <span>&bull;</span> Stage: {hack.stage} <span>&bull;</span> Due: {hack.dueDate}
                  </p>

                  <div className="dash-hack-progress-label">
                    <span>
                      Tasks: {hack.completedTasks}/{hack.totalTasks}
                    </span>
                    <span className="dash-hack-progress-percent">
                      {hack.progressPercent}%
                    </span>
                  </div>

                  <div className="dash-hack-progress-bar">
                    <div
                      className="dash-hack-progress-bar-fill"
                      style={{ width: `${hack.progressPercent}%` }}
                    />
                  </div>

                  <div className="dash-avatars-stack">
                    {hack.members.map((initial, index) => (
                      <div
                        className={`dash-avatar-item ${
                          index === 0 ? "ac" : index === 1 ? "jk" : index === 2 ? "mr" : "pl"
                        }`}
                        key={index}
                      >
                        {initial}
                      </div>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Member Tasks Section */}
          <div className="dash-section-box">
            <h2>Your Tasks</h2>

            <div className="dash-tasks-card">
              {inProgressTasks.length > 0 && (
                <div className="dash-tasks-group">
                  <div className="dash-tasks-group-title">In Progress / Review</div>
                  <div className="dash-task-list">
                    {inProgressTasks.map((task) => {
                      const linkedSnippet = getLinkedSnippetForTask(task);
                      return (
                        <div className="dash-task-item" key={task.id}>
                          <div
                            className="dash-task-checkbox"
                            onClick={() => toggleTaskStatus(task)}
                          />
                          <div className="dash-task-content">
                            <div
                              className="dash-task-title"
                              style={{ cursor: "pointer" }}
                              onClick={() => setSelectedTaskModal(task)}
                            >
                              {task.title}
                            </div>
                            <div className="dash-task-meta-row">
                              <span className={`dash-task-priority ${task.priority}`}>
                                {task.priority}
                              </span>
                              <span className="dash-task-due">{task.dueLabel || task.due}</span>
                            </div>
                            {linkedSnippet && (
                              <button
                                type="button"
                                className="task-snippet-pill"
                                onClick={() => setActiveSnippetModal(linkedSnippet)}
                              >
                                <span>&lt;/&gt;</span>
                                <span>
                                  {linkedSnippet.filename} &middot; {linkedSnippet.languageLabel}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {pendingTasks.length > 0 && (
                <div className="dash-tasks-group">
                  <div className="dash-tasks-group-title">Todo / Blocked</div>
                  <div className="dash-task-list">
                    {pendingTasks.map((task) => {
                      const linkedSnippet = getLinkedSnippetForTask(task);
                      return (
                        <div className="dash-task-item" key={task.id}>
                          <div
                            className="dash-task-checkbox"
                            onClick={() => toggleTaskStatus(task)}
                          />
                          <div className="dash-task-content">
                            <div
                              className="dash-task-title"
                              style={{ cursor: "pointer" }}
                              onClick={() => setSelectedTaskModal(task)}
                            >
                              {task.title}
                            </div>
                            <div className="dash-task-meta-row">
                              <span className={`dash-task-priority ${task.priority}`}>
                                {task.priority}
                              </span>
                              <span className="dash-task-due">{task.dueLabel || task.due}</span>
                            </div>
                            {linkedSnippet && (
                              <button
                                type="button"
                                className="task-snippet-pill"
                                onClick={() => setActiveSnippetModal(linkedSnippet)}
                              >
                                <span>&lt;/&gt;</span>
                                <span>
                                  {linkedSnippet.filename} &middot; {linkedSnippet.languageLabel}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {inProgressTasks.length === 0 && pendingTasks.length === 0 && (
                <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", textAlign: "center", padding: "12px 0" }}>
                  All caught up! No active tasks.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <TaskDetailModal
        task={selectedTaskModal}
        onClose={() => setSelectedTaskModal(null)}
        onOpenSnippet={(snip) => setActiveSnippetModal(snip)}
      />

      <LinkedSnippetModal
        snippet={activeSnippetModal}
        onClose={() => setActiveSnippetModal(null)}
      />
    </div>
  );
};

export default Dashboard;
