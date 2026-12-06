import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import TopBar from "./components/TopBar";
import AuthModal from "./components/AuthModal";
import Dashboard from "./components/Dashboard";
import SingleEvaluator from "./components/SingleEvaluator";
import EvaluationResults from "./components/EvaluationResults";
import EvaluationHistory from "./components/EvaluationHistory";
import AgentArchitecture from "./components/AgentArchitecture";
import KnowledgeBase from "./components/KnowledgeBase";
import AnalyticsReports from "./components/AnalyticsReports";
import BatchEvaluator from "./components/BatchEvaluator";
import ResearchMind from "./components/ResearchMind";
import EvaluationSettings from "./components/EvaluationSettings";
import SystemDocs from "./components/SystemDocs";
import { getMe } from "./services/api";

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [selectedEvaluationId, setSelectedEvaluationId] = useState(null);
  const [latestResult, setLatestResult] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Sidebar responsive states
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);

  // Light / Dark Mode state
  const [theme, setTheme] = useState(() => localStorage.getItem("rv_theme") || "light");

  // Optional JWT Auth state
  const [user, setUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("rv_theme", theme);
  }, [theme]);

  useEffect(() => {
    const token = localStorage.getItem("rv_auth_token");
    if (token) {
      getMe()
        .then((res) => {
          if (res?.authenticated && res?.user) {
            setUser(res.user);
          } else {
            localStorage.removeItem("rv_auth_token");
          }
        })
        .catch(() => {
          localStorage.removeItem("rv_auth_token");
        });
    }
  }, []);

  const handleToggleSidebar = () => {
    if (window.innerWidth <= 1024) {
      setMobileSidebarOpen((prev) => !prev);
    } else {
      setDesktopCollapsed((prev) => !prev);
    }
  };

  const handleCloseSidebar = () => {
    if (window.innerWidth <= 1024) {
      setMobileSidebarOpen(false);
    } else {
      setDesktopCollapsed(true);
    }
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleLogout = () => {
    localStorage.removeItem("rv_auth_token");
    setUser(null);
  };

  const handleEvaluationComplete = (result) => {
    setLatestResult(result);
    setSelectedEvaluationId(result.evaluation_id);
    setActivePage("results");
  };

  const handleSelectEvaluation = (evalId) => {
    setSelectedEvaluationId(evalId);
    setLatestResult(null);
    setActivePage("results");
  };

  const handleSearchSubmit = (query) => {
    if (query?.trim()) {
      setActivePage("history");
    }
  };

  return (
    <div className="app-layout">
      {/* Left Sidebar Navigation */}
      <Navbar
        activePage={activePage}
        setActivePage={(page) => {
          setActivePage(page);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        mobileOpen={mobileSidebarOpen}
        desktopCollapsed={desktopCollapsed}
        onCloseSidebar={handleCloseSidebar}
        user={user}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Panel */}
      <div className={`app-main ${desktopCollapsed ? "expanded" : ""}`}>
        <TopBar
          onEvaluateClick={() => setActivePage("evaluate")}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onSearchSubmit={handleSearchSubmit}
          onToggleSidebar={handleToggleSidebar}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          desktopCollapsed={desktopCollapsed}
        />

        <main>
          {activePage === "dashboard" && (
            <Dashboard
              onNavigate={setActivePage}
              onSelectEvaluation={handleSelectEvaluation}
            />
          )}

          {activePage === "evaluate" && (
            <SingleEvaluator
              onEvaluationComplete={handleEvaluationComplete}
            />
          )}

          {activePage === "results" && (
            <EvaluationResults
              evaluationId={selectedEvaluationId}
              currentResult={latestResult}
              onRunNew={() => setActivePage("evaluate")}
            />
          )}

          {activePage === "history" && (
            <EvaluationHistory
              onSelectEvaluation={handleSelectEvaluation}
              onNavigate={setActivePage}
            />
          )}

          {activePage === "architecture" && (
            <AgentArchitecture />
          )}

          {activePage === "knowledge" && (
            <KnowledgeBase />
          )}

          {activePage === "analytics" && (
            <AnalyticsReports />
          )}

          {activePage === "batch" && (
            <BatchEvaluator
              onSelectEvaluation={handleSelectEvaluation}
              onNavigate={setActivePage}
            />
          )}

          {activePage === "research" && (
            <ResearchMind
              onValidateWithJudges={(result) => {
                handleEvaluationComplete(result);
              }}
            />
          )}

          {activePage === "settings" && (
            <EvaluationSettings />
          )}

          {activePage === "docs" && (
            <SystemDocs />
          )}
        </main>
      </div>

      {/* Optional JWT Authentication Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(loggedUser) => setUser(loggedUser)}
      />
    </div>
  );
}
