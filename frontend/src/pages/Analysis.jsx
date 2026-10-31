import { useEffect, useRef, useState } from "react";
import { Link, useOutletContext } from "react-router";
import { apiRequest } from "../api";

function SkillTags({ items, variant, emptyMessage }) {
  if (!items.length) {
    return <p className="muted">{emptyMessage}</p>;
  }

  return (
    <ul className="skill-list">
      {items.map((skill) => (
        <li key={skill} className={`skill-tag ${variant}`}>
          {skill}
        </li>
      ))}
    </ul>
  );
}

export default function Analysis() {
  const { flow, setFlow } = useOutletContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const requestRef = useRef(null);

  useEffect(() => {
    return () => requestRef.current?.abort();
  }, []);

  async function analyze() {
    if (loading) return;

    const controller = new AbortController();
    requestRef.current = controller;

    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/api/skills/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          text: flow.resume.text,
          roleId: flow.role.id,
        }),
      });

      setFlow((previous) => ({
        ...previous,
        analysis: data.analysis,
        strategy: null,
      }));
    } catch (err) {
      if (err.name !== "AbortError") setError(err.message);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  const analysis = flow.analysis;
  const total = analysis?.requiredSkills.length || 0;
  const matched = analysis?.matchedSkills.length || 0;
  const missing = analysis?.missingSkills.length || 0;
  const additional = analysis?.additionalSkills.length || 0;

  const matchedPercent = total ? (matched / total) * 100 : 0;
  const missingPercent = total ? (missing / total) * 100 : 0;
  const matchedSet = new Set(analysis?.matchedSkills || []);

  return (
    <>
      <header className="page-header">
        <span className="eyebrow">STEP 3 · RESUME INSIGHTS</span>
        <h1>Your skills, at a glance</h1>
        <p>
          {flow.resume.fileName} · {flow.role.name}
        </p>
      </header>

      <section className="panel analysis-toolbar">
        <div>
          <h2>{flow.role.name}</h2>
          <p className="muted">
            Compare your resume with this role’s starter checklist.
          </p>
        </div>

        <div className="actions">
          <button onClick={analyze} disabled={loading}>
            {loading
              ? "Analyzing..."
              : analysis
                ? "Analyze again"
                : "Analyze resume"}
          </button>

          <Link to="/role">Change role</Link>
        </div>
      </section>

      {loading && (
        <p role="status">Checking skill mentions and saving your results...</p>
      )}

      {error && <p className="error" role="alert">{error}</p>}

      {!analysis && !loading && (
        <section className="panel analysis-empty section-spacing">
          <span className="empty-symbol" aria-hidden="true">◎</span>
          <h2>Ready to discover your skill gaps?</h2>
          <p className="muted">
            Analyze your resume to see coverage, matched skills,
            and skills not found.
          </p>
        </section>
      )}

      {analysis && (
        <>
          <div className="analysis-overview section-spacing">
            <section className="panel coverage-panel">
              <h2>Checklist coverage</h2>

              <div
                className="coverage-ring"
                style={{ "--coverage": `${matchedPercent}%` }}
                role="img"
                aria-label={`${Math.round(matchedPercent)} percent coverage:
                  ${matched} of ${total} checklist skills found`}
              >
                <div className="coverage-ring-center" aria-hidden="true">
                  <strong>{Math.round(matchedPercent)}%</strong>
                  <span>Resume coverage</span>
                </div>
              </div>

              <p className="coverage-caption">
                <strong>{matched}</strong> of <strong>{total}</strong>{" "}
                checklist skills found
              </p>

              <div className="chart-legend">
                <span>
                  <i className="legend-dot found-dot" aria-hidden="true" />
                  Found
                </span>
                <span>
                  <i className="legend-dot gap-dot" aria-hidden="true" />
                  Not found
                </span>
              </div>
            </section>

            <section className="panel breakdown-panel">
              <h2>Resume skill breakdown</h2>

              <div className="analysis-metrics">
                <div className="analysis-metric metric-found">
                  <strong>{matched}</strong>
                  <span>Matched</span>
                </div>

                <div className="analysis-metric metric-gap">
                  <strong>{missing}</strong>
                  <span>Not found</span>
                </div>

                <div className="analysis-metric metric-extra">
                  <strong>{additional}</strong>
                  <span>Other skills</span>
                </div>
              </div>

              <div className="comparison-row">
                <div className="comparison-label">
                  <span>Checklist skills found</span>
                  <strong>{matched} / {total}</strong>
                </div>

                <div className="comparison-track" aria-hidden="true">
                  <div
                    className="comparison-fill fill-found"
                    style={{ width: `${matchedPercent}%` }}
                  />
                </div>
              </div>

              <div className="comparison-row">
                <div className="comparison-label">
                  <span>Checklist skills not found</span>
                  <strong>{missing} / {total}</strong>
                </div>

                <div className="comparison-track" aria-hidden="true">
                  <div
                    className="comparison-fill fill-gap"
                    style={{ width: `${missingPercent}%` }}
                  />
                </div>
              </div>

              <p className="analysis-note">
                Other detected skills are outside this checklist and
                do not affect its coverage percentage.
              </p>
            </section>
          </div>

          <p className="analysis-disclaimer">
            This measures resume keyword coverage, not proficiency or hiring
            probability. “Not found” can mean the skill is omitted or uses
            wording the matcher does not recognize.
          </p>

          <div className="analysis-detail-grid">
            <section className="panel">
              <div className="section-title-row">
                <h2>Matched skills</h2>
                <span className="count-badge">{matched}</span>
              </div>

              <p className="muted">
                These checklist skills were mentioned in your resume.
              </p>

              <SkillTags
                items={analysis.matchedSkills}
                variant="matched"
                emptyMessage="No checklist skill mentions were detected."
              />
            </section>

            <section className="panel">
              <div className="section-title-row">
                <h2>Not found in resume</h2>
                <span className="count-badge gap-badge">{missing}</span>
              </div>

              <p className="muted">
                Review these skills before planning what to learn or add.
              </p>

              <SkillTags
                items={analysis.missingSkills}
                variant="missing"
                emptyMessage="All checklist skills were mentioned."
              />
            </section>
          </div>

          <section className="panel section-spacing">
            <div className="section-title-row">
              <h2>Role checklist</h2>
              <span className="count-badge">{total}</span>
            </div>

            <ul className="requirement-grid">
              {analysis.requiredSkills.map((skill) => {
                const found = matchedSet.has(skill);

                return (
                  <li
                    key={skill}
                    className={`requirement-item ${
                      found ? "requirement-found" : "requirement-gap"
                    }`}
                  >
                    <span className="requirement-icon" aria-hidden="true">
                      {found ? "✓" : "–"}
                    </span>

                    <div>
                      <strong>{skill}</strong>
                      <small>
                        {found ? "Mention found" : "Not found in resume"}
                      </small>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="panel section-spacing">
            <h2>Other detected skills</h2>

            <SkillTags
              items={analysis.additionalSkills}
              variant="additional"
              emptyMessage="No other dictionary skills were detected."
            />
          </section>

          <section className="analysis-next section-spacing">
            <div>
              <h2>Turn these insights into a plan</h2>
              <p>
                Set your available time and generate a weekly preparation
                strategy.
              </p>
            </div>

            {!loading && (
              <Link className="button" to="/strategy">
                Build my strategy →
              </Link>
            )}
          </section>
        </>
      )}
    </>
  );
}