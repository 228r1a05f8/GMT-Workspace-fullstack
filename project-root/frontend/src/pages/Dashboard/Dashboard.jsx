import { useEffect, useState } from "react";
import api from "../../services/api";
import Loader from "../../components/Loader";
import Card from "../../components/Card";
import StatCard from "./StatCard";
import { MODULES } from "../../utils/constants";
import "./Dashboard.css";

const COLORS = ["#4f46e5", "#059669", "#d97706", "#dc2626", "#0891b2", "#7c3aed"];

export default function Dashboard() {
  const [data, setData] = useState({ counts: {}, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/dashboard/summary/")
      .then((res) => setData(res.data))
      .catch(() => setError("Could not load dashboard data. Is the backend running?"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="dash-heading">Welcome back 👋</h1>
      <p className="dash-sub">Here is an overview of all modules.</p>

      {error && <p className="error-text">{error}</p>}

      <div className="stat-grid">
        <StatCard icon="📊" label="Total Records" count={data.total} path="/" color="#111827" />
        {MODULES.map((m, i) => (
          <StatCard
            key={m.key}
            icon={m.icon}
            label={m.label}
            count={data.counts[m.key] ?? 0}
            path={m.path}
            color={COLORS[i % COLORS.length]}
          />
        ))}
      </div>

      <Card title="Recent Activity">
        <p className="dash-sub">Activity from all modules will appear here after integration.</p>
      </Card>
    </div>
  );
}
