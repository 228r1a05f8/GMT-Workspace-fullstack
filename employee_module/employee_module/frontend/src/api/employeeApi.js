import axios from "axios";

// Django backend. Change this if your backend runs on a different address.
const api = axios.create({ baseURL: "http://localhost:8000/api" });

export const getEmployees = (params = {}) =>
  api.get("/employees/", { params }).then((r) => r.data);

export const getEmployee = (id) =>
  api.get(`/employees/${id}/`).then((r) => r.data);

export const createEmployee = (data) =>
  api.post("/employees/", data).then((r) => r.data);

export const updateEmployee = (id, data) =>
  api.put(`/employees/${id}/`, data).then((r) => r.data);

export const deleteEmployee = (id) => api.delete(`/employees/${id}/`);

export const getDepartments = () =>
  api.get("/employees/departments/").then((r) => r.data);

// Turns a DRF error response into a readable message
export function errorMessage(err) {
  if (!err.response) return "Cannot reach the server. Is the Django backend running on port 8000?";
  const data = err.response.data;
  if (data && typeof data === "object") {
    return Object.entries(data)
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(" ") : v}`)
      .join("\n");
  }
  return "Something went wrong. Please try again.";
}
