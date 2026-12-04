export default function LeaveTable({ rows, onApprove, onReject }) {
  if (!rows.length) return <div className="empty">Nothing here</div>;
  const actions = !!onApprove;
  return (
    <table>
      <thead>
        <tr>
          <th>Employee</th><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Reason</th><th>Status</th>
          {actions && <th></th>}
        </tr>
      </thead>
      <tbody>
        {rows.map((l) => (
          <tr key={l.id}>
            <td>{l.employee}</td>
            <td>{l.leave_type}</td>
            <td>{l.from_date}</td>
            <td>{l.to_date}</td>
            <td>{l.days}</td>
            <td>{l.reason}</td>
            <td><span className={"badge " + l.status}>{l.status}</span></td>
            {actions && (
              <td>
                <button className="ok" onClick={() => onApprove(l.id)}>Approve</button>{" "}
                <button className="bad" onClick={() => onReject(l.id)}>Reject</button>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
