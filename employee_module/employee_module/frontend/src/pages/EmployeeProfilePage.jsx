import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deleteEmployee, errorMessage, getEmployee } from "../api/employeeApi.js";
import DeleteConfirm from "../components/DeleteConfirm.jsx";

export default function EmployeeProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [emp, setEmp] = useState(null);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getEmployee(id).then(setEmp).catch((err) =>
      setError(err.response?.status === 404 ? "This employee doesn't exist." : errorMessage(err))
    );
  }, [id]);

  const remove = async () => {
    setDeleting(true);
    try {
      await deleteEmployee(id);
      navigate("/");
    } catch (err) {
      setError(errorMessage(err));
      setConfirming(false);
      setDeleting(false);
    }
  };

  if (error) return <div><pre className="alert">{error}</pre><Link to="/" className="link">Back to employees</Link></div>;
  if (!emp) return <p className="muted">Loading…</p>;

  const rows = [
    ["Email", emp.email],
    ["Phone", emp.phone],
    ["Department", emp.department],
    ["Designation", emp.designation],
    ["Date of joining", emp.date_of_joining],
    ["Salary", `₹ ${Number(emp.salary).toLocaleString("en-IN")}`],
    ["Address", emp.address || "—"],
  ];

  return (
    <section className="profile">
      <Link to="/" className="link">← All employees</Link>
      <div className="page-head">
        <div>
          <h1>{emp.full_name}</h1>
          <p className="muted">{emp.designation}, {emp.department}</p>
        </div>
        <span className={`badge badge-${emp.status.toLowerCase()}`}>{emp.status}</span>
      </div>

      <dl className="details">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      <div className="actions">
        <button className="btn btn-danger-outline" onClick={() => setConfirming(true)}>Delete employee</button>
        <Link to={`/employees/${emp.id}/edit`} className="btn btn-primary">Edit details</Link>
      </div>

      <DeleteConfirm employee={confirming ? emp : null} busy={deleting} onCancel={() => setConfirming(false)} onConfirm={remove} />
    </section>
  );
}
