import { useState, useCallback } from "react";
import Dashboard from "./pages/Dashboard.jsx";
import CheckInOut from "./pages/CheckInOut.jsx";
import History from "./pages/History.jsx";
import ApplyLeave from "./pages/ApplyLeave.jsx";
import Approvals from "./pages/Approvals.jsx";

const PAGES = [
  { id: "dashboard", label: "📊 Dashboard", Comp: Dashboard },
  { id: "checkin", label: "⏱️ Check In / Out", Comp: CheckInOut },
  { id: "history", label: "📅 History", Comp: History },
  { id: "apply", label: "📝 Apply Leave", Comp: ApplyLeave },
  { id: "approvals", label: "✅ Approvals", Comp: Approvals },
];

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [toast, setToast] = useState("");

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  }, []);

  const Current = PAGES.find((p) => p.id === page).Comp;

  return (
    <div className="layout">
      <aside className="sidebar">
        <h2>Attendance & Leave</h2>
        <nav>
          {PAGES.map((p) => (
            <a
              key={p.id}
              href={"#" + p.id}
              className={page === p.id ? "active" : ""}
              onClick={(e) => {
                e.preventDefault();
                setPage(p.id);
              }}
            >
              {p.label}
            </a>
          ))}
        </nav>
      </aside>
      <main>
        <Current key={page} notify={notify} />
      </main>
      <div className={"toast" + (toast ? " show" : "")}>{toast}</div>
    </div>
  );
}
