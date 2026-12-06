import {
  ShieldCheck,
  LayoutDashboard,
  CheckSquare,
  FileText,
  History,
  Cpu,
  Database,
  BarChart3,
  Layers,
  Compass,
  Settings,
  BookOpen,
  Info,
  X,
  User,
  LogOut,
  KeyRound
} from "lucide-react";

export default function Navbar({
  activePage,
  setActivePage,
  mobileOpen,
  desktopCollapsed,
  onCloseSidebar,
  user,
  onOpenAuth,
  onLogout
}) {
  const mainNavItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "evaluate", label: "Evaluate Response", icon: CheckSquare },
    { id: "results", label: "Evaluation Results", icon: FileText },
    { id: "history", label: "Evaluation History", icon: History },
    { id: "architecture", label: "Agent Architecture", icon: Cpu },
    { id: "knowledge", label: "Knowledge Base", icon: Database },
    { id: "analytics", label: "Analytics & Reports", icon: BarChart3 },
    { id: "batch", label: "Batch Evaluation", icon: Layers },
    { id: "research", label: "MultiAgent ResearchMind", icon: Compass },
  ];

  const secondaryNavItems = [
    { id: "settings", label: "Evaluation Settings", icon: Settings },
    { id: "docs", label: "System Documentation", icon: BookOpen },
  ];

  const handleNavClick = (id) => {
    setActivePage(id);
    if (onCloseSidebar) onCloseSidebar();
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : null;

  const sidebarClasses = [
    "app-sidebar",
    mobileOpen ? "mobile-open" : "",
    desktopCollapsed ? "collapsed" : ""
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? "visible" : ""}`}
        onClick={onCloseSidebar}
      />

      <aside className={sidebarClasses} aria-label="Primary Sidebar Navigation">
        {/* Brand Header */}
        <div className="sidebar-header">
          <div className="brand-badge">
            <div className="brand-icon-shield">
              <ShieldCheck size={20} />
            </div>
            <span>Response validator</span>
          </div>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onCloseSidebar}
            title="Close / Collapse sidebar"
            aria-label="Close sidebar"
          >
            <X size={16} />
          </button>
        </div>

        {/* Main Navigation */}
        <nav className="sidebar-nav">
          {mainNavItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-link-btn ${activePage === id ? "active" : ""}`}
              onClick={() => handleNavClick(id)}
            >
              <Icon size={17} />
              <span>{label}</span>
            </button>
          ))}

          <div className="nav-divider" />

          <div className="nav-section-title">System & Settings</div>
          {secondaryNavItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-link-btn ${activePage === id ? "active" : ""}`}
              onClick={() => handleNavClick(id)}
            >
              <Icon size={17} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        {/* Footer Status & Optional JWT Auth Profile */}
        <div className="sidebar-footer">
          <div className="status-indicator-pill" title="FastAPI service connected and responding on port 8000">
            <div className="status-dot-pulse" />
            <span>• FastAPI Connected</span>
            <Info size={13} style={{ marginLeft: "auto", opacity: 0.65 }} />
          </div>

          {user ? (
            <div className="auth-profile-card" title={`Signed in via JWT as ${user.email}`}>
              <div className="avatar-circle-wrap">
                <div className="avatar-circle authenticated">{initials || "U"}</div>
                <span className="avatar-jwt-dot verified" title="JWT Verified" />
              </div>
              <div className="user-meta-info">
                <div className="user-meta-name">{user.name}</div>
                <div className="user-meta-role">
                  <KeyRound size={10} color="#10b981" />
                  <span>JWT • {user.role || "Evaluator"}</span>
                </div>
              </div>
              <button
                type="button"
                className="auth-logout-btn"
                onClick={onLogout}
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut size={13} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="auth-profile-card"
              onClick={onOpenAuth}
              title="Sign in or register with JWT (optional)"
            >
              <div className="avatar-circle-wrap">
                <div className="avatar-circle guest">
                  <User size={16} />
                </div>
                <span className="avatar-jwt-dot guest" title="Guest Session (JWT Optional)" />
              </div>
              <div className="user-meta-info">
                <div className="user-meta-name">Guest Mode</div>
                <div className="user-meta-role">JWT Login Optional</div>
              </div>
              <span className="auth-mini-action">Sign In</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
