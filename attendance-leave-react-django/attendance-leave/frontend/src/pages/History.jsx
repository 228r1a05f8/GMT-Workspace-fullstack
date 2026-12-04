import { useEffect, useState } from "react";
import { api } from "../api.js";

export function AttendanceTable({ rows }) {
  if (!rows.length) return <div className="empty">No records</div>;
  return (
    <table>
      <thead>
        <tr><th>Date</th><th>In</th><th>Out</th><th>Status</th></tr>
      </thead>
      <tbody>
        {rows.map((a) => (
          <tr key={a.id}>
            <td>{a.date}</td>
            <td>{a.check_in || "—"}</td>
            <td>{a.check_out || "—"}</td>
            <td><span className={"badge " + a.status}>{a.status}</span></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function History({ notify }) {
  const [filter, setFilter] = useState("All");
  const [rows, setRows] = useState([]);

  useEffect(() => {
    api.history(filter).then(setRows).catch((e) => notify(e.message));
  }, [filter, notify]);

  return (
    <>
      <h1>Attendance History</h1>
      <div className="panel">
        <label style={{ maxWidth: 200, marginBottom: 14 }}>
          Filter by status
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option>All</option>
            <option>Present</option>
            <option>Late</option>
          </select>
        </label>
        <AttendanceTable rows={rows} />
      </div>
    </>
  );
}
