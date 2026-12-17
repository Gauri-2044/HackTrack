import { useState, useEffect } from "react";
import { Outlet, useNavigate, Link, useLocation } from "react-router-dom";
import DashboardNavbar from "../components/Common/DashboardNavbar";
import VSCodeExtensionPopup from "../components/HackDrop/VSCodeExtensionPopup";
import { useWorkspace } from "../context/workspaceStore";
import "../styles/Dashboard.css";
import "../styles/HackDrop.css";
import "../styles/Platform.css";

const TOP_NAV_LINKS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/ai-assistant", label: "AI Assistant" },
  { to: "/team-chat", label: "Team Chat" },
  { to: "/planner", label: "Planner" },
  { to: "/analytics", label: "Analytics" },
  { to: "/growth", label: "My Growth" }
];

function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { rolePreview, setRolePreview } = useWorkspace();

  const [teamName] = useState(
    () => localStorage.getItem("teamName") || "TechBinder"
  );
  const [memberName] = useState(
    () => localStorage.getItem("userName") || "Alex Chen"
  );
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "dark"
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (theme === "light") {
      document.body.classList.add("light-theme");
    } else {
      document.body.classList.remove("light-theme");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("teamName");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    navigate("/login");
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const isLinkActive = (to) => location.pathname.startsWith(to);

  return (
    <div
      className="dashboard-layout-wrapper"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "var(--bg-primary)"
      }}
    >
      {/* GLOBAL HEADER NAV */}
      <nav className="dash-nav">
        <div className="dash-nav-left">
          <Link to="/dashboard" className="dash-logo" style={{ color: "var(--text-primary)" }}>
            <span style={{ color: "var(--accent-teal)" }}>Hack</span>Track
          </Link>

          <ul className="dash-nav-links">
            {TOP_NAV_LINKS.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={isLinkActive(item.to) ? "active" : ""}
                  style={{
                    color: isLinkActive(item.to)
                      ? "var(--accent-teal)"
                      : undefined,
                    fontWeight: isLinkActive(item.to) ? 700 : undefined
                  }}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="dash-nav-right" style={{ gap: "12px" }}>
          {/* UI Role Preview Switch (Prototype convenience only) */}
          <button
            type="button"
            className="dash-logout-btn"
            onClick={() =>
              setRolePreview((prev) =>
                prev === "Team Lead" ? "Member" : "Team Lead"
              )
            }
            title="Switch UI preview between Team Lead and Member"
            style={{
              borderColor: "rgba(79, 209, 197, 0.28)",
              color: "var(--accent-teal)",
              fontWeight: 700
            }}
          >
            View: {rolePreview}
          </button>

          {/* Mobile workspace menu trigger */}
          <button
            type="button"
            className="dash-mobile-menu-btn"
            onClick={() => setMobileMenuOpen((p) => !p)}
            aria-label="Toggle workspace navigation links"
          >
            Menu
          </button>

          {/* THEME TOGGLE BUTTON */}
          <button
            onClick={toggleTheme}
            className="dash-logout-btn"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "8px",
              borderRadius: "50%"
            }}
            title={`Switch to ${theme === "light" ? "Dark" : "Light"} Mode`}
          >
            {theme === "light" ? (
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            ) : (
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
              </svg>
            )}
          </button>

          <div className="dash-user-profile">
            <div className="dash-avatar">{getInitials(memberName)}</div>
            <div className="dash-user-info" style={{ display: "flex", flexDirection: "column" }}>
              <span className="dash-user-name" style={{ color: "var(--text-primary)" }}>
                {memberName}
              </span>
              <span className="dash-user-role" style={{ color: "var(--text-muted)" }}>
                {teamName}
              </span>
            </div>
          </div>
          <button onClick={handleLogout} className="dash-logout-btn">
            Logout
          </button>
        </div>
      </nav>

      {/* MOBILE DRAWER FOR EXTRA WORKSPACE ROUTES */}
      <div className={`dash-mobile-drawer ${mobileMenuOpen ? "open" : ""}`}>
        {TOP_NAV_LINKS.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={isLinkActive(item.to) ? "active" : ""}
            onClick={() => setMobileMenuOpen(false)}
          >
            {item.label}
          </Link>
        ))}
      </div>

      {/* DASHBOARD PAGE CONTENT */}
      <main className="dashboard-main-content" style={{ flex: 1, paddingBottom: "110px" }}>
        <Outlet />
      </main>

      {/* BOTTOM NAV BAR */}
      <DashboardNavbar />

      {/* FLOATING VS CODE EXTENSION POPUP */}
      <VSCodeExtensionPopup />
    </div>
  );
}

export default DashboardLayout;
