import { useState, useMemo } from "react";
import toast from "react-hot-toast";
import {
  SUPPORTED_LANGUAGES,
  tokenizeCode,
  downloadSnippetFile
} from "../../utils/codeUtils";

function CodeBox({
  code,
  filename,
  language,
  languageLabel,
  editable = false,
  onChangeCode,
  onFormat,
  languageOverride = "auto",
  onLanguageChange,
  placeholder = "Paste or type your code here to share with your team...",
  showCopyLabel = true,
  allowTextBoxToggle = true
}) {
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState(editable ? "textbox" : "highlighted");

  const tokenLines = useMemo(
    () => tokenizeCode(code || "", language || "plaintext"),
    [code, language]
  );

  const handleCopy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const temp = document.createElement("textarea");
      temp.value = code;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      document.body.removeChild(temp);
    }
    setCopied(true);
    toast.success("Code copied to clipboard!");
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    if (!code) return;
    const savedAs = downloadSnippetFile(filename, code, language);
    toast.success(`Downloaded ${savedAs}`);
  };

  return (
    <div className="hackdrop-code-box">
      {/* Code Box Top Toolbar */}
      <div className="hackdrop-code-toolbar">
        <div className="hackdrop-code-lang">
          <svg
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16 18l6-6-6-6M8 6l-6 6 6 6"
            />
          </svg>

          {editable && onLanguageChange ? (
            <select
              className="hackdrop-code-lang-select"
              value={languageOverride}
              onChange={(e) => onLanguageChange(e.target.value)}
              aria-label="Select or auto-detect code language"
            >
              <option value="auto">
                Auto-detect ({languageLabel || "Plain Text"})
              </option>
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.label}
                </option>
              ))}
            </select>
          ) : (
            <span>{languageLabel || "Code"}</span>
          )}

          {allowTextBoxToggle && (
            <div className="hackdrop-view-toggle" role="tablist">
              <button
                type="button"
                className={`hackdrop-view-toggle-btn ${
                  viewMode === "highlighted" ? "active" : ""
                }`}
                onClick={() => setViewMode("highlighted")}
              >
                Syntax
              </button>
              <button
                type="button"
                className={`hackdrop-view-toggle-btn ${
                  viewMode === "textbox" ? "active" : ""
                }`}
                onClick={() => setViewMode("textbox")}
              >
                Text Box
              </button>
            </div>
          )}
        </div>

        <div className="hackdrop-toolbar-actions">
          {/* Format Code */}
          {onFormat && (
            <button
              type="button"
              className="hackdrop-tool-icon-btn"
              onClick={onFormat}
              disabled={!code}
              title="Format code indentation"
            >
              <svg
                width="15"
                height="15"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M8 12h12M8 18h12M4 12h1M4 18h1"
                />
              </svg>
              <span>Format</span>
            </button>
          )}

          {/* Download as File */}
          <button
            type="button"
            className="hackdrop-tool-icon-btn"
            onClick={handleDownload}
            disabled={!code}
            title="Download as file"
          >
            <svg
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3"
              />
            </svg>
            <span>Download</span>
          </button>

          {/* Copy Code Pill (Prominent after receiving code) */}
          <button
            type="button"
            className={`hackdrop-copy-pill-btn ${copied ? "copied" : ""}`}
            onClick={handleCopy}
            disabled={!code}
            title="Copy code"
          >
            {copied ? (
              <svg
                width="15"
                height="15"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            ) : (
              <svg
                width="15"
                height="15"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
              </svg>
            )}
            {showCopyLabel && (
              <span>{copied ? "Copied!" : "Copy Code"}</span>
            )}
          </button>
        </div>
      </div>

      {/* Code Content Area */}
      {viewMode === "textbox" ? (
        <textarea
          className="hackdrop-code-textarea"
          value={code}
          readOnly={!editable}
          onChange={editable ? (e) => onChangeCode(e.target.value) : undefined}
          placeholder={placeholder}
          spellCheck={false}
          aria-label="Code snippet text box"
        />
      ) : (
        <div className="hackdrop-code-body">
          {code ? (
            tokenLines.map((tokens, lineIdx) => (
              <div className="hackdrop-code-line" key={lineIdx}>
                <span className="hackdrop-line-num">{lineIdx + 1}</span>
                <span className="hackdrop-line-content">
                  {tokens.map((tok, tokIdx) => (
                    <span key={tokIdx} className={`tok-${tok.type}`}>
                      {tok.text}
                    </span>
                  ))}
                </span>
              </div>
            ))
          ) : (
            <span style={{ color: "#6b7280", fontStyle: "italic" }}>
              No code entered yet. Switch to Text Box to write or paste code.
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default CodeBox;
