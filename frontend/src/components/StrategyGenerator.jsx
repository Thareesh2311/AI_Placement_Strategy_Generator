import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function StrategyGenerator({ analysisId }) {
  const [weeks, setWeeks] = useState("4");
  const [dailyHours, setDailyHours] = useState("2");
  const [strategy, setStrategy] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerate(event) {
    event.preventDefault();

    const selectedWeeks = Number(weeks);
    const selectedHours = Number(dailyHours);

    if (
      !Number.isInteger(selectedWeeks) ||
      selectedWeeks < 1 ||
      selectedWeeks > 12 ||
      !Number.isFinite(selectedHours) ||
      selectedHours < 0.5 ||
      selectedHours > 8 ||
      !Number.isInteger(selectedHours * 2)
    ) {
      setError("Enter valid preparation weeks and daily study hours.");
      return;
    }

    setLoading(true);
    setError("");
    setStrategy(null);

    try {
      const response = await fetch(`${API_URL}/api/strategies/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          analysisId,
          weeks: selectedWeeks,
          dailyHours: selectedHours,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Strategy generation failed.");
      }

      setStrategy(data.strategy);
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
    <section className="strategy-panel">
      <h2>Build your preparation strategy</h2>

      <p className="description">
        Get a weekly plan based on your target role and resume skill analysis.
        Your role and skill lists will be sent to Groq to generate the plan.
      </p>

      <form onSubmit={handleGenerate}>
        <div className="strategy-inputs">
          <div>
            <label htmlFor="prep-weeks">Preparation weeks</label>
            <input
              id="prep-weeks"
              type="number"
              min="1"
              max="12"
              step="1"
              required
              value={weeks}
              disabled={loading}
              onChange={(event) => {
                setWeeks(event.target.value);
                setStrategy(null);
                setError("");
              }}
            />
          </div>

          <div>
            <label htmlFor="daily-hours">Hours per study day</label>
            <input
              id="daily-hours"
              type="number"
              min="0.5"
              max="8"
              step="0.5"
              required
              value={dailyHours}
              disabled={loading}
              onChange={(event) => {
                setDailyHours(event.target.value);
                setStrategy(null);
                setError("");
              }}
            />
          </div>
        </div>

        <p className="file-help">
          Your plan uses 6 study days and 1 rest day per week.
        </p>

        <button type="submit" disabled={loading}>
          {loading ? "Generating your plan..." : "Generate AI Strategy"}
        </button>
      </form>

      <div aria-live="polite" aria-busy={loading}>
        {loading && (
          <p className="description">
            Creating your weekly plan. This may take up to a minute.
          </p>
        )}

        {error && <p className="error" role="alert">{error}</p>}

        {strategy && (
          <div className="strategy-result">
            <div className="success">
              <strong>Strategy generated and saved successfully.</strong>
              <p>Target: {strategy.roleName}</p>
              <p>
                {strategy.weeks} weeks · {strategy.dailyHours} hours per
                study day
              </p>
            </div>

            <h2>Your preparation plan</h2>

            <p className="description">
              AI-generated guidance: review the workload and adjust it to
              your actual knowledge and schedule.
            </p>

            <div className="strategy-content">{strategy.content}</div>
          </div>
        )}
      </div>
    </section>
  );
}