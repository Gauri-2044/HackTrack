import { useState } from "react";
import { useHackDrop } from "../../context/hackDropStore";
import CodeBox from "./CodeBox";

function getInitials(name = "") {
  return (
    name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U"
  );
}

function HackDropCard({ snippet, isHighlighted = false }) {
  const {
    addComment,
    formatExistingSnippet,
    toggleSnippetDirection,
    markSnippetReviewed,
    archiveSnippet
  } = useHackDrop();

  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState("");

  const lineCount = snippet.code ? snippet.code.split("\n").length : 0;
  const commentCount = snippet.comments?.length || 0;
  const isReceived = snippet.direction === "received";
  const statusLabel =
    snippet.status === "archived"
      ? "Archived"
      : snippet.status === "viewed"
      ? "Viewed"
      : "Shared";

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(snippet.id, commentText);
    setCommentText("");
  };

  return (
    <article
      id={`hackdrop-card-${snippet.id}`}
      className={`hackdrop-card ${isHighlighted ? "highlighted" : ""}`}
    >
      {/* Header Row: Title + "Code snippet" pill */}
      <div className="hackdrop-card-header">
        <div className="hackdrop-card-title-group">
          <h3 className="hackdrop-card-title">{snippet.title}</h3>
          {snippet.relatedTaskTitle && (
            <span className="ht-pill blue" style={{ fontSize: "0.7rem", padding: "2px 9px" }}>
              Task: {snippet.relatedTaskTitle}
            </span>
          )}
          {snippet.reviewed && (
            <span className="ht-pill teal" style={{ fontSize: "0.7rem", padding: "2px 9px" }}>
              Reviewed ✓
            </span>
          )}
        </div>
        <span className="hackdrop-snippet-badge">Code snippet</span>
      </div>

      {/* Sub-header Metadata: </> filename · Language · N lines */}
      <div className="hackdrop-meta-line">
        <span className="hackdrop-meta-code-icon" aria-hidden="true">
          <svg
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16 18l6-6-6-6M8 6l-6 6 6 6"
            />
          </svg>
        </span>
        <span>
          {snippet.filename} &middot; {snippet.languageLabel} &middot;{" "}
          {lineCount} {lineCount === 1 ? "line" : "lines"}
        </span>
        {snippet.autoDetected && (
          <span className="hackdrop-auto-tag">Auto-detected</span>
        )}
      </div>

      {snippet.description && (
        <p style={{ margin: "0 0 14px", fontSize: "0.86rem", color: "var(--text-secondary)" }}>
          {snippet.description}
        </p>
      )}

      {/* Inner Rounded Code Box */}
      <CodeBox
        code={snippet.code}
        filename={snippet.filename}
        language={snippet.language}
        languageLabel={snippet.languageLabel}
        editable={false}
        onFormat={() => formatExistingSnippet(snippet.id)}
        showCopyLabel={true}
      />

      {/* Divider */}
      <div className="hackdrop-divider" />

      {/* Footer Meta Row */}
      <div className="hackdrop-card-footer">
        <div className="hackdrop-share-info">
          <span className="hackdrop-share-text">
            Shared by <strong>{snippet.senderName}</strong> &middot; To{" "}
            <strong>{snippet.recipientName}</strong>
            {snippet.teamName ? ` (${snippet.teamName})` : ""}
          </span>

          <div className="hackdrop-status-row">
            <span
              className={`hackdrop-status-pill ${
                isReceived ? "received" : "shared"
              }`}
            >
              {isReceived ? "Received" : "Sent"} &middot; {statusLabel}
            </span>
            <span className="hackdrop-time-label">{snippet.createdAt}</span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <button
            type="button"
            className={`ht-btn ht-btn-sm ${snippet.reviewed ? "ht-btn-primary" : ""}`}
            onClick={() => markSnippetReviewed(snippet.id)}
          >
            {snippet.reviewed ? "Reviewed" : "Mark as Reviewed"}
          </button>
          <button
            type="button"
            className="ht-btn ht-btn-sm"
            onClick={() => archiveSnippet(snippet.id)}
          >
            {snippet.status === "archived" ? "Unarchive" : "Archive"}
          </button>
          <button
            type="button"
            className="hackdrop-comments-count-btn"
            onClick={() => setCommentsOpen((prev) => !prev)}
          >
            {commentCount} {commentCount === 1 ? "comment" : "comments"}
          </button>
        </div>
      </div>

      {/* Discuss this code row */}
      <div className="hackdrop-discuss-row">
        <button
          type="button"
          className="hackdrop-discuss-btn"
          onClick={() => setCommentsOpen((prev) => !prev)}
        >
          <span className="hackdrop-discuss-circle" aria-hidden="true" />
          <span>
            {commentsOpen ? "Hide code discussion" : "Discuss this code"}
          </span>
        </button>

        <button
          type="button"
          className="hackdrop-preview-switch"
          onClick={() => toggleSnippetDirection(snippet.id)}
          title="Toggle between Received and Sent view"
        >
          {isReceived ? "View in Sent" : "Preview Received"}
        </button>
      </div>

      {/* Expandable Comments Section */}
      {commentsOpen && (
        <div className="hackdrop-comments-drawer">
          {snippet.comments && snippet.comments.length > 0 ? (
            snippet.comments.map((comment) => (
              <div className="hackdrop-comment-item" key={comment.id}>
                <div className="hackdrop-comment-avatar">
                  {getInitials(comment.author)}
                </div>
                <div className="hackdrop-comment-body">
                  <div className="hackdrop-comment-meta">
                    <span className="hackdrop-comment-author">
                      {comment.author}
                    </span>
                    <span className="hackdrop-comment-time">
                      {comment.createdAt}
                    </span>
                  </div>
                  <p className="hackdrop-comment-text">{comment.text}</p>
                </div>
              </div>
            ))
          ) : (
            <p
              style={{
                color: "var(--text-muted)",
                fontSize: "0.82rem",
                fontStyle: "italic",
                margin: 0
              }}
            >
              No comments yet. Start a review thread for this snippet.
            </p>
          )}

          <form className="hackdrop-comment-form" onSubmit={handleCommentSubmit}>
            <input
              type="text"
              className="hackdrop-comment-input"
              placeholder="Write a comment or review note on this code..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button
              type="submit"
              className="hackdrop-comment-submit"
              disabled={!commentText.trim()}
            >
              Comment
            </button>
          </form>
        </div>
      )}
    </article>
  );
}

export default HackDropCard;
