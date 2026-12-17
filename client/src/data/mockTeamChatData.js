export const INITIAL_TEAM_CHANNELS = [
  { id: "ch-general", name: "general", label: "# general", unread: 2, description: "Day-to-day team coordination and quick syncs" },
  { id: "ch-announcements", name: "announcements", label: "# announcements", unread: 1, description: "Important milestones, freezes, and lead updates" }
];

export const INITIAL_TEAM_MESSAGES = {
  "ch-general": [
    {
      id: "tmsg-1",
      senderId: 2,
      senderName: "Samira Patel",
      senderRole: "Backend Developer",
      text: "Just pushed the login route snippet to HackDrop (`auth.py`). Check it out before wiring the form submit!",
      timestamp: "10:15 AM",
      resourceLink: { label: "HackDrop: auth.py", to: "/hackdrop" }
    },
    {
      id: "tmsg-2",
      senderId: 3,
      senderName: "Rahul Sharma",
      senderRole: "Frontend Developer",
      text: "Awesome, pulled it in! Dashboard layout grid is in review—tested on 360px and 1440px.",
      timestamp: "10:22 AM",
      attachment: { name: "dashboard-responsive-check.png", size: "420 KB" }
    },
    {
      id: "tmsg-3",
      senderId: 1,
      senderName: "Alex Chen",
      senderRole: "Team Lead",
      text: "Great momentum team. Let's keep task-specific questions inside each task discussion thread so nothing gets buried.",
      timestamp: "10:29 AM"
    }
  ],
  "ch-announcements": [
    {
      id: "tmsg-a1",
      senderId: 1,
      senderName: "Alex Chen",
      senderRole: "Team Lead",
      text: "Feature freeze for DevSprint 2025 is tonight at 9:00 PM IST. Please mark tasks In Review once tested.",
      timestamp: "9:00 AM",
      resourceLink: { label: "View DevSprint 2025 Workspace", to: "/hackathon/1" }
    },
    {
      id: "tmsg-a2",
      senderId: 4,
      senderName: "Maya Rivera",
      senderRole: "UI/UX Designer",
      text: "Pitch deck template is updated with fresh screenshots in Hackathon Resources.",
      timestamp: "11:05 AM",
      resourceLink: { label: "Pitch Deck Slides", to: "/hackathon/1?tab=resources" }
    }
  ],
  "task:task-101": [
    {
      id: "tmsg-t1",
      senderId: 2,
      senderName: "Samira Patel",
      senderRole: "Backend Developer",
      text: "Uploaded the FastAPI token verification helper to HackDrop and linked it to this task.",
      timestamp: "11:12 AM",
      resourceLink: { label: "Linked Snippet: auth.py", to: "/hackdrop" }
    },
    {
      id: "tmsg-t2",
      senderId: 1,
      senderName: "Alex Chen",
      senderRole: "Team Lead",
      text: "Remember to surface inline validation errors when teamName or password fails checks.",
      timestamp: "11:25 AM"
    }
  ],
  "task:task-102": [
    {
      id: "tmsg-t3",
      senderId: 3,
      senderName: "Rahul Sharma",
      senderRole: "Frontend Developer",
      text: "Added 2-column tablet fallback at 1024px and 1-column mobile stack at 768px.",
      timestamp: "12:04 PM",
      attachment: { name: "grid-breakpoints.css", size: "12 KB" }
    }
  ],
  "task:task-103": [
    {
      id: "tmsg-t4",
      senderId: 1,
      senderName: "Alex Chen",
      senderRole: "Team Lead",
      text: "Need filters for Code Drops, Task Deadlines, and AI Plan notifications.",
      timestamp: "Yesterday"
    }
  ]
};

export const CHAT_EMOJIS = ["👍", "🚀", "🔥", "⚡", "✅", "👀", "💡", "🎯", "💻", "🙌"];
