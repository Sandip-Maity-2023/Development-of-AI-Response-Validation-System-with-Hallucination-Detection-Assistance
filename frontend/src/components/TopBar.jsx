import { Search, Plus, Bell, Shield, Menu, Sun, Moon, ShieldCheck } from "lucide-react";

export default function TopBar({
  onEvaluateClick,
  searchQuery,
  setSearchQuery,
  onSearchSubmit,
  onToggleSidebar,
  theme,
  onToggleTheme,
  desktopCollapsed
}) {
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && onSearchSubmit) {
      onSearchSubmit(searchQuery);
    }
  };

  return (
    <header className="topbar-header">
      <div className="topbar-left">
        {/* Hamburger Menu Button - always visible for minimized windows, tablets, phones, and collapsible desktop */}
        <button
          type="button"
          className="hamburger-btn"
          onClick={onToggleSidebar}
          title="Toggle navigation sidebar"
          aria-label="Toggle navigation sidebar"
        >
          <Menu size={19} />
        </button>

        {/* Brand name shown in topbar when sidebar is collapsed or on mobile/tablet */}
        <div
          className="topbar-brand-compact"
          style={desktopCollapsed ? { display: "flex" } : undefined}
        >
          <div className="brand-icon-shield" style={{ width: 26, height: 26 }}>
            <ShieldCheck size={15} />
          </div>
          <span>Response validator</span>
        </div>

        {/* Search Bar */}
        <div className="topbar-search-box">
          <Search size={16} className="topbar-search-icon" />
          <input
            type="text"
            placeholder="Search evaluation ID, question keywords, or claims..."
            value={searchQuery || ""}
            onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
      </div>

      {/* Status Badges, Theme Switch & Quick Action */}
      <div className="topbar-actions">
        <div className="badge-pill-ready" title="ChromaDB vector embedding index active (384-dim all-MiniLM-L6-v2)">
          <div className="status-dot-pulse" />
          <span>• ChromaDB: Ready</span>
        </div>

        <div className="badge-pill-purple" title="Relevance, Accuracy, Hallucination, Completeness, Verdict">
          <Shield size={13} />
          <span>Judges: 5 Active</span>
        </div>

        {/* Light / Dark Mode Switch */}
        <button
          type="button"
          className="theme-toggle-btn"
          onClick={onToggleTheme}
          title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          aria-label="Toggle light or dark mode"
        >
          {theme === "dark" ? <Moon size={14} /> : <Sun size={14} />}
          <span className="btn-label-hide-sm">{theme === "dark" ? "Dark" : "Light"}</span>
          <span className={`theme-switch-track ${theme === "dark" ? "dark" : ""}`}>
            <span className="theme-switch-thumb" />
          </span>
        </button>

        <button type="button" className="btn-primary-top" onClick={onEvaluateClick}>
          <Plus size={16} />
          <span className="btn-label-hide-sm">Evaluate Response</span>
        </button>

        <button type="button" className="topbar-bell-btn" title="Audit notifications">
          <Bell size={16} />
        </button>
      </div>
    </header>
  );
}
