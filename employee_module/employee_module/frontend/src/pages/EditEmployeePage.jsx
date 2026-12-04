import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { errorMessage, getEmployee, updateEmployee } from "../api/employeeApi.js";
import EmployeeForm from "../components/EmployeeForm.jsx";

export default function EditEmployeePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [emp, setEmp] = useState(null);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    getEmployee(id).then(setEmp).catch((err) => setLoadError(errorMessage(err)));
  }, [id]);

  const submit = async (data) => {
    setBusy(true);
    setServerError("");
    try {
      await updateEmployee(id, data);
      navigate(`/employees/${id}`);
    } catch (err) {
      setServerError(errorMessage(err));
      setBusy(false);
    }
  };

  if (loadError) return <pre className="alert">{loadError}</pre>;
  if (!emp) return <p className="muted">Loading…</p>;

  return (
    <section>
      <h1>Edit {emp.first_name} {emp.last_name}</h1>
      <EmployeeForm initial={emp} onSubmit={submit} submitLabel="Save changes" busy={busy} serverError={serverError} />
    </section>
  );
}
