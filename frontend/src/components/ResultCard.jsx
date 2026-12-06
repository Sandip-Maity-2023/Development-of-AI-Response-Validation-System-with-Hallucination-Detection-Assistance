import { useState } from "react";
import { ChevronDown, ChevronUp, AlertTriangle, CheckCircle2, Download, FileText, Cpu } from "lucide-react";
import { reportUrl } from "../services/api";

function Agent({ title, data, risk = false }) {
  const [open, setOpen] = useState(true);
  const score = risk ? data?.risk_score : data?.score;
  const ml = data?.ml_prediction;

  return (
    <div className="agent-card">
      <button type="button" className="agent-head" onClick={() => setOpen(!open)}>
        <span>{title}</span>
        <strong>
          {score !== undefined && score !== null ? `${score}/100` : "—"}
        </strong>
        {open ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
      </button>
      {open && (
        <div className="agent-body">
          <p>{data?.reasoning || "No reasoning supplied."}</p>

          {/* Local fine-tuned model prediction badge */}
          {risk && ml && ml.label && (
            <div
              style={{
                marginTop: "10px",
                padding: "10px 12px",
                background: "var(--primary-light)",
                borderRadius: "8px",
                border: "1px solid var(--primary-border)",
                fontSize: "12px",
                display: "flex",
                gap: "8px",
                alignItems: "center",
                color: "var(--text-primary)"
              }}
            >
              <Cpu size={16} color="var(--primary)" />
              <div>
                <strong>Fine-Tuned Model: </strong>
                <span
                  style={{
                    color: ml.predicted_class === 0 ? "var(--success-text)" : "var(--danger-text)",
                    fontWeight: "700"
                  }}
                >
                  {ml.label}
                </span>{" "}
                (Confidence: {Math.round((ml.confidence || 0) * 100)}%)
              </div>
            </div>
          )}

          {data?.flagged_claims?.map((c, i) => (
            <div className="flag" key={i}>
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <b>{c.claim}</b>
                <p>{c.explanation}</p>
                {c.evidence && <small>Evidence: {c.evidence}</small>}
              </div>
            </div>
          ))}

          {data?.supported_points?.map((p, i) => (
            <p
              key={i}
              style={{
                color: "var(--success-text)",
                display: "flex",
                gap: "6px",
                alignItems: "center",
                marginTop: "6px",
                fontSize: "13px"
              }}
            >
              <CheckCircle2 size={14} /> {p}
            </p>
          ))}

          {data?.missing_points?.map((p, i) => (
            <p key={i} style={{ color: "var(--danger-text)", marginTop: "6px", fontSize: "13px" }}>
              • Missing: {p}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ResultCard({ result }) {
  if (!result) return null;
  const agents = result.agents || {};
  const verdict = agents.verdict || {};
  const evalId = result.evaluation_id;

  return (
    <section className="panel result">
      <div className="result-top">
        <div>
          <div className="eyebrow">OVERALL EVALUATION SCORE</div>
          <div className="score">
            {result.overall_score}
            <small>/100</small>
          </div>
        </div>
        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
          <span className={`verdict ${String(result.verdict).toLowerCase().replaceAll(" ", "-")}`}>
            {result.verdict}
          </span>
          {evalId && (
            <div style={{ display: "flex", gap: "8px" }}>
              <a
                href={reportUrl(evalId, "pdf")}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary-top"
                title="Download PDF Evaluation Report"
                style={{ padding: "6px 12px", fontSize: "12px" }}
              >
                <FileText size={14} /> PDF
              </a>
              <a
                href={reportUrl(evalId, "json")}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary-top"
                title="Download JSON Report"
                style={{ padding: "6px 12px", fontSize: "12px" }}
              >
                <Download size={14} /> JSON
              </a>
            </div>
          )}
        </div>
      </div>

      <div
        style={{
          padding: "12px 14px",
          background: "var(--bg-elevated)",
          borderRadius: "8px",
          border: "1px solid var(--border-color)",
          color: "var(--text-primary)"
        }}
      >
        <strong>Verdict Summary: </strong>
        <span style={{ color: "var(--text-secondary)" }}>
          {verdict.reasoning || "Evaluation completed."}
        </span>
      </div>

      <div className="agent-grid">
        <Agent title="Relevance Judge" data={agents.relevance} />
        <Agent title="Accuracy Judge" data={agents.accuracy} />
        <Agent title="Hallucination Detection" data={agents.hallucination} risk />
        <Agent title="Completeness Judge" data={agents.completeness} />
      </div>

      {result.evidence && result.evidence.length > 0 && (
        <div style={{ marginTop: "6px" }}>
          <h3 style={{ fontSize: "14px", marginBottom: "8px", color: "var(--text-primary)" }}>
            Retrieved Reference Context ({result.evidence.length} chunks)
          </h3>
          <div
            style={{
              maxHeight: "140px",
              overflowY: "auto",
              fontSize: "12px",
              background: "var(--bg-elevated)",
              padding: "12px",
              borderRadius: "8px",
              border: "1px solid var(--border-color)"
            }}
          >
            {result.evidence.map((chunk, idx) => (
              <p key={idx} style={{ margin: "4px 0", color: "var(--text-secondary)" }}>
                <b>[{idx + 1}]</b> {chunk}
              </p>
            ))}
          </div>
        </div>
      )}

      {verdict.recommendations?.length > 0 && (
        <div style={{ marginTop: "6px" }}>
          <h3 style={{ fontSize: "14px", marginBottom: "8px", color: "var(--text-primary)" }}>
            Actionable Recommendations
          </h3>
          {verdict.recommendations.map((x, i) => (
            <p
              key={i}
              style={{
                display: "flex",
                gap: "6px",
                alignItems: "center",
                margin: "4px 0",
                color: "var(--text-secondary)",
                fontSize: "13px"
              }}
            >
              <CheckCircle2 size={14} color="var(--primary)" /> {x}
            </p>
          ))}
        </div>
      )}
    </section>
  );
}
