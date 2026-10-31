import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router";
import { apiRequest } from "../api";

export default function RoleSelect() {
  const { flow, setFlow } = useOutletContext();

  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadRoles() {
      setLoading(true);
      setError("");
      setRoles([]);

      try {
        const data = await apiRequest("/api/skills/roles", {
          signal: controller.signal,
        });

        if (
          !Array.isArray(data.roles) ||
          !data.roles.every(
            (role) =>
              typeof role.id === "string" &&
              typeof role.name === "string" &&
              Array.isArray(role.requiredSkills) &&
              role.requiredSkills.every(
                (skill) => typeof skill === "string"
              )
          )
        ) {
          throw new Error("The backend returned an invalid role list.");
        }

        if (!controller.signal.aborted) {
          setRoles(data.roles);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message || "Could not load roles.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadRoles();

    return () => controller.abort();
  }, [attempt]);

  function selectRole(role) {
    setFlow((previous) => {
      const sameRole = previous.role?.id === role.id;

      const sameChecklist =
        sameRole &&
        JSON.stringify(previous.role?.requiredSkills) ===
          JSON.stringify(role.requiredSkills);

      const sameName = previous.role?.name === role.name;

      if (sameChecklist && sameName) {
        return previous;
      }

      return {
        ...previous,
        role,
        analysis: null,
        strategy: null,
      };
    });
  }

  const selectedRole = roles.find(
    (role) => role.id === flow.role?.id
  );

  const selectionIsCurrent =
    Boolean(selectedRole) &&
    selectedRole.name === flow.role?.name &&
    JSON.stringify(selectedRole.requiredSkills) ===
      JSON.stringify(flow.role?.requiredSkills);

  return (
    <>
      <header className="page-header">
        <span className="eyebrow">STEP 2 · CHOOSE YOUR DIRECTION</span>

        <h1>Select your target role</h1>

        <p>
          Explore software development, data, and AI preparation tracks.
          Each role uses an editable starter skill checklist.
        </p>
      </header>

      {loading && (
        <p role="status">Loading preparation tracks...</p>
      )}

      {error && (
        <section className="panel">
          <p className="error" role="alert">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setAttempt((value) => value + 1)}
          >
            Retry loading roles
          </button>
        </section>
      )}

      {!loading && !error && roles.length === 0 && (
        <section className="panel">
          <h2>No roles available</h2>

          <p className="muted">
            Add roles to the backend skillAnalysis.js file and restart
            the backend.
          </p>

          <button
            type="button"
            onClick={() => setAttempt((value) => value + 1)}
          >
            Refresh roles
          </button>
        </section>
      )}

      {!loading && !error && roles.length > 0 && (
        <>
          <div className="role-grid">
            {roles.map((role) => {
              const isSelected = flow.role?.id === role.id;

              return (
                <button
                  type="button"
                  key={role.id}
                  className={`role-card ${
                    isSelected ? "selected" : ""
                  }`}
                  aria-pressed={isSelected}
                  onClick={() => selectRole(role)}
                >
                  <strong>{role.name}</strong>

                  <span>
                    {role.requiredSkills.join(" · ")}
                  </span>

                  <small>
                    {isSelected
                      ? "Selected"
                      : `${role.requiredSkills.length} checklist skills · Select role`}
                  </small>
                </button>
              );
            })}
          </div>

          {flow.role && !selectionIsCurrent && (
            <p className="muted" role="status">
              The available roles or checklist have changed. Select a
              role again to continue with the latest requirements.
            </p>
          )}

          {selectionIsCurrent && (
            <section className="panel section-spacing">
              <h2>Your target: {selectedRole.name}</h2>

              <p className="muted">
                We’ll compare your resume with{" "}
                {selectedRole.requiredSkills.length} checklist skills
                for this track. Changing your role clears the previous
                analysis and strategy from the current workflow.
              </p>

              <Link className="button" to="/analysis">
                Continue to analysis →
              </Link>
            </section>
          )}
        </>
      )}
    </>
  );
}