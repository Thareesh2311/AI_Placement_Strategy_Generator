import { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router";
import { apiRequest } from "../api";
import PreparationPlan from "../components/PreparationPlan";

export default function Strategy() {
  const { flow, setFlow } = useOutletContext();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const requestRef = useRef(null);

  useEffect(() => {
    return () => requestRef.current?.abort();
  }, []);

  function updatePreference(field, value) {
    setFlow((previous) => ({
      ...previous,
      [field]: value,
      strategy: null,
    }));

    setError("");
  }

  async function generate(event) {
    event.preventDefault();

    if (loading || requestRef.current) return;

    const weeks = Number(flow.weeks);
    const dailyHours = Number(flow.dailyHours);
    const analysisId = flow.analysis?.analysisId;

    if (!analysisId) {
      setError("Please complete skill gap analysis first.");
      return;
    }

    if (
      !Number.isInteger(weeks) ||
      weeks < 1 ||
      weeks > 12 ||
      !Number.isFinite(dailyHours) ||
      dailyHours < 0.5 ||
      dailyHours > 8 ||
      !Number.isInteger(dailyHours * 2)
    ) {
      setError(
        "Enter 1–12 weeks and 0.5–8 daily hours in half-hour steps."
      );
      return;
    }

    const controller = new AbortController();
    requestRef.current = controller;

    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/api/strategies/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          analysisId,
          weeks,
          dailyHours,
        }),
      });

      if (controller.signal.aborted) return;

      if (
        typeof data.strategy?.content !== "string" ||
        !data.strategy.content.trim()
      ) {
        throw new Error(
          "The backend returned an empty plan. Please try again."
        );
      }

      setFlow((previous) => {
        // Ignore a response if its analysis has since changed.
        if (previous.analysis?.analysisId !== analysisId) {
          return previous;
        }

        return {
          ...previous,
          strategy: data.strategy,
        };
      });
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(err.message || "Could not generate your plan.");
      }
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
      }

      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }

  return (
    <>
      <header className="page-header">
        <span className="eyebrow">
          STEP 4 · PERSONALIZED PREPARATION
        </span>

        <h1>Your AI preparation strategy</h1>

        <p>
          Build a detailed weekly plan for{" "}
          <strong>{flow.role?.name || "your target role"}</strong>,
          with daily tasks and practical deliverables.
        </p>
      </header>

      <section className="panel">
        <h2>Set your preparation schedule</h2>

        <p className="muted">
          Your role and skill lists are sent to Groq to generate the
          plan. Each week includes six study days and one rest day.
        </p>

        <form onSubmit={generate} aria-busy={loading}>
          <div className="form-grid">
            <div>
              <label htmlFor="weeks">Preparation weeks</label>

              <input
                id="weeks"
                type="number"
                min="1"
                max="12"
                step="1"
                value={flow.weeks}
                onChange={(event) =>
                  updatePreference("weeks", event.target.value)
                }
                disabled={loading}
                aria-describedby="weeks-help"
                required
              />

              <p id="weeks-help" className="muted">
                Choose between 1 and 12 weeks.
              </p>
            </div>

            <div>
              <label htmlFor="hours">Hours per study day</label>

              <input
                id="hours"
                type="number"
                min="0.5"
                max="8"
                step="0.5"
                value={flow.dailyHours}
                onChange={(event) =>
                  updatePreference("dailyHours", event.target.value)
                }
                disabled={loading}
                aria-describedby="hours-help"
                required
              />

              <p id="hours-help" className="muted">
                Choose 0.5–8 hours in half-hour steps.
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !flow.analysis?.analysisId}
          >
            {loading
              ? "Generating your detailed plan..."
              : flow.strategy
                ? "Generate a new plan"
                : "Generate AI strategy"}
          </button>
        </form>

        {loading && (
          <p role="status">
            Creating your weekly topics, daily schedules, and project
            milestones. This may take up to a minute. Stay on this page
            while it generates.
          </p>
        )}

        {loading && flow.strategy && (
          <p className="muted">
            Your previous plan remains below until the new one is ready.
          </p>
        )}

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </section>

      {flow.strategy && (
        <PreparationPlan strategy={flow.strategy} />
      )}
    </>
  );
}