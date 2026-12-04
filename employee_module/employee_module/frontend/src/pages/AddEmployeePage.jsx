import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createEmployee, errorMessage } from "../api/employeeApi.js";
import EmployeeForm from "../components/EmployeeForm.jsx";

export default function AddEmployeePage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");

  const submit = async (data) => {
    setBusy(true);
    setServerError("");
    try {
      const created = await createEmployee(data);
      navigate(`/employees/${created.id}`);
    } catch (err) {
      setServerError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <section>
      <h1>Add employee</h1>
      <EmployeeForm onSubmit={submit} submitLabel="Save employee" busy={busy} serverError={serverError} />
    </section>
  );
}
