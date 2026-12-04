import { NavLink, Route, Routes } from "react-router-dom";
import EmployeeListPage from "./pages/EmployeeListPage.jsx";
import EmployeeProfilePage from "./pages/EmployeeProfilePage.jsx";
import AddEmployeePage from "./pages/AddEmployeePage.jsx";
import EditEmployeePage from "./pages/EditEmployeePage.jsx";

export default function App() {
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">Employee Management</span>
          <nav>
            <NavLink to="/" end>Employees</NavLink>
            <NavLink to="/add">Add employee</NavLink>
          </nav>
        </div>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<EmployeeListPage />} />
          <Route path="/add" element={<AddEmployeePage />} />
          <Route path="/employees/:id" element={<EmployeeProfilePage />} />
          <Route path="/employees/:id/edit" element={<EditEmployeePage />} />
          <Route path="*" element={<p className="empty">Page not found.</p>} />
        </Routes>
      </main>
    </>
  );
}
