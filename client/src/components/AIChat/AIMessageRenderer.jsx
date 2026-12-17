import { useState } from "react";
import toast from "react-hot-toast";
import { tokenizeCode, detectLanguage } from "../../utils/codeUtils";

function CodeSnippetBlock({ code, langHint }) {
  const [copied, setCopied] = useState(false);
  const detected =
    langHint && langHint !== "text"
      ? { id: langHint, label: langHint.toUpperCase() }
      : detectLanguage(code, "");
  const tokenLines = tokenizeCode(code, detected.id);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Fallback ignored if clipboard blocked
    }
    setCopied(true);
    toast.success("Code copied!");
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      style={{
        margin: "10px 0",
        borderRadius: "12px",
        overflow: "hidden",
        background: "#16171f",
        border: "1px solid rgba(255, 255, 255, 0.08)"
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "7px 12px",
          borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
          fontSize: "0.75rem",
          color: "#9ca3af"
        }}
      >
        <span style={{ fontWeight: 700 }}>{detected.label || "CODE"}</span>
        <button
          type="button"
          onClick={handleCopy}
          style={{
            background: "rgba(255, 255, 255, 0.07)",
            border: "1px solid rgba(255, 255, 255, 0.14)",
            borderRadius: "99px",
            color: copied ? "var(--accent-teal)" : "#e5e7eb",
            fontSize: "0.72rem",
            fontWeight: 700,
            padding: "3px 10px",
            cursor: "pointer"
          }}
        >
          {copied ? "Copied!" : "Copy Code"}
        </button>
      </div>
      <div style={{ padding: "10px 12px", overflowX: "auto", fontFamily: "var(--mono)", fontSize: "0.8rem", lineHeight: 1.55 }}>
        {tokenLines.map((tokens, idx) => (
          <div key={idx} style={{ whiteSpace: "pre" }}>
            {tokens.map((tok, tIdx) => (
              <span key={tIdx} className={`tok-${tok.type}`}>
                {tok.text}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function renderInlineBoldAndCode(text) {
  const segments = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return segments.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={idx} style={{ color: "var(--text-primary)" }}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          style={{
            fontFamily: "var(--mono)",
            fontSize: "0.82em",
            background: "rgba(79, 209, 197, 0.1)",
            color: "var(--accent-teal)",
            padding: "1px 6px",
            borderRadius: "5px"
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={idx} style={{ color: "var(--text-muted)" }}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

function AIMessageRenderer({ content = "" }) {
  const blocks = [];
  const regex = /```(\w+)?\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      blocks.push({ type: "text", value: content.slice(lastIndex, match.index) });
    }
    blocks.push({ type: "code", lang: match[1] || "text", value: match[2].trimEnd() });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < content.length) {
    blocks.push({ type: "text", value: content.slice(lastIndex) });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      {blocks.map((block, bIdx) => {
        if (block.type === "code") {
          return <CodeSnippetBlock key={bIdx} code={block.value} langHint={block.lang} />;
        }

        const lines = block.value.split("\n");
        return (
          <div key={bIdx} style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return null;

              if (trimmed.startsWith("### ")) {
                return (
                  <h4 key={lIdx} style={{ fontSize: "0.96rem", fontWeight: 800, color: "var(--text-primary)", margin: "4px 0 2px" }}>
                    {trimmed.slice(4)}
                  </h4>
                );
              }
              if (trimmed.startsWith("## ")) {
                return (
                  <h3 key={lIdx} style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--text-primary)", margin: "4px 0 2px" }}>
                    {trimmed.slice(3)}
                  </h3>
                );
              }
              if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
                return (
                  <div key={lIdx} style={{ display: "flex", gap: "8px", alignItems: "flex-start", paddingLeft: "4px" }}>
                    <span style={{ color: "var(--accent-teal)", fontWeight: 800 }}>&bull;</span>
                    <span style={{ flex: 1, color: "var(--text-secondary)" }}>
                      {renderInlineBoldAndCode(trimmed.slice(2))}
                    </span>
                  </div>
                );
              }
              return (
                <p key={lIdx} style={{ margin: 0, color: "var(--text-secondary)" }}>
                  {renderInlineBoldAndCode(trimmed)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export default AIMessageRenderer;
