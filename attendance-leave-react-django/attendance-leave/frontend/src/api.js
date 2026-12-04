const BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    let msg = "Request failed";
    try {
      const data = await res.json();
      msg = Object.values(data).flat().join(" ");
    } catch (e) {}
    throw new Error(msg);
  }
  return res.json();
}

export const api = {
  summary: () => request("/attendance/summary/"),
  today: () => request("/attendance/today/"),
  history: (status = "All") =>
    request("/attendance/" + (status !== "All" ? `?status=${status}` : "")),
  checkIn: () => request("/attendance/check-in/", { method: "POST" }),
  checkOut: () => request("/attendance/check-out/", { method: "POST" }),
  myLeaves: () => request("/leaves/?mine=1"),
  pendingLeaves: () => request("/leaves/?status=Pending"),
  processedLeaves: async () => {
    const all = await request("/leaves/");
    return all.filter((l) => l.status !== "Pending");
  },
  applyLeave: (data) =>
    request("/leaves/", { method: "POST", body: JSON.stringify(data) }),
  approve: (id) => request(`/leaves/${id}/approve/`, { method: "POST" }),
  reject: (id) => request(`/leaves/${id}/reject/`, { method: "POST" }),
};
