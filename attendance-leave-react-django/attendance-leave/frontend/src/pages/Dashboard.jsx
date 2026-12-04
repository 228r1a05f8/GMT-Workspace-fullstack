import { useEffect, useState } from "react";
import { api } from "../api.js";
import { AttendanceTable } from "./History.jsx";

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.summary(), api.history()])
      .then(([sum, hist]) => {
        setS(sum);
        setRows(hist.slice(0, 5));
      })
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="error">Could not load data: {error}. Is the backend running?</p>;
  if (!s) return <p>Loading...</p>;

  const todayText = s.today ? (s.today.check_out ? "Done" : "Checked in") : "Not in";

  return (
    <>
      <h1>Dashboard</h1>
      <div className="cards">
        <Card label="Today" value={todayText} />
        <Card label="Present (this month)" value={s.present} />
        <Card label="Late (this month)" value={s.late} />
        <Card label="Leave balance" value={`${s.leave_balance} / ${s.leave_total}`} />
        <Card label="Pending requests" value={s.pending} />
      </div>
      <div className="panel">
        <h3>Recent attendance</h3>
        <AttendanceTable rows={rows} />
      </div>
    </>
  );
}

function Card({ label, value }) {
  return (
    <div className="card">
      <div className="label">{label}</div>
      <div className="value">{value}</div>
    </div>
  );
}
