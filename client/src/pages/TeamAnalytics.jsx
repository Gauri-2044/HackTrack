import { useState, useMemo } from "react";
import "../styles/Platform.css";
import { useWorkspace } from "../context/workspaceStore";
import { PERFORMANCE_DIMENSIONS } from "../data/mockAnalyticsData";
import MemberPerformanceReport from "../components/TeamAnalytics/MemberPerformanceReport";

function getInitials(name = "") {
  return (
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U"
  );
}

function TeamAnalytics() {
  const { projects, tasks, members } = useWorkspace();

  const [hackathonFilter, setHackathonFilter] = useState("all");
  const [projectFilter, setProjectFilter] = useState("all");
  const [milestoneFilter, setMilestoneFilter] = useState("all");
  const [dateRangeFilter, setDateRangeFilter] = useState("all");
  const [memberFilter, setMemberFilter] = useState("all");
  const [selectedReportMember, setSelectedReportMember] = useState(null);

  const milestoneOptions = useMemo(() => {
    const names = new Set(tasks.map((t) => t.milestoneName).filter(Boolean));
    return [...names];
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (hackathonFilter !== "all" && String(t.hackathonId) !== String(hackathonFilter)) return false;
      if (projectFilter !== "all" && t.projectName !== projectFilter) return false;
      if (milestoneFilter !== "all" && t.milestoneName !== milestoneFilter) return false;
      if (memberFilter !== "all" && String(t.assignedToId) !== String(memberFilter)) return false;
      if (dateRangeFilter === "this-week" && t.deadline && t.deadline.startsWith("2026-01")) return false;
      return true;
    });
  }, [tasks, hackathonFilter, projectFilter, milestoneFilter, memberFilter, dateRangeFilter]);

  const metrics = useMemo(() => {
    const total = filteredTasks.length;
    const completed = filteredTasks.filter((t) => t.status === "completed").length;
    const inProgress = filteredTasks.filter(
      (t) => t.status === "in-progress" || t.status === "in-review"
    ).length;
    const blocked = filteredTasks.filter((t) => t.status === "blocked").length;
    const overdue = filteredTasks.filter(
      (t) => t.status !== "completed" && t.dueLabel?.toLowerCase().includes("today")
    ).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, inProgress, overdue, blocked, completionRate };
  }, [filteredTasks]);

  const memberRows = useMemo(() => {
    const list =
      memberFilter === "all"
        ? members
        : members.filter((m) => String(m.id) === String(memberFilter));

    return list.map((m) => {
      const mTasks = filteredTasks.filter((t) => Number(t.assignedToId) === Number(m.id));
      const useFiltered =
        hackathonFilter !== "all" ||
        projectFilter !== "all" ||
        milestoneFilter !== "all";
      const assigned = useFiltered ? mTasks.length : m.assignedCount;
      const completed = useFiltered
        ? mTasks.filter((t) => t.status === "completed").length
        : m.completedCount;
      const inProgress = useFiltered
        ? mTasks.filter((t) => t.status === "in-progress" || t.status === "in-review").length
        : m.inProgressCount;
      const overdue = useFiltered
        ? mTasks.filter((t) => t.status === "blocked").length
        : m.overdueCount;

      return {
        ...m,
        displayAssigned: assigned,
        displayCompleted: completed,
        displayInProgress: inProgress,
        displayOverdue: overdue
      };
    });
  }, [members, memberFilter, filteredTasks, hackathonFilter, projectFilter, milestoneFilter]);

  return (
    <div className="dash-content ht-page">
      <div className="ht-page-header">
        <div>
          <div className="ht-badge-row" style={{ marginBottom: "8px" }}>
            <span className="ht-pill blue">Team Performance Analytics</span>
            <span className="ht-pill">Transparent Multi-Dimension View</span>
          </div>
          <h1 className="ht-page-title">
            Team <span>Analytics</span>
          </h1>
          <p className="ht-page-subtitle">
            Monitor milestone completion, workload balance, review approvals, and individual contribution reports.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="ht-card" style={{ marginBottom: "24px", padding: "16px 20px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "12px" }}>
          <div>
            <label className="ht-label" htmlFor="ana-hack">Hackathon</label>
            <select id="ana-hack" className="ht-select" value={hackathonFilter} onChange={(e) => setHackathonFilter(e.target.value)}>
              <option value="all">All Hackathons</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.hackathonName}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="ht-label" htmlFor="ana-proj">Project</label>
            <select id="ana-proj" className="ht-select" value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)}>
              <option value="all">All Projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.projectName}>{p.projectName}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="ht-label" htmlFor="ana-mile">Milestone</label>
            <select id="ana-mile" className="ht-select" value={milestoneFilter} onChange={(e) => setMilestoneFilter(e.target.value)}>
              <option value="all">All Milestones</option>
              {milestoneOptions.map((ms) => (
                <option key={ms} value={ms}>{ms}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="ht-label" htmlFor="ana-date">Date Range</label>
            <select id="ana-date" className="ht-select" value={dateRangeFilter} onChange={(e) => setDateRangeFilter(e.target.value)}>
              <option value="all">All Dates</option>
              <option value="this-week">Current Sprint Window</option>
            </select>
          </div>

          <div>
            <label className="ht-label" htmlFor="ana-mem">Team Member</label>
            <select id="ana-mem" className="ht-select" value={memberFilter} onChange={(e) => setMemberFilter(e.target.value)}>
              <option value="all">All Members</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.userName}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Top-Level Analytics Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: "16px", marginBottom: "28px" }}>
        <div className="ht-card">
          <div className="ht-label">Total Tasks</div>
          <div style={{ fontSize: "2rem", fontWeight: 900, color: "var(--text-primary)" }}>{metrics.total}</div>
          <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Across filtered scope</div>
        </div>

        <div className="ht-card">
          <div className="ht-label">Completed Tasks</div>
          <div style={{ fontSize: "2rem", fontWeight: 900, color: "var(--accent-teal)" }}>{metrics.completed}</div>
          <div style={{ fontSize: "0.78rem", color: "var(--accent-teal)" }}>Approved &amp; done</div>
        </div>

        <div className="ht-card">
          <div className="ht-label">In Progress</div>
          <div style={{ fontSize: "2rem", fontWeight: 900, color: "var(--accent-blue)" }}>{metrics.inProgress}</div>
          <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Active + In Review</div>
        </div>

        <div className="ht-card">
          <div className="ht-label">Overdue Tasks</div>
          <div style={{ fontSize: "2rem", fontWeight: 900, color: "var(--accent-orange)" }}>{metrics.overdue}</div>
          <div style={{ fontSize: "0.78rem", color: "var(--accent-orange)" }}>Due / needs check-in</div>
        </div>

        <div className="ht-card">
          <div className="ht-label">Blocked Tasks</div>
          <div style={{ fontSize: "2rem", fontWeight: 900, color: "var(--accent-pink)" }}>{metrics.blocked}</div>
          <div style={{ fontSize: "0.78rem", color: "var(--accent-pink)" }}>Dependency waiting</div>
        </div>

        <div className="ht-card">
          <div className="ht-label">Completion Rate</div>
          <div style={{ fontSize: "2rem", fontWeight: 900, color: "var(--accent-purple)" }}>{metrics.completionRate}%</div>
          <div className="ht-progress-track" style={{ marginTop: "8px" }}>
            <div className="ht-progress-fill" style={{ width: `${metrics.completionRate}%`, background: "var(--accent-purple)" }} />
          </div>
        </div>
      </div>

      {/* Team Performance Table */}
      <div className="ht-card" style={{ marginBottom: "28px" }}>
        <div className="ht-card-title">
          <span>Member Contribution &amp; Workload Table</span>
          <span className="ht-pill teal">Click any member for full report</span>
        </div>

        <div className="ht-table-wrap">
          <table className="ht-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Assigned</th>
                <th>Completed</th>
                <th>In Progress</th>
                <th>Overdue</th>
                <th>On-Time Rate</th>
                <th>Workload</th>
                <th>Skills Contributed</th>
                <th>Reviews</th>
                <th>Report</th>
              </tr>
            </thead>
            <tbody>
              {memberRows.map((member) => (
                <tr
                  key={member.id}
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelectedReportMember(member)}
                >
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <div className="chat-avatar" style={{ width: "32px", height: "32px" }}>
                        {getInitials(member.userName)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: "var(--text-primary)" }}>{member.userName}</div>
                        <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>{member.role}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontWeight: 700, color: "var(--text-primary)" }}>{member.displayAssigned}</td>
                  <td style={{ fontWeight: 700, color: "var(--accent-teal)" }}>{member.displayCompleted}</td>
                  <td style={{ fontWeight: 700, color: "var(--accent-blue)" }}>{member.displayInProgress}</td>
                  <td style={{ fontWeight: 700, color: member.displayOverdue > 0 ? "var(--accent-pink)" : "var(--text-muted)" }}>
                    {member.displayOverdue}
                  </td>
                  <td>
                    <span className="ht-pill teal">{member.onTimeRate}%</span>
                  </td>
                  <td style={{ minWidth: "120px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", marginBottom: "4px" }}>
                      <span>{member.currentWorkload}%</span>
                    </div>
                    <div className="ht-progress-track">
                      <div
                        className="ht-progress-fill"
                        style={{
                          width: `${member.currentWorkload}%`,
                          background: member.currentWorkload >= 70 ? "var(--accent-orange)" : "var(--accent-teal)"
                        }}
                      />
                    </div>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", maxWidth: "200px" }}>
                      {member.skills.slice(0, 3).map((sk) => (
                        <span key={sk} className="ht-pill" style={{ fontSize: "0.68rem", padding: "2px 6px" }}>{sk}</span>
                      ))}
                    </div>
                  </td>
                  <td>{member.approvedReviews} approved</td>
                  <td>
                    <button
                      type="button"
                      className="ht-btn ht-btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedReportMember(member);
                      }}
                    >
                      View Report &rarr;
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 7 Transparent Performance Dimensions */}
      <div className="ht-card">
        <div className="ht-card-title">
          <span>Transparent Evaluation Dimensions</span>
          <span className="ht-pill">No opaque rankings or leaderboards</span>
        </div>
        <div className="ht-grid-auto">
          {PERFORMANCE_DIMENSIONS.map((dim, idx) => (
            <div
              key={dim.id}
              style={{
                padding: "14px",
                borderRadius: "12px",
                background: "var(--bg-tertiary)",
                border: "1px solid var(--border-color)"
              }}
            >
              <div style={{ fontSize: "0.84rem", fontWeight: 800, color: "var(--accent-teal)", marginBottom: "4px" }}>
                {idx + 1}. {dim.name}
              </div>
              <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--text-secondary)", lineHeight: 1.45 }}>
                {dim.meaning}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Member Report Modal */}
      <MemberPerformanceReport
        member={selectedReportMember}
        onClose={() => setSelectedReportMember(null)}
      />
    </div>
  );
}

export default TeamAnalytics;
