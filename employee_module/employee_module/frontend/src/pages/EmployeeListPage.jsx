import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deleteEmployee, errorMessage, getDepartments, getEmployees } from "../api/employeeApi.js";
import SearchFilterBar from "../components/SearchFilterBar.jsx";
import EmployeeTable from "../components/EmployeeTable.jsx";
import DeleteConfirm from "../components/DeleteConfirm.jsx";

export default function EmployeeListPage() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [filters, setFilters] = useState({ search: "", department: "", status: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    const params = {};
    Object.entries(filters).forEach(([k, v]) => v && (params[k] = v));
    return getEmployees(params)
      .then((data) => { setEmployees(data); setError(""); })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [filters]);

  // Wait 300 ms after typing stops before calling the API
  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    getDepartments().then(setDepartments).catch(() => {});
  }, [employees.length]);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteEmployee(toDelete.id);
      setToDelete(null);
      await load();
    } catch (err) {
      setError(errorMessage(err));
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const filtered = filters.search || filters.department || filters.status;

  return (
    <section>
      <div className="page-head">
        <div>
          <h1>Employees</h1>
          <p className="muted">{loading ? "Loading…" : `${employees.length} ${employees.length === 1 ? "employee" : "employees"}`}</p>
        </div>
        <Link to="/add" className="btn btn-primary">Add employee</Link>
      </div>

      <SearchFilterBar filters={filters} setFilters={setFilters} departments={departments} />

      {error && <pre className="alert">{error}</pre>}

      {!error && !loading && employees.length === 0 ? (
        <div className="empty">
          {filtered ? (
            <p>No employees match these filters. Try a different search or clear the filters.</p>
          ) : (
            <p>No employees yet. <Link to="/add" className="link">Add the first employee.</Link></p>
          )}
        </div>
      ) : (
        employees.length > 0 && <EmployeeTable employees={employees} onDelete={setToDelete} />
      )}

      <DeleteConfirm
        employee={toDelete}
        busy={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </section>
  );
}
