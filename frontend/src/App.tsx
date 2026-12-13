import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Navigate,
} from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { lazy, Suspense } from "react";
import "./workspace.css";
import { api } from "./services/api";

const InterviewView = lazy(() => import("./pages/InterviewView"));
const ResearchView = lazy(() => import("./pages/ResearchView"));
const EvaluationView = lazy(() => import("./pages/EvaluationView"));

type ConnectionStatus = "connecting" | "online" | "offline";

function App() {
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const checkHealth = async () => {
    try {
      await api.health();
      setStatus("online");
    } catch {
      setStatus("offline");
    }
  };

  useEffect(() => {
    checkHealth();
    // Re-check every 60 seconds to detect backend going down or waking up
    intervalRef.current = setInterval(checkHealth, 60_000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const statusLabel: Record<ConnectionStatus, string> = {
    connecting: "Connecting to server…",
    online: "System Online",
    offline: "Server Unreachable",
  };

  return (
    <BrowserRouter>
      <header className="mast">
        <strong>
          <i />
          Veritas
        </strong>
        <nav aria-label="Workspace">
          {["Interview", "Research", "Evaluation"].map((name) => (
            <NavLink key={name} to={"/" + name.toLowerCase()}>
              {name}
            </NavLink>
          ))}
        </nav>
        <small role="status" className={status}>
          {statusLabel[status]}
        </small>
      </header>
      <main>
        <Suspense fallback={<p role="status">Loading workspace…</p>}>
          <Routes>
            <Route path="/" element={<Navigate to="/research" replace />} />
            <Route path="/interview" element={<InterviewView />} />
            <Route path="/research" element={<ResearchView />} />
            <Route path="/evaluation" element={<EvaluationView />} />
          </Routes>
        </Suspense>
      </main>
    </BrowserRouter>
  );
}

export default App;
