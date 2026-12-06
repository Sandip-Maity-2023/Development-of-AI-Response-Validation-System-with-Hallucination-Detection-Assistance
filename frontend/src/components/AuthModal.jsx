import { useState } from "react";
import { X, ShieldCheck, KeyRound, UserPlus, LogIn, Info, Loader2 } from "lucide-react";
import { loginUser, registerUser } from "../services/api";

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Technical Evaluator");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      let data;
      if (mode === "login") {
        data = await loginUser({ email, password });
      } else {
        data = await registerUser({ name, email, password, role });
      }
      if (data?.access_token) {
        localStorage.setItem("rv_auth_token", data.access_token);
        onAuthSuccess(data.user, data.access_token);
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Authentication failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div className="brand-icon-shield" style={{ width: 30, height: 30 }}>
              <KeyRound size={16} />
            </div>
            <div>
              <h3>JWT Account Authentication</h3>
              <span style={{ fontSize: "11.5px", color: "var(--text-muted)" }}>
                Response validator • Optional Security Session
              </span>
            </div>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close authentication modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="auth-optional-note">
              <Info size={16} style={{ color: "var(--primary)", flexShrink: 0, marginTop: "2px" }} />
              <span>
                <strong>Login is optional.</strong> You can skip this step and use every evaluation, RAG, and ResearchMind feature as a Guest, or sign in later with JWT.
              </span>
            </div>

            <div className="auth-tabs">
              <button
                type="button"
                className={`auth-tab-btn ${mode === "login" ? "active" : ""}`}
                onClick={() => { setMode("login"); setError(""); }}
              >
                <LogIn size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />
                Sign In
              </button>
              <button
                type="button"
                className={`auth-tab-btn ${mode === "register" ? "active" : ""}`}
                onClick={() => { setMode("register"); setError(""); }}
              >
                <UserPlus size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />
                Create Account
              </button>
            </div>

            {mode === "register" && (
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Alex Morgan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                placeholder="evaluator@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: mode === "register" ? "16px" : "0" }}>
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                placeholder={mode === "register" ? "Minimum 4 characters" : "Enter your password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={mode === "register" ? 4 : 1}
              />
            </div>

            {mode === "register" && (
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Evaluator Role</label>
                <select
                  className="form-select"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="Technical Evaluator">Technical Evaluator</option>
                  <option value="AI Safety Auditor">AI Safety Auditor</option>
                  <option value="Research Analyst">Research Analyst</option>
                  <option value="Engineering Lead">Engineering Lead</option>
                </select>
              </div>
            )}

            {error && (
              <div className="error" style={{ marginTop: "14px" }}>
                {error}
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn-secondary-top"
              onClick={onClose}
            >
              Skip for now (Guest)
            </button>

            <button
              type="submit"
              className="btn-primary-top"
              disabled={busy}
            >
              {busy ? (
                <>
                  <Loader2 size={15} className="spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <ShieldCheck size={15} />
                  <span>{mode === "login" ? "Sign In with JWT" : "Register & Sign In"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
