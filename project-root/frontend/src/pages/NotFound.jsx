import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="card" style={{ textAlign: "center" }}>
      <h1 style={{ fontSize: "3rem" }}>404</h1>
      <p style={{ margin: "10px 0 20px", color: "var(--muted)" }}>Page not found.</p>
      <Link to="/" style={{ color: "var(--primary)", fontWeight: 600 }}>
        Back to Dashboard
      </Link>
    </div>
  );
}
