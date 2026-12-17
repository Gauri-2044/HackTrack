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

  const [activeMode, setActiveMode] = useState("feed"); // 'feed' | 'share'
  const [filter, setFilter] = useState("all"); // 'all' | 'received' | 'shared' | 'team' | 'individual'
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
    const el = document.getElementById(`hackdrop-card-${highlightedSnippetId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    const timer = setTimeout(() => setHighlightedSnippetId(null), 3200);
    return () => clearTimeout(timer);
  }, [highlightedSnippetId, setHighlightedSnippetId]);

  const filteredSnippets = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return snippets.filter((snip) => {
      if (filter === "received" && snip.direction !== "received") return false;
      if (filter === "shared" && snip.direction !== "shared") return false;
      if (filter === "team" && snip.recipientType !== "team") return false;
      if (filter === "individual" && snip.recipientType !== "individual") {
        return false;
      }

      if (!query) return true;
      return (
        snip.title?.toLowerCase().includes(query) ||
        snip.filename?.toLowerCase().includes(query) ||
        snip.languageLabel?.toLowerCase().includes(query) ||
        snip.senderName?.toLowerCase().includes(query) ||
        snip.recipientName?.toLowerCase().includes(query)
      );
    });
  }, [snippets, filter, searchQuery]);

  const handleAfterShare = (createdSnippet) => {
    setActiveMode("feed");
    setFilter("all");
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
            Share formatted, syntax-highlighted code snippets with teammates or
            the entire team, discuss inline, and attach drops to tasks.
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
              setActiveMode((prev) => (prev === "share" ? "feed" : "share"))
            }
          >
            {activeMode === "share" ? "View Shared Code" : "+ Share Code"}
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="hackdrop-controls-bar">
        <div className="hackdrop-mode-switch" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === "feed"}
            className={`hackdrop-mode-btn ${
              activeMode === "feed" ? "active" : ""
            }`}
            onClick={() => setActiveMode("feed")}
          >
            <span>Received &amp; Team Snippets</span>
            <span
              style={{
                fontSize: "0.72rem",
                padding: "1px 7px",
                borderRadius: "99px",
                background: "rgba(79, 209, 197, 0.14)",
                color: "var(--accent-teal)"
              }}
            >
              {snippets.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeMode === "share"}
            className={`hackdrop-mode-btn ${
              activeMode === "share" ? "active" : ""
            }`}
            onClick={() => setActiveMode("share")}
          >
            <span>Share Code (Empty Box)</span>
          </button>
        </div>

        {activeMode === "feed" && (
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
              placeholder="Search snippets, files, languages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        )}
      </div>

      {/* Share Mode: Empty Text Box Widget */}
      {activeMode === "share" ? (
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
          {/* Feed Filters */}
          <div className="hackdrop-filter-row">
            <div className="hackdrop-filter-pills">
              {[
                { id: "all", label: "All Snippets" },
                { id: "received", label: "Received" },
                { id: "shared", label: "Shared by Me" },
                { id: "team", label: "Entire Team" },
                { id: "individual", label: "Direct (1-on-1)" }
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  className={`hackdrop-filter-pill ${
                    filter === pill.id ? "active" : ""
                  }`}
                  onClick={() => setFilter(pill.id)}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {/* Widget Section Caption matching provided UI */}
          <div className="hackdrop-widget-caption">
            <span>HackDrop Code Sharing Widget</span>
            <span className="hackdrop-widget-caption-hint">
              Showing {filteredSnippets.length}{" "}
              {filteredSnippets.length === 1 ? "snippet" : "snippets"}
            </span>
          </div>

          {/* Snippet Cards */}
          {filteredSnippets.length === 0 ? (
            <div className="hackdrop-empty-state">
              <p>No code snippets match this filter yet.</p>
              <button
                type="button"
                className="hackdrop-primary-btn"
                onClick={() => setActiveMode("share")}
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
