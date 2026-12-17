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
  snippets: "hackdrop_snippets_v2",
  notifications: "hackdrop_notifications_v2",
  taskLinks: "hackdrop_task_links_v1",
  vscodeDismissed: "hackdrop_vscode_popup_dismissed_v1"
};

const DEFAULT_TEAM_MEMBERS = [
  { id: 1, userName: "Alex Chen", role: "Team Lead", email: "alex@techbinder.dev" },
  { id: 2, userName: "Samira Patel", role: "Backend Developer", email: "samira@techbinder.dev" },
  { id: 3, userName: "Rahul Sharma", role: "Frontend Developer", email: "rahul@techbinder.dev" },
  { id: 4, userName: "Maya Rivera", role: "UI/UX Designer", email: "maya@techbinder.dev" }
];

const INITIAL_SNIPPETS = [
  {
    id: "snip-auth-api",
    title: "Authentication API",
    filename: "auth.py",
    language: "python",
    languageLabel: "Python",
    autoDetected: true,
    teamName: "TechBinder",
    description: "FastAPI login handler with bearer token creation and 401 guard.",
    relatedTaskId: "task-101",
    relatedTaskTitle: "Implement Auth API Integration",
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
    status: "viewed",
    reviewed: false,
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
        text: "Good catch — added exp inside create_token on my local branch.",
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
    teamName: "TechBinder",
    description: "Lightweight React hook to avoid unnecessary filter re-renders while typing.",
    relatedTaskId: "task-102",
    relatedTaskTitle: "Setup Dashboard Layout Grid",
    code: `import { useState, useEffect } from "react";

export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}`,
    senderName: "Rahul Sharma",
    recipientType: "team",
    recipientName: "Entire Team",
    direction: "received",
    status: "shared",
    reviewed: true,
    createdAt: "1 hour ago",
    comments: [
      {
        id: "cmt-3",
        author: "Maya Rivera",
        text: "Using this for the Hackathon Arena search input.",
        createdAt: "45 mins ago"
      }
    ]
  },
  {
    id: "snip-db-guard",
    title: "Team Ownership Query Filter",
    filename: "teamGuard.js",
    language: "javascript",
    languageLabel: "JavaScript",
    autoDetected: true,
    teamName: "TechBinder",
    description: "Reference helper ensuring hackathon queries always constrain by teamId.",
    relatedTaskId: "task-105",
    relatedTaskTitle: "Configure PostgreSQL Prisma Schema & Seed Plan",
    code: `export function buildTeamScope(teamId, hackathonId) {
  return {
    where: {
      id: Number(hackathonId),
      teamId: Number(teamId)
    }
  };
}`,
    senderName: "Alex Chen",
    recipientType: "team",
    recipientName: "Entire Team",
    direction: "shared",
    status: "shared",
    reviewed: true,
    createdAt: "Yesterday",
    comments: []
  }
];

const INITIAL_NOTIFICATIONS = [
  {
    id: "notif-code-1",
    type: "hackdrop_shared",
    title: "New Code Shared on HackDrop",
    message: "Samira Patel shared 'Authentication API' (auth.py · Python) directly with you.",
    time: "12 mins ago",
    read: false,
    priority: "high",
    snippetId: "snip-auth-api",
    targetRoute: "/hackdrop"
  },
  {
    id: "notif-task-1",
    type: "task_assigned",
    title: "Task Assigned",
    message: "You were assigned 'Integrate Toast & Notification Filters' under DevSprint 2025.",
    time: "45 mins ago",
    read: false,
    priority: "medium",
    targetRoute: "/hackathon/1?tab=tasks"
  },
  {
    id: "notif-deadline-1",
    type: "task_deadline",
    title: "Task Deadline Approaching",
    message: "DevSprint 2025 submission deadline is Dec 18, 2025. Verify Auth API & Demo Flow tasks.",
    time: "2 hours ago",
    read: false,
    priority: "high",
    targetRoute: "/hackathon/1?tab=overview"
  },
  {
    id: "notif-reviewed-1",
    type: "code_reviewed",
    title: "Code Reviewed on HackDrop",
    message: "Rahul Sharma's snippet 'Debounced Search Hook' (useDebounce.js) was marked reviewed.",
    time: "3 hours ago",
    read: true,
    priority: "low",
    snippetId: "snip-use-debounce",
    targetRoute: "/hackdrop"
  },
  {
    id: "notif-announce-1",
    type: "team_announcement",
    title: "Team Announcement",
    message: "Alex Chen posted in #announcements: Feature freeze for DevSprint 2025 is tonight at 9:00 PM.",
    time: "4 hours ago",
    read: false,
    priority: "medium",
    targetRoute: "/team-chat"
  },
  {
    id: "notif-milestone-1",
    type: "milestone_updated",
    title: "Milestone Updated",
    message: "'System Architecture & API Spec' was marked Done for DevSprint 2025.",
    time: "Yesterday",
    read: true,
    priority: "low",
    targetRoute: "/hackathon/1?tab=milestones"
  },
  {
    id: "notif-ai-1",
    type: "ai_plan_generated",
    title: "AI Plan Generated",
    message: "Sample 7-stage execution roadmap is ready to review in AI Hackathon Planner.",
    time: "Yesterday",
    read: true,
    priority: "low",
    targetRoute: "/planner"
  },
  {
    id: "notif-completed-1",
    type: "task_completed",
    title: "Task Completed",
    message: "Samira Patel completed 'Configure PostgreSQL Prisma Schema & Seed Plan'.",
    time: "Yesterday",
    read: true,
    priority: "low",
    targetRoute: "/analytics"
  },
  {
    id: "notif-project-1",
    type: "project_update",
    title: "Project Update",
    message: "GitHub PR #18 ('Responsive Dashboard Grid') was merged into main.",
    time: "2 days ago",
    read: true,
    priority: "low",
    targetRoute: "/hackathon/1?tab=github"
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
      "id:task-101": "snip-auth-api",
      "id:task-102": "snip-use-debounce",
      "id:task-105": "snip-db-guard",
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

  const addNotification = useCallback((notifPayload) => {
    const entry = {
      id: `notif-${Date.now()}`,
      time: "Just now",
      read: false,
      priority: "medium",
      ...notifPayload
    };
    setNotifications((prev) => [entry, ...prev]);
    return entry;
  }, []);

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
      teamName: payload.teamName || localStorage.getItem("teamName") || "TechBinder",
      description: (payload.description || "").trim(),
      relatedTaskId: payload.relatedTaskId || null,
      relatedTaskTitle: payload.relatedTaskTitle || null,
      code: payload.code,
      senderName: currentUser,
      recipientType,
      recipientName: recipientLabel,
      direction: payload.simulateReceive ? "received" : "shared",
      status: "shared",
      reviewed: false,
      createdAt: "Just now",
      comments: []
    };

    setSnippets((prev) => [newSnippet, ...prev]);

    if (newSnippet.relatedTaskId || newSnippet.relatedTaskTitle) {
      setTaskLinks((prev) => {
        const next = { ...prev };
        if (newSnippet.relatedTaskId) next[`id:${newSnippet.relatedTaskId}`] = newSnippet.id;
        if (newSnippet.relatedTaskTitle) {
          next[`title:${newSnippet.relatedTaskTitle.trim().toLowerCase()}`] = newSnippet.id;
        }
        return next;
      });
    }

    addNotification({
      type: "hackdrop_shared",
      title: "New Code Shared on HackDrop",
      message: `${currentUser} shared '${newSnippet.title}' (${newSnippet.filename} · ${newSnippet.languageLabel}) with ${recipientLabel} (local preview).`,
      priority: recipientType === "individual" ? "high" : "medium",
      snippetId: newSnippet.id,
      targetRoute: "/hackdrop"
    });

    toast.success(`Shared '${newSnippet.filename}' with ${recipientLabel} (local preview)`);
    return newSnippet;
  }, [addNotification]);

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
    toast.success("Comment added locally");
  }, []);

  const formatExistingSnippet = useCallback((snippetId) => {
    setSnippets((prev) =>
      prev.map((snip) => {
        if (snip.id !== snippetId) return snip;
        const formatted = formatCode(snip.code, snip.language);
        return { ...snip, code: formatted };
      })
    );
    toast.success("Code formatted");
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

  const markSnippetReviewed = useCallback((snippetId) => {
    const target = snippets.find((s) => s.id === snippetId);
    setSnippets((prev) =>
      prev.map((snip) =>
        snip.id === snippetId
          ? {
              ...snip,
              reviewed: !snip.reviewed,
              status: snip.status === "archived" ? "archived" : "viewed"
            }
          : snip
      )
    );
    if (target && !target.reviewed) {
      addNotification({
        type: "code_reviewed",
        title: "Code Reviewed",
        message: `'${target.title}' (${target.filename}) was marked as reviewed.`,
        priority: "low",
        snippetId,
        targetRoute: "/hackdrop"
      });
      toast.success("Marked snippet as reviewed");
    }
  }, [snippets, addNotification]);

  const archiveSnippet = useCallback((snippetId) => {
    setSnippets((prev) =>
      prev.map((snip) =>
        snip.id === snippetId
          ? {
              ...snip,
              status: snip.status === "archived" ? "viewed" : "archived"
            }
          : snip
      )
    );
    toast.success("Updated snippet archive state");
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
      const snippetId = byId || byTitle || task.linkedSnippetId;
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
    (n) => !n.read && (n.type === "hackdrop_shared" || n.type === "code_reviewed" || n.type === "code")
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
        markSnippetReviewed,
        archiveSnippet,
        linkSnippetToTask,
        getLinkedSnippetForTask,
        addNotification,
        markNotificationRead,
        markAllNotificationsRead,
        clearNotification
      }}
    >
      {children}
    </HackDropContext.Provider>
  );
}
