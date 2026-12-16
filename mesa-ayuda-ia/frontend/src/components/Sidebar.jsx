import {
  BookOpen,
  ChartNoAxesCombined,
  ClipboardCheck,
  LayoutDashboard,
  LifeBuoy,
  Settings,
  UsersRound,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useLocation } from "react-router-dom";
import renafipseIsotipo from "../assets/renafipse_isotipo.png";

export default function Sidebar() {
  const { pathname } = useLocation();
  const dashboardActive = pathname === "/" || pathname.startsWith("/dashboard");
  const ticketsActive = pathname.startsWith("/tickets") || pathname.startsWith("/prototipo");

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-logo-slot">
          <img src={renafipseIsotipo} alt="" />
        </div>
        <div className="brand-copy">
          <strong>RENAFIPSE</strong>
          <span>MESA DE AYUDA IA</span>
        </div>
      </div>

      <div className="nav-section-label">ESPACIO DE TRABAJO</div>
      <nav className="side-nav" aria-label="Navegación principal">
        <NavLink to="/dashboard" className={() => `nav-item${dashboardActive ? " active" : ""}`} title="Dashboard">
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/tickets" className={() => `nav-item${ticketsActive ? " active" : ""}`} title="Gestión de tickets">
          <ClipboardCheck size={18} />
          <span>Gestión de tickets</span>
        </NavLink>
        <NavLink to="/base-conocimientos" className={({ isActive }) => `nav-item${isActive ? " active" : ""}`} title="Base de conocimientos">
          <BookOpen size={18} />
          <span>Base de conocimientos</span>
        </NavLink>
        <NavLink to="/usuarios" className={({ isActive }) => `nav-item${isActive ? " active" : ""}`} title="Usuarios">
          <UsersRound size={18} />
          <span>Usuarios</span>
        </NavLink>
        <NavLink to="/reportes" className={({ isActive }) => `nav-item${isActive ? " active" : ""}`} title="Reportes">
          <ChartNoAxesCombined size={18} />
          <span>Reportes</span>
        </NavLink>
        <NavLink to="/configuracion" className={({ isActive }) => `nav-item${isActive ? " active" : ""}`} title="Configuración">
          <Settings size={18} />
          <span>Configuración</span>
        </NavLink>
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-help-icon"><LifeBuoy size={19} /></div>
        <div>
          <strong>Centro de soporte</strong>
          <span>Estamos para ayudarte</span>
        </div>
      </div>
    </aside>
  );
}
