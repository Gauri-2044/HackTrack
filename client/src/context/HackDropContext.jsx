import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { HackDropContext } from "./hackDropStore";
import {
  detectLanguage,
  formatCode,
  resolveFilename,
  getLanguageMeta
} from "../utils/codeUtils";

const STORAGE_KEYS = {
  snippets: "hackdrop_snippets_v1",
  notifications: "hackdrop_notifications_v1",
  taskLinks: "hackdrop_task_links_v1",
  vscodeDismissed: "hackdrop_vscode_popup_dismissed_v1"
};

const DEFAULT_TEAM_MEMBERS = [
  { id: 1, userName: "Alex Chen", role: "Team Lead", email: "alex@techbinders.dev" },
  { id: 2, userName: "Samira Patel", role: "Backend Dev", email: "samira@techbinders.dev" },
  { id: 3, userName: "Jordan Kim", role: "Frontend Dev", email: "jordan@techbinders.dev" },
  { id: 4, userName: "Maya Rivera", role: "UI/UX Designer", email: "maya@techbinders.dev" }
];

const INITIAL_SNIPPETS = [
  {
    id: "snip-auth-api",
    title: "Authentication API",
    filename: "auth.py",
    language: "python",
    languageLabel: "Python",
    autoDetected: true,
    code: `@app.post("/login")
def login(data: LoginRequest):
    user = authenticate(data)
    if not user:
        raise HTTPException(401)
    return create_token(user)`,
    senderName: "Samira Patel",
    recipientType: "individual",
    recipientName: "Alex Chen",
    direction: "received",
    createdAt: "12 mins ago",
    comments: [
      {
        id: "cmt-1",
        author: "Alex Chen",
        text: "Clean handler! Should we also return the refresh expiry in the token payload?",
        createdAt: "8 mins ago"
      },
      {
        id: "cmt-2",
        author: "Samira Patel",
        text: "Good catch — added `exp` inside `create_token` on my local branch.",
        createdAt: "4 mins ago"
      }
    ]
  },
  {
    id: "snip-use-debounce",
    title: "Debounced Search Hook",
    filename: "useDebounce.js",
    language: "javascript",
    languageLabel: "JavaScript",
    autoDetected: true,
    code: `import { useState, useEffect } from "react";

export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}`,
    senderName: "Jordan Kim",
    recipientType: "team",
    recipientName: "Entire Team",
    direction: "received",
    createdAt: "1 hour ago",
    comments: [
      {
        id: "cmt-3",
        author: "Maya Rivera",
        text: "Using this for the Hackathon Arena search input.",
        createdAt: "45 mins ago"
      }
    ]
  }
];

const INITIAL_NOTIFICATIONS = [
  {
    id: "notif-code-1",
    type: "code",
    title: "Code Shared via HackDrop",
    message: "Samira Patel shared 'Authentication API' (auth.py · Python) directly with you.",
    time: "12 mins ago",
    read: false,
    priority: "high",
    snippetId: "snip-auth-api"
  },
  {
    id: "notif-1",
    type: "deadline",
    title: "Upcoming Submission Deadline",
    message: "DevSprint 2025 submission deadline is in 2 days (Dec 18, 2025). Please ensure all codebase submissions are reviewed.",
    time: "2 hours ago",
    read: false,
    priority: "high"
  },
  {
    id: "notif-2",
    type: "task",
    title: "New Task Assigned",
    message: "You have been assigned the task: 'Design Member Profile Cards' under MLH Hackathon.",
    time: "5 hours ago",
    read: false,
    priority: "medium"
  },
  {
    id: "notif-3",
    type: "team",
    title: "New Member Joined",
    message: "Alex Chen added John Doe to the team roster as a UI/UX Designer.",
    time: "Yesterday",
    read: true,
    priority: "low"
  },
  {
    id: "notif-4",
    type: "success",
    title: "Milestone Completed!",
    message: "Congratulations! The team has resolved all pending Ideation tasks for ETHGlobal London 2026.",
    time: "Yesterday",
    read: true,
    priority: "low"
  }
];

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function HackDropProvider({ children }) {
  const [snippets, setSnippets] = useState(() =>
    readStorage(STORAGE_KEYS.snippets, INITIAL_SNIPPETS)
  );
  const [notifications, setNotifications] = useState(() =>
    readStorage(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS)
  );
  const [taskLinks, setTaskLinks] = useState(() =>
    readStorage(STORAGE_KEYS.taskLinks, {
      "title:implement auth api integration": "snip-auth-api"
    })
  );
  const [vsCodeDismissed, setVsCodeDismissed] = useState(() =>
    readStorage(STORAGE_KEYS.vscodeDismissed, false)
  );
  const [highlightedSnippetId, setHighlightedSnippetId] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.snippets, JSON.stringify(snippets));
  }, [snippets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.taskLinks, JSON.stringify(taskLinks));
  }, [taskLinks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.vscodeDismissed, JSON.stringify(vsCodeDismissed));
  }, [vsCodeDismissed]);

  const shareSnippet = useCallback((payload) => {
    const currentUser = localStorage.getItem("userName") || "Alex Chen";
    const detected =
      payload.language && payload.language !== "auto"
        ? { ...getLanguageMeta(payload.language), source: "manual" }
        : detectLanguage(payload.code, payload.filename);

    const resolvedName = resolveFilename(
      payload.filename,
      payload.title,
      detected.id
    );

    const recipientType = payload.recipientType === "individual" ? "individual" : "team";
    const recipientLabel =
      recipientType === "team"
        ? "Entire Team"
        : payload.recipientName || "Teammate";

    const newSnippet = {
      id: `snip-${Date.now()}`,
      title: (payload.title || "").trim() || resolvedName,
      filename: resolvedName,
      language: detected.id,
      languageLabel: detected.label,
      autoDetected: detected.source !== "manual",
      code: payload.code,
      senderName: currentUser,
      recipientType,
      recipientName: recipientLabel,
      direction: payload.simulateReceive ? "received" : "shared",
      createdAt: "Just now",
      comments: []
    };

    setSnippets((prev) => [newSnippet, ...prev]);

    const notif = {
      id: `notif-code-${Date.now()}`,
      type: "code",
      title: "Code Shared via HackDrop",
      message: `${currentUser} shared '${newSnippet.title}' (${newSnippet.filename} · ${newSnippet.languageLabel}) with ${recipientLabel}.`,
      time: "Just now",
      read: false,
      priority: recipientType === "individual" ? "high" : "medium",
      snippetId: newSnippet.id
    };

    setNotifications((prev) => [notif, ...prev]);
    toast.success(`Shared '${newSnippet.filename}' with ${recipientLabel}!`, {
      icon: "⚡"
    });

    return newSnippet;
  }, []);

  const addComment = useCallback((snippetId, text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const author = localStorage.getItem("userName") || "Alex Chen";
    const comment = {
      id: `cmt-${Date.now()}`,
      author,
      text: trimmed,
      createdAt: "Just now"
    };

    setSnippets((prev) =>
      prev.map((snip) =>
        snip.id === snippetId
          ? { ...snip, comments: [...(snip.comments || []), comment] }
          : snip
      )
    );
    toast.success("Comment added to snippet");
  }, []);

  const formatExistingSnippet = useCallback((snippetId) => {
    setSnippets((prev) =>
      prev.map((snip) => {
        if (snip.id !== snippetId) return snip;
        const formatted = formatCode(snip.code, snip.language);
        return { ...snip, code: formatted };
      })
    );
    toast.success("Code formatted cleanly");
  }, []);

  const toggleSnippetDirection = useCallback((snippetId) => {
    setSnippets((prev) =>
      prev.map((snip) =>
        snip.id === snippetId
          ? {
              ...snip,
              direction: snip.direction === "received" ? "shared" : "received"
            }
          : snip
      )
    );
  }, []);

  const linkSnippetToTask = useCallback((taskMeta, snippetId) => {
    if (!snippetId) return;
    setTaskLinks((prev) => {
      const next = { ...prev };
      if (taskMeta?.id) {
        next[`id:${taskMeta.id}`] = snippetId;
      }
      if (taskMeta?.title) {
        next[`title:${taskMeta.title.trim().toLowerCase()}`] = snippetId;
      }
      return next;
    });
  }, []);

  const getLinkedSnippetForTask = useCallback(
    (task) => {
      if (!task) return null;
      const byId = task.id ? taskLinks[`id:${task.id}`] : null;
      const byTitle = task.title
        ? taskLinks[`title:${task.title.trim().toLowerCase()}`]
        : null;
      const snippetId = byId || byTitle;
      if (!snippetId) return null;
      return snippets.find((s) => s.id === snippetId) || null;
    },
    [taskLinks, snippets]
  );

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const unreadCodeCount = notifications.filter(
    (n) => !n.read && n.type === "code"
  ).length;

  return (
    <HackDropContext.Provider
      value={{
        snippets,
        notifications,
        unreadCount,
        unreadCodeCount,
        defaultMembers: DEFAULT_TEAM_MEMBERS,
        highlightedSnippetId,
        setHighlightedSnippetId,
        vsCodeDismissed,
        setVsCodeDismissed,
        shareSnippet,
        addComment,
        formatExistingSnippet,
        toggleSnippetDirection,
        linkSnippetToTask,
        getLinkedSnippetForTask,
        markNotificationRead,
        markAllNotificationsRead,
        clearNotification
      }}
    >
      {children}
    </HackDropContext.Provider>
  );
}
