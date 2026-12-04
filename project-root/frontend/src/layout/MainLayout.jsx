import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import "./layout.css";

export default function MainLayout() {
  const [open, setOpen] = useState(false); // sidebar open state on mobile

  return (
    <div className="layout">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="layout-main">
        <Navbar onMenuClick={() => setOpen((o) => !o)} />
        <main className="layout-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
