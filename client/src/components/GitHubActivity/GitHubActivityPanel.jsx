import { useState } from "react";
import { useWorkspace } from "../../context/workspaceStore";

function GitHubActivityPanel({ onOpenTask }) {
  const { githubState, toggleGitHubConnection, tasks } = useWorkspace();
  const [repoInput, setRepoInput] = useState(githubState.repoName || "techbinders/hacktrack-sprint");

  const maxCommits = Math.max(
    1,
    ...(githubState.commitActivity || []).map((d) => d.commits)
  );

  if (!githubState.connected) {
    return (
      <div className="ht-card" style={{ textAlign: "center", padding: "44px 24px" }}>
        <span className="ht-pill orange" style={{ marginBottom: "10px" }}>
          Disconnected (Mock GitHub Preview)
        </span>
        <h3 style={{ margin: "0 0 8px", fontSize: "1.25rem", fontWeight: 800, color: "var(--text-primary)" }}>
          Connect Project GitHub Repository
        </h3>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", maxWidth: "520px", margin: "0 auto 18px" }}>
          Link a sample repository to display commits, pull requests, contributors, and task references inside this workspace (frontend mock only — no OAuth required).
        </p>

        <div style={{ display: "flex", gap: "10px", justifyContent: "center", maxWidth: "440px", margin: "0 auto", flexWrap: "wrap" }}>
          <input
            type="text"
            className="ht-input"
            style={{ flex: 1, minWidth: "220px" }}
            placeholder="owner/repository"
            value={repoInput}
            onChange={(e) => setRepoInput(e.target.value)}
          />
          <button
            type="button"
            className="ht-btn ht-btn-primary"
            onClick={() => toggleGitHubConnection(repoInput)}
          >
            Connect GitHub
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Connected Repo Banner */}
      <div className="ht-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
        <div>
          <div className="ht-badge-row" style={{ marginBottom: "6px" }}>
            <span className="ht-pill teal">Connected (Sample Repo Data)</span>
            <span className="ht-pill">Branch: {githubState.defaultBranch}</span>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
              Synced {githubState.lastSynced}
            </span>
          </div>
          <h3 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 800, color: "var(--text-primary)" }}>
            {githubState.repoName}
          </h3>
          <a
            href={githubState.repoUrl}
            target="_blank"
            rel="noreferrer"
            style={{ fontSize: "0.82rem", color: "var(--accent-teal)" }}
          >
            {githubState.repoUrl}
          </a>
        </div>

        <button
          type="button"
          className="ht-btn ht-btn-sm"
          onClick={() => toggleGitHubConnection()}
        >
          Disconnect
        </button>
      </div>

      {/* Commit Activity & Contributors */}
      <div className="ht-grid-2">
        <div className="ht-card">
          <div className="ht-card-title">
            <span>Commit Activity (Last 7 Days)</span>
          </div>
          <svg width="100%" height="130" viewBox="0 0 320 130">
            {githubState.commitActivity.map((item, idx) => {
              const barH = Math.round((item.commits / maxCommits) * 80);
              const x = 18 + idx * 42;
              const y = 96 - barH;
              return (
                <g key={item.day}>
                  <rect x={x} y={y} width="24" height={barH} rx="5" fill="var(--accent-teal)" />
                  <text x={x + 12} y={y - 5} textAnchor="middle" fill="var(--text-primary)" fontSize="9" fontWeight="700">
                    {item.commits}
                  </text>
                  <text x={x + 12} y={114} textAnchor="middle" fill="var(--text-muted)" fontSize="9">
                    {item.day}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="ht-card">
          <div className="ht-card-title">
            <span>Contributors</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {githubState.contributors.map((contrib) => (
              <div
                key={contrib.name}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 12px",
                  borderRadius: "10px",
                  background: "var(--bg-tertiary)",
                  border: "1px solid var(--border-color)"
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: "0.86rem" }}>
                    {contrib.name}
                  </div>
                  <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>{contrib.role}</div>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <span className="ht-pill blue">{contrib.commits} commits</span>
                  <span className="ht-pill purple">{contrib.prs} PRs</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Commits & Pull Requests */}
      <div className="ht-grid-2">
        <div className="ht-card">
          <div className="ht-card-title">
            <span>Recent Commits</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {githubState.recentCommits.map((commit) => {
              const relatedTask = tasks.find((t) => t.id === commit.relatedTaskId);
              return (
                <div
                  key={commit.sha}
                  style={{
                    padding: "12px",
                    borderRadius: "10px",
                    background: "var(--bg-tertiary)",
                    border: "1px solid var(--border-color)"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "8px", marginBottom: "4px" }}>
                    <code style={{ fontFamily: "var(--mono)", fontSize: "0.74rem", color: "var(--accent-teal)" }}>
                      {commit.sha}
                    </code>
                    <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{commit.time}</span>
                  </div>
                  <div style={{ fontSize: "0.84rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: "6px" }}>
                    {commit.message}
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>
                      By {commit.author}
                    </span>
                    {relatedTask && onOpenTask && (
                      <button
                        type="button"
                        className="task-snippet-pill"
                        style={{ marginTop: 0 }}
                        onClick={() => onOpenTask(relatedTask)}
                      >
                        Task: {relatedTask.title}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="ht-card">
          <div className="ht-card-title">
            <span>Pull Requests</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {githubState.pullRequests.map((pr) => {
              const relatedTask = tasks.find((t) => t.id === pr.relatedTaskId);
              return (
                <div
                  key={pr.number}
                  style={{
                    padding: "12px",
                    borderRadius: "10px",
                    background: "var(--bg-tertiary)",
                    border: "1px solid var(--border-color)"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                    <span style={{ fontSize: "0.76rem", fontWeight: 700, color: "var(--text-muted)" }}>
                      PR #{pr.number} &middot; {pr.branch}
                    </span>
                    <span className={`ht-pill ${pr.status === "Merged" ? "purple" : "teal"}`}>
                      {pr.status}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.86rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "6px" }}>
                    {pr.title}
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>
                      {pr.author} &middot; {pr.updatedAt}
                    </span>
                    {relatedTask && onOpenTask && (
                      <button
                        type="button"
                        className="task-snippet-pill"
                        style={{ marginTop: 0 }}
                        onClick={() => onOpenTask(relatedTask)}
                      >
                        Task: {relatedTask.title}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default GitHubActivityPanel;
