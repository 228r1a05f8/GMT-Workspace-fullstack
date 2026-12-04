import { useEffect, useState } from "react";
import { api } from "../api.js";
import LeaveTable from "./LeaveTable.jsx";

export default function Approvals({ notify }) {
  const [pending, setPending] = useState([]);
  const [done, setDone] = useState([]);

  const load = () => {
    api.pendingLeaves().then(setPending).catch((e) => notify(e.message));
    api.processedLeaves().then(setDone).catch(() => {});
  };
  useEffect(load, []); // eslint-disable-line

  const decide = (fn, msg) => async (id) => {
    try {
      await fn(id);
      notify(msg);
      load();
    } catch (e) {
      notify(e.message);
    }
  };

  return (
    <>
      <h1>Leave Approvals</h1>
      <div className="panel">
        <h3>Pending</h3>
        <LeaveTable
          rows={pending}
          onApprove={decide(api.approve, "Request approved")}
          onReject={decide(api.reject, "Request rejected")}
        />
      </div>
      <div className="panel">
        <h3>Processed</h3>
        <LeaveTable rows={done} />
      </div>
    </>
  );
}
