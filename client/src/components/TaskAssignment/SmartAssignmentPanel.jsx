import { useMemo } from "react";
import { mockPlatformService } from "../../services/mockPlatformService";
import { useWorkspace } from "../../context/workspaceStore";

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

function SmartAssignmentPanel({ task, onAssignMember }) {
  const { members, rolePreview } = useWorkspace();

  const recommendations = useMemo(
    () => mockPlatformService.computeSmartAssignments(task, members),
    [task, members]
  );

  const isLead = rolePreview === "Team Lead";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
        <div>
          <div className="ht-label" style={{ marginBottom: "2px" }}>
            Smart Assignment Recommendations (Simulated)
          </div>
          <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--text-muted)" }}>
            Suggestions only — the Team Lead makes the final assignment decision.
          </p>
        </div>
        {!isLead && (
          <span className="ht-pill orange">Switch to Team Lead preview to reassign</span>
        )}
      </div>

      {recommendations.map((rec, idx) => {
        const { member, matchTier, reasons } = rec;
        const isCurrentAssignee = Number(task.assignedToId) === Number(member.id);
        const tierClass =
          matchTier === "High Match"
            ? "teal"
            : matchTier === "Good Match"
            ? "blue"
            : "orange";

        return (
          <div
            key={member.id}
            style={{
              background: "var(--bg-tertiary)",
              border: isCurrentAssignee
                ? "1px solid var(--accent-teal)"
                : "1px solid var(--border-color)",
              borderRadius: "14px",
              padding: "16px",
              display: "flex",
              flexDirection: "column",
              gap: "12px"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div className="chat-avatar" style={{ width: "38px", height: "38px" }}>
                  {getInitials(member.userName)}
                </div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                    <span style={{ fontWeight: 800, fontSize: "0.95rem", color: "var(--text-primary)" }}>
                      {idx === 0 ? `Recommended: ${member.userName}` : member.userName}
                    </span>
                    <span className={`ht-pill ${tierClass}`}>{matchTier}</span>
                    {isCurrentAssignee && (
                      <span className="ht-pill purple">Currently Assigned</span>
                    )}
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "2px" }}>
                    {member.role} &middot; {member.experience}
                  </div>
                </div>
              </div>

              <button
                type="button"
                className={`ht-btn ht-btn-sm ${isCurrentAssignee ? "" : "ht-btn-primary"}`}
                disabled={!isLead || isCurrentAssignee}
                onClick={() => onAssignMember(member.id)}
              >
                {isCurrentAssignee ? "Assigned" : "Assign Member"}
              </button>
            </div>

            {/* Skills & Capacity Row */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {member.skills.map((skill) => (
                  <span key={skill} className="ht-pill" style={{ fontSize: "0.7rem", padding: "2px 8px" }}>
                    {skill}
                  </span>
                ))}
              </div>

              <div style={{ minWidth: "190px", flex: "0 1 220px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "var(--text-secondary)", marginBottom: "4px" }}>
                  <span>Workload: {member.currentWorkload}%</span>
                  <span style={{ color: "var(--accent-teal)", fontWeight: 700 }}>
                    {member.availableCapacity}% free
                  </span>
                </div>
                <div className="ht-progress-track">
                  <div
                    className="ht-progress-fill"
                    style={{
                      width: `${member.currentWorkload}%`,
                      background:
                        member.currentWorkload >= 70
                          ? "var(--accent-orange)"
                          : "var(--accent-teal)"
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Reasons */}
            <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "10px" }}>
              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", marginBottom: "4px", textTransform: "uppercase" }}>
                Recommendation Rationale
              </div>
              <ul style={{ margin: 0, paddingLeft: "18px", color: "var(--text-secondary)", fontSize: "0.8rem", display: "flex", flexDirection: "column", gap: "3px" }}>
                {reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default SmartAssignmentPanel;
