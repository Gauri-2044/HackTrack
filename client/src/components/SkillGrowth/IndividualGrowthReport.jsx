import toast from "react-hot-toast";
import { useWorkspace } from "../../context/workspaceStore";

function IndividualGrowthReport({ open, onClose }) {
  const { skills, skillEvidence, growthPrivacy, projects, tasks } = useWorkspace();

  if (!open) return null;

  const studentName = localStorage.getItem("userName") || "Alex Chen";
  const teamName = localStorage.getItem("teamName") || "TechBinder";
  const completedTasks = tasks.filter((t) => t.status === "completed");

  const practiced = skills.filter((s) => s.status === "Practiced");
  const demonstrated = skills.filter((s) => s.status === "Demonstrated");
  const improved = skills.filter((s) => s.status === "Improved");
  const verified = skills.filter((s) => s.status === "Mentor Verified");

  const handleDownload = () => {
    const lines = [
      `HACKTRACK INDIVIDUAL SKILL GROWTH REPORT`,
      `========================================`,
      `Student: ${studentName} | Team: ${teamName}`,
      `Hackathons Participated: ${projects.map((p) => p.hackathonName).join(", ")}`,
      `Completed Tasks Tracked: ${completedTasks.length}`,
      ``,
      `SKILL STATUS SUMMARY`,
      `- Mentor Verified (${verified.length}): ${verified.map((s) => s.name).join(", ") || "None"}`,
      `- Improved (${improved.length}): ${improved.map((s) => s.name).join(", ") || "None"}`,
      `- Demonstrated (${demonstrated.length}): ${demonstrated.map((s) => s.name).join(", ") || "None"}`,
      `- Practiced (${practiced.length}): ${practiced.map((s) => s.name).join(", ") || "None"}`,
      ``,
      `VERIFIED EVIDENCE & REFLECTIONS`,
      ...skillEvidence.map(
        (ev) =>
          `* [${ev.status}] ${ev.skillName} — ${ev.taskTitle} (${ev.hackathonName})\n` +
          `  Review: ${ev.reviewAssessment}\n` +
          (growthPrivacy.shareEvidenceLinks ? `  Repo/PR: ${ev.repoLink}\n` : "") +
          (growthPrivacy.shareReflections ? `  Reflection: ${ev.reflectionNote}\n` : "")
      )
    ].join("\n");

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${studentName.toLowerCase().replace(/\s+/g, "_")}_growth_report.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Downloaded growth report");
  };

  return (
    <div className="ht-modal-backdrop" onClick={onClose}>
      <div
        className="ht-modal-panel"
        style={{ maxWidth: "900px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="no-print"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            marginBottom: "18px",
            paddingBottom: "12px",
            borderBottom: "1px solid var(--border-color)"
          }}
        >
          <span className="ht-pill teal">Print-Ready Student Growth Portfolio</span>
          <div style={{ display: "flex", gap: "8px" }}>
            <button type="button" className="ht-btn ht-btn-sm" onClick={handleDownload}>
              Download Report
            </button>
            <button type="button" className="ht-btn ht-btn-sm ht-btn-primary" onClick={() => window.print()}>
              Print Report
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{ background: "none", border: "none", color: "var(--text-muted)", fontSize: "1.5rem", cursor: "pointer" }}
              aria-label="Close growth report"
            >
              &times;
            </button>
          </div>
        </div>

        {/* Profile Summary */}
        <div style={{ marginBottom: "20px" }}>
          <h2 style={{ margin: 0, fontSize: "1.55rem", fontWeight: 800, color: "var(--text-primary)" }}>
            {studentName} &mdash; Skill Growth Report
          </h2>
          <p style={{ margin: "4px 0 0", color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            Team {teamName} &middot; {projects.length} Hackathons &middot; {tasks.length} Tracked Tasks ({completedTasks.length} completed)
          </p>
        </div>

        {/* Status Buckets */}
        <div className="ht-grid-2" style={{ marginBottom: "20px" }}>
          <div className="ht-card" style={{ padding: "14px", background: "var(--bg-tertiary)" }}>
            <div className="ht-label">Mentor Verified ({verified.length})</div>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {verified.map((s) => <span key={s.id} className="ht-pill teal">{s.name}</span>)}
            </div>
          </div>
          <div className="ht-card" style={{ padding: "14px", background: "var(--bg-tertiary)" }}>
            <div className="ht-label">Improved ({improved.length})</div>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {improved.map((s) => <span key={s.id} className="ht-pill purple">{s.name}</span>)}
            </div>
          </div>
          <div className="ht-card" style={{ padding: "14px", background: "var(--bg-tertiary)" }}>
            <div className="ht-label">Demonstrated ({demonstrated.length})</div>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {demonstrated.map((s) => <span key={s.id} className="ht-pill blue">{s.name}</span>)}
            </div>
          </div>
          <div className="ht-card" style={{ padding: "14px", background: "var(--bg-tertiary)" }}>
            <div className="ht-label">Practiced ({practiced.length})</div>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {practiced.map((s) => <span key={s.id} className="ht-pill orange">{s.name}</span>)}
            </div>
          </div>
        </div>

        {/* Projects & Technical Contributions */}
        <div className="ht-card" style={{ padding: "16px", background: "var(--bg-tertiary)", marginBottom: "20px" }}>
          <div className="ht-label">Hackathons &amp; Projects Worked On</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "6px" }}>
            {projects.map((p) => (
              <div key={p.id} style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", fontSize: "0.86rem" }}>
                <strong style={{ color: "var(--text-primary)" }}>{p.hackathonName} &mdash; {p.projectName}</strong>
                <span style={{ color: "var(--text-muted)" }}>{p.theme}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Evidence & Reflections */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div className="ht-label">Evidence, Mentor Feedback &amp; Learning Reflections</div>
          {skillEvidence.map((ev) => (
            <div
              key={ev.id}
              style={{
                padding: "14px",
                borderRadius: "12px",
                background: "var(--bg-tertiary)",
                border: "1px solid var(--border-color)"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: "8px", flexWrap: "wrap", marginBottom: "6px" }}>
                <strong style={{ color: "var(--text-primary)" }}>
                  {ev.skillName} &middot; {ev.taskTitle}
                </strong>
                <span className="ht-pill teal">{ev.status}</span>
              </div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "4px" }}>
                {ev.hackathonName} &middot; {ev.projectName}
              </div>
              <p style={{ margin: "0 0 4px", fontSize: "0.83rem", color: "var(--text-secondary)" }}>
                <strong>Assessment:</strong> {ev.reviewAssessment}
              </p>
              <p style={{ margin: "0 0 4px", fontSize: "0.83rem", color: "var(--text-secondary)" }}>
                <strong>Mentor Feedback:</strong> {ev.mentorFeedback}
              </p>
              {growthPrivacy.shareEvidenceLinks && (
                <div style={{ fontSize: "0.8rem", color: "var(--accent-blue)", marginBottom: "4px" }}>
                  Repo / PR: {ev.repoLink}
                </div>
              )}
              {growthPrivacy.shareReflections && (
                <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--accent-teal)", fontStyle: "italic" }}>
                  Reflection: &ldquo;{ev.reflectionNote}&rdquo;
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default IndividualGrowthReport;
