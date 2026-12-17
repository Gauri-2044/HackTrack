import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useWorkspace } from "../../context/workspaceStore";
import { useHackDrop } from "../../context/hackDropStore";
import SmartAssignmentPanel from "./SmartAssignmentPanel";

const TASK_STATUSES = [
  { id: "todo", label: "To Do" },
  { id: "in-progress", label: "In Progress" },
  { id: "in-review", label: "In Review" },
  { id: "completed", label: "Completed" },
  { id: "blocked", label: "Blocked" }
];

function TaskDetailModal({ task, onClose, onOpenSnippet }) {
  const navigate = useNavigate();
  const { updateTask, assignTaskToMember } = useWorkspace();
  const { getLinkedSnippetForTask, addNotification } = useHackDrop();
  const [activeTab, setActiveTab] = useState("details"); // 'details' | 'assign'

  if (!task) return null;

  const linkedSnippet = getLinkedSnippetForTask(task);

  const handleStatusChange = (nextStatus) => {
    updateTask(task.id, { status: nextStatus });
    if (nextStatus === "completed") {
      addNotification({
        type: "task_completed",
        title: "Task Completed",
        message: `'${task.title}' was marked Completed.`,
        targetRoute: `/hackathon/${task.hackathonId}?tab=tasks`
      });
    }
    toast.success(`Status updated to ${nextStatus} (local prototype)`);
  };

  const handleAssign = (memberId) => {
    assignTaskToMember(task.id, memberId);
    addNotification({
      type: "task_assigned",
      title: "Task Assigned",
      message: `'${task.title}' was assigned to a teammate.`,
      targetRoute: `/hackathon/${task.hackathonId}?tab=tasks`
    });
  };

  return (
    <div className="ht-modal-backdrop" onClick={onClose}>
      <div className="ht-modal-panel" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px", marginBottom: "16px" }}>
          <div>
            <div className="ht-badge-row" style={{ marginBottom: "8px" }}>
              <span className="ht-pill teal">{task.projectName || "Project Task"}</span>
              <span className="ht-pill blue">{task.milestoneName || "Milestone"}</span>
              <span
                className={`ht-pill ${
                  task.priority === "high"
                    ? "pink"
                    : task.priority === "medium"
                    ? "orange"
                    : "blue"
                }`}
                style={{ textTransform: "capitalize" }}
              >
                {task.priority} priority
              </span>
            </div>
            <h2 style={{ margin: 0, fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)" }}>
              {task.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: "var(--text-muted)",
              fontSize: "1.6rem",
              lineHeight: 1,
              cursor: "pointer"
            }}
            aria-label="Close task detail modal"
          >
            &times;
          </button>
        </div>

        {/* Sub-tabs */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap", marginBottom: "20px", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px" }}>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="button"
              className={`ht-btn ht-btn-sm ${activeTab === "details" ? "ht-btn-primary" : ""}`}
              onClick={() => setActiveTab("details")}
            >
              Task Details
            </button>
            <button
              type="button"
              className={`ht-btn ht-btn-sm ${activeTab === "assign" ? "ht-btn-primary" : ""}`}
              onClick={() => setActiveTab("assign")}
            >
              Smart Assignment
            </button>
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <select
              className="ht-select"
              style={{ width: "auto", padding: "6px 12px", fontSize: "0.8rem" }}
              value={task.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              aria-label="Update task status"
            >
              {TASK_STATUSES.map((st) => (
                <option key={st.id} value={st.id}>
                  Status: {st.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="ht-btn ht-btn-sm"
              onClick={() => {
                onClose();
                navigate(`/team-chat?task=${encodeURIComponent(task.id)}`);
              }}
            >
              Open Task Discussion &rarr;
            </button>
          </div>
        </div>

        {activeTab === "details" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            {/* Meta summary grid */}
            <div className="ht-grid-3">
              <div className="ht-card" style={{ padding: "14px" }}>
                <div className="ht-label">Assigned Member</div>
                <div style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: "0.92rem" }}>
                  {task.assignedToName || "Unassigned"}
                </div>
              </div>
              <div className="ht-card" style={{ padding: "14px" }}>
                <div className="ht-label">Timeline</div>
                <div style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: "0.88rem" }}>
                  {task.startDate || "TBD"} &rarr; {task.deadline || "TBD"}
                </div>
              </div>
              <div className="ht-card" style={{ padding: "14px" }}>
                <div className="ht-label">Estimated Effort</div>
                <div style={{ fontWeight: 700, color: "var(--accent-teal)", fontSize: "0.92rem" }}>
                  {task.estimatedEffort || "3h"} &middot; {task.complexity || "Medium"}
                </div>
              </div>
            </div>

            <div>
              <div className="ht-label">Description &amp; Objective</div>
              <p style={{ margin: "0 0 6px", color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                {task.description}
              </p>
              <p style={{ margin: 0, color: "var(--text-primary)", fontSize: "0.86rem", fontWeight: 600 }}>
                Objective: {task.objective || "Complete implementation and verify acceptance criteria."}
              </p>
            </div>

            <div className="ht-grid-2">
              <div className="ht-card" style={{ padding: "16px", background: "var(--bg-tertiary)" }}>
                <div className="ht-label">Step-by-Step Instructions</div>
                <ol style={{ margin: 0, paddingLeft: "18px", color: "var(--text-secondary)", fontSize: "0.84rem", display: "flex", flexDirection: "column", gap: "6px" }}>
                  {(task.instructions || ["Review specs and build module.", "Test responsive states."]).map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="ht-card" style={{ padding: "16px", background: "var(--bg-tertiary)" }}>
                <div className="ht-label">Deliverables &amp; Acceptance Criteria</div>
                <p style={{ margin: "0 0 8px", fontSize: "0.84rem", color: "var(--text-primary)", fontWeight: 600 }}>
                  Deliverable: {task.expectedDeliverables || "Verified feature implementation"}
                </p>
                <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                  Criteria: {task.acceptanceCriteria || "Passes lint, build, and team review."}
                </p>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
              <div>
                <div className="ht-label">Required Skills</div>
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  {(task.requiredSkills || ["React"]).map((skill) => (
                    <span key={skill} className="ht-pill blue">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {linkedSnippet && (
                <div>
                  <div className="ht-label">Linked HackDrop Code</div>
                  <button
                    type="button"
                    className="task-snippet-pill"
                    style={{ marginTop: 0 }}
                    onClick={() => onOpenSnippet && onOpenSnippet(linkedSnippet)}
                  >
                    <span>&lt;/&gt;</span>
                    <span>{linkedSnippet.filename} &middot; {linkedSnippet.languageLabel}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <SmartAssignmentPanel task={task} onAssignMember={handleAssign} />
        )}
      </div>
    </div>
  );
}

export default TaskDetailModal;
