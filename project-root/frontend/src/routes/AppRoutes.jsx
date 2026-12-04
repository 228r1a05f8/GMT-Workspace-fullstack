import { Routes, Route } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import Dashboard from "../pages/Dashboard/Dashboard";
import NotFound from "../pages/NotFound";

// Each member's module (Member 1 integrates them here)
import Module2 from "../modules/module2";
import Module3 from "../modules/module3";
import Module4 from "../modules/module4";
import Module5 from "../modules/module5";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Dashboard />} />

        {/* Members: sub-pages go under /moduleX/* (e.g. /module2/add) */}
        <Route path="/module2/*" element={<Module2 />} />
        <Route path="/module3/*" element={<Module3 />} />
        <Route path="/module4/*" element={<Module4 />} />
        <Route path="/module5/*" element={<Module5 />} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
