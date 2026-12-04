import { Link } from "react-router-dom";

export default function StatCard({ icon, label, count, path, color }) {
  return (
    <Link to={path} className="stat-card" style={{ borderTopColor: color }}>
      <div className="stat-icon" style={{ background: color + "22" }}>{icon}</div>
      <div>
        <p className="stat-label">{label}</p>
        <p className="stat-count">{count}</p>
      </div>
    </Link>
  );
}
