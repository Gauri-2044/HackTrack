import { useState } from "react";
import { useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useHackDrop } from "../../context/hackDropStore";

function VSCodeExtensionPopup() {
  const location = useLocation();
  const { vsCodeDismissed, setVsCodeDismissed } = useHackDrop();
  const [showInstallCmd, setShowInstallCmd] = useState(false);

  const isChatRoute =
    location.pathname.startsWith("/ai-assistant") ||
    location.pathname.startsWith("/team-chat");

  if (vsCodeDismissed || isChatRoute) return null;

  const installCmd = "code --install-extension hacktrack.hackdrop-vscode";

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(installCmd);
    } catch {
      // Clipboard fallback ignored if blocked
    }
    toast.success("VS Code install command copied!");
  };

  const handleDownloadClick = () => {
    setShowInstallCmd(true);
    toast.success("HackDrop VS Code extension details opened");
  };

  return (
    <aside
      className="hackdrop-vscode-popup"
      role="dialog"
      aria-label="HackDrop VS Code extension recommendation"
    >
      <div className="hackdrop-vscode-popup-top">
        <div className="hackdrop-vscode-brand">
          <div className="hackdrop-vscode-icon" aria-hidden="true">
            <svg
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17 3l4 2v14l-4 2-9-8-4 3-2-1.5V9.5L4 8l4 3 9-8z"
              />
            </svg>
          </div>
          <div>
            <h4 className="hackdrop-vscode-title">HackDrop for VS Code</h4>
            <span className="hackdrop-vscode-badge">Recommended</span>
          </div>
        </div>

        <button
          type="button"
          className="hackdrop-vscode-close"
          onClick={() => setVsCodeDismissed(true)}
          aria-label="Close VS Code extension popup"
        >
          &times;
        </button>
      </div>

      <p className="hackdrop-vscode-desc">
        For better performance, download our VS Code extension to share code
        directly from VS Code.
      </p>

      <div className="hackdrop-vscode-actions">
        <button
          type="button"
          className="hackdrop-vscode-install-btn"
          onClick={handleDownloadClick}
        >
          Download Extension
        </button>
        <button
          type="button"
          className="hackdrop-vscode-later-btn"
          onClick={() => setVsCodeDismissed(true)}
        >
          Later
        </button>
      </div>

      {showInstallCmd && (
        <div className="hackdrop-vscode-cmd-box">
          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap"
            }}
          >
            {installCmd}
          </span>
          <button
            type="button"
            onClick={handleCopyCommand}
            style={{
              background: "none",
              border: "none",
              color: "var(--text-primary)",
              fontWeight: 700,
              fontSize: "0.72rem",
              cursor: "pointer",
              flexShrink: 0
            }}
          >
            Copy
          </button>
        </div>
      )}
    </aside>
  );
}

export default VSCodeExtensionPopup;
