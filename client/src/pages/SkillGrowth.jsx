import { useState, useMemo } from "react";
import "../styles/Platform.css";
import { useWorkspace } from "../context/workspaceStore";
import {
  GROWTH_TIMELINE,
  HACKATHON_GROWTH_HISTORY
} from "../data/mockGrowthData";
import IndividualGrowthReport from "../components/SkillGrowth/IndividualGrowthReport";

const STATUS_BADGE_MAP = {
  Practiced: "orange",
  Demonstrated: "blue",
  Improved: "purple",
  "Mentor Verified": "teal"
};

function SkillGrowth() {
  const {
    rolePreview,
    skills,
    skillEvidence,
    growthPrivacy,
    updateEvidenceReflection,
    verifySkillDemo,
    togglePrivacySetting
  } = useWorkspace();

  const [statusFilter, setStatusFilter] = useState("all");
  const [editingEvId, setEditingEvId] = useState(null);
  const [reflectionDraft, setReflectionDraft] = useState("");
  const [reportOpen, setReportOpen] = useState(false);

  const filteredSkills = useMemo(() => {
    if (statusFilter === "all") return skills;
    return skills.filter((s) => s.status === statusFilter);
  }, [skills, statusFilter]);

  const counts = useMemo(
    () => ({
      Practiced: skills.filter((s) => s.status === "Practiced").length,
      Demonstrated: skills.filter((s) => s.status === "Demonstrated").length,
      Improved: skills.filter((s) => s.status === "Improved").length,
      "Mentor Verified": skills.filter((s) => s.status === "Mentor Verified").length
    }),
    [skills]
  );

  const newTechnologies = useMemo(
    () => [...new Set(GROWTH_TIMELINE.flatMap((t) => t.techExplored))],
    []
  );

  return (
    <div className="dash-content ht-page">
      <div className="ht-page-header">
        <div>
          <div className="ht-badge-row" style={{ marginBottom: "8px" }}>
            <span className="ht-pill teal">Individual Skill Growth</span>
            <span className="ht-pill">Evidence-Backed Progression</span>
          </div>
          <h1 className="ht-page-title">
            My <span>Growth Tracker</span>
          </h1>
          <p className="ht-page-subtitle">
            Distinguish skills practiced in tasks from demonstrated, improved, and mentor-verified competencies.
          </p>
        </div>

        <button
          type="button"
          className="ht-btn ht-btn-primary"
          onClick={() => setReportOpen(true)}
        >
          View &amp; Print Growth Report
        </button>
      </div>

      {/* 4 Skill State Summary Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "16px", marginBottom: "24px" }}>
        {[
          { key: "Practiced", desc: "Used while completing a task", color: "var(--accent-orange)" },
          { key: "Demonstrated", desc: "Backed by concrete task/PR output", color: "var(--accent-blue)" },
          { key: "Improved", desc: "Measurable growth vs baseline", color: "var(--accent-purple)" },
          { key: "Mentor Verified", desc: "Attested by mentor or team lead", color: "var(--accent-teal)" }
        ].map((item) => (
          <div
            key={item.key}
            className="ht-card"
            style={{ cursor: "pointer", borderColor: statusFilter === item.key ? item.color : undefined }}
            onClick={() => setStatusFilter((prev) => (prev === item.key ? "all" : item.key))}
          >
            <div className="ht-label">{item.key}</div>
            <div style={{ fontSize: "2rem", fontWeight: 900, color: item.color }}>{counts[item.key]}</div>
            <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{item.desc}</div>
          </div>
        ))}
      </div>

      {/* Privacy & Sharing Controls */}
      <div className="ht-card" style={{ marginBottom: "24px", padding: "16px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: "0.92rem", color: "var(--text-primary)" }}>
              Sharing &amp; Visibility Controls
            </div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
              Choose what is included when exporting or sharing your growth report with mentors or coordinators.
            </div>
          </div>
          <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
            {[
              { key: "shareProfileOverview", label: "Skill Overview" },
              { key: "shareEvidenceLinks", label: "Repo / PR Links" },
              { key: "shareReflections", label: "Personal Reflections" }
            ].map((opt) => (
              <label key={opt.key} style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "0.82rem", color: "var(--text-secondary)", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={!!growthPrivacy[opt.key]}
                  onChange={() => togglePrivacySetting(opt.key)}
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Skill Filter Pills */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "18px" }}>
        {["all", "Mentor Verified", "Improved", "Demonstrated", "Practiced"].map((st) => (
          <button
            key={st}
            type="button"
            className={`ht-btn ht-btn-sm ${statusFilter === st ? "ht-btn-primary" : ""}`}
            onClick={() => setStatusFilter(st)}
          >
            {st === "all" ? "All Skills (10)" : st}
          </button>
        ))}
      </div>

      {/* Skill Profile Grid (Baseline vs Current) */}
      <div className="ht-grid-2" style={{ marginBottom: "28px" }}>
        {filteredSkills.map((skill) => (
          <div key={skill.id} className="ht-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: "var(--text-primary)" }}>
                    {skill.name}
                  </h3>
                  <span className="ht-pill" style={{ fontSize: "0.7rem" }}>{skill.category}</span>
                </div>
                <div style={{ fontSize: "0.76rem", color: "var(--text-muted)", marginTop: "2px" }}>
                  Practiced in {skill.tasksPracticed} tasks &middot; Last used: {skill.lastPracticed}
                </div>
              </div>
              <span className={`ht-pill ${STATUS_BADGE_MAP[skill.status] || "blue"}`}>
                {skill.status}
              </span>
            </div>

            <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--text-secondary)" }}>
              {skill.summary}
            </p>

            {/* Before vs After Bar */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.74rem", color: "var(--text-muted)", marginBottom: "5px" }}>
                <span>Baseline: {skill.baselineLevel}%</span>
                <span style={{ color: "var(--accent-teal)", fontWeight: 700 }}>
                  Current: {skill.currentLevel}% (+{skill.currentLevel - skill.baselineLevel}%)
                </span>
              </div>
              <div className="ht-progress-track" style={{ position: "relative" }}>
                <div
                  className="ht-progress-fill"
                  style={{ width: `${skill.currentLevel}%`, opacity: 0.9 }}
                />
              </div>
            </div>

            {rolePreview === "Team Lead" && skill.status !== "Mentor Verified" && (
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="ht-btn ht-btn-sm"
                  onClick={() => verifySkillDemo(skill.id)}
                >
                  Verify Skill (Lead Preview)
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Growth Visualizations */}
      <div className="ht-grid-2" style={{ marginBottom: "28px" }}>
        <div className="ht-card">
          <div className="ht-card-title">
            <span>Skills Practiced &amp; Improved Over Time</span>
          </div>
          <svg width="100%" height="150" viewBox="0 0 360 150">
            {GROWTH_TIMELINE.map((pt, idx) => {
              const x = 35 + idx * 85;
              const hPracticed = pt.skillsPracticed * 9;
              const hImproved = pt.skillsImproved * 9;
              return (
                <g key={pt.label}>
                  <rect x={x} y={115 - hPracticed} width="22" height={hPracticed} rx="4" fill="var(--accent-blue)" />
                  <rect x={x + 26} y={115 - hImproved} width="22" height={hImproved} rx="4" fill="var(--accent-teal)" />
                  <text x={x + 24} y={134} textAnchor="middle" fill="var(--text-muted)" fontSize="9">
                    {pt.label}
                  </text>
                </g>
              );
            })}
          </svg>
          <div style={{ display: "flex", gap: "16px", fontSize: "0.78rem", color: "var(--text-secondary)" }}>
            <span style={{ color: "var(--accent-blue)", fontWeight: 700 }}>■ Practiced</span>
            <span style={{ color: "var(--accent-teal)", fontWeight: 700 }}>■ Improved</span>
          </div>
        </div>

        <div className="ht-card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div className="ht-card-title" style={{ margin: 0 }}>
            <span>New Technologies Explored &amp; History</span>
          </div>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {newTechnologies.map((tech) => (
              <span key={tech} className="ht-pill purple">{tech}</span>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {HACKATHON_GROWTH_HISTORY.map((hist) => (
              <div
                key={hist.hackathon}
                style={{
                  padding: "12px",
                  borderRadius: "10px",
                  background: "var(--bg-tertiary)",
                  border: "1px solid var(--border-color)"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", fontWeight: 700, color: "var(--text-primary)" }}>
                  <span>{hist.hackathon} &mdash; {hist.project}</span>
                  <span style={{ color: "var(--accent-teal)", fontSize: "0.76rem" }}>{hist.date}</span>
                </div>
                <div style={{ fontSize: "0.76rem", color: "var(--text-muted)", marginBottom: "4px" }}>{hist.role}</div>
                <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                  {hist.highlights.map((h, i) => <li key={i}>{h}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Skill Evidence & Learning Reflections */}
      <div className="ht-card">
        <div className="ht-card-title">
          <span>Skill Evidence &amp; Learning Reflections</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {skillEvidence.map((ev) => (
            <div
              key={ev.id}
              style={{
                padding: "16px",
                borderRadius: "12px",
                background: "var(--bg-tertiary)",
                border: "1px solid var(--border-color)"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "6px" }}>
                <div>
                  <strong style={{ color: "var(--text-primary)", fontSize: "0.95rem" }}>
                    {ev.skillName} &middot; {ev.taskTitle}
                  </strong>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                    {ev.hackathonName} &middot; {ev.projectName}
                  </div>
                </div>
                <span className={`ht-pill ${STATUS_BADGE_MAP[ev.status] || "blue"}`}>{ev.status}</span>
              </div>

              <p style={{ margin: "0 0 6px", fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                <strong>Review:</strong> {ev.reviewAssessment}
              </p>
              <p style={{ margin: "0 0 6px", fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                <strong>Mentor Feedback:</strong> {ev.mentorFeedback}
              </p>
              <div style={{ fontSize: "0.8rem", color: "var(--accent-blue)", marginBottom: "8px" }}>
                Repo/PR Reference: <a href={ev.repoLink} target="_blank" rel="noreferrer">{ev.repoLink}</a>
              </div>

              {editingEvId === ev.id ? (
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                  <input
                    type="text"
                    className="ht-input"
                    style={{ flex: 1 }}
                    value={reflectionDraft}
                    onChange={(e) => setReflectionDraft(e.target.value)}
                  />
                  <button
                    type="button"
                    className="ht-btn ht-btn-sm ht-btn-primary"
                    onClick={() => {
                      updateEvidenceReflection(ev.id, reflectionDraft);
                      setEditingEvId(null);
                    }}
                  >
                    Save Note
                  </button>
                  <button type="button" className="ht-btn ht-btn-sm" onClick={() => setEditingEvId(null)}>
                    Cancel
                  </button>
                </div>
              ) : (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "0.82rem", color: "var(--accent-teal)", fontStyle: "italic" }}>
                    Reflection: &ldquo;{ev.reflectionNote}&rdquo;
                  </span>
                  <button
                    type="button"
                    className="ht-btn ht-btn-sm"
                    onClick={() => {
                      setEditingEvId(ev.id);
                      setReflectionDraft(ev.reflectionNote || "");
                    }}
                  >
                    Edit Reflection
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <IndividualGrowthReport open={reportOpen} onClose={() => setReportOpen(false)} />
    </div>
  );
}

export default SkillGrowth;
