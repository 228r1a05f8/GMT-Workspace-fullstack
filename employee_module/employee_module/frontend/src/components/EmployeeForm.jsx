import { useState } from "react";
import { Link } from "react-router-dom";

const DEPARTMENTS = ["Engineering", "HR", "Finance", "Marketing", "Sales", "Operations", "Support"];

const EMPTY = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  department: "",
  designation: "",
  date_of_joining: "",
  salary: "",
  status: "Active",
  address: "",
};

export default function EmployeeForm({ initial, onSubmit, submitLabel, busy, serverError }) {
  const [form, setForm] = useState({ ...EMPTY, ...(initial || {}) });
  const [errors, setErrors] = useState({});

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const validate = () => {
    const e = {};
    if (!form.first_name.trim()) e.first_name = "Enter a first name.";
    if (!form.last_name.trim()) e.last_name = "Enter a last name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email address.";
    if (!/^[0-9+\-\s]{7,15}$/.test(form.phone)) e.phone = "Enter a phone number (7–15 digits).";
    if (!form.department.trim()) e.department = "Choose or enter a department.";
    if (!form.designation.trim()) e.designation = "Enter a designation.";
    if (!form.date_of_joining) e.date_of_joining = "Pick the joining date.";
    if (form.salary === "" || Number(form.salary) < 0) e.salary = "Enter a salary of 0 or more.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) onSubmit(form);
  };

  const field = (key, label, props = {}) => (
    <div className="field">
      <label htmlFor={key}>{label}</label>
      <input id={key} value={form[key]} onChange={set(key)} {...props} />
      {errors[key] && <span className="error">{errors[key]}</span>}
    </div>
  );

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="grid-2">
        {field("first_name", "First name")}
        {field("last_name", "Last name")}
        {field("email", "Email", { type: "email" })}
        {field("phone", "Phone", { type: "tel" })}

        <div className="field">
          <label htmlFor="department">Department</label>
          <input id="department" list="dept-list" value={form.department} onChange={set("department")} />
          <datalist id="dept-list">
            {DEPARTMENTS.map((d) => <option key={d} value={d} />)}
          </datalist>
          {errors.department && <span className="error">{errors.department}</span>}
        </div>

        {field("designation", "Designation")}
        {field("date_of_joining", "Date of joining", { type: "date" })}
        {field("salary", "Salary (₹ per month)", { type: "number", min: 0, step: "0.01" })}

        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" value={form.status} onChange={set("status")}>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      <div className="field">
        <label htmlFor="address">Address</label>
        <textarea id="address" rows={3} value={form.address} onChange={set("address")} />
      </div>

      {serverError && <pre className="alert">{serverError}</pre>}

      <div className="actions">
        <Link to="/" className="btn btn-ghost">Cancel</Link>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
