import { useState, useEffect, useMemo } from "react";
import "../styles/HackDrop.css";
import { useHackDrop } from "../context/hackDropStore";
import { getTeamMembers } from "../services/team";
import HackDropCard from "../components/HackDrop/HackDropCard";
import HackDropComposer from "../components/HackDrop/HackDropComposer";

function HackDrop() {
  const {
    snippets,
    highlightedSnippetId,
    setHighlightedSnippetId,
    setVsCodeDismissed
  } = useHackDrop();

  // 3 primary tabs: 'received' | 'sent' | 'share'
  const [activeTab, setActiveTab] = useState("received");
  const [statusFilter, setStatusFilter] = useState("active"); // 'active' | 'all' | 'archived'
  const [searchQuery, setSearchQuery] = useState("");
  const [members, setMembers] = useState([]);

  useEffect(() => {
    let ignore = false;
    async function loadRoster() {
      const token = localStorage.getItem("token");
      if (!token) return;
      const teamMembers = await getTeamMembers(token);
      if (!ignore && Array.isArray(teamMembers)) {
        setMembers(teamMembers);
      }
    }
    loadRoster();
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!highlightedSnippetId) return;
    const match = snippets.find((s) => s.id === highlightedSnippetId);
    if (match) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveTab(match.direction === "shared" ? "sent" : "received");
    }
    const el = document.getElementById(`hackdrop-card-${highlightedSnippetId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    const timer = setTimeout(() => setHighlightedSnippetId(null), 3200);
    return () => clearTimeout(timer);
  }, [highlightedSnippetId, snippets, setHighlightedSnippetId]);

  const receivedCount = useMemo(
    () => snippets.filter((s) => s.direction === "received" && s.status !== "archived").length,
    [snippets]
  );
  const sentCount = useMemo(
    () => snippets.filter((s) => s.direction === "shared" && s.status !== "archived").length,
    [snippets]
  );

  const filteredSnippets = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return snippets.filter((snip) => {
      if (activeTab === "received" && snip.direction !== "received") return false;
      if (activeTab === "sent" && snip.direction !== "shared") return false;
      if (statusFilter === "active" && snip.status === "archived") return false;
      if (statusFilter === "archived" && snip.status !== "archived") return false;

      if (!query) return true;
      return (
        snip.title?.toLowerCase().includes(query) ||
        snip.filename?.toLowerCase().includes(query) ||
        snip.languageLabel?.toLowerCase().includes(query) ||
        snip.senderName?.toLowerCase().includes(query) ||
        snip.recipientName?.toLowerCase().includes(query) ||
        snip.relatedTaskTitle?.toLowerCase().includes(query)
      );
    });
  }, [snippets, activeTab, statusFilter, searchQuery]);

  const handleAfterShare = (createdSnippet) => {
    setActiveTab("sent");
    setStatusFilter("active");
    if (createdSnippet?.id) {
      setHighlightedSnippetId(createdSnippet.id);
    }
  };

  return (
    <div className="dash-content hackdrop-page">
      {/* Page Header */}
      <div className="hackdrop-header">
        <div>
          <div className="hackdrop-title-row">
            <h1 className="hackdrop-title">
              Hack<span>Drop</span>
            </h1>
            <span className="hackdrop-brand-pill">Code Sharing Widget</span>
          </div>
          <p className="hackdrop-subtitle">
            Share structured, syntax-highlighted code artifacts across your team, mark drops reviewed, and link snippets to tasks.
          </p>
        </div>

        <div className="hackdrop-header-actions">
          <button
            type="button"
            className="hackdrop-vscode-chip"
            onClick={() => setVsCodeDismissed(false)}
          >
            <svg
              width="16"
              height="16"
              fill="none"
              stroke="var(--accent-blue)"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17 3l4 2v14l-4 2-9-8-4 3-2-1.5V9.5L4 8l4 3 9-8z"
              />
            </svg>
            <span>VS Code Extension</span>
          </button>

          <button
            type="button"
            className="hackdrop-primary-btn"
            onClick={() =>
              setActiveTab((prev) => (prev === "share" ? "received" : "share"))
            }
          >
            {activeTab === "share" ? "View Received" : "+ Share Code"}
          </button>
        </div>
      </div>

      {/* 3 Primary Tabs: Received | Sent | Share Code */}
      <div className="hackdrop-controls-bar">
        <div className="hackdrop-mode-switch" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "received"}
            className={`hackdrop-mode-btn ${
              activeTab === "received" ? "active" : ""
            }`}
            onClick={() => setActiveTab("received")}
          >
            <span>Received</span>
            <span
              style={{
                fontSize: "0.72rem",
                padding: "1px 7px",
                borderRadius: "99px",
                background: "rgba(79, 209, 197, 0.14)",
                color: "var(--accent-teal)"
              }}
            >
              {receivedCount}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "sent"}
            className={`hackdrop-mode-btn ${
              activeTab === "sent" ? "active" : ""
            }`}
            onClick={() => setActiveTab("sent")}
          >
            <span>Sent</span>
            <span
              style={{
                fontSize: "0.72rem",
                padding: "1px 7px",
                borderRadius: "99px",
                background: "rgba(59, 130, 246, 0.14)",
                color: "var(--accent-blue)"
              }}
            >
              {sentCount}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "share"}
            className={`hackdrop-mode-btn ${
              activeTab === "share" ? "active" : ""
            }`}
            onClick={() => setActiveTab("share")}
          >
            <span>Share Code</span>
          </button>
        </div>

        {activeTab !== "share" && (
          <div className="hackdrop-search-wrap">
            <svg
              className="hackdrop-search-icon"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4.35-4.35" />
            </svg>
            <input
              type="text"
              className="hackdrop-search-input"
              placeholder="Search snippets, files, tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        )}
      </div>

      {/* Share Mode: Empty Text Box Widget */}
      {activeTab === "share" ? (
        <section>
          <div className="hackdrop-widget-caption">
            <span>HackDrop Code Sharing Widget</span>
            <span className="hackdrop-widget-caption-hint">
              Paste code into the empty box to auto-detect language &amp; share
            </span>
          </div>
          <HackDropComposer members={members} onShared={handleAfterShare} />
        </section>
      ) : (
        <section>
          {/* Status Filters */}
          <div className="hackdrop-filter-row">
            <div className="hackdrop-filter-pills">
              {[
                { id: "active", label: "Active Snippets" },
                { id: "all", label: "Include Archived" },
                { id: "archived", label: "Archived Only" }
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  className={`hackdrop-filter-pill ${
                    statusFilter === pill.id ? "active" : ""
                  }`}
                  onClick={() => setStatusFilter(pill.id)}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          <div className="hackdrop-widget-caption">
            <span>HackDrop Code Sharing Widget</span>
            <span className="hackdrop-widget-caption-hint">
              Showing {filteredSnippets.length}{" "}
              {filteredSnippets.length === 1 ? "snippet" : "snippets"}
            </span>
          </div>

          {filteredSnippets.length === 0 ? (
            <div className="hackdrop-empty-state">
              <p>No snippets found in {activeTab} view.</p>
              <button
                type="button"
                className="hackdrop-primary-btn"
                onClick={() => setActiveTab("share")}
              >
                + Share Code Now
              </button>
            </div>
          ) : (
            <div className="hackdrop-cards-stack">
              {filteredSnippets.map((snippet) => (
                <HackDropCard
                  key={snippet.id}
                  snippet={snippet}
                  isHighlighted={highlightedSnippetId === snippet.id}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default HackDrop;
