import { useState, useEffect } from "react";
import { runResearch, getResearchModels, validateResearchReport } from "../services/api";
import ResultCard from "./ResultCard";
import {
  Search,
  BookOpen,
  PenTool,
  Award,
  Download,
  Copy,
  Check,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Loader2,
  Play,
  FileText,
  ExternalLink
} from "lucide-react";

const RESEARCH_PRESETS = [
  "Next-Generation Solid State Batteries for Aviation",
  "Enterprise RAG Architectures vs Fine-Tuning in 2026",
  "Hallucination Mitigation Techniques in Clinical LLMs"
];

export default function ResearchMind({ onValidateWithJudges }) {
  const [topic, setTopic] = useState("");
  const [model, setModel] = useState("gemini-2.5-flash");
  const [availableModels, setAvailableModels] = useState([
    "gemini-2.5-flash",
    "gemini-2.5-pro",
    "gemini-2.5-flash-lite",
    "gemini-1.5-flash"
  ]);
  const [busy, setBusy] = useState(false);
  const [activeStep, setActiveStep] = useState(0); // 0 idle, 1..4 running, 5 done
  const [stageLabel, setStageLabel] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [showSearch, setShowSearch] = useState(false);
  const [showScraped, setShowScraped] = useState(false);
  const [copied, setCopied] = useState(false);

  // Validation state
  const [validating, setValidating] = useState(false);
  const [validationResult, setValidationResult] = useState(null);

  useEffect(() => {
    getResearchModels()
      .then((data) => {
        if (data?.models?.length > 0) {
          setAvailableModels(data.models);
          if (data.default) setModel(data.default);
        }
      })
      .catch(() => {});
  }, []);

  const stages = [
    {
      step: 1,
      title: "1. Search Agent",
      subtitle: "Web query via Tavily / DDG",
      icon: Search
    },
    {
      step: 2,
      title: "2. Reader Agent",
      subtitle: "Extract primary source text",
      icon: BookOpen
    },
    {
      step: 3,
      title: "3. Writer Chain",
      subtitle: "Draft structured Gemini report",
      icon: PenTool
    },
    {
      step: 4,
      title: "4. Critic Chain",
      subtitle: "Score & review findings (/10)",
      icon: Award
    }
  ];

  const handleRun = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setBusy(true);
    setError("");
    setResult(null);
    setValidationResult(null);
    setActiveStep(1);
    setStageLabel("Step 1/4: Search Agent querying web sources...");

    const t1 = setTimeout(() => {
      setActiveStep(2);
      setStageLabel("Step 2/4: Reader Agent scraping top articles...");
    }, 1500);
    const t2 = setTimeout(() => {
      setActiveStep(3);
      setStageLabel("Step 3/4: Writer Chain synthesizing structured report...");
    }, 3000);
    const t3 = setTimeout(() => {
      setActiveStep(4);
      setStageLabel("Step 4/4: Critic Chain scoring & reviewing output...");
    }, 4500);

    try {
      const res = await runResearch({ topic, model });
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      setResult(res);
      setActiveStep(5);
      setStageLabel("Research pipeline completed successfully.");
    } catch (err) {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      setActiveStep(0);
      setError(err.response?.data?.detail || err.message || "Research pipeline failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleValidate = async () => {
    if (!result || !result.report) return;
    setValidating(true);
    try {
      const val = await validateResearchReport({
        topic: result.topic || topic,
        report: result.report,
        evidence: result.scraped_content || result.search_results || ""
      });
      setValidationResult(val);
    } catch (err) {
      setError("Validation failed: " + (err.response?.data?.detail || err.message));
    } finally {
      setValidating(false);
    }
  };

  const handleDownloadReport = () => {
    if (!result?.report) return;
    const blob = new Blob([result.report], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Research_Report_${(result.topic || topic).replace(/\s+/g, "_").slice(0, 30)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    if (result?.report) {
      navigator.clipboard.writeText(result.report);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="page-container">
      {/* Hero Banner */}
      <div className="rm-hero-banner">
        <div>
          <div className="eyebrow" style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px" }}>
            <Sparkles size={14} /> MULTI-AGENT RESEARCHMIND
          </div>
          <h1 style={{ fontSize: "24px", fontWeight: 700, color: "var(--text-primary)" }}>
            Autonomous AI Research & Fact-Checking Assistant
          </h1>
          <p style={{ fontSize: "13.5px", color: "var(--text-secondary)", marginTop: "4px", maxWidth: "740px" }}>
            Orchestrates Search & Reader agents to gather live evidence, drafts a structured intelligence report with Gemini, evaluates quality with a Critic chain, and cross-audits claims with our Hallucination Detector.
          </p>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <select
            className="form-select"
            style={{ width: "250px" }}
            value=""
            onChange={(e) => {
              if (e.target.value) setTopic(e.target.value);
            }}
          >
            <option value="" disabled>Load Research Topic Preset...</option>
            {RESEARCH_PRESETS.map((p, idx) => (
              <option key={idx} value={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 4-Stage Pipeline Tracker */}
      <div className="rm-pipeline-grid">
        {stages.map(({ step, title, subtitle, icon: Icon }) => {
          const isDone = activeStep > step;
          const isActive = busy && activeStep === step;
          return (
            <div
              key={step}
              className={`rm-stage-card ${isActive ? "active" : ""} ${isDone ? "done" : ""}`}
            >
              <div className="rm-stage-icon">
                {isActive ? <Loader2 size={17} className="spin" /> : <Icon size={17} />}
              </div>
              <div>
                <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-primary)" }}>
                  {title}
                </div>
                <div style={{ fontSize: "11.5px", color: "var(--text-muted)", marginTop: "2px" }}>
                  {subtitle}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Input & Model Configuration Card */}
      <form className="card" onSubmit={handleRun}>
        <div className="rm-form-row">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Research Topic or Question *</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., Next-Generation Solid State Batteries for Aviation"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Gemini Model Engine</label>
            <select
              className="form-select"
              value={model}
              onChange={(e) => setModel(e.target.value)}
            >
              {availableModels.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="error" style={{ marginTop: "14px" }}>
            {error}
          </div>
        )}

        <div style={{ display: "flex", gap: "14px", alignItems: "center", marginTop: "18px", flexWrap: "wrap" }}>
          <button className="btn-primary-top" disabled={busy} type="submit" style={{ padding: "10px 18px" }}>
            {busy ? (
              <>
                <Loader2 size={15} className="spin" />
                <span>Executing 4-Stage Pipeline...</span>
              </>
            ) : (
              <>
                <Play size={15} fill="currentColor" />
                <span>Launch Research Pipeline</span>
              </>
            )}
          </button>

          {stageLabel && (
            <span
              style={{
                fontSize: "12.5px",
                fontWeight: 600,
                color: busy ? "var(--primary)" : "var(--success-text)",
                display: "flex",
                alignItems: "center",
                gap: "6px"
              }}
            >
              <span className="status-dot-pulse" />
              {stageLabel}
            </span>
          )}
        </div>
      </form>

      {/* Results Area */}
      {result && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* Action Bar */}
          <div className="rm-action-bar">
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <span className="badge-pill-purple">Completed</span>
              <span style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)" }}>
                Topic: <em>{result.topic || topic}</em>
              </span>
              {result.model && (
                <span className="badge-pill-ready">{result.model}</span>
              )}
            </div>

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button type="button" className="btn-secondary-top" onClick={handleCopy}>
                {copied ? <Check size={14} color="var(--success)" /> : <Copy size={14} />}
                <span>{copied ? "Copied" : "Copy Report"}</span>
              </button>

              <button type="button" className="btn-secondary-top" onClick={handleDownloadReport}>
                <Download size={14} />
                <span>Download (.md)</span>
              </button>

              <button
                type="button"
                className="btn-primary-top"
                onClick={handleValidate}
                disabled={validating}
                style={{ background: "var(--success)" }}
              >
                {validating ? <Loader2 size={14} className="spin" /> : <ShieldCheck size={14} />}
                <span>{validating ? "Auditing Claims..." : "Validate with Hallucination Detector"}</span>
              </button>
            </div>
          </div>

          {/* 2-Column Structured Report & Critic Panel */}
          <div className="rm-report-grid">
            {/* Left: Research Report */}
            <section className="card">
              <div className="chart-card-header" style={{ marginBottom: "12px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <FileText size={18} color="var(--primary)" />
                  <h2>Generated Research Report</h2>
                </div>
                <span className="badge-pill-ready" style={{ fontSize: "11px" }}>
                  Writer Chain Output
                </span>
              </div>
              <div className="rm-report-content">{result.report}</div>
            </section>

            {/* Right: Critic Chain Feedback */}
            <section className="rm-critic-card">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Award size={18} color="var(--purple)" />
                  <h2 style={{ fontSize: "16px", fontWeight: 700, color: "var(--text-primary)" }}>
                    Critic Chain Evaluation
                  </h2>
                </div>
                <span className="badge-pill-purple">Score / 10</span>
              </div>
              <div className="rm-critic-body">
                {result.feedback || "No critic review returned for this run."}
              </div>
            </section>
          </div>

          {/* Independent Validation Audit Output */}
          {validationResult && (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <h2 style={{ fontSize: "17px", fontWeight: 700, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: "8px" }}>
                  <ShieldCheck size={18} color="var(--success)" />
                  Independent Multi-Agent Hallucination Audit
                </h2>
                {onValidateWithJudges && (
                  <button
                    type="button"
                    className="btn-secondary-top"
                    onClick={() => onValidateWithJudges(validationResult)}
                  >
                    <span>Open Full Verdict View</span>
                    <ExternalLink size={13} />
                  </button>
                )}
              </div>
              <ResultCard result={validationResult} />
            </div>
          )}

          {/* Raw Evidence Expanders */}
          <div style={{ display: "grid", gap: "12px" }}>
            <div className="agent-card">
              <button
                type="button"
                className="agent-head"
                onClick={() => setShowSearch(!showSearch)}
              >
                <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Search size={16} color="var(--primary)" /> Raw Search Results (Search Agent)
                </span>
                {showSearch ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
              </button>
              {showSearch && (
                <div className="agent-body">
                  <pre style={{ whiteSpace: "pre-wrap", fontSize: "12px", color: "var(--text-secondary)", fontFamily: "ui-monospace, monospace" }}>
                    {result.search_results || "No raw search results recorded."}
                  </pre>
                </div>
              )}
            </div>

            <div className="agent-card">
              <button
                type="button"
                className="agent-head"
                onClick={() => setShowScraped(!showScraped)}
              >
                <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <BookOpen size={16} color="var(--success)" /> Raw Scraped Web Content (Reader Agent)
                </span>
                {showScraped ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
              </button>
              {showScraped && (
                <div className="agent-body">
                  <pre style={{ whiteSpace: "pre-wrap", fontSize: "12px", color: "var(--text-secondary)", fontFamily: "ui-monospace, monospace" }}>
                    {result.scraped_content || "No scraped content recorded."}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
