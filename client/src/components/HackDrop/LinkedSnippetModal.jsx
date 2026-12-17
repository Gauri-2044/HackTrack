import { useNavigate } from "react-router-dom";
import { useHackDrop } from "../../context/hackDropStore";
import HackDropCard from "./HackDropCard";

function LinkedSnippetModal({ snippet, onClose }) {
  const navigate = useNavigate();
  const { setHighlightedSnippetId } = useHackDrop();

  if (!snippet) return null;

  const handleOpenInHackDrop = () => {
    setHighlightedSnippetId(snippet.id);
    onClose();
    navigate("/hackdrop");
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0, 0, 0, 0.65)",
        backdropFilter: "blur(5px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1200,
        padding: "16px"
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "740px",
          maxHeight: "90vh",
          overflowY: "auto",
          borderRadius: "20px",
          background: "var(--bg-primary)",
          border: "1px solid var(--border-glow)",
          padding: "20px",
          boxShadow: "0 24px 48px rgba(0, 0, 0, 0.45)"
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "14px",
            gap: "12px",
            flexWrap: "wrap"
          }}
        >
          <span
            style={{
              fontSize: "0.82rem",
              fontWeight: 700,
              color: "var(--accent-teal)",
              textTransform: "uppercase",
              letterSpacing: "0.6px"
            }}
          >
            Linked HackDrop Snippet
          </span>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              type="button"
              onClick={handleOpenInHackDrop}
              style={{
                background: "rgba(79, 209, 197, 0.12)",
                border: "1px solid rgba(79, 209, 197, 0.3)",
                color: "var(--accent-teal)",
                borderRadius: "8px",
                padding: "6px 12px",
                fontSize: "0.8rem",
                fontWeight: 700,
                cursor: "pointer"
              }}
            >
              Open in HackDrop &rarr;
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: "none",
                border: "none",
                color: "var(--text-muted)",
                fontSize: "1.5rem",
                lineHeight: 1,
                cursor: "pointer"
              }}
              aria-label="Close linked snippet preview"
            >
              &times;
            </button>
          </div>
        </div>

        <HackDropCard snippet={snippet} />
      </div>
    </div>
  );
}

export default LinkedSnippetModal;
