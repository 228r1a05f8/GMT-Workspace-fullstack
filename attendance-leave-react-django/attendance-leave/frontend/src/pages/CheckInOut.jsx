import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function CheckInOut({ notify }) {
  const [today, setToday] = useState(null);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    api.today().then(setToday).catch((e) => notify(e.message));
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, [notify]);

  const act = async (fn, msg) => {
    try {
      setToday(await fn());
      notify(msg);
    } catch (e) {
      notify(e.message);
    }
  };

  return (
    <>
      <h1>Check In / Out</h1>
      <div className="panel center">
        <div className="label">{now.toDateString()}</div>
        <div className="clock">{now.toLocaleTimeString()}</div>
        <div>
          {today ? (
            <>
              In: <b>{today.check_in}</b>
              {today.check_out && <> &nbsp; Out: <b>{today.check_out}</b></>}
            </>
          ) : (
            "You haven't checked in today"
          )}
        </div>
        <div className="btns">
          <button className="ok" disabled={!!today} onClick={() => act(api.checkIn, "Checked in")}>
            Check In
          </button>
          <button
            className="bad"
            disabled={!today || !!today.check_out}
            onClick={() => act(api.checkOut, "Checked out")}
          >
            Check Out
          </button>
        </div>
      </div>
    </>
  );
}
