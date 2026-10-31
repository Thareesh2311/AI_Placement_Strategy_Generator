import { useEffect, useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  NavLink,
  Outlet,
  useNavigate,
} from "react-router";

import Dashboard from "./pages/Dashboard";
import ResumeUpload from "./pages/ResumeUpload";
import RoleSelect from "./pages/RoleSelect";
import Analysis from "./pages/Analysis";
import Strategy from "./pages/Strategy";
import "./App.css";

const STORAGE_KEY = "placement-generator-v1";

const EMPTY_FLOW = {
  resume: null,
  role: null,
  analysis: null,
  strategy: null,
  weeks: "4",
  dailyHours: "2",
};

function loadFlow() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));

    if (!saved || typeof saved !== "object") {
      return { ...EMPTY_FLOW };
    }

    const resume =
      typeof saved.resume?.text === "string" ? saved.resume : null;

    const role =
      resume && typeof saved.role?.id === "string" ? saved.role : null;

    const analysis =
      role &&
      saved.analysis?.roleId === role.id &&
      typeof saved.analysis?.analysisId === "string"
        ? saved.analysis
        : null;

    return {
      ...EMPTY_FLOW,
      resume,
      role,
      analysis,
      strategy:
        analysis && typeof saved.strategy?.content === "string"
          ? saved.strategy
          : null,
      weeks: String(saved.weeks || "4"),
      dailyHours: String(saved.dailyHours || "2"),
    };
  } catch {
    return { ...EMPTY_FLOW };
  }
}

function Layout({ flow, setFlow }) {
  const navigate = useNavigate();

  function resetFlow() {
    setFlow({ ...EMPTY_FLOW });
    navigate("/resume");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">P</span>
          <div>
            <strong>Placement AI</strong>
            <small>Your preparation planner</small>
          </div>
        </div>

        <nav className="navigation" aria-label="Main navigation">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/resume">Resume Upload</NavLink>
          <NavLink to="/role">Role Selection</NavLink>
          <NavLink to="/analysis">Skill Analysis</NavLink>
          <NavLink to="/strategy">AI Strategy</NavLink>
        </nav>

        <button className="secondary" onClick={resetFlow}>
          Start over
        </button>

        <p className="sidebar-note">
          Progress is stored in this browser tab. Start over clears the
          current browser workflow.
        </p>
      </aside>

      <main className="main-content">
        <Outlet context={{ flow, setFlow }} />
      </main>
    </div>
  );
}

export default function App() {
  const [flow, setFlow] = useState(loadFlow);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(flow));
    } catch {
      // Navigation still works if browser storage is unavailable.
    }
  }, [flow]);

  return (
    <Routes>
      <Route element={<Layout flow={flow} setFlow={setFlow} />}>
        <Route index element={<Navigate to="/dashboard" replace />} />

        <Route path="dashboard" element={<Dashboard />} />
        <Route path="resume" element={<ResumeUpload />} />

        <Route
          path="role"
          element={
            flow.resume
              ? <RoleSelect />
              : <Navigate to="/resume" replace />
          }
        />

        <Route
          path="analysis"
          element={
            !flow.resume
              ? <Navigate to="/resume" replace />
              : !flow.role
                ? <Navigate to="/role" replace />
                : <Analysis />
          }
        />

        <Route
          path="strategy"
          element={
            !flow.resume
              ? <Navigate to="/resume" replace />
              : !flow.role
                ? <Navigate to="/role" replace />
                : !flow.analysis
                  ? <Navigate to="/analysis" replace />
                  : <Strategy />
          }
        />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}