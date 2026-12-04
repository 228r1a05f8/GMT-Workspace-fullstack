export default function DeleteConfirm({ employee, onCancel, onConfirm, busy }) {
  if (!employee) return null;
  return (
    <div className="overlay" role="dialog" aria-modal="true" onClick={onCancel}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <h2>Delete {employee.first_name} {employee.last_name}?</h2>
        <p>This removes the employee record permanently. You can't undo it.</p>
        <div className="actions">
          <button className="btn btn-ghost" onClick={onCancel} disabled={busy}>Keep employee</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={busy}>
            {busy ? "Deleting…" : "Delete employee"}
          </button>
        </div>
      </div>
    </div>
  );
}
