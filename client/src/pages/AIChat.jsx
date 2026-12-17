import { useState, useEffect, useRef, useMemo } from "react";
import toast from "react-hot-toast";
import "../styles/Platform.css";
import { useWorkspace } from "../context/workspaceStore";
import {
  AI_SUGGESTED_PROMPTS,
  AI_QUICK_ACTIONS
} from "../data/mockAIChatData";
import AIMessageRenderer from "../components/AIChat/AIMessageRenderer";

const CONTEXT_TYPES = ["Hackathon", "Project", "Team", "Milestone", "Task"];

function AIChat() {
  const {
    team,
    projects,
    tasks,
    aiConversations,
    createAIConversation,
    renameAIConversation,
    deleteAIConversation,
    updateAIConversationContext,
    sendAIMessage,
    regenerateLastAIResponse
  } = useWorkspace();

  const [historyOpen, setHistoryOpen] = useState(false);
  const [activeConvId, setActiveConvId] = useState(
    () => aiConversations[0]?.id || null
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [draft, setDraft] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [editingConvId, setEditingConvId] = useState(null);
  const [editTitleValue, setEditTitleValue] = useState("");

  const [selectedContextType, setSelectedContextType] = useState("Hackathon");
  const [selectedContextTarget, setSelectedContextTarget] = useState(
    () => projects[0]?.hackathonName || "DevSprint 2025"
  );

  const messagesEndRef = useRef(null);

  const activeConversation = useMemo(
    () => aiConversations.find((c) => c.id === activeConvId) || null,
    [aiConversations, activeConvId]
  );

  const contextTargets = useMemo(() => {
    switch (selectedContextType) {
      case "Hackathon":
        return projects.map((p) => p.hackathonName);
      case "Project":
        return projects.map((p) => p.projectName);
      case "Team":
        return [team.teamName];
      case "Milestone":
        return projects.flatMap((p) =>
          p.stages.map((s) => `${p.hackathonName} · ${s.stageName}`)
        );
      case "Task":
        return tasks.map((t) => t.title);
      default:
        return [team.teamName];
    }
  }, [selectedContextType, projects, tasks, team]);

  const effectiveContextType = activeConversation?.contextType || selectedContextType;
  const effectiveContextTarget =
    activeConversation?.contextTarget || selectedContextTarget;

  const filteredConversations = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return aiConversations;
    return aiConversations.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.contextTarget?.toLowerCase().includes(q)
    );
  }, [aiConversations, searchTerm]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConversation?.messages?.length, isTyping]);

  const handleContextTypeChange = (nextType) => {
    setSelectedContextType(nextType);
    let nextTarget = team.teamName;
    if (nextType === "Hackathon")
      nextTarget = projects[0]?.hackathonName || "DevSprint 2025";
    if (nextType === "Project")
      nextTarget = projects[0]?.projectName || "HackTrack Execution Suite";
    if (nextType === "Milestone") {
      const firstStage = projects[0]?.stages?.[0];
      nextTarget = firstStage
        ? `${projects[0].hackathonName} · ${firstStage.stageName}`
        : "Core Milestone";
    }
    if (nextType === "Task") nextTarget = tasks[0]?.title || "Active Task";
    setSelectedContextTarget(nextTarget);
    if (activeConversation) {
      updateAIConversationContext(activeConversation.id, nextType, nextTarget);
    }
  };

  const handleContextTargetChange = (nextTarget) => {
    setSelectedContextTarget(nextTarget);
    if (activeConversation) {
      updateAIConversationContext(
        activeConversation.id,
        effectiveContextType,
        nextTarget
      );
    }
  };

  const handleNewChat = () => {
    const created = createAIConversation(
      selectedContextType,
      selectedContextTarget
    );
    setActiveConvId(created.id);
    setDraft("");
    setHistoryOpen(false);
  };

  const handleSend = async (textToSend) => {
    const content = (textToSend ?? draft).trim();
    if (!content || isTyping) return;

    let targetId = activeConvId;
    if (!targetId || !aiConversations.some((c) => c.id === targetId)) {
      const created = createAIConversation(
        effectiveContextType,
        effectiveContextTarget
      );
      targetId = created.id;
      setActiveConvId(created.id);
    }

    if (textToSend === undefined) {
      setDraft("");
    }
    setIsTyping(true);
    await sendAIMessage(
      targetId,
      content,
      effectiveContextType,
      effectiveContextTarget
    );
    setIsTyping(false);
  };

  const handleRegenerate = async () => {
    if (!activeConversation || isTyping) return;
    setIsTyping(true);
    await regenerateLastAIResponse(activeConversation.id);
    setIsTyping(false);
    toast.success("Regenerated simulated response");
  };

  const handleCopyResponse = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback ignored if blocked
    }
    toast.success("Response copied to clipboard");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const startRename = (conv, e) => {
    e.stopPropagation();
    setEditingConvId(conv.id);
    setEditTitleValue(conv.title);
  };

  const submitRename = (convId) => {
    renameAIConversation(convId, editTitleValue);
    setEditingConvId(null);
  };

  const handleDeleteConv = (convId, e) => {
    e.stopPropagation();
    deleteAIConversation(convId);
    if (activeConvId === convId) {
      const remaining = aiConversations.filter((c) => c.id !== convId);
      setActiveConvId(remaining[0]?.id || null);
    }
    toast.success("Conversation removed");
  };

  return (
    <div className="dash-content ht-page chat-page-shell">
      {/* Centered Header */}
      <div className="chat-centered-wrap">
        <div className="ht-page-header" style={{ marginBottom: "14px" }}>
          <div>
            <div className="ht-badge-row" style={{ marginBottom: "8px" }}>
              <span className="ht-pill purple">AI Planning Assistant</span>
              <span className="ht-pill">Simulated Frontend Prototype</span>
            </div>
            <h1 className="ht-page-title">
              AI <span>Chat Room</span>
            </h1>
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="ht-btn"
              onClick={() => setHistoryOpen(true)}
            >
              <svg
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>History ({aiConversations.length})</span>
            </button>
            <button
              type="button"
              className="ht-btn ht-btn-primary"
              onClick={handleNewChat}
            >
              + New Chat
            </button>
          </div>
        </div>

        {/* CENTERED CHAT PANEL ONLY */}
        <section className="chat-main centered">
          {/* Context Selector Bar */}
          <div className="chat-main-header">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                flexWrap: "wrap"
              }}
            >
              <span className="ht-pill teal">
                Context: {effectiveContextType} &middot; {effectiveContextTarget}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                flexWrap: "wrap"
              }}
            >
              <select
                className="ht-select"
                style={{ width: "auto", padding: "6px 10px", fontSize: "0.8rem" }}
                value={effectiveContextType}
                onChange={(e) => handleContextTypeChange(e.target.value)}
                aria-label="Select AI context category"
              >
                {CONTEXT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>

              <select
                className="ht-select"
                style={{
                  width: "auto",
                  maxWidth: "220px",
                  padding: "6px 10px",
                  fontSize: "0.8rem"
                }}
                value={effectiveContextTarget}
                onChange={(e) => handleContextTargetChange(e.target.value)}
                aria-label="Select AI context target"
              >
                {contextTargets.map((target) => (
                  <option key={target} value={target}>
                    {target}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Actions Bar */}
          <div
            style={{
              padding: "10px 18px",
              borderBottom: "1px solid var(--border-color)",
              display: "flex",
              gap: "8px",
              overflowX: "auto",
              background: "var(--bg-tertiary)"
            }}
          >
            {AI_QUICK_ACTIONS.map((action) => (
              <button
                key={action.id}
                type="button"
                className="ht-btn ht-btn-sm"
                style={{ whiteSpace: "nowrap", background: "var(--bg-secondary)" }}
                onClick={() => handleSend(action.prompt)}
                disabled={isTyping}
              >
                {action.label}
              </button>
            ))}
          </div>

          {/* Messages or Welcome State */}
          <div className="chat-messages-scroll">
            {!activeConversation || activeConversation.messages.length === 0 ? (
              <div style={{ padding: "8px 4px" }}>
                <div
                  style={{
                    background: "var(--bg-tertiary)",
                    border: "1px solid var(--border-color)",
                    borderRadius: "14px",
                    padding: "20px",
                    marginBottom: "18px"
                  }}
                >
                  <span
                    className="ht-pill purple"
                    style={{ marginBottom: "10px" }}
                  >
                    HackTrack AI Assistant
                  </span>
                  <h2
                    style={{
                      fontSize: "1.25rem",
                      fontWeight: 800,
                      color: "var(--text-primary)",
                      margin: "0 0 8px"
                    }}
                  >
                    Plan smarter for {effectiveContextTarget}
                  </h2>
                  <p
                    style={{
                      color: "var(--text-secondary)",
                      fontSize: "0.88rem",
                      margin: 0
                    }}
                  >
                    Choose a suggested prompt below, trigger a quick action
                    above, or type in the floating chat box at the bottom-right.
                    Responses are simulated locally using frontend prototype data.
                  </p>
                </div>

                <div className="ht-label">Suggested Prompts</div>
                <div className="ai-prompt-grid">
                  {AI_SUGGESTED_PROMPTS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="ai-prompt-card"
                      onClick={() => handleSend(item.prompt)}
                    >
                      <div
                        style={{
                          color: "var(--accent-teal)",
                          fontSize: "0.72rem",
                          marginBottom: "4px",
                          fontWeight: 700
                        }}
                      >
                        Prompt
                      </div>
                      {item.title}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {activeConversation.messages.map((msg, idx) => {
                  const isUser = msg.role === "user";
                  const isLastAssistant =
                    !isUser && idx === activeConversation.messages.length - 1;
                  return (
                    <div
                      key={msg.id}
                      className={`chat-bubble-row ${isUser ? "user" : ""}`}
                    >
                      <div className={`chat-avatar ${isUser ? "" : "ai"}`}>
                        {isUser ? "AC" : "AI"}
                      </div>

                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "6px",
                          minWidth: 0
                        }}
                      >
                        <div className="chat-bubble">
                          {isUser ? (
                            <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>
                              {msg.text}
                            </p>
                          ) : (
                            <AIMessageRenderer content={msg.text} />
                          )}
                        </div>

                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            fontSize: "0.72rem",
                            color: "var(--text-muted)",
                            justifyContent: isUser ? "flex-end" : "flex-start"
                          }}
                        >
                          <span>{msg.timestamp}</span>
                          {!isUser && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleCopyResponse(msg.text)}
                                style={{
                                  background: "none",
                                  border: "none",
                                  color: "var(--text-secondary)",
                                  cursor: "pointer",
                                  fontWeight: 600,
                                  fontSize: "0.72rem"
                                }}
                              >
                                Copy Response
                              </button>
                              {isLastAssistant && (
                                <button
                                  type="button"
                                  onClick={handleRegenerate}
                                  disabled={isTyping}
                                  style={{
                                    background: "none",
                                    border: "none",
                                    color: "var(--accent-teal)",
                                    cursor: "pointer",
                                    fontWeight: 700,
                                    fontSize: "0.72rem"
                                  }}
                                >
                                  Regenerate
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {isTyping && (
                  <div className="chat-bubble-row">
                    <div className="chat-avatar ai">AI</div>
                    <div className="chat-bubble">
                      <div className="chat-typing-dots" aria-label="AI is typing">
                        <span />
                        <span />
                        <span />
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
            <div ref={messagesEndRef} />
          </div>
        </section>
      </div>

      {/* HIDDEN HISTORY SLIDE-OUT DRAWER */}
      {historyOpen && (
        <div
          className="chat-drawer-backdrop"
          onClick={() => setHistoryOpen(false)}
        >
          <aside
            className="chat-drawer-panel"
            aria-label="AI Chat History"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <strong style={{ fontSize: "1rem", color: "var(--text-primary)" }}>
                AI Chat History
              </strong>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--text-muted)",
                  fontSize: "1.4rem",
                  cursor: "pointer",
                  lineHeight: 1
                }}
                aria-label="Close history drawer"
              >
                &times;
              </button>
            </div>

            <button
              type="button"
              className="ht-btn ht-btn-primary"
              style={{ width: "100%" }}
              onClick={handleNewChat}
            >
              + New Chat
            </button>

            <input
              type="text"
              className="ht-input"
              placeholder="Search conversations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <div className="ht-label" style={{ marginBottom: 0 }}>
              Recent Conversations ({filteredConversations.length})
            </div>

            {filteredConversations.length === 0 ? (
              <p
                style={{
                  color: "var(--text-muted)",
                  fontSize: "0.82rem",
                  margin: "8px 0"
                }}
              >
                No matching conversations.
              </p>
            ) : (
              <div
                style={{ display: "flex", flexDirection: "column", gap: "6px" }}
              >
                {filteredConversations.map((conv) => {
                  const isActive = conv.id === activeConvId;
                  return (
                    <div
                      key={conv.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setActiveConvId(conv.id);
                        setSelectedContextType(conv.contextType || "Hackathon");
                        setSelectedContextTarget(
                          conv.contextTarget ||
                            projects[0]?.hackathonName ||
                            "DevSprint 2025"
                        );
                        setHistoryOpen(false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          setActiveConvId(conv.id);
                          setHistoryOpen(false);
                        }
                      }}
                      className={`chat-conv-item ${isActive ? "active" : ""}`}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        {editingConvId === conv.id ? (
                          <input
                            type="text"
                            className="ht-input"
                            style={{ padding: "4px 8px", fontSize: "0.8rem" }}
                            value={editTitleValue}
                            onChange={(e) => setEditTitleValue(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            onBlur={() => submitRename(conv.id)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") submitRename(conv.id);
                            }}
                            autoFocus
                          />
                        ) : (
                          <>
                            <div
                              style={{
                                fontSize: "0.84rem",
                                fontWeight: 700,
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis"
                              }}
                            >
                              {conv.title}
                            </div>
                            <div
                              style={{
                                fontSize: "0.71rem",
                                color: "var(--text-muted)",
                                marginTop: "2px"
                              }}
                            >
                              {conv.contextType} &middot; {conv.updatedAt}
                            </div>
                          </>
                        )}
                      </div>

                      <div style={{ display: "flex", gap: "4px", flexShrink: 0 }}>
                        <button
                          type="button"
                          onClick={(e) => startRename(conv, e)}
                          title="Rename conversation"
                          style={{
                            background: "none",
                            border: "none",
                            color: "var(--text-muted)",
                            cursor: "pointer",
                            fontSize: "0.74rem",
                            padding: "2px 4px"
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteConv(conv.id, e)}
                          title="Delete conversation"
                          style={{
                            background: "none",
                            border: "none",
                            color: "var(--text-muted)",
                            cursor: "pointer",
                            fontSize: "0.9rem",
                            padding: "2px 4px"
                          }}
                        >
                          &times;
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </aside>
        </div>
      )}

      {/* FIXED FLOATING COMPOSER STICKING RIGHT OF BOTTOM NAVBAR */}
      <div className="chat-floating-composer">
        <textarea
          className="chat-floating-textarea"
          rows={1}
          placeholder={`Ask AI about ${effectiveContextTarget}...`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Message AI Assistant"
        />
        <button
          type="button"
          className="chat-floating-send-btn"
          onClick={() => handleSend()}
          disabled={!draft.trim() || isTyping}
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default AIChat;
