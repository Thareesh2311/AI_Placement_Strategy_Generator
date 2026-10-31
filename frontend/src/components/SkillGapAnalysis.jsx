import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

function SkillList({ title, skills, variant, emptyMessage }) {
  return (
    <section className="skill-section">
      <h3>{title}</h3>

      {skills.length > 0 ? (
        <ul className="skill-list">
          {skills.map((skill) => (
            <li key={skill} className={`skill-tag ${variant}`}>
              {skill}
            </li>
          ))}
        </ul>
      ) : (
        <p className="description">{emptyMessage}</p>
      )}
    </section>
  );
}

export default function SkillGapAnalysis({ resumeText }) {
  const [roles, setRoles] = useState([]);
  const [roleId, setRoleId] = useState("");
  const [rolesLoading, setRolesLoading] = useState(true);
  const [rolesError, setRolesError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadRoles() {
      setRolesLoading(true);
      setRolesError("");

      try {
        const response = await fetch(`${API_URL}/api/skills/roles`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Could not load target roles.");
        }

        const data = await response.json();
        setRoles(data.roles);
      } catch (err) {
        if (err.name !== "AbortError") {
          setRolesError("Could not load roles. Check the backend and retry.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setRolesLoading(false);
        }
      }
    }

    loadRoles();

    return () => controller.abort();
  }, [reloadCount]);

  async function handleAnalyze(event) {
    event.preventDefault();

    if (!roleId) {
      setError("Please select a target role.");
      return;
    }

    setLoading(true);
    setError("");
    setAnalysis(null);

    try {
      const response = await fetch(`${API_URL}/api/skills/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: resumeText,
          roleId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Analysis failed.");
      }

      setAnalysis(data.analysis);
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Cannot reach the backend. Check that it is running."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="analysis-panel">
      <h2>Find your skill gaps</h2>

      <p className="description">
        Compare skill mentions in your resume with our starter checklist
        for a JavaScript/MERN role.
      </p>

      {rolesError && (
        <div role="alert">
          <p className="error">{rolesError}</p>
          <button
            type="button"
            onClick={() => setReloadCount((count) => count + 1)}
          >
            Retry loading roles
          </button>
        </div>
      )}

      <form onSubmit={handleAnalyze}>
        <label className="upload-label" htmlFor="target-role">
          Target role
        </label>

        <select
          id="target-role"
          value={roleId}
          disabled={rolesLoading || loading || Boolean(rolesError)}
          onChange={(event) => {
            setRoleId(event.target.value);
            setAnalysis(null);
            setError("");
          }}
          required
        >
          <option value="">
            {rolesLoading ? "Loading roles..." : "Select a role"}
          </option>

          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={!roleId || loading || rolesLoading || Boolean(rolesError)}
        >
          {loading ? "Analyzing..." : "Analyze Skill Gap"}
        </button>
      </form>

      <div aria-live="polite" aria-busy={loading}>
        {error && <p className="error" role="alert">{error}</p>}

        {analysis && (
          <div className="analysis-results">
            <h2>{analysis.roleName}</h2>

            <div className="coverage-box">
              <strong>{analysis.coveragePercentage}%</strong>
              <span>Resume checklist coverage</span>

              <progress
                max="100"
                value={analysis.coveragePercentage}
                aria-label="Resume checklist coverage"
              />

              <p>
                {analysis.matchedSkills.length} of{" "}
                {analysis.requiredSkills.length} checklist skills found.
              </p>
            </div>

            <p className="description">
              Matches indicate mentions, not verified ability. Skills not
              found may be skills you know but have omitted from your resume.
            </p>

            <SkillList
              title="Matched checklist skills"
              skills={analysis.matchedSkills}
              variant="matched"
              emptyMessage="No checklist skills were detected."
            />

            <SkillList
              title="Not found in resume"
              skills={analysis.missingSkills}
              variant="missing"
              emptyMessage="All checklist skills were mentioned."
            />

            <SkillList
              title="Other detected skills"
              skills={analysis.additionalSkills}
              variant="additional"
              emptyMessage="No additional dictionary skills were detected."
            />

            <p className="saved-note">
              Analysis saved successfully.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}