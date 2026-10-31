import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function PlanTable({ children }) {
  return (
    <div
      className="plan-table-scroll"
      role="region"
      aria-label="Preparation schedule"
      tabIndex={0}
    >
      <table>{children}</table>
    </div>
  );
}

export default function PreparationPlan({ strategy }) {
  const weeklyHours = Number(strategy.dailyHours) * 6;
  const totalHours = weeklyHours * Number(strategy.weeks);

  const isMarkdown = /^#{1,3}\s/m.test(strategy.content);

  return (
    <section className="panel section-spacing preparation-plan">
      <header className="plan-header">
        <div>
          <span className="eyebrow">YOUR PERSONALIZED ROADMAP</span>
          <h2>{strategy.roleName} preparation plan</h2>
          <p className="muted">
            A practical schedule for learning, building, and preparing
            for interviews.
          </p>
        </div>

        <span className="plan-saved">Saved</span>
      </header>

      <div className="plan-summary-grid">
        <div className="plan-summary-card">
          <span>Duration</span>
          <strong>{strategy.weeks} weeks</strong>
        </div>

        <div className="plan-summary-card">
          <span>Per study day</span>
          <strong>{strategy.dailyHours} hours</strong>
        </div>

        <div className="plan-summary-card">
          <span>Weekly budget</span>
          <strong>{weeklyHours} hours</strong>
        </div>

        <div className="plan-summary-card">
          <span>Total budget</span>
          <strong>{totalHours} hours</strong>
        </div>
      </div>

      <p className="plan-guidance">
        Six study days and one rest day per week. Review the generated
        tasks and time estimates against your actual knowledge.
      </p>

      {isMarkdown ? (
        <article className="plan-markdown">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            skipHtml
            disallowedElements={["img"]}
            components={{
              table: PlanTable,
            }}
          >
            {strategy.content}
          </ReactMarkdown>
        </article>
      ) : (
        <>
          <p className="plan-guidance">
            This plan was generated in the earlier format. Select
            “Generate a new plan” to get detailed daily schedules.
          </p>

          <div className="plan-legacy">{strategy.content}</div>
        </>
      )}
    </section>
  );
}