const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}
export const api = {
  employees: () => request("/employees"),
  projects: () => request("/projects"),
  createProject: data => request("/projects", { method: "POST", body: JSON.stringify(data) }),
  tasks: () => request("/tasks"),
  createTask: data => request("/tasks", { method: "POST", body: JSON.stringify(data) }),
  updateStatus: (id, status) => request(`/tasks/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  reports: filters => request(`/reports${filters ? `?${new URLSearchParams(filters)}` : ""}`),
  createReport: data => request("/reports", { method: "POST", body: JSON.stringify(data) })
};