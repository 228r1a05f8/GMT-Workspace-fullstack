// Single place to rename modules. Used by Sidebar, Navbar and Dashboard.
// "key" must match the Django app label in the backend (module2 ... module5).
export const MODULES = [
  { key: "module2", label: "Module 2", path: "/module2", icon: "📘" },
  { key: "module3", label: "Module 3", path: "/module3", icon: "📗" },
  { key: "module4", label: "Module 4", path: "/module4", icon: "📙" },
  { key: "module5", label: "Module 5", path: "/module5", icon: "📕" },
];

export const MENU_ITEMS = [
  { label: "Dashboard", path: "/", icon: "🏠" },
  ...MODULES.map(({ label, path, icon }) => ({ label, path, icon })),
];

export const APP_NAME = "My Project";
