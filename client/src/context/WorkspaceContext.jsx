import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { WorkspaceContext } from "./workspaceStore";
import {
  MOCK_TEAM,
  MOCK_MEMBERS,
  MOCK_PROJECTS,
  MOCK_TASKS,
  MOCK_RECENT_ACTIVITY
} from "../data/mockWorkspaceData";
import { INITIAL_AI_CONVERSATIONS } from "../data/mockAIChatData";
import {
  INITIAL_TEAM_CHANNELS,
  INITIAL_TEAM_MESSAGES
} from "../data/mockTeamChatData";
import { INITIAL_GITHUB_STATE } from "../data/mockGitHubData";
import {
  INITIAL_SKILLS,
  INITIAL_SKILL_EVIDENCE
} from "../data/mockGrowthData";
import { mockPlatformService } from "../services/mockPlatformService";

const STORAGE_KEYS = {
  rolePreview: "hacktrack_role_preview_v1",
  projects: "hacktrack_ws_projects_v1",
  tasks: "hacktrack_ws_tasks_v1",
  activity: "hacktrack_ws_activity_v1",
  aiConvs: "hacktrack_ai_conversations_v1",
  teamMsgs: "hacktrack_team_messages_v1",
  channels: "hacktrack_team_channels_v1",
  github: "hacktrack_github_state_v1",
  skills: "hacktrack_skills_v1",
  evidence: "hacktrack_skill_evidence_v1",
  privacy: "hacktrack_growth_privacy_v1"
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function WorkspaceProvider({ children }) {
  const [rolePreview, setRolePreview] = useState(() =>
    readStorage(STORAGE_KEYS.rolePreview, "Team Lead")
  );
  const [team] = useState(MOCK_TEAM);
  const [members] = useState(MOCK_MEMBERS);
  const [projects, setProjects] = useState(() =>
    readStorage(STORAGE_KEYS.projects, MOCK_PROJECTS)
  );
  const [tasks, setTasks] = useState(() =>
    readStorage(STORAGE_KEYS.tasks, MOCK_TASKS)
  );
  const [recentActivity, setRecentActivity] = useState(() =>
    readStorage(STORAGE_KEYS.activity, MOCK_RECENT_ACTIVITY)
  );
  const [aiConversations, setAiConversations] = useState(() =>
    readStorage(STORAGE_KEYS.aiConvs, INITIAL_AI_CONVERSATIONS)
  );
  const [teamChannels, setTeamChannels] = useState(() =>
    readStorage(STORAGE_KEYS.channels, INITIAL_TEAM_CHANNELS)
  );
  const [teamMessages, setTeamMessages] = useState(() =>
    readStorage(STORAGE_KEYS.teamMsgs, INITIAL_TEAM_MESSAGES)
  );
  const [githubState, setGithubState] = useState(() =>
    readStorage(STORAGE_KEYS.github, INITIAL_GITHUB_STATE)
  );
  const [skills, setSkills] = useState(() =>
    readStorage(STORAGE_KEYS.skills, INITIAL_SKILLS)
  );
  const [skillEvidence, setSkillEvidence] = useState(() =>
    readStorage(STORAGE_KEYS.evidence, INITIAL_SKILL_EVIDENCE)
  );
  const [growthPrivacy, setGrowthPrivacy] = useState(() =>
    readStorage(STORAGE_KEYS.privacy, {
      shareProfileOverview: true,
      shareEvidenceLinks: true,
      shareReflections: false
    })
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.rolePreview, JSON.stringify(rolePreview));
  }, [rolePreview]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(projects));
  }, [projects]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
  }, [tasks]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.activity, JSON.stringify(recentActivity));
  }, [recentActivity]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.aiConvs, JSON.stringify(aiConversations));
  }, [aiConversations]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.channels, JSON.stringify(teamChannels));
  }, [teamChannels]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.teamMsgs, JSON.stringify(teamMessages));
  }, [teamMessages]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.github, JSON.stringify(githubState));
  }, [githubState]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.skills, JSON.stringify(skills));
  }, [skills]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.evidence, JSON.stringify(skillEvidence));
  }, [skillEvidence]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.privacy, JSON.stringify(growthPrivacy));
  }, [growthPrivacy]);

  const pushActivity = useCallback((actor, action, target, type = "task") => {
    setRecentActivity((prev) => [
      { id: `act-${Date.now()}`, actor, action, target, time: "Just now", type },
      ...prev.slice(0, 14)
    ]);
  }, []);

  const updateTask = useCallback(
    (taskId, patch) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, ...patch } : t))
      );
      if (patch.status) {
        const currentUser = localStorage.getItem("userName") || "Alex Chen";
        const targetTask = tasks.find((t) => t.id === taskId);
        pushActivity(
          currentUser,
          `updated status to ${patch.status}`,
          targetTask?.title || "Task",
          "task"
        );
      }
    },
    [tasks, pushActivity]
  );

  const assignTaskToMember = useCallback(
    (taskId, memberId) => {
      const member = members.find((m) => m.id === Number(memberId));
      if (!member) return;
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? { ...t, assignedToId: member.id, assignedToName: member.userName }
            : t
        )
      );
      pushActivity("Team Lead", `assigned task to ${member.userName}`, taskId, "task");
      toast.success(`Assigned to ${member.userName} (prototype state)`);
    },
    [members, pushActivity]
  );

  const createWorkspaceTask = useCallback(
    (taskPayload) => {
      const assignee = members.find(
        (m) => m.id === Number(taskPayload.assignedToId)
      );
      const project = projects.find(
        (p) => String(p.id) === String(taskPayload.hackathonId)
      );
      const created = {
        id: `task-${Date.now()}`,
        hackathonId: String(taskPayload.hackathonId || projects[0]?.id || "1"),
        projectName: project?.projectName || "HackTrack Execution Suite",
        milestoneId: taskPayload.milestoneId || project?.stages?.[0]?.id || "st-3",
        milestoneName: taskPayload.milestoneName || "Active Sprint",
        title: taskPayload.title,
        description:
          taskPayload.description || "Task created inside local HackTrack workspace.",
        objective: taskPayload.objective || "Complete deliverable according to criteria.",
        instructions: taskPayload.instructions || ["Review specs and update status when done."],
        expectedDeliverables: taskPayload.expectedDeliverables || "Verified UI/API module",
        acceptanceCriteria: taskPayload.acceptanceCriteria || "Reviewed by Team Lead.",
        requiredSkills: taskPayload.requiredSkills || ["React"],
        estimatedEffort: taskPayload.estimatedEffort || "3h",
        priority: taskPayload.priority || "medium",
        startDate: taskPayload.startDate || "2025-12-16",
        deadline: taskPayload.deadline || "2025-12-18",
        dueLabel: taskPayload.deadline ? `Due ${taskPayload.deadline}` : "Active",
        status: taskPayload.status || "todo",
        assignedToId: assignee ? assignee.id : null,
        assignedToName: assignee ? assignee.userName : "Unassigned",
        linkedSnippetId: taskPayload.snippetId || null,
        complexity: taskPayload.complexity || "Medium"
      };
      setTasks((prev) => [created, ...prev]);
      pushActivity("Team Lead", "created task", created.title, "task");
      return created;
    },
    [members, projects, pushActivity]
  );

  const toggleProjectStage = useCallback((projectId, stageId) => {
    setProjects((prev) =>
      prev.map((proj) => {
        if (String(proj.id) !== String(projectId)) return proj;
        const stages = proj.stages.map((st) =>
          st.id === stageId
            ? { ...st, status: st.status === "done" ? "live" : "done" }
            : st
        );
        const doneCount = stages.filter((s) => s.status === "done").length;
        const progressPercent =
          stages.length > 0 ? Math.round((doneCount / stages.length) * 100) : 0;
        return { ...proj, stages, progressPercent };
      })
    );
    toast.success("Stage status updated (prototype state)");
  }, []);

  const acceptPlannerPlanIntoProject = useCallback(
    (hackathonMeta, acceptedItems) => {
      if (!acceptedItems || acceptedItems.length === 0) return null;

      let targetProject = projects.find(
        (p) =>
          p.hackathonName.toLowerCase() ===
          (hackathonMeta.name || "").trim().toLowerCase()
      );

      const newStages = [];
      const uniqueStageNames = [...new Set(acceptedItems.map((i) => i.stageName))];
      uniqueStageNames.forEach((stageName, idx) => {
        newStages.push({
          id: `st-plan-${Date.now()}-${idx}`,
          stageName,
          status: idx === 0 ? "live" : "upcoming",
          deadline:
            acceptedItems.find((i) => i.stageName === stageName)?.deadline ||
            hackathonMeta.submissionDeadline ||
            "TBD"
        });
      });

      if (!targetProject) {
        const newProjId = String(Date.now());
        targetProject = {
          id: newProjId,
          hackathonName: hackathonMeta.name?.trim() || "Planned Hackathon",
          projectName: `${hackathonMeta.name?.trim() || "Hackathon"} Build`,
          platform: "AI Planner",
          theme: hackathonMeta.theme || "Hackathon Build",
          status: "active",
          progressPercent: 0,
          startDate: hackathonMeta.startDate || "2026-01-24",
          endDate: hackathonMeta.endDate || "2026-01-26",
          submissionDeadline: hackathonMeta.submissionDeadline || "TBD",
          description: hackathonMeta.description || "Imported via AI Hackathon Planner.",
          judgingCriteria: (hackathonMeta.judgingCriteria || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          stages: newStages,
          resources: []
        };
        setProjects((prev) => [targetProject, ...prev]);
      } else {
        setProjects((prev) =>
          prev.map((p) =>
            p.id === targetProject.id
              ? { ...p, stages: [...p.stages, ...newStages] }
              : p
          )
        );
      }

      const createdTasks = acceptedItems.map((item, idx) => ({
        id: `task-plan-${Date.now()}-${idx}`,
        hackathonId: targetProject.id,
        projectName: targetProject.projectName,
        milestoneId:
          newStages.find((s) => s.stageName === item.stageName)?.id ||
          newStages[0]?.id,
        milestoneName: item.stageName,
        title: item.title,
        description: item.description,
        objective: `Deliver ${item.expectedDeliverable || item.title}`,
        instructions: [
          `Complete milestone stage: ${item.stageName}`,
          `Target effort: ${item.duration}`
        ],
        expectedDeliverables: item.expectedDeliverable || "Milestone artifact",
        acceptanceCriteria: "Reviewed and accepted by Team Lead.",
        requiredSkills: item.requiredSkills || ["React"],
        estimatedEffort: item.duration || "2h",
        priority: item.priority || "medium",
        startDate: hackathonMeta.startDate || "2026-01-24",
        deadline: item.deadline || hackathonMeta.submissionDeadline || "TBD",
        dueLabel: item.deadline || "Planned",
        status: "todo",
        assignedToId: null,
        assignedToName: "Unassigned",
        complexity: item.priority === "high" ? "High" : "Medium"
      }));

      setTasks((prev) => [...createdTasks, ...prev]);
      pushActivity(
        "AI Planner",
        `added ${createdTasks.length} tasks to`,
        targetProject.hackathonName,
        "planner"
      );
      return targetProject;
    },
    [projects, pushActivity]
  );

  // AI Chat operations
  const createAIConversation = useCallback((contextType = "Hackathon", contextTarget = "DevSprint 2025") => {
    const newConv = {
      id: `ai-conv-${Date.now()}`,
      title: "New AI Session",
      updatedAt: "Just now",
      contextType,
      contextTarget,
      messages: []
    };
    setAiConversations((prev) => [newConv, ...prev]);
    return newConv;
  }, []);

  const renameAIConversation = useCallback((convId, newTitle) => {
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    setAiConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, title: trimmed } : c))
    );
  }, []);

  const deleteAIConversation = useCallback((convId) => {
    setAiConversations((prev) => prev.filter((c) => c.id !== convId));
  }, []);

  const updateAIConversationContext = useCallback((convId, contextType, contextTarget) => {
    setAiConversations((prev) =>
      prev.map((c) =>
        c.id === convId ? { ...c, contextType, contextTarget } : c
      )
    );
  }, []);

  const sendAIMessage = useCallback(async (convId, userText, contextType, contextTarget) => {
    const trimmed = userText.trim();
    if (!trimmed) return;

    const timeLabel = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
    const userMsg = {
      id: `msg-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: timeLabel
    };

    setAiConversations((prev) =>
      prev.map((c) => {
        if (c.id !== convId) return c;
        const shouldAutoTitle =
          c.messages.length === 0 && c.title === "New AI Session";
        return {
          ...c,
          title: shouldAutoTitle
            ? trimmed.slice(0, 36) + (trimmed.length > 36 ? "..." : "")
            : c.title,
          updatedAt: "Just now",
          contextType,
          contextTarget,
          messages: [...c.messages, userMsg]
        };
      })
    );

    const replyText = await mockPlatformService.requestAIReply(
      trimmed,
      contextType,
      contextTarget
    );

    const aiMsg = {
      id: `msg-ai-${Date.now()}`,
      role: "assistant",
      text: replyText,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      })
    };

    setAiConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? { ...c, updatedAt: "Just now", messages: [...c.messages, aiMsg] }
          : c
      )
    );
  }, []);

  const regenerateLastAIResponse = useCallback(async (convId) => {
    const conv = aiConversations.find((c) => c.id === convId);
    if (!conv || conv.messages.length === 0) return;

    const lastUser = [...conv.messages].reverse().find((m) => m.role === "user");
    if (!lastUser) return;

    const replyText = await mockPlatformService.requestAIReply(
      `${lastUser.text} (alternative perspective)`,
      conv.contextType,
      conv.contextTarget
    );

    const nextMsg = {
      id: `msg-ai-${Date.now()}`,
      role: "assistant",
      text: replyText,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      })
    };

    setAiConversations((prev) =>
      prev.map((c) => {
        if (c.id !== convId) return c;
        const lastIdx = c.messages.length - 1;
        const updated =
          c.messages[lastIdx]?.role === "assistant"
            ? [...c.messages.slice(0, lastIdx), nextMsg]
            : [...c.messages, nextMsg];
        return { ...c, messages: updated, updatedAt: "Just now" };
      })
    );
  }, [aiConversations]);

  // Team Chat operations
  const sendTeamMessage = useCallback((threadKey, text, options = {}) => {
    const trimmed = text.trim();
    if (!trimmed && !options.attachment && !options.resourceLink) return;

    const currentUser = localStorage.getItem("userName") || "Alex Chen";
    const msg = {
      id: `tmsg-${Date.now()}`,
      senderId: 1,
      senderName: currentUser,
      senderRole: rolePreview,
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      }),
      attachment: options.attachment || null,
      resourceLink: options.resourceLink || null
    };

    setTeamMessages((prev) => ({
      ...prev,
      [threadKey]: [...(prev[threadKey] || []), msg]
    }));
  }, [rolePreview]);

  const markChannelRead = useCallback((channelId) => {
    setTeamChannels((prev) =>
      prev.map((ch) => (ch.id === channelId ? { ...ch, unread: 0 } : ch))
    );
  }, []);

  // GitHub mock toggles
  const toggleGitHubConnection = useCallback((repoNameInput) => {
    setGithubState((prev) => {
      if (prev.connected && !repoNameInput) {
        toast.success("Disconnected mock repository");
        return { ...prev, connected: false };
      }
      const nextRepo = repoNameInput?.trim() || prev.repoName || "techbinders/hacktrack-sprint";
      toast.success(`Connected mock repo ${nextRepo}`);
      return {
        ...prev,
        connected: true,
        repoName: nextRepo,
        repoUrl: `https://github.com/${nextRepo}`,
        lastSynced: "Just now"
      };
    });
  }, []);

  // Skill Growth operations
  const updateEvidenceReflection = useCallback((evidenceId, reflectionNote) => {
    setSkillEvidence((prev) =>
      prev.map((ev) => (ev.id === evidenceId ? { ...ev, reflectionNote } : ev))
    );
    toast.success("Reflection saved locally");
  }, []);

  const verifySkillDemo = useCallback((skillId) => {
    setSkills((prev) =>
      prev.map((sk) =>
        sk.id === skillId
          ? {
              ...sk,
              status: "Mentor Verified",
              currentLevel: Math.min(100, sk.currentLevel + 4)
            }
          : sk
      )
    );
    toast.success("Marked Mentor Verified (prototype preview)");
  }, []);

  const togglePrivacySetting = useCallback((key) => {
    setGrowthPrivacy((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  return (
    <WorkspaceContext.Provider
      value={{
        rolePreview,
        setRolePreview,
        team,
        members,
        projects,
        tasks,
        recentActivity,
        aiConversations,
        teamChannels,
        teamMessages,
        githubState,
        skills,
        skillEvidence,
        growthPrivacy,
        updateTask,
        assignTaskToMember,
        createWorkspaceTask,
        toggleProjectStage,
        acceptPlannerPlanIntoProject,
        createAIConversation,
        renameAIConversation,
        deleteAIConversation,
        updateAIConversationContext,
        sendAIMessage,
        regenerateLastAIResponse,
        sendTeamMessage,
        markChannelRead,
        toggleGitHubConnection,
        updateEvidenceReflection,
        verifySkillDemo,
        togglePrivacySetting
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}
