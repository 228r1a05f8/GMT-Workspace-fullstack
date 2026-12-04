import { useLocation } from "react-router-dom";
import { MENU_ITEMS } from "../utils/constants";

export default function Navbar({ onMenuClick }) {
  const { pathname } = useLocation();
  // match "/module2" and also sub-pages like "/module2/add"
  const current = MENU_ITEMS.find((m) =>
    m.path === "/" ? pathname === "/" : pathname.startsWith(m.path)
  );

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button className="navbar-toggle" onClick={onMenuClick} aria-label="Toggle menu">
          ☰
        </button>
        <h2 className="navbar-title">{current ? current.label : "Page"}</h2>
      </div>
      <div className="navbar-right">
        <span className="navbar-user">Project Lead</span>
        <div className="navbar-avatar">PL</div>
      </div>
    </header>
  );
}
