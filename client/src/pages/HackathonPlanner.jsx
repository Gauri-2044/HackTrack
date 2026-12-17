import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import "../styles/Platform.css";
import { useWorkspace } from "../context/workspaceStore";
import { useHackDrop } from "../context/hackDropStore";
import { mockPlatformService } from "../services/mockPlatformService";

function HackathonPlanner() {
  const navigate = useNavigate();
  const { acceptPlannerPlanIntoProject } = useWorkspace();
  const { addNotification } = useHackDrop();

  const [formData, setFormData] = useState({
    name: "BuildSprint Global 2026",
    websiteUrl: "https://buildsprint.devpost.com",
    theme: "AI-Powered Student & Team Productivity",
    startDate: "2026-01-24",
    endDate: "2026-01-26",
    registrationDeadline: "2026-01-22",
    submissionDeadline: "2026-01-26",
    judgingCriteria: "Execution Quality (30%), Real-World Impact (30%), Design Consistency (20%), Demo Clarity (20%)",
    rulesAndDeliverables: "Public Git repo, interactive frontend prototype, pitch deck, 2-minute demo video",
    description: "48-hour hackathon focused on helping student teams collaborate smoothly from ideation to submission."
  });

  const [extractedPreview, setExtractedPreview] = useState(null);
  const [plan, setPlan] = useState(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [editingItemId, setEditingItemId] = useState(null);
  const [editDraft, setEditDraft] = useState({ title: "", description: "", priority: "medium", duration: "2h" });
  const [savedProjectId, setSavedProjectId] = useState(null);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSimulateExtract = async () => {
    setIsExtracting(true);
    const extracted = await mockPlatformService.simulateAIExtract(formData.websiteUrl);
    setFormData((prev) => ({
      ...prev,
      name: extracted.hackathonName,
      theme: extracted.theme,
      startDate: extracted.startDate,
      endDate: extracted.endDate,
      registrationDeadline: extracted.registrationDeadline,
      submissionDeadline: extracted.submissionDeadline,
      judgingCriteria: extracted.judgingCriteria,
      rulesAndDeliverables: extracted.rulesAndDeliverables,
      description: extracted.description
    }));
    setExtractedPreview(extracted);
    setIsExtracting(false);
    toast.success("Loaded sample extracted hackathon details (mock preview)");
  };

  const handleGeneratePlan = async (e) => {
    if (e) e.preventDefault();
    setIsGenerating(true);
    const generated = await mockPlatformService.generateAIPlan(formData);
    setPlan(generated);
    setSavedProjectId(null);
    setIsGenerating(false);

    addNotification({
      type: "ai_plan_generated",
      title: "AI Plan Generated",
      message: `Prepared 7-stage execution plan for '${formData.name}' (prototype).`,
      targetRoute: "/planner"
    });
    toast.success("Generated 7-stage hackathon plan (prototype)");
  };

  const updateItemStatus = (stageIdx, itemId, nextStatus) => {
    setPlan((prev) => {
      if (!prev) return prev;
      const stages = prev.stages.map((st, idx) =>
        idx === stageIdx
          ? {
              ...st,
              items: st.items.map((item) =>
                item.id === itemId ? { ...item, status: nextStatus } : item
              )
            }
          : st
      );
      return { ...prev, stages };
    });
  };

  const startEditing = (item) => {
    setEditingItemId(item.id);
    setEditDraft({
      title: item.title,
      description: item.description,
      priority: item.priority,
      duration: item.duration
    });
  };

  const saveEdit = (stageIdx, itemId) => {
    setPlan((prev) => {
      if (!prev) return prev;
      const stages = prev.stages.map((st, idx) =>
        idx === stageIdx
          ? {
              ...st,
              items: st.items.map((item) =>
                item.id === itemId ? { ...item, ...editDraft } : item
              )
            }
          : st
      );
      return { ...prev, stages };
    });
    setEditingItemId(null);
    toast.success("Updated suggestion");
  };

  const handleApproveAll = () => {
    if (!plan) return;
    const allItems = [];
    const nextStages = plan.stages.map((st) => ({
      ...st,
      items: st.items.map((item) => {
        if (item.status === "rejected") return item;
        allItems.push({ ...item, stageName: st.stageName });
        return { ...item, status: "accepted" };
      })
    }));
    setPlan({ ...plan, stages: nextStages });
    const proj = acceptPlannerPlanIntoProject(formData, allItems);
    if (proj) {
      setSavedProjectId(proj.id);
      toast.success(`Added ${allItems.length} suggestions to ${proj.hackathonName} (local state)`);
    }
  };

  const handleAcceptSingle = (stageIdx, stageName, item) => {
    updateItemStatus(stageIdx, item.id, "accepted");
    const proj = acceptPlannerPlanIntoProject(formData, [{ ...item, stageName }]);
    if (proj) {
      setSavedProjectId(proj.id);
      toast.success(`Added '${item.title}' to workspace`);
    }
  };

  return (
    <div className="dash-content ht-page">
      <div className="ht-page-header">
        <div>
          <div className="ht-badge-row" style={{ marginBottom: "8px" }}>
            <span className="ht-pill purple">AI Hackathon Planner</span>
            <span className="ht-pill">Sample Extraction &amp; Local Plan State</span>
          </div>
          <h1 className="ht-page-title">
            Hackathon <span>Planner</span>
          </h1>
          <p className="ht-page-subtitle">
            Import or define hackathon rules, review extracted requirements, and approve AI-suggested milestones into your workspace.
          </p>
        </div>

        {savedProjectId && (
          <button
            type="button"
            className="ht-btn ht-btn-primary"
            onClick={() => navigate(`/hackathon/${savedProjectId}`)}
          >
            Open Project Workspace &rarr;
          </button>
        )}
      </div>

      {/* Creation / Import Form */}
      <div className="ht-grid-2" style={{ alignItems: "start", marginBottom: "28px" }}>
        <form className="ht-card" onSubmit={handleGeneratePlan} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div className="ht-card-title">
            <span>Hackathon Details &amp; URL Import</span>
            <span className="ht-pill teal">Step 1</span>
          </div>

          <div>
            <label className="ht-label" htmlFor="plan-url">Hackathon Website URL (Sample Extract)</label>
            <div style={{ display: "flex", gap: "8px" }}>
              <input
                id="plan-url"
                type="url"
                name="websiteUrl"
                className="ht-input"
                placeholder="https://devpost.com/..."
                value={formData.websiteUrl}
                onChange={handleFieldChange}
              />
              <button
                type="button"
                className="ht-btn"
                style={{ whiteSpace: "nowrap" }}
                onClick={handleSimulateExtract}
                disabled={isExtracting}
              >
                {isExtracting ? "Extracting..." : "Sample Extract"}
              </button>
            </div>
          </div>

          <div className="ht-grid-2">
            <div>
              <label className="ht-label" htmlFor="plan-name">Hackathon Name</label>
              <input id="plan-name" type="text" name="name" className="ht-input" value={formData.name} onChange={handleFieldChange} required />
            </div>
            <div>
              <label className="ht-label" htmlFor="plan-theme">Theme</label>
              <input id="plan-theme" type="text" name="theme" className="ht-input" value={formData.theme} onChange={handleFieldChange} />
            </div>
          </div>

          <div className="ht-grid-2">
            <div>
              <label className="ht-label" htmlFor="plan-start">Start Date</label>
              <input id="plan-start" type="date" name="startDate" className="ht-input" value={formData.startDate} onChange={handleFieldChange} />
            </div>
            <div>
              <label className="ht-label" htmlFor="plan-end">End Date</label>
              <input id="plan-end" type="date" name="endDate" className="ht-input" value={formData.endDate} onChange={handleFieldChange} />
            </div>
          </div>

          <div className="ht-grid-2">
            <div>
              <label className="ht-label" htmlFor="plan-reg">Registration Deadline</label>
              <input id="plan-reg" type="date" name="registrationDeadline" className="ht-input" value={formData.registrationDeadline} onChange={handleFieldChange} />
            </div>
            <div>
              <label className="ht-label" htmlFor="plan-sub">Submission Deadline</label>
              <input id="plan-sub" type="date" name="submissionDeadline" className="ht-input" value={formData.submissionDeadline} onChange={handleFieldChange} />
            </div>
          </div>

          <div>
            <label className="ht-label" htmlFor="plan-criteria">Judging Criteria</label>
            <input id="plan-criteria" type="text" name="judgingCriteria" className="ht-input" value={formData.judgingCriteria} onChange={handleFieldChange} />
          </div>

          <div>
            <label className="ht-label" htmlFor="plan-rules">Rules &amp; Deliverables</label>
            <input id="plan-rules" type="text" name="rulesAndDeliverables" className="ht-input" value={formData.rulesAndDeliverables} onChange={handleFieldChange} />
          </div>

          <div>
            <label className="ht-label" htmlFor="plan-desc">Short Description</label>
            <textarea id="plan-desc" name="description" rows={2} className="ht-textarea" value={formData.description} onChange={handleFieldChange} />
          </div>

          <button type="submit" className="ht-btn ht-btn-primary" disabled={isGenerating}>
            {isGenerating ? "Generating 7-Stage Plan..." : "Generate AI Execution Plan"}
          </button>
        </form>

        {/* Extracted Info Review Panel */}
        <div className="ht-card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div className="ht-card-title">
            <span>Review Extracted Info</span>
            <span className="ht-pill blue">
              {extractedPreview ? "Sample Extracted" : "Manual Review"}
            </span>
          </div>

          <div style={{ padding: "14px", borderRadius: "12px", background: "var(--bg-tertiary)", border: "1px solid var(--border-color)" }}>
            <div style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "4px" }}>
              {formData.name || "Untitled Hackathon"}
            </div>
            <div style={{ fontSize: "0.84rem", color: "var(--accent-teal)", fontWeight: 600, marginBottom: "8px" }}>
              Theme: {formData.theme || "General"}
            </div>
            <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--text-secondary)" }}>
              {formData.description}
            </p>
          </div>

          <div className="ht-grid-2">
            <div style={{ padding: "12px", borderRadius: "10px", background: "var(--bg-tertiary)", border: "1px solid var(--border-color)" }}>
              <div className="ht-label">Schedule Window</div>
              <div style={{ fontSize: "0.84rem", color: "var(--text-primary)", fontWeight: 600 }}>
                {formData.startDate || "TBD"} &rarr; {formData.endDate || "TBD"}
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "4px" }}>
                Reg cutoff: {formData.registrationDeadline || "TBD"}
              </div>
            </div>

            <div style={{ padding: "12px", borderRadius: "10px", background: "var(--bg-tertiary)", border: "1px solid var(--border-color)" }}>
              <div className="ht-label">Submission Deadline</div>
              <div style={{ fontSize: "0.84rem", color: "var(--accent-orange)", fontWeight: 700 }}>
                {formData.submissionDeadline || "TBD"}
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "4px" }}>
                Prototype preview data only
              </div>
            </div>
          </div>

          <div>
            <div className="ht-label">Judging Criteria</div>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {(formData.judgingCriteria || "")
                .split(",")
                .map((c) => c.trim())
                .filter(Boolean)
                .map((criterion, idx) => (
                  <span key={idx} className="ht-pill purple">{criterion}</span>
                ))}
            </div>
          </div>

          <div>
            <div className="ht-label">Required Deliverables</div>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {(formData.rulesAndDeliverables || "")
                .split(",")
                .map((d) => d.trim())
                .filter(Boolean)
                .map((deliv, idx) => (
                  <span key={idx} className="ht-pill teal">{deliv}</span>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* Generated 7-Stage Plan */}
      {plan && (
        <section style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="ht-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px", flexWrap: "wrap", marginBottom: "14px" }}>
              <div>
                <span className="ht-pill purple" style={{ marginBottom: "6px" }}>Generated Plan Preview</span>
                <h2 style={{ margin: 0, fontSize: "1.35rem", fontWeight: 800, color: "var(--text-primary)" }}>
                  Execution Roadmap for {formData.name}
                </h2>
              </div>

              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="ht-btn"
                  onClick={() => handleGeneratePlan()}
                  disabled={isGenerating}
                >
                  Regenerate Plan
                </button>
                <button
                  type="button"
                  className="ht-btn ht-btn-primary"
                  onClick={handleApproveAll}
                >
                  Approve All into Workspace
                </button>
              </div>
            </div>

            <div className="ht-grid-2" style={{ marginBottom: "14px" }}>
              <div style={{ padding: "14px", borderRadius: "12px", background: "var(--bg-tertiary)", border: "1px solid var(--border-color)" }}>
                <div className="ht-label">Hackathon Overview</div>
                <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--text-secondary)" }}>{plan.overview}</p>
              </div>
              <div style={{ padding: "14px", borderRadius: "12px", background: "var(--bg-tertiary)", border: "1px solid var(--border-color)" }}>
                <div className="ht-label">Theme Analysis &amp; Duration</div>
                <p style={{ margin: "0 0 8px", fontSize: "0.86rem", color: "var(--text-secondary)" }}>{plan.themeAnalysis}</p>
                <span className="ht-pill teal">{plan.estimatedDuration}</span>
              </div>
            </div>

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {plan.importantDeadlines.map((dl, idx) => (
                <span key={idx} className="ht-pill orange">{dl}</span>
              ))}
            </div>
          </div>

          {/* 7 Stages */}
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {plan.stages.map((stage, stageIdx) => (
              <div key={stage.stageNumber} className="ht-card">
                <div className="ht-card-title">
                  <span>
                    {stage.stageNumber}. {stage.stageName}
                  </span>
                  <span className="ht-pill blue">{stage.estimatedDuration}</span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {stage.items.map((item) => {
                    const isEditing = editingItemId === item.id;
                    return (
                      <div
                        key={item.id}
                        style={{
                          padding: "16px",
                          borderRadius: "12px",
                          background: "var(--bg-tertiary)",
                          border:
                            item.status === "accepted"
                              ? "1px solid var(--accent-teal)"
                              : item.status === "rejected"
                              ? "1px solid rgba(236, 72, 153, 0.35)"
                              : "1px solid var(--border-color)",
                          opacity: item.status === "rejected" ? 0.55 : 1
                        }}
                      >
                        {isEditing ? (
                          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            <input
                              type="text"
                              className="ht-input"
                              value={editDraft.title}
                              onChange={(e) => setEditDraft((p) => ({ ...p, title: e.target.value }))}
                            />
                            <textarea
                              rows={2}
                              className="ht-textarea"
                              value={editDraft.description}
                              onChange={(e) => setEditDraft((p) => ({ ...p, description: e.target.value }))}
                            />
                            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                              <select
                                className="ht-select"
                                style={{ width: "auto" }}
                                value={editDraft.priority}
                                onChange={(e) => setEditDraft((p) => ({ ...p, priority: e.target.value }))}
                              >
                                <option value="high">High Priority</option>
                                <option value="medium">Medium Priority</option>
                                <option value="low">Low Priority</option>
                              </select>
                              <input
                                type="text"
                                className="ht-input"
                                style={{ width: "110px" }}
                                value={editDraft.duration}
                                onChange={(e) => setEditDraft((p) => ({ ...p, duration: e.target.value }))}
                              />
                              <button type="button" className="ht-btn ht-btn-sm ht-btn-primary" onClick={() => saveEdit(stageIdx, item.id)}>
                                Save
                              </button>
                              <button type="button" className="ht-btn ht-btn-sm" onClick={() => setEditingItemId(null)}>
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", flexWrap: "wrap" }}>
                              <div style={{ flex: 1, minWidth: "240px" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "4px" }}>
                                  <strong style={{ color: "var(--text-primary)", fontSize: "0.95rem" }}>{item.title}</strong>
                                  <span className={`ht-pill ${item.priority === "high" ? "pink" : item.priority === "medium" ? "orange" : "blue"}`}>
                                    {item.priority}
                                  </span>
                                  <span className="ht-pill">{item.duration}</span>
                                  {item.status !== "pending" && (
                                    <span className={`ht-pill ${item.status === "accepted" ? "teal" : "pink"}`}>
                                      {item.status}
                                    </span>
                                  )}
                                </div>
                                <p style={{ margin: "0 0 8px", color: "var(--text-secondary)", fontSize: "0.85rem" }}>
                                  {item.description}
                                </p>
                                <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "flex", gap: "12px", flexWrap: "wrap" }}>
                                  <span>Deadline: <strong style={{ color: "var(--text-secondary)" }}>{item.deadline}</strong></span>
                                  <span>Deliverable: <strong style={{ color: "var(--text-secondary)" }}>{item.expectedDeliverable}</strong></span>
                                </div>
                                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "8px" }}>
                                  {item.requiredSkills.map((sk) => (
                                    <span key={sk} className="ht-pill" style={{ fontSize: "0.7rem", padding: "2px 8px" }}>
                                      {sk}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                                <button
                                  type="button"
                                  className="ht-btn ht-btn-sm ht-btn-primary"
                                  disabled={item.status === "accepted"}
                                  onClick={() => handleAcceptSingle(stageIdx, stage.stageName, item)}
                                >
                                  {item.status === "accepted" ? "Accepted" : "Accept"}
                                </button>
                                <button
                                  type="button"
                                  className="ht-btn ht-btn-sm"
                                  onClick={() => startEditing(item)}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="ht-btn ht-btn-sm"
                                  onClick={() => updateItemStatus(stageIdx, item.id, "rejected")}
                                >
                                  Reject
                                </button>
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default HackathonPlanner;
