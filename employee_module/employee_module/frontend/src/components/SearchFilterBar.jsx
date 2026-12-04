export default function SearchFilterBar({ filters, setFilters, departments }) {
  const set = (key) => (e) => setFilters({ ...filters, [key]: e.target.value });
  const hasFilters = filters.search || filters.department || filters.status;

  return (
    <div className="filter-bar">
      <input
        type="search"
        placeholder="Search by name, email, phone or role"
        value={filters.search}
        onChange={set("search")}
        aria-label="Search employees"
      />
      <select value={filters.department} onChange={set("department")} aria-label="Department">
        <option value="">All departments</option>
        {departments.map((d) => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>
      <select value={filters.status} onChange={set("status")} aria-label="Status">
        <option value="">Any status</option>
        <option value="Active">Active</option>
        <option value="Inactive">Inactive</option>
      </select>
      {hasFilters && (
        <button className="btn btn-ghost" onClick={() => setFilters({ search: "", department: "", status: "" })}>
          Clear filters
        </button>
      )}
    </div>
  );
}
