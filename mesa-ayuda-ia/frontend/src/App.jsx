import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Configuration from "./pages/Configuration";
import Dashboard from "./pages/Dashboard";
import KnowledgeBase from "./pages/KnowledgeBase";
import Reports from "./pages/Reports";
import Tickets from "./pages/Tickets";
import Users from "./pages/Users";

export default function App() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-area">
        <Navbar />
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tickets" element={<Tickets />} />
          <Route path="/prototipo" element={<Tickets />} />
          <Route path="/base-conocimientos" element={<KnowledgeBase />} />
          <Route path="/usuarios" element={<Users />} />
          <Route path="/reportes" element={<Reports />} />
          <Route path="/configuracion" element={<Configuration />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}
