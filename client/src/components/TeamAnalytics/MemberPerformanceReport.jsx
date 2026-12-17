import { useState } from "react";
import toast from "react-hot-toast";
import { MOCK_MEMBER_ANALYTICS } from "../../data/mockAnalyticsData";
import { useWorkspace } from "../../context/workspaceStore";

function MemberPerformanceReport({ member, onClose }) {
  const { projects } = useWorkspace();
  const [dateRange, setDateRange] = useState("Dec 10 – Dec 18, 2025");
  const [selectedProject, setSelectedProject] = useState("All Projects");

  if (!member) return null;

  const details = MOCK_MEMBER_ANALYTICS[member.id] || MOCK_MEMBER_ANALYTICS[1];
  const maxVelocity = Math.max(
    1,
    ...details.weeklyVelocity.map((v) => v.completed)
  );

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadReport = () => {
    const text = [
      `HACKTRACK MEMBER PERFORMANCE REPORT (FRONTEND PROTOTYPE)`,
      `======================================================`,
      `Name: ${member.userName}`,
      `Role: ${member.role}`,
      `Skills: ${member.skills.join(", ")}`,
      `Project Filter: ${selectedProject}`,
      `Reporting Period: ${dateRange}`,
      ``,
      `TASK PERFORMANCE`,
      `- Assigned: ${member.assignedCount}`,
      `- Completed: ${member.completedCount}`,
      `- In Progress: ${member.inProgressCount}`,
      `- Overdue: ${member.overdueCount}`,
      `- Missed Deadlines: ${details.missedDeadlines}`,
      `- On-Time Completion Rate: ${member.onTimeRate}%`,
      ``,
      `CONTRIBUTION ANALYSIS`,
      `- Effort Logged: ${details.effortHoursLogged}h`,
      `- Approved Reviews: ${member.approvedReviews}`,
      `- Collaboration: ${details.collaborationActivity}`,
      `- Reported Blockers: ${details.reportedBlockers}`,
      `- Evidence:`,
      ...details.evidenceItems.map((item) => `  * ${item}`),
      ``,
      `SAMPLE AI INSIGHTS (PROTOTYPE)`,
      ...details.sampleAIInsights.map((ins) => `  * ${ins}`)
    ].join("\n");

    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${member.userName.toLowerCase().replace(/\s+/g, "_")}_performance_report.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Downloaded performance report");
  };

  const onTimeTotal = Math.max(
    1,
    details.onTimeVsLate.onTime + details.onTimeVsLate.late + details.onTimeVsLate.active
  );

  return (
    <div className="ht-modal-backdrop" onClick={onClose}>
      <div
        className="ht-modal-panel"
        style={{ maxWidth: "920px" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Action Bar */}
        <div
          className="no-print"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
            paddingBottom: "14px",
            marginBottom: "18px",
            borderBottom: "1px solid var(--border-color)"
          }}
        >
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            <select
              className="ht-select"
              style={{ width: "auto", padding: "6px 10px", fontSize: "0.78rem" }}
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
            >
              <option value="Dec 10 – Dec 18, 2025">Dec 10 – Dec 18, 2025</option>
              <option value="Last 30 Days">Last 30 Days</option>
              <option value="All Sprint Cycles">All Sprint Cycles</option>
            </select>

            <select
              className="ht-select"
              style={{ width: "auto", padding: "6px 10px", fontSize: "0.78rem" }}
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
            >
              <option value="All Projects">All Projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.projectName}>
                  {p.hackathonName} ({p.projectName})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button type="button" className="ht-btn ht-btn-sm" onClick={handleDownloadReport}>
              Download Report
            </button>
            <button type="button" className="ht-btn ht-btn-sm ht-btn-primary" onClick={handlePrint}>
              Print Report
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: "none",
                border: "none",
                color: "var(--text-muted)",
                fontSize: "1.5rem",
                cursor: "pointer",
                marginLeft: "4px"
              }}
              aria-label="Close member report"
            >
              &times;
            </button>
          </div>
        </div>

        {/* Member Overview */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px", flexWrap: "wrap", marginBottom: "20px" }}>
          <div>
            <span className="ht-pill teal" style={{ marginBottom: "8px" }}>
              Individual Performance Report
            </span>
            <h2 style={{ margin: 0, fontSize: "1.5rem", fontWeight: 800, color: "var(--text-primary)" }}>
              {member.userName}
            </h2>
            <p style={{ margin: "4px 0 10px", color: "var(--text-secondary)", fontSize: "0.88rem" }}>
              {member.role} &middot; {selectedProject} &middot; Period: {dateRange}
            </p>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {member.skills.map((sk) => (
                <span key={sk} className="ht-pill blue">{sk}</span>
              ))}
            </div>
          </div>

          <div className="ht-card" style={{ padding: "14px 18px", minWidth: "190px", background: "var(--bg-tertiary)" }}>
            <div className="ht-label">On-Time Delivery</div>
            <div style={{ fontSize: "1.8rem", fontWeight: 900, color: "var(--accent-teal)" }}>
              {member.onTimeRate}%
            </div>
            <div style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>
              {member.approvedReviews} approved reviews
            </div>
          </div>
        </div>

        {/* Task Performance Stats */}
        <div className="ht-grid-3" style={{ marginBottom: "20px" }}>
          <div className="ht-card" style={{ padding: "14px", background: "var(--bg-tertiary)" }}>
            <div className="ht-label">Task Breakdown</div>
            <div style={{ fontSize: "0.86rem", color: "var(--text-primary)", fontWeight: 700 }}>
              Assigned: {member.assignedCount} &middot; Completed: {member.completedCount}
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "4px" }}>
              In Progress: {member.inProgressCount} &middot; Overdue: {member.overdueCount} &middot; Missed: {details.missedDeadlines}
            </div>
          </div>

          <div className="ht-card" style={{ padding: "14px", background: "var(--bg-tertiary)" }}>
            <div className="ht-label">Effort &amp; Complexity</div>
            <div style={{ fontSize: "0.86rem", color: "var(--text-primary)", fontWeight: 700 }}>
              {details.effortHoursLogged} hrs estimated effort
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "4px" }}>
              High: {details.complexityMix.high} &middot; Med: {details.complexityMix.medium} &middot; Low: {details.complexityMix.low}
            </div>
          </div>

          <div className="ht-card" style={{ padding: "14px", background: "var(--bg-tertiary)" }}>
            <div className="ht-label">Collaboration &amp; Blockers</div>
            <div style={{ fontSize: "0.82rem", color: "var(--text-primary)", fontWeight: 600 }}>
              {details.collaborationActivity}
            </div>
            <div style={{ fontSize: "0.76rem", color: "var(--accent-orange)", marginTop: "4px" }}>
              {details.reportedBlockers}
            </div>
          </div>
        </div>

        {/* 4 Visualizations */}
        <div className="ht-grid-2" style={{ marginBottom: "20px" }}>
          {/* 1. Tasks Completed by Milestone */}
          <div className="ht-card" style={{ padding: "16px", background: "var(--bg-tertiary)" }}>
            <div className="ht-label">1. Task Completion by Milestone</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "8px" }}>
              {details.milestonesBreakdown.map((m) => {
                const pct = m.total > 0 ? Math.round((m.completed / m.total) * 100) : 100;
                return (
                  <div key={m.milestone}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", marginBottom: "4px" }}>
                      <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>{m.milestone}</span>
                      <span style={{ color: "var(--accent-teal)" }}>{m.completed}/{m.total}</span>
                    </div>
                    <div className="ht-progress-track">
                      <div className="ht-progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. On-Time vs Late Chart */}
          <div className="ht-card" style={{ padding: "16px", background: "var(--bg-tertiary)" }}>
            <div className="ht-label">2. On-Time vs Late Delivery</div>
            <div style={{ display: "flex", alignItems: "center", gap: "18px", marginTop: "12px" }}>
              <svg width="96" height="96" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="4" />
                <circle
                  cx="18"
                  cy="18"
                  r="15.9"
                  fill="none"
                  stroke="var(--accent-teal)"
                  strokeWidth="4"
                  strokeDasharray={`${(details.onTimeVsLate.onTime / onTimeTotal) * 100} 100`}
                  transform="rotate(-90 18 18)"
                />
                <text x="18" y="20" textAnchor="middle" fill="var(--text-primary)" fontSize="7" fontWeight="800">
                  {member.onTimeRate}%
                </text>
              </svg>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "0.82rem" }}>
                <span style={{ color: "var(--accent-teal)", fontWeight: 700 }}>
                  ● On-Time Completed: {details.onTimeVsLate.onTime}
                </span>
                <span style={{ color: "var(--accent-pink)", fontWeight: 700 }}>
                  ● Late / Overdue: {details.onTimeVsLate.late}
                </span>
                <span style={{ color: "var(--accent-blue)", fontWeight: 700 }}>
                  ● Active / In Progress: {details.onTimeVsLate.active}
                </span>
              </div>
            </div>
          </div>

          {/* 3. Work Types / Workload Distribution */}
          <div className="ht-card" style={{ padding: "16px", background: "var(--bg-tertiary)" }}>
            <div className="ht-label">3. Contribution &amp; Workload Distribution</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "8px" }}>
              {details.workTypes.map((wt) => (
                <div key={wt.label}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", marginBottom: "4px" }}>
                    <span style={{ color: "var(--text-primary)" }}>{wt.label}</span>
                    <span style={{ color: "var(--accent-blue)", fontWeight: 700 }}>{wt.pct}%</span>
                  </div>
                  <div className="ht-progress-track">
                    <div className="ht-progress-fill" style={{ width: `${wt.pct}%`, background: "var(--accent-blue)" }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Performance Over Time */}
          <div className="ht-card" style={{ padding: "16px", background: "var(--bg-tertiary)" }}>
            <div className="ht-label">4. Cumulative Progress Over Sprint</div>
            <svg width="100%" height="110" viewBox="0 0 260 110" style={{ marginTop: "6px" }}>
              {details.weeklyVelocity.map((pt, i) => {
                const barH = Math.round((pt.completed / maxVelocity) * 65);
                const x = 22 + i * 60;
                const y = 80 - barH;
                return (
                  <g key={pt.label}>
                    <rect x={x} y={y} width="28" height={barH} rx="6" fill="var(--accent-purple)" />
                    <text x={x + 14} y={y - 5} textAnchor="middle" fill="var(--text-primary)" fontSize="9" fontWeight="700">
                      {pt.completed}
                    </text>
                    <text x={x + 14} y={98} textAnchor="middle" fill="var(--text-muted)" fontSize="9">
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Evidence + Sample AI Insights */}
        <div className="ht-grid-2">
          <div className="ht-card" style={{ padding: "16px", background: "var(--bg-tertiary)" }}>
            <div className="ht-label">Contribution Evidence</div>
            <ul style={{ margin: "6px 0 0", paddingLeft: "18px", color: "var(--text-secondary)", fontSize: "0.84rem", display: "flex", flexDirection: "column", gap: "6px" }}>
              {details.evidenceItems.map((ev, i) => (
                <li key={i}>{ev}</li>
              ))}
            </ul>
          </div>

          <div className="ht-card" style={{ padding: "16px", background: "var(--bg-tertiary)", borderColor: "rgba(139, 92, 246, 0.3)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
              <div className="ht-label" style={{ margin: 0, color: "var(--accent-purple)" }}>
                Sample AI Insights (Frontend Prototype)
              </div>
              <span className="ht-pill purple" style={{ fontSize: "0.68rem" }}>Simulated</span>
            </div>
            <ul style={{ margin: "6px 0 0", paddingLeft: "18px", color: "var(--text-secondary)", fontSize: "0.84rem", display: "flex", flexDirection: "column", gap: "6px" }}>
              {details.sampleAIInsights.map((insight, i) => (
                <li key={i}>{insight}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MemberPerformanceReport;
