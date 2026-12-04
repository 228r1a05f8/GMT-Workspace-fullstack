import { Link } from "react-router-dom";

export default function EmployeeTable({ employees, onDelete }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Department</th>
            <th>Designation</th>
            <th>Joined</th>
            <th>Status</th>
            <th aria-label="Actions"></th>
          </tr>
        </thead>
        <tbody>
          {employees.map((e) => (
            <tr key={e.id}>
              <td>
                <Link to={`/employees/${e.id}`} className="name-link">
                  {e.first_name} {e.last_name}
                </Link>
                <div className="muted">{e.email}</div>
              </td>
              <td>{e.department}</td>
              <td>{e.designation}</td>
              <td>{e.date_of_joining}</td>
              <td><span className={`badge badge-${e.status.toLowerCase()}`}>{e.status}</span></td>
              <td className="row-actions">
                <Link to={`/employees/${e.id}`} className="link">View</Link>
                <Link to={`/employees/${e.id}/edit`} className="link">Edit</Link>
                <button className="link link-danger" onClick={() => onDelete(e)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
