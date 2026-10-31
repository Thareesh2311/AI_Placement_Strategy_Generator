import { Link, useOutletContext } from "react-router";

export default function Dashboard() {
  const { flow } = useOutletContext();

  const nextPath = !flow.resume
    ? "/resume"
    : !flow.role
      ? "/role"
      : !flow.analysis
        ? "/analysis"
        : "/strategy";

  const completed = [
    flow.resume,
    flow.role,
    flow.analysis,
    flow.strategy,
  ].filter(Boolean).length;

  const steps = [
    ["Upload resume", "/resume", Boolean(flow.resume)],
    ["Choose target role", "/role", Boolean(flow.role)],
    ["Analyze skill gaps", "/analysis", Boolean(flow.analysis)],
    ["Generate strategy", "/strategy", Boolean(flow.strategy)],
  ];

  return (
    <>
      <header className="page-header">
        <span className="eyebrow">YOUR PREPARATION WORKSPACE</span>
        <h1>Placement dashboard</h1>
        <p>Turn your resume into a practical preparation plan.</p>
      </header>

      <div className="stats-grid">
        <section className="stat-card">
          <span>Steps completed</span>
          <strong>{completed} / 4</strong>
        </section>

        <section className="stat-card">
          <span>Target role</span>
          <strong className="stat-text">
            {flow.role?.name || "Not selected"}
          </strong>
        </section>

        <section className="stat-card">
          <span>Resume checklist coverage</span>
          <strong>
            {flow.analysis
              ? `${flow.analysis.coveragePercentage}%`
              : "—"}
          </strong>
        </section>
      </div>

      <section className="panel">
        <h2>Your next steps</h2>

        <div className="step-list">
          {steps.map(([label, path, done], index) => (
            <Link to={path} className="step-row" key={path}>
              <span>{index + 1}. {label}</span>
              <span className={done ? "status-done" : "status-pending"}>
                {done ? "Completed" : "Pending"}
              </span>
            </Link>
          ))}
        </div>

        <Link className="button" to={nextPath}>
          {flow.strategy ? "View strategy" : "Continue preparation"}
        </Link>
      </section>
    </>
  );
}