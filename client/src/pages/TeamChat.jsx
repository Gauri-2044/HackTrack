import { useState, useMemo, useRef, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import "../styles/Platform.css";
import { useWorkspace } from "../context/workspaceStore";
import { CHAT_EMOJIS } from "../data/mockTeamChatData";

function getInitials(name = "") {
  return (
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U"
  );
}

function TeamChat() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    team,
    members,
    tasks,
    teamChannels,
    teamMessages,
    sendTeamMessage,
    markChannelRead
  } = useWorkspace();

  const initialTaskParam = searchParams.get("task");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeThread, setActiveThread] = useState(() =>
    initialTaskParam ? `task:${initialTaskParam}` : "ch-general"
  );
  const [messageInput, setMessageInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showResourcesDrawer, setShowResourcesDrawer] = useState(false);
  const [pendingAttachment, setPendingAttachment] = useState(null);
  const [pendingResourceUrl, setPendingResourceUrl] = useState("");
  const [showResourceForm, setShowResourceForm] = useState(false);

  const endRef = useRef(null);

  const isTaskThread = activeThread.startsWith("task:");
  const activeTaskId = isTaskThread ? activeThread.replace("task:", "") : null;
  const activeTask = useMemo(
    () => tasks.find((t) => t.id === activeTaskId) || null,
    [tasks, activeTaskId]
  );
  const activeChannel = useMemo(
    () => teamChannels.find((c) => c.id === activeThread) || null,
    [teamChannels, activeThread]
  );

  const messages = useMemo(() => {
    const raw = teamMessages[activeThread] || [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return raw;
    return raw.filter(
      (m) =>
        m.text?.toLowerCase().includes(q) ||
        m.senderName?.toLowerCase().includes(q) ||
        m.attachment?.name?.toLowerCase().includes(q)
    );
  }, [teamMessages, activeThread, searchQuery]);

  const sharedResources = useMemo(() => {
    const all = Object.values(teamMessages).flat();
    return all.filter((m) => m.resourceLink || m.attachment);
  }, [teamMessages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, activeThread]);

  const handleSelectChannel = (chId) => {
    setActiveThread(chId);
    markChannelRead(chId);
    setDrawerOpen(false);
  };

  const handleSelectTaskThread = (taskId) => {
    setActiveThread(`task:${taskId}`);
    setDrawerOpen(false);
  };

  const handleAttachMockFile = () => {
    const sampleFiles = [
      { name: "api-contract-v2.json", size: "18 KB" },
      { name: "stage-timeline-wireframe.png", size: "312 KB" },
      { name: "demo-checklist.md", size: "6 KB" }
    ];
    const picked = sampleFiles[Math.floor(Math.random() * sampleFiles.length)];
    setPendingAttachment(picked);
    toast.success(`Attached mock file: ${picked.name}`);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (
      !messageInput.trim() &&
      !pendingAttachment &&
      !pendingResourceUrl.trim()
    ) {
      return;
    }

    const resourceObj = pendingResourceUrl.trim()
      ? { label: pendingResourceUrl.trim(), to: pendingResourceUrl.trim() }
      : null;

    sendTeamMessage(activeThread, messageInput, {
      attachment: pendingAttachment,
      resourceLink: resourceObj
    });

    setMessageInput("");
    setPendingAttachment(null);
    setPendingResourceUrl("");
    setShowResourceForm(false);
    setShowEmojiPicker(false);
  };

  const totalUnread = teamChannels.reduce((acc, c) => acc + (c.unread || 0), 0);

  return (
    <div className="dash-content ht-page chat-page-shell">
      <div className="chat-centered-wrap">
        <div className="ht-page-header" style={{ marginBottom: "14px" }}>
          <div>
            <div className="ht-badge-row" style={{ marginBottom: "8px" }}>
              <span className="ht-pill teal">Team Collaboration</span>
              <span className="ht-pill">Mock Prototype Chat</span>
            </div>
            <h1 className="ht-page-title">
              Team <span>Chat Room</span>
            </h1>
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="ht-btn ht-btn-primary"
              onClick={() => setDrawerOpen(true)}
            >
              <span>Chats &amp; Channels</span>
              {totalUnread > 0 && (
                <span
                  style={{
                    background: "#0b0b0f",
                    color: "var(--accent-teal)",
                    borderRadius: "99px",
                    padding: "1px 7px",
                    fontSize: "0.7rem"
                  }}
                >
                  {totalUnread}
                </span>
              )}
            </button>
            <Link to="/ai-assistant" className="ht-btn">
              AI Assistant &rarr;
            </Link>
          </div>
        </div>

        {/* CENTERED CHAT PANEL ONLY */}
        <section className="chat-main centered">
          {/* Header */}
          <div className="chat-main-header">
            <div>
              <h2
                style={{
                  margin: 0,
                  fontSize: "1.05rem",
                  fontWeight: 800,
                  color: "var(--text-primary)"
                }}
              >
                {isTaskThread
                  ? `Task Discussion: ${activeTask?.title || "Task"}`
                  : activeChannel?.label || "# general"}
              </h2>
              <p
                style={{
                  margin: "2px 0 0",
                  fontSize: "0.78rem",
                  color: "var(--text-muted)"
                }}
              >
                {isTaskThread
                  ? `Assigned to ${activeTask?.assignedToName || "Unassigned"} · Status: ${activeTask?.status || "todo"}`
                  : activeChannel?.description}
              </p>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                flexWrap: "wrap"
              }}
            >
              <input
                type="text"
                className="ht-input"
                style={{ width: "180px", padding: "6px 10px", fontSize: "0.8rem" }}
                placeholder="Search messages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button
                type="button"
                className={`ht-btn ht-btn-sm ${
                  showResourcesDrawer ? "ht-btn-primary" : ""
                }`}
                onClick={() => setShowResourcesDrawer((p) => !p)}
              >
                Links ({sharedResources.length})
              </button>
              {isTaskThread && activeTask && (
                <button
                  type="button"
                  className="ht-btn ht-btn-sm"
                  onClick={() =>
                    navigate(`/hackathon/${activeTask.hackathonId}?tab=tasks`)
                  }
                >
                  Open Task &rarr;
                </button>
              )}
            </div>
          </div>

          {/* Optional Shared Resource Drawer */}
          {showResourcesDrawer && (
            <div
              style={{
                padding: "12px 18px",
                background: "var(--bg-tertiary)",
                borderBottom: "1px solid var(--border-color)",
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                alignItems: "center"
              }}
            >
              <span className="ht-label" style={{ margin: 0 }}>
                Shared Artifacts:
              </span>
              {sharedResources.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="ht-pill blue"
                  style={{ cursor: "pointer" }}
                  onClick={() => {
                    if (item.resourceLink?.to?.startsWith("/")) {
                      navigate(item.resourceLink.to);
                    } else {
                      toast.success(
                        `Link: ${item.resourceLink?.label || item.attachment?.name}`
                      );
                    }
                  }}
                >
                  {item.resourceLink
                    ? item.resourceLink.label
                    : item.attachment.name}
                </button>
              ))}
            </div>
          )}

          {/* Messages */}
          <div className="chat-messages-scroll">
            {messages.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "40px 16px",
                  color: "var(--text-muted)"
                }}
              >
                No messages in this thread yet. Type in the floating box below to start!
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className="chat-bubble-row"
                  style={{ maxWidth: "92%" }}
                >
                  <div className="chat-avatar">
                    {getInitials(msg.senderName)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        marginBottom: "4px",
                        flexWrap: "wrap"
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 700,
                          fontSize: "0.84rem",
                          color: "var(--text-primary)"
                        }}
                      >
                        {msg.senderName}
                      </span>
                      <span
                        style={{
                          fontSize: "0.72rem",
                          color: "var(--accent-teal)"
                        }}
                      >
                        {msg.senderRole}
                      </span>
                      <span
                        style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}
                      >
                        {msg.timestamp}
                      </span>
                    </div>

                    <div className="chat-bubble">
                      {msg.text && <p style={{ margin: 0 }}>{msg.text}</p>}

                      {msg.attachment && (
                        <div
                          style={{
                            marginTop: msg.text ? "8px" : 0,
                            padding: "8px 12px",
                            borderRadius: "8px",
                            background: "var(--bg-secondary)",
                            border: "1px solid var(--border-color)",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "8px",
                            fontSize: "0.78rem"
                          }}
                        >
                          <span>📎</span>
                          <span style={{ fontWeight: 700 }}>
                            {msg.attachment.name}
                          </span>
                          <span style={{ color: "var(--text-muted)" }}>
                            ({msg.attachment.size})
                          </span>
                        </div>
                      )}

                      {msg.resourceLink && (
                        <div
                          style={{
                            marginTop:
                              msg.text || msg.attachment ? "8px" : 0
                          }}
                        >
                          {msg.resourceLink.to?.startsWith("/") ? (
                            <Link
                              to={msg.resourceLink.to}
                              className="ht-pill teal"
                              style={{ textDecoration: "none" }}
                            >
                              🔗 {msg.resourceLink.label} &rarr;
                            </Link>
                          ) : (
                            <span className="ht-pill blue">
                              🔗 {msg.resourceLink.label}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
            <div ref={endRef} />
          </div>
        </section>
      </div>

      {/* HIDDEN CHANNELS & THREADS SLIDE-OUT DRAWER */}
      {drawerOpen && (
        <div
          className="chat-drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            className="chat-drawer-panel"
            aria-label="Team channels and members"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                paddingBottom: "10px",
                borderBottom: "1px solid var(--border-color)"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "10px",
                    background: "var(--accent-teal)",
                    color: "#0b0b0f",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 900,
                    fontSize: "0.9rem"
                  }}
                >
                  {team.teamName.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div
                    style={{
                      fontWeight: 800,
                      color: "var(--text-primary)",
                      fontSize: "0.95rem"
                    }}
                  >
                    {team.teamName}
                  </div>
                  <div
                    style={{ fontSize: "0.72rem", color: "var(--accent-teal)" }}
                  >
                    {members.filter((m) => m.onlineStatus === "online").length}{" "}
                    members online
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--text-muted)",
                  fontSize: "1.4rem",
                  cursor: "pointer",
                  lineHeight: 1
                }}
                aria-label="Close channels drawer"
              >
                &times;
              </button>
            </div>

            {/* Channels */}
            <div>
              <div className="ht-label">Channels</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                {teamChannels.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleSelectChannel(ch.id)}
                    className={`chat-conv-item ${
                      activeThread === ch.id ? "active" : ""
                    }`}
                  >
                    <span style={{ fontWeight: 700, fontSize: "0.84rem" }}>
                      {ch.label}
                    </span>
                    {ch.unread > 0 && (
                      <span
                        className="ht-pill teal"
                        style={{ padding: "1px 7px", fontSize: "0.68rem" }}
                      >
                        {ch.unread}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Task-Specific Discussions */}
            <div>
              <div className="ht-label">Task Discussions</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                {tasks.slice(0, 6).map((task) => {
                  const threadKey = `task:${task.id}`;
                  const count = (teamMessages[threadKey] || []).length;
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => handleSelectTaskThread(task.id)}
                      className={`chat-conv-item ${
                        activeThread === threadKey ? "active" : ""
                      }`}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div
                          style={{
                            fontSize: "0.8rem",
                            fontWeight: 600,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis"
                          }}
                        >
                          {task.title}
                        </div>
                        <div
                          style={{
                            fontSize: "0.7rem",
                            color: "var(--text-muted)"
                          }}
                        >
                          {task.assignedToName || "Unassigned"}
                        </div>
                      </div>
                      {count > 0 && (
                        <span
                          style={{
                            fontSize: "0.7rem",
                            color: "var(--accent-teal)",
                            fontWeight: 700
                          }}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Online Members */}
            <div>
              <div className="ht-label">Team Members</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {members.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "9px",
                      fontSize: "0.82rem"
                    }}
                  >
                    <div style={{ position: "relative" }}>
                      <div
                        className="chat-avatar"
                        style={{
                          width: "28px",
                          height: "28px",
                          fontSize: "0.68rem"
                        }}
                      >
                        {getInitials(m.userName)}
                      </div>
                      <span
                        style={{
                          position: "absolute",
                          bottom: 0,
                          right: 0,
                          width: "8px",
                          height: "8px",
                          borderRadius: "50%",
                          background:
                            m.onlineStatus === "online"
                              ? "#34d399"
                              : "var(--accent-orange)",
                          border: "2px solid var(--bg-secondary)"
                        }}
                      />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          color: "var(--text-primary)",
                          fontWeight: 600,
                          fontSize: "0.8rem"
                        }}
                      >
                        {m.userName}
                      </div>
                      <div
                        style={{
                          color: "var(--text-muted)",
                          fontSize: "0.7rem"
                        }}
                      >
                        {m.role}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* FIXED FLOATING COMPOSER STICKING RIGHT OF BOTTOM NAVBAR */}
      <form className="chat-floating-composer" onSubmit={handleSend}>
        {/* Popover anchored UPWARD so the floating composer bar never moves or resizes */}
        {(showEmojiPicker || pendingAttachment || showResourceForm) && (
          <div className="chat-floating-popover">
            {pendingAttachment && (
              <span className="ht-pill teal">
                📎 {pendingAttachment.name}
                <button
                  type="button"
                  onClick={() => setPendingAttachment(null)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "inherit",
                    cursor: "pointer",
                    fontWeight: 800
                  }}
                >
                  &times;
                </button>
              </span>
            )}

            {showResourceForm && (
              <input
                type="text"
                className="ht-input"
                style={{ flex: 1, minWidth: "180px", padding: "6px 10px", fontSize: "0.8rem" }}
                placeholder="Paste URL or /hackdrop path..."
                value={pendingResourceUrl}
                onChange={(e) => setPendingResourceUrl(e.target.value)}
              />
            )}

            {showEmojiPicker && (
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", width: "100%" }}>
                {CHAT_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setMessageInput((prev) => prev + emoji)}
                    style={{
                      background: "none",
                      border: "none",
                      fontSize: "1.15rem",
                      cursor: "pointer",
                      padding: "2px 5px"
                    }}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          className={`chat-floating-tool-btn ${showEmojiPicker ? "active" : ""}`}
          onClick={() => setShowEmojiPicker((p) => !p)}
          title="Insert emoji"
        >
          <span>😊</span>
        </button>

        <button
          type="button"
          className={`chat-floating-tool-btn ${pendingAttachment ? "active" : ""}`}
          onClick={handleAttachMockFile}
          title="Attach mock file"
        >
          <span>📎</span>
          <span className="chat-floating-tool-label">Attach</span>
        </button>

        <button
          type="button"
          className={`chat-floating-tool-btn ${showResourceForm ? "active" : ""}`}
          onClick={() => setShowResourceForm((p) => !p)}
          title="Share resource link"
        >
          <span>🔗</span>
          <span className="chat-floating-tool-label">Link</span>
        </button>

        <input
          type="text"
          className="chat-floating-input"
          placeholder={`Message ${
            isTaskThread ? "task thread" : activeChannel?.label || "# general"
          }...`}
          value={messageInput}
          onChange={(e) => setMessageInput(e.target.value)}
        />

        <button
          type="submit"
          className="chat-floating-send-btn"
          disabled={
            !messageInput.trim() &&
            !pendingAttachment &&
            !pendingResourceUrl.trim()
          }
        >
          Send
        </button>
      </form>
    </div>
  );
}

export default TeamChat;
