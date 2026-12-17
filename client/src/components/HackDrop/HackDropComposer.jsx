import { useState, useMemo } from "react";
import toast from "react-hot-toast";
import { useHackDrop } from "../../context/hackDropStore";
import {
  detectLanguage,
  formatCode,
  getLanguageMeta,
  resolveFilename
} from "../../utils/codeUtils";
import CodeBox from "./CodeBox";

function HackDropComposer({ members = [], onShared }) {
  const { shareSnippet, defaultMembers } = useHackDrop();
  const teamRoster = members.length > 0 ? members : defaultMembers;
  const currentUser = localStorage.getItem("userName") || "Alex Chen";

  const [title, setTitle] = useState("");
  const [filename, setFilename] = useState("");
  const [code, setCode] = useState("");
  const [languageOverride, setLanguageOverride] = useState("auto");
  const [recipientType, setRecipientType] = useState("team");
  const [recipientId, setRecipientId] = useState(() =>
    teamRoster[0]?.id ? String(teamRoster[0].id) : ""
  );

  const detected = useMemo(() => {
    if (languageOverride !== "auto") {
      return { ...getLanguageMeta(languageOverride), source: "manual" };
    }
    return detectLanguage(code, filename);
  }, [code, filename, languageOverride]);

  const resolvedFilename = useMemo(
    () =>
      filename.trim()
        ? resolveFilename(filename, title, detected.id)
        : `untitled.${detected.ext}`,
    [filename, title, detected.id, detected.ext]
  );

  const lineCount = code ? code.split("\n").length : 0;

  const selectedMember = useMemo(() => {
    if (recipientType !== "individual") return null;
    return (
      teamRoster.find((m) => String(m.id) === String(recipientId)) ||
      teamRoster[0] ||
      null
    );
  }, [recipientType, recipientId, teamRoster]);

  const handleFormat = () => {
    if (!code.trim()) return;
    const formatted = formatCode(code, detected.id);
    setCode(formatted);
    toast.success("Code formatted!");
  };

  const handleClear = () => {
    setCode("");
    setTitle("");
    setFilename("");
    setLanguageOverride("auto");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!code.trim()) {
      toast.error("Enter or paste code in the text box before sharing.");
      return;
    }

    const created = shareSnippet({
      title,
      filename,
      code,
      language: languageOverride,
      recipientType,
      recipientName:
        recipientType === "individual"
          ? selectedMember?.userName || "Teammate"
          : "Entire Team"
    });

    handleClear();
    if (onShared) {
      onShared(created);
    }
  };

  return (
    <form className="hackdrop-card" onSubmit={handleSubmit}>
      {/* Header Row: Title input + "Code snippet" pill */}
      <div className="hackdrop-card-header">
        <input
          type="text"
          className="hackdrop-compose-title-input"
          placeholder="Snippet title (e.g. Authentication API)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <span className="hackdrop-snippet-badge">Code snippet</span>
      </div>

      {/* Sub-header Meta Line */}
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
          {resolvedFilename} &middot; {detected.label} &middot; {lineCount}{" "}
          {lineCount === 1 ? "line" : "lines"}
        </span>
        {detected.source !== "manual" && (
          <span className="hackdrop-auto-tag">
            {code.trim() ? "Language auto-detected" : "Auto-detect ready"}
          </span>
        )}
      </div>

      {/* Filename & Recipient Row */}
      <div className="hackdrop-compose-meta-inputs">
        <div className="hackdrop-field-group">
          <label className="hackdrop-field-label" htmlFor="hackdrop-filename">
            Filename (Optional)
          </label>
          <input
            id="hackdrop-filename"
            type="text"
            className="hackdrop-input"
            placeholder={`e.g. auth.${detected.ext}`}
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
          />
        </div>

        <div className="hackdrop-field-group">
          <span className="hackdrop-field-label">Share With</span>
          <div className="hackdrop-recipient-row">
            <div className="hackdrop-recipient-toggle">
              <button
                type="button"
                className={`hackdrop-recipient-opt ${
                  recipientType === "team" ? "active" : ""
                }`}
                onClick={() => setRecipientType("team")}
              >
                Entire Team
              </button>
              <button
                type="button"
                className={`hackdrop-recipient-opt ${
                  recipientType === "individual" ? "active" : ""
                }`}
                onClick={() => setRecipientType("individual")}
              >
                Individual
              </button>
            </div>

            {recipientType === "individual" && (
              <select
                className="hackdrop-select"
                style={{ flex: 1, minWidth: "150px" }}
                value={selectedMember?.id ? String(selectedMember.id) : ""}
                onChange={(e) => setRecipientId(e.target.value)}
                aria-label="Select team member to share with"
              >
                {teamRoster.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.userName} ({member.role || "Member"})
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </div>

      {/* Inner Code Text Box (Starts Empty) */}
      <CodeBox
        code={code}
        filename={resolvedFilename}
        language={detected.id}
        languageLabel={detected.label}
        editable={true}
        onChangeCode={setCode}
        onFormat={handleFormat}
        languageOverride={languageOverride}
        onLanguageChange={setLanguageOverride}
        placeholder="Paste or write your code here to share with your team..."
        showCopyLabel={false}
      />

      {/* Divider */}
      <div className="hackdrop-divider" />

      {/* Footer Action Row */}
      <div className="hackdrop-card-footer" style={{ alignItems: "center" }}>
        <div className="hackdrop-share-info">
          <span className="hackdrop-share-text">
            Sharing as <strong>{currentUser}</strong> &middot; To{" "}
            <strong>
              {recipientType === "individual"
                ? selectedMember?.userName || "Teammate"
                : "Entire Team"}
            </strong>
          </span>
          <div className="hackdrop-status-row">
            <span className="hackdrop-status-pill draft">Ready to Drop</span>
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          {code && (
            <button
              type="button"
              className="hackdrop-filter-pill"
              onClick={handleClear}
            >
              Clear
            </button>
          )}
          <button
            type="submit"
            className="hackdrop-primary-btn"
            disabled={!code.trim()}
          >
            <svg
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"
              />
            </svg>
            Share Code
          </button>
        </div>
      </div>
    </form>
  );
}

export default HackDropComposer;
