import { useEffect, useState } from "react";
import { api } from "../api.js";
import LeaveTable from "./LeaveTable.jsx";

const empty = { leave_type: "Casual", from_date: "", to_date: "", reason: "" };

export default function ApplyLeave({ notify }) {
  const [form, setForm] = useState(empty);
  const [mine, setMine] = useState([]);
  const [balance, setBalance] = useState(null);

  const load = () => {
    api.myLeaves().then(setMine).catch((e) => notify(e.message));
    api.summary().then((s) => setBalance(s.leave_balance)).catch(() => {});
  };
  useEffect(load, []); // eslint-disable-line

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.applyLeave(form);
      notify("Leave request submitted");
      setForm(empty);
      load();
    } catch (err) {
      notify(err.message);
    }
  };

  return (
    <>
      <h1>Apply for Leave</h1>
      <div className="panel">
        <form onSubmit={submit}>
          <label>
            Leave type
            <select value={form.leave_type} onChange={set("leave_type")}>
              <option>Casual</option>
              <option>Sick</option>
              <option>Annual</option>
            </select>
          </label>
          <label>
            Balance
            <input disabled value={balance === null ? "..." : `${balance} days left`} />
          </label>
          <label>
            From
            <input type="date" required value={form.from_date} onChange={set("from_date")} />
          </label>
          <label>
            To
            <input type="date" required value={form.to_date} onChange={set("to_date")} />
          </label>
          <label className="full">
            Reason
            <textarea rows="3" required value={form.reason} onChange={set("reason")} />
          </label>
          <div className="full">
            <button type="submit">Submit request</button>
          </div>
        </form>
      </div>
      <div className="panel">
        <h3>My requests</h3>
        <LeaveTable rows={mine} />
      </div>
    </>
  );
}
